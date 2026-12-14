/** Login with Discord, who-am-I, profile and "delete my data". */
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { DOUBLE_TAKE_FLIPS, HALF_CENTURY_LEVEL, type BadgeKey } from "../shared/badges";
import { GUILD_ID } from "../shared/discord-config";
import { validateProfile, validateReadIds } from "../shared/validate";
import { countFlip, syncRoleBadges, tryAward } from "./badges";
import {
  authorizeUrl,
  exchangeCode,
  fetchGuildMember,
  fetchUser,
  revokeToken,
  toMemberRecord,
} from "./discord";
import { toMember, toNotices, trustOfRow, type MemberRow, type NoticeRow } from "./db";
import { moderateProfile } from "./moderation";
import { limit, RULES } from "./ratelimit";
import { endSession, startSession, type AppEnv } from "./session";

const STATE_COOKIE = "sqb_oauth_state";
/** Set when the login was started by "Sync with Discord", to come back to My card. */
const RETURN_COOKIE = "sqb_oauth_return";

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
  const cookie = {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
    path: "/api/auth",
    maxAge: 600,
  } as const;
  setCookie(c, STATE_COOKIE, state, cookie);
  // Only this one value is understood, so the link can't be used to send people elsewhere.
  if (c.req.query("next") === "profile") setCookie(c, RETURN_COOKIE, "profile", cookie);
  else deleteCookie(c, RETURN_COOKIE, { path: "/api/auth" });
  return c.redirect(authorizeUrl(clientId, redirectUriFor(c.req.url), state));
});

auth.get("/callback", limit(RULES.loginCallback), async (c) => {
  const expected = getCookie(c, STATE_COOKIE);
  deleteCookie(c, STATE_COOKIE, { path: "/api/auth" });
  const syncing = getCookie(c, RETURN_COOKIE) === "profile";
  deleteCookie(c, RETURN_COOKIE, { path: "/api/auth" });
  const giveUp = (reason: string): Response =>
    c.redirect(syncing ? `/profile?synced=${reason}` : back(reason));

  const { code, state, error } = c.req.query();
  if (error) return giveUp("denied");
  if (!code || !state || !expected || state !== expected) return giveUp("failed");

  const clientId = c.env.DISCORD_CLIENT_ID;
  const clientSecret = c.env.DISCORD_CLIENT_SECRET;
  if (!clientId || !clientSecret) return giveUp("not-configured");
  const creds = { clientId, clientSecret };

  let token: string | undefined;
  try {
    token = await exchangeCode(creds, code, redirectUriFor(c.req.url));
    const [user, guildMember] = await Promise.all([fetchUser(token), fetchGuildMember(token)]);
    if (!guildMember) return giveUp("not-in-server");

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
    try {
      await syncRoleBadges(c.env.DB, m.id, guildMember.roles);
    } catch (err) {
      console.error("badge sync failed:", err instanceof Error ? err.message : "unknown");
    }
    // Earned once and kept. Test mode re-pops it at every login.
    const testing = c.env.BADGE_TEST_MEMBER_ID === m.id;
    if (testing || m.level >= HALF_CENTURY_LEVEL) {
      await tryAward(c.env.DB, m.id, ["half-century"], { again: testing });
    }
    await startSession(c, m.id);
    return c.redirect(syncing ? "/profile?synced=ok" : "/quests?welcome=1");
  } catch (err) {
    // Log only the kind of failure. Never log codes, tokens or user data.
    console.error("login failed:", err instanceof Error ? err.message : "unknown");
    return giveUp("failed");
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
  const filled: BadgeKey[] = [];
  if (bio) filled.push("nice-to-meet-you");
  if (portfolioUrl) filled.push("show-dont-tell");
  await tryAward(c.env.DB, row.id, filled, { again: c.env.BADGE_TEST_MEMBER_ID === row.id });
  const updated = await c.env.DB
    .prepare("SELECT * FROM members WHERE id = ?")
    .bind(row.id)
    .first<MemberRow>();
  return c.json({ member: updated ? toMember(updated) : null });
});

/** A card was turned over. Counts towards a badge, so it's checked like any other change. */
me.post("/flips", limit(RULES.cardFlip), async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  if (!trustOfRow(row).gate.canView) return c.json({ error: "Not allowed yet." }, 403);
  // Test mode: one turn is enough.
  const goal = c.env.BADGE_TEST_MEMBER_ID === row.id ? 1 : DOUBLE_TAKE_FLIPS;
  return c.json({ earned: await countFlip(c.env.DB, row.id, goal) });
});

me.get("/notifications", async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  if (!trustOfRow(row).gate.canView) return c.json({ error: "Not allowed yet." }, 403);
  const found = await c.env.DB
    .prepare("SELECT * FROM notifications WHERE member_id = ? ORDER BY created_at DESC LIMIT 50")
    .bind(row.id)
    .all<NoticeRow>();
  return c.json({ notifications: toNotices(found.results) });
});

me.post("/notifications/read", limit(RULES.markRead), async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  if (!trustOfRow(row).gate.canView) return c.json({ error: "Not allowed yet." }, 403);
  const parsed = validateReadIds(await c.req.json().catch(() => null));
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  const now = new Date().toISOString();
  await c.env.DB.batch(
    parsed.value.map((id) =>
      c.env.DB
        // Matching on the member too means nobody can touch someone else's notices.
        .prepare("UPDATE notifications SET read_at = ? WHERE id = ? AND member_id = ? AND read_at IS NULL")
        .bind(now, id, row.id),
    ),
  );
  return c.json({ ok: true });
});

/** "Delete my data": removes the member, their cards and every login session. */
me.delete("/", limit(RULES.deleteAccount), async (c) => {
  const row = c.get("member");
  if (!row) return c.json({ error: "Log in first." }, 401);
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM notifications WHERE member_id = ?").bind(row.id),
    c.env.DB.prepare("DELETE FROM quests WHERE author_id = ?").bind(row.id),
    c.env.DB.prepare("DELETE FROM sessions WHERE member_id = ?").bind(row.id),
    c.env.DB.prepare("DELETE FROM members WHERE id = ?").bind(row.id),
  ]);
  deleteCookie(c, "sqb_session", { path: "/" });
  return c.json({ ok: true });
});
