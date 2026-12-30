import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'server',
  session: {
    driver: 'memory',
  },
  adapter: cloudflare({
    imageService: 'passthrough',
    platformProxy: {
      enabled: true,
    },
  }),
  integrations: [preact({ compat: true })],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      // Ensure React/Preact compat works cleanly in Cloudflare Workers runtime
      conditions: ['workerd', 'worker', 'browser'],
    },
  },
});
