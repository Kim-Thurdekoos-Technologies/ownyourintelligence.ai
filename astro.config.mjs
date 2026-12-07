// @ts-check
import process from 'node:process';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { isReleaseBuild, resolveSiteOrigin } from './src/lib/site-origin.ts';

const releaseBuild = isReleaseBuild(process.env.RELEASE_BUILD);
const site = resolveSiteOrigin(process.env.SITE_URL, { releaseBuild });

export default defineConfig({
  site: site.href,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
    }),
  ],
  build: {
    inlineStylesheets: 'never',
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
