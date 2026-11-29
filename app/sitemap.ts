import type { MetadataRoute } from 'next';
import { getLists } from '@/lib/data';
import { PLATFORMS, OTT_SLUG } from '@/lib/format';
import { absolute } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { movies, news, people, asOf } = await getLists();
  const lastModified = asOf;
  const top = ['/', '/streaming-now', '/in-theatres', '/tv-premieres', '/news'].map((p) => ({ url: absolute(p), lastModified, changeFrequency: 'daily' as const, priority: p === '/' ? 1 : 0.9 }));
  return [
    ...top,
    ...PLATFORMS.map((p) => ({ url: absolute(`/ott/${OTT_SLUG[p]}`), lastModified, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...movies.map((m) => ({ url: absolute(`/movie/${m.slug}`), lastModified, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...news.map((a) => ({ url: absolute(`/news/${a.slug}`), lastModified: a.date, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...people.map((p) => ({ url: absolute(`/star/${p.slug}`), lastModified, changeFrequency: 'weekly' as const, priority: 0.5 })),
  ];
}
