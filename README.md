<a href="https://world-of-turtles.vercel.app"><img src="docs/readme/karta.webp" width="100%" alt="World of Turtles: kurs o żółwiach, od pierwszej skorupy do opieki i ochrony. Obok tytułu żółw lamparci widziany z góry"></a>

# World of Turtles

Kurs online o żółwiach lądowych, słodkowodnych i morskich: skąd się wzięły, jak są zbudowane, jak o nie dbać i jak je chronić. Przewodnikiem jest Teksas, mój żółw lamparci. Kurs działa w przeglądarce, bez zakładania konta.

**Na żywo: [world-of-turtles.vercel.app](https://world-of-turtles.vercel.app)**

| 14 modułów | 31 lekcji | 24 gatunki | 47 części modelu 3D | 69 fiszek | 99 pytań w quizach |
| :---: | :---: | :---: | :---: | :---: | :---: |

## Skorupa jest mapą kursu

<img src="docs/readme/start.webp" width="100%" alt="Strona startowa: skorupa żółwia widziana z góry, na dużych tarczkach numery modułów, część tarczek już we wzorze żółwia lamparciego">

Pancerz żółwia lądowego ma zwykle 13 dużych tarczek i 24 brzeżne. Tyle samo jest tu modułów na skorupie i gatunków w atlasie, a czternasty moduł, o terrarium, to teren dookoła. Zaliczone moduły i poznane gatunki wypełniają swoje tarczki wzorem przerysowanym z pancerza Teksas.

## Żółw w 3D

<table>
  <tr>
    <td width="50%"><img src="docs/readme/szkielet.webp" alt="Model 3D szkieletu żółwia pod przezroczystym pancerzem"></td>
    <td width="50%"><img src="docs/readme/wnetrze.webp" alt="Model 3D żółwia w przekroju z widocznymi narządami"></td>
  </tr>
  <tr>
    <td>Szkielet pod przezroczystym pancerzem. Suwak chowa głowę.</td>
    <td>Przekrój przez pancerz i narządy.</td>
  </tr>
</table>

Model można obracać, przecinać i rozbierać na warstwy: tarczki, płyty kostne, narządy i szkielet. Każda część ma nazwę i opis, a na końcu jest sprawdzian. Osobna scena porównuje kształty żółwia lądowego, błotnego i morskiego. Modele są poglądowe.

## Co jeszcze jest w kursie

| Budowa i życie | Żółwie świata | Opieka i ochrona |
| :--- | :--- | :--- |
| A1&nbsp;[Kim są żółwie](content/moduly/kim-sa-zolwie/README.md) | B1&nbsp;[Żółwie lądowe](content/moduly/ladowe/README.md) | C1&nbsp;[Żółw lamparci w domu](content/moduly/lamparci-w-domu/README.md) |
| A2&nbsp;[Historia](content/moduly/historia/README.md) | B2&nbsp;[Żółw błotny](content/moduly/zolw-blotny/README.md) | C2&nbsp;[Terrarium i woliera](content/moduly/terrarium/README.md) |
| A3&nbsp;[Skorupa i szkielet](content/moduly/skorupa-i-szkielet/README.md) | B3&nbsp;[Słodkowodne świata](content/moduly/slodkowodne/README.md) | C3&nbsp;[Choroby](content/moduly/choroby/README.md) |
| A4&nbsp;[Wnętrze i zmysły](content/moduly/wnetrze-i-zmysly/README.md) | B4&nbsp;[Żółwie morskie](content/moduly/morskie/README.md) | C4&nbsp;[Ochrona i liczebność](content/moduly/ochrona/README.md) |
| A5&nbsp;[Zachowanie i terytorium](content/moduly/zachowanie/README.md) | | |
| A6&nbsp;[Od jaja do dorosłego](content/moduly/od-jaja-do-doroslego/README.md) | | |

<img src="docs/readme/wyscig.webp" width="100%" alt="Wyścig z żółwiem Teksas: dwa tory do kwiatu hibiskusa i pytanie, czy słońce przez szybę wystarczy">

- **Wyścig z żółwiem Teksas.** Dziesięć dobrych odpowiedzi, zanim Teksas dojdzie do hibiskusa. Kod wyzwania pozwala dwóm osobom ścigać się na tych samych pytaniach, bez serwera.
- **Fiszki.** Gatunki i budowa wracają wtedy, gdy zaczyna się je zapominać. Powtórki układa algorytm FSRS.
- **Terrarium.** Jak zbudować terrarium i pilnować klimatu, z gotową konfiguracją czujników (ESPHome) i alarmów (Home Assistant).
- **Dziennik Teksas.** Codzienna opieka, masa i długość pancerza na wykresie, eksport do pliku.
- **Biblioteka.** Pod każdą lekcją są źródła, a tu cała lista, z książkami i filmami.

Lekcje o opiece i chorobach służą nauce. Diagnozę i leczenie prowadzi lekarz weterynarii, który zna gady.

<img src="docs/readme/teksas.webp" width="100%" alt="Strona Teksas: zdjęcia młodego żółwia lamparciego wśród liści i kwiatu hibiskusa oraz dwa krótkie filmy">

## Jak to jest zrobione

- **Treść to dane.** Lekcje to pliki Markdown, a gatunki, zdjęcia i źródła to pliki JSON w [`content/`](content/). Błąd w quizie zatrzymuje build.
- **Skorupa z geometrii.** [`src/lib/skorupa.ts`](src/lib/skorupa.ts) liczy kształt każdej tarczki; z tego samego kodu jest mapa i karta do udostępniania.
- **Modele z kodu.** [`src/lib/budowa/`](src/lib/budowa/) buduje żółwia z brył w three.js, bez gotowych plików 3D.
- **Dane zostają u Ciebie.** Postęp, fiszki, rekordy i dziennik są tylko w `localStorage` przeglądarki.
- **Design system.** Interfejs stoi na [Big Hat](https://konstancja-tanjga.github.io/bighat-design-system/), który zaprojektowałam, z własnym jasnym i ciemnym motywem kursu.
- **Stos.** Next.js 16 (App Router), React 19, TypeScript, three.js, ts-fsrs. Wdrożenie na Vercelu.

## Uruchamianie

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # testy mapy na skorupie, terrarium i wyścigu
npm run lint
npm run build
```

```
content/         plan, lekcje (Markdown), atlas, zdjęcia, biblioteka, opisy części modelu (JSON)
public/          zdjęcia i filmy
src/app/         strony, kolory i typografia (motyw.css)
src/components/  rama, lekcje, atlas, model, fiszki, wyścig, dziennik
src/lib/         odczyt treści, mapa na skorupie, model 3D, zasady wyścigu, zapis w przeglądarce
```

## Zdjęcia

Zdjęcia gatunków pochodzą z Wikimedia Commons i mają własne licencje (Creative Commons albo domena publiczna). Autor, licencja i link do każdego są w [`content/zdjecia.json`](content/zdjecia.json), a w kursie w Bibliotece i na stronie gatunku. Zostały zmniejszone. Zdjęcia i filmy Teksas oraz zdjęcie żółwia z Barbate są moje: wszystkie prawa zastrzeżone.

## Rodzina kursów

- [World of Raptors](https://www.worldofraptors.com) o ptakach drapieżnych i sowach ([repozytorium](https://github.com/Konstancja-Tanjga/world-of-raptors))
- [World of Sketches](https://www.worldofsketches.com) o ilustracji naukowej ([repozytorium](https://github.com/Konstancja-Tanjga/ilustracja-naukowa))
- **World of Turtles** o żółwiach

## Autorstwo

Pomysł i zdjęcia Teksas: **Konstancja Tanjga-Nawrot**. Treść, modele 3D i kod powstały razem z Claude, modelem AI firmy Anthropic.
