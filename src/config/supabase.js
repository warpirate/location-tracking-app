// Direct REST API implementation to avoid URL polyfill issues
// Using fetch directly instead of Supabase client library to bypass React Native URL issues

// Direct imports without environment variables
const supabaseUrl = 'https://eflkitdxlifnobgelrvu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbGtpdGR4bGlmbm9iZ2VscnZ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyMTU0NzQsImV4cCI6MjA3ODc5MTQ3NH0.m6Rr8hi874fD9nhRXrgIOC85sceKh5RhCiKt94yxKFU';

// REST API base URL
const restUrl = `${supabaseUrl}/rest/v1`;

// Helper function to make REST API calls directly
const apiRequest = async (endpoint, options = {}) => {
  const url = `${restUrl}${endpoint}`;
  const headers = {
    'apikey': supabaseKey,
    'Authorization': `Bearer ${supabaseKey}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...options.headers,
  };

  console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
  if (options.body) {
    console.log('📦 Request body:', options.body);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    console.log(`📡 Response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error response body:', errorText);
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText || response.statusText };
      }
      
      const error = new Error(errorData.message || `HTTP ${response.status}`);
      error.code = errorData.code;
      error.details = errorData.details;
      error.hint = errorData.hint;
      error.status = response.status;
      throw error;
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log('✅ Response data:', JSON.stringify(data, null, 2));
      return { data, error: null };
    } else {
      const text = await response.text();
      console.log('✅ Response text:', text);
      return { data: text || null, error: null };
    }
  } catch (error) {
    console.error('❌ API request failed:', error);
    console.error('Error stack:', error.stack);
    return { data: null, error };
  }
};

// Export a dummy supabase object for compatibility (not used, but some code might reference it)
export const supabase = {
  from: () => ({
    select: () => ({ limit: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) })
  })
};


// Real database operations using direct REST API calls
export const locationService = {
  // Test database connection
  async testConnection() {
    try {
      console.log('🔍 Testing database connection...');
      console.log('🌐 Supabase URL:', supabaseUrl);
      console.log('🔑 Supabase Key (first 20 chars):', supabaseKey.substring(0, 20) + '...');
      
      // Use direct REST API call to test connection
      const { data, error } = await apiRequest('/locations?id=gt.0&limit=1&select=id');
      
      if (error) {
        console.error('❌ Database connection test error:', error);
        let errorMessage = error.message || String(error);
        if (error.code === 'PGRST125') {
          errorMessage = 'Invalid API path. Check table name and schema.';
        } else if (error.code === 'PGRST301' || error.code === '42501') {
          errorMessage = 'Permission denied. Check Row Level Security policies.';
        } else if (error.code === '42P01') {
          errorMessage = 'Table "locations" does not exist.';
        }
        return { success: false, error: errorMessage };
      }
      
      console.log('✅ Database connection successful');
      return { success: true, message: 'Database connection successful' };
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      return { success: false, error: error.message || String(error) };
    }
  },

  // Upsert a location record (update if exists, insert if not)
  async insertLocation(locationData) {
    try {
      console.log('📤 Inserting location data:', JSON.stringify(locationData, null, 2));
      
      // Validate required fields
      if (!locationData.user_id) {
        throw new Error('user_id is required');
      }
      if (typeof locationData.latitude !== 'number' || typeof locationData.longitude !== 'number') {
        throw new Error('latitude and longitude must be numbers');
      }
      
      // First check if we already have a record for this device
      const user_id_encoded = encodeURIComponent(locationData.user_id);
      const checkUrl = `/locations?user_id=eq.${user_id_encoded}&select=id,timestamp&limit=1`;
      console.log('🔍 Checking for existing record:', checkUrl);
      
      const { data: existingData, error: fetchError } = await apiRequest(checkUrl);
      
      if (fetchError) {
        console.error('❌ Error fetching existing data:', fetchError);
        console.error('Error details:', {
          message: fetchError.message,
          code: fetchError.code,
          details: fetchError.details,
          hint: fetchError.hint
        });
        throw fetchError;
      }
      
      console.log('📋 Existing data response:', JSON.stringify(existingData, null, 2));
      
      // Prepare data for insert/update - match the actual database schema
      const locationRecord = {
        user_id: locationData.user_id,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        accuracy: locationData.accuracy || null,
        altitude: locationData.altitude || null,
        altitude_accuracy: locationData.altitudeAccuracy || null,
        timestamp: locationData.timestamp || new Date().toISOString()
      };
      
      console.log('📝 Prepared location record:', JSON.stringify(locationRecord, null, 2));
      
      let result;
      
      if (existingData && Array.isArray(existingData) && existingData.length > 0 && existingData[0]?.id) {
        // Update existing record
        const existingId = existingData[0].id;
        console.log(`🔄 Updating existing location for ${locationData.user_id}, id: ${existingId}`);
        
        const updateUrl = `/locations?id=eq.${existingId}`;
        console.log('📤 PATCH request to:', updateUrl);
        
        const { data, error } = await apiRequest(
          updateUrl,
          {
            method: 'PATCH',
            body: JSON.stringify(locationRecord),
          }
        );
        
        if (error) {
          console.error('❌ Error updating location:', error);
          console.error('Error details:', {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint
          });
          throw error;
        }
        
        console.log('✅ Update response:', JSON.stringify(data, null, 2));
        result = { success: true, data: data && Array.isArray(data) && data[0] ? data[0] : locationRecord, isUpdate: true };
      } else {
        // Insert new record
        console.log(`➕ Creating new location for ${locationData.user_id}`);
        console.log('📤 POST request to: /locations');
        
        const { data, error } = await apiRequest(
          '/locations',
          {
            method: 'POST',
            body: JSON.stringify([locationRecord]), // Supabase expects array for insert
          }
        );
        
        if (error) {
          console.error('❌ Error inserting location:', error);
          console.error('Error details:', {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint
          });
          throw error;
        }
        
        console.log('✅ Insert response:', JSON.stringify(data, null, 2));
        result = { success: true, data: data && Array.isArray(data) && data[0] ? data[0] : locationRecord, isUpdate: false };
      }
      
      console.log('✅ Location saved successfully:', result);
      return result;
    } catch (error) {
      console.error('❌ Error upserting location:', error);
      console.error('Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      return { success: false, error: error.message || String(error) };
    }
  },

  // Get all locations for a user
  async getLocationsByUser(userId, limit = 100) {
    try {
      console.log(`Getting locations for user ${userId}, limit: ${limit}`);
      const user_id_encoded = encodeURIComponent(userId);
      const { data, error } = await apiRequest(
        `/locations?user_id=eq.${user_id_encoded}&order=timestamp.desc&limit=${limit}&select=*`
      );
      
      if (error) {
        console.error('Error fetching locations:', error);
        throw error;
      }
      return { success: true, data: data || [] };
    } catch (error) {
      console.error('Error fetching locations:', error);
      return { success: false, error: error.message || String(error) };
    }
  },

  // Get latest location for a user
  async getLatestLocation(userId) {
    try {
      console.log(`Getting latest location for user ${userId}`);
      const user_id_encoded = encodeURIComponent(userId);
      const { data, error } = await apiRequest(
        `/locations?user_id=eq.${user_id_encoded}&order=timestamp.desc&limit=1&select=*`
      );
      
      if (error) {
        console.error('Error fetching latest location:', error);
        throw error;
      }
      return { success: true, data: data && data.length > 0 ? data[0] : null };
    } catch (error) {
      console.error('Error fetching latest location:', error);
      return { success: false, error: error.message || String(error) };
    }
  }
};
