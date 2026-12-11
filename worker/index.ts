/**
 * Cloudflare Worker: the server side of the site.
 * Right now: a health check. Next slice: Discord login + saving quests in D1.
 */
import { Hono } from "hono";

export interface Env {
  /** Set in .dev.vars locally and as Cloudflare secrets in production. */
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
}

const app = new Hono<{ Bindings: Env }>();

app.get("/api/health", (c) => c.json({ ok: true, service: "side-quest-board" }));

app.all("/api/*", (c) => c.json({ error: "Not built yet (demo mode)." }, 501));

export default app;
