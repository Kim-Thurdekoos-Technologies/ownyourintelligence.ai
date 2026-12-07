import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/data/site.ts';

const repoRoot = path.resolve(import.meta.dirname, '../..');

function parseGlobalHeaders(raw: string): Record<string, string> {
  const headers: Record<string, string> = {};
  let inGlobal = false;
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      inGlobal = trimmed === '/*';
      continue;
    }
    if (!inGlobal) {
      continue;
    }
    const idx = trimmed.indexOf(':');
    if (idx > 0) {
      headers[trimmed.slice(0, idx).trim().toLowerCase()] = trimmed.slice(idx + 1).trim();
    }
  }
  return headers;
}

describe('security headers posture (public/_headers)', () => {
  const headersRaw = readFileSync(path.join(repoRoot, 'public/_headers'), 'utf8');
  const headers = parseGlobalHeaders(headersRaw);

  it('sets required baseline security headers', () => {
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(headers['strict-transport-security']).toContain('max-age=31536000');
    expect(headers['strict-transport-security']).toContain('includeSubDomains');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['permissions-policy']).toContain('microphone=()');
  });

  it('uses an enforcing CSP without unsafe-inline or unsafe-eval', () => {
    const csp = headers['content-security-policy'];
    expect(csp).toBeDefined();
    expect(headers['content-security-policy-report-only']).toBeUndefined();
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' https://www.googletagmanager.com");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'self'");
  });
});

describe('preserved whitepaper redirects (public/_redirects)', () => {
  const redirectsRaw = readFileSync(path.join(repoRoot, 'public/_redirects'), 'utf8');
  const rules = redirectsRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/));

  it('permanently redirects legacy whitepaper routes to the canonical public GitHub Release PDF', () => {
    const map = new Map(rules.map(([src, dest, code]) => [src, { dest, code }]));
    for (const legacyRoute of [
      '/whitepaper',
      '/whitepaper/',
      '/whitepaper/print',
      '/whitepaper/print/',
      '/white-paper.pdf',
    ]) {
      expect(map.get(legacyRoute)).toEqual({
        dest: SITE.whitepaperPdfUrl,
        code: '301',
      });
    }
  });
});
