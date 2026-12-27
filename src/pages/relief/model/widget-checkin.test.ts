import { expect, test } from 'bun:test';

import {
  allLogs, checkInOn, logPain, painEntriesOn, programState, setProgramState, startProgram,
} from '@/entities/program';
import { kv } from '@/shared/lib/storage';

import { recordWidgetFine } from './widget-checkin';

test('fine logs zero once with the right question, never replacing an intake score or an answer', () => {
  const state = programState();
  const logs = allLogs() as Record<number, unknown>;
  const before = { ...logs };
  const saved = kv.getString('program/logs');
  const at = (day: number, hour = 8) => new Date(2026, 11, day, hour).getTime();
  try {
    for (const day of Object.keys(logs)) delete logs[Number(day)];
    startProgram({ planLength: 84, focus: 'foot', progressionOffset: 0 }, at(1));
    const intake = { completedAt: at(1), pain: ['heel'], morningPain: 4 };
    expect(recordWidgetFine(intake, at(1))).toBe(false);
    expect(recordWidgetFine(intake, at(2))).toBe(true);
    expect(recordWidgetFine(intake, at(2, 19))).toBe(false);
    expect(painEntriesOn(2)).toHaveLength(1);
    expect(checkInOn(2)).toMatchObject({ score: 0, question: 'firstSteps', at: at(2) });
    expect(recordWidgetFine(intake, at(3, 19))).toBe(true);
    expect(checkInOn(3)).toMatchObject({ score: 0, question: 'day' });
    logPain(4, 6, ['heel'], at(4));
    expect(recordWidgetFine(intake, at(4, 9))).toBe(false);
    expect(checkInOn(4)).toMatchObject({ score: 6, zones: ['heel'] });
  } finally {
    for (const day of Object.keys(logs)) delete logs[Number(day)];
    Object.assign(logs, before);
    setProgramState(state);
    if (saved == null) kv.remove('program/logs');
    else kv.set('program/logs', saved);
  }
});
