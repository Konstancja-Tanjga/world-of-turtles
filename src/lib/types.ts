/** One quiz question; `poprawna` is the index into `odpowiedzi`. */
export type PytanieQuizu = { pytanie: string; odpowiedzi: string[]; poprawna: number };

/** A lesson's step-by-step quiz; `prog` is the pass mark in percent. */
export type Quiz = { prog: number; pytania: PytanieQuizu[] };

export type Sciezka = { id: 'A' | 'B' | 'C'; nazwa: string; opis: string };

export type LekcjaModulu = { slug: string; tytul: string };

/** A module of `content/moduly.json`: one large scute of the shell map, in the order of the file. */
export type Modul = {
  id: string;
  sciezka: Sciezka['id'];
  slug: string;
  tytul: string;
  /** A few words for the cards. */
  krotko: string;
  /** The scene of the 3D models the module works with, if any. */
  model?: string;
  /** The module that is the ground round the shell on the map, not one of its 13 scutes. */
  otoczenie?: boolean;
  lekcje: LekcjaModulu[];
};

export type Grupa = 'ladowe' | 'slodkowodne' | 'morskie';
export type StatusIucn = 'LC' | 'NT' | 'VU' | 'EN' | 'CR';

/** A species of `content/gatunki.json`: one marginal scute of the shell map. */
export type Gatunek = {
  id: string;
  nazwa: string;
  lac: string;
  grupa: Grupa;
  status: StatusIucn;
  dlugosc: string;
  masa: string;
  zasieg: string;
  pokarm: string;
  /** How to tell it from the others. */
  znak: string;
  opis: string;
  ciekawostka: string;
  zrodlo: string;
};

/** A picture in public/zdjecia, with what its licence asks to show. */
export type Zdjecie = {
  id: string;
  szer: number;
  wys: number;
  alt: string;
  podpis: string;
  autor: string;
  licencja: string;
  licencjaUrl?: string;
  /** Its page on Wikimedia Commons; the author's own photos have none. */
  strona?: string;
};

export type Film = { id: string; tytul: string; kanal: string; yt: string; jezyk: string; opis: string };
export type Zrodlo = { id: string; tytul: string; url: string };
export type Ksiazka = { tytul: string; autor: string; wydanie: string; jezyk: string; opis: string; url?: string };
