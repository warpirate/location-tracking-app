import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SecurityBadge = () => {
  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <View style={styles.iconContainer}>
          <View style={styles.lockCircle}>
            <View style={styles.lockBody} />
            <View style={styles.lockShackle} />
          </View>
        </View>
        <Text style={styles.text}>Bank Grade Security</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27ae60',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  iconContainer: {
    marginRight: 6,
  },
  lockCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockBody: {
    width: 8,
    height: 6,
    backgroundColor: '#27ae60',
    borderRadius: 1,
    position: 'absolute',
    bottom: 3,
  },
  lockShackle: {
    width: 4,
    height: 6,
    backgroundColor: '#27ae60',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    position: 'absolute',
    top: 3,
  },
  text: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});

export default SecurityBadge;
