import { Capacitor } from '@capacitor/core';

/** Local emulator default; set window.__LINGUAFLOW_API_URL__ for a device/release build. */
const configuredUrl = (globalThis as typeof globalThis & { __LINGUAFLOW_API_URL__?: string })
  .__LINGUAFLOW_API_URL__?.trim();

export const API_BASE_URL = configuredUrl || (Capacitor.isNativePlatform()
  ? 'http://10.0.2.2:8080'
  : 'http://localhost:8080');

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
