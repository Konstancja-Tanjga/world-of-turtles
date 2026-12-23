'use client';

import { useState, type PointerEvent } from 'react';

type Punkt = { data: string; wartosc: number };

const W = 720;
const H = 260;
const M = { l: 48, r: 56, t: 16, b: 32 };

/** Round steps for the axis, at most five. */
function podzialka(min: number, max: number) {
  const surowy = (max - min) / 4 || max / 4 || 1;
  const rzad = 10 ** Math.floor(Math.log10(surowy));
  const krok = [1, 2, 5, 10].map((k) => k * rzad).find((k) => k >= surowy)!;
  const od = Math.max(0, Math.floor(min / krok) * krok);
  const wynik = [od];
  while (wynik[wynik.length - 1] < max) wynik.push(Number((wynik[wynik.length - 1] + krok).toPrecision(12)));
  if (wynik.length === 1) wynik.push(od + krok);
  return wynik;
}

/** One measure over time: a line, a dot per measurement, a tooltip at the nearest one. The table under it holds the same numbers. */
export function WykresPomiarow({ punkty, tytul, jednostka }: { punkty: Punkt[]; tytul: string; jednostka: string }) {
  const [wskazany, setWskazany] = useState<number | null>(null);
  if (punkty.length < 2) return <p>Wykres pojawi się po dwóch pomiarach. {punkty.length === 1 && 'Jeden już jest.'}</p>;

  const dni = punkty.map((p) => Date.parse(p.data) / 86400000);
  const y = podzialka(Math.min(...punkty.map((p) => p.wartosc)), Math.max(...punkty.map((p) => p.wartosc)));
  const sx = (d: number) => M.l + ((d - dni[0]) / (dni[dni.length - 1] - dni[0])) * (W - M.l - M.r);
  const sy = (v: number) => H - M.b - ((v - y[0]) / (y[y.length - 1] - y[0])) * (H - M.t - M.b);
  const p = punkty.map((q, i) => ({ ...q, x: sx(dni[i]), y: sy(q.wartosc) }));
  const ostatni = p[p.length - 1];

  const wskaz = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setWskazany(p.reduce((naj, q, i) => (Math.abs(q.x - x) < Math.abs(p[naj].x - x) ? i : naj), 0));
  };
  const w = wskazany === null ? null : p[wskazany];

  return (
    <figure className="wykres">
      <figcaption>{tytul}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${tytul}: od ${punkty[0].wartosc} do ${ostatni.wartosc} ${jednostka}, ${punkty.length} pomiarów. Dokładne liczby są w tabeli.`} onPointerMove={wskaz} onPointerLeave={() => setWskazany(null)}>
        {y.map((v) => (
          <g key={v}>
            <line className="wykres__siatka" x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} />
            <text x={M.l - 8} y={sy(v)} textAnchor="end" dominantBaseline="middle">{v}</text>
          </g>
        ))}
        <text x={M.l} y={H - 8}>{punkty[0].data}</text>
        <text x={W - M.r} y={H - 8} textAnchor="end">{ostatni.data}</text>
        {w && <line className="wykres__krzyz" x1={w.x} x2={w.x} y1={M.t} y2={H - M.b} />}
        <polyline className="wykres__linia" points={p.map((q) => `${q.x},${q.y}`).join(' ')} />
        {p.map((q) => <circle key={q.data} className="wykres__punkt" cx={q.x} cy={q.y} r="4.5" />)}
        {!w && <text className="wykres__koniec" x={ostatni.x + 10} y={ostatni.y} dominantBaseline="middle">{ostatni.wartosc} {jednostka}</text>}
      </svg>
      {w && (
        <span className="wykres__dymek" style={{ left: `${(w.x / W) * 100}%`, top: `${(w.y / H) * 100}%` }} data-strona={w.x > W / 2 ? 'lewa' : 'prawa'}>
          <strong>{w.wartosc} {jednostka}</strong> {w.data}
        </span>
      )}
    </figure>
  );
}
