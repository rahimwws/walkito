import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { useIntake, useProfileName, useStory } from '@/entities/profile';
import { exerciseById } from '@/entities/program';
import { takeDayOneStart, useDayOneStartRequested } from '@/entities/session';
import { intakeZones, MapCard, MapSheet, pauseReason } from '@/features/foot-map';
import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { Cover, MovementCover, sheet, tones, Wash } from '@/shared/ui/workout';

import { RELIEF_HOWS, type ReliefHow } from '../model/pick';
import { situationIcon } from './situations';
import { useReliefSession } from './use-relief-session';

export function ReliefPage() {
  const t = useT();
  const router = useRouter();
  const focused = useIsFocused();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { morningScore } = useLocalSearchParams<{ morningScore?: string }>();
  const requested = useDayOneStartRequested();
  const { session, zones, how, meta, locked, urgent, advice, start, direction, player } = useReliefSession('home');
  const intake = useIntake();
  const story = useStory();
  const [review, setReview] = useState(false);
  const reportZones = intake && intakeZones(intake, zones);
  const first = useProfileName().trim().split(/\s+/)[0];
  const hour = new Date().getHours();
  const greeting = first && !first.includes('@') && first.length <= 24
    ? t(hour < 12 ? 'relief.home.am' : hour < 18 ? 'relief.home.pm' : 'relief.home.eve', { name: first })
    : t(hour < 12 ? 'home.greeting.morning' : hour < 18 ? 'home.greeting.afternoon' : 'home.greeting.evening');
  const spot = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('relief.home.pick');
  const exercise = t(exerciseById(session.steps[0].exerciseId).titleKey);
  const open = (value: ReliefHow) => router.push({ pathname: '/relief/session', params: { how: value } });
  const edit = () => router.push({ pathname: '/relief/where', params: { edit: '1' } });
  const more = () => router.push('/relief/how');

  useEffect(() => {
    if (morningScore != null) router.setParams({ morningScore: undefined });
  }, [morningScore, router]);
  useEffect(() => {
    if (requested && focused) takeDayOneStart();
  }, [requested, focused]);

  return (
    <ReplayMask style={s.full}>
      {focused && <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />}
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 80 }]}>
        <Text style={sheet.heading} accessibilityRole="header">{greeting}</Text>
        <Text style={s.title}>{t('tabs.today')}</Text>
        {urgent ? (
          <View style={s.safety}>
            <Text style={sheet.section}>{t('firstLight.pause')}</Text>
            {intake && <Text style={sheet.body}>{pauseReason(t, intake)}</Text>}
            <Text style={sheet.body}>{advice}</Text>
          </View>
        ) : (
          <View style={s.hero}>
            <Pressable accessibilityRole="button" onPress={() => open(how)}
              style={({ pressed }) => [s.heroBody, pressed && sheet.press]}>
              <MovementCover id={session.steps[0].exerciseId} />
              <View style={s.copy}>
                <Text style={s.move}>{exercise}</Text>
                <Text style={s.meta}>{meta}</Text>
                {direction && <Text style={s.meta}>{direction}</Text>}
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={locked ? () => open(how) : start}
              style={({ pressed }) => [s.start, pressed && sheet.press]}>
              {locked ? <HugeiconsIcon icon={LockKeyIcon} size={21} color="#FFF" /> :
                <Text style={s.startText} numberOfLines={1} adjustsFontSizeToFit>{t('quick.start')}</Text>}
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('home.whereItHurts')} accessibilityValue={{ text: spot }}
              onPress={edit} style={({ pressed }) => [s.location, pressed && sheet.press]}>
              <View style={s.pin}><HugeiconsIcon icon={Location01Icon} size={19} color="#171719" strokeWidth={2} /></View>
              <Text style={s.locationText} numberOfLines={1}>{spot}</Text>
            </Pressable>
          </View>
        )}
        {intake && reportZones && (reportZones.length > 0 || intake.pain.includes('none')) && (
          <MapCard home intake={intake} zones={reportZones} onPress={() => setReview(true)} />
        )}
        {!urgent && (
          <View style={[s.more, scheme === 'dark' && s.moreDark]}>
            <Pressable accessibilityRole="button" onPress={more} hitSlop={8} style={({ pressed }) => pressed && sheet.press}>
              <Text style={s.moreTitle}>{t('relief.home.more')}</Text>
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
        )}
        <Text style={s.title}>{t('relief.home.find')}</Text>
        <Pressable accessibilityRole="button" onPress={() => urgent ? edit() : router.push('/relief/where')}
          style={({ pressed }) => [s.secondary, pressed && sheet.press]}>
          <Cover source={ROUTINE_STILLS[how === 'post_run' ? 'pre_run' : 'post_run']} />
          <View style={s.pick}>
            <Text style={s.move}>{t('relief.where.title')}</Text>
            <View style={s.next}><HugeiconsIcon icon={ArrowRight01Icon} size={24} color="#171719" /></View>
          </View>
        </Pressable>
        {!urgent && (
          <Pressable onPress={more} accessibilityRole="button" style={({ pressed }) => [s.situation, pressed && sheet.press]}>
            <Text style={sheet.body}>{t('relief.how.title')}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={tones.ink} />
          </Pressable>
        )}
      </ScrollView>
      {review && focused && intake && reportZones && (
        <MapSheet intake={intake} zones={reportZones} goals={story?.goals ?? []} onClose={() => setReview(false)} />
      )}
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
  heroBody: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingBottom: 13, gap: 5 },
  move: { ...fonts.display(22, -0.84), color: '#171719', flexShrink: 1 },
  copy: { gap: 4, width: '58%' },
  start: { position: 'absolute', bottom: 15, right: 14, maxWidth: '38%', minHeight: 46, justifyContent: 'center',
    borderRadius: 24, paddingHorizontal: 14, backgroundColor: '#19191B' },
  startText: { ...fonts.medium(17, -0.4), color: '#FFF', textAlign: 'center' },
  meta: { ...fonts.regular(17, -0.35), color: '#171719' },
  location: { position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', maxWidth: '90%', borderRadius: 17,
    paddingRight: 13, backgroundColor: '#FFFFFFBD', gap: 7, minHeight: 36 },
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
