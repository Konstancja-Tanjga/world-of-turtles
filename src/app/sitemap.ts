import type { MetadataRoute } from 'next';
import { gatunki, moduly } from '@/lib/content';
import { ADRES } from '@/lib/marka';

/** Every page. Modules, lessons and species come from the content; a new page outside them needs a line here. */
export default function sitemap(): MetadataRoute.Sitemap {
  const sciezki = [
    '',
    '/plan',
    '/gatunki',
    '/model',
    '/fiszki',
    '/wyscig',
    '/teksas',
    '/biblioteka',
    '/o-projekcie',
    ...moduly.flatMap((m) => [`/moduly/${m.slug}`, ...m.lekcje.map((l) => `/moduly/${m.slug}/${l.slug}`)]),
    ...gatunki.map((g) => `/gatunki/${g.id}`),
  ];
  return sciezki.map((s) => ({ url: `${ADRES}${s}` }));
}
