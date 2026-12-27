import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEG_ASPECT, LegMap, toggleZone, type LegZone } from '@/entities/leg-zone';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, Wash } from '@/shared/ui/workout';

import { saveZones, useZones } from '@/features/next-session/zones';

export function ReliefWherePage() {
  const t = useT();
  const router = useRouter();
  const saved = useZones();
  const [draft, setDraft] = useState<LegZone[] | null>(null);
  const zones = draft ?? saved;
  const { edit } = useLocalSearchParams<{ edit?: string }>();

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
          <View style={styles.map}>
            <LegMap
              immediate
              selected={zones}
              onToggle={(zone) => {
                const next = toggleZone(zones, zone);
                if (!next) return;
                void Haptics.selectionAsync();
                setDraft([...next]);
              }}
            />
          </View>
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
  next: { marginHorizontal: 16, marginBottom: 4 },
});
