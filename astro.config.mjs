// @ts-check
import { defineConfig } from 'astro/config';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://kue-basah-mauve.vercel.app',
  output: 'server',
  adapter: vercel()
});
