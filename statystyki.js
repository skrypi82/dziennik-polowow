// =====================================================================
// statystyki.js – zakładka „Statystyki” (etap 2)
// =====================================================================
// Statystyki pokazują, co działało u Ciebie, i zawsze mówią, na ilu danych
// się opierają. Nie przewidują brań.
//
// Jak liczymy skuteczność:
//   • metody, łowiska, księżyc i warunki – z ZAKOŃCZONYCH WYPRAW:
//       ryby na godzinę łowienia = ryby z wypraw / godziny tych wypraw
//     Dzięki temu łowisko, na które jeździsz częściej, nie wygrywa tylko dlatego,
//     że spędziłeś tam więcej czasu.
//   • przynęty i pora dnia – z POŁOWÓW (liczba ryb), bo nie wiemy,
//     jak długo łowiłeś na daną przynętę czy o danej porze.
// Przy mniej niż MIN_WYPRAW wyprawach wynik dostaje dopisek „mało danych”.
// =====================================================================

const MIN_WYPRAW = 5;

const filtrGatunek = document.getElementById('filtr-gatunek');
const filtrOkres = document.getElementById('filtr-okres');
const kontenerStatystyk = document.getElementById('wyniki-statystyk');

// ---------------------------------------------------------------------
// Pomocnicze
// ---------------------------------------------------------------------

// Czy data (tekst "2026-12-14T06:00") mieści się w wybranym okresie.
function wOkresie(dataGodzina, okres) {
  if (okres === 'wszystko') return true;
  const data = new Date(dataGodzina);
  const teraz = new Date();
  if (okres === '30dni') return teraz - data <= 30 * 24 * 60 * 60 * 1000;
  if (okres === 'rok') return data.getFullYear() === teraz.getFullYear();
  return true;
}

// Polska odmiana po liczbie: odmiana(3, ['ryba', 'ryby', 'ryb']) -> "3 ryby".
// Ta sama reguła co polowyOdmiana w kopia.js, ale dla dowolnego słowa.
function odmiana(n, [jedna, kilka, wiele]) {
  if (n === 1) return `1 ${jedna}`;
  const j = n % 10;
  const d = n % 100;
  if (j >= 2 && j <= 4 && !(d >= 12 && d <= 14)) return `${n} ${kilka}`;
  return `${n} ${wiele}`;
}

function godzinyWyprawy(w) {
  return (new Date(w.koniec) - new Date(w.start)) / (60 * 60 * 1000);
}

// Liczba z jednym miejscem po przecinku, po polsku: 0.456 -> "0,5".
function jednoMiejsce(liczba) {
  return liczba.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Opis przynęty połowu: ogólne pole „Przynęta” albo pola metody
// (kulka przy karpiowaniu, typ/kolor/rozmiar przy spinningu).
function opisPrzynety(polow) {
  if (polow.przyneta) return polow.przyneta.trim().toLocaleLowerCase('pl-PL');
  const pm = polow.polaMetody || {};
  let czesci = [];
  if (polow.metoda === 'karpiowanie') {
    czesci = ['kulka', pm.kulkaMm != null ? `${poPolsku(pm.kulkaMm)} mm` : null, pm.kulkaSmak];
    if (pm.kulkaMm == null && !pm.kulkaSmak) czesci = [];
  } else if (polow.metoda === 'spinning') {
    czesci = [pm.przynetaTyp, pm.przynetaKolor, pm.przynetaCm != null ? `${poPolsku(pm.przynetaCm)} cm` : null];
  }
  const tekst = czesci.filter(Boolean).join(' ').trim().toLocaleLowerCase('pl-PL');
  return tekst || null;
}

// Przedziały dla warunków pogodowych. Każda funkcja zwraca nazwę przedziału albo null.
const PRZEDZIALY = {
  tendencja: (w) => w.cisnienieTendencja,
  cisnienie: (w) => {
    const p = w.cisnienieHpa;
    if (p < 1005) return 'poniżej 1005 hPa';
    if (p < 1015) return '1005–1014 hPa';
    if (p < 1025) return '1015–1024 hPa';
    return '1025 hPa i więcej';
  },
  wiatr: (w) => {
    const v = w.wiatrKmh;
    if (v < 10) return 'słaby (do 10 km/h)';
    if (v < 20) return 'umiarkowany (10–19 km/h)';
    return 'silny (20 km/h i więcej)';
  },
  kierunek: (w) => nazwaWiatru(w.wiatrKierunekStopnie),
  temperatura: (w) => {
    const t = w.temperaturaC;
    if (t < 0) return 'mróz (poniżej 0°C)';
    if (t < 10) return '0–9°C';
    if (t < 20) return '10–19°C';
    return '20°C i więcej';
  },
};

const PORY_DNIA = [
  { od: 0, do: 4, nazwa: 'noc (0–4)' },
  { od: 4, do: 8, nazwa: 'świt i rano (4–8)' },
  { od: 8, do: 12, nazwa: 'przedpołudnie (8–12)' },
  { od: 12, do: 16, nazwa: 'popołudnie (12–16)' },
  { od: 16, do: 20, nazwa: 'wieczór (16–20)' },
  { od: 20, do: 24, nazwa: 'późny wieczór (20–24)' },
];

// ---------------------------------------------------------------------
// Grupowanie wypraw: dla każdej grupy liczymy wyprawy, godziny i ryby
// ---------------------------------------------------------------------
// kluczGrupy(wyprawa) zwraca nazwę grupy albo null (wyprawa pominięta).
// rybyWyprawy: Map numer wyprawy -> liczba ryb (po filtrze gatunku).
function grupujWyprawy(wyprawy, rybyWyprawy, kluczGrupy) {
  const grupy = new Map();
  for (const w of wyprawy) {
    const klucz = kluczGrupy(w);
    if (klucz == null) continue;
    if (!grupy.has(klucz)) grupy.set(klucz, { wyprawy: 0, godziny: 0, ryby: 0, zRyba: 0 });
    const g = grupy.get(klucz);
    const ryby = rybyWyprawy.get(w.id) || 0;
    g.wyprawy++;
    g.godziny += godzinyWyprawy(w);
    g.ryby += ryby;
    if (ryby > 0) g.zRyba++;
  }

  // Zamiana na wiersze do wykresu, od najlepszego wyniku.
  return [...grupy.entries()]
    .map(([nazwa, g]) => ({
      etykieta: nazwa,
      wartosc: g.godziny > 0 ? g.ryby / g.godziny : 0,
      tekstWartosci: `${jednoMiejsce(g.godziny > 0 ? g.ryby / g.godziny : 0)} /h`,
      opis: `${odmiana(g.ryby, ['ryba', 'ryby', 'ryb'])} · ${odmiana(g.wyprawy, ['wyprawa', 'wyprawy', 'wypraw'])} · ` +
        `z rybą ${Math.round((g.zRyba / g.wyprawy) * 100)}%`,
      maloDanych: g.wyprawy < MIN_WYPRAW,
    }))
    .sort((a, b) => b.wartosc - a.wartosc);
}

// ---------------------------------------------------------------------
// Rysowanie
// ---------------------------------------------------------------------

// Sekcja z nagłówkiem i krótkim wyjaśnieniem, jak liczono.
function dodajSekcje(tytul, wyjasnienie) {
  const sekcja = document.createElement('section');
  const h2 = document.createElement('h2');
  h2.textContent = tytul;
  const p = document.createElement('p');
  p.className = 'opis';
  p.textContent = wyjasnienie;
  sekcja.append(h2, p);
  kontenerStatystyk.append(sekcja);
  return sekcja;
}

// Poziomy wykres paskowy. Każdy wiersz: etykieta i wartość, pasek, opis.
// Długość paska = wartość / największa wartość. Liczby są zawsze wypisane,
// więc wykres da się też po prostu przeczytać jak tabelę.
function rysujPaski(sekcja, wiersze, komunikatPusty) {
  if (wiersze.length === 0) {
    const p = document.createElement('p');
    p.textContent = komunikatPusty;
    sekcja.append(p);
    return;
  }
  const maks = Math.max(...wiersze.map((w) => w.wartosc)) || 1;
  const lista = document.createElement('div');
  lista.className = 'paski';

  for (const w of wiersze) {
    const wiersz = document.createElement('div');
    wiersz.className = 'pasek-wiersz';

    const gora = document.createElement('div');
    gora.className = 'pasek-gora';
    const etykieta = document.createElement('span');
    etykieta.textContent = w.etykieta;
    if (w.maloDanych) {
      const znak = document.createElement('span');
      znak.className = 'malo-danych';
      znak.textContent = 'mało danych';
      etykieta.append(' ', znak);
    }
    const wartosc = document.createElement('span');
    wartosc.className = 'pasek-wartosc';
    wartosc.textContent = w.tekstWartosci;
    gora.append(etykieta, wartosc);

    const tor = document.createElement('div');
    tor.className = 'pasek-tor';
    const pasek = document.createElement('div');
    pasek.className = 'pasek';
    // Minimalnie 2%, żeby wynik bliski zera był widoczny jako kreska.
    pasek.style.width = `${Math.max(2, (w.wartosc / maks) * 100)}%`;
    if (w.wartosc === 0) pasek.style.width = '0';
    tor.append(pasek);

    wiersz.append(gora, tor);
    if (w.opis) {
      const opis = document.createElement('div');
      opis.className = 'polow-szczegoly';
      opis.textContent = w.opis;
      wiersz.append(opis);
    }
    lista.append(wiersz);
  }
  sekcja.append(lista);
}

// Kafelek z jedną liczbą (podsumowanie).
function kafelek(siatka, liczba, opis) {
  const k = document.createElement('div');
  k.className = 'kafelek';
  const l = document.createElement('div');
  l.className = 'kafelek-liczba';
  l.textContent = liczba;
  const o = document.createElement('div');
  o.className = 'kafelek-opis';
  o.textContent = opis;
  k.append(l, o);
  siatka.append(k);
}

// ---------------------------------------------------------------------
// Główna funkcja
// ---------------------------------------------------------------------
async function odswiezStatystyki() {
  const wszystkiePolowy = await pobierzPolowy();
  const wszystkieWyprawy = await pobierzWszystkie('wyprawy');
  const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));

  // Lista gatunków do filtra – tylko te, które masz w dzienniku.
  const wybranyGatunek = filtrGatunek.value;
  const gatunki = [...new Set(wszystkiePolowy.map((p) => p.gatunek))].sort((a, b) => a.localeCompare(b, 'pl'));
  filtrGatunek.innerHTML = '<option value="">wszystkie gatunki</option>';
  for (const g of gatunki) {
    const o = document.createElement('option');
    o.value = g;
    o.textContent = g;
    filtrGatunek.append(o);
  }
  if (gatunki.includes(wybranyGatunek)) filtrGatunek.value = wybranyGatunek;
  const gatunek = filtrGatunek.value;
  const okres = filtrOkres.value;

  // Filtry
  const polowy = wszystkiePolowy.filter((p) =>
    (!gatunek || p.gatunek === gatunek) && wOkresie(p.dataGodzina, okres));
  // Do skuteczności tylko wyprawy zakończone (znamy ich czas).
  const wyprawy = wszystkieWyprawy.filter((w) => w.koniec && wOkresie(w.start, okres));

  // Ile ryb (po filtrze gatunku) ma każda wyprawa.
  const rybyWyprawy = new Map();
  for (const p of polowy) {
    if (p.wyprawaId == null) continue;
    rybyWyprawy.set(p.wyprawaId, (rybyWyprawy.get(p.wyprawaId) || 0) + 1);
  }

  kontenerStatystyk.innerHTML = '';

  if (polowy.length === 0 && wyprawy.length === 0) {
    const s = dodajSekcje('Brak danych', 'Statystyki pojawią się po pierwszych wyprawach i połowach ' +
      '(albo zmień filtr).');
    s.querySelector('p').className = '';
    return;
  }

  // --- 1. Podsumowanie ---
  const godzinyRazem = wyprawy.reduce((suma, w) => suma + godzinyWyprawy(w), 0);
  const rybyZWypraw = wyprawy.reduce((suma, w) => suma + (rybyWyprawy.get(w.id) || 0), 0);
  const wyprawZRyba = wyprawy.filter((w) => rybyWyprawy.get(w.id) > 0).length;
  const sPodsum = dodajSekcje('Podsumowanie',
    'Procent wypraw z rybą i ryby na godzinę liczone z zakończonych wypraw.');
  const siatka = document.createElement('div');
  siatka.className = 'kafelki';
  kafelek(siatka, String(wyprawy.length), 'zakończone wyprawy');
  kafelek(siatka, String(polowy.length), gatunek ? `połowy: ${gatunek}` : 'połowy');
  kafelek(siatka, wyprawy.length ? `${Math.round((wyprawZRyba / wyprawy.length) * 100)}%` : '–', 'wypraw z rybą');
  kafelek(siatka, godzinyRazem ? jednoMiejsce(rybyZWypraw / godzinyRazem) : '–', 'ryby na godzinę');
  sPodsum.append(siatka);

  const zWaga = polowy.filter((p) => p.wagaKg != null).sort((a, b) => b.wagaKg - a.wagaKg);
  if (zWaga.length) {
    const r = zWaga[0];
    const p = document.createElement('p');
    p.className = 'rekord';
    p.textContent = `Największa ryba: ${r.gatunek}, ${poPolsku(r.wagaKg)} kg` +
      (r.dlugoscCm != null ? `, ${poPolsku(r.dlugoscCm)} cm` : '') +
      ` (${new Date(r.dataGodzina).toLocaleDateString('pl-PL', { dateStyle: 'medium' })}).`;
    sPodsum.append(p);
  }
  const bezWyprawy = polowy.filter((p) => p.wyprawaId == null).length;
  if (bezWyprawy > 0) {
    const p = document.createElement('p');
    p.className = 'opis';
    p.textContent = `Połowy bez wyprawy (${bezWyprawy}) liczą się w przynętach i porze dnia, ` +
      'ale nie w rybach na godzinę – nie wiadomo, jak długo wtedy łowiłeś.';
    sPodsum.append(p);
  }

  const wyjasnienieWypraw = `Ryby na godzinę łowienia. Pod paskiem: ryby, liczba wypraw i ile z nich ` +
    `dało rybę. „Mało danych” = mniej niż ${MIN_WYPRAW} wypraw.`;
  const brakWypraw = 'Brak zakończonych wypraw w tym okresie.';

  // --- 2. Metody i łowiska ---
  rysujPaski(dodajSekcje('Metody', wyjasnienieWypraw),
    grupujWyprawy(wyprawy, rybyWyprawy, (w) => NAZWY_METOD[w.metoda]), brakWypraw);
  rysujPaski(dodajSekcje('Łowiska', wyjasnienieWypraw),
    grupujWyprawy(wyprawy, rybyWyprawy, (w) => mapaLowisk.get(w.lowiskoId)?.nazwa || w.lowisko), brakWypraw);

  // --- 3. Przynęty (z połowów) ---
  const przynety = new Map();
  for (const p of polowy) {
    const nazwa = opisPrzynety(p);
    if (!nazwa) continue;
    if (!przynety.has(nazwa)) przynety.set(nazwa, { ryby: 0, waga: 0 });
    przynety.get(nazwa).ryby++;
    przynety.get(nazwa).waga += p.wagaKg || 0;
  }
  rysujPaski(dodajSekcje('Przynęty', 'Liczba złowionych ryb na danej przynęcie (najlepsze 10). ' +
    'To nie jest skuteczność: nie wiemy, jak długo łowiłeś na każdą przynętę.'),
  [...przynety.entries()]
    .map(([nazwa, d]) => ({
      etykieta: nazwa,
      wartosc: d.ryby,
      tekstWartosci: String(d.ryby),
      opis: d.waga ? `łącznie ${jednoMiejsce(d.waga)} kg` : '',
    }))
    .sort((a, b) => b.wartosc - a.wartosc)
    .slice(0, 10),
  'Brak połowów z wpisaną przynętą.');

  // --- 4. Pora dnia (z połowów) ---
  const pory = PORY_DNIA.map((pora) => ({
    etykieta: pora.nazwa,
    wartosc: polowy.filter((p) => {
      const h = new Date(p.dataGodzina).getHours();
      return h >= pora.od && h < pora.do;
    }).length,
  })).map((w) => ({ ...w, tekstWartosci: String(w.wartosc) }));
  rysujPaski(dodajSekcje('Pora dnia', 'Liczba ryb złowionych o danej porze (w kolejności doby).'),
    polowy.length ? pory : [], 'Brak połowów.');

  // --- 5. Księżyc i warunki (z wypraw, pogoda z godziny startu) ---
  rysujPaski(dodajSekcje('Faza księżyca', wyjasnienieWypraw),
    grupujWyprawy(wyprawy, rybyWyprawy, (w) => (w.ksiezyc || obliczFazeKsiezyca(w.start)).nazwa), brakWypraw);

  const zPogoda = wyprawy.filter((w) => w.warunki);
  const tytulyWarunkow = {
    tendencja: 'Ciśnienie: tendencja z 3 godzin',
    cisnienie: 'Ciśnienie: wysokość',
    wiatr: 'Wiatr: siła',
    kierunek: 'Wiatr: kierunek',
    temperatura: 'Temperatura powietrza',
  };
  for (const [klucz, tytul] of Object.entries(tytulyWarunkow)) {
    rysujPaski(dodajSekcje(tytul, `${wyjasnienieWypraw} Pogoda z godziny rozpoczęcia wyprawy.`),
      grupujWyprawy(zPogoda, rybyWyprawy, (w) => PRZEDZIALY[klucz](w.warunki)),
      'Brak wypraw z pobraną pogodą w tym okresie.');
  }
}

filtrGatunek.addEventListener('change', odswiezStatystyki);
filtrOkres.addEventListener('change', odswiezStatystyki);
