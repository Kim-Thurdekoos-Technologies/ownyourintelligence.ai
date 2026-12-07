import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/data/site.ts';

const repoRoot = path.resolve(import.meta.dirname, '../..');

describe('documentation and governance synchronization', () => {
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8')) as {
    scripts: Record<string, string>;
  };

  it('verifies every documented npm script exists in package.json', () => {
    const docFiles = ['README.md', 'AGENTS.md', 'CONTRIBUTING.md'];
    const scriptRefRegex = /npm run ([a-zA-Z0-9:_-]+)/g;

    for (const docFile of docFiles) {
      const text = readFileSync(path.join(repoRoot, docFile), 'utf8');
      const matches = [...text.matchAll(scriptRefRegex)];
      expect(matches.length, `${docFile} should document npm scripts`).toBeGreaterThan(0);
      for (const match of matches) {
        const scriptName = match[1];
        expect(
          pkg.scripts[scriptName],
          `${docFile} references missing npm script "${scriptName}"`,
        ).toBeDefined();
      }
    }
  });

  it('verifies CLAUDE.md points agents to AGENTS.md', () => {
    const claudeMd = readFileSync(path.join(repoRoot, 'CLAUDE.md'), 'utf8');
    expect(claudeMd).toContain('AGENTS.md');
  });

  it('verifies every non-wildcard path in .github/CODEOWNERS exists', () => {
    const codeownersPath = path.join(repoRoot, '.github/CODEOWNERS');
    const lines = readFileSync(codeownersPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));

    expect(lines.length).toBeGreaterThan(0);

    for (const line of lines) {
      const [pattern] = line.split(/\s+/);
      if (pattern === '*' || pattern.includes('*')) {
        continue;
      }
      const relativeTarget = pattern.replace(/^\/+/, '').replace(/\/+$/, '');
      expect(
        existsSync(path.join(repoRoot, relativeTarget)),
        `CODEOWNERS pattern "${pattern}" does not exist at "${relativeTarget}"`,
      ).toBe(true);
    }
  });

  it('keeps personal Cloudflare account_id out of public wrangler.jsonc', () => {
    const wranglerRaw = readFileSync(path.join(repoRoot, 'wrangler.jsonc'), 'utf8');
    expect(wranglerRaw).not.toMatch(/"account_id"\s*:/);
  });

  it('points SITE.repoUrl to the ownyourintelligence GitHub organization', () => {
    expect(SITE.repoUrl).toBe('https://github.com/ownyourintelligence/ownyourintelligence.ai');
  });
});
