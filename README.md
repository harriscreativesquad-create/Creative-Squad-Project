# LocalGrowth AI

An AI-powered local SEO and reputation-management platform for small businesses. It scores a business's local SEO / Google Business Profile, tracks keyword rankings, monitors and helps respond to reviews, analyzes competitors, and generates AI content — with dedicated landing pages for industries like real estate, hotels, restaurants, and salons.

Built with:

- **Frontend:** React 19 + Vite + TypeScript, Tailwind CSS v4, Radix UI, React Router, TanStack Query, Recharts
- **Backend:** [Convex](https://convex.dev) (database, queries/mutations/actions)
- **Auth:** [Hercules](https://hercules.app) OIDC (`@usehercules/auth`)
- **AI:** OpenAI-compatible calls routed through the Hercules API

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in the values described below
pnpm dev                     # http://localhost:5173
```

The marketing/landing pages work with no backend configured. Everything behind sign-in (dashboard, audits, reviews, keywords, competitors, AI content) needs a live Convex deployment and Hercules OIDC app — see [Environment variables](#environment-variables).

### Other scripts

```bash
pnpm build           # tsc -b && vite build
pnpm test            # vitest (convex + frontend test projects)
pnpm lint            # eslint . --max-warnings=0
pnpm prettier-check  # prettier --check .
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where it's used | Notes |
| --- | --- | --- |
| `VITE_CONVEX_URL` | frontend | Your Convex deployment URL |
| `VITE_HERCULES_OIDC_AUTHORITY` | frontend | Hercules OIDC issuer |
| `VITE_HERCULES_OIDC_CLIENT_ID` | frontend | Hercules OIDC client id |

The Convex deployment itself also needs server-side env vars (set with `npx convex env set NAME value`, not in this repo):

| Variable | Used by |
| --- | --- |
| `HERCULES_OIDC_AUTHORITY`, `HERCULES_OIDC_CLIENT_ID` | `convex/auth.config.ts` — validates auth tokens |
| `HERCULES_API_KEY` | `convex/aiActions.ts`, `contentAction.ts`, `auditAction.ts`, `billing.ts` — AI content generation and billing |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `convex/gscAction.ts` — Google Search Console OAuth integration |

None of these secrets are (or should be) committed to this repository.

## Restoring the Convex database

If you have a Convex export (`npx convex export`), restore it into your own deployment directly — don't commit it to git, it contains real user data:

```bash
npx convex import --table <table_name> path/to/documents.jsonl
```

or, for a full snapshot zip:

```bash
npx convex import path/to/snapshot.zip
```

## What was verified in this pass

- `pnpm install` — resolves cleanly (all `@usehercules/*` packages are public npm packages)
- `pnpm build` (`tsc -b && vite build`) — passes with zero errors
- `pnpm lint` — passes with zero warnings
- `pnpm test` — runs (no test files currently exist in this project)
- `pnpm dev` — dev server boots and the landing page renders correctly end-to-end (verified with a headless browser)
- Fixed a real bug: `convex/gscAction.ts` referenced a non-existent `internal.gscAction.getUserKeywords` function (Google Search Console keyword sync would have thrown at runtime). Added the missing `internal` query in `convex/keywords.ts`.

Authenticated flows (dashboard, AI content generation, GSC sync, billing) could not be exercised end-to-end here since they require a live Convex deployment plus real Hercules OIDC and API credentials, none of which are available in this environment. Once you set the environment variables above against your own Convex/Hercules project, those flows should work as implemented.
