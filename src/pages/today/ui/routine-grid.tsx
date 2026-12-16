import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import SquareLock02Icon from '@hugeicons/core-free-icons/SquareLock02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import type { PlanKind } from '@/entities/profile';
import { PROTOCOL_ART, protocolById, type ProtocolId } from '@/entities/protocols';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FactChip } from '@/shared/ui/fact-chip';

import { useOpenRoutine, useRoutineLocked } from '../model/use-open-routine';
import { cardStyle } from './today-card';

/** The routines Today offers, the plan's own first. */
const ROUTINES: Readonly<Record<PlanKind, readonly ProtocolId[]>> = {
  desk: ['first_steps', 'at_work', 'pre_run', 'post_run'],
  feet: ['at_work', 'first_steps', 'pre_run', 'post_run'],
  runner: ['pre_run', 'post_run', 'at_work', 'first_steps'],
};

export function RoutineGrid({ kind, hideFirstSteps }: { kind: PlanKind; hideFirstSteps: boolean }) {
  const t = useT();
  const openRoutine = useOpenRoutine();
  const routineLocked = useRoutineLocked();
  const single = useWindowDimensions().fontScale >= 1.35;

  return (
    <View style={styles.grid}>
      {ROUTINES[kind].filter((id) => !hideFirstSteps || id !== 'first_steps').map((id) => {
        const protocol = protocolById(id);
        const locked = routineLocked(id);
        const label = `${t(protocol.titleKey)}, ${t('home.today.tileMinutes', { count: protocol.minutes })}`;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={locked ? `${label}, ${t('quick.locked')}` : label}
            onPress={() => openRoutine(id)}
            style={({ pressed }) => [styles.tile, single && styles.tileSingle, pressed && styles.pressed]}>
            <Image source={PROTOCOL_ART[id]} resizeMode="cover" accessibilityIgnoresInvertColors style={styles.cover} />
            <View style={styles.text}>
              <View style={styles.heading}>
                <Text style={styles.title}>{t(protocol.titleKey)}</Text>
                {locked && <HugeiconsIcon icon={SquareLock02Icon} size={18} color={colors.text2} />}
              </View>
              <FactChip icon={Clock01Icon} label={t('quick.minutes', { count: protocol.minutes })} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { ...cardStyle, flexBasis: '45%', flexGrow: 1, overflow: 'hidden' },
  tileSingle: { flexBasis: '100%' },
  cover: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.surface2 },
  text: { flexShrink: 1, gap: 8, padding: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { ...fonts.heavy(19, -0.2), color: colors.text, flex: 1 },
  pressed: { opacity: 0.7 },
});
