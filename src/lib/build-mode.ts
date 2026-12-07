import { SITE } from '../data/site.ts';
import { isReleaseBuild } from './site-origin.ts';

export interface BuildMode {
  releaseBuild: boolean;
  siteUrl: string | undefined;
}

/**
 * Resolves whether a build should run in production release mode.
 *
 * - Explicit `RELEASE_BUILD=1|true` always triggers release mode (requiring an
 *   explicit public HTTPS `SITE_URL`).
 * - Inside Cloudflare Workers Builds (`WORKERS_CI=1`), builds on the production
 *   branch (`WORKERS_CI_BRANCH=main`) automatically run in release mode with
 *   `SITE.productionUrl` unless `SITE_URL` overrides it.
 * - Preview branches, local builds, and GitHub Actions plain builds stay in
 *   non-release mode (zero third-party analytics and `Disallow: /` in robots.txt).
 */
export function resolveBuildMode(env: Record<string, string | undefined>): BuildMode {
  if (isReleaseBuild(env.RELEASE_BUILD)) {
    return {
      releaseBuild: true,
      siteUrl: env.SITE_URL,
    };
  }

  const isCloudflareProd = env.WORKERS_CI === '1' && env.WORKERS_CI_BRANCH === SITE.repoBranch;
  if (isCloudflareProd) {
    return {
      releaseBuild: true,
      siteUrl: env.SITE_URL?.trim() || SITE.productionUrl,
    };
  }

  return {
    releaseBuild: false,
    siteUrl: env.SITE_URL,
  };
}
