/**
 * Cloudflare Worker: the server side of the site.
 * Discord login, sessions, and the board's data (in D1).
 */
import { Hono } from "hono";
import { auth, me } from "./auth";
import { quests } from "./quests";
import { loadMember, type AppEnv } from "./session";

export type { Env } from "./session";

const app = new Hono<AppEnv>();

// Never cache API answers; always label them as data.
app.use("/api/*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
  c.header("X-Content-Type-Options", "nosniff");
});

// CSRF guard: anything that changes data must come from our own pages.
app.use("/api/*", async (c, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(c.req.method)) {
    if (c.req.header("Origin") !== new URL(c.req.url).origin) {
      return c.json({ error: "Request blocked: wrong origin." }, 403);
    }
  }
  await next();
});

app.get("/api/health", (c) => c.json({ ok: true, service: "side-quest-board" }));

app.use("/api/*", loadMember);
app.route("/api/auth", auth);
app.route("/api/me", me);
app.route("/api/quests", quests);

app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));

app.onError((err, c) => {
  console.error("unhandled:", err instanceof Error ? err.message : "unknown");
  return c.json({ error: "Something went wrong on our side." }, 500);
});

export default app;
