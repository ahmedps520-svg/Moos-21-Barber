/* Hair, drawn stroke by stroke. One renderer for the head in "build your cut" and for the service swatches. */
(function () {
  'use strict';
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function smooth(a, b, v) { var k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }
  function fit(cv, w, h) {
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return c;
  }

  // one hair from its root; curl > 0 bends it into a loop
  function strand(c, x, y, ang, len, curl, bend) {
    if (curl > .01) {
      var r = (2.4 + len * .17) * (.6 + curl * .4), turn = Math.PI * (.5 + curl * 1.15), dir = bend > 0 ? 1 : -1;
      c.moveTo(x, y);
      c.arc(x + Math.cos(ang) * r, y + Math.sin(ang) * r, r, ang + Math.PI, ang + Math.PI + turn * dir, dir < 0);
      return;
    }
    var mx = x + Math.cos(ang) * len * .5, my = y + Math.sin(ang) * len * .5, a2 = ang + bend;
    c.moveTo(x, y); c.quadraticCurveTo(mx, my, mx + Math.cos(a2) * len * .5, my + Math.sin(a2) * len * .5);
  }
  function paint(c, list, color, w, alpha) {
    c.beginPath();
    list.forEach(function (s) { strand(c, s[0], s[1], s[2], s[3], s[4], s[5]); });
    c.strokeStyle = color; c.lineWidth = w; c.globalAlpha = alpha; c.stroke(); c.globalAlpha = 1;
  }
  function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }

  /* ---- the head, in a 440 x 540 box, facing left ---- */
  var FACE = 'M138 152C128 172 124 190 126 206C127 214 124 220 120 228C112 246 100 264 94 278C92 286 100 291 112 293C110 300 108 306 110 313C104 318 106 324 113 327C106 332 108 342 116 347C118 355 114 363 116 375C118 397 136 409 160 409C178 409 196 404 212 396C216 430 214 462 204 500L366 500C350 452 342 384 344 316C368 244 368 124 310 72C260 36 184 48 160 90C144 112 138 135 138 152Z';
  var SCALP = 'M138 154C158 152 171 166 170 188L181 193C188 208 187 226 185 247L206 247L210 208C220 188 256 188 266 212C276 238 270 264 278 287C288 307 312 320 344 316C368 244 368 124 310 72C260 36 184 48 160 90C144 112 138 135 138 154Z';
  var BEARD = 'M185 244L207 244C209 280 219 318 240 350C226 378 196 407 160 409C136 409 118 397 116 375C115 364 118 357 117 349L131 343C126 335 120 330 113 327C107 323 106 317 110 312C109 304 110 298 113 293C131 292 145 300 153 315C167 312 181 286 185 244Z';
  var EAR = 'M222 224C226 204 254 202 258 222C262 242 250 250 247 264C244 278 230 280 227 266C224 252 219 240 222 224Z';
  var EARIN = 'M231 228C235 216 249 216 250 228C251 240 240 242 239 256';
  var CAPE = 'M196 474C150 492 70 508 34 540L426 540C420 516 396 500 358 478C310 498 240 496 196 474Z';
  var BAND = 'M200 462C240 486 312 488 354 466L360 482C312 504 238 500 194 478Z';
  var SKIN = '#E99A12', INK = '#1B1B1A';
  var LINE = { none: 340, low: 268, mid: 214, high: 160 }, TOP = { short: 13, medium: 30, long: 52 };
  var roots = null;

  function seedHead() {
    var t = document.createElement('canvas').getContext('2d'), s = new Path2D(SCALP), b = new Path2D(BEARD), r = rng(21), x, y, p;
    roots = { s: [], b: [] };
    for (y = 40; y < 420; y += 4.4) for (x = 90; x < 380; x += 4.4) {
      p = { x: x + (r() - .5) * 5, y: y + (r() - .5) * 5, a: r(), b: r() - .5 };
      if (t.isPointInPath(s, p.x, p.y)) roots.s.push(p); else if (t.isPointInPath(b, p.x, p.y)) roots.b.push(p);
    }
    roots.s.sort(function (p, q) { return q.y - p.y; });               // top hair falls over the sides
  }

  // v: { line, top, beard, curl, tint, smooth, grow }
  function head(c, v) {
    if (!roots) seedHead();
    var hair = mix([27, 27, 26], [128, 44, 12], v.tint), bins = [[], [], [], [], []];
    c.clearRect(0, 0, 440, 540);
    c.fillStyle = SKIN; c.fill(new Path2D(FACE));
    c.lineCap = 'round';
    roots.s.forEach(function (p) {
      var k = smooth(v.line + 34, v.line - 66, p.y);                    // 0 on the skin, 1 above the blend
      var zone = smooth(168, 112, p.y + (p.x - 250) * .12);             // 1 on top of the head
      if (p.a > k * 2.6) return;                                        // stubble thins out to nothing
      var len = (1.2 + k * k * 12 * (1 - zone) + zone * v.top * k) * (.72 + p.a * .5) * v.grow;
      var a = Math.atan2(p.y - 200, p.x - 244), tx = -Math.sin(a), ty = Math.cos(a), out = .12 + zone * .5 * (1 - v.smooth * .6);
      var tmp = smooth(225, 195, p.x) * smooth(118, 178, p.y);          // sideburn and temple grow down
      tx += (.35 - tx) * tmp; ty += (1 - ty) * tmp; out *= 1 - tmp;
      var ang = Math.atan2(ty + Math.sin(a) * out, tx + Math.cos(a) * out) + p.b * .5 * (1 - v.smooth * .85);
      bins[Math.min(4, Math.floor(k * 5))].push([p.x, p.y, ang, len, v.curl * zone, p.b * (.5 + zone)]);
    });
    bins.forEach(function (b, i) { paint(c, b, hair, .8 + i * .22, .5 + i * .125); });
    if (v.beard > .01) {
      paint(c, roots.b.filter(function (p) { return p.a <= v.beard * 1.4; }).map(function (p) {
        return [p.x, p.y, Math.atan2(1, p.x < 170 ? .1 : -.45) + p.b * .7, (3 + v.beard * 13) * (.7 + p.a * .5) * v.grow, 0, p.b];
      }), hair, 1.5, .5 + v.beard * .5);
    }
    c.fillStyle = SKIN; c.fill(new Path2D(EAR));
    c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(new Path2D(EAR)); c.stroke(new Path2D(EARIN));
    c.fillStyle = '#FFF3CC'; c.fill(new Path2D(BAND));
    c.fillStyle = INK; c.fill(new Path2D(CAPE));
  }

  /* ---- service swatches. g = growth 0..1, pt = the pointer, which combs the hair ---- */
  function swatch(c, kind, w, h, g, pt) {
    var r = rng(kind.length * 97 + 7), step = kind === 'curly' ? 12 : kind === 'fade' ? 5.2 : 7, x, y, sets = {};
    c.clearRect(0, 0, w, h); c.lineCap = 'round';
    if (kind === 'protein') {                                          // long, smooth, side by side
      for (x = -w * .3; x < w * 1.1; x += 4.2) {
        var q = r(), push = pt ? 26 * Math.exp(-Math.pow((x + w * .12 - pt.x) / 60, 2)) : 0;
        c.beginPath(); c.moveTo(x, -6);
        c.bezierCurveTo(x + w * .02 + push, h * .35 * g, x + w * .24 + push, h * .55 * g, x + w * .2 + q * 5, (h + 10) * g);
        c.strokeStyle = q > .86 ? '#FFF0BE' : q > .4 ? '#FFC91F' : '#B98408'; c.lineWidth = 1.1 + q; c.stroke();
      }
      return;
    }
    for (y = -6; y < h + 14; y += step) for (x = -10; x < w + 10; x += step) {
      var px = x + (r() - .5) * step, py = y + (r() - .5) * step, a = r(), b = r() - .5;
      var col = '#FFC91F', len = 22, ang = 1.05 + Math.sin(px / 70) * .35 + b * .5;
      if (kind === 'fade') {
        var k = smooth(h * 1.04, h * .06, py); if (a > k * 2.4) continue;
        len = 1.2 + k * k * 32; col = k < .2 ? '#7E5B0C' : k < .4 ? '#B5830F' : k < .6 ? '#DCA516' : '#FFC91F';
      } else if (kind === 'beard') {
        var edge = h * .3 + Math.pow(px / w, 2) * h * .34; if (py < edge) continue;
        len = 10 + smooth(edge, edge + 60, py) * 12; ang = 1.5 + b * .8;
      } else if (kind === 'color') {
        var m = px + py * .5; col = m < w * .42 ? '#FFC91F' : m < w * .82 ? '#E2571B' : '#FFF0BE';
      } else if (kind === 'curly') len = 26;
      if (pt) { var dx = px - pt.x, dy = py - pt.y, f = Math.exp(-(dx * dx + dy * dy) / 3200); ang += (Math.atan2(dy, dx) - ang) * f * .9; }
      (sets[col] = sets[col] || []).push([px, py, ang, len * (.7 + a * .5) * g, kind === 'curly' ? .9 * g : 0, b * .9]);
    }
    for (var key in sets) paint(c, sets[key], key, kind === 'curly' ? 2.1 : 1.5, 1);
  }

  window.Hair = { head: head, swatch: swatch, fit: fit, LINE: LINE, TOP: TOP };
})();
