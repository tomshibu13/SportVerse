import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from './src/styles/theme';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { apiService } from './src/services/api';

// Cross-platform LocalStorage helper (works on React Native Web and Web browsers)
const storage = {
  getItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      return null;
    }
    return null;
  },
  setItem: (key, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (e) {}
  },
  removeItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (e) {}
  },
};

export default function App() {
  // Restore logged in user and screen on refresh
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = storage.getItem('sportverse_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [authToken, setAuthToken] = useState(() => {
    return storage.getItem('sportverse_token') || null;
  });

  const [justLoggedOut, setJustLoggedOut] = useState(() => {
    return storage.getItem('sportverse_justLoggedOut') === 'true';
  });

  const [currentScreen, setCurrentScreen] = useState(() => {
    const savedScreen = storage.getItem('sportverse_screen');
    const savedToken = storage.getItem('sportverse_token');

    if (savedToken && savedScreen === 'home') {
      return 'home';
    }
    if (savedScreen) {
      return savedScreen;
    }
    return 'welcome';
  });

  const navigateTo = (screen) => {
    setJustLoggedOut(false);
    storage.removeItem('sportverse_justLoggedOut');
    setCurrentScreen(screen);
    storage.setItem('sportverse_screen', screen);
  };

  const handleAuthSuccess = (user, token) => {
    setCurrentUser(user);
    setAuthToken(token);
    setJustLoggedOut(false);
    setCurrentScreen('home');

    storage.setItem('sportverse_user', JSON.stringify(user));
    storage.setItem('sportverse_token', token);
    storage.setItem('sportverse_screen', 'home');
    storage.removeItem('sportverse_justLoggedOut');
  };

  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    storage.setItem('sportverse_user', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    setJustLoggedOut(true);
    setCurrentScreen('login');

    storage.removeItem('sportverse_user');
    storage.removeItem('sportverse_token');
    storage.setItem('sportverse_screen', 'login');
    storage.setItem('sportverse_justLoggedOut', 'true');
  };

  const handleDismissLogout = () => {
    setJustLoggedOut(false);
    storage.removeItem('sportverse_justLoggedOut');
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

        {/* Screen Router */}
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onNavigateLogin={() => navigateTo('login')}
            onNavigateRegister={() => navigateTo('register')}
          />
        )}

        {currentScreen === 'login' && (
          <LoginScreen
            apiService={apiService}
            onLoginSuccess={handleAuthSuccess}
            onNavigateRegister={() => navigateTo('register')}
            onNavigateWelcome={() => navigateTo('welcome')}
            justLoggedOut={justLoggedOut}
            onDismissLogoutBanner={handleDismissLogout}
          />
        )}

        {currentScreen === 'register' && (
          <RegisterScreen
            apiService={apiService}
            onRegisterSuccess={handleAuthSuccess}
            onNavigateLogin={() => navigateTo('login')}
            onNavigateWelcome={() => navigateTo('welcome')}
          />
        )}

        {currentScreen === 'home' && (
          <HomeScreen
            user={currentUser}
            token={authToken}
            onLogout={handleLogout}
            onUpdateUser={handleUpdateUser}
          />
        )}

      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
