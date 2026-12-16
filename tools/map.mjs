// Draws one branch's street map from OpenStreetMap data (tools/osm/*.json, downloaded 16 Dec 2026).
import fs from 'fs';
const W = 1000, H = 742;
const WIDTH = { residential: 9, living_street: 9, unclassified: 9, tertiary: 17, tertiary_link: 12, secondary: 22, secondary_link: 12, primary: 28, primary_link: 14 };

export const BRANCH_MAPS = {
  shakireen: { box: [21.5700, 39.2095, 21.5797, 39.2235], pin: [21.574836, 39.2164841], labels: [
    ['شارع الشاكرين', 'شارع الشاكرين', 'Al-Shakireen St', .3], ['طريق الامير متعب بن عبدالعزيز', 'طريق الأمير متعب', 'Prince Mitab Rd', .5], ['شارع ام القرى', 'شارع أم القرى', 'Umm Al Qura St', .5]] },
  fayha: { box: [21.4800, 39.2160, 21.4898, 39.2300], pin: [21.4849164, 39.2230109], labels: [
    ['شارع باخشب', 'شارع باخشب', 'Bakhashab St', .3], ['زينب بنت ابي سلمة', 'زينب بنت أبي سلمة', 'Zaynab Bint Abi Salamah', .6], ['شارع عبدالله سليمان', 'شارع عبدالله سليمان', 'Abdullah Sulaiman St', .5]] },
};

export function map(key) {
  const { box: [s, w, n, e], pin, labels } = BRANCH_MAPS[key];
  const xy = ([lat, lon]) => [Math.round((lon - w) / (e - w) * W), Math.round((n - lat) / (n - s) * H)];
  const ways = JSON.parse(fs.readFileSync(new URL(`./osm/${key}.json`, import.meta.url)));
  const d = (g, close) => 'M' + g.map(xy).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]).map((p) => p.join(' ')).join('L') + (close ? 'Z' : '');
  const by = {};
  let parks = '';
  for (const x of ways) { if (x.k === 'park') parks += d(x.g, true); else (by[WIDTH[x.k]] ||= []).push(d(x.g)); }
  const sizes = Object.keys(by).map(Number).sort((a, b) => a - b);
  const roads = (cls, extra) => sizes.map((z) => `<path class="${cls}${z > 15 ? ' big' : ''}" stroke-width="${z + extra}" d="${by[z].join('')}"/>`).join('');
  const text = labels.map(([name, ar, en, at]) => {
    const pts = ways.filter((x) => x.n === name).flatMap((x) => x.g.slice(1).map((p, i) => [xy(x.g[i]), xy(p)]))
      .filter(([a, b]) => [a, b].some(([x, y]) => x > 40 && x < W - 40 && y > 40 && y < H - 40))
      .sort((a, b) => (Math.abs(a[0][0] - a[1][0]) > Math.abs(a[0][1] - a[1][1]) ? a[0][0] - b[0][0] : a[0][1] - b[0][1]));
    if (!pts.length) { console.warn(`${key}: no road called ${name}`); return ''; }
    const [a, b] = pts[Math.floor(at * (pts.length - 1))];
    let r = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3; if (r > 90) r -= 180; if (r < -90) r += 180;
    const x = Math.round((a[0] + b[0]) / 2), y = Math.round((a[1] + b[1]) / 2);
    return `<text transform="translate(${x} ${y}) rotate(${Math.round(r)})" dy="6" data-en="${en}">${ar}</text>`;
  }).join('');
  const [px, py] = xy(pin);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="park" d="${parks}"/>${roads('case', 4)}${roads('road', 0)}${text}<g class="pin" transform="translate(${px} ${py})"><ellipse rx="17" ry="6"/><path d="M0 0C-9 -20 -34 -34 -34 -62A34 34 0 0 1 34 -62C34 -34 9 -20 0 0Z"/><text y="-52" text-anchor="middle">٢١</text></g></svg>`;
}
