import { ImageResponse } from 'next/og';
import { AUTORKA, NAZWA } from '@/lib/marka';
import { BRZEZNE, CIALO, DUZE, OBRYS, OCZY, pierscien, plama } from '@/lib/skorupa';

/**
 * The card a link to the course shows when shared (LinkedIn, messengers): the
 * home page's night ground with the course map, every scute already in the
 * pattern of Teksas's shell. Drawn once, at build.
 */

export const alt = `Żółw lamparci widziany z góry, z pełnym wzorem na tarczkach. ${NAZWA}, kurs o żółwiach, autorka: ${AUTORKA}.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const RODZAJ = 'Kurs o żółwiach';
const PODTYTUL = ['Od pierwszej skorupy', 'do opieki i ochrony'];

// The hero's and the finished map's colours (motyw.css, .skorupa in globals.css): ImageResponse cannot
// read CSS variables, so a change to the palette is made in both places.
const NOC = '#1c130c';
const TEKST = '#f5eedd';
const TEKST_DRUGI = '#d6c6a8';
const ROG = '#d9a441';
const SZEW = '#0e0905'; // .skorupa__szew, darker than --in-szew
const OKO = '#21160d'; // --in-szew

// The turtle's size on the card; it stands a little turned, the shell running off the bottom edge and a front leg off the right.
const ZOLW = { width: 640, height: 837 };

// Every font gets every letter on the card, so moving a line to the other font cannot leave a letter out.
const LITERY = [NAZWA, RODZAJ, ...PODTYTUL, AUTORKA].join('');

/**
 * A Google font as TrueType (ImageResponse cannot read woff2), subset to the
 * card's letters, fetched once at build like next/font's own fonts. Any
 * failure stops the build: a card that failed later would fail every share.
 */
async function krojGoogle(rodzina: string) {
  const pobierz = async (adres: string) => {
    const odpowiedz = await fetch(adres, { cache: 'force-cache', signal: AbortSignal.timeout(15_000) });
    if (!odpowiedz.ok) throw new Error(`opengraph-image: Google Fonts odpowiedział ${odpowiedz.status} dla ${rodzina}`);
    return odpowiedz;
  };
  const css = await (await pobierz(`https://fonts.googleapis.com/css2?family=${rodzina}&text=${encodeURIComponent(LITERY)}`)).text();
  const plik = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!plik) throw new Error(`opengraph-image: Google Fonts nie zwrócił pliku TTF dla ${rodzina}: ${css.slice(0, 200)}`);
  return (await pobierz(plik)).arrayBuffer();
}

export default async function ObrazDoUdostepniania() {
  const [poltawski, newsreader] = await Promise.all([krojGoogle('Poltawski+Nowy:wght@600'), krojGoogle('Newsreader:wght@400')]);
  // The same order and seeds as Skorupa.tsx, so the blotches are the map's own.
  const tarczki = [...BRZEZNE.map((t, i) => ({ t, i: i + 13, duza: false })), ...DUZE.map((t, i) => ({ t, i, duza: true }))];

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative', display: 'flex', width: '100%', height: '100%', padding: 56, overflow: 'hidden', color: TEKST,
          backgroundColor: NOC, backgroundImage: 'radial-gradient(circle at 74% 50%, #3a2817 0%, #1c130c 62%)',
        }}
      >
        <svg
          {...ZOLW}
          viewBox="-40 -90 680 889"
          style={{ position: 'absolute', left: 590, top: -20, transform: 'rotate(14deg)' }}
        >
          {CIALO.map((d) => (
            <path key={d} d={d} fill="#8a6a40" />
          ))}
          {OCZY.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={5} fill={OKO} />
          ))}
          <path d={OBRYS} fill={SZEW} />
          {tarczki.map(({ t, i, duza }) => (
            <g key={i}>
              <path d={t.sciezka} fill="#e3b768" stroke={SZEW} strokeWidth={9} strokeLinejoin="round" />
              <path d={[0.86, 0.72].map((s) => pierscien(t, s)).join('')} fill="none" stroke={SZEW} strokeOpacity={0.35} strokeWidth={2} />
              <path d={plama(t, i + 3, duza ? 0.62 : 0.58, 0.14)} fill="#6d3d16" />
              <path d={plama(t, i + 40, duza ? 0.34 : 0.28, 0.42)} fill="#f3d999" />
            </g>
          ))}
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'Poltawski Nowy', fontSize: 32, color: ROG }}>{RODZAJ}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <span style={{ maxWidth: 560, fontFamily: 'Poltawski Nowy', fontSize: 118, lineHeight: 1, letterSpacing: '-0.022em' }}>{NAZWA}</span>
            <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Newsreader', fontSize: 34, lineHeight: 1.3, color: TEKST_DRUGI }}>
              {PODTYTUL.map((linia) => (
                <span key={linia}>{linia}</span>
              ))}
            </div>
          </div>
          <span style={{ fontFamily: 'Poltawski Nowy', fontSize: 27, color: ROG }}>{AUTORKA}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Poltawski Nowy', data: poltawski, style: 'normal', weight: 600 },
        { name: 'Newsreader', data: newsreader, style: 'normal', weight: 400 },
      ],
    },
  );
}
