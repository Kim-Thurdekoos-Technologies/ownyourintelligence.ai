import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUTHORS, getAuthor, listAuthorSlugs } from '../../src/lib/authors.ts';

const repoRoot = path.resolve(import.meta.dirname, '../..');

function readFrontmatterBlock(filePath: string): string {
  const text = readFileSync(filePath, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error(`${filePath}: missing YAML frontmatter block`);
  }
  return match[1];
}

describe('authors and content contracts', () => {
  it('defines unique lowercase author slugs in src/data/authors.json', () => {
    const slugs = listAuthorSlugs();
    expect(slugs.length).toBeGreaterThan(0);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const author of AUTHORS) {
      expect(author.slug).toMatch(/^[a-z0-9-]+$/);
      expect(getAuthor(author.slug).name).toBe(author.name);
      if (author.github) {
        expect(author.github).toMatch(/^https:\/\/github\.com\//);
      }
    }
  });

  it('ensures every essay references a registered author', () => {
    const essaysDir = path.join(repoRoot, 'src/content/essays');
    const files = readdirSync(essaysDir).filter((file) => file.endsWith('.md'));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const fm = readFrontmatterBlock(path.join(essaysDir, file));
      const authorMatch = fm.match(/^author:\s*["']?([^"'\r\n]+)["']?/m);
      expect(authorMatch, `${file} must declare an author`).not.toBeNull();
      expect(() => getAuthor(authorMatch![1].trim())).not.toThrow();
    }
  });

  it('ensures every paper links to an HTTPS URL and registered authors', () => {
    const papersDir = path.join(repoRoot, 'src/content/papers');
    const files = readdirSync(papersDir).filter((file) => file.endsWith('.md'));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const fm = readFrontmatterBlock(path.join(papersDir, file));
      const urlMatch = fm.match(/^externalUrl:\s*["']?([^"'\r\n]+)["']?/m);
      expect(urlMatch, `${file} must declare externalUrl`).not.toBeNull();
      expect(urlMatch![1].trim()).toMatch(/^https:\/\//);

      const authorLines = [...fm.matchAll(/^\s+-\s+([a-z0-9-]+)\s*$/gm)].map((m) => m[1]);
      expect(authorLines.length, `${file} must list at least one author`).toBeGreaterThan(0);
      for (const slug of authorLines) {
        expect(() => getAuthor(slug)).not.toThrow();
      }
    }
  });
});
