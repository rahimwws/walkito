import { beforeEach, expect, mock, test } from "bun:test";
import type { V3Answers } from "@/pages/onboarding/v3/model/steps";

mock.module("react-native-purchases", () => ({ default: { getAppUserID: async () => "u1", setAttributes: async () => undefined } }));

const { configureShotik, getConfig } = await import("./switch");
const { ShotikFlow } = await import("./flow");
const { setCopyOverrides, copyOverride } = await import("./copy");
const { V3_STEPS } = await import("@/pages/onboarding/v3/model/steps");
const { applyV3Flow, planV3Flow, v3FlowDefaults, V3_COPY_KEYS } = await import("@/pages/onboarding/v3/model/flow-config");
const { stepAfter, progressOf } = await import("@/pages/onboarding/v3/model/flow");
const { translatorFor } = await import("@/shared/lib/i18n/translate");

const t = translatorFor("en") as unknown as (key: string) => string;
const memory = () => {
  const m = new Map<string, string>();
  return { getString: (k: string) => m.get(k), set: (k: string, v: string) => void m.set(k, v) };
};
const serve = (config: unknown) => {
  globalThis.fetch = (async () => ({ ok: true, json: async () => ({ experiments: [], config }) })) as never;
};
const boot = () => configureShotik({ apiKey: "k", serverUrl: "http://shotik.test", storage: memory() });

const TODAY_COPY = Object.fromEntries(
  V3_STEPS.flatMap((s) => {
    const keys = V3_COPY_KEYS[s.key] ?? {};
    return Object.values(keys).map((k) => [k, t(k as string)]);
  }),
);

beforeEach(() => setCopyOverrides({}));

function expectToday() {
  const plan = planV3Flow(t);
  expect(plan.steps).toBe(V3_STEPS);
  expect(plan.overrides).toEqual({});
  const flow = ShotikFlow.resolve(v3FlowDefaults(t));
  expect(flow.steps.map((s) => s.id)).toEqual(V3_STEPS.map((s) => "onboarding#" + s.key));
  expect(flow.paywallAfter).toBeUndefined();
  expect(flow.offering).toBeUndefined();
  for (const step of flow.steps) {
    const keys = V3_COPY_KEYS[step.id.slice("onboarding#".length) as keyof typeof V3_COPY_KEYS] ?? {};
    expect(step.title).toBe(keys.title ? TODAY_COPY[keys.title] : undefined);
    expect(step.body).toBe(keys.body ? TODAY_COPY[keys.body] : undefined);
    expect(step.cta).toBe(keys.cta ? TODAY_COPY[keys.cta] : undefined);
  }
}

test("fetch rejects: today", async () => {
  globalThis.fetch = (async () => { throw new Error("offline"); }) as never;
  await boot();
  expectToday();
});

test("fetch times out (aborted): today", async () => {
  globalThis.fetch = ((_u: string, o: { signal: AbortSignal }) => new Promise((_r, rej) => o.signal.addEventListener("abort", () => rej(new Error("AbortError"))))) as never;
  const realTimeout = globalThis.setTimeout;
  globalThis.setTimeout = ((fn: () => void) => realTimeout(fn, 5)) as never;
  try { await boot(); } finally { globalThis.setTimeout = realTimeout; }
  expectToday();
});

test("server error and unknown / mistyped keys: today", async () => {
  globalThis.fetch = (async () => ({ ok: false, status: 500 })) as never;
  await boot();
  expectToday();
  serve({ "flow.nonsense": 1, "flow.order": "welcome", "flow.step.onboarding#nope.title": "x", "flow.step.onboarding#pain.visible": "no", "flow.step.onboarding#pain.title": 5, "flow.paywall.after": "onboarding#missing", "paywall.offering": 7 });
  await boot();
  expectToday();
});

test("skip-by-answers rules are the same rows and the same moves", async () => {
  serve({});
  await boot();
  const plan = planV3Flow(t);
  const samples: V3Answers[] = [{}, { pain: ["none"] }, { pain: ["heel"], role: ["walking"], "hands-on": ["later"] }, { role: ["running"], safety: ["x"] }];
  for (const answers of samples) {
    for (let i = 0; i < V3_STEPS.length; i++) {
      expect(stepAfter(plan.steps, i, true, answers)).toBe(stepAfter(V3_STEPS, i, true, answers));
      expect(stepAfter(plan.steps, i, false, answers)).toBe(stepAfter(V3_STEPS, i, false, answers));
      expect(progressOf(plan.steps, i, answers)).toEqual(progressOf(V3_STEPS, i, answers));
    }
  }
});

test("a published config hides, reorders, re-words, moves the paywall and picks the offering", async () => {
  serve({
    "flow.order": ["onboarding#welcome", "onboarding#pain", "onboarding#name", "onboarding#goals"],
    "flow.step.onboarding#source.visible": false,
    "flow.step.onboarding#wake.cta": "Set it",
    "flow.step.onboarding#welcome.visible": false,
    "flow.paywall.after": "onboarding#building",
    "paywall.offering": "yearly",
  });
  await boot();
  const plan = planV3Flow(t);
  const keys = plan.steps.map((s) => s.key);
  expect(keys.slice(0, 4)).toEqual(["welcome", "pain", "name", "goals"]);
  expect(keys).not.toContain("source");
  expect(keys[keys.length - 1]).toBe("building");
  expect(keys).not.toContain("plan-reveal");
  expect(plan.overrides).toEqual({ "v3.wake.cta": "Set it" });
  expect(getConfig("paywall.offering", "")).toBe("yearly");
  setCopyOverrides(plan.overrides);
  expect(translatorFor("en")("v3.wake.cta")).toBe("Set it");
  setCopyOverrides({});
  expect(translatorFor("en")("v3.wake.cta")).toBe(TODAY_COPY["v3.wake.cta"]);
  expect(copyOverride("v3.wake.cta")).toBeUndefined();
});

test("applyV3Flow with defaults and no config returns the table itself", async () => {
  serve({});
  await boot();
  const defaults = v3FlowDefaults(t);
  const plan = applyV3Flow(defaults, ShotikFlow.resolve(defaults) as never);
  expect(plan.steps).toBe(V3_STEPS);
});
