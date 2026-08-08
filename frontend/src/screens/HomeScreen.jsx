import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../styles/theme';
import { apiService } from '../services/api';
import { ProfileView } from '../components/ProfileView';
import { ProfessionalNavBar } from '../components/ProfessionalNavBar';
import { PlatformFeeGate } from '../components/PlatformFeeGate';
import { GroundOwnerDashboard } from '../components/GroundOwnerDashboard';
import { AdminDashboard } from '../components/AdminDashboard';
import { GeoGoogleMapView, NEARBY_GROUNDS_GEO_DATA } from '../components/GeoGoogleMapView';
import { Ionicons } from '@expo/vector-icons';


const SHOP_PRODUCTS = [
  {
    id: 'p1',
    name: 'Wilson Pro Staff 97 v14 Racket',
    category: 'Gear',
    price: 229.99,
    originalPrice: 269.99,
    rating: 4.9,
    reviews: 128,
    badge: 'BESTSELLER',
    icon: '🎾',
    bgColor: '#EFF6FF',
    desc: 'Precision control frame engineered for elite tennis players.',
  },
  {
    id: 'p2',
    name: 'Nike Air Zoom HyperSet Court Shoes',
    category: 'Footwear',
    price: 139.99,
    originalPrice: 159.99,
    rating: 4.8,
    reviews: 94,
    badge: 'NEW',
    icon: '👟',
    bgColor: '#FEF3C7',
    desc: 'Lightweight Zoom Air cushioning & lateral support for fast cuts.',
  },
  {
    id: 'p3',
    name: 'SportVerse AI Biometric Watch Ultra',
    category: 'Tech',
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.9,
    reviews: 210,
    badge: 'AI SYNCED',
    icon: '⌚',
    bgColor: '#DBEAFE',
    desc: 'Real-time HRV, VO2 Max, recovery score & automatic sport tracking.',
  },
  {
    id: 'p4',
    name: 'Yonex Astrox 99 Pro Badminton Racket',
    category: 'Gear',
    price: 189.99,
    originalPrice: 209.99,
    rating: 4.7,
    reviews: 76,
    badge: 'PRO CHOICE',
    icon: '🏸',
    bgColor: '#FCE7F3',
    desc: 'Steep attack & max power smashes with Rotational Generator System.',
  },
  {
    id: 'p5',
    name: 'Molten BG5000 Official FIBA Basketball',
    category: 'Gear',
    price: 59.99,
    originalPrice: 69.99,
    rating: 4.8,
    reviews: 150,
    badge: 'OFFICIAL',
    icon: '🏀',
    bgColor: '#FFEDD5',
    desc: 'Top-grain premium leather feel with optimal moisture management.',
  },
  {
    id: 'p6',
    name: 'HydroPeak Whey Isolate Protein (2.2kg)',
    category: 'Nutrition',
    price: 54.99,
    originalPrice: 64.99,
    rating: 4.9,
    reviews: 310,
    badge: 'POPULAR',
    icon: '🥤',
    bgColor: '#D1FAE5',
    desc: '27g ultra-pure isolate protein per scoop + 6g BCAAs for fast recovery.',
  },
  {
    id: 'p7',
    name: 'SportVerse Pro-Fit Athletic Compression Tee',
    category: 'Apparel',
    price: 34.99,
    originalPrice: 44.99,
    rating: 4.6,
    reviews: 52,
    badge: 'HOT',
    icon: '👕',
    bgColor: '#F1F5F9',
    desc: 'Moisture-wicking 4-way stretch fabric with targeted ventilation.',
  },
  {
    id: 'p8',
    name: 'Adidas FIFA World Match Football (Size 5)',
    category: 'Gear',
    price: 49.99,
    originalPrice: 59.99,
    rating: 4.8,
    reviews: 112,
    badge: 'MATCH BALL',
    icon: '⚽',
    bgColor: '#E0E7FF',
    desc: 'Thermally bonded seamless surface for predictable flight & touch.',
  },
];

export const HomeScreen = ({ user, token, onLogout, onUpdateUser }) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 6 : 4);
  const topInsetPadding = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 12);

  const [viewMode, setViewMode] = useState('default');

  // Navigation State: 'home' | 'bookings' | 'ai' | 'shop' | 'profile'
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Shop & Cart State
  const [shopCategory, setShopCategory] = useState('All');
  const [shopSearch, setShopSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState('Ace Arena Tennis');
  
  // Geo Google Map State
  const [showGeoMapModal, setShowGeoMapModal] = useState(false);
  const [selectedGeoGroundName, setSelectedGeoGroundName] = useState(null);
  
  // Notification Modal State
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', title: '✨ AI Insight Available', desc: 'Tennis recommendation based on your 94% recovery.', time: '5m ago', unread: true },
    { id: '2', title: '📅 Ace Arena Court Booked', desc: 'Outdoor Tennis Court #2 confirmed.', time: '1h ago', unread: true },
    { id: '3', title: '📈 Weekly Goal Reached', desc: 'You hit top 5% activity level in your area!', time: '1d ago', unread: false },
  ]);

  // Bookings Tab State
  const [selectedCategory, setSelectedCategory] = useState('Tennis');
  const [selectedSlot, setSelectedSlot] = useState('04:00 PM');
  const [myBookings, setMyBookings] = useState([
    { id: 'b1', title: 'Ace Arena Tennis Court', category: 'Tennis', slot: 'Today, 04:00 PM - 05:00 PM', status: 'CONFIRMED' },
    { id: 'b2', title: 'Skyline Sports Complex', category: 'Basketball', slot: 'Tomorrow, 06:00 PM - 07:00 PM', status: 'CONFIRMED' },
  ]);

  // AI Assistant Chat State
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { id: 'm1', sender: 'ai', text: 'Hello! Based on your 94% cardiovascular recovery and optimal weather, I recommend tennis today at Ace Arena.' },
  ]);

  // Super Admin States
  const [adminViewTab, setAdminViewTab] = useState('dashboard');
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');

  const isGroundOwner = user?.role === 'GroundOwner';
  const isAdmin =
    user?.role === 'Admin' || user?.role === 'Super Admin' || user?.email === 'tomshibu666@gmail.com';
  const isSuperAdmin = user?.role === 'Super Admin' || user?.email === 'tomshibu666@gmail.com';

  const [homeDbGrounds, setHomeDbGrounds] = useState([]);

  useEffect(() => {
    if (isSuperAdmin) {
      fetchUsers();
    }
    let isMounted = true;
    const loadHomeGrounds = async () => {
      try {
        const res = await apiService.getAllGrounds();
        if (isMounted && res && Array.isArray(res.grounds) && res.grounds.length > 0) {
          setHomeDbGrounds(res.grounds);
        }
      } catch (err) {
        console.warn('Home grounds fetch note:', err);
      }
    };
    loadHomeGrounds();
    return () => {
      isMounted = false;
    };
  }, [isSuperAdmin]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await apiService.getAllUsers();
      if (res && res.success && res.users) {
        setUsersList(res.users);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // CONDITIONAL PORTAL RETURNS FOR GROUND OWNER AND ADMIN DASHBOARDS
  if (isGroundOwner && viewMode === 'default') {
    if (!user?.platform_fee_paid) {
      return (
        <PlatformFeeGate
          user={user}
          token={token}
          apiService={apiService}
          onPaymentSuccess={(updatedUser) => {
            if (onUpdateUser) onUpdateUser(updatedUser);
          }}
          onLogout={onLogout}
          onExitToHome={() => setViewMode('userHome')}
        />
      );
    }

    return (
      <GroundOwnerDashboard
        user={user}
        token={token}
        onLogout={onLogout}
        onUpdateUser={onUpdateUser}
        onExitToHome={() => setViewMode('userHome')}
      />
    );
  }

  if (isAdmin && viewMode === 'default') {
    return (
      <AdminDashboard
        user={user}
        token={token}
        apiService={apiService}
        onLogout={onLogout}
        onExitToHome={() => setViewMode('userHome')}
      />
    );
  }

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'Super Admin' ? 'Normal User' : 'Super Admin';
    try {
      const res = await apiService.updateUserRole(targetUser.id, newRole);
      if (res.success) {
        Alert.alert('Role Updated', `${targetUser.fullName}'s role updated to ${newRole}`);
        fetchUsers();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to update role');
    }
  };

  const handleDeleteUser = (targetUser) => {
    if (targetUser.email === 'tomshibu666@gmail.com') {
      Alert.alert('Protected Account', 'The primary Super Admin account cannot be deleted.');
      return;
    }

    Alert.alert(
      'Confirm Deletion',
      `Delete user ${targetUser.fullName} (${targetUser.email}) from database?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const res = await apiService.deleteUser(targetUser.id);
            if (res.success) {
              Alert.alert('User Deleted', 'Account removed successfully.');
              fetchUsers();
            }
          },
        },
      ]
    );
  };

  const handleNewBooking = (categoryName) => {
    const newB = {
      id: 'b_' + Date.now(),
      title: `${categoryName} Court Slot`,
      category: categoryName,
      slot: `Selected Slot (${selectedSlot})`,
      status: 'CONFIRMED',
    };
    setMyBookings([newB, ...myBookings]);
    Alert.alert('Court Booked! 🎉', `Your ${categoryName} session for ${selectedSlot} is reserved.`);
  };

  const handleSendAiMessage = () => {
    if (!aiInput.trim()) return;
    const userMsg = { id: 'msg_' + Date.now(), sender: 'user', text: aiInput.trim() };
    setAiMessages((prev) => [...prev, userMsg]);
    const inputLower = aiInput.toLowerCase();
    setAiInput('');

    setTimeout(() => {
      let replyText = 'Your cardiovascular recovery is 94% optimal. Outdoor tennis or badminton is highly recommended for today!';
      if (
        inputLower.includes('map') ||
        inputLower.includes('location') ||
        inputLower.includes('geo') ||
        inputLower.includes('nearby') ||
        inputLower.includes('google')
      ) {
        replyText = '📍 Nearby Ground Locations on Geo Google Maps:\n• Ace Arena Tennis (2.4 mi) - 124 Grand Sports Way\n• Skyline Sports Complex (1.2 mi) - 850 Skyline Blvd\n• Metro Badminton Arena (3.1 mi) - 42 Bayview Ave\n• Champions Football Turf (0.8 mi) - 700 Stadium Rd\n\nOpening the interactive Geo Google Map location viewer now!';
        setShowGeoMapModal(true);
      } else if (inputLower.includes('court') || inputLower.includes('tennis') || inputLower.includes('venue')) {
        replyText = 'Ace Arena Tennis (2.4 miles away) has open outdoor courts at $15/hr today at 4:00 PM. Tap "Geo Map" on any venue card to view turn-by-turn Google Maps directions.';
      }
      setAiMessages((prev) => [...prev, { id: 'ai_' + Date.now(), sender: 'ai', text: replyText }]);
    }, 700);
  };

  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    Alert.alert('Added to Cart 🛒', `${product.name} added to your shopping cart.`);
  };

  const handleUpdateCartQty = (productId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const totalAmount = cart
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2);
    setCart([]);
    setShowCartModal(false);
    Alert.alert(
      'Order Confirmed! 🎉',
      `Thank you for your purchase of $${totalAmount}. Your sports gear will arrive in 2-3 business days!`
    );
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    .toFixed(2);

  const filteredProducts = SHOP_PRODUCTS.filter((p) => {
    const matchesCategory = shopCategory === 'All' || p.category === shopCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(shopSearch.toLowerCase()) ||
      p.desc.toLowerCase().includes(shopSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredUsers = usersList.filter(
    (u) =>
      u.fullName?.toLowerCase().includes(adminSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(adminSearch.toLowerCase())
  );

  const userName = user?.fullName ? user.fullName.split(' ')[0] : 'Alex';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <View style={styles.rootContainer}>
        {/* TOP NAVIGATION HEADER (MATCHING REFERENCE) */}
        <View style={[styles.topNavbar, { paddingTop: topInsetPadding }]}>
          <View style={[styles.topNavbarInner, { maxWidth: isDesktop ? 1240 : isTablet ? 840 : '100%' }]}>
            <View style={styles.brandRow}>
              <Text style={styles.logoTitleText}>SPORT</Text>
              <Text style={styles.logoVerseText}>VERSE</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {viewMode === 'userHome' && (isAdmin || isGroundOwner) && (
                <TouchableOpacity
                  onPress={() => setViewMode('default')}
                  style={[
                    styles.iconCircleBtn,
                    { backgroundColor: '#2563EB', borderColor: '#2563EB' },
                  ]}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isAdmin ? 'shield-checkmark' : 'briefcase'}
                    size={20}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              )}

              {/* TOP HEADER BOOKINGS ICON BUTTON */}
              <TouchableOpacity
                onPress={() => setActiveTab('bookings')}
                style={[
                  styles.iconCircleBtn,
                  activeTab === 'bookings' && { backgroundColor: '#2563EB', borderColor: '#2563EB' },
                ]}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={activeTab === 'bookings' ? 'calendar' : 'calendar-outline'}
                  size={20}
                  color={activeTab === 'bookings' ? '#FFFFFF' : '#0F172A'}
                />
              </TouchableOpacity>

              {/* NOTIFICATION BELL BUTTON */}
              <TouchableOpacity
                onPress={() => setShowNotifModal(true)}
                style={styles.iconCircleBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="notifications-outline" size={20} color="#0F172A" />
                {unreadCount > 0 && (
                  <View style={styles.notifBadgeDot}>
                    <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* MAIN SCROLL CONTENT */}
        <ScrollView contentContainerStyle={[styles.scrollContainer, { paddingTop: 16, paddingBottom: 115 + bottomInset }]} showsVerticalScrollIndicator={false}>
          <View style={styles.responsiveWrapper}>

            {/* ------------------ TAB 1: HOME (MATCHING REFERENCE DESIGN) ------------------ */}
            {activeTab === 'home' && (
              <>
                {/* Welcome Greeting */}
                <View style={styles.welcomeBlock}>
                  <Text style={styles.welcomeSubtext}>Welcome back,</Text>
                  <Text style={styles.welcomeTitle}>Hello, {userName}!</Text>
                </View>

                {/* Search & Filter Bar */}
                <View style={styles.searchFilterRow}>
                  <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search sports, venues, or trainers..."
                      placeholderTextColor="#94A3B8"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>
                  <TouchableOpacity style={styles.filterBtn} activeOpacity={0.8}>
                    <Text style={{ fontSize: 16 }}>🎛️</Text>
                  </TouchableOpacity>
                </View>

                {/* AI INSIGHT BANNER (ELECTRIC BLUE CARD MATCHING IMAGE) */}
                <View style={styles.aiInsightCard}>
                  <View style={styles.aiInsightBadge}>
                    <Text style={styles.aiInsightBadgeText}>✨ AI INSIGHT</Text>
                  </View>

                  <Text style={styles.aiInsightHeadline}>
                    Based on your activity, we recommend tennis today.
                  </Text>

                  <Text style={styles.aiInsightSubtext}>
                    Your cardiovascular recovery is optimal and the weather is perfect for outdoor courts.
                  </Text>

                  <TouchableOpacity
                    onPress={() => setActiveTab('bookings')}
                    style={styles.findCourtsBtn}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.findCourtsBtnText}>Find Courts →</Text>
                  </TouchableOpacity>
                </View>

                {/* TODAY'S ACTIVITY (2x2 GRID MATCHING IMAGE) */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitleCaps}>TODAY'S ACTIVITY</Text>
                </View>

                <View style={styles.activityGrid}>
                  {/* Step Goal Card (Mint Green Highlighted Card) */}
                  <View style={styles.mintStepCard}>
                    <View style={styles.stepHeaderRow}>
                      <Text style={{ fontSize: 20 }}>👟</Text>
                      <View style={styles.stepGoalPill}>
                        <Text style={styles.stepGoalPillText}>Step Goal: 10k</Text>
                      </View>
                    </View>
                    <Text style={styles.bigActivityValDark}>8,432</Text>
                    <Text style={styles.activityLabelDark}>Steps</Text>
                  </View>

                  {/* Calories Burned Card */}
                  <View style={styles.whiteActivityCard}>
                    <Text style={{ fontSize: 20, marginBottom: 12 }}>🔥</Text>
                    <Text style={styles.bigActivityVal}>540</Text>
                    <Text style={styles.activityLabel}>Calories Burned</Text>
                  </View>

                  {/* Active Minutes Card */}
                  <View style={styles.whiteActivityCard}>
                    <Text style={{ fontSize: 20, marginBottom: 12 }}>⏱️</Text>
                    <Text style={styles.bigActivityVal}>45</Text>
                    <Text style={styles.activityLabel}>Active Minutes</Text>
                  </View>

                  {/* Resting BPM Card */}
                  <View style={styles.whiteActivityCard}>
                    <Text style={{ fontSize: 20, marginBottom: 12 }}>❤️</Text>
                    <Text style={styles.bigActivityVal}>72</Text>
                    <Text style={styles.activityLabel}>Resting BPM</Text>
                  </View>
                </View>

                {/* NEARBY SPORTS GROUNDS (CAROUSEL MATCHING IMAGE) */}
                <View style={styles.sectionHeaderRowBetween}>
                  <Text style={styles.sectionTitleCaps}>NEARBY SPORTS GROUNDS</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedGeoGroundName(null);
                        setShowGeoMapModal(true);
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#2563EB',
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 12,
                      }}
                      activeOpacity={0.85}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' }}>🗺️ Geo Google Map</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab('bookings')}>
                      <Text style={styles.seeAllText}>See all</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {homeDbGrounds.length > 0 ? (
                    homeDbGrounds.map((g, idx) => {
                      const gName = g.ground_name || 'SportVerse Ground';
                      const priceTag = g.price_in_rupees ? `₹${g.price_in_rupees}/hr` : '₹1200/hr';
                      const imageSource = g.ground_image && typeof g.ground_image === 'string' && g.ground_image.startsWith('http')
                        ? { uri: g.ground_image }
                        : require('../../assets/tennis_court_banner.png');

                      return (
                        <TouchableOpacity
                          key={g.id || g._id || idx}
                          onPress={() => {
                            setSelectedGeoGroundName(gName);
                            setShowGeoMapModal(true);
                          }}
                          style={styles.groundCard}
                          activeOpacity={0.9}
                        >
                          <View style={styles.groundImageWrapper}>
                            <Image
                              source={imageSource}
                              style={styles.groundImage}
                              resizeMode="cover"
                            />
                            <View style={styles.ratingBadge}>
                              <Text style={styles.ratingText}>★ {g.rating || '4.8'}</Text>
                            </View>
                          </View>
                          <View style={styles.groundCardBody}>
                            <Text style={styles.groundTitle} numberOfLines={1}>{gName}</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                              <Text style={styles.groundSubtext} numberOfLines={1}>{g.ground_location ? g.ground_location.substring(0, 18) + '...' : 'City Sports'} • {priceTag}</Text>
                              <Text style={{ fontSize: 11, color: '#2563EB', fontWeight: '800' }}>📍 Map</Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  ) : (
                    <>
                      {/* Ground Card 1 */}
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedGeoGroundName('Ace Arena Tennis');
                          setShowGeoMapModal(true);
                        }}
                        style={styles.groundCard}
                        activeOpacity={0.9}
                      >
                        <View style={styles.groundImageWrapper}>
                          <Image
                            source={require('../../assets/tennis_court_banner.png')}
                            style={styles.groundImage}
                            resizeMode="cover"
                          />
                          <View style={styles.ratingBadge}>
                            <Text style={styles.ratingText}>★ 4.8</Text>
                          </View>
                        </View>
                        <View style={styles.groundCardBody}>
                          <Text style={styles.groundTitle}>Ace Arena Tennis</Text>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                            <Text style={styles.groundSubtext}>2.4 miles away • ₹1200/hr</Text>
                            <Text style={{ fontSize: 11, color: '#2563EB', fontWeight: '800' }}>📍 Map</Text>
                          </View>
                        </View>
                      </TouchableOpacity>

                      {/* Ground Card 2 */}
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedGeoGroundName('Skyline Sports Complex');
                          setShowGeoMapModal(true);
                        }}
                        style={styles.groundCard}
                        activeOpacity={0.9}
                      >
                        <View style={styles.groundImageWrapper}>
                          <Image
                            source={require('../../assets/skyline_sports_banner.png')}
                            style={styles.groundImage}
                            resizeMode="cover"
                          />
                          <View style={styles.ratingBadge}>
                            <Text style={styles.ratingText}>★ 4.9</Text>
                          </View>
                        </View>
                        <View style={styles.groundCardBody}>
                          <Text style={styles.groundTitle}>Skyline Sports Complex</Text>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                            <Text style={styles.groundSubtext}>1.2 miles away • ₹1500/hr</Text>
                            <Text style={{ fontSize: 11, color: '#2563EB', fontWeight: '800' }}>📍 Map</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    </>
                  )}
                </ScrollView>

                {/* ACTIVITY TREND (BAR CHART MATCHING IMAGE) */}
                <View style={styles.trendCard}>
                  <View style={styles.trendHeaderRow}>
                    <Text style={styles.trendTitle}>Activity Trend</Text>
                    <Text style={{ color: '#94A3B8', fontSize: 16 }}>•••</Text>
                  </View>

                  <View style={styles.chartBarsRow}>
                    {[
                      { day: 'Mon', h: '35%' },
                      { day: 'Tue', h: '55%' },
                      { day: 'Wed', h: '75%' },
                      { day: 'Thu', h: '100%', active: true },
                      { day: 'Fri', h: '50%' },
                      { day: 'Sat', h: '80%' },
                      { day: 'Sun', h: '40%' },
                    ].map((item, idx) => (
                      <View key={idx} style={styles.chartBarCol}>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.barFill,
                              { height: item.h },
                              item.active ? styles.barActiveFill : styles.barMutedFill,
                            ]}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                {/* WEEKLY PERFORMANCE BANNER (MATCHING IMAGE) */}
                <View style={styles.weeklyPerfCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.weeklyPerfTitle}>Weekly Performance</Text>
                    <Text style={styles.weeklyPerfSub}>Top 5% in your area</Text>
                    
                    <View style={styles.friendsCompetingRow}>
                      <View style={styles.avatarStack}>
                        <View style={[styles.miniAvatar, { backgroundColor: '#3B82F6' }]}>
                          <Text style={styles.miniAvatarText}>A</Text>
                        </View>
                        <View style={[styles.miniAvatar, { backgroundColor: '#EC4899', marginLeft: -8 }]}>
                          <Text style={styles.miniAvatarText}>J</Text>
                        </View>
                        <View style={[styles.miniAvatar, { backgroundColor: '#10B981', marginLeft: -8 }]}>
                          <Text style={styles.miniAvatarText}>+12</Text>
                        </View>
                      </View>
                      <Text style={styles.competingText}>Competing with friends</Text>
                    </View>
                  </View>

                  <View style={styles.greenTrendCircle}>
                    <Text style={{ fontSize: 18, color: '#FFFFFF' }}>📈</Text>
                  </View>
                </View>
              </>
            )}

            {/* ------------------ TAB 2: COURT & VENUE BOOKINGS PAGE ------------------ */}
            {activeTab === 'bookings' && (
              <View style={styles.tabContentBlock}>
                <Text style={styles.pageTitle}>Court & Venue Bookings</Text>
                <Text style={styles.pageSubTitle}>Reserve top-rated sports grounds & courts near you</Text>

                {/* GEO GOOGLE MAP BANNER */}
                <View style={{
                  backgroundColor: '#1E293B',
                  borderRadius: 16,
                  padding: 14,
                  marginTop: 12,
                  borderWidth: 1,
                  borderColor: '#334155',
                  flexDirection: isMobile ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <Text style={{ fontSize: 18 }}>🗺️</Text>
                      <Text style={{ fontSize: 15, fontWeight: '800', color: '#F8FAFC' }}>Geo Google Map Location</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: '#94A3B8' }}>
                      View all ground coordinates, GPS navigation, and Google Maps directions for grounds near you.
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedGeoGroundName(null);
                      setShowGeoMapModal(true);
                    }}
                    style={{
                      backgroundColor: '#2563EB',
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: 12,
                      alignSelf: isMobile ? 'stretch' : 'center',
                      alignItems: 'center',
                    }}
                    activeOpacity={0.88}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12.5 }}>📍 Explore Geo Map</Text>
                  </TouchableOpacity>
                </View>

                {/* Featured Venues Carousel */}
                <Text style={[styles.subSectionTitle, { marginTop: 14 }]}>Featured Venues</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {[
                    { name: 'Ace Arena Tennis', type: 'Tennis • 2.4 miles', price: '$15/hr', rating: '4.8', img: require('../../assets/tennis_court_banner.png') },
                    { name: 'Skyline Sports Complex', type: 'Basketball • 1.2 miles', price: '$20/hr', rating: '4.9', img: require('../../assets/skyline_sports_banner.png') },
                    { name: 'Metro Badminton Court', type: 'Badminton • 3.1 miles', price: '$12/hr', rating: '4.7', img: require('../../assets/workout_banner.png') },
                  ].map((venue, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => setSelectedVenue(venue.name)}
                      style={[
                        styles.groundCard,
                        selectedVenue === venue.name && { borderColor: '#2563EB', borderWidth: 2 },
                      ]}
                      activeOpacity={0.9}
                    >
                      <View style={styles.groundImageWrapper}>
                        <Image source={venue.img} style={styles.groundImage} resizeMode="cover" />
                        <View style={styles.ratingBadge}>
                          <Text style={styles.ratingText}>★ {venue.rating}</Text>
                        </View>
                      </View>
                      <View style={styles.groundCardBody}>
                        <Text style={styles.groundTitle}>{venue.name}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                          <Text style={styles.groundSubtext}>{venue.type} • {venue.price}</Text>
                          <TouchableOpacity
                            onPress={(e) => {
                              e.stopPropagation();
                              setSelectedGeoGroundName(venue.name);
                              setShowGeoMapModal(true);
                            }}
                            style={{
                              backgroundColor: 'rgba(37, 99, 235, 0.15)',
                              paddingHorizontal: 8,
                              paddingVertical: 3,
                              borderRadius: 8,
                              borderWidth: 1,
                              borderColor: '#2563EB',
                            }}
                          >
                            <Text style={{ color: '#60A5FA', fontSize: 10.5, fontWeight: '700' }}>📍 Geo Map</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Sport Category Filter */}
                <Text style={styles.subSectionTitle}>Select Sport</Text>
                <View style={styles.categoryGrid}>
                  {['Tennis', 'Basketball', 'Football', 'Badminton', 'Swimming'].map((cat) => {
                    const isSel = selectedCategory === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setSelectedCategory(cat)}
                        style={[styles.categoryChip, isSel && styles.categoryChipActive]}
                      >
                        <Text style={[styles.categoryChipText, isSel && styles.categoryChipTextActive]}>{cat}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Available Slots Today */}
                <Text style={styles.subSectionTitle}>Available Time Slots Today</Text>
                <View style={styles.slotsRow}>
                  {['08:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'].map((slot) => {
                    const isSel = selectedSlot === slot;
                    return (
                      <TouchableOpacity
                        key={slot}
                        onPress={() => setSelectedSlot(slot)}
                        style={[styles.slotPill, isSel && styles.slotPillActive]}
                      >
                        <Text style={[styles.slotText, isSel && styles.slotTextActive]}>{slot}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Reservation Action Button */}
                <TouchableOpacity
                  onPress={() => handleNewBooking(selectedCategory)}
                  style={styles.bookNowBtn}
                  activeOpacity={0.88}
                >
                  <Text style={styles.bookNowBtnText}>
                    Reserve {selectedCategory} Court ({selectedSlot}) Now ›
                  </Text>
                </TouchableOpacity>

                {/* Active Bookings List */}
                <Text style={[styles.subSectionTitle, { marginTop: 24 }]}>
                  Your Active Bookings ({myBookings.length})
                </Text>
                {myBookings.map((item) => (
                  <View key={item.id} style={styles.bookingCard}>
                    <View style={styles.bookingCardLeft}>
                      <View style={styles.sportBadgeCircle}>
                        <Text style={{ fontSize: 18 }}>
                          {item.category === 'Basketball' ? '🏀' : item.category === 'Football' ? '⚽' : item.category === 'Badminton' ? '🏸' : item.category === 'Swimming' ? '🏊‍♂️' : '🎾'}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.bookingTitle}>{item.title}</Text>
                        <Text style={styles.bookingSlotText}>🕒 {item.slot}</Text>
                      </View>
                    </View>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusBadgeText}>{item.status}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ------------------ TAB 3: AI ASSISTANT ------------------ */}
            {activeTab === 'ai' && (
              <View style={styles.tabContentBlock}>
                <Text style={styles.pageTitle}>SportVerse AI Coach</Text>
                <Text style={styles.pageSubTitle}>Biometrics & real-time workout recommendations</Text>

                <View style={styles.aiBiometricsBox}>
                  <Text style={styles.biometricsHeaderTitle}>⚡ LIVE AI HEALTH BIOMETRICS</Text>
                  <View style={styles.biometricsRow}>
                    <View style={styles.bioMetricCol}>
                      <Text style={styles.bioVal}>72 bpm</Text>
                      <Text style={styles.bioLbl}>Heart Rate</Text>
                    </View>
                    <View style={styles.bioMetricCol}>
                      <Text style={styles.bioVal}>94%</Text>
                      <Text style={styles.bioLbl}>Recovery Score</Text>
                    </View>
                    <View style={styles.bioMetricCol}>
                      <Text style={styles.bioVal}>48.5</Text>
                      <Text style={styles.bioLbl}>VO2 Max</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.aiChatContainer}>
                  {aiMessages.map((msg) => (
                    <View
                      key={msg.id}
                      style={[
                        styles.chatBubble,
                        msg.sender === 'user' ? styles.userBubble : styles.aiBubble,
                      ]}
                    >
                      <Text style={msg.sender === 'user' ? styles.userMsgText : styles.aiMsgText}>
                        {msg.text}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.aiInputRow}>
                  <TextInput
                    style={styles.aiTextInput}
                    placeholder="Ask AI Coach for court recommendations..."
                    placeholderTextColor="#94A3B8"
                    value={aiInput}
                    onChangeText={setAiInput}
                    onSubmitEditing={handleSendAiMessage}
                  />
                  <TouchableOpacity onPress={handleSendAiMessage} style={styles.aiSendBtn}>
                    <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Send</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ------------------ TAB 4: SHOP (ITEMS FOR SALE) ------------------ */}
            {activeTab === 'shop' && (
              <View style={styles.tabContentBlock}>
                <View style={styles.shopHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pageTitle}>SportVerse Store</Text>
                    <Text style={styles.pageSubTitle}>Premium sports equipment, gear & apparel</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setShowCartModal(true)}
                    style={styles.cartBadgeBtn}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 18 }}>🛒</Text>
                    {cartItemCount > 0 && (
                      <View style={styles.cartPillBadge}>
                        <Text style={styles.cartPillText}>{cartItemCount}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Shop Search Bar */}
                <View style={[styles.searchBox, { marginVertical: 14 }]}>
                  <Text style={styles.searchIcon}>🔍</Text>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search rackets, shoes, smart watches..."
                    placeholderTextColor="#94A3B8"
                    value={shopSearch}
                    onChangeText={setShopSearch}
                  />
                </View>

                {/* Category Filter Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                  {['All', 'Gear', 'Footwear', 'Tech', 'Apparel', 'Nutrition'].map((cat) => {
                    const isSel = shopCategory === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setShopCategory(cat)}
                        style={[styles.categoryChip, isSel && styles.categoryChipActive, { marginRight: 8 }]}
                      >
                        <Text style={[styles.categoryChipText, isSel && styles.categoryChipTextActive]}>{cat}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Products Grid */}
                <View style={styles.shopGrid}>
                  {filteredProducts.map((prod) => (
                    <View key={prod.id} style={styles.productCard}>
                      <View style={[styles.prodIconBox, { backgroundColor: prod.bgColor }]}>
                        {prod.badge && (
                          <View style={styles.prodBadgePill}>
                            <Text style={styles.prodBadgeText}>{prod.badge}</Text>
                          </View>
                        )}
                        <Text style={{ fontSize: 44 }}>{prod.icon}</Text>
                      </View>
                      <View style={styles.productCardBody}>
                        <Text style={styles.prodCategoryText}>{prod.category.toUpperCase()}</Text>
                        <Text style={styles.prodTitleText} numberOfLines={2}>{prod.name}</Text>
                        <View style={styles.ratingRow}>
                          <Text style={styles.prodRatingText}>★ {prod.rating}</Text>
                          <Text style={styles.prodReviewsText}>({prod.reviews})</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.prodPriceText}>${prod.price}</Text>
                          {prod.originalPrice && (
                            <Text style={styles.prodOriginalPriceText}>${prod.originalPrice}</Text>
                          )}
                        </View>
                        <TouchableOpacity
                          onPress={() => handleAddToCart(prod)}
                          style={styles.addToCartBtn}
                          activeOpacity={0.85}
                        >
                          <Text style={styles.addToCartBtnText}>Add to Cart +</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* ------------------ TAB 4: COMMUNITY ------------------ */}
            {activeTab === 'community' && (
              <View>
                <View style={styles.welcomeBlock}>
                  <Text style={styles.welcomeSubtext}>Connect & Share</Text>
                  <Text style={styles.welcomeTitle}>🏆 Sports Community</Text>
                </View>

                {/* Create Post Box */}
                <View style={styles.feedCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <View style={styles.feedAvatar}>
                      <Text style={{ fontSize: 16 }}>👤</Text>
                    </View>
                    <TextInput
                      placeholder="Share your match, workout, or challenge..."
                      placeholderTextColor="#94A3B8"
                      style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 13, color: '#0F172A' }}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10 }}>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontSize: 14 }}>📷</Text>
                      <Text style={{ color: '#64748B', fontSize: 12, fontWeight: '600' }}>Photo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontSize: 14 }}>🎾</Text>
                      <Text style={{ color: '#64748B', fontSize: 12, fontWeight: '600' }}>Sport Tag</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ backgroundColor: '#2563EB', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>Post</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Community Feed List */}
                {[
                  {
                    id: 'c1',
                    author: 'Marcus Chen',
                    avatar: '🎾',
                    time: '2h ago',
                    sport: 'Tennis • Ace Arena',
                    content: 'Smashed 3 intense sets at Ace Arena today! 6-4, 4-6, 7-5. Looking for a tennis partner for this Sunday morning 9 AM match!',
                    likes: 24,
                    comments: 8,
                  },
                  {
                    id: 'c2',
                    author: 'Elena Rostova',
                    avatar: '🏃‍♀️',
                    time: '4h ago',
                    sport: 'Running • 10k Goal',
                    content: 'Hit my 10,000 step goal before 2 PM! AI Coach recommended light recovery stretch & hydration next.',
                    likes: 42,
                    comments: 5,
                  },
                  {
                    id: 'c3',
                    author: 'David K.',
                    avatar: '🏀',
                    time: '1d ago',
                    sport: 'Basketball • Skyline Complex',
                    content: 'Anyone up for 3v3 basketball at Skyline Sports Complex tomorrow at 6 PM? We have 4 players ready, need 2 more!',
                    likes: 19,
                    comments: 12,
                  },
                ].map((post) => (
                  <View key={post.id} style={styles.feedCard}>
                    <View style={styles.feedHeader}>
                      <View style={styles.feedAvatar}>
                        <Text style={{ fontSize: 18 }}>{post.avatar}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.feedName}>{post.author}</Text>
                        <Text style={styles.feedTime}>{post.sport} • {post.time}</Text>
                      </View>
                    </View>

                    <Text style={styles.feedContent}>{post.content}</Text>

                    <View style={styles.feedFooter}>
                      <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="heart-outline" size={18} color="#64748B" />
                        <Text style={styles.likeText}>{post.likes} Likes</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="chatbubble-outline" size={16} color="#64748B" />
                        <Text style={styles.likeText}>{post.comments} Comments</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.joinBtn}>
                        <Text style={styles.joinText}>Join Match +</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ------------------ TAB 5: PROFILE ------------------ */}
            {activeTab === 'profile' && (
              <ProfileView
                user={user}
                token={token}
                onLogout={onLogout}
                onUpdateUser={onUpdateUser}
              />
            )}


          </View>
        </ScrollView>

        {/* PROFESSIONAL CURVED BOTTOM NAVIGATION BAR */}
        <ProfessionalNavBar
          activeTab={activeTab}
          onSelectTab={(tabKey) => setActiveTab(tabKey)}
          bottomInset={bottomInset}
        />


        {/* NOTIFICATION MODAL */}
        <Modal
          visible={showNotifModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowNotifModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.notifModalCard}>
              <View style={styles.notifModalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons name="notifications-sharp" size={22} color="#2563EB" />
                  <Text style={styles.notifModalTitle}>Notifications</Text>
                </View>
                <TouchableOpacity onPress={() => setShowNotifModal(false)}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              {notifications.map((n) => (
                <View key={n.id} style={styles.notifItem}>
                  <View style={styles.notifItemContent}>
                    <Text style={styles.notifTitle}>{n.title}</Text>
                    <Text style={styles.notifDesc}>{n.desc}</Text>
                    <Text style={styles.notifTime}>{n.time}</Text>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                onPress={() => {
                  setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
                  setShowNotifModal(false);
                }}
                style={styles.markReadBtn}
              >
                <Text style={styles.markReadText}>Mark all as read</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* GEO GOOGLE MAP LOCATION MODAL */}
        <GeoGoogleMapView
          visible={showGeoMapModal}
          onClose={() => setShowGeoMapModal(false)}
          initialGroundName={selectedGeoGroundName}
          onSelectBookingGround={(ground) => {
            setSelectedVenue(ground.name);
            setSelectedCategory(ground.sport);
            setActiveTab('bookings');
          }}
        />

        {/* SHOPPING CART MODAL */}
        <Modal
          visible={showCartModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCartModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.cartModalCard}>
              <View style={styles.notifModalHeader}>
                <Text style={styles.notifModalTitle}>🛒 Shopping Cart ({cartItemCount})</Text>
                <TouchableOpacity onPress={() => setShowCartModal(false)}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              {cart.length === 0 ? (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Text style={{ fontSize: 44, marginBottom: 10 }}>🛍️</Text>
                  <Text style={{ color: '#0F172A', fontSize: 16, fontWeight: '800' }}>Your cart is empty</Text>
                  <Text style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Add sports gear & accessories from the store!</Text>
                </View>
              ) : (
                <>
                  <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                    {cart.map((item) => (
                      <View key={item.product.id} style={styles.cartItemRow}>
                        <View style={[styles.cartItemIcon, { backgroundColor: item.product.bgColor }]}>
                          <Text style={{ fontSize: 22 }}>{item.product.icon}</Text>
                        </View>
                        <View style={{ flex: 1, paddingHorizontal: 10 }}>
                          <Text style={styles.cartItemName} numberOfLines={1}>{item.product.name}</Text>
                          <Text style={styles.cartItemPrice}>${item.product.price} each</Text>
                        </View>
                        <View style={styles.qtyControlRow}>
                          <TouchableOpacity
                            onPress={() => handleUpdateCartQty(item.product.id, -1)}
                            style={styles.qtyBtn}
                          >
                            <Text style={styles.qtyBtnText}>-</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                          <TouchableOpacity
                            onPress={() => handleUpdateCartQty(item.product.id, 1)}
                            style={styles.qtyBtn}
                          >
                            <Text style={styles.qtyBtnText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.cartSummaryBox}>
                    <View style={styles.cartSummaryRow}>
                      <Text style={styles.summaryLbl}>Total:</Text>
                      <Text style={styles.summaryVal}>${cartTotal}</Text>
                    </View>
                    <TouchableOpacity onPress={handleCheckout} style={styles.checkoutBtn} activeOpacity={0.88}>
                      <Text style={styles.checkoutBtnText}>Proceed to Checkout →</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>

        {/* Fixed Professional Bottom Navigation Bar Dock */}
        <ProfessionalNavBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          bottomInset={bottomInset}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? 4 : 0,
  },
  rootContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  topNavbar: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? 10 : Platform.OS === 'ios' ? 6 : 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: '#CBD5E1',
    zIndex: 999,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  topNavbarInner: {
    maxWidth: 1240,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginLeft: 3,
  },
  topHeaderActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
  },
  topHeaderActionBtnActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  topHeaderActionText: {
    color: '#0F172A',
    fontSize: 12.5,
    fontWeight: '700',
  },
  topHeaderActionTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  iconCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    position: 'relative',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  notifBadgeDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  responsiveWrapper: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  welcomeBlock: {
    marginBottom: 16,
  },
  welcomeSubtext: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '500',
  },
  welcomeTitle: {
    color: '#0F172A',
    fontSize: 26,
    fontWeight: '900',
    marginTop: 2,
  },
  searchFilterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#0F172A',
    fontSize: 13.5,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiInsightCard: {
    backgroundColor: '#2563EB',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  aiInsightBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  aiInsightBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  aiInsightHeadline: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
    marginBottom: 6,
  },
  aiInsightSubtext: {
    color: '#DBEAFE',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 16,
  },
  findCourtsBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    alignSelf: 'flex-start',
  },
  findCourtsBtnText: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '800',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionHeaderRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 16,
  },
  sectionTitleCaps: {
    color: '#475569',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  seeAllText: {
    color: '#2563EB',
    fontSize: 12.5,
    fontWeight: '700',
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  mintStepCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: '#D1FAE5',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  stepHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepGoalPill: {
    backgroundColor: 'rgba(6, 95, 70, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  stepGoalPillText: {
    color: '#065F46',
    fontSize: 10,
    fontWeight: '800',
  },
  bigActivityValDark: {
    color: '#064E3B',
    fontSize: 24,
    fontWeight: '900',
  },
  activityLabelDark: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  whiteActivityCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  bigActivityVal: {
    color: '#0F172A',
    fontSize: 24,
    fontWeight: '900',
  },
  activityLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  horizontalScroll: {
    marginBottom: 24,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  groundCard: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  groundImageWrapper: {
    width: '100%',
    height: 120,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  groundImage: {
    width: '100%',
    height: '100%',
  },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ratingText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '800',
  },
  groundCardBody: {
    padding: 12,
  },
  groundTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  groundSubtext: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 4,
  },
  trendCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  trendHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  trendTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  chartBarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
    paddingTop: 10,
  },
  chartBarCol: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
  },
  barTrack: {
    width: 22,
    height: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 11,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 11,
  },
  barActiveFill: {
    backgroundColor: '#2563EB',
  },
  barMutedFill: {
    backgroundColor: '#CBD5E1',
  },
  weeklyPerfCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  weeklyPerfTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  weeklyPerfSub: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 12,
  },
  friendsCompetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  miniAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  miniAvatarText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  competingText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
  greenTrendCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  searchVenueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchVenueImg: {
    width: 70,
    height: 70,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
  },
  searchVenueName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  searchVenueType: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  searchVenuePrice: {
    color: '#2563EB',
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 4,
  },
  bookSmallBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  bookSmallBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  tabContentBlock: {
    paddingVertical: 8,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    color: '#0F172A',
    fontSize: 24,
    fontWeight: '900',
  },
  pageSubTitle: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
  },
  subSectionTitle: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryChipActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  categoryChipText: {
    color: '#475569',
    fontSize: 12.5,
    fontWeight: '700',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  slotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  slotPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  slotPillActive: {
    backgroundColor: '#1E293B',
    borderColor: '#1E293B',
  },
  slotText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  slotTextActive: {
    color: '#FFFFFF',
  },
  bookNowBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  bookNowBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  bookingCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sportBadgeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  bookingSlotText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusBadgeText: {
    color: '#047857',
    fontSize: 10,
    fontWeight: '900',
  },
  aiBiometricsBox: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  biometricsHeaderTitle: {
    color: '#3B82F6',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 12,
    letterSpacing: 1,
  },
  biometricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  bioMetricCol: {
    alignItems: 'center',
  },
  bioVal: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  bioLbl: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  aiChatContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    minHeight: 220,
    marginBottom: 14,
    gap: 10,
  },
  chatBubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#3B82F6',
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
  },
  userMsgText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  aiMsgText: {
    color: '#1E293B',
    fontSize: 13,
    lineHeight: 18,
  },
  aiInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  aiTextInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    color: '#0F172A',
    fontSize: 13,
  },
  aiSendBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  feedAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  feedTime: {
    color: '#94A3B8',
    fontSize: 11,
  },
  feedContent: {
    color: '#334155',
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 12,
  },
  feedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  likeBtn: {
    paddingVertical: 4,
  },
  likeText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  joinBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  joinText: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '800',
  },
  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  profileAvatarBig: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileAvatarBigText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
  },
  profileNameText: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '900',
  },
  profileEmailText: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
    marginBottom: 10,
  },
  profileRoleBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
  },
  profileRoleText: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '800',
  },
  adminToggleBox: {
    marginBottom: 16,
  },
  adminToggleBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  adminToggleText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  profileStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  profileStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statVal: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
  },
  statLbl: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  logoutFullBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutFullText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '800',
  },
  bottomTabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 14,
    zIndex: 100,
  },
  bottomTabBarInner: {
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabBtnItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 18,
    minWidth: 54,
    position: 'relative',
  },
  tabBtnItemActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabIconText: {
    fontSize: 18,
    opacity: 0.65,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabelText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#2563EB',
    fontWeight: '800',
  },
  adminSectionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  adminTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  adminConsoleTitle: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '900',
  },
  refreshBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  refreshText: {
    color: '#3B82F6',
    fontSize: 11,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    color: '#0F172A',
    fontSize: 13,
  },
  adminUserCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  adminUserMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  adminUserAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  adminUserName: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '800',
  },
  adminUserEmail: {
    color: '#64748B',
    fontSize: 11.5,
  },
  adminActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 6,
  },
  roleToggleBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleToggleText: {
    color: '#3B82F6',
    fontSize: 10.5,
    fontWeight: '700',
  },
  deleteUserBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deleteUserText: {
    color: '#EF4444',
    fontSize: 10.5,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  notifModalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  notifModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  notifModalTitle: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtnText: {
    color: '#94A3B8',
    fontSize: 18,
    fontWeight: '700',
  },
  notifItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  notifItemContent: {},
  notifTitle: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '800',
  },
  notifDesc: {
    color: '#475569',
    fontSize: 12,
    marginTop: 2,
  },
  notifTime: {
    color: '#94A3B8',
    fontSize: 10.5,
    marginTop: 4,
  },
  markReadBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  markReadText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  shopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cartBadgeBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    position: 'relative',
  },
  cartPillBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 18,
    alignItems: 'center',
  },
  cartPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  shopGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  productCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  prodIconBox: {
    width: '100%',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  prodBadgePill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  prodBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  productCardBody: {
    padding: 12,
  },
  prodCategoryText: {
    color: '#3B82F6',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  prodTitleText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 17,
    height: 34,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    gap: 4,
  },
  prodRatingText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
  },
  prodReviewsText: {
    color: '#94A3B8',
    fontSize: 10.5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  prodPriceText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '900',
  },
  prodOriginalPriceText: {
    color: '#94A3B8',
    fontSize: 11.5,
    textDecorationLine: 'line-through',
  },
  addToCartBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  addToCartBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  cartModalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cartItemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartItemName: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  cartItemPrice: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  qtyControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  qtyText: {
    color: '#0F172A',
    fontSize: 12.5,
    fontWeight: '800',
    minWidth: 16,
    textAlign: 'center',
  },
  cartSummaryBox: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 14,
    marginTop: 10,
  },
  cartSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLbl: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  summaryVal: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '900',
  },
  checkoutBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
