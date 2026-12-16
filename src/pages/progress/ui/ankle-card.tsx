import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AnkleMeasure,
  AnkleSteps,
  remeasureAt,
  remeasureDue,
  saveAnkle,
  selfCheck,
  useAnkleRecords,
  useCanMeasure,
  type AnkleRecord,
} from '@/entities/foot-check';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { RoundButton, TITLE_SCALE } from '@/widgets/session-player';

import { GUTTER, Meta, NUMBER_SCALE, Rule, Section, useLargeText } from './kit';

/** The most measurements the history shows: the last four, as the tests do. */
const SHOWN = 4;

function dayMonth(at: number, language: string): string {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(new Date(at));
}

/**
 * "Ankle bend" as a section: the two ankles' latest degrees side by side, the
 * change since the first measurement, every measurement as a row, and the
 * measuring itself when it is due. On top, when the onboarding asked it, which
 * heel lifted first. Degrees only: no normal range and no goal line.
 */
export function AnkleCard({ nextTestAt }: { nextTestAt: number | null }) {
  const t = useT();
  const language = useLanguage();
  const large = useLargeText();
  const records = useAnkleRecords();
  const canMeasure = useCanMeasure();
  const [measuring, setMeasuring] = useState(false);
  const [heel] = useState(() => selfCheck()?.heel ?? null);

  if (records.length === 0 && canMeasure !== true) return null;

  const first = records[0];
  const latest = records[records.length - 1];
  const again = latest != null ? remeasureAt(latest.at, nextTestAt) : null;
  const due = latest == null || (again != null && remeasureDue(again, Date.now()));
  const change =
    first != null && latest != null && records.length > 1 ? latest.left + latest.right - first.left - first.right : null;
  const measure = due && canMeasure === true;

  return (
    <Section title={t('footCheck.card.ankle')}>
      <View style={styles.body} {...REPLAY_MASK}>
        {latest == null ? (
          <Text style={styles.empty}>{t('footCheck.progress.empty')}</Text>
        ) : (
          <View style={[styles.figures, large && styles.figuresStacked]}>
            {(['left', 'right'] as const).map((side) => (
              <View key={side} accessible style={styles.figure}>
                <Meta>{t(side === 'left' ? 'onboarding.test.left' : 'onboarding.test.right')}</Meta>
                <Text style={styles.degrees} maxFontSizeMultiplier={NUMBER_SCALE}>
                  {t('footCheck.degrees', { value: latest[side] })}
                </Text>
              </View>
            ))}
          </View>
        )}
        {heel === 'left' || heel === 'right' || heel === 'both' ? (
          <Text style={styles.heel}>
            {t(heel === 'left' ? 'footCheck.progress.heelLeft' : heel === 'right' ? 'footCheck.progress.heelRight' : 'footCheck.progress.heelBoth')}
          </Text>
        ) : null}
        {change != null && first != null && (
          <Text style={styles.change}>
            {change === 0
              ? t('progress.noChange')
              : t('footCheck.progress.since', {
                  delta: (change > 0 ? '+' : '-') + Math.abs(change),
                  date: dayMonth(first.at, language),
                })}
          </Text>
        )}
        {latest != null && (
          <Meta>
            {records.length === 1 ? t('footCheck.progress.start') : t('footCheck.progress.last', { date: dayMonth(latest.at, language) })}
          </Meta>
        )}
        {records.length > 1 && <History records={records.slice(-SHOWN)} />}
        {!measure && again != null && (
          <Text style={styles.again}>
            {t('footCheck.card.again', {
              date: new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric' }).format(new Date(again)),
            })}
          </Text>
        )}
        {measure && <Action label={t('footCheck.progress.measure')} onPress={() => setMeasuring(true)} />}
      </View>
      <MeasureSheet visible={measuring} onClose={() => setMeasuring(false)} />
    </Section>
  );
}

/** One row per measurement, newest last, both sides in the same row. */
function History({ records }: { records: readonly AnkleRecord[] }) {
  const t = useT();
  const language = useLanguage();
  return (
    <View>
      {records.map((record, i) => {
        const label =
          dayMonth(record.at, language) +
          ': ' +
          (['left', 'right'] as const)
            .map((side) => t(side === 'left' ? 'onboarding.test.left' : 'onboarding.test.right') + ' ' + t('footCheck.degrees', { value: record[side] }))
            .join(', ');
        const last = i === records.length - 1;
        return (
          <View key={record.at}>
            {i > 0 && <Rule />}
            <View style={styles.entry} accessible accessibilityLabel={label}>
              <Text style={[styles.entryDate, last && styles.entryLast]}>{dayMonth(record.at, language)}</Text>
              <Text style={[styles.entryValue, last && styles.entryLast]} maxFontSizeMultiplier={NUMBER_SCALE}>
                {(['left', 'right'] as const)
                  .map((side) => t(side === 'left' ? 'onboarding.test.left' : 'onboarding.test.right') + ' ' + t('footCheck.degrees', { value: record[side] }))
                  .join('   ')}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Measuring again from Progress: the same three lines and the same arc as
 * the onboarding, then "Done" keeps the pair. */
function MeasureSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const [sides, setSides] = useState<{ left: number | null; right: number | null }>({ left: null, right: null });

  const close = () => {
    setSides({ left: null, right: null });
    onClose();
  };

  return (
    <Modal animationType="slide" presentationStyle="pageSheet" visible={visible} onRequestClose={close}>
      <View style={styles.sheet} {...REPLAY_MASK}>
        <ScrollView contentContainerStyle={styles.sheetContent}>
          <RoundButton icon={Cancel01Icon} label={t('testday.close')} onPress={close} size={48} />
          <Text accessibilityRole="header" style={styles.sheetTitle} maxFontSizeMultiplier={TITLE_SCALE}>
            {t('footCheck.ankle.title')}
          </Text>
          <AnkleSteps />
          <AnkleMeasure
            left={sides.left}
            right={sides.right}
            onResult={(side, degrees) => setSides((prev) => ({ ...prev, [side]: degrees }))}
            onReset={() => setSides({ left: null, right: null })}
          />
        </ScrollView>
        {sides.left != null && sides.right != null && (
          <View style={[styles.sheetFooter, { paddingBottom: Math.max(insets.bottom, 20) + 8 }]}>
            <Action
              label={t('footCheck.progress.done')}
              onPress={() => {
                if (sides.left == null || sides.right == null) return;
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                saveAnkle(sides.left, sides.right);
                track('ankle_measured', { place: 'progress' });
                close();
              }}
            />
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  empty: { ...fonts.regular(17), color: colors.text2 },
  figures: { flexDirection: 'row', gap: 40 },
  figuresStacked: { flexDirection: 'column', gap: 10 },
  figure: { gap: 2 },
  degrees: { ...fonts.bold(40, -1), color: colors.text, fontVariant: ['tabular-nums'] },
  heel: { ...fonts.regular(17), color: colors.text },
  change: { ...fonts.semibold(17), color: colors.text },
  again: { ...fonts.regular(17), color: colors.text2 },
  entry: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  entryDate: { ...fonts.regular(17), color: colors.text2 },
  entryValue: { ...fonts.regular(17), color: colors.text2, fontVariant: ['tabular-nums'] },
  entryLast: { ...fonts.semibold(17), color: colors.text },
  sheet: { flex: 1, backgroundColor: colors.bg },
  sheetContent: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 24, gap: 18 },
  sheetTitle: { ...fonts.bold(32, -0.85), color: colors.text },
  sheetFooter: { paddingHorizontal: GUTTER, paddingTop: 8 },
});
