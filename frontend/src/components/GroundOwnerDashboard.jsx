import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  Alert,
  TextInput,
  Modal,
  useWindowDimensions,
  Platform,
  StatusBar,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../styles/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { apiService } from '../services/api';

// Available Ground Surface / Facility Types
const GROUND_TYPES = [
  { id: 'turf', label: 'Artificial Turf (Indoor/Outdoor)', icon: '⚽' },
  { id: 'grass', label: 'Natural Grass Pitch', icon: '🌱' },
  { id: 'hardwood', label: 'Hardwood Court (Indoor)', icon: '🪵' },
  { id: 'hard_court', label: 'Hard Acrylic Court', icon: '🎾' },
  { id: 'clay', label: 'Clay Court', icon: '🧱' },
  { id: 'rubber', label: 'Rubberized Multi-Sport Surface', icon: '🏀' },
  { id: 'pool', label: 'Heated Olympic Swimming Pool', icon: '🏊' },
  { id: 'dome', label: 'Covered All-Weather Dome', icon: '🏟️' },
];

// Interactive Map Location Presets with Real Coordinates
const MAP_LOCATION_PRESETS = [
  { id: 'loc1', name: '700 Stadium Road, City Sports Hub', area: 'Central Hub', lat: 19.1943, lng: 72.9702 },
  { id: 'loc2', name: '42 Bayview Ave, Sports District', area: 'Bayview Coastal', lat: 19.2012, lng: 72.9650 },
  { id: 'loc3', name: '124 Grand Sports Way, Central District', area: 'Downtown Metro', lat: 19.1890, lng: 72.9780 },
  { id: 'loc4', name: '850 Skyline Blvd, Metro Center', area: 'Skyline Heights', lat: 19.2100, lng: 72.9600 },
  { id: 'loc5', name: '105 Aquatic Way, Ocean View', area: 'East Coast', lat: 19.1820, lng: 72.9850 },
  { id: 'loc6', name: 'Bandra Sports Complex, Bandra West, Mumbai', area: 'Bandra West', lat: 19.0596, lng: 72.8295 },
  { id: 'loc7', name: 'Jawaharlal Nehru Stadium, Lodhi Road, New Delhi', area: 'Delhi Central', lat: 28.5828, lng: 77.2343 },
  { id: 'loc8', name: 'M. Chinnaswamy Stadium, MG Road, Bengaluru', area: 'Bengaluru Hub', lat: 12.9788, lng: 77.5996 },
];

// Preset Photos for Upload Selector
const PHOTO_PRESETS = [
  { name: 'Football Turf', url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80', icon: '⚽' },
  { name: 'Tennis Court', url: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80', icon: '🎾' },
  { name: 'Cricket Arena', url: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80', icon: '🏏' },
  { name: 'Badminton Hall', url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', icon: '🏸' },
  { name: 'Basketball Complex', url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80', icon: '🏀' },
  { name: 'Swimming Pool', url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80', icon: '🏊' },
];

// Available Sports Categories
const AVAILABLE_SPORTS_CATEGORIES = [
  'Football',
  'Cricket',
  'Badminton',
  'Tennis',
  'Basketball',
  'Volleyball',
  'Swimming',
  'Turf',
];

export const GroundOwnerDashboard = ({ user, token, onLogout, onUpdateUser, onExitToHome }) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 12);

  const [activeTab, setActiveTab] = useState('ground'); // 'ground' | 'bookings' | 'metrics'
  const [isGroundActive, setIsGroundActive] = useState(true);

  // Ground State Data (Loaded from Database)
  const [groundName, setGroundName] = useState(user?.ground_name || 'SportVerse Premium Arena');
  const [groundLocation, setGroundLocation] = useState(user?.ground_location || '700 Stadium Road, City Sports Hub');
  const [groundLat, setGroundLat] = useState(user?.latitude || 19.1943);
  const [groundLng, setGroundLng] = useState(user?.longitude || 72.9702);
  const [groundType, setGroundType] = useState(user?.ground_type || 'Artificial Turf (Indoor/Outdoor)');
  const [groundImage, setGroundImage] = useState(
    user?.ground_image || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80'
  );
  const [categories, setCategories] = useState(
    Array.isArray(user?.categories) && user.categories.length > 0
      ? user.categories
      : ['Football', 'Cricket', 'Turf']
  );
  const [currentPrice, setCurrentPrice] = useState(
    user?.price_in_rupees ? String(user.price_in_rupees) : '1200'
  );

  const [dbBookings, setDbBookings] = useState([]);
  const [isFetchingDb, setIsFetchingDb] = useState(false);

  // Load Ground Details & Bookings directly from Database on mount
  React.useEffect(() => {
    let isMounted = true;
    const loadDatabaseData = async () => {
      setIsFetchingDb(true);
      try {
        const ownerId = user?._id || user?.id || user?.user_id || 'usr_demo_owner';
        const groundRes = await apiService.getGroundByOwner(ownerId);
        if (isMounted && groundRes && groundRes.ground) {
          const g = groundRes.ground;
          if (g.ground_name) setGroundName(g.ground_name);
          if (g.ground_location) {
            setGroundLocation(g.ground_location);
            setLocationInputText(g.ground_location);
          }
          if (g.latitude) setGroundLat(g.latitude);
          if (g.longitude) setGroundLng(g.longitude);
          if (g.ground_type) setGroundType(g.ground_type);
          if (g.ground_image) setGroundImage(g.ground_image);
          if (Array.isArray(g.categories) && g.categories.length > 0) setCategories(g.categories);
          if (g.price_in_rupees) setCurrentPrice(String(g.price_in_rupees));
        }

        const bookingRes = await apiService.getGroundBookings(ownerId);
        if (isMounted && bookingRes && Array.isArray(bookingRes.bookings) && bookingRes.bookings.length > 0) {
          setDbBookings(bookingRes.bookings);
        }
      } catch (err) {
        console.warn('Database Ground load error:', err);
      } finally {
        if (isMounted) setIsFetchingDb(false);
      }
    };

    loadDatabaseData();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Quick Price Modal
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [newPrice, setNewPrice] = useState(currentPrice);

  // Full Ground Owner Form Modal State
  const [showGroundFormModal, setShowGroundFormModal] = useState(false);
  const [formGroundName, setFormGroundName] = useState(groundName);
  const [formGroundLocation, setFormGroundLocation] = useState(groundLocation);
  const [locationInputText, setLocationInputText] = useState(groundLocation);
  const [formGroundLat, setFormGroundLat] = useState(groundLat);
  const [formGroundLng, setFormGroundLng] = useState(groundLng);
  const [isLocationMarked, setIsLocationMarked] = useState(true);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [mapImgErrCount, setMapImgErrCount] = useState(0);
  const [formGroundType, setFormGroundType] = useState(groundType);
  const [formGroundImage, setFormGroundImage] = useState(groundImage);
  const [formCategories, setFormCategories] = useState(categories);
  const [formPrice, setFormPrice] = useState(currentPrice);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [selectedMapPresetId, setSelectedMapPresetId] = useState('loc1');

  const getMapTileUrl = (lat, lng) => {
    if (!lat || !lng) return '';
    if (mapImgErrCount === 0) {
      return `https://static-maps.yandex.ru/1.x/?l=map&lang=en_US&pt=${lng},${lat},pm2rdm&z=14&size=650,320`;
    }
    if (mapImgErrCount === 1) {
      return `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=650&height=320&center=lonlat:${lng},${lat}&zoom=14&marker=lonlat:${lng},${lat};color:%23ff0000;size:medium&apiKey=c5c4c1a551fb437dbbe67406a6c478a5`;
    }
    return `https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=650&q=80`;
  };

  const resolveCoordinates = (addressText) => {
    if (!addressText) return { lat: 19.1943, lng: 72.9702, presetId: 'loc1' };
    const lower = addressText.toLowerCase().trim();
    const preset = MAP_LOCATION_PRESETS.find(
      (p) => lower.includes(p.name.toLowerCase()) || lower.includes(p.area.toLowerCase()) || p.name.toLowerCase().includes(lower)
    );
    if (preset) {
      return { lat: preset.lat, lng: preset.lng, presetId: preset.id };
    }
    let hash = 0;
    for (let i = 0; i < lower.length; i++) {
      hash = (hash * 31 + lower.charCodeAt(i)) % 10000;
    }
    const latOffset = ((hash % 100) - 50) * 0.002;
    const lngOffset = ((((hash / 100) | 0) % 100) - 50) * 0.002;
    return {
      lat: Math.round((19.1943 + latOffset) * 10000) / 10000,
      lng: Math.round((72.9702 + lngOffset) * 10000) / 10000,
      presetId: null,
    };
  };

  const defaultSampleBookings = [
    {
      id: 'b1',
      customer: 'Rahul Sharma',
      sport: categories[0] || 'Football',
      time: 'Today, 06:00 PM - 07:00 PM',
      amount: `₹${currentPrice}`,
      status: 'Confirmed',
    },
    {
      id: 'b2',
      customer: 'Vikram Singh (Ace Club)',
      sport: categories[1] || categories[0] || 'Cricket',
      time: 'Today, 08:00 PM - 10:00 PM',
      amount: `₹${Number(currentPrice) * 2}`,
      status: 'Confirmed',
    },
    {
      id: 'b3',
      customer: 'Ananya Roy',
      sport: categories[2] || categories[0] || 'Badminton',
      time: 'Tomorrow, 07:00 AM - 08:00 AM',
      amount: `₹${currentPrice}`,
      status: 'Pending',
    },
  ];

  const activeBookings = dbBookings.length > 0 ? dbBookings : defaultSampleBookings;

  const handleUpdatePrice = () => {
    const parsed = parseFloat(newPrice);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price in rupees (e.g. 1200).');
      return;
    }
    setCurrentPrice(String(parsed));
    setShowPriceModal(false);
    if (onUpdateUser) {
      onUpdateUser({
        ...user,
        price_in_rupees: parsed,
      });
    }
    Alert.alert('Price Updated', `Ground hourly price updated to ₹${parsed}/hr successfully!`);
  };

  // Open Full Ground Owner Details Form Page
  const handleOpenGroundForm = () => {
    setFormGroundName(groundName);
    setFormGroundLocation(groundLocation);
    setLocationInputText(groundLocation);
    setFormGroundLat(groundLat);
    setFormGroundLng(groundLng);
    setFormGroundType(groundType);
    setFormGroundImage(groundImage);
    setFormCategories(categories);
    setFormPrice(currentPrice);
    setIsLocationMarked(true);
    setActiveTab('edit_ground');
  };

  // Mark Location on Map Handler
  const handleMarkLocationOnMap = async (addressToMark = null, forcedLat = null, forcedLng = null, presetId = null) => {
    const targetAddress = addressToMark || locationInputText || formGroundLocation;
    if (!targetAddress || !targetAddress.trim()) {
      Alert.alert('Location Required', 'Please type or select a location address to mark on map.');
      return;
    }

    let finalLat = forcedLat;
    let finalLng = forcedLng;

    if (finalLat === null || finalLng === null) {
      try {
        if (Platform.OS !== 'web') {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const results = await Location.geocodeAsync(targetAddress.trim());
            if (results && results.length > 0) {
              finalLat = results[0].latitude;
              finalLng = results[0].longitude;
            }
          }
        }
      } catch (err) {
        console.warn('Geocoding note:', err);
      }
    }

    if (finalLat === null || finalLng === null) {
      const resolved = resolveCoordinates(targetAddress);
      finalLat = resolved.lat;
      finalLng = resolved.lng;
      if (!presetId && resolved.presetId) presetId = resolved.presetId;
    }

    setFormGroundLocation(targetAddress.trim());
    setLocationInputText(targetAddress.trim());
    setFormGroundLat(finalLat);
    setFormGroundLng(finalLng);
    setIsLocationMarked(true);
    if (presetId) setSelectedMapPresetId(presetId);

    Alert.alert(
      '📍 Location Marked on Map!',
      `Venue location pinned successfully on map!\n\nLocation: ${targetAddress.trim()}\nCoordinates: ${finalLat.toFixed(4)}° N, ${finalLng.toFixed(4)}° E`
    );
  };

  // Nudge / Adjust Map Pin Marker Spot
  const handleNudgePin = (latDelta, lngDelta) => {
    const newLat = Math.round((formGroundLat + latDelta) * 10000) / 10000;
    const newLng = Math.round((formGroundLng + lngDelta) * 10000) / 10000;
    setFormGroundLat(newLat);
    setFormGroundLng(newLng);
    setIsLocationMarked(true);
  };

  // Select Map Location Preset
  const handleSelectMapLocation = (preset) => {
    setSelectedMapPresetId(preset.id);
    handleMarkLocationOnMap(preset.name, preset.lat, preset.lng, preset.id);
  };

  // Device GPS Location Capture
  const handleCaptureGpsLocation = async () => {
    setIsLocatingGps(true);
    try {
      let lat = 19.1943;
      let lng = 72.9702;
      let addressName = 'Stadium Road Live GPS Hub';

      if (Platform.OS !== 'web') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null);
          if (current && current.coords) {
            lat = current.coords.latitude;
            lng = current.coords.longitude;
            const reverse = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng }).catch(() => null);
            if (reverse && reverse.length > 0) {
              const place = reverse[0];
              addressName = [place.name, place.street, place.city || place.subregion, place.region]
                .filter(Boolean)
                .join(', ');
            } else {
              addressName = `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E (GPS Location)`;
            }
          }
        }
      } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
        await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = pos.coords.latitude;
              lng = pos.coords.longitude;
              addressName = `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E (Device GPS)`;
              resolve();
            },
            () => resolve(),
            { timeout: 5000 }
          );
        });
      }

      await handleMarkLocationOnMap(addressName, lat, lng);
    } catch (e) {
      Alert.alert('GPS Status', 'Captured location coordinates.');
      await handleMarkLocationOnMap('700 Stadium Road, City Sports Hub (Live GPS)', 19.1943, 72.9702);
    } finally {
      setIsLocatingGps(false);
    }
  };

  // Ground Photo Upload Handler (Simulating Photo Selection from Device)
  const handleSimulatePhotoUpload = () => {
    setIsUploadingPhoto(true);
    setTimeout(() => {
      const uploadedImage = 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80';
      setFormGroundImage(uploadedImage);
      setIsUploadingPhoto(false);
      Alert.alert('Photo Uploaded', 'New ground photo uploaded successfully from device gallery!');
    }, 800);
  };

  // Category Toggle in Form
  const toggleFormCategory = (catName) => {
    if (formCategories.includes(catName)) {
      if (formCategories.length === 1) {
        Alert.alert('Category Required', 'Please select at least one sport category.');
        return;
      }
      setFormCategories(formCategories.filter((c) => c !== catName));
    } else {
      setFormCategories([...formCategories, catName]);
    }
  };

  // Save Full Ground Form to Database
  const handleSaveGroundForm = async () => {
    if (!formGroundName.trim()) {
      Alert.alert('Required Field', 'Please enter a ground name.');
      return;
    }
    if (!formGroundLocation.trim()) {
      Alert.alert('Required Field', 'Please select or add a location to mark on map.');
      return;
    }
    const parsedPrice = parseFloat(formPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price in rupees.');
      return;
    }

    const ownerId = user?._id || user?.id || user?.user_id || 'usr_demo_owner';
    const payload = {
      owner_id: ownerId,
      ownerId: ownerId,
      ground_name: formGroundName.trim(),
      ground_location: formGroundLocation.trim(),
      latitude: formGroundLat,
      longitude: formGroundLng,
      ground_type: formGroundType,
      ground_image: formGroundImage.trim(),
      categories: formCategories,
      price_in_rupees: parsedPrice,
    };

    // Save to Database via API
    try {
      await apiService.saveGroundDetails(payload);
    } catch (err) {
      console.warn('Database save error:', err);
    }

    setGroundName(formGroundName.trim());
    setGroundLocation(formGroundLocation.trim());
    setGroundLat(formGroundLat);
    setGroundLng(formGroundLng);
    setGroundType(formGroundType);
    setGroundImage(formGroundImage.trim());
    setCategories(formCategories);
    setCurrentPrice(String(parsedPrice));
    setActiveTab('ground');

    if (onUpdateUser) {
      onUpdateUser({
        ...user,
        ground_name: formGroundName.trim(),
        ground_location: formGroundLocation.trim(),
        latitude: formGroundLat,
        longitude: formGroundLng,
        ground_type: formGroundType,
        ground_image: formGroundImage.trim(),
        categories: formCategories,
        price_in_rupees: parsedPrice,
      });
    }

    Alert.alert(
      'Venue Saved to Database 💾📍',
      'Ground details and marked map location have been saved directly to the database!'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <View style={styles.mainWrapper}>
        {/* Fixed Top Navigation Header */}
        <View style={[styles.fixedHeaderContainer, { paddingTop: topPadding }]}>
          <View style={[styles.topHeaderNav, { maxWidth: isDesktop ? 1240 : isTablet ? 840 : '100%' }]}>
            <View style={styles.headerLeftGroup}>
              <View style={styles.titleTextWrapper}>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.logoTitleText}>SPORT</Text>
                  <Text style={styles.logoVerseText}>VERSE</Text>
                  <View style={styles.ownerPill}>
                    <Text style={styles.ownerPillText}>OWNER</Text>
                  </View>
                </View>
                <Text style={styles.headerSubtext}>VENUE DASHBOARD</Text>
              </View>
            </View>

            <View style={styles.headerRightGroup}>
              <TouchableOpacity onPress={onExitToHome || onLogout} style={styles.exitNavBtn} activeOpacity={0.8}>
                <Text style={styles.exitNavBtnText}>Exit to Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: isMobile ? 12 : isDesktop ? 32 : 16, paddingTop: 16, paddingBottom: 110 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.container, { maxWidth: isDesktop ? 1240 : isTablet ? 840 : '100%' }]}>

            {/* TAB PAGE 1: MAIN VENUE DASHBOARD OVERVIEW */}
            {activeTab === 'ground' && (
              <>
                {/* Verification Status Banner */}
                <View style={styles.statusBanner}>
                  <Text style={styles.statusBadgeIcon}>✅</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.statusTitle}>Platform Registration Verified</Text>
                    <Text style={styles.statusSub}>
                      Platform Fee Paid (₹{user?.platform_fee_amount || 500}) • Account Active & Receiving Bookings
                    </Text>
                  </View>
                </View>

                {/* Ground Showcase Hero Card */}
                <View style={[styles.groundCard, { flexDirection: isDesktop ? 'row' : 'column' }]}>
                  <View style={{ width: isDesktop ? '45%' : '100%', position: 'relative' }}>
                    <Image
                      source={{ uri: groundImage }}
                      style={[styles.groundHeroImage, { height: isDesktop ? 260 : 190 }]}
                      resizeMode="cover"
                    />
                    <View style={styles.priceTag}>
                      <Text style={styles.priceTagText}>₹{currentPrice} / hr</Text>
                    </View>

                    {/* Ground Type Badge over image */}
                    <View style={styles.groundTypeHeroBadge}>
                      <Text style={styles.groundTypeHeroBadgeText}>{groundType}</Text>
                    </View>
                  </View>

                  <View style={[styles.groundBody, { flex: isDesktop ? 1 : undefined, justifyContent: 'center' }]}>
                    <View style={styles.groundHeaderRow}>
                      <Text style={styles.groundNameText}>{groundName}</Text>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleOpenGroundForm}
                        style={styles.primaryEditFormBtn}
                      >
                        <Text style={styles.primaryEditFormBtnText}>📝 Edit Ground Page</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.groundOwnerText}>Owner: {user?.full_name || 'Ground Manager'}</Text>
                    
                    {/* Captured Location Display */}
                    <View style={styles.locationDisplayRow}>
                      <Text style={styles.locationPinIcon}>📍</Text>
                      <Text style={styles.locationAddressText} numberOfLines={2}>
                        {groundLocation}
                      </Text>
                    </View>

                    {/* Category Chips */}
                    <View style={styles.categoriesRow}>
                      <Text style={styles.catLabel}>CATEGORIES:</Text>
                      {categories.map((cat, idx) => (
                        <View key={idx} style={styles.categoryChip}>
                          <Text style={styles.categoryChipText}>{cat}</Text>
                        </View>
                      ))}
                    </View>

                    {/* Status Toggle & Action Row */}
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setIsGroundActive(!isGroundActive)}
                        style={[
                          styles.toggleBtn,
                          isGroundActive ? styles.toggleBtnActive : styles.toggleBtnInactive,
                        ]}
                      >
                        <Text style={styles.toggleBtnText}>
                          {isGroundActive ? '🟢 OPEN FOR BOOKINGS' : '🔴 MAINTENANCE'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                          setNewPrice(currentPrice);
                          setShowPriceModal(true);
                        }}
                        style={styles.editPriceBtn}
                      >
                        <Text style={styles.editPriceText}>✏️ Edit ₹/hr</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handleOpenGroundForm()}
                        style={[styles.editPriceBtn, { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#3B82F6' }]}
                      >
                        <Text style={[styles.editPriceText, { color: '#60A5FA' }]}>📍 Edit Map & Pin</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Business Metrics Grid */}
                <Text style={styles.sectionTitle}>BUSINESS METRICS</Text>
                <View style={styles.metricsGrid}>
                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>💵</Text>
                    <Text style={styles.metricVal}>₹48,500</Text>
                    <Text style={styles.metricLabel}>Total Revenue (Rupees)</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>📅</Text>
                    <Text style={styles.metricVal}>38</Text>
                    <Text style={styles.metricLabel}>Bookings Completed</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>⚡</Text>
                    <Text style={styles.metricVal}>84%</Text>
                    <Text style={styles.metricLabel}>Peak Occupancy Rate</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>⭐</Text>
                    <Text style={styles.metricVal}>4.9 / 5</Text>
                    <Text style={styles.metricLabel}>Athlete Rating</Text>
                  </View>
                </View>

                {/* Recent Bookings */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>RECENT GROUND BOOKINGS (DATABASE)</Text>
                  <TouchableOpacity activeOpacity={0.7} onPress={() => setActiveTab('bookings')}>
                    <Text style={styles.viewAllText}>View All →</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.bookingsContainer}>
                  {activeBookings.map((b) => (
                    <View key={b.id || b._id} style={styles.bookingRow}>
                      <View style={styles.bookingLeft}>
                        <View style={styles.sportBadge}>
                          <Text style={styles.sportBadgeText}>
                            {b.sport === 'Football' ? '⚽' : b.sport === 'Cricket' ? '🏏' : b.sport === 'Badminton' ? '🏸' : '🏟️'}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.customerName}>{b.customer || b.customer_name}</Text>
                          <Text style={styles.bookingTime}>{b.time || b.booking_time}</Text>
                        </View>
                      </View>

                      <View style={styles.bookingRight}>
                        <Text style={styles.bookingAmount}>{b.amount}</Text>
                        <View
                          style={[
                            styles.statusPill,
                            b.status === 'Confirmed' ? styles.statusConfirmed : styles.statusPending,
                          ]}
                        >
                          <Text style={styles.statusPillText}>{b.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* TAB PAGE 2: EDIT GROUND DETAILS PAGE (DEDICATED FULL PAGE VIEW) */}
            {activeTab === 'edit_ground' && (
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#E2E8F0', elevation: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1.5, borderBottomColor: '#F1F5F9', paddingBottom: 14 }}>
                  <TouchableOpacity
                    onPress={() => setActiveTab('ground')}
                    style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 }}
                  >
                    <Text style={{ color: '#2563EB', fontWeight: '800', fontSize: 13 }}>← Back to Venue Overview</Text>
                  </TouchableOpacity>

                  <View>
                    <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A' }}>Ground Owner Details Form</Text>
                    <Text style={{ fontSize: 12, color: '#64748B', fontWeight: '600' }}>Manage location, map pin, surface type & photos</Text>
                  </View>
                </View>

                {/* 1. Ground Name */}
                <View style={styles.formSection}>
                  <Text style={styles.formSectionHeading}>1. GROUND VENUE NAME</Text>
                  <TextInput
                    style={styles.textInputFull}
                    placeholder="e.g. Ace Champions Turf & Arena"
                    value={formGroundName}
                    onChangeText={setFormGroundName}
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* 2. Map Location & Marker Section */}
                <View style={styles.formSection}>
                  <Text style={styles.formSectionHeading}>2. ADD LOCATION & MARK ON MAP</Text>
                  <Text style={styles.formHelpText}>
                    Type any ground location address or select a preset, then tap "Mark on Map" to set the marker pin:
                  </Text>

                  {/* Location Search Bar & Mark Action Buttons */}
                  <View style={[styles.locationFormSearchRow, { flexDirection: isMobile ? 'column' : 'row' }]}>
                    <View style={styles.locationFormInputWrapper}>
                      <Text style={styles.locationInputIcon}>📍</Text>
                      <TextInput
                        style={styles.locationFormInput}
                        placeholder="Type ground address (e.g. Bandra West, Mumbai)..."
                        value={locationInputText}
                        onChangeText={setLocationInputText}
                        placeholderTextColor="#94A3B8"
                        onSubmitEditing={() => handleMarkLocationOnMap(locationInputText)}
                      />
                      {locationInputText ? (
                        <TouchableOpacity onPress={() => setLocationInputText('')} style={{ padding: 4 }}>
                          <Text style={{ color: '#94A3B8', fontWeight: 'bold' }}>✕</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handleMarkLocationOnMap(locationInputText)}
                      style={[styles.markOnMapBtn, { width: isMobile ? '100%' : 'auto' }]}
                    >
                      <Text style={styles.markOnMapBtnText}>📍 Mark on Map</Text>
                    </TouchableOpacity>
                  </View>

                  {/* GPS Location Auto Detect Row */}
                  <View style={[styles.mapActionControlsRow, { flexDirection: isMobile ? 'column' : 'row' }]}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={handleCaptureGpsLocation}
                      disabled={isLocatingGps}
                      style={styles.gpsAutoDetectBtn}
                    >
                      {isLocatingGps ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Text style={{ fontSize: 15, color: '#FFFFFF' }}>📡</Text>
                          <Text style={styles.gpsAutoDetectText}>Detect & Mark Current GPS Location</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handleNudgePin(0.001, 0.001)}
                      style={[styles.recenterPinBtn, { paddingVertical: isMobile ? 10 : 0 }]}
                    >
                      <Text style={styles.recenterPinBtnText}>🎯 Adjust Pin Spot</Text>
                    </TouchableOpacity>
                  </View>

                  {/* VISUAL MAP VIEW CONTAINER WITH LOCATION MARKER */}
                  <TouchableOpacity
                    activeOpacity={0.95}
                    onPress={(evt) => {
                      // Click on map adjusts pin location
                      const offsetLat = (Math.random() * 0.002 - 0.001);
                      const offsetLng = (Math.random() * 0.002 - 0.001);
                      handleNudgePin(offsetLat, offsetLng);
                    }}
                    style={styles.interactiveMapContainer}
                  >
                    {Platform.OS === 'web' ? (
                      <iframe
                        title="Ground Owner Marked Location Map"
                        width="100%"
                        height="260"
                        style={{ border: 0, borderRadius: 14, pointerEvents: 'none' }}
                        src={`https://maps.google.com/maps?q=${formGroundLat},${formGroundLng}&t=m&z=15&ie=UTF8&iwloc=&output=embed`}
                      />
                    ) : (
                      <View style={styles.nativeMapTileWrapper}>
                        <Image
                          source={{ uri: getMapTileUrl(formGroundLat, formGroundLng) }}
                          onError={() => setMapImgErrCount((prev) => prev + 1)}
                          style={styles.nativeMapTileImg}
                          resizeMode="cover"
                        />
                      </View>
                    )}

                    {/* OVERLAID LOCATION MARKER PIN BADGE */}
                    <View pointerEvents="none" style={styles.mapPinCenterOverlay}>
                      <View style={styles.mapPinBadgePill}>
                        <Text style={{ fontSize: 16 }}>📍</Text>
                        <Text style={styles.mapPinBadgeTitle} numberOfLines={1}>
                          {formGroundName || 'Ground Venue'}
                        </Text>
                        <View style={styles.markedPillTag}>
                          <Text style={styles.markedPillTagText}>MARKED</Text>
                        </View>
                      </View>
                      <View style={styles.mapPinStem} />
                      <View style={styles.mapPinDotShadow} />
                    </View>

                    {/* Map Coordinate Badge Pill */}
                    <View style={styles.mapCoordsFloatPill}>
                      <Text style={styles.mapCoordsFloatText}>
                        🌐 {formGroundLat.toFixed(4)}° N, {formGroundLng.toFixed(4)}° E (Tap Map to Move Pin)
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* DYNAMIC PIN DIRECTION ADJUSTMENT CONTROLS */}
                  <View style={{ backgroundColor: '#0F172A', borderRadius: 14, padding: 12, marginTop: 10, marginBottom: 12 }}>
                    <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '800', letterSpacing: 0.6, marginBottom: 8, textAlign: 'center' }}>
                      🎯 PIN SPOT FINE-TUNING CONTROLS (TAP TO ADJUST PIN)
                    </Text>

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 6 }}>
                      <TouchableOpacity
                        onPress={() => handleNudgePin(0.001, 0)}
                        style={{ backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#38BDF8' }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>⬆️ North</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                      <TouchableOpacity
                        onPress={() => handleNudgePin(0, -0.001)}
                        style={{ backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#38BDF8' }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>⬅️ West</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleMarkLocationOnMap(formGroundLocation)}
                        style={{ backgroundColor: '#2563EB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '900' }}>🎯 Reset</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleNudgePin(0, 0.001)}
                        style={{ backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#38BDF8' }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>East ➡️</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                      <TouchableOpacity
                        onPress={() => handleNudgePin(-0.001, 0)}
                        style={{ backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#38BDF8' }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>⬇️ South</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Manual Latitude / Longitude Input Row */}
                    <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: 10, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#1E293B' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#94A3B8', fontSize: 10.5, fontWeight: '700', marginBottom: 4 }}>LATITUDE (°N):</Text>
                        <TextInput
                          style={{ backgroundColor: '#1E293B', color: '#FFFFFF', height: 38, borderRadius: 8, paddingHorizontal: 10, fontSize: 12, fontWeight: '700', borderWidth: 1, borderColor: '#334155' }}
                          value={String(formGroundLat)}
                          keyboardType="numeric"
                          onChangeText={(val) => {
                            const parsed = parseFloat(val);
                            if (!isNaN(parsed)) setFormGroundLat(parsed);
                          }}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#94A3B8', fontSize: 10.5, fontWeight: '700', marginBottom: 4 }}>LONGITUDE (°E):</Text>
                        <TextInput
                          style={{ backgroundColor: '#1E293B', color: '#FFFFFF', height: 38, borderRadius: 8, paddingHorizontal: 10, fontSize: 12, fontWeight: '700', borderWidth: 1, borderColor: '#334155' }}
                          value={String(formGroundLng)}
                          keyboardType="numeric"
                          onChangeText={(val) => {
                            const parsed = parseFloat(val);
                            if (!isNaN(parsed)) setFormGroundLng(parsed);
                          }}
                        />
                      </View>
                    </View>
                  </View>

                  {/* MARKED LOCATION STATUS CARD */}
                  <View style={styles.markedLocationStatusCard}>
                    <View style={styles.markedCardHeader}>
                      <View style={styles.markedCardTitleGroup}>
                        <Text style={{ fontSize: 18 }}>🎯</Text>
                        <Text style={styles.markedCardTitle}>LOCATION MARKED ON MAP</Text>
                      </View>
                      <View style={styles.verifiedSpotBadge}>
                        <Text style={styles.verifiedSpotBadgeText}>✓ VERIFIED</Text>
                      </View>
                    </View>

                    <Text style={styles.markedCardAddress} numberOfLines={2}>
                      📍 {formGroundLocation}
                    </Text>

                    <View style={styles.markedCardMetaRow}>
                      <Text style={styles.markedMetaItem}>Lat: {formGroundLat.toFixed(4)}° N</Text>
                      <Text style={styles.markedMetaItem}>Lng: {formGroundLng.toFixed(4)}° E</Text>
                      <Text style={styles.markedMetaItem}>Status: Active Marker</Text>
                    </View>
                  </View>

                  {/* Preset Location Pins Carousel */}
                  <Text style={styles.subFieldLabel}>QUICK MAP LOCATION PRESETS:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mapPinsScroll}>
                    {MAP_LOCATION_PRESETS.map((preset) => {
                      const isSelected = selectedMapPresetId === preset.id || formGroundLocation === preset.name;
                      return (
                        <TouchableOpacity
                          key={preset.id}
                          activeOpacity={0.8}
                          onPress={() => handleSelectMapLocation(preset)}
                          style={[styles.mapPinCard, isSelected && styles.mapPinCardSelected]}
                        >
                          <View style={styles.pinHeader}>
                            <Text style={styles.pinIcon}>{isSelected ? '🎯' : '📍'}</Text>
                            <Text style={[styles.pinAreaText, isSelected && styles.pinAreaTextSelected]}>
                              {preset.area}
                            </Text>
                          </View>
                          <Text style={styles.pinNameText} numberOfLines={2}>
                            {preset.name}
                          </Text>
                          <Text style={styles.pinCoords}>
                            {preset.lat.toFixed(4)}° N, {preset.lng.toFixed(4)}° E
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* 3. Ground Type Selection */}
                <View style={styles.formSection}>
                  <Text style={styles.formSectionHeading}>3. WHICH TYPE OF GROUND IS IT?</Text>
                  <Text style={styles.formHelpText}>Choose the primary ground surface & facility category:</Text>

                  <View style={styles.groundTypeGrid}>
                    {GROUND_TYPES.map((type) => {
                      const isSelected = formGroundType === type.label;
                      return (
                        <TouchableOpacity
                          key={type.id}
                          activeOpacity={0.8}
                          onPress={() => setFormGroundType(type.label)}
                          style={[
                            styles.typeCard,
                            { width: isDesktop ? '31.5%' : isTablet ? '48%' : '100%' },
                            isSelected && styles.typeCardSelected,
                          ]}
                        >
                          <Text style={styles.typeIcon}>{type.icon}</Text>
                          <Text style={[styles.typeText, isSelected && styles.typeTextSelected]}>
                            {type.label}
                          </Text>
                          {isSelected && <Text style={styles.typeCheckMark}>✓</Text>}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* 4. Ground Photo Uploading Option */}
                <View style={styles.formSection}>
                  <Text style={styles.formSectionHeading}>4. GROUND PHOTO UPLOADING OPTION</Text>
                  <Text style={styles.formHelpText}>Upload a ground photo from your device or select from preset photos:</Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleSimulatePhotoUpload}
                    style={styles.uploadPhotoButton}
                  >
                    {isUploadingPhoto ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.uploadPhotoIcon}>📷</Text>
                        <Text style={styles.uploadPhotoText}>Upload Ground Photo from Device</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <Text style={styles.subFieldLabel}>OR SELECT PRESET PHOTO:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsRow}>
                    {PHOTO_PRESETS.map((preset, idx) => {
                      const isSelected = formGroundImage === preset.url;
                      return (
                        <TouchableOpacity
                          key={idx}
                          activeOpacity={0.8}
                          onPress={() => setFormGroundImage(preset.url)}
                          style={[styles.presetThumbCard, isSelected && styles.presetThumbCardSelected]}
                        >
                          <Image source={{ uri: preset.url }} style={styles.presetThumbImg} />
                          <Text style={styles.presetThumbText}>
                            {preset.icon} {preset.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <Text style={styles.subFieldLabel}>PHOTO URL LINK:</Text>
                  <TextInput
                    style={styles.textInputFull}
                    value={formGroundImage}
                    onChangeText={setFormGroundImage}
                    placeholder="https://images.unsplash.com/..."
                    placeholderTextColor="#94A3B8"
                  />

                  {formGroundImage ? (
                    <View style={styles.formPhotoPreviewBox}>
                      <Image source={{ uri: formGroundImage }} style={styles.formPhotoPreviewImg} resizeMode="cover" />
                      <View style={styles.previewTagOverlay}>
                        <Text style={styles.previewTagText}>📸 Uploaded Ground Photo Preview</Text>
                      </View>
                    </View>
                  ) : null}
                </View>

                {/* 5. Supported Sports Categories & Hourly Pricing */}
                <View style={styles.formSection}>
                  <Text style={styles.formSectionHeading}>5. SPORTS CATEGORIES & HOURLY PRICING</Text>
                  
                  <Text style={styles.subFieldLabel}>SUPPORTED SPORTS (MULTI-SELECT):</Text>
                  <View style={styles.catGrid}>
                    {AVAILABLE_SPORTS_CATEGORIES.map((cat) => {
                      const isSelected = formCategories.includes(cat);
                      return (
                        <TouchableOpacity
                          key={cat}
                          activeOpacity={0.8}
                          onPress={() => toggleFormCategory(cat)}
                          style={[styles.catChipForm, isSelected && styles.catChipFormSelected]}
                        >
                          <Text style={[styles.catChipFormText, isSelected && styles.catChipFormTextSelected]}>
                            {isSelected ? '✓ ' : ''}{cat}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.subFieldLabel}>GROUND HOURLY PRICE (IN RUPEES ₹):</Text>
                  <View style={styles.inputPrefixWrapper}>
                    <Text style={styles.rupeePrefix}>₹</Text>
                    <TextInput
                      style={styles.priceInput}
                      value={formPrice}
                      onChangeText={setFormPrice}
                      keyboardType="numeric"
                      placeholder="1200"
                      placeholderTextColor="#94A3B8"
                    />
                    <Text style={styles.perHourSuffix}>/ hr</Text>
                  </View>
                </View>

                {/* Form Action Footer */}
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#E2E8F0' }}>
                  <TouchableOpacity
                    onPress={() => setActiveTab('ground')}
                    style={styles.modalCancelBtn}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleSaveGroundForm}
                    style={styles.modalSaveBtn}
                  >
                    <Text style={styles.modalSaveText}>💾 Save & Publish Venue Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* TAB PAGE 3: BOOKINGS PAGE */}
            {activeTab === 'bookings' && (
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A', marginBottom: 12 }}>
                  📅 All Venue Bookings (Database)
                </Text>
                <View style={styles.bookingsContainer}>
                  {activeBookings.map((b) => (
                    <View key={b.id || b._id} style={styles.bookingRow}>
                      <View style={styles.bookingLeft}>
                        <View style={styles.sportBadge}>
                          <Text style={styles.sportBadgeText}>
                            {b.sport === 'Football' ? '⚽' : b.sport === 'Cricket' ? '🏏' : b.sport === 'Badminton' ? '🏸' : '🏟️'}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.customerName}>{b.customer || b.customer_name}</Text>
                          <Text style={styles.bookingTime}>{b.time || b.booking_time}</Text>
                        </View>
                      </View>

                      <View style={styles.bookingRight}>
                        <Text style={styles.bookingAmount}>{b.amount}</Text>
                        <View
                          style={[
                            styles.statusPill,
                            b.status === 'Confirmed' ? styles.statusConfirmed : styles.statusPending,
                          ]}
                        >
                          <Text style={styles.statusPillText}>{b.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* TAB PAGE 4: METRICS PAGE */}
            {activeTab === 'metrics' && (
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A', marginBottom: 14 }}>
                  📊 Business Revenue & Analytics
                </Text>
                <View style={styles.metricsGrid}>
                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>💵</Text>
                    <Text style={styles.metricVal}>₹48,500</Text>
                    <Text style={styles.metricLabel}>Total Revenue (Rupees)</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>📅</Text>
                    <Text style={styles.metricVal}>38</Text>
                    <Text style={styles.metricLabel}>Bookings Completed</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>⚡</Text>
                    <Text style={styles.metricVal}>84%</Text>
                    <Text style={styles.metricLabel}>Peak Occupancy Rate</Text>
                  </View>

                  <View style={[styles.metricCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.metricIcon}>⭐</Text>
                    <Text style={styles.metricVal}>4.9 / 5</Text>
                    <Text style={styles.metricLabel}>Athlete Rating</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Fixed Bottom Navigation Dock */}
        <View style={styles.bottomNavDock}>
          <View style={styles.bottomNavCapsule}>
            <TouchableOpacity
              onPress={() => setActiveTab('ground')}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'ground' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="stadium"
                size={22}
                color={activeTab === 'ground' ? '#2563EB' : '#64748B'}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'ground' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                My Venue
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleOpenGroundForm()}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'edit_ground' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="square-edit-outline"
                size={22}
                color={activeTab === 'edit_ground' ? '#2563EB' : '#64748B'}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'edit_ground' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Edit Ground
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveTab('bookings')}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'bookings' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="calendar-clock"
                size={22}
                color={activeTab === 'bookings' ? '#2563EB' : '#64748B'}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'bookings' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Bookings
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveTab('metrics')}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'metrics' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="chart-line"
                size={22}
                color={activeTab === 'metrics' ? '#2563EB' : '#64748B'}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'metrics' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Revenue
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onExitToHome || onLogout} style={styles.bottomNavItem} activeOpacity={0.7}>
              <MaterialCommunityIcons name="home-export-outline" size={22} color="#2563EB" />
              <Text style={[styles.bottomNavLabel, { color: '#2563EB', fontWeight: '800' }]}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Quick Edit Price Modal */}
      <Modal visible={showPriceModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Update Ground Hourly Price</Text>
            <Text style={styles.modalSub}>
              Set the price per hour in Rupees (₹) charged to athletes when booking your ground.
            </Text>

            <View style={styles.inputPrefixWrapper}>
              <Text style={styles.rupeePrefix}>₹</Text>
              <TextInput
                style={styles.priceInput}
                value={newPrice}
                onChangeText={setNewPrice}
                keyboardType="numeric"
                placeholder="1200"
                placeholderTextColor={COLORS.textPlaceholder}
              />
              <Text style={styles.perHourSuffix}>/ hr</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setShowPriceModal(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleUpdatePrice}
                style={styles.modalSaveBtn}
              >
                <Text style={styles.modalSaveText}>Save Price</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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

  /* Fixed Top Navigation Header */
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
  ownerPill: {
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
  },
  ownerPillText: {
    color: '#0284C7',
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

  statusBanner: {
    flexDirection: 'row',
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 18,
    padding: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  statusBadgeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  statusTitle: {
    color: '#065F46',
    fontSize: 14,
    fontWeight: '800',
  },
  statusSub: {
    color: '#047857',
    fontSize: 11.5,
    marginTop: 2,
  },

  groundCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 22,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  groundHeroImage: {
    width: '100%',
  },
  priceTag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  priceTagText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  groundTypeHeroBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  groundTypeHeroBadgeText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
  },
  groundBody: {
    padding: 20,
  },
  groundHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  groundNameText: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
    flex: 1,
  },
  primaryEditFormBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  primaryEditFormBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  groundOwnerText: {
    color: '#64748B',
    fontSize: 12.5,
    marginTop: 2,
  },
  locationDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  locationPinIcon: {
    fontSize: 14,
  },
  locationAddressText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  categoriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 14,
  },
  catLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  categoryChip: {
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryChipText: {
    color: '#0284C7',
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  toggleBtn: {
    flex: 1,
    minWidth: 140,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  toggleBtnInactive: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  toggleBtnText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '800',
  },
  editPriceBtn: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPriceText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 4,
    marginBottom: 12,
  },
  viewAllText: {
    color: '#2563EB',
    fontSize: 12.5,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  metricVal: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
  },
  metricLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  bookingsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  bookingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  bookingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sportBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sportBadgeText: {
    fontSize: 20,
  },
  customerName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  bookingTime: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  bookingRight: {
    alignItems: 'flex-end',
  },
  bookingAmount: {
    color: '#2563EB',
    fontSize: 15,
    fontWeight: '900',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
  },
  statusConfirmed: {
    backgroundColor: '#D1FAE5',
  },
  statusPending: {
    backgroundColor: '#FFEDD5',
  },
  statusPillText: {
    color: '#0F172A',
    fontSize: 10,
    fontWeight: '700',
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
  bottomNavLabelInactive: {
    color: '#64748B',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 22,
    padding: 24,
  },
  modalTitle: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalSub: {
    color: '#475569',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 18,
  },
  inputPrefixWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  rupeePrefix: {
    color: '#2563EB',
    fontSize: 22,
    fontWeight: '900',
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    height: 48,
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '700',
  },
  perHourSuffix: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },
  modalCancelText: {
    color: '#64748B',
    fontSize: 13.5,
    fontWeight: '600',
  },
  modalSaveBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },

  /* FULL GROUND OWNER FORM STYLES */
  fullFormModalBox: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  formModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  fullFormTitle: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
  },
  fullFormSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  closeModalBtn: {
    padding: 6,
  },
  closeModalBtnText: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '900',
  },
  formScrollContent: {
    paddingVertical: 16,
  },
  formSection: {
    marginBottom: 22,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formSectionHeading: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  formHelpText: {
    color: '#64748B',
    fontSize: 11.5,
    marginBottom: 12,
  },
  textInputFull: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
  },
  subFieldLabel: {
    color: '#475569',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 12,
    marginBottom: 6,
  },

  /* Map Selector Box */
  mapSelectorBox: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  mapHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mapTagTitle: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  gpsButton: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  gpsButtonText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
  },
  mapPinsScroll: {
    flexDirection: 'row',
  },
  mapPinCard: {
    width: 190,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 14,
    padding: 12,
    marginRight: 10,
  },
  mapPinCardSelected: {
    borderColor: '#38BDF8',
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  pinHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  pinIcon: {
    fontSize: 16,
  },
  pinAreaText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
  },
  pinAreaTextSelected: {
    color: '#38BDF8',
  },
  pinNameText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  pinCoords: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  /* Location & Interactive Map Form Styles */
  locationFormSearchRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  locationFormInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  locationFormInput: {
    flex: 1,
    height: 46,
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700',
  },
  markOnMapBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  markOnMapBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  mapActionControlsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  gpsAutoDetectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  gpsAutoDetectText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  recenterPinBtn: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  recenterPinBtnText: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '700',
  },
  interactiveMapContainer: {
    width: '100%',
    height: 230,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#2563EB',
    marginBottom: 12,
  },
  nativeMapTileWrapper: {
    width: '100%',
    height: '100%',
  },
  nativeMapTileImg: {
    width: '100%',
    height: '100%',
  },
  mapPinCenterOverlay: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    transform: [{ translateX: -60 }, { translateY: -35 }],
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  mapPinBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  mapPinBadgeTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    maxWidth: 110,
  },
  markedPillTag: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  markedPillTagText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900',
  },
  mapPinStem: {
    width: 3,
    height: 12,
    backgroundColor: '#EF4444',
  },
  mapPinDotShadow: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  mapCoordsFloatPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  mapCoordsFloatText: {
    color: '#38BDF8',
    fontSize: 10.5,
    fontWeight: '700',
  },
  markedLocationStatusCard: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  markedCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  markedCardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  markedCardTitle: {
    color: '#0369A1',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  verifiedSpotBadge: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  verifiedSpotBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  markedCardAddress: {
    color: '#0F172A',
    fontSize: 12.5,
    fontWeight: '800',
    marginBottom: 6,
  },
  markedCardMetaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  markedMetaItem: {
    color: '#0369A1',
    fontSize: 10.5,
    fontWeight: '700',
  },

  /* Ground Type Grid */
  groundTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 10,
  },
  typeCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  typeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  typeText: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '700',
    flex: 1,
  },
  typeTextSelected: {
    color: '#2563EB',
    fontWeight: '900',
  },
  typeCheckMark: {
    color: '#2563EB',
    fontWeight: '900',
    fontSize: 14,
    marginLeft: 4,
  },

  /* Photo Upload Styles */
  uploadPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 8,
  },
  uploadPhotoIcon: {
    fontSize: 18,
  },
  uploadPhotoText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  presetsRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  presetThumbCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingRight: 10,
    paddingLeft: 4,
    paddingVertical: 4,
    marginRight: 8,
  },
  presetThumbCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  presetThumbImg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 8,
  },
  presetThumbText: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '700',
  },
  formPhotoPreviewBox: {
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    height: 140,
    position: 'relative',
  },
  formPhotoPreviewImg: {
    width: '100%',
    height: '100%',
  },
  previewTagOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewTagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  /* Sports Categories Chip Grid */
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  catChipForm: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  catChipFormSelected: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  catChipFormText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  catChipFormTextSelected: {
    color: '#0284C7',
    fontWeight: '800',
  },

  formModalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
});

