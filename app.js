// =====================================================================
// app.js – logika ekranu "Dodaj połów"
// =====================================================================
// Korzysta z funkcji zapiszPolow() i pobierzPolowy() z pliku db.js.
// =====================================================================

// Nazwy metod do wyświetlania na liście (w bazie trzymamy krótkie klucze).
const NAZWY_METOD = {
  karpiowanie: 'Karpiowanie',
  feeder: 'Feeder / method feeder',
  spinning: 'Spinning',
  splawik: 'Spławik / grunt',
};

// Uchwyty do elementów strony (szukamy ich po atrybucie id z index.html).
const formularz = document.getElementById('formularz-polowu');
const poleDataGodzina = document.getElementById('data-godzina');
const komunikat = document.getElementById('komunikat');
const listaPolowow = document.getElementById('lista-polowow');
const kontenerPolMetody = document.getElementById('pola-metody');
const blokPrzyneta = document.getElementById('blok-przyneta');

// ---------------------------------------------------------------------
// Pomocnicze funkcje
// ---------------------------------------------------------------------

// Zwraca bieżącą datę i godzinę w formacie, którego wymaga pole
// datetime-local: "RRRR-MM-DDTGG:MM", w czasie lokalnym telefonu.
function terazLokalnie() {
  const d = new Date();
  // padStart(2, '0') dopisuje zero z przodu: 7 -> "07"
  const dwa = (liczba) => String(liczba).padStart(2, '0');
  return `${d.getFullYear()}-${dwa(d.getMonth() + 1)}-${dwa(d.getDate())}` +
         `T${dwa(d.getHours())}:${dwa(d.getMinutes())}`;
}

// Zamienia tekst z pola liczbowego na liczbę.
// Akceptuje polski przecinek: "2,35" -> 2.35.
// Puste pole -> null (czyli "nie podano"). Błędny tekst -> NaN ("nie liczba").
function naLiczbe(tekst) {
  const oczyszczony = tekst.trim().replace(',', '.');
  if (oczyszczony === '') return null;
  return Number(oczyszczony);
}

// Formatuje liczbę po polsku, z przecinkiem: 2.35 -> "2,35".
function poPolsku(liczba) {
  return liczba.toLocaleString('pl-PL');
}

function pokazKomunikat(tekst, czySukces) {
  komunikat.textContent = tekst;
  komunikat.className = czySukces ? 'sukces' : 'blad-tekst';
}

// ---------------------------------------------------------------------
// Pola zależne od metody (lista pól jest w metody.js)
// ---------------------------------------------------------------------

// Rysuje pola dla wybranej metody. "wartosci" pozwala od razu je wypełnić
// (używamy tego po zapisie, żeby zestaw nie znikał z formularza).
function narysujPolaMetody(metoda, wartosci = {}) {
  kontenerPolMetody.innerHTML = ''; // usuwamy pola poprzedniej metody

  // Ogólne pole „Przynęta”: ukrywamy je przy metodach z własnymi polami przynęty.
  // Atrybut hidden chowa element. Przy ukryciu czyścimy też wpisany tekst,
  // żeby do bazy nie trafiła niewidoczna, zapomniana wartość.
  const ukryj = METODY_Z_WLASNA_PRZYNETA.includes(metoda);
  blokPrzyneta.hidden = ukryj;
  if (ukryj) formularz.przyneta.value = '';

  const pola = POLA_METOD[metoda];
  if (!pola) return; // nie wybrano metody: nic nie rysujemy

  for (const pole of pola) {
    const id = `metoda-${pole.klucz}`; // np. "metoda-kulkaMm"

    const label = document.createElement('label');
    label.htmlFor = id;
    label.textContent = pole.jednostka ? `${pole.etykieta} (${pole.jednostka})` : pole.etykieta;

    const input = document.createElement('input');
    input.id = id;
    input.type = 'text';
    input.autocomplete = 'off';
    if (pole.podpowiedz) input.placeholder = pole.podpowiedz;
    if (pole.typ === 'liczba') input.inputMode = 'decimal';

    // Podpowiedzi (np. typy przynęt) – ten sam mechanizm <datalist> co przy gatunku.
    if (pole.lista) {
      const datalist = document.createElement('datalist');
      datalist.id = `${id}-lista`;
      for (const wartosc of pole.lista) {
        const opcja = document.createElement('option');
        opcja.value = wartosc;
        datalist.append(opcja);
      }
      input.setAttribute('list', datalist.id);
      kontenerPolMetody.append(datalist);
    }

    // Przywracamy wartość, jeśli ją podano (liczby z powrotem z przecinkiem).
    const wartosc = wartosci[pole.klucz];
    if (wartosc !== undefined) {
      input.value = typeof wartosc === 'number' ? poPolsku(wartosc) : wartosc;
    }

    kontenerPolMetody.append(label, input);
  }
}

// Odczytuje pola metody z formularza. Zwraca obiekt tylko z wypełnionymi
// polami, np. { zestaw: "włosowy", kulkaMm: 20 }. Puste pola pomijamy,
// żeby nie zaśmiecać bazy.
function zbierzPolaMetody(metoda) {
  const wynik = {};
  for (const pole of POLA_METOD[metoda] || []) {
    const tekst = document.getElementById(`metoda-${pole.klucz}`).value.trim();
    if (tekst === '') continue; // pole puste – pomijamy
    wynik[pole.klucz] = pole.typ === 'liczba' ? naLiczbe(tekst) : tekst;
  }
  return wynik;
}

// Zmiana metody w liście = narysuj od nowa pola tej metody.
formularz.metoda.addEventListener('change', () => {
  narysujPolaMetody(formularz.metoda.value);
});

// ---------------------------------------------------------------------
// Sprawdzanie pól (walidacja)
// ---------------------------------------------------------------------
// Zwraca listę błędów. Pusta lista = wszystko w porządku.
function sprawdzPola(dane) {
  const bledy = [];

  // Najpierw zdejmujemy czerwone ramki z poprzedniej próby.
  formularz.querySelectorAll('.blad').forEach((pole) => pole.classList.remove('blad'));

  function blad(idPola, tekst) {
    document.getElementById(idPola).classList.add('blad');
    bledy.push(tekst);
  }

  if (dane.gatunek === '') blad('gatunek', 'Podaj gatunek.');
  if (dane.metoda === '') blad('metoda', 'Wybierz metodę.');
  if (dane.dataGodzina === '') blad('data-godzina', 'Podaj datę i godzinę.');

  // Waga i długość są opcjonalne: puste pole (null) jest w porządku.
  // Sprawdzamy je tylko wtedy, gdy coś wpisano.
  // Number.isNaN sprawdza, czy wpisano coś, co nie jest liczbą (np. "abc").
  if (dane.wagaKg !== null && (Number.isNaN(dane.wagaKg) || dane.wagaKg <= 0)) {
    blad('waga', 'Waga musi być liczbą większą od zera, np. 2,35.');
  }
  if (dane.dlugoscCm !== null && (Number.isNaN(dane.dlugoscCm) || dane.dlugoscCm <= 0)) {
    blad('dlugosc', 'Długość musi być liczbą większą od zera, np. 54.');
  }
  if (dane.glebokoscM !== null && (Number.isNaN(dane.glebokoscM) || dane.glebokoscM <= 0)) {
    blad('glebokosc', 'Głębokość musi być liczbą większą od zera, np. 3.');
  }

  // Pola liczbowe metody. W dane.polaMetody są tylko pola wypełnione,
  // więc nie trzeba sprawdzać, czy są puste.
  for (const pole of POLA_METOD[dane.metoda] || []) {
    const wartosc = dane.polaMetody[pole.klucz];
    if (pole.typ === 'liczba' && wartosc !== undefined && (Number.isNaN(wartosc) || wartosc <= 0)) {
      blad(`metoda-${pole.klucz}`, `${pole.etykieta}: wpisz liczbę większą od zera.`);
    }
  }

  return bledy;
}

// ---------------------------------------------------------------------
// Wyświetlanie listy połowów
// ---------------------------------------------------------------------
async function odswiezListe() {
  const polowy = await pobierzPolowy();
  listaPolowow.innerHTML = ''; // czyścimy starą listę

  if (polowy.length === 0) {
    listaPolowow.innerHTML = '<li>Brak zapisanych połowów.</li>';
    return;
  }

  for (const polow of polowy) {
    const li = document.createElement('li');

    // Tytuł: "Karp – 8,4 kg, 72 cm"
    const miary = [];
    if (polow.wagaKg !== null) miary.push(`${poPolsku(polow.wagaKg)} kg`);
    if (polow.dlugoscCm !== null) miary.push(`${poPolsku(polow.dlugoscCm)} cm`);
    const tytul = polow.gatunek + (miary.length ? ` – ${miary.join(', ')}` : '');

    // Szczegóły: data, metoda, przynęta, łowisko, wypuszczona
    const data = new Date(polow.dataGodzina).toLocaleString('pl-PL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const szczegoly = [data, NAZWY_METOD[polow.metoda]];
    if (polow.przyneta) szczegoly.push(polow.przyneta);
    if (polow.lowisko) szczegoly.push(polow.lowisko);
    // "!= null" łapie i null, i undefined (stare połowy nie mają tego pola).
    if (polow.glebokoscM != null) szczegoly.push(`głęb. ${poPolsku(polow.glebokoscM)} m`);
    if (polow.wypuszczona) szczegoly.push('wypuszczona');

    // textContent (a nie innerHTML) dla tekstu od użytkownika: przeglądarka
    // pokaże go dosłownie, więc znaki typu "<" nie popsują strony.
    const elTytul = document.createElement('div');
    elTytul.className = 'polow-tytul';
    elTytul.textContent = tytul;

    const elSzczegoly = document.createElement('div');
    elSzczegoly.className = 'polow-szczegoly';
    elSzczegoly.textContent = szczegoly.join(' · ');

    li.append(elTytul, elSzczegoly);

    // Pola metody, np. "Zestaw: włosowy · Kulka – rozmiar: 20 mm".
    // "|| {}" – połowy zapisane przed dodaniem pól metody nie mają tego obiektu.
    const polaMetody = polow.polaMetody || {};
    const opisyPol = [];
    for (const pole of POLA_METOD[polow.metoda] || []) {
      const wartosc = polaMetody[pole.klucz];
      if (wartosc === undefined) continue;
      const tekst = typeof wartosc === 'number' ? poPolsku(wartosc) : wartosc;
      opisyPol.push(`${pole.etykieta}: ${tekst}${pole.jednostka ? ' ' + pole.jednostka : ''}`);
    }
    if (opisyPol.length > 0) {
      const elMetoda = document.createElement('div');
      elMetoda.className = 'polow-szczegoly';
      elMetoda.textContent = opisyPol.join(' · ');
      li.append(elMetoda);
    }

    // Pogoda, księżyc i GPS – osobne linijki pod szczegółami połowu.
    for (const tekst of opisWarunkow(polow)) {
      const el = document.createElement('div');
      el.className = 'polow-szczegoly';
      el.textContent = tekst;
      li.append(el);
    }

    if (polow.notatka) {
      const elNotatka = document.createElement('div');
      elNotatka.className = 'polow-szczegoly';
      elNotatka.textContent = `Notatka: ${polow.notatka}`;
      li.append(elNotatka);
    }

    listaPolowow.append(li);
  }
}

// Buduje opis warunków dla listy. Zwraca tablicę linijek tekstu.
function opisWarunkow(polow) {
  const linijki = [];
  const w = polow.warunki;

  if (w) {
    const czesci = [`${poPolsku(w.temperaturaC)}°C`];
    let cisnienie = `${w.cisnienieHpa} hPa`;
    if (w.cisnienieTendencja) {
      // Znak "+" dopisujemy sami; minus liczba ujemna ma już swój.
      const znak = w.cisnienieZmiana3h > 0 ? '+' : '';
      cisnienie += `, ${w.cisnienieTendencja} (${znak}${poPolsku(w.cisnienieZmiana3h)} w 3 h)`;
    }
    czesci.push(cisnienie);
    czesci.push(`wiatr ${w.wiatrKmh} km/h, ${nazwaWiatru(w.wiatrKierunekStopnie)}`);
    czesci.push(`zachmurzenie ${w.zachmurzenieProc}%`);
    czesci.push(`opady ${poPolsku(w.opadyMm)} mm`);
    linijki.push(`Pogoda: ${czesci.join(' · ')}`);
  } else if (polow.gps) {
    linijki.push('Pogoda: czeka na internet, uzupełni się automatycznie');
  } else {
    linijki.push('Pogoda: brak położenia GPS');
  }

  // Księżyc: połowy sprzed tej wersji nie mają go zapisanego, więc liczymy na bieżąco.
  const k = polow.ksiezyc || obliczFazeKsiezyca(polow.dataGodzina);
  linijki.push(`Księżyc: ${k.nazwa} (oświetlenie ${k.oswietlenieProc}%)`);

  if (polow.gps) {
    linijki.push(`GPS: ${polow.gps.lat}, ${polow.gps.lon} (±${polow.gps.dokladnoscM} m)`);
  }
  return linijki;
}

// ---------------------------------------------------------------------
// Uzupełnianie pogody
// ---------------------------------------------------------------------
// Przegląda połowy, które mają GPS, ale nie mają jeszcze pogody (np. zapisane
// bez zasięgu), i próbuje ją pobrać. Uruchamia się:
//   - po każdym zapisie połowu,
//   - przy otwarciu aplikacji,
//   - gdy telefon odzyska internet (zdarzenie "online").

let trwaUzupelnianie = false; // blokada, żeby nie uruchomić tego dwa razy naraz

async function uzupelnijBrakujacaPogode() {
  // navigator.onLine = false oznacza na pewno brak sieci – nie ma sensu próbować.
  if (trwaUzupelnianie || !navigator.onLine) return;
  trwaUzupelnianie = true;

  try {
    const polowy = await pobierzPolowy();
    const teraz = new Date();
    let cosZmieniono = false;

    for (const polow of polowy) {
      if (!polow.gps || polow.warunki) continue;          // brak GPS albo pogoda już jest
      if (new Date(polow.dataGodzina) > teraz) continue;  // godzina z przyszłości – danych jeszcze nie ma

      try {
        polow.warunki = await pobierzWarunki(polow.gps, polow.dataGodzina);
        await aktualizujPolow(polow);
        cosZmieniono = true;
      } catch (blad) {
        // Nie przerywamy pętli: jeden nieudany połów nie blokuje pozostałych.
        console.warn(`Nie udało się pobrać pogody dla połowu nr ${polow.id}:`, blad);
      }
    }

    if (cosZmieniono) await odswiezListe();
  } finally {
    // "finally" wykona się zawsze, także po błędzie – blokada zawsze zostanie zdjęta.
    trwaUzupelnianie = false;
  }
}

window.addEventListener('online', uzupelnijBrakujacaPogode);

// ---------------------------------------------------------------------
// Zapis po kliknięciu "Zapisz połów"
// ---------------------------------------------------------------------
formularz.addEventListener('submit', async (zdarzenie) => {
  // Domyślnie formularz przeładowałby stronę. Blokujemy to,
  // bo zapis robimy sami w JavaScripcie.
  zdarzenie.preventDefault();

  // Zbieramy dane z pól w jeden obiekt. Ten obiekt trafi do bazy.
  const dane = {
    gatunek: formularz.gatunek.value.trim(),
    wagaKg: naLiczbe(formularz.waga.value),
    dlugoscCm: naLiczbe(formularz.dlugosc.value),
    metoda: formularz.metoda.value,
    przyneta: formularz.przyneta.value.trim(),
    lowisko: formularz.lowisko.value.trim(),
    glebokoscM: naLiczbe(formularz.glebokosc.value),
    // Pola zależne od metody, zebrane w jeden obiekt.
    polaMetody: zbierzPolaMetody(formularz.metoda.value),
    dataGodzina: formularz.dataGodzina.value,
    wypuszczona: formularz.wypuszczona.checked,
    notatka: formularz.notatka.value.trim(),
    // Miejsce na powiązanie z wyprawą – na razie puste (funkcja planowana).
    wyprawaId: null,
    // Kiedy rekord powstał (przyda się przy eksporcie i synchronizacji).
    utworzono: new Date().toISOString(),
    // Faza księżyca – liczona od razu, nie wymaga internetu.
    ksiezyc: formularz.dataGodzina.value ? obliczFazeKsiezyca(formularz.dataGodzina.value) : null,
    // GPS i pogoda uzupełniają się niżej (lub później, gdy wróci internet).
    gps: null,
    warunki: null,
  };

  const bledy = sprawdzPola(dane);
  if (bledy.length > 0) {
    pokazKomunikat(bledy.join(' '), false);
    return; // przerywamy, nic nie zapisujemy
  }

  // Położenie GPS – tylko gdy zaznaczono „Jestem nad wodą”.
  // Brak GPS nie blokuje zapisu: połów zapisze się bez pogody.
  let uwaga = '';
  if (formularz.zapiszGps.checked) {
    pokazKomunikat('Pobieram położenie GPS…', true);
    try {
      dane.gps = await pobierzPolozenie();
    } catch (blad) {
      console.warn('Brak położenia GPS:', blad);
      uwaga = ' Nie udało się pobrać położenia GPS, więc pogoda nie zostanie dopisana.';
    }
  }

  try {
    await zapiszPolow(dane);
    pokazKomunikat(`Zapisano: ${dane.gatunek}.${uwaga}`, uwaga === '');

    // Czyścimy formularz, ale zostawiamy metodę, łowisko i zestaw (pola metody),
    // bo na jednej wyprawie zwykle się nie zmieniają.
    // Wyjątek: czas od wywózki do brania jest inny przy każdej rybie.
    const metoda = formularz.metoda.value;
    const lowisko = formularz.lowisko.value;
    const { czasDoBraniaMin, ...zostawionePolaMetody } = dane.polaMetody;
    formularz.reset();
    formularz.metoda.value = metoda;
    formularz.lowisko.value = lowisko;
    narysujPolaMetody(metoda, zostawionePolaMetody);
    poleDataGodzina.value = terazLokalnie();

    await odswiezListe();

    // Pogodę pobieramy PO zapisie i bez "await": połów jest już bezpieczny w bazie,
    // a pogoda dopisze się w tle (albo później, gdy wróci internet).
    uzupelnijBrakujacaPogode();
  } catch (blad) {
    // Szukamy przyczyny, nie ukrywamy jej: pełny błąd trafia do konsoli.
    console.error('Błąd zapisu połowu:', blad);
    pokazKomunikat('Nie udało się zapisać połowu. Spróbuj ponownie.', false);
  }
});

// ---------------------------------------------------------------------
// Start ekranu
// ---------------------------------------------------------------------
poleDataGodzina.value = terazLokalnie(); // podpowiadamy aktualną godzinę
// Rejestracja Service Workera (sw.js), który pozwala działać bez internetu.
// Działa tylko na stronie z adresem http(s), np. po publikacji na GitHub Pages.
// Przy pliku otwartym z dysku (adres "file://") przeglądarka na to nie pozwala,
// więc wtedy po prostu pomijamy ten krok – reszta aplikacji działa normalnie.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch((blad) => {
    console.error('Nie udało się zarejestrować Service Workera:', blad);
  });
}

odswiezListe()
  .then(uzupelnijBrakujacaPogode) // przy otwarciu dopisz pogodę, której brakuje
  .catch((blad) => {
    console.error('Błąd odczytu połowów:', blad);
    pokazKomunikat('Nie udało się wczytać zapisanych połowów.', false);
  });
