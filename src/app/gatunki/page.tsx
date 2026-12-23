import type { Metadata } from 'next';
import { AtlasView } from '@/components/AtlasView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { gatunki, zdjecie } from '@/lib/content';

export const metadata: Metadata = { title: 'Atlas gatunków', description: '24 gatunki żółwi: lądowe, słodkowodne i morskie.' };

export default function AtlasPage() {
  return (
    <div className="page">
      <NaglowekStrony tytul="Atlas" lead="Dwadzieścia cztery gatunki, po jednym na każdą tarczkę brzeżną. Zdjęcia na wolnych licencjach." />
      <AtlasView
        gatunki={gatunki.map((g) => {
          const { szer, wys, alt } = zdjecie(g.id);
          return { id: g.id, nazwa: g.nazwa, lac: g.lac, grupa: g.grupa, status: g.status, foto: { szer, wys, alt } };
        })}
      />
    </div>
  );
}
