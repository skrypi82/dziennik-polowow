// =====================================================================
// wyprawy.js – zakładka „Wyprawy”
// =====================================================================
// Wyprawa to jedno wyjście nad wodę: łowisko, metoda, godzina od–do,
// pogoda z godziny rozpoczęcia i notatka. Zapisuje się także wtedy,
// gdy nic nie złowisz – „zero” to też ważna informacja do statystyk.
//
// Połów należy do wyprawy przez pole wyprawaId. Przypisanie dzieje się samo:
// połów trafia do wyprawy, gdy jest z tego samego łowiska, a jego godzina
// mieści się między rozpoczęciem a zakończeniem wyprawy.
//
// Wyprawa "trwa", dopóki nie ma godziny zakończenia (koniec = null).
// Naraz może trwać tylko jedna wyprawa.
// =====================================================================

const formularzWyprawy = document.getElementById('formularz-wyprawy');
const poleWyprawaLowisko = document.getElementById('wyprawa-lowisko');
const poleWyprawaMetoda = document.getElementById('wyprawa-metoda');
const poleWyprawaStart = document.getElementById('wyprawa-start');
const poleWyprawaKoniec = document.getElementById('wyprawa-koniec');
const poleWyprawaNotatka = document.getElementById('wyprawa-notatka');
const komunikatWyprawy = document.getElementById('komunikat-wyprawy');
const listaWypraw = document.getElementById('lista-wypraw');
const sekcjaNowaWyprawa = document.getElementById('sekcja-nowa-wyprawa');
const sekcjaTrwajaca = document.getElementById('sekcja-trwajaca-wyprawa');
const opisTrwajacej = document.getElementById('opis-trwajacej-wyprawy');
const poleKoniecTrwajacej = document.getElementById('trwajaca-koniec');
const poleNotatkaTrwajacej = document.getElementById('trwajaca-notatka');
const komunikatTrwajacej = document.getElementById('komunikat-trwajacej');
const pasekWyprawy = document.getElementById('pasek-wyprawy'); // na zakładce Połowy

// Wyprawa, którą właśnie edytujemy (cały obiekt z bazy), albo null.
let edytowanaWyprawa = null;

function pokazKomunikatWyprawy(element, tekst, czySukces) {
  element.textContent = tekst;
  element.className = czySukces ? 'sukces' : 'blad-tekst';
}

// ---------------------------------------------------------------------
// Pomocnicze
// ---------------------------------------------------------------------

// Trwająca wyprawa (bez godziny zakończenia) albo null.
// Gdyby było ich kilka (np. po imporcie kopii), bierzemy najpóźniej rozpoczętą.
function trwajacaWyprawa(wyprawy) {
  const trwajace = wyprawy.filter((w) => !w.koniec);
  trwajace.sort((a, b) => b.start.localeCompare(a.start));
  return trwajace[0] || null;
}

// Szuka wyprawy, do której pasuje połów: to samo łowisko i godzina
// w przedziale od startu do końca (dla trwającej – od startu bez ograniczenia).
// Daty mają format "2026-12-14T06:00", więc można je porównywać jak tekst.
function znajdzWyprawe(polow, wyprawy) {
  if (polow.lowiskoId == null) return null;
  return wyprawy.find((w) =>
    w.lowiskoId === polow.lowiskoId &&
    polow.dataGodzina >= w.start &&
    (!w.koniec || polow.dataGodzina <= w.koniec)) || null;
}

// Dopisuje do wyprawy połowy, które do niej pasują, a nie mają jeszcze wyprawy
// (np. dodane przed rozpoczęciem wyprawy wpisanej „po fakcie”).
// Zwraca liczbę przypisanych połowów.
async function przypiszPolowyDoWyprawy(wyprawa) {
  let ile = 0;
  for (const polow of await pobierzPolowy()) {
    if (polow.wyprawaId != null) continue;
    if (znajdzWyprawe(polow, [wyprawa])) {
      polow.wyprawaId = wyprawa.id;
      await aktualizujPolow(polow);
      ile++;
    }
  }
  return ile;
}

// Czas trwania: "6 h 30 min". Odejmowanie dat daje milisekundy.
function czasTrwania(start, koniec) {
  const minuty = Math.round((new Date(koniec) - new Date(start)) / 60000);
  const h = Math.floor(minuty / 60);
  const min = minuty % 60;
  if (h === 0) return `${min} min`;
  return min === 0 ? `${h} h` : `${h} h ${min} min`;
}

function godzina(dataGodzina) {
  return dataGodzina.slice(11, 16); // "2026-12-14T06:00" -> "06:00"
}

function dataPoPolsku(dataGodzina) {
  return new Date(dataGodzina).toLocaleDateString('pl-PL', { dateStyle: 'medium' });
}

// Wybór łowiska (PZW / komercyjne) jest od wersji 30 w wybor-lowiska.js: wyborLowiskaWyprawy.

// Lista metod w formularzu wyprawy – z tego samego słownika co połowy (app.js).
for (const [klucz, nazwa] of Object.entries(NAZWY_METOD)) {
  const opcja = document.createElement('option');
  opcja.value = klucz;
  opcja.textContent = nazwa;
  poleWyprawaMetoda.append(opcja);
}

// ---------------------------------------------------------------------
// Rysowanie zakładki
// ---------------------------------------------------------------------
async function odswiezWyprawy() {
  const wyprawy = await pobierzWszystkie('wyprawy');
  const polowy = await pobierzPolowy();
  const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));
  const trwajaca = trwajacaWyprawa(wyprawy);

  await wyborLowiskaWyprawy.odswiez();

  // --- Trwająca wyprawa: karta „Zakończ” zamiast formularza „Rozpocznij” ---
  sekcjaTrwajaca.hidden = !trwajaca;
  // "!!" zamienia obiekt/null na prawda/fałsz. Podczas edycji formularz jest widoczny zawsze.
  sekcjaNowaWyprawa.hidden = !!trwajaca && !edytowanaWyprawa;
  pasekWyprawy.hidden = !trwajaca;

  if (trwajaca) {
    const nazwa = mapaLowisk.get(trwajaca.lowiskoId)?.nazwa || trwajaca.lowisko;
    const ile = polowy.filter((p) => p.wyprawaId === trwajaca.id).length;
    opisTrwajacej.textContent =
      `${nazwa} · ${NAZWY_METOD[trwajaca.metoda]} · od ${godzina(trwajaca.start)} ` +
      `(${dataPoPolsku(trwajaca.start)}) · połowy: ${ile}`;
    pasekWyprawy.textContent =
      `Trwa wyprawa: ${nazwa}, od ${godzina(trwajaca.start)}. Połowy z tego łowiska przypiszą się do niej.`;
    if (!poleKoniecTrwajacej.value) poleKoniecTrwajacej.value = terazLokalnie();
  }

  // --- Historia wypraw ---
  wyprawy.sort((a, b) => b.start.localeCompare(a.start));
  listaWypraw.innerHTML = '';
  if (wyprawy.length === 0) {
    listaWypraw.innerHTML = '<li>Nie masz jeszcze żadnych wypraw.</li>';
    return;
  }

  for (const w of wyprawy) {
    const lowisko = mapaLowisk.get(w.lowiskoId);
    const ryby = polowy.filter((p) => p.wyprawaId === w.id);
    const li = document.createElement('li');

    const dodajLinijke = (klasa, tekst) => {
      const el = document.createElement('div');
      el.className = klasa;
      el.textContent = tekst;
      li.append(el);
    };

    dodajLinijke('polow-tytul', `${lowisko ? lowisko.nazwa : w.lowisko} – ${dataPoPolsku(w.start)}`);

    const czas = w.koniec
      ? `${godzina(w.start)}–${godzina(w.koniec)} (${czasTrwania(w.start, w.koniec)})`
      : `od ${godzina(w.start)}, trwa`;
    dodajLinijke('polow-szczegoly', `${czas} · ${NAZWY_METOD[w.metoda]}`);
    // Wersja 27: rodzaj łowiska, np. „Łowisko PZW: Okręg Katowice · 013 Paprocany”.
    if (lowisko && lowisko.rodzaj === 'wlasne') dodajLinijke('polow-szczegoly', 'Łowisko komercyjne / własne');
    else if (lowisko && lowisko.rodzaj === 'pzw') {
      dodajLinijke('polow-szczegoly', `Łowisko PZW: ${opisPrzepisowLowiska(lowisko)}`); // okregi.js
    }

    // Wynik wyprawy: lista ryb albo „bez ryby”.
    if (ryby.length === 0) {
      dodajLinijke('wynik-wyprawy', w.koniec ? 'Wynik: bez ryby' : 'Wynik: jeszcze bez ryby');
    } else {
      const opisy = ryby
        .sort((a, b) => a.dataGodzina.localeCompare(b.dataGodzina))
        .map((p) => (p.wagaKg != null ? `${p.gatunek} ${poPolsku(p.wagaKg)} kg` : p.gatunek));
      dodajLinijke('wynik-wyprawy', `Wynik: ${polowyOdmiana(ryby.length)} – ${opisy.join(', ')}`);
    }

    // Pogoda z godziny rozpoczęcia (ta sama funkcja opisu co przy połowach).
    if (w.warunki) {
      dodajLinijke('polow-szczegoly', `Pogoda na starcie: ${tekstPogody(w.warunki)}`);
    } else if (w.gps || lowisko?.gps) {
      dodajLinijke('polow-szczegoly', 'Pogoda: czeka na internet, uzupełni się automatycznie');
    } else {
      dodajLinijke('polow-szczegoly', 'Pogoda: brak GPS łowiska');
    }
    const k = w.ksiezyc || obliczFazeKsiezyca(w.start);
    dodajLinijke('polow-szczegoly', `Księżyc: ${k.nazwa} (oświetlenie ${k.oswietlenieProc}%)`);
    if (w.notatka) dodajLinijke('polow-szczegoly', `Notatka: ${w.notatka}`);

    const przyciski = document.createElement('div');
    przyciski.className = 'male-przyciski';
    const usun = document.createElement('button');
    usun.type = 'button';
    usun.className = 'przycisk-usun';
    usun.textContent = 'Usuń wyprawę';
    usun.addEventListener('click', () => usunWyprawe(w, ryby));

    const edytuj = document.createElement('button');
    edytuj.type = 'button';
    edytuj.className = 'przycisk-drugorzedny';
    edytuj.textContent = 'Edytuj';
    edytuj.addEventListener('click', () => rozpocznijEdycjeWyprawy(w));

    przyciski.append(edytuj, usun);
    li.append(przyciski);

    listaWypraw.append(li);
  }
}

// Gdy trwa wyprawa, formularz połowu dostaje jej łowisko i metodę,
// żeby nie wybierać ich przy każdej rybie.
async function ustawFormularzPolowuDlaWyprawy() {
  const trwajaca = trwajacaWyprawa(await pobierzWszystkie('wyprawy'));
  if (!trwajaca) return;
  const lowisko = (await pobierzWszystkie('lowiska')).find((l) => l.id === trwajaca.lowiskoId);
  await wyborLowiskaPolowu.ustaw(lowisko || null); // wybor-lowiska.js: rodzaj, okręg i woda
  if (formularz.metoda.value !== trwajaca.metoda) {
    formularz.metoda.value = trwajaca.metoda;
    narysujPolaMetody(trwajaca.metoda);
  }
}

// Zapisuje nową wyprawę w bazie i dopisuje do niej pasujące połowy. Zwraca liczbę tych połowów.
// Wersja 31: wydzielone z formularza wyprawy, bo tak samo zapisuje się wyprawa z pytania po połowie.
async function dodajWyprawe(lowisko, metoda, start, koniec, notatka) {
  const wyprawa = {
    lowiskoId: lowisko.id,
    lowisko: lowisko.nazwa, // nazwa jako tekst, na wszelki wypadek (jak przy połowach)
    metoda,
    start,
    koniec, // null = wyprawa trwa
    notatka,
    ksiezyc: obliczFazeKsiezyca(start),
    warunki: null, // pogoda dopisze się w tle
    utworzono: new Date().toISOString(),
  };
  wyprawa.id = await dodajRekord('wyprawy', wyprawa);
  return przypiszPolowyDoWyprawy(wyprawa);
}

// ---------------------------------------------------------------------
// Rozpoczęcie wyprawy (albo zapis całej wyprawy „po fakcie”)
// ---------------------------------------------------------------------
formularzWyprawy.addEventListener('submit', async (zdarzenie) => {
  zdarzenie.preventDefault();

  const wybor = poleWyprawaLowisko.value; // 'moje:12', 'pzw:013', 'nowe' albo ''
  const brakNazwy = wyborLowiskaWyprawy.brakNazwy(); // zaznacza też pole na czerwono
  const metoda = poleWyprawaMetoda.value;
  const start = poleWyprawaStart.value;
  const koniec = poleWyprawaKoniec.value || null; // puste = wyprawa trwa

  // Sprawdzanie pól
  const bledy = [];
  poleWyprawaLowisko.classList.toggle('blad', wybor === '');
  poleWyprawaMetoda.classList.toggle('blad', metoda === '');
  poleWyprawaStart.classList.toggle('blad', start === '');
  poleWyprawaKoniec.classList.toggle('blad', !!koniec && koniec <= start);
  if (wybor === '') bledy.push('Wybierz łowisko.');
  if (brakNazwy) bledy.push('Wpisz nazwę łowiska.');
  if (metoda === '') bledy.push('Wybierz metodę.');
  if (start === '') bledy.push('Podaj godzinę rozpoczęcia.');
  if (koniec && start && koniec <= start) bledy.push('Koniec musi być później niż rozpoczęcie.');
  if (bledy.length > 0) { pokazKomunikatWyprawy(komunikatWyprawy, bledy.join(' '), false); return; }

  // Edycja istniejącej wyprawy ma osobną funkcję (niżej).
  if (edytowanaWyprawa) {
    await zapiszEdycjeWyprawy(metoda, start, koniec);
    return;
  }

  const wyprawy = await pobierzWszystkie('wyprawy');
  if (!koniec && trwajacaWyprawa(wyprawy)) {
    pokazKomunikatWyprawy(komunikatWyprawy, 'Najpierw zakończ trwającą wyprawę.', false);
    return;
  }

  // Wersja 27: łowisko z listy; woda z wykazu albo nowa nazwa zapisze się przy okazji.
  let lowisko, dodane;
  try {
    const wynik = await wyborLowiskaWyprawy.zapiszLowisko();
    if (wynik.blad) { pokazKomunikatWyprawy(komunikatWyprawy, wynik.blad, false); return; }
    ({ lowisko, dodane } = wynik);
  } catch (blad) {
    console.error('Błąd zapisu łowiska wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać łowiska.', false);
    return;
  }
  let uwaga = '';

  // Łowisko bez GPS: przy wyprawie rozpoczynanej teraz bierzemy położenie telefonu
  // i od razu zapisujemy je w łowisku – przyda się przy kolejnych wyprawach.
  if (!lowisko.gps && !koniec) {
    pokazKomunikatWyprawy(komunikatWyprawy, 'Łowisko nie ma GPS – pobieram położenie telefonu…', true);
    try {
      const gps = await pobierzPolozenie();
      lowisko.gps = { lat: gps.lat, lon: gps.lon };
      await zapiszRekord('lowiska', lowisko);
      uwaga = ' Zapisano też GPS łowiska.';
    } catch (blad) {
      console.warn('Brak położenia GPS:', blad);
      uwaga = ' Łowisko nie ma GPS, więc pogoda się nie pobierze (uzupełnij GPS w zakładce Łowiska).';
    }
  }

  // Wyprawa po fakcie: położenia telefonu nie bierzemy, bo jesteś już gdzie indziej.
  if (!lowisko.gps && koniec) uwaga = ' Łowisko nie ma GPS – uzupełnij go w zakładce Łowiska, wtedy pobierze się pogoda.';

  try {
    const przypisane = await dodajWyprawe(lowisko, metoda, start, koniec, poleWyprawaNotatka.value.trim());

    const tekst = koniec ? 'Zapisano wyprawę.' : 'Wyprawa rozpoczęta. Udanych połowów!';
    pokazKomunikatWyprawy(komunikatWyprawy,
      tekst + (dodane ? ` Dodano „${lowisko.nazwa}” do Twoich łowisk.` : '') + (przypisane ? ` Przypisane połowy: ${przypisane}.` : '') + uwaga, uwaga === '' || !!lowisko.gps);

    formularzWyprawy.reset();
    poleWyprawaStart.value = terazLokalnie();
    await wyborLowiskaWyprawy.ustaw(null);
    await odswiezWyprawy();
    await odswiezPoDodaniuLowiska(); // przed wierszem niżej – łowisko musi już być na liście w formularzu połowu
    await ustawFormularzPolowuDlaWyprawy();
    uzupelnijBrakujacaPogode();
  } catch (blad) {
    console.error('Błąd zapisu wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać wyprawy.', false);
  }
});

// ---------------------------------------------------------------------
// Edycja wyprawy
// ---------------------------------------------------------------------
// "Edytuj" wpisuje dane wyprawy do formularza „Nowa wyprawa”, który na czas
// edycji zmienia nagłówek i przycisk. Edytować można też trwającą wyprawę.
async function rozpocznijEdycjeWyprawy(wyprawa) {
  edytowanaWyprawa = wyprawa;
  const lowisko = (await pobierzWszystkie('lowiska')).find((l) => l.id === wyprawa.lowiskoId);
  await wyborLowiskaWyprawy.ustaw(lowisko || null);
  poleWyprawaMetoda.value = wyprawa.metoda;
  poleWyprawaStart.value = wyprawa.start;
  poleWyprawaKoniec.value = wyprawa.koniec || '';
  poleWyprawaNotatka.value = wyprawa.notatka || '';

  document.getElementById('naglowek-formularza-wyprawy').textContent = 'Edytuj wyprawę';
  document.getElementById('przycisk-zapisz-wyprawe').textContent = 'Zapisz zmiany';
  document.getElementById('przycisk-anuluj-wyprawe').hidden = false;
  sekcjaNowaWyprawa.hidden = false;
  pokazKomunikatWyprawy(komunikatWyprawy, '', true);
  sekcjaNowaWyprawa.scrollIntoView({ behavior: 'smooth' });
}

async function zakonczEdycjeWyprawy() {
  edytowanaWyprawa = null;
  formularzWyprawy.reset();
  poleWyprawaStart.value = terazLokalnie();
  await wyborLowiskaWyprawy.ustaw(null);
  document.getElementById('naglowek-formularza-wyprawy').textContent = 'Nowa wyprawa';
  document.getElementById('przycisk-zapisz-wyprawe').textContent = 'Rozpocznij / zapisz wyprawę';
  document.getElementById('przycisk-anuluj-wyprawe').hidden = true;
  await odswiezWyprawy(); // przywraca właściwą widoczność formularza
}

async function zapiszEdycjeWyprawy(metoda, start, koniec) {
  const stara = edytowanaWyprawa;

  // Usunięcie końca zrobiłoby z wyprawy trwającą – a naraz może trwać tylko jedna.
  const inneTrwajace = (await pobierzWszystkie('wyprawy'))
    .filter((w) => !w.koniec && w.id !== stara.id);
  if (!koniec && inneTrwajace.length > 0) {
    pokazKomunikatWyprawy(komunikatWyprawy, 'Trwa inna wyprawa. Podaj koniec tej wyprawy.', false);
    return;
  }

  let lowisko, dodane;
  try {
    const wynik = await wyborLowiskaWyprawy.zapiszLowisko();
    if (wynik.blad) { pokazKomunikatWyprawy(komunikatWyprawy, wynik.blad, false); return; }
    ({ lowisko, dodane } = wynik);
  } catch (blad) {
    console.error('Błąd zapisu łowiska wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać łowiska.', false);
    return;
  }
  const lowiskoId = lowisko.id;
  // { ...stara, ... } – kopia starej wyprawy z podmienionymi polami.
  // Numer (id) i chwila utworzenia zostają, więc kopie zapasowe rozpoznają tę samą wyprawę.
  const nowa = {
    ...stara,
    lowiskoId,
    lowisko: lowisko.nazwa,
    metoda,
    start,
    koniec,
    notatka: poleWyprawaNotatka.value.trim(),
    ksiezyc: obliczFazeKsiezyca(start),
  };
  // Pogoda dotyczy miejsca i godziny startu. Gdy się zmieniły, pobierzemy ją od nowa.
  if (start !== stara.start || lowiskoId !== stara.lowiskoId) nowa.warunki = null;

  try {
    await zapiszRekord('wyprawy', nowa);

    // Przypisanie połowów od nowa: połowy, które już nie pasują (np. po skróceniu
    // wyprawy), tracą przypisanie, a nowe pasujące zostają dopisane.
    let odpiete = 0;
    for (const polow of await pobierzPolowy()) {
      if (polow.wyprawaId === nowa.id && !znajdzWyprawe(polow, [nowa])) {
        polow.wyprawaId = null;
        await aktualizujPolow(polow);
        odpiete++;
      }
    }
    const dopiete = await przypiszPolowyDoWyprawy(nowa);

    let tekst = 'Zapisano zmiany wyprawy.';
    if (dodane) tekst += ` Dodano „${lowisko.nazwa}” do Twoich łowisk.`;
    if (dopiete) tekst += ` Dopisane połowy: ${dopiete}.`;
    if (odpiete) tekst += ` Połowy poza czasem lub łowiskiem wyprawy (${odpiete}) są teraz bez wyprawy.`;

    await zakonczEdycjeWyprawy();
    pokazKomunikatWyprawy(komunikatWyprawy, tekst, true);
    await odswiezPoDodaniuLowiska();
    await ustawFormularzPolowuDlaWyprawy();
    uzupelnijBrakujacaPogode();
  } catch (blad) {
    console.error('Błąd zapisu zmian wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać zmian.', false);
  }
}

document.getElementById('przycisk-anuluj-wyprawe').addEventListener('click', async () => {
  await zakonczEdycjeWyprawy();
  pokazKomunikatWyprawy(komunikatWyprawy, '', true);
});

// ---------------------------------------------------------------------
// Zakończenie trwającej wyprawy
// ---------------------------------------------------------------------
document.getElementById('przycisk-zakoncz-wyprawe').addEventListener('click', async () => {
  const trwajaca = trwajacaWyprawa(await pobierzWszystkie('wyprawy'));
  if (!trwajaca) return;

  const koniec = poleKoniecTrwajacej.value;
  if (!koniec || koniec <= trwajaca.start) {
    poleKoniecTrwajacej.classList.add('blad');
    pokazKomunikatWyprawy(komunikatTrwajacej, 'Koniec musi być później niż rozpoczęcie.', false);
    return;
  }
  poleKoniecTrwajacej.classList.remove('blad');

  trwajaca.koniec = koniec;
  const notatka = poleNotatkaTrwajacej.value.trim();
  if (notatka) trwajaca.notatka = trwajaca.notatka ? `${trwajaca.notatka} ${notatka}` : notatka;

  try {
    await zapiszRekord('wyprawy', trwajaca);
    await przypiszPolowyDoWyprawy(trwajaca);
    poleKoniecTrwajacej.value = '';
    poleNotatkaTrwajacej.value = '';
    pokazKomunikatWyprawy(komunikatTrwajacej, '', true);
    pokazKomunikatWyprawy(komunikatWyprawy,
      `Wyprawa zakończona (${czasTrwania(trwajaca.start, koniec)}).`, true);
    await odswiezWyprawy();
  } catch (blad) {
    console.error('Błąd zakończenia wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatTrwajacej, 'Nie udało się zakończyć wyprawy.', false);
  }
});

// ---------------------------------------------------------------------
// Usuwanie wyprawy
// ---------------------------------------------------------------------
// Połowy NIE są usuwane – tracą tylko przypisanie do wyprawy.
async function usunWyprawe(wyprawa, ryby) {
  const pytanie = ryby.length
    ? `Usunąć wyprawę? Jej połowy (${ryby.length}) zostaną w dzienniku, tylko bez wyprawy.`
    : 'Usunąć wyprawę?';
  if (!confirm(pytanie)) return;

  for (const polow of ryby) {
    polow.wyprawaId = null;
    await aktualizujPolow(polow);
  }
  await usunRekord('wyprawy', wyprawa.id);
  if (edytowanaWyprawa && edytowanaWyprawa.id === wyprawa.id) await zakonczEdycjeWyprawy();
  pokazKomunikatWyprawy(komunikatWyprawy, 'Usunięto wyprawę.', true);
  await odswiezWyprawy();
}

// ---------------------------------------------------------------------
// Pogoda wypraw (z godziny rozpoczęcia)
// ---------------------------------------------------------------------
// Wywoływana z uzupelnijBrakujacaPogode() w app.js. Położenie: GPS łowiska.
// Zwraca true, jeśli coś dopisano.
async function uzupelnijPogodeWypraw() {
  const wyprawy = await pobierzWszystkie('wyprawy');
  const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));
  const teraz = new Date();
  let cosZmieniono = false;

  for (const w of wyprawy) {
    if (w.warunki) continue;
    const gps = w.gps || mapaLowisk.get(w.lowiskoId)?.gps;
    if (!gps || new Date(w.start) > teraz) continue;
    try {
      w.warunki = await pobierzWarunki(gps, w.start);
      w.warunki.zrodloPolozenia = 'łowisko';
      await zapiszRekord('wyprawy', w);
      cosZmieniono = true;
    } catch (blad) {
      console.warn(`Nie udało się pobrać pogody dla wyprawy nr ${w.id}:`, blad);
    }
  }
  return cosZmieniono;
}

poleWyprawaStart.value = terazLokalnie();

// ---------------------------------------------------------------------
// Pytanie o wyprawę po zapisie połowu (wersja 31)
// ---------------------------------------------------------------------
// Pojawia się, gdy nowy połów ma łowisko, ale nie pasuje do żadnej wyprawy.
// Są dwa przypadki:
//   • jesteś nad wodą – aplikacja proponuje rozpoczęcie wyprawy (koniec może być pusty),
//   • połów wpisany po fakcie albo trwa już inna wyprawa – trzeba podać też koniec,
//     bo naraz może trwać tylko jedna wyprawa.
const pytanieWyprawa = document.getElementById('pytanie-wyprawa');
const polePytanieStart = document.getElementById('pytanie-wyprawa-start');
const polePytanieKoniec = document.getElementById('pytanie-wyprawa-koniec');
const komunikatPytania = document.getElementById('pytanie-wyprawa-komunikat');
const wynikPytania = document.getElementById('pytanie-wyprawa-wynik');

// Czego dotyczy widoczne pytanie: { polowId, koniecWymagany } albo null.
let pytanieDotyczy = null;
// Łowiska i dni, dla których wybrano „Nie teraz” – nie pytamy o nie przy każdej rybie.
// Set to zbiór bez powtórzeń. Znika po zamknięciu aplikacji.
const odlozonePytania = new Set();

function kluczPytania(polow) {
  return `${polow.lowiskoId}|${polow.dataGodzina.slice(0, 10)}`; // np. "12|2026-12-30"
}

function ukryjPytanieOWyprawe() {
  pytanieDotyczy = null;
  pytanieWyprawa.hidden = true;
  wynikPytania.hidden = true;
}

// Wywoływana z app.js po zapisie nowego połowu.
// nadWoda – czy przy zapisie było zaznaczone „Jestem nad wodą”.
async function zapytajOWyprawe(polow, lowisko, nadWoda) {
  ukryjPytanieOWyprawe();
  if (polow.wyprawaId != null || !lowisko || odlozonePytania.has(kluczPytania(polow))) return;

  const wyprawy = await pobierzWszystkie('wyprawy');
  const trwajaca = trwajacaWyprawa(wyprawy);
  const dzien = polow.dataGodzina.slice(0, 10);

  // „Teraz” = nad wodą i połów z ostatnich 12 godzin. 3600000 to liczba milisekund w godzinie.
  const ileGodzinTemu = (new Date() - new Date(polow.dataGodzina)) / 3600000;
  const teraz = nadWoda && ileGodzinTemu >= 0 && ileGodzinTemu <= 12;
  const koniecWymagany = !teraz || !!trwajaca;

  // Podpowiedź rozpoczęcia: najwcześniejszy połów bez wyprawy z tego dnia i łowiska.
  // Prawdziwej godziny aplikacja nie zna, dlatego prosi o poprawienie.
  const godzinyPolowow = (await pobierzPolowy())
    .filter((p) => p.wyprawaId == null && p.lowiskoId === polow.lowiskoId && p.dataGodzina.slice(0, 10) === dzien)
    .map((p) => p.dataGodzina)
    .sort();
  polePytanieStart.value = godzinyPolowow[0] || polow.dataGodzina;
  polePytanieKoniec.value = '';

  const opis = ['Ten połów nie należy do żadnej wyprawy. Popraw godzinę rozpoczęcia na prawdziwy początek łowienia.'];
  if (trwajaca) opis.push(`Trwa już inna wyprawa (${trwajaca.lowisko}), więc podaj też koniec tej.`);
  const tegoDnia = wyprawy.find((w) => w.lowiskoId === polow.lowiskoId && w.start.slice(0, 10) === dzien);
  if (tegoDnia) {
    opis.push(`Masz już tego dnia wyprawę na tym łowisku (${godzina(tegoDnia.start)}–${tegoDnia.koniec ? godzina(tegoDnia.koniec) : 'trwa'}). ` +
      'Jeśli to ta sama, wybierz „Nie teraz” i popraw jej godziny w zakładce Wyprawy.');
  }

  document.getElementById('pytanie-wyprawa-tytul').textContent = koniecWymagany
    ? `Dodać wyprawę na łowisko „${lowisko.nazwa}”?`
    : `Rozpocząć wyprawę na łowisku „${lowisko.nazwa}”?`;
  document.getElementById('pytanie-wyprawa-opis').textContent = opis.join(' ');
  document.getElementById('pytanie-wyprawa-koniec-etykieta').textContent =
    koniecWymagany ? 'Koniec *' : 'Koniec (zostaw puste, jeśli jeszcze łowisz)';
  document.getElementById('pytanie-wyprawa-tak').textContent = koniecWymagany ? 'Dodaj wyprawę' : 'Rozpocznij wyprawę';
  polePytanieStart.classList.remove('blad');
  polePytanieKoniec.classList.remove('blad');
  pokazKomunikatWyprawy(komunikatPytania, '', true);

  pytanieDotyczy = { polowId: polow.id, koniecWymagany };
  pytanieWyprawa.hidden = false;
  pytanieWyprawa.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); // przewiń tylko, gdy nie widać
}

document.getElementById('pytanie-wyprawa-nie').addEventListener('click', async () => {
  const polow = pytanieDotyczy && (await pobierzPolowy()).find((p) => p.id === pytanieDotyczy.polowId);
  if (polow) odlozonePytania.add(kluczPytania(polow));
  ukryjPytanieOWyprawe();
});

pytanieWyprawa.addEventListener('submit', async (zdarzenie) => {
  zdarzenie.preventDefault();
  if (!pytanieDotyczy) return;
  const { polowId, koniecWymagany } = pytanieDotyczy;
  const start = polePytanieStart.value;
  const koniec = polePytanieKoniec.value || null;

  try {
    // Czytamy połów z bazy jeszcze raz – od zadania pytania mógł się zmienić.
    const polow = (await pobierzPolowy()).find((p) => p.id === polowId);
    const lowisko = polow && (await pobierzWszystkie('lowiska')).find((l) => l.id === polow.lowiskoId);
    if (!lowisko || polow.wyprawaId != null) { ukryjPytanieOWyprawe(); return; }

    // Wyprawa musi obejmować godzinę połowu, inaczej połów by do niej nie trafił.
    const godzinaPolowu = `${godzina(polow.dataGodzina)}, ${dataPoPolsku(polow.dataGodzina)}`;
    const bledy = [];
    const zlyStart = !start || start > polow.dataGodzina;
    if (!start) bledy.push('Podaj godzinę rozpoczęcia.');
    else if (zlyStart) bledy.push(`Rozpoczęcie nie może być później niż połów (${godzinaPolowu}).`);
    let zlyKoniec = false;
    if (!koniec && koniecWymagany) { zlyKoniec = true; bledy.push('Podaj koniec wyprawy.'); }
    else if (koniec && koniec < polow.dataGodzina) { zlyKoniec = true; bledy.push(`Koniec nie może być wcześniej niż połów (${godzinaPolowu}).`); }
    else if (koniec && start && koniec <= start) { zlyKoniec = true; bledy.push('Koniec musi być później niż rozpoczęcie.'); }
    // Inna wyprawa mogła się zacząć, gdy pytanie było na ekranie.
    if (!koniec && !koniecWymagany && trwajacaWyprawa(await pobierzWszystkie('wyprawy'))) {
      zlyKoniec = true;
      bledy.push('Trwa już inna wyprawa, więc podaj też koniec tej.');
    }
    polePytanieStart.classList.toggle('blad', zlyStart);
    polePytanieKoniec.classList.toggle('blad', zlyKoniec);
    if (bledy.length > 0) { pokazKomunikatWyprawy(komunikatPytania, bledy.join(' '), false); return; }

    // Łowisko bez położenia dostaje GPS połowu – przyda się do pogody wyprawy.
    if (!lowisko.gps && polow.gps) {
      lowisko.gps = { lat: polow.gps.lat, lon: polow.gps.lon };
      await zapiszRekord('lowiska', lowisko);
    }

    ukryjPytanieOWyprawe(); // od razu, żeby drugie stuknięcie nie dodało wyprawy dwa razy
    const przypisane = await dodajWyprawe(lowisko, polow.metoda, start, koniec, '');
    wynikPytania.textContent = (koniec ? 'Zapisano wyprawę.' : 'Wyprawa rozpoczęta. Zakończysz ją w zakładce Wyprawy.') +
      ` Przypisane połowy: ${przypisane}.`;
    wynikPytania.hidden = false;

    await odswiezListe();
    await odswiezWyprawy();
    await odswiezPoDodaniuLowiska();
    uzupelnijBrakujacaPogode();
  } catch (blad) {
    console.error('Błąd zapisu wyprawy z pytania:', blad);
    pytanieWyprawa.hidden = false;
    pytanieDotyczy = { polowId, koniecWymagany };
    pokazKomunikatWyprawy(komunikatPytania, 'Nie udało się zapisać wyprawy.', false);
  }
});
