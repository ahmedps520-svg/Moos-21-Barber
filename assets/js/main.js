(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, WA = 'https://wa.me/966594143236';
  var lang = 'ar'; try { if (localStorage.getItem('moos21-lang') === 'en') lang = 'en'; } catch (e) {}

  // run fn(0..1, eased) over ms; returns a cancel function
  function tween(ms, fn) {
    var t0 = performance.now(), id;
    (function step(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(1 - Math.pow(1 - k, 3)); if (k < 1) id = requestAnimationFrame(step); })(t0);
    return function () { cancelAnimationFrame(id); };
  }

  /* ---- language: Arabic lives in the markup, English in data-en ---- */
  var TITLE = { ar: document.title, en: 'Moos 21 Barber | Men’s barber on Al-Shakireen Street, Al Safa, Jeddah' };
  $$('[data-en]').forEach(function (el) { el._ar = el.innerHTML; });
  $$('[data-en-aria]').forEach(function (el) { el._arA = el.getAttribute('aria-label'); });
  $$('[data-en-title]').forEach(function (el) { el._arT = el.title; });
  function setLang(l) {
    lang = l; var en = l === 'en'; root.lang = l; root.dir = en ? 'ltr' : 'rtl'; document.title = TITLE[l];
    $$('[data-en]').forEach(function (el) { el.innerHTML = en ? el.getAttribute('data-en') : el._ar; });
    $$('[data-en-aria]').forEach(function (el) { el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el._arA); });
    $$('[data-en-title]').forEach(function (el) { el.title = en ? el.getAttribute('data-en-title') : el._arT; });
    $('#langTx').textContent = en ? 'ع' : 'EN';
    slice(); week(); message();
  }
  $('#lang').addEventListener('click', function () {
    setLang(lang === 'en' ? 'ar' : 'en');
    try { localStorage.setItem('moos21-lang', lang); } catch (e) {}
  });

  /* ---- the cut: two halves of the same line, split on a diagonal ---- */
  function slice() {
    $$('.cut').forEach(function (el, i) {
      var t = el.textContent, a = document.createElement('span'), b = document.createElement('span'), l = document.createElement('i');
      a.className = 'cut__a'; b.className = 'cut__b'; l.className = 'cut__l';
      a.textContent = b.textContent = t; b.setAttribute('aria-hidden', 'true'); l.setAttribute('aria-hidden', 'true');
      el.textContent = ''; el.append(a, b, l);
      var c = lang === 'en' ? (i % 2 ? [42, 56] : [58, 40]) : (i % 2 ? [10, 26] : [28, 12]);   // Arabic joins sit on the baseline: cut above them
      el.style.setProperty('--c1', c[0] + '%'); el.style.setProperty('--c2', c[1] + '%');
      el._c = c;
    });
    tilt();
  }
  function tilt() {                                                                     // lay the edge along the split
    $$('.cut').forEach(function (el) {
      el.style.setProperty('--ang', Math.atan2((el._c[1] - el._c[0]) / 100 * el.offsetHeight, (el.offsetWidth || 1) * 1.4) * 57.3 + 'deg');
    });
  }

  /* ---- opening hours, Jeddah time. Minutes run past 24:00 because a shift ends after midnight ---- */
  var DAYS = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']];
  function shift(d) { return d === 5 ? [840, 1560] : [780, 1680]; }
  function clock(m) {
    var h = Math.floor(m / 60) % 24, am = h < 12, n = h % 12 || 12;
    return n + (lang === 'en' ? (am ? ' AM' : ' PM') : (am ? ' ص' : ' م'));
  }
  function now() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m: +p.hour * 60 + +p.minute };
  }
  function state(n) {
    var y = (n.d + 6) % 7;
    if (n.m + 1440 < shift(y)[1]) return { open: true, day: y, m: n.m + 1440 };        // still last night's shift
    return { open: n.m >= shift(n.d)[0], day: n.d, m: n.m };
  }
  function week() {
    var s = state(now()), en = lang === 'en', sh = shift(s.day), from = 720, span = 1020;  // the bars run noon to 5 AM
    $('#status').classList.toggle('on', s.open);
    $('#statusTx').textContent = s.open ? (en ? 'Open now, closes at ' : 'مفتوح الآن، ونقفل ') + clock(sh[1]) : (en ? 'Closed now, opens at ' : 'مقفل الآن، ونفتح ') + clock(sh[0]);
    $('#week').innerHTML = [6, 0, 1, 2, 3, 4, 5].map(function (d) {
      var h = shift(d), me = d === s.day;
      return '<li' + (me ? ' class="now" aria-current="date"' : '') + '><span>' + DAYS[d][en ? 1 : 0] + '</span>' +
        '<span class="bar" aria-hidden="true" style="--a:' + (h[0] - from) / span * 100 + '%;--w:' + (h[1] - h[0]) / span * 100 + '%"><i></i>' +
        (me && s.m >= from ? '<u style="--n:' + (s.m - from) / span * 100 + '%"></u>' : '') + '</span>' +
        '<span class="t">' + clock(h[0]) + (en ? ' to ' : ' إلى ') + clock(h[1]) + '</span></li>';
    }).join('');
  }
  setInterval(week, 60000);

  /* ---- build your cut ---- */
  var form = $('#pick'), cv = $('#head'), ctx = Hair.fit(cv, 440, 540), cur = null, stop = null;
  function target() {
    var f = form.elements;
    return { line: Hair.LINE[f.fade.value], top: Hair.TOP[f.top.value], beard: { none: 0, line: .42, full: 1 }[f.beard.value], curl: +f.curly.checked, tint: +f.color.checked, smooth: +f.protein.checked, grow: 1 };
  }
  function drawHead() {
    var to = target();
    if (still) { Hair.head(ctx, to); return; }
    if (!cur) cur = Object.assign({}, to, { grow: 0 });
    var from = Object.assign({}, cur); if (stop) stop();
    stop = tween(520, function (e) { for (var p in to) cur[p] = from[p] + (to[p] - from[p]) * e; Hair.head(ctx, cur); });
  }
  var T = {
    ar: { fade: { none: 'بدون تدريج', low: 'تدريج واطي', mid: 'تدريج وسط', high: 'تدريج عالي' }, top: { short: 'قصير', medium: 'وسط', long: 'طويل' }, beard: { none: '', line: 'مع تحديد الذقن', full: 'والذقن كامل ومنحوت' }, add: { color: 'صبغة', curly: 'كيرلي', protein: 'بروتين' } },
    en: { fade: { none: 'no fade', low: 'a low fade', mid: 'a mid fade', high: 'a high fade' }, top: { short: 'short', medium: 'medium', long: 'long' }, beard: { none: '', line: 'with the beard lined up', full: 'with a full, shaped beard' }, add: { color: 'colour', curly: 'curly styling', protein: 'protein treatment' } }
  };
  function message() {
    var f = form.elements, t = T[lang], b = t.beard[f.beard.value], m;
    var add = ['color', 'curly', 'protein'].filter(function (k) { return f[k].checked; }).map(function (k) { return t.add[k]; });
    if (lang === 'en') m = 'Hello Moos 21, I would like ' + t.fade[f.fade.value] + ', ' + t.top[f.top.value] + ' on top' + (b ? ', ' + b : '') + (add.length ? '. Also: ' + add.join(', ') : '') + '. When can I come in?';
    else m = 'السلام عليكم، أبي ' + t.fade[f.fade.value] + '، والشعر من فوق ' + t.top[f.top.value] + (b ? '، ' + b : '') + (add.length ? '. وأبي معها ' + add.join(' و') : '') + '. متى أقدر أجيكم؟';
    $('#msg').textContent = m; $('#send').href = WA + '?text=' + encodeURIComponent(m);
  }
  form.addEventListener('change', function () { drawHead(); message(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---- service swatches ---- */
  var sws = $$('canvas[data-hair]').map(function (el) {
    var s = { g: still ? 1 : 0, pt: null };
    s.draw = function () { Hair.swatch(s.c, el.dataset.hair, s.w, s.h, s.g, s.pt); };
    s.size = function () { s.w = el.clientWidth; s.h = el.clientHeight; s.c = Hair.fit(el, s.w, s.h); s.draw(); };
    el._grow = function () { if (!still) tween(900, function (e) { s.g = e; s.draw(); }); };
    if (!still) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), idle = !s.pt; s.pt = { x: e.clientX - r.left, y: e.clientY - r.top };
        if (idle) requestAnimationFrame(function loop() { s.draw(); if (s.pt) requestAnimationFrame(loop); });
      });
      ['pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { s.pt = null; }); });
    }
    s.size(); return s;
  });
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { sws.forEach(function (s) { s.size(); }); }, 150); });

  /* ---- run ---- */
  setLang(lang);
  if (document.fonts) document.fonts.ready.then(tilt);                                  // the angle depends on the real letter widths
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      if (e.target === cv) drawHead(); else if (e.target._grow) e.target._grow(); else e.target.classList.add('in');
    });
  }, { threshold: .35 });
  $$('.hero .cut').forEach(function (el, i) { setTimeout(function () { el.classList.add('in'); }, still ? 0 : 520 + 130 * i); });
  $$('main > section:not(.hero) .cut, canvas').forEach(function (el) { io.observe(el); });

  // the blade keeps sliding along its own edge as you scroll
  if (!still) {
    var blade = $('#blade'), tick = 0;
    addEventListener('scroll', function () {
      if (tick || scrollY > 1200) return;
      tick = requestAnimationFrame(function () {
        tick = 0; var d = scrollY * .28 * (root.dir === 'rtl' ? -1 : 1);
        blade.style.setProperty('--bx', d * .97 + 'px'); blade.style.setProperty('--by', -d * .24 + 'px');
      });
    }, { passive: true });
  }
})();
