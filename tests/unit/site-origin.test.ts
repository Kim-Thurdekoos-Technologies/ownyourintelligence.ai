import { describe, expect, it } from 'vitest';
import { isReleaseBuild, LOCAL_SITE_URL, resolveSiteOrigin } from '../../src/lib/site-origin.ts';

describe('site-origin', () => {
  it('parses release build flags strictly', () => {
    expect(isReleaseBuild('1')).toBe(true);
    expect(isReleaseBuild('true')).toBe(true);
    expect(isReleaseBuild('TRUE')).toBe(true);
    expect(isReleaseBuild('0')).toBe(false);
    expect(isReleaseBuild(undefined)).toBe(false);
    expect(isReleaseBuild('')).toBe(false);
  });

  it('defaults plain builds to localhost when SITE_URL is omitted', () => {
    const url = resolveSiteOrigin(undefined, { releaseBuild: false });
    expect(url.href).toBe(`${LOCAL_SITE_URL}/`);
  });

  it('accepts a public HTTPS origin on release builds', () => {
    const url = resolveSiteOrigin('https://ownyourintelligence.ai', { releaseBuild: true });
    expect(url.href).toBe('https://ownyourintelligence.ai/');
  });

  it('rejects missing, HTTP, or local origins on release builds', () => {
    expect(() => resolveSiteOrigin(undefined, { releaseBuild: true })).toThrow(/SITE_URL/);
    expect(() =>
      resolveSiteOrigin('http://ownyourintelligence.ai', { releaseBuild: true }),
    ).toThrow(/https:/);
    expect(() => resolveSiteOrigin('https://localhost:4321', { releaseBuild: true })).toThrow(
      /local host/,
    );
    expect(() => resolveSiteOrigin('https://127.0.0.1:4321', { releaseBuild: true })).toThrow(
      /local host/,
    );
  });
});
