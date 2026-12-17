/* The haircut preview, printed in two inks like the blade wrapper: solid hair on top, the fade as a halftone below it. */
(function () {
  'use strict';
  function fit(cv, w, h) {
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.d = d; return c;
  }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function mix(a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }); }
  function rgb(a) { return 'rgb(' + a.join(',') + ')'; }

  /* ---- the head, in a 440 x 540 box, facing left ---- */
  var FACE = 'M138 152C128 172 124 190 126 206C127 214 124 220 120 228C112 246 100 264 94 278C92 286 100 291 112 293C110 300 108 306 110 313C104 318 106 324 113 327C106 332 108 342 116 347C118 355 114 363 116 375C118 397 136 409 160 409C178 409 196 404 212 396C216 430 214 462 204 500L366 500C350 452 342 384 344 316C368 244 368 124 310 72C260 36 184 48 160 90C144 112 138 135 138 152Z';
  var SCALP = 'M138 154C158 152 171 166 170 188L181 193C188 208 187 226 185 247L206 247L210 208C220 188 256 188 266 212C276 238 270 264 278 287C288 307 312 320 344 316C368 244 368 124 310 72C260 36 184 48 160 90C144 112 138 135 138 154Z';
  var CROWN = [[344, 316, 368, 244, 368, 124, 310, 72], [310, 72, 260, 36, 184, 48, 160, 90], [160, 90, 144, 112, 138, 135, 138, 152]];   // the outer edge of SCALP, where longer hair grows out
  var BEARD = 'M185 244L207 244C209 280 219 318 240 350C226 378 196 407 160 409C136 409 118 397 116 375C115 364 118 357 117 349L131 343C126 335 120 330 113 327C107 323 106 317 110 312C109 304 110 298 113 293C131 292 145 300 153 315C167 312 181 286 185 244Z';
  var EAR = 'M222 224C226 204 254 202 258 222C262 242 250 250 247 264C244 278 230 280 227 266C224 252 219 240 222 224Z';
  var EARIN = 'M231 228C235 216 249 216 250 228C251 240 240 242 239 256';
  var CAPE = 'M196 474C150 492 70 508 34 540L426 540C420 516 396 500 358 478C310 498 240 496 196 474Z';
  var BAND = 'M200 462C240 486 312 488 354 466L360 482C312 504 238 500 194 478Z';
  var SKIN = '#E99A12', INK = [27, 27, 26], COPPER = [150, 56, 14], YEL = [255, 201, 31], CREAM = '#FFF3CC';
  var CX = 252, CY = 205;                                                // the middle of the skull: hair is combed around it
  var LINE = { none: 372, low: 268, mid: 216, high: 166 }, TOP = { short: 3, medium: 12, long: 25 };
  var S = 5.6, ROW = S * .866;                                           // halftone screen
  var P, crown, seeds, test, layer, lc;

  function bez(q, t) {
    var u = 1 - t;
    return [u * u * u * q[0] + 3 * u * u * t * q[2] + 3 * u * t * t * q[4] + t * t * t * q[6], u * u * u * q[1] + 3 * u * u * t * q[3] + 3 * u * t * t * q[5] + t * t * t * q[7]];
  }
  function setup() {
    P = { face: new Path2D(FACE), scalp: new Path2D(SCALP), beard: new Path2D(BEARD), ear: new Path2D(EAR), earIn: new Path2D(EARIN), cape: new Path2D(CAPE), band: new Path2D(BAND), crown: new Path2D('M' + CROWN[0].slice(0, 2).join(' ') + CROWN.map(function (q) { return 'C' + q.slice(2).join(' '); }).join('')) };
    crown = [];
    CROWN.forEach(function (q) {
      for (var t = 0; t < 1; t += 1 / 40) {
        var p = bez(q, t), a = Math.atan2(p[1] - CY, p[0] - CX);
        crown.push({ x: p[0], y: p[1], nx: Math.cos(a), ny: Math.sin(a) });
      }
    });
    var r = rng(21), x, y; seeds = [];
    for (y = 26; y < 340; y += 12) for (x = 116; x < 404; x += 12) seeds.push([x + (r() - .5) * 10, y + (r() - .5) * 10, 18 + r() * 22, 2.6 + r() * 2.4, r()]);
    test = document.createElement('canvas').getContext('2d');
    test.lineJoin = 'round';
    layer = document.createElement('canvas');
  }

  // how much of the top's length grows at height y: all of it up high, none where the fade begins
  function taper(y, a0, top) { var k = (a0 - y) / (top * 1.3 + 18); return k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(k, .7); }

  // v: { line, top, beard (0..1), tint (0..1), curl (0..1), gloss (0..1) }
  function draw(c, v) {
    if (!P) setup();
    var d = c.d || 1, cv = c.canvas;
    if (layer.width !== cv.width || layer.height !== cv.height) { layer.width = cv.width; layer.height = cv.height; lc = layer.getContext('2d'); }
    var hair = mix(INK, COPPER, v.tint), ink = rgb(hair), light = rgb(mix(hair, YEL, .3));
    var top = v.top * (1 + v.curl * .35), a0 = v.line - 58, a1 = v.line + 30;   // above a0 the hair is solid; it fades out by a1

    /* 1. the solid hair, on its own layer */
    lc.setTransform(d, 0, 0, d, 0, 0);
    lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1;
    lc.clearRect(0, 0, 440, 540);
    lc.fillStyle = lc.strokeStyle = ink; lc.lineJoin = lc.lineCap = 'round';
    lc.beginPath();
    crown.forEach(function (p) {
      var k = taper(p.y, a0, top), w = top * k, r, x, y;
      if (w > .3) { lc.moveTo(p.x + w, p.y); lc.arc(p.x, p.y, w, 0, 6.2832); }
      if (v.curl > .01 && k > 0) {
        r = (w * .45 + 6 * k) * v.curl; x = p.x + p.nx * w * .85; y = p.y + p.ny * w * .85;
        lc.moveTo(x + r, y); lc.arc(x, y, r, 0, 6.2832);
      }
    });
    lc.fill();
    lc.globalCompositeOperation = 'destination-out'; lc.fill(P.face);   // longer hair grows outwards, never over the face
    lc.globalCompositeOperation = 'source-over'; lc.fill(P.scalp);

    /* 2. texture, drawn only where there is hair */
    lc.globalCompositeOperation = 'source-atop';
    lc.strokeStyle = light; lc.lineWidth = 1.2;
    if (v.curl < .99) {
      lc.globalAlpha = .55 * (1 - v.curl); lc.beginPath();
      seeds.forEach(function (s) {
        var dx = s[0] - CX, dy = s[1] - CY, rr = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
        lc.moveTo(s[0], s[1]); lc.arc(CX, CY, rr, a, a - s[2] / rr, true);
      });
      lc.stroke();
    }
    if (v.curl > .01) {
      lc.globalAlpha = .7 * v.curl; lc.beginPath();
      seeds.forEach(function (s) { lc.moveTo(s[0] + s[3], s[1]); lc.arc(s[0], s[1], s[3], 0, 5.4 + s[4]); });
      lc.stroke();
    }
    if (v.gloss > .01) {
      lc.globalAlpha = .55 * v.gloss; lc.strokeStyle = CREAM;
      [[124, 7, -2.7], [136, 4, -2.55], [148, 3, -2.8]].forEach(function (g) {
        lc.lineWidth = g[1]; lc.beginPath(); lc.arc(CX, CY, g[0] + top * .5, g[2], g[2] + 1.15); lc.stroke();
      });
    }
    lc.globalAlpha = 1;
    lc.globalCompositeOperation = 'destination-out'; lc.fillRect(0, a0, 440, 600);

    /* 3. the head, the solid hair, then the fade as dots that shrink to nothing */
    c.clearRect(0, 0, 440, 540);
    c.fillStyle = SKIN; c.fill(P.face);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.restore();
    c.beginPath();
    var row, x, y, t, r;
    for (row = Math.floor((a0 - ROW) / ROW); (y = row * ROW) <= a1; row++) {
      if (y < 0) continue;
      t = Math.max(0, (y - a0) / (a1 - a0)); r = S * .64 * Math.pow(1 - t, 1.15);
      if (r < .32) continue;
      for (x = (row & 1) * S / 2 + 90; x < 420; x += S) if (test.isPointInPath(P.scalp, x, y)) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); }
    }
    c.fillStyle = ink; c.fill();

    /* 4. the beard: short dots for a line-up, solid when full */
    if (v.beard > .01) {
      r = S * .64 * Math.min(1, v.beard * 1.55);
      c.beginPath();
      for (row = Math.floor(236 / ROW); (y = row * ROW) < 414; row++) {
        for (x = (row & 1) * S / 2 + 104; x < 246; x += S) if (test.isPointInPath(P.beard, x, y)) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); }
      }
      c.fill();
      if (v.beard > .7) { c.globalAlpha = (v.beard - .7) / .3; c.fill(P.beard); c.globalAlpha = 1; }
    }

    /* 5. ear, cape, and a dashed mark where the fade sits */
    c.fillStyle = SKIN; c.fill(P.ear);
    c.strokeStyle = rgb(INK); c.lineWidth = 2.2; c.stroke(P.ear); c.stroke(P.earIn);
    c.fillStyle = CREAM; c.fill(P.band);
    c.fillStyle = rgb(INK); c.fill(P.cape);
    if (v.line < 330) {
      c.setLineDash([5, 5]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(376, v.line); c.lineTo(440, v.line); c.stroke(); c.setLineDash([]);
    }
  }

  window.Hair = { fit: fit, draw: draw, LINE: LINE, TOP: TOP };
})();
