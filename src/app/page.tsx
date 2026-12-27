import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ButtonLink } from '@/components/ButtonLink';
import { Skorupa } from '@/components/Skorupa';
import { StartKursu } from '@/components/StartKursu';
import { gatunki, moduly, sciezki } from '@/lib/content';
import { AUTORKA, NAZWA } from '@/lib/marka';

export const metadata: Metadata = {
  title: { absolute: `${NAZWA}, ${AUTORKA}` },
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pl_PL', siteName: NAZWA, url: '/' },
};

const CWICZENIA = [
  { href: '/model', tytul: 'Model 3D', opis: 'Rozbierz żółwia na tarczki, płyty, kości i narządy.' },
  { href: '/wyscig', tytul: 'Wyścig', opis: 'Dziesięć dobrych odpowiedzi, zanim Teksas dojdzie do hibiskusa.' },
  { href: '/fiszki', tytul: 'Fiszki', opis: 'Gatunki i kości wracają wtedy, gdy zaczynasz zapominać.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero__wnetrze">
          <div className="hero__tekst">
            <h1 className="hero__tytul">{NAZWA}</h1>
            <p className="hero__lead">
              Trzynaście dużych tarczek i terrarium dookoła to moduły, a dwadzieścia cztery brzeżne to gatunki. Ucz się, a
              skorupa nabierze wzoru żółwia lamparciego.
            </p>
            <div className="hero__akcje">
              <StartKursu moduly={moduly.map((m) => ({ slug: m.slug, id: m.id, lekcje: m.lekcje }))} />
              <ButtonLink href="/plan" variant="secondary">
                Plan kursu
              </ButtonLink>
            </div>
          </div>
          <Skorupa
            moduly={moduly.map(({ slug, id, tytul, lekcje, otoczenie }) => ({ slug, id, tytul, lekcje, otoczenie }))}
            gatunki={gatunki.map(({ id, nazwa }) => ({ id, nazwa }))}
          />
        </div>
      </section>

      <div className="page">
        <section className="patron" aria-labelledby="patron">
          <Image src="/zdjecia/teksas-gora.webp" alt="Teksas, młody żółw lamparci, wśród liści i kwiatu hibiskusa" width={720} height={1280} sizes="(min-width: 48rem) 24rem, 100vw" />
          <div>
            <h2 id="patron" className="sekcja__tytul">To jest Teksas</h2>
            <p>
              Żółw lamparci, <i lang="la">Stigmochelys pardalis</i>. Wzór na mapie powyżej jest przerysowany z tego
              pancerza. Teksas prowadzi przez część o opiece, a w wyścigu jest przeciwnikiem.
            </p>
            <p>
              <Link href="/teksas">Zobacz filmy i dziennik Teksas</Link>
            </p>
          </div>
        </section>

        <section aria-labelledby="moduly">
          <h2 id="moduly" className="sekcja__tytul">Moduły</h2>
          {sciezki.map((s) => (
            <div key={s.id} className="spis">
              <h3 className="spis__sciezka">{s.nazwa}</h3>
              <ul>
                {moduly
                  .filter((m) => m.sciezka === s.id)
                  .map((m) => (
                    <li key={m.id}>
                      <Link href={`/moduly/${m.slug}`}>
                        <span className="spis__id">{m.id}</span>
                        <span className="spis__tytul">{m.tytul}</span>
                        <span className="spis__krotko">{m.krotko}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="cwiczenia">
          <h2 id="cwiczenia" className="sekcja__tytul">Ćwicz</h2>
          <ul className="karty">
            {CWICZENIA.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="karta">
                  <span className="karta__tytul">{c.tytul}</span>
                  <span className="karta__opis">{c.opis}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
