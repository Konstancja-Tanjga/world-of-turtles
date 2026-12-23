'use client';

import { useState } from 'react';
import { ocen, type Odczyt } from '@/lib/terrarium';
import { SegmentedControl, Slider } from './ds';

const ETYKIETY = { dobrze: 'W normie', popraw: 'Do poprawy', alarm: 'Alarm' };

/** Three readings to move and what a good system would say about them. */
export function SterownikView() {
  const [o, setO] = useState<Odczyt>({ noc: false, mlody: true, lampa: 36, chlodny: 26, wilgotnosc: 48 });
  const zmien = (zmiana: Partial<Odczyt>) => setO((s) => ({ ...s, ...zmiana }));
  return (
    <div className="sterownik">
      <div className="sterownik__wybor">
        <SegmentedControl
          legend="Pora"
          size="sm"
          options={[{ value: 'dzien', label: 'Dzień' }, { value: 'noc', label: 'Noc' }]}
          value={o.noc ? 'noc' : 'dzien'}
          onChange={(v) => zmien(v === 'noc' ? { noc: true, lampa: 23, chlodny: 23 } : { noc: false, lampa: 36, chlodny: 26 })}
        />
        <SegmentedControl
          legend="Wiek żółwia"
          size="sm"
          options={[{ value: 'mlody', label: 'Młody' }, { value: 'dorosly', label: 'Dorosły' }]}
          value={o.mlody ? 'mlody' : 'dorosly'}
          onChange={(v) => zmien({ mlody: v === 'mlody' })}
        />
      </div>
      <Slider label="Pod lampą" min={15} max={50} step={1} value={o.lampa} onChange={(lampa) => zmien({ lampa })} formatValue={(v) => `${v}°C`} />
      <Slider label="Chłodny koniec" min={12} max={38} step={1} value={o.chlodny} onChange={(chlodny) => zmien({ chlodny })} formatValue={(v) => `${v}°C`} />
      <Slider label="Wilgotność przy kryjówce" min={20} max={90} step={1} value={o.wilgotnosc} onChange={(wilgotnosc) => zmien({ wilgotnosc })} formatValue={(v) => `${v}%`} />
      <ul className="sterownik__rady" aria-live="polite">
        {ocen(o).map((r) => (
          <li key={r.tekst} data-stan={r.stan}>
            <strong>{ETYKIETY[r.stan]}</strong>
            {r.tekst}
          </li>
        ))}
      </ul>
    </div>
  );
}
