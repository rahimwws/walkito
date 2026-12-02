import Facebook01Icon from '@hugeicons/core-free-icons/Facebook01Icon';
import GoogleIcon from '@hugeicons/core-free-icons/GoogleIcon';
import InstagramIcon from '@hugeicons/core-free-icons/InstagramIcon';
import MoreHorizontalCircle01Icon from '@hugeicons/core-free-icons/MoreHorizontalCircle01Icon';
import PlayStoreIcon from '@hugeicons/core-free-icons/PlayStoreIcon';
import TiktokIcon from '@hugeicons/core-free-icons/TiktokIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import YoutubeIcon from '@hugeicons/core-free-icons/YoutubeIcon';
import AppStoreIcon from '@hugeicons/core-free-icons/AppStoreIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRef } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3Fonts, v3MaxScale, v3Motion, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig } from '@/shared/ui/mascot';
import { advancesByItself, pickResult, showsContinue, useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import { V3Button } from '@/shared/ui/v3/button';
import type { V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';
import { CDisc, CTile } from './c-tile';

const GLYPHS = {
  tiktok: TiktokIcon,
  instagram: InstagramIcon,
  facebook: Facebook01Icon,
  youtube: YoutubeIcon,
  friend: UserMultipleIcon,
  app_store: AppStoreIcon,
  play_store: PlayStoreIcon,
  google: GoogleIcon,
  other: MoreHorizontalCircle01Icon,
} as const;

const STACK_FROM_SCALE = 1.2;
const DISC = 40;

/**
 * Where she heard of us (spec C23): one tap, asked last and as a favour. A
 * tap chooses, the mascot says thanks, and the step moves on 900 ms later;
 * a tap during that moves on at once. Somebody using a screen reader keeps a
 * Continue button instead, and is never moved on by themselves.
 *
 * Writes `source`; the engine records it (`acquisition_source_selected`,
 * `onboarding_answered`) as the step is left.
 */
export function SourceStep({ answer, setAnswer, next, canContinue, busy }: V3StepProps) {
  const t = useT();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > STACK_FROM_SCALE;
  const stage = useRef<V3MascotStageHandle>(null);
  const advance = useV3AutoAdvance();
  const selected = listOf(answer);
  const rules = { multi: false, screenReader: advance.screenReader };
  const options = (V3_QUESTIONS.source?.options ?? []).filter((option) => option.platform == null || option.platform === Platform.OS);

  const pick = (value: string) => {
    if (advancesByItself(rules) && pickResult(selected, value) === 'skip') {
      advance.skip();
      return;
    }
    setAnswer([value]);
    stage.current?.react({ rig: heartRig, line: t('v3.source.reply') });
    if (advancesByItself(rules)) advance.schedule(() => next(), v3Motion.timing.replyAdvance);
  };

  return (
    <CAskSheet
      rig={heartRig}
      line={t('v3.source.ask')}
      stageRef={stage}
      footer={showsContinue(rules) ? <V3Button label={t('onboarding.cta.continue')} onPress={() => next()} disabled={!canContinue} loading={busy} /> : undefined}>
      <Text style={styles.blurb} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('onboarding.source.blurb')}
      </Text>
      <View style={styles.grid}>
        {options.map((option) => (
          <View key={option.value} style={[styles.cell, stacked && styles.full]}>
            <CTile label={option.label(t)} selected={selected.includes(option.value)} corner={false} onPress={() => pick(option.value)} style={styles.tile}>
              <View style={styles.inside}>
                <CDisc size={DISC}>
                  <HugeiconsIcon icon={GLYPHS[option.value as keyof typeof GLYPHS]} size={22} color={v3Palette.ink} strokeWidth={1.6} />
                </CDisc>
                <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
                  {option.label(t)}
                </Text>
              </View>
            </CTile>
          </View>
        ))}
      </View>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  blurb: { ...v3Type.caption, color: v3Palette.inkMuted, paddingHorizontal: v3Space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.sm + 2 },
  cell: { width: '48.5%', minHeight: 68 },
  full: { width: '100%' },
  tile: { flex: 1 },
  inside: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md, alignSelf: 'stretch' },
  label: { ...v3Fonts.semibold(17), flex: 1, color: v3Palette.ink },
});
