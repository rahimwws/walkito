import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setProfileEmail, useProfileEmail } from '@/entities/profile';
import { loadInFourWeeks } from '@/entities/programme';
import { SignInSheet, type SignInOutcome } from '@/features/sign-in';
import { exerciseCovers, fonts, ROUTINE_STILLS, v3MaxScale } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { useSingleColumn } from '@/shared/lib/single-column';
import { signedInBefore, supabase } from '@/shared/lib/supabase';
import { Action, AnswerRow, Link, aqua, paper, sheet } from '../../v3/ui/question';
import { multiple, options, toggle } from '../model/flow';
import { doseOptions, minuteLabel, minuteOptions, nearRace } from '../model/load';
import { personOf, strengthDays } from '../model/person';
import { label, signInStatus } from '../model/words';
import { Screen, s, type Page } from './frame';

const scenes: Record<string, string> = {
  pain: 'morning',
  flat: 'first_steps',
  feet: 'at_work_standing',
  run: 'pre_run',
  play: 'pre_football',
  gym: 'pre_gym',
  other: 'strength',
  football: 'pre_football',
  tennis: 'pre_tennis',
  basketball: 'basketball',
};

const savedSignIn = (): SignInOutcome | null => signedInBefore() ? 'signed-in' : null;

function SignIn({ title }: { title: string }) {
  const t = useT();
  const focused = useIsFocused();
  const [visible, setVisible] = useState(false);
  const [outcome, setOutcome] = useState(savedSignIn);
  const status = signInStatus(t, outcome, useProfileEmail());
  const announce = useRef(false);
  useEffect(() => {
    const auth = supabase?.auth.onAuthStateChange(() => setOutcome(savedSignIn()));
    return () => auth?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!focused || visible || !announce.current || !status) return;
    announce.current = false;
    AccessibilityInfo.announceForAccessibilityWithOptions(status, { queue: true });
  }, [focused, visible, status]);
  return (
    <>
      {status ? (
        <View style={q.status}>
          <Text numberOfLines={1} maxFontSizeMultiplier={v3MaxScale.button} style={q.statusText}>{status}</Text>
        </View>
      ) : (
        <Link
          label={title}
          onPress={() => {
            track('sign_in_opened', { from: 'intro' });
            setVisible(true);
          }}
        />
      )}
      <SignInSheet
        visible={visible}
        onClose={() => setVisible(false)}
        onSignedIn={({ outcome, email }) => {
          setVisible(false);
          if (outcome !== 'signed-in') return;
          announce.current = true;
          setOutcome(outcome);
          if (email != null) {
            setProfileEmail(email, 'onboarding');
            track('sign_in_completed', { method: 'email', status: 'signed-in' });
          }
        }}
      />
    </>
  );
}

export function Question({ place, frame, a, copy, go, change }: Page) {
  const { id, value } = frame;
  const { height } = useWindowDimensions();
  const singleColumn = useSingleColumn();
  const { top, bottom } = useSafeAreaInsets();
  const tileHeight = Math.max(94, Math.min(154, (height - top - bottom - (height < 720 ? 282 : 297)) / 4));
  const t = useT();
  const language = useLanguage();
  const multi = multiple(id);
  const marked = Array.isArray(value) ? value : [];
  const gallery = id === 'came' || id === 'sport';
  const grid = gallery || id === 'where';
  const list = options(id, a);
  const pick = (x: string) => {
    void Haptics.selectionAsync();
    if (multi && x !== 'other_reason') change({ value: toggle(id, marked, x) });
    else go(x);
  };
  if (id === 'dose' || id === 'minutes') {
    const person = personOf(place);
    const rows = id === 'dose'
      ? doseOptions(person).map((x) => ({
          value: x,
          label: t(`start.dose.${x}`),
          trailing: nearRace(person) ? undefined : loadInFourWeeks(person, strengthDays[x], language),
        }))
      : minuteOptions(person).map((x) => ({ value: x, label: minuteLabel(person, x, t), trailing: undefined }));
    return (
      <Screen title={copy.title} text={copy.text}>
        <View style={s.list}>
          {rows.map((row) => (
            <AnswerRow
              key={row.value}
              label={row.label}
              trailing={singleColumn ? undefined : row.trailing}
              caption={singleColumn ? row.trailing : undefined}
              selected={value === row.value}
              onPress={() => pick(row.value)}
            />
          ))}
        </View>
      </Screen>
    );
  }
  if (id === 'name') {
    const save = () => {
      if (frame.who?.trim()) go('typed');
    };
    return (
      <Screen
        {...copy}
        footer={
          <>
            <Link label={t('start.name.skip')} onPress={() => go('skip', { who: '' })} />
            <Action label={t('start.name.typed')} onPress={save} disabled={!frame.who?.trim()} />
          </>
        }
      >
        <TextInput maxFontSizeMultiplier={v3MaxScale.title}
          style={q.input}
          accessibilityLabel={copy.title}
          onSubmitEditing={save}
          returnKeyType="done"
          autoCapitalize="words"
          maxLength={40}
          value={frame.who ?? ''}
          onChangeText={(who) => change({ who })}
        />
      </Screen>
    );
  }
  return (
    <Screen
      title={copy.title}
      text={copy.text}
      footer={
        multi && (
          <Action
            label={copy.button}
            disabled={!marked.length}
            onPress={() => go(marked, { side: id === 'where' ? (frame.side ?? 'both') : undefined })}
          />
        )
      }
    >
      <View style={grid ? q.grid : s.list}>
        {list.map((x, i) => {
          const title = label(t, id, x);
          const selected = multi ? marked.includes(x) : value === x;
          if (!grid)
            return (
              <AnswerRow
                key={x}
                label={title}
                compact={list.length > 5}
                selected={selected}
                multi={multi}
                onPress={() => pick(x)}
              />
            );
          const off = multi && marked.length >= 3 && !selected && x !== 'other_reason';
          return (
            <Pressable
              key={x}
              accessibilityRole={multi ? 'checkbox' : 'radio'}
              accessibilityLabel={title}
              disabled={off}
              accessibilityState={{ checked: selected, disabled: off }}
              onPress={() => pick(x)}
              style={({ pressed }) => [
                q.tile,
                gallery ? { minHeight: tileHeight } : q.zone,
                (singleColumn || (list.length % 2 === 1 && i === list.length - 1)) && q.wide,
                selected && q.selected,
                (off || pressed) && s.dim,
              ]}
            >
              {gallery && (
                <>
                  <Image
                    accessible={false}
                    source={ROUTINE_STILLS[scenes[x]] ?? exerciseCovers[scenes[x]]}
                    style={q.image}
                  />
                  <View pointerEvents="none" style={q.shade} />
                </>
              )}
              <Text maxFontSizeMultiplier={v3MaxScale.button} style={q.caption}>{title}</Text>
              {selected && (
                <View style={q.mark}>
                  <HugeiconsIcon icon={Tick02Icon} color={paper} size={16} strokeWidth={2.5} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {id === 'where' && (
        <View style={[q.side, singleColumn && q.stack]}>
          {(['left', 'right', 'both'] as const).map((side) => {
            const on = (frame.side ?? 'both') === side;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                key={side}
                onPress={() => change({ side })}
                style={[q.segment, singleColumn && q.full, on && q.active]}
              >
                <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[sheet.copy, on && { color: paper }]}>{t(`start.${side}`)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {id === 'came' && copy.small && <SignIn title={copy.small} />}
    </Screen>
  );
}

const q = StyleSheet.create({
  status: { minHeight: 44, justifyContent: 'center', marginTop: 6 },
  statusText: { ...fonts.regular(17, -0.3), color: '#C9C6D2', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  tile: {
    width: '48.4%',
    backgroundColor: '#302B40',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  wide: { width: '100%' },
  stack: { flexDirection: 'column' },
  full: { flex: 0 },
  image: { position: 'absolute', width: '100%', height: '100%' },
  shade: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'linear-gradient(180deg, transparent 15%, #15121D77 50%, #100E19F5 100%)',
  },
  zone: { minHeight: 56, justifyContent: 'center', paddingRight: 16 },
  caption: { ...fonts.semibold(17, -0.3), color: '#F5F5F7', paddingHorizontal: 9, paddingVertical: 9 },
  selected: { borderColor: aqua },
  mark: { position: 'absolute', top: 6, right: 5, backgroundColor: aqua, borderRadius: 12, padding: 2 },
  side: { flexDirection: 'row', marginTop: 20, backgroundColor: '#302B40', padding: 4, borderRadius: 16 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: 4, borderRadius: 12 },
  active: { backgroundColor: aqua },
  input: {
    ...fonts.medium(23),
    backgroundColor: '#302B40',
    marginTop: 24,
    borderRadius: 15,
    padding: 16,
    color: '#F5F5F7',
  },
});
