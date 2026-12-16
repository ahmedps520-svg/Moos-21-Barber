// Draws the haircut preview: one man in profile, with every haircut as a layer.
// CSS custom properties pick the layers, so one drawing serves the builder and all six poster heads.
let seed = 21;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const r1 = (n) => Math.round(n);

// smooth line through points, as [x, y] at 0..1
function spline(pts) {
  return (u) => {
    const n = pts.length - 1, k = Math.min(n - 1, Math.max(0, Math.floor(u * n))), t = Math.min(1, Math.max(0, u * n - k));
    const p = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(n, k + 2)]];
    return [0, 1].map((i) => 0.5 * (2 * p[1][i] + (p[2][i] - p[0][i]) * t + (2 * p[0][i] - 5 * p[1][i] + 4 * p[2][i] - p[3][i]) * t * t
      + (3 * p[1][i] - p[0][i] - 3 * p[2][i] + p[3][i]) * t * t * t));
  };
}
const line = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const poly = (pts) => 'M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L');
// a strand: smooth curve through a few samples
function strand(pts) {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${r1(pts[i][0])} ${r1(pts[i][1])} ${r1(m[0])} ${r1(m[1])}`;
  }
  return d;
}

// front to back; the man faces right
const TOP = {
  short: { T: [[457, 224], [454, 180], [420, 134], [362, 100], [296, 88], [226, 96], [160, 131], [112, 188], [94, 262]], B: [[452, 234], [416, 240], [366, 232], [306, 226], [246, 226], [188, 232], [138, 246], [98, 276]], len: [.05, .11], n: 150 },
  medium: { T: [[458, 226], [484, 172], [478, 112], [424, 68], [342, 54], [258, 64], [182, 102], [122, 166], [92, 262]], B: [[452, 236], [414, 242], [364, 234], [306, 228], [246, 228], [188, 236], [138, 252], [96, 284]], len: [.14, .3], n: 120 },
  long: { T: [[459, 228], [502, 166], [498, 90], [436, 40], [340, 24], [238, 38], [150, 86], [86, 168], [66, 280], [84, 372]], B: [[452, 238], [412, 246], [360, 240], [304, 238], [248, 246], [196, 268], [152, 306], [120, 348], [100, 384]], len: [.2, .4], n: 125 },
};

function straight({ T, B, len, n }) {
  const t = spline(T), b = spline(B), at = (u, v) => { const p = t(u), q = b(u); return [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v]; };
  const base = poly([...line(t, 0, 1, 40), ...line(b, 1, 0, 30)]) + 'Z';
  let hi = '', lo = '', edge = '';
  for (let i = 0; i < n; i++) {
    const u = rnd(0, 1) ** 1.25 * .84, v = rnd(.03, .97), l = rnd(...len), dv = rnd(-.05, .07);
    const s = strand(Array.from({ length: 5 }, (_, k) => at(Math.min(1, Math.max(0, u + l * k / 4)), Math.min(.99, Math.max(.01, v + dv * k / 4 + (k === 2 ? rnd(-.02, .02) : 0))))));
    if (i % 2) lo += s; else hi += s;
  }
  for (let i = 0; i < 46; i++) {                                   // loose ends over the outline
    const u = rnd(.02, .9), l = len[0] * rnd(.7, 1.1), p = t(u), q = t(Math.min(1, u + l)), m = t(Math.min(1, u + l / 2)), k = rnd(2, 7);
    edge += strand([p, [m[0] + (m[0] - 290) / 60, m[1] - k * .6], [q[0] + (q[0] - 290) / 45, q[1] - k]]);
  }
  return { base, hi, lo, edge };
}

function curly({ T, B }, key) {
  const t = spline(T), b = spline(B), R = { short: 11, medium: 16, long: 19 }[key];
  let base = poly([...line(t, 0, 1, 40), ...line(b, 1, 0, 30)]) + 'Z', hi = '', lo = '';
  const ring = (x, y, r) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  for (let u = 0; u <= 1; u += R / 620) { const p = t(u); base += ring(p[0] + rnd(-3, 3), p[1] + rnd(-2, 4), r1(R * rnd(.75, 1.1))); }
  for (let i = 0; i < 3600 / R; i++) {                             // curls: open spirals
    const u = rnd(0, 1), v = rnd(-.02, .95), p = t(u), q = b(u), x = p[0] + (q[0] - p[0]) * v, y = p[1] + (q[1] - p[1]) * v, a0 = rnd(0, 6.3), r = R * rnd(.55, .95), turn = rnd(4.2, 6.6), pts = [];
    for (let k = 0; k <= 5; k++) { const a = a0 + turn * k / 5, rr = r * (1 - .6 * k / 5); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    if (i % 2) hi += strand(pts); else lo += strand(pts);
  }
  return { base, hi, lo, edge: '' };
}

// sides: short hairs pointing down and back
const SIDE = 'M452 222L418 240C402 252 392 266 384 284C372 304 362 320 358 338L354 398L324 398L321 338C318 304 296 288 272 292C250 297 242 318 246 348C250 374 254 396 246 416C232 446 190 466 140 476C114 430 97 372 97 300C97 262 104 232 116 206C200 180 380 180 452 222Z';
let sideHi = '', sideLo = '';
for (let i = 0; i < 430; i++) {
  const x = rnd(98, 440), y = rnd(205, 474), a = 1.95 + (300 - x) / 900 + rnd(-.22, .22), l = rnd(7, 15);
  const s = `M${r1(x)} ${r1(y)}l${r1(Math.cos(a) * l)} ${r1(Math.sin(a) * l)}`;
  if (i % 3) sideHi += s; else sideLo += s;
}

// beard
const CHEEK = 'M326 392L354 388C362 410 382 424 408 426C424 426 436 420 446 410C454 403 462 400 470 402L477 415C474 424 466 426 460 427L440 428C436 436 440 446 452 450L464 452C462 460 464 468 468 478';
const LINE = `${CHEEK}C474 494 470 512 456 522C444 532 426 534 410 531C376 526 346 514 324 490C312 470 312 424 318 396Z`;
const FULL = `${CHEEK}C484 500 486 536 466 560C448 580 414 582 388 568C352 550 322 516 312 480C306 450 310 420 318 394Z`;
function beard(n, lenA, lenB, maxY) {
  let hi = '', lo = '';
  for (let i = 0; i < n; i++) {
    const x = rnd(308, 484), y = rnd(388, maxY), a = 1.35 - (x - 400) / 420 + rnd(-.3, .3), l = rnd(lenA, lenB);
    const s = `M${r1(x)} ${r1(y)}q${r1(Math.cos(a) * l * .5 + rnd(-2, 2))} ${r1(Math.sin(a) * l * .5)} ${r1(Math.cos(a) * l)} ${r1(Math.sin(a) * l)}`;
    if (i % 3) hi += s; else lo += s;
  }
  return { hi, lo };
}
const bl = beard(460, 3, 7, 534), bf = beard(260, 12, 26, 574);

const FACE = 'M452 228C462 252 465 270 461 287C457 297 457 304 461 313C469 331 484 350 493 366C499 378 494 388 480 389C471 390 467 393 467 399C467 405 476 409 478 417C479 423 471 426 465 428C474 431 476 439 471 446C466 452 462 456 464 465C468 475 474 487 470 503C466 521 448 531 428 531C398 530 372 522 350 508C338 548 336 600 346 680L158 680C164 610 160 550 142 496C116 440 97 380 97 300C97 180 180 102 296 102C382 102 438 158 452 228Z';

const fades = { none: [470, 440], low: [412, 336], mid: [352, 258], high: [284, 206] };        // clear below, solid above
const grad = (k, [clear, solid]) => `<linearGradient id="g-${k}" gradientUnits="userSpaceOnUse" x1="300" y1="${clear}" x2="${k === 'none' ? 300 : 286}" y2="${solid}"><stop stop-color="#000"/><stop offset=".35" stop-color="#333"/><stop offset=".7" stop-color="#999"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="m-${k}" maskUnits="userSpaceOnUse" x="60" y="150" width="440" height="360"><rect x="60" y="150" width="440" height="360" fill="url(#g-${k})"/></mask>`;
const hair = ({ base, hi, lo, edge }, cls) => `<g class="l ${cls}"><path class="h" d="${base}"/>${edge ? `<path class="s e" d="${edge}"/>` : ''}<path class="s d" d="${lo}"/><path class="s i" d="${hi}"/></g>`;

// drawn once inside the hero; the poster reuses it with <use href="#guy">
export const guy = `<defs>
<linearGradient id="skin" x1="1" y1=".1" x2="0" y2=".7"><stop stop-color="#E0A67C"/><stop offset=".55" stop-color="#CC8C63"/><stop offset="1" stop-color="#B47450"/></linearGradient>
<linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8A4F35" stop-opacity=".55"/><stop offset="1" stop-color="#8A4F35" stop-opacity="0"/></linearGradient>
<clipPath id="c-side"><path d="${SIDE}"/></clipPath><clipPath id="c-band"><path d="M152 600C206 628 296 628 350 600L356 632C300 664 206 664 148 632Z"/></clipPath><clipPath id="c-line"><path d="${LINE}"/></clipPath><clipPath id="c-full"><path d="${FULL}"/></clipPath><clipPath id="c-face"><path d="${FACE}"/></clipPath>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
${Object.entries(fades).map(([k, v]) => grad(k, v)).join('\n')}
<g id="side"><path class="h" d="${SIDE}"/><g clip-path="url(#c-side)"><path class="s d" d="${sideLo}"/><path class="s i n" d="${sideHi}"/></g></g>
</defs>
<g id="guy">
<path d="${FACE}" fill="url(#skin)"/>
<g clip-path="url(#c-face)"><path d="M286 440C320 505 372 534 440 534L430 620L250 640C286 590 296 520 286 440Z" fill="url(#neck)" filter="url(#soft)"/><path d="M97 300C110 420 150 470 150 690L214 690C214 600 220 500 250 430Z" fill="#8A4F35" opacity=".22" filter="url(#soft)"/><path d="M400 300C420 318 440 350 430 382C410 396 380 380 372 350Z" fill="#F0BE98" opacity=".4" filter="url(#soft)"/></g>
<path class="shade" filter="url(#soft)" clip-path="url(#c-face)" d="M452 222L418 240C402 252 392 266 384 284C372 304 362 320 358 338L354 398L324 398L321 338C318 304 296 288 272 292C250 297 242 318 246 348C250 374 254 396 246 416C232 446 190 466 140 476C114 430 97 372 97 300C97 262 104 232 116 206Z"/>
${Object.keys(fades).map((k) => `<g class="l f-${k}"><g mask="url(#m-${k})"><use href="#side"/></g></g>`).join('')}
<g class="l b-line"><path class="h" d="${LINE}" opacity=".74"/><g clip-path="url(#c-line)"><path class="s d" d="${bl.lo}"/><path class="s i n" d="${bl.hi}"/></g></g>
<g class="l b-full"><path class="h" d="${FULL}"/><g clip-path="url(#c-full)"><path class="s d" d="${bf.lo}"/><path class="s i" d="${bf.hi}"/></g></g>
<path d="M468 416C460 421 450 423 441 421" fill="none" stroke="#7E3F2E" stroke-width="3" stroke-linecap="round"/><path d="M478 417C479 423 471 426 462 427C456 427 450 425 446 423C456 420 466 414 478 417ZM464 428C474 431 476 439 470 445C460 444 452 438 448 428Z" fill="#B5604C"/>
<path d="M484 378C478 374 470 376 469 383" fill="none" stroke="#8A4F35" stroke-width="3" stroke-linecap="round"/>
<path d="M404 284C418 270 436 266 456 272C456 277 455 280 453 282C438 278 424 280 408 290C404 292 401 288 404 284Z" class="h"/>
<path d="M420 308C430 301 442 301 451 307C447 314 432 317 420 308Z" fill="#FBF6F2"/><path d="M440 303C446 304 450 306 451 308C449 311 445 313 441 313C438 310 438 306 440 303Z" fill="#2A1A16"/><path d="M417 309C428 299 443 298 454 305" fill="none" stroke="#2A1A16" stroke-width="3.4" stroke-linecap="round"/>
<path d="M316 330C312 298 284 288 266 302C248 316 250 344 260 364C266 380 264 398 280 404C296 408 304 394 304 380C304 368 318 356 316 330Z" fill="#D2936A"/><path d="M305 330C302 308 282 304 271 314C262 324 264 342 271 354M296 334C288 324 278 332 284 344C290 354 296 358 292 370C288 380 280 380 277 374" fill="none" stroke="#9A5B3E" stroke-width="4" stroke-linecap="round"/>
${Object.entries(TOP).map(([k, v]) => hair(straight(v), `t-${k}`) + hair(curly(v, k), `c-${k}`)).join('')}
<path class="l gloss" d="M176 148C230 102 330 84 426 116C340 106 244 124 190 176C178 186 166 160 176 148Z" fill="#fff" filter="url(#soft)"/>
<path d="M150 628C96 664 18 676 -30 760L630 760C590 690 450 676 356 628C300 660 206 660 150 628Z" fill="#fff"/><path d="M150 628C96 664 18 676 -30 760L170 760C150 720 146 670 150 628Z" fill="#C9DCEB" opacity=".7"/><path d="M356 636C392 690 420 720 430 760M236 654C232 700 240 730 250 760" stroke="#C9DCEB" stroke-width="5" fill="none" stroke-linecap="round"/>
<g clip-path="url(#c-band)"><path d="M140 590H370V670H140Z" fill="#fff"/><path d="${Array.from({length:9},(_,i)=>`M${118+i*34} 680l38 -100`).join('')}" stroke="#D62B3D" stroke-width="10"/><path d="${Array.from({length:9},(_,i)=>`M${135+i*34} 680l38 -100`).join('')}" stroke="#1D4E9E" stroke-width="10"/></g>
</g>`;
