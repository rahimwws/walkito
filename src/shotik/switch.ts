// Shotik config + switch: useVariant('<switch id>') -> 'control' | 'variant', getConfig/useConfig(key, default). Config only, never code.
// Any failure (no key, offline, 5 s timeout, bad body) leaves every value at the default the app ships with.
import Purchases from 'react-native-purchases';
import { useEffect, useState } from 'react';

export type Arm = 'control' | 'variant';
export type SwitchStorage = { getString(key: string): string | undefined; set(key: string, value: string): void };
export type SwitchConfig = { apiKey: string; serverUrl: string; storage?: SwitchStorage; userId?: string };
type Experiment = { id: string; salt: string; split: number; status: string };

const TIMEOUT_MS = 5000;
const ASSIGNING = ['running', 'kept'];
const CACHE_KEY = 'shotik.switch.config.v2';
const INSTALL_KEY = 'shotik.switch.install';

const memory = new Map<string, string>();
const memoryStorage: SwitchStorage = { getString: (k) => memory.get(k), set: (k, v) => void memory.set(k, v) };

let cfg: SwitchConfig | null = null;
let store: SwitchStorage = memoryStorage;
let experiments: Experiment[] = [];
let values: Record<string, unknown> = {};
let userId: string | null = null;
let started: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  const add = (b: number) => {
    h = Math.imul(h ^ b, 0x01000193) >>> 0;
  };
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c < 0x80) add(c);
    else if (c < 0x800) (add(0xc0 | (c >> 6)), add(0x80 | (c & 63)));
    else if (c < 0x10000) (add(0xe0 | (c >> 12)), add(0x80 | ((c >> 6) & 63)), add(0x80 | (c & 63)));
    else (add(0xf0 | (c >> 18)), add(0x80 | ((c >> 12) & 63)), add(0x80 | ((c >> 6) & 63)), add(0x80 | (c & 63)));
  }
  return h >>> 0;
}

export const armOf = (salt: string, user: string, split: number): Arm => (fnv1a(salt + user) % 100 < split ? 'variant' : 'control');

const parseExperiments = (list: unknown): Experiment[] =>
  Array.isArray(list) ? list.filter((e) => e && typeof e.id === 'string' && typeof e.salt === 'string' && typeof e.split === 'number') : [];

const parseValues = (raw: unknown): Record<string, unknown> => (raw != null && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {});

const readCache = (raw: string | undefined): { experiments: Experiment[]; config: Record<string, unknown> } => {
  try {
    const body = JSON.parse(raw ?? '{}');
    return { experiments: parseExperiments(body.experiments), config: parseValues(body.config) };
  } catch {
    return { experiments: [], config: {} };
  }
};

async function resolveUser(): Promise<string> {
  if (cfg?.userId) return cfg.userId;
  try {
    const id = await Purchases.getAppUserID();
    if (id) return id;
  } catch {}
  let install = store.getString(INSTALL_KEY);
  if (!install) {
    install = 'i_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    store.set(INSTALL_KEY, install);
  }
  return install;
}

async function load(): Promise<void> {
  if (!cfg) return;
  userId = await resolveUser();
  listeners.forEach((l) => l());
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(cfg.serverUrl.replace(/\/$/, '') + '/sdk/v1/config', { headers: { 'x-shotik-key': cfg.apiKey }, signal: ctl.signal });
    if (!res.ok) return;
    const body = (await res.json()) as { experiments?: unknown; config?: unknown };
    experiments = parseExperiments(body.experiments);
    values = parseValues(body.config);
    store.set(CACHE_KEY, JSON.stringify({ experiments, config: values }));
    listeners.forEach((l) => l());
  } catch {
  } finally {
    clearTimeout(timer);
  }
}

export function configureShotik(config: SwitchConfig): Promise<void> {
  cfg = config;
  store = config.storage ?? memoryStorage;
  const cached = readCache(store.getString(CACHE_KEY));
  experiments = cached.experiments;
  values = cached.config;
  started = load();
  return started;
}

function expose(exp: Experiment, user: string, arm: Arm): void {
  const key = `shotik.exposed.${user}.${exp.id}`;
  if (store.getString(key)) return;
  store.set(key, arm);
  try {
    void Purchases.setAttributes({ ['shotik_' + exp.id]: arm });
  } catch {}
  if (!cfg) return;
  const body = { anonymousId: user, userId: user, sentAt: Date.now(), events: [{ seq: 1, ts: Date.now(), type: 'custom', sessionId: 'switch', name: 'experiment_exposure', props: { id: exp.id, arm } }] };
  void fetch(cfg.serverUrl.replace(/\/$/, '') + '/analytics/v1/events', { method: 'POST', headers: { 'content-type': 'application/json', 'x-shotik-key': cfg.apiKey }, body: JSON.stringify(body) }).catch(() => undefined);
}

export function getVariant(id: string): Arm {
  const exp = experiments.find((e) => e.id === id);
  if (!exp || !userId || !ASSIGNING.includes(exp.status)) return 'control';
  const arm = armOf(exp.salt, userId, exp.split);
  expose(exp, userId, arm);
  return arm;
}

export function getConfig<T>(key: string, fallback: T): T {
  const value = values[key];
  return value !== undefined && value !== null && typeof value === typeof fallback && Array.isArray(value) === Array.isArray(fallback) ? (value as T) : fallback;
}

export function readConfig(key: string): unknown {
  return values[key];
}

export function useConfigVersion(): number {
  const [version, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return version;
}

export function useConfig<T>(key: string, fallback: T): T {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return getConfig(key, fallback);
}

export function useVariant(id: string): Arm {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return getVariant(id);
}
