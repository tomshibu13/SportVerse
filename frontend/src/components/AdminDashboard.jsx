import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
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

export const AdminDashboard = ({ user, token, apiService, onLogout, onExitToHome }) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 12);

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'grounds' | 'revenue'
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Grounds Page Specific Filter
  const [groundCategoryFilter, setGroundCategoryFilter] = useState('ALL');
  const [groundSearchQuery, setGroundSearchQuery] = useState('');

  // Sample Grounds Data for Admin Grounds View
  const [groundsList, setGroundsList] = useState([
    {
      id: 'g1',
      name: 'Champions Football Turf',
      owner: 'Rajesh Kumar',
      email: 'rajesh@turfarena.com',
      price: 1500,
      categories: ['Football', 'Multi-Turf'],
      location: 'Kochi Sports City, Stadium Road',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
      status: 'Available',
      rating: 4.9,
    },
    {
      id: 'g2',
      name: 'National Cricket Arena',
      owner: 'Suresh Raina',
      email: 'suresh@crickethub.in',
      price: 2000,
      categories: ['Cricket', 'Multi-Turf'],
      location: 'Marine Drive Sports Hub, Ernakulam',
      image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
      status: 'Available',
      rating: 4.8,
    },
    {
      id: 'g3',
      name: 'Ace Badminton Academy',
      owner: 'Priyanka Roy',
      email: 'priyanka@acebadminton.com',
      price: 800,
      categories: ['Badminton'],
      location: 'MG Road Indoor Stadium, Kakkanad',
      image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
      status: 'Available',
      rating: 4.9,
    },
    {
      id: 'g4',
      name: 'Skyline Tennis Club',
      owner: 'Vikram Samrat',
      email: 'vikram@skylinetennis.com',
      price: 1200,
      categories: ['Tennis'],
      location: 'Bypass Road Clay Courts, Aluva',
      image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80',
      status: 'Maintenance',
      rating: 4.7,
    },
  ]);

  // Sample Transactions Log for Admin Revenue View
  const transactionsList = [
    {
      id: 'TXN-9021',
      date: 'Today, 10:45 AM',
      type: 'Registration Fee',
      entity: 'Champions Football Turf (Rajesh Kumar)',
      method: 'UPI / GPay',
      amount: '₹500.00',
      status: 'CONFIRMED',
    },
    {
      id: 'TXN-9022',
      date: 'Today, 09:30 AM',
      type: 'Court Booking',
      entity: 'Rahul Sharma → Ace Badminton Academy',
      method: 'Credit Card',
      amount: '₹800.00',
      status: 'CONFIRMED',
    },
    {
      id: 'TXN-9023',
      date: 'Yesterday, 06:15 PM',
      type: 'Court Booking',
      entity: 'Vikram Singh → National Cricket Arena',
      method: 'UPI / PhonePe',
      amount: '₹4,000.00',
      status: 'CONFIRMED',
    },
    {
      id: 'TXN-9024',
      date: 'Yesterday, 02:00 PM',
      type: 'Registration Fee',
      entity: 'Ace Badminton Academy (Priyanka Roy)',
      method: 'Net Banking',
      amount: '₹500.00',
      status: 'CONFIRMED',
    },
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await apiService.getAllUsers();
      if (res && res.users) {
        setUsersList(res.users);
      } else {
        setUsersList([
          {
            id: 'usr_admin',
            user_id: 'usr_admin',
            fullName: 'Super Admin',
            full_name: 'Super Admin',
            email: 'tomshibu666@gmail.com',
            role: 'Admin',
            platform_fee_paid: true,
            created_at: new Date().toISOString(),
          },
          {
            id: 'usr_owner1',
            user_id: 'usr_owner1',
            fullName: 'Rajesh Kumar',
            full_name: 'Rajesh Kumar',
            email: 'rajesh@turfarena.com',
            role: 'GroundOwner',
            ground_name: 'Champions Football Turf',
            price_in_rupees: 1500,
            platform_fee_paid: true,
            created_at: new Date().toISOString(),
          },
          {
            id: 'usr_owner2',
            user_id: 'usr_owner2',
            fullName: 'Suresh Raina',
            full_name: 'Suresh Raina',
            email: 'suresh@crickethub.in',
            role: 'GroundOwner',
            ground_name: 'National Cricket Arena',
            price_in_rupees: 2000,
            platform_fee_paid: false,
            created_at: new Date().toISOString(),
          },
          {
            id: 'usr_user1',
            user_id: 'usr_user1',
            fullName: 'Amit Patel',
            full_name: 'Amit Patel',
            email: 'amit.patel@gmail.com',
            role: 'User',
            platform_fee_paid: false,
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserRole = async (targetUser, newRole) => {
    try {
      const targetId = targetUser.id || targetUser.user_id || targetUser._id;
      await apiService.updateUserRole(targetId, newRole);

      setUsersList((prev) =>
        prev.map((u) =>
          (u.id === targetId || u.user_id === targetId || u._id === targetId)
            ? { ...u, role: newRole }
            : u
        )
      );

      Alert.alert('Role Updated', `Successfully changed ${targetUser.fullName || targetUser.full_name}'s role to ${newRole}`);
    } catch (err) {
      Alert.alert('Error', 'Failed to update user role.');
    }
  };

  const handleTogglePlatformFeeStatus = (targetUser) => {
    const targetId = targetUser.id || targetUser.user_id || targetUser._id;
    const updatedStatus = !targetUser.platform_fee_paid;

    setUsersList((prev) =>
      prev.map((u) =>
        (u.id === targetId || u.user_id === targetId || u._id === targetId)
          ? { ...u, platform_fee_paid: updatedStatus }
          : u
      )
    );

    Alert.alert(
      'Platform Fee Status Updated',
      `Platform fee status for ${targetUser.fullName || targetUser.full_name} set to ${updatedStatus ? 'PAID ✅' : 'UNPAID ❌'}`
    );
  };

  const handleToggleGroundStatus = (groundId) => {
    setGroundsList((prev) =>
      prev.map((g) =>
        g.id === groundId
          ? { ...g, status: g.status === 'Available' ? 'Maintenance' : 'Available' }
          : g
      )
    );
    Alert.alert('Venue Status Updated', 'Ground availability status toggled successfully.');
  };

  const handleDeleteUser = (targetUser) => {
    if (targetUser.email === 'tomshibu666@gmail.com') {
      Alert.alert('Protected Account', 'The primary Super Admin account cannot be deleted.');
      return;
    }

    const userName = targetUser.fullName || targetUser.full_name || targetUser.email;

    Alert.alert(
      'Confirm Account Deletion',
      `Are you sure you want to delete ${userName}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete User',
          style: 'destructive',
          onPress: async () => {
            const targetId = targetUser.id || targetUser.user_id || targetUser._id;
            try {
              await apiService.deleteUser(targetId);
            } catch (e) {}

            setUsersList((prev) =>
              prev.filter((u) => (u.id || u.user_id || u._id) !== targetId)
            );
            Alert.alert('User Removed', `Account for ${userName} was deleted.`);
          },
        },
      ]
    );
  };

  const filteredUsers = usersList.filter((u) => {
    const name = (u.fullName || u.full_name || '').toLowerCase();
    const email = (u.email || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesSearch = name.includes(q) || email.includes(q);

    if (roleFilter === 'ALL') return matchesSearch;
    return matchesSearch && u.role === roleFilter;
  });

  const filteredGrounds = groundsList.filter((g) => {
    const matchesQuery =
      g.name.toLowerCase().includes(groundSearchQuery.toLowerCase()) ||
      g.location.toLowerCase().includes(groundSearchQuery.toLowerCase()) ||
      g.owner.toLowerCase().includes(groundSearchQuery.toLowerCase());
    const matchesCat =
      groundCategoryFilter === 'ALL' ||
      g.categories.some((c) => c.toLowerCase().includes(groundCategoryFilter.toLowerCase()));
    return matchesQuery && matchesCat;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <View style={styles.mainWrapper}>
        {/* Fixed Top Navigation Header - Always Visible */}
        <View style={[styles.fixedHeaderContainer, { paddingTop: topPadding }]}>
          <View style={[styles.topHeaderNav, { maxWidth: isDesktop ? 1240 : isTablet ? 840 : '100%' }]}>
            <View style={styles.headerLeftGroup}>
              <View style={styles.titleTextWrapper}>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.logoTitleText}>SPORT</Text>
                  <Text style={styles.logoVerseText}>VERSE</Text>
                  <View style={styles.adminPill}>
                    <MaterialCommunityIcons name="shield-check-outline" size={13} color="#0284C7" style={{ marginRight: 3 }} />
                    <Text style={styles.adminPillText}>ADMIN</Text>
                  </View>
                </View>
                <Text style={styles.headerSubtext}>EXECUTIVE CONTROL PANEL</Text>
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
            {/* Admin Notice Banner */}
            <View style={styles.noticeBanner}>
              <Text style={styles.noticeIcon}>🛡️</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.noticeTitle}>Platform Management Active</Text>
                <Text style={styles.noticeSub}>
                  Logged in as {user?.email || 'tomshibu666@gmail.com'} (Full Access)
                </Text>
              </View>
              <TouchableOpacity onPress={fetchUsers} style={styles.syncBtn} activeOpacity={0.8}>
                <Text style={styles.syncBtnText}>🔄 Refresh</Text>
              </TouchableOpacity>
            </View>

            {/* ========================================================================= */}
            {/* PAGE 1: USER ACCOUNTS MANAGEMENT SCREEN (activeTab === 'users') */}
            {/* ========================================================================= */}
            {activeTab === 'users' && (
              <View>
                {/* Stats Metrics Grid */}
                <View style={styles.statsGrid}>
                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>👥</Text>
                    <Text style={styles.statVal}>{usersList.length}</Text>
                    <Text style={styles.statLabel}>Total Accounts</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>🏟️</Text>
                    <Text style={styles.statVal}>
                      {usersList.filter((u) => u.role === 'GroundOwner').length}
                    </Text>
                    <Text style={styles.statLabel}>Ground Owners</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>💰</Text>
                    <Text style={styles.statVal}>
                      ₹{usersList.filter((u) => u.role === 'GroundOwner' && u.platform_fee_paid).length * 500}
                    </Text>
                    <Text style={styles.statLabel}>Platform Revenue</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>⏳</Text>
                    <Text style={styles.statVal}>
                      {usersList.filter((u) => u.role === 'GroundOwner' && !u.platform_fee_paid).length}
                    </Text>
                    <Text style={styles.statLabel}>Pending Fee Owners</Text>
                  </View>
                </View>

                {/* Search & Role Filter Row */}
                <View style={[styles.filterSection, { flexDirection: isDesktop ? 'row' : 'column', gap: 10 }]}>
                  <TextInput
                    style={[styles.searchInput, { flex: isDesktop ? 1 : undefined }]}
                    placeholder="Search by user name or email..."
                    placeholderTextColor={COLORS.textPlaceholder}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />

                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleFilterScroll}>
                    {['ALL', 'User', 'GroundOwner', 'Admin'].map((r) => (
                      <TouchableOpacity
                        key={r}
                        onPress={() => setRoleFilter(r)}
                        style={[styles.filterChip, roleFilter === r && styles.filterChipSelected]}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.filterChipText, roleFilter === r && styles.filterChipTextSelected]}>
                          {r}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Accounts Grid */}
                {loading ? (
                  <ActivityIndicator color={COLORS.primaryBlue} style={{ marginVertical: 32 }} />
                ) : (
                  <View style={styles.usersGrid}>
                    {filteredUsers.length === 0 ? (
                      <View style={styles.emptyState}>
                        <Text style={{ fontSize: 32 }}>🔍</Text>
                        <Text style={styles.emptyText}>No matching accounts found.</Text>
                      </View>
                    ) : (
                      filteredUsers.map((u, idx) => {
                        const name = u.fullName || u.full_name || 'User #' + (idx + 1);
                        const isOwner = u.role === 'GroundOwner';
                        const isPrimaryAdmin = u.email === 'tomshibu666@gmail.com';

                        return (
                          <View
                            key={u.id || u.user_id || idx}
                            style={[styles.userCard, { width: isDesktop ? '49.3%' : '100%' }]}
                          >
                            <View style={styles.userCardHeader}>
                              <View style={styles.userInfoLeft}>
                                <View style={styles.avatarCircle}>
                                  <Text style={styles.avatarText}>
                                    {name.substring(0, 1).toUpperCase()}
                                  </Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                  <View style={styles.nameBadgeRow}>
                                    <Text style={styles.userNameText} numberOfLines={1}>{name}</Text>
                                    {isPrimaryAdmin && (
                                      <View style={styles.superBadge}>
                                        <Text style={styles.superBadgeText}>PRIMARY ADMIN</Text>
                                      </View>
                                    )}
                                  </View>
                                  <Text style={styles.userEmailText} numberOfLines={1}>{u.email}</Text>
                                </View>
                              </View>

                              <View
                                style={[
                                  styles.rolePill,
                                  u.role === 'Admin'
                                    ? styles.roleAdmin
                                    : u.role === 'GroundOwner'
                                    ? styles.roleOwner
                                    : styles.roleUser,
                                ]}
                              >
                                <Text style={styles.rolePillText}>{u.role}</Text>
                              </View>
                            </View>

                            {/* Ground Owner Fee Details */}
                            {isOwner && (
                              <View style={styles.ownerDetailsBox}>
                                <View style={styles.detailRow}>
                                  <Text style={styles.detailLabel}>Ground Name:</Text>
                                  <Text style={styles.detailVal}>
                                    {u.ground_name || 'SportVerse Arena'}
                                  </Text>
                                </View>
                                <View style={styles.detailRow}>
                                  <Text style={styles.detailLabel}>Platform Fee (₹500):</Text>
                                  <TouchableOpacity
                                    onPress={() => handleTogglePlatformFeeStatus(u)}
                                    style={[
                                      styles.feeStatusBadge,
                                      u.platform_fee_paid ? styles.feePaid : styles.feeUnpaid,
                                    ]}
                                    activeOpacity={0.8}
                                  >
                                    <Text style={styles.feeStatusText}>
                                      {u.platform_fee_paid ? '✅ PAID (₹500)' : '❌ UNPAID (Tap to Mark Paid)'}
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              </View>
                            )}

                            {/* Action buttons */}
                            {!isPrimaryAdmin && (
                              <View style={styles.userActionsRow}>
                                <Text style={styles.actionLabel}>Role:</Text>

                                <TouchableOpacity
                                  onPress={() => handleToggleUserRole(u, 'User')}
                                  style={[styles.actionBtn, u.role === 'User' && styles.actionBtnSelected]}
                                  activeOpacity={0.8}
                                >
                                  <Text style={[styles.actionBtnText, u.role === 'User' && styles.actionBtnTextSelected]}>Athlete</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  onPress={() => handleToggleUserRole(u, 'GroundOwner')}
                                  style={[
                                    styles.actionBtn,
                                    u.role === 'GroundOwner' && styles.actionBtnSelected,
                                  ]}
                                  activeOpacity={0.8}
                                >
                                  <Text style={[styles.actionBtnText, u.role === 'GroundOwner' && styles.actionBtnTextSelected]}>Ground Owner</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  onPress={() => handleToggleUserRole(u, 'Admin')}
                                  style={[styles.actionBtn, u.role === 'Admin' && styles.actionBtnSelected]}
                                  activeOpacity={0.8}
                                >
                                  <Text style={[styles.actionBtnText, u.role === 'Admin' && styles.actionBtnTextSelected]}>Admin</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  onPress={() => handleDeleteUser(u)}
                                  style={styles.deleteUserBtn}
                                  activeOpacity={0.8}
                                >
                                  <Text style={styles.deleteUserText}>🗑️</Text>
                                </TouchableOpacity>
                              </View>
                            )}
                          </View>
                        );
                      })
                    )}
                  </View>
                )}
              </View>
            )}

            {/* ========================================================================= */}
            {/* PAGE 2: GROUNDS & VENUES DIRECTORY SCREEN (activeTab === 'grounds') */}
            {/* ========================================================================= */}
            {activeTab === 'grounds' && (
              <View>
                <View style={styles.pageTitleHeaderRow}>
                  <Text style={styles.pageTitle}>PLATFORM GROUNDS DIRECTORY</Text>
                  <View style={styles.counterBadge}>
                    <Text style={styles.counterBadgeText}>{groundsList.length} Registered Venues</Text>
                  </View>
                </View>

                {/* Ground Search & Sport Category Chips */}
                <View style={[styles.filterSection, { flexDirection: isDesktop ? 'row' : 'column', gap: 10 }]}>
                  <TextInput
                    style={[styles.searchInput, { flex: isDesktop ? 1 : undefined }]}
                    placeholder="Search grounds by name, location, or owner..."
                    placeholderTextColor={COLORS.textPlaceholder}
                    value={groundSearchQuery}
                    onChangeText={setGroundSearchQuery}
                  />

                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleFilterScroll}>
                    {['ALL', 'Football', 'Cricket', 'Badminton', 'Tennis'].map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setGroundCategoryFilter(cat)}
                        style={[styles.filterChip, groundCategoryFilter === cat && styles.filterChipSelected]}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.filterChipText, groundCategoryFilter === cat && styles.filterChipTextSelected]}>
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Grounds Cards List */}
                <View style={styles.groundsGridContainer}>
                  {filteredGrounds.map((g) => (
                    <View key={g.id} style={[styles.groundItemCard, { flexDirection: isDesktop ? 'row' : 'column' }]}>
                      <View style={{ width: isDesktop ? '40%' : '100%', position: 'relative' }}>
                        <Image source={{ uri: g.image }} style={styles.groundItemImage} resizeMode="cover" />
                        <View style={styles.groundPriceTag}>
                          <Text style={styles.groundPriceTagText}>₹{g.price} / hr</Text>
                        </View>
                      </View>

                      <View style={[styles.groundItemBody, { flex: isDesktop ? 1 : undefined }]}>
                        <View style={styles.groundHeaderRow}>
                          <Text style={styles.groundItemName}>{g.name}</Text>
                          <View style={styles.ratingBadge}>
                            <Text style={styles.ratingText}>⭐ {g.rating}</Text>
                          </View>
                        </View>

                        <Text style={styles.groundLocationText}>📍 {g.location}</Text>
                        <Text style={styles.groundOwnerLabel}>Owner: <Text style={{ color: '#0F172A', fontWeight: '700' }}>{g.owner}</Text> ({g.email})</Text>

                        <View style={styles.categoriesRow}>
                          {g.categories.map((c, idx) => (
                            <View key={idx} style={styles.categoryChip}>
                              <Text style={styles.categoryChipText}>{c}</Text>
                            </View>
                          ))}
                        </View>

                        <View style={styles.groundItemActionRow}>
                          <TouchableOpacity
                            onPress={() => handleToggleGroundStatus(g.id)}
                            style={[
                              styles.groundStatusBtn,
                              g.status === 'Available' ? styles.statusAvail : styles.statusMaint,
                            ]}
                            activeOpacity={0.8}
                          >
                            <Text style={styles.groundStatusBtnText}>
                              {g.status === 'Available' ? '🟢 OPEN FOR BOOKINGS' : '🟡 UNDER MAINTENANCE'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* ========================================================================= */}
            {/* PAGE 3: FINANCIAL & REVENUE ANALYTICS SCREEN (activeTab === 'revenue') */}
            {/* ========================================================================= */}
            {activeTab === 'revenue' && (
              <View>
                <View style={styles.pageTitleHeaderRow}>
                  <Text style={styles.pageTitle}>PLATFORM FINANCIAL & REVENUE ANALYTICS</Text>
                  <TouchableOpacity
                    onPress={() => Alert.alert('Report Downloaded', 'Platform financial statement exported successfully.')}
                    style={styles.exportReportBtn}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.exportReportBtnText}>📥 Export Report</Text>
                  </TouchableOpacity>
                </View>

                {/* Revenue Overview Stats Cards */}
                <View style={styles.statsGrid}>
                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>💰</Text>
                    <Text style={styles.statVal}>
                      ₹{usersList.filter((u) => u.role === 'GroundOwner' && u.platform_fee_paid).length * 500 + 8500}
                    </Text>
                    <Text style={styles.statLabel}>Registration Fees Collected</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>📈</Text>
                    <Text style={styles.statVal}>₹1,48,500</Text>
                    <Text style={styles.statLabel}>Gross Venue Bookings Volume</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>🏛️</Text>
                    <Text style={styles.statVal}>₹1,620</Text>
                    <Text style={styles.statLabel}>GST Tax Collected (18%)</Text>
                  </View>

                  <View style={[styles.statCard, { width: isDesktop ? '23.8%' : '48%' }]}>
                    <Text style={styles.statIcon}>⚡</Text>
                    <Text style={styles.statVal}>100%</Text>
                    <Text style={styles.statLabel}>Payment Gateway Uptime</Text>
                  </View>
                </View>

                {/* Real-time Financial Audit Table */}
                <Text style={styles.sectionHeaderTitle}>RECENT REAL-TIME TRANSACTIONS</Text>
                <View style={styles.txnContainer}>
                  {transactionsList.map((t) => (
                    <View key={t.id} style={styles.txnRowCard}>
                      <View style={styles.txnLeftGroup}>
                        <View style={styles.txnTypeIconBox}>
                          <Text style={{ fontSize: 18 }}>{t.type.includes('Registration') ? '🔐' : '🏟️'}</Text>
                        </View>
                        <View>
                          <Text style={styles.txnIdText}>{t.id} • <Text style={{ color: '#64748B' }}>{t.type}</Text></Text>
                          <Text style={styles.txnEntityText}>{t.entity}</Text>
                          <Text style={styles.txnSubText}>{t.date} via {t.method}</Text>
                        </View>
                      </View>

                      <View style={styles.txnRightGroup}>
                        <Text style={styles.txnAmountText}>{t.amount}</Text>
                        <View style={styles.txnStatusBadge}>
                          <Text style={styles.txnStatusBadgeText}>{t.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Fixed Bottom Navigation Dock */}
        <View style={styles.bottomNavDock}>
          <View style={styles.bottomNavCapsule}>
            <TouchableOpacity
              onPress={() => {
                setActiveTab('users');
                setRoleFilter('ALL');
              }}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'users' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="account-group"
                size={22}
                color={activeTab === 'users' ? COLORS.primaryBlue : COLORS.textMuted}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'users' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Users
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setActiveTab('grounds');
              }}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'grounds' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="stadium"
                size={22}
                color={activeTab === 'grounds' ? COLORS.primaryBlue : COLORS.textMuted}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'grounds' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Grounds
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveTab('revenue')}
              style={styles.bottomNavItem}
              activeOpacity={0.7}
            >
              {activeTab === 'revenue' && <View style={styles.activeTopDot} />}
              <MaterialCommunityIcons
                name="cash-register"
                size={22}
                color={activeTab === 'revenue' ? COLORS.primaryBlue : COLORS.textMuted}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  activeTab === 'revenue' ? styles.bottomNavLabelActive : styles.bottomNavLabelInactive,
                ]}
              >
                Revenue
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onExitToHome || onLogout} style={styles.bottomNavItem} activeOpacity={0.7}>
              <MaterialCommunityIcons name="home-export-outline" size={22} color={COLORS.primaryBlue} />
              <Text style={[styles.bottomNavLabel, { color: COLORS.primaryBlue, fontWeight: '800' }]}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
  adminPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
  },
  adminPillText: {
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

  noticeBanner: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 18,
    padding: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  noticeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  noticeTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  noticeSub: {
    color: '#475569',
    fontSize: 11.5,
    marginTop: 2,
  },
  syncBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  syncBtnText: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '700',
  },

  /* Page Headers */
  pageTitleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  pageTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  counterBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  counterBadgeText: {
    color: '#0284C7',
    fontSize: 11.5,
    fontWeight: '800',
  },
  exportReportBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  exportReportBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statVal: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 2,
  },

  filterSection: {
    marginBottom: 18,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 46,
    color: '#0F172A',
    fontSize: 13.5,
  },
  roleFilterScroll: {
    flexDirection: 'row',
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
  },
  filterChipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterChipText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  usersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  emptyState: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 36,
  },
  emptyText: {
    color: '#64748B',
    fontSize: 13.5,
    marginTop: 8,
  },

  userCard: {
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
  userCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  userNameText: {
    color: '#0F172A',
    fontSize: 14.5,
    fontWeight: '800',
  },
  superBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  superBadgeText: {
    color: '#C2410C',
    fontSize: 8.5,
    fontWeight: '900',
  },
  userEmailText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 1,
  },
  rolePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  roleAdmin: {
    backgroundColor: '#FFEDD5',
  },
  roleOwner: {
    backgroundColor: '#E0F2FE',
  },
  roleUser: {
    backgroundColor: '#F1F5F9',
  },
  rolePillText: {
    color: '#0F172A',
    fontSize: 11,
    fontWeight: '800',
  },

  ownerDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 11.5,
  },
  detailVal: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '700',
  },
  feeStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  feePaid: {
    backgroundColor: '#D1FAE5',
  },
  feeUnpaid: {
    backgroundColor: '#FEE2E2',
  },
  feeStatusText: {
    color: '#0F172A',
    fontSize: 10.5,
    fontWeight: '700',
  },

  userActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionLabel: {
    color: '#64748B',
    fontSize: 11,
    marginRight: 2,
  },
  actionBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnSelected: {
    backgroundColor: '#2563EB',
  },
  actionBtnText: {
    color: '#334155',
    fontSize: 11,
    fontWeight: '700',
  },
  actionBtnTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  deleteUserBtn: {
    marginLeft: 'auto',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteUserText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },

  /* Grounds Page Styling */
  groundsGridContainer: {
    gap: 16,
    marginBottom: 24,
  },
  groundItemCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  groundItemImage: {
    width: '100%',
    height: 180,
  },
  groundPriceTag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  groundPriceTagText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  groundItemBody: {
    padding: 16,
  },
  groundHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  groundItemName: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: '900',
  },
  ratingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ratingText: {
    color: '#D97706',
    fontSize: 11.5,
    fontWeight: '800',
  },
  groundLocationText: {
    color: '#475569',
    fontSize: 12,
    marginBottom: 4,
  },
  groundOwnerLabel: {
    color: '#64748B',
    fontSize: 11.5,
    marginBottom: 10,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  categoryChip: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryChipText: {
    color: '#0284C7',
    fontSize: 11,
    fontWeight: '700',
  },
  groundItemActionRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  groundStatusBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  statusAvail: {
    backgroundColor: '#D1FAE5',
  },
  statusMaint: {
    backgroundColor: '#FEF3C7',
  },
  groundStatusBtnText: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '800',
  },

  /* Revenue Page Styling */
  sectionHeaderTitle: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 12,
    marginTop: 8,
  },
  txnContainer: {
    gap: 12,
    marginBottom: 24,
  },
  txnRowCard: {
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
    gap: 8,
  },
  txnLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 6,
  },
  txnTypeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txnIdText: {
    color: '#0F172A',
    fontSize: 12.5,
    fontWeight: '800',
  },
  txnEntityText: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  txnSubText: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 1,
  },
  txnRightGroup: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  txnAmountText: {
    color: '#2563EB',
    fontSize: 14.5,
    fontWeight: '900',
  },
  txnStatusBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 3,
  },
  txnStatusBadgeText: {
    color: '#047857',
    fontSize: 9,
    fontWeight: '800',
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
});
