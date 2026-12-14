import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { CHROME_MAX_FONT_SCALE, colors, fonts } from '@/shared/config';

export type HeroCardProps = {
  /** The white pill on the photograph: "Today", "Free". */
  pill: string;
  title: string;
  meta: string;
  photo: ImageSourcePropType | null;
  /** The one button. Null for a finished day: nothing to press. */
  action: { label: string; onPress: () => void } | null;
  /** A finished day shows a tick in place of the button. */
  doneLine?: string;
  /** A line under the button, for what the button does not say ("Free, no card needed"). */
  note?: string;
};

const PHOTO_SHAPE = 4 / 3;

/**
 * Pliability's Home: one card for today, a photograph with a white "Today"
 * pill on it, the name and the length under it, and one big Start. There is no
 * second play button on the page and nothing floating over it.
 */
export function HeroCard({ pill, title, meta, photo, action, doneLine, note }: HeroCardProps) {
  return (
    <View style={styles.card}>
      {photo != null && (
        <View style={styles.photoBox}>
          <Image source={photo} resizeMode="cover" style={[styles.photo, { width: '100%', aspectRatio: PHOTO_SHAPE }]} />
          <View style={styles.pill}>
            <Text style={styles.pillText} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
              {pill}
            </Text>
          </View>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.5}>
          {title}
        </Text>
        <Text style={styles.meta} maxFontSizeMultiplier={1.5}>
          {meta}
        </Text>
        {action != null ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              action.onPress();
            }}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <HugeiconsIcon icon={PlayIcon} size={22} color={colors.onInk} strokeWidth={2.4} />
            <Text style={styles.buttonText} maxFontSizeMultiplier={1.3}>
              {action.label}
            </Text>
          </Pressable>
        ) : (
          doneLine != null && (
            <View style={styles.doneRow} accessible accessibilityLabel={doneLine}>
              <View style={styles.tick}>
                <HugeiconsIcon icon={Tick02Icon} size={18} color={colors.onInk} strokeWidth={3} />
              </View>
              <Text style={styles.doneText} maxFontSizeMultiplier={1.4}>
                {doneLine}
              </Text>
            </View>
          )
        )}
        {note != null && (
          <Text style={styles.note} maxFontSizeMultiplier={1.4}>
            {note}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 28, borderCurve: 'continuous', overflow: 'hidden' },
  photoBox: { backgroundColor: colors.surface2 },
  photo: { backgroundColor: colors.surface2 },
  pill: {
    position: 'absolute',
    left: 14,
    top: 14,
    minHeight: 32,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  pillText: { ...fonts.bold(17), color: '#111114' },
  body: { padding: 20, gap: 6 },
  title: { ...fonts.heavy(28, -0.5), color: colors.text },
  meta: { ...fonts.regular(19), color: colors.text2 },
  button: {
    marginTop: 14,
    minHeight: 60,
    borderRadius: 999,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: { ...fonts.bold(20, -0.2), color: colors.onInk },
  pressed: { opacity: 0.75 },
  doneRow: { marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tick: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  doneText: { ...fonts.bold(19), color: colors.text, flex: 1 },
  note: { ...fonts.regular(17), color: colors.text2, textAlign: 'center', marginTop: 8 },
});
