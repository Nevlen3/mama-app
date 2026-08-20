import { Platform } from 'react-native';

const DEFAULT_API_PORT = '313';

const getDefaultHost = () => {
  if (Platform.OS === 'android') {
    // Android emulator maps host machine localhost to 10.0.2.2.
    return '10.0.2.2';
  }

  return 'localhost';
};

const normalizeBaseUrl = (value?: string) => {
  if (!value) {
    return undefined;
  }

  return value.replace(/\/$/, '');
};

const envApiUrl = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL);
const envWsUrl = normalizeBaseUrl(process.env.EXPO_PUBLIC_WS_URL);

export const API_BASE_URL =
  envApiUrl ?? `http://${getDefaultHost()}:${DEFAULT_API_PORT}`;

export const WS_BASE_URL = envWsUrl ?? API_BASE_URL;
