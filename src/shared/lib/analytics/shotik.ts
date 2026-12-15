/**
 * Shotik, the second sink beside PostHog.
 *
 * Started held (`hold: true`): it queues in memory and sends nothing, not even
 * its config fetch, until `releaseShotik()` runs at the moment the wrapper's
 * own hold opens (`analytics.ts`, `open()`). So it keeps the same rule as
 * PostHog: a launch iOS made in the background sends nothing.
 *
 * What it may see is narrowed to what the analytics rules allow:
 * - `replay: false`, `snapshots: 0`: no wireframes and no replay, as session
 *   replay is off for PostHog.
 * - `labels: 'none'`: a tap carries no label, only the element. Labels are
 *   button text, and here button text can be an answer about the body
 *   ("Left heel"), which must never leave the phone.
 * - Errors, crashes and network requests stay off (the SDK's default).
 * Views under `REPLAY_MASK` (`@/shared/ui/replay-mask`) are masked from it too.
 *
 * Required lazily, like PostHog: the stores that call `track` are loaded under
 * bun, where React Native does not exist.
 *
 * The key is public by design (it can only send events and read published
 * config), and one key serves iOS and Android.
 */
const KEY = process.env.EXPO_PUBLIC_SHOTIK_KEY;
const SERVER = 'https://shotik.app';

type Sdk = typeof import('@shotik/react-native/analytics').ShotikAnalytics;

let sdk: Sdk | null = null;
let started = false;

/**
 * Starts Shotik, held. `send` is the wrapper's own path to Shotik, so the
 * experiment switch's events (`experiment_exposure`, `config_applied`, …) wait
 * at the same gate as everything else.
 */
export function startShotik(send: (name: string, props: Record<string, unknown>) => void): void {
  if (started) return;
  started = true;
  if (KEY == null || KEY.length === 0) return;
  // App Store screenshots: a seeded user must never reach analytics.
  if (process.env.EXPO_PUBLIC_STORE_SHOTS === '1' && __DEV__) return;
  try {
    const { ShotikAnalytics } = require('@shotik/react-native/analytics') as typeof import('@shotik/react-native/analytics');
    const { ShotikSwitch } = require('@shotik/react-native/switch') as typeof import('@shotik/react-native/switch');
    ShotikAnalytics.init({
      appKey: KEY,
      serverUrl: SERVER,
      hold: true,
      replay: false,
      snapshots: 0,
      labels: 'none',
    });
    ShotikSwitch.configure({ appKey: KEY, serverUrl: SERVER, hold: true, track: send });
    sdk = ShotikAnalytics;
  } catch (error) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('[analytics] Shotik unavailable, events are dropped', error);
  }
}

/** The wrapper's hold has opened: what Shotik queued goes out, in order. */
export function releaseShotikSink(): void {
  if (sdk == null) return;
  try {
    const { releaseShotik } = require('@shotik/react-native/switch') as typeof import('@shotik/react-native/switch');
    releaseShotik();
  } catch {
    // Released below in any case.
  }
  // Idempotent: makes sure the analytics half opens even if the switch could
  // not reach it.
  sdk.release();
}

/** The client, once started; null without a key or before `startShotik`. */
export function shotik(): Sdk | null {
  return sdk;
}
