import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const UserIcon = ({ color = '#64748B', size = 18 }) => (
  <View style={[styles.iconContainer, { width: size, height: size }]}>
    <View style={[styles.head, { borderColor: color }]} />
    <View style={[styles.body, { borderColor: color }]} />
  </View>
);

export const MailIcon = ({ color = '#64748B', size = 18 }) => (
  <View style={[styles.mailContainer, { width: size, height: size * 0.7, borderColor: color }]}>
    <View style={[styles.mailLineLeft, { backgroundColor: color }]} />
    <View style={[styles.mailLineRight, { backgroundColor: color }]} />
  </View>
);

export const LockIcon = ({ color = '#64748B', size = 18 }) => (
  <View style={[styles.lockContainer, { width: size * 0.8, height: size }]}>
    <View style={[styles.lockShackle, { borderColor: color }]} />
    <View style={[styles.lockBody, { borderColor: color, backgroundColor: 'transparent' }]} />
  </View>
);

export const ShieldIcon = ({ color = '#64748B', size = 18 }) => (
  <View style={[styles.shieldContainer, { width: size, height: size }]}>
    <View style={[styles.shieldShape, { borderColor: color }]}>
      <Text style={{ color, fontSize: 9, fontWeight: 'bold' }}>✓</Text>
    </View>
  </View>
);

export const EyeIcon = ({ color = '#64748B', size = 18, isOff = false }) => (
  <View style={[styles.eyeContainer, { width: size, height: size * 0.7 }]}>
    <View style={[styles.eyeOval, { borderColor: color }]} />
    <View style={[styles.eyePupil, { backgroundColor: color }]} />
    {isOff && <View style={[styles.eyeStrike, { backgroundColor: color }]} />}
  </View>
);

export const GoogleLogo = () => (
  <View style={styles.googleContainer}>
    <Text style={styles.googleG}>G</Text>
  </View>
);

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  head: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    marginBottom: 1,
  },
  body: {
    width: 14,
    height: 7,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderWidth: 1.5,
    borderBottomWidth: 0,
  },
  mailContainer: {
    borderWidth: 1.5,
    borderRadius: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  mailLineLeft: {
    position: 'absolute',
    top: 2,
    left: 0,
    width: 8,
    height: 1.5,
    transform: [{ rotate: '30deg' }],
  },
  mailLineRight: {
    position: 'absolute',
    top: 2,
    right: 0,
    width: 8,
    height: 1.5,
    transform: [{ rotate: '-30deg' }],
  },
  lockContainer: {
    alignItems: 'center',
  },
  lockShackle: {
    width: 8,
    height: 7,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1.5,
    borderBottomWidth: 0,
  },
  lockBody: {
    width: 14,
    height: 10,
    borderRadius: 2,
    borderWidth: 1.5,
  },
  shieldContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldShape: {
    width: 14,
    height: 16,
    borderWidth: 1.5,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  eyeOval: {
    width: 16,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  eyePupil: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  eyeStrike: {
    position: 'absolute',
    width: 18,
    height: 1.5,
    transform: [{ rotate: '-45deg' }],
  },
  googleContainer: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    color: '#4285F4',
    fontWeight: '900',
    fontSize: 16,
  },
});
