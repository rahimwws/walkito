import Notification01Icon from '@hugeicons/core-free-icons/Notification01Icon';
import SunriseIcon from '@hugeicons/core-free-icons/SunriseIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestNotificationAccess, wakeLabel } from '@/entities/notifications';
import { fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { SETTLE_EASING } from '@/shared/lib/motion';
import { TimePicker } from '@/shared/ui/time-picker';

import { wakeOf } from '../../../model/story';
import { NOTIFY_TOAST_MS, queueNotifyToast, takeNotifyToast, type NotifyToast } from '../../model/notify-toast';
import { V3_QUESTIONS } from '../../model/questions';
import { daysOf, minutesOf, RHYTHM_DAYS, RHYTHM_MINUTES, weeklyMinutes } from '../../model/rhythm';
import { Action, aqua, Link, Question, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { PreferencePhoto } from './preference-photo';

const rise = FadeInDown.withInitialValues({ transform: [{ translateY: 14 }] }).duration(220).easing(SETTLE_EASING);

export function WakeStep(page: V3StepProps) {
  const t = useT();
  const minutes = wakeOf(page.answers);
  const time = wakeLabel(minutes, useLanguage());
  return (
    <Question page={page} title={t('v3.intake.wake')} contentStyle={s.wake}
      footer={<Action label={t('v3.wake.cta')} onPress={() => page.next({ wake: String(minutes) })} />}>
      <View style={s.picker}>
        <TimePicker minutes={minutes} onChange={(value) => page.setAnswer(String(value))} variant="wheel" />
      </View>
      <View style={s.wakeLabel}>
        <HugeiconsIcon icon={SunriseIcon} size={23} color="#B9BBBD" />
        <Text style={[s.copy, s.time]}>{t('planHabit.wake', { time })}</Text>
      </View>
    </Question>
  );
}

export function NotifyStep(page: V3StepProps) {
  const t = useT();
  const time = wakeLabel(wakeOf(page.answers), useLanguage());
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
    <PreferencePhoto page={page}>
      <View style={s.space} />
      <Text accessibilityRole="header" style={s.nudge}>
        {t('v3.notify.title', { time: time.replace(/\s/g, '\u00A0') }).replace(/[\[\]]/g, '')}
      </Text>
      <Text style={[s.copy, s.consent]}>{t('planHabit.consent')}</Text>
      <View style={s.preview} accessible>
        <View style={s.bell}>
          <HugeiconsIcon icon={Notification01Icon} size={24} color={aqua} />
        </View>
        <View style={sheet.fill}>
          <View style={s.previewTop}>
            <Text style={s.app}>{t('onboarding.notify.bannerApp')}</Text>
            <Text style={s.previewTime}>{time}</Text>
          </View>
          <Text style={s.message}>{t('planHabit.message')}</Text>
        </View>
      </View>
      <WhiteAction label={t(asking ? 'onboarding.notify.opening' : 'v3.notify.cta')} disabled={asking || page.busy} onPress={request} />
      <View style={s.decline}>
        <Link label={t('v3.notify.notNow')} disabled={asking || page.busy} onPress={() => {
          if (pending.current) return;
          pending.current = true;
          page.next({ notify: 'no' });
        }} />
      </View>
    </PreferencePhoto>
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
      <Text style={s.copy}>{heading}</Text>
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
        footer={<Action label={t('v3.rhythm.cta')} onPress={() => page.next()} />}>
        <PreferenceGroup field="planDays" choice={days} setAnswer={page.setAnswer} />
        <PreferenceGroup field="planMinutes" choice={minutes} setAnswer={page.setAnswer} />
        <View style={s.summary}>
          <Animated.Text key={total} entering={reduced ? undefined : rise} accessibilityLiveRegion="polite" style={s.total}>
            {t('planHabit.weekly', { minutes: total })}
          </Animated.Text>
          <Text style={[s.copy, s.note]}>{t('planHabit.preference')}</Text>
        </View>
      </Question>
      <PermissionFeedback />
    </View>
  );
}

const s = StyleSheet.create({
  copy: { ...fonts.regular(17, -0.42), lineHeight: 24, color: '#FFF' },
  wake: { marginTop: 44, gap: 40 },
  picker: { minHeight: 230, justifyContent: 'center', alignItems: 'center' },
  wakeLabel: { flexDirection: 'row', gap: 10, justifyContent: 'center', alignItems: 'center' },
  time: { color: '#B9BBBD', flexShrink: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  space: { flex: 1, minHeight: 24 },
  nudge: { ...fonts.display(39, -1.9), lineHeight: 42, color: '#FFF', maxWidth: 280 },
  consent: { marginTop: 10 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, marginTop: 16, marginBottom: 18, backgroundColor: '#FFFFFFEA', borderRadius: 22, borderCurve: 'continuous' },
  bell: { width: 42, height: 42, borderRadius: 12, borderCurve: 'continuous', backgroundColor: '#1B1E20', alignItems: 'center', justifyContent: 'center' },
  previewTop: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 10 },
  app: { ...fonts.semibold(17, -0.42), lineHeight: 23, color: '#1A1B1D' },
  previewTime: { ...fonts.regular(14, -0.42), color: '#565859', fontVariant: ['tabular-nums'] },
  message: { ...fonts.regular(15, -0.42), lineHeight: 21, marginTop: 2, color: '#1A1B1D' },
  decline: { marginTop: 8 },
  groups: { marginTop: 26, gap: 0 },
  segments: { flexDirection: 'row', padding: 5, gap: 5, borderRadius: 50, backgroundColor: '#303234', marginTop: 12, marginBottom: 34 },
  segment: { minHeight: 49, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  selected: { backgroundColor: aqua },
  pressed: { opacity: 0.76 },
  number: { ...fonts.regular(19, -0.42), color: '#FFF' },
  dark: { color: '#101A18' },
  summary: { borderTopWidth: 1, borderTopColor: '#FFFFFF2A', paddingVertical: 16, gap: 4 },
  total: { ...fonts.display(34, -1.9), lineHeight: 36, color: '#FFF' },
  note: { color: '#B9BBBD' },
  toast: { position: 'absolute', left: 20, right: 20, backgroundColor: '#FCFCFA', padding: 15, borderRadius: 16, borderCurve: 'continuous' },
  toastLabel: { ...fonts.regular(17, -0.42), lineHeight: 23, color: '#191A1C' },
});
