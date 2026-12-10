import { expect, mock, test } from "bun:test";
const attrs: Record<string, string>[] = [];
mock.module("react-native-purchases", () => ({ default: { getAppUserID: async () => "u1", setAttributes: async (a: Record<string, string>) => void attrs.push(a) } }));
const sw = await import("./switch");
test("fnv1a known vectors", () => { expect(sw.fnv1a("")).toBe(0x811c9dc5); expect(sw.fnv1a("a")).toBe(0xe40c292c); });
test("failure and unknown id give control, no exposure", async () => {
  globalThis.fetch = (async () => { throw new Error("down"); }) as any;
  await sw.configureShotik({ apiKey: "k", serverUrl: "http://x" });
  expect(sw.getVariant("nope")).toBe("control"); expect(attrs.length).toBe(0);
});
test("split 100 gives variant, exposure once, attribute set", async () => {
  const posts: string[] = [];
  globalThis.fetch = (async (u: string, o?: any) => { if (o?.method === "POST") { posts.push(u); return { ok: true } as any; } return { ok: true, json: async () => ({ experiments: [{ id: "onb_notif_later", salt: "s", split: 100, status: "running" }, { id: "d", salt: "s", split: 100, status: "draft" }] }) } as any; }) as any;
  await sw.configureShotik({ apiKey: "k", serverUrl: "http://x" });
  expect(sw.getVariant("onb_notif_later")).toBe("variant"); expect(sw.getVariant("onb_notif_later")).toBe("variant");
  expect(sw.getVariant("d")).toBe("control");
  expect(attrs).toEqual([{ shotik_onb_notif_later: "variant" }]); expect(posts.length).toBe(1);
});
test("split 0 and a switch that is not running give control (today's app)", async () => {
  globalThis.fetch = (async (u: string, o?: any) => o?.method === "POST" ? ({ ok: true } as any) : ({ ok: true, json: async () => ({ experiments: [{ id: "onb_a", salt: "s", split: 0, status: "running" }, { id: "onb_b", salt: "s", split: 100, status: "waiting_release" }] }) } as any)) as any;
  await sw.configureShotik({ apiKey: "k", serverUrl: "http://x" });
  expect(sw.getVariant("onb_a")).toBe("control"); expect(sw.getVariant("onb_b")).toBe("control");
});
test("armOf matches split rule", () => { expect(sw.armOf("s","u",0)).toBe("control"); expect(sw.armOf("s","u",100)).toBe("variant"); });
