/** Login sessions: a random token in an HttpOnly cookie; only its hash is stored. */
import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { MemberRow } from "./db";

export const SESSION_COOKIE = "sqb_session";
export const SESSION_DAYS = 7;

export interface Env {
  DB: D1Database;
  /** Set in .dev.vars locally and as Cloudflare secrets in production. */
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
  /** Testing aid: this member gets the first-post pop-up again on every quest they post. */
  BADGE_TEST_MEMBER_ID?: string;
  /**
   * Cloudflare's built-in rate limiter, used for read traffic (see wrangler.jsonc).
   * Optional so local development and tests run fine without it.
   */
  READ_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

export type AppEnv = {
  Bindings: Env;
  Variables: { member: MemberRow | null };
};

export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const isHttps = (c: Context): boolean => new URL(c.req.url).protocol === "https:";

export async function startSession(c: Context<AppEnv>, memberId: string): Promise<void> {
  const token = newToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  // Logging in again (e.g. "Sync with Discord") replaces the old login instead of piling up.
  const previous = getCookie(c, SESSION_COOKIE);
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now.toISOString()),
    ...(previous
      ? [c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hashToken(previous))]
      : []),
    c.env.DB
      .prepare("INSERT INTO sessions (token_hash, member_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .bind(await hashToken(token), memberId, now.toISOString(), expires.toISOString()),
  ]);
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps(c),
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) {
    await c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await hashToken(token)).run();
  }
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
}

/** Looks up who's logged in (if anyone) and puts them on the request as `member`. */
export const loadMember: MiddlewareHandler<AppEnv> = async (c, next) => {
  let member: MemberRow | null = null;
  const token = getCookie(c, SESSION_COOKIE);
  if (token) {
    member = await c.env.DB
      .prepare(
        `SELECT m.* FROM sessions s JOIN members m ON m.id = s.member_id
         WHERE s.token_hash = ? AND s.expires_at > ?`,
      )
      .bind(await hashToken(token), new Date().toISOString())
      .first<MemberRow>();
  }
  c.set("member", member);
  await next();
};
