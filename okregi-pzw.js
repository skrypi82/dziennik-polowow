// =====================================================================
// okregi-pzw.js – regulaminy okręgów PZW (wersja 18)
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
};
