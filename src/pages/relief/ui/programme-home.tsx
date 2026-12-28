import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Basketball01Icon from '@hugeicons/core-free-icons/Basketball01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import FootprintsIcon from '@hugeicons/core-free-icons/FootprintsIcon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLogsVersion } from '@/entities/program';
import {
  programmeCopy, requestDoctorWarning, sessionName, sessionTiles, stopHeld, useDailyZones, type Programme, type SessionId,
} from '@/entities/programme';
import { PROTOCOL_ART } from '@/entities/protocols';
import { useDiscount, valid } from '@/entities/offer';
import { askForPlans, requestFreeSession, requestProgrammeScreen, useEntitled, useFreeAvailable, useFreeSession } from '@/entities/purchase';
import { deadlineText, useOfferClock } from '@/features/first-session';
import { currentSession, extraWarmups, programmeSession, RaiseRecount, situationIcon } from '@/features/next-session';
import { COVER_PAPER, exerciseCovers, fonts, ROUTINE_STILLS, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { useStrengthVersion } from '@/shared/lib/strength';
import { useColorScheme } from '@/shared/lib/theme';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, Cover, MovementCover, sheet, tones, Wash } from '@/shared/ui/workout';

import { programmeArt } from '../model/programme-art';

const icons = {
  ...situationIcon, morning: situationIcon.first_steps, pre_basketball: Basketball01Icon,
  strength_start: situationIcon.strength, balance: FootprintsIcon, foot_balance: FootprintsIcon,
  after_shift: Clock01Icon, pre_run_calm: situationIcon.pre_run,
};

function art(id: Exclude<SessionId, 'aching'>, programme: Programme) {
  if (id === 'at_work') return ROUTINE_STILLS.at_work_standing;
  if (id === 'first_steps') return ROUTINE_STILLS.morning;
  if (id === 'pre_run_calm') return ROUTINE_STILLS[programme.scene];
  return PROTOCOL_ART[id];
}

function useCards(programme: Programme) {
  const language = useLanguage();
  const router = useRouter();
  const entitled = useEntitled();
  const available = useFreeAvailable();
  const held = stopHeld(programme.person);
  const free = !held && !entitled && available;
  const locked = !held && !entitled;
  const marks = useDailyZones();
  const tiles = sessionTiles(programme, marks);
  const title = (id: SessionId, hero = false) => sessionName(programme, id, language, hero ? [] : marks);
  useLogsVersion();
  useStrengthVersion();
  const open = (id: SessionId, hero = false) => {
    if (held) return requestDoctorWarning();
    if (hero && free) return requestFreeSession();
    if (locked) return askForPlans('routine', { routine: id, title: title(id, hero) });
    router.push({ pathname: '/relief/session', params: { how: id, ...(hero && id === 'aching' && { planned: '1' }) } });
  };
  return { title, open, free, locked, held, tiles, marks };
}

export function ProgrammeHome({ programme }: { programme: Programme }) {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const focused = useIsFocused();
  const scheme = useColorScheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const stacked = useSingleColumn();
  const side = Math.min(width, 640) - 32;
  const { title, open, free, locked, held, tiles, marks } = useCards(programme);
  const seated = useFreeSession() === 'seated' && locked;
  const discount = useDiscount();
  const clock = useOfferClock(discount.deadline);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!focused) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      if (AppState.currentState === 'background') return;
      tick(value => value + 1);
      timer = setTimeout(update, 60000 - Date.now() % 60000);
    };
    update();
    const sub = AppState.addEventListener('change', update);
    return () => { clearTimeout(timer); sub.remove(); };
  }, [focused]);
  const now = Date.now();
  const { person } = programme;
  const { words } = programmeCopy(programme, language, now, free || seated);
  const id = free ? programme.free.id : currentSession(programme, now);
  const session = programmeSession(programme, id, now, marks, person.where);
  const hero = !free && session.pick.kind === 'protocol' ? session.pick.id : id;
  const steps = hero === 'aching' && marks.length ? programmeSession(programme, hero, now, []).steps : session.steps;
  const cover = programmeArt(programme, seated ? 'seated' : free ? programme.free : { id: hero, steps }, now);
  const first = person.name.trim().split(/\s+/)[0];
  const hour = new Date(now).getHours();
  const greeting = first && !first.includes('@') && first.length <= 24
    ? t(hour < 12 ? 'relief.home.am' : hour < 18 ? 'relief.home.pm' : 'relief.home.eve', { name: first })
    : t(hour < 12 ? 'home.greeting.morning' : hour < 18 ? 'home.greeting.afternoon' : 'home.greeting.evening');
  const minutes = free ? 2 : Math.max(1, Math.round(session.seconds / 60));
  const more = () => router.push('/relief/how');
  const lock = locked && !free;
  return (
    <ReplayMask style={s.full}>
      {focused && <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />}
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingTop: top + 4, paddingBottom: bottom + 80 }]}>
        <Text maxFontSizeMultiplier={v3MaxScale.display} style={sheet.heading} accessibilityRole="header">{greeting}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.words}>{held ? t('sell.held') : words}</Text>
        <Pressable accessibilityRole="button" disabled={seated && !free} onPress={() => open(hero, true)}
          style={({ pressed }) => [s.hero, { minHeight: stacked ? Math.min(side, height * 0.45) : side },
            stacked && s.shortHero, pressed && sheet.press]}>
          {cover.scene ? <Cover source={art(cover.scene, programme)} /> : <MovementCover id={cover.movement} />}
          {!!person.where.length && <View style={s.chip}>
            <HugeiconsIcon icon={Location01Icon} size={19} color="#171719" />
            <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.meta}>{title('aching', true)}</Text>
          </View>}
          <View style={[s.caption, stacked && s.large]}>
            <View style={s.copy}>
              <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.move}>{seated ? t('sell.seated') : title(hero, true)}</Text>
              <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.meta}>{seated && !free ? t('sell.tomorrowSeated')
                : free ? t('sell.first') : t('quick.minutes', { count: minutes })}</Text>
              {!!person.side && <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.meta}>{t(`programme.side.${person.side}`)}</Text>}
            </View>
            <View style={s.start}>
              {lock ? <HugeiconsIcon icon={LockKeyIcon} size={21} color="#FFF" accessibilityLabel={t('quick.locked')} />
                : <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.startText}>{t('quick.start')}</Text>}
            </View>
          </View>
        </Pressable>
        <RaiseRecount home />
        {locked && !discount.hidden && discount.price && discount.deadline && valid(discount, clock) && (
          <Pressable accessibilityRole="button" style={({ pressed }) => [s.moreAction, pressed && sheet.press]}
            onPress={() => requestProgrammeScreen('card')}>
            <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.moreTitle}>{t('sell.card', {
              price: discount.price, deadline: deadlineText(discount.deadline, clock, language),
            })}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} color={tones.ink} size={20} />
          </Pressable>
        )}
        <View style={[s.more, scheme === 'dark' && s.moreDark]}>
          <Pressable accessibilityRole="button" onPress={more} style={({ pressed }) => [s.moreAction, pressed && sheet.press]}>
            <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.moreTitle}>{t('relief.home.more')}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={tones.ink} />
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.icons}>
            {tiles.map(key => (
              <Pressable key={key} accessibilityRole="button" accessibilityLabel={title(key)}
                onPress={() => open(key)} style={({ pressed }) => [s.round, pressed && sheet.press]}>
                <HugeiconsIcon icon={icons[key]} size={25} strokeWidth={2} color={tones.ink} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.title}>{t('relief.home.find')}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/relief/where')} style={({ pressed }) => [s.secondary, pressed && sheet.press]}>
          <Cover source={ROUTINE_STILLS[hero === 'post_run' ? 'pre_run_wide' : 'post_run_wide']} />
          <View style={s.caption}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.move}>{t('relief.where.title')}</Text>
            <View style={s.round}><HugeiconsIcon icon={ArrowRight01Icon} size={24} color="#171719" /></View>
          </View>
        </Pressable>
      </ScrollView>
    </ReplayMask>
  );
}

export function ProgrammeGrid({ programme }: { programme: Programme }) {
  const t = useT();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { title, open, locked, tiles, marks } = useCards(programme);
  const single = useSingleColumn();
  const now = Date.now();
  const seatedSample = useFreeSession() === 'seated' && locked;
  const extras = extraWarmups(programme, now, seatedSample);
  const tile = (id: SessionId) => {
    const session = programmeSession(programme, id, now, marks);
    const cover = programmeArt(programme, { id, steps: session.steps }, now);
    return (
      <Pressable key={id} accessibilityRole="button" onPress={() => open(id)}
        style={({ pressed }) => [sheet.item, single && s.single, pressed && sheet.press]}>
        {cover.scene ? <Image style={sheet.photo} source={art(cover.scene, programme)} />
          : <Image style={[sheet.photo, s.movement]} source={exerciseCovers[cover.movement]} resizeMode="contain" />}
        {locked && <View style={s.lock}><HugeiconsIcon icon={LockKeyIcon} size={20} color="#171719" accessibilityLabel={t('quick.locked')} /></View>}
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.body}>{title(id)}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={sheet.muted}>{t('quick.minutes', { count: Math.max(1, Math.round(session.seconds / 60)) })}</Text>
      </Pressable>
    );
  };
  return (
    <ReplayMask style={s.screen}>
      <View style={sheet.nav}>
        <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={() => router.back()} />
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.title} accessibilityRole="header">{t('relief.home.more')}</Text>
        <View style={sheet.spacer} />
      </View>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[s.content, sheet.grid, { paddingBottom: bottom + 36 }]}>
        {tiles.map(tile)}
        {extras.length > 0 && <>
          <Text accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.title} style={[sheet.section, s.single]}>{t('relief.group.before')}</Text>
          {extras.map(tile)}
        </>}
      </ScrollView>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  full: { flex: 1 },
  screen: { flex: 1, backgroundColor: tones.mist },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 16 },
  words: { ...sheet.body, marginTop: 8, marginBottom: 20 },
  title: { ...sheet.section, marginTop: 32, marginBottom: 15 },
  hero: { borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', justifyContent: 'flex-end', paddingTop: 144 },
  shortHero: { paddingTop: 96 },
  caption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  large: { flexDirection: 'column', alignItems: 'flex-start', backgroundColor: '#EEECE9EF' },
  copy: { flexShrink: 1, gap: 4 },
  move: { ...fonts.display(22, -0.84), color: '#171719', flexShrink: 1 },
  meta: { ...fonts.regular(17, -0.35), color: '#171719', flexShrink: 1 },
  start: { minHeight: 46, justifyContent: 'center', borderRadius: 24, paddingHorizontal: 16, backgroundColor: '#19191B' },
  startText: { ...fonts.medium(17, -0.4), color: '#FFF' },
  chip: { position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', maxWidth: '90%', borderRadius: 18,
    paddingHorizontal: 12, backgroundColor: '#FCFCFF', gap: 7, minHeight: 36 },
  more: { marginTop: 8, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', paddingBottom: 16,
    experimental_backgroundImage: 'linear-gradient(177deg, #D9DFF1, #E1E1E9)' },
  moreDark: { experimental_backgroundImage: 'linear-gradient(177deg, #353849, #2F3039)' },
  moreAction: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between', minHeight: 52, paddingHorizontal: 16 },
  moreTitle: { ...fonts.medium(18, -0.55), color: tones.ink, flexShrink: 1 },
  icons: { flexGrow: 1, justifyContent: 'space-between', gap: 8, paddingHorizontal: 16 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: tones.glass, alignItems: 'center', justifyContent: 'center' },
  secondary: { minHeight: 186, borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end' },
  movement: { backgroundColor: COVER_PAPER },
  lock: { position: 'absolute', right: 8, top: 8, padding: 7, borderRadius: 20, backgroundColor: '#FCFCFF' },
  single: { width: '100%' },
});
