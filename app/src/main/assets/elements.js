/* Element data for the offline periodic table and molar mass calculator.
   Standard atomic weights (IUPAC, abridged). Values in [ ] are the mass number of the longest-lived isotope. */
(function () {
  'use strict';
  const RAW = `H Hydrogen 1.008|He Helium 4.0026|Li Lithium 6.94|Be Beryllium 9.0122|B Boron 10.81|C Carbon 12.011|
N Nitrogen 14.007|O Oxygen 15.999|F Fluorine 18.998|Ne Neon 20.180|Na Sodium 22.990|Mg Magnesium 24.305|
Al Aluminium 26.982|Si Silicon 28.085|P Phosphorus 30.974|S Sulfur 32.06|Cl Chlorine 35.45|Ar Argon 39.948|
K Potassium 39.098|Ca Calcium 40.078|Sc Scandium 44.956|Ti Titanium 47.867|V Vanadium 50.942|Cr Chromium 51.996|
Mn Manganese 54.938|Fe Iron 55.845|Co Cobalt 58.933|Ni Nickel 58.693|Cu Copper 63.546|Zn Zinc 65.38|
Ga Gallium 69.723|Ge Germanium 72.630|As Arsenic 74.922|Se Selenium 78.971|Br Bromine 79.904|Kr Krypton 83.798|
Rb Rubidium 85.468|Sr Strontium 87.62|Y Yttrium 88.906|Zr Zirconium 91.224|Nb Niobium 92.906|Mo Molybdenum 95.95|
Tc Technetium [98]|Ru Ruthenium 101.07|Rh Rhodium 102.91|Pd Palladium 106.42|Ag Silver 107.87|Cd Cadmium 112.41|
In Indium 114.82|Sn Tin 118.71|Sb Antimony 121.76|Te Tellurium 127.60|I Iodine 126.90|Xe Xenon 131.29|
Cs Caesium 132.91|Ba Barium 137.33|La Lanthanum 138.91|Ce Cerium 140.12|Pr Praseodymium 140.91|Nd Neodymium 144.24|
Pm Promethium [145]|Sm Samarium 150.36|Eu Europium 151.96|Gd Gadolinium 157.25|Tb Terbium 158.93|Dy Dysprosium 162.50|
Ho Holmium 164.93|Er Erbium 167.26|Tm Thulium 168.93|Yb Ytterbium 173.05|Lu Lutetium 174.97|Hf Hafnium 178.49|
Ta Tantalum 180.95|W Tungsten 183.84|Re Rhenium 186.21|Os Osmium 190.23|Ir Iridium 192.22|Pt Platinum 195.08|
Au Gold 196.97|Hg Mercury 200.59|Tl Thallium 204.38|Pb Lead 207.2|Bi Bismuth 208.98|Po Polonium [209]|
At Astatine [210]|Rn Radon [222]|Fr Francium [223]|Ra Radium [226]|Ac Actinium [227]|Th Thorium 232.04|
Pa Protactinium 231.04|U Uranium 238.03|Np Neptunium [237]|Pu Plutonium [244]|Am Americium [243]|Cm Curium [247]|
Bk Berkelium [247]|Cf Californium [251]|Es Einsteinium [252]|Fm Fermium [257]|Md Mendelevium [258]|No Nobelium [259]|
Lr Lawrencium [266]|Rf Rutherfordium [267]|Db Dubnium [268]|Sg Seaborgium [269]|Bh Bohrium [270]|Hs Hassium [269]|
Mt Meitnerium [278]|Ds Darmstadtium [281]|Rg Roentgenium [282]|Cn Copernicium [285]|Nh Nihonium [286]|
Fl Flerovium [289]|Mc Moscovium [290]|Lv Livermorium [293]|Ts Tennessine [294]|Og Oganesson [294]`;

  // Rounded values used in NCERT / board numericals (others: 1 decimal place).
  const EXAM = { H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28,
    P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Cr: 52, Mn: 55, Fe: 56, Co: 59, Cu: 63.5, Zn: 65.4, Br: 80,
    Ag: 108, I: 127, Ba: 137, Pt: 195, Au: 197, Hg: 200.6, Pb: 207 };

  // Real ground-state configurations that break the simple filling order (NCERT values).
  const EXCEPT = {
    24: '[Ar] 3d5 4s1', 29: '[Ar] 3d10 4s1', 41: '[Kr] 4d4 5s1', 42: '[Kr] 4d5 5s1', 44: '[Kr] 4d7 5s1',
    45: '[Kr] 4d8 5s1', 46: '[Kr] 4d10', 47: '[Kr] 4d10 5s1', 57: '[Xe] 5d1 6s2', 58: '[Xe] 4f1 5d1 6s2',
    64: '[Xe] 4f7 5d1 6s2', 78: '[Xe] 4f14 5d9 6s1', 79: '[Xe] 4f14 5d10 6s1', 89: '[Rn] 6d1 7s2',
    90: '[Rn] 6d2 7s2', 91: '[Rn] 5f2 6d1 7s2', 92: '[Rn] 5f3 6d1 7s2', 93: '[Rn] 5f4 6d1 7s2',
    96: '[Rn] 5f7 6d1 7s2'
  };
  const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const NOBLE = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
  const LVAL = { s: 0, p: 1, d: 2, f: 3 };

  function fill(z) {
    const out = [];
    let left = z;
    for (const o of ORDER) {
      if (left <= 0) break;
      const n = Math.min(CAP[o[1]], left);
      out.push([o, n]); left -= n;
    }
    return out;
  }
  function configOf(z) {
    if (EXCEPT[z]) return EXCEPT[z];
    let core = null;
    for (const [nz, sym] of NOBLE) { if (z > nz) { core = [nz, sym]; break; } }
    const all = fill(z);
    const coreSet = core ? fill(core[0]) : [];
    const rest = all.slice(coreSet.length);
    // the last core subshell may be partly the same subshell? (never: noble gases end on full p or 1s)
    rest.sort((a, b) => (+a[0][0] - +b[0][0]) || (LVAL[a[0][1]] - LVAL[b[0][1]]));
    return (core ? '[' + core[1] + '] ' : '') + rest.map(([o, n]) => o + n).join(' ');
  }

  const PERIOD_END = [2, 10, 18, 36, 54, 86, 118];
  function place(z) {
    let p = 0;
    while (z > PERIOD_END[p]) p++;
    const period = p + 1, start = p === 0 ? 1 : PERIOD_END[p - 1] + 1, k = z - start; // k: 0-based index in period
    if (period === 1) return { period, group: z === 1 ? 1 : 18, block: 's' };
    if (k < 2) return { period, group: k + 1, block: 's' };
    if (period <= 3) return { period, group: k + 11, block: 'p' };
    if (period <= 5) {
      if (k < 12) return { period, group: k + 1, block: 'd' };
      return { period, group: k + 1, block: 'p' };
    }
    // periods 6 and 7: La/Ac in group 3, then 14 f-block elements (NCERT layout)
    if (k === 2) return { period, group: 3, block: 'd' };
    if (k < 17) return { period, group: 0, block: 'f', fIndex: k - 3 };
    const g = k - 14 + 1;
    return { period, group: g, block: g <= 12 ? 'd' : 'p' };
  }

  const KIND = {
    1: 'Alkali metal', 2: 'Alkaline earth metal', 17: 'Halogen', 18: 'Noble gas'
  };
  const NONMETAL = new Set(['H', 'C', 'N', 'O', 'P', 'S', 'Se', 'F', 'Cl', 'Br', 'I', 'At', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']);
  const METALLOID = new Set(['B', 'Si', 'Ge', 'As', 'Sb', 'Te']);

  const ELEMENTS = RAW.replace(/\n/g, '').split('|').map((row, i) => {
    const [sym, name, m] = row.trim().split(' ');
    const z = i + 1;
    const radioactive = m.startsWith('[');
    const mass = parseFloat(m.replace(/[[\]]/g, ''));
    const pos = place(z);
    let kind;
    if (sym === 'H') kind = 'Non-metal';
    else if (pos.block === 'f') kind = pos.period === 6 ? 'Lanthanoid (f-block)' : 'Actinoid (f-block)';
    else if (pos.block === 'd') kind = 'Transition element (d-block)';
    else if (KIND[pos.group]) kind = KIND[pos.group];
    else if (METALLOID.has(sym)) kind = 'Metalloid';
    else if (NONMETAL.has(sym)) kind = 'Non-metal';
    else kind = 'Metal';
    return {
      z, sym, name, mass, radioactive, massText: radioactive ? '[' + mass + ']' : m,
      exam: EXAM[sym] != null ? EXAM[sym] : Math.round(mass * 10) / 10, examListed: EXAM[sym] != null,
      config: configOf(z), predicted: z > 103, ...pos, kind
    };
  });
  const BY_SYM = {};
  ELEMENTS.forEach((e) => { BY_SYM[e.sym] = e; });

  // ------------------------------------------------------------ molar mass
  // Understands CuSO4.5H2O, CuSO4·5H2O, K4[Fe(CN)6], Ca3(PO4)2, (NH4)2SO4, CH3COOH; ignores charges like SO4^2-.
  function parseFormula(input) {
    let s = String(input || '').trim()
      .replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))
      .replace(/\s+/g, '')
      .replace(/\^?\d*[+-]$/, '')            // charge at the end
      .replace(/[{]/g, '(').replace(/[}]/g, ')');
    if (!s) throw new Error('Type a formula, e.g. CuSO4.5H2O');
    const parts = s.split(/[.·•*]/);
    const total = {};
    for (let part of parts) {
      if (!part) continue;
      let mult = 1;
      const lead = part.match(/^(\d+)(?=[A-Z([])/);
      if (lead) { mult = +lead[1]; part = part.slice(lead[1].length); }
      const counts = parseGroup(part);
      for (const k in counts) total[k] = (total[k] || 0) + counts[k] * mult;
    }
    if (!Object.keys(total).length) throw new Error('No elements found');
    return total;
  }
  function parseGroup(s) {
    let i = 0;
    function num() {
      const m = s.slice(i).match(/^\d+/);
      if (!m) return 1;
      i += m[0].length; return +m[0];
    }
    function seq(close) {
      const counts = {};
      while (i < s.length) {
        const c = s[i];
        if (c === '(' || c === '[') {
          i++;
          const inner = seq(c === '(' ? ')' : ']');
          const n = num();
          for (const k in inner) counts[k] = (counts[k] || 0) + inner[k] * n;
        } else if (c === ')' || c === ']') {
          if (c !== close) throw new Error('Brackets do not match');
          i++; return counts;
        } else if (/[A-Z]/.test(c)) {
          let sym = c; i++;
          if (i < s.length && /[a-z]/.test(s[i])) { sym += s[i]; i++; }
          if (!BY_SYM[sym]) throw new Error('Unknown element: ' + sym);
          const n = num();
          counts[sym] = (counts[sym] || 0) + n;
        } else {
          throw new Error('Cannot read "' + c + '" — use capital letters for elements, e.g. NaCl, not nacl');
        }
      }
      if (close) throw new Error('A bracket is not closed');
      return counts;
    }
    return seq(null);
  }
  function molarMass(formula, useExam) {
    const counts = parseFormula(formula);
    const rows = Object.keys(counts).map((sym) => {
      const e = BY_SYM[sym], am = useExam ? e.exam : e.mass;
      return { sym, name: e.name, n: counts[sym], am, sub: am * counts[sym] };
    });
    const total = rows.reduce((a, r) => a + r.sub, 0);
    rows.forEach((r) => { r.pct = (100 * r.sub) / total; });
    return { rows, total };
  }

  window.Elements = { ELEMENTS, BY_SYM, molarMass, parseFormula, configOf };
})();
