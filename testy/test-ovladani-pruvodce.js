// Průvodce „Nastavit ovládání stykače" (v9.169, zadání uživatele 2026-12-21). Vymyšlená kancelář
// (testy/rozvadec-stykac.js): -QH1, -FA1 světla, -FA2…-FA4 zásuvky, -FA5 lednička, -KM1 stykač 25 A 4Z.
// Hlídá: každou volbu „Čím se ovládá" a výsledný řetěz, ovladač v rozvaděči / na dveřích / mimo, označení -SA
// u vypínače a -SB u tlačítek, existující ovladač pro dva stykače (kontakty), nový jistič „Ovládání -KMx",
// zaškrtávání vývodů (přiřazení, přesun, odškrtnutí), upozornění na kontakty, předvyplnění, složitý ruční
// řetěz, kontroly v „Co ještě chybí" a jejich tlačítka, „＋ nový stykač s ovládáním…", šablony nad vybraným
// stykačem, ZPĚT jedním krokem, text u prvku mimo rozvaděč uvnitř rámečku na listu Ovládací obvody,
// otevření a uložení dokumentu bajtově beze změny. Všechna data vymyšlená.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => { const t = (ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''); res.push(t); if (process.env.LADIT) console.log(t); };
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  await p.evaluate('window.__st = ' + require('./rozvadec-stykac.js').toString());
  await p.evaluate(() => {
    window.U = o => { let u = null; __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.ozn === o && !x.prislNa && !u) u = x.uid; })); (__rz.vnejsi || []).forEach(x => { if (x.ozn === o) u = x.uid; }); return u; };
    window.X = o => rozvPrvekVsude(__rz, U(o));
    window.novy = async () => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený' }); saveStore(); if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); __st(); };
    window.pruv = (o, nast) => { rzpOtevrit(X(o || '-KM1')); Object.assign(__rzPr, nast || {}); if (nast && nast.vybO) { __rzPr.vyb = {}; nast.vybO.forEach(q => __rzPr.vyb[U(q)] = 1); } if (nast && nast.zdrojO) __rzPr.zdroj = U(nast.zdrojO); rzpVykreslit(); };
    window.hotovo = () => TD_AKCE.tdRzpHotovo();
    window.ret = o => JSON.parse(JSON.stringify((X(o || '-KM1').ovl) || null));
    window.popis = o => { const km = X(o || '-KM1'); return rzpNahledText(km, km.ovl); };
  });

  // 0. otevření a uložení beze změny (ruční řetěz i průvodcem vytvořený)
  await p.evaluate(() => novy());
  // 1. panel stykače: hlavní tlačítko „Nastavit ovládání…", šablony menší, otevření okna skutečným klepnutím
  await p.evaluate(() => { __rz.vyber = U('-KM1'); rozvPohledVykreslit(); rozvVlastnostiVykreslit(); });
  const pan = await p.evaluate(() => { const v = document.getElementById('rz-vlastnosti'); return { hl: !!v.querySelector('.btn.rz-ovl-pruv[data-action="tdROvlPruvodce"]'), sab: (v.querySelector('[data-action="tdROvlSablony"]') || {}).textContent, zap: !!v.querySelector('[data-action="tdROvlZapnout"]') }; });
  check('panel stykače: hlavní tlačítko „Nastavit ovládání…", šablony jako menší tlačítko', pan.hl && /Šablony/.test(pan.sab || '') && pan.zap, JSON.stringify(pan));
  await p.click('#rz-vlastnosti .rz-ovl-pruv'); await w(200);
  check('klepnutí otevře průvodce pro -KM1', await p.evaluate(() => document.getElementById('modal-rz-pruv').classList.contains('open') && /-KM1/.test(document.getElementById('rzp-titul').textContent)));
  // 2. vypínač mimo rozvaděč u dveří kanceláře, napájení z -FA1, tři zásuvkové vývody (případ uživatele) — skutečnou myší
  await p.click('.rzp-dl[data-v="vypinac"]'); await w(100);
  await p.check('input[name="rzp-kde"][value="mimo"]'); await w(100);
  await p.fill('#rzp-kde', 'u dveří kanceláře');
  await p.selectOption('#rzp-zdroj', await p.evaluate(() => U('-FA1')));
  for (const o of ['-FA2', '-FA3', '-FA4']) await p.check('.rzp-vyv[value="' + await p.evaluate(o => U(o), o) + '"]');
  const nah = await p.evaluate(() => document.getElementById('rzp-nahled').textContent);
  check('náhled: -FA1 → -SA1 (u dveří kanceláře) 0/1 → A1 -KM1 – A2 → N', nah === '-FA1 → -SA1 (u dveří kanceláře) 0/1 → A1 -KM1 – A2 → N', nah);
  const pred = await p.evaluate(() => JSON.stringify(DOK_TYPY.rozv.cist(dokForm())));
  await p.click('#rzp-hotovo'); await w(300);
  const r2 = await p.evaluate(() => ({ ret: ret(), sa: X('-SA1'), spina: __rz.rady.flatMap(r => r.prvky).filter(x => x.spina === U('-KM1')).map(x => x.ozn).join(','), z: X('-FA1').uid }));
  check('vypínač mimo rozvaděč: prvek -SA1 v d.vnejsi „u dveří kanceláře", kontakty 1Z', r2.sa && r2.sa.misto === 'u dveří kanceláře' && r2.sa.p.prislTyp === 'vypinac' && r2.sa.p.kontakty === '1Z', JSON.stringify(r2.sa && r2.sa.p.prislTyp));
  check('řetěz: z -FA1, jeden zapínací kontakt -SA1 „0/1"; -KM1 spíná -FA2,-FA3,-FA4 (lednička ne)', r2.ret.z === r2.z && r2.ret.retez.length === 1 && r2.ret.retez[0].u === r2.sa.uid && r2.ret.retez[0].k === 'Z' && r2.ret.retez[0].t === '0/1' && r2.spina === '-FA2,-FA3,-FA4', JSON.stringify(r2.ret) + ' ' + r2.spina);
  // ZPĚT jedním krokem
  await p.keyboard.press('Escape'); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.keyboard.press('Control+z'); await w(300);
  check('Ctrl+Z vrátí celou akci jedním krokem (data jako před průvodcem)', await p.evaluate(pr => JSON.stringify(DOK_TYPY.rozv.cist(dokForm())) === pr, pred));
  // list Ovládací obvody: text kontaktu uvnitř čárkovaného rámečku
  await p.evaluate(() => { pruv('-KM1', { cim: 'vypinac', kde: 'mimo', kdeText: 'u dveří kanceláře', zdrojO: '-FA1', vybO: ['-FA2', '-FA3', '-FA4'] }); hotovo(); });
  await p.evaluate(() => { __rz.vyber = U('-FA5'); rozvOvlSablona('hdo', 'prost'); });   // i prvek mimo rozvaděč z dnešní šablony (-HDO1)
  const ramy = await p.evaluate(() => {
    const d = DOK_TYPY.rozv.cist(dokForm()), L = rozvSchemaListy(d), Lo = L[L.length - 1], h = document.createElement('div');
    h.innerHTML = Lo.svg; document.body.appendChild(h);
    const rects = [...h.querySelectorAll('rect[stroke-dasharray="1.6 1"]')].map(r => ({ x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') }));
    const ven = []; let uvnitr = 0;
    [...h.querySelectorAll('text')].forEach(t => {
      const bb = t.getBBox(); const r = rects.find(r => bb.x >= r.x && bb.x <= r.x + r.w && bb.y + bb.height / 2 >= r.y && bb.y + bb.height / 2 <= r.y + r.h);
      if (!r || t.getAttribute('transform')) return; uvnitr++;
      if (bb.x + bb.width > r.x + r.w + 0.05) ven.push(t.textContent + ' ' + (bb.x + bb.width - r.x - r.w).toFixed(2));
    });
    const s = h.innerText; h.remove(); return { rects: rects.length, uvnitr, ven, kontakt: /13-14/.test(s) && /0\/1/.test(s), titul: /OVLÁDACÍ OBVODY/.test(s) };
  });
  check('list Ovládací obvody: -SA1 a -HDO1 (šablona) v čárkovaných rámečcích, „13-14" i „0/1" na listu, žádný text nepřesahuje rámeček', ramy.titul && ramy.rects >= 2 && ramy.uvnitr >= 6 && ramy.kontakt && !ramy.ven.length, JSON.stringify(ramy));

  // 3. každá volba „Čím se ovládá"
  const volby = await p.evaluate(async () => {
    const o = {};
    const zkus = async (k, nast) => { await novy(); pruv('-KM1', Object.assign({ cim: k, kde: rzpKdeVychozi(k), zdrojO: '-FA1', vybO: ['-FA2'] }, nast || {})); hotovo(); o[k] = { ret: ret(), popis: popis(), vn: (__rz.vnejsi || []).map(x => x.ozn + ':' + rozvPrislTyp(x.p) + (x.dvere ? ':dvere' : '') + ':' + (x.p.kontakty || '')), rada: __rz.rady.flatMap(r => r.prvky).map(x => x.ozn).join(','), pom: rozvPrislu(U('-KM1')).length }; };
    await zkus('vypinac', { kde: 'rozvadec' });
    await zkus('tlacitka', { kde: 'rozvadec' });
    o.tlac4 = await (async () => { await novy(); pruv('-KM1', { cim: 'tlacitka', kde: 'mimo', kdeText: 'u vchodu', zdrojO: '-FA1', vybO: ['-FA2', '-FA3', '-FA4', '-FA5'] }); const w = document.getElementById('rzp-upoz').textContent; hotovo(); return { pom: rozvPrislu(U('-KM1')).map(a => rozvPrislTyp(a.p)).join(','), vn: (__rz.vnejsi || []).map(x => x.ozn + ':' + x.p.kontakty).join(','), w }; })();
    o.km5 = await (async () => { await novy(); pruv('-KM1', { cim: 'vypinac', kde: 'mimo', zdrojO: '-FA1', vybO: ['-FA1', '-FA2', '-FA3', '-FA4', '-FA5'] }); const w = document.getElementById('rzp-upoz').textContent; hotovo(); return { w, spina: __rz.rady.flatMap(r => r.prvky).filter(x => x.spina).length }; })();
    await zkus('hdo');
    await (async () => { await novy(); pruv('-KM1', { cim: 'hdo', kde: 'mimo', kdeText: 'elektroměrový rozvaděč', auto: true, zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo(); o.hdoAuto = { ret: ret(), popis: popis() }; })();
    await zkus('termostat', { kde: 'dvere' });
    await zkus('casovy', { kde: 'rozvadec' });
    await zkus('trvale');
    await (async () => { await novy(); pruv('-KM1', { cim: 'casovy', kde: 'mimo', kdeText: 'chodba', zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo(); o.casMimo = { popis: popis(), vn: (__rz.vnejsi || []).map(x => x.p.nazev + ':' + rozvPrislTyp(x.p)) }; })();
    await (async () => { await novy(); pruv('-KM1', { cim: 'vypinac', kde: 'dvere', zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo(); o.vypDvere = { vn: (__rz.vnejsi || []).map(x => x.ozn + ':' + (x.dvere ? 'dvere' : '')), popis: popis() }; })();
    return o;
  });
  const v = volby;
  check('vypínač v rozvaděči: přepínač do řady za stykač s označením -SA1, řetěz „0/1"', /-KM1,-SA1/.test(v.vypinac.rada) && v.vypinac.ret.retez.length === 1 && v.vypinac.ret.retez[0].t === '0/1' && /-SA1/.test(v.vypinac.popis), v.vypinac.rada + ' | ' + v.vypinac.popis);
  check('tlačítka ZAP/VYP v rozvaděči: -SB1, VYP rozpínací v sérii, ZAP ∥ přídržný kontakt -KM1', /-KM1,-SB1/.test(v.tlacitka.rada) && v.tlacitka.ret.retez[0].k === 'V' && v.tlacitka.ret.retez[1].par.length === 2 && v.tlacitka.ret.retez[1].par[1][0].u === v.tlacitka.ret.retez[1].par[1][0].u && /přídržný/.test(v.tlacitka.popis), v.tlacitka.popis);
  check('tlačítka mimo rozvaděč: -SB1 s kontakty 1Z1V; 4 vývody + přídržný > 4 kontakty → doplněn pomocný kontakt', /-SB1:1Z1V/.test(v.tlac4.vn) && v.tlac4.pom === 'pom', JSON.stringify(v.tlac4));
  check('upozornění: 5 vývodů na stykač se 4 kontakty — uložit jde', /potřebují 5/.test(v.km5.w) && /má 4/.test(v.km5.w) && v.km5.spina === 5, JSON.stringify(v.km5));
  check('kontakt HDO: prvek mimo rozvaděč -HDO1, jeden zapínací kontakt', /-HDO1:hdo/.test(v.hdo.vn.join()) && v.hdo.ret.retez.length === 1 && v.hdo.ret.retez[0].k === 'Z', v.hdo.popis);
  check('HDO s přepínačem 0/1/AUTO: paralelně poloha 1 ∥ AUTO + HDO (jako šablona)', v.hdoAuto.ret.retez[0].par && v.hdoAuto.ret.retez[0].par[1].length === 2 && /AUTO/.test(v.hdoAuto.popis), v.hdoAuto.popis);
  check('termostat na dveřích: obecný prvek -BT1 (termostat), rozpínací kontakt', /-BT1:termostat:dvere/.test(v.termostat.vn.join()) && v.termostat.ret.retez[0].k === 'V', v.termostat.vn.join() + ' | ' + v.termostat.popis);
  check('časový spínač v rozvaděči: spínací hodiny do řady, kontakt v řetězu', /-KM1,-KT1/.test(v.casovy.rada) && v.casovy.ret.retez.length === 1, v.casovy.rada + ' | ' + v.casovy.popis);
  check('časový spínač mimo rozvaděč: obecný prvek „Časový spínač"', /Časový spínač:jine/.test(v.casMimo.vn.join()), JSON.stringify(v.casMimo));
  check('trvale sepnuto: prázdný řetěz, napájení z -FA1', v.trvale.ret.retez.length === 0 && !!v.trvale.ret.z && v.trvale.popis === '-FA1 → A1 -KM1 – A2 → N', v.trvale.popis);
  check('vypínač na dveřích: -SA1 na dveřích rozvaděče', /-SA1:dvere/.test(v.vypDvere.vn.join()), JSON.stringify(v.vypDvere));

  // 4. existující ovladač pro dva stykače, nový jistič pro ovládání, přesun vývodu, odškrtnutí
  const ex = await p.evaluate(async () => {
    await novy();
    pruv('-KM1', { cim: 'vypinac', kde: 'mimo', kdeText: 'u dveří kanceláře', zdrojO: '-FA1', vybO: ['-FA2', '-FA3'] }); hotovo();
    const km2 = rozvVlozit('v-km-25-2', 1, __rz.rady[1].prvky.length); rozvPrecislovat();
    pruv('-KM2', { cim: 'vypinac', zdroj: '@novy', vybO: ['-FA3', '-FA4'] });
    const nabidka = [...document.querySelectorAll('input[name="rzp-kde"]')].map(i => i.value).join(',');
    __rzPr.kde = 'exist'; __rzPr.exist = U('-SA1'); rzpVykreslit();
    const pozn = document.getElementById('modal-rz-pruv').textContent;
    hotovo();
    const fa = __rz.rady.flatMap(r => r.prvky).filter(x => /^Ovládání/.test(x.vyvod || ''));
    return { nabidka, dnes: /dnes spíná -KM1/.test(pozn), sa: X('-SA1').p.kontakty, vnejsi: (__rz.vnejsi || []).length, km2: ret('-KM2'), fa: fa.map(x => x.ozn + ':' + x.vyvod), fa3: X('-FA3').spina === U('-KM2'), fa2: X('-FA2').spina === U('-KM1'), fa4: X('-FA4').spina === U('-KM2') };
  });
  check('existující ovladač: nabídka „použít existující", vývod jiného stykače má „dnes spíná -KM1"', /exist/.test(ex.nabidka) && ex.dnes, JSON.stringify(ex));
  check('jeden vypínač -SA1 ovládá -KM1 i -KM2: žádný nový prvek, kontakty zvýšeny na 2Z', ex.vnejsi === 1 && ex.sa === '2Z', ex.sa + ' / ' + ex.vnejsi);
  check('＋ přidat jistič pro ovládání: nový jistič s vývodem „Ovládání -KM2", napájí -KM2', ex.fa.length === 1 && /:Ovládání -KM2$/.test(ex.fa[0]), JSON.stringify(ex.fa));
  check('vývod přesunut z -KM1 na -KM2 (-FA3), -FA2 zůstal u -KM1, -FA4 přiřazen', ex.fa3 && ex.fa2 && ex.fa4, JSON.stringify(ex));
  const ods = await p.evaluate(() => { pruv('-KM1', {}); delete __rzPr.vyb[U('-FA2')]; hotovo(); return { fa2: !!X('-FA2').spina, zdroj: ret('-KM1').z === U('-FA1') }; });
  check('odškrtnutí zruší spina na -KM1; předvyplněné napájení zůstalo', !ods.fa2 && ods.zdroj, JSON.stringify(ods));

  // 5. předvyplnění u zapojeného stykače
  const pv = await p.evaluate(async () => {
    await novy(); pruv('-KM1', { cim: 'tlacitka', kde: 'mimo', kdeText: 'vchod', zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo();
    const pred = JSON.stringify(DOK_TYPY.rozv.cist(dokForm()));
    rzpOtevrit(X('-KM1'));
    const s = { cim: __rzPr.cim, kde: __rzPr.kde, exist: __rzPr.exist === U('-SB1'), zdroj: __rzPr.zdroj === U('-FA1'), vyb: Object.keys(__rzPr.vyb).length, akt: !!document.querySelector('.rzp-dl.akt[data-v="tlacitka"]') };
    hotovo();
    return Object.assign(s, { beze: JSON.stringify(DOK_TYPY.rozv.cist(dokForm())) === pred });
  });
  check('předvyplnění: tlačítka, existující -SB1, napájení -FA1, -FA2 zaškrtnutý', pv.cim === 'tlacitka' && pv.kde === 'exist' && pv.exist && pv.zdroj && pv.vyb === 1 && pv.akt, JSON.stringify(pv));
  check('Hotovo s předvyplněnými odpověďmi nic nezmění', pv.beze);

  // 6. složitý ruční řetěz
  const sl = await p.evaluate(async () => {
    await novy(); pruv('-KM1', { cim: 'vypinac', kde: 'mimo', kdeText: 'a', zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo();
    const tl = rozvVlozit('v-sf-tl', 1, __rz.rady[1].prvky.length); rozvPrecislovat();
    rozvZmena('ručně', () => { X('-KM1').ovl.retez.push({ u: U('-SB1'), k: 'Z' }); X('-KM1').ovl.retez.push({ u: U('-SA1'), k: 'V' }); });
    rzpOtevrit(X('-KM1'));
    const t = document.getElementById('rzp-obsah').textContent, tl2 = !!document.querySelector('[data-action="tdRzpRucne"]') && !!document.querySelector('[data-action="tdRzpNahradit"]');
    TD_AKCE.tdRzpNahradit(); __rzPr.cim = 'trvale'; hotovo();
    return { t: /neumí popsat/.test(t), tl2, vn: (__rz.vnejsi || []).length, ret: ret().retez.length };
  });
  check('složitý ruční řetěz: průvodce řekne, že ho neumí popsat, nabídne Upravit ručně / Nahradit', sl.t && sl.tl2, JSON.stringify(sl));
  check('nahrazení smaže jen prvek mimo rozvaděč, který sloužil výhradně tomuto stykači', sl.vn === 0 && sl.ret === 0, JSON.stringify(sl));

  // 7. „Co ještě chybí": dvě kontroly s tlačítkem
  const ch = await p.evaluate(async () => {
    await novy();
    const n = rzsKontrola().filter(q => /-KM1/.test(q.text)).map(q => q.text + '|' + (q.akce && q.akce.a) + '|' + (q.akce && q.akce.f === U('-KM1')));
    pruv('-KM1', { cim: 'trvale', zdrojO: '-FA1', vybO: ['-FA2'] }); hotovo();
    const po = rzsKontrola().filter(q => /-KM1/.test(q.text)).length;
    return { n, po };
  });
  check('Co ještě chybí: „-KM1 má cívku bez zapojeného ovládání" s tlačítkem do průvodce', ch.n.some(t => /cívku bez zapojeného ovládání\.\|tdROvlPruvodce\|true/.test(t)), ch.n.join(' / '));
  check('Co ještě chybí: „-KM1 nic nespíná" s tlačítkem do průvodce; po průvodci obě zmizí', ch.n.some(t => /nic nespíná.*\|tdROvlPruvodce\|true/.test(t)) && ch.po === 0, ch.n.join(' / ') + ' po: ' + ch.po);
  await p.evaluate(async () => { await novy(); __rz.chybiOtevr = true; rozvPohledVykreslit(); });
  await w(700);
  const kl = await p.evaluate(() => { const b = [...document.querySelectorAll('#rz-chybi .rzs-n-akce[data-action="tdROvlPruvodce"]')]; if (b[0]) b[0].click(); return { n: b.length, open: document.getElementById('modal-rz-pruv').classList.contains('open') }; });
  check('tlačítko v „Co ještě chybí" otevře průvodce', kl.n === 2 && kl.open, JSON.stringify(kl));
  await p.evaluate(() => TD_AKCE.tdRzpZrusit());

  // 8. „＋ nový stykač s ovládáním…" u vývodu
  const nv = await p.evaluate(async () => {
    await novy();
    __rz.vyber = U('-FA5'); rozvVlastnostiVykreslit();
    const s = document.querySelector('[data-rp2="spina"]'), opt = [...s.options].map(o => o.value + ':' + o.textContent);
    s.value = '@novy'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const km = rozvPrvekVsude(__rz, X('-FA5').spina);
    return { opt: opt.some(o => /^@novy:＋ nový stykač s ovládáním/.test(o)), km: km && km.p.kat, knih: km && km.knih, ozn: km && km.ozn, open: document.getElementById('modal-rz-pruv').classList.contains('open'), pro: __rzPr && __rzPr.km === (km && km.uid), vyb: __rzPr && !!__rzPr.vyb[U('-FA5')] };
  });
  check('vývod: volba „＋ nový stykač s ovládáním…" vloží vestavěný stykač, nastaví spina a otevře průvodce s vývodem zaškrtnutým', nv.opt && nv.km === 'KM' && /^v-km-/.test(nv.knih || '') && nv.open && nv.pro && nv.vyb, JSON.stringify(nv));
  await p.evaluate(() => TD_AKCE.tdRzpZrusit());

  // 9. šablony nad vybraným stykačem
  const sb = await p.evaluate(async () => {
    await novy();
    rozvZmena('t', () => { X('-FA2').spina = U('-KM1'); });
    const pocet = () => __rz.rady.flatMap(r => r.prvky).filter(x => x.p.kat === 'KM').length;
    __rz.vyber = U('-KM1'); const dlg = rzoDialogHtml();
    rozvOvlSablona('hdo', 'prost');
    const h = { km: pocet(), ret: ret(), hdo: (__rz.vnejsi || []).some(x => rozvPrislTyp(x.p) === 'hdo') };
    __rz.vyber = U('-KM1'); rozvOvlSablona('rucni', 'tlacitka');
    const r = { km: pocet(), ret: ret(), hdo: (__rz.vnejsi || []).some(x => rozvPrislTyp(x.p) === 'hdo') };
    __rz.vyber = U('-FA3'); rozvOvlSablona('hdo', 'prost');
    return { dlg: /Použije vybraný -KM1/.test(dlg), h, r, jist: pocet(), fa3: !!X('-FA3').spina && X('-FA3').spina !== U('-KM1') };
  });
  check('šablona „Stykač přes HDO" nad vybraným -KM1 použije ten stykač (žádný nový)', sb.dlg && sb.h.km === 1 && sb.h.hdo && sb.h.ret.retez.length === 1, JSON.stringify(sb.h));
  check('šablona „Stykač s ručním ovládáním" nad -KM1 nahradí řetěz, nepotřebný kontakt HDO smaže', sb.r.km === 1 && !sb.r.hdo && sb.r.ret.retez.length === 2, JSON.stringify(sb.r));
  check('šablona nad jističem vývodu dál vkládá nový stykač', sb.jist === 2 && sb.fa3, JSON.stringify(sb));

  // 10. otevření a uložení beze změny dat (dokument se stykačem, průvodcem i ručně)
  const bi = await p.evaluate(async () => {
    await novy(); pruv('-KM1', { cim: 'tlacitka', kde: 'mimo', kdeText: 'vchod', zdrojO: '-FA1', vybO: ['-FA2', '-FA3'] }); hotovo();
    await dokUlozitZmeny();
    const uid = __dokOtevreny.uid, pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid));
    await dokOtevritSeznam && dokOtevritSeznam('rozv');
    await dokOtevrit(uid);
    for (const z of ['sch', 'dok', 'navrh']) { rozvZalozkaNastavit(z); await new Promise(r => setTimeout(r, 120)); }
    __rz.vyber = U('-KM1'); rozvVlastnostiVykreslit();
    await dokUlozitZmeny();
    return JSON.stringify(DOK.dokumenty.find(x => x.uid === uid)) === pred;
  });
  check('dokument s ovládáním: otevřít, projít záložky a uložit = data bajtově beze změny', bi);

  check('bez chyb na stránce', !chyby.length, chyby.join(' | '));
  res.forEach(r => console.log(r));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
