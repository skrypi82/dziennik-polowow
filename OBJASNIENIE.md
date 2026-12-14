# Ekran „Dodaj połów” – objaśnienie kodu (wersja 4)

## Status funkcji

| Funkcja | Status |
| --- | --- |
| Formularz: gatunek, waga, długość, metoda, przynęta, łowisko, data i godzina, wypuszczona, notatka | ✅ gotowe |
| Sprawdzanie pól z polskimi komunikatami | ✅ gotowe |
| Zapis w telefonie (IndexedDB), dane zostają po zamknięciu | ✅ gotowe |
| Lista zapisanych połowów (najnowsze na górze) | ✅ gotowe |
| Łowisko | 🟡 częściowo: zwykły tekst, bez listy łowisk i GPS |
| Powiązanie połowu z wyprawą | 🟡 częściowo: pole `wyprawaId` jest w danych, ale zawsze puste |
| Pola zależne od metody (4 metody, z podpowiedziami) | ✅ gotowe (wersja 2) |
| Głębokość w miejscu połowu (wspólna dla wszystkich metod) | ✅ gotowe (wersja 2) |
| Zdjęcie (zmniejszane do ok. 250 KB) | ⏳ planowane |
| Edycja i usuwanie połowu | ⏳ planowane |
| Ukrycie pola „Przynęta” przy karpiowaniu i spinningu | ✅ gotowe (wersja 3) |
| GPS telefonu przy zapisie połowu | ✅ gotowe (wersja 3) |
| Pogoda z Open-Meteo: temperatura, ciśnienie i tendencja 3 h, wiatr, zachmurzenie, opady | ✅ gotowe (wersja 3, sprawdzone przez Przemka z prawdziwym serwisem) |
| Uzupełnianie pogody po powrocie zasięgu | ✅ gotowe (wersja 3), działa przy otwartej aplikacji |
| Faza księżyca (liczona w telefonie) | ✅ gotowe (wersja 3) |
| Połów dodany w domu: współrzędne z listy łowisk | ⏳ planowane (razem z listą łowisk) |
| Praca offline i instalacja na ekranie telefonu (PWA) | 🟡 częściowo: kod gotowy i przetestowany u mnie, zadziała u Ciebie dopiero pod adresem https (GitHub Pages) |
| Publikacja na GitHub Pages | ⏳ planowane (krok 2) |
| Eksport i import kopii zapasowej | ⏳ planowane (krok 3) |
| Lista łowisk z GPS i wyprawy bez ryby | ⏳ planowane (krok 4) |

## Jak uruchomić

Otwórz `index.html` dwuklikiem w Chrome na komputerze. Nic nie trzeba instalować.
Dane zapisują się w przeglądarce, w której otworzysz plik.

## Jak pliki ze sobą współpracują

```
index.html  ── wczytuje ──►  style.css   (wygląd)
            ── wczytuje ──►  db.js       (baza: zapisz / odczytaj)
            ── wczytuje ──►  metody.js   (lista pól dla każdej metody)
            ── wczytuje ──►  pogoda.js   (GPS, pogoda, faza księżyca)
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
