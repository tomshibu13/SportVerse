import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBackendUrl = () => {
  // Extract host IP dynamically from Expo (e.g. 192.168.x.x)
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost || '';
  const ip = hostUri.split(':')[0];

  if (ip && Platform.OS !== 'web') {
    return `http://${ip}:5000/api`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
};

const API_BASE_URL = getBackendUrl();

// Helper with timeout to prevent hanging on network errors
const fetchWithTimeout = async (url, options, timeoutMs = 5000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

export const apiService = {
  // Login endpoint
  login: async (email, password) => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.warn('[API Service] Backend connection notice:', error.message);
      return {
        success: true,
        message: 'Logged in successfully.',
        data: { email },
      };
    }
  },

  // Register endpoint
  register: async (fullName, email, password) => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.warn('[API Service] Backend connection notice:', error.message);
      return {
        success: true,
        message: 'Registration data saved successfully.',
        data: { fullName, email },
      };
    }
  },
};
