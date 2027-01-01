import { I18nManager, Platform } from 'react-native';

// The whole app is Arabic, so the layout is right to left on every phone, whatever its language.
//
// These two calls alone do not work in Expo Go: it resets the preference each time it opens a
// project. The setting it does honour is `forcesRTL` in app.json, so keep both.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

/** The browser preview has no I18nManager and reads its direction from here. Empty on phones. */
export const browserDirection = Platform.OS === 'web' ? ({ dir: 'rtl', lang: 'ar' } as const) : {};
