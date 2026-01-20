# Ayo Pukul Aku - Location-based Duel System

## 📱 Tentang Aplikasi

**Ayo Pukul Aku** adalah aplikasi prototype React Native yang mensimulasikan sistem duel berbasis lokasi dengan dua peran pengguna: **Petarung** dan **Penonton**. Aplikasi ini dibuat untuk tujuan edukasi universitas dan mendemonstrasikan implementasi sistem real-time berbasis cloud, pelacakan lokasi, dan desain aplikasi mobile.

### 🎯 Tujuan Akademik
- Mendemonstrasikan arsitektur cloud real-time
- Implementasi sistem berbasis lokasi 
- Desain aplikasi mobile dengan React Native
- Integrasi Firebase Free Tier
- Sinkronisasi state berbasis cloud
- Interaksi berbasis peran pengguna

## ✨ Fitur Utama

### 👥 Sistem Pengguna
- **Petarung**: Dapat menantang dan bertarung dengan petarung lain
- **Penonton**: Dapat menyaksikan, merekam, dan menilai pertandingan

### 🗺️ Fitur Lokasi
- Aktivasi GPS wajib
- Pembaruan lokasi berkala (5-10 detik)
- Peta OpenStreetMap dengan marker kustom
- Deteksi pengguna terdekat dalam radius yang dapat dikonfigurasi
- Visualisasi arena pertandingan

### ⚔️ Sistem Duel
1. Petarung A mengirim undangan duel ke Petarung B
2. Petarung B menerima undangan
3. Sistem menghitung lokasi arena (titik tengah koordinat)
4. Status duel: WAITING_FOR_SPECTATOR
5. Penonton bergabung untuk mengaktifkan duel
6. Status duel: ACTIVE
7. Penonton merekam video dan menentukan pemenang
8. Sistem memperbarui statistik dan menyimpan riwayat

## 🔥 Teknologi yang Digunakan

### Frontend
- **React Native CLI** (bukan Expo)
- **TypeScript** untuk type safety
- **React Navigation** untuk navigasi
- **React Native Maps** dengan OpenStreetMap
- **React Native Geolocation Service** untuk GPS

### Backend & Cloud
- **Firebase Authentication** (email/password)
- **Firebase Realtime Database** untuk data real-time
- **Cloud Firestore** untuk data terstruktur persisten
- **Firebase Storage** untuk penyimpanan video
- **Firebase Security Rules** untuk keamanan data

## 🚀 Setup Firebase

### 1. Buat Firebase Project
1. Kunjungi [Firebase Console](https://console.firebase.google.com)
2. Buat project baru dengan nama "AyoPukulAku"
3. Aktifkan Spark Plan (gratis)

### 2. Aktifkan Layanan Firebase
- **Authentication**: Aktifkan Email/Password sign-in method
- **Realtime Database**: Buat database di region Asia Southeast
- **Cloud Firestore**: Buat database dalam mode test
- **Firebase Storage**: Aktifkan storage

### 3. Update Konfigurasi
Update `src/config/firebase.ts` dengan konfigurasi project Anda:

```typescript
export const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

## 🛠️ Instalasi

```bash
# Install dependencies
npm install

# Untuk iOS (Mac only)
cd ios && pod install && cd ..

# Jalankan aplikasi
npx react-native run-android
# atau
npx react-native run-ios
```

## 📱 Cara Menggunakan

### 1. Registrasi Pengguna
- Pilih peran: **Petarung** atau **Penonton**
- Isi data lengkap termasuk tinggi dan berat badan

### 2. Untuk Petarung
- Aktifkan GPS dan izin lokasi
- Lihat peta dengan marker pengguna terdekat
- Tap marker petarung lain untuk mengirim tantangan

### 3. Untuk Penonton
- Browse duel aktif yang menunggu penonton
- Bergabung ke duel sebagai penonton
- Rekam video pertandingan dan pilih pemenang

## 🏗️ Arsitektur Aplikasi

```
src/
├── components/          # Komponen UI reusable
├── screens/            # Screen utama aplikasi
├── services/           # Layer integrasi Firebase
├── hooks/              # Custom React hooks
├── navigation/         # Konfigurasi navigasi
├── types/              # TypeScript interfaces
├── utils/              # Utility functions
└── config/             # Konfigurasi aplikasi
```

### Clean Architecture Principles
- **Separation of Concerns**: UI, business logic, dan cloud services terpisah
- **Custom Hooks**: Reusable logic untuk state management
- **Type Safety**: Menggunakan TypeScript untuk mencegah error
- **Real-time Synchronization**: Firebase WebSocket connections

## 📊 Data Models

### Realtime Database Structure
```json
{
  "active_users": {
    "userId": {
      "nickname": "string",
      "role": "fighter|spectator",
      "latitude": "number",
      "longitude": "number",
      "isOnline": "boolean",
      "currentStatus": "online|offline|in-match"
    }
  },
  "active_duels": {
    "duelId": {
      "fighterA": {"userId": "...", "nickname": "..."},
      "fighterB": {"userId": "...", "nickname": "..."},
      "spectators": {"spectatorId": {"userId": "..."}},
      "arena": {"latitude": "...", "longitude": "..."},
      "status": "PENDING|ACCEPTED|WAITING_FOR_SPECTATOR|ACTIVE|COMPLETED"
    }
  }
}
```

### Firestore Collections
- `users`: Profil pengguna dan statistik
- `matches`: Data pertandingan lengkap
- `match_history`: Riwayat pertandingan per user
- `spectator_reviews`: Penilaian penonton

## 🎓 Penjelasan Akademik

### Architectural Decisions
1. **React Native CLI vs Expo**: Dipilih CLI untuk akses penuh ke native modules
2. **Firebase Realtime Database**: Untuk data real-time seperti lokasi dan presence
3. **Cloud Firestore**: Untuk data terstruktur dan query kompleks
4. **OpenStreetMap**: Alternatif gratis dari Google Maps
5. **Custom Hooks**: Memisahkan business logic dari UI components

### Real-time Synchronization
- **WebSocket Connections**: Firebase menggunakan WebSocket untuk real-time updates
- **Optimistic Updates**: UI diupdate langsung, server sync di background
- **Conflict Resolution**: Last-write-wins untuk data konflik
- **Offline Support**: Firebase cache data saat offline

### Location-based Features
- **GPS Accuracy**: Menggunakan high accuracy mode untuk presisi
- **Distance Calculation**: Haversine formula untuk jarak geografis
- **Geofencing**: Deteksi pengguna dalam radius tertentu
- **Battery Optimization**: Location updates yang efisien

## 📦 Build untuk Production

### Android APK
```bash
# Debug APK
npx react-native run-android --variant=release

# Signed APK (perlu keystore)
cd android && ./gradlew assembleRelease
```

### iOS IPA
```bash
# Buka Xcode dan build untuk release
open ios/AyoPukulAku.xcworkspace
```

## ⚠️ Limitasi & Disclaimer

- **Tujuan Edukasi**: Ini adalah prototype untuk pembelajaran, bukan aplikasi komersial
- **Firebase Free Tier**: Ada batasan usage untuk Spark Plan
- **Security**: Implementasi keamanan dasar, perlu enhancement untuk produksi
- **Scalability**: Tidak dioptimasi untuk penggunaan skala besar
- **Legal**: Tidak termasuk terms of service atau privacy policy

## 🤝 Kontribusi

Untuk pengembangan akademik:
1. Fork repository
2. Buat feature branch
3. Implement dengan clean code
4. Tambahkan tests
5. Submit pull request dengan dokumentasi

## 📄 Lisensi

Proyek ini dibuat untuk tujuan edukasi. Semua trademark dan assets adalah milik pemilik masing-masing.

---

**Dibuat dengan ❤️ untuk pembelajaran React Native dan Firebase**
