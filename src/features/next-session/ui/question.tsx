import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { suggestedWorkoutTime } from '@/entities/health';
import {
  notificationsAllowed, notificationsAskable, QUIET_FROM_MINUTES, refresh, requestNotificationAccess, wakeLabel,
} from '@/entities/notifications';
import { formatProtocolDuration } from '@/entities/protocols/routines';
import { getPerson, savePerson, usePerson, type Person, type Weekday } from '@/entities/programme';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, lookingAround } from '@/entities/purchase';
import { colors, fonts, target, v3MaxScale } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { Action } from '@/shared/ui/dawn';
import { BackSquare, Heading, SIDE } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { TimePicker } from '@/shared/ui/time-picker';

import { useReminderAccess } from '../model/access';
import { momentLabel } from '../model/resolve';
import { finishedMoment, scheduledSession, stopped } from '../model/sessions';
import { noteAsk, saveTimetable, timetable } from '../model/store';
import { initialMinutes, leadMinutes, momentTiles, type Moment } from '../model/timetable';
import { situationIcon } from './situations';

const DAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export function weekday(day: number, language: string, width: 'narrow' | 'short' | 'long') {
  const short = language === 'ru' && width !== 'long';
  const label = new Intl.DateTimeFormat(language, { weekday: short ? 'short' : width }).format(new Date(2024, 0, 7 + day));
  return short ? label.charAt(0).toUpperCase() + label.slice(1) : label;
}

type Props = { after: 1 | 3 | 'settings'; onDone: () => void };

export function NextQuestion({ after, onDone }: Props) {
  const person = usePerson();
  if (person) return <ProgrammeQuestion person={person} after={after} onDone={onDone} />;
  return <LegacyQuestion after={after} onDone={onDone} />;
}

type SlotField = 'sportAt' | 'anyAt' | 'shiftAt' | 'wakeAt';

export function programmeFields(p: Person): SlotField[] {
  const fields: SlotField[] = [];
  if (p.sport || p.came === 'gym' || p.came === 'run') fields.push('sportAt');
  if (p.came === 'feet' && p.job !== 'home') fields.push('shiftAt');
  if (p.anyAt || p.came === 'flat' || p.came === 'other') fields.push('anyAt');
  if (p.wakeAt != null || p.where.some(z => z === 'heel' || z === 'arch')) fields.push('wakeAt');
  return fields.length ? fields : ['anyAt'];
}

export const fieldLabel = {
  wakeAt: 'programme.settings.wake', shiftAt: 'programme.settings.shift',
  sportAt: 'programme.settings.sport', anyAt: 'programme.settings.time',
} as const;

export function ProgrammeQuestion({ person, field, after, onDone }: Props & { person: Person; field?: SlotField }) {
  const t = useT();
  const language = useLanguage();
  const { top, bottom } = useSafeAreaInsets();
  const target = field ?? programmeFields(person).find(key => person[key] === 'varies') ?? programmeFields(person)[0];
  const current = person[target];
  const saved = typeof current === 'object' ? current : null;
  const [days, setDays] = useState<readonly Weekday[]>(saved?.days ?? []);
  const [minutes, setMinutes] = useState(typeof current === 'number' ? current : saved?.minutes ?? 420);
  const settings = after === 'settings';
  const wake = target === 'wakeAt';
  const close = () => {
    if (!settings) noteAsk(after);
    onDone();
  };
  const save = (varies: boolean) => {
    const latest = getPerson();
    if (latest) {
      savePerson({ ...latest, [target]: varies ? 'varies' : wake ? minutes : { days, minutes } });
      void refresh();
    }
    close();
  };
  const content = (
    <View style={[s.content, settings && s.compactContent]}>
      <Pressable accessibilityRole="button" onPress={close} style={s.link}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('onboarding.notify.notNow')}</Text>
      </Pressable>
      <Heading title={t(settings ? fieldLabel[target] : 'nextSession.question')} />
      {!wake && <View style={s.days}>
        {DAYS.map(day => {
          const checked = days.includes(day);
          return (
            <Pressable key={day} accessibilityRole="checkbox" accessibilityState={{ checked }}
              accessibilityLabel={weekday(day, language, 'long')}
              onPress={() => {
                void Haptics.selectionAsync();
                setDays(DAYS.filter(value => value === day ? !checked : days.includes(value)));
              }}
              style={({ pressed }) => [s.day, pressed && s.pressed]}>
              <View style={[s.circle, checked && s.on]}>
                {checked && <HugeiconsIcon icon={Tick02Icon} size={21} color={colors.onAccent} />}
              </View>
              <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={v3MaxScale.chrome} style={s.label}>{weekday(day, language, 'narrow')}</Text>
            </Pressable>
          );
        })}
      </View>}
      <View style={s.picker}><TimePicker variant="wheel" minutes={minutes} onChange={setMinutes} /></View>
      <Action maxFontSizeMultiplier={v3MaxScale.button} onPress={() => save(false)} disabled={!wake && !days.length} label={t('nextSession.save')} />
      <Pressable accessibilityRole="button" onPress={() => save(true)} style={s.link}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('programme.settings.varies')}</Text>
      </Pressable>
    </View>
  );
  return (
    <ReplayMask style={settings ? s.inline : [s.fill, { paddingTop: top, paddingBottom: Math.max(bottom, 12) }]}>
      {settings ? content : <ScrollView contentInsetAdjustmentBehavior="never">{content}</ScrollView>}
    </ReplayMask>
  );
}

function LegacyQuestion({ after, onDone }: Props) {
  const t = useT();
  const router = useRouter();
  const access = useReminderAccess();
  const { top, bottom } = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const [moment, choose] = useState<Moment | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved] = useState(timetable);
  const [completed] = useState(() => after === 'settings' ? null : finishedMoment());
  const shown = useRef(false);
  const settings = after === 'settings';
  const compact = height < 720 || settings;
  const singleColumn = useSingleColumn(settings);
  const now = Date.now();
  const selectedSession = moment && scheduledSession(moment, now, access);
  const tiles = moment ? [] : momentTiles(completed ?? saved?.moment ?? null, access.zones.length > 0,
    key => scheduledSession(key, now, access) != null);
  const content = [s.content, compact && s.compactContent];

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    track('next_session_seen', { after });
    if (after === 1) void notificationsAskable().then(askable => {
      if (askable) track('notif_ask_day1_shown');
    });
  }, [after]);

  const plans = (key: Moment) => {
    onDone();
    if (browsingLapsed()) clearBrowsingLapsed();
    else if (lookingAround()) askForPlans('routine', { routine: key, title: momentLabel(t, key, access.zones, completed === key) });
    else router.push('/offer');
  };
  const decline = () => {
    if (after !== 'settings') noteAsk(after);
    track('next_session_declined', { after });
    onDone();
  };
  const body = moment ? (
    <Schedule key={moment} moment={moment} after={after} onDone={onDone} plans={() => plans(moment)} busy={busy} setBusy={setBusy}
      title={momentLabel(t, moment, access.zones)} seconds={selectedSession?.session.seconds} />
  ) : (
    <>
      <Heading title={t('nextSession.question')} />
      <View style={[s.grid, compact && s.compactGrid]}>
        {tiles.map(({ key, locked }, index) => {
          const selected = saved?.moment === key;
          const row = (settings && width < 350) || (index === 0 && tiles.length % 2 === 1) || (key === 'aching' && access.zones.length > 1);
          return (
            <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected }}
              accessibilityHint={locked ? t('quick.locked') : undefined}
              onPress={() => {
                void Haptics.selectionAsync();
                if (stopped()) return onDone();
                if (locked) return plans(key);
                track('next_session_chosen', { moment: key });
                choose(key);
              }}
              style={({ pressed }) => [s.tile, compact && s.compactTile, singleColumn && s.wide, row && s.row, selected && s.chosen, pressed && s.pressed]}>
              <View><HugeiconsIcon icon={situationIcon[key]} size={compact ? 24 : 30} color={colors.text} /></View>
              <Text maxFontSizeMultiplier={v3MaxScale.button} style={[s.label, row && s.rowLabel]}>{momentLabel(t, key, access.zones, completed === key)}</Text>
              {locked && <View style={!row && s.lock}><HugeiconsIcon icon={LockKeyIcon} size={19} color={colors.text2} /></View>}
            </Pressable>
          );
        })}
      </View>
      {settings && saved && (
        <Pressable accessibilityRole="button" style={s.link} onPress={() => {
          saveTimetable(null);
          noteAsk(3);
          void refresh();
          onDone();
        }}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('nextSession.remove')}</Text>
        </Pressable>
      )}
    </>
  );
  return (
    <ReplayMask style={settings ? s.inline : [s.fill, { paddingTop: top, paddingBottom: Math.max(bottom, 12) }]}>
      <View style={s.nav}>
        {moment && <BackSquare onPress={() => { if (!busy) choose(null); }} />}
        <Pressable accessibilityRole="button" disabled={busy} onPress={decline} style={({ pressed }) => [s.link, pressed && s.pressed]}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('onboarding.notify.notNow')}</Text>
        </Pressable>
      </View>
      {settings ? <View style={content}>{body}</View> : (
        <ScrollView key={moment} contentInsetAdjustmentBehavior="never" contentContainerStyle={content}>{body}</ScrollView>
      )}
    </ReplayMask>
  );
}

function Schedule({ moment, title, seconds, after, onDone, plans, busy, setBusy }: Props & {
  moment: Moment; title: string; seconds?: number; plans: () => void; busy: boolean; setBusy: (value: boolean) => void;
}) {
  const t = useT();
  const language = useLanguage();
  const [saved] = useState(() => {
    const value = timetable();
    return value?.moment === moment ? value : null;
  });
  const [days, setDays] = useState<number[]>(saved?.days ?? []);
  const [minutes, setMinutes] = useState<number | null>(saved?.minutes ?? null);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const edited = useRef(false);
  const live = useRef(true);
  const saving = useRef(false);
  const lead = leadMinutes(moment);
  const quiet = minutes != null && (minutes - lead + 1440) % 1440 >= QUIET_FROM_MINUTES;

  useEffect(() => {
    live.current = true;
    if (!saved) void suggestedWorkoutTime(moment).then(suggestion => {
      if (!live.current || edited.current || !suggestion) return;
      setMinutes(suggestion.minutes);
      setDays(suggestion.days);
    });
    const check = async () => {
      const off = !(await notificationsAllowed()) && !(await notificationsAskable());
      if (live.current) setBlocked(off);
    };
    void check();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') void check(); });
    return () => {
      live.current = false;
      sub.remove();
    };
  }, [moment, saved]);

  const save = async () => {
    if (minutes == null || !days.length || saving.current || quiet) return;
    saving.current = true;
    setBusy(true);
    setFailed(false);
    try {
      if (stopped()) return onDone();
      if (!scheduledSession(moment, Date.now())) return plans();
      if (blocked) return await Linking.openSettings();
      const askable = await notificationsAskable();
      if (!live.current) return;
      const allowed = askable
        ? await requestNotificationAccess(after === 1 ? 'day1_done' : after === 3 ? 'finish' : 'settings')
        : await notificationsAllowed();
      if (!live.current) return;
      if (after === 1 && askable) track('notif_ask_day1_answered', { granted: allowed });
      if (!allowed && !askable) return setBlocked(true);
      if (!allowed) {
        if (after !== 'settings') noteAsk(after);
        track('next_session_declined', { after });
        return onDone();
      }
      if (stopped()) return onDone();
      if (!scheduledSession(moment, Date.now())) return plans();
      const previous = timetable();
      saveTimetable({ moment, days: DAYS.filter(day => days.includes(day)), minutes });
      try {
        await refresh();
      } catch {
        saveTimetable(previous);
        setFailed(true);
        return;
      }
      noteAsk(after === 'settings' ? 3 : after);
      if (!live.current) return;
      track('next_session_answered', { after, moment });
      onDone();
    } catch {
      setFailed(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  return (
    <>
      <View style={s.selected}>
        <HugeiconsIcon icon={seconds == null ? LockKeyIcon : situationIcon[moment]} size={30} color={colors.text} />
        <View style={s.heading}>
          <Heading title={title} subtitle={seconds == null ? t('quick.locked') : formatProtocolDuration(t, seconds)} />
        </View>
      </View>
      <View style={s.field}>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.fieldName}>{t('nextSession.days')}</Text>
        <View style={s.days}>
          {DAYS.map(day => {
            const selected = days.includes(day);
            return (
              <Pressable key={day} accessibilityRole="checkbox" accessibilityState={{ checked: selected }}
                accessibilityLabel={weekday(day, language, 'long')} disabled={busy}
                onPress={() => {
                  edited.current = true;
                  void Haptics.selectionAsync();
                  setDays(current => current.includes(day) ? current.filter(d => d !== day) : [...current, day]);
                }}
                style={({ pressed }) => [s.day, pressed && s.pressed]}>
                <View style={[s.circle, selected && s.on]}>
                  {selected && <HugeiconsIcon icon={Tick02Icon} size={21} color={colors.onAccent} strokeWidth={2.5} />}
                </View>
                <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={v3MaxScale.chrome} style={s.label}>{weekday(day, language, 'narrow')}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={s.field} pointerEvents={busy ? 'none' : 'auto'}>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.fieldName}>{t('nextSession.start')}</Text>
        {minutes == null ? (
          <Pressable accessibilityRole="button" style={s.clock} onPress={() => {
            edited.current = true;
            setMinutes(initialMinutes(moment, new Date()));
          }}>
            <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkText}>{t('tomorrowCare.choose')}</Text>
          </Pressable>
        ) : (
          <View style={s.picker}>
            <TimePicker variant="wheel" minutes={minutes} onChange={value => { edited.current = true; setMinutes(value); }} />
          </View>
        )}
        {quiet && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note}>{t('nextSession.quiet', { time: wakeLabel(QUIET_FROM_MINUTES, language) })}</Text>}
      </View>
      {failed && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.note} accessibilityLiveRegion="polite">{t(blocked ? 'tomorrowCare.settingsFailed' : 'tomorrowCare.failed')}</Text>}
      <Action maxFontSizeMultiplier={v3MaxScale.button} style={s.save} onPress={() => void save()} disabled={busy || !days.length || minutes == null || quiet}
        label={blocked ? t('tomorrowCare.settings') : lead ? t('nextSession.before', { minutes: lead }) : t('nextSession.save')} />
    </>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: SIDE },
  inline: { paddingVertical: 12 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  link: { minHeight: target.min, justifyContent: 'center', marginLeft: 'auto' },
  linkText: { ...fonts.semibold(17), color: colors.accent },
  content: { flexGrow: 1, paddingTop: 24, paddingBottom: 12, gap: 28 },
  compactContent: { paddingTop: 4, paddingBottom: 4, gap: 12 },
  selected: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  compactGrid: { gap: 8 },
  tile: { flexBasis: '45%', flexGrow: 1, minHeight: 108, padding: 10, borderRadius: 18, borderCurve: 'continuous', borderWidth: 1,
    borderColor: colors.surface2, backgroundColor: colors.surface2, gap: 12, justifyContent: 'center', alignItems: 'center' },
  compactTile: { minHeight: 78, paddingHorizontal: 6, paddingVertical: 4, gap: 4 },
  row: { flexBasis: '100%', minHeight: 52, flexDirection: 'row', gap: 10, paddingHorizontal: 12 },
  rowLabel: { flexShrink: 1 },
  chosen: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  wide: { flexBasis: '100%' },
  lock: { position: 'absolute', top: 10, right: 10 },
  label: { ...fonts.medium(17), maxWidth: '100%', color: colors.text, textAlign: 'center' },
  pressed: { opacity: 0.68 },
  field: { gap: 12 },
  fieldName: { ...fonts.semibold(19), color: colors.text },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 4 },
  circle: { width: 36, maxWidth: '90%', aspectRatio: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface2 },
  on: { backgroundColor: colors.accent },
  clock: { minHeight: target.min, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 20, borderRadius: 24, backgroundColor: colors.surface2 },
  picker: { alignItems: 'center' },
  note: { ...fonts.regular(17), color: colors.text2 },
  save: { marginTop: 'auto' },
});
