import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { RELIEF_HOWS, type ReliefHow } from '../model/pick';
import { BackSquare, ChoiceRow, Heading, SIDE, TopLine, Wash } from '@/shared/ui/ref-kit';
import { ReliefSessionPage } from './session-page';
import { SelectedArea } from './selected-area';

const ICONS: Readonly<Record<ReliefHow, FluentName>> = {
  first_steps: 'sunrise',
  flare: 'fire',
  at_work: 'briefcase',
  pre_run: 'runningShoe',
  post_run: 'personRunning',
  aching: 'foot',
};

/** "How does it hurt?": Alan's pain description, one tap per answer. */
export function ReliefHowPage() {
  const { layout } = useLocalSearchParams<{ layout?: string }>();
  return layout === 'stack' ? <ReliefSessionPage stacked /> : <AlanHow />;
}

function AlanHow() {
  const t = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen} {...REPLAY_MASK}>
      <Wash from={1} />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 16 }]}>
        <TopLine fraction={2 / 3} />
        <View style={styles.squares}>
          <BackSquare onPress={() => router.back()} />
          <SelectedArea />
        </View>
        <Heading title={t('relief.how.title')} subtitle={t('relief.how.subtitle')} />
        <View style={styles.rows}>
          {RELIEF_HOWS.map((how) => (
            <ChoiceRow
              key={how}
              icon={ICONS[how]}
              label={t(`relief.how.${how}`)}
              selected={false}
              onPress={() => router.push({ pathname: '/relief/session', params: { how } })}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: SIDE },
  squares: { marginTop: 9, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 25 },
  rows: { marginTop: 29, gap: 18 },
});
