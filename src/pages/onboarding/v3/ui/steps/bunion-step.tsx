import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';

import { v3MaxScale, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { thinkingRig, thumbsUpRig } from '@/shared/ui/mascot';
import { V3OptionCard } from '@/shared/ui/v3/option-card';

import { bunionReply } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';
import { AskSingle, askOptions, type AskOption } from './ask-b';
import { FootCard } from './foot-card-b';

const BUNION = require('@assets/onboarding/bunion.webp');

/** Above this text size the 2 x 2 grid is four full-width rows (spec C15). */
const GRID_UNTIL_FONT_SCALE = 1.2;

/**
 * Screen `bunion` (C15): two feet to compare, and four answers in a grid.
 * Writes `bunion`; `little` or `yes` gives the plan toe work, `unsure`
 * ("Not sure") changes nothing. "A picture to compare with, not a diagnosis"
 * is on the screen, as the card's own last sentence.
 */
export function BunionStep(props: V3StepProps) {
  const t = useT();
  const { fontScale } = useWindowDimensions();
  const options = askOptions('bunion', t);
  const rows = fontScale > GRID_UNTIL_FONT_SCALE;
  return (
    <AskSingle
      props={props}
      masked
      pastel="butter"
      rig={thinkingRig}
      state="thinking"
      question={t('onboarding.bunion.title')}
      options={options}
      reply={(value) => ({ rig: thumbsUpRig, state: 'happy', line: t(bunionReply(value)) })}
      top={
        <FootCard picture={BUNION} height={134} align="bottom">
          <View style={styles.captions}>
            <Text style={styles.caption} maxFontSizeMultiplier={v3MaxScale.body}>
              {t('onboarding.bunion.straight')}
            </Text>
            <Text style={styles.caption} maxFontSizeMultiplier={v3MaxScale.body}>
              {t('onboarding.bunion.example')}
            </Text>
          </View>
          <Text style={styles.blurb} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('onboarding.bunion.blurb')} {t('onboarding.bunion.note')}
          </Text>
        </FootCard>
      }
      renderOptions={({ selected, pick }) =>
        rows ? (
          <View accessibilityRole="radiogroup" style={styles.rows}>
            {options.map((option) => (
              <V3OptionCard key={option.value} label={option.label} selected={selected.includes(option.value)} onPress={() => pick(option.value)} />
            ))}
          </View>
        ) : (
          <View accessibilityRole="radiogroup" style={styles.grid}>
            {options.map((option) => (
              <Tile key={option.value} option={option} selected={selected.includes(option.value)} onPress={() => pick(option.value)} />
            ))}
          </View>
        )
      }
    />
  );
}

function Tile({ option, selected, onPress }: { option: AskOption; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={option.label}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.tile, selected && styles.tileOn, pressed && styles.pressed]}>
      <Text style={styles.tileLabel} maxFontSizeMultiplier={v3MaxScale.body}>
        {option.label}
      </Text>
      {selected && (
        <View style={styles.tick}>
          <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={2.6} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  captions: { flexDirection: 'row' },
  caption: { ...v3Type.label, flex: 1, textAlign: 'center', color: v3Palette.ink },
  blurb: { ...v3Type.caption, color: v3Palette.inkMuted },
  rows: { gap: v3Space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.md },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: v3Space.md,
    paddingHorizontal: v3Space.lg,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
  tileOn: { borderColor: v3Palette.violet, backgroundColor: v3Palette.violetSoft },
  pressed: { transform: [{ scale: 0.985 }] },
  tileLabel: { ...v3Type.bodyStrong, color: v3Palette.ink, textAlign: 'center' },
  tick: {
    position: 'absolute',
    top: v3Space.sm,
    right: v3Space.sm,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.violet,
  },
});
