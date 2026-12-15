import BedIcon from '@hugeicons/core-free-icons/BedIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import {
  firstStepAt,
  firstStepPendingAt,
  firstStepTimeOfDay,
  notificationsAllowed,
  notificationsAskable,
  requestNotificationAccess,
  setReminderEnabled,
  useReminderEnabled,
  wakeLabel,
} from '@/entities/notifications';
import { colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { TimePicker } from '@/shared/ui/time-picker';

import { quickTimes, scheduledTomorrow, tomorrowMode, type ReminderStatus } from '../../model/tomorrow-care';
import { TextAction, dawnType } from './dawn-parts';

async function readStatus(): Promise<ReminderStatus> {
  if (await notificationsAllowed()) {
    return { permission: 'granted', pendingAt: await firstStepPendingAt() };
  }
  return { permission: (await notificationsAskable()) ? 'ask' : 'blocked', pendingAt: null };
}

export function NotifyAsk({ dayOne }: { dayOne: boolean }) {
  const t = useT();
  const language = useLanguage();
  const enabled = useReminderEnabled('morning');
  const [status, setStatus] = useState<ReminderStatus | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<number | null>(null);
  const [other, setOther] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);
  const shown = useRef(false);
  const generation = useRef(0);
  const { width, height, fontScale } = useWindowDimensions();
  const short = height < 740;
  const now = Date.now();
  const mode = tomorrowMode(status, enabled, editing, now);
  const saved = enabled ? scheduledTomorrow(status?.pendingAt ?? null, now) : null;
  const base = saved ?? firstStepTimeOfDay();
  const minutes = draft ?? base;

  useEffect(() => {
    const inspect = async () => {
      if (saving.current) return;
      const id = ++generation.current;
      const current = await readStatus();
      if (id !== generation.current) return;
      setStatus(current);
      setFailed(false);
    };
    void inspect();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void inspect();
    });
    return () => {
      generation.current++;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (dayOne && !shown.current && mode === 'choose' && status?.permission === 'ask') {
      shown.current = true;
      track('notif_ask_day1_shown');
    }
  }, [dayOne, mode, status]);

  const save = async () => {
    if (saving.current || mode !== 'choose' || status == null) return;
    saving.current = true;
    generation.current++;
    setBusy(true);
    setFailed(false);
    try {
      if (status.permission === 'ask') {
        const granted = await requestNotificationAccess(dayOne ? 'day1_done' : 'finish');
        if (dayOne) track('notif_ask_day1_answered', { granted });
        if (!granted) {
          const current = await readStatus();
          setStatus(current);
          setFailed(current.permission !== 'blocked');
          return;
        }
      }
      const expected = firstStepAt(Date.now(), minutes);
      await setReminderEnabled('morning', true, minutes);
      const current = await readStatus();
      setStatus(current);
      if (current.pendingAt !== expected) {
        setFailed(current.permission !== 'blocked');
        return;
      }
      setDraft(null);
      setOther(false);
      setEditing(false);
    } catch {
      setFailed(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  const change = () => {
    setEditing(!editing);
    setOther(false);
    setDraft(null);
    setFailed(false);
  };

  const options = quickTimes(base);
  const compact = width < 370 || fontScale > 1.05 || (width < 402 && options.some((at) => wakeLabel(at, language).length > 7));
  return (
    <View style={[styles.section, short && styles.shortSection]}>
      <View style={styles.heading}>
        <HugeiconsIcon icon={BedIcon} size={24} color={colors.accent} strokeWidth={1.8} />
        <Text style={styles.title} accessibilityRole="header">{t('tomorrowCare.title')}</Text>
      </View>
      <Text style={styles.body}>{t('tomorrowCare.body')}</Text>
      {mode === 'checking' && <ActivityIndicator />}
      {mode === 'settings' && (
        <>
          <Text style={styles.body} accessibilityLiveRegion="polite">{t('tomorrowCare.blocked')}</Text>
          <TextAction
            label={t('tomorrowCare.settings')}
            textStyle={styles.link}
            onPress={() => void Linking.openSettings().catch(() => setFailed(true))}
          />
        </>
      )}
      {mode === 'off' && (
        <>
          <Text style={styles.body}>{t('tomorrowCare.off')}</Text>
          <TextAction label={t('tomorrowCare.choose')} textStyle={styles.link} onPress={change} />
        </>
      )}
      {saved != null && (
        <Text style={styles.confirmation} accessibilityLiveRegion="polite">
          {t('tomorrowCare.scheduled', { time: wakeLabel(saved, language) })}
        </Text>
      )}
      {mode === 'scheduled' && <TextAction label={t('home.today.firstStep.change')} textStyle={styles.link} onPress={change} />}
      {mode === 'choose' && (
        <>
          <View style={[styles.chips, short && styles.shortChips]}>
            {[...options, null].map((option) => {
              const custom = option == null;
              const selected = custom ? other || !options.includes(minutes) : !other && option === minutes;
              return (
                <Pressable
                  key={option ?? 'other'}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled: busy, expanded: custom ? other : undefined }}
                  disabled={busy}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setFailed(false);
                    setOther(custom && !other);
                    if (!custom) setDraft(option);
                  }}
                  style={({ pressed }) => [
                    styles.chip,
                    compact && styles.wide,
                    fontScale >= 1.9 && styles.full,
                    selected && styles.chosen,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.time, selected && styles.link]}>
                    {custom ? t('tomorrowCare.other') : wakeLabel(option, language)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {other && (
            <View style={styles.picker} pointerEvents={busy ? 'none' : 'auto'}>
              <TimePicker variant="wheel" minutes={minutes} onChange={setDraft} />
            </View>
          )}
          {busy ? (
            <ActivityIndicator style={styles.busy} />
          ) : saved === minutes ? (
            <TextAction label={t('common.cancel')} onPress={change} />
          ) : (
            <TextAction
              label={t('sessionDone.ask.remindAt', { time: wakeLabel(minutes, language) })}
              textStyle={styles.link}
              onPress={() => void save()}
            />
          )}
        </>
      )}
      {failed && (
        <Text style={styles.body} accessibilityLiveRegion="polite">
          {t(mode === 'settings' ? 'tomorrowCare.settingsFailed' : 'tomorrowCare.failed')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.separator, paddingTop: 14 },
  shortSection: { gap: 6, paddingTop: 8 },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { ...fonts.bold(19, -0.25), color: colors.text, flex: 1 },
  body: { ...dawnType.body, color: colors.text2 },
  confirmation: { ...dawnType.bodyStrong, color: colors.text },
  link: { color: colors.accent },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  shortChips: { marginTop: 0 },
  chip: {
    flexBasis: '20%',
    flexGrow: 1,
    minHeight: target.min,
    paddingVertical: 8,
    paddingHorizontal: 3,
    justifyContent: 'center',
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.surface2,
    backgroundColor: colors.surface2,
  },
  wide: { flexBasis: '45%' },
  full: { flexBasis: '100%' },
  chosen: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  pressed: { opacity: 0.6 },
  time: { ...fonts.semibold(17, -0.25), color: colors.text, textAlign: 'center', fontVariant: ['tabular-nums'] },
  picker: { marginHorizontal: -24, alignItems: 'center' },
  busy: { minHeight: target.min },
});
