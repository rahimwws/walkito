import { expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { acknowledgeDoctorCheck, getIntake, resetIntake, saveIntake, type Intake } from './intake';

test('a doctor check is stored with this intake without erasing its safety answers', () => {
  const saved = getIntake();
  const report: Intake = {
    safety: ['calf', 'numb'], completedAt: 123, pain: ['heel'], side: null, sport: null, runner: null,
    goal: null, challenge: null, load: null, sessionsPerWeek: null, sex: null, age: null,
    weightKg: null, shoe: null, watch: null,
  };
  try {
    saveIntake(report);
    acknowledgeDoctorCheck();
    const checked = { ...report, doctorChecked: true };
    expect(getIntake()).toEqual(checked);
    expect(JSON.parse(kv.getString('profile/intake')!)).toEqual(checked);
    saveIntake({ ...report, completedAt: 456 });
    expect(getIntake()?.doctorChecked).toBeUndefined();
    resetIntake();
    expect(kv.getString('profile/intake')).toBeUndefined();
  } finally {
    if (saved) saveIntake(saved);
    else resetIntake();
  }
});
