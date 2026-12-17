(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  var root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var M = window.MOOS, WA = 'https://wa.me/' + M.wa;
  var lang = 'ar'; try { if (localStorage.getItem('moos21-lang') === 'en') lang = 'en'; } catch (e) {}
  var key = M.branches[root.dataset.branch] ? root.dataset.branch : 'shakireen';
  function B() { return M.branches[key]; }

  // run fn(eased 0..1) over ms; returns a cancel function
  function tween(ms, fn) {
    var t0 = performance.now(), id;
    (function step(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(1 - Math.pow(1 - k, 3)); if (k < 1) id = requestAnimationFrame(step); })(t0);
    return function () { cancelAnimationFrame(id); };
  }

  /* ---- language: Arabic lives in the markup, English in data-en ---- */
  var TITLE = { ar: document.title, en: 'Moos 21 Barber | Men’s barber in Jeddah, Al-Shakireen and Al-Fayha' };
  $$('[data-en]').forEach(function (el) { el._ar = el.innerHTML; });
  $$('[data-en-aria]').forEach(function (el) { el._arA = el.getAttribute('aria-label'); });
  $$('[data-en-title]').forEach(function (el) { el._arT = el.title; });
  function setLang(l) {
    lang = l; var en = l === 'en'; root.lang = l; root.dir = en ? 'ltr' : 'rtl'; document.title = TITLE[l];
    $$('[data-en]').forEach(function (el) { el.innerHTML = en ? el.getAttribute('data-en') : el._ar; });
    $$('[data-en-aria]').forEach(function (el) { el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el._arA); });
    $$('[data-en-title]').forEach(function (el) { el.title = en ? el.getAttribute('data-en-title') : el._arT; });
    $('#langTx').textContent = en ? 'ع' : 'EN';
    words(); tape(); fill(); week(); message();
  }
  $('#lang').addEventListener('click', function () {
    setLang(lang === 'en' ? 'ar' : 'en');
    try { localStorage.setItem('moos21-lang', lang); } catch (e) {}
  });

  // the headline rises in word by word (never letter by letter: Arabic letters must stay joined)
  function words() {
    $$('.hero .ln').forEach(function (ln, j) {
      var list = ln.textContent.trim().split(/\s+/);
      ln.textContent = '';
      list.forEach(function (w, n) {
        var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', j * 2 + n); s.textContent = w;
        if (n) ln.append(' ');
        ln.append(s);
      });
    });
  }

  /* ---- the tape ---- */
  var TAPE = {
    ar: ['قص الشعر', 'تدريج', 'نحت ذقن', 'صبغة', 'كيرلي', 'بروتين', 'سهرانين لين 4 الفجر', 'فرع الشاكرين', 'فرع الفيحاء'],
    en: ['Haircuts', 'Fades', 'Beard shaping', 'Colour', 'Curly hair', 'Protein', 'Open until 4 AM', 'Al-Shakireen', 'Al-Fayha']
  };
  var ICON = '<svg viewBox="0 0 430 220"><use href="#bladeBody" fill="#1B1B1A"/><use href="#bladeSlot" fill="#FFC91F"/></svg>';
  function tape() {
    var one = TAPE[lang].map(function (t) { return '<span>' + t + '</span>' + ICON; }).join('');
    $('#tape').innerHTML = one + one + one + one;     // two identical halves: the loop moves by exactly one half
  }

  /* ---- branch: everything that differs between Al-Shakireen and Al-Fayha comes from branches.js ---- */
  function fill() {
    var b = B(), en = lang === 'en', max = b.words[0][2];
    var val = { name: b.name[lang], area: b.area[lang], address: b.address[lang], phone: b.phone, score: b.score, count: b.count, five: b.five, price: b.price };
    var href = { dir: b.maps.dir, place: b.maps.place, tel: b.tel };
    $$('[data-b]').forEach(function (el) { el.textContent = val[el.getAttribute('data-b')]; });
    $$('[data-bl]').forEach(function (el) { el.href = href[el.getAttribute('data-bl')]; });
    $$('[data-pick]').forEach(function (el) { el.setAttribute('aria-pressed', String(el.getAttribute('data-pick') === key)); });
    $('#share').style.width = (b.share * 100).toFixed(1) + '%';
    $('#words').innerHTML = b.words.map(function (w) {
      return '<li style="--s2:' + (.3 + .7 * Math.sqrt(w[2] / max)).toFixed(2) + '"><b>' + w[en ? 1 : 0] + '</b><span>' + w[2] + '</span></li>';
    }).join('');
  }
  function setBranch(k) {
    if (!M.branches[k] || k === key) return;
    key = k; root.dataset.branch = k;
    try { localStorage.setItem('moos21-branch', k); } catch (e) {}
    fill(); week(); message();
  }
  $$('[data-pick]').forEach(function (el) { el.addEventListener('click', function () { setBranch(el.getAttribute('data-pick')); }); });

  /* ---- opening hours, Jeddah time. Minutes run past 24:00 because a shift ends after midnight ---- */
  var DAYS = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']];
  var FROM = 720, SPAN = 1020;                                                           // the bars run from noon to 5 AM
  function shift(d) { return d === 5 ? B().friday : B().week; }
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
    if (n.m + 1440 < shift(y)[1]) return { open: true, day: y, m: n.m + 1440 };          // still last night's shift
    return { open: n.m >= shift(n.d)[0] && n.m < shift(n.d)[1], day: n.d, m: n.m };
  }
  function week() {
    var s = state(now()), en = lang === 'en', sh = shift(s.day), pc = function (m) { return (m - FROM) / SPAN * 100 + '%'; };
    $('#status').classList.toggle('on', s.open);
    $('#statusTx').textContent = s.open ? (en ? 'Open now, closes at ' : 'مفتوح الآن، ونقفل ') + clock(sh[1]) : (en ? 'Closed now, opens at ' : 'مقفل الآن، ونفتح ') + clock(sh[0]);
    $('#axis').innerHTML = [720, 960, 1200, 1440, 1680].map(function (m) { return '<li style="--p:' + pc(m) + '">' + clock(m) + '</li>'; }).join('');
    $('#week').innerHTML = [6, 0, 1, 2, 3, 4, 5].map(function (d) {
      var h = shift(d), me = d === s.day;
      return '<li' + (me ? ' class="now" aria-current="date"' : '') + '><span data-today="' + (en ? 'Today' : 'اليوم') + '">' + DAYS[d][en ? 1 : 0] + '</span>' +
        '<span class="bar" aria-hidden="true" style="--a:' + pc(h[0]) + ';--w:' + (h[1] - h[0]) / SPAN * 100 + '%"><i></i>' +
        (me && s.m >= FROM ? '<u style="--n:' + pc(s.m) + '"></u>' : '') + '</span>' +
        '<span class="t">' + clock(h[0]) + (en ? ' to ' : ' إلى ') + clock(h[1]) + '</span></li>';
    }).join('');
  }
  setInterval(week, 60000);

  /* ---- build your cut ---- */
  var form = $('#pick'), ctx = Hair.fit($('#head'), 440, 540), cur = null, stop = null;
  var T = {
    ar: { fade: { none: 'بدون تدريج', low: 'تدريج واطي', mid: 'تدريج وسط', high: 'تدريج عالي' }, top: { short: 'قصير', medium: 'وسط', long: 'طويل' }, beard: { none: '', line: 'مع تحديد الذقن', full: 'والذقن كامل ومنحوت' }, add: { color: 'صبغة', curly: 'كيرلي', protein: 'بروتين' } },
    en: { fade: { none: 'no fade', low: 'a low fade', mid: 'a mid fade', high: 'a high fade' }, top: { short: 'short', medium: 'medium', long: 'long' }, beard: { none: '', line: 'with the beard lined up', full: 'with a full, shaped beard' }, add: { color: 'colour', curly: 'curly styling', protein: 'protein treatment' } }
  };
  var TAG = { ar: { low: 'تدريج واطي', mid: 'تدريج وسط', high: 'تدريج عالي' }, en: { low: 'Low fade', mid: 'Mid fade', high: 'High fade' } };
  function target() {
    var f = form.elements;
    return { line: Hair.LINE[f.fade.value], top: Hair.TOP[f.top.value], beard: { none: 0, line: .42, full: 1 }[f.beard.value], tint: +f.color.checked, curl: +f.curly.checked, gloss: +f.protein.checked };
  }
  function drawHead() {
    var to = target(), tag = $('#fadeTag'), fade = form.elements.fade.value;
    tag.textContent = TAG[lang][fade] || ''; tag.style.setProperty('--t', (to.line / 540 * 100).toFixed(1));
    if (still || !cur) { cur = Object.assign({}, to); Hair.draw(ctx, cur); return; }
    var from = Object.assign({}, cur); if (stop) stop();
    stop = tween(520, function (e) { for (var p in to) cur[p] = from[p] + (to[p] - from[p]) * e; Hair.draw(ctx, cur); });
  }
  function message() {
    var f = form.elements, t = T[lang], b = t.beard[f.beard.value], name = B().name[lang], m;
    var add = ['color', 'curly', 'protein'].filter(function (k) { return f[k].checked; }).map(function (k) { return t.add[k]; });
    if (lang === 'en') m = 'Hello Moos 21, I would like to book at the ' + name + ' branch: ' + t.fade[f.fade.value] + ', ' + t.top[f.top.value] + ' on top' + (b ? ', ' + b : '') + (add.length ? '. Also: ' + add.join(', ') : '') + '. When can I come in?';
    else m = 'السلام عليكم، أبي أحجز في فرع ' + name + ': ' + t.fade[f.fade.value] + '، والشعر من فوق ' + t.top[f.top.value] + (b ? '، ' + b : '') + (add.length ? '. وأبي معها ' + add.join(' و') : '') + '. متى أقدر أجيكم؟';
    $('#msg').textContent = m; $('#send').href = WA + '?text=' + encodeURIComponent(m);
    drawHead();
  }
  form.addEventListener('change', message);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---- the booking demo loads when you get near it ---- */
  var demo = $('#demo'), win = demo.parentNode;
  demo.addEventListener('load', function () { if (demo.getAttribute('src')) win.classList.add('ready'); });
  function loadDemo() { if (!demo.getAttribute('src')) demo.src = demo.getAttribute('data-src'); }

  /* ---- run ---- */
  setLang(lang);
  requestAnimationFrame(function () { requestAnimationFrame(function () { $('.hero').classList.add('in'); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
    var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { loadDemo(); near.disconnect(); } }, { rootMargin: '700px 0px' });
    near.observe(win);
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
    loadDemo();
  }

  // the blade tilts towards the pointer
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var hero = $('.hero'), art = $('.hero__art'), blade = $('#blade');
    hero.addEventListener('pointermove', function (e) {
      var r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      blade.style.setProperty('--ry', (Math.max(-.6, Math.min(.6, x)) * 18).toFixed(2) + 'deg');
      blade.style.setProperty('--rx', (Math.max(-.6, Math.min(.6, -y)) * 14).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () { blade.style.setProperty('--ry', '0deg'); blade.style.setProperty('--rx', '0deg'); });
  }
})();
