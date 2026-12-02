import { StyleSheet, TextInput } from 'react-native';

import { v3MaxScale, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

/**
 * Her name, kept as a string. Optional: with nothing typed the button says
 * "Skip" and the flow goes on without one.
 *
 * PROVISIONAL placeholder.
 */
export function NameStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const value = typeof answer === 'string' ? answer : '';
  const typed = value.trim();
  const go = () => next({ name: typed });
  return (
    <V3Body
      keyboard
      title={t('onboarding.name.title')}
      footer={
        <V3Button
          label={typed === '' ? t('onboarding.cta.skip') : t('onboarding.cta.continue')}
          variant={typed === '' ? 'secondary' : 'primary'}
          onPress={go}
          loading={busy}
        />
      }>
      <TextInput
        value={value}
        onChangeText={(text) => setAnswer(text)}
        onSubmitEditing={go}
        placeholder={t('onboarding.name.placeholder')}
        placeholderTextColor={v3Palette.inkMuted}
        selectionColor={v3Palette.violet}
        autoCapitalize="words"
        autoCorrect={false}
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="done"
        maxLength={40}
        maxFontSizeMultiplier={v3MaxScale.title}
        style={styles.input}
      />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  input: {
    ...v3Type.heading,
    color: v3Palette.ink,
    minHeight: v3Size.buttonHeight,
    paddingHorizontal: v3Space.lg,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
});
