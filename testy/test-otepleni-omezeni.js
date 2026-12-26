// Oteplení (v9.175, prefixy rina a rvod): omezení vývodů proudem InA (čl. 10.10.4.1) a ztráty vodičů výpočtem
// (příloha H); nápověda u spojitosti ochranného obvodu stroje (C). Kontrolní hodnoty jsou ze zadání 2026-12-25,
// ostatní počítá test vlastním vzorcem. Vše vymyšlené. Nic se nesmí změnit u rozvaděče bez nových klíčů (STARA_PORT).
const { chromium } = require('./pw');
const rozvKancelar = require('./rozvadec-kancelar');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (!ok && d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''));
const w = ms => new Promise(r => setTimeout(r, ms)), r2 = n => Math.round(n * 100) / 100, bl = (a, b, t) => Math.abs(a - b) < (t || 1e-6);

(async () => {
  const br = await chromium.launch(), chyby = [];
  const otevri = async port => {
    const p = await (await br.newContext({ viewport: { width: 1366, height: 900 } })).newPage(); p.on('pageerror', e => chyby.push(port + ': ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1200);
    await p.evaluate(() => { window.__T = {
      dk: (s, v) => { const e = dokForm().querySelector(s[0] === '.' ? s : '[data-dk="' + s + '"]'); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      d: () => DOK_TYPY.rozv.cist(dokForm()), v: () => rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())), q: u => __T.v().radky.find(q => q.x.uid === u),
      dok: () => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; },
      // syntetický výpočet mimo formulář: přístroj [kat, poly, In, pv, faze, navíc]
      syn: (ina, prvky, ot, navic) => { const L = prvky.map((q, i) => Object.assign({ uid: 'u' + i, ozn: 'P' + i, p: { kat: q[0], poly: q[1], In: q[2], pv: q[3] }, faze: q[4] || '', prurez: '3×2,5' }, q[5] || {}));
        return rozvOteplVypocet(Object.assign({ rezim: 'DBO', privodIn: String(ina), soustava: '3NPE ~400/230 V TN-S', skrin: { penc: 100, pencDt: '20' }, rady: [{ prvky: L }], otepleni: Object.assign({ omezInA: true, tmax: '60', prirazka: '@', prirazkaVlastni: '0' }, ot) }, navic)); } }; });
    return p;
  };
  const p = await otevri(PORT);

  // ── 1. nový rozvaděč, kontrolní hodnoty ───────────────────────────────
  await p.evaluate(() => dokNovy('rozv'));
  check('nový DBO má omezení zapnuté a přirážku 50 %', await p.evaluate(() => __T.d().otepleni.omezInA === true && __T.v().prirKey === '50'));
  const U = await p.evaluate(rozvKancelar);
  const KH = [[32, 'bez', false, 38.73, 21.60], [32, 'bez', true, 27.77, 11.04], [32, 'tabulka', false, 11.70, 5.40], [32, 'tabulka', true, 11.51, 5.22],
    [25, 'bez', false, 37.68, 21.60], [25, 'bez', true, 22.97, 8.62], [200, 'bez', false, 40.24, 21.60], [200, 'bez', true, 40.24, 21.60]];
  await p.evaluate(() => { __T.dk('privodJistic', ''); __T.dok(); __T.dk('otepleni.tmax', '60'); __T.dk('otepleni.civkyAuto', false); __T.dk('otepleni.prirazka', 'H'); __T.dk('otepleni.vodDelka', '0,5'); __T.dk('otepleni.hlVodDelka', '0'); });
  for (const [ina, rdf, om, a, b] of KH) {
    const v = await p.evaluate(([ina, rdf, om]) => { __T.dk('privodIn', String(ina)); __T.dk('otepleni.rdfRezim', rdf); __T.dk('otepleni.omezInA', om); const v = __T.v();
      return { a: v.sumPv, b: v.prirW, c: v.celkem, s: v.stav, ch: v.chybi, r: v.radky.map(q => q.x.ozn + ' ' + (q.eff) + ' A ' + Math.round(q.pvInc * 1000) / 1000 + ' W ' + (q.podil == null ? '' : q.podil)) }; }, [ina, rdf, om]);
    check('kontrolní hodnota InA ' + ina + ', RDF ' + rdf + ', omezení ' + (om ? 'ano' : 'ne') + ': ' + a + ' a ' + b, r2(v.a) === a && r2(v.b) === b && bl(v.c, v.a + v.b), v);
  }

  // ── 2. výběr vývodů po fázích (syntetické rozvaděče, čísla počítaná tady) ──
  const syn = (...a) => p.evaluate(a => { const v = __T.syn(...a); return { stav: v.stav, chybi: v.chybi, sum: v.sumPv, prirW: v.prirW, cel: v.celkem, rina: v.rina, bez: v.rinaBezInA, voh: v.voh && { r: v.voh.radky.map(q => [q.mm, q.n, q.ztrata, q.chybi || '']), h: v.voh.hlavni, rezW: v.voh.rezW }, nad: v.nad08.map(q => q.x.ozn), r: v.radky.map(q => ({ o: q.x.ozn, eff: q.eff, pv: q.pvInc, k: q.podil, omez: q.omez })) }; }, a);
  // trojfázový 3P 25 A (20 A, 3 × 5 W × 0,64 = 9,6 W → 3,2 W / 20 A = 0,16 W/A v každé fázi) a L1: B10 (8 A, 4 × 0,64 = 2,56 W → 0,32 W/A), InA 20
  let v = await syn(20, [['FA', '3', 25, 5], ['FA', '1', 10, 4, 'L1']]);
  check('trojfázový: v L1 má přednost vývod s vyšší ztrátou na ampér, 3f vývod se tam počítá z 12/20, v L2 a L3 celý', bl(v.r[1].k, 1) && bl(v.r[0].k, (0.6 + 1 + 1) / 3) && bl(v.sum, 2.56 + 9.6 * 2.6 / 3) && v.rina.n === 2 && v.rina.m === 2, v);
  // nesymetrický: všechno na L1 (3× B16 12,8 A, ztráty 3 / 2 / 1 W/pól), InA 16; L2 prázdná, L3 jeden vývod
  v = await syn(16, [['FA', '1', 16, 3, 'L1'], ['FA', '1', 16, 2, 'L1'], ['FA', '1', 16, 1, 'L1'], ['FA', '1', 10, 1, 'L3']]);
  check('nesymetrický: 1. celý, 2. poměrně 3,2/12,8, 3. nulový, jiná fáze celá', bl(v.r[0].k, 1) && bl(v.r[1].k, 0.25) && v.r[2].k === 0 && v.r[2].pv === 0 && bl(v.r[3].k, 1) && bl(v.sum, 0.64 * (3 + 0.5 + 1)) && v.rina.n === 3 && v.rina.m === 4, v);
  v = await syn(16, [['FA', '1', 16, 3, 'L1'], ['FA', '1', 16, 9, ''], ['FA', '1', 16, 2, 'L1']]);
  check('vývod bez fáze: počítá se celý a proud fáze nečerpá', bl(v.r[1].k, 1) && bl(v.r[0].k, 1) && bl(v.r[2].k, 0.25) && v.rina.bezFaze === 1, v);
  v = await syn('', [['FA', '1', 16, 3, 'L1'], ['FA', '1', 16, 2, 'L1']]);
  check('neznámé InA: omezení se nepoužije, výsledek neúplný a program to ví', !v.rina && v.bez === true && v.stav === 'neuplne' && bl(v.sum, 0.64 * 5) && v.r.every(q => q.k == null), v);
  v = await syn(16, [['FA', '1', 16, 3, 'L1'], ['FA', '1', 16, 2, 'L1'], ['TR', '1', '', 7, 'L1']]);
  check('transformátor (pevná ztráta) se počítá vždy celý', v.r[2].pv === 7 && v.r[2].k == null && v.rina.m === 2, v);

  // ── 3. součtové přístroje a podmínka 0,8 In ───────────────────────────
  // FI 40 A 4P nad 3× B16 na L1 (38,4 A), stykač 40 A spíná tytéž vývody, InA 25
  const PRV = [['FI', '4', 40, 1], ...[0, 1, 2].map(() => ['FA', '1', 16, 2, 'L1', { nadr: 'u0', nadrRucne: true, spina: 'u4' }]), ['KM', '4', 40, 1]];
  v = await syn(25, PRV); const v0 = await syn(25, PRV, { omezInA: false }), v60 = await syn(60, PRV);
  check('chránič a stykač: součet vývodů za nimi, nejvýš InA (25 A), bez ohledu na výběr vývodů', v.r[0].eff === 25 && v.r[0].omez === 'InA' && v.r[4].eff === 25 && v.r[4].omez === 'InA' && bl(v.r[0].pv, 4 * (25 / 40) ** 2), v);
  check('bez omezení jako dřív (38,4 A, žádné InA), s InA 60 A nejvýš In', bl(v0.r[0].eff, 38.4) && !v0.r[0].omez && bl(v0.r[4].eff, 38.4) && bl(v60.r[0].eff, 38.4) && v0.r.every(q => q.k == null), [v0, v60]);
  check('0,8 In: chránič 25 A < 32 A splní, bez omezení 38,4 A ne', v.nad.length === 0 && v0.nad.join() === 'P0,P4' && v60.nad.join() === 'P0,P4', [v.nad, v0.nad]);
  v = await syn(16, [['FA', '1', 16, 3, 'L1'], ['FA', '1', 16, 1, 'L1']], { inc: { u1: 16 } });
  check('0,8 In u vývodu se hodnotí z plného Ing, i když je nezapočtený', v.nad.join() === 'P1' && v.r[1].eff === 16 && v.r[1].k < 0.21 && v.stav === 'podminka', v);

  // ── 4. PSC ────────────────────────────────────────────────────────────
  const psc = { rezim: 'PSC', skrin: { pole: [{ uid: 'x', penc: 100, pencDt: '20', dily: [] }] } };
  v = await syn(100, [['QF', '3', 100, 30, '', { p: { kat: 'QF', poly: '3', In: 100, pv: 30, pvCelkem: true } }], ['QF', '3', 100, 20, '', { p: { kat: 'QF', poly: '3', In: 100, pv: 20, pvCelkem: true } }]], {}, psc);
  check('PSC (jedno pole): 80 A celý, druhý z 20/80 — 30 × 0,64 + 20 × 0,64 × 0,25', bl(v.r[0].k, 1) && bl(v.r[1].k, 0.25) && bl(v.sum, 19.2 + 3.2), v);
  const np = await p.evaluate(() => [DOK_TYPY.psc.novy().otepleni.omezInA, DOK_TYPY.zs.novy().otepleni.omezInA]);
  check('nové PSC i zásuvková skříň mají omezení zapnuté', np[0] === true && np[1] === true, np);

  // ── 5. vodiče podle přílohy H ─────────────────────────────────────────
  const P = (I, R, l, n) => I * I * R / 1000 * 1.2 * l * n, H = { prirazka: 'H', vodDelka: '0,8', hlVodDelka: '1', hlVodPrurez: '10', omezInA: false };
  v = await syn(32, [['FA', '1', 16, 2, 'L1'], ['FA', '3', 16, 2, '', { prurez: '5×4' }]], H);
  check('vodiče: jednofázový 2 vodiče 2,5 mm², trojfázový 3 vodiče 4 mm², hlavní 3 × 10 mm² proudem InA', bl(v.voh.r[0][2], P(12.8, 7.41, 0.8, 2)) && bl(v.voh.r[1][2], P(12.8, 4.61, 0.8, 3)) && bl(v.voh.h.ztrata, P(32, 1.83, 1, 3)) && bl(v.prirW, v.voh.r[0][2] + v.voh.r[1][2] + v.voh.h.ztrata), v);
  v = await syn(32, [['FA', '1', 16, 2, 'L1']], Object.assign({}, H, { vodRezerva: '10' }), { soustava: '1NPE ~230 V' });
  check('jednofázový rozvaděč: hlavní vodiče 2 (L + N); rezerva 10 % ze ztrát vodičů', v.voh.h.n === 2 && bl(v.prirW, 1.1 * (P(12.8, 7.41, 0.8, 2) + P(32, 1.83, 1, 2))), v);
  v = await syn(32, [['FA', '1', 16, 2, 'L1'], ['FA', '1', 16, 2, 'L2'], ['FA', '1', 16, 2, 'L3']], Object.assign({}, H, { vodPrurez: '4', vodPr: { u1: 6 } }));
  check('průřez: jednotlivě má přednost před „pro všechny", to před kabelem', v.voh.r.map(q => q[0]).join() === '4,6,4', v.voh.r);
  for (const [n, o, ne] of [['délka na vývod', { vodDelka: '' }, /délka vodiče na vývod/], ['délka 0 na vývod', { vodDelka: '0' }, /délka vodiče na vývod/], ['délka hlavních', { hlVodDelka: '' }, /délka hlavních vodičů/], ['průřez hlavních', { hlVodPrurez: '' }, /průřez hlavních vodičů/], ['průřez mimo tabulku', { vodPrurez: '3' }, /průřez vodičů u 1 vývodu/]]) {
    v = await syn(32, [['FA', '1', 16, 2, 'L1']], Object.assign({}, H, o));
    check('neúplné: ' + n, v.stav === 'neuplne' && ne.test(v.chybi.join('; ')), v.chybi);
  }
  v = await syn(32, [['FA', '1', 16, 2, 'L1', { prurez: '', kabel: 'rezerva' }]], H); check('neúplné: vývod bez kabelu', v.stav === 'neuplne' && /u 1 vývodu/.test(v.chybi.join()), v.chybi);
  // pořadí podle ztráty přístroj + vodič: P0 přístroj 2 W/pól a 10 mm², P1 přístroj 1,9 W/pól a 1,5 mm² → s vodiči vítězí P1
  const PO = [['FA', '1', 16, 2, 'L1', { prurez: '3×10' }], ['FA', '1', 16, 1.9, 'L1', { prurez: '3×1,5' }]];
  v = await syn(12.8, PO); const vH = await syn(12.8, PO, Object.assign({}, H, { omezInA: true, hlVodDelka: '0' }));
  check('řazení na ampér: bez vodičů první P0, s vodiči P1; vodič se krátí stejným podílem', v.r[0].k === 1 && v.r[1].k === 0 && vH.r[0].k === 0 && vH.r[1].k === 1 && vH.voh.r[0][2] === 0 && vH.voh.r[1][2] > 0, [v, vH]);
  const ka = await p.evaluate(() => [['3×2,5'], ['4×10+6'], ['5G1,5'], ['2,5 mm²'], ['', 'CYKY-J 3x1.5'], ['3 x 16'], ['rezerva'], ['', 'CYKY-J']].map(q => rvodZKabelu({ prurez: q[0], kabel: q[1] })));
  check('průřez z kabelu', JSON.stringify(ka) === '[2.5,10,1.5,2.5,1.5,16,"",""]', ka);

  // ── 6. formulář, texty, uložení ───────────────────────────────────────
  const f = await p.evaluate(U => {
    __T.dk('privodIn', '32'); __T.dk('otepleni.rdfRezim', 'bez'); __T.dk('otepleni.omezInA', true);
    const tr = [...document.querySelectorAll('[data-oddil="otepleni"] .rot-tab tr[data-uid]')].map(t => t.querySelector('[data-rot="pvinc"]').innerText.replace(/\u00a0/g, ' ').replace(/\n/g, ' | '));
    const o = { tr, veta: document.querySelector('.rina-veta').innerText, sou: document.querySelector('.rot-souc').innerText, v: __T.v(), info: document.getElementById('rina-info').innerText, vod: document.querySelectorAll('.rvod-tab tr[data-uid]').length, ulozeno: __T.d().otepleni };
    __T.dk('.rvod-pr[data-uid="' + U['-FA1'] + '"]', '4'); o.jedn = __T.d().otepleni.vodPr; o.jmm = __T.v().voh.radky.find(q => q.x.uid === U['-FA1']).mm; __T.dk('.rvod-pr[data-uid="' + U['-FA1'] + '"]', ''); o.pak = 'vodPr' in __T.d().otepleni;
    __T.dk('otepleni.vodDelka', ''); o.neupl = document.getElementById('rot-vysledek').innerText; __T.dk('otepleni.vodDelka', '0,5');
    __T.dk('otepleni.prirazka', '50'); const nap = document.querySelector('.rvod-nap50'); o.nap = !nap.hidden && nap.innerText; o.skryto = document.querySelector('.rvod-box').hidden; __T.dk('otepleni.prirazka', 'H');
    o.napH = nap.hidden; return o; }, U);
  const nez = f.v.radky.filter(q => q.podil === 0).length, cast = f.v.radky.filter(q => q.podil > 0 && q.podil < 1).length;
  check('tabulka: „nezapočteno, omezeno InA" a „započteno z X %" u správných vývodů', nez > 0 && cast === 3 && f.tr.filter(t => t.endsWith('| nezapočteno, omezeno InA')).length === nez && f.tr.filter(t => /\| započteno z \d+ %$/.test(t)).length === cast, { nez, cast, tr: f.tr });
  check('věta pod součtem', f.veta === 'Zatížení omezeno na InA = 32 A v každé fázi (čl. 10.10.4.1), započteno ' + (17 - nez) + ' z 17 vývodů.', f.veta);
  check('součet s vodiči místo přirážky v %', /Σ Pv přístrojů 27,8 W \+ vodiče \(příloha H\) 11 W \+ pevné ztráty 0 W = 38,8 W/.test(f.sou), f.sou);
  check('průřez u jednotlivého vývodu se uloží, prázdný klíč zmizí', Object.values(f.jedn).join() === '4' && f.jmm === 4 && !f.pak && f.vod === 17, f.jedn);
  check('bez délky „Neúplné" s tím, co doplnit', /Neúplné – chybí: délka vodiče na vývod\./.test(f.neupl), f.neupl);
  check('nápověda jen u 50 %', f.nap === 'Odpovídá asi 0,5 m na vodič. Máte-li vodiče delší, použijte výpočet podle přílohy H.' && f.skryto && f.napH, f.nap);
  const ul = await p.evaluate(async () => { await dokUlozitRucne(); const uid = __dokOtevreny.uid, a = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid).data); await dokOtevrit(uid); await new Promise(r => setTimeout(r, 300)); __T.dok(); await new Promise(r => setTimeout(r, 200)); const b = JSON.stringify(__T.d()); return { ok: a === b, o: JSON.parse(a).otepleni }; });
  check('uložení a otevření: data bajtově stejná, klíče jen vyplněné', ul.ok && ul.o.prirazka === 'H' && ul.o.vodDelka === '0,5' && ul.o.hlVodDelka === '0' && !('vodPrurez' in ul.o) && !('vodRezerva' in ul.o), ul);
  const bi = await p.evaluate(() => { const c = dokForm().querySelector('[data-dk="tech.ina"]'); __T.dk('privodIn', ''); __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.p.kat === 'QM') { x.__in = x.p.In; x.p.In = ''; } })); rozvOteplObnovit(); const t = document.getElementById('rina-info').innerText, v = __T.v(); __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.__in) { x.p.In = x.__in; delete x.__in; } })); __T.dk('privodIn', '32'); return { t, r: !!v.rina, s: v.stav, c: !!c }; });
  check('formulář: neznámé InA program napíše', /InA není známý – omezení se nepoužilo/.test(bi.t) && !bi.r && bi.s === 'neuplne', bi);

  // ── 7. PDF ────────────────────────────────────────────────────────────
  const pdf = await p.evaluate(() => { const d = __T.d(), h = rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html).join(''); const e = document.createElement('div'); e.innerHTML = h; return e.textContent.replace(/\u00a0/g, ' '); });
  check('PDF: věta o omezení, nezapočtené vývody, metoda, délky, průřezy a ztráty vodičů', /Zatížení omezeno na InA = 32 A v každé fázi/.test(pdf) && /nezapočteno, omezeno InA/.test(pdf) && /započteno z \d+ %/.test(pdf) && /Ztráty vodičů výpočtem \(příloha H\)/.test(pdf) && /na vývod: 0,5 m/.test(pdf) && /2,5 mm²/.test(pdf) && /P = I² × R20/.test(pdf) && /Vodiče vývodů 11 W/.test(pdf) && !/Přirážka za vodiče a spoje/.test(pdf), pdf.slice(0, 1500));

  // ── 8. starý rozvaděč: data i výsledek beze změny, nabídka zapnutí ─────
  const s = await otevri(STARA);
  await s.evaluate(() => dokNovy('rozv')); await s.evaluate(rozvKancelar);
  const st = await s.evaluate(async () => { delete __dokOtevreny.data.otepleni.omezInA; /* rozvaděč z doby před v9.175 — klíč chybí i u předchozí verze */ __T.dk('privodIn', '32'); __T.dok(); __T.dk('otepleni.tmax', '60'); __T.dk('otepleni.penc', '50'); __T.dk('otepleni.dt', '20'); await dokUlozitRucne();
    const x = DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid), v = rozvOteplVypocet(x.data); return { x: JSON.parse(JSON.stringify(x)), stav: v.stav, cel: v.celkem, v: JSON.stringify(v), pdf: JSON.stringify(rozvPdfOtepleni(x.data, rozvDokEff(x.data))) }; });
  const n = await p.evaluate(async x => { await dokNacist(); x.data.otepleniVydano = { datum: '2026-12-24', verze: 'v9.174', celkem: 1, penc: 50, dt: '20', pencVyp: 50, stav: 'nevyhovuje' }; DOK.dokumenty.push(x); await dokZapsat(); const pred = JSON.stringify(x.data), v = rozvOteplVypocet(x.data);
    const q = JSON.parse(pred); delete q.otepleniVydano;
    const o = { v: JSON.stringify(rozvOteplVypocet(q)), pdf: JSON.stringify(rozvPdfOtepleni(q, rozvDokEff(q))), klic: 'omezInA' in x.data.otepleni };
    await dokOtevrit(x.uid); await new Promise(r => setTimeout(r, 300)); __T.dok(); await new Promise(r => setTimeout(r, 200));
    o.data = JSON.stringify(__T.d()) === pred; await dokUlozitRucne(); o.ulozeno = JSON.stringify(DOK.dokumenty.find(y => y.uid === x.uid).data) === pred;
    o.zatrh = dokForm().querySelector('[data-dk="otepleni.omezInA"]').checked;
    const nab = document.querySelector('.rina-nab'); o.nab = nab && nab.innerText.replace(/\u00a0/g, ' '); o.hl0 = !!document.querySelector('.ovyd-box');
    document.querySelector('[data-action="tdRinaZapnout"]').click(); await new Promise(r => setTimeout(r, 200));
    const v2 = __T.v(); o.po = { s: v2.stav, c: v2.celkem, k: __T.d().otepleni.omezInA, nab: !!document.querySelector('.rina-nab'), vyd: (document.querySelector('.ovyd-box') || {}).innerText };
    [...document.querySelectorAll('button')].filter(b => /ZPĚT/.test(b.textContent) && b.offsetHeight).pop().click(); await new Promise(r => setTimeout(r, 200)); o.zpet = JSON.stringify(__T.d()) === pred; return o; }, st.x);
  check('starý rozvaděč: stejný výsledek (Nevyhovuje) i všechna čísla výpočtu a PDF znak po znaku', st.stav === 'nevyhovuje' && n.v === st.v && n.pdf === st.pdf && !n.klic, { stav: st.stav, cel: st.cel, v: n.v === st.v, pdf: n.pdf === st.pdf });
  check('starý rozvaděč: otevření a uložení beze změny dat, přepínač vypnutý', n.data && n.ulozeno && !n.zatrh, n);
  check('nabídka u Nevyhovuje s náhledem nového součtu', !!n.nab && n.nab.includes(('' + Math.round(n.po.c * 10) / 10).replace('.', ',') + ' W') && /Zapnout omezení na InA/.test(n.nab), n.nab);
  check('zapnutí jen tlačítkem, nabídka zmizí, ZPĚT vrátí data přesně', n.po.k === true && n.po.c < st.cel && !n.po.nab && n.zpet, n.po);
  check('vydané PDF: hláška o změně až se změnou výsledku', !n.hl0 && n.po.s !== 'nevyhovuje' && /Vydáno 24\. 12\. 2026 \(v9\.174\) jako Nevyhovuje, dnes vychází/.test(n.po.vyd || ''), n.po);

  // ── 9. stroje: nápověda u spojitosti ──────────────────────────────────
  const m = await p.evaluate(async () => {
    const ST = 'Zkouší se proudem nejméně 10 A o síťovém kmitočtu po dobu min. 10 s — starý text', o = {}, tip = () => { const r = [...document.querySelectorAll('#stroje-mereni-hosty tr')].find(t => /spojitosti/.test((t.querySelector('.stroj-text') || {}).value || '')); return r.outerHTML; };
    dokUlozitZmeny && await dokUlozitZmeny(); STORE.strojeMereni = []; aktPodtyp = ''; novaZprava('stroje'); await new Promise(r => setTimeout(r, 300)); o.nova = tip();
    const D = getData(); D.stroje.seznam[0].mereni.forEach(q => { if (/spojitosti/.test(q.text)) q.popis = ST; }); nacistData(D); await new Promise(r => setTimeout(r, 300)); o.stara = JSON.stringify(getData().stroje).includes(ST);
    STORE.strojeMereni = [{ rowtype: 'stroj-polozka', text: 'Ověření spojitosti ochranného obvodu', jednotka: 'Ω', napoveda: '', popis: ST }]; novaZprava('stroje'); await new Promise(r => setTimeout(r, 300)); o.vlastni = tip(); o.store = STORE.strojeMereni[0].popis === ST; STORE.strojeMereni = []; return o; });
  const NT = 'Měří se proudem od 0,2 A do přibližně 10 A ze zdroje elektricky odděleného od sítě, mezi svorkou PE a neživými částmi stroje. Naměřený odpor má odpovídat délce, průřezu a materiálu ochranných vodičů. Vyšší proud zpřesňuje měření malých odporů.';
  check('stroje: nová zpráva má nové znění nápovědy', m.nova.includes(NT) && !/po dobu min/.test(m.nova), m.nova);
  check('stroje: uložená zpráva si nechá svůj text; nová zpráva z vlastní sady dostane nové znění, sada se nepřepíše', m.stara && m.vlastni.includes(NT) && m.store, m);

  check('bez chyb v konzoli', !chyby.length, chyby);
  await br.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('❌ SELHALO: ' + (e && e.stack || e)); process.exit(1); });
