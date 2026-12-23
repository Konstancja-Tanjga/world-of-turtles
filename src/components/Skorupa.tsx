'use client';

import Link from 'next/link';
import { useState } from 'react';
import { kluczLekcji, usePostep } from '@/lib/postep';
import { BRZEZNE, DUZE, OBRYS, pierscien, plama, SZER, type Tarczka, WYS } from '@/lib/skorupa';
import { useZnane } from '@/lib/znane';

type ModulMapy = { slug: string; id: string; tytul: string; lekcje: { slug: string }[] };
type GatunekMapy = { id: string; nazwa: string };

/** One scute: the pattern of Teksas's shell, a shadow of itself until earned. */
function Rysunek({ t, i, duza }: { t: Tarczka; i: number; duza: boolean }) {
  return (
    <>
      <path className="skorupa__tarczka" d={t.sciezka} />
      <path className="skorupa__przyrost" d={[0.86, 0.72].map((s) => pierscien(t, s)).join('')} />
      <path className="skorupa__plama" d={plama(t, i + 3, duza ? 0.62 : 0.58, 0.14)} />
      <path className="skorupa__jasna" d={plama(t, i + 40, duza ? 0.34 : 0.28, 0.42)} />
    </>
  );
}

/**
 * The map of the course: a shell seen from above. Its 13 large scutes are the
 * modules, its 24 marginals the species. Finished modules and known species
 * take the pattern of Teksas's own shell. The page also lists the modules as
 * plain links, so the drawing is never the only way in.
 */
export function Skorupa({ moduly, gatunki }: { moduly: ModulMapy[]; gatunki: GatunekMapy[] }) {
  const { postep } = usePostep();
  const { znane } = useZnane();
  const [podpis, setPodpis] = useState<string | null>(null);
  const gotowe = moduly.map((m) => m.lekcje.every((l) => postep?.[kluczLekcji(m.slug, l.slug)]));
  const ileModulow = gotowe.filter(Boolean).length;
  const ileGatunkow = gatunki.filter((g) => znane?.[g.id]).length;

  return (
    <figure className="skorupa">
      <svg viewBox={`-60 -96 ${SZER + 120} ${WYS + 170}`} role="group" aria-label="Mapa kursu na skorupie żółwia">
        <g className="skorupa__cialo" aria-hidden="true">
          <path d="M252 60C246 -10 258 -70 300 -74S354 -10 348 60Z" />
          <path d="M96 150C40 118 -8 96 -22 128S20 220 66 236ZM504 150C560 118 608 96 622 128S580 220 534 236ZM92 560C40 600 2 640 26 668S110 664 150 624ZM508 560C560 600 598 640 574 668S490 664 450 624ZM284 690L300 762L316 690Z" />
          <circle className="skorupa__oko" cx="275" cy="-34" r="5" />
          <circle className="skorupa__oko" cx="325" cy="-34" r="5" />
        </g>
        <path className="skorupa__szew" d={OBRYS} />
        {BRZEZNE.map((t, i) => {
          const g = gatunki[i];
          const zna = Boolean(znane?.[g.id]);
          return (
            <Link
              key={g.id}
              href={`/gatunki/${g.id}`}
              aria-label={`${g.nazwa}${zna ? ', znany' : ''}`}
              data-gotowa={zna ? '' : undefined}
              onPointerEnter={() => setPodpis(g.nazwa)}
              onPointerLeave={() => setPodpis(null)}
              onFocus={() => setPodpis(g.nazwa)}
              onBlur={() => setPodpis(null)}
            >
              <Rysunek t={t} i={i + 13} duza={false} />
            </Link>
          );
        })}
        {DUZE.map((t, i) => {
          const m = moduly[i];
          const nazwa = `${m.id} ${m.tytul}`;
          return (
            <Link
              key={m.slug}
              href={`/moduly/${m.slug}`}
              aria-label={`Moduł ${nazwa}${gotowe[i] ? ', zaliczony' : ''}`}
              data-gotowa={gotowe[i] ? '' : undefined}
              onPointerEnter={() => setPodpis(nazwa)}
              onPointerLeave={() => setPodpis(null)}
              onFocus={() => setPodpis(nazwa)}
              onBlur={() => setPodpis(null)}
            >
              <Rysunek t={t} i={i} duza />
              <text x={t.srodek[0]} y={t.srodek[1]} className="skorupa__numer">
                {m.id}
              </text>
            </Link>
          );
        })}
      </svg>
      <figcaption className="skorupa__podpis">
        <span className="skorupa__nazwa">{podpis ?? 'Wybierz tarczkę'}</span>
        <span>
          Moduły {ileModulow} z {moduly.length}, gatunki {ileGatunkow} z {gatunki.length}
        </span>
      </figcaption>
    </figure>
  );
}
