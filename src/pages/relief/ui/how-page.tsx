import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DoctorCheckButton } from '@/features/safety-check';
import { v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones } from '@/shared/ui/workout';

import { situationCover, situationGroup, useCurrentProgramme } from '@/features/next-session';
import { SelectedArea } from './selected-area';
import { useReliefSession } from './use-relief-session';
import { ProgrammeGrid } from './programme-home';

export function ReliefHowPage() {
  const programme = useCurrentProgramme();
  return programme ? <ProgrammeGrid programme={programme} /> : <LegacyHow />;
}

function LegacyHow() {
  const single = useSingleColumn();
  const t = useT();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { choices, urgent } = useReliefSession('home');
  return (
    <ReplayMask style={s.screen}>
      <View style={sheet.nav}>
        <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={() => router.back()} />
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.title} accessibilityRole="header">{t('relief.home.more')}</Text>
        <View style={sheet.spacer} />
      </View>
      <View style={[sheet.tabs, single && s.stacked]}>
        <View style={[sheet.tab, sheet.selected]}><Text maxFontSizeMultiplier={v3MaxScale.chrome} style={sheet.body}>{t('quick.situations')}</Text></View>
        <SelectedArea />
      </View>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[s.content, { paddingBottom: bottom + 36 }]}>
        {urgent ? (
          <View style={s.group}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.section}>{t('restCare.stop')}</Text>
            <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.muted}>{t('safety.resultA')}</Text>
            <DoctorCheckButton />
          </View>
        ) : (['pain', 'before', 'stronger'] as const).map(group => (
          <View key={group} style={s.group}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} accessibilityRole="header" style={sheet.section}>{t(`relief.group.${group}`)}</Text>
            <View style={sheet.grid}>
              {choices.filter(({ key }) => situationGroup(key) === group).map(({ key, session }) => (
                <Pressable key={key} accessibilityRole="button" style={({ pressed }) => [sheet.item, single && s.single, pressed && sheet.press]}
                  onPress={() => router.push({ pathname: '/relief/session', params: { how: key } })}>
                  <Image style={sheet.photo} source={situationCover(key)} />
                  <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.body}>{t(`relief.how.${key}`)}</Text>
                  <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={sheet.muted}>{t('quick.minutes', { count: Math.max(1, Math.round(session.seconds / 60)) })}</Text>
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
  stacked: { flexDirection: 'column', gap: 4 },
  single: { width: '100%' },
  screen: { flex: 1, backgroundColor: tones.mist },
  content: { paddingHorizontal: 16, paddingTop: 24, gap: 28 },
  group: { gap: 14 },
});
