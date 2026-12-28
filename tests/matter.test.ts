import { expect, test } from 'bun:test';
import { programmeCopy, programmeFor, programmeSteps } from '@/entities/programme';
import { basePerson, profiles } from './programme-people';
import type { Person } from '@/entities/programme';

const start = new Date(2026, 11, 28, 14).getTime();
const shape = (p: Person) => {
  const plan = programmeFor(p);
  const copy = programmeCopy(plan, 'ru', start);
  expect(copy.why.length).toBeGreaterThanOrEqual(2);
  expect(copy.why.length).toBeLessThanOrEqual(5);
  return JSON.stringify([plan.sessions, plan.sessions.map(s => programmeSteps(p, s.id, start)), plan.tiles, copy]);
};
const options: Record<string, unknown[]> = {
  long: ['weeks', 'months', 'year', 'more'], felt: ['easier', 'same', 'worse'], hurtsWhen: ['first_steps', 'long_day', 'sport', 'always'],
  firstPain: [1, 5, 8], minutes: [2, 5, 10], shiftHours: ['h5', 'h8', 'h12'], evening: ['foot', 'calves', 'swell', 'fine'], job: ['cafe', 'shop', 'hospital', 'site', 'home'],
  flatNow: ['ache', 'roll', 'tired', 'nothing'], toe: ['yes', 'little', 'no'], sprain: ['no', 'once', 'often'], gymGoal: ['calves', 'squat', 'steady'],
  runGoal: ['5k', '10k', 'half', 'back', 'fun'], raceDate: [null, '2027-01-10', '2027-02-07', '2027-06-01'], strengthDays: [1, 2, 3], raises: [null, 5, 15, 25], side: ['left', 'right', 'both'],
};
const kits: Record<string, Person['kit'][]> = { step: [[], ['step']], ball: [[], ['ball']], band: [[], ['band']] };
const trieds = [[], ['insoles'], ['stretching'], ['shoes'], ['rest'], ['physio']];
const asked: Record<string, string[]> = {
  runner: ['runGoal', 'raceDate', 'raises', 'strengthDays', 'kit:step'],
  runner_sore: ['runGoal', 'raceDate', 'side', 'firstPain', 'long', 'felt', 'minutes', 'kit:ball', 'kit:step'],
  football: ['sprain', 'raises', 'strengthDays', 'kit:step'], tennis: ['sprain', 'raises', 'strengthDays', 'kit:step'], basketball: ['sprain', 'raises', 'strengthDays', 'kit:step'],
  gym: ['gymGoal', 'raises', 'strengthDays'],
  woman40: ['side', 'firstPain', 'long', 'tried', 'felt', 'minutes', 'kit:ball', 'kit:step'],
  on_feet: ['job', 'shiftHours', 'evening', 'side', 'firstPain', 'long', 'tried', 'felt', 'minutes', 'kit:ball'],
  flat_no_pain: ['flatNow', 'toe', 'minutes', 'kit:step', 'kit:band'],
};
function sameByDesign(person: Person, key: string, left: unknown, right: unknown) {
  if (key === 'job') return left !== 'home' && right !== 'home';
  if (key === 'minutes') return (person.came === 'flat' || person.came === 'other') && left === 2 && right === 5;
  if (key === 'kit:band') return person.flatNow === 'nothing';
  if (key === 'kit:step') return person.came === 'other' && person.minutes === 5;
  if (key === 'kit:ball') return (person.firstPain ?? 0) >= 6;
  return person.job === 'cafe' && key === 'felt' && left === 'easier' && right === 'same';
}

const line = (id: string, person: Person, keys: string[]) => {
  for (const key of keys) {
    const values = key === 'tried' ? trieds.map(v => ({ tried: v })) : key.startsWith('kit:') ? kits[key.slice(4)].map(v => ({ kit: v })) : options[key].map(v => ({ [key]: v }));
    const shapes = values.map(v => shape({ ...person, ...v }));
    for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) {
      const label = `${id}: ${JSON.stringify(values[i])} vs ${JSON.stringify(values[j])}`;
      expect(shapes[i] === shapes[j], label).toBe(sameByDesign(person, key, options[key]?.[i], options[key]?.[j]));
    }
  }
};
test('changing one answer changes the programme or its explanation except for equivalent choices', () => {
  for (const x of profiles) line(x.id, x.person, asked[x.id]);
  const b = basePerson;
  line('feet_nopain', { ...b, came: 'feet', job: 'shop', shiftHours: 'h8', evening: 'fine', shiftAt: { days: [1,2,3,4,5], minutes: 780 }, minutes: 5 }, ['job', 'shiftHours', 'evening', 'minutes']);
  line('feet_home', { ...b, came: 'feet', job: 'home', evening: 'fine', anyAt: { days: [1,3,5], minutes: 1200 }, minutes: 5 }, ['evening', 'minutes']);
  line('achilles', { ...b, came: 'pain', where: ['achilles'], side: 'left', hurtsWhen: 'always', long: 'year', felt: 'same', safety: ['none'], wakeAt: 420, minutes: 5 }, ['side', 'long', 'tried', 'felt', 'minutes', 'hurtsWhen']);
  line('other', { ...b, came: 'other', toe: 'no', anyAt: { days: [1,3,5], minutes: 1200 }, minutes: 5, kit: [] }, ['toe', 'minutes', 'kit:step']);
  line('strong_pain', { ...b, came: 'pain', where: ['heel'], side: 'left', firstPain: 8, long: 'year', felt: 'easier', safety: ['none'], wakeAt: 420, minutes: 5, kit: ['ball'], hurtsWhen: 'first_steps' }, ['side', 'long', 'tried', 'felt', 'minutes', 'kit:ball', 'hurtsWhen']);
});
