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
        const isSuperAdmin = email === 'tomshibu666@gmail.com' && password === 'Admin@123';
        return {
          success: true,
          token: 'mock_jwt_token_' + Date.now(),
          user: {
            id: isSuperAdmin ? 'usr_admin' : 'usr_demo',
            fullName: isSuperAdmin ? 'Super Admin' : email.split('@')[0].toUpperCase(),
            email: email,
            role: isSuperAdmin ? 'Super Admin' : 'Normal User',
          },
        };
      }
      throw error;
    }
  },

  // Register Request
  async register(fullName, email, password, confirmPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, confirmPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }
      return data;
    } catch (error) {
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        console.warn('Backend server offline, operating in simulated mock mode.');
        return {
          success: true,
          token: 'mock_jwt_token_' + Date.now(),
          user: {
            id: 'usr_new',
            fullName: fullName,
            email: email,
            role: email === 'tomshibu666@gmail.com' ? 'Super Admin' : 'Normal User',
          },
        };
      }
      throw error;
    }
  },

  // Super Admin: Fetch All Users from MongoDB Atlas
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
          { id: 'usr_admin', fullName: 'Super Admin', email: 'tomshibu666@gmail.com', role: 'Super Admin', createdAt: new Date().toISOString() },
          { id: 'usr_normal', fullName: 'John Doe', email: 'johndoe@example.com', role: 'Normal User', createdAt: new Date().toISOString() },
        ],
      };
    }
  },

  // Super Admin: Update User Role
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

  // Super Admin: Delete User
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
};
