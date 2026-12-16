import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';

import { COUNT_IN_FROM, countInAt } from '../../model/count-in';
import { playCountInCue } from '../../model/count-in-sound';

export function useLeadIn(from: number | null, sound: boolean, end: () => void, canPlay: () => boolean) {
  const [display, setDisplay] = useState({ from, value: COUNT_IN_FROM });
  const latest = useRef({ from, sound, end });
  latest.current = { from, sound, end };
  const ended = useRef<number | null>(null);
  const finish = useCallback(() => {
    const current = latest.current;
    if (!canPlay() || current.from == null || ended.current === current.from) return;
    ended.current = current.from;
    if (current.sound) playCountInCue('go');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    current.end();
  }, [canPlay]);
  useEffect(() => {
    if (from == null) return;
    let previous = 0;
    const tick = () => {
      if (!canPlay() || from !== latest.current.from || ended.current === from) return;
      const value = countInAt(Date.now() - from);
      if (value === 0) return finish();
      if (value === previous) return;
      previous = value;
      if (latest.current.sound) playCountInCue('tick');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      setDisplay({ from, value });
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [finish, from, canPlay]);
  return { value: display.from === from ? display.value : COUNT_IN_FROM, finish };
}
