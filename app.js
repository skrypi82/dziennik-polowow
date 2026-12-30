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
// Tymczasowe adresy miniatur zdjęć (patrz odswiezListe).
let adresyMiniatur = [];

async function odswiezListe() {
  const polowy = await pobierzPolowy();
  // Słownik łowisk: numer -> łowisko. Pozwala szybko znaleźć łowisko połowu.
  const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));
  listaPolowow.innerHTML = ''; // czyścimy starą listę

  // Zwalniamy tymczasowe adresy miniatur z poprzedniego rysowania listy,
  // żeby zdjęcia nie zajmowały niepotrzebnie pamięci.
  adresyMiniatur.forEach((adres) => URL.revokeObjectURL(adres));
  adresyMiniatur = [];

  // Wersja 14: przyciski filtra gatunków nad listą (Wszystkie, Karp, Szczupak...).
  narysujFiltrGatunkow(polowy);

  if (polowy.length === 0) {
    listaPolowow.innerHTML = '<li class="lista-pusta">Brak zapisanych połowów.</li>';
    return;
  }

  for (const polow of polowy) {
    const li = document.createElement('li');
    li.className = 'karta-polowu';
    // Metoda i gatunek jako atrybuty: style.css nadaje po metodzie kolor,
    // a filtr gatunków (niżej) ukrywa karty po gatunku.
    li.dataset.metoda = polow.metoda;
    li.dataset.gatunek = kluczGatunku(polow.gatunek);

    // Wersja 14: wszystkie dotychczasowe szczegóły trafiają do bloku "wiecej",
    // widocznego dopiero po stuknięciu karty. Treść szczegółów się nie zmieniła.
    const wiecej = document.createElement('div');
    wiecej.className = 'polow-wiecej';

    // Tytuł: "Karp – 8,4 kg, 72 cm"
    // "!= null" pomija i null, i brak pola (undefined) – np. w połowie z importu.
    const miary = [];
    if (polow.wagaKg != null) miary.push(`${poPolsku(polow.wagaKg)} kg`);
    if (polow.dlugoscCm != null) miary.push(`${poPolsku(polow.dlugoscCm)} cm`);
    const tytul = polow.gatunek + (miary.length ? ` – ${miary.join(', ')}` : '');

    // Szczegóły: data, metoda, przynęta, łowisko, wypuszczona
    const data = new Date(polow.dataGodzina).toLocaleString('pl-PL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const szczegoly = [data, NAZWY_METOD[polow.metoda]];
    if (polow.przyneta) szczegoly.push(polow.przyneta);
    // Nazwa łowiska: aktualna z listy łowisk, a gdy jej brak – zapisana przy połowie.
    const lowisko = mapaLowisk.get(polow.lowiskoId);
    const nazwaLowiska = lowisko ? lowisko.nazwa : polow.lowisko;
    if (nazwaLowiska) szczegoly.push(nazwaLowiska);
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

    wiecej.append(elTytul, elSzczegoly);

    // Zdjęcie (krok 5) jest teraz na górze karty – rysuje je naglowekKarty() niżej.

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
      wiecej.append(elMetoda);
    }

    // Pogoda, księżyc i GPS – osobne linijki pod szczegółami połowu.
    for (const tekst of opisWarunkow(polow, lowisko)) {
      const el = document.createElement('div');
      el.className = 'polow-szczegoly';
      el.textContent = tekst;
      wiecej.append(el);
    }

    if (polow.notatka) {
      const elNotatka = document.createElement('div');
      elNotatka.className = 'polow-szczegoly';
      elNotatka.textContent = `Notatka: ${polow.notatka}`;
      wiecej.append(elNotatka);
    }

    // Przyciski "Edytuj" i "Usuń" (edycja połowu).
    const przyciski = document.createElement('div');
    przyciski.className = 'male-przyciski';
    const edytuj = document.createElement('button');
    edytuj.type = 'button';
    edytuj.className = 'przycisk-drugorzedny';
    edytuj.textContent = 'Edytuj';
    edytuj.addEventListener('click', () => rozpocznijEdycjePolowu(polow));
    const usun = document.createElement('button');
    usun.type = 'button';
    usun.className = 'przycisk-usun';
    usun.textContent = 'Usuń';
    usun.addEventListener('click', () => usunPolow(polow));
    przyciski.append(edytuj, usun);
    wiecej.append(przyciski);

    // Góra karty: zdjęcie (albo obrazek gatunku), metoda, gatunek, miara, łowisko i data.
    li.append(naglowekKarty(polow, nazwaLowiska), wiecej);

    // Stuknięcie karty rozwija ją na całą szerokość i pokazuje szczegóły.
    // Stuknięcie przycisku (Edytuj/Usuń) nie zwija karty – stąd sprawdzenie closest('button').
    li.addEventListener('click', (zdarzenie) => {
      if (zdarzenie.target.closest('button')) return;
      li.classList.toggle('rozwiniete');
    });

    listaPolowow.append(li);
  }
  zastosujFiltrGatunku();
}

// ---------------------------------------------------------------------
// Karty połowów i filtr gatunków (wersja 14)
// ---------------------------------------------------------------------

// Krótkie nazwy metod na plakietce w rogu zdjęcia.
const KROTKIE_NAZWY_METOD = {
  karpiowanie: 'Karpiowanie',
  feeder: 'Feeder',
  spinning: 'Spinning',
  splawik: 'Spławik',
};

// Obrazki gatunków (folder grafika/) dla połowów bez własnego zdjęcia.
// Klucz to nazwa gatunku małymi literami i bez polskich znaków (kluczGatunku).
// Wersja 17: usunięte błędne „lin” (to była płoć) i „amur” (to był karp).
// Gatunki spoza tej listy biorą prawdziwe zdjęcie z atlasu (obrazekGatunku niżej).
const OBRAZKI_GATUNKOW = {
  karp: 'grafika/ryba-karp.jpg',
  szczupak: 'grafika/ryba-szczupak.jpg',
  leszcz: 'grafika/ryba-leszcz.jpg',
  okon: 'grafika/ryba-okon.jpg',
};

// Najpierw obrazek z projektu graficznego, potem zdjęcie z atlasu, inaczej null.
function obrazekGatunku(gatunek) {
  const zAtlasu = typeof zdjecieGatunku === 'function' ? zdjecieGatunku(gatunek) : null;
  return OBRAZKI_GATUNKOW[kluczGatunku(gatunek)] || (zAtlasu && zAtlasu.plik) || null;
}

// "Okoń " -> "okon": małe litery, bez spacji na brzegach i bez polskich znaków.
// normalize('NFD') rozkłada "ń" na "n" + kreskę, a replace usuwa same kreski.
// "ł" nie rozkłada się w ten sposób, więc zamieniamy je osobno.
function kluczGatunku(gatunek) {
  return gatunek.trim().toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Ikona ryby (ten sam rysunek co w dolnym pasku).
const IKONA_RYBY = '<svg class="ikona" viewBox="0 0 48 48" aria-hidden="true">' +
  '<path d="M6 24c6-9 16-12 26-8l10-6-3 14 3 14-10-6C22 32 12 33 6 24z"/>' +
  '<circle cx="14" cy="22" r="1.6"/></svg>';

function naglowekKarty(polow, nazwaLowiska) {
  const gora = document.createDocumentFragment(); // "pojemnik" na kilka elementów naraz

  // --- Obraz ---
  const obraz = document.createElement('div');
  obraz.className = 'karta-obraz';
  if (polow.zdjecie instanceof Blob) {
    // Własne zdjęcie z bazy – tymczasowy adres, zwalniany przy następnym rysowaniu listy.
    const adres = URL.createObjectURL(polow.zdjecie);
    adresyMiniatur.push(adres);
    const img = document.createElement('img');
    img.src = adres;
    img.alt = `Zdjęcie: ${polow.gatunek}`;
    img.className = 'miniatura';
    obraz.append(img);
  } else if (obrazekGatunku(polow.gatunek)) {
    obraz.style.backgroundImage = `url("${obrazekGatunku(polow.gatunek)}")`;
  } else {
    obraz.classList.add('bez-obrazka'); // inny gatunek: zielone tło z dużą ikoną ryby
  }
  const znaczek = document.createElement('span');
  znaczek.className = 'znaczek-metody';
  znaczek.textContent = KROTKIE_NAZWY_METOD[polow.metoda] || '';
  obraz.append(znaczek);
  obraz.insertAdjacentHTML('beforeend', IKONA_RYBY);

  // --- Tekst pod obrazem: "Karp 8,4 kg" i "Buków 007 · 14 gru, 5:40" ---
  const tekst = document.createElement('div');
  tekst.className = 'karta-tekst';
  const tytul = document.createElement('div');
  tytul.className = 'karta-tytul';
  tytul.textContent = polow.gatunek + ' ';
  // Na karcie jedna miara: waga, a gdy jej brak – długość. Obie są w szczegółach.
  let miara = '';
  if (polow.wagaKg != null) miara = `${poPolsku(polow.wagaKg)} kg`;
  else if (polow.dlugoscCm != null) miara = `${poPolsku(polow.dlugoscCm)} cm`;
  const elMiara = document.createElement('span');
  elMiara.className = 'karta-miara';
  elMiara.textContent = miara;
  tytul.append(elMiara);

  const data = new Date(polow.dataGodzina);
  const krotkaData = data.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' }) +
    ', ' + data.toLocaleTimeString('pl-PL', { hour: 'numeric', minute: '2-digit' });
  const podpis = document.createElement('div');
  podpis.className = 'karta-podpis';
  podpis.textContent = [nazwaLowiska, krotkaData].filter(Boolean).join(' · ');
  tekst.append(tytul, podpis);

  gora.append(obraz, tekst);
  return gora;
}

// Filtr gatunków: '' = wszystkie, albo klucz gatunku, np. 'karp'.
let filtrGatunku = '';
const kontenerFiltra = document.getElementById('filtr-gatunkow');

// Rysuje przyciski: "Wszystkie" + gatunki od najczęściej łowionego.
function narysujFiltrGatunkow(polowy) {
  const liczby = new Map(); // klucz -> { nazwa, ile }
  for (const p of polowy) {
    const klucz = kluczGatunku(p.gatunek);
    const wpis = liczby.get(klucz) || { nazwa: p.gatunek.trim(), ile: 0 };
    wpis.ile++;
    liczby.set(klucz, wpis);
  }
  // Jeśli wybrany gatunek zniknął (np. po usunięciu połowu) – wracamy do "Wszystkie".
  if (!liczby.has(filtrGatunku)) filtrGatunku = '';

  const posortowane = [...liczby.entries()].sort((a, b) => b[1].ile - a[1].ile);
  kontenerFiltra.innerHTML = '';
  kontenerFiltra.hidden = posortowane.length < 2; // przy jednym gatunku filtr jest zbędny
  for (const [klucz, nazwa] of [['', 'Wszystkie'], ...posortowane.map(([k, w]) => [k, w.nazwa])]) {
    const przycisk = document.createElement('button');
    przycisk.type = 'button';
    przycisk.textContent = nazwa;
    przycisk.classList.toggle('aktywny', klucz === filtrGatunku);
    przycisk.addEventListener('click', () => {
      filtrGatunku = klucz;
      kontenerFiltra.querySelectorAll('button').forEach((b) => b.classList.toggle('aktywny', b === przycisk));
      zastosujFiltrGatunku();
    });
    kontenerFiltra.append(przycisk);
  }
}

// Ukrywa karty innych gatunków (atrybut hidden), niczego nie usuwa z bazy.
function zastosujFiltrGatunku() {
  listaPolowow.querySelectorAll('.karta-polowu').forEach((li) => {
    li.hidden = filtrGatunku !== '' && li.dataset.gatunek !== filtrGatunku;
  });
}

// ---------------------------------------------------------------------
// Formularz połowu otwierany przyciskiem "+" (wersja 14)
// ---------------------------------------------------------------------
const sekcjaFormularzaPolowu = document.getElementById('sekcja-formularza-polowu');
const przyciskPlus = document.getElementById('przycisk-plus');

function otworzFormularzPolowu() {
  sekcjaFormularzaPolowu.hidden = false;
  przyciskPlus.classList.add('otwarty'); // "+" obraca się w "×"
  przyciskPlus.setAttribute('aria-label', 'Zamknij formularz');
  sekcjaFormularzaPolowu.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function zamknijFormularzPolowu() {
  sekcjaFormularzaPolowu.hidden = true;
  przyciskPlus.classList.remove('otwarty');
  przyciskPlus.setAttribute('aria-label', 'Dodaj połów');
}

przyciskPlus.addEventListener('click', () => {
  if (sekcjaFormularzaPolowu.hidden) otworzFormularzPolowu();
  else zamknijFormularzPolowu();
});


// Jedna linijka opisu pogody, np. "2°C · 1015 hPa, stabilne (+0,3 w 3 h) · wiatr ...".
// Wydzielona z opisWarunkow (krok 4b), bo tego samego opisu używają wyprawy.
function tekstPogody(w) {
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
  return czesci.join(' · ');
}

// Buduje opis warunków dla listy. Zwraca tablicę linijek tekstu.
// "lowisko" może być undefined (połów bez łowiska).
function opisWarunkow(polow, lowisko) {
  const linijki = [];

  if (polow.warunki) {
    linijki.push(`Pogoda: ${tekstPogody(polow.warunki)}`);
  } else if (polozenieDlaPogody(polow, lowisko)) {
    linijki.push('Pogoda: czeka na internet, uzupełni się automatycznie');
  } else {
    linijki.push('Pogoda: brak położenia GPS (dodaj GPS łowiska, a pogoda się dopisze)');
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

// Skąd wziąć położenie do pobrania pogody (krok 4a):
//   1. GPS telefonu zapisany przy połowie (najdokładniejszy),
//   2. a gdy go nie ma – GPS łowiska (np. połów dopisany w domu).
// Zwraca { lat, lon } albo null.
function polozenieDlaPogody(polow, lowisko) {
  if (polow.gps) return polow.gps;
  if (lowisko && lowisko.gps) return lowisko.gps;
  return null;
}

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
    const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));
    const teraz = new Date();
    let cosZmieniono = false;

    for (const polow of polowy) {
      const gps = polozenieDlaPogody(polow, mapaLowisk.get(polow.lowiskoId));
      if (!gps || polow.warunki) continue;                // brak położenia albo pogoda już jest
      if (new Date(polow.dataGodzina) > teraz) continue;  // godzina z przyszłości – danych jeszcze nie ma

      try {
        polow.warunki = await pobierzWarunki(gps, polow.dataGodzina);
        // Zapamiętujemy, skąd było położenie – przyda się przy ocenie dokładności.
        polow.warunki.zrodloPolozenia = polow.gps ? 'telefon' : 'łowisko';
        await aktualizujPolow(polow);
        cosZmieniono = true;
      } catch (blad) {
        // Nie przerywamy pętli: jeden nieudany połów nie blokuje pozostałych.
        console.warn(`Nie udało się pobrać pogody dla połowu nr ${polow.id}:`, blad);
      }
    }

    if (cosZmieniono) await odswiezListe();
    // Pogoda wypraw (z godziny rozpoczęcia) – wyprawy.js.
    if (await uzupelnijPogodeWypraw()) await odswiezWyprawy();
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
    // Łowisko: numer (lowiskoId) i – na wszelki wypadek – nazwa jako tekst.
    // Uzupełniają się niżej, po sprawdzeniu pól (wersja 30). null = „bez łowiska”.
    lowiskoId: null,
    lowisko: '',
    glebokoscM: naLiczbe(formularz.glebokosc.value),
    // Pola zależne od metody, zebrane w jeden obiekt.
    polaMetody: zbierzPolaMetody(formularz.metoda.value),
    dataGodzina: formularz.dataGodzina.value,
    wypuszczona: formularz.wypuszczona.checked,
    notatka: formularz.notatka.value.trim(),
    // Zmniejszone zdjęcie (Blob) albo null (zdjecia.js).
    zdjecie: pobierzWybraneZdjecie(),
    // Wyprawa ustala się niżej, przed zapisem (krok 4b).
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
  if (wyborLowiskaPolowu.brakNazwy()) bledy.push('Wpisz nazwę łowiska.');
  if (bledy.length > 0) {
    pokazKomunikat(bledy.join(' '), false);
    return; // przerywamy, nic nie zapisujemy
  }

  // Wersja 30: łowisko z listy (wybor-lowiska.js). Woda z wykazu okręgu albo nowa nazwa
  // dopisuje się przy okazji do zakładki Łowiska, bo połów wskazuje łowisko przez numer.
  let lowisko = null;
  let dodaneLowisko = false;
  try {
    const wynik = await wyborLowiskaPolowu.zapiszLowisko();
    if (wynik.blad) { pokazKomunikat(wynik.blad, false); return; }
    lowisko = wynik.lowisko;
    dodaneLowisko = wynik.dodane;
  } catch (blad) {
    console.error('Błąd zapisu łowiska połowu:', blad);
    pokazKomunikat('Nie udało się zapisać łowiska, więc połów też nie został zapisany.', false);
    return;
  }
  if (lowisko) {
    dane.lowiskoId = lowisko.id;
    dane.lowisko = lowisko.nazwa;
  }
  const dopisekLowiska = dodaneLowisko ? ` Dodano „${lowisko.nazwa}” do Twoich łowisk.` : '';

  // Edycja: zachowujemy numer, chwilę utworzenia i GPS telefonu ze starej wersji.
  // Pogodę zachowujemy, jeśli nie zmieniła się godzina, a przy połowie bez GPS
  // telefonu także łowisko (bo wtedy pogoda pochodzi z GPS łowiska).
  const stary = edytowanyPolow;
  if (stary) {
    dane.id = stary.id;
    dane.utworzono = stary.utworzono;
    dane.gps = stary.gps || null;
    const zmianaGodziny = dane.dataGodzina !== stary.dataGodzina;
    const zmianaLowiska = dane.lowiskoId !== stary.lowiskoId;
    dane.warunki = (zmianaGodziny || (zmianaLowiska && !stary.gps)) ? null : (stary.warunki || null);
  }

  // Położenie GPS – tylko gdy zaznaczono „Jestem nad wodą” (i nie przy edycji).
  // Brak GPS nie blokuje zapisu: połów zapisze się bez pogody.
  let uwaga = '';
  if (!stary && formularz.zapiszGps.checked) {
    pokazKomunikat('Pobieram położenie GPS…', true);
    try {
      dane.gps = await pobierzPolozenie();
    } catch (blad) {
      console.warn('Brak położenia GPS:', blad);
      uwaga = ' Nie udało się pobrać położenia GPS, więc pogoda nie zostanie dopisana.';
    }
  }

  // Nowo dodane łowisko bez położenia dostaje GPS telefonu (tak samo jak przy wyprawie).
  if (dodaneLowisko && !lowisko.gps && !stary && dane.gps) {
    lowisko.gps = { lat: dane.gps.lat, lon: dane.gps.lon };
    await zapiszRekord('lowiska', lowisko);
  }

  // Przypisanie do wyprawy: to samo łowisko i godzina w czasie wyprawy (wyprawy.js).
  const wyprawa = znajdzWyprawe(dane, await pobierzWszystkie('wyprawy'));
  dane.wyprawaId = wyprawa ? wyprawa.id : null;

  // Wersja 16: ostrzeżenia o przepisach liczymy PRZED zapisem (atlas.js).
  // Nie blokują zapisu – dziennik zapisuje też ryby wypuszczone.
  const uwagiPrzepisow = ostrzezeniaDlaPolowu(dane, await kontekstPrzepisow(dane, stary ? stary.id : null))
    .filter((o) => o.rodzaj !== 'info');
  const dopisekPrzepisow = uwagiPrzepisow.length ? ` Uwaga: ${uwagiPrzepisow.map((o) => o.tekst).join(' ')}` : '';

  try {
    if (stary) {
      await aktualizujPolow(dane); // put() – zastępuje połów o tym samym id
      await zakonczEdycjePolowu();
      pokazKomunikat(`Zapisano zmiany: ${dane.gatunek}.${dopisekLowiska}${dopisekPrzepisow}`, !dopisekPrzepisow);
      if (dodaneLowisko) await odswiezPoDodaniuLowiska();
      await odswiezListe();
      await odswiezListeLowisk();
      await odswiezWyprawy();
      await ustawFormularzPolowuDlaWyprawy();
      pokazZajeteMiejsce();
      uzupelnijBrakujacaPogode();
      return;
    }

    const nadWoda = formularz.zapiszGps.checked; // zapamiętujemy, bo reset() niżej zaznaczy to pole od nowa
    const idPolowu = await zapiszPolow(dane);
    pokazKomunikat(`Zapisano: ${dane.gatunek}.${dopisekLowiska}${uwaga}${dopisekPrzepisow}`, uwaga === '' && !dopisekPrzepisow);

    // Czyścimy formularz, ale zostawiamy metodę, łowisko i zestaw (pola metody),
    // bo na jednej wyprawie zwykle się nie zmieniają.
    // Wyjątek: czas od wywózki do brania jest inny przy każdej rybie.
    const metoda = formularz.metoda.value;
    const { czasDoBraniaMin, ...zostawionePolaMetody } = dane.polaMetody;
    formularz.reset();
    wyczyscZdjecie(); // zdjęcie jest inne przy każdej rybie
    formularz.metoda.value = metoda;
    narysujPolaMetody(metoda, zostawionePolaMetody);
    poleDataGodzina.value = terazLokalnie();
    await wyborLowiskaPolowu.ustaw(lowisko); // reset() cofnął też rodzaj i okręg – ustawiamy je z powrotem
    if (dodaneLowisko) await odswiezPoDodaniuLowiska();
    odswiezOstrzezeniaFormularza(); // formularz wyczyszczony – chowamy ramkę ostrzeżeń

    await odswiezListe();
    await odswiezListeLowisk(); // zmieniła się liczba połowów na łowisku
    await odswiezWyprawy();     // i liczba połowów wyprawy
    pokazZajeteMiejsce();       // zdjęcie zwiększa zajęte miejsce (kopia.js)
    sprawdzPrzypomnienieKopii(); // nowy połów może wywołać przypomnienie o kopii
    // Wersja 31: połów bez wyprawy – pytamy, czy ją dodać (wyprawy.js).
    await zapytajOWyprawe({ ...dane, id: idPolowu }, lowisko, nadWoda);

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
// Edycja i usuwanie połowu
// ---------------------------------------------------------------------
// "Edytuj" wpisuje dane połowu do formularza na górze. Formularz zmienia wtedy
// nagłówek i przycisk, a zapis zastępuje istniejący połów zamiast dodawać nowy.

let edytowanyPolow = null; // cały obiekt edytowanego połowu albo null

async function rozpocznijEdycjePolowu(polow) {
  edytowanyPolow = polow;
  ukryjPytanieOWyprawe(); // wyprawy.js – pytanie dotyczyło poprzednio zapisanego połowu

  formularz.gatunek.value = polow.gatunek;
  formularz.waga.value = polow.wagaKg != null ? poPolsku(polow.wagaKg) : '';
  formularz.dlugosc.value = polow.dlugoscCm != null ? poPolsku(polow.dlugoscCm) : '';
  formularz.glebokosc.value = polow.glebokoscM != null ? poPolsku(polow.glebokoscM) : '';
  formularz.metoda.value = polow.metoda;
  narysujPolaMetody(polow.metoda, polow.polaMetody || {});
  // Przynętę wpisujemy PO narysowaniu pól metody, bo narysujPolaMetody czyści to pole
  // przy metodach z własnymi polami przynęty.
  formularz.przyneta.value = polow.przyneta || '';
  // Łowisko: wybieramy je, jeśli istnieje na liście; inaczej „bez łowiska”.
  // Wersja 30: ustawia też rodzaj (PZW / komercyjne) i okręg.
  const lowisko = (await pobierzWszystkie('lowiska')).find((l) => l.id === polow.lowiskoId);
  await wyborLowiskaPolowu.ustaw(lowisko || null);
  formularz.dataGodzina.value = polow.dataGodzina;
  formularz.wypuszczona.checked = !!polow.wypuszczona;
  formularz.notatka.value = polow.notatka || '';
  ustawZdjecieDoEdycji(polow.zdjecie instanceof Blob ? polow.zdjecie : null);

  // Przy edycji nie pobieramy nowego GPS – zostaje ten z chwili połowu.
  document.getElementById('blok-gps').hidden = true;
  document.getElementById('naglowek-formularza-polowu').textContent = 'Edytuj połów';
  document.getElementById('przycisk-zapisz-polow').textContent = 'Zapisz zmiany';
  document.getElementById('przycisk-anuluj-polow').hidden = false;
  formularz.querySelectorAll('.blad').forEach((pole) => pole.classList.remove('blad'));
  pokazKomunikat('', true);

  pokazZakladke('polowy');
  otworzFormularzPolowu(); // wersja 14: formularz jest domyślnie zwinięty
  odswiezOstrzezeniaFormularza(); // wersja 16: ostrzeżenia także dla edytowanego połowu
}

async function zakonczEdycjePolowu() {
  edytowanyPolow = null;
  formularz.reset();
  wyczyscZdjecie();
  narysujPolaMetody('');
  poleDataGodzina.value = terazLokalnie();
  document.getElementById('blok-gps').hidden = false;
  document.getElementById('naglowek-formularza-polowu').textContent = 'Dodaj połów';
  document.getElementById('przycisk-zapisz-polow').textContent = 'Zapisz połów';
  document.getElementById('przycisk-anuluj-polow').hidden = true;
  await wyborLowiskaPolowu.ustaw(null); // rodzaj i okręg jak na początku, „bez łowiska”
  odswiezOstrzezeniaFormularza(); // wersja 16: ramka ostrzeżeń dla pustego formularza znika
}

document.getElementById('przycisk-anuluj-polow').addEventListener('click', async () => {
  await zakonczEdycjePolowu();
  zamknijFormularzPolowu(); // wersja 14: po anulowaniu wracamy do samych kart
  pokazKomunikat('', true);
  await ustawFormularzPolowuDlaWyprawy(); // gdy trwa wyprawa – jej łowisko i metoda
});

async function usunPolow(polow) {
  if (!confirm(`Usunąć połów: ${polow.gatunek} (${polow.dataGodzina.replace('T', ' ')})?`)) return;
  await usunRekord('polowy', polow.id);
  ukryjPytanieOWyprawe(); // wyprawy.js
  if (edytowanyPolow && edytowanyPolow.id === polow.id) await zakonczEdycjePolowu();
  pokazKomunikat(`Usunięto połów: ${polow.gatunek}.`, true);
  await odswiezListe();
  await odswiezListeLowisk();
  await odswiezWyprawy();
  pokazZajeteMiejsce();
}

// ---------------------------------------------------------------------
// Zakładki (krok 4a)
// ---------------------------------------------------------------------
// Każdy przycisk zakładki ma atrybut data-zakladka, np. "lowiska".
// Pokazujemy widok o id "widok-lowiska", a pozostałe ukrywamy.
function pokazZakladke(nazwa) {
  document.querySelectorAll('.zakladki button').forEach((przycisk) => {
    przycisk.classList.toggle('aktywna', przycisk.dataset.zakladka === nazwa);
  });
  document.querySelectorAll('[id^="widok-"]').forEach((widok) => {
    widok.hidden = widok.id !== `widok-${nazwa}`;
  });
  // Statystyki liczymy przy każdym wejściu w zakładkę, więc zawsze są aktualne.
  if (nazwa === 'statystyki') {
    odswiezStatystyki().catch((blad) => console.error('Błąd statystyk:', blad));
  }
  // Atlas ryb (wersja 16) rysujemy przy wejściu – plakietka „okres ochronny” zależy od dnia.
  if (nazwa === 'atlas') odswiezAtlas();
  // Ekran Start (wersja 13) przelicza podsumowanie przy każdym wejściu (start.js).
  if (nazwa === 'start') {
    odswiezStart().catch((blad) => console.error('Błąd ekranu Start:', blad));
  }
  // Mapa łowisk powstaje przy pierwszym wejściu w zakładkę (mapa.js).
  if (nazwa === 'lowiska') {
    pokazMape().catch((blad) => console.error('Błąd mapy:', blad));
  }
  window.scrollTo(0, 0);
}

document.querySelectorAll('.zakladki button').forEach((przycisk) => {
  przycisk.addEventListener('click', () => pokazZakladke(przycisk.dataset.zakladka));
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

// Start danych. Czekamy na zdarzenie DOMContentLoaded, czyli aż przeglądarka
// wczyta CAŁĄ stronę razem z kolejnymi skryptami (lowiska.js, kopia.js).
// Bez tego app.js próbowałby użyć funkcji z lowiska.js, które jeszcze nie istnieją.
async function start() {
  // Jednorazowo: łowiska wpisane tekstem w starszych wersjach -> lista łowisk.
  const utworzone = await przeniesLowiskaZTekstu();
  if (utworzone > 0) {
    pokazKomunikatLowiska(`Utworzono łowiska z Twoich wcześniejszych wpisów: ${utworzone}. ` +
      'Uzupełnij im typ wody i GPS przyciskiem „Edytuj”.', true);
  }
  await odswiezWyborLowiska();
  await odswiezListe();
  await odswiezListeLowisk();
  await odswiezWyprawy();
  await ustawFormularzPolowuDlaWyprawy(); // gdy trwa wyprawa: jej łowisko i metoda
  await pokazZajeteMiejsce();
  await sprawdzPrzypomnienieKopii(); // pasek „zrób kopię zapasową” (kopia.js)
  uzupelnijBrakujacaPogode(); // przy otwarciu dopisz pogodę, której brakuje
  await odswiezStart(); // kafelki ekranu Start (start.js, wersja 13)

  // Prośba o trwałe przechowywanie danych (krok 5). Bez niej przeglądarka przy braku
  // miejsca w telefonie mogłaby sama usunąć dane strony – razem ze zdjęciami.
  // Zainstalowana aplikacja zwykle dostaje zgodę bez pytania.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
}

window.addEventListener('DOMContentLoaded', () => {
  start().catch((blad) => {
    console.error('Błąd uruchamiania aplikacji:', blad);
    pokazKomunikat('Nie udało się wczytać zapisanych danych.', false);
  });
});
