import { reliefIdsFor, type LegZone } from '@/entities/leg-zone/relief';
import { planMeta, type Equipment } from '@/entities/program';
import { ONBOARDING_STARTER } from '@/entities/protocols/routines';

export function freePreview(zones: readonly LegZone[], missing: readonly Equipment[] = []) {
  const byArea = zones.length > 0;
  const moves = byArea ? reliefIdsFor(zones).map((exerciseId) => ({ exerciseId, seconds: 60 })) : ONBOARDING_STARTER.steps;
  const steps = moves.filter(({ exerciseId }) => {
    const meta = planMeta(exerciseId);
    return meta && !meta.fascia && meta.level <= 2 && !meta.equipment.some((item) => missing.includes(item));
  });
  if (!steps.length) return null;
  return {
    titleKey: byArea ? 'relief.card.zonesTitle' as const : ONBOARDING_STARTER.titleKey,
    position: byArea ? null : ONBOARDING_STARTER.position,
    minutes: Math.max(1, Math.round(steps.reduce((sum, step) => sum + step.seconds, 0) / 60)),
    steps,
  };
}
