// =====================================================================
// metody.js – opis pól, które zależą od metody połowu
// =====================================================================
// To jest "konfiguracja": sama lista pól, bez żadnej logiki.
// app.js czyta tę listę i na jej podstawie rysuje pola w formularzu,
// sprawdza je i pokazuje na liście połowów.
//
// Żeby dodać nowe pole, wystarczy dopisać jedną linijkę tutaj.
// Nie trzeba ruszać index.html ani app.js.
//
// Znaczenie właściwości każdego pola:
//   klucz      – nazwa pola w bazie (bez polskich znaków i spacji)
//   etykieta   – opis widoczny nad polem i na liście połowów
//   typ        – 'tekst' albo 'liczba' (liczba jest sprawdzana: musi być > 0)
//   jednostka  – (opcjonalnie) np. 'mm', 'g', 'm', 'min'
//   podpowiedz – (opcjonalnie) szary przykład w pustym polu
//   lista      – (opcjonalnie) podpowiedzi do wyboru, można też wpisać własne
// =====================================================================

// Metody, które opisują przynętę własnymi polami (kulka, typ przynęty itd.).
// Przy nich ogólne pole „Przynęta” jest ukryte, żeby nie wpisywać tego dwa razy.
const METODY_Z_WLASNA_PRZYNETA = ['karpiowanie', 'spinning'];

const POLA_METOD = {
  karpiowanie: [
    { klucz: 'zestaw', etykieta: 'Zestaw', typ: 'tekst', podpowiedz: 'np. włosowy, chod rig',
      lista: ['włosowy', 'chod rig', 'ronnie rig', 'zig rig', 'combi rig'] },
    { klucz: 'kulkaMm', etykieta: 'Kulka – rozmiar', typ: 'liczba', jednostka: 'mm', podpowiedz: 'np. 20' },
    { klucz: 'kulkaSmak', etykieta: 'Kulka – smak', typ: 'tekst', podpowiedz: 'np. truskawka' },
    { klucz: 'zaneta', etykieta: 'Zanęta / pellet', typ: 'tekst', podpowiedz: 'np. pellet halibut 6 mm' },
    { klucz: 'odlegloscM', etykieta: 'Odległość od brzegu', typ: 'liczba', jednostka: 'm', podpowiedz: 'np. 80' },
    { klucz: 'czasDoBraniaMin', etykieta: 'Czas od wywózki do brania', typ: 'liczba', jednostka: 'min', podpowiedz: 'np. 45' },
  ],

  feeder: [
    { klucz: 'koszykTyp', etykieta: 'Koszyk – typ', typ: 'tekst', podpowiedz: 'np. method',
      lista: ['method', 'koszyk otwarty', 'koszyk zamknięty', 'pellet feeder'] },
    { klucz: 'koszykG', etykieta: 'Koszyk – waga', typ: 'liczba', jednostka: 'g', podpowiedz: 'np. 30' },
    { klucz: 'zaneta', etykieta: 'Zanęta', typ: 'tekst', podpowiedz: 'np. Sensas 3000 leszcz' },
    { klucz: 'odlegloscM', etykieta: 'Odległość', typ: 'liczba', jednostka: 'm', podpowiedz: 'np. 40' },
    { klucz: 'interwalMin', etykieta: 'Interwał zarzucania', typ: 'liczba', jednostka: 'min', podpowiedz: 'np. 5' },
  ],

  spinning: [
    { klucz: 'przynetaTyp', etykieta: 'Przynęta – typ', typ: 'tekst', podpowiedz: 'np. guma',
      lista: ['guma', 'wobler', 'błystka obrotowa', 'wahadłówka', 'cykada', 'jerk', 'popper'] },
    { klucz: 'przynetaKolor', etykieta: 'Przynęta – kolor', typ: 'tekst', podpowiedz: 'np. motor oil' },
    { klucz: 'przynetaCm', etykieta: 'Przynęta – rozmiar', typ: 'liczba', jednostka: 'cm', podpowiedz: 'np. 10' },
    { klucz: 'przynetaG', etykieta: 'Przynęta – waga', typ: 'liczba', jednostka: 'g', podpowiedz: 'np. 12' },
    { klucz: 'prowadzenie', etykieta: 'Prowadzenie', typ: 'tekst', podpowiedz: 'np. opad, jednostajne',
      lista: ['jednostajne', 'opad (jig)', 'twitching', 'stop and go', 'przy dnie'] },
  ],

  splawik: [
    { klucz: 'splawikG', etykieta: 'Spławik – wyporność', typ: 'liczba', jednostka: 'g', podpowiedz: 'np. 2' },
    { klucz: 'zaneta', etykieta: 'Zanęta', typ: 'tekst', podpowiedz: 'np. płoć, z dodatkiem pinki' },
  ],
};
