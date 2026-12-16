(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function saved(k, ok) { try { var v = localStorage.getItem(k); return ok.indexOf(v) >= 0 ? v : ok[0]; } catch (e) { return ok[0]; } }
  function wa(text) { return 'https://wa.me/' + MOOS.wa + '?text=' + encodeURIComponent(text); }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  var lang = saved('moos21-lang', ['ar', 'en']), key = saved('moos21-branch', Object.keys(MOOS.branches)), B = MOOS.branches[key];

  /* ---- language: Arabic lives in the markup, English in data-en ---- */
  var TITLE = { ar: document.title, en: 'Moos 21 Barber | Men’s barber in Jeddah, Al-Shakireen and Al-Fayha' };
  $$('[data-en]').forEach(function (el) { el._ar = el.innerHTML; });
  $$('[data-en-aria]').forEach(function (el) { el._arA = el.getAttribute('aria-label'); });
  $$('[data-en-title]').forEach(function (el) { el._arT = el.title; });
  function setLang() {
    var en = lang === 'en'; root.lang = lang; root.dir = en ? 'ltr' : 'rtl'; document.title = TITLE[lang];
    $$('[data-en]').forEach(function (el) { el.innerHTML = en ? el.getAttribute('data-en') : el._ar; });
    $$('[data-en-aria]').forEach(function (el) { el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el._arA); });
    $$('[data-en-title]').forEach(function (el) { el.title = en ? el.getAttribute('data-en-title') : el._arT; });
    $('#lang').textContent = en ? 'ع' : 'EN';
    setBranch();
  }
  $('#lang').addEventListener('click', function () { lang = lang === 'en' ? 'ar' : 'en'; save('moos21-lang', lang); setLang(); });

  /* ---- branch: one choice drives every detail on the page, and the booking demo reads data-branch ---- */
  function setBranch() {
    var en = lang === 'en', name = B.name[lang], top = B.words[0][2];
    root.dataset.branch = key;
    $$('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pick === key); });
    $$('[data-only]').forEach(function (el) { el.hidden = el.dataset.only !== key; });
    $$('[data-b]').forEach(function (el) { var v = B[el.dataset.b]; el.textContent = v[lang] || v; });
    $$('[data-b-href]').forEach(function (el) { el.href = B[el.dataset.bHref] || B.maps[el.dataset.bHref]; });
    $('#ask').href = wa(en ? 'Hello Moos 21, I have a question for the ' + name + ' branch: ' : 'السلام عليكم، عندي سؤال لفرع ' + name + ': ');
    $('#share').style.width = B.share * 100 + '%';
    $('#five').textContent = en ? B.five + ' of ' + B.count + ' Google ratings for ' + name + ' are five stars.' : B.five + ' من ' + B.count + ' تقييم على Google بخمس نجوم، لفرع ' + name + '.';
    $('#words').innerHTML = B.words.map(function (w) {
      return '<li style="--s:' + Math.max(.4, Math.sqrt(w[2] / top)).toFixed(2) + '"><b>' + w[en ? 1 : 0] + '</b> <span>' + w[2] + '</span></li>';
    }).join('');
    week(); message();
  }
  $$('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () { key = b.dataset.pick; B = MOOS.branches[key]; save('moos21-branch', key); setBranch(); });
  });

  /* ---- opening hours, Jeddah time. Minutes run past 24:00 because a shift ends after midnight ---- */
  var DAYS = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']];
  function shift(d) { return d === 5 ? B.friday : B.week; }
  function clock(m) {
    var h = Math.floor(m / 60) % 24, am = h < 12;
    return (h % 12 || 12) + (lang === 'en' ? (am ? ' AM' : ' PM') : (am ? ' ص' : ' م'));
  }
  function now() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m: +p.hour * 60 + +p.minute };
  }
  function state(n) {
    var y = (n.d + 6) % 7;
    if (n.m + 1440 < shift(y)[1]) return { open: true, day: y, m: n.m + 1440 };          // still last night's shift
    return { open: n.m >= shift(n.d)[0], day: n.d, m: n.m };
  }
  function week() {
    var s = state(now()), en = lang === 'en', sh = shift(s.day), from = 720, span = 1020;   // the bars run noon to 5 AM
    root.classList.toggle('open', s.open);                                                 // the barber pole turns while the shop is open
    $('#status').textContent = s.open ? (en ? 'Open now, closes at ' : 'مفتوح الآن، ونقفل ') + clock(sh[1]) : (en ? 'Closed now, opens at ' : 'مقفل الآن، ونفتح ') + clock(sh[0]);
    $('#week').innerHTML = [6, 0, 1, 2, 3, 4, 5].map(function (d) {
      var h = shift(d), me = d === s.day;
      return '<li' + (me ? ' class="now" aria-current="date"' : '') + '><b>' + DAYS[d][en ? 1 : 0] + '</b>' +
        '<span class="bar" aria-hidden="true"><i style="inset-inline-start:' + (h[0] - from) / span * 100 + '%;width:' + (h[1] - h[0]) / span * 100 + '%"></i>' +
        (me && s.m >= from ? '<u style="inset-inline-start:' + (s.m - from) / span * 100 + '%"></u>' : '') + '</span>' +
        '<span>' + clock(h[0]) + (en ? ' to ' : ' إلى ') + clock(h[1]) + '</span></li>';
    }).join('');
  }
  setInterval(week, 60000);

  /* ---- the builder: data-* on the drawing picks its layers, the rest is CSS ---- */
  var form = $('#pick'), guy = $('#guybox'), clips = $('#clips'), EXTRA = ['color', 'curly', 'protein'], timers = [];
  var LESS = { fade: ['none', 'low', 'mid', 'high'], top: ['long', 'medium', 'short'], beard: ['full', 'line', 'none'] };   // from most hair to least
  var FROM = { fade: [100, 370, 250, 450], top: [130, 470, 60, 220], beard: [330, 470, 430, 560] };                        // where the cut hair falls from
  function draw(look) {
    Object.keys(LESS).forEach(function (k) {
      var was = LESS[k].indexOf(guy.dataset[k]), is = LESS[k].indexOf(look[k]);
      guy.dataset[k] = look[k];
      if (is > was) fall(FROM[k]);
    });
    EXTRA.forEach(function (k) { guy.toggleAttribute('data-' + k, !!look[k]); });
  }
  function fall(box) {
    if (still || !clips.animate) return;
    for (var i = 0; i < 18; i++) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), x = box[0] + Math.random() * (box[1] - box[0]), y = box[2] + Math.random() * (box[3] - box[2]), r = Math.random() * 360;
      p.setAttribute('d', 'M0 0q' + (4 + Math.random() * 8) + ' -7 ' + (16 + Math.random() * 14) + ' 0'); p.setAttribute('class', 'clip');
      clips.appendChild(p);
      p.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)', opacity: 1 },
        { opacity: 1, offset: .75 },
        { transform: 'translate(' + (x + Math.random() * 90 - 45) + 'px,' + (690 + Math.random() * 40) + 'px) rotate(' + (r + 200) + 'deg)', opacity: 0 }
      ], { duration: 800 + Math.random() * 700, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = p.remove.bind(p);
    }
  }
  function look() {
    var f = form.elements, l = { fade: f.fade.value, top: f.top.value, beard: f.beard.value };
    EXTRA.forEach(function (k) { l[k] = f[k].checked; });
    return l;
  }
  var T = {
    ar: { fade: { none: 'بدون تدريج', low: 'تدريج واطي', mid: 'تدريج وسط', high: 'تدريج عالي' }, top: { short: 'قصير', medium: 'وسط', long: 'طويل' }, beard: { none: '', line: '، مع تحديد الذقن', full: '، والذقن كامل ومنحوت' }, add: { color: 'صبغة', curly: 'كيرلي', protein: 'بروتين' } },
    en: { fade: { none: 'no fade', low: 'a low fade', mid: 'a mid fade', high: 'a high fade' }, top: { short: 'short', medium: 'medium', long: 'long' }, beard: { none: '', line: ', with the beard lined up', full: ', with a full, shaped beard' }, add: { color: 'colour', curly: 'curly styling', protein: 'protein treatment' } }
  };
  function message() {
    var l = look(), t = T[lang], m, add = EXTRA.filter(function (k) { return l[k]; }).map(function (k) { return t.add[k]; });
    if (lang === 'en') m = 'Hello Moos 21, I would like a cut at your ' + B.name.en + ' branch: ' + t.fade[l.fade] + ', ' + t.top[l.top] + ' on top' + t.beard[l.beard] + (add.length ? '. Also: ' + add.join(', ') : '') + '. When can I come in?';
    else m = 'السلام عليكم، أبي أحلق في فرع ' + B.name.ar + ': ' + t.fade[l.fade] + '، والشعر من فوق ' + t.top[l.top] + t.beard[l.beard] + (add.length ? '. وأبي معها ' + add.join(' و') : '') + '. متى أقدر أجيكم؟';
    $('#msg').textContent = m; $('#send').href = wa(m);
  }
  function update() { timers.forEach(clearTimeout); timers = []; draw(look()); message(); }
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---- the poster: a picture loads its cut into the builder ---- */
  $$('[data-cut]').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.dataset.cut.split(' '), f = form.elements;
      f.fade.value = c[0]; f.top.value = c[1]; f.beard.value = c[2];
      EXTRA.forEach(function (k) { f[k].checked = c.indexOf(k) > 2; });
      $('#build').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
      timers.forEach(clearTimeout); timers = [setTimeout(update, still ? 0 : 450)];
    });
  });

  /* ---- run ---- */
  form.reset();                                                                           // browsers restore old choices on reload
  setLang();
  if (!still) {                                                                           // he walks in overgrown and leaves with the cut in the form
    var l = { fade: 'none', top: 'long', beard: 'full' }, to = look();
    draw(l);
    timers = ['fade', 'top', 'beard'].map(function (k, i) { return setTimeout(function () { l[k] = to[k]; draw(l); }, 900 + i * 550); });
  }
})();
