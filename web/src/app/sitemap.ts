import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest';
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/daily`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/oracle`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/bond`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/match`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/decisions`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
  ];
}
