import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  GA4_INIT_PATH,
  GA4_LOADER_URL,
  GA4_MEASUREMENT_ID,
  shouldInjectAnalytics,
} from '../../src/lib/analytics.ts';

const repoRoot = path.resolve(import.meta.dirname, '../..');

describe('analytics configuration', () => {
  it('pins the approved GA4 measurement ID and external bootstrap', () => {
    expect(GA4_MEASUREMENT_ID).toBe('G-6TRQE31F9H');
    expect(GA4_LOADER_URL).toBe('https://www.googletagmanager.com/gtag/js?id=G-6TRQE31F9H');
    expect(GA4_INIT_PATH).toBe('/ga-init.js');

    const initScript = readFileSync(path.join(repoRoot, 'public/ga-init.js'), 'utf8');
    expect(initScript).toContain(GA4_MEASUREMENT_ID);
  });

  it('enables analytics only for explicit release builds', () => {
    expect(shouldInjectAnalytics(undefined)).toBe(false);
    expect(shouldInjectAnalytics('')).toBe(false);
    expect(shouldInjectAnalytics('0')).toBe(false);
    expect(shouldInjectAnalytics('false')).toBe(false);
    expect(shouldInjectAnalytics('1')).toBe(true);
    expect(shouldInjectAnalytics('true')).toBe(true);
  });
});
