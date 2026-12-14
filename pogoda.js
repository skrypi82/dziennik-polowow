// =====================================================================
// pogoda.js – położenie GPS, pogoda z Open-Meteo i faza księżyca
// =====================================================================
// Trzy niezależne narzędzia, z których korzysta app.js:
//   pobierzPolozenie()            – współrzędne z GPS telefonu
//   pobierzWarunki(gps, data)     – pogoda z serwisu Open-Meteo (wymaga internetu)
//   obliczFazeKsiezyca(data)      – faza księżyca liczona w telefonie (bez internetu)
// =====================================================================

// ---------------------------------------------------------------------
// 1. Położenie GPS
// ---------------------------------------------------------------------
// navigator.geolocation to wbudowany w przeglądarkę dostęp do GPS.
// Przy pierwszym użyciu telefon zapyta: „Zezwolić na dostęp do lokalizacji?”.
// Zwraca obietnicę z obiektem { lat, lon, dokladnoscM }.
function pobierzPolozenie() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('To urządzenie nie udostępnia lokalizacji.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pozycja) => resolve({
        // Zaokrąglamy do 5 miejsc po przecinku (ok. 1 m) – większa dokładność nic nie daje.
        lat: Number(pozycja.coords.latitude.toFixed(5)),
        lon: Number(pozycja.coords.longitude.toFixed(5)),
        dokladnoscM: Math.round(pozycja.coords.accuracy),
      }),
      (blad) => reject(blad),
      {
        enableHighAccuracy: true, // prosimy o prawdziwy GPS, nie tylko przybliżenie z sieci
        timeout: 15000,           // po 15 s rezygnujemy (np. brak sygnału)
        maximumAge: 5 * 60 * 1000 // pozycja sprzed 5 minut też jest dobra (szybciej)
      },
    );
  });
}

// ---------------------------------------------------------------------
// 2. Pogoda z Open-Meteo
// ---------------------------------------------------------------------
// Open-Meteo jest darmowe i nie wymaga klucza. Wysyłamy współrzędne i zakres dat,
// a dostajemy dane godzina po godzinie. Z nich wybieramy godzinę połowu.

const POLA_POGODY = [
  'temperature_2m',      // temperatura powietrza 2 m nad ziemią (°C)
  'pressure_msl',        // ciśnienie zredukowane do poziomu morza (hPa) – takie podają prognozy
  'wind_speed_10m',      // prędkość wiatru 10 m nad ziemią (km/h)
  'wind_direction_10m',  // skąd wieje wiatr, w stopniach (0 = z północy, 90 = ze wschodu)
  'cloud_cover',         // zachmurzenie (%)
  'precipitation',       // opady w danej godzinie (mm)
].join(',');

// Zamienia datę JS na tekst "RRRR-MM-DD" (czas lokalny).
function dataNaTekst(d) {
  const dwa = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dwa(d.getMonth() + 1)}-${dwa(d.getDate())}`;
}

// gps: { lat, lon }, dataGodzina: "2026-12-14T13:13"
// Zwraca obiekt warunków albo rzuca błąd (np. brak internetu).
async function pobierzWarunki(gps, dataGodzina) {
  const chwila = new Date(dataGodzina);

  // Zaokrąglamy do pełnej godziny, bo dane są godzinowe: 13:13 -> 13:00, 13:40 -> 14:00.
  chwila.setMinutes(chwila.getMinutes() + 30, 0, 0);
  chwila.setMinutes(0);

  // Pobieramy także poprzedni dzień: tendencja ciśnienia potrzebuje danych
  // sprzed 3 godzin, a o 1:00 w nocy to już poprzednia doba.
  const dzienWczesniej = new Date(chwila);
  dzienWczesniej.setDate(dzienWczesniej.getDate() - 1);

  // Open-Meteo ma dwa adresy: "forecast" trzyma ostatnie ok. 3 miesiące,
  // a "archive" starsze dane (z kilkudniowym opóźnieniem).
  const ileDniTemu = (Date.now() - chwila.getTime()) / (24 * 60 * 60 * 1000);
  const adres = ileDniTemu > 30
    ? 'https://archive-api.open-meteo.com/v1/archive'
    : 'https://api.open-meteo.com/v1/forecast';

  // URLSearchParams składa poprawny adres z parametrami (?latitude=...&longitude=...).
  const parametry = new URLSearchParams({
    latitude: gps.lat,
    longitude: gps.lon,
    hourly: POLA_POGODY,
    start_date: dataNaTekst(dzienWczesniej),
    end_date: dataNaTekst(chwila),
    timezone: 'auto', // godziny w czasie lokalnym łowiska, tak jak godzina połowu
  });

  // fetch() wysyła zapytanie do internetu i czeka na odpowiedź.
  const odpowiedz = await fetch(`${adres}?${parametry}`);
  if (!odpowiedz.ok) {
    throw new Error(`Open-Meteo odpowiedziało kodem ${odpowiedz.status}`);
  }
  const dane = await odpowiedz.json(); // zamiana tekstu odpowiedzi na obiekt JS
  const h = dane.hourly;

  // Szukamy w tablicy godzin pozycji naszej godziny, np. "2026-12-14T13:00".
  const szukana = `${dataNaTekst(chwila)}T${String(chwila.getHours()).padStart(2, '0')}:00`;
  const i = h.time.indexOf(szukana);
  if (i === -1 || h.pressure_msl[i] === null) {
    throw new Error('Brak danych pogodowych dla tej godziny.');
  }

  // Tendencja ciśnienia: różnica między teraz a 3 godziny wcześniej.
  // Zmiana o co najmniej 1 hPa to już wyraźny ruch.
  let tendencja = null;
  let zmiana3h = null;
  if (i >= 3 && h.pressure_msl[i - 3] !== null) {
    zmiana3h = Math.round((h.pressure_msl[i] - h.pressure_msl[i - 3]) * 10) / 10;
    if (zmiana3h >= 1) tendencja = 'rośnie';
    else if (zmiana3h <= -1) tendencja = 'spada';
    else tendencja = 'stabilne';
  }

  return {
    godzinaDanych: szukana,
    temperaturaC: h.temperature_2m[i],
    cisnienieHpa: Math.round(h.pressure_msl[i]),
    cisnienieZmiana3h: zmiana3h,
    cisnienieTendencja: tendencja,
    wiatrKmh: Math.round(h.wind_speed_10m[i]),
    wiatrKierunekStopnie: h.wind_direction_10m[i],
    zachmurzenieProc: h.cloud_cover[i],
    opadyMm: h.precipitation[i],
    zrodlo: 'Open-Meteo',
    pobrano: new Date().toISOString(),
  };
}

// Zamienia stopnie na nazwę wiatru: 270 -> "zachodni".
// 360° dzielimy na 8 części po 45°. Wiatr nazywamy od strony, Z KTÓREJ wieje.
function nazwaWiatru(stopnie) {
  const nazwy = ['północny', 'północno-wschodni', 'wschodni', 'południowo-wschodni',
                 'południowy', 'południowo-zachodni', 'zachodni', 'północno-zachodni'];
  // + 22.5 przesuwa granice tak, by np. 350° i 10° dawały "północny".
  // % 360 ("reszta z dzielenia") zawija 370° z powrotem do 10°.
  return nazwy[Math.floor(((stopnie + 22.5) % 360) / 45)];
}

// ---------------------------------------------------------------------
// 3. Faza księżyca (liczona w telefonie, bez internetu)
// ---------------------------------------------------------------------
// Od jednego znanego nowiu (6 stycznia 2000, 18:14 UTC) liczymy, ile dni minęło,
// i bierzemy resztę z dzielenia przez długość cyklu księżyca (ok. 29,53 dnia).
// Wynik to "wiek" księżyca: 0 = nów, ok. 14,8 = pełnia. Dokładność: ok. pół doby,
// co do wędkarstwa w zupełności wystarcza.
const CYKL_KSIEZYCA_DNI = 29.530588853;
const ZNANY_NOW = Date.UTC(2000, 0, 6, 18, 14);

function obliczFazeKsiezyca(dataGodzina) {
  const dni = (new Date(dataGodzina).getTime() - ZNANY_NOW) / (24 * 60 * 60 * 1000);
  // Podwójne "%" poprawnie obsługuje też daty sprzed 2000 r. (ujemne liczby).
  const wiek = ((dni % CYKL_KSIEZYCA_DNI) + CYKL_KSIEZYCA_DNI) % CYKL_KSIEZYCA_DNI;

  // Ile procent tarczy jest oświetlone (0 = nów, 100 = pełnia).
  const oswietlenie = Math.round((1 - Math.cos((2 * Math.PI * wiek) / CYKL_KSIEZYCA_DNI)) / 2 * 100);

  // 8 faz, każda zajmuje 1/8 cyklu. Przesunięcie o 1/16 sprawia,
  // że np. "pełnia" obejmuje kilka godzin przed i po dokładnej pełni.
  const nazwy = ['nów', 'przybywający sierp', 'pierwsza kwadra', 'przybywający garb',
                 'pełnia', 'ubywający garb', 'ostatnia kwadra', 'ubywający sierp'];
  const indeks = Math.floor((wiek / CYKL_KSIEZYCA_DNI) * 8 + 0.5) % 8;

  return {
    nazwa: nazwy[indeks],
    wiekDni: Math.round(wiek * 10) / 10,
    oswietlenieProc: oswietlenie,
  };
}
