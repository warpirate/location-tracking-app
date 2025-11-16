import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const LocationHistoryItem = ({ item }) => {
  const date = new Date(item.timestamp);
  
  return (
    <View style={styles.historyItem}>
      <View style={styles.timestampContainer}>
        <Text style={styles.timestamp}>
          {date.toLocaleTimeString()} - {date.toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.coordsContainer}>
        <Text style={styles.coords}>
          {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
        </Text>
        <Text style={styles.accuracy}>
          Accuracy: {item.accuracy ? `${item.accuracy.toFixed(2)} m` : 'N/A'}
        </Text>
      </View>
    </View>
  );
};

const LocationHistory = ({ locationHistory, onLoadHistory }) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Location History</Text>
        <TouchableOpacity onPress={onLoadHistory} style={styles.refreshButton}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {locationHistory.length === 0 ? (
        <Text style={styles.emptyText}>No location history available</Text>
      ) : (
        <FlatList
          data={locationHistory}
          renderItem={({ item }) => <LocationHistoryItem item={item} />}
          keyExtractor={(item, index) => `${item.id || index}`}
          style={styles.list}
        />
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
    maxHeight: 300,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  refreshButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    maxHeight: 240,
  },
  historyItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
    paddingVertical: 8,
  },
  timestampContainer: {
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  coordsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coords: {
    fontSize: 14,
    color: '#2c3e50',
  },
  accuracy: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  emptyText: {
    textAlign: 'center',
    color: '#7f8c8d',
    marginVertical: 20,
  },
});

export default LocationHistory;
