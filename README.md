# World of Turtles

Prywatny kurs o żółwiach po polsku: 14 modułów (31 lekcji z quizami), atlas 24 gatunków, modele 3D budowy żółwia,
fiszki, wyścig z żółwiem Teksas, dziennik opieki i biblioteka. Pomysł i zdjęcia Teksas: Konstancja Tanjga-Nawrot.

## Uruchomienie

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # testy geometrii mapy i zasad wyścigu
npm run lint
npm run build
```

## Gdzie co jest

- `content/moduly.json` i `content/moduly/<moduł>/`: plan i lekcje (Markdown). Błąd w quizie zatrzymuje build.
- `content/gatunki.json`: atlas. Kolejność gatunków to kolejność tarczek brzeżnych na mapie.
- `content/zdjecia.json` i `public/zdjecia/`: zdjęcia z autorem, licencją i linkiem. Bez tego wpisu zdjęcie się nie pokaże.
- `content/biblioteka.json`: książki, filmy i źródła.
- `content/budowa-zolwia.json`: nazwy i opisy części modelu 3D. Sam model: `src/lib/budowa/`.
- `src/lib/skorupa.ts`: rysunek mapy na skorupie. `src/lib/wyscig.ts`: zasady wyścigu.
- `src/app/motyw.css`: kolory i typografia.

Postęp, fiszki, rekordy i dziennik są tylko w przeglądarce (`localStorage`, klucze `wot:*`).

## Licencje zdjęć

Zdjęcia z Wikimedia Commons mają własne licencje (CC BY, CC BY-SA, domena publiczna), opisane w `content/zdjecia.json`
i w Bibliotece. Zostały zmniejszone. Zdjęcia i filmy Teksas oraz żółwia z Barbate: wszystkie prawa zastrzeżone.
