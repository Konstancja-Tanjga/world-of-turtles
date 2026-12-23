import type { ReactNode } from 'react';

/** A numbered dot on a drawing; the list under the drawing says what it is. */
const Nr = ({ n, x, y }: { n: number; x: number; y: number }) => (
  <g className="schemat__nr">
    <circle cx={x} cy={y} r="17" />
    <text x={x} y={y}>
      {n}
    </text>
  </g>
);

/** A tortoise from the side, its feet on `y`. */
const Zolw = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="schemat__skora" d="M-34 -14l-6 14h14l4 -12ZM18 -14l4 14h14l-4 -16ZM34 -26q12 -16 24 -10q8 6 0 13q-10 6 -22 7Z" />
    <path className="schemat__pancerz" d="M-46 -13q6 -43 45 -43t43 43q-44 8 -88 0Z" />
    <path className="schemat__linia" d="M-30 -14l8 -30M-8 -11l0 -44M16 -12l-2 -41M-41 -28q40 -8 78 0" />
    <circle className="schemat__oko" cx="51" cy="-30" r="2" />
  </g>
);

const Kryjowka = ({ x, y }: { x: number; y: number }) => (
  <>
    <path className="schemat__glina" d={`M${x - 52} ${y}q0 -62 52 -62t52 62Z`} />
    <path className="schemat__cien" d={`M${x - 30} ${y}q0 -40 30 -40t30 40Z`} />
  </>
);

const Trawa = ({ x, y }: { x: number; y: number }) => (
  <path className="schemat__trawa" d={`M${x} ${y}q-4 -18 -15 -26M${x} ${y}q0 -20 2 -36M${x} ${y}q5 -16 17 -22`} />
);

const RYSUNKI: Record<string, { opis: string; rysunek: ReactNode; legenda: string[] }> = {
  terrarium: {
    opis: 'Przekrój terrarium: z lewej ciepły koniec pod lampami, z prawej chłodny koniec z wodą',
    rysunek: (
      <svg viewBox="0 0 640 400">
        <path className="schemat__cieplo" d="M150 96L52 318H262Z" />
        <path className="schemat__ziemia" d="M40 318H600V362H40Z" />
        <path className="schemat__mokro" d="M400 332H600V362H400Z" />
        <path className="schemat__sciana" d="M28 170H40V362H600V170H612V374H28Z" />
        <path className="schemat__linia" d="M150 20V66M232 20V46H428M428 20V46M96 20V74" />
        <path className="schemat__metal" d="M132 66H168L182 98H118ZM236 46H424V62H236ZM82 74H110V92H82Z" />
        <path className="schemat__metal" d="M172 306h84l8 12h-100Z" />
        <Kryjowka x={328} y={318} />
        <Kryjowka x={540} y={318} />
        <path className="schemat__woda" d="M404 306h64q-4 14 -14 14h-36q-10 0 -14 -14Z" />
        <Zolw x={106} y={318} s={0.9} />
        <Nr n={1} x={196} y={92} />
        <Nr n={2} x={330} y={84} />
        <Nr n={3} x={62} y={92} />
        <Nr n={4} x={214} y={284} />
        <Nr n={5} x={328} y={236} />
        <Nr n={5} x={540} y={236} />
        <Nr n={6} x={436} y={282} />
        <Nr n={7} x={300} y={342} />
        <Nr n={8} x={500} y={347} />
      </svg>
    ),
    legenda: [
      'Żarówka grzewcza nad ciepłym końcem, 32–40°C na wysokości pancerza',
      'Świetlówka UVB od ciepłego końca do środka, żeby zostawić też cień',
      'Grzałka ceramiczna na noc, bez światła',
      'Płaski kamień, na nim jedzenie',
      'Kryjówki w obu końcach',
      'Płytka miska z wodą, w której żółw da radę stanąć',
      'Około 10 cm podłoża, z wierzchu suche',
      'Chłodny koniec, 25–29°C, głębiej wilgotny',
    ],
  },
  woliera: {
    opis: 'Przekrój woliery: wkopany płot, siatka od góry, ogrzewany domek, słońce i cień',
    rysunek: (
      <svg viewBox="0 0 640 400">
        <circle className="schemat__slonce" cx="86" cy="50" r="26" />
        <path className="schemat__ziemia" d="M0 286H640V400H0Z" />
        <path className="schemat__trawnik" d="M0 280H640V292H0Z" />
        <path className="schemat__sciana" d="M44 176H58V366H44ZM582 176H596V366H582Z" />
        <path className="schemat__siatka" d="M44 176L200 142H440L596 176M100 164V176M200 142V176M320 142V176M440 142V176M540 164V176M44 176H596M150 153V176M260 142V176M380 142V176M490 153V176" />
        <path className="schemat__drewno" d="M432 214H560V284H432Z" />
        <path className="schemat__metal" d="M422 216L436 198H556L570 216Z" />
        <path className="schemat__cien" d="M444 284V246q0 -14 18 -14t18 14v38Z" />
        <path className="schemat__cieplo" d="M524 224l-20 60h44Z" />
        <path className="schemat__krzew" d="M318 282q-34 -10 -22 -38q-6 -30 26 -34q28 -18 44 8q30 6 20 36q4 24 -28 28Z" />
        <path className="schemat__metal" d="M84 282q6 -26 38 -24q34 -4 42 24Z" />
        <path className="schemat__woda" d="M240 280h52q-4 12 -12 12h-28q-8 0 -12 -12Z" />
        {[72, 176, 226, 300, 406].map((x) => (
          <Trawa key={x} x={x} y={284} />
        ))}
        <Zolw x={204} y={284} s={0.62} />
        <Nr n={1} x={51} y={222} />
        <Nr n={2} x={51} y={346} />
        <Nr n={3} x={230} y={142} />
        <Nr n={4} x={506} y={214} />
        <Nr n={5} x={124} y={246} />
        <Nr n={6} x={342} y={240} />
        <Nr n={7} x={266} y={312} />
      </svg>
    ),
    legenda: [
      'Pełny płot, 35–40 cm nad ziemią',
      'Płot wkopany na 30 cm lub głębiej',
      'Napięta siatka od góry',
      'Ocieplony domek z grzaniem na termostacie, co najmniej 20°C',
      'Kamień w słońcu, z dala od płotu',
      'Krzew, który daje cień w południe',
      'Woda, wymieniana codziennie',
    ],
  },
};

/** Two lanes side by side: what heats, and what only watches. */
function Uklad() {
  return (
    <figure className="uklad">
      <div>
        <h3>Grzeje</h3>
        <p>Działa bez internetu.</p>
        <ol>
          <li>Sonda pod lampą</li>
          <li>Termostat terrarystyczny</li>
          <li>Żarówka i grzałka</li>
        </ol>
      </div>
      <div>
        <h3>Patrzy</h3>
        <p>Gdy padnie, żółwiowi nadal jest ciepło.</p>
        <ol>
          <li>Osobne czujniki</li>
          <li>ESP32 i Home Assistant</li>
          <li>Alarm w telefonie</li>
        </ol>
      </div>
    </figure>
  );
}

/** A labelled drawing for a lesson: numbers in the picture, words in the list, so it reads on a phone. */
export function Schemat({ id }: { id: string }) {
  if (id === 'uklad') return <Uklad />;
  const s = RYSUNKI[id];
  if (!s) throw new Error(`Nie ma schematu „${id}”`);
  return (
    <figure className="schemat">
      <div role="img" aria-label={s.opis}>
        {s.rysunek}
      </div>
      <figcaption>
        <ol>
          {s.legenda.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
