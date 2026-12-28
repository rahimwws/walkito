import { interceptProgramme } from '@/features/first-session';
import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EXERCISE_LIST,
  doseSeconds,
  exerciseCategoryLabel,
  inLibrary,
  libraryDose,
  libraryPartOf,
  partLabel,
  type Exercise,
  type LibraryPart,
} from '@/entities/program';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { clearProtocolRequest, protocolById, routineLocked, useProtocolRequest, type Protocol } from '@/entities/protocols';
import { interceptProgramme } from '@/features/first-session';
import { COVER_PAPER, exerciseCovers, fonts, hasPhotos } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import { useStrengthVersion } from '@/shared/lib/strength';
import { CircleButton, sheet, tones, Wash } from '@/shared/ui/workout';


type Move = { exercise: Exercise; part: LibraryPart | null; seconds: number | null };

const TABS: readonly LibraryPart[] = ['heel', 'arch', 'calf', 'toes', 'ankle'];

export function QuickPage() {
  const t = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const entitled = useEntitled();
  const looking = useLookingAround();
  const [part, setPart] = useState<LibraryPart | null>(null);

  const openProtocol = (protocol: Protocol) => {
    if (interceptProgramme('routine', { routine: protocol.id, title: t(protocol.titleKey) })) return;
    if (routineLocked(protocol, { entitled, looking })) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine', { routine: protocol.id, title: t(protocol.titleKey) });
      else router.push('/offer');
      return;
    }
    router.push({ pathname: '/routine/[id]', params: { id: protocol.id } });
  };

  /** A routine asked for from elsewhere (a notification, an email link) opens as before, lock included. */
  const asked = useProtocolRequest();
  useEffect(() => {
    if (asked == null) return;
    clearProtocolRequest();
    openProtocol(protocolById(asked));
    // Only the request: `openProtocol` is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);

  const strength = useStrengthVersion();
  const moves = useMemo<Move[]>(
    () =>
      EXERCISE_LIST.filter((e) => hasPhotos(e.id) && inLibrary(e.id)).map((exercise) => {
        const dose = libraryDose(exercise);
        return { exercise, part: libraryPartOf(exercise.id), seconds: dose == null ? null : doseSeconds(dose) };
      }),
    [strength],
  );
  const shown = part == null ? moves : moves.filter((m) => m.part === part);
  const openMove = (id: string) => router.push({ pathname: '/move/[id]', params: { id } });

  return (
    <View style={styles.screen}>
      <Wash />
      <View style={[sheet.nav, { marginTop: insets.top }]}>
        <CircleButton icon={ArrowLeft01Icon} label={t('common.back')} onPress={() => router.navigate('/')} />
        <Text style={sheet.title} accessibilityRole="header">{t('tabs.exercises')}</Text>
        <View style={sheet.spacer} />
      </View>
      <ScrollView
        horizontal
        accessibilityRole="radiogroup"
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabs}>
        {[null, ...TABS].map((key) => {
          const selected = part === key;
          return (
            <Pressable
              key={key ?? 'all'}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                void Haptics.selectionAsync();
                setPart(key);
              }}
              style={[styles.tab, selected && styles.tabOn]}>
              <Text style={[styles.tabText, selected && styles.tabTextOn]} maxFontSizeMultiplier={1.4}>
                {key == null ? t('relief.lib.all') : partLabel(t, key)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]} showsVerticalScrollIndicator={false}>
        <View style={sheet.grid}>
          {shown.map((move) => (
            <MoveRow key={move.exercise.id} move={move} onPress={() => openMove(move.exercise.id)} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/** `2 min` or `45 s`: what one round of the move takes at its first level. */
function lengthLabel(t: Translate, seconds: number): string {
  return seconds >= 60
    ? t('quick.minutes', { count: Math.round(seconds / 60) })
    : t('quick.seconds', { count: Math.max(1, Math.round(seconds)) });
}

function MoveRow({ move, onPress }: { move: Move; onPress: () => void }) {
  const t = useT();
  const kind = exerciseCategoryLabel(move.exercise.category);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [sheet.item, pressed && sheet.press]}>
      <View style={[sheet.photo, styles.tile]}>
        <Image source={exerciseCovers[move.exercise.id]} style={tileCrop(move.exercise.id)} fadeDuration={0} />
      </View>
      <Text style={sheet.body}>{t(move.exercise.titleKey)}</Text>
      <Text style={sheet.muted}>{move.seconds == null ? kind : `${lengthLabel(t, move.seconds)} · ${kind}`}</Text>
    </Pressable>
  );
}

const crops: Record<string, [left: number, size: number]> = {
  band_inversion: [65, 720],
  big_toe_lift: [8, 920],
  big_toe_press: [96, 840],
  calf_stretch_bent: [56, 720],
  calf_stretch_straight: [50, 720],
  fascia_stretch: [178, 720],
  heel_raise_plain: [172, 720],
  heel_raise_seated: [75, 720],
  heel_raise_step: [200, 720],
  heel_raise_towel: [200, 760],
  heel_toe_walk: [155, 720],
  hip_abduction: [202, 720],
  knee_to_wall: [218, 720],
  retest_calf_raise: [172, 720],
  short_foot_double: [103, 832],
  short_foot_seated: [22, 876],
  short_foot_single: [40, 900],
  side_hop_hold: [180, 720],
  sole_massage: [240, 720],
  split_squat: [91, 816],
  toe_spread: [26, 900],
  towel_scrunch: [195, 720],
};

function tileCrop(id: string) {
  const [left, size] = crops[id] ?? [120, 720];
  return {
    width: `${960 / size * 100}%`,
    height: `${720 / size * 100}%`,
    left: `${-left / size * 100}%`,
  } as const;
}

const styles = StyleSheet.create({
  tile: { backgroundColor: COVER_PAPER },
  screen: { flex: 1 },
  tabsScroll: { flexGrow: 0 },
  tabs: { paddingHorizontal: 12, paddingBottom: 16, gap: 8 },
  tab: { minHeight: 36, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: tones.glass },
  tabOn: { backgroundColor: tones.ink },
  tabText: { ...fonts.regular(17, -0.4), color: tones.muted },
  tabTextOn: { color: tones.mist },
  list: { paddingHorizontal: 16, paddingTop: 6 },
});
