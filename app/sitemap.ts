import type { MetadataRoute } from 'next';
import { pages, exampleTopics } from '@/src/lib/marketing/menu';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://app.lembar.web.id';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...Object.values(pages), ...exampleTopics.map((item) => item.path)].map((path) => ({
    url: SITE_URL + path,
    changeFrequency: ['/syarat', '/privasi'].includes(path)
      ? 'yearly'
      : ['', '/blog', '/generator-soal-ai'].includes(path)
        ? 'weekly'
        : 'monthly',
    priority: !path ? 1 : path === '/generator-soal-ai' ? 0.9 : 0.7,
  }));
}
