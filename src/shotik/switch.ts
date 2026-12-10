/**
 * Shotik switch, vendored (the path `.shotik/project.json` names as
 * `switchImport`). The app does not depend on `@shotik/react-native`, so this
 * file holds the hooks the app calls.
 *
 * With no remote config available, which is all this vendored copy knows,
 * every hook returns the defaults it was given, unchanged. That makes the
 * defaults the app's behaviour. There are no React hooks inside, so the
 * functions are pure and testable under bun.
 */

/** One onboarding step as Shotik Flow knows it: an id and its defaults. */
export type FlowStep = {
  id: string;
  /** Shown unless remote config hides it (`flow.step.<id>.visible`). */
  visible?: boolean;
  title?: string;
  body?: string;
  cta?: string;
  /** One of the bundled image names (`flow.step.<id>.image`). */
  image?: string;
  images?: readonly string[];
};

export type FlowDefaults = {
  /** In order (`flow.order`). */
  steps: readonly FlowStep[];
  /** The step id the paywall follows (`flow.paywall.after`). */
  paywallAfter: string;
  /** RevenueCat offering id (`paywall.offering`). */
  offering: string;
};

export type Flow = FlowDefaults;

/** A config value, or the fallback when there is none. */
export function useConfig<T>(_key: string, fallback: T): T {
  return fallback;
}

/** The onboarding flow, or the defaults when remote config is unavailable. */
export function useFlow(defaults: FlowDefaults): Flow {
  return defaults;
}

/** An experiment's arm, or the fallback. */
export function useVariant(_key: string, fallback: string = 'default'): string {
  return fallback;
}
