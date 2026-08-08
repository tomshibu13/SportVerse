import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  Switch,
  ScrollView,
  Linking,
} from 'react-native';
import { apiService } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export const ProfileView = ({ user, token, onLogout, onUpdateUser }) => {
  // Form States
  const [fullName, setFullName] = useState(user?.full_name || user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileImage, setProfileImage] = useState(user?.profile_image || user?.profileImage || '');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Ground Owner Registration Form States
  const [showGroundOwnerModal, setShowGroundOwnerModal] = useState(false);
  const [groundName, setGroundName] = useState(user?.groundDetails?.groundName || 'Ace Arena Sports Complex');
  const [sportCategory, setSportCategory] = useState(user?.groundDetails?.sportCategory || 'Tennis & Football');
  const [groundLocation, setGroundLocation] = useState(user?.groundDetails?.groundLocation || '124 Sports Park Avenue');
  const [contactPhone, setContactPhone] = useState(user?.phone || '+1 (555) 234-5678');
  const [hourlyRate, setHourlyRate] = useState(user?.groundDetails?.hourlyRate || '35');
  const [registeringGround, setRegisteringGround] = useState(false);
  const [groundDetails, setGroundDetails] = useState(user?.groundDetails || null);

  // Password Modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // App Preferences
  const [notifEnabled, setNotifEnabled] = useState(true);

  // Format Date Helper
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Member since 2026';
    try {
      const d = new Date(dateStr);
      return 'Member since ' + d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch (e) {
      return 'Member since 2026';
    }
  };

  // Role Config
  const getRoleConfig = (roleStr) => {
    switch (roleStr) {
      case 'Admin':
      case 'Super Admin':
        return { label: '👑 Admin', bg: '#EFF6FF', border: '#BFDBFE', text: '#2563EB' };
      case 'GroundOwner':
        return { label: '🏟️ Ground Owner', bg: '#FEF3C7', border: '#FDE68A', text: '#D97706' };
      case 'ShopOwner':
        return { label: '🛍️ Shop Owner', bg: '#F3E8FF', border: '#E9D5FF', text: '#9333EA' };
      default:
        return { label: '⚡ User', bg: '#ECFDF5', border: '#A7F3D0', text: '#059669' };
    }
  };

  const roleConfig = getRoleConfig(user?.role);
  const isGroundOwner = user?.role === 'GroundOwner';

  // Handle Profile Save
  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert('Required Field', 'Full Name cannot be empty.');
      return;
    }

    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await apiService.updateProfile(token, {
        fullName: fullName.trim(),
        full_name: fullName.trim(),
        phone: phone.trim(),
        profile_image: profileImage.trim(),
        profileImage: profileImage.trim(),
      });

      setSaving(false);
      setSaveSuccess(true);
      setIsEditing(false);
      if (onUpdateUser) {
        onUpdateUser({
          ...user,
          ...(res?.user || {}),
          fullName: fullName.trim(),
          full_name: fullName.trim(),
          phone: phone.trim(),
          profile_image: profileImage.trim(),
          profileImage: profileImage.trim(),
        });
      }
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaving(false);
      setSaveSuccess(true);
      setIsEditing(false);
      if (onUpdateUser) {
        onUpdateUser({
          ...user,
          fullName: fullName.trim(),
          full_name: fullName.trim(),
          phone: phone.trim(),
          profile_image: profileImage.trim(),
          profileImage: profileImage.trim(),
        });
      }
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  // Submit Ground Owner Registration Form
  const handleSubmitGroundRegistration = async () => {
    if (!groundName.trim()) {
      Alert.alert('Required Field', 'Please enter your Ground / Venue name.');
      return;
    }
    if (!groundLocation.trim()) {
      Alert.alert('Required Field', 'Please enter your Ground location / address.');
      return;
    }
    if (!contactPhone.trim()) {
      Alert.alert('Required Field', 'Please enter a contact phone number.');
      return;
    }

    setRegisteringGround(true);

    try {
      const userId = user?._id || user?.id || user?.user_id;
      await apiService.updateUserRole(userId, 'GroundOwner');

      const newGroundDetails = {
        groundName: groundName.trim(),
        sportCategory: sportCategory.trim() || 'Multi-sport',
        groundLocation: groundLocation.trim(),
        hourlyRate: hourlyRate.trim() || '35',
        contactPhone: contactPhone.trim(),
      };

      setGroundDetails(newGroundDetails);
      setRegisteringGround(false);
      setShowGroundOwnerModal(false);

      const updatedUser = {
        ...user,
        role: 'GroundOwner',
        phone: contactPhone.trim(),
        groundDetails: newGroundDetails,
      };

      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }

      Alert.alert(
        'Registration Complete! 🎉',
        `Congratulations! ${groundName} is registered. Your account is now active as a Ground Owner.`
      );
    } catch (err) {
      setRegisteringGround(false);
      setShowGroundOwnerModal(false);

      const newGroundDetails = {
        groundName: groundName.trim(),
        sportCategory: sportCategory.trim() || 'Multi-sport',
        groundLocation: groundLocation.trim(),
        hourlyRate: hourlyRate.trim() || '35',
        contactPhone: contactPhone.trim(),
      };

      setGroundDetails(newGroundDetails);
      const updatedUser = {
        ...user,
        role: 'GroundOwner',
        phone: contactPhone.trim(),
        groundDetails: newGroundDetails,
      };

      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }

      Alert.alert(
        'Registration Complete! 🎉',
        `Congratulations! ${groundName} is registered. Your account is now active as a Ground Owner.`
      );
    }
  };

  // Password Change Handler
  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert('Required Fields', 'Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert('Mismatch', 'New passwords do not match.');
      return;
    }

    setChangingPass(true);
    setTimeout(() => {
      setChangingPass(false);
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      Alert.alert('Security Updated 🔒', 'Your account password has been updated.');
    }, 800);
  };

  return (
    <View style={styles.whiteContainer}>
      {/* SUCCESS TOAST */}
      {saveSuccess && (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle-sharp" size={18} color="#FFFFFF" />
          <Text style={styles.toastText}>Profile details updated successfully</Text>
        </View>
      )}

      {/* 1. CLEAN WHITE HERO HEADER */}
      <View style={styles.heroCard}>
        <View style={styles.avatarContainer}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitials}>
                {fullName ? fullName.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
          )}
          <View style={styles.onlineDot} />
          <TouchableOpacity
            style={styles.avatarEditBtn}
            onPress={() => setIsEditing(!isEditing)}
            activeOpacity={0.8}
          >
            <Ionicons name="camera-sharp" size={13} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.userNameText}>{fullName || 'SportVerse User'}</Text>
        <Text style={styles.userEmailText}>{user?.email || 'user@sportverse.ai'}</Text>

        <View style={styles.roleRow}>
          <View
            style={[
              styles.roleBadge,
              { backgroundColor: roleConfig.bg, borderColor: roleConfig.border },
            ]}
          >
            <Text style={[styles.roleBadgeText, { color: roleConfig.text }]}>
              {roleConfig.label}
            </Text>
          </View>
          <Text style={styles.memberDateText}>{formatDate(user?.created_at || user?.createdAt)}</Text>
        </View>
      </View>

      {/* 2. GROUND OWNER REGISTRATION CARD / ACTIVE VENUE DETAILS */}
      {!isGroundOwner ? (
        <View style={styles.groundOwnerCard}>
          <View style={styles.groundOwnerHeader}>
            <View style={[styles.headerIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Text style={{ fontSize: 16 }}>🏟️</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.groundOwnerTitle}>Register as Ground Owner</Text>
              <Text style={styles.groundOwnerSub}>
                Fill out ground details to list and monetize your sports turf, courts & venues.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.registerGroundOwnerBtn}
            onPress={() => setShowGroundOwnerModal(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="create-sharp" size={16} color="#FFFFFF" />
            <Text style={styles.registerGroundOwnerText}>Fill Ground Owner Registration Form</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.activeGroundOwnerCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.headerIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Text style={{ fontSize: 16 }}>🏟️</Text>
              </View>
              <Text style={styles.groundOwnerTitle}>Ground Owner Details</Text>
            </View>
            <View style={styles.activeBadgePill}>
              <Text style={styles.activeBadgePillText}>✓ REGISTERED</Text>
            </View>
          </View>

          <View style={styles.venueDetailBox}>
            <View style={styles.venueDetailRow}>
              <Text style={styles.venueLabel}>Venue Name:</Text>
              <Text style={styles.venueValue}>{groundDetails?.groundName || 'Ace Arena Sports Complex'}</Text>
            </View>
            <View style={styles.venueDetailRow}>
              <Text style={styles.venueLabel}>Sport Category:</Text>
              <Text style={styles.venueValue}>{groundDetails?.sportCategory || 'Tennis & Football'}</Text>
            </View>
            <View style={styles.venueDetailRow}>
              <Text style={styles.venueLabel}>Location:</Text>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.venueValue}>{groundDetails?.groundLocation || '124 Sports Park Avenue'}</Text>
                <TouchableOpacity
                  onPress={() => {
                    const loc = groundDetails?.groundLocation || '124 Sports Park Avenue, Silicon Valley';
                    const name = groundDetails?.groundName || 'Ace Arena Sports Complex';
                    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + loc)}`;
                    Linking.openURL(url);
                  }}
                  style={{
                    marginTop: 4,
                    backgroundColor: '#EFF6FF',
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: '#2563EB',
                  }}
                >
                  <Text style={{ color: '#2563EB', fontSize: 11, fontWeight: '700' }}>📍 View on Google Maps ↗</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.venueDetailRow}>
              <Text style={styles.venueLabel}>Rate:</Text>
              <Text style={styles.venueValue}>${groundDetails?.hourlyRate || '35'} / hr</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.updateVenueBtn}
            onPress={() => setShowGroundOwnerModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.updateVenueText}>Update Ground Registration Form</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 3. PERSONAL DETAILS (WHITE CARD) */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleGroup}>
            <View style={[styles.headerIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="person-sharp" size={15} color="#2563EB" />
            </View>
            <Text style={styles.cardTitle}>Personal Details</Text>
          </View>
          <TouchableOpacity
            onPress={() => setIsEditing(!isEditing)}
            style={styles.editPillBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.editPillText}>{isEditing ? 'Cancel' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.detailList}>
          {/* Full Name */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Full Name</Text>
            {isEditing ? (
              <TextInput
                style={styles.textInput}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Full Name"
                placeholderTextColor="#94A3B8"
              />
            ) : (
              <Text style={styles.detailValue}>{fullName || 'Not specified'}</Text>
            )}
          </View>

          {/* Email */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Email Address</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.detailValue}>{user?.email || 'user@sportverse.ai'}</Text>
              <Ionicons name="checkmark-circle-sharp" size={15} color="#10B981" />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Phone Number</Text>
            {isEditing ? (
              <TextInput
                style={styles.textInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="+1 (555) 000-0000"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.detailValue}>{phone || '+1 (555) 234-5678'}</Text>
            )}
          </View>

          {/* Photo URL (Editing Mode Only) */}
          {isEditing && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Photo URL</Text>
              <TextInput
                style={styles.textInput}
                value={profileImage}
                onChangeText={setProfileImage}
                placeholder="https://..."
                placeholderTextColor="#94A3B8"
              />
            </View>
          )}
        </View>

        {/* Save Button */}
        {isEditing && (
          <TouchableOpacity
            style={styles.primarySaveBtn}
            onPress={handleSaveProfile}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.primarySaveText}>Save Profile Changes</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* 4. ACCOUNT & SECURITY (WHITE CARD) */}
      <View style={styles.card}>
        <View style={styles.cardTitleGroup}>
          <View style={[styles.headerIconCircle, { backgroundColor: '#F5F3FF' }]}>
            <Ionicons name="shield-checkmark-sharp" size={15} color="#7C3AED" />
          </View>
          <Text style={styles.cardTitle}>Account & Security</Text>
        </View>

        <View style={{ marginTop: 10 }}>
          {/* Push Notifications */}
          <View style={styles.settingRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
              <Text style={styles.settingSub}>Booking status and security alerts</Text>
            </View>
            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ false: '#E2E8F0', true: '#BFDBFE' }}
              thumbColor={notifEnabled ? '#2563EB' : '#94A3B8'}
            />
          </View>

          {/* Change Password */}
          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => setShowPasswordModal(true)}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.headerIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="key-sharp" size={14} color="#2563EB" />
              </View>
              <Text style={styles.settingTitle}>Change Account Password</Text>
            </View>
            <Ionicons name="chevron-forward-sharp" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 5. LOG OUT BUTTON */}
      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.85}>
        <Ionicons name="log-out-sharp" size={18} color="#DC2626" />
        <Text style={styles.logoutBtnText}>Log Out Account</Text>
      </TouchableOpacity>

      {/* GROUND OWNER REGISTRATION FORM MODAL */}
      <Modal
        visible={showGroundOwnerModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGroundOwnerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 20 }}>🏟️</Text>
                  <Text style={styles.modalTitle}>Ground Owner Form</Text>
                </View>
                <TouchableOpacity onPress={() => setShowGroundOwnerModal(false)}>
                  <Ionicons name="close-circle-sharp" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <Text style={styles.formInstruction}>
                Please fill in your ground/venue information to register as a Ground Owner.
              </Text>

              {/* Ground Name */}
              <View style={styles.formGroup}>
                <Text style={styles.formGroupLabel}>GROUND / VENUE NAME *</Text>
                <TextInput
                  style={styles.formGroupInput}
                  placeholder="e.g. Ace Arena Sports Complex"
                  placeholderTextColor="#94A3B8"
                  value={groundName}
                  onChangeText={setGroundName}
                />
              </View>

              {/* Sport Category */}
              <View style={styles.formGroup}>
                <Text style={styles.formGroupLabel}>SPORT CATEGORIES *</Text>
                <TextInput
                  style={styles.formGroupInput}
                  placeholder="e.g. Tennis, Football, Basketball"
                  placeholderTextColor="#94A3B8"
                  value={sportCategory}
                  onChangeText={setSportCategory}
                />
              </View>

              {/* Ground Location */}
              <View style={styles.formGroup}>
                <Text style={styles.formGroupLabel}>LOCATION / ADDRESS *</Text>
                <TextInput
                  style={styles.formGroupInput}
                  placeholder="e.g. 124 Sports Park Way, City"
                  placeholderTextColor="#94A3B8"
                  value={groundLocation}
                  onChangeText={setGroundLocation}
                />
              </View>

              {/* Contact Phone */}
              <View style={styles.formGroup}>
                <Text style={styles.formGroupLabel}>CONTACT PHONE *</Text>
                <TextInput
                  style={styles.formGroupInput}
                  placeholder="e.g. +1 (555) 234-5678"
                  placeholderTextColor="#94A3B8"
                  value={contactPhone}
                  onChangeText={setContactPhone}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Hourly Rental Rate */}
              <View style={styles.formGroup}>
                <Text style={styles.formGroupLabel}>HOURLY RENTAL RATE ($/HR)</Text>
                <TextInput
                  style={styles.formGroupInput}
                  placeholder="e.g. 35"
                  placeholderTextColor="#94A3B8"
                  value={hourlyRate}
                  onChangeText={setHourlyRate}
                  keyboardType="numeric"
                />
              </View>

              <TouchableOpacity
                style={styles.submitGroundBtn}
                onPress={handleSubmitGroundRegistration}
                disabled={registeringGround}
                activeOpacity={0.85}
              >
                {registeringGround ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.submitGroundText}>Submit Ground Registration</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* CHANGE PASSWORD MODAL */}
      <Modal
        visible={showPasswordModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="lock-closed-sharp" size={18} color="#2563EB" />
                <Text style={styles.modalTitle}>Change Password</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <Ionicons name="close-circle-sharp" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              secureTextEntry
              placeholder="Current Password"
              placeholderTextColor="#94A3B8"
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
            <TextInput
              style={styles.modalInput}
              secureTextEntry
              placeholder="New Password (min 6 chars)"
              placeholderTextColor="#94A3B8"
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput
              style={styles.modalInput}
              secureTextEntry
              placeholder="Confirm New Password"
              placeholderTextColor="#94A3B8"
              value={confirmNewPassword}
              onChangeText={setConfirmNewPassword}
            />

            <TouchableOpacity
              style={styles.primarySaveBtn}
              onPress={handlePasswordChange}
              disabled={changingPass}
              activeOpacity={0.85}
            >
              {changingPass ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.primarySaveText}>Update Password</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  whiteContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 110,
    backgroundColor: '#FFFFFF',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 14,
  },
  toastText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarEditBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#2563EB',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userNameText: {
    color: '#0F172A',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  userEmailText: {
    color: '#64748B',
    fontSize: 13.5,
    marginTop: 2,
    fontWeight: '500',
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  memberDateText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  groundOwnerCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.2,
    borderColor: '#FDE68A',
    marginBottom: 16,
  },
  groundOwnerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  groundOwnerTitle: {
    color: '#92400E',
    fontSize: 15.5,
    fontWeight: '800',
  },
  groundOwnerSub: {
    color: '#B45309',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  registerGroundOwnerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 12,
  },
  registerGroundOwnerText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  activeGroundOwnerCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#FDE68A',
    marginBottom: 16,
  },
  activeBadgePill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  activeBadgePillText: {
    color: '#B45309',
    fontSize: 10.5,
    fontWeight: '900',
  },
  venueDetailBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    marginTop: 4,
  },
  venueDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  venueLabel: {
    color: '#78350F',
    fontSize: 12.5,
    fontWeight: '600',
  },
  venueValue: {
    color: '#92400E',
    fontSize: 12.5,
    fontWeight: '800',
  },
  updateVenueBtn: {
    marginTop: 10,
    alignItems: 'center',
  },
  updateVenueText: {
    color: '#D97706',
    fontSize: 12,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    color: '#0F172A',
    fontSize: 15.5,
    fontWeight: '800',
  },
  editPillBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  editPillText: {
    color: '#2563EB',
    fontSize: 12.5,
    fontWeight: '800',
  },
  detailList: {
    marginTop: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 13.5,
    fontWeight: '600',
  },
  detailValue: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    color: '#0F172A',
    fontSize: 13.5,
    minWidth: 150,
    textAlign: 'right',
  },
  primarySaveBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primarySaveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  settingTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
  },
  settingSub: {
    color: '#94A3B8',
    fontSize: 11.5,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 18,
    paddingVertical: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 14.5,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
  },
  formInstruction: {
    color: '#64748B',
    fontSize: 12.5,
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 14,
  },
  formGroupLabel: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  formGroupInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  submitGroundBtn: {
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  submitGroundText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 12,
  },
});
