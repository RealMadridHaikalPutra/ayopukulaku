// Main Navigation Setup
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';

import { useAuth } from '../hooks/useAuth';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { MapScreen } from '../screens/MapScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { RootStackParamList, MainTabParamList } from '../types';
import { Theme } from '../constants/theme';
import { Loading } from '../components';
import ErrorBoundary from '../components/ErrorBoundary';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab icon component with better styling
const TabIcon: React.FC<{ focused: boolean; name: keyof MainTabParamList }> = ({
  focused,
  name,
}) => {
  const getIconData = () => {
    switch (name) {
      case 'Map':
        return { icon: '🗺️', label: 'Peta' };
      case 'Duels':
        return { icon: '⚔️', label: 'Duel' };
      case 'Profile':
        return { icon: '👤', label: 'Profil' };
      case 'History':
        return { icon: '📊', label: 'Riwayat' };
      default:
        return { icon: '❓', label: 'Unknown' };
    }
  };

  const { icon, label } = getIconData();

  return (
    <View style={styles.tabIconContainer}>
      <View
        style={[
          styles.tabIconWrapper,
          focused && styles.tabIconWrapperFocused,
        ]}
      >
        <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
          {icon}
        </Text>
      </View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {label}
      </Text>
    </View>
  );
};

// Enhanced placeholder screens with proper styling
const DuelsScreen: React.FC = () => {
  return (
    <View style={styles.placeholderContainer}>
      <View style={styles.placeholderIcon}>
        <Text style={styles.placeholderIconText}>⚔️</Text>
      </View>
      <Text style={styles.placeholderTitle}>Daftar Duel</Text>
      <Text style={styles.placeholderText}>
        Kelola tantangan duel Anda di sini.
        {'\n'}Fitur ini akan segera tersedia!
      </Text>
      <View style={styles.comingSoonBadge}>
        <Text style={styles.comingSoonText}>Segera Hadir</Text>
      </View>
    </View>
  );
};

const ProfileScreen: React.FC = () => {
  const { userProfile, logout } = useAuth();

  return (
    <View style={styles.placeholderContainer}>
      <View style={styles.placeholderIcon}>
        <Text style={styles.placeholderIconText}>👤</Text>
      </View>
      <Text style={styles.placeholderTitle}>Profil Pengguna</Text>
      {userProfile && (
        <View style={styles.profilePreview}>
          <Text style={styles.profileName}>{userProfile.nickname}</Text>
          <Text style={styles.profileRole}>
            {userProfile.role === 'fighter' ? '🥊 Petarung' : '👁️ Penonton'}
          </Text>
        </View>
      )}
      <Text style={styles.placeholderText}>
        Kelola profil dan pengaturan akun Anda.
        {'\n'}Fitur lengkap akan segera tersedia!
      </Text>
      
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutButtonText}>Keluar</Text>
      </TouchableOpacity>
    </View>
  );
};

const HistoryScreen: React.FC = () => (
  <View style={styles.placeholderContainer}>
    <View style={styles.placeholderIcon}>
      <Text style={styles.placeholderIconText}>📊</Text>
    </View>
    <Text style={styles.placeholderTitle}>Riwayat Pertandingan</Text>
    <Text style={styles.placeholderText}>
      Lihat statistik dan riwayat duel Anda.
      {'\n'}Fitur ini akan segera tersedia!
    </Text>
    <View style={styles.comingSoonBadge}>
      <Text style={styles.comingSoonText}>Segera Hadir</Text>
    </View>
  </View>
);

// Main tab navigator with enhanced styling
const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => (
          <TabIcon focused={focused} name={route.name} />
        ),
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: Theme.colors.white,
          borderTopWidth: 1,
          borderTopColor: Theme.colors.border,
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
          ...Theme.shadows.small,
        },
        headerStyle: {
          backgroundColor: Theme.colors.primary,
          shadowColor: Theme.colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 4,
        },
        headerTintColor: Theme.colors.white,
        headerTitleStyle: {
          fontWeight: Theme.fontWeights.bold,
          fontSize: Theme.fontSizes.lg,
        },
        headerTitleAlign: 'center',
      })}
    >
      <Tab.Screen 
        name="Map" 
        options={{ 
          title: 'Peta Pengguna',
          headerShown: false,
        }} 
      >
        {() => (
          <ErrorBoundary>
            <MapScreen />
          </ErrorBoundary>
        )}
      </Tab.Screen>
      <Tab.Screen 
        name="Duels" 
        component={DuelsScreen} 
        options={{ title: 'Duel Saya' }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'Profil Saya' }} 
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ title: 'Riwayat Duel' }} 
      />
    </Tab.Navigator>
  );
};

// Auth stack with no headers
const AuthStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Theme.colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

// Main App Navigator
export const AppNavigator: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  // Show splash screen on initial load
  useEffect(() => {
    if (!isLoading && showSplash) {
      // Splash will auto-hide after its animation
    }
  }, [isLoading, showSplash]);

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // Show loading while checking auth
  if (isLoading) {
    return <Loading visible={true} message="Memuat aplikasi..." />;
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Theme.spacing.xs,
  },
  
  tabIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.xs,
  },
  
  tabIconWrapperFocused: {
    backgroundColor: Theme.colors.primary + '15',
  },
  
  tabIcon: {
    fontSize: 20,
  },
  
  tabIconFocused: {
    transform: [{ scale: 1.1 }],
  },
  
  tabLabel: {
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.mediumGray,
    fontWeight: Theme.fontWeights.medium,
  },
  
  tabLabelFocused: {
    color: Theme.colors.primary,
    fontWeight: Theme.fontWeights.semibold,
  },
  
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
    paddingHorizontal: Theme.spacing.xl,
  },
  
  placeholderIcon: {
    width: 80,
    height: 80,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Theme.colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
    ...Theme.shadows.small,
  },
  
  placeholderIconText: {
    fontSize: 40,
  },
  
  placeholderTitle: {
    fontSize: Theme.fontSizes.xxl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.dark,
    marginBottom: Theme.spacing.md,
    textAlign: 'center',
  },
  
  placeholderText: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Theme.spacing.lg,
  },
  
  comingSoonBadge: {
    backgroundColor: Theme.colors.warning + '20',
    borderWidth: 1,
    borderColor: Theme.colors.warning + '40',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.full,
    marginTop: Theme.spacing.sm,
  },
  
  comingSoonText: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.warning,
    fontWeight: Theme.fontWeights.semibold,
  },
  
  profilePreview: {
    alignItems: 'center',
    backgroundColor: Theme.colors.white,
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.lg,
    marginVertical: Theme.spacing.md,
    ...Theme.shadows.small,
  },
  
  profileName: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.primary,
    marginBottom: Theme.spacing.xs,
  },
  
  profileRole: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
  },
  
  logoutButton: {
    backgroundColor: Theme.colors.error,
    paddingHorizontal: Theme.spacing.xl,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    marginTop: Theme.spacing.lg,
    ...Theme.shadows.small,
  },
  
  logoutButtonText: {
    color: Theme.colors.white,
    fontSize: Theme.fontSizes.md,
    fontWeight: Theme.fontWeights.semibold,
  },
});
