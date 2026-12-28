import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Linking, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { programmeCopy, programmeFor, type When } from '@/entities/programme';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { Action, AnswerRow, Link, aqua, sheet } from '../../v3/ui/question';
import { options, type Step } from '../model/flow';
import { personOf } from '../model/person';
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
  const person = personOf(place);
  const scene = scenes[frame.id] ?? programmeFor(person).scene;
  const number = person.raises ?? 0;
  const art =
    frame.id === 'v_start' ? (
      <View style={p.measure}>
        <Text style={s.big}>{number}</Text>
        <View style={p.ruler}>
          <View style={p.range} />
          <View style={[p.pointer, { left: `${Math.min(99, (number / 30) * 100)}%` }]} />
        </View>
        <Text style={[s.note, { alignSelf: 'flex-end' }]}>{t('start.range')}</Text>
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
      {copy.small && <Text style={sheet.hint}>{copy.small}</Text>}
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
          <View style={[s.well, s.leading]}>
            <View style={[s.row, { flexWrap: 'wrap', justifyContent: 'space-between' }]}>
              <Text style={s.note}>{t('splash.wordmark')}</Text>
              <Text style={s.note}>
                {new Intl.DateTimeFormat(language, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
                  reminder.start,
                )}
              </Text>
            </View>
            <Text style={s.bold}>{reminder.title}</Text>
            <Text style={sheet.copy}>{reminder.text}</Text>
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
          return (
            <View key={key} style={[s.row, p.toggle]}>
              <Text style={[sheet.copy, sheet.fill]}>{title}</Text>
              <Switch
                accessibilityLabel={title}
                disabled={busy}
                value={key === 'reminders' ? reminders : offers}
                trackColor={{ true: aqua }}
                onValueChange={(value) => (key === 'reminders' ? set(value, offers) : set(reminders, value))}
              />
            </View>
          );
        })}
      </View>
      <Text style={sheet.hint}>{copy.small}</Text>
    </Screen>
  );
}

export function Loader({ a, place, copy, go, frame }: Page) {
  const t = useT();
  const reduce = useReducedMotion();
  const person = personOf(place);
  function schedule(slot: When | number) {
    if (slot == null) return null;
    if (slot === 'varies') return t('start.varies');
    if (typeof slot === 'number') return timeText(slot);
    const days = slot.days.map((d) => t(`programme.day.${d}`)).join(', ');
    return t('start.slot', { days, time: timeText(slot.minutes) });
  }
  const lines = [
    a.sport ? label(t, 'sport', a.sport) : label(t, 'came', person.came),
    a.dose ? label(t, 'dose', a.dose, a) : a.minutes && label(t, 'minutes', a.minutes, a),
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
              style={[s.row, p.line, p.summaryLine]}
            >
              <HugeiconsIcon icon={Tick02Icon} color={aqua} size={20} />
              <Text style={s.note}>{t(`start.loader.line${i as 0 | 1 | 2 | 3}`)}</Text>
              <Text style={[s.note, sheet.fill, p.answer]}>{text}</Text>
            </Animated.View>
          ),
        )}
      </View>
      <Text style={[s.bold, { marginTop: 18 }]}>{copy.text}</Text>
      <View style={p.sources}>
        {sources.map((x) => (
          <AnswerRow
            column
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
              <Text style={[sheet.copy, sheet.fill]}>{text}</Text>
              <HugeiconsIcon icon={ArrowRight01Icon} size={22} color={aqua} />
            </Pressable>
          ))}
        </View>
        <Text style={sheet.hint}>{copy.small}</Text>
      </Screen>
    );
  return (
    <Screen
      title={copy.title}
      text={content.title}
      large
      footer={footer}
      leading={
        <View style={s.leading}>
          <Art scene={programme.scene} />
        </View>
      }
    >
      <View style={s.list}>
        {content.sessions.map(({ title, moment, week1, week4, id }) => (
          <View key={id} style={s.well}>
            <Text style={s.bold}>{title}</Text>
            <Text style={sheet.copy}>{moment}</Text>
            {week1 && <Text style={s.note}>{t('start.week', { week: 1, load: week1 })}</Text>}
            {week4 && <Text style={s.note}>{t('start.week', { week: 4, load: week4 })}</Text>}
          </View>
        ))}
      </View>
      {!!content.why.length && <Text style={[sheet.title, { marginTop: 24 }]}>{t('start.plan.why')}</Text>}
      {content.why.map((text) => (
        <View key={text} style={[s.row, p.line]}>
          <HugeiconsIcon icon={Tick02Icon} size={21} color={aqua} />
          <Text style={[sheet.copy, sheet.fill]}>{text}</Text>
        </View>
      ))}
    </Screen>
  );
}

const p = StyleSheet.create({
  measure: { paddingVertical: 38, paddingHorizontal: 20 },
  ruler: { height: 8, borderRadius: 6, backgroundColor: '#504962', marginVertical: 16 },
  range: { height: 8, width: '10%', left: '70%', backgroundColor: aqua },
  pointer: { position: 'absolute', height: 26, width: 4, top: -9, borderRadius: 2, backgroundColor: '#FFF' },
  toggle: { minHeight: 56 },
  summary: { marginTop: 8 },
  summaryLine: { minHeight: 38, paddingVertical: 6, gap: 7 },
  answer: { textAlign: 'right', color: '#F5F5F7' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 5, marginTop: 10 },
  line: {
    minHeight: 50,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#514B60',
  },
});
