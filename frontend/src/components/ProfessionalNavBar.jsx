import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const TABS = [
  {
    key: 'home',
    label: 'Home',
    activeIcon: 'home-variant',
    inactiveIcon: 'home-variant-outline',
  },
  {
    key: 'ai',
    label: 'AI Coach',
    activeIcon: 'creation',
    inactiveIcon: 'creation-outline',
  },
  {
    key: 'community',
    label: 'Community',
    activeIcon: 'account-group',
    inactiveIcon: 'account-group-outline',
  },
  {
    key: 'shop',
    label: 'Shop',
    activeIcon: 'storefront',
    inactiveIcon: 'storefront-outline',
  },
  {
    key: 'profile',
    label: 'Profile',
    activeIcon: 'account-circle',
    inactiveIcon: 'account-circle-outline',
  },
];

export const ProfessionalNavBar = ({ activeTab, onSelectTab, bottomInset = 6 }) => {
  return (
    <View style={[styles.outerContainer, { bottom: Math.max(bottomInset, 4) }]}>

      <View style={styles.navBarWrapper}>
        {/* Luxury Capsule Dock */}
        <View style={styles.navDockCard}>
          {/* Navigation Items Row */}
          <View style={styles.tabsRow}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  onPress={() => onSelectTab(tab.key)}
                  style={styles.tabItem}
                  activeOpacity={0.7}
                >
                  {/* Top Active Glowing Indicator Line */}
                  {isActive && <View style={styles.topActiveIndicator} />}

                  <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                    <MaterialCommunityIcons
                      name={isActive ? tab.activeIcon : tab.inactiveIcon}
                      size={isActive ? 23 : 21}
                      color={isActive ? '#2563EB' : '#94A3B8'}
                    />
                  </View>

                  <Text
                    style={[
                      styles.tabLabel,
                      isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                    ]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>

                  {/* Active Neon Accent Dot Below */}
                  {isActive && <View style={styles.bottomActiveDot} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 999,
  },
  navBarWrapper: {
    width: '100%',
    maxWidth: 480,
  },
  navDockCard: {
    width: '100%',
    height: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    paddingHorizontal: 6,
    position: 'relative',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 9,
    justifyContent: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    position: 'relative',
  },
  topActiveIndicator: {
    position: 'absolute',
    top: 5,
    width: 22,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#2563EB', // Electric Royal Blue
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  iconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    transform: [{ scale: 1.08 }],
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#2563EB', // Vibrant Blue Text
    fontWeight: '900',
  },
  tabLabelInactive: {
    color: '#64748B', // Slate Gray Text
    fontWeight: '600',
  },
  bottomActiveDot: {
    position: 'absolute',
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2563EB',
  },
});
