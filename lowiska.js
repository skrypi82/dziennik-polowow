// =====================================================================
// lowiska.js – zakładka „Łowiska”: lista łowisk z GPS
// =====================================================================
// Łowisko to miejsce, w którym łowisz: nazwa, typ wody, współrzędne GPS
// i notatka. Połów wskazuje łowisko przez jego numer (pole lowiskoId).
// Dzięki temu zmiana nazwy łowiska od razu widać przy wszystkich połowach.
// =====================================================================

const TYPY_WODY = {
  rzeka: 'Rzeka',
  jezioro: 'Jezioro',
  staw: 'Staw',
  zbiornik: 'Zbiornik (zalew)',
};

const formularzLowiska = document.getElementById('formularz-lowiska');
const poleLowiskoId = document.getElementById('lowisko-id');
const poleLowiskoNazwa = document.getElementById('lowisko-nazwa');
const poleLowiskoTyp = document.getElementById('lowisko-typ');
const poleLowiskoWsp = document.getElementById('lowisko-wspolrzedne');
const poleLowiskoNotatka = document.getElementById('lowisko-notatka');
const komunikatLowiska = document.getElementById('komunikat-lowiska');
const listaLowisk = document.getElementById('lista-lowisk');
const wyborLowiska = document.getElementById('lowisko'); // lista w formularzu połowu

function pokazKomunikatLowiska(tekst, czySukces) {
  komunikatLowiska.textContent = tekst;
  komunikatLowiska.className = czySukces ? 'sukces' : 'blad-tekst';
}

// Porównywanie nazw bez względu na wielkość liter i spacje: "buków 007 " = "Buków 007".
function kluczNazwy(nazwa) {
  return nazwa.trim().toLocaleLowerCase('pl-PL');
}

// ---------------------------------------------------------------------
// Współrzędne
// ---------------------------------------------------------------------
// Zamienia tekst na { lat, lon }. Przyjmuje m.in.:
//   "50.0399, 18.3064"   (tak kopiują Mapy Google)
//   "50,0399 18,3064"    (polski przecinek, odstęp między liczbami)
// Zwraca null dla pustego pola, a false dla tekstu, którego nie rozumie.
function parsujWspolrzedne(tekst) {
  if (tekst.trim() === '') return null;

  // Wyrażenie regularne (regex) to wzorzec tekstu:
  //   (-?\d+(?:[.,]\d+)?)  – liczba: opcjonalny minus, cyfry, opcjonalnie
  //                          kropka lub przecinek i kolejne cyfry
  //   \s*[,; ]\s*          – separator: przecinek, średnik albo spacja
  // Nawiasy (...) "łapią" obie liczby, żeby dało się je odczytać.
  const wynik = tekst.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
  if (!wynik) return false;

  const lat = Number(wynik[1].replace(',', '.'));
  const lon = Number(wynik[2].replace(',', '.'));
  // Szerokość geograficzna: od -90 do 90, długość: od -180 do 180.
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;

  return { lat: Number(lat.toFixed(5)), lon: Number(lon.toFixed(5)) };
}

function wspolrzedneNaTekst(gps) {
  return gps ? `${gps.lat}, ${gps.lon}` : '';
}

// Link, który otwiera punkt w Mapach Google (w telefonie – w aplikacji Mapy).
function linkDoMapy(gps) {
  return `https://www.google.com/maps?q=${gps.lat},${gps.lon}`;
}

// ---------------------------------------------------------------------
// Lista wyboru łowiska w formularzu połowu
// ---------------------------------------------------------------------
async function odswiezWyborLowiska() {
  const lowiska = await pobierzWszystkie('lowiska');
  lowiska.sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));

  const wybrane = wyborLowiska.value; // zapamiętujemy, co było wybrane

  wyborLowiska.innerHTML = '<option value="">– bez łowiska –</option>';
  for (const lowisko of lowiska) {
    const opcja = document.createElement('option');
    opcja.value = lowisko.id;
    opcja.textContent = lowisko.nazwa;
    wyborLowiska.append(opcja);
  }

  // Przywracamy wybór, jeśli to łowisko nadal istnieje.
  if (lowiska.some((l) => String(l.id) === wybrane)) wyborLowiska.value = wybrane;
}

// ---------------------------------------------------------------------
// Lista łowisk (zakładka „Łowiska”)
// ---------------------------------------------------------------------
async function odswiezListeLowisk() {
  const lowiska = await pobierzWszystkie('lowiska');
  const polowy = await pobierzPolowy();
  lowiska.sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));

  // Ile połowów jest na każdym łowisku. Map to "słownik": numer łowiska -> liczba.
  const liczbaPolowow = new Map();
  for (const polow of polowy) {
    if (polow.lowiskoId == null) continue;
    liczbaPolowow.set(polow.lowiskoId, (liczbaPolowow.get(polow.lowiskoId) || 0) + 1);
  }

  listaLowisk.innerHTML = '';
  if (lowiska.length === 0) {
    listaLowisk.innerHTML = '<li>Nie masz jeszcze żadnych łowisk.</li>';
    return;
  }

  for (const lowisko of lowiska) {
    const li = document.createElement('li');
    const ile = liczbaPolowow.get(lowisko.id) || 0;

    const tytul = document.createElement('div');
    tytul.className = 'polow-tytul';
    tytul.textContent = lowisko.nazwa;

    const szczegoly = document.createElement('div');
    szczegoly.className = 'polow-szczegoly';
    const czesci = [];
    if (lowisko.typWody) czesci.push(TYPY_WODY[lowisko.typWody]);
    // Wersja 18: łowisko z regulaminu okręgu PZW (okregi.js)
    const zRegulaminu = znajdzLowiskoPZW(lowisko.lowiskoPZW);
    if (zRegulaminu) czesci.push(`regulamin: ${nazwaLowiskaPZW(zRegulaminu)}`);
    czesci.push(`połowy: ${ile}`);
    szczegoly.textContent = czesci.join(' · ');

    const gps = document.createElement('div');
    gps.className = 'polow-szczegoly';
    if (lowisko.gps) {
      gps.textContent = `GPS: ${wspolrzedneNaTekst(lowisko.gps)} · `;
      const link = document.createElement('a');
      link.href = linkDoMapy(lowisko.gps);
      link.target = '_blank';           // otwórz w nowym oknie / aplikacji Mapy
      link.rel = 'noopener';
      link.textContent = 'pokaż na mapie';
      gps.append(link);
    } else {
      gps.textContent = 'GPS: brak (pogoda dla połowów bez GPS telefonu nie pobierze się)';
    }

    li.append(tytul, szczegoly, gps);

    if (lowisko.notatka) {
      const notatka = document.createElement('div');
      notatka.className = 'polow-szczegoly';
      notatka.textContent = `Notatka: ${lowisko.notatka}`;
      li.append(notatka);
    }

    // Przyciski "Edytuj" i "Usuń". Funkcja strzałkowa () => ... "pamięta",
    // którego łowiska dotyczy, bo powstaje osobno w każdym obrocie pętli.
    const przyciski = document.createElement('div');
    przyciski.className = 'male-przyciski';

    const edytuj = document.createElement('button');
    edytuj.type = 'button';
    edytuj.className = 'przycisk-drugorzedny';
    edytuj.textContent = 'Edytuj';
    edytuj.addEventListener('click', () => rozpocznijEdycjeLowiska(lowisko));

    const usun = document.createElement('button');
    usun.type = 'button';
    usun.className = 'przycisk-usun';
    usun.textContent = 'Usuń';
    usun.addEventListener('click', () => usunLowisko(lowisko, ile));

    przyciski.append(edytuj, usun);
    li.append(przyciski);
    listaLowisk.append(li);
  }
}

// ---------------------------------------------------------------------
// Dodawanie, edycja i usuwanie
// ---------------------------------------------------------------------
function rozpocznijEdycjeLowiska(lowisko) {
  poleLowiskoId.value = lowisko.id;
  poleLowiskoNazwa.value = lowisko.nazwa;
  poleLowiskoTyp.value = lowisko.typWody || '';
  poleLowiskoWsp.value = wspolrzedneNaTekst(lowisko.gps);
  poleLowiskoNotatka.value = lowisko.notatka || '';
  poleLowiskoPZW.value = lowisko.lowiskoPZW || ''; // okregi.js (wersja 18)

  document.getElementById('naglowek-formularza-lowiska').textContent = 'Edytuj łowisko';
  document.getElementById('przycisk-zapisz-lowisko').textContent = 'Zapisz zmiany';
  document.getElementById('przycisk-anuluj-lowisko').hidden = false;
  pokazKomunikatLowiska('', true);
  formularzLowiska.scrollIntoView({ behavior: 'smooth' }); // przewiń do formularza
  pokazNaMapie(lowisko.gps); // mapa.js – przesuń mapę na to łowisko
}

function wyczyscFormularzLowiska() {
  formularzLowiska.reset();
  usunWybranyPunkt(); // mapa.js – czerwone kółko wyboru znika razem z formularzem
  poleLowiskoId.value = '';
  document.getElementById('naglowek-formularza-lowiska').textContent = 'Dodaj łowisko';
  document.getElementById('przycisk-zapisz-lowisko').textContent = 'Zapisz łowisko';
  document.getElementById('przycisk-anuluj-lowisko').hidden = true;
}

async function usunLowisko(lowisko, liczbaPolowow) {
  // Nie pozwalamy usunąć łowiska, do którego należą połowy –
  // inaczej te połowy wskazywałyby na nieistniejące miejsce.
  if (liczbaPolowow > 0) {
    pokazKomunikatLowiska(
      `Nie można usunąć „${lowisko.nazwa}”, bo ma przypisane połowy (${liczbaPolowow}).`, false);
    return;
  }
  // To samo dotyczy wypraw (krok 4b).
  const wyprawy = (await pobierzWszystkie('wyprawy')).filter((w) => w.lowiskoId === lowisko.id);
  if (wyprawy.length > 0) {
    pokazKomunikatLowiska(
      `Nie można usunąć „${lowisko.nazwa}”, bo ma przypisane wyprawy (${wyprawy.length}).`, false);
    return;
  }
  // confirm() to systemowe okienko „OK / Anuluj”.
  if (!confirm(`Usunąć łowisko „${lowisko.nazwa}”?`)) return;

  await usunRekord('lowiska', lowisko.id);
  if (poleLowiskoId.value === String(lowisko.id)) wyczyscFormularzLowiska();
  pokazKomunikatLowiska(`Usunięto łowisko „${lowisko.nazwa}”.`, true);
  await odswiezListeLowisk();
  await odswiezWyborLowiska();
  await odswiezMape(); // mapa.js – usuń znacznik
}

formularzLowiska.addEventListener('submit', async (zdarzenie) => {
  zdarzenie.preventDefault();

  const nazwa = poleLowiskoNazwa.value.trim();
  const gps = parsujWspolrzedne(poleLowiskoWsp.value);
  const edytowaneId = poleLowiskoId.value ? Number(poleLowiskoId.value) : null;

  // Sprawdzanie pól
  poleLowiskoNazwa.classList.toggle('blad', nazwa === '');
  poleLowiskoWsp.classList.toggle('blad', gps === false);
  if (nazwa === '') { pokazKomunikatLowiska('Podaj nazwę łowiska.', false); return; }
  if (gps === false) {
    pokazKomunikatLowiska('Nie rozumiem współrzędnych. Wpisz je jak w Mapach Google, np. 50.0399, 18.3064.', false);
    return;
  }

  // Dwa łowiska o tej samej nazwie byłyby mylące na liście wyboru.
  const lowiska = await pobierzWszystkie('lowiska');
  const duplikat = lowiska.find((l) => kluczNazwy(l.nazwa) === kluczNazwy(nazwa) && l.id !== edytowaneId);
  if (duplikat) {
    poleLowiskoNazwa.classList.add('blad');
    pokazKomunikatLowiska(`Łowisko „${duplikat.nazwa}” już istnieje.`, false);
    return;
  }

  const dane = {
    nazwa,
    typWody: poleLowiskoTyp.value,
    gps, // null, gdy nie podano
    notatka: poleLowiskoNotatka.value.trim(),
  };
  // Wersja 18: łowisko z regulaminu okręgu – zapisujemy tylko, gdy lista jest widoczna,
  // żeby wyłączenie okręgu w atlasie nie kasowało wcześniejszego wyboru.
  if (!blokLowiskoPZW.hidden) dane.lowiskoPZW = poleLowiskoPZW.value || null;

  try {
    if (edytowaneId === null) {
      dane.utworzono = new Date().toISOString();
      await dodajRekord('lowiska', dane);
      pokazKomunikatLowiska(`Dodano łowisko „${nazwa}”.`, true);
    } else {
      // Przy edycji zachowujemy numer i datę utworzenia ze starej wersji.
      const stare = lowiska.find((l) => l.id === edytowaneId);
      await zapiszRekord('lowiska', { ...stare, ...dane });
      pokazKomunikatLowiska(`Zapisano zmiany w „${nazwa}”.`, true);
    }
    wyczyscFormularzLowiska();
    await odswiezListeLowisk();
    await odswiezWyborLowiska();
    await odswiezMape(); // mapa.js – nowy lub przesunięty znacznik
    await odswiezListe(); // nazwa łowiska widnieje też przy połowach
    await odswiezWyprawy(); // ...i przy wyprawach
    uzupelnijBrakujacaPogode(); // nowy GPS łowiska może pozwolić pobrać brakującą pogodę
  } catch (blad) {
    console.error('Błąd zapisu łowiska:', blad);
    pokazKomunikatLowiska('Nie udało się zapisać łowiska.', false);
  }
});

document.getElementById('przycisk-anuluj-lowisko').addEventListener('click', () => {
  wyczyscFormularzLowiska();
  pokazKomunikatLowiska('', true);
});

// „Wstaw moje obecne położenie” – ta sama funkcja GPS co przy połowie (pogoda.js).
document.getElementById('przycisk-gps-lowiska').addEventListener('click', async () => {
  pokazKomunikatLowiska('Pobieram położenie GPS…', true);
  try {
    const gps = await pobierzPolozenie();
    poleLowiskoWsp.value = wspolrzedneNaTekst(gps);
    pokazKomunikatLowiska(`Wstawiono położenie (dokładność ±${gps.dokladnoscM} m).`, true);
  } catch (blad) {
    console.warn('Brak położenia GPS:', blad);
    pokazKomunikatLowiska('Nie udało się pobrać położenia. Sprawdź, czy lokalizacja jest włączona.', false);
  }
});

// ---------------------------------------------------------------------
// Jednorazowe przeniesienie łowisk wpisanych tekstem
// ---------------------------------------------------------------------
// Połowy zapisane przed krokiem 4a mają łowisko jako tekst (pole "lowisko"),
// ale nie mają numeru łowiska ("lowiskoId"). Ta funkcja:
//   1. dla każdej nazwy tworzy łowisko (albo używa istniejącego o tej nazwie),
//   2. bierze GPS z pierwszego połowu, który go ma,
//   3. wpisuje połowom numer łowiska.
// Uruchamia się przy starcie i po imporcie kopii. Gdy nie ma nic do zrobienia,
// nic nie zmienia, więc można ją wywoływać wiele razy.
// Zwraca liczbę nowo utworzonych łowisk.
async function przeniesLowiskaZTekstu() {
  const polowy = await pobierzPolowy();
  const doPrzeniesienia = polowy.filter((p) => p.lowiskoId == null && p.lowisko);
  if (doPrzeniesienia.length === 0) return 0;
  // Od najstarszego połowu: nazwa łowiska zostanie wzięta z pierwszego wpisu,
  // a późniejsze warianty pisowni ("buków 007") trafią do tego samego łowiska.
  doPrzeniesienia.sort((a, b) => a.dataGodzina.localeCompare(b.dataGodzina));

  const lowiska = await pobierzWszystkie('lowiska');
  const wedlugNazwy = new Map(lowiska.map((l) => [kluczNazwy(l.nazwa), l]));
  let utworzone = 0;

  for (const polow of doPrzeniesienia) {
    let lowisko = wedlugNazwy.get(kluczNazwy(polow.lowisko));

    if (!lowisko) {
      lowisko = {
        nazwa: polow.lowisko.trim(),
        typWody: '',
        gps: null,
        notatka: '',
        utworzono: new Date().toISOString(),
      };
      lowisko.id = await dodajRekord('lowiska', lowisko);
      wedlugNazwy.set(kluczNazwy(lowisko.nazwa), lowisko);
      utworzone++;
    }

    // Łowisko bez GPS dostaje współrzędne z połowu, który je ma.
    if (!lowisko.gps && polow.gps) {
      lowisko.gps = { lat: polow.gps.lat, lon: polow.gps.lon };
      await zapiszRekord('lowiska', lowisko);
    }

    polow.lowiskoId = lowisko.id;
    await aktualizujPolow(polow);
  }

  return utworzone;
}
