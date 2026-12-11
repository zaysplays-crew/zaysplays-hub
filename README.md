# 📜 Side-Quest Board · Zaysplays

A members-only board where people from the **Zaysplays Discord community** find work, hire, and help each other. Think *quest board*, not LinkedIn: no feeds, no likes, no follower counts.

- **Flip cards:** the front is the quest ("Looking for work" or "Hiring / needs help"). The back is the person: bio, level, time in the server.
- **Trust pills:** a coloured pill next to each name shows how long and how deeply someone's been part of the server, worked out automatically from their Discord roles. See [How trust works](src/pages/TrustFaq.tsx), or `/quests/how-trust-works` on the site.
- **Members only:** you log in with Discord, and you must be in the server with a Discord account at least 30 days old. Posting needs Arcane Level 5+.
- **Fresh by default:** cards expire after 30 days.

> **Status: early test version.** Discord login, the database and posting all work locally. It isn't deployed yet, so it's only for trusted testers for now.

## Getting started (about 5 minutes)

You need [Node.js](https://nodejs.org) 22+ and Git.

```bash
git clone <this repo>
cd <repo folder>
npm install          # also switches on our git safety hooks
npm run dev:demo     # → http://localhost:5173, fake members, no setup needed
```

### Demo mode (no setup)

`npm run dev:demo` runs with made-up members and nothing is saved.
- Use the yellow **"Pretend to be"** bar to switch between fake members (Crew, Trusted, OG, Regular, New, and a too-new account).
- Open it as a specific member: `/quests?as=demo-crew`, `?as=demo-platform4` (can view, can't post), or `?as=demo-fresh` (account too new).

### Real mode (Discord login)

You need your own Discord application (free), so you never touch anyone else's secrets:

1. Create an app at the [Discord Developer Portal](https://discord.com/developers/applications). Under **OAuth2**, add the redirect `http://localhost:5173/api/auth/callback`.
2. Copy `.dev.vars.example` to `.dev.vars` and fill in the Client ID and Client Secret. This file is gitignored.
3. `npm run dev`. This sets up a local database, then starts the site.

Only members of the Zaysplays server can get in, so real mode needs you to be in the server.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Real mode: Discord login + local database, with hot reload. The API runs in the real Cloudflare Workers runtime. |
| `npm run dev:demo` | Demo mode: fake members, no login or setup |
| `npm run db:local` | Create or update the local database (`npm run dev` does this for you) |
| `npm run roles` | Maintainers: list the server's roles and IDs (needs a temporary bot token, see `scripts/fetch-roles.mjs`) |
| `npm test` | Unit tests for the trust and gate rules |
| `npm run typecheck` | TypeScript checks (front end + Worker) |
| `npm run check` | Typecheck + tests + production build. Run this before every PR. |
| `npm run deploy` | Build and deploy to Cloudflare (maintainers only) |

## How it's built

| Part | Tech | Where |
|---|---|---|
| Pages | React + Vite + React Router | `src/` |
| API | Cloudflare Worker + Hono | `worker/` |
| Trust and gate rules | Plain TypeScript, unit-tested, shared by both | `shared/trust.ts` |
| Input rules (titles, tags, links) | Plain TypeScript, unit-tested, shared by both | `shared/validate.ts` |
| Discord role IDs | Config (not secret) | `shared/discord-config.ts` |
| Database | Cloudflare D1 (SQLite) | `migrations/` |
| Hosting | Cloudflare Workers, free plan | `wrangler.jsonc` |

Design tokens (colours, type, spacing, motion) live in `src/styles/tokens.css`. Please don't hard-code colours or sizes in components.

## Contributing

1. Fork the repo, then make a branch: `feat/…`, `fix/…` or `docs/…`.
2. Make your change and run `npm run check`. If members would notice it, add it to the changelog (`shared/changelog.ts`, see the notes at the top of the file).
3. Open a PR with a short description and a screenshot for UI changes.

House rules:
- **Privacy first.** Never put real members' names, handles or photos in code, tests or screenshots. Use the fake demo members.
- **Not LinkedIn.** If a feature makes it feel like LinkedIn, it probably doesn't belong.
- **Accessible.** Use keyboard-friendly, labelled controls, 44px tap targets and reduced-motion support.
- **Secrets never go in the repo.** Copy `.dev.vars.example` to `.dev.vars` for local secrets.

## Disclaimer

An unofficial community project by members of the Zaysplays Discord server. Not affiliated with José Covaco.

## License

[MIT](LICENSE)
