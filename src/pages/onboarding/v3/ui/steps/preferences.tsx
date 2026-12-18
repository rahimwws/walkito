import AlarmClockIcon from '@hugeicons/core-free-icons/AlarmClockIcon';
import Notification01Icon from '@hugeicons/core-free-icons/Notification01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useCalendars } from 'expo-localization';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestNotificationAccess, wakeLabel } from '@/entities/notifications';
import { fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { SETTLE_EASING } from '@/shared/lib/motion';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { TimePicker } from '@/shared/ui/time-picker';

import { wakeOf } from '../../../model/story';
import { NOTIFY_TOAST_MS, queueNotifyToast, takeNotifyToast, type NotifyToast } from '../../model/notify-toast';
import { V3_QUESTIONS } from '../../model/questions';
import { daysOf, minutesOf, RHYTHM_DAYS, RHYTHM_MINUTES, weeklyMinutes } from '../../model/rhythm';
import { Action, aqua, Link, Question, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { PreferencePhoto } from './preference-photo';

const rise = FadeInDown.withInitialValues({ transform: [{ translateY: 14 }] }).duration(220).easing(SETTLE_EASING);

function useWakeTime(page: V3StepProps) {
  const minutes = wakeOf(page.answers);
  const language = useLanguage();
  const clock = useCalendars()[0]?.uses24hourClock;
  const time = wakeLabel(minutes, clock == null ? language : `${language}-u-hc-${clock ? 'h23' : 'h12'}`);
  return { minutes, time, is24Hour: clock ?? true };
}

function WakePicker({ minutes, is24Hour, onChange }: {
  minutes: number;
  is24Hour: boolean;
  onChange: (value: number) => void;
}) {
  if (process.env.EXPO_OS !== 'android') {
    return <TimePicker minutes={minutes} onChange={onChange} variant="wheel" />;
  }
  const { DateTimePicker, Host } = require('@expo/ui/jetpack-compose') as typeof import('@expo/ui/jetpack-compose');
  const at = new Date();
  at.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return (
    <Host colorScheme="dark" matchContents>
      <DateTimePicker
        displayedComponents="hourAndMinute"
        initialDate={at.toISOString()}
        is24Hour={is24Hour}
        color={aqua}
        onDateSelected={(date) => {
          if (date != null) onChange(date.getHours() * 60 + date.getMinutes());
        }}
      />
    </Host>
  );
}

export function WakeStep(page: V3StepProps) {
  const t = useT();
  const { minutes, time, is24Hour } = useWakeTime(page);
  const { height } = useWindowDimensions();
  const inset = Math.max(28, Math.min(120, (height - 634) / 2));
  return (
    <Question page={page} title={t('v3.intake.wake')} contentStyle={{ marginTop: inset, gap: inset * 0.6 }}
      footer={<Action label={t('v3.wake.cta')} disabled={page.busy} onPress={() => page.next({ wake: String(minutes) })} />}>
      <View style={s.picker}>
        <WakePicker minutes={minutes} is24Hour={is24Hour} onChange={(value) => page.setAnswer(String(value))} />
      </View>
      <View style={s.wakeLabel}>
        <HugeiconsIcon icon={AlarmClockIcon} size={22} color="#F5F5F7" />
        <Text style={s.time}>{t('planHabit.wake', { time })}</Text>
      </View>
    </Question>
  );
}

export function NotifyStep(page: V3StepProps) {
  const t = useT();
  const { time } = useWakeTime(page);
  const { bottom } = useSafeAreaInsets();
  const [asking, setAsking] = useState(false);
  const pending = useRef(false);
  useEffect(() => () => { pending.current = false; }, []);
  const request = async () => {
    if (pending.current || page.busy) return;
    pending.current = true;
    setAsking(true);
    const granted = await requestNotificationAccess('onboarding');
    if (!pending.current) return;
    queueNotifyToast(granted ? 'granted' : 'declined');
    page.next({ notify: granted ? 'yes' : 'no', notifyAsked: 'yes' });
  };
  return (
    <ReplayMask style={[s.notify, { paddingBottom: Math.max(bottom, 16) }]}>
      <PreferencePhoto />
      <ScrollView showsVerticalScrollIndicator={false} style={s.story} contentContainerStyle={s.storyBody}>
        <Text accessibilityRole="header" style={s.nudge}>
          {t('v3.notify.title', { time: time.replace(/\s/g, '\u00A0') }).replace(/[\[\]]/g, '')}
        </Text>
        <Text style={s.consent}>{t('planHabit.consent')}</Text>
        <View style={s.preview} accessible>
          <View style={s.bell}>
            <HugeiconsIcon icon={Notification01Icon} size={22} color={aqua} />
          </View>
          <View style={sheet.fill}>
            <View style={s.previewTop}>
              <Text style={s.app}>{t('onboarding.notify.bannerApp')}</Text>
              <Text style={s.previewTime}>{time}</Text>
            </View>
            <Text style={s.message}>{t('planHabit.message')}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={s.actions}>
        <WhiteAction label={t(asking ? 'onboarding.notify.opening' : 'v3.notify.cta')} disabled={asking || page.busy} onPress={request} />
        <Link label={t('v3.notify.notNow')} disabled={asking || page.busy} onPress={() => {
          if (pending.current) return;
          pending.current = true;
          page.next({ notify: 'no' });
        }} />
      </View>
    </ReplayMask>
  );
}

function PermissionFeedback() {
  const t = useT();
  const reduced = useReducedMotion();
  const { top } = useSafeAreaInsets();
  const [notice, setNotice] = useState<NotifyToast | null>(null);
  useEffect(() => {
    const pending = takeNotifyToast();
    if (pending) setNotice(pending);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTIFY_TOAST_MS);
    return () => clearTimeout(timer);
  }, [notice]);
  if (!notice) return null;
  return (
    <Animated.View pointerEvents="none" entering={reduced ? undefined : rise} style={[s.toast, { top: top + 50 }]}>
      <Text accessibilityLiveRegion="polite" style={s.toastLabel}>{t(notice === 'granted' ? 'planHabit.allowed' : 'v3.notify.declined')}</Text>
    </Animated.View>
  );
}

function PreferenceGroup({ field, choice, setAnswer }: {
  field: 'planDays' | 'planMinutes';
  choice: string;
  setAnswer: V3StepProps['setAnswer'];
}) {
  const t = useT();
  const reduced = useReducedMotion();
  const values: Readonly<Record<string, number>> = field === 'planDays' ? RHYTHM_DAYS : RHYTHM_MINUTES;
  const heading = t(field === 'planDays' ? 'v3.rhythm.days' : 'v3.rhythm.minutes');
  const select = (value: string) => {
    if (value === choice) return;
    void Haptics.selectionAsync();
    setAnswer([value], field);
  };
  return (
    <View>
      <Text style={s.heading}>{heading}</Text>
      <View style={s.segments} accessibilityRole="radiogroup" accessibilityLabel={heading}>
        {V3_QUESTIONS[field].options.map(({ value, label }) => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityLabel={label(t)}
            accessibilityState={{ checked: value === choice }}
            style={({ pressed }) => [sheet.fill, pressed && s.pressed]}
            onPress={() => select(value)}>
            <Animated.View style={[
              s.segment,
              value === choice && s.selected,
              { transitionProperty: 'backgroundColor', transitionDuration: reduced ? 0 : 150 },
            ]}>
              <Text style={[s.number, value === choice && s.dark]}>{values[value]}</Text>
            </Animated.View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function PlanDaysStep(page: V3StepProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const days = daysOf(page.answers);
  const minutes = minutesOf(page.answers);
  const total = weeklyMinutes(days, minutes);
  return (
    <View style={sheet.fill}>
      <Question page={page} title={t('v3.rhythm.ask')} contentStyle={s.groups}
        footer={<Action label={t('v3.rhythm.cta')} disabled={page.busy} onPress={() => page.next()} />}>
        <PreferenceGroup field="planDays" choice={days} setAnswer={page.setAnswer} />
        <PreferenceGroup field="planMinutes" choice={minutes} setAnswer={page.setAnswer} />
        <View style={s.summary}>
          <Animated.Text key={total} entering={reduced ? undefined : rise} accessibilityLiveRegion="polite" style={s.total}>
            {t('planHabit.weekly', { minutes: total })}
          </Animated.Text>
          <Text style={s.note}>{t('planHabit.preference')}</Text>
        </View>
      </Question>
      <PermissionFeedback />
    </View>
  );
}

const s = StyleSheet.create({
  picker: { minHeight: 270, justifyContent: 'center', alignItems: 'center' },
  wakeLabel: { flexDirection: 'row', gap: 9, justifyContent: 'center', alignItems: 'center' },
  time: { ...fonts.regular(18, -0.42), color: '#F5F5F7', flexShrink: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  notify: { flex: 1, backgroundColor: '#0E0B15' },
  story: { flexGrow: 0 },
  storyBody: { paddingHorizontal: 20 },
  nudge: { ...fonts.display(31, -1.3), lineHeight: 37, color: '#F5F5F7' },
  consent: { ...fonts.regular(17, -0.42), lineHeight: 23, color: '#DDD7E6', marginTop: 12 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 80, padding: 16, marginTop: 20, backgroundColor: '#F5F2F7', borderRadius: 21, borderCurve: 'continuous' },
  bell: { width: 39, height: 39, borderRadius: 12, borderCurve: 'continuous', backgroundColor: '#211D30', alignItems: 'center', justifyContent: 'center' },
  previewTop: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 10 },
  app: { ...fonts.semibold(17, -0.42), lineHeight: 22, color: '#201C32' },
  previewTime: { ...fonts.regular(15, -0.42), color: '#625F70', fontVariant: ['tabular-nums'] },
  message: { ...fonts.regular(17, -0.42), lineHeight: 22, marginTop: 2, color: '#201C32' },
  actions: { paddingHorizontal: 16, paddingTop: 33 },
  groups: { marginTop: 56, gap: 54 },
  heading: { ...fonts.medium(18, -0.42), lineHeight: 24, color: '#F5F5F7' },
  segments: { flexDirection: 'row', padding: 4, borderRadius: 50, backgroundColor: '#302B40', marginTop: 14 },
  segment: { minHeight: 48, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  selected: { backgroundColor: aqua },
  pressed: { opacity: 0.76 },
  number: { ...fonts.regular(18, -0.42), color: '#F5F5F7' },
  dark: { color: '#162828' },
  summary: { borderTopWidth: 1, borderTopColor: '#40394E', paddingTop: 24, gap: 8 },
  total: { ...fonts.display(31, -1.3), lineHeight: 37, color: '#F5F5F7' },
  note: { ...fonts.regular(17, -0.42), lineHeight: 23, color: '#BFBCC9' },
  toast: { position: 'absolute', left: 20, right: 20, backgroundColor: '#F5F2F7', padding: 15, borderRadius: 16, borderCurve: 'continuous' },
  toastLabel: { ...fonts.regular(17, -0.42), lineHeight: 23, color: '#201C32' },
});
