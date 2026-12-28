import { programmeSteps, type Programme } from '@/entities/programme';

export function freeSteps(programme: Programme, seated: boolean, now: number) {
  return seated
    ? programmeSteps({ ...programme.person, felt: 'worse' }, programme.free.id, now)
    : programme.free.steps;
}
