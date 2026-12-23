import type { Metadata } from 'next';
import { FiszkiView, type KartaFiszki } from '@/components/FiszkiView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { czesciBudowy, gatunki, zdjecie } from '@/lib/content';

export const metadata: Metadata = { title: 'Fiszki', description: 'Powtórki gatunków i budowy żółwia, rozłożone w czasie.' };

const karty: KartaFiszki[] = [
  ...gatunki.map((g): KartaFiszki => ({
    id: `gatunek/${g.id}`, talia: 'gatunki', pytanie: 'Co to za żółw?', nazwa: g.nazwa, lac: g.lac, opis: `Poznasz po: ${g.znak}. ${g.ciekawostka}`, foto: zdjecie(g.id),
  })),
  // Parts with a Latin name: the name alone is asked, the description answers.
  ...czesciBudowy.filter((c) => c.lac).map((c): KartaFiszki => ({
    id: `budowa/${c.id}`, talia: 'budowa', pytanie: `${c.nazwa}: gdzie to jest i co robi?`, nazwa: c.nazwa, lac: c.lac, opis: c.opis,
  })),
];

export default function FiszkiPage() {
  return (
    <div className="page page--reading">
      <NaglowekStrony tytul="Fiszki" lead="Karta wraca tuż przed tym, jak ją zapomnisz. „Od razu” przy gatunku zapełnia jego tarczkę na mapie." />
      <FiszkiView karty={karty} />
    </div>
  );
}
