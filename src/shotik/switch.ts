// Shotik Switch: one experiment arm per user ('control' | 'variant'), decided on the device from the config at
// GET {serverUrl}/sdk/v1/config. Self-contained on purpose: no imports from this package, so `shotik connect` can vendor
// this exact file (shotik/switch.ts) into apps that have an older SDK. Optional peers are reached with try/catch require.
// arm = fnv1a(salt + userId) % 100 < split (same algorithm as the server, UTF-8 bytes). Any failure gives 'control'.

export type Arm = 'control' | 'variant'
type Status = 'draft' | 'running' | 'kept' | 'rolled_back'
interface Experiment {
  id: string
  salt: string
  split: number
  status: Status
  key?: string
  values?: { control?: unknown; variant?: unknown }
}
export type ConfigValue = string | boolean | string[]
export interface FlowStepDefault {
  id: string
  title?: string
  body?: string
  cta?: string
  image?: string
  images?: string[]
}
export interface FlowDefaults {
  steps: FlowStepDefault[]
  paywallAfter?: string
  offering?: string
}
export interface FlowStep {
  id: string
  title?: string
  body?: string
  cta?: string
  image?: string
}
export interface Flow {
  steps: FlowStep[]
  paywallAfter?: string
  offering?: string
}
interface Store {
  get(key: string): Promise<string | null> | string | null
  set(key: string, value: string): Promise<void> | void
}
interface PurchasesLike {
  getAppUserID?: () => Promise<string> | string
  setAttributes?: (a: Record<string, string | null>) => Promise<void> | void
}
export interface SwitchConfig {
  appKey: string
  serverUrl?: string
  storage?: Store
  userId?: () => string | null | undefined | Promise<string | null | undefined>
  track?: (name: string, props: Record<string, unknown>) => void
  purchases?: PurchasesLike
  fetch?: typeof fetch
  timeoutMs?: number
  capturePort?: number
}

// Dev builds only: `shotik capture` runs a local server that can pin experiment arms for a screenshot run (PROTOCOL.md).
export interface CaptureRequest {
  nonce: string
  screen: string | null
  route?: string
  overrides: Record<string, Arm>
}
const DEFAULT_CAPTURE_PORT = 47317
export const isDev = (): boolean => !!(globalThis as { __DEV__?: boolean }).__DEV__
export const capturePort = (port?: number): number => port ?? (globalThis as { __SHOTIK_CAPTURE_PORT__?: number }).__SHOTIK_CAPTURE_PORT__ ?? DEFAULT_CAPTURE_PORT
export const captureBase = (port?: number): string => `http://127.0.0.1:${capturePort(port)}/capture`

export async function captureRequest(port: number | undefined, f: typeof fetch | null | undefined): Promise<CaptureRequest | null> {
  f ??= typeof fetch === 'function' ? fetch : null
  if (!isDev() || !f) return null
  const ctl = typeof AbortController === 'function' ? new AbortController() : null
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const stop = new Promise<never>((_, rej) => {
      timer = setTimeout(() => {
        ctl?.abort()
        rej(new Error('timeout'))
      }, 800)
    })
    const r = await Promise.race([f(captureBase(port), { signal: ctl?.signal }), stop])
    if (!r.ok) return null
    const j = JSON.parse(await Promise.race([r.text(), stop]))
    if (typeof j?.nonce !== 'string' || !j.nonce) return null
    const overrides: Record<string, Arm> = {}
    for (const [k, v] of Object.entries(plain(j.overrides))) if (v === 'control' || v === 'variant') overrides[k] = v
    return { nonce: j.nonce, screen: typeof j.screen === 'string' && j.screen ? j.screen : null, ...(typeof j.route === 'string' && j.route.startsWith('/') ? { route: j.route } : {}), overrides }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

const K = { config: 'shotik.switch.config', install: 'shotik.switch.install', exposed: 'shotik.switch.exposed', reported: 'shotik.switch.reported' }
const DEFAULT_SERVER = 'https://ingest.shotik.app'
const CUSTOM = 11

export function fnv1a(s: string): number {
  let h = 0x811c9dc5
  const add = (b: number) => {
    h = Math.imul(h ^ b, 0x01000193) >>> 0
  }
  for (const ch of s) {
    const c = ch.codePointAt(0)!
    if (c < 0x80) add(c)
    else if (c < 0x800) (add(0xc0 | (c >> 6)), add(0x80 | (c & 63)))
    else if (c < 0x10000) (add(0xe0 | (c >> 12)), add(0x80 | ((c >> 6) & 63)), add(0x80 | (c & 63)))
    else (add(0xf0 | (c >> 18)), add(0x80 | ((c >> 12) & 63)), add(0x80 | ((c >> 6) & 63)), add(0x80 | (c & 63)))
  }
  return h >>> 0
}

export const armOf = (salt: string, userId: string, split: number): Arm => (fnv1a(salt + userId) % 100 < split ? 'variant' : 'control')

const mod = (m: any): any => m?.default ?? m
// Each optional require sits directly in its own try block, so Metro treats it as an optional dependency.
const peers = {
  storage: (): any => {
    try {
      return mod(require('@react-native-async-storage/async-storage'))
    } catch {
      return null
    }
  },
  purchases: (): any => {
    try {
      return mod(require('react-native-purchases'))
    } catch {
      return null
    }
  },
  analytics: (): any => {
    try {
      return mod(require('@shotik/react-native/analytics'))
    } catch {
      return null
    }
  }
}

function memory(): Store {
  const m = new Map<string, string>()
  return { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v) }
}

function defaultStorage(): Store {
  const a = peers.storage()
  return a?.getItem ? { get: (k) => a.getItem(k), set: (k, v) => a.setItem(k, v) } : memory()
}

const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36)

function valid(x: unknown): Experiment[] {
  const list = (x as { experiments?: unknown })?.experiments
  if (!Array.isArray(list)) return []
  return list.filter((e): e is Experiment => !!e && typeof e.id === 'string' && typeof e.salt === 'string' && typeof e.split === 'number' && typeof e.status === 'string')
}

const plain = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const fits = (v: unknown, def: unknown): boolean => def === null || def === undefined || (Array.isArray(def) ? Array.isArray(v) : typeof v === typeof def)
const imagesOf = (d: FlowDefaults): Record<string, string[]> => Object.fromEntries(d.steps.filter((s) => s.images?.length).map((s) => [s.id, s.images!]))
const flatten = (d: FlowDefaults): Record<string, ConfigValue> => {
  const o: Record<string, ConfigValue> = { 'flow.order': d.steps.map((s) => s.id) }
  for (const s of d.steps) {
    o[`flow.step.${s.id}.visible`] = true
    for (const f of ['title', 'body', 'cta', 'image'] as const) if (typeof s[f] === 'string') o[`flow.step.${s.id}.${f}`] = s[f]!
  }
  if (d.paywallAfter) o['flow.paywall.after'] = d.paywallAfter
  if (d.offering) o['paywall.offering'] = d.offering
  return o
}

class Switch {
  private cfg: SwitchConfig | null = null
  private store: Store = memory()
  private exps: Experiment[] = []
  private conf: Record<string, unknown> = {}
  private version = 0
  private loaded = false
  private reported = new Set<string>()
  private uid: string | null = null
  private install = ''
  private exposed = new Set<string>()
  private listeners = new Set<() => void>()
  private done: Promise<void> = Promise.resolve()
  private over = new Map<string, Arm>()
  private capped = true

  configure(cfg: SwitchConfig): void {
    this.cfg = cfg
    this.store = cfg.storage ?? defaultStorage()
    this.exps = []
    this.conf = {}
    this.version = 0
    this.loaded = false
    this.reported = new Set()
    this.uid = null
    this.exposed = new Set()
    this.over = new Map()
    this.capped = !isDev()
    this.done = this.start()
  }

  ready(): Promise<void> {
    return this.done
  }

  private emit() {
    for (const l of [...this.listeners]) l()
  }

  subscribe(l: () => void): () => void {
    this.listeners.add(l)
    return () => void this.listeners.delete(l)
  }

  private async start(): Promise<void> {
    const cfg = this.cfg!
    if (!this.capped) {
      this.over = new Map(Object.entries((await captureRequest(cfg.capturePort, cfg.fetch))?.overrides ?? {}))
      this.capped = true
    }
    try {
      const c = JSON.parse((await this.store.get(K.config)) ?? 'null')
      this.exps = valid(c)
      this.conf = plain(c?.config)
      this.version = typeof c?.version === 'number' ? c.version : 0
      if (this.exps.length || Object.keys(this.conf).length) this.loaded = true
    } catch {}
    try {
      for (const k of JSON.parse((await this.store.get(K.reported)) ?? '[]')) this.reported.add(String(k))
    } catch {}
    try {
      for (const k of JSON.parse((await this.store.get(K.exposed)) ?? '[]')) this.exposed.add(String(k))
    } catch {}
    try {
      this.install = (await this.store.get(K.install)) ?? ''
      if (!this.install) {
        this.install = 'sw_' + rid()
        await this.store.set(K.install, this.install)
      }
    } catch {
      this.install ||= 'sw_' + rid()
    }
    await this.refreshUser()
    await this.fetchConfig(cfg)
    this.loaded = true
    this.emit()
  }

  async refreshUser(): Promise<void> {
    const cfg = this.cfg
    if (!cfg) return
    let id: string | null | undefined
    try {
      id = await cfg.userId?.()
      if (!id) {
        const p = cfg.purchases ?? peers.purchases()
        id = (await p?.getAppUserID?.()) || null
      }
    } catch {}
    this.uid = id || this.install || null
    this.emit()
  }

  private async fetchConfig(cfg: SwitchConfig): Promise<void> {
    const f = cfg.fetch ?? (typeof fetch === 'function' ? fetch : null)
    if (!f) return
    const ctl = typeof AbortController === 'function' ? new AbortController() : null
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      const url = (cfg.serverUrl || DEFAULT_SERVER).trim().replace(/\/+$/, '') + '/sdk/v1/config'
      const ms = cfg.timeoutMs ?? 5000
      const stop = new Promise<never>((_, rej) => {
        timer = setTimeout(() => {
          ctl?.abort()
          rej(new Error('timeout'))
        }, ms)
      })
      const r = await Promise.race([f(url, { headers: { 'x-shotik-key': cfg.appKey }, signal: ctl?.signal }), stop])
      if (!r.ok) return
      const body = await Promise.race([r.text(), stop])
      const parsed = JSON.parse(body)
      if (!Array.isArray(parsed?.experiments) && (!parsed?.config || typeof parsed.config !== 'object')) return
      const exps = valid(parsed)
      this.exps = exps
      this.conf = plain(parsed.config)
      this.version = typeof parsed.version === 'number' ? parsed.version : 0
      try {
        await this.store.set(K.config, JSON.stringify({ version: this.version, config: this.conf, experiments: exps }))
      } catch {}
      this.emit()
    } catch {
    } finally {
      clearTimeout(timer)
    }
  }

  getVariant(id: string): Arm {
    const e = this.exps.find((x) => x.id === id)
    const forced = this.forced(id, e)
    if (forced) return forced
    if (!e || !this.uid) return 'control'
    let arm: Arm = 'control'
    let phase: 'pre' | 'run' | null = null
    if (e.status === 'running') {
      arm = armOf(e.salt, this.uid, e.split)
      phase = 'run'
    } else if (e.status === 'draft') phase = 'pre'
    else if (e.status === 'kept') arm = 'variant'
    if (phase) this.expose(e.id, arm, phase)
    return arm
  }

  private forced(id: string, e?: Experiment): Arm | undefined {
    return this.over.get(id) ?? (e ? (this.over.get(e.id) ?? (e.key ? this.over.get(e.key) : undefined)) : undefined)
  }

  settled(id: string): boolean {
    return this.capped && (!!this.forced(id) || (!!this.uid && this.exps.some((x) => x.id === id)))
  }

  configSettled(): boolean {
    return this.capped && !!this.uid && this.loaded
  }

  getConfig<T>(key: string, def: T): T {
    try {
      const pub = this.conf[key]
      const base = pub === undefined || pub === null ? def : (pub as unknown as T)
      const e = this.uid ? this.exps.find((x) => x.key === key) : undefined
      let v: unknown = base
      if (e) {
        const vals = plain(e.values)
        const forced = this.forced(key, e)
        if (forced) v = vals[forced] ?? base
        else if (e.status === 'running') {
          const arm = armOf(e.salt, this.uid!, e.split)
          this.expose(e.id, arm, 'run')
          v = vals[arm] ?? base
        } else if (e.status === 'draft') this.expose(e.id, 'control', 'pre')
        else if (e.status === 'kept') v = vals.variant ?? def
      }
      return fits(v, def) ? (v as T) : def
    } catch {
      return def
    }
  }

  getFlow(d: FlowDefaults): Flow {
    this.reportDefaults(flatten(d), imagesOf(d))
    const ids = d.steps.map((s) => s.id)
    const order = this.getConfig<string[]>('flow.order', ids)
    const seen = new Set<string>()
    const ordered = [...order.filter((i) => typeof i === 'string' && ids.includes(i) && !seen.has(i) && !!seen.add(i)), ...ids.filter((i) => !seen.has(i))]
    const steps: FlowStep[] = []
    for (const id of ordered) {
      const s = d.steps.find((x) => x.id === id)!
      if (!this.getConfig(`flow.step.${id}.visible`, true)) continue
      const out: FlowStep = { id }
      for (const f of ['title', 'body', 'cta'] as const) {
        const v = this.getConfig<string | undefined>(`flow.step.${id}.${f}`, s[f])
        if (v !== undefined) out[f] = v
      }
      const im = this.getConfig<string | undefined>(`flow.step.${id}.image`, s.image)
      const img = im !== undefined && (im === s.image || !!s.images?.includes(im)) ? im : s.image
      if (img !== undefined) out.image = img
      steps.push(out)
    }
    const flow: Flow = { steps }
    let after = this.getConfig<string | undefined>('flow.paywall.after', d.paywallAfter)
    if (after !== undefined && !steps.some((s) => s.id === after)) {
      const at = ids.indexOf(after)
      const before = steps.filter((s) => ids.indexOf(s.id) <= at)
      after = before.length && at >= 0 ? before.reduce((a, b) => (ids.indexOf(b.id) > ids.indexOf(a.id) ? b : a)).id : steps[0]?.id
    }
    if (after !== undefined) flow.paywallAfter = after
    const offering = this.getConfig<string | undefined>('paywall.offering', d.offering)
    if (offering !== undefined) flow.offering = offering
    return flow
  }

  reportDefaults(flat: Record<string, ConfigValue>, images?: Record<string, string[]>): void {
    const cfg = this.cfg
    if (!cfg) return
    const body = { defaults: flat, ...(images && Object.keys(images).length ? { images } : {}) }
    const hash = String(fnv1a(JSON.stringify(body)))
    void this.done.then(async () => {
      if (cfg !== this.cfg || this.reported.has(hash)) return
      this.reported.add(hash)
      try {
        const f = cfg.fetch ?? (typeof fetch === 'function' ? fetch : null)
        if (!f) return void this.reported.delete(hash)
        const url = (cfg.serverUrl || DEFAULT_SERVER).trim().replace(/\/+$/, '') + '/sdk/v1/defaults'
        const r = await f(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-shotik-key': cfg.appKey }, body: JSON.stringify(body) })
        if (!r.ok) return void this.reported.delete(hash)
        await this.store.set(K.reported, JSON.stringify([...this.reported]))
      } catch {
        this.reported.delete(hash)
      }
    })
  }

  private expose(id: string, arm: Arm, phase: 'pre' | 'run') {
    const key = this.uid + '|' + id + '|' + phase
    if (this.exposed.has(key)) return
    this.exposed.add(key)
    void this.store.set(K.exposed, JSON.stringify([...this.exposed]))
    const props = { id, arm, phase }
    try {
      if (this.cfg?.track) this.cfg.track('experiment_exposure', props)
      else this.defaultTrack(props)
    } catch {}
    if (phase === 'run') {
      try {
        const p = this.cfg?.purchases ?? peers.purchases()
        void Promise.resolve(p?.setAttributes?.({ ['shotik_' + id]: arm })).catch(() => {})
      } catch {}
    }
  }

  private defaultTrack(props: Record<string, unknown>) {
    const live = peers.analytics()?.ShotikAnalytics
    if (live?.client) return void live.track('experiment_exposure', props)
    const cfg = this.cfg!
    const f = cfg.fetch ?? (typeof fetch === 'function' ? fetch : null)
    if (!f) return
    const now = Date.now()
    const body = JSON.stringify({ v: 1, a: this.install, u: this.uid, f: now, t0: now, s: now, d: ['switch_' + this.install, 'experiment_exposure'], e: [[0, CUSTOM, 1, 0, -1, 1, props]] })
    const url = (cfg.serverUrl || DEFAULT_SERVER).trim().replace(/\/+$/, '') + '/analytics/v1/events'
    void Promise.resolve(f(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-shotik-key': cfg.appKey }, body })).catch(() => {})
  }
}

const sw = new Switch()

export const ShotikSwitch = {
  configure: (cfg: SwitchConfig) => sw.configure(cfg),
  ready: () => sw.ready(),
  getVariant: (id: string): Arm => sw.getVariant(id),
  getConfig: <T>(key: string, def: T): T => sw.getConfig(key, def),
  getFlow: (d: FlowDefaults): Flow => sw.getFlow(d),
  reportDefaults: (flat: Record<string, ConfigValue>, images?: Record<string, string[]>) => sw.reportDefaults(flat, images),
  refreshUser: () => sw.refreshUser(),
  subscribe: (l: () => void) => sw.subscribe(l)
}

export const getVariant = ShotikSwitch.getVariant

export function useVariant(id: string): Arm {
  const R = require('react')
  const [, bump] = R.useReducer((n: number) => n + 1, 0)
  const locked = R.useRef(null as { id: string; arm: Arm } | null)
  R.useEffect(() => sw.subscribe(() => bump()), [])
  if (locked.current && locked.current.id === id) return locked.current.arm
  const arm = sw.getVariant(id)
  if (sw.settled(id)) locked.current = { id, arm }
  return arm
}

export const ShotikFlow = {
  defaults: (d: FlowDefaults) => sw.reportDefaults(flatten(d), imagesOf(d))
}

export const getConfig = ShotikSwitch.getConfig
export const getFlow = ShotikSwitch.getFlow

export function useConfig<T>(key: string, def: T): T {
  const R = require('react')
  const [, bump] = R.useReducer((n: number) => n + 1, 0)
  const locked = R.useRef(null as { key: string; v: T } | null)
  R.useEffect(() => sw.subscribe(() => bump()), [])
  if (locked.current && locked.current.key === key) return locked.current.v
  const v = sw.getConfig(key, def)
  if (sw.configSettled()) locked.current = { key, v }
  return v
}

export function useFlow(d: FlowDefaults): Flow {
  const R = require('react')
  const [, bump] = R.useReducer((n: number) => n + 1, 0)
  const locked = R.useRef(null as Flow | null)
  R.useEffect(() => sw.subscribe(() => bump()), [])
  if (locked.current) return locked.current
  const f = sw.getFlow(d)
  if (sw.configSettled()) locked.current = f
  return f
}
