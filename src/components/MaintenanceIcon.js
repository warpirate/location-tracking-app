import React from 'react';
import { View, StyleSheet } from 'react-native';

const MaintenanceIcon = () => {
  return (
    <View style={styles.container}>
      <View style={styles.outerCircle}>
        <View style={styles.innerCircle}>
          <View style={styles.wrenchHandle} />
          <View style={styles.wrenchHead} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  outerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f5f6fa',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#e74c3c',
  },
  innerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  wrenchHandle: {
    width: 8,
    height: 24,
    backgroundColor: '#e74c3c',
    borderRadius: 4,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    bottom: 8,
  },
  wrenchHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#e74c3c',
    position: 'absolute',
    top: 10,
    left: 22,
  },
});

export default MaintenanceIcon;
