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

// Wypełnia listę wyboru łowisk w formularzu wyprawy.
async function wypelnijLowiskaWyprawy() {
  const lowiska = await pobierzWszystkie('lowiska');
  lowiska.sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
  const wybrane = poleWyprawaLowisko.value;
  poleWyprawaLowisko.innerHTML = '<option value="">– wybierz –</option>';
  for (const l of lowiska) {
    const opcja = document.createElement('option');
    opcja.value = l.id;
    opcja.textContent = l.nazwa;
    poleWyprawaLowisko.append(opcja);
  }
  if (lowiska.some((l) => String(l.id) === wybrane)) poleWyprawaLowisko.value = wybrane;
}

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

  await wypelnijLowiskaWyprawy();

  // --- Trwająca wyprawa: karta „Zakończ” zamiast formularza „Rozpocznij” ---
  sekcjaTrwajaca.hidden = !trwajaca;
  sekcjaNowaWyprawa.hidden = !!trwajaca; // "!!" zamienia obiekt/null na prawda/fałsz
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
    przyciski.append(usun);
    li.append(przyciski);

    listaWypraw.append(li);
  }
}

// Gdy trwa wyprawa, formularz połowu dostaje jej łowisko i metodę,
// żeby nie wybierać ich przy każdej rybie.
async function ustawFormularzPolowuDlaWyprawy() {
  const trwajaca = trwajacaWyprawa(await pobierzWszystkie('wyprawy'));
  if (!trwajaca) return;
  formularz.lowisko.value = trwajaca.lowiskoId;
  if (formularz.metoda.value !== trwajaca.metoda) {
    formularz.metoda.value = trwajaca.metoda;
    narysujPolaMetody(trwajaca.metoda);
  }
}

// ---------------------------------------------------------------------
// Rozpoczęcie wyprawy (albo zapis całej wyprawy „po fakcie”)
// ---------------------------------------------------------------------
formularzWyprawy.addEventListener('submit', async (zdarzenie) => {
  zdarzenie.preventDefault();

  const lowiskoId = poleWyprawaLowisko.value ? Number(poleWyprawaLowisko.value) : null;
  const metoda = poleWyprawaMetoda.value;
  const start = poleWyprawaStart.value;
  const koniec = poleWyprawaKoniec.value || null; // puste = wyprawa trwa

  // Sprawdzanie pól
  const bledy = [];
  poleWyprawaLowisko.classList.toggle('blad', lowiskoId === null);
  poleWyprawaMetoda.classList.toggle('blad', metoda === '');
  poleWyprawaStart.classList.toggle('blad', start === '');
  poleWyprawaKoniec.classList.toggle('blad', !!koniec && koniec <= start);
  if (lowiskoId === null) bledy.push('Wybierz łowisko (nowe dodasz w zakładce Łowiska).');
  if (metoda === '') bledy.push('Wybierz metodę.');
  if (start === '') bledy.push('Podaj godzinę rozpoczęcia.');
  if (koniec && start && koniec <= start) bledy.push('Koniec musi być później niż rozpoczęcie.');
  if (bledy.length > 0) { pokazKomunikatWyprawy(komunikatWyprawy, bledy.join(' '), false); return; }

  const wyprawy = await pobierzWszystkie('wyprawy');
  if (!koniec && trwajacaWyprawa(wyprawy)) {
    pokazKomunikatWyprawy(komunikatWyprawy, 'Najpierw zakończ trwającą wyprawę.', false);
    return;
  }

  const lowiska = await pobierzWszystkie('lowiska');
  const lowisko = lowiska.find((l) => l.id === lowiskoId);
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

  const wyprawa = {
    lowiskoId,
    lowisko: lowisko.nazwa, // nazwa jako tekst, na wszelki wypadek (jak przy połowach)
    metoda,
    start,
    koniec,
    notatka: poleWyprawaNotatka.value.trim(),
    ksiezyc: obliczFazeKsiezyca(start),
    warunki: null, // pogoda dopisze się w tle
    utworzono: new Date().toISOString(),
  };

  try {
    wyprawa.id = await dodajRekord('wyprawy', wyprawa);
    const przypisane = await przypiszPolowyDoWyprawy(wyprawa);

    const tekst = koniec ? 'Zapisano wyprawę.' : 'Wyprawa rozpoczęta. Udanych połowów!';
    pokazKomunikatWyprawy(komunikatWyprawy,
      tekst + (przypisane ? ` Przypisane połowy: ${przypisane}.` : '') + uwaga, uwaga === '' || !!lowisko.gps);

    formularzWyprawy.reset();
    poleWyprawaStart.value = terazLokalnie();
    await odswiezWyprawy();
    await ustawFormularzPolowuDlaWyprawy();
    await odswiezListeLowisk();
    uzupelnijBrakujacaPogode();
  } catch (blad) {
    console.error('Błąd zapisu wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać wyprawy.', false);
  }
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
