/**
 * The carapace seen from above, as SVG paths: the map of the course. A
 * tortoise's shell has 5 vertebral scutes, 4 pairs of costals and 12 pairs of
 * marginals, so there are 13 large scutes (one per module) and 24 marginals
 * (one per species). Pure geometry, tested in skorupa.test.ts.
 */
export type Punkt = [number, number];
export type Tarczka = { srodek: Punkt; punkty: Punkt[]; sciezka: string };

export const SZER = 600;
export const WYS = 720;
const CX = SZER / 2;
const CY = WYS / 2;

const r1 = (v: number) => Math.round(v * 10) / 10;

/** A point on an oval round the shell's middle; angle 0 is the head, clockwise. `k` 1 is the shell's edge. */
function owal(kat: number, k: number): Punkt {
  const s = Math.sin(kat);
  const c = Math.cos(kat);
  // Broader towards the tail, a little pinched at the neck.
  const a = 272 * (1 - 0.07 * c);
  const b = 334 * (1 - 0.035 * Math.exp(-((s / 0.22) ** 2)) * (c > 0 ? 1 : 0.3));
  return [CX + a * k * Math.sign(s) * Math.abs(s) ** 0.9, CY - b * k * Math.sign(c) * Math.abs(c) ** 0.94];
}

const luk = (od: number, doo: number, k: number, n = 8): Punkt[] =>
  Array.from({ length: n + 1 }, (_, i) => owal(od + ((doo - od) * i) / n, k));

export const doSciezki = (p: Punkt[]) => `M${p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;

export function srodekCiezkosci(p: Punkt[]): Punkt {
  let a = 0;
  let x = 0;
  let y = 0;
  p.forEach(([x0, y0], i) => {
    const [x1, y1] = p[(i + 1) % p.length];
    const w = x0 * y1 - x1 * y0;
    a += w;
    x += (x0 + x1) * w;
    y += (y0 + y1) * w;
  });
  return [r1(x / (3 * a)), r1(y / (3 * a))];
}

const tarczka = (punkty: Punkt[]): Tarczka => ({ srodek: srodekCiezkosci(punkty), punkty, sciezka: doSciezki(punkty) });

/** The polygon shrunk towards its middle: a growth ring. */
export const pierscien = (t: Tarczka, skala: number) =>
  doSciezki(t.punkty.map(([x, y]) => [t.srodek[0] + (x - t.srodek[0]) * skala, t.srodek[1] + (y - t.srodek[1]) * skala]));

const WEW = 0.8; // the ring where the marginals begin
// Seams between the vertebrals, head to tail, and the height of each one's side corner.
const SZWY = [0, 0, 0, 0].map((_, i) => 222 + i * 101);
const ROGI = [146, 272, 373, 474, 574];
const WASKO = 50;
const SZEROKO = [64, 84, 88, 84, 62];

const KAT_KARKU = 0.26;
const lustro = (p: Punkt[]): Punkt[] => p.map(([x, y]): Punkt => [SZER - x, y]).reverse();

function kregowa(i: number): Tarczka {
  const cz = SZEROKO[i];
  const gora: Punkt[] = i === 0 ? luk(-KAT_KARKU, KAT_KARKU, WEW) : [[CX - WASKO, SZWY[i - 1]], [CX + WASKO, SZWY[i - 1]]];
  const dol: Punkt[] =
    i === 4 ? luk(Math.PI - KAT_KARKU, Math.PI + KAT_KARKU, WEW) : [[CX + WASKO, SZWY[i]], [CX - WASKO, SZWY[i]]];
  return tarczka([...gora, [CX + cz, ROGI[i]], ...dol, [CX - cz, ROGI[i]]]);
}

/** Right-hand costal `i` (0 at the head): it runs from one vertebral's corner to the next one's. */
function zebrowaPrawa(i: number): Punkt[] {
  const katy = [KAT_KARKU, 1.02, Math.PI / 2 + 0.04, 2.13, Math.PI - KAT_KARKU];
  const doRogu = (j: number): Punkt[] => (j === 0 || j === 4 ? [] : [[CX + SZEROKO[j], ROGI[j]]]);
  return [
    ...(i === 0 ? ([[CX + SZEROKO[0], ROGI[0]]] as Punkt[]) : []),
    ...luk(katy[i], katy[i + 1], WEW),
    ...(i === 3 ? ([[CX + SZEROKO[4], ROGI[4]]] as Punkt[]) : doRogu(i + 1)),
    [CX + WASKO, SZWY[i]],
    ...doRogu(i),
  ];
}

/** The 13 large scutes, row by row from the head: left costal, vertebral, right costal… and the last vertebral. */
export const DUZE: Tarczka[] = [0, 1, 2, 3].flatMap((i) => {
  const prawa = zebrowaPrawa(i);
  return [tarczka(lustro(prawa)), kregowa(i), tarczka(prawa)];
}).concat(kregowa(4));

/** The 24 marginals, clockwise from the neck. */
export const BRZEZNE: Tarczka[] = Array.from({ length: 24 }, (_, i) => {
  const od = (i * Math.PI) / 12;
  const doo = ((i + 1) * Math.PI) / 12;
  const brzeg = luk(od, doo, 1, 6).map(([x, y], j): Punkt => {
    const w = 1 + 0.012 * Math.sin((j / 6) * Math.PI); // each scute bulges a little at the rim
    return [CX + (x - CX) * w, CY + (y - CY) * w];
  });
  return tarczka([...brzeg, ...luk(doo, od, WEW, 6)]);
});

/** What shows from under the shell: the head, then the legs and the tail, and the eyes on the head. */
export const CIALO = [
  'M252 60C246 -10 258 -70 300 -74S354 -10 348 60Z',
  'M96 150C40 118 -8 96 -22 128S20 220 66 236ZM504 150C560 118 608 96 622 128S580 220 534 236ZM92 560C40 600 2 640 26 668S110 664 150 624ZM508 560C560 600 598 640 574 668S490 664 450 624ZM284 690L300 762L316 690Z',
];
export const OCZY: Punkt[] = [[275, -34], [325, -34]];

export const OBRYS = doSciezki(luk(0, 2 * Math.PI, 1.02, 72).slice(0, -1));

/** How far the scute's edge is from its middle in the direction `kat`. */
function doBrzegu({ srodek: [cx, cy], punkty }: Tarczka, kat: number) {
  const dx = Math.cos(kat);
  const dy = Math.sin(kat);
  let najblizej = Infinity;
  punkty.forEach(([x0, y0], i) => {
    const [x1, y1] = punkty[(i + 1) % punkty.length];
    const ex = x1 - x0;
    const ey = y1 - y0;
    const wyzn = dx * ey - dy * ex;
    if (Math.abs(wyzn) < 1e-9) return;
    const s = ((x0 - cx) * ey - (y0 - cy) * ex) / wyzn;
    const u = ((x0 - cx) * dy - (y0 - cy) * dx) / wyzn;
    if (s > 0 && u >= 0 && u <= 1) najblizej = Math.min(najblizej, s);
  });
  return Number.isFinite(najblizej) ? najblizej : 0;
}

/**
 * An uneven blotch in the middle of a scute, `skala` of the way to its edge:
 * a brown one with a pale one inside it is the pattern of Teksas's shell. The
 * same `ziarno` draws the same blotch.
 */
export function plama(t: Tarczka, ziarno: number, skala: number, nierowna = 0.25): string {
  let z = (ziarno * 7919 + 13) % 2147483647;
  const los = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const ile = 14;
  const p = Array.from({ length: ile }, (_, i): Punkt => {
    const kat = (i / ile) * 2 * Math.PI;
    const r = doBrzegu(t, kat) * skala * (1 + (los() - 0.5) * 2 * nierowna);
    return [t.srodek[0] + Math.cos(kat) * r, t.srodek[1] + Math.sin(kat) * r];
  });
  const pol = (a: Punkt, b: Punkt) => `${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
  return `M${pol(p[ile - 1], p[0])}${p.map((q, i) => `Q${r1(q[0])} ${r1(q[1])} ${pol(q, p[(i + 1) % ile])}`).join('')}Z`;
}
