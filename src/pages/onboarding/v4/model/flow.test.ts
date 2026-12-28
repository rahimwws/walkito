import { expect, test } from 'bun:test';
import { protectedFeet } from '@/entities/programme';
import { translatorFor } from '@/shared/lib/i18n';
import { choices } from './choices';
import { example, preview } from './dev';
import {
  answers,
  back,
  edit,
  forward,
  multiple,
  options,
  remaining,
  start,
  toggle,
  type Place,
  type Step,
} from './flow';
import { paths } from './paths.test-data';
import { personOf, raceGroup, startingSlot } from './person';
import { words } from './words';

for (const name of Object.keys(paths) as (keyof typeof paths)[]) {
  test(`${name}: exact route through proof`, () => {
    const place = example(name);
    expect([...place.trail.map((f) => f.id), forward(place)]).toEqual([...paths[name]]);
    expect(personOf(place).name).toBeTruthy();
  });
}

test('every screen has a route from a normal install', () => {
  for (const id of Object.keys(choices).slice(1) as Step[]) {
    const p = preview(`walkito.dev://?onboardingStep=${id}`);
    expect(p?.trail[p.index].id).toBe(id);
  }
});

test('500 seeded walks terminate; the longest remaining route shrinks on every tap', () => {
  let seed = 839;
  function choose<T>(xs: T[]): T {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return xs[Math.floor((seed / 4294967296) * xs.length)];
  }
  for (let i = 0; i < 500; i++) {
    let p = start();
    let left = Infinity;
    for (;;) {
      const id = p.trail[p.index].id;
      const a = answers(p);
      const count = remaining(id, a);
      expect(count).toBeLessThan(left);
      left = count;
      const allowed = options(id, a);
      const value = choose(allowed);
      const picks = multiple(id) ? toggle(id, [choose(allowed)], value) : [];
      const given = edit(p, { value: multiple(id) ? (picks.length ? picks : [value]) : value });
      const to = forward(given);
      if (typeof to === 'string') {
        const person = personOf(given);
        const stopped = person.safety.some((x) => !['none', 'numb'].includes(x)) && !person.doctorChecked;
        expect(to).toBe(stopped ? 'home_stop' : 'pay');
        break;
      }
      p = to;
    }
  }
});

test('a danger sign never reaches the price without explicit clearance', () => {
  const safety = preview('walkito.dev://?person=woman40&onboardingStep=safety')!;
  for (const flag of ['calf', 'pop', 'diabetes', 'fall']) {
    const p = forward(edit(safety, { value: ['numb', flag] })) as Place;
    expect(p.trail[p.index].id).toBe('doctor');
    expect(forward(edit(p, { value: 'ok' }))).toBe('home_stop');
    expect(personOf(p).reminders).toBeFalse();
    expect(personOf(edit(p, { value: 'cleared' })).doctorChecked).toBeTrue();
  }
});

test('back preserves marks and an edit discards the dependent answers, including exact values', () => {
  const p = preview('walkito.dev://?person=runner&onboardingStep=hurts')!;
  const again = back(forward(p) as Place);
  expect(answers(again).hurts).toBe('no');
  expect(again.trail).toEqual(p.trail);
  const sore = forward(edit(again, { value: 'yes' })) as Place;
  expect(sore.trail.at(-1)?.id).toBe('where');
  expect(personOf(sore).raises).toBeNull();
  expect(personOf(sore).name).toBe('');
  expect(personOf(sore).sportAt).toBeNull();
  const fromLink = preview('walkito.dev://?person=football&onboardingStep=sprain')!;
  expect(forward(edit(fromLink, { value: 'other_reason' }))).toEqual(start());
});

test('wake starts an hour before early sport or work, otherwise at 07:00', () => {
  for (const [person, step] of [['runner_sore', 't_run'], ['on_feet', 't_shift']]) {
    const p = preview(`walkito.dev://?person=${person}&onboardingStep=${step}`)!;
    for (const [minutes, expected] of [[420, 360], [390, 330], [1140, 420], ['varies', 420]] as const) {
      const activity = minutes === 'varies'
        ? edit(p, { value: 'varies' })
        : edit(p, { value: 'set', slot: { days: [2, 4, 6], minutes } });
      const wake = forward(activity) as Place;
      expect(wake.trail[wake.index].id).toBe('t_wake');
      expect(startingSlot(wake, 't_wake').minutes).toBe(expected);
      expect(personOf(edit(wake, { value: 'set' })).wakeAt).toBe(expected);
    }
  }
});

test('changing a run after Back updates the suggestion but keeps a chosen wake time', () => {
  const wake = preview('walkito.dev://?person=runner_sore&onboardingStep=t_wake')!;
  const earlierRun = (p: Place) => forward(edit(back(p), { slot: { days: [2, 4, 6], minutes: 390 } })) as Place;
  expect(personOf(earlierRun(wake)).wakeAt).toBe(330);
  const chosen = edit(wake, { slot: { ...startingSlot(wake, 't_wake'), minutes: 315 } });
  const again = earlierRun(chosen);
  expect(again.trail[again.index].slot?.minutes).toBe(315);
  expect(personOf(again).wakeAt).toBe(315);
});

test('the exact time, count, first pain, opt-ins and limits survive saving', () => {
  const p: Place = JSON.parse(JSON.stringify(example('runner')));
  expect(personOf(p)).toMatchObject({
    raises: 14,
    sportAt: { days: [2, 4, 6], minutes: 420 },
    reminders: true,
    offers: false,
  });
  expect(personOf(example('runner_sore'))).toMatchObject({ firstPain: 4, wakeAt: 360, offers: true });
  expect(toggle('where', ['heel', 'arch', 'ball'], 'calf')).toHaveLength(3);
  expect(toggle('safety', ['calf'], 'none')).toEqual(['none']);
  expect(toggle('kit', ['none'], 'ball')).toEqual(['ball']);
  expect(raceGroup('2027-02-07', new Date(2026, 11, 28))).toBe('mid');
});

test('stop for pain on any move immediately makes the programme softer', () => {
  for (const id of ['try_raises', 'try_stretch', 'try_seated', 'try_toe', 'try_shoes'] as Step[]) {
    const p = preview(`walkito.dev://?onboardingStep=${id}`)!;
    const to = forward(edit(p, { value: 'hurt' })) as Place;
    expect(to.trail[to.index].id).toBe('v_softer');
    expect(personOf(to).felt).toBe('worse');
  }
  const safety = preview('walkito.dev://?person=woman40&onboardingStep=safety')!;
  for (const flag of ['numb', 'diabetes', 'none', 'fall']) {
    let p = forward(edit(safety, { value: [flag] })) as Place;
    if (p.trail[p.index].id === 'doctor') p = forward(edit(p, { value: 'cleared' })) as Place;
    const stretch = forward(edit(p, { value: 'next' })) as Place;
    const softer = forward(edit(stretch, { value: 'hurt' })) as Place;
    expect(softer.trail[softer.index].id).toBe('v_softer');
    for (const lang of ['ru', 'en'] as const) {
      const t = translatorFor(lang);
      const text = words('v_softer', answers(softer), t, '').text;
      expect(text).toBe(t(protectedFeet(personOf(softer)) ? 'start.v_softer.0.text' : 'start.v_softer.text'));
    }
  }
});
