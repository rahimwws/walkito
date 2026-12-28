import { choices } from './choices';
import { examples } from './examples';
import {
  answers,
  edit,
  forward,
  multiple,
  options,
  start,
  type Answers,
  type Input,
  type Place,
  type Step,
} from './flow';
import { dayKey } from './person';

type Example = Answers & { who: string; raises: number | null };

function input(id: Step, sample: Example, value: Input['value']): Input {
  if (id === 'name') return { value, who: sample.who };
  if (id === 'first_pain') return { value, pain: value === 'mid' ? 4 : value === 'low' ? 2 : 7 };
  if (id === 'try_raises' && value !== 'skip') return { value, raises: sample.raises ?? 8 };
  if (id === 'run_date' && value !== 'none') {
    const date = new Date();
    date.setDate(date.getDate() + (value === 'soon' ? 10 : value === 'mid' ? 41 : 100));
    return { value, race: dayKey(date) };
  }
  return { value };
}

export function example(name: keyof typeof examples): Place {
  const sample: Example = examples[name];
  let place = start(sample.entry);
  for (;;) {
    const id = place.trail[place.index].id;
    place = edit(place, input(id, sample, sample[id] ?? 'next'));
    const to = forward(place);
    if (typeof to === 'string') return place;
    place = to;
  }
}

function find(target: Step): Place | null {
  const seen = new Set<string>();
  function visit(p: Place): Place | null {
    const id = p.trail[p.index].id;
    if (id === target) return p;
    const a = answers(p);
    const key = JSON.stringify([id, a.came, a.sport, a.where, a.job, a.run_goal, a.flat_now]);
    if (seen.has(key)) return null;
    seen.add(key);
    for (const value of options(id, a)) {
      if (value === 'other_reason') continue;
      const to = forward(edit(p, input(id, examples.runner, multiple(id) ? [value] : value)));
      if (typeof to === 'string') continue;
      const result = visit(to);
      if (result) return result;
    }
    return null;
  }
  return visit(start());
}

export function preview(url: string): Place | null {
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const key = params.get('onboardingStep');
  const name = params.get('person');
  const place = name && Object.hasOwn(examples, name) ? example(name as keyof typeof examples) : null;
  if (!key) return place;
  if (!Object.hasOwn(choices, key) || key === 'entry') return null;
  const index = place?.trail.findIndex((f) => f.id === key) ?? -1;
  return place && index > 0 ? { ...place, index } : find(key as Step);
}
