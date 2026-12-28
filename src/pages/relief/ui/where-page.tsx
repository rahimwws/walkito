import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { toggleZone, type LegZone } from '@/entities/leg-zone';
import { useDailyZones, usePerson } from '@/entities/programme';
import { colors, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, Wash } from '@/shared/ui/workout';

import { saveProgrammeZones, saveZones, useZones } from '@/features/next-session/zones';

const places: LegZone[] = ['heel', 'arch', 'ball', 'toes', 'inner_ankle', 'achilles', 'calf', 'tibia', 'dorsum'];
const legacyPlaces: LegZone[] = [...places, 'soleus', 'tib_ant'];

export function ReliefWherePage() {
  const t = useT();
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const person = usePerson();
  const settings = !!person && edit === 'programme';
  const legacy = useZones();
  const today = useDailyZones(true);
  const saved = !person ? legacy : !settings && today.length ? today : person.where;
  const choices = person ? places : legacyPlaces;
  const [draft, setDraft] = useState<LegZone[] | null>(null);
  const zones = draft ?? saved;
  const disabled = !!person && !settings && !zones.length;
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
          <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.title} accessibilityRole="header">{t(person && !settings ? 'relief.where.title' : 'home.whereItHurts')}</Text>
          <View style={sheet.spacer} />
        </View>
        <View style={styles.top}>
          {!person && <Text maxFontSizeMultiplier={v3MaxScale.title} style={sheet.section}>{t('relief.where.title')}</Text>}
          <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.muted}>{t(settings ? 'relief.where.programme' : 'relief.where.subtitle')}</Text>
        </View>
        <ReplayMask style={styles.listArea}>
          <ScrollView style={styles.list} contentContainerStyle={styles.choices} contentInsetAdjustmentBehavior="never">
            {choices.map(zone => {
              const checked = zones.includes(zone);
              const disabled = !checked && !toggleZone(zones, zone);
              const label = zone === 'soleus' ? t('home.zone.soleus')
                : zone === 'tib_ant' ? t('home.zone.tibAnt') : t(`programme.where.${zone}`);
              return (
                <Pressable key={zone} accessibilityRole="checkbox" accessibilityState={{ checked, disabled }}
                  disabled={disabled} onPress={() => toggle(zone)}
                  style={({ pressed }) => [styles.place, checked && styles.checked, (pressed || disabled) && sheet.press]}>
                  <Text maxFontSizeMultiplier={v3MaxScale.button} style={[sheet.body, styles.label]}>{label}</Text>
                  {checked && <HugeiconsIcon icon={Tick02Icon} color={colors.accent} size={22} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </ReplayMask>
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          accessibilityState={{ disabled }}
          style={({ pressed }) => [sheet.button, styles.next, (pressed || disabled) && sheet.press]}
          onPress={() => {
            if (settings) saveProgrammeZones(zones);
            else saveZones(zones);
            setDraft(null);
            if (edit) {
              router.back();
              return;
            }
            if (person) router.replace({ pathname: '/relief/session', params: { how: 'aching' } });
            else router.push('/relief/how');
          }}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.buttonText}>{t(edit ? 'common.done' : person ? 'start.next' : 'onboarding.cta.next')}</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safe: { flex: 1 },
  top: { paddingTop: 12, paddingHorizontal: 18, gap: 6 },
  listArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  list: { width: '100%' },
  choices: { padding: 16, gap: 8 },
  place: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface },
  checked: { backgroundColor: colors.accentSoft },
  label: { flex: 1 },
  next: { marginHorizontal: 16, marginBottom: 4 },
});
