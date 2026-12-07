# Agent Operating Manual (`AGENTS.md`)

This repository is a **public** open-source website maintained by multiple people and AI coding agents. Read this entire file before editing code, content, configuration, or documentation.

## 1. Public repository and security boundaries

- **Everything in this repository is public.** Never commit API tokens, personal Cloudflare account IDs (`account_id` must never appear in `wrangler.jsonc`), private internal links, email dumps, or unpublished confidential drafts.
- **Zero cloud secrets in GitHub Actions.** CI in `.github/workflows/ci.yml` must never require Cloudflare credentials or run `wrangler deploy`. Production and preview deployments are handled exclusively by Cloudflare Workers Builds (native Git integration).
- **Never widen CSP or drop security headers casually.** `public/_headers` enforces a strict Content Security Policy without `unsafe-inline` or `unsafe-eval`. Any change to `public/_headers` requires updating `tests/unit/headers-redirects.test.ts`, updating `src/pages/privacy.astro` if third-party data flows change, and explicit review from `@athurdekoos`.
- **Analytics are release-gated.** Google Analytics 4 (`G-6TRQE31F9H`) renders only when `RELEASE_BUILD=1` and `SITE_URL` is a public HTTPS origin (or when `scripts/build.mjs` detects Cloudflare Workers Builds running on `main` via `WORKERS_CI=1` and `WORKERS_CI_BRANCH=main`). Never inject third-party trackers into local dev, CI, or PR preview builds.

## 2. Scope and ownership boundaries

Check `.github/CODEOWNERS` before editing outside your task scope:

| Paths                                                                                                                         | Owners                        | Rule for agents                                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/`, `src/data/authors.json`, `public/images/`, `public/_redirects`                                                | `@athurdekoos`, `@teoliphant` | Content tasks must stay inside these paths.                                                                                                                                                                                                                                                   |
| `src/styles/`, `src/components/`, `src/pages/`, `public/favicon.svg`                                                          | `@athurdekoos`, `@teoliphant` | Visual and layout tasks may edit these paths; do not touch them during a content-only task. Self-host all fonts and assets (no external font CDNs or inline `<script>` or `<style>` blocks), keep element defaults inside `@layer base` for Tailwind v4, and keep WCAG 2.2 AA contrast clean. |
| `src/layouts/`, `src/lib/`, `scripts/`, `tests/`                                                                              | `@athurdekoos`                | Shared `<head>` plumbing, release gates, and test harnesses require `@athurdekoos` review.                                                                                                                                                                                                    |
| `.github/`, `wrangler.jsonc`, `public/_headers`, `public/ga-init.js`, `package.json`, `package-lock.json`, `astro.config.mjs` | `@athurdekoos`                | Never alter workflows, ruleset check names (`ci-ok`), security headers, dependencies, or deploy config unless explicitly asked.                                                                                                                                                               |

## 3. Keep documentation synchronized (mandatory)

Multiple humans and agents rely on these docs as ground truth. Whenever a PR changes any of the following, update the matching documentation **in the same PR**:

- **Scripts or commands changed in `package.json`:** update `README.md`, `AGENTS.md`, and `CONTRIBUTING.md`.
- **Content schema or folders changed in `src/content.config.ts` or `src/content/`:** update `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, and `.github/CODEOWNERS`.
- **Routes, redirects, headers, or analytics changed:** update `README.md`, `src/pages/privacy.astro` (if visitor data changes), and `SECURITY.md`.
- **CI jobs, deployment commands, or governance changed:** update `README.md`, `AGENTS.md`, and `.github/pull_request_template.md`.

`tests/unit/docs-sync.test.ts` runs in CI and fails automatically if `README.md`, `AGENTS.md`, or `CONTRIBUTING.md` references a missing `npm run` script, if `.github/CODEOWNERS` references a missing path, or if `wrangler.jsonc` introduces a hardcoded `account_id`.

## 4. Required local verification before opening a PR

Run the verification sequence on Node 24 (`node --version` should be `>=22.23.4`):

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run audit:links
SITE_URL=https://ownyourintelligence.ai npm run build:release
npm run wrangler:check
```

When changing templates, styles, routes, or navigation, also run browser and accessibility checks:

```bash
npm run test:e2e
```

After running `build:release` locally, do not commit anything inside `dist/` (it is gitignored).

## 5. Git and pull request workflow

- **Never push directly to `main`.** Always create a focused feature or content branch from `origin/main` (for example `content/add-essay-slug` or `fix/header-contrast`).
- **Keep PRs small and single-purpose.** Do not mix content edits with unrelated layout, dependency, or workflow changes.
- **Squash and merge only.** The repository uses squash-merge on `main` so GitHub signs the landing commit and preserves a linear history. Write a clear PR title and description because they become the squashed commit message.
- **Preserve the `ci-ok` check name.** The `main` branch ruleset requires the exact status check context `ci-ok`. Never rename the aggregator job id in `.github/workflows/ci.yml`.
- **Never run `wrangler deploy` against production manually** unless the repository owner explicitly instructs you to perform an emergency cutover.

## 6. Writing style for site content and docs

Write complete, plain sentences for readers who were not in your session. Avoid clipped shorthand or symbols like `+`, `w/`, or `->` in prose. Keep Markdown clean and link every external paper or repository using `https://`.
