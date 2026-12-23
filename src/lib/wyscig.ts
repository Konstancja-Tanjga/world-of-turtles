import type { PytanieQuizu } from './types';

/**
 * The race against Teksas, the author's tortoise: pure rules, tested in
 * wyscig.test.ts. Teksas walks to the hibiscus at an even pace. Every right
 * answer carries the player one tenth of the way; a wrong one costs a pause.
 * A challenge code picks the questions and their order, so two people with
 * the same code race over the same course without any server.
 */
export const DO_METY = 10;
export const PAUZA_S = 4;

export const POZIOMY = [
  { id: 'spacer', nazwa: 'Spacer', sekundy: 180 },
  { id: 'marsz', nazwa: 'Marsz', sekundy: 110 },
  { id: 'glod', nazwa: 'Głód', sekundy: 65 },
] as const;
export type Poziom = (typeof POZIOMY)[number]['id'];
export const czyPoziom = (v: unknown): v is Poziom => POZIOMY.some((p) => p.id === v);

// No letters or digits that look alike when a friend copies the code by hand.
const ZNAKI = 'ACDEFHJKMNPRTWXY349';
export const DLUGOSC_KODU = 5;

export const nowyKod = (los: () => number = Math.random) =>
  Array.from({ length: DLUGOSC_KODU }, () => ZNAKI[Math.floor(los() * ZNAKI.length)]).join('');

/** The code as typed, tidied, or null when it cannot be one. */
export function poprawKod(v: string) {
  const k = v.trim().toUpperCase();
  return k.length === DLUGOSC_KODU && [...k].every((z) => ZNAKI.includes(z)) ? k : null;
}

/** mulberry32 over a hash of the code. */
export function losowanie(kod: string) {
  let h = 1779033703;
  for (const z of kod) h = Math.imul(h ^ z.charCodeAt(0), 3432918353) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function przetasuj<T>(lista: readonly T[], los: () => number): T[] {
  const w = [...lista];
  for (let i = w.length - 1; i > 0; i--) {
    const j = Math.floor(los() * (i + 1));
    [w[i], w[j]] = [w[j], w[i]];
  }
  return w;
}

export type PytanieWyscigu = PytanieQuizu & { zdjecie?: string };
export type GatunekWyscigu = { id: string; nazwa: string };

/** All the course's questions with "who is this" photos mixed in, in the order the code gives. */
export function trasa(kod: string, pytania: PytanieQuizu[], gatunki: GatunekWyscigu[]): PytanieWyscigu[] {
  const los = losowanie(kod);
  const zdjecia = gatunki.map((g): PytanieWyscigu => {
    const inne = przetasuj(gatunki.filter((x) => x.id !== g.id), los).slice(0, 2);
    return { pytanie: 'Co to za żółw?', odpowiedzi: [g.nazwa, ...inne.map((x) => x.nazwa)], poprawna: 0, zdjecie: g.id };
  });
  return przetasuj([...pytania, ...zdjecia], los).map((p) => {
    const kolejnosc = przetasuj(p.odpowiedzi.map((_, i) => i), los);
    return { ...p, odpowiedzi: kolejnosc.map((i) => p.odpowiedzi[i]), poprawna: kolejnosc.indexOf(p.poprawna) };
  });
}

/** Seconds as "1:05" or "0:42". */
export const czas = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
