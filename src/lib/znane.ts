'use client';

import { useCallback } from 'react';
import { dzisiaj, utworzMagazyn } from './magazyn';
import { isPostep, type Postep } from './postep';

/** Species the reader knows, keyed by id, valued with the local date: they fill the marginal scutes. */
const magazyn = utworzMagazyn<Postep>('wot:gatunki:v1', isPostep);

export function useZnane() {
  const znane = magazyn.useMagazyn();
  const ustaw = useCallback((id: string, zna: boolean) => {
    const nowe = { ...magazyn.odczytajAktualne() };
    if (zna) nowe[id] = nowe[id] ?? dzisiaj();
    else delete nowe[id];
    return magazyn.zapisz(nowe);
  }, []);
  return { znane, ustaw };
}
