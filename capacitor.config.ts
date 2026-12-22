import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.linguaflow.app',
  appName: 'LinguaFlow',
  webDir: 'dist/traductor-frontend/browser',
  android: {
    allowMixedContent: false,
  },
};

export default config;
