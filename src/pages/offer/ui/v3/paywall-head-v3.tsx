import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { useIsFocused } from 'expo-router';

import { Mascot, type MascotRig } from '@/shared/ui/mascot';

import { splitHighlight } from '../../model/plans';
import { pw, pwBand, pwScale, pwSize, pwType } from './look-v3';

export type PaywallHeadV3Props = {
  eyebrow: string | null;
  /** The headline, its one violet span in square brackets. */
  headline: string;
  sub: string | null;
  rig: MascotRig;
  /** Where the mascot stands: the thumbs-up and the premium rigs reach left, so they stand further right. */
  mascotRight: number;
  /** Space the band keeps above the text: the safe area and the `Not now` pill. */
  top: number;
  /** How far the band runs on under the head, behind the rail's top. */
  overhang: number;
  /** The head is as tall as this at least, so the mascot has its room. */
  minHeight: number;
  margin: number;
  showMascot: boolean;
  /** The mascot's breathing runs only while the page is in front. */
  reduceMotion: boolean;
};

/**
 * The lilac head (spec E2, E3): the band, the eyebrow, the headline with its
 * one violet span, the sub, and the mascot standing on the lilac beside them
 * (never on a card). The band scrolls with the page. The text is in place on
 * the first frame; the mascot pops in.
 */
export function PaywallHeadV3({ eyebrow, headline, sub, rig, mascotRight, top, overhang, minHeight, margin, showMascot, reduceMotion }: PaywallHeadV3Props) {
  const focused = useIsFocused();
  const runs = splitHighlight(headline);
  return (
    <View style={[styles.head, { minHeight, paddingTop: top, paddingHorizontal: margin }]}>
      <View style={[styles.band, { bottom: -overhang }]} pointerEvents="none">
        <View style={styles.disc} />
      </View>
      <View style={[styles.text, !showMascot && styles.wide]}>
        {eyebrow != null && (
          <Text style={styles.eyebrow} maxFontSizeMultiplier={pwScale.text}>
            {eyebrow}
          </Text>
        )}
        <Animated.View key={headline} entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}>
          <Text
            accessibilityRole="header"
            style={styles.headline}
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            maxFontSizeMultiplier={pwScale.numeral}>
            {runs.map((run, i) =>
              run.lit ? (
                <Text key={i} style={styles.lit}>
                  {run.text.replace(/ /g, '\u00a0')}
                </Text>
              ) : (
                run.text
              ),
            )}
          </Text>
        </Animated.View>
        {sub != null && (
          <Text style={styles.sub} maxFontSizeMultiplier={pwScale.text}>
            {sub}
          </Text>
        )}
      </View>
      {showMascot && (
        <Animated.View
          key={rig.name}
          entering={
            reduceMotion
              ? FadeIn.duration(150)
              : ZoomIn.springify().damping(12).stiffness(240).withInitialValues({ transform: [{ scale: 0.6 }] })
          }
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.mascot, { top: top + 34, right: mascotRight }]}>
          <Mascot rig={rig} size={pwSize.mascot} paper={pw.card} ink={pw.ink} surface={pw.lilac} paused={!focused} easterEgg={false} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { position: 'relative', paddingBottom: 12 },
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    experimental_backgroundImage: pwBand,
  },
  disc: { position: 'absolute', width: 230, height: 230, borderRadius: 115, right: -70, top: -40, backgroundColor: pw.disc },
  text: { width: pwSize.headWidth, gap: 4 },
  wide: { width: '100%' },
  eyebrow: { ...pwType.eyebrow, color: pw.violet },
  headline: { ...pwType.headline, color: pw.ink },
  lit: { color: pw.violet },
  sub: { ...pwType.sub, color: pw.ink, marginTop: 2 },
  mascot: { position: 'absolute', width: pwSize.mascot, height: pwSize.mascot },
});
