// Puts the haircut drawing and the two street maps into index.html, between the <!-- draw:... --> marks.
// Only needed after changing guy.mjs or map.mjs:  node tools/draw.mjs
import fs from 'fs';
import { guy } from './guy.mjs';
import { map } from './map.mjs';
const file = new URL('../index.html', import.meta.url);
let html = fs.readFileSync(file, 'utf8');
for (const [name, art] of Object.entries({ guy, 'map-shakireen': map('shakireen'), 'map-fayha': map('fayha') })) {
  const open = `<!-- draw:${name} -->`, close = `<!-- /draw:${name} -->`, a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < 0) throw new Error(`no ${open} in index.html`);
  html = html.slice(0, a + open.length) + art.replace(/\n/g, '') + html.slice(b);
}
fs.writeFileSync(file, html);
console.log(`index.html ${Math.round(html.length / 1024)} KB`);
