import { useState, useEffect, useRef, useCallback } from 'react';
import Geolocation from 'react-native-geolocation-service';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as supabaseConfig from '../config/supabase';

// Generate a device identifier and store it persistently
const generateDeviceId = async () => {
  try {
    // Try to get existing device ID from storage
    const storedId = await AsyncStorage.getItem('device_id');
    
    if (storedId) {
      console.log('Using existing device ID:', storedId);
      return storedId;
    }
    
    // If no ID exists, create a new one
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 11);
    const deviceId = `device_${timestamp}_${randomId}`;
    
    // Store it for future use
    await AsyncStorage.setItem('device_id', deviceId);
    console.log('Created and stored new device ID:', deviceId);
    return deviceId;
  } catch (error) {
    console.error('Error managing device ID:', error);
    // Fallback to a temporary ID if storage fails
    return `temp_${Date.now()}`;
  }
};

export const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [userId, setUserId] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [dbStatus, setDbStatus] = useState({ connected: false, message: '' });
  
  const watchId = useRef(null);
  const intervalId = useRef(null);
  const quickCheckInterval = useRef(null);
  const longCheckInterval = useRef(null);
  const retryCount = useRef(0);
  const maxRetries = 3;
  // Use ref for synchronous access to userId (like website uses localStorage which is synchronous)
  const userIdRef = useRef(null);
  const initPromiseRef = useRef(null);

  // Test database connection and get device ID on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        // Test if Geolocation is available
        console.log('🔍 Testing Geolocation service availability...');
        if (!Geolocation) {
          console.error('❌ Geolocation service is not available');
        } else {
          console.log('✅ Geolocation service is available');
          // Test if getCurrentPosition method exists
          if (typeof Geolocation.getCurrentPosition === 'function') {
            console.log('✅ Geolocation.getCurrentPosition is available');
          } else {
            console.error('❌ Geolocation.getCurrentPosition is not a function');
          }
        }
        
        // Get persistent device ID
        const deviceId = await generateDeviceId();
        // Set ref immediately for synchronous access (matches website's localStorage pattern)
        userIdRef.current = deviceId;
        setUserId(deviceId);
        console.log('✅ Device ID initialized:', deviceId);
        
        console.log('Testing database connection...');
        // Test database connection - use dynamic import to handle module loading
        const locationService = supabaseConfig.locationService;
        
        if (!locationService) {
          console.error('locationService is undefined');
          setDbStatus({
            connected: false,
            message: 'Location service is not available'
          });
          return;
        }
        
        const result = await locationService.testConnection();
        console.log('Database connection test result:', result);
        setDbStatus({
          connected: result.success,
          message: result.success ? result.message : result.error
        });
      } catch (error) {
        console.error('Error during initialization:', error);
        setDbStatus({
          connected: false,
          message: `Initialization error: ${error.message || String(error)}`
        });
      }
    };
    
    // Store the promise so other functions can await it
    initPromiseRef.current = initialize();
  }, []);

  // Request location permissions for Android
  const requestAndroidPermissions = useCallback(async () => {
    try {
      // Check if permission is already granted
      const checkResult = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      
      if (checkResult) {
        console.log('✅ Android location permission already granted');
        await AsyncStorage.setItem('locationPermissionGranted', 'true');
        return true;
      }
      
      // Request permission if not granted
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message: "This app needs access to your location to track your position.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK"
        }
      );
      
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        await AsyncStorage.setItem('locationPermissionGranted', 'true');
        return true;
      } else {
        await AsyncStorage.setItem('locationPermissionGranted', 'false');
        setError('Location permission denied');
        return false;
      }
    } catch (err) {
      console.error('Error requesting location permission:', err);
      setError('Error requesting location permission');
      return false;
    }
  }, []);

  // Request location permissions for iOS
  const requestIOSPermissions = useCallback(async () => {
    try {
      // Request authorization - this will return the current status if already determined
      const status = await Geolocation.requestAuthorization('whenInUse');
      
      if (status === 'granted') {
        console.log('✅ iOS location permission granted');
        await AsyncStorage.setItem('locationPermissionGranted', 'true');
        return true;
      } else {
        console.log('❌ iOS location permission denied or not determined:', status);
        await AsyncStorage.setItem('locationPermissionGranted', 'false');
        setError('Location permission denied');
        return false;
      }
    } catch (err) {
      console.error('Error requesting iOS location permission:', err);
      await AsyncStorage.setItem('locationPermissionGranted', 'false');
      setError('Error requesting location permission');
      return false;
    }
  }, []);

  // Save location to database
  const saveLocationToDb = useCallback(async (locationData) => {
    try {
      // Use ref for synchronous access (like website uses localStorage)
      const currentUserId = userIdRef.current || userId;
      
      // Don't attempt to save if userId is not available yet
      if (!currentUserId) {
        console.log('⚠️ Cannot save location: Device ID not yet available');
        console.log('userIdRef.current:', userIdRef.current);
        console.log('userId state:', userId);
        return { success: false, error: 'Device ID not available' };
      }
      
      // Get locationService dynamically
      const locationService = supabaseConfig.locationService;
      
      // Check if locationService is available
      if (!locationService) {
        console.error('❌ Cannot save location: locationService is not available');
        return { success: false, error: 'Location service not available' };
      }
      
      // Validate location data
      if (typeof locationData.latitude !== 'number' || typeof locationData.longitude !== 'number') {
        console.error('❌ Invalid location data - latitude/longitude must be numbers');
        return { success: false, error: 'Invalid location data' };
      }
      
      try {
        const result = await locationService.insertLocation({
          user_id: currentUserId,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          accuracy: locationData.accuracy,
          altitude: locationData.altitude,
          altitudeAccuracy: locationData.altitudeAccuracy,
          timestamp: new Date().toISOString()
        });

        if (result.success) {
          // Update local history
          setLocationHistory(prev => [result.data, ...prev.slice(0, 49)]); // Keep last 50
        }

        return result;
      } catch (serviceError) {
        console.error('❌ locationService.insertLocation error:', serviceError);
        console.error('Error stack:', serviceError.stack);
        return { success: false, error: serviceError.message || String(serviceError) };
      }
    } catch (error) {
      console.error('❌ Database save error:', error);
      console.error('Error stack:', error.stack);
      return { success: false, error: error.message || String(error) };
    }
  }, [userId]);

  // Handle successful geolocation
  const handleSuccess = useCallback(async (position) => {
    const coords = position.coords;
    const locationData = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: coords.accuracy,
      altitude: coords.altitude,
      altitudeAccuracy: coords.altitudeAccuracy,
      timestamp: new Date().toISOString()
    };

    setLocation(locationData);
    setError(null);
    setLoading(false);

    // Save to database - ensure it completes
    try {
      const saveResult = await saveLocationToDb(locationData);
      if (!saveResult.success) {
        console.error('Failed to save location:', saveResult.error);
      }
    } catch (error) {
      console.error('Error saving location:', error);
    }
  }, [saveLocationToDb]);


  // Get current location (one-time) - matches web app behavior exactly
  const getCurrentLocation = useCallback(async () => {
    console.log('🎯 getCurrentLocation called');
    
    // Check if Geolocation is available
    if (!Geolocation) {
      const errorMsg = 'Geolocation service is not available';
      console.error('❌', errorMsg);
      setError(errorMsg);
      throw new Error(errorMsg);
    }
    
    // Wait for initialization to complete (like website, userId is always available)
    if (initPromiseRef.current) {
      console.log('⏳ Waiting for initialization...');
      await initPromiseRef.current;
      console.log('✅ Initialization complete');
    }
    
    // Use ref for synchronous access (like website uses localStorage)
    const currentUserId = userIdRef.current || userId;
    if (!currentUserId) {
      const errorMsg = 'Device ID not initialized. Cannot save location.';
      console.error('❌', errorMsg);
      setError(errorMsg);
      throw new Error(errorMsg);
    }
    
    console.log('✅ Device ID ready:', currentUserId);
    setLoading(true);
    setError(null);

    // Check permissions first
    let permissionGranted = false;
    
    if (Platform.OS === 'android') {
      permissionGranted = await requestAndroidPermissions();
    } else if (Platform.OS === 'ios') {
      permissionGranted = await requestIOSPermissions();
    }
    
    if (!permissionGranted) {
      setLoading(false);
      const errorMsg = 'Location permission denied';
      console.error('❌', errorMsg);
      await AsyncStorage.setItem('locationPermissionGranted', 'false');
      return Promise.reject(new Error(errorMsg));
    }
    
    console.log('✅ Permission granted, requesting location...');

    return new Promise((resolve, reject) => {
      // Use same options as website for accuracy
      const options = { 
        enableHighAccuracy: true, // Enable high accuracy like website
        timeout: 30000, // Same timeout as website
        maximumAge: 60000 // Same cache time as website
      };
      
      console.log('📍 Calling Geolocation.getCurrentPosition with options:', options);
      
      let callbackFired = false;
      
      // Add a safety timeout to ensure we get feedback
      const safetyTimeout = setTimeout(() => {
        if (!callbackFired) {
          callbackFired = true;
          console.error('❌ Safety timeout: Location callback did not fire within 35 seconds');
          setError('Location request timed out (safety timeout)');
          setLoading(false);
          reject(new Error('Location request timed out (safety timeout)'));
        }
      }, 35000); // 35 seconds safety timeout
      
      try {
        Geolocation.getCurrentPosition(
          async (position) => {
            console.log('✅ Location callback fired!');
            if (callbackFired) {
              console.log('⚠️ Callback already fired, ignoring duplicate');
              return;
            }
            callbackFired = true;
            clearTimeout(safetyTimeout);
            
            try {
              const coords = position.coords;
              const locationData = {
                latitude: coords.latitude,
                longitude: coords.longitude,
                accuracy: coords.accuracy,
                altitude: coords.altitude,
                altitudeAccuracy: coords.altitudeAccuracy,
                timestamp: new Date().toISOString()
              };

              console.log('📍 Location received:', locationData.latitude, locationData.longitude, 'accuracy:', locationData.accuracy);
              setLocation(locationData);
              setError(null);
              setLoading(false);
              
              // Save to database
              console.log('💾 Saving location to database...');
              const saveResult = await saveLocationToDb(locationData);
              if (saveResult.success) {
                console.log('✅ Location saved to database successfully!');
              } else {
                console.error('❌ Failed to save location:', saveResult.error);
              }
              
              resolve(locationData);
            } catch (error) {
              console.error('❌ Error processing location:', error);
              setError('Failed to process location data');
              setLoading(false);
              reject(error);
            }
          },
          (error) => {
            console.log('❌ Location error callback fired!', error.code, error.message);
            if (callbackFired) {
              console.log('⚠️ Error callback already fired, ignoring duplicate');
              return;
            }
            callbackFired = true;
            clearTimeout(safetyTimeout);
            
            let errorMessage = 'Unknown error occurred';
            
            switch (error.code) {
              case 1: // PERMISSION_DENIED
                errorMessage = 'Location access denied by user';
                retryCount.current = 0;
                AsyncStorage.setItem('locationPermissionGranted', 'false');
                break;
              case 2: // POSITION_UNAVAILABLE
                errorMessage = 'Location information unavailable';
                break;
              case 3: // TIMEOUT
                errorMessage = 'Location request timed out';
                break;
              default:
                errorMessage = `Geolocation error: ${error.message || 'Unknown error'}`;
            }

            console.error('❌ Location error:', errorMessage);
            setError(errorMessage);
            setLoading(false);
            reject(new Error(errorMessage));
          },
          options
        );
        console.log('✅ getCurrentPosition called, waiting for callback...');
      } catch (geolocationError) {
        callbackFired = true;
        clearTimeout(safetyTimeout);
        setError('Failed to request location');
        setLoading(false);
        reject(geolocationError);
      }
    });
  }, [userId, saveLocationToDb, requestAndroidPermissions, requestIOSPermissions]);

  // Handle geolocation errors
  const handleError = useCallback((error) => {
    console.log('🎯 handleError called with error:', {
      code: error.code,
      message: error.message
    });
    
    let errorMessage = 'Unknown error occurred';
    
    switch (error.code) {
      case 1: // PERMISSION_DENIED
        errorMessage = 'Location access denied by user';
        retryCount.current = 0; // Reset retry count on permission denied
        break;
      case 2: // POSITION_UNAVAILABLE
        errorMessage = 'Location information unavailable - this may be due to poor GPS signal';
        break;
      case 3: // TIMEOUT
        errorMessage = 'Location request timed out - trying with less aggressive settings';
        break;
      default:
        errorMessage = `Geolocation error: ${error.message || 'Unknown error'}`;
    }

    // Implement exponential backoff for retries
    if (error.code !== 1 && retryCount.current < maxRetries) {
      retryCount.current++;
      const backoffTime = Math.pow(2, retryCount.current) * 1000; // 2s, 4s, 8s
      console.log(`⏳ Retrying location request in ${backoffTime/1000}s (attempt ${retryCount.current}/${maxRetries})`);
      
      setTimeout(() => {
        console.log('🔄 Retrying location request...');
        getCurrentLocation().catch(err => {
          console.log('Retry failed:', err);
        });
      }, backoffTime);
    } else {
      retryCount.current = 0; // Reset retry count
    }

    setError(errorMessage);
    setLoading(false);
    console.error('❌ Geolocation error:', errorMessage, 'Code:', error.code);
  }, [getCurrentLocation]);


  // Start continuous tracking
  const startTracking = useCallback(async () => {
    console.log('🎯 Starting location tracking...');
    
    // Wait for initialization to complete (like website, userId is always available)
    if (initPromiseRef.current) {
      await initPromiseRef.current;
    }
    
    // Use ref for synchronous access (like website uses localStorage)
    const currentUserId = userIdRef.current || userId;
    if (!currentUserId) {
      console.error('❌ Cannot start tracking: Device ID not available');
      setError('Device ID not initialized. Please try again.');
      return;
    }
    
    console.log('✅ Device ID available:', currentUserId);

    if (isTracking) {
      console.log('Already tracking location');
      return;
    }
    
    // Note: Permissions are checked in App.tsx before calling startTracking
    // (matches website behavior - permissions already granted when startTracking is called)

    setLoading(true);
    setError(null);
    setIsTracking(true);

    // Start continuous tracking - more frequent updates
    const watchOptions = {
      enableHighAccuracy: true, // Enable high accuracy like website for precise location
      distanceFilter: 5, // minimum distance in meters before update (reduced)
      interval: 10000, // Android only - update every 10 seconds
      fastestInterval: 5000, // Android only - fastest update interval 5 seconds
      timeout: 30000, // Timeout for location request
      maximumAge: 60000, // Cache location for 1 minute (reduced from 5 minutes)
    };

    try {
      const watchIdValue = Geolocation.watchPosition(
        (position) => {
          handleSuccess(position);
        },
        (error) => {
          handleError(error);
        },
        watchOptions
      );

      // Store watch ID for cleanup
      watchId.current = watchIdValue;
    } catch (watchError) {
      setError('Failed to start location tracking');
      setIsTracking(false);
      setLoading(false);
      return;
    }

    // Get initial location immediately (like website - watchPosition may not fire immediately)
    try {
      Geolocation.getCurrentPosition(
        (position) => {
          handleSuccess(position);
        },
        (error) => {
          // Don't set error here - watchPosition will handle it
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 60000,
        }
      );
    } catch (initError) {
      // Continue with watchPosition even if initial request fails
    }

    // Set up periodic checks to ensure location is saved
    // First check after 5 seconds
    setTimeout(() => {
      Geolocation.getCurrentPosition(
        (position) => handleSuccess(position),
        () => {},
        {
          enableHighAccuracy: false,
          timeout: 30000,
          maximumAge: 60000,
        }
      );
    }, 5000);
    
    // Then every 15 seconds for continuous updates
    let quickCheckCount = 0;
    quickCheckInterval.current = setInterval(() => {
      quickCheckCount++;
      if (quickCheckCount >= 8) { // Run for 2 minutes (8 * 15 seconds)
        if (quickCheckInterval.current) {
          clearInterval(quickCheckInterval.current);
          quickCheckInterval.current = null;
          
          // Start longer interval updates every 60 seconds
          longCheckInterval.current = setInterval(() => {
            Geolocation.getCurrentPosition(
              (position) => handleSuccess(position),
              () => {},
              {
                enableHighAccuracy: true,
                timeout: 30000,
                maximumAge: 30000,
              }
            );
          }, 60000); // Every 60 seconds
        }
      }
      Geolocation.getCurrentPosition(
        (position) => handleSuccess(position),
        () => {},
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 30000,
        }
      );
    }, 30000);
    
    // Then regular checks every 5 minutes
    intervalId.current = setInterval(() => {
      Geolocation.getCurrentPosition(
        (position) => handleSuccess(position),
        () => {},
        {
          enableHighAccuracy: false,
          timeout: 30000,
          maximumAge: 300000,
        }
      );
    }, 300000);
  }, [isTracking, userId, handleSuccess, handleError]);

  // Stop continuous tracking
  const stopTracking = useCallback(() => {
    if (watchId.current !== null) {
      Geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    
    if (intervalId.current !== null) {
      clearInterval(intervalId.current);
      intervalId.current = null;
    }
    
    if (quickCheckInterval.current !== null) {
      clearInterval(quickCheckInterval.current);
      quickCheckInterval.current = null;
    }
    
    if (longCheckInterval.current !== null) {
      clearInterval(longCheckInterval.current);
      longCheckInterval.current = null;
    }
    
    setIsTracking(false);
    setLoading(false);
  }, []);

  // Load location history from database
  const loadLocationHistory = useCallback(async () => {
    // Wait for initialization
    if (initPromiseRef.current) {
      await initPromiseRef.current;
    }
    
    const currentUserId = userIdRef.current || userId;
    if (!currentUserId) {
      console.error('Cannot load history: Device ID not available');
      return;
    }
    
    const locationService = supabaseConfig.locationService;
    if (!locationService) {
      console.error('locationService not available for loading history');
      return;
    }
    const result = await locationService.getLocationsByUser(currentUserId, 50);
    if (result.success) {
      setLocationHistory(result.data);
    }
  }, [userId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        Geolocation.clearWatch(watchId.current);
      }
      if (intervalId.current !== null) {
        clearInterval(intervalId.current);
      }
      if (quickCheckInterval.current !== null) {
        clearInterval(quickCheckInterval.current);
      }
    };
  }, []);

  return {
    location,
    error,
    loading,
    isTracking,
    userId,
    locationHistory,
    dbStatus,
    getCurrentLocation,
    startTracking,
    stopTracking,
    loadLocationHistory,
    isGeolocationSupported: true
  };
};
