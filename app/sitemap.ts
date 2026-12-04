import type { MetadataRoute } from 'next';
import { SOON } from '@/lib/content';

const BASE = 'https://qrypto.network';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/how-it-works', '/news', '/about', '/privacy', ...Object.keys(SOON).map((s) => `/soon/${s}`)];
  return paths.map((p) => ({ url: BASE + p, lastModified: new Date('2026-12-04'), changeFrequency: p === '/news' ? 'daily' : 'monthly', priority: p === '' ? 1 : 0.6 }));
}
