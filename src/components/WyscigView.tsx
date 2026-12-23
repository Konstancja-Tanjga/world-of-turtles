'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { utworzMagazyn } from '@/lib/magazyn';
import type { PytanieQuizu, Zdjecie } from '@/lib/types';
import { czas, czyPoziom, DO_METY, nowyKod, PAUZA_S, poprawKod, POZIOMY, trasa, type GatunekWyscigu, type Poziom } from '@/lib/wyscig';
import { Button, Input, SegmentedControl } from './ds';

/** Best times in tenths of a second, by level. */
type Rekordy = Partial<Record<Poziom, number>>;
const rekordy = utworzMagazyn<Rekordy>(
  'wot:wyscig:v1',
  (v): v is Rekordy => typeof v === 'object' && v !== null && !Array.isArray(v) && Object.entries(v).every(([k, x]) => czyPoziom(k) && typeof x === 'number' && x > 0),
);

const teraz = () => performance.now();

type Etap = { nazwa: 'start' } | { nazwa: 'bieg' } | { nazwa: 'meta'; wygrana: boolean; sekundy: number; rekord: boolean };

/** Teksas from above, small, drawn in the shell's colours. */
function Zolwik() {
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true">
      <g fill="#8c6a3c">
        <ellipse cx="51" cy="20" rx="7" ry="5" />
        <circle cx="40" cy="6" r="5" />
        <circle cx="40" cy="34" r="5" />
        <circle cx="15" cy="7" r="4.500" />
        <circle cx="15" cy="33" r="4.500" />
      </g>
      <ellipse cx="27" cy="20" rx="21" ry="16" fill="var(--in-szew)" />
      <g fill="var(--in-rog)">
        <path d="M22 14h10l4 6-4 6H22l-4-6ZM10 14l6-1 0 14-6-1-2-6ZM38 13l5 3 2 4-2 4-5 3 3-7ZM17 10l5-4h10l5 4-4 2H21ZM17 30l5 4h10l5-4-4-2H21Z" />
      </g>
    </svg>
  );
}

function Kwiat() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g fill="var(--in-akcent)">
        {[0, 72, 144, 216, 288].map((k) => (
          <ellipse key={k} cx="20" cy="10" rx="8" ry="10" transform={`rotate(${k} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="4" fill="var(--in-rog)" />
    </svg>
  );
}

/**
 * The race. Teksas walks at an even pace; the player moves only by right
 * answers. A code in the address makes the same course for a friend.
 */
export function WyscigView({ pytania, gatunki, zdjecia, kodStart, poziomStart }: { pytania: PytanieQuizu[]; gatunki: GatunekWyscigu[]; zdjecia: Zdjecie[]; kodStart: string | null; poziomStart: Poziom | null }) {
  const [poziom, setPoziom] = useState<Poziom>(poziomStart ?? 'spacer');
  const [kod, setKod] = useState(kodStart ?? '');
  const [bladKodu, setBladKodu] = useState(false);
  const [etap, setEtap] = useState<Etap>({ nazwa: 'start' });
  const [nr, setNr] = useState(0);
  const [krok, setKrok] = useState(0);
  const [wybrana, setWybrana] = useState<number | null>(null);
  const [minelo, setMinelo] = useState(0);
  const [skopiowano, setSkopiowano] = useState(false);
  const start = useRef(0);
  const torRef = useRef<HTMLDivElement>(null);
  const pytanieRef = useRef<HTMLHeadingElement>(null);
  const wynikRef = useRef<HTMLHeadingElement>(null);
  const najlepsze = rekordy.useMagazyn();

  const { sekundy, nazwa } = POZIOMY.find((p) => p.id === poziom)!;
  const kolejne = useMemo(() => (poprawKod(kod) ? trasa(poprawKod(kod)!, pytania, gatunki) : []), [kod, pytania, gatunki]);
  const pytanie = kolejne[nr % Math.max(1, kolejne.length)];

  useEffect(() => {
    if (etap.nazwa !== 'bieg') return;
    const t = setInterval(() => {
      const s = (teraz() - start.current) / 1000;
      setMinelo(s);
      if (s >= sekundy) setEtap({ nazwa: 'meta', wygrana: false, sekundy: s, rekord: false });
    }, 200);
    return () => clearInterval(t);
  }, [etap.nazwa, sekundy]);

  useEffect(() => {
    if (etap.nazwa === 'bieg') pytanieRef.current?.focus({ preventScroll: true });
    if (etap.nazwa === 'meta') wynikRef.current?.focus();
  }, [etap.nazwa, nr]);

  // The race starts with the track at the top, so the answers fit under it on a phone.
  useEffect(() => {
    if (etap.nazwa === 'bieg') torRef.current?.scrollIntoView({ block: 'start' });
  }, [etap.nazwa]);

  // After a wrong answer the player stands still, and the right answer stays in view.
  useEffect(() => {
    if (wybrana === null || etap.nazwa !== 'bieg') return;
    const t = setTimeout(() => {
      setWybrana(null);
      setNr((n) => n + 1);
    }, PAUZA_S * 1000);
    return () => clearTimeout(t);
  }, [wybrana, etap.nazwa]);

  const zacznij = (nowy: boolean) => {
    const wpisany = kod.trim() && !nowy ? poprawKod(kod) : nowyKod();
    if (!wpisany) {
      setBladKodu(true);
      return;
    }
    setKod(wpisany);
    setBladKodu(false);
    setNr(0);
    setKrok(0);
    setWybrana(null);
    setMinelo(0);
    setSkopiowano(false);
    start.current = teraz();
    setEtap({ nazwa: 'bieg' });
  };

  const odpowiedz = (i: number) => {
    if (wybrana !== null) return;
    if (i !== pytanie.poprawna) {
      setWybrana(i);
      return;
    }
    if (krok + 1 < DO_METY) {
      setKrok(krok + 1);
      setNr(nr + 1);
      return;
    }
    const s = (teraz() - start.current) / 1000;
    const dziesiate = Math.max(1, Math.round(s * 10));
    const obecne = rekordy.odczytajAktualne();
    const rekord = !obecne[poziom] || dziesiate < obecne[poziom];
    if (rekord) rekordy.zapisz({ ...obecne, [poziom]: dziesiate });
    setKrok(DO_METY);
    setEtap({ nazwa: 'meta', wygrana: true, sekundy: s, rekord });
  };

  const tor = (
    <div className="tor" ref={torRef} role="img" aria-label={`Ty: ${krok} z ${DO_METY} kroków. Teksas: ${Math.min(100, Math.round((minelo / sekundy) * 100))} procent drogi.`}>
      <div className="tor__linia">
        <span className="tor__kto">Ty</span>
        <span className="tor__pas"><span className="tor__gracz" style={{ left: `${(krok / DO_METY) * 100}%` }} /></span>
      </div>
      <div className="tor__linia">
        <span className="tor__kto">Teksas</span>
        <span className="tor__pas"><span className="tor__zolw" style={{ left: `${Math.min(100, (minelo / sekundy) * 100)}%` }}><Zolwik /></span></span>
      </div>
      <span className="tor__meta"><Kwiat /></span>
    </div>
  );

  if (etap.nazwa === 'start') {
    return (
      <div className="wyscig">
        {kodStart && <p className="wyscig__wyzwanie">Ktoś rzuca Ci wyzwanie. Dostaniesz te same pytania w tej samej kolejności.</p>}
        <SegmentedControl legend="Tempo Teksas" showLegend options={POZIOMY.map((p) => ({ value: p.id, label: `${p.nazwa}, ${czas(p.sekundy)}` }))} value={poziom} onChange={(v) => setPoziom(v as Poziom)} />
        <Input
          label="Kod wyzwania"
          description="Zostaw puste, a wylosuję nową trasę."
          value={kod}
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          error={bladKodu ? 'Kod ma pięć znaków, na przykład ACDEF.' : undefined}
          onChange={(e) => setKod(e.target.value)}
        />
        <Button size="lg" onClick={() => zacznij(false)}>Start</Button>
        {najlepsze?.[poziom] && <p>Twój rekord ({nazwa}): {czas(najlepsze[poziom] / 10)}</p>}
      </div>
    );
  }

  if (etap.nazwa === 'meta') {
    const wynik = etap.wygrana ? `Wyprzedzam żółwia Teksas: ${czas(etap.sekundy)}, tempo ${nazwa}.` : `Żółw Teksas jest szybszy. Mam ${krok} z ${DO_METY}, tempo ${nazwa}.`;
    const podziel = async () => {
      const tekst = `${wynik} Ta sama trasa: ${window.location.origin}/wyscig?kod=${kod}&poziom=${poziom}`;
      try {
        await navigator.clipboard.writeText(tekst);
        setSkopiowano(true);
      } catch {
        window.prompt('Skopiuj wyzwanie:', tekst);
      }
    };
    return (
      <div className="wyscig">
        {tor}
        <h2 tabIndex={-1} ref={wynikRef} className="sekcja__tytul">
          {etap.wygrana ? `Hibiskus jest Twój: ${czas(etap.sekundy)}` : 'Teksas już je hibiskusa'}
        </h2>
        <p>
          {etap.wygrana ? (etap.rekord ? 'To Twój najlepszy czas w tym tempie.' : `Rekord: ${czas((najlepsze?.[poziom] ?? 0) / 10)}.`) : `Brakło ${DO_METY - krok} dobrych odpowiedzi. Spróbuj wolniejszego tempa albo wróć do lekcji.`}
        </p>
        <p>Kod trasy: <strong className="wyscig__kod">{kod}</strong></p>
        <div className="hero__akcje">
          <Button onClick={podziel}>Skopiuj wyzwanie dla znajomych</Button>
          <Button variant="secondary" onClick={() => zacznij(false)}>Jeszcze raz ta trasa</Button>
          <Button variant="secondary" onClick={() => zacznij(true)}>Nowa trasa</Button>
          <Button variant="secondary" onClick={() => setEtap({ nazwa: 'start' })}>Zmień tempo</Button>
        </div>
        <p role="status">{skopiowano ? 'Skopiowane. Wklej w wiadomości.' : ''}</p>
      </div>
    );
  }

  const foto = pytanie.zdjecie ? zdjecia.find((z) => z.id === pytanie.zdjecie) : undefined;
  return (
    <div className="wyscig">
      {tor}
      <div className="wyscig__pytanie" data-foto={foto ? '' : undefined}>
        {foto && <Image key={foto.id} src={`/zdjecia/${foto.id}.webp`} alt="Żółw do rozpoznania" width={foto.szer} height={foto.wys} sizes="(min-width: 48rem) 28rem, 100vw" loading="eager" />}
        <h2 tabIndex={-1} ref={pytanieRef}>{pytanie.pytanie}</h2>
        <div className="wyscig__odpowiedzi">
          {pytanie.odpowiedzi.map((o, i) => (
            <button
              key={`${nr}-${i}`}
              type="button"
              className="odpowiedz bh-focusable"
              aria-disabled={wybrana !== null}
              data-stan={wybrana === null ? undefined : i === pytanie.poprawna ? 'dobra' : i === wybrana ? 'zla' : 'inna'}
              onClick={() => odpowiedz(i)}
            >
              {o}
            </button>
          ))}
        </div>
        <p role="status" className="wyscig__pauza">
          {wybrana !== null ? `Pauza ${PAUZA_S} sekundy. Dobra odpowiedź: ${pytanie.odpowiedzi[pytanie.poprawna]}.` : ''}
        </p>
      </div>
    </div>
  );
}
