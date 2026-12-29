import type { Metadata } from 'next';
import Link from 'next/link';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { TexasView } from '@/components/TexasView';
import { Zdjecie } from '@/components/Zdjecie';
import { zdjecie } from '@/lib/content';

export const metadata: Metadata = { title: 'Texas', description: 'Żółw lamparci Texas: zdjęcia, filmy i dziennik opieki.' };

const FILMY = [
  { id: 'texas-lisc', podpis: 'Liść podany z ręki' },
  { id: 'texas-zielenina', podpis: 'Zielenina pod konarem' },
];

export default function TexasPage() {
  return (
    <div className="page">
      <NaglowekStrony tytul="Texas" lead="Młody żółw lamparci. Poniżej są zdjęcia, dwa filmy i dziennik, który pomaga zauważyć zmianę, zanim zrobi się z niej kłopot." />
      <div className="texas__galeria">
        <Zdjecie z={zdjecie('texas-hibiskus')} pierwsze sizes="(min-width: 48rem) 18rem, 50vw" />
        <Zdjecie z={zdjecie('texas-gora')} sizes="(min-width: 48rem) 18rem, 50vw" />
        {FILMY.map((f) => (
          <figure key={f.id} className="zdjecie" data-film="">
            <video src={`/filmy/${f.id}.mp4`} poster={`/filmy/${f.id}.webp`} controls muted playsInline preload="none" aria-label={`${f.podpis}, film bez dźwięku`} />
            <figcaption>{f.podpis}. Film bez dźwięku.</figcaption>
          </figure>
        ))}
      </div>
      <TexasView />
      <aside className="zadanie" aria-label="Kiedy do lekarza">
        <p className="zadanie__etykieta">Jedź do lekarza od razu</p>
        <p className="zadanie__tresc">
          Otwarty pysk przy oddychaniu, krwawienie, pęknięty pancerz, tkanka wystająca z kloaki, parcie bez skutku albo bezwład. Więcej w lekcji{' '}
          <Link href="/moduly/choroby/01-pierwsze-znaki">Pierwsze znaki</Link>. Ta strona nie zastępuje lekarza weterynarii.
        </p>
      </aside>
    </div>
  );
}
