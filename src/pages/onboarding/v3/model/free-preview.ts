import { reliefIdsFor, type LegZone } from '@/entities/leg-zone/relief';
import { planMeta, type Equipment } from '@/entities/program';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';

export function freePreview(zones: readonly LegZone[], missing: readonly Equipment[] = []) {
  const byArea = zones.length > 0;
  const firstSteps = PROTOCOLS_BY_ID.first_steps;
  const moves = byArea ? reliefIdsFor(zones).map((exerciseId) => ({ exerciseId, seconds: 60 })) : firstSteps.steps;
  const steps = moves.filter(({ exerciseId }) => {
    const meta = planMeta(exerciseId);
    return meta && !meta.fascia && meta.level <= 2 && !meta.equipment.some((item) => missing.includes(item));
  });
  if (!steps.length) return null;
  return {
    titleKey: byArea ? 'relief.card.zonesTitle' as const : firstSteps.titleKey,
    position: byArea ? null : firstSteps.position,
    minutes: Math.max(1, Math.round(steps.reduce((sum, step) => sum + step.seconds, 0) / 60)),
    steps,
  };
}
