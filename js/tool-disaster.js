/* Disaster Desk: show only the kinds of help someone asks for. Everything shows until they pick. */
(function () {
  const chips = [...document.querySelectorAll('.chips .tog')], rows = [...document.querySelectorAll('#aid .paper')];
  chips.forEach((c) => c.addEventListener('click', () => {
    c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
    const on = chips.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.need);
    rows.forEach((r) => { r.hidden = on.length > 0 && !on.includes(r.dataset.need); });
  }));
})();
