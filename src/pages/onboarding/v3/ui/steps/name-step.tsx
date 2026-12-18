import { useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { keptName, typedName } from '../../model/name';
import { aqua, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { PreferencePhoto } from './preference-photo';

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
    <PreferencePhoto page={page}>
      <Text accessibilityRole="header" style={s.title}>{t('v3.name.ask')}</Text>
      <View style={s.field}>
        <TextInput
          ref={input}
          value={text}
          onChangeText={(value) => page.setAnswer(typedName(value))}
          onSubmitEditing={done}
          accessibilityLabel={t('v3.name.placeholder')}
          placeholder={t('v3.name.placeholder')}
          placeholderTextColor="#ECECECA3"
          selectionColor={aqua}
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
      <Text style={s.hint}>{t('planHabit.mapName')}</Text>
      <View style={s.spacer} />
      <WhiteAction label={t(name ? 'v3.name.cta' : 'v3.name.ctaSkip')} onPress={done} disabled={page.busy} />
    </PreferencePhoto>
  );
}

const s = StyleSheet.create({
  title: { ...fonts.display(33, -1.9), lineHeight: 36, color: '#FFF', textAlign: 'center' },
  field: { backgroundColor: '#FFFFFF19', borderRadius: 50, paddingHorizontal: 22, marginTop: 36, marginBottom: 24 },
  input: { ...fonts.regular(17, -0.42), color: '#FFF', minHeight: 58, paddingVertical: 10 },
  hint: { ...fonts.regular(17, -0.42), lineHeight: 24, color: '#B9BBBD', textAlign: 'center' },
  spacer: { height: 78, minHeight: 24, flexShrink: 1 },
});
