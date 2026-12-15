// =====================================================================
// doradca.js – prosty doradca „Dziś warto” (wersja 15, bez AI)
// =====================================================================
// Co robi: bierze pogodę z tej chwili (tę samą, którą pokazuje ekran Start)
// i fazę księżyca, a potem dla każdego gatunku sprawdza, w jakich warunkach
// łowiłeś go do tej pory. Jeśli dzisiejsze warunki są podobne do tych,
// w których ten gatunek brał u Ciebie najczęściej – kafelek to podpowiada.
//
// To NIE jest prognoza brań. To podsumowanie Twojego własnego dziennika:
// „w takich warunkach złowiłeś już X z Y karpi”. Im więcej połowów z pogodą,
// tym trafniejsze podpowiedzi.
//
// Korzysta z: PORY_DNIA, MIN_WYPRAW, godzinyWyprawy,
// jednoMiejsce (statystyki.js), obliczFazeKsiezyca (pogoda.js),
// kluczGatunku, KROTKIE_NAZWY_METOD (app.js).
// =====================================================================

// Ile połowów gatunku z zapisaną pogodą trzeba, żeby w ogóle coś oceniać.
const DORADCA_MIN_POLOWOW = 3;
// Poniżej tej liczby ocena dostaje dopisek „mało danych”.
const DORADCA_PEWNE_POLOWY = 8;

// Faza księżyca w 4 grupach zamiast 8 – przy małej liczbie połowów
// osiem faz rozbiłoby dane na zbyt drobne kawałki.
function grupaKsiezyca(nazwaFazy) {
  if (nazwaFazy === 'nów') return 'nów';
  if (nazwaFazy === 'pełnia') return 'pełnia';
  if (nazwaFazy.startsWith('przybywający') || nazwaFazy === 'pierwsza kwadra') return 'księżyc przybywa';
  return 'księżyc ubywa';
}

// Czynniki, które porównujemy. Każdy ma:
//   nazwa          – krótki opis dzisiejszej wartości, np. „ciśnienie ok. 1008 hPa”,
//   wartosc(w, d)  – wartość czynnika z obiektu pogody w (d = data, do księżyca),
//   podobne(a, b)  – czy dwie wartości uznajemy za „takie same warunki”.
// Liczby porównujemy z tolerancją (np. ciśnienie ±5 hPa), a nie sztywnymi przedziałami:
// inaczej 1004 i 1006 hPa wpadłyby do różnych przedziałów, choć to prawie to samo.
const CZYNNIKI_DORADCY = [
  {
    nazwa: (x) => `ciśnienie ok. ${x} hPa`,
    wartosc: (w) => w.cisnienieHpa,
    podobne: (a, b) => Math.abs(a - b) <= 5,
  },
  {
    nazwa: (x) => `ciśnienie ${x}`,
    wartosc: (w) => w.cisnienieTendencja, // „rośnie”, „spada”, „stabilne” albo null
    podobne: (a, b) => a === b,
  },
  {
    nazwa: (x) => `wiatr ok. ${Math.round(x)} km/h`,
    wartosc: (w) => w.wiatrKmh,
    podobne: (a, b) => Math.abs(a - b) <= 5,
  },
  {
    nazwa: (x) => `temperatura ok. ${Math.round(x)}°C`,
    wartosc: (w) => w.temperaturaC,
    podobne: (a, b) => Math.abs(a - b) <= 4,
  },
  {
    // Księżyc liczymy z daty, więc działa też dla połowów i wypraw bez pogody.
    nazwa: (x) => x,
    wartosc: (w, data) => grupaKsiezyca(obliczFazeKsiezyca(data).nazwa),
    podobne: (a, b) => a === b,
    bezPogody: true,
  },
];

// Wartość czynnika dla połowu albo wyprawy; null, gdy brak danych.
function wartoscCzynnika(czynnik, warunki, data) {
  if (!czynnik.bezPogody && !warunki) return null;
  const x = czynnik.wartosc(warunki || {}, data);
  return x == null ? null : x;
}

// Najczęstsza wartość w tablicy, np. najczęstsza metoda. Pomija puste.
function najczestsza(wartosci) {
  const liczby = new Map();
  for (const w of wartosci) if (w) liczby.set(w, (liczby.get(w) || 0) + 1);
  let najlepsza = null;
  let ile = 0;
  for (const [w, n] of liczby) if (n > ile) { najlepsza = w; ile = n; }
  return najlepsza;
}

// ---------------------------------------------------------------------
// Ocena jednego czynnika dla jednego gatunku
// ---------------------------------------------------------------------
// Zwraca { wynik: 'sprzyja' | 'nie sprzyja' | 'obojętny' | null, opis }.
// Dwa sposoby, od lepszego:
//  1. WYPRAWY (uczciwsze): ryby tego gatunku na godzinę na wyprawach w podobnych
//     warunkach w porównaniu ze wszystkimi wyprawami. Liczymy tylko, gdy podobnych
//     zakończonych wypraw było co najmniej MIN_WYPRAW (statystyki.js).
//     Dzięki temu warunki, w których po prostu częściej łowisz, nie wygrywają same.
//  2. POŁOWY (gdy wypraw za mało): jaka część Twoich ryb tego gatunku została
//     złowiona w podobnych warunkach.
function ocenCzynnik(czynnik, teraz, polowyGatunku, wyprawy, rybyWyprawy) {
  if (teraz == null) return { wynik: null };
  const nazwa = czynnik.nazwa(teraz);

  // --- Sposób 1: wyprawy ---
  const zDanymiW = wyprawy.filter((w) => wartoscCzynnika(czynnik, w.warunki, w.start) != null);
  const podobneW = zDanymiW.filter((w) => czynnik.podobne(teraz, wartoscCzynnika(czynnik, w.warunki, w.start)));
  if (podobneW.length >= MIN_WYPRAW) {
    const tempo = (lista) => {
      const godziny = lista.reduce((s, w) => s + godzinyWyprawy(w), 0);
      const ryby = lista.reduce((s, w) => s + (rybyWyprawy.get(w.id) || 0), 0);
      return godziny > 0 ? ryby / godziny : 0;
    };
    const ogolem = tempo(zDanymiW);
    if (ogolem > 0) {
      const razy = tempo(podobneW) / ogolem;
      const opis = `${nazwa} (${jednoMiejsce(razy)}× tyle ryb na godzinę co zwykle)`;
      if (razy >= 1.2) return { wynik: 'sprzyja', opis };
      if (razy <= 0.8) return { wynik: 'nie sprzyja', opis };
      return { wynik: 'obojętny', opis };
    }
  }

  // --- Sposób 2: udział połowów ---
  const zDanymi = polowyGatunku.filter((p) => wartoscCzynnika(czynnik, p.warunki, p.dataGodzina) != null);
  if (zDanymi.length < DORADCA_MIN_POLOWOW) return { wynik: null };
  const zgodne = zDanymi.filter((p) => czynnik.podobne(teraz, wartoscCzynnika(czynnik, p.warunki, p.dataGodzina))).length;
  const opis = `${nazwa} (${zgodne} z ${zDanymi.length} ryb)`;
  // Połowa lub więcej ryb w podobnych warunkach (i co najmniej 2) – sprzyja.
  if (zgodne >= 2 && zgodne / zDanymi.length >= 0.5) return { wynik: 'sprzyja', opis };
  // Przy 5+ rybach ani jednej w podobnych warunkach – nie sprzyja.
  if (zgodne === 0 && zDanymi.length >= 5) return { wynik: 'nie sprzyja', opis };
  return { wynik: 'obojętny', opis };
}

// ---------------------------------------------------------------------
// Ocena wszystkich gatunków
// ---------------------------------------------------------------------
// w – dzisiejsza pogoda (obiekt z pobierzWarunki), zwraca tablicę ocen od najlepszej.
function ocenGatunki(w, polowy, wyprawy, mapaLowisk) {
  const zakonczone = wyprawy.filter((x) => x.koniec);

  // Grupujemy połowy po gatunku (kluczGatunku: „Okoń” i „okoń” to ten sam).
  const gatunki = new Map();
  for (const p of polowy) {
    const klucz = kluczGatunku(p.gatunek);
    if (!gatunki.has(klucz)) gatunki.set(klucz, { nazwa: p.gatunek.trim(), polowy: [] });
    gatunki.get(klucz).polowy.push(p);
  }

  const oceny = [];
  for (const [klucz, g] of gatunki) {
    const zPogoda = g.polowy.filter((p) => p.warunki).length;
    if (zPogoda < DORADCA_MIN_POLOWOW) continue; // za mało, żeby cokolwiek mówić

    // Ryby TEGO gatunku na każdej wyprawie (do porównania ryb na godzinę).
    const rybyWyprawy = new Map();
    for (const p of g.polowy) {
      if (p.wyprawaId != null) rybyWyprawy.set(p.wyprawaId, (rybyWyprawy.get(p.wyprawaId) || 0) + 1);
    }

    const sprzyja = [];
    const nieSprzyja = [];
    for (const c of CZYNNIKI_DORADCY) {
      const teraz = wartoscCzynnika(c, w, new Date());
      const o = ocenCzynnik(c, teraz, g.polowy, zakonczone, rybyWyprawy);
      if (o.wynik === 'sprzyja') sprzyja.push(o.opis);
      if (o.wynik === 'nie sprzyja') nieSprzyja.push(o.opis);
    }

    // Punkty: każdy sprzyjający czynnik +1, niesprzyjający −1.
    const punkty = sprzyja.length - nieSprzyja.length;
    let poziom = 'przeciętne';
    if (punkty >= 3) poziom = 'dobre';
    else if (punkty >= 1) poziom = 'niezłe';
    else if (punkty < 0) poziom = 'słabe';

    // Podpowiedź: najczęstsza metoda, łowisko i pora dnia dla tego gatunku.
    const metoda = najczestsza(g.polowy.map((p) => p.metoda));
    const lowiskoId = najczestsza(g.polowy.map((p) => p.lowiskoId));
    const pora = najczestsza(g.polowy.map((p) => {
      const h = new Date(p.dataGodzina).getHours();
      const przedzial = PORY_DNIA.find((x) => h >= x.od && h < x.do);
      return przedzial ? przedzial.nazwa : null;
    }));
    const lowisko = lowiskoId != null ? mapaLowisk.get(Number(lowiskoId)) : null;

    oceny.push({
      klucz,
      nazwa: g.nazwa,
      poziom,
      punkty,
      sprzyja,
      nieSprzyja,
      maloDanych: zPogoda < DORADCA_PEWNE_POLOWY,
      zPogoda,
      podpowiedz: [KROTKIE_NAZWY_METOD[metoda], lowisko ? lowisko.nazwa : null, pora]
        .filter(Boolean).join(' · '),
    });
  }

  // Najpierw najwięcej punktów, przy remisie – gatunek z większą liczbą danych.
  oceny.sort((a, b) => b.punkty - a.punkty || b.zPogoda - a.zPogoda);
  return oceny;
}

// ---------------------------------------------------------------------
// Rysowanie kafelka „Dziś warto” na ekranie Start
// ---------------------------------------------------------------------
// Klasy CSS dla poziomów (bez polskich znaków) – od nich zależy kolor oceny.
const KLASY_POZIOMOW = {
  dobre: 'poziom-dobre',
  niezłe: 'poziom-niezle',
  przeciętne: 'poziom-przecietne',
  słabe: 'poziom-slabe',
};

const kafelDoradcy = document.getElementById('start-doradca');
const listaDoradcy = document.getElementById('doradca-lista');
const infoDoradcy = document.getElementById('doradca-info');

// w = dzisiejsza pogoda albo null (brak internetu / brak łowiska z GPS).
async function odswiezDoradce(w) {
  const polowy = await pobierzWszystkie('polowy');
  const wyprawy = await pobierzWszystkie('wyprawy');
  const mapaLowisk = new Map((await pobierzWszystkie('lowiska')).map((l) => [l.id, l]));
  listaDoradcy.innerHTML = '';
  kafelDoradcy.hidden = false;

  if (!w) {
    infoDoradcy.textContent = 'Doradca potrzebuje dzisiejszej pogody: internetu i łowiska z GPS.';
    return;
  }

  const oceny = ocenGatunki(w, polowy, wyprawy, mapaLowisk);
  if (oceny.length === 0) {
    infoDoradcy.textContent = `Za mało danych. Doradca ocenia gatunek, gdy masz co najmniej ` +
      `${DORADCA_MIN_POLOWOW} jego połowy z zapisaną pogodą. Zapisuj połowy nad wodą ` +
      '(„Jestem nad wodą”), a podpowiedzi pojawią się same.';
    return;
  }

  infoDoradcy.textContent = 'Porównanie dzisiejszej pogody z warunkami Twoich połowów. To nie jest prognoza brań.';

  // Pokazujemy najwyżej 3 gatunki z dobrymi albo niezłymi warunkami,
  // a pozostałe wymieniamy jednym zdaniem – kafelek nie może być za długi.
  const warte = oceny.filter((o) => o.poziom === 'dobre' || o.poziom === 'niezłe').slice(0, 3);
  const reszta = oceny.filter((o) => !warte.includes(o)).map((o) => o.nazwa);
  if (warte.length === 0) {
    infoDoradcy.textContent = `Dziś warunki nie przypominają tych, w których zwykle łowisz ` +
      `(sprawdzone: ${reszta.join(', ')}). To nie jest prognoza brań.`;
    return;
  }
  if (reszta.length) {
    infoDoradcy.textContent = `Dziś słabiej: ${reszta.join(', ')}. ` +
      'Ocena porównuje dzisiejszą pogodę z warunkami Twoich połowów – to nie jest prognoza brań.';
  }
  for (const o of warte) {
    const li = document.createElement('li');
    li.className = `doradca-gatunek ${KLASY_POZIOMOW[o.poziom]}`;

    const gora = document.createElement('div');
    gora.className = 'doradca-gora';
    const nazwa = document.createElement('b');
    nazwa.textContent = o.nazwa;
    const ocena = document.createElement('span');
    ocena.className = 'doradca-ocena';
    ocena.textContent = `${o.poziom} warunki`;
    gora.append(nazwa, ocena);
    if (o.maloDanych) {
      const znak = document.createElement('span');
      znak.className = 'malo-danych';
      znak.textContent = 'mało danych';
      gora.append(znak);
    }
    li.append(gora);

    // Dlaczego: sprzyjające czynniki, a potem niesprzyjające.
    const powody = [];
    if (o.sprzyja.length) powody.push(`Sprzyja: ${o.sprzyja.join(', ')}.`);
    if (o.nieSprzyja.length) powody.push(`Nie sprzyja: ${o.nieSprzyja.join(', ')}.`);
    if (!powody.length) powody.push('Dzisiejsze warunki nie odbiegają od Twoich zwykłych połowów.');
    const elPowody = document.createElement('div');
    elPowody.className = 'doradca-powody';
    elPowody.textContent = powody.join(' ');
    li.append(elPowody);

    if (o.podpowiedz) {
      const elPodpowiedz = document.createElement('div');
      elPodpowiedz.className = 'doradca-podpowiedz';
      elPodpowiedz.textContent = `Najczęściej łowiłeś: ${o.podpowiedz}`;
      li.append(elPodpowiedz);
    }
    listaDoradcy.append(li);
  }
}
