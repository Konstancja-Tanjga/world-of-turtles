'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { NAZWY_GRUP, NAZWY_STATUSU } from '@/lib/gatunki';
import type { Gatunek, Grupa, Zdjecie } from '@/lib/types';
import { useZnane } from '@/lib/znane';
import { FilterChip } from './ds';

type Wpis = Pick<Gatunek, 'id' | 'nazwa' | 'lac' | 'grupa' | 'status'> & { foto: Pick<Zdjecie, 'szer' | 'wys' | 'alt'> };

/** The species as photo cards, filtered by where they live or to the ones not known yet. */
export function AtlasView({ gatunki }: { gatunki: Wpis[] }) {
  const { znane } = useZnane();
  const [grupa, setGrupa] = useState<Grupa | null>(null);
  const [nieznane, setNieznane] = useState(false);
  const widoczne = gatunki.filter((g) => (!grupa || g.grupa === grupa) && !(nieznane && znane?.[g.id]));
  return (
    <>
      <div className="filtry" role="group" aria-label="Filtry">
        {(Object.keys(NAZWY_GRUP) as Grupa[]).map((g) => (
          <FilterChip key={g} label={NAZWY_GRUP[g]} pressed={grupa === g} onClick={() => setGrupa(grupa === g ? null : g)} />
        ))}
        <FilterChip label="Jeszcze nieznane" pressed={nieznane} onClick={() => setNieznane(!nieznane)} />
      </div>
      <p className="visually-hidden" aria-live="polite">Gatunków na liście: {widoczne.length}</p>
      {widoczne.length === 0 && <p>Znasz już wszystkie z tej grupy.</p>}
      <ul className="atlas">
        {widoczne.map((g) => (
          <li key={g.id}>
            <Link href={`/gatunki/${g.id}`}>
              <Image src={`/zdjecia/${g.id}.webp`} alt={g.foto.alt} width={g.foto.szer} height={g.foto.wys} sizes="(min-width: 60rem) 18rem, (min-width: 30rem) 45vw, 100vw" />
              <span className="atlas__nazwa">{g.nazwa}</span>
              <i lang="la">{g.lac}</i>
              <span className="atlas__stan">
                {NAZWY_STATUSU[g.status]}
                {znane?.[g.id] && ', znasz'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
