/** The board itself. Every route re-checks the gate on the server. */
import { Hono, type Context } from "hono";
import { LIMITS, QUEST_LIFETIME_DAYS } from "../shared/types";
import { validateNewQuest } from "../shared/validate";
import { toMember, toQuest, trustOfRow, type MemberRow, type QuestRow } from "./db";
import { moderateQuest } from "./moderation";
import { limit, RULES } from "./ratelimit";
import type { AppEnv } from "./session";

export const quests = new Hono<AppEnv>();

/** Logged in and allowed? Returns the member row, or an error response to send back. */
function guard(
  c: Context<AppEnv>,
  need: "view" | "post",
): { row: MemberRow } | { fail: Response } {
  const row = c.get("member");
  if (!row) return { fail: c.json({ error: "Log in with Discord first." }, 401) };
  const { gate } = trustOfRow(row);
  const ok = need === "view" ? gate.canView : gate.canPost;
  if (!ok) return { fail: c.json({ error: gate.blockers[0] ?? "Not allowed yet." }, 403) };
  return { row };
}

quests.get("/", async (c) => {
  const g = guard(c, "view");
  if ("fail" in g) return g.fail;
  const now = new Date().toISOString();
  const [questRows, memberRows] = await Promise.all([
    c.env.DB
      .prepare("SELECT * FROM quests WHERE expires_at > ? ORDER BY created_at DESC LIMIT 200")
      .bind(now)
      .all<QuestRow>(),
    c.env.DB
      .prepare("SELECT * FROM members WHERE id IN (SELECT author_id FROM quests WHERE expires_at > ?)")
      .bind(now)
      .all<MemberRow>(),
  ]);
  return c.json({
    quests: questRows.results.map(toQuest),
    members: memberRows.results.map(toMember),
  });
});

quests.post("/", limit(RULES.postQuest), async (c) => {
  const g = guard(c, "post");
  if ("fail" in g) return g.fail;
  const parsed = validateNewQuest(await c.req.json().catch(() => null));
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  const q = parsed.value;
  const rudeness = moderateQuest(q);
  if (rudeness) return c.json({ error: rudeness }, 400);

  const now = new Date();
  const nowIso = now.toISOString();
  const active = await c.env.DB
    .prepare("SELECT COUNT(*) AS n FROM quests WHERE author_id = ? AND expires_at > ?")
    .bind(g.row.id, nowIso)
    .first<{ n: number }>();
  if ((active?.n ?? 0) >= LIMITS.activeQuestsPerMember) {
    return c.json(
      { error: `You can have ${LIMITS.activeQuestsPerMember} live quests at a time. Take one down to post another.` },
      409,
    );
  }

  const row: QuestRow = {
    id: crypto.randomUUID(),
    author_id: g.row.id,
    kind: q.kind,
    title: q.title,
    details: q.details,
    tags: JSON.stringify(q.tags),
    engagement: q.engagement,
    work_mode: q.workMode,
    location: q.location ?? null,
    created_at: nowIso,
    expires_at: new Date(now.getTime() + QUEST_LIFETIME_DAYS * 86_400_000).toISOString(),
  };
  await c.env.DB.batch([
    // Tidy up cards that expired more than a week ago.
    c.env.DB
      .prepare("DELETE FROM quests WHERE expires_at < ?")
      .bind(new Date(now.getTime() - 7 * 86_400_000).toISOString()),
    c.env.DB
      .prepare(
        `INSERT INTO quests (id, author_id, kind, title, details, tags, engagement, work_mode,
                             location, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        row.id, row.author_id, row.kind, row.title, row.details, row.tags,
        row.engagement, row.work_mode, row.location, row.created_at, row.expires_at,
      ),
  ]);
  return c.json({ quest: toQuest(row) }, 201);
});

/** The author can take their own card down. Server staff (Crew tier) can take down any. */
quests.delete("/:id", limit(RULES.removeQuest), async (c) => {
  const g = guard(c, "view");
  if ("fail" in g) return g.fail;
  const id = c.req.param("id");
  const target = await c.env.DB
    .prepare("SELECT author_id FROM quests WHERE id = ?")
    .bind(id)
    .first<{ author_id: string }>();
  if (!target) return c.json({ error: "That quest is already gone." }, 404);
  const isStaff = trustOfRow(g.row).tier.key === "crew";
  if (target.author_id !== g.row.id && !isStaff) {
    return c.json({ error: "You can only take down your own quests." }, 403);
  }
  await c.env.DB.prepare("DELETE FROM quests WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});
