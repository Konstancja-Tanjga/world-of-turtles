'use client';

import Link from 'next/link';
import { kluczLekcji, usePostep } from '@/lib/postep';

/** The module's lessons with their state, in order. */
export function PostepModulu({ slug, lekcje }: { slug: string; lekcje: { slug: string; tytul: string }[] }) {
  const { postep } = usePostep();
  return (
    <ol className="lekcje-modulu">
      {lekcje.map((l, i) => {
        const gotowa = Boolean(postep?.[kluczLekcji(slug, l.slug)]);
        return (
          <li key={l.slug} data-gotowa={gotowa ? '' : undefined}>
            <Link href={`/moduly/${slug}/${l.slug}`}>
              <span className="lekcje-modulu__nr" aria-hidden="true">{gotowa ? '✓' : i + 1}</span>
              <span className="lekcje-modulu__tytul">
                {l.tytul}
                {gotowa && <span className="visually-hidden">, ukończona</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
