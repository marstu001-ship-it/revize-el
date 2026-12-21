// „Předjištění umístěno v" (v9.169, zadání uživatele 2026-12-21): text čárkovaného rámečku s předřazeným
// jističem ve schématu a DXF. Prázdné = „Elektroměrový rozvaděč" jako dřív a klíč se neukládá; vyplněné =
// vlastní text; dlouhý text nikdy menším písmem než 1,8 — zalomí se do dvou řádků nad rámečkem, „…" až
// když se nevejde ani do dvou. Popisek pole „Předřazený jistič". Otevření a uložení beze změny dat.
// Všechna data vymyšlená.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => { const t = (ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''); res.push(t); if (process.env.LADIT) console.log(t); };
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  await p.evaluate('window.__st = ' + require('./rozvadec-stykac.js').toString());
  await p.evaluate(async () => {
    STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený' }); saveStore();
    await dokNovy('rozv'); __st();
    const j = dokForm().querySelector('[data-dk="privodJistic"]'); j.value = '3×32 A, char. B'; j.dispatchEvent(new Event('input', { bubbles: true }));
    window.ram = () => {   // texty nad rámečkem předjištění (první list schématu)
      const d = DOK_TYPY.rozv.cist(dokForm()), h = document.createElement('div'); h.innerHTML = rozvSchemaListy(d)[1].svg; document.body.appendChild(h);
      const r = [...h.querySelectorAll('rect[stroke-dasharray]')].find(q => Math.abs(+q.getAttribute('x') - 17) < 0.01 && Math.abs(+q.getAttribute('width') - 22) < 0.01);
      const y0 = +r.getAttribute('y'), t = [...h.querySelectorAll('text')].filter(q => +q.getAttribute('y') < y0 && +q.getAttribute('y') > y0 - 6 && Math.abs(+q.getAttribute('x') - 28) < 0.01)
        .map(q => ({ t: q.textContent, fs: +q.getAttribute('font-size'), y: +q.getAttribute('y'), w: q.getBBox().width }));
      h.remove(); return t;
    };
    window.dxf = () => { const t = rozvDxfVytvor(DOK_TYPY.rozv.cist(dokForm()), {}, __dokOtevreny && __dokOtevreny.uid); return typeof t === 'string' ? t : new TextDecoder('windows-1250').decode(t); };
    window.misto = v => { const m = dokForm().querySelector('[data-dk="privodJisticMisto"]'); m.value = v; m.dispatchEvent(new Event('input', { bubbles: true })); };
  });
  const lab = await p.evaluate(() => [...dokForm().querySelectorAll('label')].map(l => l.textContent));
  check('popisek pole „Předřazený jistič", vedle „Předjištění umístěno v" s nabídkou', lab.some(t => /^Předřazený jistič \(nepovinné\)$/.test(t)) && lab.some(t => /^Předjištění umístěno v/.test(t)) &&
    await p.evaluate(() => [...document.querySelectorAll('#rz-predj-misto option')].map(o => o.value).join('|') === 'Elektroměrový rozvaděč|Hlavní rozvaděč|Podružný rozvaděč|Rozvaděč na chodbě'), lab.filter(t => /jist/i.test(t)).join(' / '));
  const prazdne = await p.evaluate(() => ({ r: ram(), klic: 'privodJisticMisto' in DOK_TYPY.rozv.cist(dokForm()), dxf: /Elektrom\S*rov\S* rozvad/.test(dxf()) }));
  check('prázdné pole: „Elektroměrový rozvaděč" písmem 1,8, klíč se do dat neukládá', prazdne.r.length === 1 && prazdne.r[0].t === 'Elektroměrový rozvaděč' && prazdne.r[0].fs === 1.8 && !prazdne.klic, JSON.stringify(prazdne));
  check('prázdné pole: DXF má „Elektroměrový rozvaděč"', prazdne.dxf);
  const vypl = await p.evaluate(() => { misto('Rozvaděč na chodbě'); return { r: ram(), d: DOK_TYPY.rozv.cist(dokForm()).privodJisticMisto, dxf: dxf().indexOf('Rozvaděč na chodbě') !== -1 || /Rozvad\S* na chodb/.test(dxf()) }; });
  check('vyplněné: „Rozvaděč na chodbě" v rámečku (1 řádek, 1,8) a v datech', vypl.r.length === 1 && vypl.r[0].t === 'Rozvaděč na chodbě' && vypl.r[0].fs === 1.8 && vypl.d === 'Rozvaděč na chodbě', JSON.stringify(vypl));
  check('vyplněné: text v DXF', vypl.dxf);
  const dl = await p.evaluate(() => { misto('Hlavní rozvaděč budovy C, 2. NP'); return { r: ram(), dxf: dxf() }; });
  check('dlouhý text: dva řádky nad rámečkem, písmo 1,8, bez „…", každý řádek v šířce rámečku', dl.r.length === 2 && dl.r.every(q => q.fs === 1.8 && q.w <= 22.5) && dl.r.map(q => q.t).join(' ') === 'Hlavní rozvaděč budovy C, 2. NP' && !dl.r.some(q => /…/.test(q.t)), JSON.stringify(dl.r));
  check('dlouhý text: oba řádky i v DXF', /Hlavn\S* rozvad\S* budovy C,/.test(dl.dxf) && /2\. NP/.test(dl.dxf));
  const vel = await p.evaluate(() => { misto('Hlavní rozvaděč budovy C – druhé nadzemní podlaží, chodba u výtahu vlevo'); return ram(); });
  check('velmi dlouhý text: dva řádky, druhý zkrácený „…", písmo dál 1,8', vel.length === 2 && /…$/.test(vel[1].t) && vel.every(q => q.fs === 1.8 && q.w <= 22.5), JSON.stringify(vel));
  const nav = await p.evaluate(() => { misto('Hlavní rozvaděč'); const d = DOK_TYPY.rozv.cist(dokForm()); return navodVychozi(d).instal || ''; });
  check('návod k obsluze: u předřazeného jističe místo, kde je', /předřazený jistič 3×32 A, char\. B \(umístěn: Hlavní rozvaděč\)/.test(nav), nav.slice(0, 300));
  // starší dokument (bez klíče) — otevřít, projít záložky, uložit = bajtově beze změny
  const bi = await p.evaluate(async () => {
    misto(''); await dokUlozitZmeny(); const uid = __dokOtevreny.uid, pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid));
    dokOtevritSeznam('rozv'); await dokOtevrit(uid);
    for (const z of ['sch', 'dok', 'navrh']) { rozvZalozkaNastavit(z); await new Promise(r => setTimeout(r, 120)); }
    await dokUlozitZmeny(); return { same: JSON.stringify(DOK.dokumenty.find(x => x.uid === uid)) === pred, klic: /privodJisticMisto/.test(pred) };
  });
  check('dokument bez místa předjištění: otevřít, záložky, uložit = bajtově beze změny, klíč nevznikl', bi.same && !bi.klic, JSON.stringify(bi));
  check('bez chyb na stránce', !chyby.length, chyby.join(' | '));
  res.forEach(r => console.log(r)); await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
