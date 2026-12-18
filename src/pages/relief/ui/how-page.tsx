import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

import { SelectedArea } from './selected-area';
import { situationCover } from './situations';
import { useReliefSession } from './use-relief-session';

export function ReliefHowPage() {
  const t = useT();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { choices, urgent } = useReliefSession('home');
  return (
    <ReplayMask style={s.screen}>
      <View style={sheet.nav}>
        <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={() => router.back()} />
        <Text style={sheet.title} accessibilityRole="header">{t('relief.home.more')}</Text>
        <View style={sheet.spacer} />
      </View>
      <View style={sheet.tabs}>
        <View style={[sheet.tab, sheet.selected]}><Text style={sheet.body}>{t('quick.situations')}</Text></View>
        <SelectedArea />
      </View>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[s.content, { paddingBottom: bottom + 36 }]}>
        <Text style={sheet.section}>{t(urgent ? 'restCare.stop' : 'relief.how.title')}</Text>
        <Text style={s.intro}>{t(urgent ? 'safety.resultA' : 'relief.how.subtitle')}</Text>
        {!urgent && (
          <View style={sheet.grid}>
            {choices.map(({ key, session }) => (
              <Pressable key={key} accessibilityRole="button" style={({ pressed }) => [sheet.item, pressed && sheet.press]}
                onPress={() => router.push({ pathname: '/relief/session', params: { how: key } })}>
                <Image style={sheet.photo} source={situationCover(key)} />
                <Text style={sheet.body}>{t(`relief.how.${key}`)}</Text>
                <Text style={sheet.muted}>{t('quick.minutes', { count: Math.max(1, Math.round(session.seconds / 60)) })}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tones.mist },
  content: { paddingHorizontal: 16, paddingTop: 24 },
  intro: { ...sheet.muted, marginTop: 4, marginBottom: 17 },
});
