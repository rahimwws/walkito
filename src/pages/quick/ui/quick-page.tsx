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
import { exerciseCovers, fonts, hasPhotos } from '@/shared/config';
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
      <View style={sheet.photo}>
        <Image source={exerciseCovers[move.exercise.id]} style={styles.cover} fadeDuration={0} />
      </View>
      <Text style={sheet.body}>{t(move.exercise.titleKey)}</Text>
      <Text style={sheet.muted}>{move.seconds == null ? kind : `${lengthLabel(t, move.seconds)} · ${kind}`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', height: '100%' },
  screen: { flex: 1 },
  tabsScroll: { flexGrow: 0 },
  tabs: { paddingHorizontal: 12, paddingBottom: 16, gap: 8 },
  tab: { minHeight: 36, paddingHorizontal: 14, borderRadius: 22, justifyContent: 'center', backgroundColor: tones.glass },
  tabOn: { backgroundColor: tones.ink },
  tabText: { ...fonts.regular(17, -0.4), color: tones.muted },
  tabTextOn: { color: tones.mist },
  list: { paddingHorizontal: 16, paddingTop: 6 },
});
