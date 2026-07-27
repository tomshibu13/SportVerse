import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ExploreScreen() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brandTitle}>SPORTVERSE AI</Text>
        <ThemedText type="subtitle" style={styles.subtitle}>
          Explore Analytics & Features
        </ThemedText>
        <Text style={styles.description}>
          AI-driven athletic insights and performance metrics coming soon.
        </Text>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0D11',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  content: {
    alignItems: 'center',
  },
  brandTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 8,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 8,
  },
  description: {
    color: '#8E9AAB',
    fontSize: 13,
    textAlign: 'center',
  },
});
