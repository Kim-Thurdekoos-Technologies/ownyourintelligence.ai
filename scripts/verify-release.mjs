/**
 * Post-build release gate for `npm run build:release`.
 *
 * Fails (exit 1) unless:
 *   1. No built text file in dist/ contains a localhost or 127.0.0.1 origin.
 *   2. Every built HTML page includes exactly one GA4 loader script and one
 *      `/ga-init.js` script inside `<head>`, and neither appears outside `<head>`.
 *   3. Cloudflare static config files (`_headers`, `_redirects`), `robots.txt`,
 *      and `sitemap-index.xml` exist in dist/, and `robots.txt` advertises the
 *      production sitemap.
 */
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { GA4_INIT_PATH, GA4_LOADER_URL } from '../src/lib/analytics.ts';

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

async function fileExists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

let files;
try {
  files = await walk(distDir);
} catch {
  console.error(`verify-release: cannot read ${distDir} — run npm run build:release first.`);
  process.exit(1);
}

const errors = [];
let htmlCount = 0;

for (const requiredFile of ['_headers', '_redirects', 'robots.txt', 'sitemap-index.xml']) {
  const candidate = path.join(distDir, requiredFile);
  if (!(await fileExists(candidate))) {
    errors.push(`missing required build artifact: ${requiredFile}`);
  }
}

const robotsPath = path.join(distDir, 'robots.txt');
if (await fileExists(robotsPath)) {
  const robots = await readFile(robotsPath, 'utf8');
  if (!robots.includes('Allow: /')) {
    errors.push('robots.txt: expected "Allow: /" in a release build');
  }
  if (!robots.includes('Sitemap: https://')) {
    errors.push('robots.txt: expected an absolute HTTPS Sitemap directive');
  }
}

for (const file of files) {
  if (!/\.(html|xml|txt|json|js|css)$/.test(file)) {
    continue;
  }
  const rel = path.relative(distDir, file);
  const text = await readFile(file, 'utf8');

  if (/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(text)) {
    errors.push(`${rel}: contains a local origin (check SITE_URL during build:release)`);
  }

  if (file.endsWith('.html')) {
    htmlCount += 1;
    const headEnd = text.indexOf('</head>');
    if (headEnd === -1) {
      errors.push(`${rel}: missing </head> closing tag`);
      continue;
    }
    const head = text.slice(0, headEnd);
    const loaderInHead = head.split(GA4_LOADER_URL).length - 1;
    const loaderTotal = text.split(GA4_LOADER_URL).length - 1;
    if (loaderInHead !== 1) {
      errors.push(`${rel}: expected 1 GA4 loader in <head>, found ${loaderInHead}`);
    } else if (loaderTotal !== loaderInHead) {
      errors.push(`${rel}: GA4 loader appears outside <head>`);
    }

    const initMarker = `src="${GA4_INIT_PATH}"`;
    const initInHead = head.split(initMarker).length - 1;
    const initTotal = text.split(initMarker).length - 1;
    if (initInHead !== 1) {
      errors.push(`${rel}: expected 1 ${GA4_INIT_PATH} script in <head>, found ${initInHead}`);
    } else if (initTotal !== initInHead) {
      errors.push(`${rel}: ${GA4_INIT_PATH} appears outside <head>`);
    }
  }
}

if (htmlCount === 0) {
  errors.push(`no HTML files found in ${distDir}`);
}

if (errors.length > 0) {
  console.error(`verify-release: FAILED with ${errors.length} error(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `verify-release: OK (${htmlCount} HTML pages verified with GA4 in <head> and zero local origins).`,
);
