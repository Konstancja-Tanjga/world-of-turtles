'use client';

import { useState } from 'react';
import type { DaneSceny } from '@/lib/budowa/sceny';
import { SegmentedControl } from './ds';
import { Model3D } from './Model3D';

const ETYKIETY: Record<string, string> = { skorupa: 'Pancerz', szkielet: 'Szkielet', wnetrze: 'Wnętrze', ksztalty: 'Kształty', sprawdzian: 'Sprawdzian' };

/** Every scene of the 3D model on one page, one at a time, so only one WebGL canvas is alive. */
export function ModeleView({ sceny }: { sceny: DaneSceny[] }) {
  const [id, setId] = useState(sceny[0].id);
  const scena = sceny.find((s) => s.id === id)!;
  return (
    <div className="modele">
      <SegmentedControl legend="Scena" options={sceny.map((s) => ({ value: s.id, label: ETYKIETY[s.id] ?? s.tytul }))} value={id} onChange={setId} />
      <Model3D key={id} scena={scena} />
    </div>
  );
}
