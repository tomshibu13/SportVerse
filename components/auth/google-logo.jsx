import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function GoogleLogo() {
  return (
    <View style={styles.container}>
      <Ionicons name="logo-google" size={18} color="#4285F4" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
