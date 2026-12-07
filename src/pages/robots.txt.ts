import type { APIRoute } from 'astro';
import { isReleaseBuild } from '../lib/site-origin.ts';

export const GET: APIRoute = ({ site }) => {
  const release = isReleaseBuild(process.env.RELEASE_BUILD);
  const body = release
    ? [
        'User-agent: *',
        'Allow: /',
        `Sitemap: ${new URL('/sitemap-index.xml', site).href}`,
        '',
      ].join('\n')
    : ['User-agent: *', 'Disallow: /', ''].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
