import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ai.arhamfintech.chatapp',
  appName: 'Arham Chat',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
