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

  function setTab(t) {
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
