/* ============================================================
   De prijs van uitstel — UI, grafieken & interactie
   ============================================================ */
(function () {
  'use strict';

  const M = window.WAModel;
  const WA = window.WA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  // ---------- Kleuren & constanten ----------
  const C = {
    green: '#23695b', greenDark: '#154a40', greenLight: '#3a8a78',
    amber: '#d99432', amberLight: '#efb860', amberSoft: '#f6e6c9',
    coral: '#b64c38', coralLight: '#d36a53', blue: '#3d6d8c', teal: '#2d7d73', purple: '#67578a',
    ink: '#12241f', ink2: '#30433d', muted: '#65736d', paper: '#f4f1e9', surface: '#fffdf8',
    line: 'rgba(18,36,31,0.13)', grid: 'rgba(18,36,31,0.075)',
  };

  // ---------- Bronnen & citaties ----------
  const sourceMap = {};
  WA.SOURCES.forEach((s, i) => { s.num = i + 1; sourceMap[s.key] = s; });
  const typeClass = t => ({ feit: 'badge-feit', claim: 'badge-claim', analyse: 'badge-analyse', data: 'badge-data', methode: 'badge-methode' }[t] || 'badge-analyse');
  const typeLabel = t => ({ feit: 'feit', claim: 'claim', analyse: 'analyse', data: 'data', methode: 'methode' }[t] || t);
  const paramTypeClass = t => ({ normatief: 'badge-normatief', aanname: 'badge-aanname', schatting: 'badge-data', feit: 'badge-feit' }[t] || 'badge-analyse');

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function citeHTML(refs) {
    if (!refs) return '';
    const arr = Array.isArray(refs) ? refs : String(refs).split(',').map(s => s.trim());
    return arr.filter(k => sourceMap[k]).map(k => {
      const s = sourceMap[k];
      return `<a class="cite" href="#bron-${esc(k)}" title="${esc(s.outlet)} · ${esc(s.title)}">${s.num}</a>`;
    }).join('');
  }
  function fillCitations(root) {
    $$('[data-src]', root || document).forEach(el => {
      el.innerHTML = citeHTML(el.getAttribute('data-src'));
      el.removeAttribute('data-src');
    });
  }

  function fmtPctVal(v, digits = 0, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : '';
    return sign + Math.abs(v * 100).toFixed(digits).replace('.', ',') + '%';
  }
  function fmtBillion(v, digits = 1, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.abs(v).toFixed(digits).replace('.', ',') + ' mrd';
  }
  function fmtMillion(v, digits = 0, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.round(Math.abs(v)).toLocaleString('nl-BE') + ' mln';
  }
  function fmtEuroInt(v, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.round(Math.abs(v)).toLocaleString('nl-BE');
  }
  function fmtEuro1(v, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.abs(v).toLocaleString('nl-BE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  function signClass(v) { return v > 0.0001 ? 'pos' : v < -0.0001 ? 'neg' : ''; }

  // ============================================================
  // 1. Statische content renderen
  // ============================================================
  function renderTimeline() {
    const el = $('#timeline');
    if (!el) return;
    el.innerHTML = WA.TIMELINE.map((ev, i) => `
      <li class="${i === WA.TIMELINE.length - 2 ? 'is-now' : ''}">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="tl-head">
          <span class="tl-date">${esc(ev.date)}</span>
          <span class="tl-tag">${esc(ev.tag)}</span>
        </div>
        <h3 class="tl-title">${esc(ev.title)}</h3>
        <p class="tl-text">${esc(ev.text)} ${citeHTML(ev.refs)}</p>
      </li>`).join('');
  }

  function renderMeasures() {
    const el = $('#measuresTable');
    if (!el) return;
    el.innerHTML = `
      <div class="mt-row mt-head" role="row">
        <div role="columnheader">Onderwerp</div>
        <div role="columnheader">Laatste tabel (11–12 dec.)</div>
        <div role="columnheader">Sociaal alternatief (Vooruit)</div>
      </div>` +
      WA.TABLE.map(row => `
        <div class="mt-row" role="row">
          <div class="mt-topic" role="rowheader"><span class="mt-topic-name">${esc(row.topic)}</span> <span class="badge ${typeClass(row.type)}">${typeLabel(row.type)}</span> <span class="cites">${citeHTML(row.refs)}</span></div>
          <div class="mt-final" role="cell">${row.final}</div>
          <div class="mt-social" role="cell">${row.social}</div>
        </div>`).join('');
  }

  function renderCases() {
    const el = $('#casesGrid');
    if (!el) return;
    el.innerHTML = WA.CASES.map(c => `
      <article class="case-card ${c.tag === 'feit' ? 'is-feit' : ''}">
        <div class="case-top"><span class="case-title">${esc(c.title)}</span><span class="badge ${typeClass(c.tag)}">${typeLabel(c.tag)}</span></div>
        <div class="case-amount">${c.amount}</div>
        <div class="case-sub">${c.sub}</div>
        <p class="case-text">${c.text} ${citeHTML(c.refs)}</p>
      </article>`).join('');
  }

  function renderModelSteps() {
    const el = $('#modelSteps');
    if (!el) return;
    const cards = [
      { n: '01', title: 'Twee paden, één nulmeting', text: 'We vergelijken een vroeg akkoord (A) met wachten op een hypothetisch sociaal akkoord (B), en met mislukking (C). Alles is een verschil ten opzichte van A: de welvaartseffecten van het sociale akkoord, de kosten van uitstel en het faalrisico.' },
      { n: '02', title: 'Verdeling weegt mee', text: 'Een euro bij een laag inkomen kan zwaarder wegen dan bij een hoog inkomen. De mate daarvan — ε — is een normatieve keuze. Bij ε = 0 telt alleen efficiëntie; bij ε = 1 of hoger krijgt herverdeling een groter gewicht. De verdeling over 11 inkomensgroepen wordt expliciet doorgerekend.' },
      { n: '03', title: 'Efficiëntie & financiering', text: 'De miljoenairsbijdrage verstoort gedrag: τ per euro opbrengst. Een resterend tekort tussen sociale bescherming en bijdrage wordt later gefinancierd; de distortiekost is (MCPF − 1) per euro. Is het pakket budgetneutraal, dan valt die post weg.' },
      { n: '04', title: 'Uitstel & faalrisico', text: 'Uitstel kost rente, spread en onzekerheid (c_D per maand) en een deel van de eerstejaarsbesparing. Die extra sanering kost (MCPF − 1) per euro. Mislukt het akkoord, dan geldt L_fail: verkiezingen, extra maanden, hogere spread, mogelijk slechter pakket.' },
    ];
    el.innerHTML = cards.map((c, i) => `
      <article class="model-step reveal">
        <div class="ms-top"><span class="ms-num">${c.n}</span></div>
        <h3 class="ms-title">${esc(c.title)}</h3>
        <p>${esc(c.text)}</p>
        ${i === 2 ? `<div class="formula">E = τ·R + (MCPF−1)·(S−R)\nG_net = G_bruto − E</div>` : ''}
        ${i === 3 ? `<div class="formula">C_D = c_D·d + (MCPF−1)·L(d)\nE[ΔW] = p·(PV − C_D) − (1−p)·L_fail</div>` : ''}
      </article>`).join('');
  }

  function renderMethodSteps() {
    const el = $('#methodSteps');
    if (!el) return;
    el.innerHTML = WA.METHOD.steps.map(s => `
      <article class="method-step reveal">
        <span class="msn">${s.n}</span>
        <div>
          <h4>${esc(s.title)}</h4>
          <p>${esc(s.text)}</p>
          <div class="formula">${esc(s.formula)}</div>
        </div>
      </article>`).join('');
  }

  function renderCaveats() {
    const el = $('#caveatsGrid');
    if (!el) return;
    el.innerHTML = WA.METHOD.caveats.map(c => `
      <article class="caveat reveal">
        <h4>${esc(c.title)}</h4>
        <p>${esc(c.text)}</p>
      </article>`).join('');
  }

  function renderDefinitions() {
    const el = $('#glossaryBody');
    if (!el) return;
    el.innerHTML = WA.METHOD.definitions.map(d => `<tr><td>${esc(d.term)}</td><td>${esc(d.def)}</td></tr>`).join('');
  }

  // ============================================================
  // 2. Bronnen
  // ============================================================
  let activeSourceGroup = 'Alle';
  function renderSourceFilters() {
    const el = $('#sourceFilters');
    if (!el) return;
    const groups = ['Alle', ...Array.from(new Set(WA.SOURCES.map(s => s.group)))];
    el.innerHTML = groups.map(g => `<button type="button" class="source-filter ${g === activeSourceGroup ? 'active' : ''}" data-group="${esc(g)}">${esc(g)}</button>`).join('');
    $$('.source-filter', el).forEach(btn => btn.addEventListener('click', () => {
      activeSourceGroup = btn.getAttribute('data-group');
      renderSourceFilters();
      renderSources();
    }));
  }
  function renderSources() {
    const el = $('#sourcesList');
    if (!el) return;
    const list = WA.SOURCES.filter(s => activeSourceGroup === 'Alle' || s.group === activeSourceGroup);
    const groups = Array.from(new Set(list.map(s => s.group)));
    let html = '';
    groups.forEach(g => {
      const items = list.filter(s => s.group === g);
      html += `<div class="source-group"><h3>${esc(g)}</h3><span>${items.length} bronnen</span></div>`;
      items.forEach(s => {
        html += `<article class="source-card" id="bron-${esc(s.key)}">
          <span class="source-num">${s.num}</span>
          <div class="source-body">
            <p class="source-title"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></p>
            <div class="source-meta"><span class="src-outlet">${esc(s.outlet)}</span><span>·</span><span>${esc(s.date)}</span><span>·</span><span class="badge ${typeClass(s.type)}">${typeLabel(s.type)}</span></div>
            ${s.note ? `<p class="source-note">${esc(s.note)}</p>` : ''}
          </div>
        </article>`;
      });
    });
    el.innerHTML = html;
    const count = $('#sourceCount');
    if (count) count.textContent = `${list.length} van ${WA.SOURCES.length} bronnen · klik titel voor de originele bron`;
  }

  // ============================================================
  // 3. Params & controls
  // ============================================================
  function fmtParam(meta, v) {
    switch (meta.fmt) {
      case 'int': return `${v}${meta.unit === 'jaar' ? ' jaar' : meta.unit === 'maanden' ? ' mnd' : ''}`;
      case 'pct': return meta.key === 'rs' ? `${(v * 100).toFixed(1).replace('.', ',')}%` : `${Math.round(v * 100)}%`;
      case 'bn': return `€ ${Number(v).toFixed(2).replace('.', ',')} mrd`;
      case 'dec1': return Number(v).toFixed(1).replace('.', ',');
      case 'dec2': return Number(v).toFixed(2).replace('.', ',');
      default: return String(v);
    }
  }
  function fmtRange(meta) {
    return `${fmtParam(meta, meta.min)} – ${fmtParam(meta, meta.max)}`;
  }

  const CONTROL_GROUPS = [
    { key: 'delay', title: 'Uitstel & politiek', keys: ['D', 'p', 'cD', 'Lfail'] },
    { key: 'social', title: 'Sociaal akkoord', keys: ['S_index', 'S_care', 'S_pension', 'R', 'eps'] },
    { key: 'advanced', title: 'Fijnafstelling & normatieve keuzes', keys: ['MCPF', 'tau', 'careValue', 'rs', 'T'], advanced: true },
  ];

  let state = Object.assign({}, M.DEFAULTS);
  let activePreset = 'basis';

  function metaByKey(key) { return M.PARAM_META.find(p => p.key === key); }

  function renderControls() {
    const el = $('#controls');
    if (!el) return;
    const makeRow = key => {
      const meta = metaByKey(key);
      const val = state[key];
      const pct = meta.max > meta.min ? ((val - meta.min) / (meta.max - meta.min)) * 100 : 0;
      return `<div class="ctrl-row" data-row="${key}">
        <div class="ctrl-label">
          <label for="ctrl-${key}">${esc(meta.label)}<span class="ctrl-type badge ${paramTypeClass(meta.type)}">${meta.type}</span></label>
          <span class="ctrl-val" id="val-${key}">${fmtParam(meta, val)}</span>
        </div>
        <input type="range" id="ctrl-${key}" data-key="${key}" min="${meta.min}" max="${meta.max}" step="${meta.step}" value="${val}" style="--pct:${pct}%" aria-describedby="help-${key}">
        <p class="ctrl-help" id="help-${key}">${esc(meta.help)}</p>
      </div>`;
    };
    el.innerHTML = CONTROL_GROUPS.map(g => {
      const rows = g.keys.map(makeRow).join('');
      if (g.advanced) {
        return `<div class="ctrl-group"><details class="advanced-toggle">
          <summary>${esc(g.title)}</summary>
          <div style="margin-top:8px">${rows}</div>
        </details></div>`;
      }
      return `<div class="ctrl-group"><div class="ctrl-group-title">${esc(g.title)}</div>${rows}</div>`;
    }).join('');
    $$('input[type="range"]', el).forEach(inp => {
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-key');
        const meta = metaByKey(key);
        state[key] = parseFloat(inp.value);
        activePreset = null;
        updatePresetButtons();
        updateSliderFill(inp, meta);
        const label = $(`#val-${key}`);
        if (label) label.textContent = fmtParam(meta, state[key]);
        scheduleRefresh();
      });
    });
  }
  function updateSliderFill(inp, meta) {
    const pct = meta.max > meta.min ? ((parseFloat(inp.value) - meta.min) / (meta.max - meta.min)) * 100 : 0;
    inp.style.setProperty('--pct', pct + '%');
  }
  function syncControlsFromState() {
    M.PARAM_META.forEach(meta => {
      const inp = $(`#ctrl-${meta.key}`);
      if (inp) {
        inp.value = state[meta.key];
        updateSliderFill(inp, meta);
        const label = $(`#val-${meta.key}`);
        if (label) label.textContent = fmtParam(meta, state[meta.key]);
      }
    });
  }
  function updatePresetButtons() {
    $$('.preset-btn').forEach(btn => {
      const is = btn.getAttribute('data-preset') === activePreset;
      btn.classList.toggle('active', is);
      btn.setAttribute('aria-pressed', is ? 'true' : 'false');
    });
  }
  function renderPresets() {
    const el = $('#presets');
    if (!el) return;
    el.innerHTML = Object.entries(WA.PRESETS).map(([key, p]) =>
      `<button type="button" class="preset-btn ${key === activePreset ? 'active' : ''}" data-preset="${key}" title="${esc(p.desc)}" aria-pressed="${key === activePreset}">${esc(p.label)}</button>`
    ).join('') + `<button type="button" class="preset-btn" data-preset="reset" title="Herstel de basiswaarden">↺</button>`;
    $$('.preset-btn', el).forEach(btn => btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (key === 'reset') { applyState(M.DEFAULTS, 'basis'); return; }
      const preset = WA.PRESETS[key];
      if (!preset) return;
      applyState(preset.values, key);
    }));
  }
  function applyState(values, presetKey) {
    state = Object.assign({}, M.DEFAULTS, values);
    activePreset = presetKey || null;
    syncControlsFromState();
    updatePresetButtons();
    refresh(true);
  }

  // ============================================================
  // 4. Params-tabellen
  // ============================================================
  const FIXED_ROWS = [
    ['Huishoudens', '5.199.324 (afgerond 5,20 mln)', 'Statbel, 1 januari 2025. Gebruikt voor alle omrekeningen per huishouden.'],
    ['Bbp 2026', '€ 663,3 mrd', 'EC-najaarsprognose / Monitoringcomité. Gebruikt voor % bbp.'],
    ['Besteedbaar huishoudinkomen', '±€ 60.000 / jaar (gemiddeld)', 'Kalibratie op mediaan equivalent inkomen € 31.299 (Statbel 2025) en Gini 24,6 (EU-SILC). Ruwweg; enkel gebruikt voor de %-weergave in de verdelingsgrafiek.'],
    ['Aantal inkomensgroepen', '11 (D1–D9, D10 excl. top 1%, top 1%)', 'Presentatievereenvoudiging; de top 1% is apart omdat de miljoenairsbijdrage daar volledig terechtkomt.'],
    ['Inkomensaandelen (D1 … top 1%)', '4,2 · 5,6 · 6,6 · 7,5 · 8,4 · 9,4 · 10,5 · 12,2 · 15,0 · 14,6 · 6,0 %', 'Gekalibreerde verdeling met Gini ±0,255; top 10% ±20,6%, top 1% ±6,0% besteedbaar inkomen. Presentatievereenvoudiging; geen officiële decile-reeks.'],
    ['Eerstejaarsbesparing (2027)', '€ 4,0 mrd', 'Vroeg akkoord; politieke onderhandelingen oktober–december 2026 en Monitoringcomité. De inspanning loopt op tot € 8,5 mrd besparingen in 2029 (+ € 1,5 mrd ontvangsten = € 10 mrd).'],
    ['Besparing 2028 / 2029', '€ 7,0 / € 10,0 mrd', 'Gefaseerd pad: 40% / 70% / 100% van de € 10 mrd tegen 2029. Verloren besparingen bij uitstel worden pro rata over de jaren verdeeld.'],
    ['Profielen index / zorg / pensioen', 'breed / progressief / midden', 'Index: breed over werknemers, ambtenaren en uitkeringstrekkers; zorg: sterker bij lagere inkomens en patiënten; pensioen: midden- en hogere inkomens. Aanname; geen officiële verdelingstoets.'],
    ['Overige profielen & wegingen', 'zie instelbare parameters', 'De waarde van zorg (1,15×), de MCPF (1,50), de DWL (0,30), de disconteringsvoet (2%) en de horizon (10 jaar) zijn instelbaar; ze staan in de tabel hierboven met hun onderbouwing.'],
  ];
  function renderFixedTable() {
    const tbody = $('#fixedTable tbody');
    if (!tbody) return;
    tbody.innerHTML = FIXED_ROWS.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="src-note">${esc(r[2])}</td></tr>`).join('');
  }
  function renderParamTable(r) {
    const tbody = $('#paramTable tbody');
    if (!tbody) return;
    tbody.innerHTML = M.PARAM_META.map(meta => {
      const v = state[meta.key];
      const type = meta.type;
      const cls = type === 'normatief' ? 'badge-normatief' : type === 'aanname' ? 'badge-aanname' : type === 'schatting' ? 'badge-data' : type === 'feit' ? 'badge-feit' : 'badge-claim';
      return `<tr>
        <td>${esc(meta.label)}</td>
        <td class="now-val">${fmtParam(meta, v)}</td>
        <td class="range-val">${esc(fmtRange(meta))}</td>
        <td><span class="badge ${cls}">${esc(type)}</span></td>
        <td class="src-note">${esc(meta.help)}</td>
      </tr>`;
    }).join('');
  }

  // ============================================================
  // 5. Chart.js setup
  // ============================================================
  if (window.Chart) {
    Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    Chart.defaults.font.size = 11;
    Chart.defaults.color = C.muted;
    Chart.defaults.borderColor = C.grid;
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = '#12241f';
    Chart.defaults.plugins.tooltip.titleColor = '#fffdf6';
    Chart.defaults.plugins.tooltip.bodyColor = '#f2eee3';
    Chart.defaults.plugins.tooltip.footerColor = 'rgba(242,238,227,0.7)';
    Chart.defaults.plugins.tooltip.padding = 11;
    Chart.defaults.plugins.tooltip.cornerRadius = 9;
    Chart.defaults.plugins.tooltip.boxPadding = 4;
    Chart.defaults.plugins.tooltip.titleFont = { family: "'Inter', sans-serif", size: 11, weight: '600' };
    Chart.defaults.plugins.tooltip.bodyFont = { family: "'Inter', sans-serif", size: 11 };
    Chart.defaults.plugins.tooltip.footerFont = { family: "'Inter', sans-serif", size: 10 };
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.animation.duration = 550;
    Chart.defaults.animation.easing = 'easeOutQuart';
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Chart.defaults.animation = false;
    }
  }

  // Custom plugin: vertical/horizontal markers
  const markerPlugin = {
    id: 'chartMarkers',
    afterDatasetsDraw(chart) {
      const cfg = chart.options.plugins && chart.options.plugins.chartMarkers;
      if (!cfg) return;
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales) return;
      ctx.save();
      (cfg.bands || []).forEach(b => {
        if (!scales.x || !isFinite(b.from) || !isFinite(b.to)) return;
        const x1 = scales.x.getPixelForValue(b.from);
        const x2 = scales.x.getPixelForValue(b.to);
        ctx.save();
        ctx.fillStyle = b.color || 'rgba(18,36,31,0.07)';
        ctx.fillRect(Math.min(x1, x2), chartArea.top, Math.abs(x2 - x1), chartArea.bottom - chartArea.top);
        ctx.restore();
      });
      const drawV = (m) => {
        if (!scales.x || !isFinite(m.value)) return;
        const x = scales.x.getPixelForValue(m.value);
        if (x < chartArea.left - 1 || x > chartArea.right + 1) return;
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash(m.dash || [4, 4]);
        ctx.strokeStyle = m.color || C.amber;
        ctx.lineWidth = m.width || 1.2;
        ctx.moveTo(x, chartArea.top + (m.top || 0));
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        if (m.label) {
          ctx.font = `600 9.5px 'Inter', sans-serif`;
          const tw = ctx.measureText(m.label).width;
          let lx = x + 6;
          if (lx + tw + 10 > chartArea.right) lx = x - tw - 12;
          ctx.fillStyle = m.color || C.amber;
          ctx.fillText(m.label, lx, chartArea.top + 12 + (m.labelOffset || 0));
        }
        if (m.dot) {
          const y = m.dotY != null && scales.y ? scales.y.getPixelForValue(m.dotY) : chartArea.top;
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = m.color || C.amber; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = '#fffdf8'; ctx.stroke();
        }
        ctx.restore();
      };
      const drawH = (m) => {
        if (!scales.y) return;
        const y = scales.y.getPixelForValue(m.value);
        if (y < chartArea.top - 1 || y > chartArea.bottom + 1) return;
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash(m.dash || [4, 4]);
        ctx.strokeStyle = m.color || 'rgba(18,36,31,0.3)';
        ctx.lineWidth = m.width || 1;
        ctx.moveTo(chartArea.left, y);
        ctx.lineTo(chartArea.right, y);
        ctx.stroke();
        ctx.restore();
      };
      (cfg.vertical || []).forEach(drawV);
      (cfg.horizontal || []).forEach(drawH);
      ctx.restore();
    },
  };

  // Custom plugin: bar value labels
  const barLabelPlugin = {
    id: 'barLabels',
    afterDatasetsDraw(chart) {
      const formatFn = chart.$barLabelFormat;
      if (!formatFn) return;
      const { ctx, chartArea, scales } = chart;
      const horizontal = chart.options.indexAxis === 'y';
      ctx.save();
      ctx.font = `600 10px 'Inter', sans-serif`;
      ctx.textBaseline = 'middle';
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((el, i) => {
          const raw = ds.data[i];
          if (raw == null) return;
          let value;
          if (Array.isArray(raw)) value = raw[1] - raw[0]; // floating bar length
          else if (raw && typeof raw === 'object') value = raw.y != null ? raw.y : raw.x;
          else value = Number(raw);
          if (chart.$signed && chart.$signed[i] != null) value = chart.$signed[i];
          if (Math.abs(value) < 0.005) return;
          const txt = formatFn(value, i, raw);
          if (!txt) return;
          ctx.fillStyle = chart.$barLabelColor || C.ink2;
          if (horizontal) {
            const rect = el.getProps(['x', 'y', 'base', 'width', 'height'], true);
            const x = value >= 0 ? rect.x + 5 : rect.x - 5;
            const w = ctx.measureText(txt).width;
            const lx = value >= 0 ? Math.min(x, chartArea.right + 2) : Math.max(x - w, chartArea.left - 2 - w);
            if (lx + w > chartArea.right + 6 || lx < chartArea.left - 70) return;
            ctx.textAlign = 'left';
            ctx.fillText(txt, lx, rect.y);
          } else {
            const rect = el.getProps(['x', 'y', 'base', 'width', 'height'], true);
            ctx.textAlign = 'center';
            const ly = value >= 0 ? Math.max(rect.y - 7, chartArea.top + 8) : Math.min(rect.y + 14, chartArea.bottom - 8);
            if (rect.height < 8) return;
            ctx.fillText(txt, rect.x, ly);
          }
        });
      });
      ctx.restore();
    },
  };
  if (window.Chart) Chart.register(markerPlugin, barLabelPlugin);

  const charts = {};

  // ---------- helpers ----------
  function chartDataArraysForDelay(r) {
    const xs = []; for (let d = 0; d <= 18; d += 0.5) xs.push(d);
    return xs;
  }
  function expectedAt(D, r, p) {
    const Ld = M.lostSavings(D);
    const cd = r.input.cD * D + (r.input.MCPF - 1) * Ld;
    return p * (r.PV_policy - cd) - (1 - p) * r.input.Lfail;
  }
  function baseChartOptions(extra) {
    return Object.assign({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label || ''}: ${fmtBillion(ctx.parsed.y ?? ctx.parsed.x, 2, true)}`,
          },
        },
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 } } },
        y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, padding: 6 } },
      },
    }, extra || {});
  }
  function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); charts[id] = null; }
  }

  // ============================================================
  // 6. Charts creatie
  // ============================================================
  function initStaticCharts() {
    // Donut: samenstelling laatste tabel
    const donutEl = $('#donutChart');
    if (donutEl && window.Chart) {
      const segs = [
        { label: 'Zorg', value: 4.25, color: C.teal, note: 'ruim €4 mrd; incl. ±€1,5 mrd efficiëntiewinst' },
        { label: 'Index & loonnorm', value: 0.84, color: C.green, note: '€529 mln index + €314 mln loonnorm' },
        { label: 'Pensioenen', value: 0.42, color: C.blue, note: 'o.a. hoogste pensioenen' },
        { label: 'Migratie & asiel', value: 0.58, color: '#7d9b8f', note: 'uitvoering eerder beleid' },
        { label: 'Overige besparingen', value: 2.41, color: '#c7bfae', note: 'saldo na bekende blokken' },
        { label: 'Nieuwe ontvangsten', value: 1.50, color: C.amber, note: 'o.a. €1,14 mrd sterkste schouders' },
      ];
      charts.donut = new Chart(donutEl, {
        type: 'doughnut',
        data: {
          labels: segs.map(s => s.label),
          datasets: [{ data: segs.map(s => s.value), backgroundColor: segs.map(s => s.color), borderColor: '#fffdf8', borderWidth: 2, hoverOffset: 6 }],
        },
        options: {
          cutout: '68%', responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => items[0].label,
                label: (ctx) => `${fmtBillion(ctx.parsed, 2)} (${(ctx.parsed / 10 * 100).toFixed(1).replace('.', ',')}% van €10 mrd)`,
                afterLabel: (ctx) => segs[ctx.dataIndex].note,
              },
            },
          },
        },
      });
      const legend = $('#donutLegend');
      if (legend) legend.innerHTML = segs.map(s => `<div class="donut-legend-item"><span class="dl-label"><span class="swatch" style="background:${s.color}"></span>${esc(s.label)}</span><strong>${fmtBillion(s.value, 2)}</strong></div>`).join('');
    }

    // Interest chart
    const intEl = $('#interestChart');
    if (intEl && window.Chart) {
      const years = ['2025', '2026', '2027', '2028', '2029', '2031*'];
      const vals = [10.8, 12.5, 13.5, 15.5, 17.5, 22.6];
      charts.interest = new Chart(intEl, {
        type: 'bar',
        data: {
          labels: years,
          datasets: [{
            label: 'Rentelasten federale overheid',
            data: vals,
            backgroundColor: [C.green, C.green, C.green, C.teal, C.amber, C.coral],
            borderRadius: 6, maxBarThickness: 40,
          }],
        },
        options: baseChartOptions({
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => `Rentelasten ${items[0].label.replace('*', '')}`,
                label: (ctx) => `€ ${ctx.parsed.y.toFixed(1).replace('.', ',')} mrd${ctx.dataIndex === 5 ? ' (projectie; decemberraming tot €25,9 mrd)' : ''}`,
              },
            },
          },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 } } },
            y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, beginAtZero: true, ticks: { font: { size: 10.5 }, callback: v => '€ ' + v + ' mrd' } },
          },
        }),
      });
      charts.interest.$barLabelFormat = (v) => '€ ' + Number(v).toFixed(1).replace('.', ',');
      charts.interest.$barLabelColor = C.ink2;
    }

    // Hero mini chart
    initHeroChart();
  }

  function initHeroChart() {
    const el = $('#heroChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const xs = chartDataArraysForDelay(r);
    const p = r.input.p;
    const ys = xs.map(d => expectedAt(d, r, p));
    const ctx = el.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 150);
    grad.addColorStop(0, 'rgba(239,184,96,0.28)');
    grad.addColorStop(1, 'rgba(239,184,96,0)');
    charts.hero = new Chart(el, {
      type: 'line',
      data: {
        datasets: [{
          label: 'Verwacht effect',
          data: xs.map((d, i) => ({ x: d, y: ys[i] })),
          borderColor: C.amberLight, borderWidth: 2, pointRadius: 0, tension: 0.3, fill: true, backgroundColor: grad,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b1b17', padding: 9,
            callbacks: {
              title: (items) => `${items[0].parsed.x} maanden uitstel`,
              label: (ctx) => `Verwacht: ${fmtBillion(ctx.parsed.y, 2, true)}`,
            },
          },
          chartMarkers: {
            horizontal: [{ value: 0, color: 'rgba(255,255,255,0.22)', dash: [3, 4], width: 1 }],
            vertical: [{ value: r.input.D, color: C.amberLight, dash: [3, 3], width: 1.2, dot: true, dotY: expectedAt(r.input.D, r, p), label: '' }],
          },
        },
        scales: {
          x: { type: 'linear', min: 0, max: 18, display: false, grid: { display: false }, border: { display: false } },
          y: { type: 'linear', display: false, grid: { display: false }, border: { display: false } },
        },
      },
    });
  }

  // ---------- Waterfall ----------
  function buildWaterfall(r) {
    const p = r.input.p;
    const inv = 1 - p;
    const bars = [
      { key: 'gross', label: 'Sociale winst', short: 'Sociale winst', val: p * r.G_gross * r.A_T, color: C.green, kind: 'pos',
        desc: 'Verdelingsgewogen waarde van index-, zorg- en pensioenbescherming, contant gemaakt.' },
      { key: 'R', label: 'Miljoenairsbijdrage', short: 'Miljoenairsbijdrage', val: -p * r.R_weighted * r.A_T, color: C.purple, kind: 'neg',
        desc: 'Gewogen kost van de extra bijdrage van de top 1%, contant gemaakt.' },
      { key: 'F', label: 'Financiering tekort', short: 'Financiering tekort', val: -p * r.F_weighted * r.A_T, color: C.blue, kind: 'neg',
        desc: 'Hoofdsom van het resterende tekort (S − R), proportioneel verdeeld; alleen bij S > R.' },
      { key: 'dwl', label: 'Efficiëntiekosten', short: 'Efficiëntiekosten', val: -p * r.DWL_total * r.A_T, color: C.coral, kind: 'neg',
        desc: 'Deadweight loss: τ × miljoenairsbijdrage + (MCPF − 1) × resterend tekort.' },
      { key: 'delay', label: 'Vertraging (rente/spread)', short: 'Vertraging', val: -p * r.C_interest, color: C.coralLight, kind: 'neg',
        desc: 'Kosten per uitstelmaand × aantal maanden: rente, spread en investeringsonzekerheid.' },
      { key: 'comp', label: 'Compensatie-DWL', short: 'Compensatie-DWL', val: -p * r.C_comp, color: C.amber, kind: 'neg',
        desc: 'Extra sanering om verloren eerstejaarsbesparingen later te compenseren: (MCPF − 1) × L(d).' },
      { key: 'fail', label: 'Faalrisico', short: 'Faalrisico', val: -inv * r.input.Lfail, color: C.coral, kind: 'neg',
        desc: 'Kans op mislukking × faalverlies (verkiezingen, extra uitstel, hogere spread).' },
      { key: 'net', label: 'Verwacht netto', short: 'Verwacht netto', val: r.expected, color: r.expected >= 0 ? C.greenDark : C.coral, kind: 'total' },
    ];
    // floating coords
    let cum = 0;
    const floats = [];
    bars.forEach((b, i) => {
      if (b.kind === 'total') { floats.push([0, b.val]); }
      else {
        const start = cum;
        const end = cum + b.val;
        floats.push([Math.min(start, end), Math.max(start, end)]);
        cum = end;
      }
    });
    return { bars, floats };
  }
  function initWaterfall() {
    const el = $('#waterfallChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const wf = buildWaterfall(r);
    charts.waterfall = new Chart(el, {
      type: 'bar',
      data: {
        labels: wf.bars.map(b => b.label),
        datasets: [{
          label: 'Kansgewogen bijdrage',
          data: wf.floats,
          backgroundColor: wf.bars.map(b => b.color),
          borderRadius: 4,
          barPercentage: 0.72,
          categoryPercentage: 0.82,
        }],
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => wf.bars[items[0].dataIndex].label,
              label: (ctx) => {
                const b = wf.bars[ctx.dataIndex];
                return `${fmtBillion(b.val, 2, true)} (kansgewogen)`;
              },
              afterLabel: (ctx) => {
                const b = wf.bars[ctx.dataIndex];
                return b.desc ? wrapText(b.desc, 46) : '';
              },
            },
          },
          chartMarkers: { vertical: [{ value: 0, color: 'rgba(18,36,31,0.35)', dash: [], width: 1 }] },
        },
        scales: {
          x: {
            grid: { color: C.grid, drawTicks: false }, border: { display: false },
            ticks: { font: { size: 10.5 }, callback: v => (Math.abs(v) >= 0.01 ? '€ ' + Number(v).toFixed(1).replace('.', ',') : '0') },
          },
          y: {
            grid: { display: false }, border: { display: false },
            ticks: { font: { size: 10.5 }, color: C.ink2, padding: 6 },
          },
        },
      },
    });
    charts.waterfall.$signed = wf.bars.map(b => b.val);
    charts.waterfall.$barLabelFormat = (v, i) => fmtBillion(wf.bars[i].val, 2, true).replace('€ ', '€');
    charts.waterfall.$barLabelColor = C.ink2;
  }
  function wrapText(text, width) {
    const words = String(text).split(' '); const lines = []; let line = '';
    words.forEach(w => {
      if ((line + ' ' + w).trim().length > width) { lines.push(line.trim()); line = w; }
      else line += ' ' + w;
    });
    if (line.trim()) lines.push(line.trim());
    return lines.join('\n');
  }
  function updateWaterfall(r) {
    if (!charts.waterfall) return;
    const wf = buildWaterfall(r);
    charts.waterfall.data.labels = wf.bars.map(b => b.label);
    charts.waterfall.data.datasets[0].data = wf.floats;
    charts.waterfall.data.datasets[0].backgroundColor = wf.bars.map(b => b.color);
    charts.waterfall.$wf = wf;
    charts.waterfall.$signed = wf.bars.map(b => b.val);
    charts.waterfall.$barLabelFormat = (v, i) => fmtBillion(wf.bars[i].val, 2, true).replace('€ ', '€');
    // update tooltip closure via callbacks referencing current chart.$wf
    charts.waterfall.options.plugins.tooltip.callbacks = {
      title: (items) => charts.waterfall.$wf.bars[items[0].dataIndex].label,
      label: (ctx) => `${fmtBillion(charts.waterfall.$wf.bars[ctx.dataIndex].val, 2, true)} (kansgewogen)`,
      afterLabel: (ctx) => { const b = charts.waterfall.$wf.bars[ctx.dataIndex]; return b.desc ? wrapText(b.desc, 46) : ''; },
    };
    charts.waterfall.update();
  }

  // ---------- Break-even vs delay ----------
  function initBreakEvenDelay() {
    const el = $('#breakEvenDelayChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const xs = chartDataArraysForDelay(r);
    charts.breakEvenDelay = new Chart(el, {
      type: 'line',
      data: {
        datasets: [
          { label: 'Bij huidige kans', data: xs.map(d => ({ x: d, y: expectedAt(d, r, r.input.p) })), borderColor: C.green, backgroundColor: 'rgba(35,105,91,0.09)', borderWidth: 2.4, pointRadius: 0, tension: 0.22, fill: true },
          { label: 'Bij break-evenkans', data: xs.map(d => r.pstar && r.pstar <= 1 ? { x: d, y: expectedAt(d, r, r.pstar) } : null), borderColor: C.amber, borderDash: [5, 4], borderWidth: 1.6, pointRadius: 0, tension: 0.22, fill: false },
          { label: 'Bij 80% kans', data: xs.map(d => ({ x: d, y: expectedAt(d, r, 0.8) })), borderColor: C.blue, borderDash: [2, 3], borderWidth: 1.6, pointRadius: 0, tension: 0.22, fill: false },
        ],
      },
      options: baseChartOptions({
        plugins: {
          legend: { display: true, position: 'bottom', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'circle', padding: 12, font: { size: 10 }, color: C.ink2 } },
          tooltip: {
            callbacks: {
              title: (items) => `${items[0].parsed.x} maanden uitstel`,
              label: (ctx) => `${ctx.dataset.label}: ${fmtBillion(ctx.parsed.y, 2, true)}`,
            },
          },
          chartMarkers: {
            horizontal: [{ value: 0, color: 'rgba(18,36,31,0.35)', dash: [], width: 1 }],
            vertical: [{ value: r.input.D, color: C.amber, dash: [4, 4], width: 1.2, label: 'jouw uitstel' }],
          },
        },
        scales: {
          x: { type: 'linear', min: 0, max: 18, grid: { display: false }, border: { display: false }, title: { display: true, text: 'maanden uitstel', color: C.muted, font: { size: 10 } }, ticks: { font: { size: 10.5 }, stepSize: 3 } },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, callback: v => (v > 0 ? '+' : '') + '€ ' + Number(v).toFixed(1).replace('.', ',') + ' mrd' } },
        },
      }),
    });
  }
  function updateBreakEvenDelay(r) {
    const c = charts.breakEvenDelay; if (!c) return;
    const xs = chartDataArraysForDelay(r);
    c.data.datasets[0].data = xs.map(d => ({ x: d, y: expectedAt(d, r, r.input.p) }));
    c.data.datasets[1].data = xs.map(d => r.pstar && r.pstar <= 1 ? { x: d, y: expectedAt(d, r, r.pstar) } : null);
    c.data.datasets[2].data = xs.map(d => ({ x: d, y: expectedAt(d, r, 0.8) }));
    c.options.plugins.chartMarkers.vertical = [{ value: r.input.D, color: C.amber, dash: [4, 4], width: 1.2, label: 'jouw uitstel' }];
    c.update();
  }

  // ---------- Break-even vs probability ----------
  function initBreakEvenProb() {
    const el = $('#breakEvenProbChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const ps = []; for (let p = 0.05; p <= 0.951; p += 0.025) ps.push(+p.toFixed(3));
    charts.breakEvenProb = new Chart(el, {
      type: 'line',
      data: {
        datasets: [{
          label: 'Verwacht effect',
          data: ps.map(p => ({ x: p * 100, y: expectedAt(r.input.D, r, p) })),
          borderColor: C.green, backgroundColor: 'rgba(35,105,91,0.08)', borderWidth: 2.4, pointRadius: 0, tension: 0.18, fill: true,
        }],
      },
      options: baseChartOptions({
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `${Math.round(items[0].parsed.x)}% kans op akkoord`,
              label: (ctx) => `Verwacht: ${fmtBillion(ctx.parsed.y, 2, true)}`,
            },
          },
          chartMarkers: {
            horizontal: [{ value: 0, color: 'rgba(18,36,31,0.35)', dash: [], width: 1 }],
            vertical: [{
              value: Math.round(r.input.p * 100), color: C.amber, dash: [4, 4], width: 1.2,
              label: `p = ${Math.round(r.input.p * 100)}%`, dot: true, dotY: r.expected,
            }],
          },
        },
        scales: {
          x: { type: 'linear', min: 5, max: 95, grid: { display: false }, border: { display: false }, title: { display: true, text: 'kans op een sociaal akkoord', color: C.muted, font: { size: 10 } }, ticks: { font: { size: 10.5 }, stepSize: 15, callback: v => v + '%' } },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, callback: v => (v > 0 ? '+' : '') + '€ ' + Number(v).toFixed(1).replace('.', ',') + ' mrd' } },
        },
      }),
    });
  }
  function updateBreakEvenProb(r) {
    const c = charts.breakEvenProb; if (!c) return;
    const ps = []; for (let p = 0.05; p <= 0.951; p += 0.025) ps.push(+p.toFixed(3));
    c.data.datasets[0].data = ps.map(p => ({ x: p * 100, y: expectedAt(r.input.D, r, p) }));
    c.options.plugins.chartMarkers.vertical = [{ value: Math.round(r.input.p * 100), color: C.amber, dash: [4, 4], width: 1.2, label: `p = ${Math.round(r.input.p * 100)}%`, dot: true, dotY: r.expected }];
    c.update();
  }

  // ---------- Incidence ----------
  let incidenceView = 'eur';
  function renderIncidenceButtons() {
    $$('.seg-btn').forEach(btn => btn.addEventListener('click', () => {
      incidenceView = btn.getAttribute('data-view');
      $$('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      updateIncidence(M.compute(state));
    }));
  }
  function incidenceData(r) {
    const gs = r.groups.slice(0, -1); // exclude top 1%
    const labels = gs.map(g => g.short || g.label);
    const key = incidenceView;
    const conv = (g, val) => key === 'eur' ? g.perHH : g.pctIncome;
    const scale = (g, val) => key === 'eur' ? (val / g.hh * 1e9) : (val / (g.hh * g.meanIncome) * 100);
    // components: index, care, pension, financing (negative or positive)
    const comp = (g, part) => {
      const v = g.parts[part];
      if (key === 'eur') return v * 1e9 / g.hh;
      return v * 1e9 / (g.hh * g.meanIncome) * 100;
    };
    return {
      labels,
      datasets: [
        { label: 'Indexbescherming', data: gs.map(g => (incidenceView === 'eur' ? g.parts.index * 1e9 / g.hh : g.parts.index * 1e9 / (g.hh * g.meanIncome) * 100)), backgroundColor: C.green, borderRadius: 3, stack: 's' },
        { label: 'Zorgbescherming', data: gs.map(g => (incidenceView === 'eur' ? g.parts.care * 1e9 / g.hh : g.parts.care * 1e9 / (g.hh * g.meanIncome) * 100)), backgroundColor: C.teal, borderRadius: 3, stack: 's' },
        { label: 'Pensioenbescherming', data: gs.map(g => (incidenceView === 'eur' ? g.parts.pension * 1e9 / g.hh : g.parts.pension * 1e9 / (g.hh * g.meanIncome) * 100)), backgroundColor: C.blue, borderRadius: 3, stack: 's' },
        { label: 'Financiering resterend tekort', data: gs.map(g => (incidenceView === 'eur' ? g.parts.financing * 1e9 / g.hh : g.parts.financing * 1e9 / (g.hh * g.meanIncome) * 100)), backgroundColor: C.coral, borderRadius: 3, stack: 's' },
      ],
    };
  }
  function initIncidence() {
    const el = $('#incidenceChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const data = incidenceData(r);
    charts.incidence = new Chart(el, {
      type: 'bar',
      data,
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `${items[0].label}`,
              label: (ctx) => {
                const v = ctx.parsed.y;
                if (!v || Math.abs(v) < 0.0001) return null;
                return `${ctx.dataset.label}: ${incidenceView === 'eur' ? fmtEuro1(v, true) : fmtPctVal(v / 100, 2, true)}`;
              },
              footer: (items) => {
                const sum = items.reduce((a, it) => a + (it.parsed.y || 0), 0);
                return `Netto: ${incidenceView === 'eur' ? fmtEuro1(sum, true) : fmtPctVal(sum / 100, 2, true)} per jaar`;
              },
            },
          },
        },
        scales: {
          x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 }, color: C.ink2 } },
          y: {
            stacked: true, grid: { color: C.grid, drawTicks: false }, border: { display: false },
            title: { display: true, text: incidenceView === 'eur' ? '€ per huishouden per jaar' : '% van besteedbaar inkomen', color: C.muted, font: { size: 10 } },
            ticks: { font: { size: 10.5 }, callback: v => incidenceView === 'eur' ? '€ ' + Math.round(v) : v.toFixed(1).replace('.', ',') + '%' },
          },
        },
      },
    });
  }
  function updateIncidence(r) {
    const c = charts.incidence; if (!c) return;
    const data = incidenceData(r);
    c.data.labels = data.labels;
    c.data.datasets.forEach((ds, i) => { ds.data = data.datasets[i].data; });
    c.options.scales.y.title.text = incidenceView === 'eur' ? '€ per huishouden per jaar' : '% van besteedbaar inkomen';
    c.options.scales.y.ticks.callback = v => incidenceView === 'eur' ? '€ ' + Math.round(v) : v.toFixed(1).replace('.', ',') + '%';
    c.update();
  }

  // ---------- Delay costs cumulative ----------
  function delaySeries(r) {
    const xs = []; for (let d = 0; d <= 18; d += 0.5) xs.push(d);
    return {
      xs,
      gap: xs.map(d => M.lostSavings(d)),
      welfare: xs.map(d => r.input.cD * d + (r.input.MCPF - 1) * M.lostSavings(d)),
    };
  }
  function initDelayCost() {
    const el = $('#delayCostChart');
    if (!el || !window.Chart) return;
    const r = M.compute(state);
    const s = delaySeries(r);
    charts.delayCost = new Chart(el, {
      type: 'line',
      data: {
        datasets: [
          { label: 'Fiscaal gat (verloren besparing)', data: s.xs.map((d, i) => ({ x: d, y: s.gap[i] })), borderColor: C.amber, backgroundColor: 'rgba(217,148,50,0.11)', borderWidth: 2, pointRadius: 0, tension: 0.12, fill: true },
          { label: 'Welvaartskost (DWL + rente/spread/onzekerheid)', data: s.xs.map((d, i) => ({ x: d, y: s.welfare[i] })), borderColor: C.coral, backgroundColor: 'rgba(182,76,56,0.09)', borderWidth: 2, pointRadius: 0, tension: 0.12, fill: true },
        ],
      },
      options: baseChartOptions({
        plugins: {
          legend: { display: true, position: 'bottom', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'circle', padding: 14, font: { size: 10.5 }, color: C.ink2 } },
          tooltip: {
            callbacks: {
              title: (items) => `${items[0].parsed.x} maanden uitstel`,
              label: (ctx) => `${ctx.dataset.label}: ${fmtBillion(ctx.parsed.y, 2)}`,
            },
          },
          chartMarkers: {
            vertical: [{ value: r.input.D, color: 'rgba(18,36,31,0.5)', dash: [4, 4], width: 1.2, label: 'jouw uitstel' }],
          },
        },
        scales: {
          x: { type: 'linear', min: 0, max: 18, grid: { display: false }, border: { display: false }, title: { display: true, text: 'maanden uitstel', color: C.muted, font: { size: 10 } }, ticks: { font: { size: 10.5 }, stepSize: 3 } },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, beginAtZero: true, ticks: { font: { size: 10.5 }, callback: v => '€ ' + v + ' mrd' } },
        },
      }),
    });
  }
  function updateDelayCost(r) {
    const c = charts.delayCost; if (!c) return;
    const s = delaySeries(r);
    c.data.datasets[0].data = s.xs.map((d, i) => ({ x: d, y: s.gap[i] }));
    c.data.datasets[1].data = s.xs.map((d, i) => ({ x: d, y: s.welfare[i] }));
    c.options.plugins.chartMarkers.vertical = [{ value: r.input.D, color: 'rgba(18,36,31,0.5)', dash: [4, 4], width: 1.2, label: 'jouw uitstel' }];
    c.update();
  }

  // ---------- Tornado ----------
  function initTornado() {
    const el = $('#tornadoChart');
    if (!el || !window.Chart) return;
    const sens = M.sensitivity(state);
    const rows = sens.rows;
    charts.tornado = new Chart(el, {
      type: 'bar',
      data: {
        labels: rows.map(r => r.label),
        datasets: [{
          label: 'Verwacht effect',
          data: rows.map(r => [Math.min(r.low, r.high), Math.max(r.low, r.high)]),
          backgroundColor: rows.map(r => r.low >= 0 && r.high >= 0 ? 'rgba(35,105,91,0.75)' : r.low <= 0 && r.high <= 0 ? 'rgba(182,76,56,0.72)' : 'rgba(217,148,50,0.8)'),
          borderRadius: 4, barPercentage: 0.62, categoryPercentage: 0.82,
        }],
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => items[0].label,
              label: (ctx) => {
                const row = charts.tornado.$rows[ctx.dataIndex];
                return [`laag: ${fmtBillion(row.low, 2, true)}`, `hoog: ${fmtBillion(row.high, 2, true)}`];
              },
              footer: (items) => `swing: ${fmtBillion(charts.tornado.$rows[items[0].dataIndex].swing, 2)}`,
            },
          },
          chartMarkers: { vertical: [{ value: sens.base, color: C.ink, dash: [], width: 1.2, label: '' }] },
        },
        scales: {
          x: {
            grid: { color: C.grid, drawTicks: false }, border: { display: false },
            ticks: { font: { size: 10.5 }, callback: v => (v > 0 ? '+' : '') + '€ ' + Number(v).toFixed(1).replace('.', ',') + ' mrd' },
          },
          y: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 }, color: C.ink2, padding: 6 } },
        },
      },
    });
    charts.tornado.$rows = rows;
  }
  function updateTornado() {
    const c = charts.tornado; if (!c) return;
    const sens = M.sensitivity(state);
    const rows = sens.rows;
    c.data.labels = rows.map(r => r.label);
    c.data.datasets[0].data = rows.map(r => [Math.min(r.low, r.high), Math.max(r.low, r.high)]);
    c.data.datasets[0].backgroundColor = rows.map(r => r.low >= 0 && r.high >= 0 ? 'rgba(35,105,91,0.75)' : r.low <= 0 && r.high <= 0 ? 'rgba(182,76,56,0.72)' : 'rgba(217,148,50,0.8)');
    c.$rows = rows;
    c.options.plugins.chartMarkers.vertical = [{ value: sens.base, color: C.ink, dash: [], width: 1.2, label: '' }];
    c.update();
  }

  // ---------- Monte Carlo ----------
  let mcSeed = 20261214;
  let mcResult = null;
  function initMC() {
    const el = $('#mcChart');
    if (!el || !window.Chart) return;
    mcResult = M.monteCarlo(state, 5000, mcSeed);
    const h = mcResult.histogram;
    charts.mc = new Chart(el, {
      type: 'bar',
      data: {
        datasets: [{
          label: 'Aantal simulaties',
          data: h.centers.map((c, i) => ({ x: c, y: h.bins[i] })),
          backgroundColor: h.centers.map(c => c >= 0 ? 'rgba(35,105,91,0.78)' : 'rgba(182,76,56,0.72)'),
          borderRadius: 3, barPercentage: 0.96, categoryPercentage: 1.0,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => {
                const x = items[0].parsed.x;
                return `${fmtBillion(x - h.width / 2, 2, true)} tot ${fmtBillion(x + h.width / 2, 2, true)}`;
              },
              label: (ctx) => `${ctx.parsed.y} simulaties (${(ctx.parsed.y / mcResult.draws * 100).toFixed(1).replace('.', ',')}%)`,
            },
          },
          chartMarkers: {
            bands: [{ from: mcResult.q05, to: mcResult.q95, color: 'rgba(18,36,31,0.065)' }],
            vertical: [
              { value: 0, color: 'rgba(18,36,31,0.45)', dash: [], width: 1, label: '' },
              { value: mcResult.q50, color: C.amber, dash: [4, 4], width: 1.2, label: `mediaan ${fmtBillion(mcResult.q50, 2, true)}` },
            ],
          },
        },
        scales: {
          x: {
            type: 'linear', min: h.centers[0] - h.width / 2, max: h.centers[h.centers.length - 1] + h.width / 2,
            grid: { display: false }, border: { display: false },
            title: { display: true, text: 'verwacht netto welvaartseffect (€ mrd PV)', color: C.muted, font: { size: 10 } },
            ticks: { font: { size: 9.5 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8, callback: (v) => (v > 0 ? '+' : '') + Number(v).toFixed(1).replace('.', ',') },
          },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, beginAtZero: true, ticks: { font: { size: 10 }, maxTicksLimit: 6 } },
        },
      },
    });
    renderMCStats(mcResult);
  }
  function updateMC() {
    const c = charts.mc; if (!c) return;
    mcResult = M.monteCarlo(state, 5000, mcSeed);
    const h = mcResult.histogram;
    c.data.datasets[0].data = h.centers.map((x, i) => ({ x, y: h.bins[i] }));
    c.data.datasets[0].backgroundColor = h.centers.map(x => x >= 0 ? 'rgba(35,105,91,0.78)' : 'rgba(182,76,56,0.72)');
    c.options.plugins.chartMarkers.vertical = [
      { value: 0, color: 'rgba(18,36,31,0.45)', dash: [], width: 1, label: '' },
      { value: mcResult.q50, color: C.amber, dash: [4, 4], width: 1.2, label: `mediaan ${fmtBillion(mcResult.q50, 2, true)}` },
    ];
    c.options.plugins.chartMarkers.bands = [{ from: mcResult.q05, to: mcResult.q95, color: 'rgba(18,36,31,0.065)' }];
    c.options.scales.x.min = h.centers[0] - h.width / 2;
    c.options.scales.x.max = h.centers[h.centers.length - 1] + h.width / 2;
    c.options.scales.x.ticks.callback = (v) => (v > 0 ? '+' : '') + Number(v).toFixed(1).replace('.', ',');
    c.options.plugins.tooltip.callbacks.title = (items) => {
      const x = items[0].parsed.x;
      return `${fmtBillion(x - h.width / 2, 2, true)} tot ${fmtBillion(x + h.width / 2, 2, true)}`;
    };
    c.update();
    renderMCStats(mcResult);
  }
  function renderMCStats(res) {
    const el = $('#mcStats');
    if (el) {
      el.innerHTML = `
        <div class="mc-stat highlight"><span>Kans dat wachten loont</span><strong>${(res.probPositive * 100).toFixed(0)}%</strong><small>van de 5.000 simulaties met netto effect &gt; 0</small></div>
        <div class="mc-stat"><span>Mediaan effect</span><strong>${fmtBillion(res.q50, 2, true)}</strong><small>90%-interval: ${fmtBillion(res.q05, 1, true)} tot ${fmtBillion(res.q95, 1, true)}</small></div>
        <div class="mc-stat"><span>Gemiddelde</span><strong>${fmtBillion(res.mean, 2, true)}</strong><small>gevoelig voor de staart</small></div>
        <div class="mc-stat risk"><span>Kans op groot verlies</span><strong>${(res.probLoss1 * 100).toFixed(0)}%</strong><small>netto effect &lt; −€1 mrd</small></div>`;
    }
    const p1 = $('#mcProbInline'); if (p1) p1.textContent = `±${(res.probPositive * 100).toFixed(0)}%`;
    const p2 = $('#mcLossInline'); if (p2) p2.textContent = `±${(res.probLoss1 * 100).toFixed(0)}%`;
  }

  // ============================================================
  // 7. Outputs & breakdown
  // ============================================================
  function updateOutputs(r) {
    const x = r.input;
    // Hero
    const set = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };
    set('#heroExpected', fmtBillion(r.expected, 1, true));
    const heroEl = $('#heroExpected'); if (heroEl) heroEl.classList.toggle('neg', r.expected < 0);
    set('#heroExpectedSub', `t.o.v. een vroeg akkoord · PV ${2027}–${2027 + x.T - 1}`);
    set('#heroPstar', r.alwaysLoses ? '>100%' : (r.pstar != null ? fmtPctVal(r.pstar, 0) : '—'));
    set('#heroDelay', `${x.D} mnd`);
    set('#heroGap', fmtBillion(r.L, 1));

    // Result hero
    set('#outExpected', fmtBillion(r.expected, 1, true));
    const big = $('#outExpected'); if (big) { big.classList.toggle('pos', r.expected > 0.0001); big.classList.toggle('neg', r.expected < -0.0001); }
    set('#outExpectedSub', `t.o.v. een vroeg akkoord · PV ${2027}–${2027 + x.T - 1}`);
    set('#outPerHH', fmtEuroInt(r.perHHAnnualEq, true) + ' / jaar');
    set('#outAnnualEq', fmtBillion(r.expectedAnnualEq, 2, true) + ' / jaar');
    set('#outPctGDP', (r.pctGDPAnnualEq >= 0 ? '+' : '−') + Math.abs(r.pctGDPAnnualEq).toFixed(2).replace('.', ',') + '% bbp');
    const verdict = $('#outVerdict');
    if (verdict) {
      verdict.classList.remove('pos', 'neg');
      if (r.alwaysLoses) { verdict.textContent = 'Wachten verliest, zelfs bij 100% zekerheid'; verdict.classList.add('neg'); }
      else if (r.expected > 0.25) { verdict.textContent = 'Wachten loont onder deze aannames'; verdict.classList.add('pos'); }
      else if (r.expected < -0.25) { verdict.textContent = 'Een vroeg akkoord is beter onder deze aannames'; verdict.classList.add('neg'); }
      else { verdict.textContent = 'Break-even: het hangt van de details af'; }
    }
    set('#outSuccess', fmtBillion(r.success, 2, true));
    set('#outFailure', fmtBillion(r.failure, 2, true));
    set('#outLfailLabel', `€ ${x.Lfail.toFixed(1).replace('.', ',')} mrd`);
    set('#outPstar', r.alwaysLoses ? '>100%' : (r.pstar != null ? fmtPctVal(r.pstar, 0) : '—'));
    set('#outMaxDelay', r.alwaysLoses ? '—' : (r.maxDelay == null ? 'geen' : (r.maxDelay >= 36 ? '36+ mnd' : `${String(r.maxDelay).replace('.', ',')} mnd`)));
    set('#thrP', r.alwaysLoses ? 'niet mogelijk' : (r.pstar != null ? '≥ ' + fmtPctVal(r.pstar, 0) : '—'));
    set('#thrD', r.alwaysLoses ? '—' : (r.maxDelay == null ? 'geen' : `≤ ${String(r.maxDelay).replace('.', ',')} maanden`));
    set('#thrG', r.G_req != null ? '≥ ' + fmtBillion(r.G_req, 2) + '/jaar' : '—');
    set('#outFiscalGap', fmtBillion(r.L, 1));
    set('#outMonthlyGap', fmtBillion(r.monthlyGap, 2));
    const slope = x.cD + (x.MCPF - 1) * M.CONFIG.S2027 / 12;
    set('#outMonthlyWelfare', fmtBillion(slope, 2));
    set('#waterfallBadge', `p = ${Math.round(x.p * 100)}%`);

    // Delay section
    set('#delayMonthGap', fmtBillion(M.CONFIG.S2027 / 12, 2));
    set('#delayDayGap', '±' + fmtMillion(M.CONFIG.S2027 / 12 / 30.4 * 1000));
    set('#delayMonthWelfare', '±' + fmtBillion(slope, 2));
    set('#delayMonthHH', '±' + fmtEuro1(slope * 1e9 / M.CONFIG.N_HH / 30.4 * 30.4) + '/mnd');
    // note: above monthly HH = slope*1e9/N_HH; simplify
    const hhEl = $('#delayMonthHH'); if (hhEl) hhEl.textContent = '±' + fmtEuroInt(slope * 1e9 / M.CONFIG.N_HH) + '/mnd';

    // Flow strip
    renderFlow(r);
    // Top 1%
    set('#top1PerHH', fmtEuroInt(r.top.perHH, true));
    set('#top1Pay', fmtBillion(x.R, 2));
    set('#top1Receive', fmtBillion(r.top.grossBenefit, 2));
    set('#top1Net', fmtBillion(r.topNetPay, 2));
    set('#top1IncomeShare', '±' + Math.abs(r.top.pctIncome).toFixed(1).replace('.', ',') + '%');

    // Calc breakdown
    renderBreakdown(r);
    // Params table now values
    renderParamTable(r);
  }

  function renderFlow(r) {
    const el = $('#flowStrip');
    if (!el) return;
    const x = r.input;
    const S = r.S_total;
    const gap = r.gap;
    const payerTotal = x.R + Math.max(0, gap);
    const parts = [
      { key: 'fs-index', label: 'Index', val: x.S_index, color: C.green, sw: C.green },
      { key: 'fs-care', label: 'Zorg', val: x.S_care, color: C.teal, sw: C.teal },
      { key: 'fs-pension', label: 'Pensioen', val: x.S_pension, color: C.blue, sw: C.blue },
    ].filter(p => p.val > 0.0001);
    let extra = null;
    if (x.R > S && S > 0) extra = { label: 'Overschot', val: x.R - S, color: C.amber, sw: C.amber };
    const totalRecv = S + (extra ? extra.val : 0);
    const segs = [...parts, ...(extra ? [extra] : [])].map(p => `
      <div class="flow-seg ${p.key || ''}" style="flex:${p.val} 1 0;background:${p.color}" title="${esc(p.label)}: ${fmtBillion(p.val, 2)}">${p.val / totalRecv > 0.17 ? esc(p.label) + ' ' + fmtBillion(p.val, 1) : ''}</div>`).join('');
    el.innerHTML = `
      <div class="flow-payer">
        <span class="fp-label">Betaald door</span>
        <strong>${fmtBillion(payerTotal, 2)}</strong>
        <span class="fp-sub">Top 1%: ${fmtBillion(x.R, 2)}${gap > 0.0001 ? ` · toekomstige financiering: ${fmtBillion(gap, 2)}` : ''}${gap < -0.0001 ? ` · overschot: ${fmtBillion(-gap, 2)}` : ''}</span>
      </div>
      <div class="flow-arrow" aria-hidden="true">→</div>
      <div class="flow-recv">
        <span class="flow-recv-label">Naar sociale bescherming</span>
        <div class="flow-bar" role="img" aria-label="Verdeling van de sociale bescherming over index, zorg en pensioen">${segs}</div>
        <div class="flow-legend">${parts.map(p => `<span class="flow-legend-item"><span class="swatch" style="background:${p.sw}"></span>${esc(p.label)} ${fmtBillion(p.val, 2)}</span>`).join('')}</div>
        <p class="flow-side-note">Netto: top 1% draagt ${fmtBillion(r.topNetPay, 2)} bij; de overige 99% ontvangen samen ${fmtBillion(r.topNetPay, 2)}${Math.abs(gap) > 0.0001 ? ' (incl. financiering)' : ''}. Bedragen zijn cash-effecten, vóór efficiëntiekosten en uitstel.</p>
      </div>`;
  }

  function renderBreakdown(r) {
    const el = $('#calcBreakdown');
    if (!el) return;
    const x = r.input;
    const rows = [
      { sec: '1 · Beleid & verdeling (jaarlijks, € mrd)' },
      ['Indexbescherming', `${x.S_index.toFixed(2).replace('.', ',')} × gewicht ${r.W_idx.toFixed(2)} = ${fmtBillion(x.S_index * r.W_idx, 3)}`],
      ['Zorgbescherming × waarde', `${x.S_care.toFixed(2).replace('.', ',')} × ${r.W_care.toFixed(2)} = ${fmtBillion(x.S_care * r.W_care, 3)}`],
      ['Pensioenbescherming', `${x.S_pension.toFixed(2).replace('.', ',')} × ${r.W_pens.toFixed(2)} = ${fmtBillion(x.S_pension * r.W_pens, 3)}`],
      ['Gewogen sociale winst (bruto)', fmtBillion(r.G_gross, 3)],
      ['Af: miljoenairsbijdrage (gewogen)', fmtBillion(-r.R_weighted, 3)],
      ['Af: financiering resterend tekort', fmtBillion(-r.F_weighted, 3)],
      ['Af: efficiëntiekosten (DWL)', `${fmtBillion(-r.DWL_wealth, 3)} vermogen + ${fmtBillion(-r.DWL_fin, 3)} financiering`],
      ['= Netto sociale winst vóór uitstel', fmtBillion(r.G_net, 3) + '/jaar'],
      { sec: '2 · Tijd & uitstel (PV, € mrd)' },
      ['Annuïteitsfactor A_T', `${r.A_T.toFixed(2)} (r=${(x.rs * 100).toFixed(1).replace('.', ',')}%, T=${x.T})`],
      ['PV sociale winst', fmtBillion(r.PV_policy, 3)],
      ['Verloren besparingen L(d)', fmtBillion(r.L, 3) + ` (d=${x.D} mnd)`],
      ['Compensatie-DWL', `(MCPF−1) × L = ${fmtBillion(r.C_comp, 3)}`],
      ['Rente/spread/onzekerheid', fmtBillion(r.C_interest, 3) + ` (${x.cD.toFixed(2).replace('.', ',')} × ${x.D} mnd)`],
      ['Totale vertragingskost C_D', fmtBillion(r.C_delay, 3)],
      { sec: '3 · Beslissing (PV, € mrd)' },
      ['Als het lukt', fmtBillion(r.success, 3)],
      ['Als het mislukt', fmtBillion(r.failure, 3)],
      ['Verwacht netto effect', fmtBillion(r.expected, 3)],
      ['Break-evenkans p*', r.alwaysLoses ? '>100% (zelfs bij zekerheid verlies)' : (r.pstar != null ? fmtPctVal(r.pstar, 1) : '—')],
      ['Maximaal uitstel bij huidige p', r.maxDelay == null ? 'geen' : `${String(r.maxDelay).replace('.', ',')} maanden`],
    ];
    el.innerHTML = rows.map(row => {
      if (!Array.isArray(row)) return `<div class="cb-section">${esc(row.sec)}</div>`;
      return `<div class="cb-row ${row[0].startsWith('=') || row[0].startsWith('Verwacht') ? 'cb-total' : ''}"><span>${esc(row[0])}</span><span>${esc(row[1])}</span></div>`;
    }).join('');
  }

  // ============================================================
  // 8. Refresh & events
  // ============================================================
  let refreshScheduled = false;
  let mcTimer = null;
  let tornadoTimer = null;
  function scheduleRefresh() {
    if (refreshScheduled) return;
    refreshScheduled = true;
    requestAnimationFrame(() => {
      refreshScheduled = false;
      refresh(false);
    });
  }
  function refresh(animate) {
    const r = M.compute(state);
    window.__lastResult = r;
    updateOutputs(r);
    // Charts
    updateHeroChart(r);
    updateWaterfall(r);
    updateBreakEvenDelay(r);
    updateBreakEvenProb(r);
    updateIncidence(r);
    updateDelayCost(r);
    // Debounce heavier computations
    clearTimeout(mcTimer);
    mcTimer = setTimeout(() => { if (charts.mc) updateMC(); }, 280);
    clearTimeout(tornadoTimer);
    tornadoTimer = setTimeout(() => { if (charts.tornado) updateTornado(); }, 180);
  }
  function updateHeroChart(r) {
    const c = charts.hero; if (!c) return;
    const xs = chartDataArraysForDelay(r);
    const p = r.input.p;
    c.data.datasets[0].data = xs.map(d => ({ x: d, y: expectedAt(d, r, p) }));
    c.options.plugins.chartMarkers.vertical = [{ value: r.input.D, color: C.amberLight, dash: [3, 3], width: 1.2, dot: true, dotY: expectedAt(r.input.D, r, p), label: '' }];
    c.update();
  }

  function setupEvents() {
    // Als een bron gefilterd is en de lezer op een voetnoot klikt, toon dan alle bronnen zodat het doel bestaat.
    document.addEventListener('click', (e) => {
      const cite = e.target.closest && e.target.closest('a.cite');
      if (!cite) return;
      if (activeSourceGroup !== 'Alle') {
        activeSourceGroup = 'Alle';
        renderSourceFilters();
        renderSources();
      }
    });
    // Source filters / refresh
    $('#mcRunBtn')?.addEventListener('click', () => {
      mcSeed += 1;
      if (charts.mc) updateMC();
    });
    const download = () => {
      const payload = {
        generatedAt: new Date().toISOString(),
        title: 'De prijs van uitstel — aannames en uitkomsten',
        disclaimer: 'Illustratieve, onafhankelijke analyse; geen officiële overheidsanalyse. Zie index.html#methode voor definities en beperkingen.',
        inputs: state,
        outputs: (() => {
          const r = M.compute(state);
          return {
            expectedNetPV: +r.expected.toFixed(4), successPV: +r.success.toFixed(4), failurePV: +r.failure.toFixed(4),
            breakEvenProbability: r.pstar != null ? +r.pstar.toFixed(4) : null, maxDelayMonths: r.maxDelay,
            netAnnualWelfare: +r.G_net.toFixed(4), PVPolicy: +r.PV_policy.toFixed(4),
            lostSavingsGap: +r.L.toFixed(4), delayCostC_D: +r.C_delay.toFixed(4),
            socialGrossWeighted: +r.G_gross.toFixed(4), millionaireWeighted: +r.R_weighted.toFixed(4),
            financingWeighted: +r.F_weighted.toFixed(4), DWLTotal: +r.DWL_total.toFixed(4),
            perHouseholdAnnualEq: +r.perHHAnnualEq.toFixed(2), pctGDPAnnualEq: +r.pctGDPAnnualEq.toFixed(4),
          };
        })(),
        fixed: { households: M.CONFIG.N_HH, gdp2026: M.CONFIG.GDP_2026, S2027: M.CONFIG.S2027, S2028: M.CONFIG.S2028, S2029: M.CONFIG.S2029 },
        presets: WA.PRESETS,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'de-prijs-van-uitstel-aannames.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    };
    $('#downloadBtn')?.addEventListener('click', download);
    $('#downloadBtn2')?.addEventListener('click', download);
    $('#resetBtn')?.addEventListener('click', () => applyState(M.DEFAULTS, 'basis'));
  }

  // ============================================================
  // 9. Scroll & nav
  // ============================================================
  function setupScroll() {
    const header = $('#siteHeader');
    const bar = $('#progressBar');
    const sections = ['context', 'tafel', 'model', 'simulator', 'verdeling', 'vertraging', 'onzekerheid', 'conclusie', 'methode', 'bronnen'];
    const navLinks = $$('.main-nav a');
    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0) + '%';
      header?.classList.toggle('scrolled', y > 12);
      let active = '';
      sections.forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= 130) active = id; });
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + active));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  function setupReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
    // fallback: ensure visible after 2.5s
    setTimeout(() => els.forEach(e => e.classList.add('in')), 2500);
  }

  function setupLoadAnimations() {
    $$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), 80 + i * 110));
  }

  // ============================================================
  // 10. Init
  // ============================================================
  function init() {
    document.documentElement.classList.add('js');
    renderTimeline();
    renderMeasures();
    renderCases();
    renderModelSteps();
    renderMethodSteps();
    renderCaveats();
    renderDefinitions();
    renderFixedTable();
    renderSourceFilters();
    renderSources();
    renderParamTable(M.compute(state));
    renderPresets();
    renderControls();
    renderIncidenceButtons();
    fillCitations(document);

    if (window.Chart) {
      initStaticCharts();
      initWaterfall();
      initBreakEvenDelay();
      initBreakEvenProb();
      initIncidence();
      initDelayCost();
      initTornado();
      initMC();
    }
    updateOutputs(M.compute(state));
    setupEvents();
    setupScroll();
    setupReveal();
    setupLoadAnimations();

    // Initial reveal for timeline/table
    setTimeout(() => $$('.reveal').forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); }), 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
