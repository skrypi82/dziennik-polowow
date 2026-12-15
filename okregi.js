// =====================================================================
// okregi.js – wybór okręgu PZW i jego zasady (wersja 18)
// =====================================================================
// Dane regulaminów są w okregi-pzw.js. Tutaj jest:
//   1. zapamiętanie wybranego okręgu (localStorage),
//   2. zasadyOkreguDlaGatunku() – zebranie zasad okręgu i łowiska dla gatunku,
//   3. ostrzezeniaOkregu() – ostrzeżenia, których nie ma w przepisach
//      ogólnopolskich (górny wymiar, limity grup, zakazy na łowisku…),
//   4. lista wyboru okręgu w atlasie,
//   5. formularz łowiska: woda PZW (okręg + łowisko z listy) albo własne / komercyjne (wersja 19).
// Korzysta z: dzienWOkresie, opisOkresu, miesiacDzien (atlas.js), poPolsku (app.js).
// =====================================================================

// ---------------------------------------------------------------------
// 1. Wybrany okręg
// ---------------------------------------------------------------------
// W localStorage trzymamy tylko klucz okręgu, np. 'katowice'.
const KLUCZ_OKREGU = 'okregPZW';

function wybranyOkreg() {
  const klucz = localStorage.getItem(KLUCZ_OKREGU);
  return OKREGI_PZW[klucz] || null;
}

// Łowisko z regulaminu po jego id (zwykle numer, np. '013').
// kluczOkregu – np. 'katowice'; pominięty = okręg wybrany w atlasie.
function znajdzLowiskoPZW(id, kluczOkregu) {
  const okreg = kluczOkregu ? OKREGI_PZW[kluczOkregu] : wybranyOkreg();
  if (!okreg || !id) return null;
  return okreg.lowiska.find((l) => (l.id || l.nr) === id) || null;
}

function nazwaLowiskaPZW(l) {
  return l.nr === 'IX' ? l.nazwa : `${l.nr} ${l.nazwa}`;
}

// ---------------------------------------------------------------------
// 2. Zasady dla jednego gatunku
// ---------------------------------------------------------------------
// Zwraca null (brak okręgu) albo obiekt:
//   { wymiar: { cm, gdzie }, gorny, przedzialy, okresy: [{ od, do, gdzie }],
//     limity: [{ gatunki, szt, gdzie }], zakazy, noKill, lowisko, okreg, uwaga }
// Zasada łowiska ZASTĘPUJE ogólną zasadę okręgu dla tego samego gatunku
// (np. okoń 20 cm na Paprocanach zamiast 15 cm), a okresy się sumują.
// kluczOkregu (wersja 19) – okręg zapisany przy łowisku; pominięty = okręg z atlasu.
function zasadyOkreguDlaGatunku(g, idLowiskaPZW, kluczOkregu) {
  const okreg = kluczOkregu ? OKREGI_PZW[kluczOkregu] : wybranyOkreg();
  if (!okreg || !g) return null;
  const lowisko = znajdzLowiskoPZW(idLowiskaPZW, kluczOkregu);
  const nazwaL = lowisko ? `łowisko ${nazwaLowiskaPZW(lowisko)}` : '';

  const ogolne = lowisko && lowisko.zastepujeOgolne ? {} : (okreg.gatunki[g.nazwa] || {});
  const zLowiska = (lowisko && lowisko.gatunki && lowisko.gatunki[g.nazwa]) || {};

  const wynik = { okreg, lowisko, okresy: [], limity: [], zakazy: [], przedzialy: [], uwaga: ogolne.uwaga || null };

  if (zLowiska.wymiar != null) wynik.wymiar = { cm: zLowiska.wymiar, gdzie: nazwaL };
  else if (ogolne.wymiar != null) wynik.wymiar = { cm: ogolne.wymiar, gdzie: okreg.krotko };
  if (zLowiska.gorny != null) wynik.gorny = { cm: zLowiska.gorny, gdzie: nazwaL };
  for (const [od, doCm] of zLowiska.przedzialy || []) wynik.przedzialy.push({ od, do: doCm, gdzie: nazwaL });

  for (const o of ogolne.okresy || []) wynik.okresy.push({ ...o, gdzie: okreg.krotko });
  for (const o of zLowiska.okresy || []) {
    // ten sam okres co w ogólnych zasadach nie musi być powtarzany
    if (!wynik.okresy.some((x) => x.od === o.od && x.do === o.do)) wynik.okresy.push({ ...o, gdzie: nazwaL });
  }

  const bezLimitu = (lowisko && lowisko.bezLimitu) || [];
  if (!(lowisko && lowisko.zastepujeOgolne)) {
    for (const l of okreg.limity) {
      if (l.gatunki.includes(g.nazwa) && !bezLimitu.includes(g.nazwa)) wynik.limity.push({ ...l, gdzie: okreg.krotko });
    }
  }
  for (const l of (lowisko && lowisko.limity) || []) {
    if (l.gatunki.includes(g.nazwa)) wynik.limity.push({ ...l, gdzie: nazwaL });
  }
  for (const z of (lowisko && lowisko.zakazy) || []) {
    if (!z.gatunki || z.gatunki.includes(g.nazwa)) wynik.zakazy.push({ ...z, gdzie: nazwaL });
  }
  wynik.noKill = !!(lowisko && lowisko.noKill);
  return wynik;
}

// Czy gatunek jest objęty którymkolwiek limitem okręgu (do limitu łącznego 10 szt.).
function wLimitachOkregu(okreg, nazwa) {
  return okreg.limity.some((l) => l.gatunki.includes(nazwa));
}

// "Szczupak, Sandacz" albo "Szczupak" – do opisu limitu
function opisGrupy(gatunki) {
  return gatunki.length > 1 ? ` (łącznie: ${gatunki.join(', ').toLowerCase()})` : '';
}

// ---------------------------------------------------------------------
// 3. Ostrzeżenia z regulaminu okręgu
// ---------------------------------------------------------------------
// Wymiar dolny i okresy dokłada atlas.js do swoich list (żeby nie było dwóch
// podobnych linijek). Tutaj są tylko zasady, których przepisy ogólnopolskie nie mają.
// kontekst: { nazwyDzis: [nazwy z atlasu zabranych dziś ryb], lowiskoPZW, typWody }
function ostrzezeniaOkregu(g, dane, zasady, kontekst) {
  const wynik = [];
  if (!zasady) return wynik;
  const wypuszczona = !!dane.wypuszczona;
  const dopisek = wypuszczona ? ' Dobrze, że wypuszczona.' : ' Taką rybę trzeba wypuścić.';
  const md = dane.dataGodzina ? miesiacDzien(dane.dataGodzina) : null;

  // --- Górny wymiar i przedziały ochronne („powyżej 65 cm”, „150–190 cm”) ---
  if (dane.dlugoscCm != null) {
    if (zasady.gorny && dane.dlugoscCm > zasady.gorny.cm) {
      wynik.push({ rodzaj: wypuszczona ? 'info' : 'uwaga',
        tekst: `${g.nazwa} ${poPolsku(dane.dlugoscCm)} cm – powyżej ${zasady.gorny.cm} cm jest pod ochroną (${zasady.gorny.gdzie}).${dopisek}` });
    }
    for (const p of zasady.przedzialy) {
      if (dane.dlugoscCm >= p.od && dane.dlugoscCm <= p.do) {
        wynik.push({ rodzaj: wypuszczona ? 'info' : 'uwaga',
          tekst: `${g.nazwa} ${poPolsku(dane.dlugoscCm)} cm – długość ${p.od}–${p.do} cm jest pod ochroną (${p.gdzie}).${dopisek}` });
      }
    }
  }

  // --- Zakazy na łowisku (np. zakaz spinningu, zakaz łowienia drapieżników) ---
  if (md) {
    for (const z of zasady.zakazy) {
      if (z.metoda && z.metoda !== dane.metoda) continue;
      if (!dzienWOkresie(md, z.od, z.do)) continue;
      wynik.push({ rodzaj: 'uwaga', tekst: `${z.gdzie}: ${z.tekst} (${opisOkresu(z)}).` });
    }
  }

  // --- Łowisko „no kill” ---
  if (zasady.noKill && !wypuszczona) {
    wynik.push({ rodzaj: 'uwaga', tekst: `Na łowisku ${nazwaLowiskaPZW(zasady.lowisko)} obowiązuje zakaz zabierania ryb – rybę trzeba wypuścić.` });
  }

  // --- Spinning na zbiorniku 1.01–30.04: bez zabierania ryb ---
  const sbz = zasady.okreg.spinningBezZabierania;
  const typ = zasady.lowisko ? zasady.lowisko.typ : kontekst.typWody;
  const zbiornik = ['zbiornik', 'jezioro', 'staw'].includes(typ);
  if (sbz && md && zbiornik && dane.metoda === 'spinning' && !wypuszczona && !(zasady.lowisko && zasady.lowisko.zastepujeOgolne) &&
      dzienWOkresie(md, sbz.od, sbz.do)) {
    wynik.push({ rodzaj: 'uwaga', tekst: `${zasady.okreg.krotko}: na zbiornikach w okresie ${opisOkresu(sbz)} spinning tylko bez prawa zabierania ryb.` });
  }

  // --- Limity dobowe (także łączne dla kilku gatunków) ---
  if (!wypuszczona) {
    const nazwyDzis = kontekst.nazwyDzis || [];
    for (const l of zasady.limity) {
      const juz = nazwyDzis.filter((n) => l.gatunki.includes(n)).length;
      if (juz + 1 > l.szt) {
        wynik.push({ rodzaj: 'uwaga', tekst: `${g.nazwa}: dobowy limit to ${l.szt} szt.${opisGrupy(l.gatunki)} – ${l.gdzie}. ` +
          `To już ${juz + 1}. taka ryba tego dnia.` });
      }
    }
    const okreg = zasady.okreg;
    const lacznyDziala = okreg.limitLaczny && !(zasady.lowisko && zasady.lowisko.zastepujeOgolne) && wLimitachOkregu(okreg, g.nazwa);
    if (lacznyDziala) {
      const juz = nazwyDzis.filter((n) => wLimitachOkregu(okreg, n)).length;
      if (juz + 1 > okreg.limitLaczny) {
        wynik.push({ rodzaj: 'uwaga', tekst: `${okreg.krotko}: łącznie najwyżej ${okreg.limitLaczny} szt. ryb objętych limitami na dobę – to już ${juz + 1}.` });
      }
    }
  }
  return wynik;
}

// Opis zasad okręgu do szczegółów gatunku w atlasie (lista linijek tekstu).
function opisZasadOkregu(g) {
  const okreg = wybranyOkreg();
  if (!okreg) return null;
  const z = zasadyOkreguDlaGatunku(g, null);
  const linie = [];
  const czesci = [];
  if (z.wymiar) czesci.push(`wymiar ${z.wymiar.cm} cm`);
  if (z.okresy.length) czesci.push(`okres ochronny ${z.okresy.map(opisOkresu).join(' i ')}`);
  for (const l of z.limity) czesci.push(`limit ${l.szt} szt./dobę${opisGrupy(l.gatunki)}`);
  linie.push(czesci.length ? czesci.join('; ') + (z.uwaga ? ` (${z.uwaga})` : '') : 'brak dodatkowych zasad w warunkach ogólnych');

  // Łowiska, które mają dla tego gatunku coś innego.
  const lowiska = [];
  for (const l of okreg.lowiska) {
    const zl = zasadyOkreguDlaGatunku(g, l.id || l.nr);
    const opis = [];
    const wl = l.gatunki && l.gatunki[g.nazwa];
    if (wl && wl.wymiar != null && (!z.wymiar || wl.wymiar !== z.wymiar.cm || l.zastepujeOgolne)) opis.push(`${wl.wymiar} cm`);
    if (zl.gorny) opis.push(`powyżej ${zl.gorny.cm} cm chroniony`);
    for (const p of zl.przedzialy) opis.push(`${p.od}–${p.do} cm chroniony`);
    for (const o of zl.okresy.filter((o) => o.gdzie !== okreg.krotko)) opis.push(`okres ${opisOkresu(o)}`);
    for (const lim of zl.limity.filter((x) => x.gdzie !== okreg.krotko)) opis.push(`limit ${lim.szt} szt.${opisGrupy(lim.gatunki)}`);
    if ((l.bezLimitu || []).includes(g.nazwa)) opis.push('bez limitu');
    for (const zk of zl.zakazy) opis.push(`${zk.tekst} ${opisOkresu(zk)}`);
    if (opis.length) lowiska.push(`${nazwaLowiskaPZW(l)}: ${opis.join(', ')}`);
  }
  return { tytul: okreg.krotko, ogolne: linie[0], lowiska };
}

// ---------------------------------------------------------------------
// 4. Listy wyboru
// ---------------------------------------------------------------------
const wyborOkregu = document.getElementById('wybor-okregu');
const infoOkregu = document.getElementById('info-okregu');

// Lista okręgów w atlasie
for (const [klucz, okreg] of Object.entries(OKREGI_PZW)) {
  const opcja = document.createElement('option');
  opcja.value = klucz;
  opcja.textContent = okreg.nazwa;
  wyborOkregu.append(opcja);
}
wyborOkregu.value = OKREGI_PZW[localStorage.getItem(KLUCZ_OKREGU)] ? localStorage.getItem(KLUCZ_OKREGU) : '';

function pokazInfoOkregu() {
  const okreg = wybranyOkreg();
  infoOkregu.innerHTML = '';
  infoOkregu.hidden = !okreg;
  if (!okreg) return;
  const tytul = document.createElement('summary'); // napis, który rozwija listę
  tytul.textContent = `Najważniejsze zasady: ${okreg.krotko}`;
  const p = document.createElement('p');
  p.className = 'opis';
  p.textContent = `${okreg.zrodlo}. Stan na ${okreg.stan}. Ten okręg działa dla połowów bez łowiska ` +
    'i dla łowisk dodanych przed wersją 19. Łowiska wybrane z listy w zakładce Łowiska mają zapisany własny okręg.';
  const lista = document.createElement('ul');
  for (const u of okreg.uwagiOgolne) {
    const li = document.createElement('li');
    li.textContent = u;
    lista.append(li);
  }
  infoOkregu.append(tytul, p, lista);
}

wyborOkregu.addEventListener('change', () => {
  if (wyborOkregu.value) localStorage.setItem(KLUCZ_OKREGU, wyborOkregu.value);
  else localStorage.removeItem(KLUCZ_OKREGU);
  pokazInfoOkregu();
  odswiezAtlas();
  odswiezListeLowisk().catch(console.error); // stare łowiska pokazują zasady wg wybranego okręgu
  odswiezOstrzezeniaFormularza().catch(console.error);
});

pokazInfoOkregu();

// ---------------------------------------------------------------------
// 5. Łowisko: woda PZW albo własne / komercyjne (wersja 19)
// ---------------------------------------------------------------------
// Łowisko w bazie może mieć pola:
//   rodzaj: 'pzw' | 'wlasne'   – brak pola = łowisko sprzed wersji 19
//   okregPZW: 'katowice'        – okręg, do którego należy woda
//   lowiskoPZW: '013' | null    – łowisko z regulaminu; null = inne wody okręgu
// przepisyLowiska() mówi, jakie zasady stosować do połowu z tego łowiska:
//   { komercyjne: true }                 – tylko przepisy ogólnopolskie,
//   { okregPZW: 'katowice', lowiskoPZW } – regulamin tego okręgu (i łowiska),
//   { okregPZW: null, lowiskoPZW }       – okręg wybrany w atlasie (jak w wersji 18).
function przepisyLowiska(l) {
  if (!l) return { okregPZW: null, lowiskoPZW: null };
  if (l.rodzaj === 'wlasne') return { komercyjne: true };
  if (l.rodzaj === 'pzw') return { okregPZW: l.okregPZW || null, lowiskoPZW: l.lowiskoPZW || null };
  return { okregPZW: null, lowiskoPZW: l.lowiskoPZW || null };
}

// Krótki opis do listy łowisk, np. „Okręg Katowice · 013 Paprocany”.
function opisPrzepisowLowiska(l) {
  if (l.rodzaj === 'wlasne') return 'własne / komercyjne (bez regulaminu PZW)';
  const p = przepisyLowiska(l);
  const okreg = p.okregPZW ? OKREGI_PZW[p.okregPZW] : (l.rodzaj === 'pzw' ? null : wybranyOkreg());
  if (!okreg) return '';
  const zRegulaminu = znajdzLowiskoPZW(p.lowiskoPZW, p.okregPZW);
  return `${okreg.krotko} · ${zRegulaminu ? nazwaLowiskaPZW(zRegulaminu) : 'inne wody okręgu'}`;
}

const poleRodzajLowiska = document.getElementById('lowisko-rodzaj');
const poleOkregLowiska = document.getElementById('lowisko-okreg');
const poleLowiskoPZW = document.getElementById('lowisko-pzw');
const blokLowiskoPZW = document.getElementById('blok-lowisko-pzw');
const TYP_Z_REGULAMINU = { zbiornik: 'zbiornik', rzeka: 'rzeka' }; // typ z okregi-pzw.js -> typ wody łowiska

for (const [klucz, okreg] of Object.entries(OKREGI_PZW)) {
  const opcja = document.createElement('option');
  opcja.value = klucz;
  opcja.textContent = okreg.nazwa;
  poleOkregLowiska.append(opcja);
}

// Lista łowisk wybranego okręgu, posortowana po numerze („numeric” – 9 przed 13).
function odswiezListeLowiskPZW() {
  const okreg = OKREGI_PZW[poleOkregLowiska.value];
  poleLowiskoPZW.innerHTML = '<option value="">– inne wody okręgu (wpisz nazwę) –</option>';
  if (!okreg) return;
  const posortowane = [...okreg.lowiska].sort((a, b) => a.nr.localeCompare(b.nr, 'pl', { numeric: true }));
  for (const l of posortowane) {
    const opcja = document.createElement('option');
    opcja.value = l.id || l.nr;
    opcja.textContent = nazwaLowiskaPZW(l);
    poleLowiskoPZW.append(opcja);
  }
}

function pokazPolaRodzaju() {
  blokLowiskoPZW.hidden = poleRodzajLowiska.value !== 'pzw';
}

// Ustawia pola przy dodawaniu (l = null) i przy edycji łowiska.
function ustawPolaPZW(l) {
  const domyslnyOkreg = localStorage.getItem(KLUCZ_OKREGU) || Object.keys(OKREGI_PZW)[0];
  poleRodzajLowiska.value = l && l.rodzaj === 'wlasne' ? 'wlasne' : 'pzw';
  poleOkregLowiska.value = (l && l.okregPZW) || (OKREGI_PZW[domyslnyOkreg] ? domyslnyOkreg : Object.keys(OKREGI_PZW)[0]);
  odswiezListeLowiskPZW();
  poleLowiskoPZW.value = (l && l.lowiskoPZW) || '';
  pokazPolaRodzaju();
}

// Pola do zapisania w łowisku.
function danePZWZFormularza() {
  if (poleRodzajLowiska.value === 'wlasne') return { rodzaj: 'wlasne', okregPZW: null, lowiskoPZW: null };
  return { rodzaj: 'pzw', okregPZW: poleOkregLowiska.value, lowiskoPZW: poleLowiskoPZW.value || null };
}

poleRodzajLowiska.addEventListener('change', pokazPolaRodzaju);
poleOkregLowiska.addEventListener('change', odswiezListeLowiskPZW);

// Wybór łowiska z listy wpisuje nazwę (np. „Paprocany 013”) i typ wody.
// Nazwę można potem zmienić – liczy się wybór z listy, nie nazwa.
// Ostatnie współrzędne wpisane automatycznie – żeby przy zmianie wyboru na łowisko
// bez położenia nie zostały współrzędne poprzedniego (ale własnych nie kasujemy).
let gpsWpisanyZListy = '';

poleLowiskoPZW.addEventListener('change', () => {
  const l = znajdzLowiskoPZW(poleLowiskoPZW.value, poleOkregLowiska.value);
  if (gpsWpisanyZListy && poleLowiskoWsp.value === gpsWpisanyZListy) {
    poleLowiskoWsp.value = '';
    usunWybranyPunkt(); // mapa.js
  }
  gpsWpisanyZListy = '';
  if (!l) return;
  poleLowiskoNazwa.value = l.nr === 'IX' ? l.nazwa : `${l.nazwa} ${l.nr}`;   // lowiska.js
  if (TYP_Z_REGULAMINU[l.typ]) poleLowiskoTyp.value = TYP_Z_REGULAMINU[l.typ];

  // Wersja 20: położenie łowiska z danych (OpenStreetMap). Wpisujemy je w pole GPS
  // i pokazujemy czerwonym kółkiem na mapie – zawsze można je poprawić.
  if (l.gps) {
    poleLowiskoWsp.value = wspolrzedneNaTekst(l.gps);   // lowiska.js
    gpsWpisanyZListy = poleLowiskoWsp.value;
    if (mapa) {                                          // mapa.js (null, gdy mapa się nie wczytała)
      pokazWybranyPunkt(l.gps.lat, l.gps.lon);
      pokazNaMapie(l.gps);
    }
    pokazKomunikatLowiska(l.gpsPrzyblizone
      ? 'Wpisano PRZYBLIŻONE położenie (rzeka lub niepewne dopasowanie nazwy). Sprawdź je na mapie i w razie potrzeby popraw przyciskiem „Wybierz na mapie”.'
      : 'Wpisano położenie łowiska z mapy OpenStreetMap. Możesz je poprawić.', true);
  } else {
    pokazKomunikatLowiska('Tego łowiska nie ma jeszcze na mapie w aplikacji – wskaż je przyciskiem „Wybierz na mapie” ' +
      'albo „Wstaw moje obecne położenie”.', true);
  }
});

ustawPolaPZW(null);
