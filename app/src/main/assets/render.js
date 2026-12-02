/* Turns the AI's answer (Markdown + LaTeX/\ce{} chemistry + ```smiles structures + ```svg diagrams) into safe HTML. */
(function () {
  'use strict';

  marked.setOptions({ gfm: true, breaks: false });

  // Placeholders use "§" so Markdown leaves them alone.
  const PH = (k, i) => '§' + k + i + '§';

  function renderTex(tex, display) {
    try {
      return katex.renderToString(tex, {
        displayMode: display, throwOnError: false, strict: 'ignore', trust: false,
        output: 'html', maxExpand: 500,
        macros: { '\\degree': '^\\circ', '\\ohm': '\\Omega', '\\micro': '\\mu', '\\deg': '^\\circ' }
      });
    } catch (e) {
      const s = document.createElement('span');
      s.className = 'math-err';
      s.textContent = tex;
      return s.outerHTML;
    }
  }

  // ------------------------------------------------------------ structures (SMILES -> skeletal formula)
  // The AI writes one item per line inside a ```smiles block:
  //   CC(C)=O | Acetone                          -> one molecule with a name under it
  //   C1=CC=CC=C1>>C1=CC=C(Br)C=C1 | Br2, FeBr3  -> a reaction, text over the arrow
  const molCache = new Map();
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const subDigits = (t) => t.replace(/([A-Za-z)\]])(\d+)/g, (_, a, d) => a + d.replace(/\d/g, (c) => SUBS[+c]));
  const escT = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let molDrawer = null, rxnDrawer = null;

  function tidySvg(svg, scale) {
    svg.querySelectorAll('style').forEach((st) => st.remove());
    svg.removeAttribute('style');
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    if (vb.length === 4 && vb[2] > 0) {
      svg.setAttribute('width', Math.round(vb[2] * scale));
      svg.setAttribute('height', Math.round(vb[3] * scale));
    }
    svg.setAttribute('class', 'mol-svg');
    return svg.outerHTML;
  }

  function drawOne(line) {
    if (molCache.has(line)) return molCache.get(line);
    const bar = line.indexOf('|');
    const code = (bar >= 0 ? line.slice(0, bar) : line).trim().replace(/\s+/g, '');
    const label = bar >= 0 ? line.slice(bar + 1).trim() : '';
    let html = '';
    const fail = () => '<figure class="mol bad"><code>' + escT(code) + '</code>'
      + (label ? '<figcaption>' + escT(label) + '</figcaption>' : '') + '<small>(could not draw this structure)</small></figure>';
    try {
      if (!window.SmilesDrawer) throw new Error('no drawer');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      if (code.indexOf('>') >= 0) {
        if (!rxnDrawer) rxnDrawer = new SmilesDrawer.ReactionDrawer({ scale: 1, fontSize: 9, fontFamily: 'Arial, Helvetica, sans-serif' },
          { bondThickness: 1.3, fontSizeLarge: 10, padding: 6 });
        let ok = false;
        // text above the arrow before ";" , below after it: "Br2, FeBr3 ; 300 K"
        const parts = label.split(';');
        SmilesDrawer.parseReaction(code, (r) => {
          rxnDrawer.draw(r, svg, 'light', null, subDigits((parts[0] || '').trim()), subDigits((parts[1] || '').trim()));
          ok = true;
        }, () => {});
        html = ok ? '<figure class="mol rxn">' + tidySvg(svg, 1.25) + '</figure>' : fail();
      } else {
        if (!molDrawer) molDrawer = new SmilesDrawer.SvgDrawer({ scale: 1, bondThickness: 1.3, padding: 8, compactDrawing: false });
        let ok = false;
        SmilesDrawer.parse(code, (t) => { molDrawer.draw(t, svg, 'light'); ok = true; }, () => {});
        html = ok ? '<figure class="mol">' + tidySvg(svg, 1.25)
          + (label ? '<figcaption>' + escT(label) + '</figcaption>' : '') + '</figure>' : fail();
      }
    } catch (e) { html = fail(); }
    molCache.set(line, html);
    return html;
  }

  function drawStructures(block) {
    const lines = block.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    if (!lines.length) return '';
    return '<div class="mols">' + lines.map(drawOne).join('') + '</div>';
  }

  function cleanSvg(src) {
    let s = src.trim();
    const a = s.indexOf('<svg'), b = s.lastIndexOf('</svg>');
    if (a < 0 || b < a) return '';
    s = s.slice(a, b + 6);
    const safe = DOMPurify.sanitize(s, {
      USE_PROFILES: { svg: true, svgFilters: true },
      FORBID_TAGS: ['foreignObject', 'image', 'use', 'a', 'animate', 'set'],
      FORBID_ATTR: ['href', 'xlink:href', 'style']
    });
    if (!safe || safe.indexOf('<svg') < 0) return '';
    // make it scale with the screen
    return safe.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1');
  }

  /**
   * @param {string} md       the answer text so far
   * @param {boolean} partial true while the answer is still arriving
   */
  function render(md, partial) {
    let text = String(md || '');
    const svgs = [], maths = [], mols = [];

    // 0. ```smiles structures (a half-written block at the end is shown as "drawing…")
    text = text.replace(/```\s*(?:smiles|smi|structure)\s*\n([\s\S]*?)```/gi, (_, b) => {
      mols.push(b);
      return '\n\n' + PH('K', mols.length - 1) + '\n\n';
    });
    let drawingMol = false;
    if (partial) {
      const open = text.search(/```\s*(?:smiles|smi|structure)\s*(\n|$)/i);
      if (open >= 0) { text = text.slice(0, open); drawingMol = true; }
    }

    // 1. ```svg diagrams (a half-written one at the end is shown as "drawing…")
    text = text.replace(/```\s*(?:svg|xml|html)?\s*\n?(\s*<svg[\s\S]*?<\/svg>)\s*```/gi, (_, s) => {
      svgs.push(s);
      return '\n\n' + PH('S', svgs.length - 1) + '\n\n';
    });
    text = text.replace(/(^|\n)(<svg[\s\S]*?<\/svg>)/g, (_, pre, s) => {
      svgs.push(s);
      return pre + '\n' + PH('S', svgs.length - 1) + '\n';
    });
    let drawing = false;
    if (partial) {
      const open = text.search(/```\s*(?:svg|xml|html)?\s*\n?\s*<svg|(^|\n)<svg/i);
      if (open >= 0) { text = text.slice(0, open); drawing = true; }
    }

    // 2. Protect code blocks from math parsing
    const codes = [];
    text = text.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => { codes.push(m); return PH('C', codes.length - 1); });

    // 3. Math: $$..$$, \[..\], \(..\), $..$
    const keep = (tex, disp) => { maths.push([tex, disp]); return PH(disp ? 'D' : 'M', maths.length - 1); };
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => '\n\n' + keep(t.trim(), true) + '\n\n');
    text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => '\n\n' + keep(t.trim(), true) + '\n\n');
    text = text.replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => keep(t.trim(), false));
    text = text.replace(/(^|[^\\$])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_, pre, t) => pre + keep(t, false));
    if (partial) {
      // hide an unfinished $$ block at the very end so raw LaTeX does not flash
      const k = text.lastIndexOf('$$');
      if (k >= 0) text = text.slice(0, k);
    }

    text = text.replace(/§C(\d+)§/g, (_, i) => codes[+i]);

    // 4. Markdown -> HTML -> sanitise
    let html = marked.parse(text);
    html = DOMPurify.sanitize(html, { FORBID_TAGS: ['style', 'form', 'input', 'img', 'iframe'], FORBID_ATTR: ['style'] });

    // 5. Put math and diagrams back
    html = html.replace(/<p>\s*§D(\d+)§\s*<\/p>/g, (_, i) => renderTex(maths[+i][0], true));
    html = html.replace(/§([DM])(\d+)§/g, (_, k, i) => renderTex(maths[+i][0], k === 'D'));
    html = html.replace(/<p>\s*§S(\d+)§\s*<\/p>|§S(\d+)§/g, (_, a, b) => {
      const svg = cleanSvg(svgs[+(a || b)]);
      return svg ? '<div class="diagram">' + svg + '</div>' : '';
    });
    html = html.replace(/<p>\s*§K(\d+)§\s*<\/p>|§K(\d+)§/g, (_, a, b) => drawStructures(mols[+(a || b)]));
    if (drawing) html += '<p class="drawing">✏️ Drawing the diagram…</p>';
    if (drawingMol) html += '<p class="drawing">🧪 Drawing the structure…</p>';
    return html;
  }

    /** Shrinks long display equations (down to 72%) so a whole reaction fits the phone width; longer ones still scroll. */
  function fit(root) {
    (root || document).querySelectorAll('.katex-display').forEach((d) => {
      const k = d.firstElementChild;
      if (!k || !d.clientWidth) return;
      k.style.fontSize = '';
      const over = k.scrollWidth / d.clientWidth;
      if (over > 1.01) k.style.fontSize = Math.max(0.72, 0.99 / over).toFixed(3) + 'em';
    });
  }

  window.ChemRender = { render, drawStructures, fit };
})();
