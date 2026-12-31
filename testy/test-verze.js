// Verze a datum musí být stejné v horní liště index.html, v CACHE_NAME v sw.js a v CLAUDE.md (v9.181).
// Jiný commit: VERZE=<commit> node testy/test-verze.js (na d4b2284 musí selhat — lišta zůstala na v9.179).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), C = process.env.VERZE;
const cti = f => C ? execFileSync('git', ['-C', R, 'show', C + ':' + f], { maxBuffer: 1 << 28 }).toString() : fs.readFileSync(path.join(R, f), 'utf8');
const D = s => s && s.replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
const najdi = (f, re) => { const m = re.exec(cti(f)); return m ? m[1] + ' · ' + D(m[2]) : 'nenalezeno'; };
const v = {
  'horní lišta (index.html)': najdi('index.html', /<span class="ver">(v\d+\.\d+)<span class="ver-date"> · (\d{4}-\d\d-\d\d)<\/span><\/span>/),
  'CACHE_NAME (sw.js)': najdi('sw.js', /^var CACHE_NAME = 'revize-el-(v\d+\.\d+)-(\d{8})';/),
  'CLAUDE.md': najdi('CLAUDE.md', /^\*\*Aktuální verze: (v\d+\.\d+) · (\d{4}-\d\d-\d\d)\*\*/m)
};
let spatne = 0; const check = (n, ok, d) => { if (!ok) spatne++; console.log((ok ? '✅' : '❌') + ' ' + n + ' — ' + d); };
Object.keys(v).forEach(k => check(k + ': verze a datum jdou přečíst', v[k] !== 'nenalezeno', v[k]));
check('verze a datum jsou všude stejné', new Set(Object.values(v)).size === 1, JSON.stringify(v));
process.exit(spatne ? 1 : 0);
