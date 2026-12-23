import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Zdjecie } from '@/components/Zdjecie';
import { ZnamGatunek } from '@/components/ZnamGatunek';
import { gatunki, zdjecie } from '@/lib/content';
import { NAZWY_GRUP, NAZWY_STATUSU } from '@/lib/gatunki';

export const dynamicParams = false;

export function generateStaticParams() {
  return gatunki.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<'/gatunki/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const g = gatunki.find((x) => x.id === id);
  return { title: g?.nazwa, description: g && `${g.nazwa} (${g.lac}): ${g.znak}.` };
}

const zWielkiej = (s: string) => s[0].toUpperCase() + s.slice(1);

export default async function GatunekPage({ params }: PageProps<'/gatunki/[id]'>) {
  const { id } = await params;
  const i = gatunki.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const g = gatunki[i];
  const nastepny = gatunki[(i + 1) % gatunki.length];
  return (
    <div className="page gatunek">
      <Link href="/gatunki" className="powrot">Atlas</Link>
      <header>
        <h1 className="naglowek-strony__tytul">{zWielkiej(g.nazwa)}</h1>
        <p className="gatunek__lac" lang="la">{g.lac}</p>
      </header>
      <div className="gatunek__uklad">
        <Zdjecie z={zdjecie(g.id)} pierwsze />
        <div className="gatunek__tekst">
          <p className="gatunek__znak">Poznasz po: {g.znak}.</p>
          <p>{g.opis}</p>
          <p>{g.ciekawostka}</p>
          <dl className="fakty">
            <div><dt>Środowisko</dt><dd>{NAZWY_GRUP[g.grupa]}</dd></div>
            <div><dt>Długość pancerza</dt><dd>{g.dlugosc}</dd></div>
            <div><dt>Masa</dt><dd>{g.masa}</dd></div>
            <div><dt>Gdzie żyje</dt><dd>{g.zasieg}</dd></div>
            <div><dt>Co je</dt><dd>{g.pokarm}</dd></div>
            <div><dt>Status IUCN</dt><dd>{NAZWY_STATUSU[g.status]} ({g.status})</dd></div>
          </dl>
          <ZnamGatunek id={g.id} />
          <p className="gatunek__zrodlo">
            Źródło: <a href={g.zrodlo} target="_blank" rel="noreferrer">Wikipedia, {g.lac}</a>
          </p>
        </div>
      </div>
      <Link href={`/gatunki/${nastepny.id}`} className="dalej">
        <span className="dalej__etykieta">Następny gatunek</span>
        <span className="dalej__tytul">{zWielkiej(nastepny.nazwa)}</span>
      </Link>
    </div>
  );
}
