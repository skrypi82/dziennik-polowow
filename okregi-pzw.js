// =====================================================================
// okregi-pzw.js – regulaminy okręgów PZW (wersja 18, wersja 21: + Bielsko-Biała, Częstochowa)
// =====================================================================
// Same dane, bez logiki (logika jest w okregi.js). Na razie jeden okręg:
// Katowice. Kolejne okręgi dopisuje się jako następne pozycje w OKREGI_PZW.
//
// Źródło: Uchwała nr 40/2025 Zarządu Okręgu PZW w Katowicach z 25.09.2025 r.
//   • załącznik „Ogólne warunki uprawiania amatorskiego połowu ryb” (od 2026),
//   • „Szczegółowe i ogólne warunki … na wodach ogólnodostępnych od 2026 r.”
//     (zasady dla poszczególnych łowisk i rozdział IX – wody graniczne).
// Odczytane 15.12.2026. Gdy okręg wyda nową uchwałę – poprawić liczby tutaj.
//
// Jak czytać pola:
//   gatunki: { 'Nazwa z atlasu': { wymiar, gorny, przedzialy, okresy } }
//     wymiar     – ryba KRÓTSZA niż tyle cm jest pod ochroną (trzeba ją wypuścić)
//     gorny      – ryba DŁUŻSZA niż tyle cm też jest pod ochroną („i powyżej 65 cm”)
//     przedzialy – [[od, do]] – ryby o długości w tym przedziale są pod ochroną
//     okresy     – [{ od: 'MM-DD', do: 'MM-DD' }] – jak w atlas-dane.js
//   limity: [{ gatunki: [...], szt }] – dobowy limit; kilka gatunków = łącznie
//   gps – punkt na łowisku (wersja 20, dane OpenStreetMap przez Overture Maps, 11.2026);
//     gpsPrzyblizone: true – rzeka/odcinek albo niepewne dopasowanie nazwy: sprawdź na mapie.
//     Brak gps – nie znaleziono łowiska na mapie, położenie trzeba wskazać samemu.
//   id – tylko gdy dwa łowiska mają ten sam numer (np. 033); inaczej id = nr.
//   Nazwy gatunków są dokładnie takie jak w GATUNKI_ATLASU (atlas-dane.js).
// =====================================================================

// Regulamin nie podaje listy „drapieżników” – przyjmujemy te gatunki.
const DRAPIEZNIKI = ['Szczupak', 'Sandacz', 'Okoń', 'Boleń', 'Sum'];

// Karp: wymiar 30 cm i powyżej 65 cm (punkt V.1 i V.2) – ten sam zapis na wielu łowiskach.
const KARP_30_65 = { wymiar: 30, gorny: 65 };
// Najczęstszy zestaw na dużych zbiornikach: sandacz 50–85, szczupak 50–90.
const SANDACZ_50_85 = { wymiar: 50, gorny: 85 };
const SZCZUPAK_50_90 = { wymiar: 50, gorny: 90 };

// Okręg Częstochowa (wersja 21): ryby łososiowate i lipień – do zakazów zabierania.
const LOSOSIOWATE_I_LIPIEN = ['Pstrąg potokowy', 'Pstrąg tęczowy', 'Troć wędrowna', 'Troć jeziorowa', 'Łosoś', 'Głowacica', 'Sieja', 'Lipień'];

// Woda górska (kraina pstrąga i lipienia) w Okręgu Częstochowa. Dokłada zakazy:
//   • metody inne niż spinning (spławik, feeder, karpiowanie) – przez cały rok
//     (dozwolone są tylko mucha i spinning; muchy aplikacja nie ma na liście metod),
//   • całkowity zakaz 1.01–31.01 i 1.09–31.12 – chyba że zakazSezonowy: false.
function wodaGorska(lowisko) {
  const zakazy = ['splawik', 'feeder', 'karpiowanie'].map((metoda) =>
    ({ gatunki: null, metoda, od: '01-01', do: '12-31', tekst: 'woda górska – dozwolone tylko mucha i spinning' }));
  if (lowisko.zakazSezonowy !== false) {
    zakazy.push({ gatunki: null, metoda: 'spinning', od: '01-01', do: '01-31', tekst: 'całkowity zakaz wędkowania na wodach górskich' });
    zakazy.push({ gatunki: null, metoda: 'spinning', od: '09-01', do: '12-31', tekst: 'całkowity zakaz wędkowania na wodach górskich' });
  }
  return { ...lowisko, gorska: true, zakazy: [...zakazy, ...(lowisko.zakazy || [])] };
}

const OKREGI_PZW = {
  katowice: {
    nazwa: 'Okręg PZW Katowice',
    krotko: 'Okręg Katowice',
    zrodlo: 'Uchwała nr 40/2025 Zarządu Okręgu PZW w Katowicach z 25.09.2025 r. – warunki amatorskiego połowu ryb od 2026 r.',
    stan: '15 grudnia 2026',

    // ----- Ogólne warunki (wszystkie wody okręgu) -----
    gatunki: {
      'Amur biały':      { wymiar: 50, uwaga: 'nie dotyczy obwodów rybackich' },
      'Boleń':           { wymiar: 40, okresy: [{ od: '01-01', do: '04-30' }] },
      'Brzana':          { wymiar: 40, okresy: [{ od: '01-01', do: '06-30' }] },
      'Certa':           { wymiar: 30, okresy: [{ od: '01-01', do: '06-30' }] },
      'Głowacica':       { wymiar: 70, okresy: [{ od: '03-01', do: '05-31' }] },
      'Jaź':             { wymiar: 25 },
      'Jelec':           { wymiar: 15 },
      'Karp':            { wymiar: 30 },
      'Karaś pospolity': { wymiar: 20 },
      'Kleń':            { wymiar: 25 },
      'Lin':             { wymiar: 25 },
      'Lipień':          { wymiar: 30, okresy: [{ od: '03-01', do: '05-31' }] },
      'Łosoś':           { wymiar: 35, okresy: [{ od: '10-01', do: '12-31' }] },
      'Miętus':          { wymiar: 25, okresy: [{ od: '12-01', do: '02-29' }] },
      'Okoń':            { wymiar: 15, uwaga: 'nie dotyczy wód krainy pstrąga i lipienia' },
      'Pstrąg potokowy': { wymiar: 30, okresy: [{ od: '09-01', do: '01-31' }] },
      'Rozpiór':         { wymiar: 25 },
      'Sandacz':         { wymiar: 50, okresy: [{ od: '01-01', do: '05-31' }] },
      'Sieja':           { wymiar: 35, okresy: [{ od: '10-01', do: '12-31' }] },
      'Sielawa':         { wymiar: 18, okresy: [{ od: '10-01', do: '12-31' }] },
      'Sum':             { wymiar: 70, okresy: [{ od: '01-01', do: '05-31' }] },
      'Szczupak':        { wymiar: 50, okresy: [{ od: '01-01', do: '04-30' }] },
      'Świnka':          { wymiar: 25, okresy: [{ od: '01-01', do: '05-15' }] },
      'Troć wędrowna':   { wymiar: 35, okresy: [{ od: '10-01', do: '12-31' }] },
      'Troć jeziorowa':  { wymiar: 50, okresy: [{ od: '09-01', do: '01-31' }] },
      'Węgorz':          { wymiar: 50, okresy: [{ od: '12-01', do: '03-31' }] },
      'Wzdręga':         { wymiar: 15 },
    },
    limity: [
      { gatunki: ['Troć jeziorowa', 'Troć wędrowna', 'Łosoś', 'Sandacz', 'Szczupak', 'Sieja', 'Boleń'], szt: 2 },
      { gatunki: ['Lipień', 'Pstrąg potokowy'], szt: 3 },
      { gatunki: ['Brzana', 'Świnka'], szt: 3 },
      { gatunki: ['Amur biały', 'Karp'], szt: 2 },
      { gatunki: ['Sum'], szt: 2 },
      { gatunki: ['Leszcz'], szt: 10 },
      { gatunki: ['Lin'], szt: 4 },
      { gatunki: ['Certa'], szt: 5 },
      { gatunki: ['Węgorz'], szt: 2 },
      { gatunki: ['Okoń'], szt: 10 },
    ],
    // Wszystkich gatunków z listy limitów razem – najwyżej 10 szt. na dobę.
    limitLaczny: 10,
    // Zbiorniki (bez rzek i kanałów) 1.01–30.04: spinning tylko bez zabierania ryb (pkt I.15).
    spinningBezZabierania: { od: '01-01', do: '04-30' },
    uwagiOgolne: [
      'Pozostałe gatunki: do 5 kg na dobę (limitów nie stosuje się do tołpygi i krąpia).',
      'Pstrąg potokowy: najwyżej 35 szt. w roku. Głowacica: 1 szt. na tydzień.',
      'Zbiorniki (bez rzek i kanałów), 1.01–30.04: zakaz trollingu i połowu na żywą i martwą rybę; spinning dozwolony bez prawa zabierania ryb.',
      'Grunt i spławik: 2 wędki; spinning, mucha, trolling: 1 wędka. Zanęta i przynęta: do 2 kg na dobę.',
      'Łososiowate i lipienia uśmierca się od razu; żywe ryby w siatce najwyżej 24 godziny.',
    ],

    // ----- Łowiska z własnymi zasadami (szczegółowe warunki) -----
    // typ: 'zbiornik' | 'rzeka' – potrzebne do zasady o spinningu 1.01–30.04 na zbiornikach.
    // bezLimitu: gatunki, dla których na tym łowisku nie ma limitu z ogólnych warunków.
    // noKill: zakaz zabierania ryb. zakazy: okresy, w których nie wolno łowić
    //   danych gatunków (gatunki: null = wszystkich), opcjonalnie tylko daną metodą.
    lowiska: [
      { nr: '002', nazwa: 'Pogoria III', gps: { lat: 50.35241, lon: 19.20368 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '003', nazwa: 'Pławniowice', gps: { lat: 50.3894, lon: 18.47332 }, typ: 'zbiornik', gatunki: { 'Okoń': { wymiar: 20 } } },
      { nr: '004', nazwa: 'Przeczyce', gps: { lat: 50.44754, lon: 19.19488 }, typ: 'zbiornik', bezLimitu: ['Leszcz'],
        gatunki: { 'Sandacz': SANDACZ_50_85, 'Okoń': { wymiar: 20 } },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '005', nazwa: 'Łąka', gps: { lat: 49.97177, lon: 18.87105 }, typ: 'zbiornik', bezLimitu: ['Leszcz'],
        gatunki: { 'Szczupak': { okresy: [{ od: '01-01', do: '05-31' }] } },
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '006', nazwa: 'Dzierżno Małe', gps: { lat: 50.38465, lon: 18.5583 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '007', nazwa: 'Odra I i III', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 },
        uwagi: ['Zakaz wędkowania nocą na wskazanym odcinku brzegu.'] },
      { nr: '008', nazwa: 'Buków II', gps: { lat: 50.0114, lon: 18.28511 }, gpsPrzyblizone: true, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '009', nazwa: 'Dziećkowice', gps: { lat: 50.13086, lon: 19.23351 }, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85, 'Okoń': { wymiar: 20 } } },
      { nr: '011', nazwa: 'Sosina', gps: { lat: 50.24111, lon: 19.33931 }, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85,
          'Amur biały': { wymiar: 50, gorny: 70 }, 'Okoń': { wymiar: 20 } },
        uwagi: ['Żywiec i martwiec zakazane przez cały rok.'] },
      { nr: '013', nazwa: 'Paprocany', gps: { lat: 50.08658, lon: 18.98669 }, typ: 'zbiornik', bezLimitu: ['Leszcz'],
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85,
          'Okoń': { wymiar: 20 }, 'Sum': { wymiar: 70, przedzialy: [[150, 190]] } },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–30.04.', 'Zakaz połowu od zmierzchu do świtu na brzegu południowym.',
          'Obowiązuje też regulamin właściciela wody.'] },
      { nr: '014', nazwa: 'Kozłowa Góra', gps: { lat: 50.42911, lon: 18.97429 }, typ: 'zbiornik', bezLimitu: ['Leszcz'],
        gatunki: { 'Okoń': { wymiar: 20 } },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '021', nazwa: 'Biała (od źródeł do mostu przy ul. Mazańcowickiej)', gps: { lat: 49.84814, lon: 19.04439 }, gpsPrzyblizone: true, typ: 'rzeka', noKill: true },
      { nr: '023', nazwa: 'Biała Przemsza z dopływami', gps: { lat: 50.24434, lon: 19.19578 }, gpsPrzyblizone: true, typ: 'rzeka',
        limity: [{ gatunki: ['Pstrąg potokowy'], szt: 2 }],
        zakazy: [{ metoda: 'spinning', od: '09-01', do: '01-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Odcinek od jazu w Okradzionowie do byłego mostu w Sławkowie: zakaz zabierania ryb.'] },
      { nr: '026', nazwa: 'Kanał Kopalni Piasku Szczakowa', gps: { lat: 50.30679, lon: 19.5186 }, typ: 'rzeka',
        limity: [{ gatunki: ['Pstrąg potokowy'], szt: 2 }],
        zakazy: [{ metoda: 'spinning', od: '09-01', do: '01-31', tekst: 'zakaz spinningu' }] },
      { nr: '033', id: '033-kanal-ulgi', nazwa: 'Kanał Ulgi w Raciborzu', gps: { lat: 50.0919, lon: 18.219 }, gpsPrzyblizone: true, typ: 'rzeka', noKill: true,
        uwagi: ['Zakaz połowu na żywą i martwą rybę.'] },
      { nr: '033', id: '033-odra', nazwa: 'Odra (Kędzierzyn-Koźle – Rogi)', gps: { lat: 50.345, lon: 18.205 }, gpsPrzyblizone: true, typ: 'rzeka',
        uwagi: ['Zakaz zabierania ryb – z wyjątkiem wtorków i czwartków.',
          '1.04–31.10: zakaz połowu w soboty i niedziele na lewym brzegu.'] },
      { nr: '035', nazwa: 'Czarna Przemsza', gps: { lat: 50.43133, lon: 19.17689 }, gpsPrzyblizone: true, typ: 'rzeka', gatunki: { 'Okoń': { wymiar: 20 } },
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '041', nazwa: 'Drama', gps: { lat: 50.395, lon: 18.69224 }, gpsPrzyblizone: true, typ: 'rzeka', limity: [{ gatunki: ['Pstrąg potokowy'], szt: 1 }],
        zakazy: [{ gatunki: null, od: '09-01', do: '01-31', tekst: 'całkowity zakaz wędkowania' }] },
      { nr: '048', nazwa: 'Wapienica (od źródeł do mostu w Ligocie)', gps: { lat: 49.84427, lon: 18.97671 }, gpsPrzyblizone: true, typ: 'rzeka', noKill: true },
      { nr: '050', nazwa: 'Kuźnica Warężyńska', gps: { lat: 50.38429, lon: 19.20814 }, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85, 'Okoń': { wymiar: 20 } } },
      { nr: '101', nazwa: 'Mitręga', gps: { lat: 50.41747, lon: 19.39959 }, typ: 'zbiornik', bezLimitu: ['Leszcz'] },
      { nr: '103', nazwa: 'Poręba', gps: { lat: 50.4842, lon: 19.36516 }, typ: 'zbiornik',
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '05-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.', 'Zakaz nocnego połowu na brzegu południowym (w określonych terminach).'] },
      { nr: '206', nazwa: 'Zbiornik Wolbromski', gps: { lat: 50.39451, lon: 19.75055 }, typ: 'zbiornik',
        gatunki: { 'Szczupak': { okresy: [{ od: '01-01', do: '05-31' }] } },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '05-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '301', nazwa: 'Hubertus III', gps: { lat: 50.26472, lon: 19.11912 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '302', nazwa: 'Hubertus II', gps: { lat: 50.2655, lon: 19.11404 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '310', nazwa: 'Rów Kalny', gps: { lat: 50.28858, lon: 19.093 }, typ: 'rzeka',
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '12-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Tylko jedna wędka.', 'Żywiec i martwiec zakazane przez cały rok.'] },
      { nr: '312', nazwa: 'Smug', gps: { lat: 50.30509, lon: 19.24007 }, typ: 'zbiornik',
        zakazy: [{ gatunki: DRAPIEZNIKI, metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz połowu drapieżników na spinning' }] },
      { nr: '315 A', nazwa: 'Wygoda Mała', gps: { lat: 50.24724, lon: 19.14825 }, gpsPrzyblizone: true, typ: 'zbiornik', noKill: true },
      { nr: '316', nazwa: 'Leśny (316)', typ: 'zbiornik', limity: [{ gatunki: ['Karp'], szt: 1 }],
        zakazy: [{ gatunki: DRAPIEZNIKI, metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz połowu drapieżników na spinning' }] },
      { nr: '317', nazwa: 'Hubertus I', gps: { lat: 50.26345, lon: 19.11185 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '403', nazwa: 'Amelung', gps: { lat: 50.30054, lon: 18.93252 }, typ: 'zbiornik', uwagi: ['Zakaz połowu 22:00–4:00, z wyjątkiem weekendów.'] },
      { nr: '409', nazwa: 'Łąka (409)', gps: { lat: 50.25225, lon: 19.04442 }, gpsPrzyblizone: true, typ: 'zbiornik', uwagi: ['Zakaz połowu nocą.'] },
      { nr: '413', nazwa: 'Janina', gps: { lat: 50.22107, lon: 19.05317 }, typ: 'zbiornik', noKill: true },
      { nr: '419', nazwa: 'Zapadlisko', gps: { lat: 50.16108, lon: 19.00413 }, gpsPrzyblizone: true, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '430', nazwa: 'Ozdobny', gps: { lat: 50.24014, lon: 19.04514 }, typ: 'zbiornik', uwagi: ['Zakaz wędkowania nocą.'] },
      { nr: '601', nazwa: 'Nieboczowy', gps: { lat: 50.008611, lon: 18.342222 }, gpsPrzyblizone: true, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '603', nazwa: 'Siedliska', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '606', nazwa: 'Roszków Nowy', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '607', nazwa: 'Roszków Bobrowy', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '608', nazwa: 'Paruszowiec', gps: { lat: 50.10147, lon: 18.57599 }, typ: 'zbiornik', uwagi: ['Zakaz połowu 23:00–5:00 (poza okresem 1.06–30.09).'] },
      { nr: '612', nazwa: 'Pniowiec', gps: { lat: 50.14617, lon: 18.47544 }, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': { ...SZCZUPAK_50_90, okresy: [{ od: '01-01', do: '05-31' }] }, 'Sandacz': SANDACZ_50_85 },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '05-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '613', nazwa: 'Gzel', gps: { lat: 50.12664, lon: 18.49299 }, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': { ...SZCZUPAK_50_90, okresy: [{ od: '01-01', do: '05-31' }] }, 'Sandacz': SANDACZ_50_85 },
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '05-31', tekst: 'zakaz spinningu' }],
        uwagi: ['Żywiec i martwiec zakazane 1.01–31.05.'] },
      { nr: '617', nazwa: 'Papierok', gps: { lat: 50.04514, lon: 18.61923 }, typ: 'zbiornik', gatunki: { 'Szczupak': { okresy: [{ od: '01-01', do: '05-31' }] } } },
      { nr: '619', nazwa: 'Sudół', typ: 'zbiornik', gatunki: { 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85 } },
      { nr: '622', nazwa: 'Pod Torami', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '627', nazwa: 'Roszków', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '633', nazwa: 'Olza I', gps: { lat: 49.93542, lon: 18.38439 }, gpsPrzyblizone: true, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '635', nazwa: 'Ostróg', typ: 'zbiornik', gatunki: { 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85 } },
      { nr: '642', nazwa: 'Brzezie', typ: 'zbiornik', gatunki: { 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85 } },
      { nr: '655', nazwa: 'Studzienna', typ: 'zbiornik', gatunki: { 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85 } },
      { nr: '656', nazwa: 'Srebrniok', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '657', nazwa: 'Ostróg (staw nr 5)', typ: 'zbiornik', noKill: true },
      { nr: '670', nazwa: 'Buków I', gps: { lat: 50.0114, lon: 18.28511 }, gpsPrzyblizone: true, typ: 'zbiornik', noKill: true, gatunki: { 'Karp': KARP_30_65 } },
      { nr: '702', nazwa: 'Łabędź', gps: { lat: 50.28139, lon: 18.73067 }, typ: 'zbiornik',
        zakazy: [{ gatunki: DRAPIEZNIKI, od: '01-01', do: '04-30', tekst: 'zakaz połowu drapieżników wszystkimi metodami' }] },
      { nr: '704', nazwa: 'Kokotek', gps: { lat: 50.30265, lon: 18.87259 }, gpsPrzyblizone: true, typ: 'zbiornik', noKill: true },
      { nr: '713', nazwa: 'Dzierżno Duże', gps: { lat: 50.36482, lon: 18.57257 }, typ: 'zbiornik', noKill: true,
        zakazy: [{ metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'zakaz spinningu' }],
        uwagi: ['Wolno łowić z wyspy (wyjątek od ogólnego zakazu).'] },
      { nr: '715', nazwa: 'Bezchlebie', gps: { lat: 50.35791, lon: 18.65888 }, gpsPrzyblizone: true, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '718', nazwa: 'Leśny (718)', gps: { lat: 50.2132, lon: 18.70302 }, gpsPrzyblizone: true, typ: 'zbiornik',
        gatunki: { 'Karp': KARP_30_65, 'Szczupak': SZCZUPAK_50_90, 'Sandacz': SANDACZ_50_85 } },
      { nr: '721', nazwa: 'Stanisław', gps: { lat: 50.28139, lon: 18.73067 }, typ: 'zbiornik',
        zakazy: [{ gatunki: DRAPIEZNIKI, od: '01-01', do: '04-30', tekst: 'zakaz połowu drapieżników wszystkimi metodami' }] },
      { nr: '727', nazwa: 'Staw nr 3', typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '734', nazwa: 'Bocianie Gniazdo', gps: { lat: 50.24303, lon: 18.79294 }, typ: 'zbiornik', gatunki: { 'Karp': KARP_30_65 } },
      { nr: '742', nazwa: 'Madejski', typ: 'zbiornik', noKill: true },
      { nr: '745', nazwa: 'Pod Taśmami', typ: 'zbiornik',
        zakazy: [{ gatunki: DRAPIEZNIKI, od: '01-01', do: '04-30', tekst: 'zakaz połowu drapieżników wszystkimi metodami' }] },
      { nr: '806', nazwa: 'Lipka (łowisko młodzieżowe)', gps: { lat: 50.40405, lon: 18.94839 }, typ: 'zbiornik',
        limity: [{ gatunki: ['Karp', 'Lin', 'Szczupak', 'Jaź', 'Amur biały'], szt: 1 }],
        uwagi: ['Jedna wędka, tylko w dzień. Pozostałe gatunki łącznie do 2 kg, zanęta do 1 kg.'] },
      { nr: '807', nazwa: 'Bytków', typ: 'zbiornik',
        gatunki: { 'Szczupak': { okresy: [{ od: '11-01', do: '12-31' }] } },
        uwagi: ['Żywiec i martwiec zakazane 1.11–31.12.'] },
      { nr: '831', nazwa: 'Rzęsa (831 i 831 A)', gps: { lat: 50.31482, lon: 19.0263 }, gpsPrzyblizone: true, typ: 'zbiornik',
        gatunki: { 'Szczupak': { okresy: [{ od: '11-01', do: '12-31' }] } },
        uwagi: ['Żywiec i martwiec zakazane 1.11–31.12.'] },

      // ----- Rozdział IX: wody graniczne z Czechami (porozumienie z ČRS Ostrava) -----
      // Tu obowiązuje osobny zestaw wymiarów, okresów i limitów zamiast ogólnych.
      { nr: 'IX', nazwa: 'Wody graniczne z Czechami (Olza, Odra, Piotrówka)', typ: 'rzeka', zastepujeOgolne: true,
        gatunki: {
          'Szczupak': { wymiar: 50 }, 'Sandacz': { wymiar: 50 }, 'Łosoś': { wymiar: 50 },
          'Amur biały': { wymiar: 50 }, 'Węgorz': { wymiar: 50, okresy: [{ od: '09-01', do: '03-31' }] },
          'Świnka': { wymiar: 30 }, 'Miętus': { wymiar: 30, okresy: [{ od: '12-01', do: '03-15' }] },
          'Karp': { wymiar: 40 }, 'Kleń': { wymiar: 25, okresy: [{ od: '03-16', do: '06-15' }] },
          'Pstrąg potokowy': { okresy: [{ od: '09-01', do: '04-15' }] },
          'Lipień': { okresy: [{ od: '12-01', do: '06-15' }] },
          'Głowacica': { okresy: [{ od: '01-01', do: '09-30' }] },
          'Brzana': { okresy: [{ od: '01-01', do: '06-30' }] },
          'Certa': { okresy: [{ od: '01-01', do: '06-30' }] },
          'Jaź': { okresy: [{ od: '03-16', do: '06-15' }] },
          'Sum': { okresy: [{ od: '01-01', do: '05-31' }] },
        },
        // Regulamin nie mówi jasno, czy limit grupy liczy się łącznie –
        // przyjmujemy ostrożniej: łącznie.
        limity: [
          { gatunki: ['Szczupak', 'Sandacz', 'Boleń', 'Karp', 'Brzana', 'Węgorz'], szt: 2 },
          { gatunki: ['Pstrąg potokowy', 'Pstrąg tęczowy', 'Lipień'], szt: 3 },
          { gatunki: ['Świnka', 'Certa'], szt: 5 },
          { gatunki: ['Lin'], szt: 4 },
          { gatunki: ['Kleń'], szt: 10 },
          { gatunki: ['Sum'], szt: 2 },
        ],
        uwagi: ['Po osiągnięciu limitu suma, szczupaka, sandacza, bolenia lub karpia trzeba zakończyć wędkowanie.',
          'Świnka i certa – najwyżej 7 kg, kleń – najwyżej 7 kg, pozostałe gatunki do 5 kg na dobę.',
          'Olza między jazem III w Błogocicach a jazem IV w Cieszynie-Boguszowicach: mucha, spinning i grunt tylko z przynętami roślinnymi.'] },
    ],
  },

  // ===================================================================
  // Okręg PZW Bielsko-Biała (wersja 21)
  // ===================================================================
  // Źródło: „Regulamin połowu ryb w wodach ogólnie dostępnych Okręgu PZW Bielsko-Biała”
  // obowiązujący od 1.01.2026 (PDF na 15.pzw.org.pl). Odczytane 15.12.2026.
  // Okres ochronny szczupaka, sandacza, sumia, węgorza itp. – regulamin odsyła do
  // przepisów ogólnopolskich, więc liczy je atlas (atlas-dane.js).
  bielsko: {
    nazwa: 'Okręg PZW Bielsko-Biała',
    krotko: 'Okręg Bielsko-Biała',
    zrodlo: 'Regulamin połowu ryb w wodach ogólnie dostępnych Okręgu PZW Bielsko-Biała, obowiązuje od 1.01.2026 r.',
    stan: '15 grudnia 2026',
    gatunki: {
      'Karp':            { wymiar: 35 },
      'Okoń':            { wymiar: 20, gorny: 35, uwaga: 'nie dotyczy wód krainy pstrąga i lipienia' },
      'Sandacz':         { wymiar: 50, gorny: 80, uwaga: 'nie dotyczy wód krainy pstrąga i lipienia' },
      'Szczupak':        { wymiar: 50, gorny: 80, uwaga: 'nie dotyczy wód krainy pstrąga i lipienia' },
      'Węgorz':          { wymiar: 60 },
      'Świnka':          { wymiar: 30, okresy: [{ od: '01-01', do: '05-15' }] },
      'Lipień':          { wymiar: 30, okresy: [{ od: '03-01', do: '05-31' }] },
      'Pstrąg potokowy': { wymiar: 30, gorny: 45, okresy: [{ od: '09-01', do: '01-31' }] },
      'Płoć':            { wymiar: 15 },
      'Brzana':          { wymiar: 40, okresy: [{ od: '01-01', do: '06-30' }] },
      'Boleń':           { wymiar: 40 },
      'Miętus':          { wymiar: 30, okresy: [{ od: '12-01', do: '02-29' }] },
      'Sum':             { wymiar: 70 },
      'Wzdręga':         { wymiar: 15 },
      'Jelec':           { wymiar: 20 },
      'Leszcz':          { wymiar: 30 },
      'Lin':             { wymiar: 30 },
      'Kleń':            { wymiar: 25 },
      'Jaź':             { wymiar: 25 },
      'Troć jeziorowa':  { wymiar: 50, okresy: [{ od: '09-01', do: '01-31' }] },
    },
    limity: [
      { gatunki: ['Sandacz', 'Szczupak'], szt: 2 },
      { gatunki: ['Karp', 'Lin'], szt: 2 },
      { gatunki: ['Pstrąg potokowy', 'Lipień'], szt: 2 },
      { gatunki: ['Świnka'], szt: 5 },
      { gatunki: ['Kleń'], szt: 6 },
      { gatunki: ['Jaź'], szt: 10 },
      { gatunki: ['Okoń'], szt: 6 },
      { gatunki: ['Brzana'], szt: 2 },
      { gatunki: ['Boleń'], szt: 3 },
      { gatunki: ['Węgorz'], szt: 1 },
    ],
    limitLaczny: null, // regulamin nie podaje łącznego limitu sztuk
    spinningBezZabierania: null,
    uwagiOgolne: [
      'Pozostałe gatunki: do 5 kg łącznie na dobę.',
      'Limity roczne: sandacz + szczupak 20 szt., karp + lin 20 szt., świnka 30 szt., okoń 50 szt.; pstrąg potokowy + lipień 4 szt. w tygodniu i 20 w roku; miętus 1 szt. w tygodniu (aplikacja liczy tylko limity dobowe).',
      'Od 1.01 do 31.05 zakaz połowu na żywą i martwą rybkę we wszystkich obwodach.',
      'Wymiary okonia, sandacza i szczupaka nie dotyczą wód krainy pstrąga i lipienia.',
    ],
    lowiska: [
      { nr: 'SO-2', nazwa: 'Zbiornik Tresna (Jezioro Żywieckie)', typ: 'zbiornik',
        gatunki: { 'Karp': { wymiar: 35, gorny: 65 } },
        limity: [{ gatunki: ['Leszcz'], szt: 5 }],
        bezZabierania: ['Amur biały', 'Szczupak'],
        zakazy: [{ gatunki: ['Szczupak'], metoda: 'spinning', od: '01-01', do: '04-30', tekst: 'połów szczupaka spinningiem dozwolony dopiero od 1 maja' }],
        uwagi: ['Zakaz zabierania szczupaka i amura.', 'Szczupak na żywca od 1 czerwca.', 'Połów ze środków pływających 1.06–30.09.'] },
      { nr: 'SO-3', nazwa: 'Zbiornik Porąbka (Jezioro Międzybrodzkie)', typ: 'zbiornik',
        gatunki: { 'Karp': { wymiar: 35, gorny: 65 } },
        limity: [{ gatunki: ['Leszcz'], szt: 5 }],
        bezZabierania: ['Amur biały'],
        uwagi: ['Zakaz zabierania amura.', 'Połów ze środków pływających 1.06–30.09.'] },
      { nr: 'SP-002', nazwa: 'Wiślisko Krajskie (Spytkowice)', typ: 'zbiornik',
        gatunki: { 'Karp': { wymiar: 35, gorny: 65 },
          'Szczupak': { okresy: [{ od: '01-01', do: '05-31' }] }, 'Sandacz': { okresy: [{ od: '01-01', do: '05-31' }] } },
        bezZabierania: ['Amur biały'],
        uwagi: ['Zakaz zabierania amura.', 'Szczupak i sandacz tylko od 1.06 do 31.12.', 'Zakaz łowienia na żywą i martwą rybkę 1.01–31.05.'] },
      { nr: 'SO-1', nazwa: 'Soła – obwód rybacki 1', typ: 'rzeka',
        bezZabierania: ['Lipień', 'Świnka', 'Brzana', 'Kleń'],
        uwagi: ['Zakaz zabierania lipienia, świnki, brzany i klenia.', 'Pstrąg potokowy: 2 szt. dziennie, 4 w tygodniu, 20 w roku.'] },
      { nr: 'Soła 4', nazwa: 'Soła – obwód 4 (poniżej zapory w Porąbce)', bezNumeru: true, typ: 'rzeka',
        bezZabierania: ['Pstrąg potokowy', 'Pstrąg tęczowy', 'Troć jeziorowa', 'Troć wędrowna', 'Łosoś', 'Głowacica', 'Lipień'],
        uwagi: ['Od tablicy poniżej zapory w Porąbce do mostu drogowego: zakaz zabierania ryb łososiowatych i lipienia.'] },
      // Tamki – typ wody nie jest podany w regulaminie, dlatego bez pola typ.
      { nr: 'So-4', nazwa: 'Tamki',
        zakazy: [{ gatunki: null, metoda: 'spinning', od: '01-01', do: '01-31', tekst: 'spinning dozwolony od 1 lutego do 31 grudnia' }] },
      { nr: 'Żylica', nazwa: 'Potok Żylica', bezNumeru: true, typ: 'rzeka',
        bezZabierania: ['Lipień'],
        uwagi: ['Tylko pojedyncze haki bez zadziorów.', 'Zakaz zabierania lipienia.'] },
    ],
  },


  // ===================================================================
  // Okręg PZW Częstochowa (wersja 21)
  // ===================================================================
  // Źródło: „Przepisy ogólne i wykaz wód 2026” Okręgu PZW Częstochowa (PDF z 7.01.2026,
  // przysłany przez Przemka). Odczytane 15.12.2026.
  // Pola, które ma tylko ten okręg:
  //   bezRzek       – zasada ogólna nie dotyczy rzek (karp, amur),
  //   gornyZbiornik – górny wymiar tylko na zbiornikach powyżej 20 ha,
  //   okresyZbiornik – dłuższy okres ochronny na zbiornikach (szczupak do 31.05),
  //   zakazSpinninguZbiorniki – „wody nizinne”: od 1.01 do 31.05 zakaz spinningu
  //     (nie dotyczy rzek nizinnych i wód górskich).
  // Łowiska: bez położenia GPS – Przemek wskazuje je sam na mapie.
  czestochowa: {
    nazwa: 'Okręg PZW Częstochowa',
    krotko: 'Okręg Częstochowa',
    zrodlo: 'Okręg PZW Częstochowa – przepisy ogólne i wykaz wód na rok 2026',
    stan: '15 grudnia 2026',
    gatunki: {
      'Amur biały':      { wymiar: 40, bezRzek: true, uwaga: 'nie dotyczy rzek' },
      'Karp':            { wymiar: 35, gorny: 70, bezRzek: true, uwaga: 'nie dotyczy rzek' },
      'Boleń':           { wymiar: 40 },
      'Brzana':          { wymiar: 40, okresy: [{ od: '01-01', do: '06-30' }] },
      'Certa':           { wymiar: 30, okresy: [{ od: '01-01', do: '06-30' }] },
      'Jaź':             { wymiar: 25 },
      'Jelec':           { wymiar: 15 },
      'Kleń':            { wymiar: 25 },
      'Lin':             { wymiar: 30 },
      'Lipień':          { wymiar: 30, okresy: [{ od: '03-01', do: '05-31' }] },
      'Miętus':          { wymiar: 30, okresy: [{ od: '12-01', do: '02-29' }] },
      'Okoń':            { wymiar: 18, uwaga: 'nie dotyczy wód krainy pstrąga i lipienia' },
      'Płoć':            { wymiar: 15 },
      'Pstrąg potokowy': { wymiar: 35, okresy: [{ od: '09-01', do: '01-31' }] },
      'Sandacz':         { wymiar: 50, gornyZbiornik: 80, okresy: [{ od: '01-01', do: '05-31' }] },
      'Sieja':           { wymiar: 35, okresy: [{ od: '10-01', do: '12-31' }] },
      'Sum':             { wymiar: 70, okresy: [{ od: '01-01', do: '05-31' }] },
      'Szczupak':        { wymiar: 50, gornyZbiornik: 90, okresy: [{ od: '01-01', do: '04-30' }],
                           okresyZbiornik: [{ od: '01-01', do: '05-31' }], uwaga: 'w rzekach okres ochronny do 30.04, w zbiornikach do 31.05' },
      'Świnka':          { wymiar: 30, okresy: [{ od: '01-01', do: '05-15' }] },
      'Węgorz':          { wymiar: 60, okresy: [{ od: '12-01', do: '03-31' }] },
      'Wzdręga':         { wymiar: 15 },
    },
    limity: [
      { gatunki: ['Sandacz', 'Szczupak', 'Sieja', 'Pstrąg potokowy', 'Lipień'], szt: 2 },
      { gatunki: ['Sandacz'], szt: 1 },
      { gatunki: ['Szczupak'], szt: 1 },
      { gatunki: ['Sum'], szt: 3 },
      { gatunki: ['Boleń'], szt: 3 },
      { gatunki: ['Sieja'], szt: 2 },
      { gatunki: ['Pstrąg potokowy', 'Lipień'], szt: 2 },
      { gatunki: ['Brzana'], szt: 2 },
      { gatunki: ['Karp', 'Amur biały', 'Lin'], szt: 2 },
      { gatunki: ['Certa', 'Świnka'], szt: 3 },
      { gatunki: ['Węgorz'], szt: 2 },
    ],
    limitLaczny: 6,
    spinningBezZabierania: null,
    zakazSpinninguZbiorniki: { od: '01-01', do: '05-31' },
    uwagiOgolne: [
      'Wody nizinne (bez rzek nizinnych i wód górskich), 1.01–31.05: zakaz spinningu, żywej i martwej rybki, przynęt z kotwiczką i wędkowania ze środków pływających.',
      'Sandacz, szczupak, sieja, pstrąg potokowy i lipień: łącznie 2 szt. na dobę i 5 szt. w miesiącu (aplikacja liczy tylko dobę).',
      'Wszystkich ryb objętych limitami łącznie najwyżej 6 szt. na dobę; pozostałe gatunki do 5 kg.',
      'Bez limitów (i nie wolno ich wypuszczać): trawianka, babka bycza, czebaczek amurski, sumik karłowaty, tołpyga.',
      'Górny wymiar sandacza (80 cm) i szczupaka (90 cm) – tylko na zbiornikach powyżej 20 ha.',
      'Wody górskie (kraina pstrąga i lipienia): tylko mucha i spinning, haki bez zadziorów, łowienie od świtu do zmierzchu; całkowity zakaz 1.01–31.01 i 1.09–31.12 (poza wyjątkami).',
      'Zakaz wędkowania 15.06–31.08 na kąpieliskach, z mostów i 50 m od jazów i zapór. Obręby hodowlane – całkowity zakaz połowu.',
    ],
    lowiska: [
      // ----- Wody nizinne -----
      { nr: 'C 01', nazwa: 'Mała Panew (do ujścia Lublinicy)', typ: 'rzeka' },
      { nr: 'C 02', nazwa: 'Zielona (Górny i Dolny)', typ: 'zbiornik',
        uwagi: ['51,8 ha, gm. Kalety.', 'Zakaz wędkowania z wysp.', '1.01–31.05: zakaz wywożenia przynęt i zanęt łódką i modelami.', 'Zakaz sprzętu z silnikiem.'] },
      { nr: 'C 03', nazwa: 'Droniowiczki', typ: 'zbiornik', uwagi: ['3,8 ha, Lubliniec.', 'Zakaz wędkowania z łodzi i wywożenia zanęt.'] },
      { nr: 'C 04', nazwa: 'Kanał Grunwaldzki', typ: 'zbiornik', uwagi: ['2 ha, Lubliniec.', 'Zakaz wędkowania z łodzi i wywożenia zanęt.'] },
      { nr: 'C 05', nazwa: 'Liszczok', typ: 'zbiornik',
        uwagi: ['3,3 ha.', 'Zakaz wędkowania od strony mnicha, z wyspy i z łodzi.', 'Zakaz ognia i biwakowania.'] },
      { nr: 'C 10', nazwa: 'Warta (od źródeł do mostu w Poraju)', typ: 'rzeka',
        uwagi: ['Bez zbiornika Poraj.', 'Zakaz wędkowania od tamy zbiornika Poraj do mostu na ul. Jastrzębskiej.'] },
      { nr: 'C 11', nazwa: 'Poraj', typ: 'zbiornik',
        uwagi: ['496 ha.', 'Zakaz łowienia nocą z łodzi 1.11–31.12.', 'Tarlisko na zachodnim brzegu (od ośrodka żeglarskiego do słupa): zakaz 1.03–31.05.',
          'Od ośrodka Enif (z „Pirsem”) do zapory: zakaz 1.11–koniec lutego (nie dotyczy łowienia z lodu).', 'Zakaz z wyspy, przy słupach i z oznaczonych umocnień.'] },
      { nr: 'C 20', nazwa: 'Warta (od Poraja do Działoszyna)', typ: 'rzeka',
        uwagi: ['Próg w Mirowie: zakaz 75 m w górę i w dół od 15.03 do 30.06.'] },
      { nr: 'C 21', nazwa: 'Widawa', typ: 'zbiornik', uwagi: ['5 ha, gm. Woźniki.', 'Zakaz wędkowania z wyspy.'] },
      { nr: 'C 22', nazwa: 'Pająk', typ: 'zbiornik', bezZabierania: ['Karaś pospolity'],
        uwagi: ['6 ha, gm. Konopiska.', 'Zakaz zabierania karasia pospolitego (złotego).', 'Zakaz od strony zapory i w strefie tarliska.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 23', nazwa: 'Blachownia', typ: 'zbiornik',
        uwagi: ['40 ha.', 'Zakaz od strony zapory czołowej i na łowisku „Kafejka”.', '1.01–31.05 i 1.12–31.12: zakaz wywożenia zanęt i brodzenia.', '1.11–31.12: zakaz z łodzi.'] },
      { nr: 'C 24', nazwa: 'Amerykan', typ: 'zbiornik', uwagi: ['4,4 ha, gm. Janów.', 'Zakaz z łodzi i wywożenia zanęt.', 'Zakaz od strony Błoni Złotopotockich (rezerwat).'] },
      { nr: 'C 25', nazwa: 'Guców', typ: 'zbiornik', uwagi: ['3,5 ha, gm. Janów.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 27', nazwa: 'Zakrzówek Szlachecki', typ: 'zbiornik', uwagi: ['8 ha.', 'Tarlisko przy wlocie Strugi: zakaz 1.04–30.06.'] },
      { nr: 'C 28', nazwa: 'Lelity (Kontowskie)', typ: 'zbiornik',
        uwagi: ['1,5 ha, gm. Popów.', 'Płoć: 1.10–31.03 najwyżej 2 kg na dobę.', 'Zakaz z łodzi, wywożenia zanęt i w strefie przy dopływie.'] },
      { nr: 'C 30', nazwa: 'Liswarta', typ: 'rzeka', uwagi: ['Starorzecze w Troninach: zakaz 1.01–30.04.'] },
      { nr: 'C 31', nazwa: 'Hadra (Górny i Dolny)', typ: 'zbiornik', uwagi: ['15 ha, gm. Herby.', 'Zakaz z łodzi, z wyspy i wywożenia zanęt.'] },
      { nr: 'C 32', nazwa: 'Lisów', typ: 'zbiornik', uwagi: ['7,5 ha.', 'Zakaz z łodzi, z wyspy i wywożenia zanęt.'] },
      { nr: 'C 33', nazwa: 'Borki', typ: 'zbiornik', uwagi: ['6,45 ha, gm. Olesno.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 34', nazwa: 'Kucoby', typ: 'zbiornik',
        gatunki: { 'Sandacz': { gorny: 75 }, 'Szczupak': { gorny: 75 } },
        uwagi: ['10 ha, gm. Olesno.', 'Sandacz i szczupak chronione od 75 cm.', 'Zakaz z łodzi, z wyspy, w strefie ochronnej i wywożenia zanęt.'] },
      { nr: 'C 35', nazwa: 'Zakrzew', typ: 'zbiornik',
        gatunki: { 'Sandacz': { gorny: 70 }, 'Szczupak': { gorny: 70 }, 'Karp': { gorny: 50 } },
        uwagi: ['9,6 ha, gm. Kłobuck.', 'Sandacz i szczupak chronione od 70 cm, karp od 50 cm.', 'Cały rok zakaz łowienia na żywą i martwą rybkę.',
          'Zakaz z łodzi, z wyspy i w strefie między Białą Okszą a „Leśnym Strumieniem”.'] },
      { nr: 'C 36', id: 'C 36 dolny', nazwa: 'Ostrowy – zbiornik Dolny', typ: 'zbiornik',
        uwagi: ['38 ha (oba zbiorniki), gm. Miedźno.', 'Zakaz silników spalinowych.', 'Strefa ochronna: zakaz do 30.06.'] },
      { nr: 'C 36', id: 'C 36 gorny', nazwa: 'Ostrowy – zbiornik Górny (no kill)', typ: 'zbiornik', noKill: true,
        uwagi: ['No kill – zakaz zabierania i posiadania ryb.', 'Zakaz łowienia nocą, z łodzi i wywożenia zanęt.'] },
      { nr: 'C 37', nazwa: 'Panki', typ: 'zbiornik', uwagi: ['3,8 ha.', 'Zakaz nocą 1.01–31.03 i 1.11–31.12.', 'Zakaz z łodzi, z wyspy i wywożenia zanęt.'] },
      { nr: 'C 40', nazwa: 'Pilica (do ujścia Czarnej Włoszczowskiej)', typ: 'rzeka' },
      { nr: 'C 41', nazwa: 'Siamoszyce', typ: 'zbiornik',
        uwagi: ['25 ha, gm. Kroczyce.', 'Zakaz silników spalinowych i łowienia z wysp.', 'Zakaz łowienia z łodzi nocą.', '1.06–31.12 (w dzień): zakaz wywożenia zanęt.', 'Zakaz w strefie ochronnej.'] },
      { nr: 'C 42', nazwa: 'Dzibice', typ: 'zbiornik', uwagi: ['28 ha, gm. Kroczyce.', 'Zakaz silników spalinowych.'] },
      { nr: 'C 43', nazwa: 'Lelów', typ: 'zbiornik', uwagi: ['6,5 ha.', 'Zakaz z łodzi, z wyspy i wywożenia zanęt.'] },
      { nr: 'C 50', nazwa: 'Glinianka Pacyfik', typ: 'zbiornik', uwagi: ['8 ha, Częstochowa.', 'Zakaz z łodzi i wywożenia zanęt.', 'Zakaz ze slipu 1.06–31.08.'] },
      { nr: 'C 51', nazwa: 'Glinianki Bałtyk – Adriatyk', typ: 'zbiornik', uwagi: ['8 ha, Częstochowa.', 'Zakaz z łodzi, z pomostów i wywożenia zanęt.'] },
      { nr: 'C 52', nazwa: 'Gniazdów', typ: 'zbiornik', uwagi: ['1,5 ha, gm. Koziegłowy.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 53', id: 'C 53', nazwa: 'Stawy Jaworznik 1 i 3', typ: 'staw',
        uwagi: ['Gm. Żarki.', 'Strefa ochronna na stawie 1; na stawie 3 zakaz z grobli między stawami 2 i 3.', 'Zakaz z łodzi, wywożenia zanęt, brodzenia i namiotów na groblach.'] },
      { nr: 'C 53', id: 'C 53 staw 2', nazwa: 'Staw Jaworznik 2 (no kill)', typ: 'staw', noKill: true,
        uwagi: ['No kill – regulamin łowiska na czestochowa.pzw.pl i nad wodą.'] },
      { nr: 'C 54', nazwa: 'Matusowiec', typ: 'zbiornik', gatunki: { 'Leszcz': { wymiar: 40 } },
        uwagi: ['5 ha, Pajęczno.', 'Leszcz – wymiar ochronny 40 cm.', 'Zakaz nocą 1.01–31.03 i 1.11–31.12.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 55', nazwa: 'Michalina', typ: 'zbiornik', uwagi: ['4 ha, Częstochowa.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 56', nazwa: 'Stawy Myszków (1–2)', typ: 'staw',
        uwagi: ['3 ha.', 'Zakaz nocą 1.01–31.03 i 1.11–31.12.', 'Na stawie 2 zakaz metody feederowej i gruntowej.', 'Zakaz z łodzi, wywożenia zanęt i w doprowadzalniku wody.'] },
      { nr: 'C 57', nazwa: 'Stawy Strzelce Wielkie B, D, E', typ: 'staw',
        uwagi: ['8,5 ha.', 'Zbiornik B: zakaz nocą.', 'Zbiornik D (Wąski): spinning tylko z jednym pojedynczym hakiem.', 'Zakaz z łodzi, z wyspy, wywożenia zanęt i namiotów na groblach.'] },
      { nr: 'C 58', nazwa: 'Glinianka przy ul. Szamotowej (Bida)', typ: 'zbiornik', uwagi: ['1,8 ha, Częstochowa.', 'Zakaz z łodzi, wywożenia zanęt i w strefie ochronnej.'] },
      { nr: 'C 60', nazwa: 'Glinianka Rudniki', typ: 'zbiornik', uwagi: ['1,2 ha, gm. Zawiercie.', 'Zakaz nocą, z łodzi i wywożenia zanęt.'] },
      { nr: 'C 61', nazwa: 'Krzepice (Łezka)', typ: 'zbiornik', uwagi: ['5 ha.', 'Zakaz nocą 1.01–30.04 i 1.12–31.12.', 'Zakaz z łodzi, wywożenia zanęt i w strefie ochronnej.'] },
      { nr: 'C 62', nazwa: 'Zbiornik Ciepły Wodociągów Częstochowskich', typ: 'zbiornik', uwagi: ['20 ha.', 'Zakaz nocą na grobli między zbiornikami.'] },
      { nr: 'C 63', nazwa: 'Koniecpol', typ: 'zbiornik', uwagi: ['9,5 ha.', 'Zakaz na kąpielisku i pomostach, z łodzi i wywożenia zanęt.', 'Tarlisko na prawym brzegu przy wpływie: zakaz 1.04–31.05.'] },
      { nr: 'C 64', nazwa: 'Stawy Sabinów', typ: 'staw', uwagi: ['Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 65', nazwa: 'Staw Strzelce Wielkie C (no kill)', typ: 'staw', noKill: true, uwagi: ['3,4 ha. No kill – regulamin na czestochowa.pzw.pl i nad wodą.'] },
      { nr: 'C 66', nazwa: 'Pietrzyków II', typ: 'staw', uwagi: ['2 ha. Własny regulamin łowiska na czestochowa.pzw.pl i nad wodą.'] },
      { nr: 'C 67', nazwa: 'Czarna Rzeczka', typ: 'staw', uwagi: ['0,7 ha, Starokrzepice.', 'Zakaz nocą i od strony gospodarstw domowych.'] },
      { nr: 'C 68', nazwa: 'Zalew kanału GOSIR (Koszęcin)', typ: 'zbiornik', uwagi: ['2,5 ha.', 'Zakaz nocą, z łodzi, z wyspy i na dawnym kąpielisku.'] },
      { nr: 'C 69', nazwa: 'Ostoja (Starokrzepice)', typ: 'staw', uwagi: ['Tylko dla członków Okręgu PZW Częstochowa.', 'Zakaz nocą.'] },
      { nr: 'C 70', nazwa: 'Leśny Zakątek (Kalety)', typ: 'staw', uwagi: ['2 ha.', 'Zakaz z łodzi i wywożenia zanęt.'] },
      { nr: 'C 71', nazwa: 'Piasek', typ: 'zbiornik', uwagi: ['1,4 ha, gm. Woźniki.', 'Zakaz od strony mnicha, z wyspy i z łodzi.', 'Zakaz ognia i biwakowania.'] },

      // ----- Wody górskie – kraina pstrąga i lipienia -----
      // gorska: true – tylko mucha i spinning, zakaz 1.01–31.01 i 1.09–31.12 (zakazy dokłada
      // funkcja wodaGorska() niżej). zakazSezonowy: false – wyjątki z regulaminu.
      wodaGorska({ nr: 'C 26', nazwa: 'Julianka', typ: 'zbiornik', bezZabierania: ['Pstrąg potokowy', 'Lipień'],
        uwagi: ['7 ha, gm. Przyrów.', 'Zakaz zabierania pstrąga potokowego i lipienia.'] }),
      wodaGorska({ nr: 'C 100', id: 'C 100-1', nazwa: 'Mała Panew (Kalety – ujście Stoły)', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 100', id: 'C 100-2', nazwa: 'Leśnica', typ: 'rzeka', bezZabierania: ['Pstrąg potokowy', 'Lipień'],
        uwagi: ['Cały rok zakaz zabierania pstrągów potokowych i lipieni.'] }),
      wodaGorska({ nr: 'C 101', id: 'C 101 Warta', nazwa: 'Warta (od źródeł do Myszkowa)', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 101', id: 'C 101 Czarna Struga', nazwa: 'Czarna Struga', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 101', id: 'C 101 Boży Stok', nazwa: 'Boży Stok', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 200', nazwa: 'Warta (Poraj – Korwinów)', typ: 'rzeka', uwagi: ['Mucha dozwolona przez cały rok.'] }),
      wodaGorska({ nr: 'C 200 A', id: 'C 200 A Warta', nazwa: 'Warta – odcinek no kill', typ: 'rzeka', zakazSezonowy: false,
        bezZabierania: LOSOSIOWATE_I_LIPIEN, uwagi: ['Od mostu w Poraju (Bacutil) do mostu w Kolonii Borek.', 'Zakaz zabierania ryb łososiowatych i lipienia.', 'Mucha przez cały rok.'] }),
      wodaGorska({ nr: 'C 200 A', id: 'C 200 A Kamieniczanka', nazwa: 'Kamieniczanka', typ: 'rzeka',
        bezZabierania: LOSOSIOWATE_I_LIPIEN, uwagi: ['Zakaz zabierania ryb łososiowatych i lipienia.'] }),
      wodaGorska({ nr: 'C 201', nazwa: 'Wiercica (Zalesice – Knieja)', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 201 A', nazwa: 'Wiercica – odcinek no kill', typ: 'rzeka', bezZabierania: ['Pstrąg potokowy', 'Lipień'],
        uwagi: ['Od mostu w Janowie do mostu w Zalesicach.', 'Zakaz zabierania pstrąga potokowego i lipienia.', 'Mucha przez cały rok.'] }),
      wodaGorska({ nr: 'C 202', nazwa: 'Trzepizurka', typ: 'rzeka', bezZabierania: LOSOSIOWATE_I_LIPIEN,
        uwagi: ['Zakaz zabierania ryb łososiowatych i lipienia.'] }),
      wodaGorska({ nr: 'C 300', nazwa: 'Kocinka', typ: 'rzeka', zakazSezonowy: false,
        gatunki: { 'Pstrąg potokowy': { gorny: 50 }, 'Lipień': { okresy: [{ od: '01-01', do: '01-31' }, { od: '09-01', do: '12-31' }] },
          'Pstrąg tęczowy': { okresy: [{ od: '01-01', do: '01-31' }, { od: '09-01', do: '12-31' }] } },
        uwagi: ['Pstrąg potokowy chroniony od 50 cm.', '1.01–31.01 i 1.09–31.12: zakaz zabierania ryb łososiowatych i lipienia.', 'Sękawica: zakaz brodzenia.', 'Mucha przez cały rok (bez dopływów).'] }),
      wodaGorska({ nr: 'C 400', id: 'C 400-1', nazwa: 'Pilica (od źródeł do Czarnego Lasu)', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 400', id: 'C 400-2', nazwa: 'Pilica (od Krztyni do Łysakowa)', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 401', nazwa: 'Krztynia', typ: 'rzeka' }),
      wodaGorska({ nr: 'C 402', nazwa: 'Białka Lelowska', typ: 'rzeka' }),
    ],
  },
};
