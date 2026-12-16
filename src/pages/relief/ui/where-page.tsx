import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEG_ASPECT, LegMap, toggleZone, type LegZone } from '@/entities/leg-zone';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { BackSquare, Heading, SIDE, SlabButton, TopLine, Wash } from '@/shared/ui/ref-kit';

import { saveZones, useZones } from '../model/last-zones';

export function ReliefWherePage() {
  const t = useT();
  const router = useRouter();
  const saved = useZones();
  const [draft, setDraft] = useState<LegZone[] | null>(null);
  const zones = draft ?? saved;
  const { layout, edit } = useLocalSearchParams<{ layout?: string; edit?: string }>();

  return (
    <View style={styles.screen}>
      <Wash from={0.62} strength={0.55} />
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <View style={styles.top}>
          <TopLine fraction={1 / 3} />
          <View style={styles.squares}>
            <BackSquare onPress={() => router.back()} />
          </View>
          <Heading title={t('relief.where.title')} subtitle={t('relief.where.subtitle')} />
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
        <SlabButton
          label={t(edit ? 'common.done' : 'onboarding.cta.next')}
          style={styles.next}
          onPress={() => {
            saveZones(zones);
            setDraft(null);
            if (edit) {
              router.back();
              return;
            }
            router.push(layout === 'stack' ? { pathname: '/relief/how', params: { layout } } : '/relief/how');
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safe: { flex: 1 },
  top: { paddingTop: 4, paddingHorizontal: SIDE },
  squares: { marginTop: 9, height: 40, marginBottom: 29 },
  mapArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  map: { height: '100%', aspectRatio: LEG_ASPECT, maxWidth: '100%' },
  next: { marginHorizontal: SIDE, marginBottom: 4 },
});
