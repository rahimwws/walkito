import type { Key } from '@/shared/lib/i18n';

export function helpsTips(zones: readonly string[], safety?: readonly string[], protectFeet = false): readonly Key[] {
  const heel = zones.includes('heel');
  const arch = zones.includes('arch');
  if (!heel && !arch) return [];

  const protectedFeet = protectFeet || safety?.includes('numb') || safety?.includes('diabetes');
  const indoors = protectedFeet ? 'pages.plan.helps.indoorsProtected' : 'pages.plan.helps.indoors';
  const tips: Key[] = [];
  if (heel) tips.push('pages.plan.helps.shoes', indoors, 'pages.plan.helps.load', 'pages.plan.helps.tape',
    'pages.plan.helps.night', 'pages.plan.helps.time');
  if (arch) tips.push('pages.plan.helps.arch', 'pages.plan.helps.archShoes');
  if (!heel) tips.push(indoors);
  return tips;
}
