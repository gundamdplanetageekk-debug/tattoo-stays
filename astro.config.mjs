import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import meta from './src/data/meta.json' with { type: 'json' };

export default defineConfig({
  site: meta.siteUrl,
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
