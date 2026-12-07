/**
 * Zero-dependency internal link and asset verifier for `dist/`.
 *
 * Checks every internal `href` and `src` attribute in built HTML files against
 * actual files in `dist/` and rules in `dist/_redirects`. Also checks that
 * fragment identifiers (`#anchor`) match an element `id` on the target page.
 */
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const distDir = path.resolve(process.argv[2] ?? 'dist');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(fullPath) : [fullPath];
    }),
  );
  return nested.flat();
}

async function exists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function parseRedirectSources(text) {
  const sources = new Set();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }
    const [source] = line.split(/\s+/);
    if (source) {
      sources.add(source);
    }
  }
  return sources;
}

function extractIds(html) {
  const ids = new Set();
  const idRegex = /\sid=["']([^"']+)["']/gi;
  let match;
  while ((match = idRegex.exec(html)) !== null) {
    ids.add(match[1]);
  }
  return ids;
}

async function resolveTargetFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath);
  const direct = path.join(distDir, cleanPath.replace(/^\/+/, ''));
  if (cleanPath.endsWith('/')) {
    const idx = path.join(direct, 'index.html');
    return (await exists(idx)) ? idx : null;
  }
  if (await exists(direct)) {
    return direct;
  }
  const withIndex = path.join(direct, 'index.html');
  if (await exists(withIndex)) {
    return withIndex;
  }
  return null;
}

let files;
try {
  files = await walk(distDir);
} catch {
  console.error(`audit-links: cannot read ${distDir} — run npm run build first.`);
  process.exit(1);
}

const redirectsPath = path.join(distDir, '_redirects');
const redirectSources = (await exists(redirectsPath))
  ? parseRedirectSources(await readFile(redirectsPath, 'utf8'))
  : new Set();

const htmlFiles = files.filter((file) => file.endsWith('.html'));
const idCache = new Map();
for (const htmlFile of htmlFiles) {
  idCache.set(htmlFile, extractIds(await readFile(htmlFile, 'utf8')));
}

const errors = [];
let checkedCount = 0;

for (const htmlFile of htmlFiles) {
  const relSource = path.relative(distDir, htmlFile);
  const html = await readFile(htmlFile, 'utf8');
  const attrRegex = /\s(?:href|src)=["']([^"']+)["']/gi;
  let match;

  while ((match = attrRegex.exec(html)) !== null) {
    const rawTarget = match[1].trim();
    if (
      !rawTarget ||
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('tel:') ||
      rawTarget.startsWith('data:')
    ) {
      continue;
    }

    checkedCount += 1;
    const [pathAndQuery, hash] = rawTarget.split('#');
    const [pathname] = pathAndQuery.split('?');

    if (!pathname && hash) {
      const ids = idCache.get(htmlFile) ?? new Set();
      if (!ids.has(hash)) {
        errors.push(`${relSource}: broken same-page anchor "#${hash}"`);
      }
      continue;
    }

    const baseRoute = `/${path.dirname(relSource).replace(/^\.$/, '')}/`.replace(/\/+/g, '/');
    const resolvedPathname = pathname.startsWith('/')
      ? pathname
      : path.posix.resolve(baseRoute, pathname);

    if (redirectSources.has(resolvedPathname)) {
      continue;
    }

    const targetFile = await resolveTargetFile(resolvedPathname);
    if (!targetFile) {
      errors.push(`${relSource}: broken internal reference "${rawTarget}"`);
      continue;
    }

    if (hash && targetFile.endsWith('.html')) {
      const ids = idCache.get(targetFile) ?? new Set();
      if (!ids.has(hash)) {
        errors.push(
          `${relSource}: missing anchor "#${hash}" in ${path.relative(distDir, targetFile)}`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`audit-links: FAILED with ${errors.length} broken link(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `audit-links: OK (${checkedCount} internal links and assets verified across ${htmlFiles.length} HTML pages).`,
);
