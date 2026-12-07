# ownyourintelligence.ai

This repository holds the public editorial website for [Own Your Intelligence](https://ownyourintelligence.ai), built with [Astro 7](https://astro.build), [Tailwind CSS v4](https://tailwindcss.com), and [Cloudflare Workers with Static Assets](https://developers.cloudflare.com/workers/static-assets/).

This repository is public so collaborators, community members, and automated tools can propose essays, paper links, and site improvements through standard pull requests with automated verification and preview builds.

## Repository layout

```text
src/
  content/
    essays/         Markdown essays published at /essays/<slug>/
    papers/         Markdown entries for external papers listed at /papers/
  data/
    authors.json    Author profiles referenced by essays and papers
    site.ts         Site metadata, primary navigation, and repository URLs
  components/       Reusable Astro components (header, footer, GitHub edit links)
  layouts/          BaseLayout.astro (head metadata, canonical URL, release-gated GA4)
  lib/              Analytics gate, author lookup, and release origin validation
  pages/            Routes (/, /essays/, /papers/, /privacy/, /404, /robots.txt)
  styles/           Tailwind CSS v4 entry point and editorial prose styles
public/
  _headers          Cloudflare security headers (enforcing CSP, HSTS, Referrer-Policy)
  _redirects        Permanent 301 redirects for /whitepaper and /white-paper.pdf
  ga-init.js        External GA4 bootstrap loaded only on production release builds
  favicon.svg       Site icon
  images/           Static image assets referenced by content pages
scripts/
  audit-links.mjs   Internal link, asset, redirect, and anchor verifier for dist/
  build.mjs         Branch-aware build entrypoint (promotes Cloudflare Workers main builds to release mode)
  verify-release.mjs Post-build release gate (blocks localhost origins and checks GA4)
tests/
  unit/             Vitest unit, header posture, content contract, and doc-sync tests
  e2e/              Playwright and axe-core WCAG 2.2 AA browser checks
```

## Prerequisites

- Node.js 24 LTS (matching `.nvmrc`; minimum `>=22.23.4`)
- npm 9.6.5 or newer

## Local development

```bash
npm install
npm run dev          # Start local dev server at http://localhost:4321
```

| Command                                                         | What it does                                                                                                                              |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                                   | Start the local Astro dev server with live reload                                                                                         |
| `npm run build`                                                 | Build `dist/` in plain mode locally, in CI, and on preview branches; runs a verified release build in Cloudflare Workers Builds on `main` |
| `SITE_URL=https://ownyourintelligence.ai npm run build:release` | Build for production with GA4 enabled and run `scripts/verify-release.mjs`                                                                |
| `npm run preview`                                               | Serve the compiled `dist/` directory locally                                                                                              |
| `npm run lint`                                                  | Run ESLint and Prettier checks                                                                                                            |
| `npm run format`                                                | Auto-format repository files with Prettier                                                                                                |
| `npm run typecheck`                                             | Run `astro check` strict TypeScript validation                                                                                            |
| `npm test`                                                      | Run Vitest unit, security-header, content, and doc-sync suites                                                                            |
| `npm run audit:links`                                           | Check all internal links, assets, redirects, and anchors in `dist/`                                                                       |
| `npm run test:e2e`                                              | Run Playwright browser and axe-core WCAG 2.2 AA checks                                                                                    |
| `npm run wrangler:check`                                        | Validate `wrangler.jsonc` without deploying                                                                                               |

## Adding content

See [CONTRIBUTING.md](CONTRIBUTING.md) for a step-by-step guide that works directly in the GitHub web editor without installing local tools.

- **New essay:** Add a Markdown file under `src/content/essays/<slug>.md` referencing an author slug from `src/data/authors.json`, and open a pull request.
- **New paper:** Add a Markdown file under `src/content/papers/<slug>.md` with an `https://` `externalUrl`, and open a pull request.
- **White paper redirect:** `/whitepaper`, `/whitepaper/`, `/whitepaper/print`, `/whitepaper/print/`, and `/white-paper.pdf` permanently redirect to the latest public GitHub Release PDF in [`openteams-ai/inthub-whitepaper`](https://github.com/openteams-ai/inthub-whitepaper).

## Deployment and previews

- **CI checks (GitHub Actions):** Every pull request (including external forks) and push to `main` runs `.github/workflows/ci.yml` with zero cloud secrets and reports a single required check named `ci-ok`.
- **Previews and production (Cloudflare Workers Builds):** The repository connects natively to Cloudflare Workers Builds in the owner's Cloudflare account with a single Build command (`npm run build`), so no Cloudflare API token is stored in GitHub Secrets.
  - Non-production branches pushed to this repository build in plain mode and publish an isolated Workers Preview URL with no analytics and automatic `X-Robots-Tag: noindex`.
  - Merges to `main` set `WORKERS_CI=1` and `WORKERS_CI_BRANCH=main`, so `scripts/build.mjs` automatically runs the verified release build (`SITE_URL=https://ownyourintelligence.ai`, GA4 enabled, `Allow: /` in `robots.txt`, and `scripts/verify-release.mjs`) before Cloudflare deploys to production.

## Governance and review rules

- Three repository rulesets protect `main` and release tags: `protect-main-history` (blocks branch deletion and force pushes with no bypasses), `protect-release-tags` (immutable `v*` tags), and `main-governance` (pull requests only, **Squash and merge**, `ci-ok` passing, stale approvals dismissed on new pushes, and review threads resolved).
- Editorial maintainers belong to the `ownyourintelligence/editors` team (`Write` access), while org ownership and admin controls remain with `@athurdekoos`.
- `.github/CODEOWNERS` splits approvals by path:
  - Content and visual presentation changes (`src/content/`, `src/styles/`, `src/components/`, `src/pages/`, `src/data/authors.json`, `public/images/`, `public/favicon.svg`, `public/_redirects`) can be approved by either `@athurdekoos` or `@teoliphant`.
  - Core layout plumbing, CI workflows, security headers, analytics, dependencies, and deploy config (`src/layouts/`, `src/lib/`, `.github/`, `wrangler.jsonc`, `public/_headers`, `public/ga-init.js`, `scripts/`, `astro.config.mjs`, `package.json`, `tests/`) require approval from `@athurdekoos`.

## For AI agents

Read [AGENTS.md](AGENTS.md) before making any change. Automated tests enforce that documented commands and `CODEOWNERS` paths stay synchronized with the codebase.

## Licensing

- Source code, layouts, styles, tests, and build scripts are licensed under the [MIT License](LICENSE).
- Essays and written content under `src/content/` and `public/images/` are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-CONTENT).
