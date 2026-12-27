import type { MetadataRoute } from 'next';
import { ADRES } from '@/lib/marka';

/** The course is open to search engines; the sitemap lists its pages. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${ADRES}/sitemap.xml` };
}
