// =====================================================================
// atlas.js – atlas ryb i ostrzeżenia o przepisach (wersja 16)
// =====================================================================
// Dane gatunków są w atlas-dane.js. Tutaj jest:
//   1. szukanie gatunku po nazwie wpisanej w formularzu,
//   2. „Mój okręg” – zasady okręgu PZW wpisane przez użytkownika,
//   3. ostrzeżenia przy zapisie połowu (wymiar, okres ochronny, limit, chroniony, obcy),
//   4. ekran „Atlas ryb”.
// Atlas tylko podpowiada – niczego nie blokuje. Połów zapisze się zawsze,
// bo dziennik ma też zapisywać ryby wypuszczone.
// Korzysta z: kluczGatunku, poPolsku (app.js), pobierzWszystkie (db.js).
// =====================================================================

// ---------------------------------------------------------------------
// 1. Szukanie gatunku
// ---------------------------------------------------------------------
// Słownik: klucz nazwy (małe litery, bez polskich znaków) -> gatunek.
// Dodajemy też inne nazwy, np. „amur” -> Amur biały, „troć” -> Troć wędrowna.
const INDEKS_ATLASU = new Map();
for (const g of GATUNKI_ATLASU) {
  g.klucz = kluczGatunku(g.nazwa);
  INDEKS_ATLASU.set(g.klucz, g);
  for (const inna of g.inne || []) INDEKS_ATLASU.set(kluczGatunku(inna), g);
}

function znajdzGatunek(nazwa) {
  if (!nazwa) return null;
  return INDEKS_ATLASU.get(kluczGatunku(nazwa)) || null;
}

// Zdjęcie gatunku z atlas-zdjecia.js (wersja 17) albo null.
// Działa też dla innych nazw, np. „amur” → Amur biały, bo szuka przez znajdzGatunek.
function zdjecieGatunku(nazwa) {
  const g = znajdzGatunek(nazwa);
  return g ? ZDJECIA_ATLASU[g.nazwa] || null : null;
}

// ---------------------------------------------------------------------
// 2. Mój okręg – zasady wpisane przez użytkownika (localStorage)
// ---------------------------------------------------------------------
// localStorage to mały schowek przeglądarki na tekst (jak ostatniEksport w kopia.js).
// Zapisujemy w nim obiekt { klucz gatunku: { wymiarCm, od, do, limit } } jako JSON.
const KLUCZ_ZASAD_OKREGU = 'zasadyOkregu';

function pobierzZasadyOkregu() {
  try {
    return JSON.parse(localStorage.getItem(KLUCZ_ZASAD_OKREGU)) || {};
  } catch {
    return {}; // uszkodzony wpis – zachowujemy się jak bez zasad
  }
}

function zapiszZasadyOkregu(klucz, zasady) {
  const wszystkie = pobierzZasadyOkregu();
  // Puste zasady usuwamy, żeby schowek nie gromadził pustych wpisów.
  if (zasady.wymiarCm == null && !zasady.od && zasady.limit == null) delete wszystkie[klucz];
  else wszystkie[klucz] = zasady;
  localStorage.setItem(KLUCZ_ZASAD_OKREGU, JSON.stringify(wszystkie));
}

// ---------------------------------------------------------------------
// 3. Okresy i ostrzeżenia
// ---------------------------------------------------------------------

// "2026-04-12T06:00" -> "04-12" (miesiąc-dzień, do porównań z okresami).
function miesiacDzien(dataGodzina) {
  return dataGodzina.slice(5, 10);
}

// Czy dzień "MM-DD" wypada w okresie. Okres przez Nowy Rok (od > do),
// np. "09-01"–"01-31": wtedy dzień musi być >= od ALBO <= do.
function dzienWOkresie(md, od, doDnia) {
  if (od <= doDnia) return md >= od && md <= doDnia;
  return md >= od || md <= doDnia;
}

// "03-01" -> "1.03", "02-29" -> "koniec lutego"
function dataOkresu(md) {
  if (md === '02-29') return 'koniec lutego';
  const [m, d] = md.split('-');
  return `${Number(d)}.${m}`;
}

function opisOkresu(o) {
  if (o.od === '01-01' && o.do === '12-31') return 'cały rok';
  return `${dataOkresu(o.od)} – ${dataOkresu(o.do)}`;
}

// Ostrzeżenia dla połowu. dane: { gatunek, dlugoscCm, dataGodzina, wypuszczona }.
// iloscDzis: ile ryb tego gatunku (niewypuszczonych) zapisano już tego dnia.
// Zwraca listę { rodzaj: 'zakaz' | 'uwaga' | 'info', tekst }.
function ostrzezeniaDlaPolowu(dane, iloscDzis = 0) {
  const g = znajdzGatunek(dane.gatunek);
  if (!g) return [];
  const wynik = [];
  const okreg = pobierzZasadyOkregu()[g.klucz] || {};
  const wypuszczona = !!dane.wypuszczona;

  if (g.obcy) {
    wynik.push({ rodzaj: 'zakaz', tekst: `${g.nazwa} to gatunek obcy: nie wolno go wypuścić – trzeba go niezwłocznie uśmiercić.` });
  }
  if (g.ochrona) {
    wynik.push({ rodzaj: 'zakaz', tekst: `${g.nazwa} jest pod ochroną ${g.ochrona === 'ścisła' ? 'ścisłą' : 'częściową'}` +
      `${g.uwagaOchrony ? ` (${g.uwagaOchrony})` : ''} – wypuść ją natychmiast.` });
  }

  // --- Wymiar ochronny: największy z rozporządzenia i z okręgu ---
  if (dane.dlugoscCm != null) {
    const progi = g.wymiary.map((w) => ({ ...w, zrodlo: 'przepisy' }));
    if (okreg.wymiarCm != null) progi.push({ cm: okreg.wymiarCm, gdzie: null, zrodlo: 'Twój okręg' });
    const naruszone = progi.filter((w) => dane.dlugoscCm < w.cm);
    if (naruszone.length) {
      const opis = naruszone.map((w) => `${w.cm} cm${w.gdzie ? ` (${w.gdzie})` : ''}${w.zrodlo === 'Twój okręg' ? ' – Twój okręg' : ''}`).join('; ');
      wynik.push({
        rodzaj: wypuszczona ? 'info' : 'uwaga',
        tekst: `${g.nazwa} ${poPolsku(dane.dlugoscCm)} cm jest poniżej wymiaru ochronnego: ${opis}.` +
          (wypuszczona ? ' Dobrze, że wypuszczona.' : ' Taką rybę trzeba wypuścić.'),
      });
    }
  }

  // --- Okres ochronny: z rozporządzenia i z okręgu ---
  if (dane.dataGodzina) {
    const md = miesiacDzien(dane.dataGodzina);
    const okresy = g.okresy.map((o) => ({ ...o }));
    // Okres z okręgu dodajemy tylko, gdy różni się od ogólnopolskiego (bez powtórzeń).
    if (okreg.od && okreg.do && !okresy.some((o) => o.od === okreg.od && o.do === okreg.do)) {
      okresy.push({ od: okreg.od, do: okreg.do, gdzie: 'Twój okręg' });
    }
    const trafione = okresy.filter((o) => dzienWOkresie(md, o.od, o.do));
    if (trafione.length) {
      const opis = trafione.map((o) => `${opisOkresu(o)}${o.gdzie ? ` (${o.gdzie})` : ''}`).join('; ');
      wynik.push({
        rodzaj: wypuszczona ? 'info' : 'uwaga',
        tekst: `${g.nazwa}: okres ochronny ${opis}.` + (wypuszczona ? ' Dobrze, że wypuszczona.' : ' W tym czasie rybę trzeba wypuścić.'),
      });
    }
  }

  // --- Dobowy limit sztuk ---
  const limit = okreg.limit != null ? okreg.limit : g.limit;
  if (limit != null && !wypuszczona && iloscDzis + 1 > limit) {
    wynik.push({ rodzaj: 'uwaga', tekst: `${g.nazwa}: dobowy limit to ${limit} szt.${okreg.limit != null ? ' (Twój okręg)' : ''}, ` +
      `a to już ${iloscDzis + 1}. ryba tego dnia.` });
  }
  return wynik;
}

// Ile ryb tego gatunku (niewypuszczonych) zapisano tego samego dnia.
// pominId – przy edycji nie liczymy edytowanego połowu.
async function iloscTegoDnia(gatunek, dataGodzina, pominId) {
  const g = znajdzGatunek(gatunek);
  if (!g || !dataGodzina) return 0;
  const dzien = dataGodzina.slice(0, 10);
  const polowy = await pobierzWszystkie('polowy');
  return polowy.filter((p) => p.id !== pominId && !p.wypuszczona &&
    p.dataGodzina.slice(0, 10) === dzien && znajdzGatunek(p.gatunek) === g).length;
}

// --- Ramka ostrzeżeń w formularzu połowu, odświeżana przy każdej zmianie pól ---
const ramkaOstrzezen = document.getElementById('ostrzezenie-przepisow');

async function odswiezOstrzezeniaFormularza() {
  const f = document.getElementById('formularz-polowu');
  const dane = {
    gatunek: f.gatunek.value,
    dlugoscCm: naLiczbe(f.dlugosc.value), // naLiczbe z app.js: "54,5" -> 54.5, puste -> null
    dataGodzina: f.dataGodzina.value,
    wypuszczona: f.wypuszczona.checked,
  };
  const pominId = edytowanyPolow ? edytowanyPolow.id : null; // edytowanyPolow z app.js
  const lista = ostrzezeniaDlaPolowu(dane, await iloscTegoDnia(dane.gatunek, dane.dataGodzina, pominId));
  ramkaOstrzezen.innerHTML = '';
  ramkaOstrzezen.hidden = lista.length === 0;
  for (const o of lista) {
    const p = document.createElement('p');
    p.className = `ostrzezenie-${o.rodzaj}`;
    p.textContent = o.tekst;
    ramkaOstrzezen.append(p);
  }
  if (lista.length) {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'przycisk-maly przycisk-drugorzedny';
    link.textContent = 'Zobacz w atlasie';
    link.addEventListener('click', () => pokazWAtlasie(znajdzGatunek(dane.gatunek)));
    ramkaOstrzezen.append(link);
  }
}

// Pola, których zmiana może zmienić ostrzeżenie. 'input' działa przy każdym znaku,
// 'change' przy polach wyboru (checkbox, data).
for (const id of ['gatunek', 'dlugosc', 'data-godzina', 'wypuszczona']) {
  const pole = document.getElementById(id);
  pole.addEventListener('input', () => odswiezOstrzezeniaFormularza().catch(console.error));
  pole.addEventListener('change', () => odswiezOstrzezeniaFormularza().catch(console.error));
}

// ---------------------------------------------------------------------
// 4. Ekran „Atlas ryb”
// ---------------------------------------------------------------------
const listaAtlasu = document.getElementById('lista-atlasu');
const szukajAtlas = document.getElementById('szukaj-atlas');
let filtrAtlasu = 'wszystkie';

// Status gatunku DZIŚ (do plakietki na karcie).
function statusDzis(g) {
  if (g.obcy) return { klasa: 'obcy', tekst: 'gatunek obcy' };
  if (g.ochrona) return { klasa: 'chroniony', tekst: `ochrona ${g.ochrona}` };
  const md = miesiacDzien(terazLokalnie());
  const okreg = pobierzZasadyOkregu()[g.klucz] || {};
  const okresy = [...g.okresy];
  if (okreg.od && okreg.do) okresy.push({ od: okreg.od, do: okreg.do });
  if (okresy.some((o) => dzienWOkresie(md, o.od, o.do))) {
    // Gdy każdy trafiony okres dotyczy tylko części wód – piszemy „część wód”.
    const trafione = okresy.filter((o) => dzienWOkresie(md, o.od, o.do));
    const czesciowy = trafione.every((o) => o.gdzie && o.gdzie !== 'Twój okręg' && !o.gdzie.startsWith('wszystkie'));
    return { klasa: 'okres', tekst: czesciowy ? 'okres ochronny (część wód)' : 'okres ochronny' };
  }
  return null;
}

// Krótka linijka z przepisami: "wymiar 45 cm · ochrona 1.01 – 30.04"
function skrotPrzepisow(g) {
  const czesci = [];
  if (g.wymiary.length) czesci.push(`wymiar ${g.wymiary.map((w) => w.cm).join('/')} cm`);
  if (g.okresy.length) czesci.push(`ochrona ${g.okresy.map(opisOkresu).join(' lub ')}`);
  if (g.limit != null) czesci.push(`limit ${g.limit} szt./dobę`);
  if (!czesci.length && !g.obcy && !g.ochrona) czesci.push('brak wymiaru i okresu w przepisach ogólnopolskich');
  return czesci.join(' · ');
}

function odswiezAtlas() {
  const szukane = kluczGatunku(szukajAtlas.value || '');
  listaAtlasu.innerHTML = '';
  const zasadyOkregu = pobierzZasadyOkregu();
  let ile = 0;

  for (const g of GATUNKI_ATLASU) {
    const status = statusDzis(g);
    if (szukane && !g.klucz.includes(szukane) && !(g.inne || []).some((n) => kluczGatunku(n).includes(szukane))) continue;
    if (filtrAtlasu === 'okres' && !(status && status.klasa === 'okres')) continue;
    if (filtrAtlasu === 'chronione' && !g.ochrona) continue;
    if (filtrAtlasu === 'obce' && !g.obcy) continue;
    ile++;

    const li = document.createElement('li');
    li.className = 'karta-atlasu';
    li.dataset.klucz = g.klucz;

    // --- Góra karty: obrazek (jeśli jest), nazwa, plakietka, skrót przepisów ---
    const gora = document.createElement('div');
    gora.className = 'atlas-gora';
    const zdj = ZDJECIA_ATLASU[g.nazwa];
    if (zdj) {
      const img = document.createElement('div');
      img.className = 'atlas-obraz';
      img.style.backgroundImage = `url("${zdj.plik}")`;
      gora.append(img);
    }
    const tekst = document.createElement('div');
    tekst.className = 'atlas-tekst';
    const nazwa = document.createElement('b');
    nazwa.textContent = g.nazwa;
    const lac = document.createElement('i');
    lac.textContent = ` ${g.lacina}`;
    tekst.append(nazwa, lac);
    if (status) {
      const znak = document.createElement('span');
      znak.className = `atlas-status status-${status.klasa}`;
      znak.textContent = status.tekst;
      tekst.append(znak);
    }
    if (zasadyOkregu[g.klucz]) {
      const znak = document.createElement('span');
      znak.className = 'atlas-status status-okreg';
      znak.textContent = 'Twój okręg';
      tekst.append(znak);
    }
    const skrot = document.createElement('div');
    skrot.className = 'polow-szczegoly';
    skrot.textContent = skrotPrzepisow(g);
    tekst.append(skrot);
    gora.append(tekst);
    li.append(gora);

    // --- Szczegóły (po stuknięciu) ---
    li.append(szczegolyGatunku(g, zasadyOkregu[g.klucz] || {}));
    gora.addEventListener('click', () => li.classList.toggle('rozwiniete'));
    listaAtlasu.append(li);
  }
  if (ile === 0) {
    listaAtlasu.innerHTML = '<li class="opis">Brak gatunków dla tego wyszukiwania.</li>';
  }
}

// Linijka „Etykieta: tekst” w szczegółach.
function wierszAtlasu(rodzic, etykieta, tekst) {
  const p = document.createElement('p');
  const b = document.createElement('b');
  b.textContent = `${etykieta}: `;
  p.append(b, tekst);
  rodzic.append(p);
}

function szczegolyGatunku(g, okreg) {
  const div = document.createElement('div');
  div.className = 'atlas-wiecej';

  // --- Duże zdjęcie z podpisem: autor i licencja (wymaga tego licencja CC) ---
  const zdj = ZDJECIA_ATLASU[g.nazwa];
  if (zdj) {
    const figura = document.createElement('figure');
    figura.className = 'atlas-zdjecie';
    const img = document.createElement('img');
    img.src = zdj.plik;
    img.alt = `${zdj.ilustracja ? 'Ilustracja' : 'Zdjęcie'}: ${g.nazwa}`;
    img.loading = 'lazy'; // przeglądarka wczyta je dopiero, gdy będzie potrzebne
    const podpis = document.createElement('figcaption');
    podpis.append(`${zdj.ilustracja ? 'Ilustracja' : 'Fot.'}: ${zdj.autor}, ${zdj.licencja}, `);
    const link = document.createElement('a');
    link.href = zdj.zrodlo;
    link.target = '_blank';   // otwiera w nowej karcie, aplikacja zostaje otwarta
    link.rel = 'noopener';
    link.textContent = 'Wikimedia Commons';
    podpis.append(link);
    figura.append(img, podpis);
    div.append(figura);
  }

  wierszAtlasu(div, 'Jak rozpoznać', g.cechy);
  wierszAtlasu(div, 'Wymiar ochronny', g.wymiary.length
    ? g.wymiary.map((w) => `${w.cm} cm${w.gdzie ? ` – ${w.gdzie}` : ''}`).join('; ')
    : 'brak w przepisach ogólnopolskich');
  wierszAtlasu(div, 'Okres ochronny', g.okresy.length
    ? g.okresy.map((o) => `${opisOkresu(o)}${o.gdzie ? ` – ${o.gdzie}` : ''}`).join('; ')
    : 'brak w przepisach ogólnopolskich');
  if (g.limit != null) wierszAtlasu(div, 'Limit dobowy', `${g.limit} szt.`);
  if (g.ochrona) {
    wierszAtlasu(div, 'Ochrona gatunkowa', `${g.ochrona}${g.uwagaOchrony ? ` (${g.uwagaOchrony})` : ''} – złowioną rybę wypuść natychmiast`);
  }
  if (g.obcy) wierszAtlasu(div, 'Gatunek obcy', 'nie wolno wypuścić – trzeba niezwłocznie uśmiercić');

  // --- Formularz „Mój okręg” ---
  const okregDiv = document.createElement('div');
  okregDiv.className = 'atlas-okreg';
  okregDiv.innerHTML = `
    <b>Mój okręg PZW</b>
    <p class="opis">Wpisz zasady ze swojego regulaminu, jeśli są ostrzejsze lub dodatkowe. Puste pole = brak.</p>
    <div class="dwie-kolumny">
      <div><label>Wymiar (cm)</label><input class="okreg-wymiar" inputmode="decimal"></div>
      <div><label>Limit (szt./dobę)</label><input class="okreg-limit" inputmode="numeric"></div>
    </div>
    <div class="dwie-kolumny">
      <div><label>Ochrona od (dd.mm)</label><input class="okreg-od" placeholder="np. 1.01"></div>
      <div><label>do (dd.mm)</label><input class="okreg-do" placeholder="np. 30.04"></div>
    </div>
    <button type="button" class="okreg-zapisz przycisk-maly">Zapisz zasady okręgu</button>
    <p class="okreg-komunikat opis" role="status"></p>`;
  // Wartości wpisujemy przez .value (nie w HTML), żeby tekst nie mógł popsuć strony.
  okregDiv.querySelector('.okreg-wymiar').value = okreg.wymiarCm != null ? poPolsku(okreg.wymiarCm) : '';
  okregDiv.querySelector('.okreg-limit').value = okreg.limit != null ? okreg.limit : '';
  okregDiv.querySelector('.okreg-od').value = okreg.od ? dataOkresu(okreg.od) : '';
  okregDiv.querySelector('.okreg-do').value = okreg.do ? dataOkresu(okreg.do) : '';
  okregDiv.querySelector('.okreg-zapisz').addEventListener('click', () => zapiszOkregZFormularza(g, okregDiv));
  div.append(okregDiv);
  return div;
}

// "1.03" albo "01.03" albo "1-03" -> "03-01"; puste -> ''; błąd -> null
function naMiesiacDzien(tekst) {
  const t = tekst.trim();
  if (!t) return '';
  const m = t.match(/^(\d{1,2})[.\-/](\d{1,2})$/);
  if (!m) return null;
  const d = Number(m[1]);
  const mies = Number(m[2]);
  if (mies < 1 || mies > 12 || d < 1 || d > 31) return null;
  return `${String(mies).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function zapiszOkregZFormularza(g, okregDiv) {
  const komunikat = okregDiv.querySelector('.okreg-komunikat');
  const wymiar = naLiczbe(okregDiv.querySelector('.okreg-wymiar').value);
  const limitTekst = okregDiv.querySelector('.okreg-limit').value.trim();
  const limit = limitTekst === '' ? null : Number(limitTekst);
  const od = naMiesiacDzien(okregDiv.querySelector('.okreg-od').value);
  const doDnia = naMiesiacDzien(okregDiv.querySelector('.okreg-do').value);

  if (Number.isNaN(wymiar) || (wymiar != null && wymiar <= 0)) {
    komunikat.textContent = 'Wymiar musi być liczbą większą od zera.';
    return;
  }
  if (limit != null && (!Number.isInteger(limit) || limit < 0)) {
    komunikat.textContent = 'Limit musi być liczbą całkowitą.';
    return;
  }
  if (od === null || doDnia === null || (od === '') !== (doDnia === '')) {
    komunikat.textContent = 'Okres wpisz jako dwie daty dzień.miesiąc, np. 1.01 i 30.04.';
    return;
  }
  zapiszZasadyOkregu(g.klucz, { wymiarCm: wymiar, limit, od: od || null, do: doDnia || null });
  odswiezAtlas();
  // Po przerysowaniu otwieramy z powrotem tę samą kartę i pokazujemy potwierdzenie.
  const karta = listaAtlasu.querySelector(`[data-klucz="${g.klucz}"]`);
  if (karta) {
    karta.classList.add('rozwiniete');
    karta.querySelector('.okreg-komunikat').textContent = 'Zapisano. Ostrzeżenia przy połowach uwzględnią te zasady.';
  }
}

// Otwiera atlas na karcie danego gatunku (np. z ostrzeżenia w formularzu).
function pokazWAtlasie(g) {
  szukajAtlas.value = g ? g.nazwa : '';
  filtrAtlasu = 'wszystkie';
  document.querySelectorAll('#filtr-atlasu button').forEach((b) => b.classList.toggle('aktywny', b.dataset.filtr === 'wszystkie'));
  pokazZakladke('atlas');
  const karta = g && listaAtlasu.querySelector(`[data-klucz="${g.klucz}"]`);
  if (karta) karta.classList.add('rozwiniete');
}

szukajAtlas.addEventListener('input', odswiezAtlas);
document.querySelectorAll('#filtr-atlasu button').forEach((przycisk) => {
  przycisk.addEventListener('click', () => {
    filtrAtlasu = przycisk.dataset.filtr;
    document.querySelectorAll('#filtr-atlasu button').forEach((b) => b.classList.toggle('aktywny', b === przycisk));
    odswiezAtlas();
  });
});
document.getElementById('atlas-zrodlo').textContent =
  `Przepisy ogólnopolskie: ${ZRODLO_PRZEPISOW}. Stan na ${STAN_PRZEPISOW}. ` +
  'Regulamin Twojego okręgu PZW może być ostrzejszy (np. większy wymiar szczupaka) i dodawać ' +
  'wymiary oraz limity innym gatunkom (np. karp, okoń) – sprawdź go i wpisz w karcie gatunku w polu „Mój okręg”. ' +
  'Jeśli pierwszy lub ostatni dzień okresu ochronnego wypada w dzień ustawowo wolny od pracy, okres jest o ten dzień krótszy (nie dotyczy jesiotra).';
