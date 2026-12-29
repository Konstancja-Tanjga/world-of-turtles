'use client';

import { useCallback } from 'react';
import { utworzMagazyn } from './magazyn';

/** The tortoise's file: what the owner writes down. Nothing in it is filled in for them. */
export type Pomiar = { data: string; masa?: number; dlugosc?: number; notatka?: string };
export type Karta = {
  profil?: Record<string, string>;
  pomiary?: Pomiar[];
  /** Care tasks ticked off, by local date. */
  dni?: Record<string, string[]>;
};

const obiekt = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const liczbaLubBrak = (v: unknown) => v === undefined || (typeof v === 'number' && Number.isFinite(v) && v > 0);

export function isKarta(v: unknown): v is Karta {
  if (!obiekt(v)) return false;
  return (
    (v.profil === undefined || (obiekt(v.profil) && Object.values(v.profil).every((x) => typeof x === 'string'))) &&
    (v.pomiary === undefined ||
      (Array.isArray(v.pomiary) &&
        v.pomiary.every((p) => obiekt(p) && /^\d{4}-\d{2}-\d{2}$/.test(String(p.data)) && liczbaLubBrak(p.masa) && liczbaLubBrak(p.dlugosc) && (p.notatka === undefined || typeof p.notatka === 'string')))) &&
    (v.dni === undefined || (obiekt(v.dni) && Object.values(v.dni).every((d) => Array.isArray(d) && d.every((x) => typeof x === 'string'))))
  );
}

// The key keeps the old spelling of the name: renaming it would lose the diaries already saved.
const magazyn = utworzMagazyn<Karta>('wot:teksas:v1', isKarta);

export function useKarta() {
  const karta = magazyn.useMagazyn();
  const zmien = useCallback((f: (k: Karta) => Karta) => magazyn.zapisz(f(magazyn.odczytajAktualne())), []);
  return { karta, zmien };
}

/** Measurements in date order; a new one for the same day replaces the old one. */
export const zPomiarem = (lista: Pomiar[], p: Pomiar) =>
  [...lista.filter((x) => x.data !== p.data), p].sort((a, b) => a.data.localeCompare(b.data));
