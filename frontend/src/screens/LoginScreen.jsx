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
} from 'react-native';
import { COLORS } from '../styles/theme';
import { HeaderLogo } from '../components/HeaderLogo';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { SocialButton } from '../components/SocialButton';
import { MailIcon, LockIcon, EyeIcon } from '../components/Icons';

export const LoginScreen = ({
  onLoginSuccess,
  onNavigateRegister,
  onNavigateWelcome,
  apiService,
  justLoggedOut,
  onDismissLogoutBanner,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    const emailTrimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailTrimmed) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(emailTrimmed)) {
      errors.email = 'Please enter a valid email address (e.g. user@domain.com).';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    setErrorMsg('');
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const data = await apiService.login(email.trim(), password);
      setLoading(false);
      onLoginSuccess(data.user, data.token);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.message || 'Unable to log in. Please check your credentials.');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Reset Password',
      'Password reset instructions have been sent to your email address.',
      [{ text: 'OK' }]
    );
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
          <View style={styles.innerCenterContainer}>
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
              title="Welcome Back"
              subtitle="Access your elite performance analytics"
            />



            {/* Form Card */}
            <View style={styles.card}>
              {errorMsg ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorBoxText}>{errorMsg}</Text>
                </View>
              ) : null}

              <CustomInput
                label="EMAIL ADDRESS"
                placeholder="athlete@sportverse.ai"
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
                rightHeaderAction={
                  <TouchableOpacity onPress={handleForgotPassword} activeOpacity={0.7}>
                    <Text style={styles.forgotText}>Forgot Password?</Text>
                  </TouchableOpacity>
                }
                placeholder="••••••••"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: null });
                }}
                secureTextEntry={!showPassword}
                error={fieldErrors.password}
                rightIcon={
                  <EyeIcon color={fieldErrors.password ? COLORS.error : COLORS.textMuted} isOff={!showPassword} />
                }
                onRightIconPress={() => setShowPassword(!showPassword)}
              />

              <PrimaryButton
                title="Sign In"
                onPress={handleLogin}
                loading={loading}
              />

              <SocialButton
                labelPrefix="OR CONTINUE WITH"
                title="Google"
                onPress={() => {
                  Alert.alert('Social Auth', 'Connecting with Google Sign In...');
                }}
              />
            </View>

            {/* Footer Switch */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to the verse? </Text>
              <TouchableOpacity onPress={onNavigateRegister} activeOpacity={0.7}>
                <Text style={styles.footerLink}>Create Account</Text>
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
    maxWidth: 440,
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
    marginVertical: 12,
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
  forgotText: {
    color: COLORS.primaryBlue,
    fontSize: 11.5,
    fontWeight: '700',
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
  logoutBannerSection: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  logoutBannerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoutBannerIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  logoutBannerContent: {
    flex: 1,
  },
  logoutBannerTitle: {
    color: '#065F46',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  logoutBannerSub: {
    color: '#047857',
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  logoutBannerClose: {
    padding: 6,
    marginLeft: 6,
  },
  logoutBannerCloseText: {
    color: '#047857',
    fontSize: 16,
    fontWeight: '700',
  },
});
