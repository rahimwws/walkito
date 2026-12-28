import type { Person } from '@/entities/programme';
import { outcomeOf } from '../../v3/model/outcome';

export function legacyOutcome(p: Person) {
  const runner = p.came === 'run' || p.sport === 'run';
  const work = p.came === 'feet' || p.job != null;
  const slot = p.anyAt ?? p.sportAt ?? p.shiftAt;
  const n = slot && slot !== 'varies' ? slot.days.length : 5;
  const goal = runner ? 'runs' : work ? 'shift' : p.firstPain != null ? 'mornings' : 'walk';
  const out = outcomeOf({
    name: p.name,
    role: runner ? 'running' : work ? 'feet' : 'walking',
    goals: [goal],
    goal,
    pain: p.where.length ? [...p.where] : ['none'],
    safety: [...p.safety],
    tried: [...p.tried],
    planMinutes: p.minutes === 2 ? 'min3' : p.minutes === 10 ? 'min10' : 'min5',
    planDays: n <= 3 ? 'days3' : n <= 5 ? 'days5' : 'days7',
    ...(p.side && { side: p.side }),
    ...(p.long && { duration: p.long === 'more' ? 'longer' : p.long }),
    ...(p.firstPain != null && { morningPain: String(p.firstPain) }),
    ...(p.toe && { toe: p.toe }),
    ...(typeof p.wakeAt === 'number' && { wake: String(p.wakeAt) }),
    ...(p.kit && { equipment: p.kit.length ? [...p.kit] : ['none'] }),
    ...(p.felt || p.toe || p.raises != null ? { firstMove: 'done' } : {}),
  });
  if (p.felt === 'worse' || (p.firstPain ?? 0) >= 6 || p.safety.includes('numb')) out.settings.seatedStart = true;
  if (p.sport && !runner) out.intake.sport = p.sport;
  return { ...out, intake: { ...out.intake, v: p.v, doctorChecked: p.doctorChecked } };
}
