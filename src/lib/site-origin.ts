export const LOCAL_SITE_URL = 'http://localhost:4321';

export function isReleaseBuild(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === '1' || normalized === 'true';
}

export function resolveSiteOrigin(
  rawUrl: string | undefined,
  options: { releaseBuild: boolean },
): URL {
  const candidate = rawUrl?.trim();

  if (options.releaseBuild) {
    if (!candidate) {
      throw new Error(
        'RELEASE_BUILD=1 requires an explicit public HTTPS SITE_URL (for example SITE_URL=https://ownyourintelligence.ai).',
      );
    }
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') {
      throw new Error(`Release SITE_URL must use https:, received: ${parsed.href}`);
    }
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '::1' ||
      parsed.hostname.endsWith('.local')
    ) {
      throw new Error(`Release SITE_URL must not target a local host, received: ${parsed.href}`);
    }
    return parsed;
  }

  return new URL(candidate || LOCAL_SITE_URL);
}
