// „Co ještě chybí": ikona nálezu a začátek textu na jednom řádku (oprava v9.166).
// Dlouhý nález (ZS: „Zásuvky ≤ 32 A pro laiky…") se zalomil tak, že ikona ⚠ zůstala
// sama na řádku a text začal pod ní. Kontroluje se svislá poloha ikony a prvního
// řádku textu (Range nad prvním znakem), odsazení zalomeného textu pod textem
// (ne pod ikonou) a že tlačítko akce zůstává za textem. PC 1366 a telefon 375 px.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  for (const [nazev, opt] of [['PC 1366', { viewport: { width: 1366, height: 900 } }], ['telefon 375', { viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await b.newContext(opt);
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(URL); await w(1200);
    await p.evaluate(async (src) => { await (eval('(' + src + ')'))(); rozvZalozkaNastavit('navrh'); __rz.chybiOtevr = true; rozvPohledVykreslit(); rzsChybiVykreslit(); document.getElementById('rz-chybi').open = true; },
      require('./zasuvkova-skrin.js').toString());
    await w(400);
    const m = await p.evaluate(() => {
      const out = [];
      document.querySelectorAll('#rz-chybi .rzs-n').forEach(li => {
        const zn = li.querySelector('.rzs-n-znak'), bt = li.querySelector('.rzs-n-text'); if (!zn || !bt) return;
        const tn = bt.firstChild, r = document.createRange(); r.setStart(tn, 0); r.setEnd(tn, 1);
        const prvni = r.getBoundingClientRect(), zr = zn.getBoundingClientRect(), radky = bt.getClientRects();
        const r2 = document.createRange(); r2.setStart(tn, tn.length - 1); r2.setEnd(tn, tn.length);
        out.push({ text: bt.textContent.slice(0, 40), zStred: zr.top + zr.height / 2, tStred: prvni.top + prvni.height / 2, zPrava: zr.right,
          tLevy: prvni.left, posledniLevy: r2.getBoundingClientRect().left, vyska: bt.getBoundingClientRect().height, radek: prvni.height });
      });
      return out;
    });
    const dlouhy = m.find(x => /pro laiky/.test(x.text));
    check(nazev + ': dlouhý nález „Zásuvky ≤ 32 A pro laiky…" je víceřádkový', dlouhy && dlouhy.vyska > dlouhy.radek * 1.5, JSON.stringify(dlouhy));
    check(nazev + ': ikona a první řádek textu mají stejnou svislou pozici (± 4 px)', m.length && m.every(x => Math.abs(x.zStred - x.tStred) <= 4), JSON.stringify(m.map(x => Math.round(x.zStred - x.tStred))));
    check(nazev + ': text začíná vpravo od ikony (ne pod ní)', m.every(x => x.tLevy >= x.zPrava - 1));
    // zalomené pokračování je odsazené pod textem: levý okraj obsahu nálezu = vpravo od ikony
    const odsaz = await p.evaluate(() => { const li = document.querySelector('#rz-chybi .rzs-n'); const o = li.querySelector('.rzs-n-obsah'), z = li.querySelector('.rzs-n-znak'); return { o: o && o.getBoundingClientRect().left, z: z.getBoundingClientRect().right }; });
    check(nazev + ': zalomený text pokračuje odsazený pod textem', odsaz.o != null && odsaz.o >= odsaz.z, JSON.stringify(odsaz));
    check(nazev + ': bez chyb', !err.length, err.join(' | '));
    await ctx.close();
  }
  // tlačítko akce za textem (rozvaděč bez přípojnice PE → „Přidat přípojnici…")
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await ctx.newPage(); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  const ak = await p.evaluate(async (src) => {
    await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + src + ')')();
    __rz.chybiOtevr = true; rozvPohledVykreslit(); rzsChybiVykreslit(); document.getElementById('rz-chybi').open = true;
    const a = document.querySelector('#rz-chybi .rzs-n-akce'); if (!a) return null;
    const li = a.closest('.rzs-n'), t = li.querySelector('.rzs-n-text'), z = li.querySelector('.rzs-n-znak');
    return { vObsahu: !!a.closest('.rzs-n-obsah'), zaTextem: a.getBoundingClientRect().left >= t.getBoundingClientRect().left, poradi: t.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING, vpravoOdIkony: a.getBoundingClientRect().left > z.getBoundingClientRect().right };
  }, require('./rozvadec-byt.js').toString());
  check('tlačítko akce (např. „Přidat přípojnici…") zůstává za textem', ak && ak.vObsahu && ak.poradi && ak.vpravoOdIkony, JSON.stringify(ak));
  res.forEach(r => console.log(r));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log('❌ SELHALO', e.message); process.exit(1); });
