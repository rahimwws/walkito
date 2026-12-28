import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DoctorCheckButton } from '@/features/safety-check';
import { useProgramme } from '@/entities/programme';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

import { situationCover, situationGroup } from '@/features/next-session';
import { SelectedArea } from './selected-area';
import { useReliefSession } from './use-relief-session';
import { ProgrammeGrid } from './programme-home';

export function ReliefHowPage() {
  const programme = useProgramme();
  return programme ? <ProgrammeGrid programme={programme} /> : <LegacyHow />;
}

function LegacyHow() {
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
        {urgent ? (
          <View style={s.group}>
            <Text style={sheet.section}>{t('restCare.stop')}</Text>
            <Text style={sheet.muted}>{t('safety.resultA')}</Text>
            <DoctorCheckButton />
          </View>
        ) : (['pain', 'before', 'stronger'] as const).map(group => (
          <View key={group} style={s.group}>
            <Text accessibilityRole="header" style={sheet.section}>{t(`relief.group.${group}`)}</Text>
            <View style={sheet.grid}>
              {choices.filter(({ key }) => situationGroup(key) === group).map(({ key, session }) => (
                <Pressable key={key} accessibilityRole="button" style={({ pressed }) => [sheet.item, pressed && sheet.press]}
                  onPress={() => router.push({ pathname: '/relief/session', params: { how: key } })}>
                  <Image style={sheet.photo} source={situationCover(key)} />
                  <Text style={sheet.body}>{t(`relief.how.${key}`)}</Text>
                  <Text style={sheet.muted}>{t('quick.minutes', { count: Math.max(1, Math.round(session.seconds / 60)) })}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tones.mist },
  content: { paddingHorizontal: 16, paddingTop: 24, gap: 28 },
  group: { gap: 14 },
});
