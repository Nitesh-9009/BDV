import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.shloka.memorise',
  appName: 'Shloka',
  webDir: 'dist',
  backgroundColor: '#fff8ee',
  android: {
    allowMixedContent: false
  },
  ios: {
    contentInset: 'always'
  }
};

export default config;
