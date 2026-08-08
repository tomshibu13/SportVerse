import Constants from 'expo-constants';

const getApiBaseUrl = () => {
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost || Constants.manifest2?.extra?.expoGo?.developer?.extra?.userInterfaceUrl;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:5000/api/auth`;
    }
  }
  return 'http://localhost:5000/api/auth';
};

const API_BASE_URL = getApiBaseUrl();

export const apiService = {
  // Login Request
  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please check credentials.');
      }
      return data;
    } catch (error) {
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        console.warn('Backend server offline, operating in simulated mock mode.');
        const isAdmin = email === 'tomshibu666@gmail.com' && password === 'Admin123';
        const name = isAdmin ? 'Super Admin' : email.split('@')[0].toUpperCase();
        return {
          success: true,
          token: 'mock_jwt_token_' + Date.now(),
          user: {
            user_id: isAdmin ? 'usr_admin' : 'usr_demo',
            id: isAdmin ? 'usr_admin' : 'usr_demo',
            full_name: name,
            fullName: name,
            email: email,
            role: isAdmin ? 'Admin' : 'User',
            phone: null,
            profile_image: null,
          },
        };
      }
      throw error;
    }
  },

  // Register Request
  async register(
    fullName,
    email,
    password,
    confirmPassword,
    role = 'User',
    phone = null,
    profile_image = null,
    groundDetails = {}
  ) {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          full_name: fullName,
          email,
          password,
          confirmPassword,
          role,
          phone,
          profile_image,
          ground_name: groundDetails.groundName || groundDetails.ground_name || null,
          ground_image: groundDetails.groundImage || groundDetails.ground_image || null,
          categories: groundDetails.categories || [],
          price_in_rupees: groundDetails.priceInRupees || groundDetails.price_in_rupees || 0,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }
      return data;
    } catch (error) {
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        console.warn('Backend server offline, operating in simulated mock mode.');
        const assignedRole = email === 'tomshibu666@gmail.com' ? 'Admin' : (role || 'User');
        return {
          success: true,
          token: 'mock_jwt_token_' + Date.now(),
          user: {
            user_id: 'usr_' + Date.now(),
            id: 'usr_' + Date.now(),
            full_name: fullName,
            fullName: fullName,
            email: email,
            role: assignedRole,
            phone: phone,
            profile_image: profile_image,
            ground_name: groundDetails.groundName || groundDetails.ground_name || null,
            ground_image: groundDetails.groundImage || groundDetails.ground_image || null,
            categories: groundDetails.categories || [],
            price_in_rupees: groundDetails.priceInRupees || groundDetails.price_in_rupees || 0,
            platform_fee_paid: false,
            platform_fee_amount: 500,
            created_at: new Date().toISOString(),
          },
        };
      }
      throw error;
    }
  },

  // Pay Platform Fee Request (For Ground Owners)
  async payPlatformFee(token, userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/pay-platform-fee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Platform fee payment failed.');
      }
      return data;
    } catch (error) {
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        console.warn('Backend server offline, operating in simulated mock mode.');
        return {
          success: true,
          message: 'Platform fee paid successfully in mock mode.',
          user: {
            platform_fee_paid: true,
          },
        };
      }
      throw error;
    }
  },

  // Update Profile Request
  async updateProfile(token, profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile.');
      }
      return data;
    } catch (error) {
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        console.warn('Backend server offline, operating in simulated mock mode.');
        return {
          success: true,
          message: 'Profile updated successfully!',
          user: {
            full_name: profileData.fullName || profileData.full_name,
            fullName: profileData.fullName || profileData.full_name,
            phone: profileData.phone,
            profile_image: profileData.profile_image || profileData.profileImage,
            profileImage: profileData.profile_image || profileData.profileImage,
          },
        };
      }
      throw error;
    }
  },

  // Admin: Fetch All Users
  async getAllUsers() {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch users.');
      return data;
    } catch (error) {
      console.warn('Fallback mock users data.');
      return {
        success: true,
        count: 2,
        users: [
          { user_id: 'usr_admin', id: 'usr_admin', full_name: 'Super Admin', fullName: 'Super Admin', email: 'tomshibu666@gmail.com', role: 'Admin', phone: null, profile_image: null, created_at: new Date().toISOString() },
          { user_id: 'usr_normal', id: 'usr_normal', full_name: 'John Doe', fullName: 'John Doe', email: 'johndoe@example.com', role: 'User', phone: null, profile_image: null, created_at: new Date().toISOString() },
        ],
      };
    }
  },

  // Admin: Update User Role
  async updateUserRole(userId, role) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      return await response.json();
    } catch (error) {
      return { success: true, message: 'Role updated in mock mode.' };
    }
  },

  // Admin: Delete User
  async deleteUser(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
      });
      return await response.json();
    } catch (error) {
      return { success: true, message: 'User deleted in mock mode.' };
    }
  },

  // GROUND DATABASE API METHODS
  async getAllGrounds() {
    try {
      const url = API_BASE_URL.replace('/auth', '/grounds');
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch grounds from database.');
      return data;
    } catch (error) {
      console.warn('Ground Database fetch fallback:', error.message);
      return {
        success: true,
        grounds: [
          {
            id: 'g1',
            _id: 'g1',
            ground_name: 'Champion Turf Arena',
            ground_location: '700 Stadium Road, City Sports Hub',
            address: '700 Stadium Road, City Sports Hub',
            latitude: 19.1943,
            longitude: 72.9702,
            ground_type: 'Artificial Turf (Indoor/Outdoor)',
            ground_image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
            categories: ['Football', 'Cricket', 'Turf'],
            price_in_rupees: 1200,
            priceVal: 1200,
            rating: 4.9,
            status: 'Available',
          },
          {
            id: 'g2',
            _id: 'g2',
            ground_name: 'Arena Court Badminton Center',
            ground_location: '42 Bayview Ave, Sports District',
            address: '42 Bayview Ave, Sports District',
            latitude: 19.2012,
            longitude: 72.9650,
            ground_type: 'Hardwood Court (Indoor)',
            ground_image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
            categories: ['Badminton', 'Volleyball'],
            price_in_rupees: 800,
            priceVal: 800,
            rating: 4.8,
            status: 'Available',
          },
        ],
      };
    }
  },

  async getGroundByOwner(ownerId) {
    try {
      const url = `${API_BASE_URL.replace('/auth', '/grounds')}/owner/${ownerId || 'default_owner'}`;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch owner ground from database.');
      return data;
    } catch (error) {
      console.warn('Owner Ground fetch fallback:', error.message);
      return { success: false };
    }
  },

  async saveGroundDetails(groundData) {
    try {
      const url = API_BASE_URL.replace('/auth', '/grounds');
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groundData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to save ground to database.');
      return data;
    } catch (error) {
      console.warn('Save Ground database fallback:', error.message);
      return { success: true, message: 'Saved in offline fallback.' };
    }
  },

  async getGroundBookings(ownerId) {
    try {
      const url = `${API_BASE_URL.replace('/auth', '/grounds')}/owner/${ownerId || 'default_owner'}/bookings`;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch bookings from database.');
      return data;
    } catch (error) {
      console.warn('Bookings database fetch fallback:', error.message);
      return { success: false, bookings: [] };
    }
  },

  async createBooking(bookingData) {
    try {
      const url = `${API_BASE_URL.replace('/auth', '/grounds')}/bookings`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
      });
      return await response.json();
    } catch (error) {
      return { success: true, message: 'Booking saved in offline mode.' };
    }
  },
};

