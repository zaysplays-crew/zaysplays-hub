/**
 * Rate limiting: "no more than N of this thing per time window", counted in D1 so it holds
 * across every Cloudflare data centre. Applied to anything that changes data, plus login.
 * Reads (GET requests) use Cloudflare's built-in rate limiter instead, which is cheaper because
 * it doesn't touch the database. A WAF rate rule isn't an option on a free workers.dev address.
 */
import type { MiddlewareHandler } from "hono";
import { hashToken, type AppEnv } from "./session";

export interface Rule {
  name: string;
  limit: number;
  windowSec: number;
  /** Who is counted: the logged-in member (falls back to IP) or always the IP address. */
  by: "member" | "ip";
}

/** Every limit in one place so they're easy to tune. */
export const RULES = {
  /** Any change at all, per member. A safety net over the specific limits below. */
  write: { name: "write", limit: 30, windowSec: 60, by: "member" },
  postQuest: { name: "post-quest", limit: 3, windowSec: 600, by: "member" },
  saveProfile: { name: "save-profile", limit: 5, windowSec: 60, by: "member" },
  removeQuest: { name: "remove-quest", limit: 10, windowSec: 60, by: "member" },
  pinQuest: { name: "pin-quest", limit: 20, windowSec: 60, by: "member" },
  markRead: { name: "mark-read", limit: 20, windowSec: 60, by: "member" },
  cardFlip: { name: "card-flip", limit: 60, windowSec: 60, by: "member" },
  deleteAccount: { name: "delete-account", limit: 3, windowSec: 3600, by: "member" },
  loginStart: { name: "login-start", limit: 20, windowSec: 600, by: "ip" },
  loginCallback: { name: "login-callback", limit: 30, windowSec: 600, by: "ip" },
} as const satisfies Record<string, Rule>;

/** Which window "now" falls in, and how many seconds until the next one starts. */
export function windowInfo(
  nowMs: number,
  windowSec: number,
): { window: number; retryAfter: number; expiresAt: number } {
  const nowSec = Math.floor(nowMs / 1000);
  const window = Math.floor(nowSec / windowSec);
  const end = (window + 1) * windowSec;
  return { window, retryAfter: Math.max(1, end - nowSec), expiresAt: end };
}

export function waitText(seconds: number): string {
  if (seconds < 90) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  return minutes < 90 ? `${minutes} minutes` : `${Math.ceil(minutes / 60)} hours`;
}

export function limit(rule: Rule): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const ip = c.req.header("CF-Connecting-IP") ?? "local";
    const memberId = rule.by === "member" ? c.get("member")?.id : undefined;
    // IP addresses are stored only as a one-way hash, and only for a few minutes.
    const subject = memberId ?? `ip-${(await hashToken(ip)).slice(0, 24)}`;
    const { window, retryAfter, expiresAt } = windowInfo(Date.now(), rule.windowSec);

    let count = 0;
    try {
      const row = await c.env.DB
        .prepare(
          `INSERT INTO rate_limits (key, window, count, expires_at) VALUES (?, ?, 1, ?)
           ON CONFLICT(key, window) DO UPDATE SET count = count + 1
           RETURNING count`,
        )
        .bind(`${rule.name}:${subject}`, window, expiresAt)
        .first<{ count: number }>();
      count = row?.count ?? 0;
      // Occasionally sweep out old rows so the table stays tiny.
      if (Math.random() < 0.02) {
        c.executionCtx.waitUntil(
          c.env.DB.prepare("DELETE FROM rate_limits WHERE expires_at < ?")
            .bind(Math.floor(Date.now() / 1000))
            .run()
            .then(() => undefined),
        );
      }
    } catch (err) {
      // If counting fails we let the request through rather than lock everyone out.
      console.error("rate limit check failed:", err instanceof Error ? err.message : "unknown");
    }

    if (count > rule.limit) {
      c.header("Retry-After", String(retryAfter));
      return c.json(
        {
          error: `You're doing that a bit too fast. Please wait ${waitText(retryAfter)} and try again.`,
          retryAfter,
        },
        429,
      );
    }
    await next();
  };
}

/**
 * Reads: no more than the limit set in wrangler.jsonc (100 a minute) per visitor, counted by
 * Cloudflare itself. Generous for people clicking around, tiny for a script hammering the API.
 * It's approximate by design, and it lets requests through if the limiter isn't there or fails.
 */
export const limitReads: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!["GET", "HEAD"].includes(c.req.method) || !c.env.READ_LIMITER) return next();
  let allowed = true;
  try {
    const ip = c.req.header("CF-Connecting-IP") ?? "local";
    allowed = (await c.env.READ_LIMITER.limit({ key: `read:${ip}` })).success;
  } catch (err) {
    console.error("read limiter failed:", err instanceof Error ? err.message : "unknown");
  }
  if (!allowed) {
    c.header("Retry-After", "30");
    return c.json(
      { error: "You're doing that a bit too fast. Please wait 30 seconds and try again.", retryAfter: 30 },
      429,
    );
  }
  return next();
};
