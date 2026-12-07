/**
 * Branch-aware build entrypoint for `npm run build`.
 *
 * Runs plain `astro build` locally, in CI, and on Cloudflare Workers preview
 * branches. When running inside Cloudflare Workers Builds on the production
 * branch (`WORKERS_CI=1` and `WORKERS_CI_BRANCH=main`), automatically promotes
 * to a verified release build with `SITE_URL=https://ownyourintelligence.ai`
 * and executes `scripts/verify-release.mjs`.
 */
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { resolveBuildMode } from '../src/lib/build-mode.ts';

const mode = resolveBuildMode(process.env);
const env = { ...process.env };

if (mode.releaseBuild) {
  env.RELEASE_BUILD = '1';
  if (mode.siteUrl) {
    env.SITE_URL = mode.siteUrl;
  }
  console.log(
    `build: release mode active (SITE_URL=${env.SITE_URL ?? '<unset>'}, WORKERS_CI_BRANCH=${env.WORKERS_CI_BRANCH ?? '<none>'})`,
  );
} else {
  console.log(
    `build: plain preview mode (WORKERS_CI_BRANCH=${env.WORKERS_CI_BRANCH ?? '<local>'})`,
  );
}

execFileSync('npx', ['astro', 'build'], { stdio: 'inherit', env });

if (mode.releaseBuild) {
  execFileSync(process.execPath, ['scripts/verify-release.mjs'], { stdio: 'inherit', env });
}
