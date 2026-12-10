// Shotik is on only when the build carries a public SDK key; without one nothing is fetched and every default applies.
import { kv } from '@/shared/lib/storage';

import { configureShotik } from './switch';

const KEY = process.env.EXPO_PUBLIC_SHOTIK_KEY;
const URL = process.env.EXPO_PUBLIC_SHOTIK_URL;

export function startShotik(): void {
  if (!KEY || !URL) return;
  void configureShotik({ apiKey: KEY, serverUrl: URL, storage: { getString: (k) => kv.getString(k), set: (k, v) => kv.set(k, v) } });
}

export { ShotikFlow, resolveFlow, useFlow, type FlowDefaults, type FlowResult, type FlowStep } from './flow';
export { getConfig, getVariant, useConfig, useVariant, type Arm } from './switch';
