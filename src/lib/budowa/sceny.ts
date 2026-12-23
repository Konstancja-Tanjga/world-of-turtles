/*
 * The 3D views of the course, as data: which model each view shows, which of
 * its parts can be picked and named, which layers can be switched, where the
 * cut and the camera start. Pure (no three.js), so the build can check it
 * against content/budowa-zolwia.json, which holds the parts' names and
 * descriptions. The geometry is in zolw.ts; every part id here must be drawn
 * there (modele.test.ts checks).
 */

/** A model's layers, outside in. */
export const WARSTWY = ['zewnatrz', 'plyty', 'narzady', 'szkielet'] as const;
export type Warstwa = (typeof WARSTWY)[number];

export const NAZWY_WARSTW: Record<Warstwa, string> = {
  zewnatrz: 'Tarczki i skóra',
  plyty: 'Płyty kostne skorupy',
  narzady: 'Narządy',
  szkielet: 'Szkielet',
};

export type IdModelu = 'ladowy' | 'ladowy-calosc' | 'blotny' | 'morski';

/** [x, y, z] in model units (1 = 10 cm, the head towards +z, the right side towards +x). */
export type Punkt = [number, number, number];

/** A slider the model itself answers (it moves its own parts). */
export type Suwak = { id: string; etykieta: string; min: string; max: string; domyslnie: number };

export type Widok = {
  id: string;
  /** The view's name in the view switch (only when a scene has several). */
  nazwa: string;
  model: IdModelu;
  /** The parts that can be picked, in the order the list shows them. */
  czesci: string[];
  /** Layers shown at the start; `przelaczane` are the ones with a checkbox. */
  warstwy: Warstwa[];
  przelaczane?: Warstwa[];
  /** The outer layer's opacity at the start (0–1); a slider when set. */
  przezroczystosc?: number;
  /** A cut that hides everything beyond a plane across `os`, from `od` (nothing cut) to `do`. */
  przekroj?: { os: 'x' | 'z'; od: number; do: number; domyslnie: number };
  kamera: { pozycja: Punkt; cel: Punkt };
  suwaki?: Suwak[];
  /** Under the outer layer, show only the parts this view lists. */
  tylkoTeCzesci?: boolean;
};

export type Scena = {
  widoki: Widok[];
  kroki?: string[];
  /** A self-test: the scene asks for parts instead of explaining them. */
  sprawdzian?: boolean;
};

const TARCZKI = ['kregowe', 'zebrowe', 'brzezne', 'gardlowe', 'ramienne', 'piersiowe', 'brzuszne', 'udowe', 'odbytowe', 'most'];
const PLYTY = ['plyta-karkowa', 'plyty-nerwowe', 'plyty-zebrowe', 'plyty-brzezne', 'plyta-ogonowa', 'plastron-kostny'];
const KOSCI = [
  'czaszka', 'dziob', 'kregi-szyjne', 'kregi-grzbietowe', 'zebra', 'lopatka', 'kosc-krucza', 'kosc-ramienna', 'przedramie', 'reka',
  'miednica', 'kosc-udowa', 'podudzie', 'stopa', 'kregi-ogonowe',
];
const NARZADY = ['pluca', 'serce', 'watroba', 'zoladek', 'jelita', 'nerki', 'pecherz', 'tchawica', 'przelyk', 'kloaka'];
const ZEWNATRZ = ['karapaks', 'plastron', 'glowa', 'noga-przednia', 'noga-tylna', 'ogon'];
const GLOWA = { id: 'glowa', etykieta: 'Schowaj głowę', min: 'wyciągnięta', max: 'schowana', domyslnie: 0 };

const Z_PRZODU = { pozycja: [5.5, 3.5, 6.4] as Punkt, cel: [0, -0.02, 0.25] as Punkt };
const Z_BOKU = { pozycja: [8, 1.8, 1.4] as Punkt, cel: [0, 0.25, 0.15] as Punkt };

export const SCENY: Record<string, Scena> = {
  skorupa: {
    widoki: [
      { id: 'tarczki', nazwa: 'Tarczki', model: 'ladowy', czesci: TARCZKI, warstwy: ['zewnatrz'], kamera: Z_PRZODU },
      {
        id: 'plyty', nazwa: 'Płyty kostne', model: 'ladowy', czesci: PLYTY, warstwy: ['zewnatrz', 'plyty'],
        przelaczane: ['zewnatrz', 'plyty'], przezroczystosc: 0.15, kamera: Z_PRZODU,
      },
      {
        id: 'spod', nazwa: 'Od spodu', model: 'ladowy', czesci: TARCZKI.slice(3), warstwy: ['zewnatrz'],
        kamera: { pozycja: [2.4, -7.4, 3.4], cel: [0, 0.1, 0.1] },
      },
    ],
  },
  szkielet: {
    widoki: [
      {
        id: 'szkielet', nazwa: 'Szkielet', model: 'ladowy', czesci: KOSCI, warstwy: ['zewnatrz', 'szkielet'],
        przelaczane: ['zewnatrz', 'plyty', 'szkielet'], przezroczystosc: 0.12,
        przekroj: { os: 'x', od: 2.2, do: -0.4, domyslnie: 2.2 }, kamera: Z_BOKU, suwaki: [GLOWA],
      },
    ],
  },
  wnetrze: {
    widoki: [
      {
        id: 'wnetrze', nazwa: 'Wnętrze', model: 'ladowy', czesci: NARZADY, warstwy: ['zewnatrz', 'plyty', 'narzady'],
        przelaczane: ['zewnatrz', 'plyty', 'narzady', 'szkielet'], przezroczystosc: 1,
        przekroj: { os: 'x', od: 2.2, do: -0.4, domyslnie: 0.9 }, kamera: { pozycja: [6.4, 2.6, 0.6], cel: [0, 0.4, 0.1] },
      },
    ],
  },
  ksztalty: {
    widoki: [
      { id: 'ladowy', nazwa: 'Lądowy', model: 'ladowy-calosc', czesci: ZEWNATRZ, warstwy: ['zewnatrz'], kamera: Z_PRZODU },
      { id: 'blotny', nazwa: 'Błotny', model: 'blotny', czesci: ZEWNATRZ, warstwy: ['zewnatrz'], kamera: Z_PRZODU },
      { id: 'morski', nazwa: 'Morski', model: 'morski', czesci: ZEWNATRZ, warstwy: ['zewnatrz'], kamera: { pozycja: [5.4, 5.4, 6], cel: [0, 0.1, 0.2] } },
    ],
  },
  sprawdzian: {
    widoki: [
      {
        id: 'sprawdzian', nazwa: 'Sprawdzian', model: 'ladowy', czesci: [...TARCZKI, ...KOSCI, ...NARZADY],
        warstwy: ['zewnatrz', 'plyty', 'narzady', 'szkielet'], przezroczystosc: 1,
        przekroj: { os: 'x', od: 2.2, do: -0.4, domyslnie: 2.2 }, kamera: Z_PRZODU,
      },
    ],
    sprawdzian: true,
  },
};

export type OpisCzesci = { id: string; nazwa: string; lac?: string; opis: string };
export type OpisKroku = { id: string; nazwa: string; opis: string };
export type DaneSceny = {
  id: string;
  tytul: string;
  podpis: string;
  widoki: (Omit<Widok, 'czesci'> & { czesci: OpisCzesci[] })[];
  kroki: OpisKroku[];
  sprawdzian: boolean;
};

/** How many questions a self-test asks. */
export const PYTAN_W_SPRAWDZIANIE = 10;

/** Every part id any scene names (the build checks each has a name and a description). */
export const wszystkieCzesci = () => [...new Set(Object.values(SCENY).flatMap((s) => s.widoki.flatMap((w) => w.czesci)))];
