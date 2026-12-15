// =====================================================================
// atlas-dane.js – dane atlasu ryb: przepisy ogólnopolskie i cechy gatunków
// =====================================================================
// Ten plik zawiera TYLKO dane (bez logiki). Gdy przepisy się zmienią,
// poprawia się liczby tutaj i podbija STAN_PRZEPISOW.
//
// Źródła (sprawdzone 15.12.2026):
//  • Rozporządzenie Ministra Rolnictwa i Rozwoju Wsi z 12 lipca 2023 r.
//    w sprawie szczegółowych warunków ochrony i połowu ryb w powierzchniowych
//    wodach śródlądowych (Dz.U. 2023 poz. 1373), w życie od 27.07.2023:
//    § 6 wymiary ochronne, § 7 okresy ochronne, § 2 ust. 3 limit węgorza,
//    § 8 gatunki obce (zakaz wypuszczania).
//  • Rozporządzenie Ministra Środowiska w sprawie ochrony gatunkowej zwierząt
//    (tekst jednolity Dz.U. 2022 poz. 2380): gatunki chronione.
// Regulaminy okręgów PZW mogą być OSTRZEJSZE (np. szczupak 50 cm) i dodawać
// wymiary gatunkom, których rozporządzenie nie obejmuje (np. karp, okoń).
// Te zasady wpisuje się w atlasie w polu „Mój okręg”.
//
// Format dat okresu: "MM-DD". "02-29" oznacza „do końca lutego” – porównanie
// tekstów działa w każdym roku, bo po "02-28"/"02-29" od razu jest "03-01".
// Okres może przechodzić przez Nowy Rok (np. od "09-01" do "01-31").
// =====================================================================

const STAN_PRZEPISOW = '15 grudnia 2026';
const ZRODLO_PRZEPISOW = 'Rozporządzenie MRiRW z 12 lipca 2023 r. (Dz.U. 2023 poz. 1373) ' +
  'oraz rozporządzenie o ochronie gatunkowej zwierząt (Dz.U. 2022 poz. 2380)';

// Pola jednego gatunku:
//   nazwa, lacina, inne    – nazwy (inne = inne nazwy, po których też go znajdziemy)
//   wymiary                – [{ cm, gdzie }] – gdzie: null = wszędzie / pozostałe wody
//   okresy                 – [{ od, do, gdzie }]
//   limit                  – dobowy limit sztuk z rozporządzenia (tylko węgorz)
//   ochrona                – 'ścisła' | 'częściowa' | null (ochrona gatunkowa)
//   obcy                   – true: nie wolno wypuścić, trzeba niezwłocznie uśmiercić
//   cechy                  – jak rozpoznać
//   obraz                  – obrazek z folderu grafika/ (jeśli jest)
const GATUNKI_ATLASU = [
  // ----- Gatunki z wymiarem lub okresem ochronnym w rozporządzeniu -----
  { nazwa: 'Boleń', lacina: 'Leuciscus aspius', wymiary: [{ cm: 40 }], okresy: [],
    cechy: 'Wydłużone, srebrne ciało, duży pysk sięgający pod oko, wysunięta dolna szczęka. Poluje przy powierzchni („bije” w drobnicę).' },
  { nazwa: 'Brzana', lacina: 'Barbus barbus', wymiary: [{ cm: 40 }], okresy: [{ od: '01-01', do: '06-30' }],
    cechy: 'Wydłużona, z płaskim spodem, pysk dolny z 4 wąsikami. Płetwy rdzawe. Ikra brzany jest trująca.' },
  { nazwa: 'Certa', lacina: 'Vimba vimba', wymiary: [{ cm: 30 }],
    okresy: [{ od: '09-01', do: '11-30', gdzie: 'Wisła od zapory we Włocławku do ujścia' },
      { od: '01-01', do: '06-30', gdzie: 'Wisła powyżej zapory we Włocławku i pozostałe wody' }],
    cechy: 'Podobna do leszcza, ale smuklejsza, z wydłużonym, mięsistym nosem nad dolnym pyskiem.' },
  { nazwa: 'Głowacica', lacina: 'Hucho hucho', wymiary: [{ cm: 70 }], okresy: [{ od: '03-01', do: '05-31' }],
    ochrona: 'ścisła', uwagaOchrony: 'ochrona ścisła dotyczy osobników z dorzecza Dunaju (w Polsce m.in. Czarna Orawa)',
    cechy: 'Duża łososiowata, wydłużone, prawie okrągłe ciało, ciemne plamki w kształcie litery X, płetwa tłuszczowa.' },
  { nazwa: 'Jaź', lacina: 'Leuciscus idus', wymiary: [{ cm: 25 }], okresy: [],
    cechy: 'Krępy, srebrno-złocisty, mała głowa, płetwy brzuszne i odbytowa czerwonawe. Podobny do klenia, ale płetwa odbytowa wklęsła.' },
  { nazwa: 'Jelec', lacina: 'Leuciscus leuciscus', wymiary: [{ cm: 15 }], okresy: [],
    cechy: 'Mały, smukły, srebrny, płetwa odbytowa wklęsła, pysk lekko dolny.' },
  { nazwa: 'Kleń', lacina: 'Squalius cephalus', wymiary: [{ cm: 25 }], okresy: [],
    cechy: 'Duża, szeroka głowa i duży pysk, łuski z ciemnym obrzeżem (siateczka). Płetwa odbytowa wypukła (u jazia wklęsła).' },
  { nazwa: 'Lin', lacina: 'Tinca tinca', wymiary: [{ cm: 25 }], okresy: [], obraz: 'grafika/ryba-lin.jpg',
    cechy: 'Oliwkowo-złoty, śluzowaty, bardzo drobne łuski, zaokrąglone płetwy, czerwone oczy, 2 krótkie wąsiki.' },
  { nazwa: 'Lipień', lacina: 'Thymallus thymallus', wymiary: [{ cm: 30 }], okresy: [{ od: '03-01', do: '05-31' }],
    cechy: 'Bardzo wysoka, kolorowa płetwa grzbietowa („chorągiewka”), płetwa tłuszczowa, mały pysk.' },
  { nazwa: 'Łosoś', lacina: 'Salmo salar', wymiary: [{ cm: 35 }],
    okresy: [{ od: '10-01', do: '12-31', gdzie: 'Wisła powyżej zapory we Włocławku z dopływami i pozostałe wody (poza okresem: zakaz w czw.–niedz. na Wiśle powyżej zapory)' },
      { od: '12-01', do: '02-29', gdzie: 'Wisła od zapory we Włocławku do ujścia (1.03–31.08 zakaz w pt.–niedz.)' }],
    cechy: 'Srebrny, płetwa tłuszczowa, nasada ogona wąska, płetwa ogonowa lekko wcięta, szczęka sięga do tylnej krawędzi oka.' },
  { nazwa: 'Miętus', lacina: 'Lota lota',
    wymiary: [{ cm: 30, gdzie: 'Odra od ujścia Warty do granicy z wodami morskimi' }, { cm: 25, gdzie: 'pozostałe wody' }],
    okresy: [{ od: '12-01', do: '02-29', gdzie: 'wszystkie wody poza Odrą od ujścia Warty do morza' }],
    cechy: 'Jedyny słodkowodny dorszowaty: jeden wąsik na brodzie, dwie płetwy grzbietowe, marmurkowe ubarwienie.' },
  { nazwa: 'Pstrąg potokowy', lacina: 'Salmo trutta m. fario', inne: ['pstrąg', 'potokowiec'],
    wymiary: [{ cm: 25, gdzie: 'Wisła z dopływami do ujścia Sanu, San; Odra z dopływami od granicy z Czechami do ujścia Bystrzycy, Bystrzyca' }, { cm: 30, gdzie: 'pozostałe wody' }],
    okresy: [{ od: '09-01', do: '01-31', gdzie: 'Wisła z dopływami do ujścia Sanu, San; Odra do ujścia Bystrzycy, Bystrzyca' },
      { od: '09-01', do: '12-31', gdzie: 'pozostałe wody' }],
    cechy: 'Czerwone i czarne kropki (czerwone często w jasnej obwódce), płetwa tłuszczowa często z czerwonym brzegiem.' },
  { nazwa: 'Rozpiór', lacina: 'Ballerus ballerus', wymiary: [{ cm: 25 }], okresy: [],
    cechy: 'Podobny do leszcza, ale z bardzo długą płetwą odbytową i górnym, skośnym pyskiem.' },
  { nazwa: 'Sandacz', lacina: 'Sander lucioperca', wymiary: [{ cm: 45 }], okresy: [{ od: '03-01', do: '05-31' }],
    cechy: 'Wydłużony, szary z ciemnymi pręgami, duże „szkliste” oczy, kły w pysku, dwie płetwy grzbietowe (pierwsza kolczasta).' },
  { nazwa: 'Sieja', lacina: 'Coregonus lavaretus', wymiary: [{ cm: 35 }], okresy: [{ od: '10-15', do: '12-31' }],
    cechy: 'Srebrna, mały pysk bez zębów, płetwa tłuszczowa, duże łuski.' },
  { nazwa: 'Sielawa', lacina: 'Coregonus albula', wymiary: [{ cm: 18 }], okresy: [{ od: '10-15', do: '12-31' }],
    cechy: 'Mała, srebrna, pysk górny (dolna szczęka wystaje), płetwa tłuszczowa.' },
  { nazwa: 'Sum', lacina: 'Silurus glanis', wymiary: [{ cm: 70 }], okresy: [{ od: '01-01', do: '05-31' }],
    cechy: 'Bez łusek, ogromna płaska głowa, 2 długie wąsy na górnej szczęce i 4 krótkie na dolnej, bardzo długa płetwa odbytowa.' },
  { nazwa: 'Szczupak', lacina: 'Esox lucius', wymiary: [{ cm: 45 }], okresy: [{ od: '01-01', do: '04-30' }], obraz: 'grafika/ryba-szczupak.jpg',
    cechy: 'Wydłużony, pysk „kaczy dziób” pełen zębów, płetwa grzbietowa daleko z tyłu nad odbytową, zielone ubarwienie w jasne plamki.' },
  { nazwa: 'Świnka', lacina: 'Chondrostoma nasus', wymiary: [{ cm: 25 }], okresy: [{ od: '01-01', do: '05-15' }],
    cechy: 'Pysk dolny, poprzeczny, z ostrą, zrogowaciałą krawędzią, czarna wyściółka otrzewnej, płetwy czerwonawe.' },
  { nazwa: 'Troć wędrowna', lacina: 'Salmo trutta m. trutta', inne: ['troć'], wymiary: [{ cm: 35 }],
    okresy: [{ od: '10-01', do: '12-31', gdzie: 'Wisła powyżej zapory we Włocławku i pozostałe wody' },
      { od: '12-01', do: '02-29', gdzie: 'Wisła od zapory we Włocławku do ujścia (1.03–31.08 zakaz w pt.–niedz.)' }],
    cechy: 'Srebrna z czarnymi plamkami (także poniżej linii bocznej), płetwa tłuszczowa, szeroka nasada ogona (u łososia wąska).' },
  { nazwa: 'Troć jeziorowa', lacina: 'Salmo trutta m. lacustris', wymiary: [{ cm: 50 }], okresy: [{ od: '09-01', do: '01-31' }],
    cechy: 'Jeziorna forma troci: srebrna z ciemnymi plamkami, płetwa tłuszczowa.' },
  { nazwa: 'Węgorz', lacina: 'Anguilla anguilla', wymiary: [{ cm: 50 }], okresy: [{ od: '12-01', do: '03-31' }], limit: 2,
    cechy: 'Wężowate ciało, płetwy grzbietowa, ogonowa i odbytowa zrośnięte w jedną, śluzowata skóra.' },
  { nazwa: 'Wzdręga', lacina: 'Scardinius erythrophthalmus', wymiary: [{ cm: 15 }], okresy: [],
    cechy: 'Podobna do płoci, ale pysk górny (skośny w górę), płetwa grzbietowa zaczyna się ZA nasadą płetw brzusznych, płetwy jaskrawoczerwone.' },
  { nazwa: 'Jesiotr ostronosy', lacina: 'Acipenser oxyrinchus', wymiary: [], okresy: [{ od: '01-01', do: '12-31' }],
    ochrona: 'ścisła',
    cechy: 'Bez łusek, 5 rzędów kostnych tarczek, wydłużony nos, pysk dolny z 4 wąsikami. Każdy złowiony – natychmiast wypuścić.' },

  // ----- Popularne gatunki bez wymiaru i okresu w rozporządzeniu -----
  // (wymiary i limity może dla nich ustalić regulamin okręgu PZW)
  { nazwa: 'Karp', lacina: 'Cyprinus carpio', wymiary: [], okresy: [], obraz: 'grafika/ryba-karp.jpg',
    cechy: '4 wąsiki (2 długie, 2 krótkie), długa płetwa grzbietowa z ząbkowanym promieniem. Odmiany: pełnołuski, lustrzeń, golec.' },
  { nazwa: 'Amur biały', lacina: 'Ctenopharyngodon idella', inne: ['amur'], wymiary: [], okresy: [], obraz: 'grafika/ryba-karp.jpg',
    cechy: 'Wydłużony, walcowaty, duże łuski z ciemnym obrzeżem, szeroka głowa, bez wąsików, krótka płetwa grzbietowa.' },
  { nazwa: 'Leszcz', lacina: 'Abramis brama', wymiary: [], okresy: [], obraz: 'grafika/ryba-leszcz.jpg',
    cechy: 'Bardzo wysoki, bocznie spłaszczony, długa płetwa odbytowa, pysk wysuwany. Duże okazy złociste, młode srebrne (podobne do krąpia).' },
  { nazwa: 'Krąp', lacina: 'Blicca bjoerkna', wymiary: [], okresy: [],
    cechy: 'Podobny do leszcza, ale nasada płetw parzystych czerwonawa, większe oko i łuski, krótsza płetwa odbytowa.' },
  { nazwa: 'Płoć', lacina: 'Rutilus rutilus', wymiary: [], okresy: [],
    cechy: 'Srebrna, czerwone oko, pysk końcowy, płetwa grzbietowa zaczyna się NAD nasadą płetw brzusznych (u wzdręgi za nią).' },
  { nazwa: 'Okoń', lacina: 'Perca fluviatilis', wymiary: [], okresy: [], obraz: 'grafika/ryba-okon.jpg',
    cechy: 'Ciemne poprzeczne pręgi, pierwsza płetwa grzbietowa kolczasta z czarną plamą, pomarańczowe płetwy brzuszne.' },
  { nazwa: 'Karaś srebrzysty', lacina: 'Carassius gibelio', inne: ['karaś', 'karaś srebrny'], wymiary: [], okresy: [],
    cechy: 'Srebrny, bez wąsików, wklęsła płetwa grzbietowa, czarna wyściółka otrzewnej.' },
  { nazwa: 'Karaś pospolity', lacina: 'Carassius carassius', inne: ['karaś złocisty'], wymiary: [], okresy: [],
    cechy: 'Złocisty, wysoki, wypukła płetwa grzbietowa, często ciemna plamka przy nasadzie ogona, bez wąsików.' },
  { nazwa: 'Ukleja', lacina: 'Alburnus alburnus', wymiary: [], okresy: [],
    cechy: 'Mała, smukła, bardzo srebrna, pysk górny, łuski łatwo odpadają.' },
  { nazwa: 'Jazgarz', lacina: 'Gymnocephalus cernua', wymiary: [], okresy: [],
    cechy: 'Mały, śluzowaty, zrośnięte płetwy grzbietowe z kolcami, kolce na pokrywach skrzelowych.' },
  { nazwa: 'Tołpyga', lacina: 'Hypophthalmichthys sp.', wymiary: [], okresy: [],
    cechy: 'Bardzo duża głowa, oczy osadzone nisko, pysk górny, drobne łuski.' },
  { nazwa: 'Pstrąg tęczowy', lacina: 'Oncorhynchus mykiss', wymiary: [], okresy: [],
    cechy: 'Różowy (tęczowy) pas wzdłuż boku, czarne kropki także na płetwie ogonowej, płetwa tłuszczowa.' },

  // ----- Gatunki obce (§ 8): nie wolno wypuścić – trzeba niezwłocznie uśmiercić -----
  { nazwa: 'Babka bycza', lacina: 'Neogobius melanostomus', obcy: true, wymiary: [], okresy: [],
    cechy: 'Duża głowa, płetwy brzuszne zrośnięte w przyssawkę, czarna plama na tylnej części pierwszej płetwy grzbietowej.' },
  { nazwa: 'Babka łysa', lacina: 'Babka gymnotrachelus', obcy: true, wymiary: [], okresy: [],
    cechy: 'Płetwy brzuszne zrośnięte w przyssawkę, ciemne poprzeczne pręgi, brak łusek na karku.' },
  { nazwa: 'Babka rurkonosa', lacina: 'Proterorhinus semilunaris', obcy: true, wymiary: [], okresy: [],
    cechy: 'Mała babka z rurkowatymi przednimi otworami nosowymi wystającymi nad górną wargę.' },
  { nazwa: 'Babka szczupła', lacina: 'Neogobius fluviatilis', obcy: true, wymiary: [], okresy: [],
    cechy: 'Smukła, jasna babka z płetwami brzusznymi zrośniętymi w przyssawkę.' },
  { nazwa: 'Czebaczek amurski', lacina: 'Pseudorasbora parva', obcy: true, wymiary: [], okresy: [],
    cechy: 'Mały (do ok. 10 cm), pysk górny, ciemny pas wzdłuż boku.' },
  { nazwa: 'Sumik czarny', lacina: 'Ameiurus melas', obcy: true, wymiary: [], okresy: [],
    cechy: '8 wąsików, płetwa tłuszczowa, kolce w płetwach piersiowych i grzbietowej, ciemne ubarwienie.' },
  { nazwa: 'Sumik karłowaty', lacina: 'Ameiurus nebulosus', obcy: true, wymiary: [], okresy: [],
    cechy: 'Jak sumik czarny: 8 wąsików, płetwa tłuszczowa, kolce; jaśniejszy, marmurkowy.' },
  { nazwa: 'Trawianka', lacina: 'Perccottus glenii', obcy: true, wymiary: [], okresy: [],
    cechy: 'Mała, ciemna, duży pysk, dwie płetwy grzbietowe, płetwy brzuszne NIE tworzą przyssawki (w odróżnieniu od babek).' },

  // ----- Gatunki chronione (ochrona gatunkowa) – złowione wypuścić natychmiast -----
  { nazwa: 'Koza złotawa', lacina: 'Sabanejewia aurata', ochrona: 'ścisła', wymiary: [], okresy: [],
    cechy: 'Mała, wydłużona, złotawa z rzędem ciemnych plam, wąsiki przy pysku.' },
  { nazwa: 'Strzebla błotna', lacina: 'Eupallasella percnurus', ochrona: 'ścisła', wymiary: [], okresy: [],
    cechy: 'Mała, krępa, drobne łuski, oliwkowa z ciemnymi plamkami; żyje w małych zbiornikach.' },
  { nazwa: 'Piskorz', lacina: 'Misgurnus fossilis', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Wężowaty, brązowy z podłużnymi pasami, 10 wąsików wokół pyska.' },
  { nazwa: 'Koza', lacina: 'Cobitis taenia', inne: ['koza pospolita'], ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Mała, wydłużona, jasna z rzędami ciemnych plam, kolec pod okiem, 6 wąsików.' },
  { nazwa: 'Śliz', lacina: 'Barbatula barbatula', inne: ['śliz pospolity'], ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Mały, walcowaty, marmurkowy, 6 wąsików, bez kolca pod okiem (w odróżnieniu od kozy).' },
  { nazwa: 'Różanka', lacina: 'Rhodeus amarus', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Bardzo mała, wysoka, srebrna z niebieskozielonym paskiem na tyle ciała; samce w godach różowe.' },
  { nazwa: 'Piekielnica', lacina: 'Alburnoides bipunctatus', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Podobna do uklei, ale linia boczna obrzeżona podwójnym rzędem czarnych kropek.' },
  { nazwa: 'Kiełb białopłetwy', lacina: 'Romanogobio albipinnatus', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Mały kiełb z 2 wąsikami, płetwy grzbietowa i ogonowa prawie bez plamek.' },
  { nazwa: 'Głowacz białopłetwy', lacina: 'Cottus gobio', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Duża płaska głowa, bez łusek, szerokie płetwy piersiowe, płetwy brzuszne bez pręg.' },
  { nazwa: 'Głowacz pręgopłetwy', lacina: 'Cottus poecilopus', ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Jak głowacz białopłetwy, ale płetwy brzuszne z ciemnymi pręgami.' },
  { nazwa: 'Ciosa', lacina: 'Pelecus cultratus', ochrona: 'częściowa', uwagaOchrony: 'poza populacją Zalewu Wiślanego',
    wymiary: [], okresy: [],
    cechy: 'Srebrna, bardzo spłaszczona, prosty grzbiet i ostro wygięty brzuch (kształt noża), pysk górny.' },
  { nazwa: 'Minóg', lacina: 'Lampetra / Eudontomyzon', inne: ['minóg strumieniowy', 'minóg rzeczny', 'minóg ukraiński'],
    ochrona: 'częściowa', wymiary: [], okresy: [],
    cechy: 'Wężowaty, bez szczęk – okrągła przyssawka zamiast pyska, 7 otworów skrzelowych za okiem.' },
];
