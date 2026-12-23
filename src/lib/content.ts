import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import modulyJson from '../../content/moduly.json';
import gatunkiJson from '../../content/gatunki.json';
import zdjeciaJson from '../../content/zdjecia.json';
import bibliotekaJson from '../../content/biblioteka.json';
import budowaJson from '../../content/budowa-zolwia.json';
import { SCENY, wszystkieCzesci, type DaneSceny } from './budowa/sceny';
import { idNaglowkow } from './naglowki';
import type { Film, Gatunek, Ksiazka, Modul, PytanieQuizu, Quiz, Sciezka, Zdjecie, Zrodlo } from './types';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export const sciezki = modulyJson.sciezki as Sciezka[];
export const moduly = modulyJson.moduly as Modul[];
export const gatunki = gatunkiJson as Gatunek[];
export const zdjecia = zdjeciaJson as Zdjecie[];
export const { filmy, zrodla, ksiazki } = bibliotekaJson as { filmy: Film[]; zrodla: Zrodlo[]; ksiazki: Ksiazka[] };

function znajdz<T extends { id: string }>(lista: T[], id: string, plik: string): T {
  const x = lista.find((e) => e.id === id);
  if (!x) throw new Error(`brak „${id}” w content/${plik}`);
  return x;
}

export const znajdzModul = (slug: string) => moduly.find((m) => m.slug === slug);
export const zdjecie = (id: string) => znajdz(zdjecia, id, 'zdjecia.json');
export const film = (id: string) => znajdz(filmy, id, 'biblioteka.json (filmy)');
export const zrodlo = (id: string) => znajdz(zrodla, id, 'biblioteka.json (zrodla)');

for (const g of gatunki) zdjecie(g.id); // every species needs its photo, or the build stops

type OpisBudowy = { nazwa: string; lac?: string; opis: string };
const budowa = budowaJson as { sceny: Record<string, { tytul: string; podpis: string }>; czesci: Record<string, OpisBudowy> };
for (const c of wszystkieCzesci()) if (!budowa.czesci[c]) throw new Error(`brak części „${c}” w content/budowa-zolwia.json`);

/** Parts of the body with names, for the flashcards. */
export const czesciBudowy = Object.entries(budowa.czesci).map(([id, c]) => ({ id, ...c }));

/**
 * A scene of the 3D viewer (`<model-3d data-scena="…">`): its views from
 * budowa/sceny.ts with every part named and described from
 * content/budowa-zolwia.json. An unknown scene stops the build.
 */
export function scenaBudowy(id: string): DaneSceny {
  const scena = SCENY[id];
  const tekst = budowa.sceny[id];
  if (!scena || !tekst) throw new Error(`<model-3d>: nie ma sceny „${id}”`);
  return {
    id,
    ...tekst,
    widoki: scena.widoki.map((w) => ({ ...w, czesci: w.czesci.map((c) => ({ id: c, ...budowa.czesci[c] })) })),
    kroki: [],
    sprawdzian: !!scena.sprawdzian,
  };
}

export async function czytajMarkdown(relPath: string) {
  return readFile(path.join(CONTENT_DIR, relPath), 'utf8');
}

const QUIZ_NAGLOWEK = /^##\s.*Quiz.*próg zaliczenia:\s*(\d+)\s*%/;
const PYTANIE = /^(\d+)\.\s+(.+)$/;
const ODPOWIEDZ = /(?:^|\s)[a-h]\)\s+/;
const POGRUBIONA = /^\*\*[^*]+\*\*$/;
const bezPogrubien = (s: string) => s.replace(/\*+/g, '').trim();

/**
 * Takes the quiz out of a lesson: the `## … Quiz (próg zaliczenia: N%)`
 * section's numbered questions (`1. …`), each followed by an indented
 * `a) … b) … c) …` line with the correct option in bold. The questions are
 * replaced with a `<quiz-krokowy>` tag. The build fails on a malformed quiz.
 */
export function wyodrebnijQuiz(md: string, plik: string): { md: string; quiz: Quiz | null } {
  const linie = md.split('\n');
  const start = linie.findIndex((l) => QUIZ_NAGLOWEK.test(l));
  if (start < 0) return { md, quiz: null };
  const prog = Number(QUIZ_NAGLOWEK.exec(linie[start])![1]);
  if (prog < 1 || prog > 100) throw new Error(`${plik}: próg zaliczenia quizu musi być od 1 do 100%`);

  const pytania: { pytanie: string; opcje: string[] }[] = [];
  let pierwsza = -1;
  let ostatnia = -1;
  for (let i = start + 1; i < linie.length && !/^#{1,2}\s/.test(linie[i]); i++) {
    const m = PYTANIE.exec(linie[i]);
    if (m) {
      if (pierwsza < 0) pierwsza = i;
      pytania.push({ pytanie: bezPogrubien(m[2]), opcje: [] });
      ostatnia = i;
    } else if (/^\s+\S/.test(linie[i]) && pytania.length > 0) {
      pytania[pytania.length - 1].opcje.push(...linie[i].trim().split(ODPOWIEDZ).map((o) => o.trim()).filter(Boolean));
      ostatnia = i;
    } else if (linie[i].trim() !== '' && pierwsza >= 0) {
      throw new Error(`${plik}: linia ${i + 1} w quizie nie jest ani pytaniem, ani wciętą linią odpowiedzi`);
    }
  }
  if (pytania.length === 0) throw new Error(`${plik}: sekcja quizu nie ma pytań`);

  const gotowe = pytania.map(({ pytanie, opcje }, i): PytanieQuizu => {
    const poprawne = opcje.flatMap((o, j) => (POGRUBIONA.test(o) ? [j] : []));
    if (opcje.length < 2 || poprawne.length !== 1) {
      throw new Error(`${plik}: pytanie ${i + 1} quizu musi mieć odpowiedzi i dokładnie jedną pogrubioną`);
    }
    return { pytanie, odpowiedzi: opcje.map(bezPogrubien), poprawna: poprawne[0] };
  });

  const wynik = [...linie.slice(0, pierwsza), '<quiz-krokowy>', '</quiz-krokowy>', ...linie.slice(ostatnia + 1)];
  return { md: wynik.join('\n'), quiz: { prog, pytania: gotowe } };
}

export function progQuizu(md: string, plik: string) {
  return wyodrebnijQuiz(md, plik).quiz?.prog ?? null;
}

function minutyCzytania(md: string) {
  const slowa = md.replace(/<[^>]*>/g, ' ').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  return Math.max(1, Math.round(slowa / 200));
}

/**
 * Everything a lesson page shows, from its Markdown: the `#` title is dropped,
 * a one-line paragraph right under it becomes the lead, the quiz is taken out,
 * and the `##` headings become the table of contents.
 */
export function przygotujStroneLekcji(zrodlo: string, plik: string) {
  const bloki = zrodlo.replace(/^#\s.*\n+/, '').split(/\n\s*\n/);
  const pierwszy = bloki[0]?.trim() ?? '';
  const lead = /^(?!\*\s)[\p{L}„(*]/u.test(pierwszy) && !pierwszy.includes('\n') ? pierwszy : null;
  const { md: zQuizem, quiz } = wyodrebnijQuiz((lead ? bloki.slice(1) : bloki).join('\n\n'), plik);
  const md = zQuizem;
  const naglowki = md
    .split('\n')
    .filter((l) => /^##\s/.test(l))
    .map((l) => l.replace(/^##\s+/, '').replace(/\s+#*\s*$/, ''));
  const ids = idNaglowkow(naglowki);
  return {
    md,
    lead,
    quiz,
    toc: naglowki.map((label, i) => ({ id: ids[i], label })),
    minuty: minutyCzytania(zrodlo),
  };
}

/** A module's overview: its README without the title, and the hook (first `> ` block) apart. */
export async function przegladModulu(slug: string) {
  const md = await czytajMarkdown(`moduly/${slug}/README.md`);
  const bezTytulu = md.replace(/^#\s.*\n+/, '');
  const m = /^((?:>.*\n?)+)\n*/.exec(bezTytulu);
  const zajawka = m ? m[1].replace(/^>\s?/gm, '').trim() : null;
  return { zajawka, md: m ? bezTytulu.slice(m[0].length) : bezTytulu };
}

/** The outline the navigation needs: ready modules with their lessons and quiz marks. */
export async function konspekt() {
  return Promise.all(
    moduly.map(async ({ id, slug, tytul, lekcje }) => ({
      id,
      slug,
      tytul,
      lekcje: await Promise.all(
        lekcje.map(async (l) => {
          const plik = `moduly/${slug}/${l.slug}.md`;
          return { slug: l.slug, tytul: l.tytul, progQuizu: progQuizu(await czytajMarkdown(plik), plik) };
        }),
      ),
    })),
  );
}

/** Every quiz question of the course, for the race. */
export async function pytaniaKursu(): Promise<PytanieQuizu[]> {
  const lekcje = moduly.flatMap((m) => m.lekcje.map((l) => `moduly/${m.slug}/${l.slug}.md`));
  const quizy = await Promise.all(lekcje.map(async (plik) => wyodrebnijQuiz(await czytajMarkdown(plik), plik).quiz));
  return quizy.flatMap((q) => q?.pytania ?? []);
}
