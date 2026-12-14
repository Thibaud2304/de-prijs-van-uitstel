/* ============================================================
   De prijs van uitstel – compacte data voor de website
   Verzameld op 14 december 2026, 20:00 CET.
   ============================================================ */
window.WA = window.WA || {};

WA.META = {
  title: 'De prijs van uitstel',
  subtitle: 'Wat kost wachten op een sociaal begrotingsakkoord?',
  date: '14 december 2026',
};

/* ---------- 16 kernbronnen (volledige lijst: data/sources.json) ---------- */
WA.SOURCES = [
  { key: 'vrt-liveblog-ontslag', outlet: 'VRT NWS', date: '12–14 dec 2026', type: 'feit',
    title: 'Liveblog: koning aanvaardt ontslag van regering-De Wever', url: 'https://www.vrt.be/vrtnws/nl/liveblog/koning-aanvaardt-ontslag-van-regeringde-wever~1796023339820/' },
  { key: 'vrt-interview-rousseau', outlet: 'VRT NWS', date: '14 dec 2026', type: 'feit',
    title: 'Is een doorstart met Vooruit mogelijk? Vijf vragen aan Conner Rousseau', url: 'https://www.vrt.be/vrtnws/nl/2026/12/14/interview-conner-rousseau-vooruit-begroting-doorstart-regering-d/' },
  { key: 'standaard-tabel', outlet: 'De Standaard', date: '14 dec 2026', type: 'feit',
    title: 'Eindelijk onthuld: dit is de tabel waar Vooruit nee op zei en de regering over viel', url: 'https://www.standaard.be/politiek/eindelijk-onthuld-dit-is-de-tabel-waar-vooruit-nee-op-zei-en-de-regering-over-viel/166126480.html',
    note: 'Paywall; cijfers gekruist met GVA/HBVL, Sudinfo, VRT en Kamerstukken.' },
  { key: 'gva-tabel', outlet: 'GVA / HBVL', date: '14 dec 2026', type: 'feit',
    title: 'Eindelijk onthuld: dit is de tabel waar Vooruit nee op zei en de regering over viel', url: 'https://www.gva.be/politiek/eindelijk-onthuld-dit-is-de-tabel-waar-vooruit-nee-op-zei-en-de-regering-over-viel/166149483.html' },
  { key: 'sudinfo-vooruit', outlet: 'Sudinfo', date: '14 dec 2026', type: 'feit',
    title: 'Indexation des salaires, consultations médicales, jours fériés : Vooruit dévoile les mesures sur lesquelles les négociations ont achoppé', url: 'https://www.sudinfo.be/id1240968/article/2026-12-14/indexation-des-salaires-consultations-medicales-jours-feries-vooruit-devoile-les' },
  { key: 'vooruit-miljonairstaks', outlet: 'Vooruit', date: '30 nov 2026', type: 'claim',
    title: 'De miljonairstaks van Vooruit? We leggen het haarfijn uit', url: 'https://nieuws.vooruit.org/vooruit-miljonairstaks-eerlijke-bijdrage-grote-vermogens-rechtvaardig-solidair' },
  { key: 'vooruit-14dec', outlet: 'Vooruit', date: '14 dec 2026', type: 'claim',
    title: 'Conner Rousseau na ontslag van regering: “Gewone mensen of miljonairs? Wie betaalt de rekening?”', url: 'https://nieuws.vooruit.org/conner_rousseau_na_ontslag_van_regering_gewone_mensen_of_miljonairs_wie_betaalt_de_rekening_daar_is_het_ons_altijd_om_te_doen_geweest' },
  { key: 'ec-autumn', outlet: 'Europese Commissie', date: '17 nov 2026', type: 'data',
    title: 'European Economic Forecast – Autumn 2026', url: 'https://economy-finance.ec.europa.eu/document/download/e6bb4d2e-5c46-44e6-a716-6624a57494f3_en?filename=ip348_en.pdf' },
  { key: 'debtagency-bulletin', outlet: 'Belgian Debt Agency', date: 'dec 2026', type: 'data',
    title: 'Monthly Bulletin – november 2026', url: 'https://www.debtagency.be/sites/default/files/content/download/files/06-202611-en.pdf' },
  { key: 'rtbf-verantwoordelijkheid', outlet: 'RTBF Actus', date: '12 dec 2026', type: 'analyse',
    title: 'Vooruit, le MR, Bart De Wever ou toute la coalition : qui est responsable de la chute du gouvernement fédéral ?', url: 'https://www.rtbf.be/article/vooruit-le-mr-bart-de-wever-ou-toute-la-coalition-qui-est-responsable-de-la-chute-du-gouvernement-federal-11829191' },
  { key: 'rtbf-800m', outlet: 'RTBF Actus', date: '2 dec 2026', type: 'feit',
    title: 'L’Arizona doit faire 800 millions d’euros d’économies supplémentaires selon le comité de monitoring', url: 'https://beta.rtbf.be/article/l-arizona-doit-faire-800-millions-d-euros-d-economies-supplementaires-selon-le-comite-de-monitoring-11824274' },
  { key: 'kamer-financiewet', outlet: 'Belgische Kamer', date: '11 dec 2026', type: 'feit',
    title: 'Ontwerp van financiewet 2027 – voorlopige twaalfden', url: 'https://www.dekamer.be/FLWB/PDF/56/1912/56K1912003.pdf' },
  { key: 'vrt-liveblog-rentelasten', outlet: 'VRT NWS', date: '9 dec 2026', type: 'feit',
    title: 'Van Peteghem: “Elke maand uitstel begrotingsakkoord kost 30 miljoen aan rentelasten”', url: 'https://www.vrt.be/vrtnws/nl/liveblog/vicepremiers-jambon-en-prevot-denken-aan-doorstart-van-regering~1796023339820/' },
  { key: 'vrt-13-miljard', outlet: 'VRT NWS', date: '25 nov 2026', type: 'feit',
    title: 'Waarom de regering nu 13 miljard euro zoekt in plaats van 10 miljard euro', url: 'https://www.vrt.be/vrtnws/nl/2026/11/25/waarom-de-federale-regering-plots-13-miljard-euro-in-plaats-van/' },
  { key: 'vrt-10-15', outlet: 'VRT NWS', date: '15 okt 2026', type: 'feit',
    title: 'Nieuw begrotingsvoorstel zonder btw-hervorming: “MR wint, Vooruit verliest”', url: 'https://www.vrt.be/vrtnws/nl/2026/10/15/nieuw-begrotingsvoorstel-zonder-btw-hervorming-mr-gewonnen-de-o.consumer/' },
  { key: 'statbel-poverty', outlet: 'Statbel', date: '5 feb 2026', type: 'data',
    title: 'Meer dan 1,9 miljoen Belgen lopen risico op armoede of sociale uitsluiting', url: 'https://statbel.fgov.be/en/news/more-19-million-belgians-are-risk-poverty-or-social-exclusion' },
  { key: 'nbb-wealth', outlet: 'Nationale Bank van België', date: '28 sep 2026', type: 'data',
    title: 'Verdeling van het netto huishoudvermogen – Q1 2026', url: 'https://www.nbb.be/en/statistics/latest-figures/distribution-household-net-wealth-2026q1' },
];

/* ---------- Tijdlijn in vijf momenten ---------- */
WA.TIMELINE = [
  { date: '15 okt', title: 'Btw-plan van tafel', text: 'MR blokkeert de btw-hervorming. De Wever zoekt € 4 miljard voor 2027, vooral via index en zorg.', refs: ['vrt-10-15'] },
  { date: '25 nov', title: 'Inzet stijgt naar € 13 miljard', text: 'Vooruit eist € 1,4–1,5 miljard van de sterkste schouders. Het regeerakkoord beperkt nieuwe belastingen tot 1/9 van de inspanning.', refs: ['vrt-13-miljard'] },
  { date: '2 dec', title: 'Minimaal € 8,4 miljard nodig', text: 'Het Monitoringcomité, dat de begroting opvolgt, zegt dat er minstens € 8,4 miljard aan besparingen nodig is tegen 2029.', refs: ['rtbf-800m'] },
  { date: '12 dec', title: 'Laatste voorstel, regering valt', text: 'Het laatste voorstel: € 10 miljard (€ 8,5 miljard besparingen + € 1,5 miljard ontvangsten). Vooruit én MR zeggen nee. De koning aanvaardt het ontslag.', refs: ['vrt-liveblog-ontslag', 'standaard-tabel', 'gva-tabel', 'rtbf-verantwoordelijkheid'] },
  { date: '14 dec', title: 'Nog 17 dagen tot 31 december', text: 'Vier partijen (N-VA, MR, CD&V en Les Engagés) zien een doorstart zitten. Vooruit wil garanties op index, zorg en een bijdrage van grote vermogens. De begroting 2027 is er nog niet.', refs: ['vrt-interview-rousseau', 'kamer-financiewet'] },
];

/* ---------- Vier concrete voorbeelden ---------- */
WA.CASES = [
  { title: 'Leerkracht', amount: 'tot −€ 220', sub: 'per jaar in 2030', text: 'Door de voorgestelde indexmaatregelen, volgens een berekening van Vooruit.', tag: 'claim', refs: ['vooruit-14dec'] },
  { title: 'Kankerpatiënt', amount: 'tot € 2.000', sub: 'extra eigen kosten', text: 'Door hogere eigen bijdragen en minder extra steun voor mensen met een laag inkomen, volgens Vooruit.', tag: 'claim', refs: ['vooruit-14dec', 'gva-tabel'] },
  { title: 'Huisarts', amount: '€ 4 → € 8', sub: 'eigen bijdrage per bezoek', text: 'Voor mensen met een laag inkomen gaat de eigen bijdrage van € 1 naar € 4. Minder mensen komen in aanmerking voor die extra steun.', tag: 'feit', refs: ['gva-tabel', 'standaard-tabel'] },
  { title: 'Miljonair met € 2,5 miljoen', amount: '€ 5.250', sub: 'per jaar onder Vooruits voorstel', text: 'Eerste € 1 miljoen vrijgesteld; 0,30% op de volgende € 1 miljoen en 0,45% op de rest. Enkel financieel vermogen: beleggingen, aandelen en spaargeld.', tag: 'claim', refs: ['vooruit-miljonairstaks'] },
];

/* ---------- Simulator: knoppen, presets en waarden ---------- */
WA.PARAMS_MAIN = [
  { key: 'D', label: 'Uitstel', unit: 'maanden', min: 0, max: 12, step: 1, fmt: 'mnd',
    help: 'Aantal maanden dat de maatregelen later ingaan dan 1 januari 2027.' },
  { key: 'p', label: 'Kans op sociaal akkoord', unit: '%', min: 20, max: 85, step: 1, fmt: 'pct',
    help: 'Hoe groot is de kans dat het sociale akkoord er komt?' },
  { key: 'S_total', label: 'Sociale bescherming', unit: '€ miljard/jaar', min: 0, max: 1.5, step: 0.05, fmt: 'bn',
    help: 'Minder besparing op index, zorg en pensioen.' },
  { key: 'R', label: 'Extra miljonairsbijdrage', unit: '€ miljard/jaar', min: 0, max: 1.5, step: 0.05, fmt: 'bn',
    help: 'Extra inkomsten van de top 1%. Het vroege akkoord haalde al € 1,14 miljard bij de sterkste schouders.' },
  { key: 'eps', label: 'Hoe zwaar weegt herverdeling?', unit: '', min: 0, max: 2, step: 0.1, fmt: 'eps',
    help: '0 = elke euro telt even zwaar. 2 = een euro bij een laag inkomen weegt veel zwaarder.' },
];

WA.PARAMS_ADV = [
  { key: 'MCPF', label: 'Kosten van extra belastingen', unit: '×', min: 1.2, max: 2.2, step: 0.05, fmt: 'dec2',
    help: 'Hoeveel kost € 1 extra belastingopbrengst de samenleving? Alleen relevant als er een tekort overblijft.' },
  { key: 'tau', label: 'Verstoring door miljonairsbijdrage', unit: 'per €', min: 0.10, max: 0.60, step: 0.01, fmt: 'dec2',
    help: 'Verlies per euro opbrengst door ontwijking en gedrag. Standaard 0,30.' },
  { key: 'careValue', label: 'Waarde van zorgbescherming', unit: '×', min: 1.0, max: 1.5, step: 0.01, fmt: 'dec2',
    help: 'Een euro zorgbescherming is meer waard dan een euro cash, onder meer door verzekering en gezondheidswinst.' },
  { key: 'cD', label: 'Kosten per maand uitstel', unit: '€ miljard/maand', min: 0.04, max: 0.25, step: 0.005, fmt: 'dec2',
    help: 'Rente, spread en onzekerheid per maand uitstel.' },
  { key: 'Lfail', label: 'Verlies bij mislukking', unit: '€ miljard', min: 0.5, max: 5.0, step: 0.1, fmt: 'bn',
    help: 'Verlies als het akkoord niet komt: verkiezingen, extra uitstel, hogere rente, mogelijk slechter beleid.' },
  { key: 'rs', label: 'Discontering', unit: '%', min: 1, max: 4, step: 0.5, fmt: 'pct1',
    help: 'Hoeveel minder wegen bedragen in de toekomst? Standaard 2% per jaar.' },
  { key: 'T', label: 'Periode', unit: 'jaar', min: 5, max: 15, step: 1, fmt: 'jaar',
    help: 'Over hoeveel jaar rekenen we?' },
];

WA.DEFAULTS = {
  D: 3, p: 55, S_total: 1.0, R: 1.0, eps: 1.0,
  MCPF: 1.5, tau: 0.30, careValue: 1.15, cD: 0.10, Lfail: 2.5, rs: 2, T: 10,
};

WA.PRESETS = {
  basis: {
    label: 'Basis', desc: '3 maanden uitstel, 55% kans, € 1 miljard bescherming en € 1 miljard extra bijdrage.',
    values: { D: 3, p: 55, S_total: 1.0, R: 1.0, eps: 1.0, MCPF: 1.5, tau: 0.30, careValue: 1.15, cD: 0.10, Lfail: 2.5, rs: 2, T: 10 },
  },
  snel: {
    label: 'Snel akkoord', desc: '2 maanden uitstel, 70% kans, ruime bescherming en een sterke herverdeling.',
    values: { D: 2, p: 70, S_total: 1.35, R: 1.2, eps: 1.5, MCPF: 1.4, tau: 0.25, careValue: 1.25, cD: 0.06, Lfail: 1.5, rs: 2, T: 10 },
  },
  extra04: {
    label: 'Alleen € 0,4 miljard extra', desc: 'Zelfde bescherming, maar de miljonairsbijdrage vervangt het bestaande pakket in plaats van het aan te vullen.',
    values: { D: 3, p: 55, S_total: 1.0, R: 0.4, eps: 1.0, MCPF: 1.5, tau: 0.30, careValue: 1.15, cD: 0.10, Lfail: 2.5, rs: 2, T: 10 },
  },
  verkiezingen: {
    label: 'Verkiezingen', desc: '9 maanden uitstel, 30% kans, mager akkoord en een groot verlies bij mislukking.',
    values: { D: 9, p: 30, S_total: 0.55, R: 0.4, eps: 0.5, MCPF: 1.7, tau: 0.40, careValue: 1.05, cD: 0.12, Lfail: 4.0, rs: 2, T: 10 },
  },
};

WA.FACTS = {
  households: 5_200_000,
  gdp2026: 663.3,
  meanIncome: 60_000,
};
