'use client';

import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';
import { utworzMagazyn } from './magazyn';

/** A card's schedule as stored: the FSRS card with its dates as ISO strings. A card with no entry is new. */
type Zapis = Omit<Card, 'due' | 'last_review'> & { due: string; last_review?: string };
export type Fiszki = Record<string, Zapis>;

const LICZBY = ['stability', 'difficulty', 'scheduled_days', 'learning_steps', 'reps', 'lapses', 'state'];
const czyData = (v: unknown) => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export function isFiszki(v: unknown): v is Fiszki {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((z) => {
    if (typeof z !== 'object' || z === null) return false;
    const r = z as Record<string, unknown>;
    return czyData(r.due) && (r.last_review === undefined || czyData(r.last_review)) && LICZBY.every((k) => Number.isFinite(r[k]));
  });
}

const magazyn = utworzMagazyn<Fiszki>('wot:fiszki:v1', isFiszki);
export const useFiszki = magazyn.useMagazyn;

const plan = fsrs({ enable_fuzz: false });
export const OCENY: { ocena: Grade; etykieta: string }[] = [
  { ocena: Rating.Again, etykieta: 'Nie wiem' },
  { ocena: Rating.Hard, etykieta: 'Z trudem' },
  { ocena: Rating.Good, etykieta: 'Wiem' },
  { ocena: Rating.Easy, etykieta: 'Od razu' },
];

const karta = (z: Zapis | undefined, teraz: Date): Card =>
  z ? ({ ...z, due: new Date(z.due), last_review: z.last_review ? new Date(z.last_review) : undefined } as Card) : createEmptyCard(teraz);

/** Schedules the card after an answer and saves it; false when the browser refused. */
export function ocen(id: string, ocena: Grade, teraz = new Date()) {
  const obecne = magazyn.odczytajAktualne();
  const { card } = plan.next(karta(obecne[id], teraz), teraz, ocena);
  const zapis = { ...card, due: card.due.toISOString(), last_review: card.last_review?.toISOString() } as Zapis;
  return magazyn.zapisz({ ...obecne, [id]: zapis });
}

/** Cards due now, oldest first, then up to `nowych` new ones in deck order. */
export function kolejka(ids: string[], fiszki: Readonly<Fiszki>, teraz: number, nowych = 10) {
  const doPowtorki = ids.filter((id) => fiszki[id] && Date.parse(fiszki[id].due) <= teraz).sort((a, b) => Date.parse(fiszki[a].due) - Date.parse(fiszki[b].due));
  return [...doPowtorki, ...ids.filter((id) => !fiszki[id]).slice(0, nowych)];
}
