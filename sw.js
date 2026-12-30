// =====================================================================
// sw.js – Service Worker: aplikacja działa bez internetu
// =====================================================================
// Service Worker to skrypt, który przeglądarka uruchamia "w tle", obok strony.
// Stoi między aplikacją a internetem: każde zapytanie o plik (index.html,
// app.js, ikona...) przechodzi przez niego, a on decyduje, skąd go wziąć.
//
// Nasza strategia ("najpierw pamięć podręczna"):
//   1. Przy instalacji zapisujemy wszystkie pliki aplikacji w pamięci telefonu (cache).
//   2. Potem każdy plik aplikacji podajemy z tej pamięci, więc nad wodą
//      bez zasięgu aplikacja otwiera się tak samo jak w domu.
//
// WAŻNE: po każdej zmianie w plikach aplikacji podnieś WERSJA (np. 'v2' -> 'v3').
// Przeglądarka zauważy zmianę w sw.js, pobierze nowe pliki i usunie stare.
// =====================================================================

const WERSJA = 'v27'; // v27: wybór łowiska PZW / komercyjnego w formularzu połowu

// importScripts wczytuje inny plik .js do Service Workera. Bierzemy z niego
// listę zdjęć atlasu (ZDJECIA_ATLASU), żeby nie przepisywać tu 56 nazw plików.
importScripts('./atlas-zdjecia.js');
const NAZWA_CACHE = `dziennik-polowow-${WERSJA}`;

// Wszystkie pliki potrzebne do działania aplikacji bez internetu.
const PLIKI_APLIKACJI = [
  './',
  './index.html',
  './style.css',
  './db.js',
  './metody.js',
  './pogoda.js',
  './zdjecia.js',
  './app.js',
  './lowiska.js',
  './wybor-lowiska.js',
  './wyprawy.js',
  './statystyki.js',
  './start.js',
  './doradca.js',
  './atlas-dane.js',
  './atlas-zdjecia.js',
  './atlas.js',
  './okregi-pzw.js',
  './okregi.js',
  './grafika/jezioro.jpg',
  './grafika/kafel-dodaj.jpg',
  './grafika/kafel-ksiezyc.jpg',
  './grafika/kafel-lowiska.jpg',
  './grafika/kafel-statystyki.jpg',
  './grafika/kafel-wyprawy.jpg',
  './grafika/las.jpg',
  './grafika/ryba-karp.jpg',
  './grafika/ryba-leszcz.jpg',
  './grafika/ryba-okon.jpg',
  './grafika/ryba-szczupak.jpg',
  './grafika/trawa.jpg',
  // Zdjęcia atlasu: „...” rozkłada listę z atlas-zdjecia.js na pojedyncze adresy.
  ...Object.values(ZDJECIA_ATLASU).map((z) => './' + z.plik),
  './mapa.js',
  './biblioteki/leaflet/leaflet.js',
  './biblioteki/leaflet/leaflet.css',
  './biblioteki/leaflet/images/marker-icon.png',
  './biblioteki/leaflet/images/marker-icon-2x.png',
  './biblioteki/leaflet/images/marker-shadow.png',
  './kopia.js',
  './manifest.json',
  './ikony/ikona-192.png',
  './ikony/ikona-512.png',
  './ikony/apple-touch-icon.png',
];

// --- 1. Instalacja: pobieramy i zapisujemy wszystkie pliki --------------------
self.addEventListener('install', (zdarzenie) => {
  // waitUntil = "nie kończ instalacji, dopóki to się nie uda".
  // Jeśli choć jeden plik się nie pobierze, instalacja się nie uda i spróbuje później.
  //
  // { cache: 'reload' } każe pobrać pliki prosto z serwera, z pominięciem
  // zwykłej pamięci przeglądarki. Bez tego nowa wersja mogłaby zapisać stare
  // pliki (GitHub Pages pozwala przeglądarce trzymać je do 10 minut).
  zdarzenie.waitUntil(
    caches.open(NAZWA_CACHE).then((cache) => cache.addAll(
      PLIKI_APLIKACJI.map((adres) => new Request(adres, { cache: 'reload' })),
    )),
  );
  // Nowa wersja ma od razu zastąpić starą, bez czekania na zamknięcie wszystkich kart.
  self.skipWaiting();
});

// --- 2. Aktywacja: sprzątamy pamięć po starych wersjach ----------------------
self.addEventListener('activate', (zdarzenie) => {
  zdarzenie.waitUntil(
    caches.keys().then((nazwy) => Promise.all(
      nazwy
        .filter((nazwa) => nazwa.startsWith('dziennik-polowow-') && nazwa !== NAZWA_CACHE)
        .map((nazwa) => caches.delete(nazwa)),
    )).then(() => self.clients.claim()), // przejmij od razu otwarte karty aplikacji
  );
});

// --- 3. Każde zapytanie o plik ----------------------------------------------
self.addEventListener('fetch', (zdarzenie) => {
  const zapytanie = zdarzenie.request;

  // Obsługujemy tylko pobieranie (GET) plików z naszej strony.
  // Zapytania do Open-Meteo (inny adres) przechodzą zwyczajnie do internetu:
  // pogody nie zapisujemy tutaj, bo trafia ona do bazy razem z połowem.
  if (zapytanie.method !== 'GET' || new URL(zapytanie.url).origin !== self.location.origin) {
    return;
  }

  zdarzenie.respondWith(
    // ignoreSearch: "index.html?cos" też znajdzie "index.html" w pamięci.
    caches.match(zapytanie, { ignoreSearch: true }).then((zPamieci) => {
      // Jest w pamięci – podajemy od razu, bez internetu.
      // Nie ma (np. plik spoza listy) – próbujemy z internetu.
      return zPamieci || fetch(zapytanie);
    }),
  );
});
