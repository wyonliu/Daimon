import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest').replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/launch',
          '/account',
          '/llms.txt',
          '/almanac',
          '/almanac/',
          '/zodiac/',
          '/fortune/',
          '/daily',
          '/oracle',
          '/bond',
          '/decisions',
          '/naming',
          '/timing',
          '/pricing',
          '/privacy',
          '/terms',
          '/refund',
        ],
        disallow: ['/api/', '/reading', '/pay', '/success', '/settings'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
