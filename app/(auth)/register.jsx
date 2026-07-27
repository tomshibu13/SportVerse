import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AuthInput } from '@/components/auth/auth-input';
import { GoogleLogo } from '@/components/auth/google-logo';
import { apiService } from '@/services/api';

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in all fields to create your account.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    const result = await apiService.register(fullName, email, password);
    setLoading(false);

    if (result.success) {
      Alert.alert(
        'Registration Successful!',
        result.message || 'Your account data has been saved. Please log in with your credentials.',
        [{ text: 'Log In Now', onPress: () => router.replace('/(auth)/login') }]
      );
    } else {
      Alert.alert(
        'Notice',
        result.message || 'Registered data saved locally. Please log in with your credentials.',
        [{ text: 'Go to Login', onPress: () => router.replace('/(auth)/login') }]
      );
    }
  };

  const handleGoogleSignUp = () => {
    Alert.alert('Google Social Access', 'Google authentication initiated.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Brand Header */}
          <View style={styles.brandHeader}>
            <Text style={styles.brandTitle}>SPORTVERSE AI</Text>
            <Text style={styles.createTitle}>Create Account</Text>
            <Text style={styles.createSubtitle}>
              Join the elite network of data-driven athletes and coaches.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Full Name Field */}
            <AuthInput
              label="FULL NAME"
              rightIcon="person-outline"
              placeholder="Enter your full name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />

            {/* Email Address Field */}
            <AuthInput
              label="EMAIL ADDRESS"
              rightIcon="at-outline"
              placeholder="name@sportverse.ai"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Password Field */}
            <AuthInput
              label="PASSWORD"
              rightIcon="lock-closed-outline"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              isPassword
            />

            {/* Confirm Password Field */}
            <AuthInput
              label="CONFIRM"
              rightIcon="shield-checkmark-outline"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword
            />

            {/* Sign Up CTA Button */}
            <TouchableOpacity
              style={[styles.primaryButton, loading && styles.buttonDisabled]}
              activeOpacity={0.85}
              onPress={handleSignUp}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>SOCIAL ACCESS</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Sign-In Button */}
            <TouchableOpacity
              style={styles.googleButton}
              activeOpacity={0.8}
              onPress={handleGoogleSignUp}
            >
              <GoogleLogo />
              <Text style={styles.googleButtonText}>Google</Text>
            </TouchableOpacity>
          </View>

          {/* Footer Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0D11',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  createTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  createSubtitle: {
    color: '#8E9AAB',
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#14171E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#222834',
    padding: 20,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  primaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#0B0D11',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#222834',
  },
  dividerText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginHorizontal: 12,
    textTransform: 'uppercase',
  },
  googleButton: {
    flexDirection: 'row',
    backgroundColor: '#0F1217',
    borderWidth: 1,
    borderColor: '#222834',
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleButtonText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  footerText: {
    color: '#8E9AAB',
    fontSize: 13,
  },
  loginLink: {
    color: '#FF3B56',
    fontSize: 13,
    fontWeight: '600',
  },
});
