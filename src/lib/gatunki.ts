import type { Grupa, StatusIucn } from './types';

export const NAZWY_GRUP: Record<Grupa, string> = { ladowe: 'Lądowe', slodkowodne: 'Słodkowodne', morskie: 'Morskie' };

export const NAZWY_STATUSU: Record<StatusIucn, string> = {
  LC: 'najmniejszej troski',
  NT: 'bliski zagrożenia',
  VU: 'narażony',
  EN: 'zagrożony',
  CR: 'krytycznie zagrożony',
};
