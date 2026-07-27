import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brandTitle}>SPORTVERSE AI</Text>
        <ThemedText type="subtitle" style={styles.welcomeText}>
          Athlete Performance Portal
        </ThemedText>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Authentication Status</Text>
          <Text style={styles.cardBody}>
            You are currently viewing the SportVerse AI Dashboard.
          </Text>

          <TouchableOpacity
            style={styles.authButton}
            onPress={() => router.replace('/(auth)/login')}
          >
            <Text style={styles.authButtonText}>Log Out / Go to Login</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.navRow}>
          <Link href="/(auth)/login" style={styles.linkText}>
            Login Screen →
          </Link>
          <Link href="/(auth)/register" style={styles.linkText}>
            Register Screen →
          </Link>
        </View>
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
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 8,
  },
  welcomeText: {
    color: '#8E9AAB',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#14171E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222834',
    padding: 20,
    width: '100%',
    marginBottom: 24,
    alignItems: 'center',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardBody: {
    color: '#8E9AAB',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  authButton: {
    backgroundColor: '#FF3B56',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  authButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  navRow: {
    flexDirection: 'row',
    gap: 20,
  },
  linkText: {
    color: '#8E9AAB',
    fontSize: 13,
    fontWeight: '600',
  },
});
