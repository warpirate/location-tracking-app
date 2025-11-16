import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

const ControlPanel = ({ 
  isTracking, 
  loading, 
  onStartTracking, 
  onStopTracking, 
  onGetCurrentLocation,
  dbStatus
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location Controls</Text>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]} 
          onPress={onGetCurrentLocation}
          disabled={loading}
        >
          {loading && !isTracking ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Get Current Location</Text>
          )}
        </TouchableOpacity>

        {!isTracking ? (
          <TouchableOpacity 
            style={[styles.button, styles.startButton]} 
            onPress={onStartTracking}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Start Tracking</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.button, styles.stopButton]} 
            onPress={onStopTracking}
          >
            <Text style={styles.buttonText}>Stop Tracking</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Tracking Status:</Text>
        <Text style={[
          styles.statusValue, 
          isTracking ? styles.activeStatus : styles.inactiveStatus
        ]}>
          {isTracking ? 'Active' : 'Inactive'}
        </Text>
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Database:</Text>
        <Text style={[
          styles.statusValue, 
          dbStatus.connected ? styles.activeStatus : styles.errorStatus
        ]}>
          {dbStatus.connected ? 'Connected' : 'Disconnected'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2c3e50',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  primaryButton: {
    backgroundColor: '#3498db',
  },
  startButton: {
    backgroundColor: '#2ecc71',
  },
  stopButton: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    width: 120,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeStatus: {
    color: '#2ecc71',
  },
  inactiveStatus: {
    color: '#7f8c8d',
  },
  errorStatus: {
    color: '#e74c3c',
  },
});

export default ControlPanel;
