'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { kolejka, OCENY, ocen, useFiszki } from '@/lib/fiszki';
import type { Zdjecie } from '@/lib/types';
import { useZnane } from '@/lib/znane';
import { Button, SegmentedControl, StateBlock } from './ds';
import { useOstrzezenieZapisu } from './useOstrzezenieZapisu';

export type KartaFiszki = { id: string; talia: 'gatunki' | 'budowa'; pytanie: string; nazwa: string; lac?: string; opis: string; foto?: Zdjecie };

const TALIE = [
  { value: 'gatunki', label: 'Gatunki' },
  { value: 'budowa', label: 'Budowa' },
];

/** Flashcards scheduled with FSRS: name what you see, turn the card, say how it went. */
export function FiszkiView({ karty }: { karty: KartaFiszki[] }) {
  const fiszki = useFiszki();
  const { ustaw } = useZnane();
  const sprawdzZapis = useOstrzezenieZapisu();
  const [talia, setTalia] = useState('gatunki');
  const [sesja, setSesja] = useState<{ ids: string[]; nr: number } | null>(null);
  const [odkryta, setOdkryta] = useState(false);
  const odpowiedz = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (odkryta) odpowiedz.current?.focus({ preventScroll: true });
  }, [odkryta]);

  if (!fiszki) return <StateBlock state="loading" title="Wczytywanie fiszek" scope="inline" />;

  const ids = karty.filter((k) => k.talia === talia).map((k) => k.id);
  const umiane = ids.filter((id) => fiszki[id]).length;
  const wybor = (
    <SegmentedControl
      legend="Talia"
      options={TALIE}
      value={talia}
      onChange={(v) => {
        setTalia(v);
        setSesja(null);
        setOdkryta(false);
      }}
    />
  );

  const id = sesja?.ids[sesja.nr];
  const karta = karty.find((k) => k.id === id);
  if (!sesja || !karta) {
    return (
      <div className="fiszki">
        {wybor}
        <p>
          {sesja ? 'Koniec na teraz. ' : ''}Widziane karty: {umiane} z {ids.length}. Sesja to powtórki na dziś i do dziesięciu nowych kart.
        </p>
        <Button
          onClick={() => {
            setSesja({ ids: kolejka(ids, fiszki, Date.now()), nr: 0 });
            setOdkryta(false);
          }}
        >
          {sesja ? 'Sprawdź, czy są kolejne' : 'Zacznij'}
        </Button>
        {sesja && sesja.ids.length === 0 && <p role="status">Dziś nie ma już nic do powtórki. Wróć jutro.</p>}
      </div>
    );
  }

  return (
    <div className="fiszki">
      {wybor}
      <p className="fiszki__licznik">Karta {sesja.nr + 1} z {sesja.ids.length}</p>
      <div className="fiszka">
        {karta.foto && (
          <Image
            key={karta.id}
            src={`/zdjecia/${karta.foto.id}.webp`}
            alt={odkryta ? karta.foto.alt : 'Zdjęcie żółwia do rozpoznania'}
            width={karta.foto.szer}
            height={karta.foto.wys}
            sizes="(min-width: 48rem) 40rem, 100vw"
            loading="eager"
          />
        )}
        <div className="fiszka__tekst">
          {!odkryta && <p className="fiszka__pytanie">{karta.pytanie}</p>}
          {odkryta && (
            <>
              <h2 tabIndex={-1} ref={odpowiedz}>
                {karta.nazwa}
              </h2>
              {karta.lac && <i lang="la">{karta.lac}</i>}
              <p>{karta.opis}</p>
            </>
          )}
        </div>
      </div>
      {odkryta ? (
        <div className="fiszki__oceny" role="group" aria-label="Jak poszło?">
          {OCENY.map(({ ocena, etykieta }) => (
            <Button
              key={etykieta}
              variant="secondary"
              onClick={() => {
                sprawdzZapis(ocen(karta.id, ocena));
                if (karta.foto && etykieta === 'Od razu') ustaw(karta.foto.id, true);
                setOdkryta(false);
                setSesja({ ...sesja, nr: sesja.nr + 1 });
              }}
            >
              {etykieta}
            </Button>
          ))}
        </div>
      ) : (
        <Button onClick={() => setOdkryta(true)}>Pokaż odpowiedź</Button>
      )}
    </div>
  );
}
