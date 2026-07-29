import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../styles/theme';

export const HeaderLogo = ({ title, subtitle, showBadge = true }) => {
  return (
    <View style={styles.container}>
      {showBadge && (
        <View style={styles.brandRow}>
          <Text style={styles.brandText}>
            SPORT<Text style={styles.brandVerse}>VERSE</Text> AI
          </Text>
        </View>
      )}
      {title && <Text style={styles.titleText}>{title}</Text>}
      {subtitle && <Text style={styles.subtitleText}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  brandRow: {
    marginBottom: 8,
  },
  brandText: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 2.5,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  brandVerse: {
    color: COLORS.primaryBlue,
  },
  titleText: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitleText: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 320,
  },
});
