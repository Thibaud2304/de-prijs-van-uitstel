/* ============================================================
   De prijs van uitstel – compacte interactie & grafieken
   ============================================================ */
(function () {
  'use strict';

  const M = window.WAModel;
  const WA = window.WA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const C = {
    green: '#23695b', greenDark: '#154a40', amber: '#d99432', amberLight: '#efb860',
    coral: '#b64c38', coralLight: '#d36a53', blue: '#3d6d8c', purple: '#67578a',
    teal: '#2d7d73', ink: '#12241f', ink2: '#30433d', muted: '#65736d',
    grid: 'rgba(18,36,31,0.075)',
  };

  // ---------- bronnen & citaties ----------
  WA.SOURCES.forEach((s, i) => { s.num = i + 1; });
  const sourceMap = {};
  WA.SOURCES.forEach(s => { sourceMap[s.key] = s; });
  const typeClass = t => ({ feit: 'badge-feit', claim: 'badge-claim', analyse: 'badge-analyse', data: 'badge-data' }[t] || 'badge-analyse');
  const typeLabel = t => ({ feit: 'feit', claim: 'claim', analyse: 'analyse', data: 'data' }[t] || t);

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function citeHTML(refs) {
    if (!refs) return '';
    const arr = Array.isArray(refs) ? refs : [refs];
    return arr.filter(k => sourceMap[k]).map(k => {
      const s = sourceMap[k];
      return `<a class="cite" href="#bron-${esc(k)}" title="${esc(s.outlet)} · ${esc(s.title)}">${s.num}</a>`;
    }).join('');
  }

  // ---------- formatteren ----------
  function fmtBn(v, digits = 1, signed = false) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0.0001 ? '+' : v < -0.0001 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.abs(v).toFixed(digits).replace('.', ',') + ' miljard';
  }
  function fmtEu(v, signed = true) {
    if (!isFinite(v)) return '—';
    const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
    return sign + '€ ' + Math.round(Math.abs(v)).toLocaleString('nl-BE');
  }
  function fmtPct(v, digits = 0) {
    if (!isFinite(v)) return '—';
    return Math.round(v * 100) + '%';
  }
  function fmtNum(v) {
    if (!isFinite(v)) return '—';
    return Number.isInteger(v) ? String(v) : String(v).replace('.', ',');
  }
  function fmtMillion(vBn) {
    return '€ ' + Math.round(vBn * 1000).toLocaleString('nl-BE') + ' miljoen';
  }
  function fmtParam(p, v) {
    switch (p.fmt) {
      case 'mnd': return `${v} mnd`;
      case 'pct': return `${Math.round(v)}%`;
      case 'pct1': return `${Number(v).toFixed(1).replace('.', ',')}%`;
      case 'bn': return `€ ${Number(v).toFixed(2).replace('.', ',')} miljard`;
      case 'eps': return Number(v).toFixed(1).replace('.', ',');
      case 'dec2': return Number(v).toFixed(2).replace('.', ',');
      case 'jaar': return `${v} jaar`;
      default: return String(v);
    }
  }

  // ---------- state ----------
  let state = Object.assign({}, WA.DEFAULTS);
  let activePreset = 'basis';

  function toModel(s) {
    return {
      D: s.D,
      p: s.p / 100,
      S_index: s.S_total * 0.5,
      S_care: s.S_total * 0.4,
      S_pension: s.S_total * 0.1,
      R: s.R,
      eps: s.eps,
      MCPF: s.MCPF,
      tau: s.tau,
      careValue: s.careValue,
      cD: s.cD,
      Lfail: s.Lfail,
      rs: s.rs / 100,
      T: s.T,
    };
  }
  function modelInput(r) { return r.input; }
  const allParams = () => WA.PARAMS_MAIN.concat(WA.PARAMS_ADV);
  const paramByKey = key => allParams().find(p => p.key === key);

  // ---------- content renderen ----------
  function renderTimeline() {
    const el = $('#timeline');
    if (!el) return;
    el.innerHTML = WA.TIMELINE.map((t, i) => `
      <li class="${i === WA.TIMELINE.length - 1 ? 'is-now' : ''}">
        <span class="tl-date">${esc(t.date)}</span>
        <h4 class="tl-title">${esc(t.title)}</h4>
        <p class="tl-text">${esc(t.text)} ${citeHTML(t.refs)}</p>
      </li>`).join('');
  }

  function renderCases() {
    const el = $('#casesGrid');
    if (!el) return;
    el.innerHTML = WA.CASES.map(c => `
      <article class="case-card ${c.tag === 'feit' ? 'is-feit' : ''}">
        <div class="case-top"><span class="case-title">${esc(c.title)}</span><span class="badge ${typeClass(c.tag)}">${typeLabel(c.tag)}</span></div>
        <div class="case-amount">${esc(c.amount)}</div>
        <div class="case-sub">${esc(c.sub)}</div>
        <p class="case-text">${esc(c.text)} ${citeHTML(c.refs)}</p>
      </article>`).join('');
  }

  function renderSources() {
    const el = $('#sourcesList');
    if (!el) return;
    el.innerHTML = WA.SOURCES.map(s => `
      <article class="source-item" id="bron-${esc(s.key)}">
        <span class="source-num">${s.num}</span>
        <div>
          <p class="source-title"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></p>
          <div class="source-meta"><span class="src-outlet">${esc(s.outlet)}</span><span>·</span><span>${esc(s.date)}</span><span>·</span><span class="badge ${typeClass(s.type)}">${typeLabel(s.type)}</span></div>
          ${s.note ? `<p class="source-note">${esc(s.note)}</p>` : ''}
        </div>
      </article>`).join('');
  }

  // ---------- controls ----------
  function renderPresets() {
    const el = $('#presets');
    if (!el) return;
    el.innerHTML = Object.entries(WA.PRESETS).map(([key, p]) =>
      `<button type="button" class="preset-btn ${key === activePreset ? 'active' : ''}" data-preset="${key}" title="${esc(p.desc)}" aria-pressed="${key === activePreset}">${esc(p.label)}</button>`
    ).join('');
    $$('.preset-btn', el).forEach(btn => btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (WA.PRESETS[key]) setState(WA.PRESETS[key].values, key);
    }));
  }

  function controlHTML(p) {
    const v = state[p.key];
    const pct = p.max > p.min ? ((v - p.min) / (p.max - p.min)) * 100 : 0;
    return `<div class="ctrl-row" data-row="${p.key}">
      <div class="ctrl-label">
        <label for="ctrl-${p.key}">${esc(p.label)}</label>
        <span class="ctrl-val" id="val-${p.key}">${esc(fmtParam(p, v))}</span>
      </div>
      <input type="range" id="ctrl-${p.key}" data-key="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}" style="--pct:${pct}%" aria-describedby="help-${p.key}">
      <p class="ctrl-help" id="help-${p.key}">${esc(p.help)}</p>
    </div>`;
  }

  function renderControls() {
    const main = $('#controlsMain');
    const adv = $('#controlsAdv');
    if (main) main.innerHTML = WA.PARAMS_MAIN.map(controlHTML).join('');
    if (adv) adv.innerHTML = WA.PARAMS_ADV.map(controlHTML).join('');
    $$('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => {
        const key = inp.getAttribute('data-key');
        const p = paramByKey(key);
        state[key] = parseFloat(inp.value);
        activePreset = null;
        updatePresetButtons();
        updateSliderFill(inp, p);
        const label = $(`#val-${key}`);
        if (label) label.textContent = fmtParam(p, state[key]);
        scheduleRefresh();
      });
    });
  }
  function updateSliderFill(inp, p) {
    const pct = p.max > p.min ? ((parseFloat(inp.value) - p.min) / (p.max - p.min)) * 100 : 0;
    inp.style.setProperty('--pct', pct + '%');
  }
  function syncControls() {
    allParams().forEach(p => {
      const inp = $(`#ctrl-${p.key}`);
      if (!inp) return;
      inp.value = state[p.key];
      updateSliderFill(inp, p);
      const label = $(`#val-${p.key}`);
      if (label) label.textContent = fmtParam(p, state[p.key]);
    });
  }
  function updatePresetButtons() {
    $$('.preset-btn').forEach(btn => {
      const is = btn.getAttribute('data-preset') === activePreset;
      btn.classList.toggle('active', is);
      btn.setAttribute('aria-pressed', is ? 'true' : 'false');
    });
  }
  function setState(values, presetKey) {
    state = Object.assign({}, WA.DEFAULTS, values);
    activePreset = presetKey || null;
    syncControls();
    updatePresetButtons();
    refresh(true);
  }

  // ---------- chart setup ----------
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
    Chart.defaults.animation.duration = 450;
    Chart.defaults.animation.easing = 'easeOutQuart';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) Chart.defaults.animation = false;
  }

  const markerPlugin = {
    id: 'waMarkers',
    afterDatasetsDraw(chart) {
      const cfg = chart.options.plugins && chart.options.plugins.waMarkers;
      if (!cfg) return;
      const { ctx, chartArea, scales } = chart;
      if (!chartArea || !scales) return;
      ctx.save();
      const drawV = m => {
        if (!scales.x || !isFinite(m.value)) return;
        const x = scales.x.getPixelForValue(m.value);
        if (x < chartArea.left - 1 || x > chartArea.right + 1) return;
        ctx.save();
        ctx.beginPath(); ctx.setLineDash(m.dash || [4, 4]); ctx.strokeStyle = m.color || C.amber; ctx.lineWidth = m.width || 1.2;
        ctx.moveTo(x, chartArea.top); ctx.lineTo(x, chartArea.bottom); ctx.stroke(); ctx.setLineDash([]);
        if (m.label) {
          ctx.font = "600 9.5px 'Inter', sans-serif";
          const tw = ctx.measureText(m.label).width;
          let lx = x + 6; if (lx + tw + 8 > chartArea.right) lx = x - tw - 10;
          ctx.fillStyle = m.color || C.amber;
          ctx.fillText(m.label, lx, chartArea.top + 12 + (m.labelOffset || 0));
        }
        ctx.restore();
      };
      const drawH = m => {
        if (!scales.y) return;
        const y = scales.y.getPixelForValue(m.value);
        if (y < chartArea.top - 1 || y > chartArea.bottom + 1) return;
        ctx.save();
        ctx.beginPath(); ctx.setLineDash(m.dash || []); ctx.strokeStyle = m.color || 'rgba(18,36,31,0.35)'; ctx.lineWidth = m.width || 1;
        ctx.moveTo(chartArea.left, y); ctx.lineTo(chartArea.right, y); ctx.stroke();
        ctx.restore();
      };
      (cfg.vertical || []).forEach(drawV);
      (cfg.horizontal || []).forEach(drawH);
      ctx.restore();
    },
  };

  const barLabelPlugin = {
    id: 'waBarLabels',
    afterDatasetsDraw(chart) {
      const fmt = chart.$barLabelFormat;
      if (!fmt) return;
      const { ctx, chartArea } = chart;
      const horizontal = chart.options.indexAxis === 'y';
      ctx.save();
      ctx.font = "600 10px 'Inter', sans-serif";
      ctx.textBaseline = 'middle';
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((el, i) => {
          const raw = ds.data[i];
          if (raw == null) return;
          let value;
          if (Array.isArray(raw)) value = raw[1] - raw[0];
          else if (raw && typeof raw === 'object') value = raw.y;
          else value = Number(raw);
          if (chart.$signed && chart.$signed[i] != null) value = chart.$signed[i];
          if (Math.abs(value) < 0.005) return;
          const txt = fmt(value, i, raw);
          if (!txt) return;
          ctx.fillStyle = chart.$barLabelColor || C.ink2;
          const rect = el.getProps(['x', 'y', 'base', 'width', 'height'], true);
          if (horizontal) {
            const w = ctx.measureText(txt).width;
            let anchor = rect.x;
            if (Array.isArray(raw) && chart.scales.x) {
              anchor = chart.scales.x.getPixelForValue(value >= 0 ? raw[1] : raw[0]);
            }
            const x = value >= 0 ? Math.min(anchor + 5, chartArea.right + 2) : Math.max(anchor - 5 - w, chartArea.left - 2);
            if (x + w > chartArea.right + 10 || x < chartArea.left - 80) return;
            ctx.textAlign = 'left'; ctx.fillText(txt, x, rect.y);
          } else {
            if (rect.height < 8) return;
            ctx.textAlign = 'center';
            const ly = value >= 0 ? Math.max(rect.y - 7, chartArea.top + 8) : Math.min(rect.y + 13, chartArea.bottom - 8);
            ctx.fillText(txt, rect.x, ly);
          }
        });
      });
      ctx.restore();
    },
  };
  if (window.Chart) Chart.register(markerPlugin, barLabelPlugin);

  const charts = {};

  // ---------- chart: waterfall ----------
  function waterfallLabel(i) {
    const chart = charts.waterfall;
    if (!chart || !chart.$wf) return '';
    const compact = chart.width < 560;
    const txt = fmtBn(chart.$wf.bars[i].val, compact ? 1 : 2, true);
    return compact ? txt.replace('€ ', '€').replace(' miljard', '') : txt;
  }

  function buildWaterfall(r) {
    const p = r.input.p, inv = 1 - p;
    const bars = [
      { key: 'gross', label: 'Sociale winst', val: p * r.G_gross * r.A_T, color: C.green,
        desc: 'Waarde van index-, zorg- en pensioenbescherming, gewogen naar inkomen en contant gemaakt.' },
      { key: 'R', label: 'Miljonairsbijdrage', val: -p * r.R_weighted * r.A_T, color: C.purple,
        desc: 'Wat de top 1% extra betaalt, gewogen naar inkomen.' },
      { key: 'F', label: 'Tekort financieren', val: -p * r.F_weighted * r.A_T, color: C.blue,
        desc: 'Als de bescherming meer kost dan de extra miljonairsbijdrage, moet de rest later worden gefinancierd.' },
      { key: 'dwl', label: 'Efficiëntieverlies', val: -p * r.DWL_total * r.A_T, color: C.coral,
        desc: 'Verlies door verstoring van gedrag en door extra saneren.' },
      { key: 'delay', label: 'Uitstelkosten', val: -p * (r.C_interest + r.C_comp), color: C.amber,
        desc: 'Rente, onzekerheid en extra saneren doordat de maatregelen later ingaan.' },
      { key: 'fail', label: 'Risico op mislukking', val: -inv * r.input.Lfail, color: C.coralLight,
        desc: 'Kans dat het akkoord mislukt, maal het verlies daarvan.' },
      { key: 'net', label: 'Verwacht saldo', val: r.expected, color: r.expected >= 0 ? C.greenDark : C.coral, kind: 'total',
        desc: 'Het verwachte saldo over de gekozen periode, ten opzichte van een vroeg akkoord.' },
    ];
    let cum = 0;
    const floats = bars.map(b => {
      if (b.kind === 'total') return [0, b.val];
      const start = cum, end = cum + b.val;
      cum = end;
      return [Math.min(start, end), Math.max(start, end)];
    });
    return { bars, floats };
  }

  function initWaterfall() {
    const el = $('#waterfallChart');
    if (!el || !window.Chart) return;
    const r = M.compute(toModel(state));
    const wf = buildWaterfall(r);
    charts.waterfall = new Chart(el, {
      type: 'bar',
      data: {
        labels: wf.bars.map(b => b.label),
        datasets: [{ label: 'Kansgewogen bijdrage', data: wf.floats, backgroundColor: wf.bars.map(b => b.color), borderRadius: 4, barPercentage: 0.72, categoryPercentage: 0.82 }],
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: items => charts.waterfall.$wf.bars[items[0].dataIndex].label,
              label: ctx => `${fmtBn(charts.waterfall.$wf.bars[ctx.dataIndex].val, 2, true)} (gewogen naar kans)`,
              afterLabel: ctx => { const b = charts.waterfall.$wf.bars[ctx.dataIndex]; return wrapText(b.desc, 46); },
            },
          },
          waMarkers: { vertical: [{ value: 0, color: 'rgba(18,36,31,0.35)', dash: [], width: 1 }] },
        },
        scales: {
          x: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, callback: v => (Math.abs(v) >= 0.05 ? (v > 0 ? '+' : '−') + '€ ' + Math.abs(v).toFixed(1).replace('.', ',') : '0') } },
          y: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 }, color: C.ink2, padding: 6 } },
        },
      },
    });
    charts.waterfall.$wf = wf;
    charts.waterfall.$signed = wf.bars.map(b => b.val);
    charts.waterfall.$barLabelFormat = (v, i) => waterfallLabel(i);
    charts.waterfall.$barLabelColor = C.ink2;
  }
  function updateWaterfall(r) {
    const c = charts.waterfall; if (!c) return;
    const wf = buildWaterfall(r);
    c.data.labels = wf.bars.map(b => b.label);
    c.data.datasets[0].data = wf.floats;
    c.data.datasets[0].backgroundColor = wf.bars.map(b => b.color);
    c.$wf = wf;
    c.$signed = wf.bars.map(b => b.val);
    c.$barLabelFormat = (v, i) => waterfallLabel(i);
    c.update();
  }
  function wrapText(text, width) {
    const words = String(text).split(' '); const lines = []; let line = '';
    words.forEach(w => { if ((line + ' ' + w).trim().length > width) { lines.push(line.trim()); line = w; } else line += ' ' + w; });
    if (line.trim()) lines.push(line.trim());
    return lines.join('\n');
  }

  // ---------- chart: omslagpunt ----------
  function expectedAt(D, r, p) {
    const L = M.lostSavings(D);
    const cd = r.input.cD * D + (r.input.MCPF - 1) * L;
    return p * (r.PV_policy - cd) - (1 - p) * r.input.Lfail;
  }
  function delayGrid() { const xs = []; for (let d = 0; d <= 12; d += 0.5) xs.push(d); return xs; }

  function initBreakEven() {
    const el = $('#breakEvenDelayChart');
    if (!el || !window.Chart) return;
    const r = M.compute(toModel(state));
    const xs = delayGrid();
    charts.breakEven = new Chart(el, {
      type: 'line',
      data: {
        datasets: [{
          label: 'Verwacht saldo', data: xs.map(d => ({ x: d, y: expectedAt(d, r, r.input.p) })),
          borderColor: C.green, backgroundColor: 'rgba(35,105,91,0.09)', borderWidth: 2.4, pointRadius: 0, tension: 0.22, fill: true,
        }],
      },
      options: baseLineOptions(r, xs, true),
    });
  }
  function baseLineOptions(r, xs, includeBreak) {
    const marks = [{ value: r.input.D, color: C.amber, dash: [4, 4], width: 1.2, label: 'jouw uitstel' }];
    if (includeBreak && !r.alwaysLoses && r.maxDelay != null && r.maxDelay > 0 && r.maxDelay <= 12) {
      marks.push({ value: r.maxDelay, color: C.greenDark, dash: [2, 3], width: 1, label: 'omslagpunt' });
    }
    return {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: items => `${fmtNum(items[0].parsed.x)} maanden uitstel`,
            label: ctx => `Verwacht saldo: ${fmtBn(ctx.parsed.y, 2, true)}`,
          },
        },
        waMarkers: {
          horizontal: [{ value: 0, color: 'rgba(18,36,31,0.38)', dash: [], width: 1 }],
          vertical: marks,
        },
      },
      scales: {
        x: { type: 'linear', min: 0, max: 12, grid: { display: false }, border: { display: false }, title: { display: true, text: 'maanden uitstel', color: C.muted, font: { size: 10 } }, ticks: { font: { size: 10.5 }, stepSize: 3 } },
        y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, callback: v => (v > 0 ? '+' : v < 0 ? '−' : '') + '€ ' + Math.abs(v).toFixed(1).replace('.', ',') + ' miljard' } },
      },
    };
  }
  function updateBreakEven(r) {
    const c = charts.breakEven; if (!c) return;
    const xs = delayGrid();
    c.data.datasets[0].data = xs.map(d => ({ x: d, y: expectedAt(d, r, r.input.p) }));
    c.options = baseLineOptions(r, xs, true);
    c.update();
  }

  // ---------- chart: kosten van uitstel ----------
  function delayBars(r) {
    const ds = [3, 6, 9, 12];
    return {
      labels: ds.map(d => `${d} maanden`),
      gap: ds.map(d => M.lostSavings(d)),
      welfare: ds.map(d => r.input.cD * d + (r.input.MCPF - 1) * M.lostSavings(d)),
    };
  }
  function initDelayChart() {
    const el = $('#delayCostChart');
    if (!el || !window.Chart) return;
    const r = M.compute(toModel(state));
    const d = delayBars(r);
    charts.delay = new Chart(el, {
      type: 'bar',
      data: {
        labels: d.labels,
        datasets: [
          { label: 'Extra begrotingstekort', data: d.gap, backgroundColor: C.amber, borderRadius: 5, maxBarThickness: 36 },
          { label: 'Welvaartskosten', data: d.welfare, backgroundColor: C.coral, borderRadius: 5, maxBarThickness: 36 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: true, position: 'bottom', labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'circle', padding: 14, font: { size: 10.5 }, color: C.ink2 } },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${fmtBn(ctx.parsed.y, 2)}` } },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 } } },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, beginAtZero: true, ticks: { font: { size: 10.5 }, callback: v => '€ ' + Number(v).toFixed(1).replace('.', ',') + ' miljard' } },
        },
      },
    });
    charts.delay.$barLabelFormat = v => '€ ' + Number(v).toFixed(1).replace('.', ',');
    charts.delay.$barLabelColor = C.ink2;
  }
  function updateDelayChart(r) {
    const c = charts.delay; if (!c) return;
    const d = delayBars(r);
    c.data.labels = d.labels;
    c.data.datasets[0].data = d.gap;
    c.data.datasets[1].data = d.welfare;
    c.update();
  }

  // ---------- chart: verdeling ----------
  function incidenceData(r) {
    const gs = r.groups.slice(0, -1);
    return {
      labels: gs.map(g => g.key === 'D10a' ? 'D10' : g.key),
      data: gs.map(g => Math.round(g.perHH)),
    };
  }
  function initIncidence() {
    const el = $('#incidenceChart');
    if (!el || !window.Chart) return;
    const r = M.compute(toModel(state));
    const d = incidenceData(r);
    charts.incidence = new Chart(el, {
      type: 'bar',
      data: {
        labels: d.labels,
        datasets: [{ label: 'Netto per huishouden', data: d.data, backgroundColor: d.data.map(v => v >= 0 ? C.green : C.coral), borderRadius: 4, maxBarThickness: 38 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: items => items[0].label === 'D10' ? 'D10 (90–99%)' : items[0].label,
              label: ctx => `Netto: ${fmtEu(ctx.parsed.y, true)} per jaar`,
            },
          },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10.5 }, color: C.ink2 } },
          y: { grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { font: { size: 10.5 }, callback: v => (v > 0 ? '+' : v < 0 ? '−' : '') + '€ ' + Math.abs(v).toFixed(0) } },
        },
      },
    });
  }
  function updateIncidence(r) {
    const c = charts.incidence; if (!c) return;
    const d = incidenceData(r);
    c.data.labels = d.labels;
    c.data.datasets[0].data = d.data;
    c.data.datasets[0].backgroundColor = d.data.map(v => v >= 0 ? C.green : C.coral);
    c.update();
  }

  // ---------- outputs ----------
  function renderFlow(r) {
    const el = $('#flowStrip');
    if (!el) return;
    const s = r.input;
    const S = r.S_total;
    const gap = r.gap;
    const R = s.R;
    const parts = [
      { label: 'Index', val: s.S_index, color: C.green },
      { label: 'Zorg', val: s.S_care, color: C.teal },
      { label: 'Pensioen', val: s.S_pension, color: C.blue },
    ].filter(p => p.val > 0.0001);
    let extra = null;
    if (R > S && S > 0) extra = { label: 'Overschot', val: R - S, color: C.amber };
    const totalRecv = S + (extra ? extra.val : 0);
    const payerTotal = R + Math.max(0, gap);
    const segs = [...parts, ...(extra ? [extra] : [])].map(p => `
      <div class="flow-seg" style="flex:${p.val} 1 0;background:${p.color}" title="${esc(p.label)}: ${fmtBn(p.val, 2)}">${p.val / totalRecv > 0.17 ? esc(p.label) + ' ' + fmtBn(p.val, 1) : ''}</div>`).join('');
    el.innerHTML = `
      <div class="flow-payer">
        <span class="fp-label">Betaald door</span>
        <strong>${fmtBn(payerTotal, 2)}</strong>
        <span class="fp-sub">Top 1%: ${fmtBn(R, 2)}${gap > 0.0001 ? ` · toekomstige financiering: ${fmtBn(gap, 2)}` : ''}${gap < -0.0001 ? ` · overschot: ${fmtBn(-gap, 2)}` : ''}</span>
      </div>
      <div class="flow-arrow" aria-hidden="true">→</div>
      <div class="flow-recv">
        <span class="flow-recv-label">Naar index, zorg en pensioen</span>
        <div class="flow-bar" role="img" aria-label="Verdeling van de sociale bescherming over index, zorg en pensioen">${segs}</div>
        <div class="flow-legend">${parts.map(p => `<span class="flow-legend-item"><span class="swatch" style="background:${p.color}"></span>${esc(p.label)} ${fmtBn(p.val, 2)}</span>`).join('')}</div>
        <p class="flow-side-note">Netto: de top 1% draagt ${fmtBn(r.topNetPay, 2)} bij; de overige 99% ontvangen samen ${fmtBn(r.topNetPay, 2)}.</p>
      </div>`;
  }

  function updateOutputs(r) {
    const s = r.input;
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };

    // resultaat
    const out = $('#outExpected');
    if (out) {
      out.textContent = fmtBn(r.expected, 1, true);
      out.classList.toggle('pos', r.expected > 0.0001);
      out.classList.toggle('neg', r.expected < -0.0001);
    }
    set('#outHorizon', String(s.T));
    set('#outExpectedSub', `ten opzichte van een vroeg akkoord · ${fmtEu(r.perHHAnnualEq, true)} per huishouden per jaar`);
    const verdict = $('#outVerdict');
    if (verdict) {
      verdict.classList.remove('pos', 'neg');
      if (r.alwaysLoses) { verdict.textContent = 'Wachten verliest, zelfs bij 100% kans'; verdict.classList.add('neg'); }
      else if (r.expected > 0.25) { verdict.textContent = 'Wachten loont onder deze aannames'; verdict.classList.add('pos'); }
      else if (r.expected < -0.25) { verdict.textContent = 'Wachten is verlieslatend onder deze aannames'; verdict.classList.add('neg'); }
      else { verdict.textContent = 'Het hangt van de details af'; }
    }

    // statistieken
    set('#statPstar', r.alwaysLoses ? '>100%' : (r.pstar != null ? fmtPct(r.pstar) : '—'));
    set('#statPstarSub', r.alwaysLoses ? 'wachten verliest zelfs bij zekerheid' : 'om quitte te spelen');
    set('#statMaxDelay', r.alwaysLoses ? '—' : (r.maxDelay == null ? 'geen' : `${fmtNum(r.maxDelay)} maanden`));
    set('#statDelayCost', fmtBn(r.C_delay, 1));
    set('#statDelaySub', `${fmtNum(s.D)} ${s.D === 1 ? 'maand' : 'maanden'} · rente, onzekerheid en extra saneren`);
    set('#statFiscalGap', fmtBn(r.L, 1));
    set('#statFiscalSub', 'in 2027 door minder besparing');

    // uitstel-sectie
    const monthGap = M.CONFIG.S2027 / 12;
    const monthWelfare = s.cD + (s.MCPF - 1) * monthGap;
    set('#monthGap', fmtBn(monthGap, 2));
    set('#monthWelfare', fmtBn(monthWelfare, 2));
    set('#dayGap', fmtMillion(monthGap / 30.4));

    // verdeling
    renderFlow(r);
    set('#top1PerHH', fmtEu(Math.round(r.top.perHH / 100) * 100, true));
    set('#top1Pay', fmtBn(s.R, 2));
    set('#top1Receive', fmtBn(r.top.grossBenefit, 2));
    const netLabel = $('#top1NetLabel');
    if (r.topNetPay >= 0) {
      if (netLabel) netLabel.textContent = 'Netto bijdrage';
      set('#top1Net', fmtBn(r.topNetPay, 2));
    } else {
      if (netLabel) netLabel.textContent = 'Netto ontvangst';
      set('#top1Net', fmtBn(-r.topNetPay, 2));
    }
    set('#top1Share', '±' + Math.abs(r.top.pctIncome).toFixed(1).replace('.', ',') + '%');

    // chart badge
    set('#waterfallBadge', `kans ${state.p}%`);

    // calc summary
    const calc = $('#calcSummary');
    if (calc) {
      const rows = [
        ['Sociale winst per jaar', fmtBn(r.G_gross, 2)],
        ['Efficiëntieverlies per jaar', fmtBn(-r.DWL_total, 2, true)],
        ['Netto sociale winst per jaar', fmtBn(r.G_net, 2, true)],
        [`Waarde over ${s.T} jaar`, fmtBn(r.PV_policy, 2, true)],
        ['Kosten van uitstel', fmtBn(-r.C_delay, 2, true)],
        ['Verlies bij mislukking', fmtBn(-s.Lfail, 2, true)],
        ['Kans op akkoord', `${state.p}%`],
        ['Verwacht saldo', fmtBn(r.expected, 2, true)],
      ];
      calc.innerHTML = rows.map(row => `<div class="cb-row"><span>${esc(row[0])}</span><strong>${esc(row[1])}</strong></div>`).join('');
    }
  }

  function updateHeroBase() {
    const r = M.compute(toModel(WA.DEFAULTS));
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
    set('#heroSaldo', fmtBn(r.expected, 1, true));
    set('#heroKans', r.pstar != null ? fmtPct(r.pstar) : '—');
    set('#heroKosten', fmtBn(r.C_delay, 1));
    set('#heroTekort', fmtBn(r.L, 1));
  }

  // ---------- refresh ----------
  let raf = null;
  function scheduleRefresh() {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = null; refresh(false); });
  }
  function refresh(animate) {
    const r = M.compute(toModel(state));
    window.__lastResult = r;
    updateOutputs(r);
    if (window.Chart) {
      updateWaterfall(r);
      updateBreakEven(r);
      updateDelayChart(r);
      updateIncidence(r);
    }
  }

  // ---------- events ----------
  function setupEvents() {
    $('#resetBtn')?.addEventListener('click', () => { setState(WA.DEFAULTS, 'basis'); });
    const download = () => {
      const r = M.compute(toModel(state));
      const payload = {
        titel: 'De prijs van uitstel – aannames en uitkomsten',
        opgehaald: new Date().toISOString(),
        aannames: state,
        uitkomsten: {
          verwachtSaldoMiljard: +r.expected.toFixed(4),
          saldoBijSuccesMiljard: +r.success.toFixed(4),
          saldoBijMislukkingMiljard: +r.failure.toFixed(4),
          benodigdeKans: r.pstar != null ? +r.pstar.toFixed(4) : null,
          maximaalUitstelMaanden: r.maxDelay,
          nettoSocialeWinstPerJaarMiljard: +r.G_net.toFixed(4),
          waardeOverPeriodeMiljard: +r.PV_policy.toFixed(4),
          extraBegrotingstekortMiljard: +r.L.toFixed(4),
          welvaartskostenUitstelMiljard: +r.C_delay.toFixed(4),
          perHuishoudenPerJaarEuro: +r.perHHAnnualEq.toFixed(2),
        },
        vast: { huishoudens: M.CONFIG.N_HH, bbp2026: M.CONFIG.GDP_2026, besparing2027: M.CONFIG.S2027, besparing2028: M.CONFIG.S2028, besparing2029: M.CONFIG.S2029 },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'de-prijs-van-uitstel-aannames.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    };
    $('#downloadBtn')?.addEventListener('click', download);
    document.addEventListener('click', e => {
      const cite = e.target.closest && e.target.closest('a.cite');
      if (cite) { /* anchors bestaan altijd; niets te doen */ }
    });
  }

  function setupScroll() {
    const header = $('#siteHeader');
    const bar = $('#progressBar');
    const sections = ['antwoord', 'simulator', 'uitstel', 'verdeling', 'feiten', 'bronnen'];
    const links = $$('.main-nav a');
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0) + '%';
      header?.classList.toggle('scrolled', y > 12);
      let active = '';
      sections.forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= 140) active = id; });
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + active));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init() {
    renderTimeline();
    renderCases();
    renderSources();
    renderPresets();
    renderControls();
    updateHeroBase();
    if (window.Chart) {
      initWaterfall();
      initBreakEven();
      initDelayChart();
      initIncidence();
    }
    refresh(false);
    setupEvents();
    setupScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
