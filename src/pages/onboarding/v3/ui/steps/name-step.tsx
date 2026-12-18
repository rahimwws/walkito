import { useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { keptName, typedName } from '../../model/name';
import { aqua, Header, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

export function NameStep(page: V3StepProps) {
  const t = useT();
  const { top } = useSafeAreaInsets();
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
    <ReplayMask style={[sheet.fill, { paddingTop: top }]}>
      <Header page={page} />
      <View style={s.form}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={s.fields}>
          <Text accessibilityRole="header" style={s.title}>{t('v3.name.ask')}</Text>
          <TextInput
            ref={input}
            value={text}
            onChangeText={(value) => page.setAnswer(typedName(value))}
            onSubmitEditing={done}
            accessibilityLabel={t('v3.name.placeholder')}
            placeholder={t('v3.name.placeholder')}
            placeholderTextColor="#BFBCC9"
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
          <Text style={s.hint}>{t('planHabit.mapName')}</Text>
        </ScrollView>
        <WhiteAction label={t(name ? 'v3.name.cta' : 'v3.name.ctaSkip')} onPress={done} disabled={page.busy} />
      </View>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  form: { flex: 1, maxHeight: 367, paddingHorizontal: 22, paddingBottom: 16 },
  fields: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: 16, paddingBottom: 35 },
  title: { ...fonts.display(31, -1.3), lineHeight: 37, color: '#F5F5F7', textAlign: 'center' },
  input: {
    ...fonts.regular(23, -0.55), color: '#F5F5F7', minHeight: 62, paddingVertical: 10, paddingHorizontal: 19,
    backgroundColor: '#302B40', borderCurve: 'continuous', borderRadius: 16, marginTop: 36, marginBottom: 14,
  },
  hint: { ...fonts.regular(17, -0.42), lineHeight: 23, color: '#BFBCC9', textAlign: 'center' },
});
