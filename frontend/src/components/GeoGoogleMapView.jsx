import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Linking,
  Platform,
  TextInput,
  useWindowDimensions,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { apiService } from '../services/api';

// Haversine Distance Calculation Formula (Returns km)
const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Radius of Earth in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10;
};

// Base Default Grounds
export const BASE_GROUNDS_GEO_DATA = [
  {
    id: 'g1',
    name: 'Champion Turf',
    sport: 'Football',
    icon: '⚽',
    address: '700 Stadium Road, City Sports Hub',
    latOffset: 0.008,
    lngOffset: 0.012,
    price: '₹800/hr',
    priceVal: 800,
    rating: 4.9,
    img: require('../../assets/tennis_court_banner.png'),
  },
  {
    id: 'g2',
    name: 'Arena Court',
    sport: 'Badminton',
    icon: '🏸',
    address: '42 Bayview Ave, Sports District',
    latOffset: -0.006,
    lngOffset: 0.009,
    price: '₹500/hr',
    priceVal: 500,
    rating: 4.8,
    img: require('../../assets/workout_banner.png'),
  },
  {
    id: 'g3',
    name: 'Ace Arena Tennis Court',
    sport: 'Tennis',
    icon: '🎾',
    address: '124 Grand Sports Way, Central District',
    latOffset: 0.014,
    lngOffset: -0.011,
    price: '₹1200/hr',
    priceVal: 1200,
    rating: 4.8,
    img: require('../../assets/tennis_court_banner.png'),
  },
  {
    id: 'g4',
    name: 'Skyline Sports Complex',
    sport: 'Basketball',
    icon: '🏀',
    address: '850 Skyline Blvd, Metro Center',
    latOffset: -0.012,
    lngOffset: -0.014,
    price: '₹1500/hr',
    priceVal: 1500,
    rating: 4.9,
    img: require('../../assets/skyline_sports_banner.png'),
  },
  {
    id: 'g5',
    name: 'Velocity Swim Club',
    sport: 'Swimming',
    icon: '🏊',
    address: '105 Aquatic Way, Ocean View',
    latOffset: 0.022,
    lngOffset: 0.018,
    price: '₹900/hr',
    priceVal: 900,
    rating: 4.6,
    img: require('../../assets/workout_banner.png'),
  },
];

export const NEARBY_GROUNDS_GEO_DATA = BASE_GROUNDS_GEO_DATA;

export const GeoGoogleMapView = ({
  visible = false,
  onClose,
  initialGroundName = null,
  onSelectBookingGround,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const insets = useSafeAreaInsets();
  const topPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 12
  );

  // User Geolocation State
  const [userLocation, setUserLocation] = useState({
    latitude: 19.1943,
    longitude: 72.9702,
    addressName: 'Thane, India',
    isLive: false,
  });

  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGround, setSelectedGround] = useState(null);
  const [mapImgErrCount, setMapImgErrCount] = useState(0);

  // High-Resolution OpenStreetMap / Yandex Tile Provider
  const getOpenStreetMapTileUrl = (lat, lng) => {
    if (!lat || !lng) return '';
    if (mapImgErrCount === 0) {
      return `https://static-maps.yandex.ru/1.x/?l=map&lang=en_US&pt=${lng},${lat},pm2rdm&z=14&size=650,320`;
    }
    if (mapImgErrCount === 1) {
      return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=650&height=320&center=lonlat:${lng},${lat}&zoom=14&marker=lonlat:${lng},${lat};color:%23ff0000;size:medium&apiKey=c5c4c1a551fb437dbbe67406a6c478a5`;
    }
    return `https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=650&q=80`;
  };

  // Request & Fetch Current Device GPS Location (Non-blocking instant load)
  const getCurrentLocation = async () => {
    setIsLocating(true);
    try {
      if (Platform.OS !== 'web') {
        // Try instant last known position first (0ms delay!)
        try {
          const lastKnown = await Location.getLastKnownPositionAsync({});
          if (lastKnown && lastKnown.coords) {
            setUserLocation({
              latitude: lastKnown.coords.latitude,
              longitude: lastKnown.coords.longitude,
              addressName: 'Your Location',
              isLive: true,
            });
            setIsLocating(false);
          }
        } catch (err) {
          // ignore
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const current = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }).catch(() => null);

          if (current && current.coords) {
            setUserLocation({
              latitude: current.coords.latitude,
              longitude: current.coords.longitude,
              addressName: 'Your Location',
              isLive: true,
            });
          }
        }
      } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserLocation({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              addressName: 'Your Location',
              isLive: true,
            });
          },
          (err) => console.warn('Geolocation note:', err),
          { timeout: 5000 }
        );
      }
    } catch (e) {
      console.warn('Location error:', e);
    } finally {
      setIsLocating(false);
    }
  };

  const [dbGrounds, setDbGrounds] = useState([]);

  useEffect(() => {
    getCurrentLocation();
    let isMounted = true;
    const fetchDatabaseGrounds = async () => {
      try {
        const res = await apiService.getAllGrounds();
        if (isMounted && res && Array.isArray(res.grounds) && res.grounds.length > 0) {
          setDbGrounds(res.grounds);
        }
      } catch (err) {
        console.warn('Database ground fetch error:', err);
      }
    };
    fetchDatabaseGrounds();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeGroundList = dbGrounds.length > 0 ? dbGrounds : BASE_GROUNDS_GEO_DATA;

  // Compute ground coordinates & distance dynamically from database
  const dynamicGrounds = activeGroundList.map((base, idx) => {
    const lat = base.latitude || (userLocation.latitude + (base.latOffset || 0.005));
    const lng = base.longitude || (userLocation.longitude + (base.lngOffset || 0.005));
    const dist = calculateDistanceKm(
      userLocation.latitude,
      userLocation.longitude,
      lat,
      lng
    );

    const categoriesList = Array.isArray(base.categories) ? base.categories : [];
    const sportName = categoriesList.length > 0 ? categoriesList[0] : (base.sport || 'Sports');
    const iconTag = categoriesList.includes('Football')
      ? '⚽'
      : categoriesList.includes('Badminton')
      ? '🏸'
      : categoriesList.includes('Tennis')
      ? '🎾'
      : categoriesList.includes('Basketball')
      ? '🏀'
      : categoriesList.includes('Swimming')
      ? '🏊'
      : (base.icon || '🏟️');

    let imageProp = require('../../assets/tennis_court_banner.png');
    if (base.ground_image && typeof base.ground_image === 'string' && base.ground_image.startsWith('http')) {
      imageProp = { uri: base.ground_image };
    } else if (base.img) {
      imageProp = base.img;
    }

    return {
      id: base.id || base._id || `g_${idx}`,
      name: base.ground_name || base.name || 'SportVerse Arena',
      sport: sportName,
      icon: iconTag,
      address: base.ground_location || base.address || 'City Sports Center',
      price: base.price_in_rupees ? `₹${base.price_in_rupees}/hr` : (base.price || '₹1200/hr'),
      priceVal: base.price_in_rupees || base.priceVal || 1200,
      rating: base.rating || 4.8,
      latitude: lat,
      longitude: lng,
      computedDistanceKm: dist || 1.8,
      img: imageProp,
    };
  });

  // Sort grounds in ascending order based on distance from user's current location (nearest first)
  const sortedDynamicGrounds = [...dynamicGrounds].sort(
    (a, b) => (a.computedDistanceKm ?? 999) - (b.computedDistanceKm ?? 999)
  );

  useEffect(() => {
    if (sortedDynamicGrounds.length > 0) {
      if (initialGroundName) {
        const found = sortedDynamicGrounds.find(
          (g) => g.name.toLowerCase() === initialGroundName.toLowerCase()
        );
        if (found) {
          setSelectedGround(found);
          return;
        }
      }
      setSelectedGround((prev) => {
        if (!prev) return sortedDynamicGrounds[0];
        const match = sortedDynamicGrounds.find((g) => g.id === prev.id);
        return match || sortedDynamicGrounds[0];
      });
    }
  }, [userLocation.latitude, userLocation.longitude]);

  // Filter grounds by search query (sorted nearest first)
  const filteredGrounds = sortedDynamicGrounds.filter((ground) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      ground.name.toLowerCase().includes(q) ||
      ground.sport.toLowerCase().includes(q) ||
      ground.address.toLowerCase().includes(q)
    );
  });

  const activeGround = selectedGround || sortedDynamicGrounds[0];

  // Open Native Directions in Maps
  const handleOpenDirections = (ground) => {
    if (!ground) return;
    const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${ground.latitude},${ground.longitude}&origin=${userLocation.latitude},${userLocation.longitude}`;
    Linking.openURL(webUrl).catch(() => Alert.alert('Error', 'Could not open maps.'));
  };

  const renderContent = () => (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" translucent={false} />

      {/* 1. HEADER: OpenStreetMap */}
      <View style={styles.topHeader}>
        <View style={styles.headerTitleRow}>
          <Text style={{ fontSize: 22, marginRight: 8 }}>🗺️</Text>
          <Text style={styles.headerTitleText}>OpenStreetMap</Text>
        </View>

        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.8}>
            <Text style={styles.closeBtnText}>✕ Close</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 2. SEARCH GROUND INPUT BAR */}
      <View style={styles.searchBarContainer}>
        <Ionicons name="search" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Ground"
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          onPress={getCurrentLocation}
          disabled={isLocating}
          style={styles.gpsLocBtn}
          activeOpacity={0.8}
        >
          {isLocating ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="locate" size={16} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* MAIN CONTENT SCROLLVIEW */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 3. OPENSTREETMAP INTERACTIVE VISUAL BOX */}
        <View style={[styles.mapBoxContainer, { height: isDesktop ? 340 : 220 }]}>
          {Platform.OS === 'web' ? (
            <iframe
              title="OpenStreetMap Location View"
              width="100%"
              height="100%"
              style={{ border: 0, borderRadius: 14 }}
              src={`https://maps.google.com/maps?q=${activeGround.latitude},${activeGround.longitude}&t=m&z=14&ie=UTF8&iwloc=&output=embed`}
            />
          ) : (
            <TouchableOpacity
              onPress={() => handleOpenDirections(activeGround)}
              style={styles.nativeMapImageWrapper}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: getOpenStreetMapTileUrl(activeGround.latitude, activeGround.longitude) }}
                onError={() => setMapImgErrCount((prev) => prev + 1)}
                style={styles.nativeMapImage}
                resizeMode="cover"
              />
              <View style={styles.userPinBadge}>
                <Text style={{ fontSize: 16 }}>📍</Text>
                <Text style={styles.userPinBadgeText}>You</Text>
              </View>
              <View style={styles.groundPinBadge}>
                <Text style={{ fontSize: 18 }}>{activeGround.icon}</Text>
                <Text style={styles.groundPinBadgeText}>{activeGround.name.split(' ')[0]}</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Floating Pin Indicator Bar */}
          <View style={styles.mapOverlayPill}>
            <Text style={{ fontSize: 16, marginRight: 6 }}>📍</Text>
            <Text style={styles.mapOverlayPillText} numberOfLines={1}>
              {activeGround.name} ({activeGround.computedDistanceKm} km away)
            </Text>
          </View>
        </View>

        {/* 4. NEARBY GROUNDS SECTION */}
        <View style={styles.nearbySectionContainer}>
          <Text style={styles.nearbySectionTitle}>Nearby Grounds</Text>

          {filteredGrounds.map((ground) => {
            const isSelected = activeGround.id === ground.id;
            return (
              <View
                key={ground.id}
                style={[
                  styles.groundCard,
                  isSelected && styles.groundCardSelected,
                ]}
              >
                {/* Row 1: Icon + Title */}
                <TouchableOpacity
                  onPress={() => setSelectedGround(ground)}
                  style={styles.cardHeaderRow}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 22, marginRight: 8 }}>{ground.icon}</Text>
                  <Text style={styles.cardTitleText} numberOfLines={1}>
                    {ground.name}
                  </Text>
                </TouchableOpacity>

                {/* Row 2: ⭐ Rating & Price */}
                <View style={styles.cardMetaRow}>
                  <View style={styles.ratingBadge}>
                    <Text style={styles.ratingText}>⭐ {ground.rating}</Text>
                  </View>
                  <Text style={styles.priceText}>{ground.price}</Text>
                </View>

                {/* Row 3: 📍 Distance & [Book] Button */}
                <View style={styles.cardFooterRow}>
                  <TouchableOpacity
                    onPress={() => handleOpenDirections(ground)}
                    style={styles.distanceGroup}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="location-sharp" size={15} color="#10B981" style={{ marginRight: 4 }} />
                    <Text style={styles.distanceText}>{ground.computedDistanceKm} km</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      if (onSelectBookingGround) {
                        onSelectBookingGround(ground);
                        if (onClose) onClose();
                      } else {
                        handleOpenDirections(ground);
                      }
                    }}
                    style={styles.bookBtn}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.bookBtnText}>Book</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {filteredGrounds.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={{ fontSize: 28, marginBottom: 6 }}>🔍</Text>
              <Text style={styles.emptyTitle}>No Grounds Found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );

  if (visible && onClose) {
    return (
      <Modal animationType="slide" transparent={false} visible={visible} onRequestClose={onClose}>
        <View style={styles.modalSafeArea}>{renderContent()}</View>
      </Modal>
    );
  }

  return renderContent();
};

const styles = StyleSheet.create({
  modalSafeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 14,
  },

  /* 1. TOP HEADER */
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    marginBottom: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.3,
  },
  closeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  closeBtnText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },

  /* 2. SEARCH BAR */
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  gpsLocBtn: {
    backgroundColor: '#2563EB',
    padding: 8,
    borderRadius: 8,
    marginLeft: 6,
  },

  /* 3. MAP BOX */
  mapBoxContainer: {
    height: 220,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  nativeMapImageWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  nativeMapImage: {
    width: '100%',
    height: '100%',
  },
  userPinBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    gap: 4,
  },
  userPinBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  groundPinBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(37, 99, 235, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    gap: 4,
  },
  groundPinBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  mapOverlayPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  mapOverlayPillText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },

  /* 4. NEARBY GROUNDS SECTION */
  nearbySectionContainer: {
    gap: 10,
  },
  nearbySectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  groundCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  groundCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: 'rgba(37, 99, 235, 0.15)',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
    flex: 1,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  ratingBadge: {
    backgroundColor: 'rgba(234, 179, 8, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    color: '#FACC15',
    fontSize: 12,
    fontWeight: '800',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#34D399',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
  },
  distanceGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '700',
  },
  bookBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  emptyTitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default GeoGoogleMapView;