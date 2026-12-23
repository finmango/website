/* ============================================================
   RESEARCH CARDS: the one renderer for report and publication
   markup. Three pages use it:

     research.html               the two featured studies
     research-reports.html       every case study and brief
     research-publications.html  papers, working papers, team

   Data comes from data/reports.js and data/publications.js. Styles
   are in css/pages.css. Plain ES5, no build step.
   ============================================================ */
window.FinMangoResearchCards = (function () {

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function out(url) {
    return 'href="' + esc(url) + '"' + (/^https?:|\.(pdf|pptx)$/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '');
  }
  function sentence(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------------------------------------------------------- REPORTS */

  // "Atlanta, GA — Case Study" reads better as "Atlanta, GA (PDF)".
  function fileName(d) {
    var name = d.label.replace(/\s+—\s+Case Study$/, '').replace(/\s+—\s+SEED.*$/, '').replace(/\s+—\s+FinMango.*$/, '');
    var kind = { PPTX: 'slides', PDF: 'PDF', FOLDER: 'folder' }[d.kind] || d.kind;
    return esc(name) + (kind === 'folder' ? '' : ' (' + esc(kind) + ')');
  }
  function filesHtml(docs) {
    return '<div class="files">' + (docs || []).map(function (d) {
      return '<a ' + out(d.url) + '>' + fileName(d) + '</a>';
    }).join('') + '</div>';
  }

  // Large panel: title, one line, then the findings and files folded away.
  function studyHtml(r, tone) {
    var findings = (r.keyFindings || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var authors = (r.authors || []).map(function (a) { return esc(a.name); }).join(', ');
    return '<article class="study ' + esc(tone || '') + '" id="' + esc(r.id) + '">' +
      '<p class="from">' + esc([r.partner, r.term].filter(Boolean).join(', ').replace(' · ', ', ')) + '</p>' +
      '<h3>' + esc(r.title) + '</h3>' +
      (r.oneLine ? '<p class="find">' + esc(r.oneLine) + '</p>' : '') +
      '<details class="more"><summary>What it found</summary><div>' +
        (findings ? '<ul>' + findings + '</ul>' : '') +
        '<p>' + esc(r.plainLanguageSummary) + '</p>' +
        (authors ? '<p>By ' + authors + '.</p>' : '') +
      '</div></details>' +
      filesHtml(r.documents) +
    '</article>';
  }

  function briefHtml(r) {
    return '<article class="doc-row" id="' + esc(r.id) + '">' +
      '<span class="by">' + esc(r.term || 'Brief') + '</span>' +
      '<div><h3>' + esc(r.title) + '</h3>' +
        '<details class="more"><summary>What it says</summary><div><p>' + esc(r.plainLanguageSummary) + '</p></div></details></div>' +
      filesHtml(r.documents) +
    '</article>';
  }

  /* ----------------------------------------------------- PUBLICATIONS */

  // `authors` carries pre-escaped entities (&amp; between names), so it is
  // interpolated raw. Everything else goes through esc().
  function publicationHtml(p) {
    return '<article class="doc-row" id="' + esc(p.id) + '">' +
      '<span class="by">' + esc(p.year) + '</span>' +
      '<div><h3><a ' + out(p.url) + '>' + esc(p.title) + '</a></h3>' +
        '<p class="who">' + p.authors + '</p>' +
        '<details class="more"><summary>What it’s about</summary><div><p>' + esc(p.abstract) + '</p></div></details></div>' +
      '<span class="by">' + esc(p.journal) + '</span>' +
    '</article>';
  }

  function workingPaperHtml(w) {
    return '<article class="doc-row">' +
      '<span class="by">' + esc(w.year) + '</span>' +
      '<div><h3>' + esc(w.title) + '</h3><p class="who">' + esc(sentence(w.authors.replace(/\s+—\s+/g, ', '))) + '</p></div>' +
      '<span class="by">In progress</span>' +
    '</article>';
  }

  return { esc: esc, studyHtml: studyHtml, briefHtml: briefHtml, publicationHtml: publicationHtml, workingPaperHtml: workingPaperHtml };
})();
