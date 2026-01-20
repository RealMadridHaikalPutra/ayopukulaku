// Map Screen with OpenStreetMap integration and real-time user markers
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Circle, UrlTile, PROVIDER_DEFAULT } from 'react-native-maps';

import { useLocationTracking } from '../hooks/useLocationTracking';
import { useNearbyUsers } from '../hooks/useNearbyUsers';
import { useAuth } from '../hooks/useAuth';
import { useDuelManager } from '../hooks/useDuelManager';
import { ActiveUser } from '../types';
import { appConfig } from '../config/firebase';
import { Theme } from '../constants/theme';
import { Button, Loading } from '../components';

export const MapScreen: React.FC = () => {
  const { user, userProfile } = useAuth();
  const {
    location,
    isTracking,
    error: locationError,
    startTracking,
    calculateDistance,
  } = useLocationTracking();

  const {
    nearbyUsers,
    formatDistance,
    getStats,
  } = useNearbyUsers(location, user?.uid);

  const { createDuel, isLoading: duelLoading } = useDuelManager();

  const mapRef = useRef<MapView | null>(null);
  const [selectedUser, setSelectedUser] = useState<ActiveUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [showStats, setShowStats] = useState(false);

  // Start tracking once
  useEffect(() => {
    console.log('[MapScreen] useEffect(startTracking) - mount');
    if (!isTracking) {
      console.log('[MapScreen] starting location tracking');
      startTracking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Center map on user
  useEffect(() => {
    console.log('[MapScreen] useEffect(centerOnLocation) - location or mapReady changed', { location, mapReady });
    if (location && mapReady && mapRef.current) {
      console.log('[MapScreen] animating to user region', location);
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    }
  }, [location, mapReady]);

  const handleMarkerPress = (user: ActiveUser) => {
    console.log('[MapScreen] handleMarkerPress', { user });
    setSelectedUser(user);
    setShowUserModal(true);
  };

  console.log('[MapScreen] rendering with location:', location);

  const centerOnUser = () => {
    console.log('[MapScreen] centerOnUser called');
    if (location && mapRef.current) {
      console.log('[MapScreen] centerOnUser animating to', location);
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    }
  };

  console.log('[MapScreen] rendering with nearbyUsers:', nearbyUsers);

  const handleChallengeFighter = async (targetUser: ActiveUser) => {
    console.log('[MapScreen] handleChallengeFighter called', { targetUser });
    if (!user || !userProfile || !location) {
      Alert.alert('Error', 'Data pengguna atau lokasi tidak tersedia.');
      return;
    }

    if (userProfile.role !== 'fighter') {
      Alert.alert('Peringatan', 'Hanya petarung yang dapat menantang duel.');
      return;
    }

    if (targetUser.role !== 'fighter' || targetUser.currentStatus !== 'online') {
      Alert.alert('Error', 'Petarung tidak tersedia.');
      return;
    }

    Alert.alert(
      'Tantang Duel',
      `Tantang ${targetUser.nickname} untuk bertarung?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tantang',
          onPress: async () => {
            console.log('[MapScreen] creating duel', { targetUser });
            const duelId = await createDuel(
              user.uid,
              userProfile.nickname,
              location,
              targetUser.userId,
              targetUser.nickname,
              {
                latitude: targetUser.latitude,
                longitude: targetUser.longitude,
              }
            );

            console.log('[MapScreen] createDuel returned', { duelId });

            if (duelId) {
              Alert.alert(
                'Tantangan Dikirim',
                `Menunggu respons dari ${targetUser.nickname}`
              );
              setShowUserModal(false);
            }
          },
        },
      ]
    );
  };

  console.log('[MapScreen] rendering with showUserModal:', showUserModal);

  const onMapReadyHandler = () => {
    console.log('[MapScreen] onMapReady');
    setMapReady(true);
  };

  const stats = getStats();

  console.log('[MapScreen] rendering with stats:', stats);

  // Error state
  if (locationError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📍</Text>
          <Text style={styles.errorTitle}>Akses Lokasi Diperlukan</Text>
          <Text style={styles.errorMessage}>
            Aplikasi memerlukan akses lokasi untuk menampilkan pengguna di sekitar.
          </Text>
          <Button
            title="Coba Lagi"
            onPress={startTracking}
            style={styles.retryButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  console.log('[MapScreen] rendering with mapReady:', mapReady);

  // Loading state
  if (!location || !mapReady) {
    return (
      <SafeAreaView style={styles.container}>
        <Loading visible={true} message="Memuat peta..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Theme.colors.primary} barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Peta Pengguna</Text>
          <Text style={styles.headerSubtitle}>
            {stats.totalUsers} pengguna ditemukan dalam radius {appConfig.nearbyRadius}m
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.statsButton}
          onPress={() => setShowStats(true)}
          accessibilityRole="button"
          accessibilityLabel="Tampilkan statistik area"
        >
          {/* OpenStreetMap tiles */}
          <UrlTile
            urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maximumZ={19}
            tileSize={256}
          />
          <Text style={styles.statsButtonText}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          onMapReady={onMapReadyHandler}
          showsUserLocation={false}
          showsMyLocationButton={false}
        >
          {/* User's location */}
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            calloutAnchor={{ x: 0.5, y: 0.1 }}
          >
            <View style={styles.userMarker}>
              <Text style={styles.userMarkerText}>📍</Text>
            </View>
          </Marker>

          {/* Search radius circle */}
          <Circle
            center={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            radius={appConfig.nearbyRadius}
            strokeWidth={2}
            strokeColor={Theme.colors.primary + '80'}
            fillColor={Theme.colors.primary + '20'}
          />

          {/* Nearby users */}
          {nearbyUsers.map((nearbyUser) => (
            <Marker
              key={nearbyUser.userId}
              coordinate={{
                latitude: nearbyUser.latitude,
                longitude: nearbyUser.longitude,
              }}
              onPress={() => handleMarkerPress(nearbyUser)}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View
                style={[
                  styles.nearbyUserMarker,
                  nearbyUser.role === 'fighter'
                    ? styles.fighterMarker
                    : styles.spectatorMarker,
                ]}
              >
                <Text style={styles.nearbyUserMarkerText}>
                  {nearbyUser.role === 'fighter' ? '🥊' : '👁️'}
                </Text>
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Floating Action Buttons */}
        <View style={styles.fab}>
          <TouchableOpacity 
            style={styles.fabButton} 
            onPress={centerOnUser}
            accessibilityRole="button"
            accessibilityLabel="Pusatkan peta ke lokasi saya"
          >
            <Text style={styles.fabButtonText}>📍</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* User Detail Modal */}
      <Modal
        visible={showUserModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowUserModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedUser && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedUser.nickname}</Text>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setShowUserModal(false)}
                  >
                    <Text style={styles.modalCloseText}>×</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalBody}>
                  <View style={styles.modalInfo}>
                    <Text style={styles.modalLabel}>Peran:</Text>
                    <View
                      style={[
                        styles.roleBadge,
                        selectedUser.role === 'fighter'
                          ? styles.fighterBadge
                          : styles.spectatorBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleBadgeText,
                          selectedUser.role === 'fighter'
                            ? styles.fighterBadgeText
                            : styles.spectatorBadgeText,
                        ]}
                      >
                        {selectedUser.role === 'fighter' ? '🥊 Petarung' : '👁️ Penonton'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.modalInfo}>
                    <Text style={styles.modalLabel}>Jarak:</Text>
                    <Text style={styles.modalValue}>
                      {location && 
                        formatDistance(
                          calculateDistance(location, {
                            latitude: selectedUser.latitude,
                            longitude: selectedUser.longitude,
                          })
                        )
                      }
                    </Text>
                  </View>

                  <View style={styles.modalInfo}>
                    <Text style={styles.modalLabel}>Status:</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        selectedUser.currentStatus === 'online'
                          ? styles.onlineBadge
                          : styles.offlineBadge,
                      ]}
                    >
                      <Text style={styles.statusBadgeText}>
                        {selectedUser.currentStatus === 'online' ? '🟢 Online' : '🔴 Offline'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Action Buttons */}
                {userProfile?.role === 'fighter' &&
                  selectedUser.role === 'fighter' &&
                  selectedUser.currentStatus === 'online' && (
                    <View style={styles.modalActions}>
                      <Button
                        title="Tantang Duel"
                        onPress={() => handleChallengeFighter(selectedUser)}
                        loading={duelLoading}
                        disabled={duelLoading}
                      />
                    </View>
                  )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Stats Modal */}
      <Modal
        visible={showStats}
        animationType="fade"
        transparent
        onRequestClose={() => setShowStats(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.statsModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Statistik Area</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowStats(false)}
              >
                <Text style={styles.modalCloseText}>×</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.statsGrid}>
              <View style={styles.statsItem}>
                <Text style={styles.statsNumber}>{stats.totalUsers}</Text>
                <Text style={styles.statsLabel}>Total Pengguna</Text>
              </View>
              
              <View style={styles.statsItem}>
                <Text style={styles.statsNumber}>{stats.fighters}</Text>
                <Text style={styles.statsLabel}>Petarung</Text>
              </View>
              
              <View style={styles.statsItem}>
                <Text style={styles.statsNumber}>{stats.spectators}</Text>
                <Text style={styles.statsLabel}>Penonton</Text>
              </View>
              
              <View style={styles.statsItem}>
                <Text style={styles.statsNumber}>{stats.availableFighters}</Text>
                <Text style={styles.statsLabel}>Tersedia</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// Custom map style with red and white theme
const mapStyle = [
  {
    featureType: 'all',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#e2e8f0' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#93c5fd' }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#f1f5f9' }],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  
  header: {
    backgroundColor: Theme.colors.primary,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Theme.shadows.small,
  },
  
  headerTitle: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.white,
  },
  
  headerSubtitle: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.white + '80',
    marginTop: 2,
  },
  
  statsButton: {
    backgroundColor: Theme.colors.white + '20',
    padding: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.full,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  statsButtonText: {
    fontSize: 20,
  },
  
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  
  map: {
    flex: 1,
  },
  
  userMarker: {
    backgroundColor: Theme.colors.primary,
    borderWidth: 3,
    borderColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.full,
    padding: Theme.spacing.xs,
    ...Theme.shadows.medium,
  },
  
  userMarkerText: {
    fontSize: 18,
  },
  
  nearbyUserMarker: {
    borderWidth: 2,
    borderColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.full,
    padding: Theme.spacing.xs,
    ...Theme.shadows.small,
  },
  
  fighterMarker: {
    backgroundColor: Theme.colors.primaryAccent,
  },
  
  spectatorMarker: {
    backgroundColor: Theme.colors.mediumGray,
  },
  
  nearbyUserMarkerText: {
    fontSize: 16,
  },
  
  fab: {
    position: 'absolute',
    bottom: Theme.spacing.xl,
    right: Theme.spacing.lg,
  },
  
  fabButton: {
    backgroundColor: Theme.colors.primary,
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.large,
  },
  
  fabButtonText: {
    fontSize: 24,
    color: Theme.colors.white,
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.xl,
  },
  
  errorIcon: {
    fontSize: 64,
    marginBottom: Theme.spacing.lg,
  },
  
  errorTitle: {
    fontSize: Theme.fontSizes.xl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.dark,
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
  },
  
  errorMessage: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Theme.spacing.xl,
  },
  
  retryButton: {
    paddingHorizontal: Theme.spacing.xl,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: Theme.colors.modalBackground,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  
  modalContent: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    width: '100%',
    maxWidth: 350,
    ...Theme.shadows.large,
  },
  
  statsModalContent: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    width: '100%',
    maxWidth: 320,
    ...Theme.shadows.large,
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.border,
  },
  
  modalTitle: {
    fontSize: Theme.fontSizes.lg,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.dark,
  },
  
  modalCloseButton: {
    padding: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.sm,
  },
  
  modalCloseText: {
    fontSize: 24,
    color: Theme.colors.mediumGray,
    fontWeight: Theme.fontWeights.bold,
  },
  
  modalBody: {
    padding: Theme.spacing.lg,
  },
  
  modalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Theme.spacing.sm,
  },
  
  modalLabel: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.darkGray,
    fontWeight: Theme.fontWeights.medium,
  },
  
  modalValue: {
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.dark,
    fontWeight: Theme.fontWeights.semibold,
  },
  
  roleBadge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.md,
  },
  
  fighterBadge: {
    backgroundColor: Theme.colors.primary + '20',
  },
  
  spectatorBadge: {
    backgroundColor: Theme.colors.mediumGray + '20',
  },
  
  roleBadgeText: {
    fontSize: Theme.fontSizes.sm,
    fontWeight: Theme.fontWeights.medium,
  },
  
  fighterBadgeText: {
    color: Theme.colors.primary,
  },
  
  spectatorBadgeText: {
    color: Theme.colors.darkGray,
  },
  
  statusBadge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.md,
  },
  
  onlineBadge: {
    backgroundColor: Theme.colors.success + '20',
  },
  
  offlineBadge: {
    backgroundColor: Theme.colors.mediumGray + '20',
  },
  
  statusBadgeText: {
    fontSize: Theme.fontSizes.sm,
    fontWeight: Theme.fontWeights.medium,
    color: Theme.colors.darkGray,
  },
  
  modalActions: {
    padding: Theme.spacing.lg,
    paddingTop: 0,
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Theme.spacing.lg,
  },
  
  statsItem: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: Theme.spacing.md,
  },
  
  statsNumber: {
    fontSize: Theme.fontSizes.xxl,
    fontWeight: Theme.fontWeights.bold,
    color: Theme.colors.primary,
    marginBottom: Theme.spacing.xs,
  },
  
  statsLabel: {
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.darkGray,
    textAlign: 'center',
  },
});
