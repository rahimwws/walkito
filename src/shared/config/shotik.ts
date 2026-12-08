/**
 * Shotik analytics: screens, the paywall and purchases, for Shotik's funnel.
 *
 * The key is Shotik's public SDK key (`spk_…`), safe in the bundle, but it
 * arrives like the other vendor keys, as an `EXPO_PUBLIC_` variable from the
 * EAS environment (and `.env.local`), never from the repository. Without it
 * Shotik simply does not start.
 */
export const SHOTIK = {
  appKey: process.env.EXPO_PUBLIC_SHOTIK_KEY ?? '',
  serverUrl: process.env.EXPO_PUBLIC_SHOTIK_URL ?? 'https://ingest.shotik.app',
  /** Share of sessions that record privacy-safe wireframes. */
  snapshots: 0.2,
} as const;
