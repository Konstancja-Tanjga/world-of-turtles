import type { Metadata } from 'next';
import Link from 'next/link';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { AUTORKA } from '@/lib/marka';

export const metadata: Metadata = { title: 'O projekcie', description: 'Skąd się wziął kurs o żółwiach i na czym się opiera.' };

export default function OProjekciePage() {
  return (
    <div className="page page--reading">
      <NaglowekStrony tytul="O projekcie" />
      <div className="prose">
        <p>
          To trzeci kurs z rodziny: po World of Raptors i kursie ilustracji naukowej przyszła kolej na żółwie. Pomysł i
          zdjęcia Teksas: {AUTORKA}. Treść, modele 3D i kod powstały razem z Claude (Anthropic).
        </p>
        <h2>Skąd są fakty</h2>
        <p>
          Każda lekcja ma pod tekstem źródła, a pełna lista jest w <Link href="/biblioteka">bibliotece</Link>. Liczebności i
          statusy ochronne zmieniają się, więc przy ważnych decyzjach zajrzyj do źródła. Modele 3D są poglądowe.
        </p>
        <h2>Zdrowie żółwia</h2>
        <p>Lekcje o opiece i chorobach służą nauce. Diagnozę i leczenie prowadzi lekarz weterynarii, który zna gady.</p>
        <h2>Twoje dane</h2>
        <p>Postęp, fiszki, rekordy i dziennik Teksas zostają w Twojej przeglądarce. Strona nigdzie ich nie wysyła.</p>
        <h2>Zdjęcia</h2>
        <p>
          Zdjęcia gatunków pochodzą z Wikimedia Commons, na licencjach Creative Commons albo z domeny publicznej, z autorem
          i licencją pod każdym. Zostały zmniejszone. Fotografie Teksas i żółwia z Barbate należą do autorki.
        </p>
      </div>
    </div>
  );
}
