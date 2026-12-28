import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { useIntake, useProfileName } from '@/entities/profile';
import { exerciseById } from '@/entities/program';
import { playerOpen, takeDayOneStart, useDayOneStartRequested } from '@/entities/session';
import { DoctorCheckButton } from '@/features/safety-check';
import { fonts, ROUTINE_STILLS, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { useColorScheme } from '@/shared/lib/theme';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { Cover, MovementCover, sheet, tones, Wash } from '@/shared/ui/workout';

import { RELIEF_HOWS, situationIcon, useCurrentProgramme, type ReliefHow } from '@/features/next-session';
import { recordWidgetFine } from '../model/widget-checkin';
import { useReliefSession } from './use-relief-session';
import { ProgrammeHome } from './programme-home';

export function ReliefPage() {
  const programme = useCurrentProgramme();
  return programme ? <ProgrammeHome programme={programme} /> : <LegacyHome />;
}

function LegacyHome() {
  const stacked = useSingleColumn();
  const t = useT();
  const router = useRouter();
  const focused = useIsFocused();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { checkin, morningScore } = useLocalSearchParams<{ checkin?: string; morningScore?: string }>();
  const intake = useIntake();
  const consumed = useRef(false);
  const requested = useDayOneStartRequested();
  const { session, zones, how, target: homeTarget, meta, locked, urgent, start, direction, player, scheduled, title } = useReliefSession('home');
  const first = useProfileName().trim().split(/\s+/)[0];
  const hour = new Date().getHours();
  const greeting = first && !first.includes('@') && first.length <= 24
    ? t(hour < 12 ? 'relief.home.am' : hour < 18 ? 'relief.home.pm' : 'relief.home.eve', { name: first })
    : t(hour < 12 ? 'home.greeting.morning' : hour < 18 ? 'home.greeting.afternoon' : 'home.greeting.evening');
  const spot = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('relief.home.pick');
  const exercise = scheduled ? title : t(exerciseById(session.steps[0].exerciseId).titleKey);
  const hero = scheduled === 'first_steps' ? 'first_steps_reminder' : homeTarget;
  const open = (value: ReliefHow | 'starter' | 'first_steps_reminder', reminder = false) =>
    router.push({ pathname: '/relief/session', params: { how: value, ...(reminder ? { reminder: '1' } : {}) } });
  const edit = () => router.push({ pathname: '/relief/where', params: { edit: '1' } });
  const more = () => router.push('/relief/how');

  useEffect(() => {
    if (checkin == null && morningScore == null) {
      consumed.current = false;
      return;
    }
    if (!focused || consumed.current) return;
    consumed.current = true;
    router.setParams({ checkin: undefined, morningScore: undefined });
    if (playerOpen()) return;
    if (checkin === 'fine' && recordWidgetFine(intake)) void Haptics.selectionAsync();
    const target = morningScore === '1' ? 'first_steps_reminder' : checkin === 'hurts' ? 'aching'
      : checkin === 'fine' || checkin === 'open' ? hero : null;
    if (target != null) router.push({ pathname: '/relief/session', params: { how: target } });
  }, [checkin, focused, hero, intake, morningScore, router]);
  useEffect(() => {
    if (requested && focused) takeDayOneStart();
  }, [requested, focused]);

  return (
    <ReplayMask style={s.full}>
      {focused && <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />}
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 80 }]}>
        <Text maxFontSizeMultiplier={v3MaxScale.display} style={sheet.heading} accessibilityRole="header">{greeting}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.title}>{t('tabs.today')}</Text>
        {urgent ? (
          <View style={s.safety}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.section}>{t('restCare.stop')}</Text>
            <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.body}>{t('safety.resultA')}</Text>
            <DoctorCheckButton />
          </View>
        ) : (
          <>
            <View style={[s.hero, stacked && s.tall]}>
              <Pressable accessibilityRole="button" onPress={() => open(hero, scheduled != null)}
                style={({ pressed }) => [s.heroBody, stacked && s.tallBody, pressed && sheet.press]}>
                <MovementCover id={session.steps[0].exerciseId} />
                <View style={stacked ? s.fullCopy : s.copy}>
                  {scheduled && <HugeiconsIcon icon={situationIcon[scheduled]} size={23} color="#171719" />}
                  <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.move}>{exercise}</Text>
                  <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.meta}>{meta}</Text>
                  {direction && <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.meta}>{direction}</Text>}
                </View>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={locked ? () => open(homeTarget) : start}
                style={({ pressed }) => [s.start, stacked && s.stackedStart, pressed && sheet.press]}>
                {locked ? <HugeiconsIcon icon={LockKeyIcon} size={21} color="#FFF" /> :
                  <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.startText} numberOfLines={1} adjustsFontSizeToFit>{t('quick.start')}</Text>}
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t('home.whereItHurts')} accessibilityValue={{ text: spot }}
                onPress={edit} style={({ pressed }) => [s.location, pressed && sheet.press]}>
                <View style={s.pin}><HugeiconsIcon icon={Location01Icon} size={19} color="#171719" strokeWidth={2} /></View>
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.locationText} numberOfLines={stacked ? undefined : 1}>{spot}</Text>
              </Pressable>
            </View>
            <View style={[s.more, scheme === 'dark' && s.moreDark]}>
              <Pressable accessibilityRole="button" onPress={more} hitSlop={8} style={({ pressed }) => pressed && sheet.press}>
                <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.moreTitle}>{t('relief.home.more')}</Text>
              </Pressable>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.icons}>
                {RELIEF_HOWS.map((key) => (
                  <Pressable key={key} accessibilityRole="button" accessibilityLabel={t(`relief.how.${key}`)}
                    onPress={() => open(key)} style={({ pressed }) => [s.round, pressed && sheet.press]}>
                    <HugeiconsIcon icon={situationIcon[key]} size={26} strokeWidth={2.2} color={tones.ink} />
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </>
        )}
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.title}>{t('relief.home.find')}</Text>
        <Pressable accessibilityRole="button" onPress={() => urgent ? edit() : router.push('/relief/where')}
          style={({ pressed }) => [s.secondary, pressed && sheet.press]}>
          <Cover source={ROUTINE_STILLS[how === 'post_run' ? 'pre_run_wide' : 'post_run_wide']} />
          <View style={s.pick}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.move}>{t('relief.where.title')}</Text>
            <View style={s.next}><HugeiconsIcon icon={ArrowRight01Icon} size={24} color="#171719" /></View>
          </View>
        </Pressable>
        {!urgent && (
          <Pressable onPress={more} accessibilityRole="button" style={({ pressed }) => [s.situation, pressed && sheet.press]}>
            <Text maxFontSizeMultiplier={v3MaxScale.button} style={[sheet.body, { flexShrink: 1 }]}>{t('relief.how.title')}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={tones.ink} />
          </Pressable>
        )}
      </ScrollView>
      {player}
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  full: { flex: 1 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16 },
  title: { ...sheet.section, marginTop: 32, marginBottom: 15 },
  safety: { gap: 14, backgroundColor: tones.glass, borderRadius: 22, padding: 20 },
  hero: { aspectRatio: 1, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden' },
  tall: { aspectRatio: undefined, backgroundColor: '#EEECE9', paddingBottom: 14 },
  tallBody: { flex: 0, paddingTop: 144 },
  fullCopy: { gap: 4, backgroundColor: '#EEECE9EF', marginHorizontal: -16, paddingHorizontal: 16, paddingTop: 10 },
  stackedStart: { position: 'relative', bottom: 0, right: 0, alignSelf: 'flex-start', marginLeft: 16, maxWidth: '90%' },
  heroBody: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingBottom: 13, gap: 5 },
  move: { ...fonts.display(22, -0.84), color: '#171719', flexShrink: 1 },
  copy: { gap: 4, width: '58%' },
  start: { position: 'absolute', bottom: 15, right: 14, maxWidth: '38%', minHeight: 46, justifyContent: 'center',
    borderRadius: 24, paddingHorizontal: 14, backgroundColor: '#19191B' },
  startText: { ...fonts.medium(17, -0.4), color: '#FFF', textAlign: 'center' },
  meta: { ...fonts.regular(17, -0.35), color: '#171719' },
  location: { position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', maxWidth: '90%', borderRadius: 17,
    paddingRight: 13, backgroundColor: '#FCFCFF', gap: 7, minHeight: 36 },
  pin: { height: 36, width: 36, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCFCFF' },
  locationText: { ...fonts.medium(17, -0.5), color: '#171719', flexShrink: 1 },
  more: { marginTop: 8, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', paddingVertical: 16,
    experimental_backgroundImage: 'linear-gradient(177deg, #D9DFF1, #E1E1E9)' },
  moreDark: { experimental_backgroundImage: 'linear-gradient(177deg, #353849, #2F3039)' },
  moreTitle: { ...fonts.medium(18, -0.55), color: tones.ink, marginHorizontal: 16, marginBottom: 15 },
  icons: { flexGrow: 1, justifyContent: 'space-between', gap: 10, paddingHorizontal: 16 },
  round: { width: 50, height: 50, borderRadius: 25, backgroundColor: tones.glass, alignItems: 'center', justifyContent: 'center' },
  secondary: { aspectRatio: 1.85, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end', padding: 16 },
  pick: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  next: { backgroundColor: '#FFFFFFBB', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  situation: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 22, padding: 18, marginTop: 10, backgroundColor: tones.glass },
});
