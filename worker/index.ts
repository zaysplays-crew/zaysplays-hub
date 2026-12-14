/**
 * Cloudflare Worker: the server side of the site.
 * Discord login, sessions, and the board's data (in D1).
 */
import { Hono } from "hono";
import { auth, me } from "./auth";
import { quests } from "./quests";
import { limit, limitReads, RULES } from "./ratelimit";
import { loadMember, type AppEnv } from "./session";

export type { Env } from "./session";

const app = new Hono<AppEnv>();

// Never cache API answers; always label them as data.
app.use("/api/*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
  c.header("X-Content-Type-Options", "nosniff");
});

const MAX_BODY_BYTES = 16_384; // our biggest request is a ~1 KB quest

// Guards for anything that changes data: it must come from our own pages, and stay small.
app.use("/api/*", async (c, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(c.req.method)) {
    if (c.req.header("Origin") !== new URL(c.req.url).origin) {
      return c.json({ error: "Request blocked: wrong origin." }, 403);
    }
    const size = Number(c.req.header("Content-Length") ?? 0);
    if (size > MAX_BODY_BYTES || c.req.header("Transfer-Encoding")) {
      return c.json({ error: "That request is too large." }, 413);
    }
  }
  await next();
});

// Reads are limited by Cloudflare's built-in limiter (100 a minute per visitor).
app.use("/api/*", limitReads);

app.get("/api/health", (c) => c.json({ ok: true, service: "sidequests" }));

app.use("/api/*", loadMember);

// Safety net: no one can change things more than 30 times a minute, whatever they do.
app.use("/api/*", async (c, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(c.req.method)) return next();
  // Turning cards over has its own limit, so browsing never eats the allowance for posting.
  if (c.req.path === "/api/me/flips") return next();
  return limit(RULES.write)(c, next);
});
app.route("/api/auth", auth);
app.route("/api/me", me);
app.route("/api/quests", quests);

app.all("/api/*", (c) => c.json({ error: "Not found." }, 404));

app.onError((err, c) => {
  console.error("unhandled:", err instanceof Error ? err.message : "unknown");
  return c.json({ error: "Something went wrong on our side." }, 500);
});

export default app;
