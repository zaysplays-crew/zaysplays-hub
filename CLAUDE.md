# CLAUDE.md: SideQuests Board (public repo)

Rules for AI-assisted work in this repo. Humans: see `README.md`.

## ⚠️ Local-only material
- `private/` is **gitignored and local-only**. A pre-commit hook in `.githooks/` blocks committing it.
- **Never** copy, quote, summarise or reference anything from `private/` in tracked files, commit messages, PRs or issues. That includes this file.
- If you're asked to work on files inside `private/`, first read any `CLAUDE.md` inside that folder. Its rules apply there.

## What this is
A members-only "quest board" for the Zaysplays Discord community: job seekers and people hiring post flip cards, and trust pills come from Discord roles. Explicitly **not a LinkedIn clone**. Owner: Aakash (GitHub org `zaysplays-crew`).

## How Aakash wants to work here
- Claude drives the build. Ask only blocking questions, batched and numbered, with recommended defaults.
- Prefer shipping a working slice and iterating over long planning.
- Still confirm before anything outward-facing: pushing, deploying, creating accounts or resources, posting.

## Hard rules
- **No real member data** in code, tests, fixtures or screenshots. The demo data in `src/demo/` is fake on purpose. One exception: the link-preview image `public/og-image.png` features a single member who gave permission (confirmed by Aakash, 2026-12-12). Anyone else needs their permission first.
- **API safety:** every API route re-checks login and the gate on the server (never trust the browser). Changes need a matching `Origin` header. Validate all input with `shared/validate.ts`.
- **Changelog:** any change a member would notice (new feature, fix, look and feel) gets an entry at the top of `RELEASES` in `shared/changelog.ts`, plus `npm version <x.y.z> --no-git-tag-version`. Skip purely technical changes. **Add the entry only at release time, in the same commit that gets pushed.** Never leave an entry in the working tree for unpushed work, so What's New never gets ahead of the remote. Version rules are at the top of that file; a test keeps the list and `package.json` in sync.
- **Don't invent facts** about the server, its roles or its people. Role meanings come from Aakash (`shared/discord-config.ts`). If something's unknown, ask.
- **Discord data:** the site requests only the `identify` and `guilds.members.read` OAuth scopes. Never read messages, store tokens longer than needed, or scrape. Access tokens are revoked right after login and never saved. The one exception is a throwaway, zero-permission bot used by `npm run roles` to list role IDs; kick it and reset its token afterwards.
- **Secrets** live only in `.dev.vars` (local) or Cloudflare secrets (production), never in the repo.
- Trust and gate rules live **only** in `shared/trust.ts`, with tests in `shared/trust.test.ts`. The FAQ page renders from them, so the two never drift apart.

## Stack and versions
- React 19 + Vite 8 + React Router **7**. v8 exists, but we stay on the mature v7 line until there's a reason to move.
- Cloudflare Workers + Hono **4** (v5 was days old at setup). D1 holds members, sessions and quests (`migrations/`).
- `@cloudflare/vite-plugin` **1.x**. v2 (Dec 2026) replaced `wrangler.jsonc` with `cloudflare.config.ts`; migrate deliberately, not by accident.
- TypeScript 7 (strict) and Vitest 5.
- Always check npm for current versions. Prefer releases at least a couple of weeks old.

## Code conventions
- TypeScript strict, with no `any` unless a comment explains why. Give exported functions explicit return types.
- Components: small and typed, with co-located `.css`. Use tokens from `src/styles/tokens.css` only, no magic values.
- Accessibility: WCAG 2.2 AA, 44px targets, visible focus, `prefers-reduced-motion` (durations collapse to 0 via tokens), and `inert` on hidden flip-card faces.
- Mobile-first at 360px. Check there's no horizontal scroll.
- Run `npm run check` before calling anything done.
- Use Conventional Commits and short-lived branches. `main` is always deployable.
