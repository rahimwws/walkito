import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, Text, TextInput } from 'react-native';

import { v3Fonts, v3MaxScale, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig, waveRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import type { V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';

import { keptName, typedName } from '../../model/name';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';

/** The field takes focus this long after the step arrives, so the keyboard does not fight the move. */
const FOCUS_AFTER_MS = 350;
/** The mascot's reply holds this long after a button, then the step moves on. */
const REPLY_MS = 700;

/**
 * Her name: optional, late, one field (spec C18). The button reads "Skip"
 * until a letter is typed. With a name, the keyboard goes down, the mascot
 * says it back, and the step moves on; without, it moves on at once.
 *
 * Writes `name`: the trimmed text, or an empty string.
 */
export function NameStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const text = typeof answer === 'string' ? answer : '';
  const kept = keptName(text);
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const stage = useRef<V3MascotStageHandle>(null);
  const leaving = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), FOCUS_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const go = () => {
    if (leaving.current) return;
    if (kept === '') {
      leaving.current = true;
      next({ name: '' });
      return;
    }
    leaving.current = true;
    Keyboard.dismiss();
    stage.current?.react({ rig: heartRig, line: t('v3.name.reply', { name: kept }), ms: REPLY_MS }, () => next({ name: kept }));
  };

  return (
    <CAskSheet
      rig={waveRig}
      state="wave"
      line={t('v3.name.ask')}
      stageRef={stage}
      footer={<V3Button label={kept === '' ? t('v3.name.ctaSkip') : t('v3.name.cta')} onPress={go} loading={busy} />}>
      <TextInput
        ref={input}
        value={text}
        onChangeText={(value) => setAnswer(typedName(value))}
        onSubmitEditing={go}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={t('v3.name.placeholder')}
        placeholder={t('v3.name.placeholder')}
        placeholderTextColor={v3Palette.inkMuted}
        selectionColor={v3Palette.violet}
        autoCapitalize="words"
        autoCorrect={false}
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="done"
        maxLength={48}
        maxFontSizeMultiplier={v3MaxScale.title}
        style={[styles.input, focused && styles.focused]}
      />
      <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.name.hint')}
      </Text>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  input: {
    ...v3Fonts.bold(24),
    color: v3Palette.ink,
    minHeight: 68,
    paddingHorizontal: v3Space.xl - v3Space.xs,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
    borderColor: v3Palette.surface,
    backgroundColor: v3Palette.surface,
  },
  focused: { borderColor: v3Palette.violet },
  hint: { ...v3Type.caption, color: v3Palette.inkMuted, paddingHorizontal: v3Space.xs },
});
