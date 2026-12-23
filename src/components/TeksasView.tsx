'use client';

import { useRef, useState, type FormEvent } from 'react';
import { dzisiaj } from '@/lib/magazyn';
import { isKarta, useKarta, zPomiarem, type Pomiar } from '@/lib/teksas';
import { Button, Checkbox, Input, SegmentedControl, StateBlock, Textarea } from './ds';
import { useOstrzezenieZapisu } from './useOstrzezenieZapisu';
import { WykresPomiarow } from './WykresPomiarow';

const POLA: [string, string, string?][] = [
  ['urodziny', 'Data lub rok wyklucia', 'Wpisz tylko, jeśli wiesz.'],
  ['plec', 'Płeć', 'U młodych żółwi zwykle jeszcze nie widać.'],
  ['pochodzenie', 'Skąd pochodzi i numer dokumentu'],
  ['lekarz', 'Lekarz od gadów i telefon'],
  ['opiekun', 'Kto zajmie się Teksas, gdy wyjedziesz'],
  ['oddechy', 'Oddechy na 5 minut w spoczynku'],
];

const ZADANIA: [string, string][] = [
  ['woda', 'Świeża woda'],
  ['trawa', 'Trawa, siano, zioła'],
  ['przeglad', 'Oczy, nos i chód bez zmian'],
  ['temperatura', 'Temperatura pod lampą i w chłodnym końcu'],
  ['kapiel', 'Kąpiel (dwa razy w tygodniu)'],
];

const liczba = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? '').trim().replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** The tortoise's file: today's care, measurements with a chart, and what to have at hand. Kept in this browser. */
export function TeksasView() {
  const { karta, zmien } = useKarta();
  const sprawdz = useOstrzezenieZapisu();
  const [blad, setBlad] = useState<string>();
  const [miara, setMiara] = useState<'masa' | 'dlugosc'>('masa');
  const [komunikat, setKomunikat] = useState('');
  const plik = useRef<HTMLInputElement>(null);

  if (!karta) return <StateBlock state="loading" title="Wczytywanie dziennika" scope="inline" />;

  const dzis = dzisiaj();
  const zrobione = karta.dni?.[dzis] ?? [];
  const pomiary = karta.pomiary ?? [];

  const dodaj = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const p: Pomiar = { data: String(d.get('data')), masa: liczba(d.get('masa')), dlugosc: liczba(d.get('dlugosc')), notatka: String(d.get('notatka') ?? '').trim() || undefined };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.data) || (!p.masa && !p.dlugosc && !p.notatka)) {
      setBlad('Podaj datę oraz masę, długość albo notatkę.');
      return;
    }
    setBlad(undefined);
    sprawdz(zmien((k) => ({ ...k, pomiary: zPomiarem(k.pomiary ?? [], p) })));
    form.reset();
  };

  const pobierz = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(karta, null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `teksas-${dzis}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const wczytaj = async (f: File | undefined) => {
    if (!f) return;
    try {
      const nowa: unknown = JSON.parse(await f.text());
      if (!isKarta(nowa)) throw new Error('not a tortoise file');
      sprawdz(
        zmien((k) => ({
          profil: { ...k.profil, ...nowa.profil },
          pomiary: (nowa.pomiary ?? []).reduce(zPomiarem, k.pomiary ?? []),
          dni: { ...k.dni, ...nowa.dni },
        })),
      );
      setKomunikat('Kopia wczytana i połączona z dziennikiem.');
    } catch {
      setKomunikat('To nie jest kopia dziennika Teksas. Nic nie zmieniono.');
    }
  };

  return (
    <>
      <section className="teksas__sekcja" aria-labelledby="dzis">
        <h2 id="dzis" className="sekcja__tytul">Dziś</h2>
        <div className="teksas__zadania">
          {ZADANIA.map(([id, etykieta]) => (
            <Checkbox
              key={id}
              label={etykieta}
              checked={zrobione.includes(id)}
              onChange={(e) => {
                const na = e.target.checked;
                sprawdz(
                  zmien((k) => {
                    const dzien = (k.dni?.[dzis] ?? []).filter((x) => x !== id);
                    return { ...k, dni: { ...k.dni, [dzis]: na ? [...dzien, id] : dzien } };
                  }),
                );
              }}
            />
          ))}
        </div>
      </section>

      <section className="teksas__sekcja" aria-labelledby="pomiary">
        <h2 id="pomiary" className="sekcja__tytul">Waga i długość</h2>
        <form className="teksas__formularz" onSubmit={dodaj} noValidate>
          <Input label="Data" name="data" type="date" defaultValue={dzis} max={dzis} />
          <Input label="Masa (g)" name="masa" inputMode="decimal" autoComplete="off" />
          <Input label="Długość pancerza (cm)" name="dlugosc" inputMode="decimal" autoComplete="off" />
          <Input label="Notatka" name="notatka" autoComplete="off" error={blad} />
          <Button type="submit">Zapisz pomiar</Button>
        </form>
        {pomiary.length === 0 ? (
          <p>Nie ma jeszcze pomiarów. Zważ Teksas na wadze kuchennej, a długość zmierz w linii prostej, nie po łuku pancerza.</p>
        ) : (
          <>
            <SegmentedControl legend="Wykres" options={[{ value: 'masa', label: 'Masa' }, { value: 'dlugosc', label: 'Długość' }]} value={miara} onChange={(v) => setMiara(v as 'masa' | 'dlugosc')} />
            <WykresPomiarow
              punkty={pomiary.flatMap((p) => (p[miara] ? [{ data: p.data, wartosc: p[miara] }] : []))}
              tytul={miara === 'masa' ? 'Masa w gramach' : 'Długość pancerza w centymetrach'}
              jednostka={miara === 'masa' ? 'g' : 'cm'}
            />
            <div className="prose__table" role="region" aria-label="Wszystkie pomiary" tabIndex={0}>
              <table className="teksas__tabela">
                <thead>
                  <tr><th>Data</th><th>Masa</th><th>Długość</th><th>Notatka</th><th><span className="visually-hidden">Usuń</span></th></tr>
                </thead>
                <tbody>
                  {[...pomiary].reverse().map((p) => (
                    <tr key={p.data}>
                      <td>{p.data}</td>
                      <td>{p.masa ? `${p.masa} g` : 'brak'}</td>
                      <td>{p.dlugosc ? `${p.dlugosc} cm` : 'brak'}</td>
                      <td>{p.notatka}</td>
                      <td>
                        <Button size="sm" variant="secondary" aria-label={`Usuń pomiar z ${p.data}`} onClick={() => sprawdz(zmien((k) => ({ ...k, pomiary: (k.pomiary ?? []).filter((x) => x.data !== p.data) })))}>
                          Usuń
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="teksas__sekcja" aria-labelledby="karta">
        <h2 id="karta" className="sekcja__tytul">Karta Teksas</h2>
        <div className="teksas__profil">
          {POLA.map(([id, etykieta, opis]) => (
            <Input key={id} label={etykieta} description={opis} value={karta.profil?.[id] ?? ''} autoComplete="off" onChange={(e) => sprawdz(zmien((k) => ({ ...k, profil: { ...k.profil, [id]: e.target.value } })))} />
          ))}
          <Textarea label="Co lubi, czego nie" rows={3} value={karta.profil?.notatki ?? ''} onChange={(e) => sprawdz(zmien((k) => ({ ...k, profil: { ...k.profil, notatki: e.target.value } })))} />
        </div>
        <p>Dziennik zostaje tylko w tej przeglądarce. Na innym telefonie wczytaj kopię.</p>
        <div className="hero__akcje">
          <Button variant="secondary" onClick={pobierz}>Pobierz kopię</Button>
          <Button variant="secondary" onClick={() => plik.current?.click()}>Wczytaj kopię</Button>
          <input
            ref={plik}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              void wczytaj(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        <p role="status">{komunikat}</p>
      </section>
    </>
  );
}
