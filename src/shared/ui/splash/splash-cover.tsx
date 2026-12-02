import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { fonts, themes } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { SPLASH_BACKGROUND } from './reveal-math';

/**
 * What the launch looks like once JS draws it: the native splash's colour
 * with the wordmark on it. `SplashReveal` fades one of these off the app, and
 * the onboarding gate holds one while it waits for its feature flag, so the
 * hand-over between the two changes no pixel.
 *
 * The colours are the scheme's own hex, not the native dynamic ones: under a
 * held light (v3) the cover can still be the dark one the launch started in,
 * and a dynamic text colour would follow the hold and vanish into it.
 */
export function SplashCover({ scheme, style }: { scheme: 'light' | 'dark'; style?: StyleProp<ViewStyle> }) {
  const t = useT();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: SPLASH_BACKGROUND[scheme] }, style]}>
      <Text style={[styles.wordmark, { color: themes[scheme].colors.text }]} allowFontScaling={false}>
        {t('splash.wordmark')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: fonts.bold(34, -0.4),
});
