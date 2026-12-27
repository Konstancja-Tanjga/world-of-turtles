import type { Metadata } from 'next';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { WyscigView } from '@/components/WyscigView';
import { gatunki, pytaniaKursu, zdjecie } from '@/lib/content';
import { czyPoziom, poprawKod } from '@/lib/wyscig';

export const metadata: Metadata = { title: 'Wyścig z żółwiem Teksas', description: 'Dziesięć dobrych odpowiedzi, zanim żółw dojdzie do hibiskusa.', alternates: { canonical: '/wyscig' } };

export default async function WyscigPage({ searchParams }: PageProps<'/wyscig'>) {
  const { kod, poziom } = await searchParams;
  return (
    <div className="page page--reading">
      <NaglowekStrony tytul="Wyścig z żółwiem Teksas" lead="Teksas idzie do hibiskusa równym krokiem. Każda dobra odpowiedź to Twój krok, zła to cztery sekundy postoju. Do mety jest dziesięć kroków." />
      <WyscigView
        pytania={await pytaniaKursu()}
        gatunki={gatunki.map(({ id, nazwa }) => ({ id, nazwa }))}
        zdjecia={gatunki.map((g) => zdjecie(g.id))}
        kodStart={typeof kod === 'string' ? poprawKod(kod) : null}
        poziomStart={czyPoziom(poziom) ? poziom : null}
      />
    </div>
  );
}
