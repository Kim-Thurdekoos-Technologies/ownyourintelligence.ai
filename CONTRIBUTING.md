# Contributing to ownyourintelligence.ai

We welcome new essays, paper links, corrections, and site improvements through GitHub pull requests. You do not need to install developer tools to edit or propose content.

## Option A: Edit or propose content in the GitHub web editor (no CLI needed)

1. **Edit an existing essay:** Click **Edit this page on GitHub** at the bottom of any essay on `ownyourintelligence.ai` (or open a file under `src/content/essays/` directly on GitHub) and click the pencil icon.
2. **Add a new essay:** Navigate to `src/content/essays/` on GitHub, click **Add file** and then **Create new file**, name it `<your-slug>.md`, and include the frontmatter template below.
3. **Add a new paper link:** Navigate to `src/content/papers/`, create `<paper-slug>.md` with the paper frontmatter template below, and link to its `https://` URL.
4. **Add yourself as an author (first time only):** Add an entry to `src/data/authors.json` with a lowercase hyphenated `slug`.
5. Click **Commit changes**, choose **Create a new branch for this commit and start a pull request**, fill out the PR checklist, and submit.

GitHub automatically signs web-editor commits and runs CI checks on your pull request.

### Essay frontmatter template

```yaml
---
title: 'Your Essay Title'
description: 'A concise one-sentence summary (10 to 240 characters).'
author: 'travis-oliphant'
publishedDate: 2026-12-07
tags:
  - owned-intelligence
draft: false
---
```

### Paper frontmatter template

```yaml
---
title: 'Paper Title'
summary: 'A concise summary of the paper (10 to 320 characters).'
authors:
  - travis-oliphant
publishedDate: 2026-12-07
status: 'Published'
externalUrl: 'https://example.org/path-to-paper.pdf'
repoUrl: 'https://github.com/org/repo'
featured: false
---
```

## Option B: Develop locally

External contributors should fork this repository; invited collaborators with write access can create branches directly in this repository (branches in this repository automatically receive a Cloudflare Workers preview URL on the PR).

```bash
git checkout -b content/my-essay
npm install
npm run dev
```

Before opening a pull request, run the local checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run audit:links
```

If you changed templates, styles, routes, or build scripts, also run:

```bash
SITE_URL=https://ownyourintelligence.ai npm run build:release
npm run test:e2e
```

## Reviews, previews, and merging

- Every pull request runs automated GitHub Actions checks (`ci-ok`).
- Branches created directly in this repository receive a live Cloudflare Workers Preview URL so reviewers can inspect rendered layout and links before merging. External fork PRs run full GitHub Actions CI checks without executing untrusted code inside the owner's Cloudflare account.
- Content PRs (`src/content/`, `public/images/`, `public/_redirects`) require 1 approval from `@athurdekoos` or `@teoliphant`.
- Site code, workflow, header, and deployment config PRs require approval from `@athurdekoos`.
- Pull requests are merged using **Squash and merge** so `main` stays clean and every landed commit carries a verified GitHub signature.

## Keep docs current

If your pull request adds or renames scripts, routes, content collections, or workflow behavior, update `README.md`, `CONTRIBUTING.md`, and `AGENTS.md` in the same pull request.

## Licensing

By contributing, you agree that code contributions are licensed under the [MIT License](LICENSE) and written content under `src/content/` and `public/images/` is licensed under [CC BY 4.0](LICENSE-CONTENT).
