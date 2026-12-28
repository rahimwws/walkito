import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEG_ASPECT, LegMap, toggleZone, type LegZone } from '@/entities/leg-zone';
import { usePerson } from '@/entities/programme';
import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, Wash } from '@/shared/ui/workout';

import { saveZones, useZones } from '@/features/next-session/zones';

const places: LegZone[] = ['heel', 'arch', 'ball', 'toes', 'inner_ankle', 'achilles', 'calf', 'tibia', 'dorsum'];

export function ReliefWherePage() {
  const t = useT();
  const router = useRouter();
  const saved = useZones();
  const person = usePerson();
  const [draft, setDraft] = useState<LegZone[] | null>(null);
  const zones = draft ?? saved;
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const toggle = (zone: LegZone) => {
    const next = toggleZone(zones, zone);
    if (!next) return;
    void Haptics.selectionAsync();
    setDraft([...next]);
  };

  return (
    <View style={styles.screen}>
      <Wash />
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <View style={sheet.nav}>
          <CircleButton icon={Cancel01Icon} label={t('common.close')} onPress={() => router.back()} />
          <Text style={sheet.title}>{t('home.whereItHurts')}</Text>
          <View style={sheet.spacer} />
        </View>
        <View style={styles.top}>
          <Text style={sheet.section}>{t('relief.where.title')}</Text>
          <Text style={sheet.muted}>{t('relief.where.subtitle')}</Text>
        </View>
        <ReplayMask style={styles.mapArea}>
          {person ? (
            <ScrollView style={styles.list} contentContainerStyle={styles.choices} contentInsetAdjustmentBehavior="never">
              {places.map(zone => {
                const checked = zones.includes(zone);
                const disabled = !checked && !toggleZone(zones, zone);
                return (
                  <Pressable key={zone} accessibilityRole="checkbox" accessibilityState={{ checked, disabled }}
                    disabled={disabled} onPress={() => toggle(zone)}
                    style={({ pressed }) => [styles.place, checked && styles.checked, (pressed || disabled) && sheet.press]}>
                    <Text style={[sheet.body, styles.label]}>{t(`programme.where.${zone}`)}</Text>
                    {checked && <HugeiconsIcon icon={Tick02Icon} color={colors.accent} size={22} />}
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <View style={styles.map}>
              <LegMap immediate selected={zones} onToggle={toggle} />
            </View>
          )}
        </ReplayMask>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [sheet.button, styles.next, pressed && sheet.press]}
          onPress={() => {
            saveZones(zones);
            setDraft(null);
            if (edit) {
              router.back();
              return;
            }
            router.push('/relief/how');
          }}>
          <Text style={sheet.buttonText}>{t(edit ? 'common.done' : 'onboarding.cta.next')}</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safe: { flex: 1 },
  top: { paddingTop: 12, paddingHorizontal: 18, gap: 6 },
  mapArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  map: { height: '100%', aspectRatio: LEG_ASPECT, maxWidth: '100%' },
  list: { width: '100%' },
  choices: { padding: 16, gap: 8 },
  place: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface },
  checked: { backgroundColor: colors.accentSoft },
  label: { flex: 1 },
  next: { marginHorizontal: 16, marginBottom: 4 },
});
