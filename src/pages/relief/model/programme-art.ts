import { programmeSteps, type Programme } from '@/entities/programme';

export function programmeArt({ person, free }: Programme, session: Programme['free'] | 'seated', now: number) {
  if (session === 'seated') {
    const steps = programmeSteps({ ...person, felt: 'worse' }, free.id, now);
    return { movement: steps[0].exerciseId };
  }
  return session.id === 'aching' ? { movement: session.steps[0].exerciseId } : { scene: session.id };
}
