// Puts the two street maps into index.html, between the <!-- draw:map-... --> marks.
// Only needed after changing map.mjs or the data in osm/:  node tools/draw.mjs
import fs from 'fs';
import { map } from './map.mjs';
const file = new URL('../index.html', import.meta.url);
let html = fs.readFileSync(file, 'utf8');
for (const key of ['shakireen', 'fayha']) {
  const open = `<!-- draw:map-${key} -->`, close = `<!-- /draw:map-${key} -->`, a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < 0) throw new Error(`no ${open} in index.html`);
  html = html.slice(0, a + open.length) + map(key).replace(/\n/g, '') + html.slice(b);
}
fs.writeFileSync(file, html);
console.log(`index.html ${Math.round(html.length / 1024)} KB`);
