/**
 * What a keeper should do about a terrarium's readings, for the lesson on
 * sensors. The ranges are the ones in the lessons: under the lamp 32–40°C, the
 * cool end 25–29°C by day (Royal Veterinary College and LafeberVet together),
 * at least 22°C at night, humidity 40–60% (55–60% for a young tortoise).
 * Pure, tested in terrarium.test.ts.
 */
export type Odczyt = { noc: boolean; mlody: boolean; lampa: number; chlodny: number; wilgotnosc: number };
export type Rada = { stan: 'dobrze' | 'popraw' | 'alarm'; tekst: string };

export function ocen({ noc, mlody, lampa, chlodny, wilgotnosc }: Odczyt): Rada[] {
  const rady: Rada[] = [];
  const minChlodny = noc ? 22 : 25;
  const minWilgotnosc = mlody ? 55 : 40;

  if (chlodny < minChlodny && wilgotnosc > 60) {
    rady.push({ stan: 'alarm', tekst: 'Zimno i mokro naraz. Najpierw dogrzej, potem wysusz wierzch podłoża.' });
  } else if (chlodny < minChlodny) {
    rady.push({
      stan: noc ? 'alarm' : 'popraw',
      tekst: noc ? 'Noc jest za zimna. Powinna grzać grzałka ceramiczna, więc sprawdź ją i termostat.' : 'Chłodny koniec jest za zimny. Dołóż dogrzewanie tła.',
    });
  }
  if (chlodny > 29) {
    rady.push({ stan: 'alarm', tekst: 'Żółw nie ma gdzie się schłodzić. Wyłącz grzanie i przewietrz.' });
  }
  if (!noc && lampa < 32) rady.push({ stan: 'popraw', tekst: 'Pod lampą jest za chłodno, żeby trawić. Sprawdź żarówkę i nastawę termostatu.' });
  if (!noc && lampa > 40) rady.push({ stan: 'alarm', tekst: 'Pod lampą jest za gorąco. Termostat powinien przyciemnić żarówkę, więc sprawdź sondę.' });
  if (wilgotnosc < minWilgotnosc) {
    rady.push({ stan: 'popraw', tekst: mlody ? 'Za sucho dla młodego żółwia. Zwilż głębsze podłoże i kryjówkę.' : 'Za sucho. Zwilż głębsze podłoże w chłodnym końcu.' });
  } else if (wilgotnosc > 60 && chlodny >= minChlodny) {
    rady.push({ stan: 'popraw', tekst: 'Za wilgotno. Przewietrz i nie podlewaj, aż wierzch wyschnie.' });
  }
  return rady.length ? rady : [{ stan: 'dobrze', tekst: noc ? 'Spokojna noc. Lampa i UVB są wyłączone.' : 'Wszystko w normie. System milczy i tak ma być.' }];
}
