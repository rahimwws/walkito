import { useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { keptName, typedName } from '../../model/name';
import { Photo, WhiteAction } from '../question';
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
    <Photo
      page={page}
      title={t('v3.name.ask')}
      footer={<WhiteAction label={t(name ? 'v3.chrome.next' : 'v3.name.ctaSkip')} onPress={done} />}>
      <View style={s.field}>
        <TextInput
          ref={input}
          value={text}
          onChangeText={(value) => page.setAnswer(typedName(value))}
          onSubmitEditing={done}
          accessibilityLabel={t('v3.name.placeholder')}
          placeholder={t('v3.name.placeholder')}
          placeholderTextColor="#C5C5C8"
          selectionColor="#87EFEC"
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
    </Photo>
  );
}

const s = StyleSheet.create({
  field: { backgroundColor: '#FFFFFF20', borderRadius: 28, paddingHorizontal: 24 },
  input: { ...fonts.regular(18), color: '#FFF', minHeight: 52, paddingVertical: 10 },
});
