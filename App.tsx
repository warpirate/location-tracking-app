/**
 * Location Tracking App
 * React Native Android Application
 *
 * @format
 */

import React, { useEffect, useState, useRef } from 'react';
import { StatusBar, StyleSheet, ScrollView, View, Text, Image, TouchableOpacity, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

// Import our components
import { useGeolocation } from './src/hooks/useGeolocation';
import Logo from './src/components/Logo';
import MaintenanceIcon from './src/components/MaintenanceIcon';
import SecurityBadge from './src/components/SecurityBadge';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const pulseAnimation = useRef<number | null>(null);
  const [pulseOpacity, setPulseOpacity] = useState(0.8);
  const { 
    getCurrentLocation, 
    startTracking, 
    location, 
    error, 
    loading, 
    isTracking,
    dbStatus,
  } = useGeolocation();
  
  // State to track initialization errors
  const [initError, setInitError] = useState<string | null>(null);

  // Check database status whenever it changes
  useEffect(() => {
    if (dbStatus && !dbStatus.connected) {
      setInitError(`Database connection issue: ${dbStatus.message}`);
    } else {
      setInitError(null);
    }
  }, [dbStatus]);

  // Create pulsing effect for the tracking indicator
  useEffect(() => {
    if (isTracking) {
      // Start the pulse animation
      pulseAnimation.current = setInterval(() => {
        setPulseOpacity(prev => prev === 0.8 ? 1 : 0.8);
      }, 1000);
    } else {
      // Clear the animation when tracking stops
      if (pulseAnimation.current) {
        clearInterval(pulseAnimation.current);
        pulseAnimation.current = null;
      }
    }

    // Cleanup on unmount
    return () => {
      if (pulseAnimation.current) {
        clearInterval(pulseAnimation.current);
      }
    };
  }, [isTracking]);

  // Automatically request location permission, fetch initial location,
  // and start continuous tracking on mount
  useEffect(() => {
    const initializeTracking = async () => {
      try {
        console.log('🚀 App: Starting location initialization...');
        const permissionStatus = await AsyncStorage.getItem('locationPermissionGranted');
        console.log('🔍 App: Permission status from storage:', permissionStatus);

        if (permissionStatus === 'true') {
          console.log('✅ App: Location permission previously granted, getting current location first...');
          try {
            setInitError(null);
            console.log('📍 App: Calling getCurrentLocation...');
            await getCurrentLocation();
            console.log('✅ App: getCurrentLocation succeeded');

            if (!isTracking) {
              console.log('📍 App: Starting continuous location tracking...');
              startTracking();
            }
          } catch (error: any) {
            console.error('❌ App: Error during location fetch:', error);
            setInitError(`Location error: ${error?.message || String(error)}`);
          }
        } else {
          console.log('❓ App: No stored permission flag, requesting location and permission...');
          try {
            setInitError(null);
            console.log('📍 App: Calling getCurrentLocation...');
            await getCurrentLocation();
            console.log('✅ App: getCurrentLocation succeeded, setting permission to true');
            await AsyncStorage.setItem('locationPermissionGranted', 'true');

            if (!isTracking) {
              console.log('📍 App: Starting continuous location tracking after initial location fetch...');
              startTracking();
            }
          } catch (error: any) {
            console.error('❌ App: Error during initial location fetch:', error);
            await AsyncStorage.setItem('locationPermissionGranted', 'false');
            setInitError(`Location error: ${error?.message || String(error)}`);
          }
        }
      } catch (error) {
        console.error('❌ App: Error checking location permission:', error);
      }
    };

    initializeTracking();
  }, [getCurrentLocation, startTracking, isTracking]);

  return (
    <SafeAreaView style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      <View style={styles.app}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <View style={styles.brandCenter}>
              <Logo />
            </View>
          </View>
        </View>

        <ScrollView 
          style={styles.mainContent}
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.maintenanceCard}>
            <Text style={styles.welcomeTitle}>Welcome to IndusInd Finance</Text>
            <Text style={styles.appDescription}>
              Your trusted partner for all financial services and banking solutions.
            </Text>

            <View style={styles.divider} />
            
            <Text style={styles.maintenanceInfo}>You are accessing our app in a safe and secure mode.</Text>
            <Text style={styles.maintenanceInfo}>
              All data transmitted between your device and our servers is encrypted and secure.
            </Text>

            <View style={styles.divider} />

            <Text style={styles.maintenanceTitle}>APP UNDER MAINTENANCE</Text>
            <Text style={styles.maintenanceMessage}>
              We apologize for the inconvenience. Our mobile banking services are currently undergoing scheduled maintenance and will be restored shortly.
            </Text>

            <MaintenanceIcon />

            <Text style={styles.maintenanceThanks}>Thank you for your patience. 🙏</Text>
            
            <View style={styles.divider} />
            
            <Text style={styles.servicesTitle}>Our Services</Text>
            <Text style={styles.serviceItem}>• Personal Banking & Loans</Text>
            <Text style={styles.serviceItem}>• Business & Corporate Banking</Text>
            <Text style={styles.serviceItem}>• Investment & Wealth Management</Text>
            <Text style={styles.serviceItem}>• Insurance & Financial Planning</Text>

            <View style={styles.footerLinks}>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Customer Care</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Branch Locator</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Security</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={styles.securityFooter}>
          <SecurityBadge />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  app: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  scrollView: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    paddingVertical: 16,
  },
  headerInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  brandCenter: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 4,
  },
  maintenanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  maintenanceInfo: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#ecf0f1',
    marginVertical: 20,
  },
  maintenanceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 12,
  },
  maintenanceMessage: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 20,
  },
  maintenanceIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#f39c12',
    borderRadius: 30,
    alignSelf: 'center',
    marginVertical: 20,
  },
  maintenanceThanks: {
    fontSize: 16,
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
    alignSelf: 'center',
    marginBottom: 16,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  trackButton: {
    backgroundColor: '#27ae60',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignSelf: 'center',
    marginVertical: 16,
    minWidth: 200,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  trackButtonDisabled: {
    backgroundColor: '#95a5a6',
    opacity: 0.7,
  },
  trackButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  trackingIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  trackingIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#27ae60',
    marginRight: 8,
    // Add a pulsing animation effect
    opacity: 0.8,
  },
  trackingIndicatorText: {
    color: '#27ae60',
    fontSize: 14,
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
    textAlign: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  successMessage: {
    fontSize: 14,
    color: '#27ae60',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  footerLink: {
    fontSize: 14,
    color: '#3498db',
    padding: 8,
  },
  securityFooter: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  securityBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#27ae60',
    borderRadius: 4,
  },
  securityBadgeText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  footer: {
    marginTop: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  footerSecurityText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#27ae60',
    marginTop: 8,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 12,
  },
  appDescription: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  servicesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
    textAlign: 'center',
  },
  serviceItem: {
    fontSize: 14,
    color: '#34495e',
    marginBottom: 8,
    paddingLeft: 8,
  },
});

export default App;
