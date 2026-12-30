# Ekran „Dodaj połów” – objaśnienie kodu (wersja 16)

## Status funkcji

| Funkcja | Status |
| --- | --- |
| Formularz: gatunek, waga, długość, metoda, przynęta, łowisko, data i godzina, wypuszczona, notatka | ✅ gotowe |
| Sprawdzanie pól z polskimi komunikatami | ✅ gotowe |
| Zapis w telefonie (IndexedDB), dane zostają po zamknięciu | ✅ gotowe |
| Lista zapisanych połowów (najnowsze na górze) | ✅ gotowe |
| Lista łowisk z typem wody, GPS i notatką (dodawanie, edycja, usuwanie) | ✅ gotowe (wersja 6) |
| Połów: wybór „Łowisko PZW” (okręg i woda z wykazu) albo „Łowisko komercyjne” | ✅ gotowe (wersja 30) |
| Łowisko w formularzu połowu jako lista wyboru | ✅ gotowe (wersja 6) |
| Mapa łowisk i wybór punktu łowiska na mapie | ✅ gotowe (wersja 12) |
| Statystyki: podsumowanie, metody, łowiska, przynęty, pora dnia, księżyc, warunki, filtry | ✅ gotowe (wersja 11) |
| Wygląd „wśród natury” wg obrazka Przemka: ekran Start z kafelkami i zdjęciami, dolny pasek z ikonami | ✅ gotowe (wersja 14) |
| Połowy jako kafelki 2 w rzędzie, stuknięcie rozwija szczegóły, filtr gatunków, przycisk „+” | ✅ gotowe (wersja 14) |
| Obrazek gatunku na karcie bez zdjęcia | 🟡 częściowo (wersja 14): karp, amur, szczupak, leszcz, lin, okoń; inne gatunki mają zielone tło |
| Pogoda „teraz” na ekranie Start | 🟡 częściowo (wersja 14): według GPS łowiska, nie telefonu; bez internetu się chowa |
| Prosty doradca „Dziś warto” bez AI (pogoda teraz kontra Twoje połowy) | ✅ gotowe (wersja 15) |
| Doradca: pogoda dla wybranego łowiska, nie tylko ostatniego | ⏳ planowane (tylko na prośbę) |
| Powiadomienia o dobrych warunkach, gdy aplikacja jest zamknięta | ⏳ planowane – wymagałyby serwera |
| Atlas ryb: 56 gatunków, wymiary i okresy ochronne, limit, ochrona gatunkowa, gatunki obce, jak rozpoznać | ✅ gotowe (wersja 16) |
| Ostrzeżenia przy zapisie połowu (wymiar, okres, limit dobowy, chroniony, obcy) | ✅ gotowe (wersja 16) |
| Zasady własnego okręgu PZW (wpisywane ręcznie w atlasie) | 🟡 częściowo (wersja 16): działają, ale nie trafiają do kopii zapasowej |
| Rozpoznawanie ryby pytaniami (cechy krok po kroku) | ⏳ planowane |
| Rozpoznawanie ryby ze zdjęcia | ⏳ planowane – wymaga gotowego modelu, na razie odłożone |
| Doradca AI (etap 3) | ⏳ planowane |
| Powiązanie połowu z wyprawą | ✅ gotowe (wersja 7) |
| Pola zależne od metody (4 metody, z podpowiedziami) | ✅ gotowe (wersja 2) |
| Głębokość w miejscu połowu (wspólna dla wszystkich metod) | ✅ gotowe (wersja 2) |
| Zdjęcie połowu zmniejszane do ok. 250 KB, miniatura na liście | ✅ gotowe (wersja 8) |
| Zdjęcia w kopii zapasowej | ✅ gotowe (wersja 8) |
| Informacja o zajętym miejscu | ✅ gotowe (wersja 8) |
| Edycja i usuwanie połowu | ✅ gotowe (wersja 9) |
| Ukrycie pola „Przynęta” przy karpiowaniu i spinningu | ✅ gotowe (wersja 3) |
| GPS telefonu przy zapisie połowu | ✅ gotowe (wersja 3) |
| Pogoda z Open-Meteo: temperatura, ciśnienie i tendencja 3 h, wiatr, zachmurzenie, opady | ✅ gotowe (wersja 3, sprawdzone przez Przemka z prawdziwym serwisem) |
| Uzupełnianie pogody po powrocie zasięgu | ✅ gotowe (wersja 3), działa przy otwartej aplikacji |
| Faza księżyca (liczona w telefonie) | ✅ gotowe (wersja 3) |
| Połów dodany w domu: pogoda według GPS łowiska | ✅ gotowe (wersja 6) |
| Praca offline i instalacja na ekranie telefonu (PWA) | ✅ gotowe (wersja 4, sprawdzone przez Przemka na telefonie) |
| Publikacja na GitHub Pages | ✅ gotowe: https://skrypi82.github.io/dziennik-polowow/ |
| Eksport i import kopii zapasowej (bez dublowania połowów) | ✅ gotowe (wersja 5), na iPhonie jeszcze niesprawdzone |
| Przypomnienie o zrobieniu kopii | ✅ gotowe (wersja 10) |
| Wyprawy: rozpoczęcie, zakończenie, wpis po fakcie, także bez ryby | ✅ gotowe (wersja 7) |
| Wyprawa: wybór „Łowisko PZW” (lista wód okręgu) albo „Łowisko komercyjne” | ✅ gotowe (wersja 27) |
| Pytanie o wyprawę po zapisie połowu bez wyprawy | ✅ gotowe (wersja 31) |
| Automatyczne przypisanie połowów do wyprawy | ✅ gotowe (wersja 7) |
| Pogoda wyprawy z godziny rozpoczęcia | ✅ gotowe (wersja 7) |
| Edycja wyprawy (z ponownym przypisaniem połowów) | ✅ gotowe (wersja 9) |

## Jak uruchomić

Otwórz `index.html` dwuklikiem w Chrome na komputerze. Nic nie trzeba instalować.
Dane zapisują się w przeglądarce, w której otworzysz plik.

## Jak pliki ze sobą współpracują

```
index.html  ── wczytuje ──►  style.css   (wygląd)
            ── wczytuje ──►  db.js       (baza: zapisz / odczytaj)
            ── wczytuje ──►  metody.js   (lista pól dla każdej metody)
            ── wczytuje ──►  pogoda.js   (GPS, pogoda, faza księżyca)
            ── wczytuje ──►  zdjecia.js  (zmniejszanie zdjęć)
            ── wczytuje ──►  lowiska.js  (zakładka Łowiska)
            ── wczytuje ──►  biblioteki/leaflet (gotowa biblioteka map)
            ── wczytuje ──►  mapa.js     (mapa łowisk)
            ── wczytuje ──►  wyprawy.js  (zakładka Wyprawy)
            ── wczytuje ──►  statystyki.js (zakładka Statystyki)
            ── wczytuje ──►  kopia.js    (eksport i import kopii zapasowej)
            ── wskazuje ──►  manifest.json (nazwa, ikony, kolory do instalacji)
app.js      ── rejestruje ─► sw.js       (praca bez internetu)
            ── wczytuje ──►  app.js      (formularz, korzysta z db.js)
```

## index.html krok po kroku

1. `<meta name="viewport">` mówi telefonowi, żeby nie pomniejszał strony jak na komputerze.
2. `<form id="formularz-polowu" novalidate>` to formularz. `novalidate` wyłącza
   wbudowane dymki przeglądarki (często po angielsku), bo błędy pokazujemy sami po polsku.
3. Każde pole ma `<label for="...">` (opis) i `<input id="...">`. `for` i `id` muszą być
   takie same: kliknięcie w opis ustawia kursor w polu.
4. Pole gatunku ma `list="lista-gatunkow"`, co podpina `<datalist>` z podpowiedziami.
   Można wybrać z listy albo wpisać własny gatunek.
5. Waga i długość mają `inputmode="decimal"`: telefon pokaże klawiaturę z cyframi i przecinkiem.
6. `type="datetime-local"` daje gotowy kalendarz z zegarem.
7. Na końcu `<script>`: najpierw `db.js`, potem `app.js`, bo `app.js` używa funkcji z `db.js`.

## db.js krok po kroku

1. **Czym jest IndexedDB:** bazą danych wbudowaną w przeglądarkę. Dane leżą w telefonie,
   działają bez internetu i bez serwera.
2. **Magazyn (object store)** to odpowiednik tabeli. Mamy jeden: `polowy`.
3. `otworzBaze()` otwiera bazę o nazwie `dziennik-wedkarski` w wersji `1`.
   - `onupgradeneeded` uruchamia się tylko przy pierwszym otwarciu (albo po podniesieniu wersji).
     Tworzy tam magazyn `polowy` z polem `id`, które baza sama numeruje (1, 2, 3…).
   - Gdy dodamy wyprawy, podniesiemy wersję do 2 i w tym samym miejscu dołożymy magazyn
     `wyprawy`. Stare połowy zostaną nienaruszone.
4. **Promise i async/await:** baza odpowiada „za chwilę”, nie od razu, żeby ekran się nie zacinał.
   `new Promise(...)` opakowuje tę odpowiedź, a `await` w innym miejscu oznacza
   „poczekaj na wynik i idź dalej”.
5. `zapiszPolow(polow)` otwiera **transakcję** `readwrite` i dodaje obiekt (`add`).
   Transakcja gwarantuje, że zapis wykona się w całości albo wcale.
6. `pobierzPolowy()` pobiera wszystko (`getAll`) i sortuje od najnowszej daty.

## app.js krok po kroku

1. `NAZWY_METOD`: w bazie trzymamy krótkie klucze (`splawik`), a na ekranie ładne nazwy
   („Spławik / grunt”). Dzięki temu zmiana napisu nie psuje zapisanych danych.
2. `document.getElementById(...)` znajduje elementy z `index.html` po ich `id`.
3. `terazLokalnie()` wpisuje bieżącą datę i godzinę do pola, żeby nie trzeba było jej wybierać.
4. `naLiczbe("2,35")` zamienia polski przecinek na kropkę i zwraca liczbę `2.35`.
   Puste pole daje `null` („nie podano”), a tekst typu „abc” daje `NaN` („nie liczba”).
5. `sprawdzPola()` sprawdza: gatunek, metoda i data są wymagane; waga i długość są
   opcjonalne, ale jeśli wpisane, muszą być liczbą większą od zera. Błędne pole dostaje
   czerwoną ramkę (klasa `blad`).
6. **Zapis** (`formularz.addEventListener('submit', ...)`):
   - `preventDefault()` blokuje domyślne przeładowanie strony,
   - z pól powstaje obiekt `dane` (to dokładnie ten obiekt trafia do bazy),
   - jeśli są błędy, pokazujemy je i przerywamy,
   - jeśli nie, `await zapiszPolow(dane)`, komunikat „Zapisano”, czyszczenie formularza.
     **Metoda i łowisko zostają**, bo na jednej wyprawie zwykle się nie zmieniają.
   - `try / catch` łapie błąd zapisu, pokazuje komunikat i wypisuje pełną przyczynę w konsoli
     (F12 → Console), żeby dało się ją znaleźć.
7. `odswiezListe()` rysuje listę połowów. Tekst wpisany przez użytkownika wstawiamy przez
   `textContent`, a nie `innerHTML`: wtedy np. `<b>` w notatce pokaże się jako zwykły tekst
   i nie zmieni wyglądu strony.

## Jak wygląda jeden zapisany połów w bazie

```js
{
  id: 1,
  gatunek: "Karp",
  wagaKg: 8.4,
  dlugoscCm: 72,
  metoda: "karpiowanie",
  przyneta: "kulka 20 mm truskawka",
  lowisko: "Zalew Sulejowski",
  dataGodzina: "2026-12-14T11:39",
  wypuszczona: true,
  notatka: "pierwsza",
  wyprawaId: null,
  utworzono: "2026-12-14T11:39:12.345Z"
}
```

Taki wpis zajmuje kilkaset bajtów, więc nawet tysiące połowów bez zdjęć to ułamek megabajta.

---

# Wersja 2: pola zależne od metody

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `metody.js` (nowy) | lista pól dla każdej metody | pola są w jednym miejscu; nowe pole = jedna linijka, bez zmian w HTML |
| `index.html` | pusty `<div id="pola-metody">` pod metodą, pole „Głębokość”, wczytanie `metody.js` | miejsce na pola metody; głębokość wpisywałeś w notatce, a przyda się do statystyk |
| `app.js` | rysowanie, sprawdzanie, zapis i wyświetlanie pól metody | logika nowej funkcji |
| `style.css` | zielony pasek z lewej przy polach metody | widać, które pola należą do metody |
| `db.js` | **bez zmian** | IndexedDB nie wymaga stałego układu pól, więc nowe pola zapisują się bez podnoszenia wersji bazy |

Głębokość jest wspólna dla wszystkich metod, a nie tylko dla spinningu i spławika (jak w specyfikacji),
bo przy feederze i karpiowaniu też ma znaczenie. Przy spławiku to właśnie „grunt”.

## metody.js krok po kroku

1. `POLA_METOD` to obiekt: klucz to metoda (`karpiowanie`, `feeder`, `spinning`, `splawik`),
   a wartość to tablica (lista) pól.
2. Każde pole to mały obiekt, np.
   `{ klucz: 'kulkaMm', etykieta: 'Kulka – rozmiar', typ: 'liczba', jednostka: 'mm' }`.
   - `klucz` to nazwa w bazie, `etykieta` to tekst na ekranie,
   - `typ: 'liczba'` oznacza, że aplikacja sprawdzi, czy to liczba większa od zera,
   - `lista` daje podpowiedzi (np. typy przynęt), ale można wpisać coś własnego.
3. Ten plik nic nie robi sam. To tylko dane, które czyta `app.js`. Takie podejście nazywa się
   „konfiguracją”: oddzielamy **co** pokazać od **jak** to pokazać.

## Nowe fragmenty app.js krok po kroku

1. **`narysujPolaMetody(metoda, wartosci)`**
   - czyści kontener (`innerHTML = ''`), żeby usunąć pola poprzedniej metody,
   - dla każdego pola z `POLA_METOD[metoda]` tworzy `<label>` i `<input>` przez
     `document.createElement(...)` (czyli buduje HTML z poziomu JavaScriptu),
   - id pola to `metoda-` + klucz, np. `metoda-kulkaMm`,
   - jeśli pole ma `lista`, tworzy `<datalist>` z podpowiedziami (jak przy gatunku),
   - jeśli podano `wartosci`, od razu wpisuje je w pola.
2. **Nasłuch na zmianę metody:** `formularz.metoda.addEventListener('change', ...)` – gdy
   wybierzesz inną metodę, pola rysują się od nowa.
3. **`zbierzPolaMetody(metoda)`** czyta wypełnione pola i zwraca obiekt, np.
   `{ zestaw: "włosowy", kulkaMm: 20 }`. Puste pola są pomijane (`continue` = „przejdź do
   następnego pola”), a liczby przechodzą przez `naLiczbe`, więc „80,5” staje się 80.5.
4. **Sprawdzanie:** głębokość działa jak waga. Pola liczbowe metody są sprawdzane w pętli
   według `typ: 'liczba'` z `metody.js`.
5. **Po zapisie** formularz zostawia metodę, łowisko i pola metody (zestaw, kulkę, zanętę),
   bo na wyprawie zwykle się nie zmieniają. Czyści czas od wywózki do brania, bo jest inny
   przy każdej rybie. Robi to linijka
   `const { czasDoBraniaMin, ...zostawionePolaMetody } = dane.polaMetody;`
   – to „rozpakowanie” obiektu: `czasDoBraniaMin` trafia do osobnej zmiennej, a cała reszta
   (`...`) do `zostawionePolaMetody`.
6. **Lista połowów** pokazuje pola metody w osobnej linijce, z jednostkami.

## Zgodność ze starymi połowami

Połowy zapisane w wersji 1 nie mają pól `glebokoscM` ani `polaMetody`. Kod to uwzględnia:
- `polow.glebokoscM != null` – `!=` (z jednym `=`) traktuje `null` i `undefined` („brak pola”) tak samo,
- `polow.polaMetody || {}` – gdy pola nie ma, używamy pustego obiektu.

Dzięki temu stare wpisy wyświetlają się jak wcześniej i nic nie trzeba kasować.

## Jak wygląda połów w bazie po wersji 2

```js
{
  id: 2,
  gatunek: "Karp",
  metoda: "karpiowanie",
  glebokoscM: 3.2,
  polaMetody: { zestaw: "włosowy", kulkaMm: 20, odlegloscM: 80.5, czasDoBraniaMin: 45 },
  // ...pozostałe pola jak w wersji 1
}
```

---

# Wersja 3: ukrycie dublującej przynęty, GPS, pogoda i księżyc

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `metody.js` | lista `METODY_Z_WLASNA_PRZYNETA` | przy karpiowaniu i spinningu przynętę opisują pola metody, więc ogólne pole dublowało dane |
| `index.html` | pole „Przynęta” w bloku `blok-przyneta`; pole wyboru „Jestem nad wodą”; wczytanie `pogoda.js` | ukrywanie pola; decyzja o GPS |
| `pogoda.js` (nowy) | GPS, pobieranie pogody, faza księżyca | wszystko o warunkach w jednym miejscu |
| `db.js` | nowa funkcja `aktualizujPolow` | pogoda dociera po zapisie, trzeba dopisać ją do istniejącego połowu |
| `app.js` | ukrywanie przynęty, GPS przy zapisie, uzupełnianie pogody, wyświetlanie warunków | logika nowych funkcji |

Wersja bazy nadal wynosi 1. Nowe pola (`gps`, `warunki`, `ksiezyc`) po prostu dochodzą do zapisywanych obiektów.

## Jak działa zapis połowu teraz (kolejność kroków)

1. Sprawdzenie pól (bez zmian).
2. Jeśli zaznaczone „Jestem nad wodą”: pobranie GPS (do 15 s). Brak GPS **nie blokuje** zapisu.
3. Zapis połowu do bazy. Od tej chwili połów jest bezpieczny, nawet bez internetu.
4. Pogoda pobiera się **w tle** (`uzupelnijBrakujacaPogode()` wywołane bez `await`).
   Gdy dotrze, `aktualizujPolow` dopisuje ją do połowu i lista się odświeża.
5. Gdy nie ma internetu, połów pokazuje „Pogoda: czeka na internet”. Pogoda dopisze się sama
   przy następnym otwarciu aplikacji albo gdy telefon złapie zasięg (zdarzenie `online`).

## pogoda.js krok po kroku

1. **`pobierzPolozenie()`** używa `navigator.geolocation.getCurrentPosition`, wbudowanego
   w przeglądarkę dostępu do GPS. Przy pierwszym razie telefon zapyta o zgodę.
   Opcje: `enableHighAccuracy` (prawdziwy GPS), `timeout` 15 s, `maximumAge` 5 min
   (świeża pozycja z ostatnich 5 minut jest dobra).
2. **`pobierzWarunki(gps, dataGodzina)`**:
   - zaokrągla godzinę połowu do pełnej (13:13 → 13:00, 13:40 → 14:00), bo dane są godzinowe,
   - prosi o dwa dni (dzień połowu i poprzedni), bo tendencja potrzebuje ciśnienia sprzed 3 godzin,
     a o 1:00 w nocy to jeszcze poprzednia doba,
   - wybiera adres: `forecast` dla połowów z ostatnich 30 dni, `archive` dla starszych,
   - `fetch()` wysyła zapytanie, `.json()` zamienia odpowiedź na obiekt,
   - `indexOf` szuka w liście godzin naszej godziny, a ta sama pozycja w pozostałych listach
     to temperatura, ciśnienie itd. o tej godzinie,
   - tendencja: różnica ciśnienia teraz i 3 h wcześniej; ≥ +1 hPa „rośnie”, ≤ −1 hPa „spada”,
     pomiędzy „stabilne”.
3. **`nazwaWiatru(stopnie)`** dzieli tarczę kompasu na 8 części po 45° (270° → „zachodni”).
   Nazwa mówi, **skąd** wieje wiatr, tak jak w prognozach.
4. **`obliczFazeKsiezyca(data)`** liczy dni od znanego nowiu (6.01.2000) i bierze resztę
   z dzielenia przez długość cyklu (29,53 dnia). Wynik to „wiek” księżyca, z którego wynika
   nazwa fazy i procent oświetlenia. Sprawdziłem ją na znanych datach: pełnia 13.01.2025 i nów 29.01.2025.

## Nowe fragmenty app.js

1. **Ukrywanie przynęty** jest w `narysujPolaMetody`, bo ta funkcja i tak uruchamia się przy
   każdej zmianie metody. `blokPrzyneta.hidden = true` chowa pole, a wpisany tekst jest czyszczony,
   żeby niewidoczna wartość nie trafiła do bazy.
2. **`uzupelnijBrakujacaPogode()`** przegląda połowy z GPS i bez pogody. Pomija godziny
   z przyszłości (dla nich jeszcze nie ma danych). Zmienna `trwaUzupelnianie` pilnuje, żeby
   nie uruchomić tego dwa razy naraz, a `finally` zawsze zdejmuje tę blokadę, nawet po błędzie.
3. **`opisWarunkow(polow)`** buduje linijki „Pogoda”, „Księżyc” i „GPS” na liście.
   Starym połowom faza księżyca liczy się na bieżąco.

## Ważne ograniczenia

- Na komputerze Chrome ustala położenie z Wi-Fi, więc jest przybliżone. Prawdziwy GPS z telefonu
  zadziała po opublikowaniu aplikacji pod adresem https (GitHub Pages), bo telefony dają dostęp
  do lokalizacji tylko bezpiecznym stronom.
- Pogoda uzupełnia się tylko przy otwartej aplikacji (przy starcie albo po odzyskaniu zasięgu).
- Odznacz „Jestem nad wodą”, gdy dodajesz połów w domu, inaczej pogoda będzie dla domu.

---

# Wersja 4: praca bez internetu i instalacja (PWA)

## Co to jest PWA

PWA (Progressive Web App) to strona, którą telefon traktuje jak aplikację: ma ikonę na ekranie,
otwiera się bez paska adresu i działa bez internetu. Potrzebuje dwóch rzeczy:
1. **manifest.json** – „wizytówka” aplikacji: nazwa, ikony, kolory.
2. **Service Worker (sw.js)** – skrypt w tle, który zapisuje pliki aplikacji w telefonie.

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `manifest.json` (nowy) | nazwa „Dziennik połowów”, skrót „Połowy”, ikony, kolory | bez niego telefon nie zaproponuje instalacji |
| `ikony/` (nowy folder) | ikona ryby 192 px, 512 px i 180 px dla iPhone'a | ikona na ekranie telefonu |
| `sw.js` (nowy) | zapis plików aplikacji w pamięci telefonu | otwieranie nad wodą bez zasięgu |
| `index.html` | odnośniki do manifestu i ikon, kolor paska telefonu | telefon musi wiedzieć, gdzie jest manifest |
| `app.js` | rejestracja Service Workera (na końcu pliku) | bez rejestracji sw.js się nie uruchomi |
| `db.js`, `metody.js`, `pogoda.js`, `style.css` | **bez zmian** | |

## manifest.json krok po kroku

- `name` – pełna nazwa (ekran powitalny), `short_name` – krótka, pod ikoną.
- `start_url: "./"` – co otworzyć po kliknięciu ikony (stronę główną aplikacji).
- `display: "standalone"` – bez paska adresu, jak zwykła aplikacja.
- `theme_color` – kolor paska u góry telefonu, `background_color` – tło przy uruchamianiu.
- `icons` – ikony. `purpose: "maskable"` oznacza, że Android może przyciąć ikonę do koła
  lub zaokrąglonego kwadratu, dlatego ryba jest narysowana bliżej środka.

## sw.js krok po kroku

1. **`WERSJA` i `NAZWA_CACHE`** – pliki trafiają do „szuflady” o nazwie `dziennik-polowow-v1`.
2. **`PLIKI_APLIKACJI`** – lista wszystkich plików potrzebnych bez internetu.
   Nowy plik w aplikacji = dopisać go tutaj.
3. **Zdarzenie `install`** – przy pierwszym otwarciu `cache.addAll` pobiera całą listę
   i zapisuje w telefonie. `skipWaiting()` sprawia, że nowa wersja od razu zastępuje starą.
4. **Zdarzenie `activate`** – usuwa „szuflady” po starych wersjach, żeby nie zajmowały miejsca.
5. **Zdarzenie `fetch`** – każde pobranie pliku przechodzi tędy:
   - pliki z innych adresów (Open-Meteo) puszczamy normalnie do internetu,
   - pliki aplikacji bierzemy z pamięci (`caches.match`), a gdy ich tam nie ma, z internetu.

**Najważniejsza zasada na przyszłość:** po każdej zmianie w plikach aplikacji trzeba podnieść
`WERSJA` w sw.js (np. `'v1'` → `'v2'`). Inaczej telefon dalej będzie pokazywał starą wersję
z pamięci. Ja będę o tym pamiętał przy każdej zmianie.

## Rejestracja w app.js

`navigator.serviceWorker.register('sw.js')` mówi przeglądarce: „uruchom ten skrypt w tle”.
Warunek `location.protocol !== 'file:'` pomija ten krok, gdy plik otwierasz z dysku:
przeglądarki pozwalają na Service Workera tylko stronom z adresem http(s).

## Dlaczego u Ciebie jeszcze tego nie widać

Gdy otwierasz `index.html` dwuklikiem, adres zaczyna się od `file://` i Service Worker
się nie włącza. Aplikacja działa wtedy tak jak w wersji 3. Instalacja i praca offline
zadziałają po publikacji na GitHub Pages (krok 2), bo tam adres zaczyna się od `https://`.

## Jak to sprawdziłem

Na lokalnym serwerze http: Service Worker się zarejestrował i zapisał 11 plików,
manifest nie ma błędów, Chrome uznał aplikację za możliwą do instalacji, a po odcięciu
internetu strona się otworzyła i zapisała połów.

---

# Wersja 5: eksport i import kopii zapasowej

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `kopia.js` (nowy) | eksport do pliku .json i import z pliku | kopia danych i przenoszenie między urządzeniami |
| `index.html` | sekcja „Kopia zapasowa” z dwoma przyciskami; wczytanie `kopia.js` | miejsce na przyciski |
| `db.js` | nowa funkcja `dodajWielePolowow` | import wielu połowów w jednej transakcji |
| `style.css` | wygląd drugiego przycisku i opisu | |
| `sw.js` | `WERSJA = 'v2'`, `kopia.js` na liście plików | telefon musi pobrać nowe pliki i działać z nimi offline |
| `app.js`, `metody.js`, `pogoda.js`, `manifest.json`, ikony | **bez zmian** | |

## Jak wygląda plik kopii

```json
{
  "aplikacja": "dziennik-polowow",
  "wersjaFormatu": 1,
  "utworzono": "2026-12-14T13:50:00.000Z",
  "polowy": [ { "id": 1, "gatunek": "Karp", "...": "..." } ]
}
```

To zwykły tekst. Można go otworzyć w Notatniku. `aplikacja` pozwala rozpoznać, że plik jest
nasz, a `wersjaFormatu` przyda się, gdy kiedyś zmienimy układ danych (np. przy wyprawach).

## Eksport krok po kroku (`eksportujDane`)

1. `pobierzPolowy()` czyta wszystkie połowy z bazy.
2. `JSON.stringify(kopia, null, 2)` zamienia obiekt na tekst z wcięciami.
3. `new Blob([...])` tworzy „plik w pamięci”, a `URL.createObjectURL` daje mu tymczasowy adres.
4. Tworzymy niewidoczny link `<a download="...">` i „klikamy” go z kodu (`link.click()`).
   Przeglądarka zapisuje wtedy plik do folderu Pobrane, z datą w nazwie.
5. Po 10 sekundach `URL.revokeObjectURL` zwalnia pamięć.

## Import krok po kroku (`importujPlik`)

1. `plik.text()` czyta wybrany plik, `JSON.parse` zamienia tekst na obiekt.
   `try / catch` łapie zepsuty plik i pokazuje komunikat zamiast awarii.
2. Sprawdzamy znak `aplikacja` i to, czy `polowy` jest listą (`Array.isArray`).
3. **Wykrywanie duplikatów:** każdy połów ma „odcisk” z trzech pól: chwila utworzenia,
   data połowu i gatunek. Odciski połowów z bazy trafiają do `Set` (zbioru), który bardzo
   szybko odpowiada na pytanie „czy to już jest?”. Dlatego ten sam plik można wczytać
   dwa razy i nic się nie zdubluje.
4. **Usuwamy `id`** z importowanych połowów (`const { id, ...bezId } = polow`): baza nada nowe
   numery. Inaczej połów nr 3 z komputera nadpisałby inny połów nr 3 w telefonie.
5. `dodajWielePolowow` zapisuje wszystko w jednej transakcji: albo cały import, albo nic.
6. Na koniec komunikat, np. „Zaimportowano 2 połowy. Pominięte, bo już były w urządzeniu: 1.”
   Funkcja `polowyOdmiana` dba o polską odmianę: 1 połów, 2 połowy, 5 połowów.

## Import tylko dodaje

Import niczego nie kasuje i nie zmienia istniejących połowów. Dopisuje tylko te, których
w urządzeniu jeszcze nie ma. Usuwanie i edycja połowów to osobna, planowana funkcja.

---

# Wersja 6 (krok 4a): łowiska z GPS

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `lowiska.js` (nowy) | zakładka „Łowiska”: formularz, lista, edycja, usuwanie, przeniesienie starych wpisów | cała logika łowisk w jednym miejscu |
| `db.js` | baza w wersji 2: magazyny `lowiska` i `wyprawy`; funkcje uniwersalne | nowe dane wymagają nowych magazynów |
| `index.html` | zakładki Połowy / Łowiska; łowisko w formularzu połowu jako lista | |
| `app.js` | zakładki, nazwa łowiska z listy, pogoda według GPS łowiska, start po `DOMContentLoaded` | |
| `kopia.js` | eksport i import także łowisk (format w wersji 2), import starych kopii | kopia musi obejmować nowe dane |
| `sw.js` | `WERSJA = 'v3'`, `lowiska.js` na liście, pobieranie z pominięciem pamięci przeglądarki | patrz „Błąd znaleziony podczas testów” |
| `style.css` | wygląd zakładek, listy łowisk i małych przycisków | |
| `metody.js`, `pogoda.js`, `manifest.json`, ikony | **bez zmian** | |

## Zmiana bazy na wersję 2 (db.js)

Przy pierwszym otwarciu nowej aplikacji przeglądarka widzi, że baza w telefonie ma wersję 1,
a kod chce wersji 2. Uruchamia wtedy `onupgradeneeded`:
- magazyn `polowy` już istnieje, więc jego blok jest pomijany i **połowy zostają nietknięte**,
- dochodzą puste magazyny `lowiska` i `wyprawy` (ten drugi przyda się w kroku 4b).

Nowe funkcje uniwersalne (`pobierzWszystkie`, `dodajRekord`, `zapiszRekord`, `usunRekord`)
działają z dowolnym magazynem. Stare funkcje dla połowów zostały bez zmian, bo działają.

## Jak połów wskazuje łowisko

Połów ma pole `lowiskoId`, czyli **numer** łowiska, a nie jego nazwę. Dzięki temu zmiana nazwy
łowiska (np. „Rzeka Odra” na „Odra – Opole”) od razu widać przy wszystkich jego połowach.
Na wszelki wypadek połów pamięta też nazwę jako tekst (`lowisko`).

## lowiska.js krok po kroku

1. **`parsujWspolrzedne(tekst)`** rozumie „50.0399, 18.3064” (format Map Google) i „50,0399 18,3064”.
   Używa wyrażenia regularnego, czyli wzorca tekstu, który „wyłapuje” dwie liczby.
   Sprawdza też zakres: szerokość od −90 do 90, długość od −180 do 180.
2. **`odswiezWyborLowiska()`** wypełnia listę „Łowisko” w formularzu połowu, alfabetycznie.
3. **`odswiezListeLowisk()`** rysuje listę łowisk. Liczbę połowów na łowisku liczy `Map`
   (słownik: numer łowiska → liczba). Link „pokaż na mapie” otwiera Mapy Google.
4. **Edycja:** „Edytuj” wpisuje dane łowiska do formularza i zapamiętuje jego numer
   w ukrytym polu `lowisko-id`. Zapis z numerem = zmiana istniejącego, bez numeru = nowe łowisko.
5. **Usuwanie** jest zablokowane, gdy łowisko ma połowy, bo wskazywałyby na nieistniejące miejsce.
6. **Ta sama nazwa dwa razy** jest zablokowana (wielkość liter i spacje się nie liczą).
7. **`przeniesLowiskaZTekstu()`** to jednorazowe przeniesienie: połowy z łowiskiem wpisanym
   tekstem dostają łowisko z listy. Przechodzi od najstarszego połowu, więc nazwę bierze z pierwszego
   wpisu, a „buków 007” i „Buków 007” trafiają do jednego łowiska. GPS bierze z połowu, który go ma.
   Uruchamia się przy starcie i po imporcie. Gdy nie ma nic do przeniesienia, nic nie robi.

## Pogoda według GPS łowiska (app.js)

`polozenieDlaPogody(polow, lowisko)` wybiera położenie: najpierw GPS telefonu z połowu,
a gdy go nie ma, GPS łowiska. Połów dopisany w domu (bez „Jestem nad wodą”) dostanie więc
pogodę z łowiska. W danych pogody zapisuje się `zrodloPolozenia`: „telefon” albo „łowisko”.
Gdy uzupełnisz GPS łowiska, brakująca pogoda jego starszych połowów dopisze się sama.

## Start aplikacji po DOMContentLoaded (app.js)

Skrypty wczytują się po kolei. Gdy wykonuje się `app.js`, plik `lowiska.js` jeszcze nie istnieje.
Dlatego start (`start()`) czeka na zdarzenie `DOMContentLoaded`, które przychodzi, gdy przeglądarka
wczyta całą stronę z wszystkimi skryptami.

## Kopia zapasowa w wersji 2 (kopia.js)

- Eksport zawiera teraz `polowy`, `lowiska` i `wyprawy` (na razie puste).
- Import łowisk: w pliku mają numery z tamtego urządzenia, więc dostają nowe numery,
  a `mapaIdLowisk` „tłumaczy” stary numer na nowy przy połowach. Łowisko o tej samej nazwie
  nie jest dublowane.
- Stara kopia (wersja 1) nadal działa: łowiska utworzą się z nazw wpisanych w połowach.

## Błędy znalezione podczas testów (i poprawione)

1. **Service Worker mógł zapisać stare pliki.** Przy instalacji nowej wersji pliki pobierały się
   przez zwykłą pamięć przeglądarki, a GitHub Pages pozwala jej trzymać pliki do 10 minut.
   Nowa wersja mogła więc dostać stare pliki. Teraz `sw.js` pobiera je z opcją `{ cache: 'reload' }`,
   czyli zawsze prosto z serwera.
2. **Import pliku bez pola wagi przerywał się.** Warunek `!== null` nie łapał braku pola (`undefined`).
   Teraz jest `!= null`, który łapie oba przypadki. Komunikat o błędzie importu mówi też prawdę:
   część danych mogła zostać dodana, a ponowny import niczego nie zdubluje.

## Aktualizacja w telefonie

Po wgraniu plików telefon pobiera nową wersję w tle przy otwarciu aplikacji, a pokazuje ją
przy następnym otwarciu. Jeśli nie widać zakładek, zamknij i otwórz aplikację jeszcze raz.

---

# Wersja 7 (krok 4b): wyprawy

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `wyprawy.js` (nowy) | zakładka „Wyprawy”: rozpoczęcie, zakończenie, historia, usuwanie, pogoda wypraw | cała logika wypraw w jednym miejscu |
| `index.html` | zakładka „Wyprawy”, jej formularze, pasek „Trwa wyprawa” na zakładce Połowy | |
| `app.js` | przypisanie połowu do wyprawy przy zapisie; `tekstPogody` wydzielone z `opisWarunkow`; pogoda wypraw; start | |
| `lowiska.js` | odświeżenie wypraw po zmianie łowiska; blokada usunięcia łowiska z wyprawami | |
| `kopia.js` | import wypraw z tłumaczeniem numerów | kopia była już gotowa na wyprawy, brakowało importu |
| `style.css` | pasek i karta trwającej wyprawy; poprawka kolorów komunikatów | |
| `sw.js` | `WERSJA = 'v4'`, `wyprawy.js` na liście | |
| `db.js`, `metody.js`, `pogoda.js`, `manifest.json`, ikony | **bez zmian** | magazyn `wyprawy` powstał już w wersji 6 |

## Jak wygląda wyprawa w bazie

```js
{
  id: 3,
  lowiskoId: 2, lowisko: "Buków 007",
  metoda: "feeder",
  start: "2026-12-13T06:00",
  koniec: "2026-12-13T12:30",   // null = wyprawa trwa
  notatka: "brania tylko rano",
  ksiezyc: { nazwa: "przybywający sierp", ... },
  warunki: { temperaturaC: 3, cisnienieHpa: 1015, ... },  // pogoda z godziny startu
  utworzono: "2026-12-13T05:58:12.000Z"
}
```

Wynik wyprawy (liczba ryb) nie jest zapisany w wyprawie. Liczy się na bieżąco z połowów, które mają
`wyprawaId` tej wyprawy. Dzięki temu nie ma ryzyka, że dwie liczby się rozjadą.

## Dwa sposoby zapisu wyprawy

1. **Na żywo:** wybierasz łowisko i metodę, zostawiasz puste „Koniec” i klikasz przycisk.
   Wyprawa trwa. Na zakładce Połowy pojawia się żółty pasek, a formularz połowu sam ustawia
   łowisko i metodę wyprawy. Na koniec klikasz „Zakończ wyprawę”.
2. **Po fakcie:** wypełniasz także „Koniec”. Wyprawa zapisuje się od razu jako zakończona.
   Tak zapiszesz też wyprawę bez ryby.

Naraz może trwać tylko jedna wyprawa (`trwajacaWyprawa`). Gdy któraś trwa, formularz nowej
wyprawy jest ukryty i widać kartę „Trwa wyprawa”.

## wyprawy.js krok po kroku

1. **`znajdzWyprawe(polow, wyprawy)`**: połów pasuje do wyprawy, gdy ma to samo łowisko, a jego godzina
   jest między startem a końcem (przy trwającej wyprawie: po starcie). Daty w formacie
   „2026-12-13T06:00” można porównywać jak zwykły tekst, bo cyfry idą od roku do minut.
2. **`przypiszPolowyDoWyprawy(wyprawa)`** dopisuje wyprawę połowom, które jeszcze żadnej nie mają.
   Dzięki temu wyprawa wpisana po fakcie „zbierze” połowy dodane wcześniej.
3. **Łowisko bez GPS:** przy wyprawie rozpoczynanej na żywo aplikacja pobiera położenie telefonu
   i zapisuje je w łowisku. Następne wyprawy i połowy na tym łowisku od razu mają GPS.
4. **`odswiezWyprawy()`** rysuje kartę trwającej wyprawy, pasek na zakładce Połowy i historię.
   Przy każdej wyprawie: czas trwania, metoda, wynik („bez ryby” albo lista ryb), pogoda na starcie,
   księżyc i notatka.
5. **Usuwanie wyprawy** nie usuwa połowów. Tracą tylko przypisanie do wyprawy.
6. **`uzupelnijPogodeWypraw()`** działa jak pogoda połowów: dla wypraw bez pogody pobiera ją według
   GPS łowiska z godziny startu. Wywołuje ją `uzupelnijBrakujacaPogode()` z app.js.

## Zmiany w app.js

- Przed zapisem połowu: `znajdzWyprawe(dane, ...)` ustawia `wyprawaId`.
- `tekstPogody(w)`: opis pogody wydzielony z `opisWarunkow`, bo używają go też wyprawy.
  Wynik dla połowów jest identyczny jak wcześniej.

## Kopia zapasowa

Import wypraw działa jak import łowisk: wyprawy dostają nowe numery, a `mapaIdWypraw` tłumaczy stare
numery przy połowach. Ta sama wyprawa (ta sama chwila utworzenia i start) nie jest dublowana.
Kopie z wersji 5 i 6 nadal się importują.

## Poprawka przy okazji

Kolory komunikatów (zielony/czerwony) działały tylko w formularzu połowu, bo reguła w `style.css`
dotyczyła tylko elementu `#komunikat`. Komunikaty łowisk, kopii i wypraw były czarne.
Doszła ogólna reguła `p.sukces` / `p.blad-tekst`.

---

# Wersja 8 (krok 5): zdjęcie połowu

## Co się zmieniło i dlaczego

| Plik | Zmiana | Powód |
| --- | --- | --- |
| `zdjecia.js` (nowy) | wybór zdjęcia, zmniejszanie, podgląd, zamiana na tekst do kopii | cała obsługa zdjęć w jednym miejscu |
| `index.html` | przycisk „📷 Dodaj zdjęcie”, podgląd, informacja o zajętym miejscu | |
| `app.js` | zdjęcie w zapisie połowu, miniatura na liście, prośba o trwałe przechowywanie | |
| `kopia.js` | zdjęcia w eksporcie i imporcie, zajęte miejsce | |
| `style.css` | wygląd przycisku zdjęcia, podglądu i miniatur; reguła `[hidden]` | |
| `sw.js` | `WERSJA = 'v5'`, `zdjecia.js` na liście | |
| `db.js`, `metody.js`, `pogoda.js`, `lowiska.js`, `wyprawy.js`, `manifest.json`, ikony | **bez zmian** | |

## Jak zdjęcie jest zmniejszane (zdjecia.js, `zmniejszZdjecie`)

1. `createImageBitmap(plik, { imageOrientation: 'from-image' })` odczytuje zdjęcie i obraca je
   według informacji z aparatu (inaczej zdjęcie pionowe mogłoby leżeć na boku).
2. Liczymy skalę tak, żeby dłuższy bok miał najwyżej 1600 px. Małych zdjęć nie powiększamy.
3. Rysujemy zdjęcie na **canvas** (płótno w pamięci) w nowym rozmiarze.
4. `canvas.toBlob(..., 'image/jpeg', jakosc)` zapisuje je jako JPEG. Próbujemy jakości
   0,8 → 0,7 → 0,6 → 0,5 i bierzemy pierwszą, przy której plik ma ≤ 250 KB.
5. Jeśli nawet 0,5 nie wystarczy, zmniejszamy wymiary o 20% i próbujemy od nowa.

W teście zdjęcie 4000×3000 px o wadze 7 MB zmieniło się w 1200×1600 px (obrócone poprawnie)
o wadze 199 KB, w ćwierć sekundy.

## Gdzie trafia zdjęcie

- W bazie: pole `zdjecie` połowu, jako **Blob**, czyli plik binarny. To najmniejsza forma.
- W kopii zapasowej: jako tekst `data:image/jpeg;base64,...` (`blobNaTekst`), bo plik kopii jest
  tekstowy. Taki zapis jest o ok. 1/3 większy, ale tylko w pliku kopii. Import zamienia go
  z powrotem na Blob (`tekstNaBlob`).

## Miniatury na liście (app.js)

`URL.createObjectURL(blob)` daje zdjęciu tymczasowy adres, który można wstawić do `<img>`.
Takie adresy trzeba zwalniać (`URL.revokeObjectURL`), inaczej zdjęcia zostają w pamięci.
Dlatego `odswiezListe` zapamiętuje adresy w `adresyMiniatur` i zwalnia je przy następnym rysowaniu.
Kliknięcie miniatury przełącza klasę `powiekszona` (pełna szerokość) i z powrotem.

## Trwałe przechowywanie i zajęte miejsce

- `navigator.storage.persist()` prosi przeglądarkę, żeby nie usuwała danych aplikacji, gdy
  w telefonie zabraknie miejsca. Zainstalowana aplikacja zwykle dostaje zgodę bez pytania.
- `navigator.storage.estimate()` podaje zajęte miejsce. Widać je w sekcji „Kopia zapasowa”.
  Orientacyjnie: 100 połowów ze zdjęciami to ok. 20–25 MB.

## Poprawka przy okazji: `[hidden]`

Atrybut `hidden` ukrywa element, ale reguła CSS z `display: block` (np. dla podglądu zdjęcia)
wygrywała z nim i element był widoczny. Reguła `[hidden] { display: none !important; }`
na początku `style.css` sprawia, że `hidden` zawsze ukrywa.

---

# Wersja 9: edycja połowu i wyprawy

## Co się zmieniło i dlaczego

| Plik | Zmiana |
| --- | --- |
| `app.js` | przyciski „Edytuj” i „Usuń” przy połowie; funkcje `rozpocznijEdycjePolowu`, `zakonczEdycjePolowu`, `usunPolow`; zapis zmian w obsłudze formularza |
| `wyprawy.js` | przycisk „Edytuj” przy wyprawie; funkcje `rozpocznijEdycjeWyprawy`, `zakonczEdycjeWyprawy`, `zapiszEdycjeWyprawy` |
| `zdjecia.js` | funkcja `ustawZdjecieDoEdycji` (pokazuje obecne zdjęcie połowu) |
| `index.html` | identyfikatory nagłówków i przycisków formularzy, przyciski „Anuluj edycję” |
| `sw.js` | `WERSJA = 'v6'` |
| pozostałe pliki | **bez zmian** |

## Jak działa edycja (ten sam pomysł co przy łowiskach)

1. „Edytuj” wpisuje dane do formularza i zapamiętuje cały edytowany obiekt
   (`edytowanyPolow` / `edytowanaWyprawa`). Nagłówek zmienia się na „Edytuj…”,
   przycisk na „Zapisz zmiany” i pojawia się „Anuluj edycję”.
2. Zapis sprawdza pola tak samo jak przy dodawaniu, a potem **zastępuje** rekord o tym samym
   numerze (`put`), zamiast dodawać nowy.
3. Numer (`id`) i chwila utworzenia (`utworzono`) zostają. Dzięki temu kopia zapasowa nadal
   rozpozna ten sam połów i go nie zdubluje.

## Co się dzieje z danymi „automatycznymi” przy edycji połowu

| Dane | Zachowanie |
| --- | --- |
| GPS telefonu | zostaje z chwili połowu; przy edycji pole „Jestem nad wodą” jest ukryte |
| Pogoda | zostaje, chyba że zmienisz godzinę (albo łowisko połowu bez GPS telefonu) – wtedy pobierze się od nowa |
| Faza księżyca | liczona od nowa z godziny |
| Wyprawa | przypisana od nowa według łowiska i godziny |
| Zdjęcie | widać obecne; możesz je zostawić, usunąć albo wybrać nowe |

## Edycja wyprawy

- Pogoda wyprawy pobierze się od nowa, gdy zmienisz godzinę startu albo łowisko.
- Połowy są przypisywane od nowa: te, które po zmianie nie mieszczą się w czasie lub łowisku
  wyprawy, tracą przypisanie, a nowe pasujące zostają dopisane. Komunikat mówi, ile ich było.
- Można edytować także trwającą wyprawę. Nie da się natomiast zrobić drugiej trwającej wyprawy
  (wyczyścić pola „Koniec”, gdy inna wyprawa trwa).

## Usuwanie połowu

„Usuń” pyta o potwierdzenie (okienko `confirm`) i usuwa połów razem z jego zdjęciem.
Tej operacji nie da się cofnąć, dlatego warto regularnie robić eksport.

---

# Wersja 10: przypomnienie o kopii zapasowej

## Co się zmieniło i dlaczego

| Plik | Zmiana |
| --- | --- |
| `kopia.js` | zapamiętanie daty eksportu; funkcja `sprawdzPrzypomnienieKopii`; przyciski paska |
| `index.html` | niebieski pasek przypomnienia na zakładce Połowy; „Ostatni eksport: …” w sekcji kopii |
| `app.js` | sprawdzanie przypomnienia przy starcie i po dodaniu połowu; poprawiony komentarz w `start()` |
| `style.css` | wygląd paska |
| `sw.js` | `WERSJA = 'v7'` |

## Kiedy pojawia się przypomnienie

Gdy są połowy dodane po ostatnim eksporcie **i** spełniony jest jeden z warunków:
- od ostatniego eksportu minęło co najmniej 7 dni (albo eksportu nie było wcale),
- nowych połowów jest co najmniej 10.

„Przypomnij jutro” chowa pasek na 24 godziny. Eksport chowa go od razu.
Progi to stałe `DNI_DO_PRZYPOMNIENIA` i `NOWYCH_DO_PRZYPOMNIENIA` na końcu `kopia.js`.

## localStorage – nowy mechanizm

`localStorage` to prosta „szuflada” przeglądarki na pary klucz → napis, np.
`localStorage.setItem('ostatniEksport', '2026-12-15T07:00:00.000Z')`.
Używamy jej zamiast IndexedDB, bo to dwa drobne ustawienia aplikacji, a nie dane połowów.
Dlatego nie trafiają do pliku kopii. Każde urządzenie pamięta własną datę eksportu.

## Skąd wiadomo, które połowy są „bez kopii”

Każdy połów ma pole `utworzono`, czyli chwilę dodania. Połowy z `utworzono` późniejszym niż data
ostatniego eksportu nie są jeszcze w żadnym pliku kopii.

---

# Wersja 11: statystyki (etap 2)

## Co się zmieniło i dlaczego

| Plik | Zmiana |
| --- | --- |
| `statystyki.js` (nowy) | wszystkie obliczenia i rysowanie zakładki „Statystyki” |
| `index.html` | czwarta zakładka, filtry gatunku i okresu, miejsce na wyniki |
| `app.js` | `pokazZakladke` przelicza statystyki przy każdym wejściu w zakładkę (jedna zmiana) |
| `style.css` | kafelki, paski, znaczek „mało danych”, mniejsza czcionka zakładek |
| `sw.js` | `WERSJA = 'v8'`, `statystyki.js` na liście |
| pozostałe pliki | **bez zmian** – statystyki tylko czytają dane, niczego nie zapisują |

## Jak liczymy (i dlaczego tak)

**Ryby na godzinę łowienia** = ryby z wypraw ÷ godziny tych wypraw.
Sama liczba ryb oszukuje: łowisko, na które jeździsz 10 razy, „wygra” z tym, na którym byłeś raz,
nawet jeśli tam brało gorzej. Dzielenie przez czas wyrównuje te szanse.
Tak liczone są: metody, łowiska, faza księżyca i warunki pogodowe.

**Liczba ryb** dla przynęt i pory dnia, bo nie wiemy, jak długo łowiłeś na daną przynętę
albo o danej porze. Opis sekcji mówi to wprost.

**Uczciwość:** pod każdym paskiem jest liczba ryb, wypraw i procent wypraw z rybą.
Przy mniej niż 5 wyprawach pojawia się znaczek „mało danych” (stała `MIN_WYPRAW`).
Liczą się tylko zakończone wyprawy (znamy ich czas). Połowy bez wyprawy wchodzą do przynęt
i pory dnia, ale nie do ryb na godzinę.

**Filtr gatunku** zmienia też wyniki wypraw: „wyprawa z rybą” oznacza wtedy wyprawę
z rybą tego gatunku, a ryby na godzinę liczą tylko ten gatunek.

## statystyki.js krok po kroku

1. **`odswiezStatystyki()`** pobiera połowy, wyprawy i łowiska, stosuje filtry
   (`wOkresie` dla okresu) i liczy `rybyWyprawy`: słownik numer wyprawy → liczba ryb.
2. **`grupujWyprawy(wyprawy, rybyWyprawy, kluczGrupy)`** to serce statystyk. Dostaje funkcję,
   która mówi, do jakiej grupy należy wyprawa (np. `(w) => NAZWY_METOD[w.metoda]`), i dla każdej
   grupy sumuje wyprawy, godziny i ryby. Tę samą funkcję używamy dla metod, łowisk, księżyca
   i pięciu rodzajów warunków – zmienia się tylko `kluczGrupy`.
3. **`PRZEDZIALY`** dzielą pogodę na przedziały, np. ciśnienie: poniżej 1005, 1005–1014,
   1015–1024, 1025+ hPa; wiatr: słaby / umiarkowany / silny. Pogoda pochodzi z godziny
   rozpoczęcia wyprawy.
4. **`opisPrzynety(polow)`** składa nazwę przynęty z ogólnego pola albo z pól metody
   (np. „kulka 16 mm truskawka”, „guma perła 10 cm”) i zmienia ją na małe litery, żeby
   „Pinka” i „pinka” liczyły się razem.
5. **`rysujPaski`** rysuje poziome paski: długość = wartość ÷ największa wartość w sekcji.
   Liczby są zawsze wypisane obok, więc wykres czyta się też jak tabelę.
6. **`odmiana(n, [...])`** – polska odmiana: 1 ryba, 3 ryby, 8 ryb.

## Wygląd wykresów

Jeden kolor (zieleń aplikacji), bo każdy wykres pokazuje jedną wielkość. Paski mają 12 px
wysokości, zaokrąglony tylko koniec i jasny „tor” pod spodem. Bez zewnętrznej biblioteki,
więc działa offline.

---

# Wersja 12: łowiska na mapie

## Co się zmieniło i dlaczego

| Plik | Zmiana |
| --- | --- |
| `biblioteki/leaflet/` (nowy folder) | biblioteka map Leaflet 1.9.4: `leaflet.js`, `leaflet.css`, ikony znaczników, licencja |
| `mapa.js` (nowy) | mapa łowisk, dymki ze znaczników, tryb „Wybierz na mapie” |
| `index.html` | wczytanie Leaflet, przycisk „Wybierz na mapie”, sekcja „Mapa łowisk” |
| `lowiska.js` | odświeżenie mapy po zapisie/usunięciu łowiska; przesunięcie mapy przy edycji |
| `app.js` | `pokazZakladke('lowiska')` tworzy lub odświeża mapę (jedna zmiana) |
| `style.css` | wysokość mapy, ramka trybu wyboru |
| `sw.js` | `WERSJA = 'v9'`, pliki mapy i Leaflet na liście |

## Biblioteka – pierwszy „cudzy” kod w projekcie

Do tej pory cały kod pisaliśmy sami. Rysowanie map (przesuwanie palcem, przybliżanie, kafelki)
to tysiące linijek, więc korzystamy z **Leaflet** – darmowej biblioteki na licencji BSD
(plik `LICENSE` w jej folderze; licencja pozwala używać i rozpowszechniać kod z tym plikiem).
Kopię trzymamy u siebie, a nie pobieramy z obcego serwera, bo:
- aplikacja otwiera się offline (Service Worker zapisuje też pliki Leaflet),
- wersja się nie zmieni bez naszej wiedzy.
Plików w `biblioteki/` nie zmieniamy.

## Skąd jest obraz mapy

Leaflet składa mapę z kafelków 256×256 px z serwerów **OpenStreetMap**. Kafelki wymagają
internetu – bez zasięgu znaczniki łowisk są widoczne, ale podkład jest szary.
Zasady OpenStreetMap wymagają podpisu „© OpenStreetMap” w rogu mapy – jest dodany.
Serwer widzi tylko, jaki obszar oglądasz; listy Twoich łowisk nie dostaje.

Uwaga: przy otwieraniu `index.html` z dysku (adres `file://`) kafelki mogą się nie wczytać,
bo serwery OpenStreetMap odrzucają zapytania bez adresu strony. Pod adresem GitHub Pages działa.

## mapa.js krok po kroku

1. **`utworzMape()`** – `L.map('mapa')` tworzy mapę w elemencie `<div id="mapa">`
   (`L` to cała biblioteka Leaflet), `L.tileLayer(...)` dodaje podkład OpenStreetMap.
   Mapa powstaje dopiero przy pierwszym wejściu w zakładkę, bo w ukrytym elemencie
   Leaflet nie umie zmierzyć jej rozmiaru. Przy kolejnych wejściach `invalidateSize()`
   każe mu zmierzyć się na nowo.
2. **`odswiezMape(dopasujWidok)`** rysuje znacznik (`L.marker`) dla każdego łowiska z GPS.
   Dymek pokazuje nazwę, typ wody, liczbę połowów i przycisk „Edytuj”.
   `fitBounds` przy pierwszym pokazaniu ustawia mapę tak, żeby było widać wszystkie łowiska.
3. **Tryb wyboru:** „Wybierz na mapie” włącza `trybWyboru` (czerwona ramka mapy).
   Stuknięcie mapy (`mapa.on('click', ...)`) wpisuje współrzędne do formularza, stawia czerwone
   kółko i wyłącza tryb. Przesuwanie mapy palcem to nie stuknięcie, więc niczego nie zmienia.
   Poza trybem stuknięcie mapy nic nie robi – współrzędne nie zmienią się przypadkiem.
4. **`pokazNaMapie(gps)`** przesuwa mapę na łowisko przy „Edytuj”.


---

# Wersja 14: wygląd „wśród natury” (według obrazka Przemka)

Wersja 14 zastępuje wersję 13 w całości (tryb nocny z wersji 13 został usunięty
na Twoją prośbę – jest jeden wygląd). **Zapisywanie, pogoda, wyprawy, mapa, statystyki
i kopia działają tak samo** – w ich logice nic nie ruszałem.

## Co się zmieniło i dlaczego

| Plik | Co zmienione | Dlaczego |
| --- | --- | --- |
| `grafika/` | **nowy folder**: jezioro, trawa, las, tła 5 kafelków, 5 obrazków ryb (razem ok. 240 KB) | zdjęcia z Twojego projektu |
| `style.css` | przepisany wygląd: zdjęcia w tłach, kafelki, karty połowów, dolny pasek | cała grafika jest tutaj |
| `index.html` | ekran Start, dolny pasek z ikonami, nagłówek Połowów z „+”, miejsce na filtr gatunków | nowe elementy z projektu |
| `start.js` | **nowy plik** – wypełnia kafelki ekranu Start | ekran Start tylko czyta dane |
| `app.js` | karty połowów, filtr gatunków, otwieranie formularza przyciskiem „+” | opis niżej |
| `sw.js` | WERSJA `v11`, na liście `start.js` i pliki z `grafika/` | żeby telefon pobrał nowe pliki i miał je offline |
| `manifest.json` | kolory tła i paska | ekran ładowania pasuje do nowego wyglądu |

Skąd grafika: wyciąłem ją z obrazka, który przysłałeś. Napisy, które były na nim
„wtopione” w zdjęcia, usunąłem programem (zamalowanie na podstawie otoczenia), a w ich
miejscu aplikacja pisze prawdziwe dane. Obrazek miał niską rozdzielczość, więc na dużym
ekranie grafika może być lekko miękka. Każdy plik w `grafika/` możesz podmienić na własne
zdjęcie o tej samej nazwie.

Zmienione napisy: w statystykach górna sekcja to „Filtry” (nad nią stoi duży tytuł
„Statystyki”), a na Starcie „Największa” zamiast „Rekord wagi” – tak jak na obrazku.

## Zmienne CSS i tła ze zdjęciami

Na górze `style.css` są **zmienne**, np. `--glowny: #1c5a4c;` (zieleń). Reguły niżej piszą
`color: var(--glowny);` – „weź wartość zmiennej”. Zmiana koloru w jednym miejscu zmienia go wszędzie.

Tło nagłówka Startu to dwie warstwy naraz, oddzielone przecinkiem:
`linear-gradient(...)` (przyciemnienie z lewej, żeby biały napis był czytelny) i pod nim
`url("grafika/jezioro.jpg")`. `background-size: cover` każe obrazkowi wypełnić całe pole
i przyciąć nadmiar, więc wygląda dobrze na każdym telefonie.

Krajobraz na dole ekranu ma `mask-image`: maska, która od góry jest przezroczysta,
więc zdjęcie płynnie wyłania się z tła zamiast zaczynać się ostrą linią.

Faliste linie w tle całej aplikacji to mały rysunek SVG wpisany wprost w CSS
(`url("data:image/svg+xml,...")`) i powtarzany na całym ekranie.

## Dolny pasek nawigacji

To ten sam `<nav class="zakladki">` co wcześniej, z tymi samymi przyciskami
`data-zakladka="..."`, więc `pokazZakladke()` działa bez zmian. Doszedł przycisk **Start**,
każdy przycisk ma ikonę SVG (kolor linii `stroke: currentColor` = kolor napisu), a
`position: fixed; bottom: 0` przykleja pasek do dołu ekranu.

## Ekran Start (start.js) krok po kroku

1. **`odswiezStart()`** pobiera z bazy połowy, łowiska i wyprawy (`pobierzWszystkie`).
2. **Powitanie:** od 5:00 do 18:00 „Dzień dobry”, potem „Dobry wieczór”, plus imię ze stałej `IMIE`.
3. **Trwająca wyprawa:** `trwajacaWyprawa()` z `wyprawy.js`. Kafelek z pulsującą kropką
   widać tylko w trakcie wyprawy; stuknięcie przenosi na ekran Wyprawy.
4. **Księżyc:** `obliczFazeKsiezyca()` z `pogoda.js` – liczony w telefonie, działa offline.
5. **„W tym miesiącu”:** połowy z datą zaczynającą się od bieżącego „RRRR-MM”.
   `odmienRybe()` dobiera końcówkę: 1 ryba, 2 ryby, 5 ryb.
6. **„Największa”:** `reduce` przechodzi po połowach z wagą i zostawia najcięższy.
7. **Pogoda (`pokazPogodeStart`)** – celowo **bez GPS telefonu** (okienko zgody przy każdym
   otwarciu byłoby męczące). Bierze współrzędne łowiska: trwającej wyprawy, potem ostatniego
   połowu, potem pierwszego łowiska z GPS, i pobiera pogodę tą samą funkcją `pobierzWarunki()`.
   `opisNieba()` zamienia zachmurzenie na słowo („pochmurno”). Bez internetu pasek się chowa.
8. **Kliknięcia:** kafelki mają atrybut `data-idz-do="lowiska"` itp. i wywołują `pokazZakladke()`.
   Kafelek „Dodaj połów” dodatkowo od razu otwiera formularz (`otworzFormularzPolowu()`).

## Zmiany w app.js

- **Karty połowów (`odswiezListe`)**: treść szczegółów się nie zmieniła. Różnica jest taka,
  że wszystkie dotychczasowe linijki (pełny opis, pola metody, pogoda, notatka, Edytuj/Usuń)
  trafiają do bloku `polow-wiecej`, ukrytego w CSS. Nad nim nowa funkcja `naglowekKarty()`
  rysuje obrazek, plakietkę metody, gatunek z wagą (albo długością), łowisko i datę.
  Stuknięcie karty dodaje jej klasę `rozwiniete`: karta zajmuje cały wiersz i pokazuje szczegóły.
  `closest('button')` sprawdza, czy stuknięto Edytuj/Usuń – wtedy karta się nie zwija.
- **Obrazek na karcie:** własne zdjęcie połowu, jeśli jest. Jeśli nie – obrazek gatunku z
  `OBRAZKI_GATUNKOW`. `kluczGatunku()` zamienia nazwę na małe litery bez polskich znaków
  („Okoń” → „okon”), żeby „okoń”, „Okoń” i „Okoń ” trafiały w ten sam obrazek.
- **Filtr gatunków:** `narysujFiltrGatunkow()` liczy połowy każdego gatunku i rysuje przyciski
  od najczęstszego. `zastosujFiltrGatunku()` tylko ukrywa karty (atrybut `hidden`), niczego nie
  usuwa. Przy jednym gatunku filtr jest schowany, bo nie ma czego wybierać.
- **Formularz pod „+”:** formularz połowu jest domyślnie zwinięty, żeby na ekranie było widać
  kafelki. `otworzFormularzPolowu()` / `zamknijFormularzPolowu()` pokazują go i chowają, a „+”
  obraca się w „×”. „Edytuj” otwiera formularz sam, „Anuluj edycję” go zamyka. Po zapisie
  formularz zostaje otwarty, żeby było widać komunikat i dało się od razu dodać kolejną rybę.

## Jak to sprawdziłem

Test w Chrome o rozmiarze telefonu (pogoda i mapa na danych symulowanych): Start pokazuje
powitanie, pogodę, liczby i księżyc; „Dodaj połów” otwiera formularz; „+” go otwiera i zamyka;
karty mają właściwe obrazki (karaś – zielone tło); filtr „Karp” zostawia tylko karpia;
stuknięcie rozwija kartę ze szczegółami; Edytuj → zapis zmienił wagę na karcie; nowy połów się
zapisuje i podbija liczniki na Starcie; mapa, wyprawy i statystyki działają; grafika jest w
pamięci offline (`v11`); brak błędów w konsoli.


---

# Wersja 15: prosty doradca „Dziś warto” (bez AI)

## Co robi

Na ekranie Start, pod „Dodaj połów”, jest kafelek **„Dziś warto”**. Bierze dzisiejszą pogodę
(tę samą, którą widać w nagłówku) i fazę księżyca, a potem dla każdego gatunku sprawdza,
w jakich warunkach łowiłeś go dotąd. Gdy dziś jest podobnie – kafelek to podpowiada, pisze
**dlaczego** (np. „ciśnienie spada (4 z 6 ryb)”) i podaje metodę, łowisko i porę dnia,
w których ten gatunek najczęściej u Ciebie brał.

To **nie jest prognoza brań**, tylko podsumowanie Twojego dziennika. Im więcej połowów
z zapisaną pogodą, tym trafniejsze podpowiedzi.

## Zmienione pliki

| Plik | Co zmienione |
| --- | --- |
| `doradca.js` | **nowy plik** – cała logika doradcy |
| `index.html` | kafelek „Dziś warto” na ekranie Start, skrypt `doradca.js` |
| `start.js` | po pobraniu pogody przekazuje ją doradcy (`odswiezDoradce(w)`) – 3 linijki |
| `style.css` | wygląd kafelka i kolorowych ocen |
| `sw.js` | WERSJA `v12` + `doradca.js` w pamięci offline |

Logika zapisu, pogody, statystyk i reszty aplikacji bez zmian. Doradca tylko czyta dane.

## Jak ocenia – krok po kroku (doradca.js)

1. **Czynniki** (`CZYNNIKI_DORADCY`): ciśnienie, tendencja ciśnienia (rośnie/spada/stabilne),
   wiatr, temperatura, księżyc (4 grupy: nów, przybywa, pełnia, ubywa).
2. **„Podobne warunki”** (`podobne`): liczby porównujemy z tolerancją – ciśnienie ±5 hPa,
   wiatr ±5 km/h, temperatura ±4°C. Tendencję i księżyc porównujemy dokładnie.
   Tolerancja zamiast sztywnych przedziałów sprawia, że 1004 i 1006 hPa to „to samo”.
3. **Dla każdego gatunku** z co najmniej 3 połowami z zapisaną pogodą (`DORADCA_MIN_POLOWOW`)
   każdy czynnik dostaje ocenę (`ocenCzynnik`) jednym z dwóch sposobów:
   - **z wypraw** (lepszy): gdy było co najmniej 5 zakończonych wypraw w podobnych warunkach,
     porównujemy ryby tego gatunku na godzinę w takich warunkach ze średnią ze wszystkich
     wypraw. 1,2× średniej lub więcej = sprzyja, 0,8× lub mniej = nie sprzyja.
     Ten sposób jest uczciwszy, bo uwzględnia, ile czasu łowiłeś.
   - **z połowów** (gdy wypraw za mało): jaka część ryb tego gatunku była złowiona w podobnych
     warunkach. Połowa lub więcej (i co najmniej 2 ryby) = sprzyja; 0 przy 5+ rybach = nie sprzyja.
4. **Punkty:** każdy sprzyjający czynnik +1, niesprzyjający −1.
   3 i więcej = „dobre warunki”, 1–2 = „niezłe”, 0 = „przeciętne”, poniżej 0 = „słabe”.
5. **Podpowiedź** (`najczestsza`): najczęstsza metoda, łowisko i pora dnia tego gatunku.
6. **Kafelek** pokazuje najwyżej 3 gatunki z oceną „dobre” lub „niezłe”. Pozostałe są
   wymienione jednym zdaniem („Dziś słabiej: Szczupak”). Poniżej 8 połowów z pogodą
   (`DORADCA_PEWNE_POLOWY`) ocena ma dopisek „mało danych”.

Bez internetu albo bez łowiska z GPS doradca pisze, czego mu brakuje. Bez wystarczającej
liczby połowów pisze „Za mało danych” i jak to zmienić.

## Ograniczenia (uczciwie)

- Pogodę bierze dla łowiska z nagłówka Startu (trwająca wyprawa → ostatni połów → pierwsze
  łowisko z GPS), a nie osobno dla każdego łowiska.
- Działa tylko przy otwartej aplikacji – powiadomienie w tle wymagałoby serwera.
- Połowy bez zapisanej pogody (np. dodane bez GPS i bez łowiska z GPS) liczą się tylko do księżyca.

## Jak to sprawdziłem

Test w Chrome na symulowanej pogodzie (1006 hPa, spada, 12 km/h, 4°C) i czterech zestawach
danych: brak danych → „Za mało danych”; 6 karpi (4 w podobnych warunkach) i 5 szczupaków
(w innych) → „Karp – dobre warunki”, „Dziś słabiej: Szczupak”; z 7 wyprawami → ocena z ryb na
godzinę (1,4× średniej); bez internetu → komunikat o braku pogody. Testy z wersji 14 przechodzą.


---

# Wersja 16: atlas ryb i ostrzeżenia o przepisach

## Skąd są przepisy

- **Rozporządzenie Ministra Rolnictwa i Rozwoju Wsi z 12 lipca 2023 r.** w sprawie szczegółowych
  warunków ochrony i połowu ryb w powierzchniowych wodach śródlądowych (Dz.U. 2023 poz. 1373,
  w życie od 27.07.2023): wymiary ochronne (§ 6), okresy ochronne (§ 7), limit 2 węgorzy na dobę
  (§ 2 ust. 3), gatunki obce, których nie wolno wypuszczać (§ 8).
- **Rozporządzenie w sprawie ochrony gatunkowej zwierząt** (tekst jednolity Dz.U. 2022 poz. 2380):
  gatunki chronione.
- Stan na 15 grudnia 2026 (nie znalazłem nowszych zmian). Data jest zapisana w `atlas-dane.js`
  (`STAN_PRZEPISOW`) i wyświetlana pod atlasem.

**Czego tu nie ma:** limitów i wymiarów z regulaminów okręgów PZW. Każdy okręg ma własne
(np. Gdańsk 2026: szczupak 50 cm, karp 30 cm), więc ogólnopolska tabela byłaby myląca.
Zamiast tego w karcie każdego gatunku jest pole **„Mój okręg PZW”** – wpisujesz zasady ze swojego
regulaminu raz, a ostrzeżenia biorą je pod uwagę.

## Nowe pliki

| Plik | Co robi |
| --- | --- |
| `atlas-dane.js` | same dane: 56 gatunków (z przepisami, popularne bez przepisów, obce, chronione) |
| `atlas.js` | szukanie gatunku, „Mój okręg”, ostrzeżenia, ekran atlasu |

Zmienione: `index.html` (kafelek „Atlas ryb”, ekran atlasu, ramka ostrzeżeń w formularzu),
`app.js` (4 dopiski opisane niżej), `style.css` (wygląd atlasu), `sw.js` (WERSJA `v13` + 2 pliki).

## atlas-dane.js – jak zapisane są dane

Każdy gatunek to obiekt, np.:

```js
{ nazwa: 'Szczupak', lacina: 'Esox lucius', wymiary: [{ cm: 45 }],
  okresy: [{ od: '01-01', do: '04-30' }], cechy: '...' }
```

- `wymiary` i `okresy` to **tablice**, bo niektóre gatunki mają różne zasady w różnych wodach
  (np. pstrąg potokowy 25 lub 30 cm). Wtedy każdy wpis ma pole `gdzie`.
- Daty okresu to tekst „MM-DD”. „02-29” znaczy „do końca lutego” – porównanie tekstów działa
  w każdym roku, bo zaraz po „02-28” i „02-29” jest „03-01”.
- `ochrona: 'ścisła' | 'częściowa'`, `obcy: true`, `limit: 2` – tylko tam, gdzie dotyczy.
- `inne` – inne nazwy, np. „amur” → Amur biały, „troć” → Troć wędrowna, „karaś” → Karaś srebrzysty.

## atlas.js krok po kroku

1. **`znajdzGatunek(nazwa)`** – używa `kluczGatunku()` z app.js (małe litery, bez polskich znaków),
   więc „szczupak”, „Szczupak ” i „SZCZUPAK” znajdą ten sam gatunek.
2. **„Mój okręg”** – zasady trzymane w `localStorage` pod kluczem `zasadyOkregu`
   (ten sam mały schowek, co data ostatniego eksportu). Uwaga: **nie trafiają do kopii zapasowej**.
3. **`dzienWOkresie(md, od, do)`** – czy dzień jest w okresie. Gdy okres przechodzi przez Nowy Rok
   (np. 1.09–31.01), dzień musi być ≥ początku **albo** ≤ końca.
4. **`ostrzezeniaDlaPolowu(dane, iloscDzis)`** sprawdza po kolei: gatunek obcy, gatunek chroniony,
   długość poniżej wymiaru (z przepisów i z okręgu), datę w okresie ochronnym, dobowy limit sztuk.
   Gdy zaznaczono „wypuszczona”, uwaga zmienia się w zieloną informację „Dobrze, że wypuszczona”.
5. **Ramka w formularzu** odświeża się przy każdej zmianie gatunku, długości, daty
   i pola „wypuszczona” (zdarzenia `input` i `change`). Przycisk „Zobacz w atlasie” otwiera kartę gatunku.
6. **Ekran atlasu** (`odswiezAtlas`): wyszukiwarka, filtry (wszystkie / teraz w okresie ochronnym /
   chronione / obce), karty z plakietką stanu na dziś. Stuknięcie karty pokazuje szczegóły i pole „Mój okręg”.

## Dopiski w app.js

- `pokazZakladke('atlas')` rysuje atlas (plakietki zależą od dzisiejszej daty).
- Przy zapisie połowu ostrzeżenia liczone są **przed** zapisem i dopisywane do komunikatu.
  **Nie blokują zapisu** – dziennik ma też zapisywać ryby wypuszczone.
- Po zapisie, anulowaniu i przy rozpoczęciu edycji ramka ostrzeżeń jest odświeżana.

## Ograniczenia

- Aplikacja nie wie, na jakiej wodzie łowisz (np. czy to Wisła poniżej zapory we Włocławku), więc przy
  gatunkach z zasadami zależnymi od wody pokazuje wszystkie warianty i pisze „część wód”.
- Skrócenie okresu, gdy jego pierwszy lub ostatni dzień wypada w święto (§ 7 ust. 2), nie jest liczone –
  w taki dzień aplikacja może ostrzec niepotrzebnie.
- Cechy rozpoznawcze to krótkie podpowiedzi, nie klucz do oznaczania.

## Jak to sprawdziłem

Test w Chrome: atlas pokazuje 56 gatunków; 15 grudnia w okresie ochronnym są m.in. węgorz, miętus,
sieja, sielawa, troć jeziorowa, a łosoś, troć i pstrąg potokowy z dopiskiem „część wód”; filtr „Obce” – 8
gatunków; zapis „Mój okręg” dla szczupaka (50 cm, 1.01–30.04, 2 szt.); szczupak 47 cm w kwietniu –
dwie uwagi, po zaznaczeniu „wypuszczona” zielona informacja; trzeci węgorz tego dnia – uwaga o limicie;
babka bycza – zakaz wypuszczania; karp – brak ramki; „Zobacz w atlasie” otwiera kartę.
Testy z wersji 14 i 15 przechodzą, brak błędów w konsoli.

---

# Wersja 17 – prawdziwe zdjęcia w atlasie ryb

## Co robi

- **Każdy z 56 gatunków** w atlasie ma własne zdjęcie: mała miniatura na karcie, a po stuknięciu
  duże zdjęcie z podpisem (autor, licencja, link „Wikimedia Commons”).
- Usunięte błędne obrazki: przy **linie** była płoć, przy **amurze** karp. Plik `grafika/ryba-lin.jpg`
  nie jest już używany.
- Na **kartach połowów**: karp, szczupak, leszcz i okoń zostają z obrazkami z Twojego projektu graficznego.
  Wszystkie inne gatunki z atlasu (lin, amur, sandacz, sum…) dostają teraz prawdziwe zdjęcie
  zamiast zielonego tła. Gatunek spoza atlasu nadal ma zielone tło z ikoną ryby.
- Działa **bez internetu** – zdjęcia leżą w aplikacji (`grafika/atlas/`), a Service Worker zapisuje je w telefonie.

## Skąd są zdjęcia

Z **Wikimedia Commons** – wolne licencje (CC BY, CC BY-SA) albo domena publiczna. Licencje CC pozwalają
używać zdjęcia za darmo, jeśli podamy autora i licencję – stąd podpis pod dużym zdjęciem.
Każde zdjęcie wybrałem ręcznie z kilku kandydatów (odrzucałem mapy, czaszki, ryby na talerzu).
Zmniejszone do 480 px, razem ok. **1,4 MB** (wszystkie 56).

Trzy gatunki mają **ilustrację**, a nie fotografię (podpis zaczyna się od „Ilustracja”), bo na Commons
nie znalazłem dobrego zdjęcia: **sieja**, **jesiotr ostronosy**, **koza złotawa**.
**Troć jeziorowa** to ten sam gatunek co pstrąg potokowy (*Salmo trutta*), więc pokazuje zdjęcie tego gatunku.

## Nowe i zmienione pliki

| Plik | Co się zmieniło |
|---|---|
| `atlas-zdjecia.js` (nowy) | Same dane: `ZDJECIA_ATLASU` – dla każdego gatunku plik, autor, licencja, adres strony źródłowej, ewentualnie `ilustracja: true`. |
| `grafika/atlas/` (nowy folder, 56 plików JPG) | Zdjęcia gatunków. |
| `atlas-dane.js` | Usunięte 6 pól `obraz:` (wskazywały stare obrazki, w tym błędne). Przepisy bez zmian. |
| `atlas.js` | Nowa funkcja `zdjecieGatunku(nazwa)`; miniatura z `ZDJECIA_ATLASU`; w szczegółach duże zdjęcie z podpisem. |
| `app.js` | `OBRAZKI_GATUNKOW` bez lina i amura; nowa funkcja `obrazekGatunku()`. |
| `style.css` | Styl dużego zdjęcia i podpisu (`.atlas-zdjecie`). |
| `index.html` | Dodany `<script src="atlas-zdjecia.js">` przed `atlas.js`. |
| `sw.js` | `WERSJA = 'v14'`, `importScripts('./atlas-zdjecia.js')` i lista zdjęć do pamięci offline. |

## Krok po kroku

1. **Dlaczego osobny plik `atlas-zdjecia.js`?** Przepisy (`atlas-dane.js`) i zdjęcia zmieniają się z różnych
   powodów. Gdy zmienią się wymiary, nie trzeba ruszać zdjęć – i odwrotnie.
2. **`zdjecieGatunku(nazwa)`** w atlas.js najpierw szuka gatunku przez `znajdzGatunek` (ta sama funkcja co przy
   ostrzeżeniach), więc rozumie też inne nazwy – np. wpisany w połowie „amur” znajdzie „Amur biały”.
3. **`obrazekGatunku(gatunek)`** w app.js wybiera obrazek karty połowu w kolejności:
   obrazek z projektu graficznego → zdjęcie z atlasu → brak (zielone tło).
   `typeof zdjecieGatunku === 'function'` to zabezpieczenie: gdyby atlas.js się nie wczytał, lista połowów i tak działa.
4. **Duże zdjęcie** to element `<figure>` z `<img>` i podpisem `<figcaption>`. `object-fit: contain` pokazuje
   całą rybę bez przycinania. `loading="lazy"` – telefon wczytuje zdjęcie dopiero przy rozwinięciu karty.
5. **sw.js – `importScripts`** wczytuje `atlas-zdjecia.js` do Service Workera. Dzięki temu lista
   56 zdjęć jest w jednym miejscu, a zapis `...Object.values(ZDJECIA_ATLASU).map(...)` („rozłożenie”, trzy kropki)
   wstawia do listy plików adres każdego zdjęcia.

## Jak to sprawdziłem

Test w Chrome: 56 kart, każda z miniaturą; wszystkie 56 zdjęć się wczytuje; lin pokazuje lina z podpisem
„Fot.: Karelj, domena publiczna”; sieja ma podpis „Ilustracja”. Karty połowów: Lin i „amur” – zdjęcia z atlasu,
Karp – obrazek z projektu, Sandacz – zdjęcie z atlasu, nieznany gatunek – zielone tło. Pamięć offline `v14`
zawiera 56 zdjęć i `atlas-zdjecia.js`. Brak błędów w konsoli i błędnych adresów. Test atlasu z wersji 16 przechodzi.

## Stan funkcji

- **Gotowe:** zdjęcia wszystkich 56 gatunków z podpisami, offline, poprawione karty połowów.
- **Częściowo:** 3 gatunki mają ilustrację zamiast fotografii (do podmiany, gdy znajdzie się dobre zdjęcie).
- **Planowane:** wybór okręgu PZW z jego regulaminem (zaczynamy od Okręgu Katowice), potem rozpoznawanie ryby pytaniami.

---

# Wersja 18 – regulamin Okręgu PZW Katowice

## Co robi

- W **atlasie** na górze jest lista **„Mój okręg PZW”**. Po wybraniu „Okręg PZW Katowice”:
  - pod listą jest rozwijane okienko „Najważniejsze zasady” (wędki, zanęta, spinning na zbiornikach…),
  - na karcie gatunku jest dopisek „okręg: 50 cm”, gdy wymiar okręgu jest inny niż ogólnopolski,
  - w szczegółach gatunku jest zielona ramka z zasadami okręgu oraz rozwijana lista
    **łowisk z własnymi zasadami** (np. „013 Paprocany: powyżej 90 cm chroniony”).
- W **Łowiskach** pojawia się pole **„Łowisko w regulaminie okręgu”** – lista 67 łowisk z regulaminu
  (plus „Wody graniczne z Czechami”). Np. swoje łowisko „Paprocany” łączysz z „013 Paprocany”.
- **Ostrzeżenia przy połowie** uwzględniają teraz:
  - wymiar okręgu (np. szczupak 50 cm zamiast 45 cm) i wymiar łowiska (np. okoń 20 cm na Paprocanach),
  - **górny wymiar** („karp powyżej 65 cm”, „szczupak powyżej 90 cm”) i przedział (sum 150–190 cm na Paprocanach),
  - okresy ochronne okręgu i łowiska (np. sum 1.01–31.05 w całym okręgu, szczupak do 31.05 na Łące),
  - **limity łączne** (np. szczupak + sandacz + boleń + troć + łosoś + sieja = 2 szt.; karp + amur = 2 szt.)
    i limit wszystkich gatunków z limitami razem – 10 szt.,
  - zakazy na łowisku (zakaz spinningu w okresie, zakaz łowienia drapieżników, łowiska „no kill”),
  - zasadę ogólną: na zbiornikach 1.01–30.04 spinning tylko bez zabierania ryb (typ wody bierzemy z łowiska).
- Ostrzeżenia nadal **niczego nie blokują**.
- Dawne pole „Mój okręg” w karcie gatunku nazywa się teraz **„Moje dodatkowe zasady”**
  (działa tak samo – na zasady, których nie ma w aplikacji). Zapisane wcześniej wartości zostają.

## Skąd są zasady

Uchwała nr 40/2025 Zarządu Okręgu PZW w Katowicach z 25.09.2025 r.: „Ogólne warunki uprawiania
amatorskiego połowu ryb” i „Szczegółowe i ogólne warunki … od 2026 r.”. Liczby odczytałem z oficjalnych
plików PDF i sprawdziłem drugi raz innym pytaniem. Miejsca, w których regulamin nie jest jednoznaczny:
- **„drapieżniki”** – regulamin nie podaje listy; przyjąłem szczupak, sandacz, okoń, boleń, sum,
- **wody graniczne** – nie wiadomo, czy limit „szczupak, sandacz, boleń, karp, brzana, węgorz – 2 szt.”
  liczy się łącznie; przyjąłem ostrożniej, że **łącznie**,
- zakazy żywca i martwca aplikacja tylko **opisuje** (w zasadach łowiska), bo nie zapisujemy rodzaju przynęty.

## Nowe i zmienione pliki

| Plik | Co się zmieniło |
|---|---|
| `okregi-pzw.js` (nowy) | Same dane: `OKREGI_PZW.katowice` – zasady ogólne, limity, 67 łowisk, wody graniczne. |
| `okregi.js` (nowy) | Wybór okręgu, `zasadyOkreguDlaGatunku()`, `ostrzezeniaOkregu()`, `opisZasadOkregu()`, listy wyboru. |
| `atlas.js` | `ostrzezeniaDlaPolowu(dane, kontekst)` dokłada wymiar i okresy okręgu; nowa `kontekstPrzepisow()` zamiast `iloscTegoDnia()`; ramka okręgu w szczegółach; „Moje dodatkowe zasady”. |
| `app.js` | Przy zapisie wywołuje `kontekstPrzepisow()` (jedna linijka). |
| `lowiska.js` | Pole `lowiskoPZW` przy łowisku: zapis, edycja, napis „regulamin: 013 Paprocany” na liście. |
| `kopia.js` | Przy imporcie istniejące łowisko dostaje `lowiskoPZW` z kopii (tak jak GPS). |
| `index.html` | Lista okręgu w atlasie, pole łowiska z regulaminu, dwa nowe skrypty. |
| `style.css` | Wygląd zielonej ramki okręgu i rozwijanych list. |
| `sw.js` | `WERSJA = 'v15'` i dwa nowe pliki w pamięci offline. |

## Krok po kroku

1. **Dane osobno od logiki.** `okregi-pzw.js` to tylko liczby. Gdy okręg wyda nową uchwałę, poprawia się
   je tam. Kolejny okręg (np. Bielsko-Biała) to nowa pozycja obok `katowice`.
2. **`wymiar` i `gorny`.** `wymiar: 30` = ryba krótsza niż 30 cm jest pod ochroną. `gorny: 65` = dłuższa niż
   65 cm też. Stałe `KARP_30_65`, `SZCZUPAK_50_90`, `SANDACZ_50_85` są zdefiniowane raz i użyte na wielu łowiskach.
3. **`zasadyOkreguDlaGatunku(g, idLowiska)`** zbiera wszystko dla jednego gatunku: najpierw zasady ogólne
   okręgu, potem łowiska. Wymiar łowiska **zastępuje** ogólny (okoń 20 zamiast 15), okresy się **sumują**,
   a `bezLimitu` usuwa limit (leszcz na Paprocanach). Wody graniczne mają `zastepujeOgolne: true` – tam
   liczą się tylko ich własne zasady.
4. **`kontekstPrzepisow(dane)`** czyta z bazy dwie rzeczy: łowisko połowu (żeby znać `lowiskoPZW` i typ wody)
   oraz zabrane dziś ryby (nazwy z atlasu) – z tej listy liczone są limity grup.
5. **Limit grupy**: liczymy, ile dzisiejszych ryb należy do grupy (`nazwyDzis.filter(...)`), i dodajemy 1
   (rybę, którą właśnie zapisujesz). Ryby wypuszczone się nie liczą.
6. **Wybór okręgu** zapisujemy w `localStorage` pod kluczem `okregPZW` (jak „Moje dodatkowe zasady”) –
   nie trafia do kopii zapasowej. Łowisko z regulaminu jest polem łowiska w bazie, więc **jest** w kopii.

## Jak to sprawdziłem

Test w Chrome z wybranym Okręgiem Katowice: szczupak 47 cm → uwaga 50 cm (okręg / Paprocany); szczupak 95 cm
na Paprocanach → powyżej 90 cm; sum 160 cm → przedział 150–190; karp 70 cm → powyżej 65 cm na Paprocanach,
na zwykłym stawie bez uwagi; okoń 17 cm → uwaga na Paprocanach (20 cm), na stawie nie (15 cm); spinning
w marcu na Paprocanach → zakaz spinningu i „bez zabierania”, po zaznaczeniu „wypuszczona” zasada o zabieraniu
znika; sandacz po dwóch szczupakach tego dnia → limit łączny 2 szt.; węgorz 45 cm – jedna uwaga (bez powtórzenia
50 cm). Po wyłączeniu okręgu uwagi okręgu znikają, a pole łowiska z regulaminu się chowa. Offline: pamięć `v15`
ma nowe pliki, atlas i okręg działają bez internetu. Testy z wersji 16 i 17 przechodzą, brak błędów w konsoli.

## Stan funkcji

- **Gotowe:** Okręg Katowice – zasady ogólne, 67 łowisk, wody graniczne, ostrzeżenia.
- **Częściowo:** zakazy przynęt (żywiec, martwiec) i pory nocnej tylko jako opis; „drapieżniki” i limity na wodach
  granicznych według przyjętej interpretacji (opisane wyżej).
- **Planowane:** pozostałe okręgi województwa śląskiego (Bielsko-Biała, Częstochowa, Gliwice, Opole), potem
  rozpoznawanie ryby pytaniami.

---

# Wersja 19 – łowiska z listy okręgu albo własne / komercyjne

## Co robi

Formularz w zakładce **Łowiska** zaczyna się teraz od pytania, skąd jest łowisko:

1. **Rodzaj łowiska**
   - „Woda PZW (z regulaminu okręgu)” – pojawiają się dwie listy:
     **Okręg PZW** (na razie Katowice) i **Łowisko z regulaminu** (67 łowisk, posortowane po numerze).
     Wybór z listy sam wpisuje **nazwę** (np. „Paprocany 013”) i **typ wody**. Nazwę możesz potem zmienić.
     Woda okręgu, której nie ma na liście: zostaw „inne wody okręgu” i wpisz nazwę – działają zasady ogólne okręgu.
   - „Własne / komercyjne (bez regulaminu PZW)” – listy znikają, wpisujesz nazwę jak dawniej.
2. Na liście łowisk widać np. „Okręg Katowice · 013 Paprocany” albo „własne / komercyjne”.

## Jakie zasady dostaje połów (ważna zmiana)

| Połów | Zasady |
|---|---|
| z łowiska **PZW** | przepisy ogólnopolskie + regulamin **okręgu zapisanego przy łowisku** (i łowiska z listy) – niezależnie od wyboru w atlasie |
| z łowiska **własnego / komercyjnego** | tylko przepisy ogólnopolskie (łowiska komercyjne mają własne regulaminy) |
| **bez łowiska** | przepisy ogólnopolskie + okręg wybrany w atlasie |
| z łowiska dodanego **przed wersją 19** | jak w wersji 18 – okręg wybrany w atlasie. Po edycji i zapisie łowisko dostaje rodzaj i okręg. |

Wybór okręgu w atlasie nadal decyduje o tym, co pokazuje sam atlas (zasady na kartach gatunków).

## Zmienione pliki

| Plik | Co się zmieniło |
|---|---|
| `okregi.js` | Nowa część 5: `przepisyLowiska()`, `opisPrzepisowLowiska()`, `ustawPolaPZW()`, `danePZWZFormularza()`, automatyczne wpisanie nazwy i typu wody. `znajdzLowiskoPZW()` i `zasadyOkreguDlaGatunku()` przyjmują okręg łowiska. |
| `atlas.js` | `kontekstPrzepisow()` bierze okręg z łowiska; łowisko komercyjne = bez zasad okręgu. |
| `lowiska.js` | Zapis pól `rodzaj`, `okregPZW`, `lowiskoPZW`; edycja ustawia listy; opis na liście łowisk. |
| `kopia.js` | Import uzupełnia te pola w łowisku, które już jest w telefonie. |
| `index.html` | Nowe pola na początku formularza łowiska (stare pole z wersji 18 usunięte). |
| `sw.js` | `WERSJA = 'v16'`. |

## Krok po kroku

1. **Trzy pola w łowisku**: `rodzaj` ('pzw' albo 'wlasne'), `okregPZW` (np. 'katowice') i `lowiskoPZW`
   (np. '013' albo pusto = inne wody okręgu). IndexedDB przyjmuje nowe pola bez zmiany wersji bazy.
2. **`przepisyLowiska(l)`** zamienia łowisko na odpowiedź „jakie zasady”: komercyjne, konkretny okręg albo
   – dla starych łowisk bez pola `rodzaj` – okręg z atlasu. Dzięki temu stare łowiska działają jak wcześniej.
3. **`Object.assign(kontekst, przepisyLowiska(lowisko))`** dopisuje te informacje do kontekstu ostrzeżeń.
   `Object.assign` kopiuje pola z jednego obiektu do drugiego.
4. **Autouzupełnianie**: zdarzenie `change` listy łowisk szuka łowiska w danych okręgu i wpisuje
   `nazwa + numer` oraz typ wody. Liczy się wybór z listy, nie nazwa – zmiana nazwy nie psuje zasad.
5. **`formularzLowiska.reset()`** czyści też listy, dlatego zaraz po nim `ustawPolaPZW(null)` ustawia
   domyślnie „Woda PZW” i okręg z atlasu (albo Katowice).

## Jak to sprawdziłem

Test w Chrome: nowe łowisko domyślnie „Woda PZW / Okręg Katowice”, lista ma 67 łowisk + „inne wody”;
wybór „013 Paprocany” wpisał „Paprocany 013” i „Zbiornik”; „własne / komercyjne” ukrywa listy;
edycja przywraca wybory. Przy atlasie bez okręgu: karp 70 cm na Paprocanach – uwaga (powyżej 65 cm),
szczupak 47 cm na „innych wodach okręgu” – uwaga 50 cm, na łowisku komercyjnym i bez łowiska – brak uwag;
stare łowisko (z wersji 18) – według okręgu z atlasu. Testy wersji 16–18 i działanie offline (`v16`) przechodzą.

## Stan funkcji

- **Gotowe:** wybór łowiska z regulaminu, łowiska własne/komercyjne, zasady według łowiska.
- **Częściowo:** lista zawiera tylko łowiska z własnymi zasadami (pozostałe wody okręgu – „inne wody okręgu”).
- **Planowane:** kolejne okręgi województwa śląskiego (pojawią się na liście „Okręg PZW”).

---

# Wersja 20 – położenie łowiska wpisywane samo

## Co robi

Po wybraniu łowiska z listy regulaminu (zakładka Łowiska) aplikacja wpisuje teraz także
**współrzędne GPS** i pokazuje punkt czerwonym kółkiem na mapie. Komunikat pod formularzem mówi, jakie to położenie:

- **dokładne** (31 łowisk) – „Wpisano położenie łowiska z mapy OpenStreetMap”,
- **przybliżone** (18 łowisk) – rzeki i odcinki (punkt leży na rzece, ale nie musi być na Twoim odcinku)
  albo łowiska, których nazwa pasowała do kilku miejsc. Komunikat prosi, żeby sprawdzić je na mapie,
- **brak** (18 łowisk) – nie znalazłem ich na mapie. Wtedy pole GPS zostaje puste i trzeba je wskazać
  „Wybierz na mapie” albo „Wstaw moje obecne położenie”.

Położenie zawsze można poprawić przed zapisem – liczy się to, co jest w polu „Współrzędne GPS”.

Bez położenia (wymagają wskazania): 007 Odra I i III, 316 Leśny, 603 Siedliska, 606 Roszków Nowy,
607 Roszków Bobrowy, 619 Sudół, 622 Pod Torami, 627 Roszków, 635 Ostróg, 642 Brzezie, 655 Studzienna,
656 Srebrniok, 657 Ostróg (staw nr 5), 727 Staw nr 3, 742 Madejski, 745 Pod Taśmami, 807 Bytków, wody graniczne.

## Skąd są współrzędne

Z danych **OpenStreetMap** (ta sama mapa co w aplikacji), w wersji opracowanej przez Overture Maps
(wydanie z 18.11.2026). Pobrałem wszystkie nazwane wody z okolic Śląska (ok. 20 tys.) i dopasowałem nazwy
łowisk z regulaminu. Punkt jest zawsze **na wodzie** (środek „wewnątrz” zbiornika, a nie geometryczny,
który przy wygiętym jeziorze mógłby wypaść na lądzie). Licencja danych: ODbL – © autorzy OpenStreetMap.

## Zmienione pliki

| Plik | Co się zmieniło |
|---|---|
| `okregi-pzw.js` | Przy 49 łowiskach pole `gps: { lat, lon }`, przy 18 z nich `gpsPrzyblizone: true`. |
| `okregi.js` | Po wyborze łowiska: wpisanie GPS, kółko na mapie, komunikat. |
| `sw.js` | `WERSJA = 'v17'`. |

## Krok po kroku

1. **Ten sam format co łowiska w bazie**: `{ lat, lon }`, więc wystarczy `wspolrzedneNaTekst(l.gps)`
   z lowiska.js, a zapis łowiska działa bez zmian (pole tekstowe → `parsujWspolrzedne`).
2. **`if (mapa)`** – mapa powstaje dopiero przy pierwszym pokazaniu zakładki; bez tego warunku
   `pokazWybranyPunkt` mógłby wywołać błąd.
3. **`gpsWpisanyZListy`** pamięta ostatnie współrzędne wpisane automatycznie. Gdy zmienisz wybór na łowisko
   bez położenia, aplikacja czyści pole – ale tylko wtedy, gdy nadal są w nim te automatyczne współrzędne.
   Twoich własnych (wpisanych lub wybranych na mapie) nie rusza.

## Jak to sprawdziłem

Test w Chrome: 013 Paprocany – wpisane 50.08658, 18.98669 i kółko na mapie; 035 Czarna Przemsza – komunikat
o przybliżonym położeniu; 007 – pole GPS wyczyszczone, kółko usunięte, prośba o wskazanie; zapis Paprocan zapisał GPS
w łowisku. Testy z wersji 16–19 i offline (`v17`) przechodzą.

## Stan funkcji

- **Gotowe:** automatyczne położenie dla 49 z 67 łowisk.
- **Częściowo:** 18 położeń przybliżonych, 18 łowisk bez położenia (do wskazania na mapie).

## Wersja 21 – kolejne okręgi PZW: Bielsko-Biała i Częstochowa

**Pliki do podmiany na GitHubie:** `okregi-pzw.js`, `okregi.js`, `atlas.js`, `index.html`, `style.css`, `sw.js`.

### Co jest nowego
- **Okręg PZW Bielsko-Biała** (gotowe). Ma wymiary, w tym górne (okoń 35, sandacz 80,
  szczupak 80, pstrąg 45 cm), okresy ochronne i limity dobowe. Jest też 7 łowisk z własnymi
  zasadami: SO-2 Tresna, SO-3 Porąbka, SP-002 Wiślisko Krajskie, Soła obwód 1, Soła obwód 4,
  Tamki So-4 i Potok Żylica.
- **Okręg PZW Częstochowa** (gotowe). Dane pochodzą z PDF „Przepisy ogólne i wykaz wód
  2026”. Są w nim przepisy ogólne i 67 pozycji wykazu, od C 01 do C 402: wody nizinne i wody
  górskie (kraina pstrąga i lipienia).
- **Bez automatycznej lokalizacji.** Łowiska tych dwóch okręgów nie mają położenia GPS w
  danych (tak chciał Przemek). Po wyborze z listy aplikacja prosi o wskazanie położenia na mapie.
- **Zasady łowiska pod listą.** Po wyborze łowiska z regulaminu pod listą pojawia się
  zielona ramka z zasadami, których aplikacja nie sprawdza sama. Są to na przykład zakaz
  łowienia nocą, zakaz łowienia z łodzi albo strefy tarlisk. Służy do tego funkcja
  `pokazZasadyLowiskaPZW()` w okregi.js oraz lista `#lowisko-pzw-zasady` w index.html.

### Nowe pola w okregi-pzw.js i ich obsługa w okregi.js
- `gorny` w **ogólnych** zasadach okręgu. Wcześniej górny wymiar mógł mieć tylko konkretne
  łowisko. W Bielsku dotyczy on całego okręgu.
- `bezZabierania: [gatunki]` przy łowisku. Złowisz taki gatunek i nie zaznaczysz
  „wypuszczona”, to dostaniesz ostrzeżenie. Przykłady: amur na Tresnej, karaś na Pająku (C 22).
- `bezRzek: true`. Zasada nie dotyczy rzek, na przykład wymiar karpia i amura w Częstochowie.
- `okresyZbiornik`. To dłuższy okres na zbiornikach: szczupak w Częstochowie jest chroniony
  do 31.05, a na rzekach do 30.04.
- `gornyZbiornik`. To górny wymiar obowiązujący tylko na zbiornikach powyżej 20 ha. Aplikacja
  nie zna powierzchni, więc pokazuje to jako niebieską **podpowiedź**, a nie twarde ostrzeżenie.
- `zakazSpinninguZbiorniki`. Częstochowskie „wody nizinne” mają od 1.01 do 31.05 zakaz
  spinningu. Ostrzeżenie pojawia się dla zbiorników, jezior i stawów, ale nie dla rzek ani wód górskich.
- `wodaGorska({...})`. To mała funkcja w okregi-pzw.js, która dopisuje łowisku górskiemu
  zakazy. Spławik, feeder i karpiowanie są zabronione przez cały rok, bo wolno łowić tylko
  muchą i spinningiem. Od 1.01 do 31.01 i od 1.09 do 31.12 obowiązuje całkowity zakaz
  wędkowania. Warta C 200 A i Kocinka C 300 są z tego zakazu wyłączone (`zakazSezonowy: false`).
- `bezNumeru: true` oznacza łowisko bez numeru w regulaminie (Potok Żylica). `id` służy do
  rozróżnienia kilku wód o tym samym numerze (C 36 Dolny i Górny, C 101, C 400).

### Skąd aplikacja wie, czy to rzeka?
`zasadyOkreguDlaGatunku(g, idLowiska, okreg, typWody)` przyjmuje czwarty parametr, czyli typ
wody. Najpierw bierze typ łowiska z regulaminu. Gdy go tam nie ma, bierze typ wybrany przy
łowisku. Gdy typ jest nieznany, pokazuje też zasady „zbiornikowe”, bo tak jest ostrożniej.

### Czego aplikacja nie sprawdza (tylko opisuje)
- limitów tygodniowych, miesięcznych i rocznych,
- zakazów nocnych i zakazu łowienia z łodzi,
- stref ochronnych i tarlisk na części łowiska,
- zakazu żywej i martwej rybki,
- limitu „5 kg pozostałych”.

Te zasady są widoczne w „Najważniejszych zasadach” okręgu (atlas) i w ramce pod listą łowisk.

## Wersja 22 – Okręg PZW Opole (wykaz wód i zasady z zezwolenia)

**Pliki do podmiany na GitHubie:** `okregi-pzw.js`, `okregi.js`, `sw.js`.

### Co jest nowego
- **Okręg PZW Opole – gotowe.** Źródłem są dwa PDF-y od Przemka: wykaz wód i zezwolenie
  2026 (rozdział VI „Ochrona ryb”).
  - Zasady ogólne: wymiary (karp, szczupak i sandacz mają też górny wymiar 70/90/90 cm),
    okresy ochronne, limity dobowe i łączny limit 10 szt.
  - Zakaz zabierania lipienia i pstrąga potokowego **w całym okręgu**.
  - 137 łowisk: obwody rybackie na rzekach (Odra, Nysa Kłodzka, Mała Panew i inne),
    7 zbiorników zaporowych, wody krainy pstrąga i lipienia oraz wody stojące 0.x.
    Łowiska nie mają położenia GPS.
- Ostrzeżenia na łowiskach:
  - zbiorniki zaporowe: zakaz spinningu do 31.05 i szczupak chroniony do 31.05,
  - Michalice, Brzózki i Kluczbork: szczupak i sandacz łącznie 1 szt.,
  - Odra: limit suma 3 szt.,
  - Mała Panew: zakaz zabierania miętusa,
  - Nysa Kłodzka (obwody 3 i 4): bez limitu bolenia,
  - Dębowa: karp chroniony od 60 cm, amur od 70 cm,
  - łowiska „złów i wypuść” i łowiska z zakazem zabierania gatunków,
  - Ilak w Siestrzechowicach i Biała Głuchołaska 25a: tylko mucha,
  - zimowisko „Portki”,
  - matecznik na Libawie.

### Zmiany w kodzie
- `bezZabierania` może być teraz także w **zasadach okręgu**, nie tylko przy łowisku.
  `zasadyOkreguDlaGatunku()` ustawia wtedy `bezZabieraniaGdzie = 'W całym okręgu (…)'`,
  a ostrzeżenie zaczyna się od tych słów.
- `odCm` przy limicie, na przykład `{ gatunki: ['Leszcz'], szt: 10, odCm: 35 }`: leszcz krótszy niż
  35 cm nie liczy się ani do limitu leszcza, ani do łącznego limitu 10 szt.
- `tylkoSpinningIMucha(lowisko)` w okregi-pzw.js to skrót do `wodaGorska()` bez całkowitego
  zakazu jesienią. Tekst zakazu brzmi teraz „kraina pstrąga i lipienia”.
- Ramka z zasadami pod listą łowisk pokazuje też „Zakaz zabierania: …”.

### Czego aplikacja nie sprawdza (tylko opisuje)
Opisane są, ale nie sprawdzane:
- limity roczne (szczupak i sandacz 35 szt., brzana 10, miętus 5),
- zakazy żywca i martwej rybki,
- zakaz łowienia z łodzi nocą i na zbiornikach do 10 ha,
- przerwy po zarybieniu.

## Wersja 23 – Okręg PZW Kraków

**Pliki do podmiany na GitHubie:** `okregi-pzw.js`, `okregi.js`, `sw.js`.

### Co jest nowego
- **Okręg PZW Kraków – gotowe.** Źródło: „Podstawowe warunki amatorskiego połowu ryb …
  Okręg PZW Kraków 2026” z załącznikami 1–4. To jeden PDF od Przemka.
  - Wymiary z górnymi granicami: jaź i kleń 55, karp 60, okoń 40, sandacz 80, szczupak 90 cm.
    Wymiar dolny szczupaka i sandacza to 60 cm.
  - Okresy ochronne i limity dobowe, w tym leszcz od 30 cm i grupa „ryby łososiowate 2 szt.”.
  - Zakaz zabierania lipienia, pstrąga potokowego i karasia pospolitego w całym okręgu.
  - 53 łowiska z wykazu (załączniki 1 i 2): rzeki nizinne i górskie, Wisła, zbiorniki.
    Łowiska nie mają położenia GPS.
- Na wodach górskich aplikacja ostrzega o:
  - zakazie metod niezgodnych z dozwolonymi przynętami (np. spławik tam, gdzie wolno tylko przynęty sztuczne),
  - całkowitym zakazie albo zakazie spinningu od 1.01 do 31.01 i od 1.09 do 31.12 na odcinkach wymienionych w § 8,
  - łowiskach „złów i wypuść” (Raba, Rudawa, Krzeszówka, Prądnik, Szreniawa, Brzegi nr 2, Przylasek nr 5, Podgórki górny).
- Na Wiśle sum jest chroniony powyżej 200 cm.

### Zmiany w kodzie
- `gorskaKrakow(lowisko, opcje)` w okregi-pzw.js. Opcje to `przynety`
  ('sztuczne' | 'roslinne' | 'naturalne' | 'mucha'), `zakazJesien` i `spinningJesien`.
  Funkcja sama dopisuje zakazy i opisy do łowiska, więc w danych wystarczy jedna linijka na wodę.
- W Krakowie ten sam symbol oznacza kilka wód (np. W3), dlatego każde łowisko ma własne `id`.
  To samo rozwiązanie było już w Katowicach dla numeru 033.
- `tylkoN2: true` oznacza wodę z załącznika nr 2. Ramka pod listą łowisk przypomina wtedy
  o składce „Niepełna 2” albo „Pełna”.

### Czego aplikacja nie sprawdza (tylko opisuje)
Te zasady są tylko opisane:
- limit roczny 30 szt.,
- zakaz łowienia łososia i troci od czwartku do niedzieli,
- żywiec,
- zakazy nocne,
- wyłączone fragmenty łowisk.

Pstrąg potokowy na krótkim odcinku Szreniawy, gdzie wolno zabrać 1 szt., jest opisany w uwagach.
Ostrzeżenie o zakazie zabierania pojawi się jednak także tam.

## Wersja 24 – Okręg PZW Wrocław (zasady na 2027 rok)

### Co doszło
- Okręg Wrocław na liście okręgów (atlas i formularz łowiska). Źródło: zezwolenie Okręgu PZW
  we Wrocławiu ważne od 1.01 do 31.12.2027. Tabela wymiarów i limitów była w pliku Worda
  jako obrazki, więc została przepisana ręcznie.
  - Wymiary, okresy ochronne i limity dobowe z tabeli (np. karp 40 cm, szczupak 55–90 cm,
    sandacz 55–90 cm, a na zbiornikach zaporowych 60–90 cm, okoń 20–35 cm).
  - Zakaz zabierania brzany, karasia pospolitego, lipienia i pstrąga potokowego w całym okręgu.
  - Limit łączny 10 szt. i grupa 2 szt.: amur, szczupak, sandacz, trocie, łosoś, węgorz.
  - 95 łowisk z wykazu: rzeki (obwody rybackie), 8 zbiorników zaporowych i wody stojące.
    Łowiska nie mają położenia GPS. Kanał powodziowy i zbiornik Gosławice są osobnymi
    pozycjami, bo obowiązuje na nich „złów i wypuść”.

### Zmiany w kodzie (krok po kroku)
1. **Limit zależny od pory roku** – limit może mieć pole `okresy`. Karp ma dwa wpisy:
   2 szt. od 1.04 do 30.09 i 1 szt. w pozostałych miesiącach. `ostrzezeniaOkregu()` pomija limit,
   jeśli data połowu nie wpada w żaden z jego okresów.
2. **`bezWymiaru` przy łowisku** – na tym łowisku nie obowiązuje wymiar okręgu dla podanych gatunków
   (np. karp i amur na zbiorniku Mietków, okoń na górnej Bystrzycy). Wymiar z przepisów
   ogólnopolskich atlas sprawdza dalej, bo okręg nie może go znieść.
3. **`noKillPoza`** – łowisko „złów i wypuść” z wyjątkiem podanych gatunków
   (sum na I Stawie Jelczańskim, karaś srebrzysty na zbiorniku Rydzyna).
4. **Limit łączny a „bez limitu”** – gatunek, który na danym łowisku nie ma limitu (`bezLimitu`),
   nie wlicza się już do limitu łącznego okręgu. Wcześniej np. amur złowiony w Odrze dałby
   ostrzeżenie o 10 sztukach, choć w rzece nie ma limitu. To dotyczy też łowisk z innych okręgów
   z polem `bezLimitu` (np. boleń na Odrze w Opolu): to poprawka, nie zmiana zasad.
5. **Pomocnicze funkcje w okregi-pzw.js**: `obwodWroclaw()` (rzeki i zbiorniki w obwodach:
   amur bez wymiaru i limitu, pstrąg tęczowy bez limitu) i `zaporowyWroclaw()` (do tego sandacz 60–90 cm
   i opis zakazów z łodzi).
6. W atlasie ten sam zakaz dla kilku metod (np. tarlisko) jest pokazywany raz, a nie cztery razy.
7. sw.js: WERSJA 'v21'.

### Czego aplikacja nie sprawdza (tylko opisuje)
- limity wagowe (krąp, płoć, wzdręga, łącznie 5 kg; leszcz 10 kg),
- sapa (nie ma jej w atlasie),
- łodzie (P, P1, zakaz 1.01–31.05), żywiec, długość przynęt spinningowych do 5 cm,
- tarliska i obręby ochronne, łowienie tylko nocą na Białym Kościele,
- nakaz zabierania suma i pstrąga tęczowego.

## Wersja 25 – Okręg PZW Kielce

### Co doszło
- Okręg Kielce na liście okręgów. Źródło: Regulamin Amatorskiego Połowu Ryb Okręgu PZW w Kielcach
  (uchwała Zarządu Okręgu nr 58 z 28.09.2026) z wykazem wód, plik PDF od Przemka.
  - Wymiary dolne i górne, np. karp 40–70 cm, sandacz 55–80 cm, leszcz chroniony od 60 cm.
    Okresy ochronne i limity w grupach (np. amur, karp, lin, pstrąg tęczowy, sieja, węgorz razem 4 szt., po 2 z gatunku).
  - Zakaz zabierania certy, karasia pospolitego, lipienia, łososia, troci wędrownej i jesiotra w całym okręgu.
  - 104 łowiska: 15 odcinków rzek nizinnych, 18 wód krainy pstrąga i lipienia, 31 zbiorników
    obwodowych, 39 wód pozaobwodowych i starorzecze Smuga Umianowicka. 28 z nich to łowiska „złów i wypuść”. Wody nie mają numerów w regulaminie,
    więc lista jest ułożona alfabetycznie. Łowiska są bez GPS.
  - Własne limity zbiorników (Busko, Chorzewa, Jaśle, OZMO, Pińczów, Sędziszów, Skalbmierz,
    Staszów, Wolica, Żurawniki i inne). Na Chańczy jest zakaz zabierania drapieżników.
  - Amur ma wymiar 40–70 cm tylko na wodach pozaobwodowych. Na rzekach i zbiornikach obwodowych
    nie ma wymiaru.

### Zmiany w kodzie
1. Nowe funkcje pomocnicze w okregi-pzw.js:
   - `obwodKielce()` – zbiornik obwodowy, amur bez wymiaru;
   - `pozaobwodKielce()` – woda pozaobwodowa;
   - `gorskaKielce()` – woda górska: tylko spinning i mucha, zakaz spinningu od 1.09 do 31.01,
     okoń bez górnego wymiaru, szczupak od 45 cm;
   - `zakazMetod()` – skrót do zapisania zakazu kilku metod.
2. okregi.js: łowisko może wyłączyć górny wymiar okręgu wpisem `gorny: null`. Przykład to okoń
   na wodach górskich. Wcześniej wartość null była traktowana tak samo jak brak wpisu.
3. sw.js: WERSJA 'v22'.

### Czego aplikacja nie sprawdza (tylko opisuje)
- limity wagowe (krąp, leszcz, płoć 5 kg) i limit uklei na rzekach,
- limity roczne,
- doba liczona od przybycia na łowisko (aplikacja liczy dzień kalendarzowy),
- zakazy nocne, łodzie, żywiec i martwa rybka, przynęty powyżej 5 cm,
- zakaz zabierania pstrąga potokowego złowionego na przynętę naturalną,
- zakazy po zarybieniu,
- wyłączone fragmenty zbiorników i tarliska.

W dniach 1–14 lutego i 15–31 sierpnia pstrąga potokowego nie wolno zabierać. Aplikacja pokazuje
to jako okres ochronny.

## Wersja 26 – pełny wykaz wód Okręgu Katowice

### Co doszło
- Lista łowisk Okręgu Katowice ma teraz wszystkie wody z wykazu, a nie tylko 67 wód z własnymi zasadami.
  Jest podzielona na trzy grupy:
  - **Wody nizinne** – 174 pozycje z wykazu (razem z łowiskiem 026 i wodami granicznymi, których w atlasie nie ma).
  - **Wody górskie** – 15 odcinków (kraina pstrąga i lipienia).
  - **Łowiska specjalne kół** – 75 łowisk z gospodarzem i datą regulaminu. Łowisko 201 Balaton pominięto,
    bo zostało wykreślone z ewidencji.
- W zielonej ramce pod listą widać:
  - położenie i powierzchnię w hektarach,
  - przy łowisku specjalnym przypomnienie o osobnym regulaminie i licencji gospodarza,
  - przy nowej wodzie z wykazu informację, że obowiązują na niej zasady ogólne okręgu.
- Kaczor i Olszówka z Wilkówką mają w wykazie zakaz wędkowania, więc aplikacja ostrzega o nim.

### Skąd są dane
Dane pochodzą z opracowania „Atlas Wód PZW Katowice 2027” od Przemka. To **nie jest** dokument PZW,
dlatego wzięliśmy z niego tylko numery, nazwy, położenie i hektary. Wymiary, limity i zakazy zostały
bez zmian, z uchwały 40/2025. Zmienią się dopiero po otrzymaniu oficjalnej uchwały 63/2026.

### Zmiany w kodzie (krok po kroku)
1. Na końcu okregi-pzw.js jest `WYKAZ_KATOWICE`, czyli trzy listy wierszy. Wiersze są tablicami,
   a nie obiektami, żeby plik był krótszy.
2. Funkcja `dolaczWykaz()` łączy wykaz z łowiskami okręgu:
   - **łowisko, które już było** (np. 013 Paprocany), zostaje bez zmian. Dostaje tylko grupę, hektary
     i położenie. Przy rzekach położenia nie dopisujemy, bo ich nazwy mają już własny opis odcinka;
   - **nowa woda** trafia na koniec listy z polem `zWykazu: true`;
   - numery zapisane inaczej łączy słownik: '315A' to nasze '315 A', a '831A' to nasze '831'.
   Identyfikatory starych łowisk się nie zmieniły, więc łowiska zapisane w telefonie działają jak wcześniej.
3. okregi.js:
   - lista łowisk dzieli się na grupy znacznikiem `<optgroup>` (nagłówek grupy w rozwijanej liście),
     ale tylko w okręgu, który ma pole `grupa`;
   - pozostałe okręgi wyglądają jak dotąd.
   - `pokazZasadyLowiskaPZW()` pokazuje nowe linijki: położenie, łowisko specjalne i zasady ogólne.
4. index.html: poprawiony opis pod listą łowisk.
5. sw.js: WERSJA 'v23'.

### Czego jeszcze nie ma (planowane)
- **Zasady na 2027 rok** (uchwała 63/2026, wody górskie 64/2026). Czekamy na oficjalny PDF.
- **Szczegółowe zasady wód górskich.** Na razie obowiązują tam zasady ogólne i jest przypomnienie o hakach bez zadziorów.
- **Regulaminy łowisk specjalnych.** Aplikacja tylko przypomina, że trzeba je sprawdzić.
- **GPS nowych wód.** Położenie trzeba wskazać samemu, przyciskiem „Wybierz na mapie”.

## Wersja 27 – łowiska PZW i komercyjne w Wyprawach

### Co doszło
- Formularz wyprawy zaczyna się od pytania **„Gdzie łowisz?”**: Łowisko PZW albo Łowisko komercyjne.
- **Łowisko PZW** – wybierasz okręg, a potem wodę z listy rozwijanej. Na górze są Twoje zapisane łowiska
  z tego okręgu, niżej cały wykaz wód. Pod listą jest ta sama zielona ramka z zasadami co w zakładce Łowiska.
- **Łowisko komercyjne** – lista Twoich łowisk komercyjnych i pozycja „+ nowe łowisko (wpisz nazwę)”.
- Woda wybrana z wykazu i nowa nazwa **same dopisują się do zakładki Łowiska** przy zapisie wyprawy.
- Historia wypraw pokazuje, czy wyprawa była na wodzie PZW, czy na łowisku komercyjnym.

### Dlaczego łowisko dopisuje się samo
Wyprawa nie przechowuje całego łowiska, tylko jego numer w bazie (`lowiskoId`). Po tym numerze działają
połowy, statystyki, mapa i pogoda. Woda z wykazu takiego numeru nie ma, dopóki nie trafi do bazy.
Dlatego przed zapisem wyprawy aplikacja najpierw zapisuje łowisko. Reszta aplikacji działa bez zmian.

### Zmiany w kodzie (krok po kroku)
1. **index.html** – dwa pola `radio` o tej samej nazwie (przeglądarka pozwala zaznaczyć tylko jedno),
   lista okręgów, pole nazwy i ramka zasad.
2. **wyprawy.js**:
   - każda pozycja listy ma wartość mówiącą, skąd jest: `moje:12` (zapisane łowisko nr 12),
     `pzw:013` (woda z wykazu) albo `nowe` (wpisujesz nazwę);
   - `wypelnijLowiskaWyprawy()` buduje listę dla wybranego rodzaju i okręgu. Wody, które masz już zapisane,
     pomija w wykazie, żeby nie były na liście dwa razy;
   - `lowiskoDlaWyprawy()` zamienia wybór na zapisane łowisko, a gdy go nie ma – dodaje je. Pilnuje też,
     żeby nazwy się nie powtarzały (np. „Odra” w dwóch okręgach dostaje dopisek z nazwą okręgu);
   - `ustawMiejsceWyprawy()` ustawia pola przy edycji i czyści je po zapisie.
3. **okregi.js** – bez nowych zasad. Budowanie listy wód (`dolaczOpcjeLowiskPZW()`) i nazwy łowiska
   (`nazwaZapisuPZW()`) są teraz osobnymi funkcjami, żeby Łowiska i Wyprawy korzystały z tego samego kodu.
4. **style.css** – wygląd dwóch pól wyboru (na końcu pliku).
5. **sw.js** – WERSJA 'v24'.

Baza danych się nie zmieniła. Zapisane łowiska, wyprawy i połowy zostają takie, jakie były.

### Skąd bierze się GPS nowego łowiska
1. Z wykazu, jeśli woda ma tam położenie (49 wód Okręgu Katowice; część jest przybliżona).
2. Jeśli nie ma, a wyprawa zaczyna się teraz – z telefonu. Rozpoczynaj więc wyprawę nad wodą, nie w domu.
3. Przy wyprawie wpisanej po fakcie – brak. Trzeba go uzupełnić w zakładce Łowiska, wtedy pobierze się pogoda.

### Częściowo gotowe
- Łowiska zapisane przed wersją 19 nie mają podanego rodzaju, więc są na obu listach, w grupie
  „Moje łowiska bez podanego rodzaju”. Wystarczy w zakładce Łowiska nacisnąć „Edytuj” i wybrać rodzaj.

### Czego jeszcze nie ma (planowane, tylko na prośbę)
- Wyszukiwanie wody po wpisaniu kawałka nazwy.
- Wybór wody z wykazu w formularzu połowu bez wyprawy (tam są tylko zapisane łowiska).

## Wersja 28 – Okręg Bielsko-Biała: brakujące wody

Źródło: „Atlas Wód PZW Bielsko-Biała 2027” (opracowanie nieoficjalne, oparte na materiałach z 2026 r.).
Dopisałem tylko wody i zakazy, które atlas podaje wprost. **Zasady ogólne okręgu się nie zmieniły.**

### Co się zmieniło (gotowe)
- **Nowe pozycje na liście łowisk Okręgu Bielsko-Biała** (było 7, jest 29):
  - SO-1: Koszarawa, Ujsoła, Janoszka, Żabnica, Leśnianka, potok Cicha;
  - SO-2: Łękawka i Kocierzanka (dopływy Tresnej);
  - SO-4: potok Wielka Puszcza;
  - SO-5: Soła od zapory w Czańcu do Łęk (górska) i od Łęk do Wisły (nizinna);
  - SK-1: Skawa do Stryszawki, Stryszawka, Skawica, Bystrzanka;
  - SK-3: Skawa od Ponikiewki do Wisły, Ponikiewka, Choczeńka.
- **Wody z zakazem wędkowania** (aplikacja ostrzega przy każdej metodzie): Młynówka (Hamra) w Węgierskiej
  Górce i w Żywcu, tarlisko na Sole w Żywcu, zbiornik Świnna Poręba (SK-2).
- **Ujsoła, Janoszka, Żabnica, Leśnianka:** ostrzeżenie „tylko metoda muchowa” przez cały rok i
  „zakaz wędkowania od 1.09 do 31.01”.
- **Poprawki:** „Soła 4” ma teraz numer SO-4 i nazwę zgodną z oficjalną numeracją. Tamki mają numer SO-4
  (zamiast „So-4”) i typ „rzeka”.

### Zmiany w kodzie (krok po kroku)
1. **okregi-pzw.js**, w `OKREGI_PZW.bielsko.lowiska`:
   - nowe wpisy dopisałem na końcu listy. Kilka wód ma ten sam numer (np. pięć wód „SO-1”), więc każda
     dostała własne pole `id` (np. `'SO-1 Ujsoła'`). Aplikacja rozpoznaje łowisko właśnie po `id`,
     a gdy go nie ma – po numerze `nr`;
   - cztery potoki z zakazem 1.09–31.01 powstają jednym `map()`. To pętla, która z listy nazw robi
     cztery takie same wpisy, żeby nie przepisywać zasad cztery razy;
   - zakazy robi istniejący pomocnik `zakazMetod()`. Z listy metod tworzy zakaz dla każdej z nich.
     Okres od 1.09 do 31.01 przechodzi przez Nowy Rok, a aplikacja już to obsługuje (tak samo jak w Kielcach);
   - „Soła 4” i Tamki **zachowały stare `id`** (`'Soła 4'` i `'So-4'`). Zmienił się tylko numer `nr`,
     który widać na liście. Dzięki temu łowiska, które masz już zapisane, dalej się do nich odwołują.
2. **sw.js** – WERSJA 'v25'.

Baza danych się nie zmieniła.

### Częściowo gotowe
- Aplikacja nie ma metody „mucha”. Dlatego na wodach „tylko mucha” ostrzega przy każdej metodzie z listy.
- Zakaz zabierania lipienia, świnki, brzany i klenia nadal dotyczy całego łowiska „SO-1 Soła – obwód
  rybacki 1”, jak w regulaminie 2026. Według atlasu dotyczy on tylko odcinków Soły.

### Planowane (po przysłaniu informatora wód krainy pstrąga i lipienia)
- Odcinki Soły i Koszarawy z dokładnymi zasadami: mucha, przynęty roślinne, haki bez zadziorów,
  zakaz zabierania pstrąga potokowego od Węgierskiej Górki do Papierni w Żywcu.
- Kanał Tresna–Porąbka i zbiornik Czaniec. Atlas nie potwierdza, czy wolno tam łowić, więc ich nie dodałem.
- Zasady na 2027 rok, gdy będzie oficjalny regulamin.

## Wersja 29 – Okręg Bielsko-Biała: odcinki wód górskich

Źródło: oficjalny „Wody krainy pstrąga i lipienia Okręgu PZW Bielsko-Biała – informator na rok 2026”
(obowiązuje od 1.01.2026). Zasady ogólne okręgu i zbiorniki Tresna, Porąbka i Krajskie bez zmian.

### Co się zmieniło (gotowe)
- Lista wód Okręgu Bielsko-Biała ma teraz 51 pozycji. Rzeki są podzielone na odcinki tak jak w informatorze:
  Soła 1–5, Koszarawa 1–2, Żylica 1–2, Skawa 1–3 (SK-1), trzy odcinki Skawy w SK-3, Skawica 1–3, Młynówka
  Czaniecka i inne.
- Na każdym odcinku aplikacja sprawdza:
  - **metody** – np. na Sole 1 i 2 tylko mucha, na Sole 3 też grunt i spławik, na Sole 4 także spinning;
  - **zakaz wędkowania 1.09–31.01** (Ujsoła, Janoszka, Żabnica, Leśnianka, Żylica, Łękawka, Bystrzanka…);
  - **zakaz połowu lipienia 1.12–31.05** (Łękawka, dopływy Tresnej, Soła poniżej Czańca, Skawa 2 i 3);
  - **zakazy zabierania** – np. pstrąg potokowy na Sole 2 i 3, łososiowate i lipień poniżej zapory w Porąbce,
    na Wielkiej Puszczy i Skawicy 2; głowacica na Skawie w Witanowicach;
  - **no kill** – Skawa od Ponikiewki do Witanowic, Ponikiewka, Choczenka;
  - **sezonowe zakazy metod** – spinning poniżej zapory w Porąbce od 1.02, zakaz spinningu na Skawie 1
    od 1.09 do 31.01, grunt i spławik na Skawie 3 od 16.05;
  - **całkowite zakazy** – tarlisko w Żywcu, Młynówki, Moszczanka, Soła Porąbka–Czaniec (ujęcie wody),
    Skawica w rezerwacie, nie wymienione dopływy Skawy.
- „SO-1 Soła – obwód 1” zostaje jako pozycja „odcinek nieznany, zasady wspólne”. Ma tylko zakaz zabierania
  lipienia, świnki, brzany i klenia, który obowiązuje na odcinkach 1–4 Soły, na Koszarawie i Ujsole.

### Zmiany w kodzie (krok po kroku)
1. **okregi-pzw.js** – dwa nowe pomocniki (przed `OKREGI_PZW`):
   - `gorskaBielsko(lowisko, opcje)` buduje odcinek górski. W `opcje.metody` podajesz, co wolno oprócz muchy:
     `'spinning'` i/lub `'grunt'`. Pomocnik bierze listę wszystkich metod aplikacji (`WSZYSTKIE_METODY`),
     usuwa z niej dozwolone, a dla reszty robi zakaz na cały rok (`zakazMetod`). „Grunt” oznacza u nas
     spławik i feeder. Karpiowanie zostaje zakazane, bo informator pozwala tylko na przynęty roślinne.
     Opcje `jesien` i `lipienWiosna` dopisują zakazy w okresie. Zakaz bez pola `metoda` dotyczy każdej metody,
     a z polem `gatunki: ['Lipień']` – tylko lipienia. Każda opcja dodaje też opis do zielonej ramki;
   - `zakazWedkowania(lowisko, powod)` – woda z całkowitym zakazem przez cały rok;
   - stałe `LOSOSIOWATE` i `SOLA_BEZ_ZABIERANIA`, żeby nie przepisywać tych samych list gatunków.
2. **okregi-pzw.js** – lista `OKREGI_PZW.bielsko.lowiska` przepisana według informatora.
   **Stare oznaczenia (`id`) zostały**: 'SO-1', 'Soła 4', 'So-4', 'Żylica' i te z wersji 28. Zapisane łowiska
   dalej wskazują właściwą wodę. „Żylica” to teraz odcinek 2 (Buczkowice – Tresna), bo jej dawne zasady
   (lipień, haki bez zadziorów) pasują właśnie do niego.
3. **sw.js** – WERSJA 'v26'.

Baza danych się nie zmieniła.

### Częściowo gotowe
- Aplikacja nie ma metody „mucha”, więc „tylko mucha” oznacza ostrzeżenie przy każdej metodzie z listy.
- Haki bez zadziorów, limit pstrąga 2/4/20 i zakaz 150 m poniżej zapory w Porąbce (1.10–31.01) są tylko
  opisem w ramce. Aplikacja nie może ich sprawdzić sama.
- Potok Cicha i Kocierzanka nie są wymienione w informatorze. Opisałem, które zasady prawdopodobnie obowiązują.

### Planowane
- Zasady na 2027 rok, gdy okręg wyda nowy informator i regulamin.

## Wersja 30 – łowisko PZW albo komercyjne w formularzu połowu

### Co doszło (gotowe)
- Formularz połowu ma ten sam wybór co Wyprawy: **„Gdzie łowisz?”** → okręg PZW → woda z listy,
  albo łowisko komercyjne z listy lub z nową nazwą.
- Łowisko nadal nie jest obowiązkowe. Pierwsza pozycja listy to „– bez łowiska –”.
- Ostrzeżenia o przepisach (wymiar, zakaz, okres ochronny) uwzględniają wybraną wodę **od razu po wyborze**,
  jeszcze przed zapisem połowu.
- Woda z wykazu i nowa nazwa same dopisują się do zakładki Łowiska przy zapisie połowu.
- Po zapisie rodzaj, okręg i woda zostają wybrane, żeby nie ustawiać ich przy każdej rybie.
- Gdy trwa wyprawa, formularz połowu sam ustawia jej łowisko (razem z rodzajem i okręgiem).

### Zmiany w kodzie (krok po kroku)
1. **wybor-lowiska.js (nowy plik)** – kod wyboru łowiska, który w wersji 27 był w wyprawy.js.
   Przeniosłem go, bo teraz potrzebują go dwa formularze, a dwie kopie trzeba by poprawiać dwa razy.
   - `utworzWyborLowiska()` to „fabryka”: dostaje początek nazw pól (`'polow'` albo `'wyprawa'`)
     i zwraca obiekt, który obsługuje wybór tylko w tym formularzu.
   - `odswiez()` buduje listę, `ustaw()` zaznacza podane łowisko, `zapiszLowisko()` zamienia wybór
     na łowisko z numerem w bazie (a nowe dodaje).
   - `podglad()` mówi, co jest wybrane, **bez zapisywania**. Z tego korzystają ostrzeżenia.
2. **app.js** – przy zapisie połowu najpierw sprawdzane są pola, potem powstaje łowisko, a na końcu połów.
   Dzięki temu błąd w formularzu nie zostawia w bazie niepotrzebnego łowiska. Edycja połowu ustawia też
   rodzaj i okręg.
3. **atlas.js** – ostrzeżenia biorą dane wybranej wody z `podglad()`, bo woda z wykazu nie ma jeszcze numeru.
4. **lowiska.js** – `odswiezWyborLowiska()` wywołuje teraz wspólny kod zamiast budować własną listę.
5. **wyprawy.js** – używa wspólnego kodu. Działanie Wypraw się nie zmieniło.
6. **index.html** – nowe pola w formularzu połowu i wczytanie nowego pliku.
7. **sw.js** – WERSJA 'v27' i nowy plik na liście do działania offline.

Baza danych się nie zmieniła. Zapisane połowy, wyprawy i łowiska zostają takie, jakie były.

### Skąd bierze się GPS nowego łowiska
Z wykazu, jeśli woda ma tam położenie. Jeśli nie ma – z telefonu, gdy zaznaczone jest „Jestem nad wodą”.
W pozostałych przypadkach trzeba go uzupełnić w zakładce Łowiska.

### Częściowo gotowe
- Przy „– bez łowiska –” obowiązują zasady okręgu wybranego w Atlasie, a nie okręgu z formularza połowu.

## Wersja 31 – pytanie o wyprawę po zapisie połowu

### Co doszło (gotowe)
- Zapisujesz połów z łowiskiem, a nie pasuje on do żadnej wyprawy? Pod formularzem pojawia się pytanie.
- **Jesteś nad wodą** (zaznaczone „Jestem nad wodą”, połów z ostatnich 12 godzin): „Rozpocząć wyprawę?”.
  Koniec zostaw pusty, a wyprawa będzie trwała, dopóki jej nie zakończysz.
- **Połów po fakcie albo trwa już inna wyprawa**: „Dodać wyprawę?”. Trzeba podać też koniec,
  bo naraz może trwać tylko jedna wyprawa.
- Godzina rozpoczęcia jest podpowiedziana z najwcześniejszego połowu bez wyprawy z tego dnia i łowiska.
  **Popraw ją na prawdziwą**, bo statystyki liczą ryby na godzinę wyprawy.
- Do nowej wyprawy trafiają też wcześniejsze pasujące połowy, nie tylko ostatni.
- „Nie teraz” wyłącza pytanie dla tego łowiska i dnia, aż zamkniesz aplikację.
- Pytania nie ma przy połowie bez łowiska ani po edycji połowu.

### Zmiany w kodzie (krok po kroku)
1. **index.html** – mały formularz `pytanie-wyprawa` pod formularzem połowu, na starcie ukryty.
2. **wyprawy.js**:
   - `dodajWyprawe()` – zapis wyprawy wydzielony z formularza wyprawy. Używają go teraz dwa miejsca,
     więc obie wyprawy zapisują się tak samo;
   - `zapytajOWyprawe()` sprawdza, czy pytać, i ustawia treść pytania;
   - przy zapisie aplikacja pilnuje, żeby rozpoczęcie nie było później niż połów, a koniec wcześniej.
     Inaczej połów nie trafiłby do tej wyprawy;
   - „Nie teraz” zapamiętuje łowisko i dzień w `Set`, czyli zbiorze bez powtórzeń.
3. **app.js** – po zapisie nowego połowu wywołuje `zapytajOWyprawe()`. Edycja i usunięcie połowu chowają pytanie.
4. **style.css** – wygląd zielonej ramki.
5. **sw.js** – WERSJA 'v28'.

Baza danych się nie zmieniła.
