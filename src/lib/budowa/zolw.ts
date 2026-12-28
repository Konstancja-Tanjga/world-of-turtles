import * as THREE from 'three';
import { Budowa, elipsoida, gladko, para, plat, podziel, rurka, zlacz, type Barwa, type Kolor } from './geometria';
import type { IdModelu, Punkt, Warstwa } from './sceny';

/*
 * A turtle built from numbers. The land tortoise follows a leopard tortoise
 * (shell about 40 cm, 1 unit = 10 cm) and has everything inside: bony plates
 * under the scutes, organs and skeleton. The pond turtle and the sea turtle
 * share its shell function with other proportions and limbs, and are shown
 * from outside only. Simplified to what the lessons name.
 *
 * Axes: +z towards the head, +y up, +x the turtle's right.
 *
 * The shell is a dome over an ellipse. A point on it is given on a unit disc
 * (X, Z): the distance from the centre is the angle down the dome, so scutes
 * laid out on the disc keep their shape on the steep sides.
 */

type Gatunek = {
  a: number; // half-width of the shell
  b: number; // half-length
  h: number; // height above the rim
  spod: number; // depth of the plastron below the rim
  /** Narrowing towards the tail (the heart shape of a sea turtle). */
  zwezenie: number;
  skora: number;
  luska: number;
  wzor: (d: number, srodek: number, p: THREE.Vector3) => number;
};

const mieszaj = (a: number, b: number, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHex();
const szum = (x: number, z: number) => Math.sin(x * 31.7 + Math.sin(z * 17.3) * 2.1) * Math.sin(z * 27.1 + x * 9.7);

type Rodzaj = Exclude<IdModelu, 'ladowy-calosc'>;

const GATUNKI: Record<Rodzaj, Gatunek> = {
  ladowy: {
    a: 1.42, b: 1.95, h: 1.62, spod: 0.34, zwezenie: 0, skora: 0xb08a52, luska: 0xd9b878,
    // The leopard pattern: a black seam, an ochre ring, a dark brown ring, a pale centre.
    wzor: (d, srodek, p) => {
      const r = srodek + szum(p.x, p.z) * 0.022;
      const pole = mieszaj(0xe3bf7c, 0xc08a45, szum(p.x * 2, p.z * 2) * 0.4 + 0.25);
      const plama = mieszaj(mieszaj(0xecd29a, 0x5a3015, gladko(0.085, 0.1, r)), pole, gladko(0.135, 0.155, r));
      return mieszaj(0x15100c, plama, gladko(0.016, 0.028, d));
    },
  },
  blotny: {
    a: 1.25, b: 1.7, h: 0.78, spod: 0.26, zwezenie: 0, skora: 0x2c2f22, luska: 0x3c4029,
    // Dark, with fine yellow dashes running out from each scute's centre.
    wzor: (d, srodek, p) => (d < 0.01 ? 0x14150f : Math.sin(Math.atan2(p.x, p.z + srodek * 3) * 46) > 0.86 && szum(p.x * 1.7, p.z) > -0.3 ? 0xd9b93c : 0x2a2c1f),
  },
  morski: {
    a: 1.62, b: 2.1, h: 0.72, spod: 0.28, zwezenie: 0.42, skora: 0x8c8a6a, luska: 0x5a5a45,
    wzor: (d, srodek, p) => (d < 0.01 ? 0xc9b98c : mieszaj(0x5b4a2a, 0x8f7a45, Math.sin(srodek * 60 + szum(p.x, p.z) * 3) * 0.5 + 0.5)),
  },
};

// ---- The shell's surface ----

/** A point of the dome above (X, Z) on the unit disc; `skala` < 1 is a surface inside it. */
function kopula(g: Gatunek, X: number, Z: number, skala = 1) {
  const t = Math.min(1, Math.hypot(X, Z));
  const kat = Math.atan2(Z, X);
  const r = Math.sin((t * Math.PI) / 2) * skala;
  const z = r * Math.sin(kat) * g.b;
  const waska = 1 - g.zwezenie * gladko(0.15, 1, -z / g.b);
  // The rim flares a little over the legs.
  const okap = 1 + 0.05 * gladko(0.85, 1, t);
  return new THREE.Vector3(r * Math.cos(kat) * g.a * waska * okap, g.h * skala * Math.cos((t * Math.PI) / 2) ** 0.82 - (1 - skala) * 0.1, z * okap);
}

const BRZEG = 0.83; // where the marginal scutes begin on the disc
const SZWY = [-0.52, -0.2, 0.13, 0.46]; // seams between the five vertebral scutes, along Z
const SZWY_ZEBROWE = [-0.36, -0.035, 0.295]; // costal seams meet the vertebral scutes at their widest

/** Where the vertebral scutes end sideways: widest in the middle of each, so they come out six-sided. */
function polowaKregowych(Z: number) {
  let naj = 1;
  for (const s of [-0.83, ...SZWY_ZEBROWE, 0.83]) naj = Math.min(naj, Math.abs(Z - s));
  return 0.22 + 0.085 * (1 - Math.min(1, naj / 0.165));
}

type Miejsce = { rodzaj: 'kregowe' | 'zebrowe' | 'brzezne'; numer: number; d: number; srodek: number };

/** The scute at (X, Z): its kind, number, the distance to its nearest seam and from its centre. */
export function tarczka(X: number, Z: number): Miejsce {
  const t = Math.hypot(X, Z);
  if (t > BRZEG) {
    const kat = (Math.atan2(X, Z) / (Math.PI * 2)) * 24;
    const numer = Math.floor(kat);
    const wPoprzek = Math.min(kat - numer, 1 - (kat - numer)) * 0.23;
    return { rodzaj: 'brzezne', numer, d: Math.min(t - BRZEG, wPoprzek), srodek: Math.hypot((kat - numer - 0.5) * 0.23, t - 0.95) + 0.06 };
  }
  const w = polowaKregowych(Z);
  const pas = (szwy: number[]) => szwy.filter((s) => Z > s).length;
  const doSzwu = (szwy: number[]) => Math.min(...szwy.map((s) => Math.abs(Z - s)));
  const srodekPasa = (szwy: number[], i: number) => ((i ? szwy[i - 1] : -BRZEG) + (szwy[i] ?? BRZEG)) / 2;
  if (Math.abs(X) < w) {
    const i = pas(SZWY);
    return { rodzaj: 'kregowe', numer: i, d: Math.min(w - Math.abs(X), doSzwu(SZWY), BRZEG - t), srodek: Math.hypot(X, Z - srodekPasa(SZWY, i)) };
  }
  const i = pas(SZWY_ZEBROWE);
  const sz = srodekPasa(SZWY_ZEBROWE, i) * 0.86;
  const sx = 0.52 * Math.sqrt(Math.max(0.2, 1 - sz * sz));
  return { rodzaj: 'zebrowe', numer: i * 2 + (X > 0 ? 1 : 0), d: Math.min(Math.abs(X) - w, doSzwu(SZWY_ZEBROWE), BRZEG - t), srodek: Math.hypot(Math.abs(X) - sx, Z - sz) };
}

/** A dome's surface, named and coloured point by point. */
function powierzchnia(g: Gatunek, skala: number, wzniesienie: (X: number, Z: number) => number, kolor: (X: number, Z: number) => number, nazwa: (X: number, Z: number) => string) {
  const nt = 110;
  const nk = 288;
  const naDysku = (u: number, w: number): [number, number] => {
    const kat = w * Math.PI * 2;
    return [u * Math.cos(kat), u * Math.sin(kat)];
  };
  const siatka = plat(
    (u, w) => {
      const [X, Z] = naDysku(u, w);
      const p = kopula(g, X, Z, skala);
      const n = new THREE.Vector3(p.x / g.a ** 2, Math.max(0.05, p.y) / g.h ** 2, p.z / g.b ** 2).normalize();
      return p.addScaledVector(n, wzniesienie(X, Z));
    },
    nt,
    nk,
    0xffffff,
  );
  const poz = siatka.getAttribute('position');
  const barwy = siatka.getAttribute('color') as THREE.BufferAttribute;
  const c = new THREE.Color();
  // The disc coordinates of each vertex travel with it, to name whole triangles below.
  const dysk = new Float32Array(poz.count * 2);
  for (let i = 0; i <= nt; i++) {
    for (let j = 0; j <= nk; j++) {
      const k = i * (nk + 1) + j;
      const [X, Z] = naDysku(i / nt, j / nk);
      dysk.set([X, Z], k * 2);
      c.set(kolor(X, Z));
      barwy.setXYZ(k, c.r, c.g, c.b);
    }
  }
  const rozbita = siatka.toNonIndexed();
  const idx = siatka.index!;
  const grupy = new Map<string, number[]>();
  for (let i = 0; i < idx.count; i += 3) {
    let X = 0;
    let Z = 0;
    for (let j = 0; j < 3; j++) {
      X += dysk[idx.getX(i + j) * 2] / 3;
      Z += dysk[idx.getX(i + j) * 2 + 1] / 3;
    }
    const id = nazwa(X, Z);
    if (!grupy.has(id)) grupy.set(id, []);
    grupy.get(id)!.push(i, i + 1, i + 2);
  }
  return [...grupy].map(([id, w]) => {
    const g2 = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(rozbita.attributes)) {
      const dane = new Float32Array(w.length * 3);
      w.forEach((src, k) => { for (let q = 0; q < 3; q++) dane[k * 3 + q] = a.getComponent(src, q); });
      g2.setAttribute(n, new THREE.BufferAttribute(dane, 3));
    }
    return [id, g2] as const;
  });
}

// ---- The underside ----

/** The plastron's outline: notched for the neck and the tail, narrower than the shell. */
function obrysPlastronu(g: Gatunek, kat: number): THREE.Vector3 {
  const c = Math.cos(kat);
  const s = Math.sin(kat);
  const r = 1 - 0.1 * Math.exp(-(((Math.abs(s) - 1) / 0.03) ** 2));
  const waska = 1 - g.zwezenie * 0.6 * gladko(0.2, 1, -s);
  return new THREE.Vector3(Math.sign(c) * Math.abs(c) ** 0.72 * g.a * 0.76 * waska, -g.spod, Math.sign(s) * Math.abs(s) ** 0.9 * g.b * 0.86 * r);
}

const PASY: [string, number][] = [['odbytowe', -0.62], ['udowe', -0.3], ['brzuszne', 0.12], ['piersiowe', 0.36], ['ramienne', 0.66], ['gardlowe', 9]];

function spod(b: Budowa, g: Gatunek, jakoCalosc: boolean, wGlab: number, warstwa: Warstwa, kosc: boolean) {
  const barwa: Barwa = (p) => {
    const z = p.z / (g.b * 0.86);
    const szew = Math.min(Math.abs(p.x), ...PASY.slice(0, 5).map(([, s]) => Math.abs(z - s) * g.b * 0.86));
    if (kosc) return szew < 0.022 ? 0x8f7b58 : 0xe6d9bd;
    if (szew < 0.022) return 0x3a2c1a;
    return g === GATUNKI.ladowy && Math.sin(p.z * 9 + Math.abs(p.x) * 5) + Math.sin(Math.abs(p.x) * 11 - p.z * 4) > 1.25 ? 0x7a5630 : g === GATUNKI.blotny ? 0xc9a83f : 0xdcc086;
  };
  const dno = plat(
    (u, w) => {
      const p = obrysPlastronu(g, w * Math.PI * 2);
      return new THREE.Vector3(p.x * u * (1 - wGlab), p.y + wGlab + 0.05 * (1 - u * u), p.z * u * (1 - wGlab));
    },
    40, 160, barwa,
  );
  // The bridge joins the plastron to the shell's rim between the legs.
  const most = para(
    plat((u, w) => {
      const kat = (w - 0.5) * 1.18;
      const gora = kopula(g, Math.cos(kat), Math.sin(kat), 1 - wGlab);
      return gora.lerp(new THREE.Vector3().copy(obrysPlastronu(g, kat)).setY(-g.spod + wGlab), u);
    }, 8, 24, barwa),
  );
  if (jakoCalosc) {
    b.siatka([dno, most], kosc ? 'plastron-kostny' : 'plastron', warstwa);
    return;
  }
  for (const [id, geo] of podziel(dno, (s) => PASY.find(([, do_]) => s.z / (g.b * 0.86) < do_)![0])) b.siatka(geo, id, warstwa);
  b.siatka(most, 'most', warstwa);
}

// ---- Outside ----

function skorupa(b: Budowa, g: Gatunek, calosc: boolean) {
  const gladka = g !== GATUNKI.ladowy;
  const czesci = powierzchnia(
    g, 1,
    // Each scute rises from its seams, the more so on a tortoise.
    (X, Z) => { const m = tarczka(X, Z); return (gladka ? 0.012 : 0.05) * gladko(0, gladka ? 0.03 : 0.11, m.d); },
    (X, Z) => { const m = tarczka(X, Z); return g.wzor(m.d, m.srodek, new THREE.Vector3(X, 0, Z)); },
    (X, Z) => tarczka(X, Z).rodzaj,
  );
  if (calosc) b.siatka(czesci.map(([, x]) => x), 'karapaks', 'zewnatrz', { szorstkosc: 0.5 });
  else for (const [id, x] of czesci) b.siatka(x, id, 'zewnatrz', { szorstkosc: 0.5 });
  spod(b, g, calosc, 0, 'zewnatrz', false);
}

function luski(g: Gatunek, srodki: THREE.Vector3[], r: number) {
  return srodki.map((p) => elipsoida([p.x, p.y, p.z], [r, r, r * 0.7], { barwa: g.luska, w: 8, h: 6 }));
}

function nogi(b: Budowa, g: Gatunek, id: Rodzaj) {
  const barwaSkory: Barwa = (p) => mieszaj(g.skora, g.luska, szum(p.x * 3.1, p.z * 2.7 + p.y * 4) * 0.5 + 0.35);
  if (id === 'morski') {
    // Flippers: the front pair long and swept back, the hind pair short rudders.
    const pletwa = (od: Punkt, przez: Punkt, do_: Punkt, szer: number) =>
      rurka([od, przez, do_], (t) => [szer * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12))) * (1 - gladko(0.75, 1, t) * 0.8), 0.075], { n: 30, k: 16, boczny: new THREE.Vector3(0.35, 0, 1).normalize(), barwa: (p) => (szum(p.x * 1.6, p.z * 1.9) > 0.05 ? 0x4d4c3a : 0xb8b08c) });
    b.siatka(para(pletwa([1.05, -0.05, 1.25], [2.25, 0, 1.35], [3.35, -0.1, -0.1], 0.36)), 'noga-przednia', 'zewnatrz');
    b.siatka(para(pletwa([0.5, -0.1, -1.6], [0.85, -0.12, -2.1], [1.1, -0.15, -2.65], 0.26)), 'noga-tylna', 'zewnatrz');
    return;
  }
  const blotny = id === 'blotny';
  const y = blotny ? -0.62 : -1.02;
  const przednia: Punkt[] = [[0.7, 0.12, 1.15], [1.08, -0.12, 1.5], [1.1, y * 0.62, 1.78], [1.08, y, 1.86]];
  const tylna: Punkt[] = [[0.7, 0.08, -1.05], [0.98, -0.2, -1.35], [0.98, y * 0.7, -1.5], [0.98, y, -1.46]];
  const pazury = (x: number, z: number, ile: number, szer: number) =>
    Array.from({ length: ile }, (_, i) => {
      const dx = (i - (ile - 1) / 2) * szer;
      return rurka([[x + dx, y - 0.02, z], [x + dx * 1.15, y - 0.05, z + 0.12], [x + dx * 1.2, y - 0.1, z + 0.2]], (t) => 0.045 * (1 - t * 0.85), { n: 6, k: 8, barwa: 0x3b2f22 });
    });
  const blona = (x: number, z: number) => elipsoida([x, y - 0.02, z + 0.06], [0.3, 0.05, 0.22], { barwa: g.skora });
  const p = [
    rurka(przednia, (t) => (blotny ? 0.2 : 0.35 - 0.08 * Math.sin(t * Math.PI)) * (1 - 0.15 * t), { n: 24, k: 18, barwa: barwaSkory }),
    ...pazury(1.08, blotny ? 2.08 : 2.05, 5, blotny ? 0.1 : 0.1),
    ...(blotny ? [blona(1.08, 1.96)] : [elipsoida([1.08, y + 0.02, 1.88], [0.27, 0.12, 0.25], { barwa: barwaSkory })]),
  ];
  if (!blotny) {
    // The big scales on a tortoise's forearm.
    const s: THREE.Vector3[] = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.push(new THREE.Vector3(0.9 + j * 0.125 + (i % 2) * 0.05, -0.18 - i * 0.13, 1.86 + i * 0.035 - Math.abs(j - 1.5) * 0.045));
    p.push(...luski(g, s, 0.075));
  }
  b.siatka(para(zlacz(p)), 'noga-przednia', 'zewnatrz');
  b.siatka(
    para(zlacz([
      rurka(tylna, (t) => (blotny ? 0.21 : 0.32) * (1 - 0.12 * Math.sin(t * 2.5)), { n: 24, k: 18, barwa: barwaSkory }),
      ...(blotny ? [blona(0.98, -1.4)] : [elipsoida([0.98, y + 0.01, -1.46], [0.31, 0.11, 0.31], { barwa: barwaSkory })]),
      ...pazury(0.98, -1.26, 4, 0.12),
    ])),
    'noga-tylna', 'zewnatrz',
  );
  b.siatka(rurka([[0, 0.02, -1.6], [0, -0.12, -1.95], [0, blotny ? -0.2 : -0.36, blotny ? -2.75 : -2.2]], (t) => 0.15 * (1 - 0.97 * t), { n: 16, k: 12, barwa: barwaSkory }), 'ogon', 'zewnatrz');
}

// ---- The neck: eight vertebrae that fold into an upright S ----

const PODSTAWA_SZYI = new THREE.Vector3(0, 0.62, 1.12);

/**
 * The flat shells leave no room for the tortoise's raised neck: theirs starts
 * low under the dome, so its cut end stays inside, and comes out under the
 * front rim. [y, z] from the base to the head.
 */
const SZYJE_NISKIE: Partial<Record<Rodzaj, [number, number][]>> = {
  blotny: [[0.12, 0.9], [-0.02, 1.35], [-0.1, 1.72], [0.1, 2.05], [0.27, 2.36]],
  morski: [[0.1, 1.2], [0, 1.6], [-0.1, 2.05], [0, 2.35], [0.1, 2.62]],
};

/** The neck's line with the head drawn in by `w` (0 out, 1 in); only the tortoise draws it in. */
function liniaSzyi(id: Rodzaj, w: number) {
  const niska = SZYJE_NISKIE[id];
  if (niska) return new THREE.CatmullRomCurve3(niska.map(([yy, z]) => new THREE.Vector3(0, yy, z)));
  const mies = (a: number, b: number) => a + (b - a) * w;
  return new THREE.CatmullRomCurve3([
    PODSTAWA_SZYI.clone(),
    new THREE.Vector3(0, mies(0.5, 0.18), mies(1.45, 0.86)),
    new THREE.Vector3(0, mies(0.42, -0.1), mies(1.85, 1.08)),
    new THREE.Vector3(0, mies(0.49, 0.1), mies(2.2, 1.4)),
    new THREE.Vector3(0, mies(0.55, 0.2), mies(2.42, 1.62)),
  ]);
}

function glowaIszyja(b: Budowa, g: Gatunek, id: Rodzaj, zeSrodkiem: boolean) {
  const grubosc = { ladowy: 0.2, blotny: 0.17, morski: 0.25 }[id];
  const barwaSzyi: Barwa = (p) => (id === 'blotny' && szum(p.x * 5, p.z * 4) > 0.45 ? 0xd9b93c : mieszaj(g.skora, g.luska, szum(p.x * 4, p.z * 3) * 0.4 + 0.2));
  const geoSzyi = (w: number) => rurka(liniaSzyi(id, w), (t) => grubosc + 0.1 * (1 - t) + 0.05 * w, { n: 36, k: 18, barwa: barwaSzyi });
  const szyja = b.siatka(geoSzyi(0), 'glowa', 'zewnatrz');

  const glowa = new THREE.Group();
  const kosc = 0xe8dcc3;
  const w = (czesci: THREE.BufferGeometry[], czesc: string, warstwa: Warstwa, kolor?: { szorstkosc: number }) => {
    const m = b.siatka(czesci, czesc, warstwa, kolor);
    glowa.add(m);
    return m;
  };
  const duza = id === 'morski' ? 1.25 : 1;
  const oko = para(zlacz([
    elipsoida([0.215 * duza, 0.09 * duza, 0.26], [0.03, 0.065, 0.07], { barwa: 0x0c0a08 }),
    elipsoida([0.24 * duza, 0.115 * duza, 0.285], [0.012, 0.015, 0.015], { barwa: 0xffffff, w: 8, h: 6 }),
  ]));
  w([
    elipsoida([0, 0.03, 0.12], [0.24 * duza, 0.2 * duza, 0.34], { barwa: barwaSzyi }),
    elipsoida([0, -0.02, 0.36], [0.17 * duza, 0.14 * duza, 0.17], { barwa: id === 'blotny' ? 0x2a2c1f : 0x8a6636 }),
    oko,
  ], 'glowa', 'zewnatrz', { szorstkosc: 0.6 });
  if (zeSrodkiem) {
    w([
      elipsoida([0, 0.05, 0.06], [0.17, 0.13, 0.25], { barwa: kosc }),
      elipsoida([0, 0.02, 0.29], [0.115, 0.09, 0.1], { barwa: kosc }),
      para(rurka([[0.14, 0.08, 0.13], [0.185, 0.02, 0.2], [0.14, -0.04, 0.3]], 0.028, { n: 12, k: 8, barwa: kosc })),
      para(rurka([[0.13, -0.05, 0.02], [0.13, -0.09, 0.15], [0.05, -0.1, 0.34], [0, -0.1, 0.37]], 0.028, { n: 14, k: 8, barwa: 0xd9cba8 })),
      rurka([[0, 0.1, -0.1], [0, 0.13, -0.24], [0, 0.08, -0.32]], (t) => 0.05 * (1 - 0.7 * t), { n: 8, k: 8, barwa: kosc }),
    ], 'czaszka', 'szkielet');
    w([
      elipsoida([0, -0.02, 0.385], [0.085, 0.055, 0.06], { barwa: 0x4b3a22 }),
      elipsoida([0, -0.095, 0.36], [0.075, 0.03, 0.06], { barwa: 0x3b2c18 }),
    ], 'dziob', 'szkielet');
  }
  b.korzen.add(glowa);

  const kregi: THREE.Mesh[] = [];
  if (zeSrodkiem) {
    for (let i = 0; i < 8; i++) {
      kregi.push(b.siatka([
        rurka([[0, 0, -0.085], [0, 0, 0.085]], (t) => 0.06 + 0.02 * Math.abs(t - 0.5) * 2, { n: 8, k: 12, barwa: kosc }),
        elipsoida([0, 0.07, -0.01], [0.022, 0.05, 0.06], { barwa: kosc, w: 10, h: 8 }),
        para(elipsoida([0.075, 0.015, 0], [0.045, 0.02, 0.05], { barwa: kosc, w: 10, h: 8 })),
      ], 'kregi-szyjne', 'szkielet'));
    }
  }
  const rury: { siatka: THREE.Mesh; geo: (w: number) => THREE.BufferGeometry }[] = [{ siatka: szyja, geo: geoSzyi }];
  if (zeSrodkiem) {
    // The windpipe and the gullet follow the neck.
    const wzdluz = (w0: number, dy: number, dx: number, koniec: Punkt[], r: number, kolor: Barwa | Kolor) => {
      const l = liniaSzyi(id, w0);
      const pkt = [1, 0.75, 0.5, 0.25, 0.08].map((t) => { const p = l.getPointAt(t); return [p.x + dx, p.y + dy, p.z] as Punkt; });
      return rurka([...pkt, ...koniec], r, { n: 60, k: 10, barwa: kolor });
    };
    const tch = (w0: number) => wzdluz(w0, -0.1, 0.05, [[0.05, 0.42, 0.75], [0.3, 0.72, 0.45]], 0.042, (p) => (Math.sin(p.z * 90 + p.y * 40) > 0 ? 0xd7e7ea : 0x9dbcc4));
    const prz = (w0: number) => wzdluz(w0, -0.06, -0.07, [[-0.12, 0.3, 0.8], [-0.4, 0.12, 0.5]], 0.05, 0xc9836f);
    rury.push({ siatka: b.siatka(tch(0), 'tchawica', 'narzady'), geo: tch }, { siatka: b.siatka(prz(0), 'przelyk', 'narzady'), geo: prz });
  }

  let teraz = -1;
  const ustaw = (w0: number) => {
    if (Math.abs(w0 - teraz) < 1e-4) return;
    const pierwszy = teraz < 0;
    teraz = w0;
    const l = liniaSzyi(id, w0);
    glowa.position.copy(l.getPointAt(1));
    kregi.forEach((k, i) => {
      const t = (i + 0.5) / 8.4;
      k.position.copy(l.getPointAt(t));
      const T = l.getTangentAt(t);
      k.rotation.x = -Math.atan2(T.y, T.z);
    });
    if (!pierwszy) for (const r of rury) { r.siatka.geometry.dispose(); r.siatka.geometry = r.geo(w0); }
  };
  ustaw(0);
  return (co: string, w0: number) => { if (co === 'glowa') ustaw(w0); };
}

// ---- Under the scutes ----

const KOSC = 0xe8dcc3;

function plytyKostne(b: Budowa, g: Gatunek) {
  // Eight bands of costal plates each side of the neurals; the peripherals round the rim. Their sutures miss the scutes' seams.
  const pas = (Z: number) => Math.min(7, Math.max(0, Math.floor(((Z + 0.74) / 1.48) * 8)));
  const doSutury = (Z: number) => { const f = ((Z + 0.74) / 1.48) * 8; return (Math.abs(f - Math.round(f)) / 8) * 1.48; };
  const co = (X: number, Z: number): [string, number] => {
    const t = Math.hypot(X, Z);
    const kat = (Math.atan2(X, Z) / (Math.PI * 2)) * 24 + 0.5;
    const brzeg = Math.min(Math.abs(t - 0.8), t > 0.8 ? Math.min(kat - Math.floor(kat), 1 - (kat - Math.floor(kat))) * 0.25 : 1);
    if (Z > 0.74 && Math.abs(X) < 0.3) return ['plyta-karkowa', Math.min(Z - 0.74, 0.3 - Math.abs(X))];
    if (Z < -0.74 && Math.abs(X) < 0.16) return ['plyta-ogonowa', Math.min(-0.74 - Z, 0.16 - Math.abs(X))];
    if (t > 0.8) return ['plyty-brzezne', brzeg];
    const w = 0.1 + 0.02 * Math.cos(pas(Z) * 2.1);
    if (Math.abs(X) < w) return ['plyty-nerwowe', Math.min(w - Math.abs(X), doSutury(Z))];
    return ['plyty-zebrowe', Math.min(Math.abs(X) - w, doSutury(Z), brzeg)];
  };
  for (const [id, x] of powierzchnia(g, 0.955, () => 0, (X, Z) => (co(X, Z)[1] < 0.007 ? 0x7d6a48 : mieszaj(KOSC, 0xcdb98f, szum(X * 2, Z * 2) * 0.4 + 0.2)), (X, Z) => co(X, Z)[0])) {
    b.siatka(x, id, 'plyty');
  }
  spod(b, g, true, 0.06, 'plyty', true);
}

function szkielet(b: Budowa, g: Gatunek) {
  const kosc = (p: Punkt[], r: number | ((t: number) => number), n = 14) => rurka(p, r, { n, k: 10, barwa: KOSC });
  /** A long bone: thicker at both ends. */
  const dluga = (a: Punkt, c: Punkt, r: number, ugiecie = 0) =>
    kosc([a, [(a[0] + c[0]) / 2 + ugiecie, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], c], (t) => r * (1 + 0.75 * (2 * t - 1) ** 4));
  const podKopula = (X: number, Z: number, s = 0.9): Punkt => { const p = kopula(g, X, Z, s); return [p.x, p.y, p.z]; };

  // Ten dorsal vertebrae hang from the neurals; eight pairs of ribs run into the costals.
  const kregi: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) {
    const [, y, z] = podKopula(0, 0.66 - i * 0.142, 0.9);
    const [, y1, z1] = podKopula(0, 0.66 - i * 0.142 - 0.071, 0.9);
    const [, y0, z0] = podKopula(0, 0.66 - i * 0.142 + 0.071, 0.9);
    kregi.push(kosc([[0, y0 - 0.05, z0], [0, y - 0.05, z], [0, y1 - 0.05, z1]], (t) => 0.06 + 0.035 * (2 * t - 1) ** 2), elipsoida([0, y + 0.04, z], [0.025, 0.07, 0.12], { barwa: KOSC, w: 10, h: 8 }));
  }
  b.siatka(kregi, 'kregi-grzbietowe', 'szkielet');
  const zebra: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const Z = 0.5 - i * 0.142;
    const X = Math.sqrt(0.88 ** 2 - Z * Z);
    zebra.push(kosc(Array.from({ length: 7 }, (_, k) => podKopula(0.03 + (k / 6) * (X - 0.03), Z, 0.9)), (t) => 0.034 + 0.018 * Math.sin(t * Math.PI), 24));
  }
  b.siatka(para(zlacz(zebra)), 'zebra', 'szkielet');

  // The shoulder girdle inside the rib cage: a scapula with its acromion, and the coracoid.
  const bark: Punkt = [0.66, 0.12, 1.02];
  b.siatka(para(zlacz([
    dluga([0.36, 1.02, 0.86], bark, 0.05),
    dluga(bark, [0.12, -0.16, 1.12], 0.04),
  ])), 'lopatka', 'szkielet');
  b.siatka(para(rurka([bark, [0.42, -0.06, 0.72], [0.22, -0.15, 0.45]], (t) => [0.045 + 0.13 * t ** 2, 0.03], { n: 16, k: 12, boczny: new THREE.Vector3(1, 0, 0), barwa: KOSC })), 'kosc-krucza', 'szkielet');
  const lokiec: Punkt = [1.1, -0.2, 1.52];
  const nadg: Punkt = [1.1, -0.78, 1.82];
  b.siatka(para(dluga(bark, lokiec, 0.065, 0.06)), 'kosc-ramienna', 'szkielet');
  b.siatka(para(zlacz([dluga([1.05, -0.24, 1.55], [1.03, -0.76, 1.84], 0.04), dluga([1.15, -0.22, 1.5], [1.17, -0.76, 1.78], 0.036)])), 'przedramie', 'szkielet');
  const palce = (s: Punkt, ile: number, dl: number) =>
    Array.from({ length: ile }, (_, i) => {
      const dx = (i - (ile - 1) / 2) * 0.08;
      return kosc([[s[0] + dx * 0.7, s[1], s[2]], [s[0] + dx, s[1] - 0.12, s[2] + dl * 0.5], [s[0] + dx * 1.2, s[1] - 0.2, s[2] + dl]], (t) => 0.027 * (1 - 0.6 * t), 10);
    });
  b.siatka(para(zlacz([elipsoida([nadg[0], nadg[1] - 0.03, nadg[2] + 0.01], [0.13, 0.055, 0.08], { barwa: KOSC, w: 14, h: 10 }), ...palce([1.1, -0.82, 1.85], 5, 0.2)])), 'reka', 'szkielet');

  // The pelvis, inside the shell too, and the hind leg.
  const biodro: Punkt = [0.52, 0.14, -1.0];
  b.siatka(para(zlacz([
    dluga([0.22, 0.98, -1.0], biodro, 0.06),
    kosc([biodro, [0.32, -0.08, -0.82], [0.03, -0.14, -0.72]], (t) => 0.055 + 0.03 * t),
    kosc([biodro, [0.3, -0.06, -1.18], [0.03, -0.12, -1.24]], (t) => 0.05 + 0.02 * t),
  ])), 'miednica', 'szkielet');
  b.siatka(para(dluga(biodro, [0.98, -0.2, -1.24], 0.07, 0.03)), 'kosc-udowa', 'szkielet');
  b.siatka(para(zlacz([dluga([0.94, -0.24, -1.26], [0.94, -0.82, -1.5], 0.05), dluga([1.04, -0.24, -1.3], [1.05, -0.82, -1.54], 0.032)])), 'podudzie', 'szkielet');
  b.siatka(para(zlacz([elipsoida([0.98, -0.88, -1.5], [0.13, 0.055, 0.1], { barwa: KOSC, w: 14, h: 10 }), ...palce([0.98, -0.88, -1.46], 4, 0.2)])), 'stopa', 'szkielet');

  const ogon: THREE.BufferGeometry[] = [];
  const linia = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.78, -1.2), new THREE.Vector3(0, 0.3, -1.6), new THREE.Vector3(0, -0.12, -1.95), new THREE.Vector3(0, -0.34, -2.15)]);
  for (let i = 0; i < 14; i++) { const p = linia.getPointAt(i / 13); const r = 0.07 * (1 - i / 20); ogon.push(elipsoida([p.x, p.y, p.z], [r, r * 0.8, r * 0.8], { barwa: KOSC, w: 12, h: 8 })); }
  b.siatka(ogon, 'kregi-ogonowe', 'szkielet');
}

function narzady(b: Budowa) {
  const plamki = (a: number, c: number): Barwa => (p) => mieszaj(a, c, szum(p.x * 2.3 + p.y, p.z * 2.1) * 0.5 + 0.5);
  // The lungs lie on top, right under the shell, over everything else.
  b.siatka(para(zlacz([
    elipsoida([0.46, 0.92, 0.2], [0.34, 0.26, 0.86], { obrot: [0.04, 0, -0.45], barwa: plamki(0xe79a94, 0xd37b78), w: 36, h: 24 }),
    elipsoida([0.5, 0.74, -0.5], [0.3, 0.24, 0.42], { obrot: [-0.2, 0, -0.4], barwa: plamki(0xe79a94, 0xd37b78) }),
  ])), 'pluca', 'narzady');
  b.siatka([
    elipsoida([0, 0.1, 0.82], [0.17, 0.13, 0.15], { barwa: 0xa8211f }),
    para(elipsoida([0.13, 0.2, 0.86], [0.1, 0.09, 0.1], { barwa: 0x7c1c22 })),
    rurka([[0.03, 0.2, 0.85], [0.1, 0.4, 0.8], [0.12, 0.62, 0.55]], 0.03, { n: 12, k: 8, barwa: 0xc93a34 }),
    rurka([[-0.03, 0.2, 0.85], [-0.1, 0.4, 0.8], [-0.12, 0.62, 0.55]], 0.03, { n: 12, k: 8, barwa: 0x3d5a9c }),
  ], 'serce', 'narzady');
  b.siatka([
    elipsoida([0.55, 0.22, 0.42], [0.42, 0.22, 0.4], { barwa: plamki(0x6b2a1e, 0x7f3526) }),
    elipsoida([-0.5, 0.26, 0.5], [0.34, 0.16, 0.3], { barwa: plamki(0x6b2a1e, 0x7f3526) }),
    elipsoida([0, 0.24, 0.5], [0.3, 0.1, 0.2], { barwa: 0x6b2a1e }),
    elipsoida([0.68, 0.06, 0.24], [0.1, 0.08, 0.12], { barwa: 0x4f7a3a }),
  ], 'watroba', 'narzady');
  b.siatka(rurka([[-0.4, 0.12, 0.52], [-0.72, 0.1, 0.3], [-0.78, 0.12, -0.02], [-0.5, 0.14, -0.2], [-0.2, 0.12, -0.16]], (t) => 0.1 + 0.11 * Math.sin(t * Math.PI), { n: 40, k: 18, barwa: plamki(0xd9a07c, 0xc98767) }), 'zoladek', 'narzady');
  const petla: Punkt[] = [];
  for (let i = 0; i <= 46; i++) { const t = i / 46; petla.push([0.62 * Math.sin(t * 21) * (1 - 0.25 * t), 0.1 + 0.16 * Math.cos(t * 13), -0.12 - 0.86 * t]); }
  b.siatka(rurka(petla, (t) => 0.075 + 0.05 * gladko(0.6, 0.9, t), { n: 320, k: 12, barwa: plamki(0xd9b08a, 0xc08a66) }), 'jelita', 'narzady');
  b.siatka(para(elipsoida([0.27, 0.86, -0.98], [0.13, 0.09, 0.22], { obrot: [-0.5, 0, 0], barwa: plamki(0x8d3b33, 0x7a2e2a) })), 'nerki', 'narzady');
  b.siatka(elipsoida([0.12, 0.0, -1.16], [0.34, 0.17, 0.22], { barwa: 0xe2d489 }), 'pecherz', 'narzady', { przezroczystosc: 0.75, szorstkosc: 0.3 });
  b.siatka(rurka([[0, 0.16, -1.24], [0, 0.06, -1.5], [0, -0.1, -1.85]], (t) => 0.11 * (1 - 0.35 * t), { n: 14, k: 14, barwa: 0xb8705f }), 'kloaka', 'narzady');
}

/**
 * Builds one model. `ladowy` names every scute, plate, organ and bone;
 * `ladowy-calosc` is the same tortoise from outside with its shell in two
 * parts (carapace, plastron), to stand beside the other two.
 */
export function zbudujZolwia(model: IdModelu) {
  const b = new Budowa();
  const id = model === 'ladowy-calosc' ? 'ladowy' : model;
  const g = GATUNKI[id];
  skorupa(b, g, model !== 'ladowy');
  nogi(b, g, id);
  const parametr = glowaIszyja(b, g, id, model === 'ladowy');
  if (model === 'ladowy') {
    plytyKostne(b, g);
    szkielet(b, g);
    narzady(b);
  }
  return { b, parametr };
}
