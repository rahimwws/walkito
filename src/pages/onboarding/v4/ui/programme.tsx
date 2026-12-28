import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image, Linking, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { loadInFourWeeks, programmeCopy, programmeFor, protectedFeet, weekdays, type When } from '@/entities/programme';
import { fonts, v3Palette, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { Action, AnswerRow, Link, aqua, sheet } from '../../v3/ui/question';
import { options, type Step } from '../model/flow';
import { minuteLabel, nearRace } from '../model/load';
import { personOf, strengthDays } from '../model/person';
import { reminderExample } from '../model/reminder';
import { label } from '../model/words';
import { Art, Screen, s, type Page } from './frame';
import { timeText } from './inputs';

const scenes: Partial<Record<Step, string>> = {
  v_heel: 'heel_raise_towel',
  v_spot: 'heel_raise_seated',
  v_softer: 'first_steps',
  v_morning: 'morning',
  v_toe: 'big_toe_lift',
  v_gym_calves: 'heel_raise_step',
  v_gym_squat: 'ankle_rocks',
  v_gym_steady: 'big_toe_press',
  v_flat: 'short_foot_double',
};

export function Value({ place, frame, copy, go }: Page) {
  const t = useT();
  const { source } = copy;
  const person = personOf(place);
  const scene = frame.id === 'v_softer' && protectedFeet(person)
    ? 'sole_massage'
    : scenes[frame.id] ?? programmeFor(person).scene;
  const number = person.raises ?? 0;
  const art =
    frame.id === 'v_start' ? (
      <View style={p.measure}>
        <Text maxFontSizeMultiplier={v3MaxScale.display} style={s.big}>{number}</Text>
        <View style={p.ruler}>
          <View style={p.range} />
          <View style={[p.pointer, { left: `${Math.min(99, (number / 30) * 100)}%` }]} />
        </View>
        <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[s.note, { alignSelf: 'flex-end' }]}>{t('start.range')}</Text>
      </View>
    ) : (
      <Art scene={scene} />
    );
  return (
    <Screen
      large
      title={copy.title}
      text={copy.text}
      leading={<View style={s.leading}>{art}</View>}
      footer={<Action label={copy.button} onPress={() => go('next')} />}
    >
      {copy.small && source && (
        <Text maxFontSizeMultiplier={v3MaxScale.button}
          accessibilityRole="link"
          style={[sheet.hint, p.source]}
          onPress={() => void Linking.openURL(source).catch(() => undefined)}
        >
          {copy.small}
        </Text>
      )}
    </Screen>
  );
}

export function Permission({ place, frame, copy, change, go, busy }: Page) {
  const t = useT();
  const language = useLanguage();
  const reminder = reminderExample(programmeFor(personOf(place)), language);
  const choice = frame.value ?? 'reminders';
  const reminders = choice === 'both' || choice === 'reminders';
  const offers = choice === 'both' || choice === 'offers';
  const set = (r: boolean, o: boolean) => change({ value: r ? (o ? 'both' : 'reminders') : o ? 'offers' : 'no' });
  return (
    <Screen
      title={copy.title}
      text={t(reminder?.timing ?? 'start.push.varies')}
      leading={
        reminder && (
          <View accessible style={[s.row, p.notification]}>
            <Image source={require('@assets/icon-small.webp')} accessible={false} style={p.icon} />
            <View style={sheet.fill}>
              <View style={p.notificationTop}>
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={p.notificationTitle}>{t('splash.wordmark')}</Text>
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={p.time}>
                  {new Intl.DateTimeFormat(language, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
                    reminder.start,
                  )}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={v3MaxScale.title} style={p.notificationTitle}>{reminder.title}</Text>
              <Text maxFontSizeMultiplier={v3MaxScale.body} style={p.notificationBody}>{reminder.text}</Text>
            </View>
          </View>
        )
      }
      footer={
        <>
          <Link label={t('start.push.no')} disabled={busy} onPress={() => go('no')} />
          <Action label={copy.button} disabled={busy} onPress={() => go(choice)} />
        </>
      }
    >
      <View style={s.list}>
        {(['reminders', 'offers'] as const).map((key) => {
          const title = t(`start.push.${key}`);
          const checked = key === 'reminders' ? reminders : offers;
          const update = (value: boolean) => (key === 'reminders' ? set(value, offers) : set(reminders, value));
          return (
            <View key={key} style={[s.row, p.toggle]}>
              <Pressable
                style={StyleSheet.absoluteFill}
                accessibilityRole="switch"
                accessibilityLabel={title}
                aria-checked={checked}
                disabled={busy}
                onPress={() => update(!checked)}
              />
              <Text maxFontSizeMultiplier={v3MaxScale.button} aria-hidden pointerEvents="none" style={[sheet.copy, sheet.fill]}>{title}</Text>
              <View aria-hidden>
                <Switch
                  style={{ alignSelf: 'center' }}
                  disabled={busy}
                  value={checked}
                  trackColor={{ true: aqua }}
                  onValueChange={update}
                />
              </View>
            </View>
          );
        })}
      </View>
      <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.hint}>{copy.small}</Text>
    </Screen>
  );
}

export function Loader({ a, place, copy, go, frame }: Page) {
  const singleColumn = useSingleColumn();
  const t = useT();
  const language = useLanguage();
  const reduce = useReducedMotion();
  const person = personOf(place);
  function schedule(slot: When | number) {
    if (slot == null) return null;
    if (slot === 'varies') return t('start.varies');
    if (typeof slot === 'number') return t('start.loader.wake', { time: timeText(slot) });
    return t('programme.at', { days: weekdays(slot.days, t), time: timeText(slot.minutes) });
  }
  const load = () => {
    if (a.dose && nearRace(person)) return t(`programme.frequency.${strengthDays[a.dose]}`);
    if (a.dose)
      return t('start.loader.dose', {
        frequency: t(`start.dose.${a.dose}`),
        load: loadInFourWeeks(person, strengthDays[a.dose], language),
      });
    return a.minutes && minuteLabel(person, a.minutes, t, true);
  };
  const lines = [
    a.sport ? label(t, 'sport', a.sport) : label(t, 'came', person.came),
    load(),
    [person.sportAt, person.shiftAt, person.anyAt, person.wakeAt].map(schedule).filter(Boolean).join(' · '),
    a.kit?.map((x) => label(t, 'kit', x)).join(', '),
  ];
  const sources = options('loader', a).filter(
    (x) => x !== 'skip' && x !== (Platform.OS === 'android' ? 'app_store' : 'play_store'),
  );
  return (
    <Screen title={copy.title} footer={<Link label={t('start.loader.skip')} onPress={() => go('skip')} />}>
      <View style={p.summary}>
        {lines.map((text, i) =>
          !text ? null : (
            <Animated.View
              key={i}
              entering={reduce ? undefined : FadeIn.delay(i * 280).duration(200)}
              style={[s.row, p.line, p.summaryLine, singleColumn && p.wrap]}
            >
              <HugeiconsIcon icon={Tick02Icon} color={aqua} size={20} />
              <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.note}>{t(`start.loader.line${i as 0 | 1 | 2 | 3}`)}</Text>
              <Text maxFontSizeMultiplier={v3MaxScale.body} style={[s.note, singleColumn ? p.fullAnswer : [sheet.fill, p.answer]]}>{text}</Text>
            </Animated.View>
          ),
        )}
      </View>
      <Text maxFontSizeMultiplier={v3MaxScale.title} style={[s.bold, { marginTop: 14 }]}>{copy.text}</Text>
      <View style={[p.sources, singleColumn && p.stack]}>
        {sources.map((x) => (
          <AnswerRow
            column={!singleColumn}
            key={x}
            selected={frame.value === x}
            label={label(t, 'loader', x)}
            onPress={() => go(x)}
          />
        ))}
      </View>
    </Screen>
  );
}

export function Programme({ place, frame, copy, go, busy }: Page) {
  const t = useT();
  const programme = programmeFor(personOf(place));
  const content = programmeCopy(programme, useLanguage());
  const footer = <Action label={copy.button} onPress={() => go('next')} disabled={busy} />;
  if (frame.id !== 'plan')
    return (
      <Screen title={copy.title} text={copy.text} large footer={footer}>
        <View style={s.list}>
          {content.proof.map(({ text, url }) => (
            <Pressable
              key={url}
              accessibilityRole="link"
              onPress={() => void Linking.openURL(url).catch(() => undefined)}
              style={({ pressed }) => [s.row, p.line, pressed && s.dim]}
            >
              <Text maxFontSizeMultiplier={v3MaxScale.body} style={[sheet.copy, sheet.fill]}>{text}</Text>
              <HugeiconsIcon icon={ArrowRight01Icon} size={22} color={aqua} />
            </Pressable>
          ))}
        </View>
        <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.hint}>{copy.small}</Text>
      </Screen>
    );
  return (
    <Screen footer={footer} fadeFooter>
      <Art scene={programme.scene} wide />
      <Text maxFontSizeMultiplier={v3MaxScale.display} accessibilityRole="header" style={p.planTitle}>{copy.title}</Text>
      <Text maxFontSizeMultiplier={v3MaxScale.title} style={p.goal}>{content.title}</Text>
      <View style={p.sessions}>
        {content.sessions.map(({ title, moment, week1, week4, id }) => (
          <View key={id} style={[s.well, p.session]}>
            <Text maxFontSizeMultiplier={v3MaxScale.title} style={p.sessionTitle}>{title}</Text>
            <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note}>{moment}</Text>
            {week1 && week4 && week1 !== week4 ? (
              <>
                <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note}>{t('start.week', { week: 1, load: week1 })}</Text>
                <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note}>{t('start.week', { week: 4, load: week4 })}</Text>
              </>
            ) : (
              (week1 || week4) && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note}>{week1 || week4}</Text>
            )}
          </View>
        ))}
      </View>
      {!!content.why.length && <Text maxFontSizeMultiplier={v3MaxScale.title} style={[sheet.title, { marginTop: 24 }]}>{t('start.plan.why')}</Text>}
      {content.why.map((text) => (
        <View key={text} style={[s.row, p.line]}>
          <HugeiconsIcon icon={Tick02Icon} size={21} color={aqua} />
          <Text maxFontSizeMultiplier={v3MaxScale.body} style={[sheet.copy, sheet.fill]}>{text}</Text>
        </View>
      ))}
    </Screen>
  );
}

const p = StyleSheet.create({
  source: { textDecorationLine: 'underline' },
  measure: { paddingVertical: 38, paddingHorizontal: 20 },
  ruler: { height: 8, borderRadius: 6, backgroundColor: '#504962', marginVertical: 16 },
  range: { height: 8, width: '10%', left: '70%', backgroundColor: aqua },
  pointer: { position: 'absolute', height: 26, width: 4, top: -9, borderRadius: 2, backgroundColor: '#FFF' },
  toggle: { minHeight: 56 },
  notification: { backgroundColor: v3Palette.line, borderRadius: 24, padding: 15, marginTop: 18, marginBottom: 32 },
  icon: { width: 44, height: 44, borderRadius: 11, borderCurve: 'continuous' },
  notificationTop: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 8 },
  notificationTitle: { ...fonts.semibold(17, -0.35), color: v3Palette.ink, lineHeight: 21 },
  notificationBody: { ...fonts.regular(17, -0.35), color: v3Palette.ink, lineHeight: 21 },
  time: { ...fonts.regular(17, -0.3), color: v3Palette.inkMuted, lineHeight: 21 },
  planTitle: { ...fonts.semibold(27, -0.8), lineHeight: 31, color: '#F5F5F7', marginTop: 14 },
  goal: { ...fonts.medium(19, -0.35), color: aqua, marginTop: 5 },
  sessions: { gap: 8, marginTop: 14 },
  session: { paddingHorizontal: 14, paddingVertical: 11, gap: 3 },
  sessionTitle: { ...fonts.semibold(18, -0.35), color: '#F5F5F7', lineHeight: 22 },
  summary: { marginTop: 8 },
  summaryLine: { minHeight: 36, paddingVertical: 5, gap: 7 },
  answer: { textAlign: 'right', color: '#F5F5F7' },
  wrap: { flexWrap: 'wrap' },
  fullAnswer: { width: '100%', color: '#F5F5F7' },
  stack: { flexDirection: 'column' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 2, marginTop: 8 },
  line: {
    minHeight: 50,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#514B60',
  },
});
