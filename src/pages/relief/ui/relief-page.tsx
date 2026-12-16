import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import HelpCircleIcon from '@hugeicons/core-free-icons/HelpCircleIcon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import Search01Icon from '@hugeicons/core-free-icons/Search01Icon';
import Settings01Icon from '@hugeicons/core-free-icons/Settings01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { useProfileName } from '@/entities/profile';
import { exerciseById } from '@/entities/program';
import { takeDayOneStart, useDayOneStartRequested } from '@/entities/session';
import { colors, DEFAULT_PAPER, EXERCISE_PAPER, fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { heartRig, MascotStill, thumbsUpRig, waveRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { useReliefSession } from './use-relief-session';

export function ReliefPage() {
  const t = useT();
  const router = useRouter();
  const focused = useIsFocused();
  const scheme = useColorScheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { morningScore, layout } = useLocalSearchParams<{ morningScore?: string; layout?: string }>();
  const requested = useDayOneStartRequested();
  const { session, zones, meta, start, locked, urgent, firstDone, player } = useReliefSession('home');
  const first = useProfileName().trim().split(/\s+/)[0];
  const name = first && !first.includes('@') && first.length <= 24 ? first : null;
  const greeting = name
    ? t(firstDone ? 'relief.home.returnNamed' : 'relief.home.helloNamed', { name })
    : t(firstDone ? 'relief.home.return' : 'relief.home.hello');
  const spot = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ');
  const exercise = session.steps[0].exerciseId;
  const illustration = stepsFor(exercise)?.find((step) => step.image != null)?.image;
  const stack = layout === 'stack';
  const openMap = () => router.push(stack ? { pathname: '/relief/where', params: { layout } } : '/relief/where');
  const size = Math.min(214, width * 0.55);
  const dark = scheme === 'dark';

  useEffect(() => {
    if (morningScore != null) router.setParams({ morningScore: undefined });
  }, [morningScore, router]);
  useEffect(() => {
    if (requested && focused) takeDayOneStart();
  }, [requested, focused]);

  return (
    <ReplayMask style={s.full}>
      {focused && <StatusBar style={dark ? 'light' : 'dark'} />}
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottom + (Platform.OS === 'ios' ? 24 : 92) }}>
        <View style={[s.hero, { paddingTop: top }]}>
          <Svg width="100%" height={top + 223} viewBox="0 0 393 285" preserveAspectRatio="none" style={s.sky}>
            <Defs>
              <LinearGradient id="peach" x1="0" y1="0" x2="1" y2="0">
                <Stop offset={0} stopColor={dark ? '#46303A' : '#FCE2C8'} />
                <Stop offset={1} stopColor={dark ? '#2C2231' : '#FEF5E8'} />
              </LinearGradient>
            </Defs>
            <Rect width={393} height={285} fill="url(#peach)" />
            <Path d="M86 273A110.5 110.5 0 0 1 307 273" stroke={dark ? '#624048' : '#F9DABB'} strokeWidth={18} opacity={0.6} fill="none" />
            <Path d="M0 282Q196.5 244 393 282V286H0Z" fill={colors.bg} />
          </Svg>
          <View style={s.nav}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.profile')} hitSlop={3}
              onPress={() => router.push('/profile')} style={({ pressed }) => [s.avatar, pressed && s.pressed]}>
              {name ? <Text style={s.initial} maxFontSizeMultiplier={1.2}>{Array.from(name)[0].toUpperCase()}</Text>
                : <HugeiconsIcon icon={UserIcon} size={22} color="#33275A" />}
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('relief.home.find')} onPress={openMap}
              style={({ pressed }) => [s.glass, s.find, dark && s.night, pressed && s.pressed]}>
              <HugeiconsIcon icon={Search01Icon} size={20} color={colors.text2} strokeWidth={2.1} />
              <Text numberOfLines={1} style={s.findLabel}>{t('relief.home.find')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('relief.help')} hitSlop={3}
              onPress={() => router.push({ pathname: '/profile', params: { tab: 'help' } })}
              style={({ pressed }) => [s.glass, dark && s.night, pressed && s.pressed]}>
              <HugeiconsIcon icon={HelpCircleIcon} size={23} strokeWidth={2} color={colors.accent} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('settings.title')} hitSlop={3}
              onPress={() => router.push('/settings')}
              style={({ pressed }) => [s.glass, dark && s.night, pressed && s.pressed]}>
              <HugeiconsIcon icon={Settings01Icon} size={22} color={colors.accent} strokeWidth={2} />
            </Pressable>
          </View>
          <View style={s.stage}>
            <Svg width={216} height={30} style={s.shadow}>
              <Defs><RadialGradient id="ground"><Stop offset={0} stopColor="#342435" stopOpacity={0.18} /><Stop offset={1} stopColor="#342435" stopOpacity={0} /></RadialGradient></Defs>
              <Ellipse cx={108} cy={15} rx={106} ry={15} fill="url(#ground)" />
            </Svg>
            <MascotStill rig={urgent ? heartRig : firstDone ? thumbsUpRig : waveRig} size={size} />
          </View>
          <Text style={s.title} accessibilityRole="header">{urgent ? t('restCare.stop') : greeting}</Text>
          <Text style={s.subtitle}>{t(urgent ? 'safety.resultA' : 'relief.card.stop')}</Text>
        </View>
        <View style={s.list}>
          {!urgent && (
            <Pressable accessibilityRole="button" onPress={start}
              style={({ pressed }) => [s.feature, dark && s.darkFeature, pressed && s.pressed]}>
              <View style={s.copy}>
                <Text style={s.strong}>{t(exerciseById(exercise).titleKey)}</Text>
                <Text style={s.detail}>{meta}</Text>
                <View style={s.action}>
                  <Text style={s.start}>{t(locked ? 'yourPlanCare.options' : 'quick.start')}</Text>
                  <HugeiconsIcon icon={locked ? LockKeyIcon : PlayIcon} size={17} strokeWidth={2.2} color={colors.accent} />
                </View>
              </View>
              {illustration && (
                <Image source={illustration} resizeMode="contain" accessible={false}
                  style={[s.art, { backgroundColor: EXERCISE_PAPER[exercise] ?? DEFAULT_PAPER }]} />
              )}
            </Pressable>
          )}
          <HomeRow icon="foot" title={t('home.whereItHurts')} detail={spot || t('relief.home.pick')}
            onPress={() => router.push({ pathname: '/relief/where', params: { edit: '1' } })} />
          {!urgent && (
            <HomeRow icon="bolt" title={t('relief.how.title')} detail={t('relief.home.situation')}
              onPress={() => router.push(stack ? { pathname: '/relief/how', params: { layout } } : '/relief/how')} />
          )}
          <HomeRow icon="stretch" title={t('tabs.exercises')} detail={t('relief.home.browse')}
            onPress={() => router.navigate('/exercises')} />
        </View>
      </ScrollView>
      {player}
    </ReplayMask>
  );
}

function HomeRow({ icon, title, detail, onPress }: { icon: FluentName; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.row, pressed && s.pressed]}>
      <FluentIcon name={icon} size={38} />
      <View style={s.copy}>
        <Text style={s.strong}>{title}</Text>
        <Text style={s.detail}>{detail}</Text>
      </View>
      <HugeiconsIcon icon={ArrowRight02Icon} size={24} strokeWidth={2.1} color={colors.accent} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  full: { flex: 1 },
  sky: { position: 'absolute', top: 0, left: 0 },
  hero: { alignItems: 'center' },
  nav: { width: '100%', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { height: 40, width: 40, borderRadius: 16, backgroundColor: '#C4BAFF', alignItems: 'center', justifyContent: 'center' },
  initial: { ...fonts.bold(20), color: '#33275A' },
  glass: { height: 40, width: 40, borderRadius: 16, backgroundColor: '#FFFFFF9C', borderWidth: 1, borderColor: '#FFFFFF99', alignItems: 'center', justifyContent: 'center' },
  night: { backgroundColor: '#211D30A0', borderColor: '#FFFFFF24' },
  find: { flex: 1, flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 13, gap: 9 },
  findLabel: { ...fonts.medium(17), color: colors.text2, flexShrink: 1 },
  stage: { height: 262, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8 },
  shadow: { position: 'absolute', bottom: 4 },
  title: { ...fonts.semibold(24, -0.4), color: colors.text, textAlign: 'center', paddingHorizontal: 16, marginTop: 8 },
  subtitle: { ...fonts.regular(17), color: colors.text2, textAlign: 'center', paddingHorizontal: 18, marginTop: 10 },
  list: { marginTop: 24, gap: 12, paddingHorizontal: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  feature: { flexDirection: 'row', alignItems: 'center', padding: 16, minHeight: 108, gap: 12, borderRadius: 24, borderCurve: 'continuous', experimental_backgroundImage: 'linear-gradient(145deg, #D3E4FF, #EBF4FF)' },
  darkFeature: { experimental_backgroundImage: 'linear-gradient(145deg, #28344A, #242940)' },
  art: { width: 70, height: 70, borderRadius: 12, borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 76, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.surface, borderRadius: 24, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.separator, boxShadow: '0px 2px 6px rgba(38,46,99,0.05)' },
  copy: { flex: 1, gap: 3 },
  strong: { ...fonts.semibold(17), color: colors.text, lineHeight: 22 },
  detail: { ...fonts.regular(17), color: colors.text2, lineHeight: 22 },
  start: { ...fonts.semibold(17), color: colors.accent, flexShrink: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pressed: { opacity: 0.68 },
});
