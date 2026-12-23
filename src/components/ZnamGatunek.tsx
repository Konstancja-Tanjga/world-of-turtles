'use client';

import { useZnane } from '@/lib/znane';
import { Checkbox } from './ds';
import { useOstrzezenieZapisu } from './useOstrzezenieZapisu';

/** "I know this species": fills its marginal scute on the shell map. */
export function ZnamGatunek({ id }: { id: string }) {
  const { znane, ustaw } = useZnane();
  const sprawdzZapis = useOstrzezenieZapisu();
  return (
    <Checkbox
      label="Znam ten gatunek"
      description="Zapełnia jedną tarczkę brzeżną na mapie kursu."
      checked={Boolean(znane?.[id])}
      disabled={!znane}
      onChange={(e) => sprawdzZapis(ustaw(id, e.target.checked))}
    />
  );
}
