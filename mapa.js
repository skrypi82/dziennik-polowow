// =====================================================================
// mapa.js – łowiska na mapie (zakładka „Łowiska”)
// =====================================================================
// Korzystamy z biblioteki Leaflet (folder biblioteki/leaflet). To gotowy,
// darmowy kod do map. Leaflet rysuje mapę z "kafelków" – małych obrazków
// 256×256 px – pobieranych z serwerów OpenStreetMap.
//
//   • Sam kod mapy jest w telefonie (działa offline), ale KAFELKI wymagają
//     internetu. Bez zasięgu mapa będzie szara, a reszta aplikacji działa.
//   • Serwery OpenStreetMap widzą, jaki obszar oglądasz (tak jak każda mapa
//     w internecie), ale nie dostają listy Twoich łowisk – znaczniki rysuje
//     telefon u siebie.
//
// Mapa ma dwa zadania:
//   1. pokazuje wszystkie łowiska z GPS (stuknięcie znacznika = szczegóły),
//   2. po kliknięciu „Wybierz na mapie” – stuknięcie mapy wpisuje współrzędne
//      do formularza łowiska.
// =====================================================================

const SRODEK_POLSKI = [52.1, 19.4];

let mapa = null;              // obiekt mapy Leaflet (powstaje przy pierwszym pokazaniu)
let warstwaZnacznikow = null; // grupa znaczników łowisk
let znacznikWyboru = null;    // znacznik wybranego punktu (tryb wyboru)
let trybWyboru = false;

const infoMapy = document.getElementById('info-mapy');

// ---------------------------------------------------------------------
// Tworzenie mapy
// ---------------------------------------------------------------------
// Mapę tworzymy dopiero przy pierwszym wejściu w zakładkę Łowiska:
// Leaflet źle mierzy rozmiar mapy w ukrytym elemencie (hidden).
function utworzMape() {
  // L to cała biblioteka Leaflet (wczytana z biblioteki/leaflet/leaflet.js).
  mapa = L.map('mapa').setView(SRODEK_POLSKI, 6);

  // Warstwa kafelków OpenStreetMap. Podpis (attribution) jest obowiązkowy
  // według zasad korzystania z map OpenStreetMap.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  warstwaZnacznikow = L.layerGroup().addTo(mapa);

  // Stuknięcie mapy. Leaflet odróżnia stuknięcie od przesuwania palcem,
  // więc przesuwanie mapy nie zmienia współrzędnych.
  mapa.on('click', (zdarzenie) => {
    if (!trybWyboru) return;
    const lat = Number(zdarzenie.latlng.lat.toFixed(5));
    const lon = Number(zdarzenie.latlng.lng.toFixed(5));
    poleLowiskoWsp.value = `${lat}, ${lon}`; // pole z lowiska.js
    pokazWybranyPunkt(lat, lon);
    zakonczTrybWyboru();
    pokazKomunikatLowiska('Wstawiono współrzędne z mapy. Zapisz łowisko, żeby je zachować.', true);
    formularzLowiska.scrollIntoView({ behavior: 'smooth' });
  });
}

// Wołane z app.js przy każdym wejściu w zakładkę Łowiska.
async function pokazMape() {
  if (!mapa) {
    utworzMape();
    await odswiezMape(true); // przy pierwszym pokazaniu dopasuj widok do łowisk
  } else {
    // Mapa była ukryta – Leaflet musi na nowo zmierzyć swój rozmiar.
    mapa.invalidateSize();
  }
  infoMapy.textContent = navigator.onLine
    ? ''
    : 'Brak internetu – podkład mapy się nie wczyta, ale znaczniki łowisk są widoczne.';
}

// ---------------------------------------------------------------------
// Znaczniki łowisk
// ---------------------------------------------------------------------
// dopasujWidok: czy ustawić mapę tak, żeby było widać wszystkie łowiska.
async function odswiezMape(dopasujWidok = false) {
  if (!mapa) return; // mapa jeszcze nie powstała – nic do odświeżenia

  const lowiska = (await pobierzWszystkie('lowiska')).filter((l) => l.gps);
  const polowy = await pobierzPolowy();
  warstwaZnacznikow.clearLayers();

  for (const lowisko of lowiska) {
    const ile = polowy.filter((p) => p.lowiskoId === lowisko.id).length;

    // Zawartość dymka budujemy z elementów (textContent), nie z tekstu HTML,
    // żeby nazwa łowiska nie mogła zepsuć strony.
    const dymek = document.createElement('div');
    const nazwa = document.createElement('strong');
    nazwa.textContent = lowisko.nazwa;
    const opis = document.createElement('div');
    opis.textContent = [lowisko.typWody ? TYPY_WODY[lowisko.typWody] : null, `połowy: ${ile}`]
      .filter(Boolean).join(' · ');
    const edytuj = document.createElement('button');
    edytuj.type = 'button';
    edytuj.className = 'przycisk-drugorzedny przycisk-maly';
    edytuj.textContent = 'Edytuj';
    edytuj.addEventListener('click', () => {
      mapa.closePopup();
      rozpocznijEdycjeLowiska(lowisko); // lowiska.js
    });
    dymek.append(nazwa, opis, edytuj);

    L.marker([lowisko.gps.lat, lowisko.gps.lon], { title: lowisko.nazwa })
      .bindPopup(dymek)
      .addTo(warstwaZnacznikow);
  }

  if (dopasujWidok && lowiska.length > 0) {
    // fitBounds ustawia przybliżenie tak, żeby wszystkie punkty były widoczne.
    const punkty = lowiska.map((l) => [l.gps.lat, l.gps.lon]);
    mapa.fitBounds(punkty, { padding: [30, 30], maxZoom: 14 });
  }
}

// Przesuwa mapę na łowisko (np. po kliknięciu „Edytuj”).
function pokazNaMapie(gps) {
  if (!mapa || !gps) return;
  mapa.setView([gps.lat, gps.lon], Math.max(mapa.getZoom(), 14));
}

// ---------------------------------------------------------------------
// Tryb wyboru punktu
// ---------------------------------------------------------------------
function pokazWybranyPunkt(lat, lon) {
  if (znacznikWyboru) znacznikWyboru.remove();
  // circleMarker – kółko zamiast pinezki, żeby odróżnić wybór od zapisanych łowisk.
  znacznikWyboru = L.circleMarker([lat, lon], {
    radius: 9, color: '#ffffff', weight: 2, fillColor: '#c0392b', fillOpacity: 1,
  }).addTo(mapa);
}

// Wołane z lowiska.js przy czyszczeniu formularza.
function usunWybranyPunkt() {
  if (znacznikWyboru) znacznikWyboru.remove();
  znacznikWyboru = null;
  if (trybWyboru) zakonczTrybWyboru();
}

function zakonczTrybWyboru() {
  trybWyboru = false;
  document.getElementById('mapa').classList.remove('wybor');
  document.getElementById('przycisk-mapa-lowiska').textContent = 'Wybierz na mapie';
}

document.getElementById('przycisk-mapa-lowiska').addEventListener('click', async () => {
  if (trybWyboru) { // drugi klik = rezygnacja
    zakonczTrybWyboru();
    pokazKomunikatLowiska('', true);
    return;
  }
  await pokazMape();
  trybWyboru = true;
  document.getElementById('mapa').classList.add('wybor');
  document.getElementById('przycisk-mapa-lowiska').textContent = 'Anuluj wybór na mapie';
  pokazKomunikatLowiska('Stuknij mapę w miejscu łowiska. Najpierw możesz ją przesunąć i przybliżyć.', true);

  // Jeśli w polu są już współrzędne – pokaż je i przybliż tam.
  const gps = parsujWspolrzedne(poleLowiskoWsp.value);
  if (gps) {
    pokazWybranyPunkt(gps.lat, gps.lon);
    pokazNaMapie(gps);
  }
  document.getElementById('mapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
