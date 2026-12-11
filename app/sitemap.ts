import type { MetadataRoute } from 'next';
import { destinations } from '@/lib/destinations';
import { SITE_URL } from '@/lib/assetPath';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/explore', '/culture', '/plan', '/credits', ...destinations.map((item) => `/destinations/${item.slug}`)].map((path) => ({
    url: `${SITE_URL}${path}/`, changeFrequency: 'monthly', priority: path === '' ? 1 : 0.7,
  }));
}
