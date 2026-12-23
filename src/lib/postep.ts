'use client';

import { useCallback } from 'react';
import { dzisiaj, utworzMagazyn } from './magazyn';

/** Finished lessons, keyed "modul/lekcja", valued with the local date (YYYY-MM-DD) finished. */
export type Postep = Record<string, string>;

export function isPostep(value: unknown): value is Postep {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((v) => typeof v === 'string')
  );
}

const magazyn = utworzMagazyn<Postep>('wot:postep:v1', isPostep);

export const kluczLekcji = (modul: string, lekcja: string) => `${modul}/${lekcja}`;

/**
 * Course progress in localStorage. `postep` is `null` until the browser copy
 * has been read. `ustaw` returns whether the change was actually saved.
 */
export function usePostep() {
  const postep = magazyn.useMagazyn();

  const ustaw = useCallback((klucz: string, ukonczona: boolean) => {
    const next = { ...magazyn.odczytaj() };
    if (ukonczona) next[klucz] = next[klucz] ?? dzisiaj();
    else delete next[klucz];
    return magazyn.zapisz(next);
  }, []);

  return { postep, ustaw };
}
