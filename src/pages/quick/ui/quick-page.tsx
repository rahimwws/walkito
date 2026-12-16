import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import SquareLock02Icon from '@hugeicons/core-free-icons/SquareLock02Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useHealthSignals } from '@/entities/health';
import {
  EXERCISE_LIST,
  currentDay,
  doseSeconds,
  exerciseCategoryLabel,
  libraryDose,
  painOn,
  usePlanVersion,
  weekPlan,
  type Exercise,
} from '@/entities/program';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import {
  PROTOCOLS,
  PROTOCOL_ART,
  FIRST_STEPS,
  clearProtocolRequest,
  formatProtocolDuration,
  protocolById,
  protocolSeconds,
  recommendProtocol,
  routineLocked,
  useProtocolRequest,
  type Protocol,
} from '@/entities/protocols';
import { GentleDay, gentleDayToday, useGentleDay } from '@/features/gentle-day';
import { colors, fonts, hasPhotos, target } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import { TabBarEdge, TabStatusEdge } from '@/shared/ui/dawn';
import { NavGlass } from '@/shared/ui/glass';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';

import { libraryPartOf, PARTS, partLabel, type LibraryPart } from '../model/library-parts';

type Move = { exercise: Exercise; part: LibraryPart | null; seconds: number | null };

export function QuickPage() {
  const t = useT();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const offset = useScrollOffset(scroll);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const entitled = useEntitled();
  const [part, setPart] = useState<LibraryPart | null>(null);
  const planVersion = usePlanVersion();

  // Subscribed rather than read once: logging pain on Home while this tab is
  // mounted has to change what is featured here.
  const gentle = useGentleDay();
  const health = useHealthSignals();

  /**
   * Which routine leads, worked out from the clock and today's log. The run
   * comes from the health cache, never from a query here: this tab must never
   * be the thing that asks for a HealthKit permission.
   */
  const now = new Date();
  const featured = protocolById(
    recommendProtocol(
      {
        painToday: painOn(currentDay()),
        checkedInToday: painOn(currentDay()) != null,
        lastRunEndedAt: health.lastRunEndedAt,
        hour: now.getHours(),
        weekday: now.getDay(),
      },
      now.getTime(),
    ),
  );


  const looking = useLookingAround();
  const locked = (protocol: Protocol) => routineLocked(protocol, { entitled, looking });

  const morning = protocolById('morning');
  const picks = entitled ? [featured, ...PROTOCOLS.filter((p) => p.id !== featured.id).slice(0, 1)] : [FIRST_STEPS, morning];
  const more = gentle ? [...PROTOCOLS, FIRST_STEPS] : [featured, ...PROTOCOLS, FIRST_STEPS].filter((p, i, rows) =>
    !picks.some((item) => item.id === p.id) && rows.findIndex((item) => item.id === p.id) === i,
  );

  const openProtocol = (protocol: Protocol) => {
    if (!gentleDayToday() && locked(protocol)) {
      // Somebody whose subscription ended and who is browsing read-only gets
      // the expiry screen back, which sells the same plans: `/offer` is not a
      // route for them.
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine');
      else router.push('/offer');
      return;
    }
    router.push({ pathname: '/routine/[id]', params: { id: protocol.id } });
  };

  /** A routine asked for from elsewhere (the plan, an email link) opens as a tap here would, lock included. */
  const asked = useProtocolRequest();
  useEffect(() => {
    if (asked == null) return;
    clearProtocolRequest();
    openProtocol(protocolById(asked));
    // Only the request: `openProtocol` is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);

  const inPlan = useMemo(
    () => new Set(weekPlan().days.flatMap((day) => day.exercises.map((exercise) => exercise.id))),
    // The plan moves with her log.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentDay(), planVersion],
  );
  const moves = useMemo<Move[]>(
    () =>
      EXERCISE_LIST.filter((e) => hasPhotos(e.id)).map((exercise) => {
        const dose = libraryDose(exercise);
        return { exercise, part: libraryPartOf(exercise.id), seconds: dose == null ? null : doseSeconds(dose) };
      }),
    [],
  );
  const counts = PARTS.reduce(
    (all, p) => ({ ...all, [p]: moves.filter((m) => m.part === p).length }),
    {} as Record<LibraryPart, number>,
  );
  const shown = part == null ? moves : moves.filter((m) => m.part === part);
  const planned = gentle ? [] : shown.filter((m) => inPlan.has(m.exercise.id));
  const others = gentle ? shown : shown.filter((m) => !inPlan.has(m.exercise.id));
  const openMove = (id: string) => router.push({ pathname: '/move/[id]', params: { id } });

  const cover = Math.min(310, Math.round(width * 0.67));
  const smallCover = Math.min(195, Math.round(width * 0.4));
  const collection = (label: string, items: Protocol[], large: boolean) => {
    const size = large ? cover : smallCover;
    return (
      <View style={styles.collection}>
        <Text style={styles.section} accessibilityRole="header">{label}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={size + 14}
          decelerationRate="fast"
          contentContainerStyle={styles.covers}>
          {items.map((protocol) => {
            const closed = !gentle && locked(protocol);
            const length = formatProtocolDuration(t, protocolSeconds(protocol));
            const access = closed ? t('quick.locked') : !gentle && !entitled ? t('firstRun.session.free') : null;
            return (
              <Pressable
                key={protocol.id}
                accessibilityRole="button"
                accessibilityLabel={[t(protocol.titleKey), length, access].filter(Boolean).join(', ')}
                onPress={() => { void Haptics.selectionAsync(); openProtocol(protocol); }}
                style={({ pressed }) => [{ width: size }, large && styles.feature, pressed && styles.pressed]}>
                <Image
                  source={PROTOCOL_ART[protocol.id]}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                  style={[styles.cover, { width: size, height: Math.round(size * (large ? 0.86 : 0.92)) }]}
                />
                <View style={large ? styles.featureText : styles.smallText}>
                  <View style={styles.caption}>
                    <Text style={large ? styles.featureName : styles.routine}>{t(protocol.titleKey)}</Text>
                    {closed && <HugeiconsIcon icon={SquareLock02Icon} color={large ? colors.onInk : colors.text2} size={18} />}
                  </View>
                  <Text style={large ? styles.featureMeta : styles.meta}>{[length, access].filter(Boolean).join(' · ')}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  };
  const rail = (label: string, rows: Move[]) => rows.length === 0 ? null : (
    <View style={styles.group}>
      <Text style={styles.section} accessibilityRole="header">{label}</Text>
      {rows.map((item) => <MoveRow key={item.exercise.id} move={item} onPress={() => openMove(item.exercise.id)} />)}
    </View>
  );
  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        ref={scroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        style={{ marginTop: insets.top }}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 16 }}>
        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">{t('tabs.exercises')}</Text>
          <NavGlass interactive style={styles.avatar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.today.profile')}
              onPress={() => { void Haptics.selectionAsync(); router.push('/profile'); }}
              style={({ pressed }) => [styles.avatarHit, pressed && styles.pressed]}>
              <HugeiconsIcon icon={UserIcon} size={24} color={colors.text} strokeWidth={1.8} />
            </Pressable>
          </NavGlass>
        </View>
        {gentle ? (
          <View style={styles.care}>
            <GentleDay />
          </View>
        ) : collection(t('home.today.quickTitle'), picks, true)}
        {collection(t(gentle ? 'gentleCare.reference' : 'quick.situations'), more, false)}
        <View style={styles.filters}>
          <ScrollView horizontal accessibilityRole="radiogroup" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.parts}>
            {[null, ...PARTS].map((key) => {
              const selected = part === key;
              const name = key == null ? t('quick.showAll') : partLabel(t, key);
              return (
                <Pressable key={key ?? 'all'} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                  accessibilityLabel={key == null ? name : t('home.today.partMoves', { part: name, count: counts[key] })}
                  onPress={() => { void Haptics.selectionAsync(); setPart(selected ? null : key); }}
                  style={({ pressed }) => [styles.filter, selected && styles.selected, pressed && styles.pressed]}>
                  <Text style={[styles.filterText, selected && styles.selectedText]}>{name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        {rail(t('quick.fromPlan'), planned)}
        {rail(part != null ? partLabel(t, part) : t(planned.length > 0 ? 'quick.otherMoves' : 'quick.allMoves'), others)}
      </Animated.ScrollView>
      <TabStatusEdge offset={offset} title={t('tabs.exercises')} />
      <TabBarEdge />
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
  const length = move.seconds == null ? exerciseCategoryLabel(move.exercise.category) : lengthLabel(t, move.seconds);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <ExerciseThumbnail exerciseId={move.exercise.id} width={64} />
      <View style={styles.rowText}>
        <Text style={styles.rowName}>{t(move.exercise.titleKey)}</Text>
        <Text style={styles.meta}>
          {[length, move.part == null ? null : partLabel(t, move.part)].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.text3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heading: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, gap: 12 },
  care: { marginTop: 24, marginHorizontal: 22 },
  title: { ...fonts.bold(34, -0.9), flex: 1, color: colors.text },
  avatar: { width: target.min, height: target.min, borderRadius: target.min / 2, overflow: 'hidden' },
  avatarHit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  collection: { gap: 12, marginTop: 24 },
  section: { ...fonts.bold(22, -0.45), color: colors.text, marginHorizontal: 22 },
  group: { marginTop: 21, gap: 6 },
  covers: { paddingHorizontal: 22, gap: 14 },
  feature: { borderRadius: 18, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.ink },
  cover: { borderRadius: 12, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  featureText: { paddingHorizontal: 16, paddingTop: 13, paddingBottom: 18, gap: 4 },
  featureName: { ...fonts.semibold(21, -0.35), color: colors.onInk, flexShrink: 1 },
  featureMeta: { ...fonts.regular(17), color: colors.onInk },
  smallText: { gap: 3, paddingTop: 9 },
  caption: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  routine: { ...fonts.semibold(17, -0.25), color: colors.text, flexShrink: 1 },
  meta: { ...fonts.regular(17), color: colors.text2 },
  filters: { marginTop: 22 },
  parts: { paddingHorizontal: 24, gap: 8 },
  filter: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 17, borderRadius: 24, backgroundColor: colors.surface2 },
  filterText: { ...fonts.medium(17), color: colors.text },
  selected: { backgroundColor: colors.ink },
  selectedText: { color: colors.onInk },
  row: { marginHorizontal: 24, gap: 14, flexDirection: 'row', alignItems: 'center', minHeight: 74, paddingVertical: 9, borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
  rowText: { gap: 4, flex: 1 },
  rowName: { ...fonts.semibold(17, -0.18), color: colors.text },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
});
