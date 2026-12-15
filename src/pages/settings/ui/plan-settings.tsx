import BedIcon from '@hugeicons/core-free-icons/BedIcon';
import ClothesIcon from '@hugeicons/core-free-icons/ClothesIcon';
import Dumbbell01Icon from '@hugeicons/core-free-icons/Dumbbell01Icon';
import EntranceStairsIcon from '@hugeicons/core-free-icons/EntranceStairsIcon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import TennisBallIcon from '@hugeicons/core-free-icons/TennisBallIcon';
import { type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { LegMap, ZONE_LABEL_KEYS, painAreasOf, toggleZone, type LegZone } from '@/entities/leg-zone';
import { GOAL_LABEL, LIFE, getIntake, goalsInOrder, saveIntake, toggleStoryGoal, useIntake, useStory } from '@/entities/profile';
import {
  EQUIPMENT,
  planSettings,
  rebuildRestOfWeek,
  setOutcomeAreas,
  setPlanSettings,
  usePlanVersion,
  type DaysPerWeek,
  type Equipment,
  type SessionMinutes,
} from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { Choice } from './choice';
import { Row, Section, SwitchRow } from './dawn-list';

const DAYS: readonly DaysPerWeek[] = [3, 5, 7];
const MINUTES: readonly SessionMinutes[] = [3, 5, 10];
const SIDES = ['left', 'right', 'both'] as const;
const SIDE_KEYS = { left: 'settings.footLeft', right: 'settings.footRight', both: 'settings.footBoth' } as const;

/** Each kit item's row icon. */
const EQUIPMENT_LOOK: Record<Equipment, { icon: IconSvgElement }> = {
  step: { icon: EntranceStairsIcon },
  band: { icon: Dumbbell01Icon },
  towel: { icon: ClothesIcon },
  pillow: { icon: BedIcon },
  ball: { icon: TennisBallIcon },
};

export function PlanSettings() {
  const t = useT();
  usePlanVersion();
  const intake = useIntake();
  const settings = planSettings();
  const story = useStory();
  const [mapOpen, setMapOpen] = useState(false);
  const [zones, setZones] = useState<readonly LegZone[]>([]);

  const pain = (intake?.pain ?? []).filter((zone): zone is LegZone => zone in ZONE_LABEL_KEYS);
  const painLine =
    pain.length === 0 ? t('settings.whereItHurtsNone') : pain.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(t('home.zoneJoin'));

  const haveIt = (item: Equipment) => !settings.equipmentMissing.includes(item);

  const saveSide = (side: (typeof SIDES)[number]) => {
    const current = getIntake();
    if (current == null) return;
    saveIntake({ ...current, side });
    rebuildRestOfWeek();
  };

  return (
    // Hidden from session recordings: which foot and where it hurts.
    <View style={styles.root} {...REPLAY_MASK}>
      <Section title={t('settings.planSection')}>
        <Choice
          label={t('story.goals.title')}
          options={LIFE.map(({ goal }) => ({ value: goal, label: t(GOAL_LABEL[goal]) }))}
          selected={goalsInOrder(story?.goals ?? []).map(({ goal }) => goal)}
          onSelect={toggleStoryGoal}
        />
        <Choice
          label={t('settings.daysPerWeek')}
          options={DAYS.map((days) => ({ value: days, label: String(days) }))}
          selected={settings.daysPerWeek}
          onSelect={(days) => setPlanSettings({ daysPerWeek: days })}
        />
        <Choice
          label={t('settings.minutesPerDay')}
          options={MINUTES.map((minutes) => ({ value: minutes, label: t('session.minutes', { count: minutes }) }))}
          selected={settings.defaultMinutes}
          onSelect={(minutes) => setPlanSettings({ defaultMinutes: minutes })}
        />
        <Choice
          label={t('settings.whichFoot')}
          options={SIDES.map((side) => ({ value: side, label: t(SIDE_KEYS[side]) }))}
          selected={(intake?.side ?? 'both') as (typeof SIDES)[number]}
          onSelect={saveSide}
        />
        <Row
          icon={Location01Icon}
          label={t('settings.whereItHurts')}
          hint={painLine}
          onPress={() => {
            setZones(pain);
            setMapOpen(true);
          }}
        />
      </Section>

      <Section title={t('settings.equipment')}>
        {EQUIPMENT.map((item) => (
          <SwitchRow
            key={item}
            icon={EQUIPMENT_LOOK[item].icon}
            label={t(`settings.equipment.${item}`)}
            value={haveIt(item)}
            onChange={(has) => {
              const missing = settings.equipmentMissing.filter((m) => m !== item);
              setPlanSettings({ equipmentMissing: has ? missing : [...missing, item] });
            }}
          />
        ))}
      </Section>

      <Modal visible={mapOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setMapOpen(false)}>
        <View style={styles.mapSheet} {...REPLAY_MASK}>
          <Text style={styles.mapTitle} accessibilityRole="header">
            {t('settings.whereItHurts')}
          </Text>
          <View style={styles.map}>
            <LegMap
              selected={zones}
              onToggle={(zone) => {
                const next = toggleZone(zones, zone);
                if (next == null) {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                  return;
                }
                void Haptics.selectionAsync();
                setZones(next);
              }}
            />
          </View>
          <Action
            label={t('common.done')}
            onPress={() => {
              const current = getIntake();
              if (current != null) saveIntake({ ...current, pain: [...zones] });
              // The goal's steps follow the pain: heel to Achilles puts the calf first.
              setOutcomeAreas(painAreasOf(zones));
              rebuildRestOfWeek();
              setMapOpen(false);
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 32 },
  mapSheet: { flex: 1, paddingHorizontal: 24, paddingVertical: 24, gap: 16, backgroundColor: colors.bg },
  mapTitle: { ...fonts.bold(32, -0.85), color: colors.text },
  map: { flex: 1, alignItems: 'center' },
});
