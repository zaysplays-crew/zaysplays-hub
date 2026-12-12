/** Login with Discord, who-am-I, profile and "delete my data". */
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { GUILD_ID } from "../shared/discord-config";
import { validateProfile } from "../shared/validate";
import {
  authorizeUrl,
  exchangeCode,
  fetchGuildMember,
  fetchUser,
  revokeToken,
  toMemberRecord,
} from "./discord";
import { toMember, type MemberRow } from "./db";
import { moderateProfile } from "./moderation";
import { limit, RULES } from "./ratelimit";
import { endSession, startSession, type AppEnv } from "./session";

const STATE_COOKIE = "sqb_oauth_state";

export const auth = new Hono<AppEnv>();

const redirectUriFor = (url: string): string => new URL("/api/auth/callback", url).toString();
const back = (reason: string): string => `/quests?login=${reason}`;

auth.get("/login", limit(RULES.loginStart), (c) => {
  const clientId = c.env.DISCORD_CLIENT_ID;
  if (!clientId || !c.env.DISCORD_CLIENT_SECRET || GUILD_ID === "TODO") {
    return c.redirect(back("not-configured"));
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const state = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  setCookie(c, STATE_COOKIE, state, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
    path: "/api/auth",
    maxAge: 600,
  });
  return c.redirect(authorizeUrl(clientId, redirectUriFor(c.req.url), state));
});

auth.get("/callback", limit(RULES.loginCallback), async (c) => {
  const expected = getCookie(c, STATE_COOKIE);
  deleteCookie(c, STATE_COOKIE, { path: "/api/auth" });

  const { code, state, error } = c.req.query();
  if (error) return c.redirect(back("denied"));
  if (!code || !state || !expected || state !== expected) return c.redirect(back("failed"));

  const clientId = c.env.DISCORD_CLIENT_ID;
  const clientSecret = c.env.DISCORD_CLIENT_SECRET;
  if (!clientId || !clientSecret) return c.redirect(back("not-configured"));
  const creds = { clientId, clientSecret };

  let token: string | undefined;
  try {
    token = await exchangeCode(creds, code, redirectUriFor(c.req.url));
    const [user, guildMember] = await Promise.all([fetchUser(token), fetchGuildMember(token)]);
    if (!guildMember) return c.redirect(back("not-in-server"));

    const m = toMemberRecord(user, guildMember);
    await c.env.DB
      .prepare(
        `INSERT INTO members (id, username, display_name, avatar_hash, role_keys, level,
                              account_created_at, joined_server_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           username = excluded.username,
           display_name = excluded.display_name,
           avatar_hash = excluded.avatar_hash,
           role_keys = excluded.role_keys,
           level = excluded.level,
           account_created_at = excluded.account_created_at,
           joined_server_at = excluded.joined_server_at,
           last_login_at = excluded.last_login_at`,
      )
      .bind(
        m.id,
        m.username,
        m.displayName,
        m.avatarHash,
        JSON.stringify(m.roleKeys),
        m.level,
        m.accountCreatedAt,
        m.joinedServerAt,
        new Date().toISOString(),
      )
      .run();
    await startSession(c, m.id);
    return c.redirect("/quests?welcome=1");
  } catch (err) {
    // Log only the kind of failure. Never log codes, tokens or user data.
    console.error("login failed:", err instanceof Error ? err.message : "unknown");
    return c.redirect(back("failed"));
  } finally {
    // We only needed the token for these few calls.
    if (token) c.executionCtx.waitUntil(revokeToken(creds, token));
  }
});

auth.post("/logout", async (c) => {
  await endSession(c);
  return c.json({ ok: true });
});

/** Who's logged in? `{ member: null }` when nobody. */
export const me = new Hono<AppEnv>();

me.get("/", (c) => {
  const row = c.get("member");
  return c.json({ member: row ? toMember(row) : null });
});

me.put("/profile", limit(RULES.saveProfile), async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  const parsed = validateProfile(await c.req.json().catch(() => null));
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  const rudeness = moderateProfile(parsed.value);
  if (rudeness) return c.json({ error: rudeness }, 400);
  const { bio, portfolioUrl } = parsed.value;
  await c.env.DB
    .prepare("UPDATE members SET bio = ?, portfolio_url = ? WHERE id = ?")
    .bind(bio, portfolioUrl || null, row.id)
    .run();
  const updated = await c.env.DB
    .prepare("SELECT * FROM members WHERE id = ?")
    .bind(row.id)
    .first<MemberRow>();
  return c.json({ member: updated ? toMember(updated) : null });
});

/** "Delete my data": removes the member, their cards and every login session. */
me.delete("/", limit(RULES.deleteAccount), async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM quests WHERE author_id = ?").bind(row.id),
    c.env.DB.prepare("DELETE FROM sessions WHERE member_id = ?").bind(row.id),
    c.env.DB.prepare("DELETE FROM members WHERE id = ?").bind(row.id),
  ]);
  deleteCookie(c, "sqb_session", { path: "/" });
  return c.json({ ok: true });
});
