import { isReleaseBuild } from './site-origin.ts';

export const GA4_MEASUREMENT_ID = 'G-6TRQE31F9H';
export const GA4_LOADER_URL = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
export const GA4_INIT_PATH = '/ga-init.js';

export function shouldInjectAnalytics(releaseEnv: string | undefined): boolean {
  return isReleaseBuild(releaseEnv);
}
