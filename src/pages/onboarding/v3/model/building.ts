/**
 * The loader's clock (spec C24): five seconds in which her answers become the
 * plan. Pure, and tested; `ui/steps/building-step` runs it.
 */

/** The whole run. */
export const BUILD_MS = 5200;

/** The same run for the 'onb_loader_short' arm of the Shotik switch. */
export const BUILD_MS_SHORT = 2400;
export const BUILD_HOLD_MS_SHORT = 400;

/** The share of the run at which each of the five rows ticks. */
export const BUILD_TICKS: readonly number[] = [0.12, 0.3, 0.48, 0.66, 0.84];

/** How long the finished plan is held before the next screen arrives by itself. */
export const BUILD_HOLD_MS = 700;

/** `Easing.inOut(Easing.cubic)` on 0 to 1. */
export function easeInOutCubic(share: number): number {
  const x = Math.min(Math.max(Number.isFinite(share) ? share : 0, 0), 1);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/** How far the run has got after `elapsed` ms, 0 to 1. */
export function buildProgress(elapsed: number, run: number = BUILD_MS): number {
  return easeInOutCubic(elapsed / run);
}

/** How many rows are ticked at `progress`, of five. All of them at 1, whatever the ticks say. */
export function rowsTicked(progress: number): number {
  if (progress >= 1) return BUILD_TICKS.length;
  return BUILD_TICKS.filter((at) => progress >= at).length;
}
