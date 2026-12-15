// =====================================================================
// kopia.js – eksport i import kopii zapasowej
// =====================================================================
// Eksport: wszystkie połowy z bazy -> jeden plik .json, który telefon pobiera.
// Import: plik .json -> połowy dopisane do bazy (bez dublowania).
//
// JSON to zwykły tekst w formacie, który JavaScript umie zamienić na obiekty
// i z powrotem. Taki plik można otworzyć w Notatniku i przeczytać.
// =====================================================================

// Znak rozpoznawczy naszych plików i wersja ich układu. Gdy kiedyś zmienimy
// układ danych, podniesiemy WERSJA_FORMATU, a import będzie wiedział,
// z którą wersją ma do czynienia.
const ZNAK_KOPII = 'dziennik-polowow';
// Wersja 1: same połowy. Wersja 2 (krok 4a): połowy, łowiska i wyprawy.
// Import przyjmuje obie wersje.
const WERSJA_FORMATU = 2;

const komunikatKopii = document.getElementById('komunikat-kopii');
const plikImportu = document.getElementById('plik-importu');

// Polska odmiana: 1 połów, 2–4 połowy, 5–21 połowów, 22–24 połowy...
// % 10 to ostatnia cyfra, % 100 dwie ostatnie (12–14 to zawsze "połowów").
function polowyOdmiana(n) {
  if (n === 1) return '1 połów';
  const jednosci = n % 10;
  const dziesiatki = n % 100;
  if (jednosci >= 2 && jednosci <= 4 && !(dziesiatki >= 12 && dziesiatki <= 14)) return `${n} połowy`;
  return `${n} połowów`;
}

function pokazKomunikatKopii(tekst, czySukces) {
  komunikatKopii.textContent = tekst;
  komunikatKopii.className = czySukces ? 'sukces' : 'blad-tekst';
}

// ---------------------------------------------------------------------
// Eksport
// ---------------------------------------------------------------------
async function eksportujDane() {
  const polowy = await pobierzPolowy();
  const lowiska = await pobierzWszystkie('lowiska');
  const wyprawy = await pobierzWszystkie('wyprawy');

  if (polowy.length === 0 && lowiska.length === 0) {
    pokazKomunikatKopii('Nie ma jeszcze żadnych danych do eksportu.', false);
    return;
  }

  const kopia = {
    aplikacja: ZNAK_KOPII,
    wersjaFormatu: WERSJA_FORMATU,
    utworzono: new Date().toISOString(),
    // Zdjęcia (Blob) zamieniamy na tekst, bo plik kopii jest tekstowy (zdjecia.js).
    polowy: await Promise.all(polowy.map(async (p) =>
      (p.zdjecie instanceof Blob ? { ...p, zdjecie: await blobNaTekst(p.zdjecie) } : p))),
    lowiska: lowiska,
    wyprawy: wyprawy,
  };

  // JSON.stringify zamienia obiekt na tekst. "null, 2" dodaje wcięcia,
  // żeby plik był czytelny po otwarciu w Notatniku.
  const tekst = JSON.stringify(kopia, null, 2);

  // Blob to "plik w pamięci". URL.createObjectURL daje do niego tymczasowy adres.
  const plik = new Blob([tekst], { type: 'application/json' });
  const adres = URL.createObjectURL(plik);

  // Tworzymy niewidoczny link z atrybutem download i "klikamy" go –
  // przeglądarka zapisuje wtedy plik do folderu Pobrane.
  const link = document.createElement('a');
  link.href = adres;
  link.download = `dziennik-polowow-kopia-${terazLokalnie().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();

  // Zwalniamy pamięć po chwili, gdy pobieranie już wystartowało.
  setTimeout(() => URL.revokeObjectURL(adres), 10000);

  pokazKomunikatKopii(`Wyeksportowano ${polowyOdmiana(polowy.length)}, łowiska (${lowiska.length}) ` +
    `i wyprawy (${wyprawy.length}) ` +
    `do pliku ${link.download}.`, true);

  // Zapamiętujemy chwilę eksportu – na tej podstawie działa przypomnienie.
  localStorage.setItem(KLUCZ_OSTATNI_EKSPORT, new Date().toISOString());
  await sprawdzPrzypomnienieKopii();
}

// ---------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------

// "Odcisk" połowu do wykrywania duplikatów. Ten sam połów zaimportowany
// dwa razy ma identyczną chwilę utworzenia, datę połowu i gatunek.
function odciskPolowu(polow) {
  return `${polow.utworzono}|${polow.dataGodzina}|${polow.gatunek}`;
}

// Minimalne sprawdzenie, czy obiekt wygląda jak połów z naszej aplikacji.
function wygladaJakPolow(polow) {
  return polow !== null && typeof polow === 'object' &&
    typeof polow.gatunek === 'string' && polow.gatunek !== '' &&
    typeof polow.metoda === 'string' &&
    typeof polow.dataGodzina === 'string';
}

async function importujPlik(plik) {
  // plik.text() czyta zawartość wybranego pliku jako tekst.
  const tekst = await plik.text();

  let kopia;
  try {
    kopia = JSON.parse(tekst); // tekst -> obiekt; przy zepsutym pliku rzuca błąd
  } catch {
    pokazKomunikatKopii('To nie jest poprawny plik kopii (nie da się go odczytać).', false);
    return;
  }

  if (kopia.aplikacja !== ZNAK_KOPII || !Array.isArray(kopia.polowy)) {
    pokazKomunikatKopii('Ten plik nie jest kopią z Dziennika połowów.', false);
    return;
  }
  if (kopia.wersjaFormatu > WERSJA_FORMATU) {
    pokazKomunikatKopii('Ta kopia pochodzi z nowszej wersji aplikacji. Zaktualizuj aplikację.', false);
    return;
  }

  // --- Łowiska (tylko w kopiach w wersji 2) ---
  // W pliku łowiska mają numery z TAMTEGO urządzenia. Tutaj dostaną nowe numery,
  // więc zapisujemy "tłumaczenie": stary numer -> nowy numer (mapaIdLowisk).
  // Łowisko o tej samej nazwie, które już tu istnieje, nie jest dublowane –
  // połowy zostaną po prostu przypisane do niego.
  const mapaIdLowisk = new Map();
  let noweLowiska = 0;
  if (Array.isArray(kopia.lowiska)) {
    const istniejaceLowiska = new Map(
      (await pobierzWszystkie('lowiska')).map((l) => [kluczNazwy(l.nazwa), l]));

    for (const lowisko of kopia.lowiska) {
      if (!lowisko || typeof lowisko.nazwa !== 'string' || lowisko.nazwa.trim() === '') continue;

      const juzJest = istniejaceLowiska.get(kluczNazwy(lowisko.nazwa));
      if (juzJest) {
        // Istniejące łowisko bez GPS może dostać współrzędne z kopii.
        if (!juzJest.gps && lowisko.gps) {
          juzJest.gps = lowisko.gps;
          await zapiszRekord('lowiska', juzJest);
        }
        // Wersja 18–19: tak samo rodzaj łowiska, okręg i łowisko z regulaminu PZW.
        if (!juzJest.rodzaj && lowisko.rodzaj) {
          juzJest.rodzaj = lowisko.rodzaj;
          juzJest.okregPZW = lowisko.okregPZW || null;
          juzJest.lowiskoPZW = lowisko.lowiskoPZW || null;
          await zapiszRekord('lowiska', juzJest);
        } else if (!juzJest.lowiskoPZW && lowisko.lowiskoPZW) {
          juzJest.lowiskoPZW = lowisko.lowiskoPZW;
          await zapiszRekord('lowiska', juzJest);
        }
        mapaIdLowisk.set(lowisko.id, juzJest.id);
      } else {
        const { id, ...bezId } = lowisko;
        const noweId = await dodajRekord('lowiska', bezId);
        istniejaceLowiska.set(kluczNazwy(lowisko.nazwa), { ...bezId, id: noweId });
        mapaIdLowisk.set(id, noweId);
        noweLowiska++;
      }
    }
  }

  // --- Wyprawy (kopie w wersji 2) ---
  // Tak samo jak łowiska: nowe numery + "tłumaczenie" starych numerów (mapaIdWypraw).
  // Ta sama wyprawa (ta sama chwila utworzenia i godzina startu) nie jest dublowana.
  const mapaIdWypraw = new Map();
  let noweWyprawy = 0;
  if (Array.isArray(kopia.wyprawy)) {
    const istniejaceWyprawy = new Map(
      (await pobierzWszystkie('wyprawy')).map((w) => [`${w.utworzono}|${w.start}`, w]));

    for (const wyprawa of kopia.wyprawy) {
      if (!wyprawa || typeof wyprawa.start !== 'string') continue;
      const odcisk = `${wyprawa.utworzono}|${wyprawa.start}`;
      const juzJest = istniejaceWyprawy.get(odcisk);
      if (juzJest) { mapaIdWypraw.set(wyprawa.id, juzJest.id); continue; }

      const { id, ...bezId } = wyprawa;
      bezId.lowiskoId = mapaIdLowisk.get(wyprawa.lowiskoId) ?? null;
      const noweId = await dodajRekord('wyprawy', bezId);
      istniejaceWyprawy.set(odcisk, { ...bezId, id: noweId });
      mapaIdWypraw.set(id, noweId);
      noweWyprawy++;
    }
  }

  // --- Połowy ---
  // Odciski połowów, które już są w bazie. Set to zbiór bez powtórzeń,
  // w którym bardzo szybko sprawdza się "czy to już jest?" (metoda has).
  const istniejace = new Set((await pobierzPolowy()).map(odciskPolowu));

  const doDodania = [];
  let pominieteDuplikaty = 0;
  let pominieteBledne = 0;

  for (const polow of kopia.polowy) {
    if (!wygladaJakPolow(polow)) { pominieteBledne++; continue; }

    const odcisk = odciskPolowu(polow);
    if (istniejace.has(odcisk)) { pominieteDuplikaty++; continue; }
    istniejace.add(odcisk); // chroni też przed duplikatem w samym pliku

    // Usuwamy stary numer id: baza nada nowy. Inaczej połów z innego
    // telefonu mógłby nadpisać zupełnie inny połów o tym samym numerze.
    const { id, ...bezId } = polow;
    // Zdjęcie zapisane w kopii jako tekst "data:image/..." -> z powrotem plik (Blob).
    if (typeof bezId.zdjecie === 'string' && bezId.zdjecie.startsWith('data:image/')) {
      bezId.zdjecie = await tekstNaBlob(bezId.zdjecie);
    } else {
      bezId.zdjecie = null;
    }
    // Tłumaczymy numer łowiska na numer w tym urządzeniu. Kopia w wersji 1
    // nie ma numerów łowisk – wtedy zostaje null, a łowisko utworzy się
    // z nazwy (funkcja przeniesLowiskaZTekstu poniżej).
    bezId.lowiskoId = mapaIdLowisk.get(polow.lowiskoId) ?? null;
    // Numer wyprawy tłumaczymy tak samo jak numer łowiska.
    bezId.wyprawaId = mapaIdWypraw.get(polow.wyprawaId) ?? null;
    doDodania.push(bezId);
  }

  if (doDodania.length > 0) {
    await dodajWielePolowow(doDodania);
  }
  // Łowiska wpisane tekstem (stare kopie) -> lista łowisk. Gdy nie ma czego
  // przenosić, funkcja nic nie robi.
  noweLowiska += await przeniesLowiskaZTekstu();

  await odswiezWyborLowiska();
  await odswiezListe();
  await odswiezListeLowisk();
  await odswiezWyprawy();
  await pokazZajeteMiejsce();
  uzupelnijBrakujacaPogode(); // gdyby jakiś połów z kopii czekał jeszcze na pogodę

  let opis = `Zaimportowano ${polowyOdmiana(doDodania.length)}.`;
  if (noweLowiska > 0) opis += ` Nowe łowiska: ${noweLowiska}.`;
  if (noweWyprawy > 0) opis += ` Nowe wyprawy: ${noweWyprawy}.`;
  if (pominieteDuplikaty > 0) opis += ` Pominięte, bo już były w urządzeniu: ${pominieteDuplikaty}.`;
  if (pominieteBledne > 0) opis += ` Pominięte uszkodzone wpisy: ${pominieteBledne}.`;
  pokazKomunikatKopii(opis, true);
}

// ---------------------------------------------------------------------
// Podpięcie przycisków
// ---------------------------------------------------------------------
document.getElementById('przycisk-eksport').addEventListener('click', () => {
  eksportujDane().catch((blad) => {
    console.error('Błąd eksportu:', blad);
    pokazKomunikatKopii('Nie udało się wyeksportować danych.', false);
  });
});

// Przycisk "Importuj" otwiera okno wyboru pliku (ukryte pole <input type="file">).
document.getElementById('przycisk-import').addEventListener('click', () => {
  plikImportu.click();
});

// Zdarzenie "change" zachodzi, gdy użytkownik wybierze plik.
plikImportu.addEventListener('change', () => {
  const plik = plikImportu.files[0];
  if (!plik) return; // zamknięto okno bez wyboru

  importujPlik(plik)
    .catch((blad) => {
      console.error('Błąd importu:', blad);
      // Łowiska dodają się przed połowami, więc po błędzie część danych mogła już trafić
      // do bazy. Ponowny import tego samego pliku niczego nie zdubluje.
      pokazKomunikatKopii('Import przerwał błąd. Część danych mogła zostać dodana. ' +
        'Możesz spokojnie spróbować jeszcze raz – nic się nie zdubluje.', false);
    })
    .finally(() => {
      // Czyścimy wybór, żeby ten sam plik dało się wybrać ponownie.
      plikImportu.value = '';
    });
});

// ---------------------------------------------------------------------
// Zajęte miejsce (krok 5)
// ---------------------------------------------------------------------
// navigator.storage.estimate() mówi, ile miejsca zajmuje aplikacja
// (baza z połowami i zdjęciami oraz pliki aplikacji do pracy offline).
async function pokazZajeteMiejsce() {
  if (!navigator.storage || !navigator.storage.estimate) return; // starsze przeglądarki
  const { usage } = await navigator.storage.estimate();
  const mb = (usage / 1024 / 1024).toLocaleString('pl-PL', { maximumFractionDigits: 1 });
  document.getElementById('zajete-miejsce').textContent = `Aplikacja zajmuje w tym urządzeniu ok. ${mb} MB.`;
}

// ---------------------------------------------------------------------
// Przypomnienie o kopii zapasowej
// ---------------------------------------------------------------------
// localStorage to mała "szuflada" przeglądarki na proste napisy (klucz -> wartość).
// Trzymamy w niej datę ostatniego eksportu i datę, do której odłożono przypomnienie.
// To ustawienia aplikacji, a nie dane połowów, więc nie trafiają do bazy ani do kopii.
const KLUCZ_OSTATNI_EKSPORT = 'ostatniEksport';
const KLUCZ_ODLOZONE_DO = 'przypomnienieOdlozoneDo';

// Kiedy przypominać: są połowy dodane po ostatnim eksporcie (albo eksportu nie było)
// i minęło co najmniej DNI_DO_PRZYPOMNIENIA dni albo nowych połowów jest co najmniej
// NOWYCH_DO_PRZYPOMNIENIA.
const DNI_DO_PRZYPOMNIENIA = 7;
const NOWYCH_DO_PRZYPOMNIENIA = 10;

function dniOd(dataIso) {
  return Math.floor((Date.now() - new Date(dataIso).getTime()) / (24 * 60 * 60 * 1000));
}

function opisDni(dni) {
  if (dni === 0) return 'dzisiaj';
  if (dni === 1) return 'wczoraj';
  return `${dni} dni temu`;
}

async function sprawdzPrzypomnienieKopii() {
  const pasek = document.getElementById('przypomnienie-kopii');
  const ostatni = localStorage.getItem(KLUCZ_OSTATNI_EKSPORT); // null, gdy eksportu nie było
  const odlozoneDo = localStorage.getItem(KLUCZ_ODLOZONE_DO);

  // Informacja w sekcji „Kopia zapasowa”.
  document.getElementById('ostatnia-kopia').textContent = ostatni
    ? `Ostatni eksport: ${new Date(ostatni).toLocaleDateString('pl-PL', { dateStyle: 'medium' })} (${opisDni(dniOd(ostatni))}).`
    : 'Nie zrobiono jeszcze żadnego eksportu na tym urządzeniu.';

  // Połowy dodane po ostatnim eksporcie (pole "utworzono" to chwila dodania).
  const polowy = await pobierzPolowy();
  const nowe = polowy.filter((p) => !ostatni || (p.utworzono || '') > ostatni).length;

  const czas = !ostatni || dniOd(ostatni) >= DNI_DO_PRZYPOMNIENIA;
  const ilosc = nowe >= NOWYCH_DO_PRZYPOMNIENIA;
  const odlozone = odlozoneDo && new Date(odlozoneDo) > new Date();

  pasek.hidden = !(nowe > 0 && (czas || ilosc) && !odlozone);
  if (pasek.hidden) return;

  const kiedy = ostatni ? `Ostatnia kopia: ${opisDni(dniOd(ostatni))}.` : 'Nie masz jeszcze kopii zapasowej.';
  document.getElementById('tekst-przypomnienia').textContent =
    `${kiedy} Połowy bez kopii: ${nowe}. Dane są tylko w tym telefonie – zrób eksport ` +
    'i zachowaj plik np. na Dysku Google.';
}

document.getElementById('przycisk-przypomnienie-eksport').addEventListener('click', () => {
  eksportujDane().catch((blad) => {
    console.error('Błąd eksportu:', blad);
    pokazKomunikatKopii('Nie udało się wyeksportować danych.', false);
  });
});

document.getElementById('przycisk-przypomnienie-pozniej').addEventListener('click', () => {
  const jutro = new Date(Date.now() + 24 * 60 * 60 * 1000);
  localStorage.setItem(KLUCZ_ODLOZONE_DO, jutro.toISOString());
  sprawdzPrzypomnienieKopii();
});
