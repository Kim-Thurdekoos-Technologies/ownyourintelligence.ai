import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/data/site.ts';
import { resolveBuildMode } from '../../src/lib/build-mode.ts';

describe('resolveBuildMode', () => {
  it('defaults to plain mode locally and in GitHub Actions', () => {
    expect(resolveBuildMode({})).toEqual({
      releaseBuild: false,
      siteUrl: undefined,
    });
    expect(resolveBuildMode({ CI: 'true' })).toEqual({
      releaseBuild: false,
      siteUrl: undefined,
    });
  });

  it('keeps Cloudflare Workers preview branches in plain mode without analytics', () => {
    expect(
      resolveBuildMode({
        WORKERS_CI: '1',
        WORKERS_CI_BRANCH: 'content/new-essay',
      }),
    ).toEqual({
      releaseBuild: false,
      siteUrl: undefined,
    });
  });

  it('promotes Cloudflare Workers production main builds to release mode automatically', () => {
    expect(
      resolveBuildMode({
        WORKERS_CI: '1',
        WORKERS_CI_BRANCH: 'main',
      }),
    ).toEqual({
      releaseBuild: true,
      siteUrl: SITE.productionUrl,
    });
  });

  it('preserves explicit RELEASE_BUILD=1 overrides', () => {
    expect(
      resolveBuildMode({
        RELEASE_BUILD: '1',
        SITE_URL: 'https://staging.ownyourintelligence.ai',
      }),
    ).toEqual({
      releaseBuild: true,
      siteUrl: 'https://staging.ownyourintelligence.ai',
    });
  });
});
