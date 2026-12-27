/* Barrier Breakers event site: shared header, footer, countdown, notify form. */
(function () {

  var here = document.body.getAttribute('data-page') || '';

  // Links to sections of the old single page still work: send them to the page that now holds that content.
  if (here === 'home' && location.hash) {
    var MOVED = { '#support': 'sponsor.html', '#sponsors': 'sponsor.html', '#winners': 'winners.html', '#judges': 'winners.html#judges',
      '#gallery': 'winners.html#gallery', '#gallery-2026': 'winners.html#gallery', '#apply': '#notify-me',
      '#why': 'compete.html', '#how': 'compete.html', '#tracks': 'compete.html', '#format': 'compete.html',
      '#prizes': 'compete.html', '#resources': 'resources.html' };
    var to = MOVED[location.hash];
    if (to) location.replace(to);
  }
  var LINKS = [
    ['compete', 'compete.html', 'Compete'],
    ['schedule', 'schedule.html', 'Schedule'],
    ['judge', 'judge.html', 'Judge'],
    ['sponsor', 'sponsor.html', 'Sponsor'],
    ['resources', 'resources.html', 'Deck and resources']
  ];

  /* ---------- Header ---------- */
  var head = document.getElementById('bb-header');
  if (head) {
    head.innerHTML =
      '<nav class="bb-nav" aria-label="Barrier Breakers"><div class="bb-wrap">' +
        '<a class="bb-logo" href="index.html"><img src="img/logo-line-white-mango.png?v=1" alt="Barrier Breakers" width="500" height="96"></a>' +
        '<a class="bb-by" href="../index.html" aria-label="by FinMango: go to the main site"><span>by</span><img src="../images/brand/finmango-light.svg" alt="" width="500" height="196"></a>' +
        '<ul class="bb-links" id="bbLinks">' +
          LINKS.map(function (l) {
            return '<li><a href="' + l[1] + '"' + (l[0] === here ? ' aria-current="page"' : '') + '>' + l[2] + '</a></li>';
          }).join('') +
        '</ul>' +
        '<div class="bb-right">' +
          '<a class="bb-cta" href="' + (here === 'home' ? '#notify-me' : 'index.html#notify-me') + '">Get notified</a>' +
          '<button class="bb-burger" id="bbBurger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="bbLinks">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
          '</button>' +
        '</div>' +
      '</div></nav>';
    var burger = document.getElementById('bbBurger'), links = document.getElementById('bbLinks');
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    /* ---------- Footer ---------- */
    var foot = document.getElementById('bb-footer');
    if (foot) {
      foot.innerHTML =
        '<div class="bb-wrap">' +
          '<a class="by" href="../index.html"><span>Barrier Breakers is a program of</span><img src="../images/finmango-white.png" alt="FinMango"></a>' +
          '<ul>' +
            '<li><a href="winners.html">Past winners</a></li>' +
            '<li><a href="https://www.every.org/finmango/f/barrier-breakers-202" target="_blank" rel="noopener">Give</a></li>' +
            '<li><a href="mailto:competition@finmango.org">competition@finmango.org</a></li>' +
          '</ul>' +
        '</div>';
    }

    /* ---------- The line that breaks, from the logo ---------- */
    var SNAP = '<svg class="lines" viewBox="0 0 1000 40" preserveAspectRatio="none"><path class="l" d="M2 35Q220 22 462 32"/><path class="r" d="M490 23L998 6"/></svg>' +
      '<svg class="spark" viewBox="0 0 26 34"><path d="M15 3L9 13M12 23l9 8"/></svg>';
    [].forEach.call(document.querySelectorAll('.bb-snap'), function (el) { el.innerHTML = SNAP; });

    /* ---------- Days to go ---------- */
    var c = document.getElementById('daysToGo');
    if (c) {
      var now = new Date();
      var days = Math.round((Date.UTC(2027, 2, 8) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      if (days >= 0) {
        c.firstElementChild.textContent = days > 0 ? days : 'Today';
        c.lastElementChild.textContent = days > 1 ? 'days to go' : days === 1 ? 'day to go' : '';
        c.hidden = false;
      }
    }

    /* ---------- Pick a barrier: on a laptop one is always open, on a phone each opens and closes by itself ---------- */
    var picker = document.querySelector('.picker');
    if (picker) {
      var ideas = [].slice.call(picker.querySelectorAll('.idea')), wide = window.matchMedia('(min-width: 961px)');
      var show = function (d) { ideas.forEach(function (o) { o.open = o === d; }); };
      ideas.forEach(function (d) {
        d.querySelector('summary').addEventListener('click', function (e) { if (wide.matches) { e.preventDefault(); show(d); } });
      });
      wide.addEventListener('change', function () { if (wide.matches) show(ideas.filter(function (o) { return o.open; })[0] || ideas[0]); });
      // fetch the other photos as the section comes near, so picking one shows it at once
      new IntersectionObserver(function (seen, io) {
        if (!seen[0].isIntersecting) return;
        io.disconnect();
        ideas.forEach(function (d) { d.querySelector('img').loading = 'eager'; });
      }, { rootMargin: '600px' }).observe(picker);
    }

    /* ---------- The 60-second practice clock ---------- */
    var clockBtn = document.getElementById('clockBtn');
    if (clockBtn) {
      var left = document.getElementById('clockLeft'), fuse = document.getElementById('fuse'), say = document.getElementById('clockSay');
      var cueList = document.getElementById('cues'), cues = cueList.children, ENDS = [20, 50, 60];
      var from = 0, frame = 0, part = -1, awake = null;
      var stop = function () {
        cancelAnimationFrame(frame); from = 0;
        cueList.classList.remove('on');
        if (awake) { awake.release(); awake = null; }
      };
      var tick = function () {
        var gone = Math.min(60, (performance.now() - from) / 1000), now = gone < ENDS[0] ? 0 : gone < ENDS[1] ? 1 : 2;
        left.textContent = Math.ceil(60 - gone);
        fuse.style.setProperty('--gone', gone / 60);
        if (now !== part) {
          part = now;
          [].forEach.call(cues, function (c, i) { c.classList.toggle('now', i === now); });
          say.textContent = cues[now].querySelector('h3').textContent + '. ' + cues[now].querySelector('p').textContent;
        }
        if (gone < 60) { frame = requestAnimationFrame(tick); return; }
        stop();
        fuse.classList.add('out');
        fuse.insertAdjacentHTML('beforeend', '<div class="bb-snap">' + SNAP + '</div>');
        say.textContent = 'Time.';
        clockBtn.textContent = 'Go again';
      };
      clockBtn.addEventListener('click', function () {
        var running = from > 0;
        stop();
        left.textContent = 60; part = -1;
        fuse.style.setProperty('--gone', 0); fuse.classList.remove('out');
        if (fuse.querySelector('.bb-snap')) fuse.querySelector('.bb-snap').remove();
        clockBtn.textContent = running ? 'Start the clock' : 'Stop';
        if (running) { say.textContent = 'Stopped.'; return; }
        // a phone would dim before the minute is up
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (from) awake = l; else l.release(); }, function () {});
        from = performance.now();
        cueList.classList.add('on');
        tick();
      });
    }

    /* ---------- "Get notified" form (same backend as the current page) ---------- */
    var NOTIFY_URL = 'https://script.google.com/macros/s/AKfycbwAqIzAGz8YH_xzaTPWhTGTKI5jBRtunrCf7IlWPkkvSjBT9Mae_jOgqbaz_ps76fciSQ/exec';
    var form = document.getElementById('notify');
    if (form) {
      var startedAt = performance.now();
      var email = document.getElementById('notifyEmail'), role = document.getElementById('notifyRole');
      var btn = document.getElementById('notifyBtn'), msg = document.getElementById('notifyMsg'), done = document.getElementById('notifyDone');
      var FALLBACK = 'email <a href="mailto:competition@finmango.org?subject=Barrier Breakers 2027 Interest">competition@finmango.org</a> and we\'ll add you by hand.';
      var showDone = function () { form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); };
      var fail = function (text) { btn.disabled = false; btn.firstChild.textContent = 'Get notified for 2027 '; msg.innerHTML = text + ' ' + FALLBACK; msg.hidden = false; };
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        msg.hidden = true; form.classList.remove('error');
        var value = email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { form.classList.add('error'); msg.innerHTML = 'Enter an email address.'; msg.hidden = false; email.focus(); return; }
        // bots fill the hidden field or finish in under three seconds; humans do neither
        if (form.elements.company.value || (performance.now() - startedAt) < 3000) { showDone(); return; }
        btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
        var body = new URLSearchParams({ form: 'notify', email: value, role: role.value, page: location.pathname });
        fetch(NOTIFY_URL, { method: 'POST', mode: 'no-cors', body: body })
          .then(showDone)
          .catch(function () { fail("That didn't go through. Check your connection and try again, or"); });
      });
    }
  });

})();
