/* Chemistry AI — uploaded PDFs: answer sheets to be checked, question papers, any question (up to 1 GB each).
   Pages are drawn by the phone; the whole PDF (up to 30 pages) or the pages picked here go with the question. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PA = () => window.PA || window.MockPA;
  const MAX_PAGES = 30;

  const V = { list: [], doc: null, page: 1, want: 0, importing: false };

  function call(name, ...args) {
    try { return PA()[name](...args); } catch (e) { window.App.toast('Error: ' + e.message); return null; }
  }
  function size(b) {
    if (!b) return '';
    return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : (b / 1048576).toFixed(1) + ' MB';
  }

  // ------------------------------------------------------------------ list
  function load() {
    try { V.list = JSON.parse(call('listPdfs') || '[]'); } catch (e) { V.list = []; }
  }
  function showList() {
    load();
    $('#pdfViewer').hidden = true;
    $('#pdfLib').hidden = false;
    $('#pdfAdd').hidden = false;
    $('#pdfTitle').textContent = 'My uploaded PDFs';
    const box = $('#pdfList');
    box.innerHTML = '';
    if (!V.list.length) {
      box.innerHTML = '<p class="small center pdf-empty">No PDFs yet. Upload your answer sheet or a question PDF.</p>';
    }
    V.list.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'pdf-row';
      row.innerHTML = '<div class="pdf-ic">PDF</div><div class="pdf-meta"><b>' + esc(d.name) + '</b><small>'
        + d.pages + ' pages' + (d.size ? ' · ' + size(d.size) : '') + '</small></div><button class="del" aria-label="Remove">✕</button>';
      row.onclick = (e) => {
        if (e.target.closest('.del')) return;
        openDoc(d);
      };
      row.querySelector('.del').onclick = () => {
        const b = row.querySelector('.del');
        if (!b.dataset.armed) {
          b.dataset.armed = '1'; b.textContent = 'Remove?'; b.classList.add('armed');
          setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = '✕'; b.classList.remove('armed'); } }, 3000);
          return;
        }
        call('deletePdf', d.id);
        V.list = V.list.filter((x) => x.id !== d.id);
        row.remove();
        window.App.toast('Removed');
      };
      box.appendChild(row);
    });
  }

  function open() {
    showList();
    $('#pdfPage').hidden = false;
  }
  function close() { $('#pdfPage').hidden = true; }
  function isOpen() { return !$('#pdfPage').hidden; }
  function back() {
    if (!$('#pdfViewer').hidden) { showList(); return; }
    close();
  }

  // ------------------------------------------------------------------ adding
  function add() {
    if (V.importing) { window.App.toast('Still adding the last PDF…'); return; }
    call('pickPdf');
  }
  function progress(p) {
    V.importing = true;
    $('#pdfPage').hidden = false;
    const bar = $('#pdfProgress');
    bar.hidden = false;
    bar.querySelector('span').textContent = p > 0 ? 'Adding the PDF… ' + p + '%' : 'Opening the PDF…';
    bar.querySelector('i').style.width = Math.max(4, p) + '%';
  }
  function added(json) {
    V.importing = false;
    $('#pdfProgress').hidden = true;
    let d;
    try { d = JSON.parse(json); } catch (e) { return; }
    window.App.toast('Uploaded: ' + d.name + ' (' + d.pages + (d.pages === 1 ? ' page)' : ' pages)'));
    $('#pdfPage').hidden = false;
    load();
    openDoc(d);
  }
  function failed(msg) {
    V.importing = false;
    $('#pdfProgress').hidden = true;
    window.App.toast(msg || 'Could not open that PDF.');
  }

  // ------------------------------------------------------------------ viewer
  function openDoc(d) {
    V.doc = d;
    $('#pdfLib').hidden = true;
    $('#pdfViewer').hidden = false;
    $('#pdfAdd').hidden = true;
    $('#pdfTitle').textContent = d.name;
    $('#pdfCount').textContent = '/ ' + d.pages;
    $('#pdfGo').max = d.pages;
    $('#pdfMore').open = d.pages > MAX_PAGES;
    go(1);
    whole();
  }
  function clamp(n) { return Math.max(1, Math.min(V.doc.pages, n | 0)); }
  function go(n) {
    if (!V.doc) return;
    V.page = clamp(n);
    V.want = V.page;
    $('#pdfGo').value = V.page;
    $('#pdfImgBox').classList.add('loading');
    $('#pdfErr').hidden = true;
    call('pdfPage', V.doc.id, V.page);
    selInfo();
  }
  function pageReady(id, page, url, err) {
    if (!V.doc || id !== V.doc.id || page !== V.want) return;
    $('#pdfImgBox').classList.remove('loading');
    if (err) {
      $('#pdfImg').removeAttribute('src');
      $('#pdfErr').textContent = err; $('#pdfErr').hidden = false;
      return;
    }
    $('#pdfImg').src = url;
  }

  /** default: the whole PDF (or its first 30 pages) */
  function whole() {
    $('#pdfFrom').value = 1;
    $('#pdfTo').value = Math.min(V.doc.pages, MAX_PAGES);
    selInfo();
  }
  function range() {
    let f = clamp(+$('#pdfFrom').value || V.page), t = clamp(+$('#pdfTo').value || f);
    if (t < f) [f, t] = [t, f];
    return [f, t];
  }
  function selInfo() {
    if (!V.doc) return;
    const [f, t] = range(), n = t - f + 1;
    const el = $('#pdfSelInfo');
    const all = f === 1 && t === V.doc.pages;
    el.textContent = n > MAX_PAGES
      ? 'Too many: up to ' + MAX_PAGES + ' pages can be sent at once. Pick the pages below.'
      : all ? (n === 1 ? 'The whole PDF (1 page) will be sent.' : 'The whole PDF (' + n + ' pages) will be sent.')
        : (n === 1 ? 'Only page ' + f : 'Pages ' + f + '–' + t + ' (' + n + ' pages)') + ' will be sent.'
          + (V.doc.pages > MAX_PAGES && f === 1 && t === MAX_PAGES ? ' This PDF has ' + V.doc.pages + ' pages; up to '
          + MAX_PAGES + ' go at once — ask again with the next pages.' : '');
    el.classList.toggle('bad', n > MAX_PAGES);
  }

  /** Picks the pages and either asks right away (text given) or puts them in the question box. */
  function use(mode, text) {
    const [f, t] = range();
    if (t - f + 1 > MAX_PAGES) { window.App.toast('Up to ' + MAX_PAGES + ' pages at once — pick fewer pages'); return; }
    close();
    window.App.usePdf(V.doc.id, V.doc.name, f, t, mode, text);
  }

  function init() {
    $('#pdfBack').onclick = back;
    $('#pdfAdd').onclick = add;
    $('#pdfAdd2').onclick = add;
    $('#pdfPrev').onclick = () => go(V.page - 1);
    $('#pdfNext').onclick = () => go(V.page + 1);
    $('#pdfGo').addEventListener('change', () => go(+$('#pdfGo').value));
    $('#pdfFrom').addEventListener('input', selInfo);
    $('#pdfTo').addEventListener('input', selInfo);
    $('#pdfThis').onclick = () => { $('#pdfFrom').value = V.page; $('#pdfTo').value = V.page; selInfo(); };
    $('#pdfAll').onclick = whole;
    document.querySelectorAll('.pdf-act').forEach((b) => {
      b.onclick = () => use(b.dataset.mode, b.dataset.q || '');
    });
    $('#pdfOwn').onclick = () => use('ask', null);
    // swipe left/right on the page to turn it
    let x0 = null;
    const box = $('#pdfImgBox');
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) go(V.page + (dx < 0 ? 1 : -1));
    });
  }

  window.PdfUI = { open, close, isOpen, back, add, progress, added, failed, pageReady };
  document.addEventListener('DOMContentLoaded', init);
})();
