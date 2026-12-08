import type { MetadataRoute } from 'next';

const BASE = 'https://qrypto.network';
const SOON_SLUGS = ['check', 'warning', 'protect', 'scores'];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/how-it-works', '/news', '/experts', '/privacy', ...SOON_SLUGS.map((s) => `/soon/${s}`)];
  return paths.map((p) => ({ url: BASE + p, lastModified: new Date('2026-12-08'), changeFrequency: p === '/news' ? 'daily' : 'monthly', priority: p === '' ? 1 : 0.6 }));
}
