/* Chemistry AI — offline tools: periodic table and molar mass calculator. Works without internet or a key. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { ELEMENTS, BY_SYM, molarMass } = window.Elements;
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const prettyConfig = (c) => c.replace(/([spdf])(\d+)/g, (_, l, n) => l + n.replace(/\d/g, (d) => SUP[d]));
  const prettyFormula = (f) => f.replace(/[.*]/g, '·').replace(/([A-Za-z)\]])(\d+)/g, (_, a, n) => a + n.replace(/\d/g, (d) => SUB[+d]));
  const fmt = (x, d) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(/\.?0+$/, '');

  let selected = null, useExam = true;

  function buildTable() {
    const grid = $('#ptGrid');
    grid.innerHTML = '';
    // group numbers
    for (let g = 1; g <= 18; g++) {
      const h = document.createElement('div');
      h.className = 'pt-gnum'; h.textContent = g;
      h.style.gridColumn = g; h.style.gridRow = 1;
      grid.appendChild(h);
    }
    ELEMENTS.forEach((e) => {
      const b = document.createElement('button');
      b.className = 'pt-el b-' + e.block + (e.radioactive ? ' radio' : '');
      b.innerHTML = '<i>' + e.z + '</i><b>' + e.sym + '</b>';
      if (e.block === 'f') {
        b.style.gridColumn = 4 + e.fIndex;
        b.style.gridRow = e.period === 6 ? 10 : 11;
      } else {
        b.style.gridColumn = e.group;
        b.style.gridRow = e.period + 1;
      }
      b.dataset.sym = e.sym;
      b.onclick = () => showElement(e.sym);
      grid.appendChild(b);
    });
    const gap = document.createElement('div');
    gap.className = 'pt-gap'; gap.style.gridRow = 9; gap.style.gridColumn = '1 / span 18';
    grid.appendChild(gap);
    [[10, 'Lanthanoids 58–71'], [11, 'Actinoids 90–103']].forEach(([r, t]) => {
      const l = document.createElement('div');
      l.className = 'pt-flabel'; l.textContent = t;
      l.style.gridRow = r; l.style.gridColumn = '1 / span 3';
      grid.appendChild(l);
    });
  }

  function showElement(sym) {
    const e = BY_SYM[sym];
    if (!e) return;
    selected = sym;
    document.querySelectorAll('.pt-el.on').forEach((b) => b.classList.remove('on'));
    const btn = document.querySelector('.pt-el[data-sym="' + sym + '"]');
    if (btn) btn.classList.add('on');
    const where = e.block === 'f'
      ? 'Period ' + e.period + ', f-block'
      : 'Group ' + e.group + ', Period ' + e.period + ', ' + e.block + '-block';
    $('#ptInfo').innerHTML =
      '<div class="pt-big b-' + e.block + '"><i>' + e.z + '</i><b>' + esc(e.sym) + '</b><small>' + esc(e.massText) + '</small></div>'
      + '<div class="pt-facts"><h3>' + esc(e.name) + '</h3>'
      + '<p>' + esc(e.kind) + '</p>'
      + '<p>' + where + '</p>'
      + '<p>Atomic mass: <b>' + esc(e.massText) + '</b>' + (e.radioactive ? ' (radioactive; most stable isotope)' : '')
      + (e.examListed && e.exam !== e.mass ? ' · in numericals ≈ <b>' + e.exam + '</b>' : '') + '</p>'
      + '<p>Configuration: <b>' + esc(prettyConfig(e.config)) + '</b>' + (e.predicted ? ' (predicted)' : '') + '</p>'
      + '<div class="btns"><button class="pill primary" id="ptAsk">Ask about ' + esc(e.name) + '</button>'
      + '<button class="pill" id="ptAdd">+ Add to calculator</button></div></div>';
    $('#ptInfo').hidden = false;
    $('#ptHint').hidden = true;
    $('#ptAsk').onclick = () => {
      close();
      window.App.ask('Tell me the important exam facts about ' + e.name + ' (' + e.sym + ', Z = ' + e.z + '): '
        + 'electronic configuration, position in the periodic table, common oxidation states, and its important '
        + 'compounds and reactions in the Class 11–12 syllabus.', 'ask');
    };
    $('#ptAdd').onclick = () => {
      const i = $('#mmInput');
      i.value = (i.value || '') + e.sym;
      setTab('mm'); calc();
    };
  }

  function calc() {
    const v = $('#mmInput').value;
    const out = $('#mmOut');
    if (!v.trim()) { out.innerHTML = ''; return; }
    try {
      const r = molarMass(v, useExam);
      out.innerHTML = '<div class="mm-total"><span>' + esc(prettyFormula(v.trim())) + '</span><b>' + fmt(r.total, 2)
        + ' g mol⁻¹</b></div>'
        + '<table class="mm-table"><tr><th>Element</th><th>Atoms</th><th>Atomic mass</th><th>Mass</th><th>% by mass</th></tr>'
        + r.rows.map((x) => '<tr><td><b>' + x.sym + '</b> ' + esc(x.name) + '</td><td>' + x.n + '</td><td>' + fmt(x.am, 3)
          + '</td><td>' + fmt(x.sub, 2) + '</td><td>' + fmt(x.pct, 2) + '%</td></tr>').join('')
        + '</table>'
        + '<p class="small">' + r.rows.map((x) => x.n + ' × ' + fmt(x.am, 3)).join(' + ') + ' = ' + fmt(r.total, 2) + '</p>';
    } catch (e) {
      out.innerHTML = '<p class="mm-err">' + esc(e.message) + '</p>';
    }
  }

  // [name, symbol, value]  (symbols and values use plain text with Unicode super/subscripts)
  const K_CONST = [
    ['Avogadro constant', 'Nₐ', '6.02214076 × 10²³ mol⁻¹ (exact)'],
    ['Gas constant', 'R', '8.314462618 J K⁻¹ mol⁻¹ (exact)'],
    ['', '', '0.082057 L atm K⁻¹ mol⁻¹'],
    ['', '', '0.083145 L bar K⁻¹ mol⁻¹'],
    ['', '', '1.987 cal K⁻¹ mol⁻¹'],
    ['Faraday constant', 'F', '96485.33212 C mol⁻¹ (exact) ≈ 96500'],
    ['Planck constant', 'h', '6.62607015 × 10⁻³⁴ J s (exact)'],
    ['Speed of light', 'c', '2.99792458 × 10⁸ m s⁻¹ (exact)'],
    ['Boltzmann constant', 'k_B', '1.380649 × 10⁻²³ J K⁻¹ (exact)'],
    ['Elementary charge', 'e', '1.602176634 × 10⁻¹⁹ C (exact)'],
    ['Electron mass', 'mₑ', '9.1093837 × 10⁻³¹ kg'],
    ['Proton mass', 'mₚ', '1.67262192 × 10⁻²⁷ kg'],
    ['Neutron mass', 'mₙ', '1.67492750 × 10⁻²⁷ kg'],
    ['Atomic mass unit', 'u', '1.66053907 × 10⁻²⁷ kg'],
    ['Vacuum permittivity', 'ε₀', '8.8541878 × 10⁻¹² F m⁻¹'],
    ['Bohr radius', 'a₀', '5.29177 × 10⁻¹¹ m = 52.9 pm'],
    ['Rydberg constant', 'R∞', '1.0973732 × 10⁷ m⁻¹'],
    ['Rydberg (hydrogen)', 'R_H', '109677 cm⁻¹ ; 2.18 × 10⁻¹⁸ J = 13.6 eV'],
    ['Bohr magneton', 'μ_B (1 BM)', '9.2740 × 10⁻²⁴ J T⁻¹'],
    ['Standard gravity', 'g', '9.80665 m s⁻²']
  ];
  const K_ROOM = [
    ['2.303 RT/F', '', '0.05916 V ≈ 0.059 V'],
    ['RT/F', '', '0.02569 V'],
    ['RT', '', '2.479 kJ mol⁻¹'],
    ['k_B T', '', '4.116 × 10⁻²¹ J'],
    ['Ionic product of water', 'K_w', '1.0 × 10⁻¹⁴'],
    ['Cryoscopic constant of water', 'K_f', '1.86 K kg mol⁻¹'],
    ['Ebullioscopic constant of water', 'K_b', '0.52 K kg mol⁻¹'],
    ['Molar volume of ideal gas, 273.15 K, 1 atm', 'V_m', '22.414 L mol⁻¹'],
    ['Molar volume of ideal gas, 273.15 K, 1 bar', 'V_m', '22.711 L mol⁻¹'],
    ['Molar volume of ideal gas, 298.15 K, 1 bar', 'V_m', '24.790 L mol⁻¹']
  ];
  const K_CONV = [
    ['1 eV', '', '1.602177 × 10⁻¹⁹ J = 96.485 kJ mol⁻¹'],
    ['1 cm⁻¹', '', '1.98645 × 10⁻²³ J = 11.963 J mol⁻¹'],
    ['hc', '', '1239.84 eV nm (λ in nm ↔ E in eV)'],
    ['1 hartree', 'Eₕ', '27.2114 eV = 2625.5 kJ mol⁻¹'],
    ['1 cal', '', '4.184 J'],
    ['1 L atm', '', '101.325 J'],
    ['1 atm', '', '101325 Pa = 1.01325 bar = 760 mm Hg'],
    ['1 bar', '', '10⁵ Pa'],
    ['1 Å', '', '10⁻¹⁰ m = 100 pm'],
    ['1 debye', 'D', '3.33564 × 10⁻³⁰ C m'],
    ['0 °C', '', '273.15 K'],
    ['1 Ci', '', '3.7 × 10¹⁰ Bq'],
    ['ln x', '', '2.303 log x']
  ];
  function buildConstants() {
    const t = (x) => esc(x).replace(/_([A-Za-z]+)/g, '<sub>$1</sub>');
    const fill = (id, rows) => {
      $(id).innerHTML = rows.map(([n, sym, v]) => '<tr><td>' + t(n) + (sym ? ' <b>' + t(sym) + '</b>' : '')
        + '</td><td>' + t(v) + '</td></tr>').join('');
    };
    fill('#kConst', K_CONST); fill('#kRoom', K_ROOM); fill('#kConv', K_CONV);
  }

  function setTab(t) {
    if (t === 'k' && !$('#kConst').childElementCount) buildConstants();
    $('#kPane').hidden = t !== 'k';
    document.querySelectorAll('#toolTabs button').forEach((b) => b.classList.toggle('on', b.dataset.v === t));
    $('#ptPane').hidden = t !== 'pt';
    $('#mmPane').hidden = t !== 'mm';
  }

  function open(tab) {
    if (!$('#ptGrid').childElementCount) buildTable();
    setTab(tab || 'pt');
    $('#tools').hidden = false;
  }
  function close() { $('#tools').hidden = true; }

  function init() {
    document.querySelectorAll('#toolTabs button').forEach((b) => { b.onclick = () => setTab(b.dataset.v); });
    $('#mmInput').addEventListener('input', calc);
    document.querySelectorAll('#mmMode button').forEach((b) => {
      b.onclick = () => {
        useExam = b.dataset.v === 'exam';
        document.querySelectorAll('#mmMode button').forEach((x) => x.classList.toggle('on', x === b));
        calc();
      };
    });
    document.querySelectorAll('.mm-ex').forEach((b) => {
      b.onclick = () => { $('#mmInput').value = b.dataset.f; calc(); };
    });
    $('#mmClear').onclick = () => { $('#mmInput').value = ''; calc(); $('#mmInput').focus(); };
    $('#toolsBack').onclick = close;
  }

  window.Tools = { open, close, isOpen: () => !$('#tools').hidden, showElement };
  document.addEventListener('DOMContentLoaded', init);
})();
