// =====================================================================
// db.js – obsługa bazy danych IndexedDB w przeglądarce telefonu
// =====================================================================
// IndexedDB to baza wbudowana w przeglądarkę. Dane zostają w telefonie
// po zamknięciu aplikacji i działają bez internetu.
//
// Baza składa się z "magazynów" (object store), podobnych do tabel.
// Na razie mamy jeden magazyn: "polowy". Wyprawy i łowiska dojdą później.
// =====================================================================

const NAZWA_BAZY = 'dziennik-wedkarski';

// Wersja bazy. Gdy w przyszłości dodamy nowe magazyny (np. "wyprawy"),
// podniesiemy ją do 2. Przeglądarka wtedy uruchomi "onupgradeneeded"
// i dołoży nowy magazyn, NIE kasując istniejących połowów.
// Wersja 2 (krok 4a): doszły magazyny "lowiska" i "wyprawy".
const WERSJA_BAZY = 2;

// Otwiera bazę i zwraca obietnicę (Promise) z gotowym połączeniem.
// Promise to "obietnica wyniku w przyszłości": IndexedDB działa
// asynchronicznie, czyli nie blokuje ekranu, a wynik przychodzi chwilę później.
function otworzBaze() {
  return new Promise((resolve, reject) => {
    const zadanie = indexedDB.open(NAZWA_BAZY, WERSJA_BAZY);

    // Wywoływane tylko przy pierwszym otwarciu albo po podniesieniu wersji.
    // Tu tworzymy strukturę bazy.
    zadanie.onupgradeneeded = (zdarzenie) => {
      const baza = zdarzenie.target.result;

      if (!baza.objectStoreNames.contains('polowy')) {
        // keyPath: 'id' – każdy połów ma pole "id" jako unikalny numer,
        // autoIncrement: true – baza sama nadaje kolejne numery 1, 2, 3...
        const magazyn = baza.createObjectStore('polowy', {
          keyPath: 'id',
          autoIncrement: true,
        });
        // Indeks po dacie pozwoli później szybko sortować i filtrować połowy.
        magazyn.createIndex('dataGodzina', 'dataGodzina');
      }

      // --- Wersja 2 ---
      // Telefon, który miał bazę w wersji 1, wejdzie tutaj raz, przy pierwszym
      // otwarciu nowej aplikacji. Magazyn "polowy" już istnieje, więc blok wyżej
      // zostanie pominięty, a połowy zostaną nietknięte. Dochodzą tylko nowe magazyny.
      if (!baza.objectStoreNames.contains('lowiska')) {
        baza.createObjectStore('lowiska', { keyPath: 'id', autoIncrement: true });
      }
      // Wyprawy będą używane od kroku 4b. Tworzymy magazyn już teraz,
      // żeby nie podnosić wersji bazy drugi raz.
      if (!baza.objectStoreNames.contains('wyprawy')) {
        baza.createObjectStore('wyprawy', { keyPath: 'id', autoIncrement: true });
      }
    };

    zadanie.onsuccess = () => resolve(zadanie.result);
    zadanie.onerror = () => reject(zadanie.error);
  });
}

// Zapisuje jeden połów. Zwraca numer (id), który nadała mu baza.
async function zapiszPolow(polow) {
  const baza = await otworzBaze();

  return new Promise((resolve, reject) => {
    // Transakcja "readwrite" = możemy zapisywać. Wszystko w transakcji
    // zapisuje się w całości albo wcale, więc nie zostaną "pół-dane".
    const transakcja = baza.transaction('polowy', 'readwrite');
    const zadanie = transakcja.objectStore('polowy').add(polow);

    zadanie.onsuccess = () => resolve(zadanie.result);
    transakcja.onerror = () => reject(transakcja.error);
    transakcja.oncomplete = () => baza.close();
  });
}

// Odczytuje wszystkie połowy, od najnowszego do najstarszego.
async function pobierzPolowy() {
  const baza = await otworzBaze();

  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction('polowy', 'readonly');
    const zadanie = transakcja.objectStore('polowy').getAll();

    zadanie.onsuccess = () => {
      const polowy = zadanie.result;
      // Sortowanie malejąco po dacie (najnowsze na górze).
      // Daty mają format "2026-12-14T11:30", więc da się je porównać jak tekst.
      polowy.sort((a, b) => b.dataGodzina.localeCompare(a.dataGodzina));
      resolve(polowy);
    };
    transakcja.onerror = () => reject(transakcja.error);
    transakcja.oncomplete = () => baza.close();
  });
}

// Dodaje wiele połowów naraz (używane przy imporcie kopii).
// Wszystko dzieje się w JEDNEJ transakcji: jeśli coś pójdzie nie tak,
// nie zapisze się nic, więc nie zostanie "pół importu".
async function dodajWielePolowow(polowy) {
  const baza = await otworzBaze();

  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction('polowy', 'readwrite');
    const magazyn = transakcja.objectStore('polowy');
    for (const polow of polowy) magazyn.add(polow);
    transakcja.oncomplete = () => { baza.close(); resolve(); };
    transakcja.onerror = () => reject(transakcja.error);
  });
}

// Nadpisuje istniejący połów (rozpoznany po id) nową wersją.
// Używamy tego, gdy pogoda dotrze później niż sam zapis połowu.
// put() = "zapisz albo zastąp", w odróżnieniu od add(), które tylko dodaje nowe.
async function aktualizujPolow(polow) {
  const baza = await otworzBaze();

  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction('polowy', 'readwrite');
    transakcja.objectStore('polowy').put(polow);
    transakcja.oncomplete = () => { baza.close(); resolve(); };
    transakcja.onerror = () => reject(transakcja.error);
  });
}

// ---------------------------------------------------------------------
// Funkcje uniwersalne (krok 4a): działają z dowolnym magazynem,
// np. pobierzWszystkie('lowiska'). Funkcje wyżej, napisane dla połowów,
// zostają bez zmian, bo działają i korzysta z nich reszta aplikacji.
// ---------------------------------------------------------------------

// Wszystkie rekordy z magazynu, w kolejności numerów id.
async function pobierzWszystkie(nazwaMagazynu) {
  const baza = await otworzBaze();
  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction(nazwaMagazynu, 'readonly');
    const zadanie = transakcja.objectStore(nazwaMagazynu).getAll();
    zadanie.onsuccess = () => resolve(zadanie.result);
    transakcja.onerror = () => reject(transakcja.error);
    transakcja.oncomplete = () => baza.close();
  });
}

// Dodaje nowy rekord. Zwraca numer id nadany przez bazę.
async function dodajRekord(nazwaMagazynu, obiekt) {
  const baza = await otworzBaze();
  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction(nazwaMagazynu, 'readwrite');
    const zadanie = transakcja.objectStore(nazwaMagazynu).add(obiekt);
    let id;
    zadanie.onsuccess = () => { id = zadanie.result; };
    transakcja.oncomplete = () => { baza.close(); resolve(id); };
    transakcja.onerror = () => reject(transakcja.error);
  });
}

// Zapisuje rekord z istniejącym id (zastępuje starą wersję).
async function zapiszRekord(nazwaMagazynu, obiekt) {
  const baza = await otworzBaze();
  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction(nazwaMagazynu, 'readwrite');
    transakcja.objectStore(nazwaMagazynu).put(obiekt);
    transakcja.oncomplete = () => { baza.close(); resolve(); };
    transakcja.onerror = () => reject(transakcja.error);
  });
}

// Usuwa rekord o podanym id.
async function usunRekord(nazwaMagazynu, id) {
  const baza = await otworzBaze();
  return new Promise((resolve, reject) => {
    const transakcja = baza.transaction(nazwaMagazynu, 'readwrite');
    transakcja.objectStore(nazwaMagazynu).delete(id);
    transakcja.oncomplete = () => { baza.close(); resolve(); };
    transakcja.onerror = () => reject(transakcja.error);
  });
}
