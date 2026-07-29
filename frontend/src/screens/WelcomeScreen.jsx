import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { COLORS } from '../styles/theme';

const { width } = Dimensions.get('window');

export const WelcomeScreen = ({ onNavigateLogin, onNavigateRegister }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.responsiveWrapper}>
          {/* Top Hero Artwork */}
          <View style={styles.heroSection}>
            <Image
              source={require('../../assets/sportverse_hero.png')}
              style={styles.heroImage}
              resizeMode="cover"
            />

            <View style={styles.badgeWrapper}>
              <View style={styles.badgeGlowRing} />
              <View style={styles.badgeInner}>
                <Text style={styles.lightningIcon}>⚡</Text>
              </View>
            </View>
          </View>

          {/* Branding & Subtitle Header */}
          <View style={styles.headerSection}>
            <Text style={styles.logoTitle}>
              SPORT<Text style={styles.logoVerse}>VERSE</Text> <Text style={styles.logoAi}>AI</Text>
            </Text>

            <Text style={styles.subtitleText}>Performance Analytics Redefined</Text>

            <View style={styles.gradientUnderline} />

            <Text style={styles.descriptionText}>
              Join the elite network of data-driven athletes and coaches powered by
              cutting-edge artificial intelligence.
            </Text>
          </View>

          {/* Feature Cards Grid */}
          <View style={styles.cardsRow}>
            <View style={styles.featureCard}>
              <View style={[styles.iconCircle, { borderColor: COLORS.accentCrimson, backgroundColor: 'rgba(255, 46, 99, 0.12)' }]}>
                <Text style={{ fontSize: 16 }}>💗</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Real-time Biometrics</Text>
                <Text style={styles.cardSubtitle}>Track. Analyze. Improve.</Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={[styles.iconCircle, { borderColor: COLORS.accentCyan, backgroundColor: 'rgba(0, 242, 254, 0.12)' }]}>
                <Text style={{ fontSize: 16 }}>📊</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>AI Tactical Insights</Text>
                <Text style={styles.cardSubtitle}>Smarter data, better decisions.</Text>
              </View>
            </View>
          </View>

          {/* Main Action Section */}
          <View style={styles.actionSection}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={onNavigateLogin}
              style={styles.loginGradientBtn}
            >
              <Text style={styles.loginBtnText}>LOG IN</Text>
              <Text style={styles.loginBtnArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onNavigateRegister}
              style={styles.createAccountBtn}
            >
              <Text style={styles.createAccountText}>
                Create New Account <Text style={styles.pinkArrow}>→</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  responsiveWrapper: {
    width: '100%',
    maxWidth: 520,
    alignItems: 'center',
  },
  heroSection: {
    width: '100%',
    height: 260,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: -24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeGlowRing: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: COLORS.accentCrimson,
    shadowColor: COLORS.accentCrimson,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  badgeInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  lightningIcon: {
    fontSize: 26,
    color: '#FF9100',
  },
  headerSection: {
    alignItems: 'center',
    marginTop: 36,
    paddingHorizontal: 28,
  },
  logoTitle: {
    color: COLORS.textPrimary,
    fontSize: 34,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 6,
  },
  logoVerse: {
    color: COLORS.accentCrimson,
  },
  logoAi: {
    color: COLORS.accentCyan,
  },
  subtitleText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  gradientUnderline: {
    width: 44,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.accentCrimson,
    marginBottom: 16,
    shadowColor: COLORS.accentCrimson,
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  descriptionText: {
    color: COLORS.textMuted,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: 24,
  },
  cardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 28,
    width: '100%',
    justifyContent: 'center',
  },
  featureCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontSize: 9.5,
  },
  actionSection: {
    width: '100%',
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  loginGradientBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.accentCrimson,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: COLORS.accentCrimson,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  loginBtnText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
    marginRight: 8,
  },
  loginBtnArrow: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '900',
  },
  createAccountBtn: {
    paddingVertical: 8,
  },
  createAccountText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  pinkArrow: {
    color: COLORS.accentCrimson,
    fontWeight: 'bold',
  },
});
