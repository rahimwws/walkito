import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EXERCISE_LIST,
  doseSeconds,
  exerciseCategoryLabel,
  libraryDose,
  libraryPartOf,
  partLabel,
  type Exercise,
  type LibraryPart,
} from '@/entities/program';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { clearProtocolRequest, protocolById, routineLocked, useProtocolRequest, type Protocol } from '@/entities/protocols';
import { colors, fonts, hasPhotos, stepsFor } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import { SIDE, Square, Wash } from '@/shared/ui/ref-kit';


type Move = { exercise: Exercise; part: LibraryPart | null; seconds: number | null };

/** The tabs along the top, as Alan's back areas: the parts of the foot. */
const TABS: readonly LibraryPart[] = ['heel', 'arch', 'calf', 'toes', 'ankle'];

/**
 * The Exercises tab, as Alan's exercise list: a tinted bar with the title,
 * the parts of the foot as tabs, and every move as a big picture, its name and
 * what it is.
 */
export function QuickPage() {
  const t = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const entitled = useEntitled();
  const looking = useLookingAround();
  const [part, setPart] = useState<LibraryPart | null>(null);

  const openProtocol = (protocol: Protocol) => {
    if (routineLocked(protocol, { entitled, looking })) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine');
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

  const moves = useMemo<Move[]>(
    () =>
      EXERCISE_LIST.filter((e) => hasPhotos(e.id)).map((exercise) => {
        const dose = libraryDose(exercise);
        return { exercise, part: libraryPartOf(exercise.id), seconds: dose == null ? null : doseSeconds(dose) };
      }),
    [],
  );
  const shown = part == null ? moves : moves.filter((m) => m.part === part);
  const openMove = (id: string) => router.push({ pathname: '/move/[id]', params: { id } });

  return (
    <View style={styles.screen}>
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        <Wash top from={1} strength={1} />
        <View style={styles.barRow}>
          <View style={styles.squareSpace} />
          <Text style={styles.title} accessibilityRole="header">
            {t('tabs.exercises')}
          </Text>
          <Square label={t('common.profile')} onPress={() => router.push('/profile')}>
            <HugeiconsIcon icon={UserIcon} size={20} color={colors.text2} strokeWidth={2} />
          </Square>
        </View>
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
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {shown.map((move) => (
          <MoveRow key={move.exercise.id} move={move} onPress={() => openMove(move.exercise.id)} />
        ))}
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
  const still = stepsFor(move.exercise.id)?.find((pose) => pose.image != null)?.image;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.thumb}>{still != null && <Image source={still} resizeMode="cover" style={styles.thumbImage} fadeDuration={0} />}</View>
      <View style={styles.rowText}>
        <Text style={styles.rowName}>{t(move.exercise.titleKey)}</Text>
        <Text style={styles.meta}>{move.seconds == null ? kind : `${kind} · ${lengthLabel(t, move.seconds)}`}</Text>
      </View>
    </Pressable>
  );
}

const THUMB = 100;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { overflow: 'hidden' },
  barRow: { height: 72, paddingHorizontal: SIDE, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  squareSpace: { width: 40 },
  title: { ...fonts.medium(17), color: colors.text },
  tabsScroll: { flexGrow: 0 },
  tabs: { paddingHorizontal: SIDE - 8, paddingVertical: 12, gap: 4 },
  tab: { minHeight: 40, paddingHorizontal: 12, borderRadius: 20, justifyContent: 'center' },
  tabOn: { backgroundColor: colors.accentSoft },
  tabText: { ...fonts.regular(17), color: colors.text2 },
  tabTextOn: { ...fonts.medium(17), color: colors.accent },
  list: { paddingHorizontal: SIDE, paddingTop: 14, paddingBottom: 120, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  thumb: { width: THUMB, height: THUMB, borderRadius: 14, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.surface2 },
  thumbImage: { width: THUMB, height: THUMB },
  rowText: { flex: 1, gap: 4 },
  rowName: { ...fonts.semibold(17), color: colors.text },
  meta: { ...fonts.regular(17), color: colors.text2 },
  pressed: { opacity: 0.75 },
});
