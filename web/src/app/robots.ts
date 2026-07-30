import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon-aqa.pages.dev';
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/reading'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
