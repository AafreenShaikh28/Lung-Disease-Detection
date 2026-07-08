import { Platform } from 'react-native';

// For local development:
// iOS Simulator: localhost
// Android Emulator: 10.0.2.2
// Web: localhost
const DEV_API_URL = Platform.select({
  ios: 'http://localhost:8000',
  android: 'http://10.0.2.2:8000',
  default: 'http://localhost:8000',
});

export const API_CONFIG = {
  // Can be overridden by setting EXPO_PUBLIC_API_URL env variable during build
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || DEV_API_URL,
  TIMEOUT: 30000, // 30 seconds (respiratory prediction models can take a few seconds to run)
} as const;
