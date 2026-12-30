// =====================================================================
// wybor-lowiska.js – wybór łowiska: PZW albo komercyjne (wersja 30)
// =====================================================================
// Ten sam wybór jest w dwóch miejscach: w formularzu połowu i w formularzu wyprawy.
// Kod powstał w wersji 27 w wyprawy.js. Teraz jest tutaj, żeby nie pisać go dwa razy.
//
// Funkcja utworzWyborLowiska() to „fabryka”: dostaje początek nazw pól z index.html
// (np. 'polow' -> pola polow-okreg, polow-nazwa…) i zwraca obiekt z gotowymi działaniami.
// Każdy formularz ma swój obiekt, więc wybór w jednym nie zmienia wyboru w drugim.
//
// Lista rozwijana miesza dwa źródła, dlatego wartość opcji mówi, skąd ona jest:
//   'moje:12'  – łowisko nr 12 zapisane w zakładce Łowiska,
//   'pzw:013'  – woda z wykazu okręgu (okregi-pzw.js), jeszcze niezapisana,
//   'nowe'     – użytkownik wpisze nazwę sam,
//   ''         – nic nie wybrano.
// Połów i wyprawa zawsze wskazują zapisane łowisko (lowiskoId). Dlatego przy 'pzw:' i 'nowe'
// funkcja zapiszLowisko() najpierw dodaje łowisko do zakładki Łowiska.
// =====================================================================

// Okręg podpowiadany na starcie: ten z atlasu, a gdy go nie ma – pierwszy z listy.
function domyslnyOkreg() {
  const zAtlasu = localStorage.getItem(KLUCZ_OKREGU); // okregi.js
  return OKREGI_PZW[zAtlasu] ? zAtlasu : Object.keys(OKREGI_PZW)[0];
}

// Czy zapisane łowisko „l” to woda o tym id z wykazu tego okręgu?
// Łowiska sprzed wersji 19 nie mają okręgu – dla nich liczy się okręg z atlasu.
function toLowiskoZWykazu(l, kluczOkregu, id) {
  const p = przepisyLowiska(l); // okregi.js
  if (p.komercyjne || p.lowiskoPZW !== id) return false;
  return (p.okregPZW || localStorage.getItem(KLUCZ_OKREGU)) === kluczOkregu;
}

// Ustawienia:
//   przedrostek – początek id pól w index.html, np. 'wyprawa' -> 'wyprawa-okreg',
//   idListy     – id listy rozwijanej łowisk,
//   pustaOpcja  – napis pierwszej pozycji, np. '– bez łowiska –',
//   poZmianie   – funkcja wywoływana po każdej zmianie wyboru (może jej nie być).
function utworzWyborLowiska({ przedrostek, idListy, pustaOpcja, poZmianie = () => {} }) {
  const lista = document.getElementById(idListy);
  const poleOkreg = document.getElementById(`${przedrostek}-okreg`);
  const poleNazwa = document.getElementById(`${przedrostek}-nazwa`);
  const blokOkreg = document.getElementById(`blok-${przedrostek}-okreg`);
  const blokNazwa = document.getElementById(`blok-${przedrostek}-nazwa`);
  const listaZasad = document.getElementById(`${przedrostek}-zasady`);
  const polaRodzaju = document.querySelectorAll(`input[name="${przedrostek}-rodzaj"]`);

  // 'pzw' albo 'wlasne' (tak samo nazywa się pole rodzaj w bazie łowisk)
  const rodzaj = () => [...polaRodzaju].find((pole) => pole.checked).value;

  // Zaznacza rodzaj i okręg pasujące do zapisanego łowiska (null = ustawienia początkowe).
  function dopasujRodzajIOkreg(lowisko) {
    const nowy = lowisko && lowisko.rodzaj === 'wlasne' ? 'wlasne' : 'pzw';
    for (const pole of polaRodzaju) pole.checked = pole.value === nowy;
    poleOkreg.value = lowisko && OKREGI_PZW[lowisko.okregPZW] ? lowisko.okregPZW : domyslnyOkreg();
  }

  // Czy zapisane łowisko jest na liście przy obecnym rodzaju i okręgu?
  // Łowiska bez podanego rodzaju (sprzed wersji 19) są na obu listach, bo aplikacja nie wie,
  // czy to PZW, czy komercyjne. Łowisko z nieznanym okręgiem pokazujemy przy każdym okręgu.
  function pasujeDoListy(l) {
    if (!l.rodzaj) return true;
    if (l.rodzaj !== rodzaj()) return false;
    return l.rodzaj === 'wlasne' || l.okregPZW === poleOkreg.value || !OKREGI_PZW[l.okregPZW];
  }

  // Buduje listę łowisk od nowa.
  // doWybrania – wartość do zaznaczenia; pominięta = zostaje to, co było wybrane.
  async function odswiez(doWybrania) {
    const lowiska = await pobierzWszystkie('lowiska');
    lowiska.sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
    let wybrane = doWybrania ?? lista.value;

    // Lista okręgów powstaje raz, przy pierwszym użyciu – okregi-pzw.js wczytuje się po tym pliku.
    if (poleOkreg.options.length === 0) {
      for (const [klucz, okreg] of Object.entries(OKREGI_PZW)) {
        poleOkreg.add(new Option(okreg.nazwa, klucz)); // Option(tekst, wartość)
      }
      poleOkreg.value = domyslnyOkreg();
    }

    // Wybrane łowisko mogło w międzyczasie zmienić rodzaj albo okręg (edycja w zakładce Łowiska).
    // Przełączamy wtedy rodzaj i okręg, żeby wybór nie zniknął po cichu.
    const wybraneMoje = lowiska.find((l) => `moje:${l.id}` === wybrane);
    if (wybraneMoje && !pasujeDoListy(wybraneMoje)) dopasujRodzajIOkreg(wybraneMoje);

    const pzw = rodzaj() === 'pzw';
    const kluczOkregu = poleOkreg.value;
    blokOkreg.hidden = !pzw;

    // Nagłówek grupy na liście i zapisane łowiska pod nim. Pustej grupy nie dodajemy.
    const dodajGrupe = (tytul, grupaLowisk) => {
      if (grupaLowisk.length === 0) return;
      const grupa = document.createElement('optgroup');
      grupa.label = tytul;
      for (const l of grupaLowisk) grupa.append(new Option(l.nazwa, `moje:${l.id}`));
      lista.append(grupa);
    };

    lista.innerHTML = '';
    lista.add(new Option(pustaOpcja, ''));
    lista.add(new Option(pzw ? '– inna woda okręgu (wpisz nazwę) –' : '+ nowe łowisko (wpisz nazwę)', 'nowe'));
    dodajGrupe(pzw ? 'Moje łowiska PZW' : 'Moje łowiska komercyjne',
      lowiska.filter((l) => l.rodzaj && pasujeDoListy(l)));
    dodajGrupe('Moje łowiska bez podanego rodzaju', lowiska.filter((l) => !l.rodzaj));

    if (pzw) {
      // Wody z wykazu; te, które są już w „Moich łowiskach”, pomijamy, żeby nie były dwa razy.
      dolaczOpcjeLowiskPZW(lista, OKREGI_PZW[kluczOkregu], 'pzw:', // okregi.js
        (z) => lowiska.some((l) => toLowiskoZWykazu(l, kluczOkregu, z.id || z.nr)));
      // Wybrana woda z wykazu mogła w międzyczasie trafić do „Moich łowisk”.
      if (wybrane.startsWith('pzw:')) {
        const zapisane = lowiska.find((l) => toLowiskoZWykazu(l, kluczOkregu, wybrane.slice(4)));
        if (zapisane) wybrane = `moje:${zapisane.id}`;
      }
    }

    // Przywracamy wybór, jeśli nadal jest na liście.
    lista.value = [...lista.options].some((o) => o.value === wybrane) ? wybrane : '';
    await pokazSzczegoly();
  }

  // Dane wybranego łowiska BEZ zapisywania: do zasad i ostrzeżeń, zanim połów się zapisze.
  // null = nic nie wybrano.
  async function podglad() {
    const wybor = lista.value;
    if (wybor === '') return null;
    const okregPZW = rodzaj() === 'pzw' ? poleOkreg.value : null;
    if (wybor.startsWith('moje:')) {
      return (await pobierzWszystkie('lowiska')).find((l) => `moje:${l.id}` === wybor) || null;
    }
    const id = wybor.startsWith('pzw:') ? wybor.slice(4) : null; // 'pzw:013' -> '013'
    const zWykazu = id ? znajdzLowiskoPZW(id, okregPZW) : null;
    return {
      rodzaj: rodzaj(),
      okregPZW,
      lowiskoPZW: id,
      typWody: (zWykazu && TYP_Z_REGULAMINU[zWykazu.typ]) || '',
    };
  }

  // Pole „Nazwa łowiska” (tylko przy 'nowe') i zielona ramka z zasadami wybranej wody.
  async function pokazSzczegoly() {
    const wybor = lista.value;
    blokNazwa.hidden = wybor !== 'nowe';
    poleNazwa.placeholder = rodzaj() === 'pzw' ? 'np. Staw Śmieszek' : 'np. Łowisko Karpiowy Raj';

    const l = await podglad();
    // Odczyt z bazy chwilę trwa – jeśli wybór się w tym czasie zmienił, nic nie pokazujemy.
    if (lista.value !== wybor) return;
    const p = przepisyLowiska(l); // okregi.js
    pokazZasadyLowiskaPZW(p.komercyjne ? null : znajdzLowiskoPZW(p.lowiskoPZW, p.okregPZW), listaZasad);
    poZmianie();
  }

  // Ustawia rodzaj, okręg i łowisko: początkowe (null) albo z zapisanego łowiska.
  async function ustaw(lowisko) {
    poleNazwa.value = '';
    dopasujRodzajIOkreg(lowisko);
    await odswiez(lowisko ? `moje:${lowisko.id}` : '');
  }

  // Zwraca { lowisko, dodane } dla tego, co wybrano na liście (lowisko: null = nic nie wybrano).
  // Wodę z wykazu i nową nazwę zapisuje w zakładce Łowiska.
  // Gdy się nie da – zwraca { blad: 'tekst dla użytkownika' }.
  async function zapiszLowisko() {
    const wybor = lista.value;
    if (wybor === '') return { lowisko: null, dodane: false };
    const lowiska = await pobierzWszystkie('lowiska');

    if (wybor.startsWith('moje:')) {
      const lowisko = lowiska.find((l) => `moje:${l.id}` === wybor);
      return lowisko ? { lowisko, dodane: false } : { blad: 'Tego łowiska już nie ma. Wybierz inne.' };
    }

    const okregPZW = rodzaj() === 'pzw' ? poleOkreg.value : null;
    const oTejNazwie = (nazwa) => lowiska.find((l) => kluczNazwy(l.nazwa) === kluczNazwy(nazwa));
    const nowe = { nazwa: '', typWody: '', gps: null, notatka: '', rodzaj: rodzaj(), okregPZW, lowiskoPZW: null };

    if (wybor === 'nowe') {
      nowe.nazwa = poleNazwa.value.trim();
      const istniejace = oTejNazwie(nowe.nazwa);
      if (istniejace) {
        // To samo łowisko wpisane drugi raz – używamy zapisanego, bez dublowania.
        if (istniejace.rodzaj === nowe.rodzaj && (istniejace.okregPZW || null) === okregPZW) {
          return { lowisko: istniejace, dodane: false };
        }
        const jakie = opisPrzepisowLowiska(istniejace) || 'bez podanego rodzaju';
        return { blad: `Masz już łowisko „${istniejace.nazwa}” (${jakie}). Wybierz je z listy albo wpisz inną nazwę.` };
      }
    } else {
      const id = wybor.slice(4);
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

  // Zaznacza na czerwono puste pole nazwy. Zwraca true, gdy nazwy brakuje.
  function brakNazwy() {
    const brak = lista.value === 'nowe' && poleNazwa.value.trim() === '';
    poleNazwa.classList.toggle('blad', brak);
    return brak;
  }

  // Zmiana rodzaju albo okręgu buduje listę od nowa i czyści wybór.
  for (const pole of polaRodzaju) pole.addEventListener('change', () => odswiez('').catch(console.error));
  poleOkreg.addEventListener('change', () => odswiez('').catch(console.error));
  lista.addEventListener('change', () => pokazSzczegoly().catch(console.error));

  return { odswiez, ustaw, podglad, zapiszLowisko, brakNazwy };
}

// Formularz połowu. Łowisko nie jest obowiązkowe, dlatego pierwsza pozycja to „bez łowiska”.
// Po zmianie wyboru przeliczamy ostrzeżenia o przepisach (atlas.js).
const wyborLowiskaPolowu = utworzWyborLowiska({
  przedrostek: 'polow',
  idListy: 'lowisko',
  pustaOpcja: '– bez łowiska –',
  poZmianie: () => odswiezOstrzezeniaFormularza().catch(console.error),
});

// Formularz wyprawy.
const wyborLowiskaWyprawy = utworzWyborLowiska({
  przedrostek: 'wyprawa',
  idListy: 'wyprawa-lowisko',
  pustaOpcja: '– wybierz –',
});

// Po dodaniu łowiska przy zapisie połowu lub wyprawy: ma być widać je na listach i na mapie.
async function odswiezPoDodaniuLowiska() {
  await odswiezWyborLowiska(); // lowiska.js – formularz połowu
  await odswiezListeLowisk();
  await odswiezMape();         // mapa.js
}
