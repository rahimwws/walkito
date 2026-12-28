import { programmeSteps, protectedFeet, type Programme } from '@/entities/programme';

export function programmeArt({ person, free }: Programme, session: Programme['free'] | 'seated', now: number) {
  if (session === 'seated') {
    const steps = programmeSteps({ ...person, felt: 'worse' }, free.id, now);
    return { movement: steps[0].exerciseId };
  }
  const { id, steps } = session;
  const first = steps[0].exerciseId;
  const relief = person.where.length > 0 && (id === 'first_steps' || id === 'flare');
  const gentle = (first === 'sole_massage' || first === 'foot_roll')
    && (person.felt === 'worse' || protectedFeet(person) || (id !== 'after_shift' && id !== 'flare'));
  if (id === 'aching' || relief || gentle || first === 'heel_raise_seated') {
    return { movement: first };
  }
  return { scene: id };
}
