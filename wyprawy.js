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

// ---------------------------------------------------------------------
// Wybór łowiska: PZW albo komercyjne (wersja 27)
// ---------------------------------------------------------------------
// Lista rozwijana miesza dwa źródła, dlatego wartość opcji mówi, skąd ona jest:
//   'moje:12'  – łowisko nr 12 zapisane w zakładce Łowiska,
//   'pzw:013'  – woda z wykazu okręgu (okregi-pzw.js), jeszcze niezapisana,
//   'nowe'     – użytkownik wpisze nazwę sam,
//   ''         – nic nie wybrano.
// Wyprawa zawsze wskazuje zapisane łowisko (lowiskoId). Dlatego przy 'pzw:' i 'nowe'
// lowiskoDlaWyprawy() najpierw dodaje łowisko do zakładki Łowiska.
const poleWyprawaOkreg = document.getElementById('wyprawa-okreg');
const poleWyprawaNazwa = document.getElementById('wyprawa-nazwa');
const blokWyprawaOkreg = document.getElementById('blok-wyprawa-okreg');
const blokWyprawaNazwa = document.getElementById('blok-wyprawa-nazwa');
const listaZasadWyprawy = document.getElementById('wyprawa-zasady');
const polaRodzajuWyprawy = document.querySelectorAll('input[name="wyprawa-rodzaj"]');

// 'pzw' albo 'wlasne' (tak samo nazywa się pole rodzaj w bazie łowisk)
function rodzajWyprawy() {
  return document.querySelector('input[name="wyprawa-rodzaj"]:checked').value;
}

// Okręg podpowiadany na starcie: ten z atlasu, a gdy go nie ma – pierwszy z listy.
function domyslnyOkregWyprawy() {
  const zAtlasu = localStorage.getItem(KLUCZ_OKREGU);
  return OKREGI_PZW[zAtlasu] ? zAtlasu : Object.keys(OKREGI_PZW)[0];
}

// Czy zapisane łowisko „l” to woda o tym id z wykazu tego okręgu?
// Łowiska sprzed wersji 19 nie mają okręgu – dla nich liczy się okręg z atlasu.
function toLowiskoZWykazu(l, kluczOkregu, id) {
  const p = przepisyLowiska(l); // okregi.js
  if (p.komercyjne || p.lowiskoPZW !== id) return false;
  return (p.okregPZW || localStorage.getItem(KLUCZ_OKREGU)) === kluczOkregu;
}

// Wypełnia listę wyboru łowisk w formularzu wyprawy, zależnie od rodzaju i okręgu.
// doWybrania – wartość do zaznaczenia; pominięta = zostaje to, co było wybrane.
async function wypelnijLowiskaWyprawy(doWybrania) {
  const lowiska = await pobierzWszystkie('lowiska');
  lowiska.sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
  let wybrane = doWybrania ?? poleWyprawaLowisko.value;

  // Lista okręgów powstaje raz. Nie da się tego zrobić przy wczytywaniu pliku,
  // bo okregi-pzw.js wczytuje się dopiero po wyprawy.js.
  if (poleWyprawaOkreg.options.length === 0) {
    for (const [klucz, okreg] of Object.entries(OKREGI_PZW)) {
      poleWyprawaOkreg.add(new Option(okreg.nazwa, klucz)); // Option(tekst, wartość)
    }
    poleWyprawaOkreg.value = domyslnyOkregWyprawy();
  }

  const pzw = rodzajWyprawy() === 'pzw';
  const kluczOkregu = poleWyprawaOkreg.value;
  const okreg = OKREGI_PZW[kluczOkregu];
  blokWyprawaOkreg.hidden = !pzw;

  // Nagłówek grupy na liście i zapisane łowiska pod nim. Pustej grupy nie dodajemy.
  const dodajGrupe = (tytul, grupaLowisk) => {
    if (grupaLowisk.length === 0) return;
    const grupa = document.createElement('optgroup');
    grupa.label = tytul;
    for (const l of grupaLowisk) grupa.append(new Option(l.nazwa, `moje:${l.id}`));
    poleWyprawaLowisko.append(grupa);
  };
  // Łowiska bez podanego rodzaju (sprzed wersji 19) są na obu listach,
  // bo aplikacja nie wie, czy to PZW, czy komercyjne.
  const bezRodzaju = lowiska.filter((l) => !l.rodzaj);

  poleWyprawaLowisko.innerHTML = '';
  poleWyprawaLowisko.add(new Option('– wybierz –', ''));

  if (pzw) {
    poleWyprawaLowisko.add(new Option('– inna woda okręgu (wpisz nazwę) –', 'nowe'));
    // Łowisko z okręgiem, którego nie ma w danych, pokazujemy zawsze – żeby nie zniknęło.
    dodajGrupe('Moje łowiska PZW', lowiska.filter((l) => l.rodzaj === 'pzw' &&
      (l.okregPZW === kluczOkregu || !OKREGI_PZW[l.okregPZW])));
    dodajGrupe('Moje łowiska bez podanego rodzaju', bezRodzaju);
    // Wody z wykazu; te, które są już w „Moich łowiskach”, pomijamy, żeby nie były dwa razy.
    dolaczOpcjeLowiskPZW(poleWyprawaLowisko, okreg, 'pzw:',
      (z) => lowiska.some((l) => toLowiskoZWykazu(l, kluczOkregu, z.id || z.nr)));
    // Wybrana woda z wykazu mogła w międzyczasie trafić do „Moich łowisk”.
    if (wybrane.startsWith('pzw:')) {
      const zapisane = lowiska.find((l) => toLowiskoZWykazu(l, kluczOkregu, wybrane.slice(4)));
      if (zapisane) wybrane = `moje:${zapisane.id}`;
    }
  } else {
    poleWyprawaLowisko.add(new Option('+ nowe łowisko (wpisz nazwę)', 'nowe'));
    dodajGrupe('Moje łowiska komercyjne', lowiska.filter((l) => l.rodzaj === 'wlasne'));
    dodajGrupe('Moje łowiska bez podanego rodzaju', bezRodzaju);
  }

  // Przywracamy wybór, jeśli nadal jest na liście.
  poleWyprawaLowisko.value = [...poleWyprawaLowisko.options].some((o) => o.value === wybrane) ? wybrane : '';
  await pokazSzczegolyWyboru();
}

// Pole „Nazwa łowiska” (tylko przy 'nowe') i zielona ramka z zasadami wybranej wody.
async function pokazSzczegolyWyboru() {
  const wybor = poleWyprawaLowisko.value;
  blokWyprawaNazwa.hidden = wybor !== 'nowe';
  poleWyprawaNazwa.placeholder = rodzajWyprawy() === 'pzw' ? 'np. Staw Śmieszek' : 'np. Łowisko Karpiowy Raj';

  let zRegulaminu = null;
  if (wybor.startsWith('pzw:')) {
    zRegulaminu = znajdzLowiskoPZW(wybor.slice(4), poleWyprawaOkreg.value);
  } else if (wybor.startsWith('moje:')) {
    const l = (await pobierzWszystkie('lowiska')).find((x) => `moje:${x.id}` === wybor);
    const p = przepisyLowiska(l);
    if (!p.komercyjne) zRegulaminu = znajdzLowiskoPZW(p.lowiskoPZW, p.okregPZW);
    // Odczyt z bazy chwilę trwa – jeśli wybór się w tym czasie zmienił, nic nie pokazujemy.
    if (poleWyprawaLowisko.value !== wybor) return;
  }
  pokazZasadyLowiskaPZW(zRegulaminu, listaZasadWyprawy); // okregi.js
}

// Ustawia rodzaj, okręg i łowisko: puste dla nowej wyprawy (null) albo z edytowanej.
async function ustawMiejsceWyprawy(lowisko) {
  const rodzaj = lowisko && lowisko.rodzaj === 'wlasne' ? 'wlasne' : 'pzw';
  for (const pole of polaRodzajuWyprawy) pole.checked = pole.value === rodzaj;
  poleWyprawaOkreg.value = lowisko && OKREGI_PZW[lowisko.okregPZW] ? lowisko.okregPZW : domyslnyOkregWyprawy();
  poleWyprawaNazwa.value = '';
  await wypelnijLowiskaWyprawy(lowisko ? `moje:${lowisko.id}` : '');
}

// Zwraca { lowisko, dodane } dla tego, co wybrano na liście. Wodę z wykazu i nową nazwę
// zapisuje w zakładce Łowiska. Gdy się nie da – zwraca { blad: 'tekst dla użytkownika' }.
async function lowiskoDlaWyprawy() {
  const wybor = poleWyprawaLowisko.value;
  const lowiska = await pobierzWszystkie('lowiska');

  if (wybor.startsWith('moje:')) {
    const lowisko = lowiska.find((l) => `moje:${l.id}` === wybor);
    return lowisko ? { lowisko, dodane: false } : { blad: 'Tego łowiska już nie ma. Wybierz inne.' };
  }

  const rodzaj = rodzajWyprawy();
  const okregPZW = rodzaj === 'pzw' ? poleWyprawaOkreg.value : null;
  const oTejNazwie = (nazwa) => lowiska.find((l) => kluczNazwy(l.nazwa) === kluczNazwy(nazwa));
  const nowe = { nazwa: '', typWody: '', gps: null, notatka: '', rodzaj, okregPZW, lowiskoPZW: null };

  if (wybor === 'nowe') {
    nowe.nazwa = poleWyprawaNazwa.value.trim();
    const istniejace = oTejNazwie(nowe.nazwa);
    if (istniejace) {
      // To samo łowisko wpisane drugi raz – używamy zapisanego, bez dublowania.
      if (istniejace.rodzaj === rodzaj && (istniejace.okregPZW || null) === okregPZW) {
        return { lowisko: istniejace, dodane: false };
      }
      const jakie = opisPrzepisowLowiska(istniejace) || 'bez podanego rodzaju';
      return { blad: `Masz już łowisko „${istniejace.nazwa}” (${jakie}). Wybierz je z listy albo wpisz inną nazwę.` };
    }
  } else {
    const id = wybor.slice(4); // 'pzw:013' -> '013'
    const zWykazu = znajdzLowiskoPZW(id, okregPZW);
    const zapisane = lowiska.find((l) => toLowiskoZWykazu(l, okregPZW, id));
    if (zapisane) return { lowisko: zapisane, dodane: false };

    nowe.nazwa = nazwaZapisuPZW(zWykazu);
    // Nazwy łowisk nie mogą się powtarzać, a np. „Odra” jest w kilku okręgach.
    // Zajętej nazwie dopisujemy okręg, a gdyby i to nie wystarczyło – id z wykazu.
    if (oTejNazwie(nowe.nazwa)) nowe.nazwa += ` (${OKREGI_PZW[okregPZW].krotko})`;
    if (oTejNazwie(nowe.nazwa)) nowe.nazwa += ` ${id}`;
    nowe.typWody = TYP_Z_REGULAMINU[zWykazu.typ] || '';
    nowe.gps = zWykazu.gps ? { lat: zWykazu.gps.lat, lon: zWykazu.gps.lon } : null;
    nowe.lowiskoPZW = id;
  }

  nowe.utworzono = new Date().toISOString();
  nowe.id = await dodajRekord('lowiska', nowe);
  return { lowisko: nowe, dodane: true };
}

// Po zapisie wyprawy: nowe łowisko ma być widać też w formularzu połowu, na liście i na mapie.
async function odswiezLowiskaPoWyprawie() {
  await odswiezWyborLowiska(); // lowiska.js
  await odswiezListeLowisk();
  await odswiezMape();         // mapa.js
}

for (const pole of polaRodzajuWyprawy) {
  pole.addEventListener('change', () => wypelnijLowiskaWyprawy('').catch(console.error));
}
poleWyprawaOkreg.addEventListener('change', () => wypelnijLowiskaWyprawy('').catch(console.error));
poleWyprawaLowisko.addEventListener('change', () => pokazSzczegolyWyboru().catch(console.error));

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

  const wybor = poleWyprawaLowisko.value; // 'moje:12', 'pzw:013', 'nowe' albo ''
  const brakNazwy = wybor === 'nowe' && poleWyprawaNazwa.value.trim() === '';
  const metoda = poleWyprawaMetoda.value;
  const start = poleWyprawaStart.value;
  const koniec = poleWyprawaKoniec.value || null; // puste = wyprawa trwa

  // Sprawdzanie pól
  const bledy = [];
  poleWyprawaLowisko.classList.toggle('blad', wybor === '');
  poleWyprawaNazwa.classList.toggle('blad', brakNazwy);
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
    const wynik = await lowiskoDlaWyprawy();
    if (wynik.blad) { pokazKomunikatWyprawy(komunikatWyprawy, wynik.blad, false); return; }
    ({ lowisko, dodane } = wynik);
  } catch (blad) {
    console.error('Błąd zapisu łowiska wyprawy:', blad);
    pokazKomunikatWyprawy(komunikatWyprawy, 'Nie udało się zapisać łowiska.', false);
    return;
  }
  const lowiskoId = lowisko.id;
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
      tekst + (dodane ? ` Dodano „${lowisko.nazwa}” do Twoich łowisk.` : '') + (przypisane ? ` Przypisane połowy: ${przypisane}.` : '') + uwaga, uwaga === '' || !!lowisko.gps);

    formularzWyprawy.reset();
    poleWyprawaStart.value = terazLokalnie();
    await ustawMiejsceWyprawy(null);
    await odswiezWyprawy();
    await odswiezLowiskaPoWyprawie(); // przed wierszem niżej – łowisko musi już być na liście w formularzu połowu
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
  await ustawMiejsceWyprawy(lowisko || null);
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
  await ustawMiejsceWyprawy(null);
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
    const wynik = await lowiskoDlaWyprawy();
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
    await odswiezLowiskaPoWyprawie();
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
