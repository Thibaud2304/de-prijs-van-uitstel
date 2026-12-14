/* ============================================================
   De prijs van uitstel — transparant welvaartsmodel
   Pure functies, geen DOM. Werkt in browser en Node.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WAModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CONFIG = {
    N_HH: 5_200_000,          // huishoudens (Statbel, 1 jan 2025: 5.199.324)
    GDP_2026: 663.3,           // € mrd (EC-najaarsprognose / Monitoringcomité)
    MEAN_HH_INCOME: 60_000,    // afgerond gemiddeld besteedbaar huishoudinkomen (kalibratie)
    S2027: 4.0,                // eerstejaars besparing in het vroege akkoord (€ mrd)
    S2028: 7.0,
    S2029: 10.0,
    GROUPS: [
      { key: 'D1',  label: 'D1',  share: 0.10, incShare: 0.042, profileIndex: 0.04, profileCare: 0.16, profilePension: 0.02 },
      { key: 'D2',  label: 'D2',  share: 0.10, incShare: 0.056, profileIndex: 0.05, profileCare: 0.15, profilePension: 0.04 },
      { key: 'D3',  label: 'D3',  share: 0.10, incShare: 0.066, profileIndex: 0.07, profileCare: 0.13, profilePension: 0.06 },
      { key: 'D4',  label: 'D4',  share: 0.10, incShare: 0.075, profileIndex: 0.08, profileCare: 0.11, profilePension: 0.08 },
      { key: 'D5',  label: 'D5',  share: 0.10, incShare: 0.084, profileIndex: 0.09, profileCare: 0.09, profilePension: 0.09 },
      { key: 'D6',  label: 'D6',  share: 0.10, incShare: 0.094, profileIndex: 0.10, profileCare: 0.08, profilePension: 0.11 },
      { key: 'D7',  label: 'D7',  share: 0.10, incShare: 0.105, profileIndex: 0.11, profileCare: 0.07, profilePension: 0.12 },
      { key: 'D8',  label: 'D8',  share: 0.10, incShare: 0.122, profileIndex: 0.12, profileCare: 0.06, profilePension: 0.13 },
      { key: 'D9',  label: 'D9',  share: 0.10, incShare: 0.150, profileIndex: 0.12, profileCare: 0.05, profilePension: 0.13 },
      { key: 'D10a', label: 'D10 (excl. top 1%)', short: 'D10*', share: 0.09, incShare: 0.146, profileIndex: 0.12, profileCare: 0.06, profilePension: 0.13 },
      { key: 'D10b', label: 'Top 1%', short: 'Top 1%', share: 0.01, incShare: 0.060, profileIndex: 0.10, profileCare: 0.04, profilePension: 0.09 },
    ],
  };

  // Standaardwaarden (centraal scenario). Alle bedragen in € mrd/jaar tenzij anders vermeld.
  const DEFAULTS = {
    D: 3,              // uitstelmaanden t.o.v. 1 jan 2027
    p: 0.55,           // kans op een sociaal akkoord
    S_index: 0.50,     // indexbescherming (€ mrd/jaar)
    S_care: 0.40,      // zorgbescherming (€ mrd/jaar)
    S_pension: 0.10,   // pensioenbescherming (€ mrd/jaar)
    R: 1.00,           // extra bijdrage grote vermogens (€ mrd/jaar)
    eps: 1.0,          // ongelijkheidsaversie (Atkinson/CRRA)
    MCPF: 1.5,         // marginale kosten van publieke middelen
    tau: 0.30,         // DWL per euro miljoenairsbijdrage
    careValue: 1.15,   // welvaartswaarde van 1 euro zorgbescherming (incl. verzekerings-/QALY-waarde)
    cD: 0.10,          // overige welvaartskost per uitstelmaand (rente, spread, investeringsonzekerheid)
    Lfail: 2.5,        // faalverlies bij mislukking (PV, € mrd)
    rs: 0.02,          // sociale disconteringsvoet
    T: 10,             // horizon in jaren
  };

  const PARAM_META = [
    { key: 'D', label: 'Uitstelmaanden', unit: 'maanden', min: 0, max: 18, step: 1, fmt: 'int', tier: 'kern', type: 'aanname',
      help: 'Aantal maanden dat de 2027-maatregelen later ingaan dan 1 januari 2027 (of dat het akkoord op zich laat wachten). 3 = maatregelen vanaf 1 april 2027.' },
    { key: 'p', label: 'Kans op sociaal akkoord', unit: '%', min: 0.20, max: 0.90, step: 0.01, fmt: 'pct', tier: 'kern', type: 'aanname',
      help: 'Subjectieve kans dat een sociaal akkoord (index, zorg, miljoenairsbijdrage) binnen de gekozen uitsteltermijn tot stand komt. Er bestaat geen gepubliceerde scenariopeiling.' },
    { key: 'S_index', label: 'Indexbescherming', unit: '€ mrd/jaar', min: 0, max: 1.2, step: 0.05, fmt: 'bn', tier: 'kern', type: 'aanname',
      help: 'Hoeveel koopkrachtbescherming het sociale akkoord terugdraait t.o.v. het vroege akkoord. Het politieke geschil over de index bedroeg €0,6–0,7 mrd; default €0,50 mrd.' },
    { key: 'S_care', label: 'Zorgbescherming', unit: '€ mrd/jaar', min: 0, max: 1.5, step: 0.05, fmt: 'bn', tier: 'kern', type: 'aanname',
      help: 'Minder zorgbesparingen / minder remgeld- en VT-verhogingen. Het vroege akkoord beoogde ruim €4 mrd zorgbesparingen; dit is het deel dat het sociale akkoord terugdraait.' },
    { key: 'S_pension', label: 'Pensioenbescherming', unit: '€ mrd/jaar', min: 0, max: 0.4, step: 0.05, fmt: 'bn', tier: 'kern', type: 'aanname',
      help: 'Deel van de pensioenmaatregel (6–12 maanden langer werken voor bijna-gepensioneerden) dat het sociale akkoord terugdraait. Het vroege akkoord mikte op ±€421 mln extra pensioenbesparing.' },
    { key: 'R', label: 'Extra miljoenairsbijdrage', unit: '€ mrd/jaar', min: 0, max: 1.5, step: 0.05, fmt: 'bn', tier: 'kern', type: 'aanname',
      help: 'Extra financiering t.o.v. het vroege akkoord (dat al €1,14 mrd bij de sterkste schouders haalde). Default €1,0 mrd veronderstelt een budgetneutrale verschuiving: €1 mrd minder besparing, €1 mrd meer bijdrage. Is de extra opbrengst maar €0,3–0,4 mrd, dan stijgt de break-evenkans sterk; probeer de preset “Alleen €0,4 mrd extra”.' },
    { key: 'eps', label: 'Ongelijkheidsaversie ε', unit: '', min: 0, max: 2.5, step: 0.05, fmt: 'dec1', tier: 'kern', type: 'normatief',
      help: '0 = puur efficiëntie (een euro telt overal gelijk); 1 = logaritmisch; hoger = sterker gewicht voor lagere inkomens. Dit is een normatieve keuze, geen feit.' },
    { key: 'MCPF', label: 'MCPF (marginale kosten publieke middelen)', unit: '×', min: 1.2, max: 2.2, step: 0.05, fmt: 'dec2', tier: 'geavanceerd', type: 'schatting',
      help: 'Maatschappelijke kost van €1 extra belastinginkomsten. Belgische arbeidsbelasting wordt op 1,5–2,0 geschat; voor een gemengd pakket gebruiken we 1,5. Alleen relevant bij een resterend tekort.' },
    { key: 'tau', label: 'DWL miljoenairsbijdrage', unit: 'per €', min: 0.10, max: 0.60, step: 0.01, fmt: 'dec2', tier: 'geavanceerd', type: 'schatting',
      help: 'Efficiëntieverlies per euro opbrengst van de vermogensbijdrage (ontwijking, gedrag, administratie). Literatuur: ruwweg 0,2–0,6 per euro; default 0,30.' },
    { key: 'careValue', label: 'Waarde van zorgbescherming', unit: '×', min: 1.0, max: 1.5, step: 0.01, fmt: 'dec2', tier: 'geavanceerd', type: 'normatief',
      help: 'Extra welvaartswaarde van €1 zorgbescherming bovenop de cash-transfer (verzekeringswaarde, gezondheidswinst, afnemend marginaal nut). Default 1,15×.' },
    { key: 'cD', label: 'Kosten per uitstelmaand', unit: '€ mrd/maand', min: 0.04, max: 0.25, step: 0.005, fmt: 'dec2', tier: 'geavanceerd', type: 'aanname',
      help: 'Overige maatschappelijke kost per maand uitstel: rente op extra schuld, spreadstijging en investeringsonzekerheid. Van Peteghem noemt €0,03 mrd/maand rente voor het volledige €10 mrd-pakket; wij rekenen breder.' },
    { key: 'Lfail', label: 'Faalverlies bij mislukking', unit: '€ mrd PV', min: 0.5, max: 5.0, step: 0.1, fmt: 'bn', tier: 'geavanceerd', type: 'aanname',
      help: 'Verwachte welvaartskost als het sociale akkoord niet komt (verkiezingen, 12–18 maanden extra uitstel, hogere spread, mogelijk slechter pakket).' },
    { key: 'rs', label: 'Sociale disconteringsvoet', unit: '%', min: 0.01, max: 0.04, step: 0.005, fmt: 'pct', tier: 'geavanceerd', type: 'normatief',
      help: 'Gebruikt om jaarlijkse stromen naar contante waarde te vertalen. Default 2% (FPB); band 1–4%.' },
    { key: 'T', label: 'Horizon', unit: 'jaar', min: 5, max: 15, step: 1, fmt: 'int', tier: 'geavanceerd', type: 'aanname',
      help: 'Aantal jaren waarover de sociale winst en kosten worden verdisconteerd (default 10 jaar).' },
  ];

  function annuity(r, T) {
    if (Math.abs(r) < 1e-9) return T;
    return (1 - Math.pow(1 + r, -T)) / r;
  }

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  function weights(eps, groups) {
    const gs = groups || CONFIG.GROUPS;
    const raw = gs.map(g => {
      const rel = g.incShare / g.share;
      return eps === 0 ? 1 : Math.pow(rel, -eps);
    });
    let norm = 0;
    gs.forEach((g, i) => { norm += g.share * raw[i]; });
    return raw.map(w => w / norm);
  }

  function lostSavings(D) {
    const m = Math.max(0, D);
    const y1 = CONFIG.S2027 * clamp(m, 0, 12) / 12;
    const y2 = CONFIG.S2028 * clamp(m - 12, 0, 12) / 12;
    const y3 = CONFIG.S2029 * clamp(m - 24, 0, 12) / 12;
    return y1 + y2 + y3;
  }

  function compute(input) {
    const x = Object.assign({}, DEFAULTS, input || {});
    const gs = CONFIG.GROUPS;
    const w = weights(x.eps, gs);
    const sum = arr => arr.reduce((a, b) => a + b, 0);

    // Gewogen profielfactoren
    let W_idx = 0, W_careRaw = 0, W_pens = 0, W_inc = 0;
    gs.forEach((g, i) => {
      W_idx += w[i] * g.profileIndex;
      W_careRaw += w[i] * g.profileCare;
      W_pens += w[i] * g.profilePension;
      W_inc += w[i] * g.incShare;
    });
    const W_care = W_careRaw * x.careValue;
    const W_top = w[w.length - 1];

    const S_total = x.S_index + x.S_care + x.S_pension;
    const G_gross = x.S_index * W_idx + x.S_care * W_care + x.S_pension * W_pens;
    const R_weighted = x.R * W_top;
    const gap = S_total - x.R;            // positief = resterend tekort
    const F_weighted = gap * W_inc;       // hoofdsom financiering, proportioneel over inkomen
    const G_raw = G_gross - R_weighted - F_weighted;

    const DWL_wealth = x.tau * x.R;
    const DWL_fin = (x.MCPF - 1) * gap;
    const DWL_total = DWL_wealth + DWL_fin;
    const G_net = G_raw - DWL_total;      // netto jaarlijkse welvaartswinst vóór uitstel
    const A_T = annuity(x.rs, x.T);
    const PV_policy = G_net * A_T;        // contante waarde 2027-2036, € mrd

    const L = lostSavings(x.D);
    const C_comp = (x.MCPF - 1) * L;      // DWL van compenserende sanering voor verloren besparingen
    const C_delay = x.cD * x.D + C_comp;  // totale vertragingskost (PV, € mrd)
    const C_interest = x.cD * x.D;        // overige vertragingskost (rente/spread/onzekerheid)

    const success = PV_policy - C_delay;  // waarde als sociaal akkoord lukt (t.o.v. vroeg akkoord)
    const failure = -x.Lfail;             // waarde als het mislukt
    const expected = x.p * success + (1 - x.p) * failure;

    const denom = PV_policy - C_delay + x.Lfail;
    let pstar = null;
    if (denom > 0) pstar = x.Lfail / denom;
    const alwaysLoses = PV_policy - C_delay <= 0;
    const neverLoses = pstar !== null && pstar <= 0;

    // Maximaal uitstel waarbij verwacht effect >= 0, bij huidige p
    let maxDelay = null;
    for (let d = 0; d <= 36; d += 0.5) {
      const Ld = lostSavings(d);
      const cd = x.cD * d + (x.MCPF - 1) * Ld;
      const expd = x.p * (PV_policy - cd) - (1 - x.p) * x.Lfail;
      if (expd >= 0) maxDelay = d;
    }

    // Benodigde netto jaarlijkse sociale winst G_net om break-even te draaien
    let G_req = null;
    if (x.p > 0) {
      const requiredPV = C_delay + ((1 - x.p) / x.p) * x.Lfail;
      G_req = requiredPV / A_T;
    }

    // Verdeling per groep (€ mrd/jaar, netto cash; som = 0)
    const groups = gs.map((g, i) => {
      const grossBenefit = x.S_index * g.profileIndex + x.S_care * g.profileCare + x.S_pension * g.profilePension;
      const payR = g.key === 'D10b' ? x.R : 0;
      const payFin = gap * g.incShare;
      const net = grossBenefit - payR - payFin;
      const hh = g.share * CONFIG.N_HH;
      const perHH = net * 1e9 / hh;
      const meanIncome = (g.incShare / g.share) * CONFIG.MEAN_HH_INCOME;
      const pctIncome = meanIncome > 0 ? (perHH / meanIncome) * 100 : 0;
      return {
        key: g.key, label: g.label, short: g.short || g.label,
        share: g.share, incShare: g.incShare, weight: w[i], hh,
        grossBenefit, payR, payFin, net, perHH, meanIncome, pctIncome,
        parts: {
          index: x.S_index * g.profileIndex,
          care: x.S_care * g.profileCare,
          pension: x.S_pension * g.profilePension,
          millionaire: -payR,
          financing: -payFin,
        },
      };
    });

    const top = groups[groups.length - 1];
    const nonTop = groups.slice(0, -1);
    const topNetPay = -top.net;
    const nonTopNetReceive = sum(nonTop.map(g => g.net));
    const medianGainPerHH = nonTop.length ? nonTop[Math.floor(nonTop.length / 2)].perHH : 0;

    const monthlyGap = x.D > 0 ? L / x.D : CONFIG.S2027 / 12;
    const monthlyWelfare = x.D > 0 ? C_delay / x.D : (x.cD + (x.MCPF - 1) * CONFIG.S2027 / 12);
    const dailyWelfare = monthlyWelfare / 30.4;

    return {
      input: x,
      weights: w,
      W_idx, W_care, W_pens, W_top, W_inc,
      S_total, gap,
      G_gross, R_weighted, F_weighted, G_raw,
      DWL_wealth, DWL_fin, DWL_total, G_net,
      A_T, PV_policy,
      L, C_comp, C_delay, C_interest,
      success, failure, expected,
      pstar, alwaysLoses, neverLoses,
      maxDelay, G_req,
      groups, top, topNetPay, nonTopNetReceive, medianGainPerHH,
      monthlyGap, monthlyWelfare, dailyWelfare,
      // gemaksvelden voor weergave
      perHHAnnualEq: expected / A_T * 1e9 / CONFIG.N_HH,
      pctGDPAnnualEq: (expected / A_T) / CONFIG.GDP_2026 * 100,
      expectedAnnualEq: expected / A_T,
    };
  }

  // ---------- Monte Carlo ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function triangular(rand, a, b, c) {
    if (b <= a) return a;
    if (c <= a || c >= b) c = (a + b) / 2;
    const u = rand();
    if (u < (c - a) / (b - a)) return a + Math.sqrt(u * (b - a) * (c - a));
    return b - Math.sqrt((1 - u) * (b - a) * (b - c));
  }

  function monteCarlo(input, draws = 4000, seed = 20261214) {
    const base = Object.assign({}, DEFAULTS, input || {});
    const rand = mulberry32(seed);
    const values = [];
    for (let i = 0; i < draws; i++) {
      const D = triangular(rand, Math.max(0, base.D - 3), Math.max(base.D + 6, 12), base.D);
      const p = triangular(rand, Math.max(0.15, base.p - 0.20), Math.min(0.90, base.p + 0.20), base.p);
      const Lfail = triangular(rand, Math.max(0.3, base.Lfail * 0.6), base.Lfail * 1.6, base.Lfail);
      const cD = triangular(rand, Math.max(0.02, base.cD * 0.6), base.cD * 1.6, base.cD);
      const sMult = triangular(rand, 0.80, 1.25, 1.0);
      const rMult = triangular(rand, 0.85, 1.15, 1.0);
      const MCPF = triangular(rand, 1.25, 1.85, base.MCPF);
      const tau = triangular(rand, 0.15, 0.55, base.tau);
      const x = Object.assign({}, base, {
        D, p, Lfail, cD, MCPF, tau,
        S_index: base.S_index * sMult,
        S_care: base.S_care * sMult,
        S_pension: base.S_pension * sMult,
        R: base.R * rMult,
      });
      values.push(compute(x).expected);
    }
    values.sort((a, b) => a - b);
    const q = qq => values[Math.min(values.length - 1, Math.max(0, Math.floor(qq * (values.length - 1))))];
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const probPositive = values.filter(v => v > 0).length / values.length;
    const probLoss1 = values.filter(v => v < -1).length / values.length;
    const lo = q(0.02), hi = q(0.98);
    const bins = 28;
    const width = (hi - lo) / bins || 1;
    const counts = new Array(bins).fill(0);
    values.forEach(v => {
      let idx = Math.floor((v - lo) / width);
      if (idx < 0) idx = 0; if (idx >= bins) idx = bins - 1;
      counts[idx]++;
    });
    const centers = counts.map((_, i) => lo + (i + 0.5) * width);
    return {
      draws, values, mean, q05: q(0.05), q50: q(0.50), q95: q(0.95),
      q02: lo, q98: hi, probPositive, probLoss1,
      min: values[0], max: values[values.length - 1],
      histogram: { bins: counts, centers, width },
    };
  }

  // ---------- Gevoeligheidsanalyse (one-at-a-time) ----------
  function sensitivity(input) {
    const base = Object.assign({}, DEFAULTS, input || {});
    const baseVal = compute(base).expected;
    const tests = [
      { key: 'D', label: 'Uitstelmaanden', low: Math.max(0, base.D - 3), high: Math.min(18, base.D + 4) },
      { key: 'p', label: 'Kans op akkoord', low: Math.max(0.2, base.p - 0.2), high: Math.min(0.9, base.p + 0.2) },
      { key: 'Lfail', label: 'Faalverlies', low: Math.max(0.5, base.Lfail * 0.6), high: base.Lfail * 1.6 },
      { key: 'cD', label: 'Kosten per maand', low: Math.max(0.04, base.cD * 0.6), high: base.cD * 1.6 },
      { key: 'eps', label: 'Ongelijkheidsaversie ε', low: Math.max(0, base.eps - 0.5), high: Math.min(2.5, base.eps + 0.5) },
      { key: 'S_mult', label: 'Sociale bescherming ±25%', low: 0.75, high: 1.25 },
      { key: 'R', label: 'Miljoenairsbijdrage ±25%', low: base.R * 0.75, high: base.R * 1.25 },
      { key: 'MCPF', label: 'MCPF', low: Math.max(1.2, base.MCPF - 0.3), high: Math.min(2.2, base.MCPF + 0.3) },
      { key: 'tau', label: 'DWL vermogensbelasting', low: Math.max(0.1, base.tau - 0.15), high: Math.min(0.6, base.tau + 0.15) },
      { key: 'rs', label: 'Disconteringsvoet', low: Math.max(0.01, base.rs - 0.01), high: Math.min(0.04, base.rs + 0.01) },
    ];
    const rows = tests.map(t => {
      let loInput = Object.assign({}, base), hiInput = Object.assign({}, base);
      if (t.key === 'S_mult') {
        loInput.S_index = base.S_index * t.low; loInput.S_care = base.S_care * t.low; loInput.S_pension = base.S_pension * t.low;
        hiInput.S_index = base.S_index * t.high; hiInput.S_care = base.S_care * t.high; hiInput.S_pension = base.S_pension * t.high;
      } else if (t.key === 'R') {
        loInput.R = t.low; hiInput.R = t.high;
      } else {
        loInput[t.key] = t.low; hiInput[t.key] = t.high;
      }
      const lo = compute(loInput).expected;
      const hi = compute(hiInput).expected;
      return { label: t.label, low: lo, high: hi, base: baseVal, swing: Math.abs(hi - lo), loVal: t.low, hiVal: t.high };
    }).sort((a, b) => b.swing - a.swing);
    return { base: baseVal, rows };
  }

  // Hulpfuncties voor formatteren
  function fmtEURbn(v, digits = 1, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€\u00a0' + Math.abs(v).toFixed(digits).replace('.', ',') + '\u00a0mrd';
  }
  function fmtEUR(v, digits = 0, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    const abs = Math.abs(v);
    const s = abs.toLocaleString('nl-BE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return sign + '€\u00a0' + s;
  }
  function fmtPct(v, digits = 0, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : '';
    return sign + Math.abs(v).toFixed(digits).replace('.', ',') + '%';
  }

  return {
    CONFIG, DEFAULTS, PARAM_META,
    compute, lostSavings, weights, annuity,
    monteCarlo, sensitivity,
    fmtEURbn, fmtEUR, fmtPct,
  };
});
