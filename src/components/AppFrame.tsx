'use client';

import { usePathname } from 'next/navigation';
import { createContext, use, useEffect, type ReactNode } from 'react';
import { useOstatniaLekcja } from '@/lib/ostatnia';
import { odpornoscNaTlumacza } from '@/lib/odpornoscNaTlumacza';
import { SkipLink } from './ds';
import { Nawigacja } from './Nawigacja';
import { PasekModulu } from './PasekModulu';
import { Stopka } from './Stopka';

if (typeof window !== 'undefined') odpornoscNaTlumacza();

export type LekcjaNawigacji = { slug: string; tytul: string; progQuizu: number | null };
export type ModulNawigacji = { slug: string; id: string; tytul: string; lekcje: LekcjaNawigacji[] };

const Konspekt = createContext<ModulNawigacji[]>([]);

/** The course's ready modules and lessons, which the frame already has. */
export function useKonspekt() {
  return use(Konspekt);
}

/**
 * The frame around every page: the global navigation, the module bar on
 * module and lesson pages, the content and the footer. The landmarks Big Hat's
 * AppShell would provide are here by hand: header, nav, main and footer.
 */
export function AppFrame({ moduly, children }: { moduly: ModulNawigacji[]; children: ReactNode }) {
  const pathname = usePathname();
  const { zapamietaj } = useOstatniaLekcja();
  const biezacy = moduly.find((m) => pathname === `/moduly/${m.slug}` || pathname.startsWith(`/moduly/${m.slug}/`));
  const lekcja = biezacy && pathname.split('/')[3];

  useEffect(() => {
    if (biezacy && lekcja && biezacy.lekcje.some((l) => l.slug === lekcja)) zapamietaj(biezacy.slug, lekcja);
  }, [biezacy, lekcja, zapamietaj]);

  return (
    <Konspekt value={moduly}>
      <SkipLink>Przejdź do treści</SkipLink>
      <Nawigacja moduly={moduly} />
      {biezacy && <PasekModulu modul={biezacy} lekcja={lekcja} />}
      <main id="main-content" tabIndex={-1} className="tresc">
        {children}
      </main>
      <Stopka />
    </Konspekt>
  );
}
