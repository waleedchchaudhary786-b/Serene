import type { CapacitorConfig } from '@capacitor/cli'

// One codebase, three places: the website, the iOS app and the Android app.
// `npm run app:sync` builds the site into dist/ and copies it into both native projects.
const config: CapacitorConfig = {
  appId: 'pk.serene.app',
  appName: 'Serene',
  webDir: 'dist',
  backgroundColor: '#EEE4D3',
  android: {
    backgroundColor: '#EEE4D3',
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: '#EEE4D3',
    contentInset: 'never',
    scheme: 'Serene',
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 3000,
      backgroundColor: '#EEE4D3',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: false,
      splashImmersive: false,
    },
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
    LocalNotifications: { smallIcon: 'ic_stat_serene', iconColor: '#2F5D50' },
    Keyboard: { resize: 'native', resizeOnFullScreen: true },
  },
}

export default config
