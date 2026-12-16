import { HugeiconsIcon } from '@hugeicons/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CHECKPOINT_ICON,
  movesFor,
  PROGRAM,
  RETEST_MINUTES,
  RETEST_TESTS,
  SESSION_META,
  blockName,
  dateFor,
  levelLabel,
  painFor,
  requestRetest,
  retestBranch,
  useRetest,
  type DayStatus,
  type ProgramDay,
  type Retest,
  type SessionKind,
  type ZoneKey,
} from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT, type Key, type Language } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

/**
 * "Tue, Aug 12" — enough to place a day without spelling out a year.
 *
 * From `Intl` rather than from two arrays of English abbreviations. It already
 * knows every locale's weekday and month names, and it knows the conventions a
 * hand-written table gets wrong: Russian and Spanish lowercase theirs, and they
 * put the day before the month. See the same note in `shared/ui/streak-week`.
 */
function shortDate(ms: number, language: Language): string {
  return new Intl.DateTimeFormat(language, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

/** The 0–10 scale a logged pain reading is out of. */
const PAIN_MAX = 10;

/** Named by the catalogue rather than by `SESSION_META.label`, which is still
 * English — the program list names a day's work with these same keys, and the
 * two screens must not call one session two things. */
const KIND_KEY = {
  strength: 'pages.program.kindStrength',
  mobility: 'pages.program.kindMobility',
  balance: 'pages.program.kindBalance',
  recovery: 'pages.program.kindRecovery',
} as const satisfies Record<SessionKind, Key>;

/** Likewise for the measured zones, in place of `ZONE_META.label`. */
const ZONE_KEY = {
  calf: 'pages.program.zoneCalf',
  arch: 'pages.program.zoneArch',
  balance: 'pages.program.zoneBalance',
  symmetry: 'pages.program.zoneSymmetry',
} as const satisfies Record<ZoneKey, Key>;

/**
 * What one day on the path holds, presented as a native form sheet.
 *
 * The day and its status arrive as route params rather than being re-derived
 * here: the path already decided what it was showing, and a sheet that
 * recomputed it could disagree with the node the user just tapped.
 */
export function DayPage() {
  const params = useLocalSearchParams<{ day: string; status: DayStatus }>();
  const insets = useSafeAreaInsets();
  const t = useT();

  const number = Number(params.day);
  const day = PROGRAM[number - 1];
  const status = params.status ?? 'upcoming';
  /** Subscribed, not read once: a retest taken while this sheet is behind the
   * player has to land in it, or the user comes back to a day that says it was
   * never measured. */
  const stored = useRetest(number);

  const sheet = [styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 8 }];

  // A day number that is not in the program — a stale link, or a param that
  // never parsed. It used to render nothing at all, which raised an empty sheet
  // over the app and left the user to work out that it was not still loading.
  if (day == null) {
    return (
      <View style={sheet}>
        <Note>{t('pages.day.notInPlan')}</Note>
      </View>
    );
  }

  return (
    <View style={sheet} {...REPLAY_MASK}>
      {day.checkpoint ? (
        <CheckpointBody day={day} status={status} retest={stored} />
      ) : (
        <SessionBody day={day} status={status} />
      )}
    </View>
  );
}

/** A retest: the only place levels are shown in full. */
function CheckpointBody({
  day,
  status,
  retest,
}: {
  day: ProgramDay;
  status: DayStatus;
  retest?: Retest;
}) {
  const router = useRouter();
  const t = useT();
  const language = useLanguage();

  /** "3 tests · 4 minutes", each half already agreed with its own count. */
  const meta = t('pages.day.retestMeta', {
    tests: t('pages.program.testCount', { count: RETEST_TESTS }),
    minutes: t('pages.program.minuteCount', { count: RETEST_MINUTES }),
  });

  /**
   * Which of the four things this sheet says.
   *
   * The ordering is the part that can be wrong, so it lives in the entity as a
   * function of its own and is asserted there. In particular a retest day the
   * user walked past has no result and is not in the future, and must say so
   * rather than falling through to "opens on…" — which would promise a
   * measurement that already came and went.
   */
  const branch = retestBranch({ hasResult: retest != null, status });

  if (branch === 'result' && retest != null) {
    return (
      <>
        <Header
          eyebrow={t('pages.day.retestEyebrow', { day: day.day })}
          title={t('pages.day.blockTitle', { block: day.block, name: blockName(day.block) })}
          subtitle={t('pages.day.retestResultSubtitle')}
        />
        <View>
          {retest.rows.map((row, index) => (
            <View
              key={row.zone}
              style={[
                styles.row,
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
              ]}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                {t(ZONE_KEY[row.zone])}
              </Text>
              <View style={styles.rowValues}>
                <Text style={[styles.rowMeasure, { color: colors.text3 }]}>{row.from}</Text>
                <Text style={[styles.rowArrow, { color: colors.text3 }]}>→</Text>
                <Text style={[styles.rowMeasure, { color: colors.text }]}>{row.to}</Text>
              </View>
              <Text style={[styles.rowLevel, { color: colors.text2 }]}>{levelLabel(row)}</Text>
            </View>
          ))}
        </View>
        <Action
          label={t('pages.day.share')}
          onPress={() => {
            Share.share({
              message: retest.rows
                .map((r) =>
                  t('pages.day.shareRow', {
                    zone: t(ZONE_KEY[r.zone]),
                    from: r.from,
                    to: r.to,
                    level: levelLabel(r),
                  }),
                )
                .join('\n'),
            });
          }}
        />
      </>
    );
  }

  if (branch === 'today') {
    return (
      <>
        <Header
          eyebrow={t('session.day', { day: day.day })}
          title={t('pages.day.retestTodayTitle')}
          subtitle={meta}
        />
        <Note>{t('pages.day.retestTodayNote')}</Note>
        <Action
          label={t('pages.day.startRetest')}
          play
          onPress={() => {
            // The tests run in the player, which is a screen — this sheet is
            // sized to its own contents and cannot hold one. So the ask is left
            // for the program underneath, which stays mounted the whole time,
            // and the sheet gets out of its way.
            requestRetest(day.day);
            router.back();
          }}
        />
      </>
    );
  }

  // Behind the user, with nothing written down. Without this the sheet fell
  // through to the copy below and told someone looking at a checkpoint three
  // weeks gone that it opens on a date already in the past.
  if (branch === 'not-completed') {
    return (
      <>
        <Header
          eyebrow={t('pages.day.retestEyebrow', { day: day.day })}
          title={t('pages.day.blockTitle', { block: day.block, name: blockName(day.block) })}
        />
        <View style={styles.iconNote}>
          <HugeiconsIcon icon={CHECKPOINT_ICON} size={22} color={colors.accent} strokeWidth={1.9} />
          <Text style={[styles.noteText, { color: colors.text2 }]}>
            {t('pages.day.retestMissed')}
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Header
        eyebrow={t('session.day', { day: day.day })}
        title={t('pages.day.retestClosesBlock', { block: day.block })}
        subtitle={meta}
      />
      <View style={styles.iconNote}>
        <HugeiconsIcon icon={CHECKPOINT_ICON} size={22} color={colors.accent} strokeWidth={1.9} />
        <Text style={[styles.noteText, { color: colors.text2 }]}>
          {t('pages.day.retestOpensOn', {
            date: shortDate(dateFor(day.index, Date.now()), language),
          })}
        </Text>
      </View>
    </>
  );
}

/** An ordinary training day, past or ahead. */
function SessionBody({ day, status }: { day: ProgramDay; status: DayStatus }) {
  const kind = SESSION_META[day.kind];
  const behind = status === 'done' || status === 'rest';
  // Subscribed to the language, not merely reading it: `movesFor` resolves the
  // exercise titles through whatever language is current at the moment it is
  // called, so without a `useT()` here the list would keep the words it was
  // first rendered with after a switch.
  const t = useT();
  const language = useLanguage();

  return (
    <>
      <Header
        eyebrow={shortDate(dateFor(day.index, Date.now()), language)}
        title={t('pages.day.sessionTitle', {
          kind: t(KIND_KEY[day.kind]),
          minutes: t('session.minutes', { count: day.minutes }),
        })}
        subtitle={t('pages.day.sessionSubtitle', {
          day: day.day,
          block: day.block,
          name: blockName(day.block),
        })}
      />

      {status === 'missed' ? (
        <Note>{t('pages.day.missedNote')}</Note>
      ) : (
        <View style={styles.list}>
          {movesFor(day).map((exercise) => (
            <View key={exercise} style={styles.listRow}>
              <HugeiconsIcon icon={kind.icon} size={20} color={colors.accent} strokeWidth={1.9} />
              <Text style={[styles.listLabel, { color: colors.text }]}>{exercise}</Text>
            </View>
          ))}
        </View>
      )}

      {behind && (
        <View style={[styles.painRow, { borderTopColor: colors.separator }]}>
          <Text style={[styles.painLabel, { color: colors.text2 }]}>
            {t('pages.day.painLabel')}
          </Text>
          <Text style={[styles.painValue, { color: colors.text }]}>
            {painFor(day.index)}
            <Text style={[styles.painMax, { color: colors.text3 }]}>
              {' '}
              {t('pages.day.painOutOf', { max: PAIN_MAX })}
            </Text>
          </Text>
        </View>
      )}

      {status === 'upcoming' && (
        // No way to start early, and no lock icon either — the day simply has
        // a date, and that date is not today.
        <Note>
          {t('pages.day.comesUpOn', { date: shortDate(dateFor(day.index, Date.now()), language) })}
        </Note>
      )}
    </>
  );
}

function Header({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.header}>
      <Text style={[styles.eyebrow, { color: colors.text2 }]}>{eyebrow}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle != null && (
        <Text style={[styles.subtitle, { color: colors.text2 }]}>{subtitle}</Text>
      )}
    </View>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <Text style={[styles.noteText, { color: colors.text2 }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  sheet: {
    paddingTop: 24,
    paddingHorizontal: 24,
    gap: 20,
    backgroundColor: colors.bg,
  },
  header: {
    gap: 3,
  },
  eyebrow: fonts.medium(15),
  title: fonts.bold(32, -0.85),
  subtitle: fonts.regular(17),
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  rowLabel: {
    width: 88,
    ...fonts.semibold(17),
  },
  rowValues: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowMeasure: fonts.medium(17),
  rowArrow: fonts.medium(15),
  rowLevel: fonts.medium(15),
  list: {
    gap: 14,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listLabel: { ...fonts.medium(17), flex: 1 },
  iconNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteText: {
    flex: 1,
    ...fonts.regular(17),
  },
  painRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 14,
  },
  painLabel: fonts.medium(17),
  painValue: fonts.bold(22, -0.3),
  // Nested in `painValue`, whose -0.3 it has always inherited: spelled out,
  // because a `fonts.*` call replaces the spacing it would inherit.
  painMax: fonts.medium(14, -0.3),
});
