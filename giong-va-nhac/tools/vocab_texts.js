// Prints JSON {vi:[...], en:[...]} of every text Vườn Chữ can speak (words, filled sentences, rel words, sort words).
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2];
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), ctx);
const D = ctx.window.VC_DATA, out = { vi: new Set(), en: new Set() };
const nfc = s => String(s).normalize('NFC').trim();
for (const lang of ['vi', 'en']) for (let g = 1; g <= 5; g++) for (const t of (D[lang].grades[g] || [])) {
  const raw = t.type === 'sent' ? t.items.split(';') : t.items.split(',');
  for (let r of raw) {
    r = nfc(r); if (!r) continue;
    if (t.type === 'pic') { let rest = r.slice(r.indexOf(' ') + 1); if (rest.includes('=')) rest = rest.split('=')[0]; out[lang].add(nfc(rest)); }
    else if (t.type === 'rel') { const [a, b] = r.split('~'); out[lang].add(nfc(a)); out[lang].add(nfc(b)); }
    else if (t.type === 'sent') { const [s, a] = r.split('|'); out[lang].add(nfc(s.replace('___', a))); }
    else if (t.type === 'sort') { out[lang].add(nfc(r.split('|')[0])); }
  }
}
console.log(JSON.stringify({ vi: [...out.vi], en: [...out.en] }));
