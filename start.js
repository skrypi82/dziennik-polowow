// =====================================================================
// start.js – ekran Start z kafelkami (wersja 13)
// =====================================================================
// Ekran Start niczego nie zapisuje. Tylko CZYTA dane z bazy (połowy,
// łowiska, wyprawy) i pokazuje z nich krótkie podsumowanie na kafelkach.
// Kliknięcie kafelka przełącza na zwykły ekran (funkcja pokazZakladke z app.js).
// Korzysta z: pobierzWszystkie (db.js), obliczFazeKsiezyca i pobierzWarunki
// (pogoda.js), trwajacaWyprawa i godzina (wyprawy.js), poPolsku, terazLokalnie,
// tekstPogody (app.js).
// =====================================================================

// Imię w powitaniu na ekranie Start. Aplikacja jest osobista, więc wpisane na stałe.
const IMIE = 'Przemek';

// Opis nieba z zachmurzenia i opadów, np. "pochmurno".
function opisNieba(w) {
  if (w.opadyMm > 0) return 'opady';
  if (w.zachmurzenieProc < 25) return 'pogodnie';
  if (w.zachmurzenieProc < 70) return 'zmienne zachmurzenie';
  return 'pochmurno';
}

// Odmiana słowa po liczbie: 1 ryba, 2 ryby, 5 ryb (12–14 zawsze "ryb").
function odmienRybe(n) {
  if (n === 1) return 'ryba';
  const jednosci = n % 10;
  const dziesiatki = n % 100;
  if (jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14)) return 'ryby';
  return 'ryb';
}

// Wpisuje tekst do elementu o podanym id (textContent – bezpiecznie dla nazw od użytkownika).
function ustawTekst(id, tekst) {
  document.getElementById(id).textContent = tekst;
}

// Główna funkcja: liczy podsumowanie i wypełnia kafelki.
// Wywoływana przy starcie aplikacji i przy każdym wejściu na ekran Start.
async function odswiezStart() {
  const polowy = await pobierzWszystkie('polowy');
  const lowiska = await pobierzWszystkie('lowiska');
  const wyprawy = await pobierzWszystkie('wyprawy');

  // --- Data u góry, np. "poniedziałek, 15 grudnia" ---
  ustawTekst('start-data', new Date().toLocaleDateString('pl-PL', {
    weekday: 'long', day: 'numeric', month: 'long',
  }));

  // --- Powitanie zależne od pory dnia ---
  const godz = new Date().getHours();
  ustawTekst('start-powitanie', `${godz >= 5 && godz < 18 ? 'Dzień dobry' : 'Dobry wieczór'}, ${IMIE}`);

  // --- Trwająca wyprawa: kafelek widoczny tylko wtedy, gdy wyprawa trwa ---
  const trwajaca = trwajacaWyprawa(wyprawy);
  const kafelekWyprawy = document.getElementById('start-trwajaca');
  kafelekWyprawy.hidden = !trwajaca;
  if (trwajaca) {
    const lowisko = lowiska.find((l) => l.id === trwajaca.lowiskoId);
    const ryby = polowy.filter((p) => p.wyprawaId === trwajaca.id).length;
    ustawTekst('start-trwajaca-opis',
      `${lowisko ? lowisko.nazwa : 'bez łowiska'} · od ${godzina(trwajaca.start)} · ${ryby} ${odmienRybe(ryby)}`);
  }

  // --- Podpisy pod kafelkami nawigacji ---
  const naMapie = lowiska.filter((l) => l.gps).length;
  ustawTekst('start-lowiska-opis', lowiska.length
    ? `${lowiska.length} zapisanych, ${naMapie} na mapie`
    : 'dodaj pierwsze miejsce');
  ustawTekst('start-wyprawy-opis', trwajaca
    ? 'wyprawa trwa'
    : (wyprawy.length ? `${wyprawy.length} zapisanych` : 'rozpocznij pierwszą'));

  // --- Księżyc: liczony w telefonie, działa bez internetu ---
  const ksiezyc = obliczFazeKsiezyca(new Date());
  ustawTekst('start-ksiezyc-opis', `${ksiezyc.nazwa}, ${ksiezyc.oswietlenieProc}% tarczy`);

  // --- Podsumowanie miesiąca i rekord ---
  // Daty połowów mają format "2026-12-14T06:00", więc pierwsze 7 znaków to "2026-12".
  const tenMiesiac = terazLokalnie().slice(0, 7);
  const wMiesiacu = polowy.filter((p) => p.dataGodzina.startsWith(tenMiesiac)).length;
  ustawTekst('start-miesiac', `${wMiesiacu} ${odmienRybe(wMiesiacu)}`);

  // Rekord = najcięższa ryba w całym dzienniku. "!= null" pomija połowy bez wagi.
  const zWaga = polowy.filter((p) => p.wagaKg != null);
  if (zWaga.length) {
    const rekord = zWaga.reduce((a, b) => (b.wagaKg > a.wagaKg ? b : a));
    ustawTekst('start-rekord', `${poPolsku(rekord.wagaKg)} kg`);
  } else {
    ustawTekst('start-rekord', '–');
  }

  // Pogodę pobieramy na końcu i bez czekania (bez "await"), bo potrzebuje
  // internetu i może chwilę potrwać – reszta kafelków ma się pokazać od razu.
  pokazPogodeStart(polowy, lowiska, trwajaca);
}

// Pogoda na ekranie Start. NIE pytamy o GPS telefonu (to byłoby okienko zgody
// przy każdym otwarciu), tylko bierzemy współrzędne łowiska:
//   1. łowisko trwającej wyprawy,
//   2. łowisko ostatniego połowu,
//   3. pierwsze łowisko z GPS na liście.
// Bez internetu albo bez łowiska z GPS – pasek pogody po prostu się chowa.
async function pokazPogodeStart(polowy, lowiska, trwajaca) {
  const pasek = document.getElementById('start-pogoda');
  const zGps = lowiska.filter((l) => l.gps);
  let lowisko = null;
  if (trwajaca) lowisko = zGps.find((l) => l.id === trwajaca.lowiskoId);
  if (!lowisko) {
    // pobierzWszystkie zwraca połowy w kolejności zapisu, więc szukamy od końca
    const ostatni = [...polowy].reverse().find((p) => zGps.some((l) => l.id === p.lowiskoId));
    if (ostatni) lowisko = zGps.find((l) => l.id === ostatni.lowiskoId);
  }
  if (!lowisko) lowisko = zGps[0];
  if (!lowisko) {
    pasek.hidden = true;
    odswiezDoradce(null); // doradca (doradca.js) bez pogody pokaże tylko wyjaśnienie
    return;
  }

  try {
    const w = await pobierzWarunki(lowisko.gps, terazLokalnie());
    // Strzałka tendencji ciśnienia: ↗ rośnie, ↘ spada, → stabilne
    const strzalki = { 'rośnie': '↗', 'spada': '↘', 'stabilne': '→' };
    ustawTekst('start-temp', `${poPolsku(w.temperaturaC)}°C`);
    ustawTekst('start-niebo', opisNieba(w));
    ustawTekst('start-cisnienie', `${w.cisnienieHpa} hPa ${strzalki[w.cisnienieTendencja] || ''}`);
    ustawTekst('start-wiatr', `wiatr ${w.wiatrKmh} km/h`);
    ustawTekst('start-pogoda-miejsce', `teraz nad: ${lowisko.nazwa}`);
    pasek.hidden = false;
    // Wersja 15: ta sama pogoda trafia do doradcy „Dziś warto” (doradca.js).
    odswiezDoradce(w).catch((b) => console.error('Błąd doradcy:', b));
  } catch (blad) {
    // Najczęściej brak zasięgu. To nie błąd aplikacji, więc tylko chowamy pasek.
    console.warn('Pogoda na ekranie Start niedostępna:', blad.message);
    pasek.hidden = true;
    odswiezDoradce(null);
  }
}

// Kafelek "Dodaj połów": przejście do Połowów i od razu otwarty formularz (app.js).
document.getElementById('start-dodaj').addEventListener('click', () => {
  pokazZakladke('polowy');
  otworzFormularzPolowu();
});

// Kliknięcia kafelków. Każdy kafelek ma atrybut data-idz-do z nazwą ekranu,
// np. data-idz-do="lowiska" – tak samo jak przyciski dolnego paska (data-zakladka).
document.querySelectorAll('[data-idz-do]').forEach((kafelek) => {
  kafelek.addEventListener('click', () => pokazZakladke(kafelek.dataset.idzDo));
});
