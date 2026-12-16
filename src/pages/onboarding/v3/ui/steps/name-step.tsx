import { useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { keptName, typedName } from '../../model/name';
import { Action, Question } from '../question';
import type { V3StepProps } from '../step-props';

export function NameStep(page: V3StepProps) {
  const t = useT();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const text = typeof page.answer === 'string' ? page.answer : '';
  const name = keptName(text);
  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(timer);
  }, []);
  const done = () => {
    Keyboard.dismiss();
    page.next({ name });
  };
  return (
    <Question
      page={page}
      title={t('v3.name.ask')}
      footer={<Action label={t(name ? 'v3.chrome.next' : 'v3.name.ctaSkip')} onPress={done} />}>
      <View style={s.field}>
        <TextInput
          ref={input}
          value={text}
          onChangeText={(value) => page.setAnswer(typedName(value))}
          onSubmitEditing={done}
          accessibilityLabel={t('v3.name.placeholder')}
          placeholder={t('v3.name.placeholder')}
          placeholderTextColor={colors.text3}
          selectionColor={colors.accent}
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="done"
          maxLength={48}
          maxFontSizeMultiplier={1.4}
          style={s.input}
        />
      </View>
    </Question>
  );
}

const s = StyleSheet.create({
  field: {
    minHeight: 112,
    paddingHorizontal: 16,
    paddingTop: 8,
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  input: { ...fonts.regular(17), color: colors.text, minHeight: 34, paddingVertical: 4 },
});
