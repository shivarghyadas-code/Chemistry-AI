/* Chemistry AI — My PDFs: a list of the student's PDFs (up to 1 GB each) and a page viewer.
   Pages are drawn by the phone; only the pages picked here are sent to the AI with the question. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PA = () => window.PA || window.MockPA;
  const MAX_PAGES = 10;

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
    $('#pdfTitle').textContent = 'My PDFs';
    const box = $('#pdfList');
    box.innerHTML = '';
    if (!V.list.length) {
      box.innerHTML = '<p class="small center pdf-empty">No PDFs yet. Add a book, a question paper or your notes.</p>';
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
        window.App.toast('Removed from My PDFs');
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
    window.App.toast('Added: ' + d.name + ' (' + d.pages + ' pages)');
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
    go(1);
  }
  function clamp(n) { return Math.max(1, Math.min(V.doc.pages, n | 0)); }
  function go(n) {
    if (!V.doc) return;
    V.page = clamp(n);
    V.want = V.page;
    $('#pdfGo').value = V.page;
    $('#pdfFrom').value = V.page;
    $('#pdfTo').value = V.page;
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

  function range() {
    let f = clamp(+$('#pdfFrom').value || V.page), t = clamp(+$('#pdfTo').value || f);
    if (t < f) [f, t] = [t, f];
    return [f, t];
  }
  function selInfo() {
    if (!V.doc) return;
    const [f, t] = range(), n = t - f + 1;
    const el = $('#pdfSelInfo');
    el.textContent = n > MAX_PAGES
      ? 'Too many: pick at most ' + MAX_PAGES + ' pages at a time.'
      : (n === 1 ? 'Page ' + f : 'Pages ' + f + '–' + t + ' (' + n + ' pages)') + ' will be sent with your question.';
    el.classList.toggle('bad', n > MAX_PAGES);
  }

  /** Picks the pages and either asks right away (text given) or puts them in the question box. */
  function use(mode, text) {
    const [f, t] = range();
    if (t - f + 1 > MAX_PAGES) { window.App.toast('Pick at most ' + MAX_PAGES + ' pages at a time'); return; }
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
    $('#pdfNext5').onclick = () => {
      $('#pdfFrom').value = V.page; $('#pdfTo').value = clamp(V.page + 4); selInfo();
    };
    $('#pdfNext10').onclick = () => {
      $('#pdfFrom').value = V.page; $('#pdfTo').value = clamp(V.page + MAX_PAGES - 1); selInfo();
    };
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
