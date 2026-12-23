'use client';

import { useKontynuuj, type KonspektKursu } from '@/lib/kontynuuj';
import { ButtonLink } from './ButtonLink';

/** "Zacznij kurs" on a first visit, "Kontynuuj" after; lesson 1 before the stores are read. */
export function StartKursu({ moduly }: { moduly: KonspektKursu }) {
  const k = useKontynuuj(moduly);
  if (k.stan === 'lekcja') return <ButtonLink href={k.href}>{k.etykieta}</ButtonLink>;
  if (k.stan === 'ukonczony') return <ButtonLink href="/wyscig">Zmierz się z żółwiem Teksas</ButtonLink>;
  const m = moduly[0];
  return m ? <ButtonLink href={`/moduly/${m.slug}/${m.lekcje[0].slug}`}>Zacznij kurs</ButtonLink> : null;
}
