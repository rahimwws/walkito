import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { Adaptation } from '../model/progress-data';
import { Rule, Section } from './kit';

/**
 * How the plan has really been changed, from what is on file: a step back the
 * engine took and the focus the person's own answer set. Not drawn at all for
 * a plan as written.
 */
export function PlanSection({ adaptations }: { adaptations: readonly Adaptation[] }) {
  const t = useT();
  if (adaptations.length === 0) return null;
  return (
    <Section title={t('dawnProgress.plan.title')}>
      <View>
        {adaptations.map((item, i) => (
          <View key={item.kind === 'focus' ? item.focus : item.kind}>
            {i > 0 && <Rule />}
            <Text style={styles.row}>
              {item.kind === 'stepped-back'
                ? t('dawnProgress.plan.steppedBack', { count: item.steps })
                : item.focus === 'calf'
                  ? t('dawnProgress.plan.calf')
                  : t('dawnProgress.plan.hip')}
            </Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { ...fonts.regular(17), color: colors.text, paddingVertical: 14 },
});
