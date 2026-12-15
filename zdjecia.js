// =====================================================================
// zdjecia.js – zdjęcie połowu, zmniejszane do ok. 250 KB
// =====================================================================
// Zdjęcie z telefonu waży zwykle 3–8 MB. Zanim trafi do bazy, zmniejszamy je:
//   1. dłuższy bok do 1600 px (wystarczy do oglądania na telefonie),
//   2. zapis jako JPEG z taką jakością, żeby plik miał najwyżej ok. 250 KB.
// Do bazy trafia gotowy plik (Blob), a nie tekst – tak zajmuje najmniej miejsca.
// =====================================================================

const LIMIT_ZDJECIA_KB = 250;
const MAKS_BOK_PX = 1600;

const poleZdjecia = document.getElementById('zdjecie');
const podgladZdjecia = document.getElementById('podglad-zdjecia');
const opisZdjecia = document.getElementById('opis-zdjecia');
const przyciskUsunZdjecie = document.getElementById('przycisk-usun-zdjecie');

let wybraneZdjecie = null;   // zmniejszone zdjęcie (Blob) czekające na zapis połowu
let adresPodgladu = null;    // tymczasowy adres podglądu (trzeba go potem zwolnić)

// ---------------------------------------------------------------------
// Zmniejszanie
// ---------------------------------------------------------------------

// canvas.toBlob działa "na wywołanie zwrotne" – opakowujemy je w obietnicę,
// żeby dało się użyć await.
function canvasNaJpeg(canvas, jakosc) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', jakosc));
}

// Zwraca { blob, szer, wys }.
async function zmniejszZdjecie(plik) {
  // createImageBitmap odczytuje zdjęcie. imageOrientation: 'from-image' obraca je
  // zgodnie z informacją z aparatu, żeby zdjęcie pionowe nie leżało na boku.
  const obraz = await createImageBitmap(plik, { imageOrientation: 'from-image' });

  // Skala: dłuższy bok ma mieć najwyżej MAKS_BOK_PX. Małych zdjęć nie powiększamy.
  let skala = Math.min(1, MAKS_BOK_PX / Math.max(obraz.width, obraz.height));

  // Pętla: najpierw obniżamy jakość (0,8 → 0,5). Gdy to nie wystarczy,
  // zmniejszamy wymiary o 20% i próbujemy od nowa.
  for (let proba = 0; proba < 6; proba++) {
    const szer = Math.round(obraz.width * skala);
    const wys = Math.round(obraz.height * skala);

    // Canvas to "płótno" do rysowania w pamięci. Rysujemy na nim zdjęcie w nowym rozmiarze.
    const canvas = document.createElement('canvas');
    canvas.width = szer;
    canvas.height = wys;
    canvas.getContext('2d').drawImage(obraz, 0, 0, szer, wys);

    for (const jakosc of [0.8, 0.7, 0.6, 0.5]) {
      const blob = await canvasNaJpeg(canvas, jakosc);
      if (blob.size <= LIMIT_ZDJECIA_KB * 1024) {
        obraz.close(); // zwalniamy pamięć po oryginale
        return { blob, szer, wys };
      }
    }
    skala *= 0.8;
  }
  obraz.close();
  throw new Error('Nie udało się zmniejszyć zdjęcia do limitu.');
}

// ---------------------------------------------------------------------
// Formularz: wybór, podgląd, usunięcie
// ---------------------------------------------------------------------
function pokazPodglad(blob, opis) {
  if (adresPodgladu) URL.revokeObjectURL(adresPodgladu);
  adresPodgladu = blob ? URL.createObjectURL(blob) : null;
  podgladZdjecia.src = adresPodgladu || '';
  podgladZdjecia.hidden = !blob;
  przyciskUsunZdjecie.hidden = !blob;
  opisZdjecia.textContent = opis;
}

// Wywoływane z app.js po zapisie połowu (czyszczenie formularza).
function wyczyscZdjecie() {
  wybraneZdjecie = null;
  poleZdjecia.value = '';
  pokazPodglad(null, '');
}

// Wywoływane z app.js przy edycji połowu: pokazuje jego obecne zdjęcie.
// Można je zostawić, usunąć albo wybrać nowe.
function ustawZdjecieDoEdycji(blob) {
  wybraneZdjecie = blob || null;
  poleZdjecia.value = '';
  pokazPodglad(wybraneZdjecie,
    wybraneZdjecie ? `Obecne zdjęcie (${Math.round(wybraneZdjecie.size / 1024)} KB).` : '');
}

// Wywoływane z app.js przy zapisie połowu.
function pobierzWybraneZdjecie() {
  return wybraneZdjecie;
}

// Zdarzenie "change": wybrano zdjęcie z aparatu albo galerii.
poleZdjecia.addEventListener('change', async () => {
  const plik = poleZdjecia.files[0];
  if (!plik) return;

  opisZdjecia.textContent = 'Zmniejszam zdjęcie…';
  try {
    const { blob, szer, wys } = await zmniejszZdjecie(plik);
    wybraneZdjecie = blob;
    const przed = (plik.size / 1024 / 1024).toLocaleString('pl-PL', { maximumFractionDigits: 1 });
    pokazPodglad(blob, `Zdjęcie: ${szer}×${wys} px, ${Math.round(blob.size / 1024)} KB ` +
      `(oryginał: ${przed} MB).`);
  } catch (blad) {
    console.error('Błąd zmniejszania zdjęcia:', blad);
    wyczyscZdjecie();
    opisZdjecia.textContent = 'Nie udało się wczytać tego zdjęcia. Spróbuj innego.';
  }
});

przyciskUsunZdjecie.addEventListener('click', wyczyscZdjecie);

// ---------------------------------------------------------------------
// Zamiana zdjęcia na tekst i z powrotem (dla kopii zapasowej)
// ---------------------------------------------------------------------
// Plik kopii to tekst (JSON), a zdjęcie to dane binarne. Do kopii zapisujemy
// je jako "data URL": tekst zaczynający się od "data:image/jpeg;base64,...".
// Taki zapis jest o ok. 1/3 większy, ale tylko w pliku kopii, nie w telefonie.

function blobNaTekst(blob) {
  return new Promise((resolve, reject) => {
    const czytnik = new FileReader();
    czytnik.onload = () => resolve(czytnik.result);
    czytnik.onerror = () => reject(czytnik.error);
    czytnik.readAsDataURL(blob);
  });
}

async function tekstNaBlob(tekst) {
  // fetch umie "pobrać" data URL i oddać go jako plik (Blob).
  return (await fetch(tekst)).blob();
}
