import React from 'react';
import { View, Text, StyleSheet } from 'react-native';


const LocationDisplay = ({ location, error, loading }) => {
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Getting location...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.container}>
        <Text style={styles.noLocationText}>No location data available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Current Location</Text>
      <View style={styles.coordinateContainer}>
        <Text style={styles.label}>Latitude:</Text>
        <Text style={styles.value}>{location.latitude.toFixed(6)}</Text>
      </View>
      <View style={styles.coordinateContainer}>
        <Text style={styles.label}>Longitude:</Text>
        <Text style={styles.value}>{location.longitude.toFixed(6)}</Text>
      </View>
      <View style={styles.coordinateContainer}>
        <Text style={styles.label}>Accuracy:</Text>
        <Text style={styles.value}>{location.accuracy ? `${location.accuracy.toFixed(2)} m` : 'N/A'}</Text>
      </View>
      <View style={styles.coordinateContainer}>
        <Text style={styles.label}>Altitude:</Text>
        <Text style={styles.value}>
          {location.altitude ? `${location.altitude.toFixed(2)} m` : 'N/A'}
        </Text>
      </View>
      <View style={styles.coordinateContainer}>
        <Text style={styles.label}>Timestamp:</Text>
        <Text style={styles.value}>
          {new Date(location.timestamp).toLocaleString()}
        </Text>
      </View>
      
      {location.time_since_update && (
        <View style={styles.updateContainer}>
          <Text style={styles.updateLabel}>Last updated:</Text>
          <Text style={styles.updateValue}>{location.time_since_update}</Text>
        </View>
      )}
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
    marginBottom: 12,
    color: '#2c3e50',
  },
  coordinateContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    width: 100,
  },
  value: {
    fontSize: 14,
    color: '#2c3e50',
    flex: 1,
  },
  updateContainer: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  updateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    width: 100,
  },
  updateValue: {
    fontSize: 14,
    color: '#27ae60',
    fontWeight: '500',
    flex: 1,
  },
  loadingText: {
    fontSize: 16,
    color: '#3498db',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
  },
  noLocationText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
});

export default LocationDisplay;
