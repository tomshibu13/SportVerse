import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Image,
  useWindowDimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../styles/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export const PlatformFeeGate = ({ user, token, apiService, onPaymentSuccess, onLogout, onExitToHome }) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 12);

  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const feeAmount = user?.platform_fee_amount || 500;

  const handlePayFee = async () => {
    setLoading(true);
    try {
      const userId = user?.id || user?.user_id || user?._id;
      const res = await apiService.payPlatformFee(token, userId);

      setLoading(false);
      setShowSuccessModal(true);

      const updatedUser = {
        ...user,
        ...(res.user || {}),
        platform_fee_paid: true,
      };

      setTimeout(() => {
        onPaymentSuccess(updatedUser);
      }, 1800);
    } catch (err) {
      setLoading(false);
      Alert.alert('Payment Failed', err.message || 'Could not complete platform fee payment. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <View style={styles.mainWrapper}>
        {/* Fixed Top Navigation Header - Always Visible */}
        <View style={[styles.fixedHeaderContainer, { paddingTop: topPadding }]}>
          <View style={[styles.topHeaderNav, { maxWidth: isDesktop ? 1100 : isTablet ? 760 : '100%' }]}>
            <View style={styles.headerLeftGroup}>
              <View style={styles.titleTextWrapper}>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.logoTitleText}>SPORT</Text>
                  <Text style={styles.logoVerseText}>VERSE</Text>
                  <View style={styles.gatePill}>
                    <Text style={styles.gatePillText}>VERIFICATION</Text>
                  </View>
                </View>
                <Text style={styles.headerSubtext}>PLATFORM REGISTRATION GATE</Text>
              </View>
            </View>

            <TouchableOpacity onPress={onExitToHome || onLogout} style={styles.exitNavBtn} activeOpacity={0.8}>
              <Text style={styles.exitNavBtnText}>Exit to Home</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: isMobile ? 12 : isDesktop ? 32 : 18, paddingTop: 16, paddingBottom: 110 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.container, { maxWidth: isDesktop ? 1100 : isTablet ? 760 : '100%' }]}>

            {/* Notice Banner */}
            <View style={styles.noticeBox}>
              <Text style={styles.noticeIcon}>⚡</Text>
              <View style={styles.noticeTextContainer}>
                <Text style={styles.noticeTitle}>Platform Registration Required</Text>
                <Text style={styles.noticeDesc}>
                  Complete your one-time platform fee of ₹{feeAmount} to activate your Ground Owner Dashboard and start receiving venue bookings.
                </Text>
              </View>
            </View>

            {/* Registered Ground Summary */}
            {user?.ground_name ? (
              <View style={styles.groundCard}>
                {user?.ground_image ? (
                  <Image source={{ uri: user.ground_image }} style={styles.groundThumb} resizeMode="cover" />
                ) : (
                  <View style={styles.groundPlaceholder}>
                    <Text style={{ fontSize: 24 }}>🏟️</Text>
                  </View>
                )}
                <View style={styles.groundInfo}>
                  <Text style={styles.groundLabel}>REGISTERED VENUE</Text>
                  <Text style={styles.groundName}>{user.ground_name}</Text>
                  <Text style={styles.groundPrice}>
                    ₹{user.price_in_rupees || '1,000'} / hour
                  </Text>
                  {Array.isArray(user.categories) && user.categories.length > 0 && (
                    <View style={styles.tagsRow}>
                      {user.categories.slice(0, 5).map((cat, idx) => (
                        <View key={idx} style={styles.tagBadge}>
                          <Text style={styles.tagText}>{cat}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ) : null}

            {/* Benefits Grid */}
            <Text style={styles.sectionHeader}>GROUND OWNER BENEFITS</Text>
            <View style={styles.benefitsGrid}>
              <View style={[styles.benefitCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                <Text style={styles.benefitIcon}>🏟️</Text>
                <Text style={styles.benefitTitle}>Direct Listing</Text>
                <Text style={styles.benefitSub}>Instant visibility to thousands of local athletes.</Text>
              </View>
              <View style={[styles.benefitCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                <Text style={styles.benefitIcon}>💰</Text>
                <Text style={styles.benefitTitle}>0% Commission</Text>
                <Text style={styles.benefitSub}>Keep 100% of your hourly rates directly in ₹.</Text>
              </View>
              <View style={[styles.benefitCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                <Text style={styles.benefitIcon}>📊</Text>
                <Text style={styles.benefitTitle}>AI Analytics</Text>
                <Text style={styles.benefitSub}>Peak occupancy forecasts & automated slot booking.</Text>
              </View>
              <View style={[styles.benefitCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                <Text style={styles.benefitIcon}>🛡️</Text>
                <Text style={styles.benefitTitle}>Verified Owner</Text>
                <Text style={styles.benefitSub}>Official verification badge for higher trust.</Text>
              </View>
            </View>

            {/* Payment Section */}
            <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 20 }}>
              <View style={{ flex: isDesktop ? 1.4 : undefined }}>
                <Text style={styles.sectionHeader}>SELECT PAYMENT METHOD</Text>
                <View style={styles.methodsContainer}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setSelectedMethod('upi')}
                    style={[styles.methodCard, selectedMethod === 'upi' && styles.methodCardSelected]}
                  >
                    <View style={styles.methodRadio}>
                      {selectedMethod === 'upi' && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.methodIcon}>📱</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.methodTitle}>Instant UPI / GPay / PhonePe</Text>
                      <Text style={styles.methodSub}>Zero transaction fees • Instant activation</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setSelectedMethod('card')}
                    style={[styles.methodCard, selectedMethod === 'card' && styles.methodCardSelected]}
                  >
                    <View style={styles.methodRadio}>
                      {selectedMethod === 'card' && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.methodIcon}>💳</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.methodTitle}>Credit / Debit Card</Text>
                      <Text style={styles.methodSub}>Visa, Mastercard, RuPay, Maestro</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setSelectedMethod('netbanking')}
                    style={[styles.methodCard, selectedMethod === 'netbanking' && styles.methodCardSelected]}
                  >
                    <View style={styles.methodRadio}>
                      {selectedMethod === 'netbanking' && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.methodIcon}>🏦</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.methodTitle}>Net Banking</Text>
                      <Text style={styles.methodSub}>All major Indian nationalized & private banks</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ flex: isDesktop ? 1 : undefined, justifyContent: 'center' }}>
                <Text style={styles.sectionHeader}>ORDER SUMMARY</Text>
                <View style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Platform One-Time Fee</Text>
                    <Text style={styles.summaryVal}>₹{feeAmount}.00</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>GST / Platform Taxes (18%)</Text>
                    <Text style={[styles.summaryVal, { color: '#0284C7' }]}>INCLUDED</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>TOTAL PAYABLE</Text>
                    <Text style={styles.totalVal}>₹{feeAmount}.00</Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handlePayFee}
                    disabled={loading}
                    style={[styles.payBtn, { marginTop: 14 }]}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Text style={styles.payBtnText}>PAY PLATFORM FEE (₹{feeAmount})</Text>
                        <Text style={styles.payBtnArrow}>→</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <Text style={styles.secureText}>
                    🔒 256-bit Encrypted Secure Gateway • SportVerse Guarantee
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Navigation Dock */}
        <View style={styles.bottomNavDock}>
          <View style={styles.bottomNavCapsule}>
            <TouchableOpacity style={styles.bottomNavItem} activeOpacity={0.7}>
              <View style={styles.activeTopDot} />
              <MaterialCommunityIcons name="shield-check" size={22} color="#2563EB" />
              <Text style={[styles.bottomNavLabel, styles.bottomNavLabelActive]}>Payment</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onExitToHome || onLogout} style={styles.bottomNavItem} activeOpacity={0.7}>
              <MaterialCommunityIcons name="home-export-outline" size={22} color="#2563EB" />
              <Text style={[styles.bottomNavLabel, { color: '#2563EB', fontWeight: '800' }]}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Payment Success Overlay */}
      {showSuccessModal && (
        <View style={styles.successOverlay}>
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <Text style={styles.successSub}>
              Platform Registration Fee of ₹{feeAmount} received. Unlocking your Owner Dashboard now...
            </Text>
            <ActivityIndicator color="#2563EB" style={{ marginTop: 16 }} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? 6 : 0,
  },
  mainWrapper: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    position: 'relative',
  },
  scrollContent: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  container: {
    width: '100%',
  },

  /* Fixed Top Navigation Header Container */
  fixedHeaderContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#CBD5E1',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 8 : 4,
    paddingBottom: 4,
    zIndex: 999,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  topHeaderNav: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeIcon: {
    fontSize: 20,
  },
  titleTextWrapper: {
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logoTitleText: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  logoVerseText: {
    color: '#2563EB',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  gatePill: {
    backgroundColor: '#FFEDD5',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
  },
  gatePillText: {
    color: '#C2410C',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  headerSubtext: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 1,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exitNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  exitNavBtnText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '800',
  },

  noticeBox: {
    flexDirection: 'row',
    backgroundColor: '#FFEDD5',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  noticeIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  noticeTextContainer: {
    flex: 1,
  },
  noticeTitle: {
    color: '#C2410C',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  noticeDesc: {
    color: '#475569',
    fontSize: 12.5,
    lineHeight: 18,
  },

  groundCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 14,
    marginBottom: 22,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  groundThumb: {
    width: 72,
    height: 72,
    borderRadius: 14,
    marginRight: 14,
  },
  groundPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  groundInfo: {
    flex: 1,
  },
  groundLabel: {
    color: '#0284C7',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  groundName: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  groundPrice: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tagBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '600',
  },

  sectionHeader: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 12,
    marginTop: 4,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  benefitCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  benefitIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  benefitTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  benefitSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },

  methodsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  methodCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  methodRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2563EB',
  },
  methodIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  methodTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
  },
  methodSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 1,
  },

  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: '#475569',
    fontSize: 13.5,
  },
  summaryVal: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  totalLabel: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  totalVal: {
    color: '#2563EB',
    fontSize: 20,
    fontWeight: '900',
  },
  payBtn: {
    backgroundColor: '#2563EB',
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
    marginRight: 6,
  },
  payBtnArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  secureText: {
    color: '#64748B',
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 10,
  },

  /* Fixed Bottom Navigation Dock */
  bottomNavDock: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 999,
  },
  bottomNavCapsule: {
    width: '100%',
    maxWidth: 480,
    height: 64,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    position: 'relative',
  },
  activeTopDot: {
    position: 'absolute',
    top: 6,
    width: 20,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#2563EB',
  },
  bottomNavLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  bottomNavLabelActive: {
    color: '#2563EB',
    fontWeight: '900',
  },

  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 999,
  },
  successBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  successIcon: {
    fontSize: 52,
    marginBottom: 14,
  },
  successTitle: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 8,
  },
  successSub: {
    color: '#475569',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
});
