import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const THIN_CATEGORIES = ['emotions']; // оновлюйте, коли категорія стане достатньо великою

export default defineConfig({
  // Replace with your real domain once you have one — needed for correct
  // canonical URLs and sitemap generation.
  site: 'https://oneirahome.com',
  integrations: [sitemap({
    filter: (page) =>
        !/\/\d+\/?$/.test(page) &&
        !THIN_CATEGORIES.some((c) => page.endsWith(`/categories/${c}/`)),
  })],
});
