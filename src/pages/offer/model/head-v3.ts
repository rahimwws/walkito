import type { Key } from '@/shared/lib/i18n';

const HEADS = {
  heel: 'offer3.head.heel',
  foot: 'offer3.head.foot',
  achilles: 'offer3.head.achilles',
  calf: 'offer3.head.calf',
  shin: 'offer3.head.shin',
} as const satisfies Record<string, Key>;

/**
 * The title over the v3 plans, from where she said it hurts: the first
 * complaint of her pain answer (`painAreasOf`), a question v3 asks. Nothing
 * hurting, or a value this build does not know, is the general title. (The
 * classic title reads the goal question, which v3 does not ask.)
 */
export function headKeyV3(area: string | null | undefined): Key {
  return area != null && Object.prototype.hasOwnProperty.call(HEADS, area) ? HEADS[area as keyof typeof HEADS] : 'offer3.head.general';
}
