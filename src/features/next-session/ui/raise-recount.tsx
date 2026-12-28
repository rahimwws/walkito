import Add01Icon from '@hugeicons/core-free-icons/Add01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import LockKeyIcon from '@hugeicons/core-free-icons/LockKeyIcon';
import MinusSignIcon from '@hugeicons/core-free-icons/MinusSignIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  AppState, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLogsVersion } from '@/entities/program';
import { atDay, getPerson, recordRecount, usePerson, useRecounts, type Person } from '@/entities/programme';
import { askForPlans, purchases, useEntitled } from '@/entities/purchase';
import { useFeelings } from '@/entities/relief';
import { colors, COVER_PAPER, derive, exerciseCovers, fonts, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { ExerciseGuide, guideFor } from '@/shared/ui/exercise-guide';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { CircleButton, sheet, tones, Wash } from '@/shared/ui/workout';

import { recountStatus } from '../model/recount';

type Result = { before: number; after: number; due: number };

export function RaiseRecount({ home = false }: { home?: boolean }) {
  const person = usePerson();
  return person?.raises != null ? <Recount person={person} home={home} /> : null;
}

function Recount({ person, home }: { person: Person; home: boolean }) {
  const t = useT();
  const language = useLanguage();
  const data = useRecounts();
  const entitled = useEntitled();
  const focused = useIsFocused();
  useLogsVersion();
  useFeelings();
  const [, tick] = useState(0);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    if (!focused) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      if (AppState.currentState === 'background') return;
      tick(n => n + 1);
      const now = Date.now();
      timer = setTimeout(update, atDay(now, 1) - now);
    };
    update();
    const sub = AppState.addEventListener('change', update);
    return () => { clearTimeout(timer); sub.remove(); };
  }, [focused]);
  const status = recountStatus(person, entitled, Date.now(), data);
  if (!status) return null;
  const { previous, value, action } = status;
  const date = (at: number) => t('progress.recount.date', {
    date: new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(at),
  });
  const start = () => {
    if (action === 'unlock') return askForPlans('test');
    if (action === 'count') setOpen(true);
  };
  const close = () => { setOpen(false); setResult(null); };
  const later = () => { recordRecount('later'); close(); };
  const save = (answer: number | 'hurt') => {
    const now = Date.now();
    const current = getPerson();
    if (!current || recountStatus(current, purchases.entitled(), now)?.action !== 'count') return close();
    Keyboard.dismiss();
    recordRecount(answer, now);
    if (answer === 'hurt') return close();
    setResult({ before: value, after: answer, due: atDay(now, 28) });
  };
  return <>
    {home ? status.prompt && (
      <View style={s.prompt}>
        <Pressable accessibilityRole="button" style={({ pressed }) => [s.ask, pressed && sheet.press]} onPress={start}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{t('progress.recount.ask')}</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={tones.ink} />
        </Pressable>
        <CircleButton icon={Cancel01Icon} label={t('start.push.no')} onPress={later} clear />
      </View>
    ) : (
      <ReplayMask style={s.card}>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.label}>{t('progress.recount.title')}</Text>
        <View style={s.summary}>
          <View style={s.values} accessible accessibilityLabel={previous == null ? String(value)
            : t('progress.recount.comparison', { before: previous, after: value })}>
            {previous != null && <>
              <Text maxFontSizeMultiplier={v3MaxScale.display} style={[s.number, s.previous]}>{previous}</Text>
              <HugeiconsIcon icon={ArrowRight02Icon} color={tones.muted} size={26} />
            </>}
            <Text maxFontSizeMultiplier={v3MaxScale.display} style={s.number}>{value}</Text>
          </View>
          {action === 'wait' || action === 'hold' ? (
            <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.muted}>{action === 'wait' ? date(status.due) : t('progress.recount.wait')}</Text>
          ) : (
            <Pressable accessibilityRole="button" style={({ pressed }) => [s.count, pressed && sheet.press]} onPress={start}>
              {action === 'unlock' && <HugeiconsIcon icon={LockKeyIcon} size={18} color={colors.bg} />}
              <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.buttonText}>{t('progress.recount.count')}</Text>
            </Pressable>
          )}
        </View>
      </ReplayMask>
    )}
    {open && (result || action === 'count') && (
      <Modal animationType="slide" onRequestClose={close}>
        <ReplayMask style={s.full}>
          <Wash />
          {result ? <RecountResult result={result} date={date(result.due)} close={close} />
            : <Counter person={person} save={save} later={later} />}
        </ReplayMask>
      </Modal>
    )}
  </>;
}

function Counter({ person, save, later }: { person: Person; save: (answer: number | 'hurt') => void; later: () => void }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, 540) - 32;
  const h = Math.min(w * 0.75, height * 0.3);
  const guide = guideFor('retest_calf_raise');
  const [digits, setDigits] = useState('');
  const adjust = (delta: number) => {
    void Haptics.selectionAsync();
    setDigits(v => String(Math.max(0, Math.min(999, Number(v) + delta))));
  };
  return (
    <KeyboardAvoidingView style={s.full} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[s.content, { paddingTop: top + 4 }]} keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
        <Pressable accessibilityRole="button" style={({ pressed }) => [s.later, pressed && sheet.press]} onPress={later}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.muted}>{t('start.push.no')}</Text>
        </Pressable>
        <View style={s.art}>
          {guide ? <ExerciseGuide id="retest_calf_raise" guide={guide} width={w} height={h} playing side={person.side} />
            : <Image source={exerciseCovers.retest_calf_raise} resizeMode="contain" style={{ width: w, height: h }} />}
        </View>
        <Text maxFontSizeMultiplier={v3MaxScale.title} accessibilityRole="header" style={s.title}>{t('start.try_raises.title')}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.hint}>{t('start.try_raises.text')}</Text>
        <View style={s.counter}>
          <CircleButton icon={MinusSignIcon} label={t('start.less')} onPress={() => adjust(-1)} />
          <TextInput maxFontSizeMultiplier={v3MaxScale.display} accessibilityLabel={t('start.count')} value={digits} placeholder={String(0)} placeholderTextColor={tones.muted}
            keyboardType="number-pad" selectTextOnFocus
            maxLength={3} onChangeText={v => setDigits(v.replace(/\D/g, ''))} style={[s.big, s.input]} />
          <CircleButton icon={Add01Icon} label={t('start.more')} onPress={() => adjust(1)} />
        </View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: Math.max(bottom, 12) }]}>
        <Pressable style={({ pressed }) => [s.hurt, pressed && sheet.press]} accessibilityRole="button" onPress={() => save('hurt')}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{t('start.hurt')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={({ pressed }) => [sheet.button, (pressed || !digits) && sheet.press]}
          disabled={!digits} onPress={() => save(Number(digits))}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.buttonText}>{t('common.done')}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function RecountResult({ result, date, close }: { result: Result; date: string; close: () => void }) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const { before, after } = result;
  return <>
    <ScrollView contentContainerStyle={[s.content, s.result, { paddingTop: top + 16 }]}>
      <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.label} accessibilityRole="header">{t('progress.recount.title')}</Text>
      <Text maxFontSizeMultiplier={v3MaxScale.display} style={s.big}>{after}</Text>
      {after >= before && <>
        <View style={s.ruler}>
          <View style={s.range} />
          <View style={[s.pointer, { left: `${Math.min(99, after / 30 * 100)}%` }]} />
        </View>
        <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[sheet.muted, s.rangeLabel]}>{t('start.range')}</Text>
        <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.title}>{t('progress.recount.comparison', { before, after })}</Text>
      </>}
      <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.hint}>{date}</Text>
    </ScrollView>
    <View style={[s.footer, { paddingBottom: Math.max(bottom, 12) }]}>
      <Pressable accessibilityRole="button" style={({ pressed }) => [sheet.button, pressed && sheet.press]} onPress={close}>
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={sheet.buttonText}>{t('common.done')}</Text>
      </Pressable>
    </View>
  </>;
}

const s = StyleSheet.create({
  full: { flex: 1 },
  card: { marginHorizontal: 16, marginTop: 12, padding: 16, gap: 10, backgroundColor: tones.glass,
    borderRadius: 18, borderCurve: 'continuous' },
  label: { ...fonts.semibold(17, -0.35), color: tones.ink, flexShrink: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  values: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  number: { ...fonts.display(36, -1.2), fontVariant: ['tabular-nums'], color: tones.ink },
  previous: { color: tones.muted },
  count: { minHeight: 44, paddingHorizontal: 18, paddingVertical: 8, gap: 8, flexDirection: 'row', alignItems: 'center',
    borderRadius: 24, backgroundColor: tones.ink, borderCurve: 'continuous' },
  prompt: { flexDirection: 'row', alignItems: 'center', paddingLeft: 4, marginTop: 8 },
  ask: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingVertical: 8 },
  content: { flexGrow: 1, width: '100%', alignSelf: 'center', maxWidth: 540, paddingHorizontal: 16, paddingBottom: 12 },
  later: { minHeight: 44, alignSelf: 'flex-end', justifyContent: 'center' },
  art: { borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden', alignSelf: 'center', backgroundColor: COVER_PAPER },
  title: { ...fonts.display(26, -0.85), color: tones.ink, marginTop: 18, textAlign: 'center' },
  hint: { ...fonts.regular(18, -0.4), lineHeight: 24, color: tones.muted, marginTop: 10, textAlign: 'center' },
  counter: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, flexGrow: 1, marginTop: 12 },
  big: { ...fonts.display(64, -2), color: tones.ink, fontVariant: ['tabular-nums'], textAlign: 'center' },
  input: { flex: 1, minWidth: 0, padding: 0 },
  footer: { paddingHorizontal: 16, width: '100%', maxWidth: 540, alignSelf: 'center', gap: 6 },
  hurt: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  result: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 12 },
  ruler: { width: '100%', height: 8, borderRadius: 6, backgroundColor: derive(colors.text2, hex => `${hex}55`), marginVertical: 6 },
  range: { height: 8, width: '10%', left: '70%', backgroundColor: colors.accent },
  pointer: { position: 'absolute', height: 26, width: 4, top: -9, borderRadius: 2, backgroundColor: tones.ink },
  rangeLabel: { alignSelf: 'flex-end' },
});
