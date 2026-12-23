/** The app's sections, shared by the top bar and the footer. */
export type LinkNawigacji = { href: string; etykieta: string; aktywny: (p: string) => boolean };

const pod = (...sciezki: string[]) => (p: string) => sciezki.some((s) => p === s || p.startsWith(`${s}/`));

export const LINKI: LinkNawigacji[] = [
  { href: '/plan', etykieta: 'Kurs', aktywny: pod('/plan', '/moduly') },
  { href: '/gatunki', etykieta: 'Atlas', aktywny: pod('/gatunki') },
  { href: '/model', etykieta: 'Model 3D', aktywny: pod('/model') },
  { href: '/fiszki', etykieta: 'Fiszki', aktywny: pod('/fiszki') },
  { href: '/wyscig', etykieta: 'Wyścig', aktywny: pod('/wyscig') },
  { href: '/teksas', etykieta: 'Teksas', aktywny: pod('/teksas') },
  { href: '/biblioteka', etykieta: 'Biblioteka', aktywny: pod('/biblioteka') },
];

/** `aria-current` for a link: the page itself, or a page inside its section. */
export const biezacy = (l: LinkNawigacji, p: string) => (p === l.href ? 'page' : l.aktywny(p) ? 'true' : undefined);
