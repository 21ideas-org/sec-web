// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tower21.org',
  base: '/',
  // Tests symlink the locked node_modules tree into isolated site copies. Keep the
  // content store site-local so one fixture build cannot leak entries into another.
  cacheDir: './.astro-cache/',
  // Parallel fixture builds must also own the Vite dependency cache.
  vite: { cacheDir: './.astro-cache/vite' },
  integrations: [sitemap({
    filter: (page) => {
      const path = new URL(page).pathname;
      // The aliases serve full HTML for old links. Advertise only their canonical URLs.
      return !/^\/(?:en|about|feed|sources|subscribe|support)\/?$/.test(path)
        && !/^\/(?:incidents|updates)(?:\/|$)/.test(path);
    },
  })],
  // Не добавлять rehype-плагины и подсветку в critical path: approved target пишет
  // content create-only из sec-watcher-bot, а короткая сборка сужает окно custom 404.
});
