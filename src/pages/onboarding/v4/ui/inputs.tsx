import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { v3MaxScale } from '@/shared/config';
import type { Weekday } from '@/entities/programme';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { TimePicker } from '@/shared/ui/time-picker';
import { Action, Link, aqua, paper, sheet } from '../../v3/ui/question';
import { dayKey, raceGroup, startingSlot, type TimeStep } from '../model/person';
import { Screen, s, type Page } from './frame';

const week: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
function weekday(language: string, day: Weekday, format: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat(language, { weekday: format }).format(new Date(2026, 0, 4 + day));
}
export function timeText(minutes: number) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

export function Schedule({ copy, frame, place, change, go }: Page) {
  const t = useT();
  const language = useLanguage();
  const slot = frame.slot ?? startingSlot(place, frame.id as TimeStep);
  const wake = frame.id === 't_wake';
  return (
    <Screen
      title={copy.title}
      text={copy.text}
      footer={
        <Action
          label={copy.button}
          disabled={!slot.days.length}
          onPress={() => go('set', wake ? undefined : { slot })}
        />
      }
    >
      {!wake && (
        <View style={p.days}>
          {week.map((day) => {
            const on = slot.days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={weekday(language, day, 'long')}
                style={[p.day, on && p.active]}
                onPress={() => {
                  void Haptics.selectionAsync();
                  change({
                    slot: { ...slot, days: week.filter((d) => (d === day ? !on : slot.days.includes(d))) },
                  });
                }}
              >
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} numberOfLines={1} adjustsFontSizeToFit style={[s.note, on && p.dark]}>
                  {weekday(language, day)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <View style={p.picker}>
        <TimePicker
          variant="wheel"
          minutes={slot.minutes}
          onChange={(minutes) => change({ slot: { ...slot, minutes } })}
        />
      </View>
      <Link label={t('start.varies')} onPress={() => go('varies')} />
    </Screen>
  );
}

export function Calendar({ copy, frame, change, go }: Page) {
  const t = useT();
  const language = useLanguage();
  const today = new Date();
  const [month, setMonth] = useState(() => {
    const at = frame.race ? new Date(frame.race + 'T12:00:00') : today;
    return new Date(at.getFullYear(), at.getMonth(), 1);
  });
  const at = (d: number, delta = 0) => new Date(month.getFullYear(), month.getMonth() + delta, d);
  const first = (month.getDay() + 6) % 7;
  const days = at(0, 1).getDate();
  const selected = frame.race;
  const min = dayKey(today);
  const full = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long', year: 'numeric' });
  const prev = dayKey(at(0)) < min;
  return (
    <Screen
      title={copy.title}
      footer={
        <Action
          label={copy.button}
          disabled={!selected || selected < min}
          onPress={() => selected && go(raceGroup(selected))}
        />
      }
    >
      <View style={p.month}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('start.previous')}
          disabled={prev}
          style={[p.day, prev && s.dim]}
          onPress={() => setMonth(at(1, -1))}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} color={aqua} size={24} />
        </Pressable>
        <Text maxFontSizeMultiplier={v3MaxScale.title} numberOfLines={1} adjustsFontSizeToFit style={[s.bold, { flexShrink: 1 }]}>
          {new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric' }).format(month)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('start.following')}
          style={p.day}
          onPress={() => setMonth(at(1, 1))}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} color={aqua} size={24} />
        </Pressable>
      </View>
      <View style={p.grid}>
        {week.map((d) => (
          <Text key={d} maxFontSizeMultiplier={v3MaxScale.chrome} numberOfLines={1} adjustsFontSizeToFit style={[s.note, p.cell]}>
            {weekday(language, d)}
          </Text>
        ))}
        {Array.from({ length: first + days }, (_, i) => {
          if (i < first) return <View key={i} style={p.cell} />;
          const date = at(i + 1 - first);
          const key = dayKey(date);
          const on = key === selected;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={full.format(date)}
              accessibilityState={{ selected: on, disabled: key < min }}
              disabled={key < min}
              style={[p.cell, p.day, on && p.active, key < min && s.dim]}
              onPress={() => change({ race: key })}
            >
              <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[sheet.copy, on && p.dark]}>{date.getDate()}</Text>
            </Pressable>
          );
        })}
      </View>
      {selected && <Text maxFontSizeMultiplier={v3MaxScale.title} style={[s.bold, p.center]}>{full.format(new Date(selected + 'T12:00:00'))}</Text>}
      <Link label={t('start.run_date.none')} onPress={() => go('none', { race: undefined })} />
    </Screen>
  );
}

export function Pain({ copy, frame, go, change }: Page) {
  const [width, setWidth] = useState(0);
  const score = frame.pain ?? 0;
  const choose = (n: number) => {
    const pain = Math.max(0, Math.min(10, Math.round(n)));
    if (pain === frame.pain) return;
    void Haptics.selectionAsync();
    change({ pain });
  };
  const slide = (e: GestureResponderEvent) => {
    if (width > 32) choose((10 * (e.nativeEvent.locationX - 16)) / (width - 32));
  };
  return (
    <Screen
      title={copy.title}
      text={copy.text}
      footer={
        <Action
          label={copy.button}
          onPress={() => go(score < 4 ? 'low' : score < 6 ? 'mid' : 'high', { pain: score })}
        />
      }
    >
      <View style={p.scale}>
        <Text maxFontSizeMultiplier={v3MaxScale.display} style={s.big}>{score}</Text>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={copy.title}
          accessibilityValue={{ min: 0, max: 10, now: score }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => choose(score + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onResponderGrant={slide}
          onResponderMove={slide}
          onResponderTerminationRequest={() => false}
          style={p.rail}
        >
          <View pointerEvents="none" style={p.line}>
            <View style={[p.fill, { width: `${score * 10}%` }]} />
          </View>
          <View pointerEvents="none" style={[p.thumb, { left: (Math.max(0, width - 32) * score) / 10 }]} />
        </View>
        <View style={p.ends}>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={sheet.copy}>{0}</Text>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={sheet.copy}>{10}</Text>
        </View>
      </View>
    </Screen>
  );
}

const p = StyleSheet.create({
  days: { marginTop: 28, flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  day: {
    minWidth: 44,
    minHeight: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#302B40',
  },
  active: { backgroundColor: aqua },
  dark: { color: paper },
  picker: { alignItems: 'center', marginVertical: 18 },
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 3, marginBottom: 16 },
  cell: { width: '14.28%', textAlign: 'center' },
  center: { textAlign: 'center' },
  scale: { marginHorizontal: 12, marginTop: 60 },
  rail: { height: 64, justifyContent: 'center' },
  line: { height: 6, borderRadius: 4, backgroundColor: '#595367', marginHorizontal: 16 },
  fill: { height: 6, borderRadius: 4, backgroundColor: aqua },
  thumb: {
    position: 'absolute',
    top: 16,
    height: 32,
    width: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFF',
    backgroundColor: aqua,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
});
