import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { COLORS } from '../styles/theme';
import { HeaderLogo } from '../components/HeaderLogo';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { SocialButton } from '../components/SocialButton';
import { UserIcon, MailIcon, LockIcon, ShieldIcon } from '../components/Icons';

export const RegisterScreen = ({
  onRegisterSuccess,
  onNavigateLogin,
  onNavigateWelcome,
  apiService,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    const nameTrimmed = fullName.trim();
    const emailTrimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nameTrimmed) {
      errors.fullName = 'Full name is required.';
    } else if (nameTrimmed.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters long.';
    }

    if (!emailTrimmed) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(emailTrimmed)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    setErrorMsg('');
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const data = await apiService.register(
        fullName.trim(),
        email.trim(),
        password,
        confirmPassword,
        'User',
        phone.trim() || null,
        null,
        {}
      );

      setLoading(false);
      onRegisterSuccess(data.user, data.token);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.message || 'Registration failed. Please verify your details.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.innerCenterContainer, { maxWidth: isDesktop ? 640 : 480 }]}>
            {/* Back Button */}
            <TouchableOpacity
              onPress={onNavigateWelcome}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Back to Overview</Text>
            </TouchableOpacity>

            {/* Header Logo */}
            <HeaderLogo
              title="Create Account"
              subtitle="Join the elite network of data-driven athletes & coaches."
            />

            {/* Form Card */}
            <View style={styles.card}>
              {errorMsg ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorBoxText}>{errorMsg}</Text>
                </View>
              ) : null}

              <CustomInput
                label="FULL NAME"
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: null });
                }}
                autoCapitalize="words"
                error={fieldErrors.fullName}
                rightIcon={<UserIcon color={fieldErrors.fullName ? COLORS.error : COLORS.textMuted} />}
              />

              <CustomInput
                label="EMAIL ADDRESS"
                placeholder="name@sportverse.ai"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: null });
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={fieldErrors.email}
                rightIcon={<MailIcon color={fieldErrors.email ? COLORS.error : COLORS.textMuted} />}
              />

              <CustomInput
                label="PASSWORD"
                placeholder="••••••••"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: null });
                }}
                secureTextEntry
                error={fieldErrors.password}
                rightIcon={<LockIcon color={fieldErrors.password ? COLORS.error : COLORS.textMuted} />}
              />

              <CustomInput
                label="CONFIRM PASSWORD"
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (fieldErrors.confirmPassword) setFieldErrors({ ...fieldErrors, confirmPassword: null });
                }}
                secureTextEntry
                error={fieldErrors.confirmPassword}
                rightIcon={<ShieldIcon color={fieldErrors.confirmPassword ? COLORS.error : COLORS.textMuted} />}
              />

              <PrimaryButton
                title="SIGN UP"
                onPress={handleRegister}
                loading={loading}
              />

              <SocialButton
                labelPrefix="SOCIAL ACCESS"
                title="Google"
                onPress={() => {
                  Alert.alert('Social Auth', 'Connecting with Google Sign In...');
                }}
              />
            </View>

            {/* Footer Switch */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={onNavigateLogin} activeOpacity={0.7}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  innerCenterContainer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  backBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    marginBottom: 8,
  },
  backBtnText: {
    color: COLORS.primaryBlue,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 24,
    marginVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorBoxText: {
    color: COLORS.error,
    fontSize: 12.5,
    textAlign: 'center',
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
  },
  footerLink: {
    color: COLORS.primaryBlue,
    fontSize: 13.5,
    fontWeight: '800',
  },
});

