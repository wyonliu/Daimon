import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/daily', '/oracle', '/bond', '/match', '/decisions', '/pricing'],
        disallow: ['/api/', '/reading'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
