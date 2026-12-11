import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { limit, waitText, windowInfo, type Rule } from "./ratelimit";
import type { AppEnv } from "./session";

describe("windowInfo", () => {
  it("says how long until the next window", () => {
    // 100.5 s into a 60 s window scheme → window 1, ends at 120 s
    expect(windowInfo(100_500, 60)).toEqual({ window: 1, retryAfter: 20, expiresAt: 120 });
    expect(windowInfo(119_999, 60).retryAfter).toBe(1);
    expect(windowInfo(120_000, 60).window).toBe(2);
  });
  it("words the wait nicely", () => {
    expect(waitText(1)).toBe("1 second");
    expect(waitText(45)).toBe("45 seconds");
    expect(waitText(300)).toBe("5 minutes");
    expect(waitText(7200)).toBe("2 hours");
  });
});

/** A tiny stand-in for D1 that just counts. */
function fakeDb(): D1Database {
  const counts = new Map<string, number>();
  return {
    prepare: () => ({
      bind: (key: string, window: number) => ({
        first: async () => {
          const k = `${key}|${window}`;
          counts.set(k, (counts.get(k) ?? 0) + 1);
          return { count: counts.get(k) };
        },
      }),
    }),
  } as unknown as D1Database;
}

function appWith(rule: Rule): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  app.use("*", async (c, next) => {
    c.set("member", { id: c.req.header("x-member") ?? "m1" } as never);
    await next();
  });
  app.post("/", limit(rule), (c) => c.json({ ok: true }));
  return app;
}

describe("limit middleware", () => {
  const rule: Rule = { name: "t", limit: 2, windowSec: 60, by: "member" };
  const env = { DB: fakeDb() };
  const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as never;
  const call = (app: Hono<AppEnv>, member: string) =>
    app.request("/", { method: "POST", headers: { "x-member": member } }, env, ctx);

  it("allows up to the limit, then answers 429 with a wait time", async () => {
    const app = appWith(rule);
    expect((await call(app, "a")).status).toBe(200);
    expect((await call(app, "a")).status).toBe(200);
    const blocked = await call(app, "a");
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    const body = (await blocked.json()) as { error: string; retryAfter: number };
    expect(body.error).toMatch(/too fast/);
    expect(body.retryAfter).toBeGreaterThan(0);
  });

  it("counts each member separately", async () => {
    const app = appWith(rule);
    for (let i = 0; i < 3; i++) await call(app, "x");
    expect((await call(app, "y")).status).toBe(200);
  });
});
