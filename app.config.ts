import type { ExpoConfig } from 'expo/config';
const BUNDLE_ID = 'com.fooddelivery.app';
const config: ExpoConfig = {
  name: 'Food Delivery', slug: 'food-delivery-app', version: '1.0.0', orientation: 'portrait',
  scheme: 'fooddelivery', userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  splash: { image: './assets/splash.png', resizeMode: 'contain', backgroundColor: '#F4590B' },
  ios: { bundleIdentifier: BUNDLE_ID, buildNumber: '1', supportsTablet: false, infoPlist: { NSLocationWhenInUseUsageDescription: 'Use your location to find nearby restaurants and follow active deliveries.' } },
  android: { package: BUNDLE_ID, versionCode: 1, permissions: ['ACCESS_COARSE_LOCATION','ACCESS_FINE_LOCATION','POST_NOTIFICATIONS'], blockedPermissions: ['android.permission.CAMERA'] },
  plugins: ['expo-router','expo-secure-store',['expo-location',{locationWhenInUsePermission:'Show nearby restaurants and track an active delivery.'}]],
  extra: { apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '', wsBaseUrl: process.env.EXPO_PUBLIC_WS_BASE_URL ?? '' }
};
export default config;
