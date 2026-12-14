// =====================================================================
// kopia.js – eksport i import kopii zapasowej
// =====================================================================
// Eksport: wszystkie połowy z bazy -> jeden plik .json, który telefon pobiera.
// Import: plik .json -> połowy dopisane do bazy (bez dublowania).
//
// JSON to zwykły tekst w formacie, który JavaScript umie zamienić na obiekty
// i z powrotem. Taki plik można otworzyć w Notatniku i przeczytać.
// =====================================================================

// Znak rozpoznawczy naszych plików i wersja ich układu. Gdy kiedyś zmienimy
// układ danych, podniesiemy WERSJA_FORMATU, a import będzie wiedział,
// z którą wersją ma do czynienia.
const ZNAK_KOPII = 'dziennik-polowow';
const WERSJA_FORMATU = 1;

const komunikatKopii = document.getElementById('komunikat-kopii');
const plikImportu = document.getElementById('plik-importu');

// Polska odmiana: 1 połów, 2–4 połowy, 5–21 połowów, 22–24 połowy...
// % 10 to ostatnia cyfra, % 100 dwie ostatnie (12–14 to zawsze "połowów").
function polowyOdmiana(n) {
  if (n === 1) return '1 połów';
  const jednosci = n % 10;
  const dziesiatki = n % 100;
  if (jednosci >= 2 && jednosci <= 4 && !(dziesiatki >= 12 && dziesiatki <= 14)) return `${n} połowy`;
  return `${n} połowów`;
}

function pokazKomunikatKopii(tekst, czySukces) {
  komunikatKopii.textContent = tekst;
  komunikatKopii.className = czySukces ? 'sukces' : 'blad-tekst';
}

// ---------------------------------------------------------------------
// Eksport
// ---------------------------------------------------------------------
async function eksportujDane() {
  const polowy = await pobierzPolowy();

  if (polowy.length === 0) {
    pokazKomunikatKopii('Nie ma jeszcze żadnych połowów do eksportu.', false);
    return;
  }

  const kopia = {
    aplikacja: ZNAK_KOPII,
    wersjaFormatu: WERSJA_FORMATU,
    utworzono: new Date().toISOString(),
    polowy: polowy,
  };

  // JSON.stringify zamienia obiekt na tekst. "null, 2" dodaje wcięcia,
  // żeby plik był czytelny po otwarciu w Notatniku.
  const tekst = JSON.stringify(kopia, null, 2);

  // Blob to "plik w pamięci". URL.createObjectURL daje do niego tymczasowy adres.
  const plik = new Blob([tekst], { type: 'application/json' });
  const adres = URL.createObjectURL(plik);

  // Tworzymy niewidoczny link z atrybutem download i "klikamy" go –
  // przeglądarka zapisuje wtedy plik do folderu Pobrane.
  const link = document.createElement('a');
  link.href = adres;
  link.download = `dziennik-polowow-kopia-${terazLokalnie().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();

  // Zwalniamy pamięć po chwili, gdy pobieranie już wystartowało.
  setTimeout(() => URL.revokeObjectURL(adres), 10000);

  pokazKomunikatKopii(`Wyeksportowano ${polowyOdmiana(polowy.length)} do pliku ${link.download}.`, true);
}

// ---------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------

// "Odcisk" połowu do wykrywania duplikatów. Ten sam połów zaimportowany
// dwa razy ma identyczną chwilę utworzenia, datę połowu i gatunek.
function odciskPolowu(polow) {
  return `${polow.utworzono}|${polow.dataGodzina}|${polow.gatunek}`;
}

// Minimalne sprawdzenie, czy obiekt wygląda jak połów z naszej aplikacji.
function wygladaJakPolow(polow) {
  return polow !== null && typeof polow === 'object' &&
    typeof polow.gatunek === 'string' && polow.gatunek !== '' &&
    typeof polow.metoda === 'string' &&
    typeof polow.dataGodzina === 'string';
}

async function importujPlik(plik) {
  // plik.text() czyta zawartość wybranego pliku jako tekst.
  const tekst = await plik.text();

  let kopia;
  try {
    kopia = JSON.parse(tekst); // tekst -> obiekt; przy zepsutym pliku rzuca błąd
  } catch {
    pokazKomunikatKopii('To nie jest poprawny plik kopii (nie da się go odczytać).', false);
    return;
  }

  if (kopia.aplikacja !== ZNAK_KOPII || !Array.isArray(kopia.polowy)) {
    pokazKomunikatKopii('Ten plik nie jest kopią z Dziennika połowów.', false);
    return;
  }
  if (kopia.wersjaFormatu > WERSJA_FORMATU) {
    pokazKomunikatKopii('Ta kopia pochodzi z nowszej wersji aplikacji. Zaktualizuj aplikację.', false);
    return;
  }

  // Odciski połowów, które już są w bazie. Set to zbiór bez powtórzeń,
  // w którym bardzo szybko sprawdza się "czy to już jest?" (metoda has).
  const istniejace = new Set((await pobierzPolowy()).map(odciskPolowu));

  const doDodania = [];
  let pominieteDuplikaty = 0;
  let pominieteBledne = 0;

  for (const polow of kopia.polowy) {
    if (!wygladaJakPolow(polow)) { pominieteBledne++; continue; }

    const odcisk = odciskPolowu(polow);
    if (istniejace.has(odcisk)) { pominieteDuplikaty++; continue; }
    istniejace.add(odcisk); // chroni też przed duplikatem w samym pliku

    // Usuwamy stary numer id: baza nada nowy. Inaczej połów z innego
    // telefonu mógłby nadpisać zupełnie inny połów o tym samym numerze.
    const { id, ...bezId } = polow;
    doDodania.push(bezId);
  }

  if (doDodania.length > 0) {
    await dodajWielePolowow(doDodania);
    await odswiezListe();
    uzupelnijBrakujacaPogode(); // gdyby jakiś połów z kopii czekał jeszcze na pogodę
  }

  let opis = `Zaimportowano ${polowyOdmiana(doDodania.length)}.`;
  if (pominieteDuplikaty > 0) opis += ` Pominięte, bo już były w urządzeniu: ${pominieteDuplikaty}.`;
  if (pominieteBledne > 0) opis += ` Pominięte uszkodzone wpisy: ${pominieteBledne}.`;
  pokazKomunikatKopii(opis, true);
}

// ---------------------------------------------------------------------
// Podpięcie przycisków
// ---------------------------------------------------------------------
document.getElementById('przycisk-eksport').addEventListener('click', () => {
  eksportujDane().catch((blad) => {
    console.error('Błąd eksportu:', blad);
    pokazKomunikatKopii('Nie udało się wyeksportować danych.', false);
  });
});

// Przycisk "Importuj" otwiera okno wyboru pliku (ukryte pole <input type="file">).
document.getElementById('przycisk-import').addEventListener('click', () => {
  plikImportu.click();
});

// Zdarzenie "change" zachodzi, gdy użytkownik wybierze plik.
plikImportu.addEventListener('change', () => {
  const plik = plikImportu.files[0];
  if (!plik) return; // zamknięto okno bez wyboru

  importujPlik(plik)
    .catch((blad) => {
      console.error('Błąd importu:', blad);
      pokazKomunikatKopii('Nie udało się zaimportować danych. Żaden połów nie został dodany.', false);
    })
    .finally(() => {
      // Czyścimy wybór, żeby ten sam plik dało się wybrać ponownie.
      plikImportu.value = '';
    });
});
