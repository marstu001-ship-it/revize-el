// v9.177 — Plán revizí: víc termínů jednoho druhu v roce (A), dva zákazníci se stejným místem (B),
// po termínu podle měsíce (C), překonaný termín ze starší zprávy (D). Vymyšlená data.
// Pustit proti staré verzi: PORT=8902 (musí selhat).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => { res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined && d !== '' ? ' — ' + d : '')); };

(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const chyby = [];
  const strana = async (cas, port, vp) => {
    const ctx = await br.newContext({ viewport: vp || { width: 1500, height: 1000 }, timezoneId: 'Europe/Prague' });
    await ctx.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); });
    const p = await ctx.newPage(); p.on('pageerror', e => chyby.push(e.message));
    p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date(cas));
    await p.goto('http://127.0.0.1:' + (port || PORT) + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    await p.evaluate(() => {
      window.__T = {
        z: (o) => { const d = Object.assign({ typ: o.typ || 'elektro' }, o.data || {}, { pristi: o.pristi || '', misto: o.misto });
          ['provozovatel', 'provozovatel_ico', 'predmet_je', 'predmet_neni', 'rozvadece', 'stroje'].forEach(k => { if (o[k] !== undefined) d[k] = o[k]; });
          return { uid: o.uid, typ: d.typ, ev_cislo: o.ev || o.uid, misto: o.misto, datum: o.datum, odberatel_id: o.od || '',
            predchudce_uid: o.pred || '', stav: '', timestamp: o.datum + 'T10:00:00Z', data: d }; },
        zaloz: (zpr, plan, odb) => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
          localStorage.clear(); archiv.length = 0; zpr.forEach(o => archiv.push(__T.z(o))); STORE.archiv = archiv;
          odberatele = odb || []; STORE.odberatele = odberatele;
          STORE.plan = Object.assign({ migraceSkupin: true, migraceZnacek: true, technici: [], objekty: [], slozky: [], otevrene: {},
            nastaveni: { rokOd: 2021, pocetLet: 12, rucne: true } }, plan || {}); },
        // „2026: EL/hotovo/0 EL/plan/6"
        rok: (r, rok) => ((r.roky[rok] || {}).polozky || []).map(q => q.druh + '/' + planStavPolozky(rok, q) + '/' + q.mesic).sort().join(' '),
        radky: () => planRadky().map(r => ({ nazev: r.nazev, zak: r.zakaznik || '', zprav: r.zpravy.length, ev: r.zpravy.map(x => x.z.ev_cislo).sort().join(','), id: r.id, klic: r.klic, vlastni: !!r.o,
          roky: Object.keys(r.roky).filter(k => r.roky[k].polozky.length).map(k => k + ': ' + __T.rok(r, k)).join(' | ') })),
        bunka: (nazev, rok, i) => { const tr = Array.from(document.querySelectorAll('#plan-tabulka tr.plan-objekt-radek')).filter(t => t.querySelector('.plan-nazev').textContent === nazev)[i || 0];
          return tr ? tr.querySelector('td[data-rok="' + rok + '"]') : null; }
      };
    });
    return p;
  };
  const R = (p, zpr, plan, odb) => p.evaluate(([z, pl, o]) => { __T.zaloz(z, pl, o); return __T.radky(); }, [zpr, plan || null, odb || null]);

  const p = await strana('2026-03-10T12:00:00+01:00');
  let r;

  // ═══ A) VÍC TERMÍNŮ V ROCE ═══════════════════════════════════════════
  r = await R(p, [{ uid: 'a1', typ: 'spotrebice', misto: 'Dílna', datum: '2026-01-15', pristi: '2026-07-15' }]);
  check('A spotřebiče 1/2026 → 7/2026: hotovo i termín', r[0].roky === '2026: T/hotovo/0 T/plan/6', r[0].roky);
  r = await R(p, [{ uid: 'a2', misto: 'Hala', datum: '2026-02-10', pristi: '2026-08-10' }]);
  check('A elektro 2/2026 → 8/2026: hotovo i termín', r[0].roky === '2026: EL/hotovo/1 EL/plan/7', r[0].roky);
  r = await R(p, [{ uid: 'a3', misto: 'Stavba', datum: '2025-08-20', pristi: '2025-11-20' }, { uid: 'a4', pred: 'a3', misto: 'Stavba', datum: '2025-11-18', pristi: '2026-02-18' },
    { uid: 'a5', pred: 'a4', misto: 'Stavba', datum: '2026-02-16', pristi: '2026-05-16' }]);
  check('A lhůta 3 měsíce přes konec roku', r[0].roky === '2025: EL/hotovo/10 EL/hotovo/7 | 2026: EL/hotovo/1 EL/plan/4', r[0].roky);
  check('A další opakování se z kratší lhůty nedopočítá', !/2027/.test(r[0].roky), r[0].roky);
  r = await R(p, [{ uid: 'a6', typ: 'spotrebice', misto: 'Sklad', datum: '2026-01-05', pristi: '2026-03-02' }, { uid: 'a7', pred: 'a6', typ: 'spotrebice', misto: 'Sklad', datum: '2026-03-01', pristi: '2026-09-01' }]);
  check('A dvě hotové a jeden termín v jednom roce', r[0].roky === '2026: T/hotovo/0 T/hotovo/2 T/plan/8', r[0].roky);
  if (await p.evaluate(() => typeof pvtNapoveda === 'function')) {
    await p.evaluate(() => otevritPlan());
    const b = await p.evaluate(() => { const td = __T.bunka('Sklad', 2026); return { t: td.innerText.replace(/\s+/g, ' ').trim(), n: Array.from(td.querySelectorAll('.plan-skupina-bunky')).map(x => x.title) }; });
    check('A buňka ukazuje všechny měsíce, hotové s ✓', b.t === 'T led ✓ T bře ✓ T zář', b.t);
    check('A nápověda má evidenční číslo zprávy', /a6/.test(b.n[0]) && /a7/.test(b.n[2]) && /1\. 9\. 2026/.test(b.n[2]), b.n.join(' | '));

    // ruční termín v jiném měsíci nezakryje termín ze zprávy; vyprázdněný rok zůstane prázdný
    r = await R(p, [{ uid: 'b1', misto: 'Hala', datum: '2021-08-10', pristi: '2026-08-10' }], { objekty: [{ id: 'o1', klic: 'hala', nazev: 'Hala', cyklus: {}, terminy: [{ rok: 2026, polozky: [{ druh: 'EL', mesic: 9, stav: 'plan' }] }] }] });
    check('A ruční říjen nezakryje srpen ze zprávy', /2026: EL\/plan\/7 EL\/plan\/9/.test(r[0].roky), r[0].roky);
    r = await R(p, [{ uid: 'b1', misto: 'Hala', datum: '2021-08-10', pristi: '2026-08-10' }], { objekty: [{ id: 'o1', klic: 'hala', nazev: 'Hala', cyklus: {}, terminy: [{ rok: 2026, polozky: [] }] }] });
    check('A vyprázdněný rok zůstane prázdný', !/2026/.test(r[0].roky), r[0].roky);
    r = await R(p, [{ uid: 'b1', misto: 'Hala', datum: '2021-08-10', pristi: '2026-08-10' }], { objekty: [{ id: 'o1', klic: 'hala', nazev: 'Hala', cyklus: {}, terminy: [{ rok: 2026, polozky: [{ druh: 'EL', mesic: 7, stav: 'zruseno' }] }] }] });
    check('A ručně zrušený srpen platí před termínem ze zprávy', /2026: EL\/zruseno\/7 \|/.test(r[0].roky), r[0].roky);

    // úprava buňky: přidat, přesunout termín ze zprávy, hotové ze zprávy zůstane
    await p.evaluate(() => { __T.zaloz([{ uid: 'c1', misto: 'Kotelna', datum: '2026-02-10', pristi: '2026-08-10' }]); otevritPlan(); });
    await p.evaluate(() => planTermin(__T.bunka('Kotelna', 2026)));
    let okno = await p.evaluate(() => Array.from(document.querySelectorAll('#plan-termin-druhy tr')).map(tr => tr.dataset.druh + ':' + tr.querySelector('.pvt-zap').checked + ':' + tr.querySelector('.pvt-mesic').value + ':' + tr.querySelector('.pvt-stav').value).join(' '));
    check('A okno termínu ukáže oba řádky EL', okno === 'EL:true:1:hotovo EL:true:7:plan LPS:false::plan T:false::plan', okno);
    const zpr = await p.evaluate(() => document.getElementById('plan-termin-zpravy').innerText);
    check('A okno řekne, ze které zprávy termín je', /10\. 8\. 2026/.test(zpr) && /c1/.test(zpr), zpr.replace(/\s+/g, ' '));
    await p.evaluate(() => { document.querySelectorAll('#plan-termin-druhy tr[data-druh="EL"] .pvt-mesic')[1].value = '9'; });
    await p.click('#plan-termin-druhy [data-action="pvtPridat"][data-druh="EL"]');
    await p.evaluate(() => { const l = document.querySelectorAll('#plan-termin-druhy tr[data-druh="EL"]'); l[2].querySelector('.pvt-mesic').value = '11'; });
    await p.click('#modal-plan-termin [data-action="planTerminUlozit"]');
    r = await p.evaluate(() => __T.radky());
    check('A přesunutý termín ze zprávy se nevrátí, přidaný zůstane', r[0].roky.indexOf('2026: EL/hotovo/1 EL/plan/11 EL/plan/9') === 0, r[0].roky);
    await p.evaluate(() => { planTermin(__T.bunka('Kotelna', 2026)); planTerminSmazat(); });
    r = await p.evaluate(() => __T.radky());
    check('A „Vymazat termín" vrátí stav ze zprávy', r[0].roky === '2026: EL/hotovo/1 EL/plan/7', r[0].roky);
    await p.evaluate(() => { planTermin(__T.bunka('Kotelna', 2026)); document.querySelectorAll('#plan-termin-druhy tr[data-druh="EL"] .pvt-zap')[1].checked = false; planTerminUlozit(); });
    r = await p.evaluate(() => __T.radky());
    check('A odškrtnutý termín ze zprávy zmizí, hotová revize zůstane', r[0].roky === '2026: EL/hotovo/1', r[0].roky);

    // starší ruční plán splněný revizí v programu
    r = await R(p, [{ uid: 'd1', misto: 'Hala', datum: '2026-02-20', pristi: '2031-02-20' }], { objekty: [{ id: 'o1', klic: 'hala', nazev: 'Hala', cyklus: {}, terminy: [{ rok: 2026, polozky: [{ druh: 'EL', mesic: 2, stav: 'plan' }, { druh: 'EL', mesic: 9, stav: 'plan' }] }] }] });
    check('A revize splní ruční termín kolem ní, zářijový plán zůstane', /^2026: EL\/hotovo\/1 EL\/plan\/9 \|/.test(r[0].roky), r[0].roky);

    // chybějící termín doplněný v témže roce varování zhasne
    const bez = await p.evaluate(() => { __T.zaloz([{ uid: 'e1', misto: 'Hala', datum: '2026-01-20' }], { objekty: [{ id: 'o1', klic: 'hala', nazev: 'Hala', cyklus: {}, terminy: [] }] });
      const a = planRadky()[0].bezTerminu.length; STORE.plan.objekty[0].terminy.push({ rok: 2026, polozky: [{ druh: 'EL', mesic: 0, stav: 'hotovo' }, { druh: 'EL', mesic: 6, stav: 'plan' }] }); return a + '/' + planRadky()[0].bezTerminu.length; });
    check('A termín doplněný v témže roce zhasne „chybí termín"', bez === '1/0', bez);

    // sloučení, řazení, souhrn, tisk, export a import
    const hrom = await p.evaluate(async () => {
      __T.zaloz([{ uid: 'f1', typ: 'spotrebice', misto: 'Alfa', datum: '2026-01-15', pristi: '2026-07-15' }, { uid: 'f2', misto: 'Beta', datum: '2021-06-01', pristi: '2026-06-01' }],
        { slozky: [{ id: 's1', typ: 'budova', nazev: 'Budova', rodic: '' }], objekty: [{ id: 'oa', klic: 'alfa', nazev: 'Alfa', rodic: 's1', cyklus: {}, terminy: [] }, { id: 'ob', klic: 'beta', nazev: 'Beta', rodic: 's1', cyklus: {}, terminy: [] }] });
      const v = {}; otevritPlan();
      v.poradi = Array.from(document.querySelectorAll('.plan-nazev')).map(x => x.textContent).join();
      planVykreslitNahled(); v.tisk = Array.from(document.querySelectorAll('#plan-pdf-pages tbody tr')).map(t => t.innerText.replace(/\s+/g, ' ')).find(t => /^Alfa/.test(t)); showScreen('plan');
      STORE.plan.otevrene.s1 = false; renderPlan(); v.souhrn = Array.from(document.querySelectorAll('tr.plan-slozka .plan-souhrn')).map(x => x.textContent.trim()).join('|'); STORE.plan.otevrene.s1 = true;
      const text = JSON.stringify(STORE.plan); STORE.plan = {}; window.confirm = () => true;
      planNacistData({ _format: 'revize-el-plan', plan: JSON.parse(text) }); v.imp = __T.radky().map(x => x.roky).join(' / ');
      renderPlan(); __planVybrane = { oa: true, ob: true }; planVybraneSloucit(); v.slouc = __T.radky().map(x => x.nazev + ' ' + x.roky).join(' / ');
      return v; });
    check('A řazení podle nejbližšího nesplněného termínu', hrom.poradi === 'Beta,Alfa', hrom.poradi);
    check('A tisk plánu má oba termíny', /T ✓leden T ?červenec/.test(hrom.tisk) || /T ✓ leden T ?červenec/.test(hrom.tisk), hrom.tisk);
    check('A souhrn sbalené složky má všechny termíny', /T led/.test(hrom.souhrn) && /EL čvn/.test(hrom.souhrn) && /T čvc/.test(hrom.souhrn), hrom.souhrn);
    check('A soubor plánu tam a zpět', /T\/hotovo\/0 T\/plan\/6/.test(hrom.imp), hrom.imp);
    check('A sloučení přenese oba termíny jednoho druhu', /T\/hotovo\/0 T\/plan\/6/.test(hrom.slouc) && /EL\/plan\/5/.test(hrom.slouc), hrom.slouc);
  }

  // ═══ B) DVA ZÁKAZNÍCI SE STEJNÝM MÍSTEM ══════════════════════════════
  const nov = { uid: 'n1', misto: 'Rodinný dům', datum: '2021-05-10', pristi: '2026-05-10', provozovatel: 'Jan Novák\nDlouhá 1, Kyjov' };
  const svo = { uid: 's1', misto: 'Rodinný dům', datum: '2026-02-10', pristi: '2031-02-10', provozovatel: 'Petr Svoboda\nKrátká 2, Kyjov' };
  r = await R(p, [svo, nov]);
  check('B dva zákazníci = dva řádky', r.length === 2 && r.every(x => x.zprav === 1), r.map(x => x.ev + ' → ' + x.roky).join(' // '));
  check('B Novákův termín 5/2026 je vidět', r.some(x => x.ev === 'n1' && /2026: EL\/plan\/4/.test(x.roky)), '');
  if (await p.evaluate(() => typeof pzkRozdelit === 'function')) {
    await p.evaluate(() => otevritPlan());
    const popis = await p.evaluate(() => Array.from(document.querySelectorAll('.pzk-zakaznik')).map(x => x.textContent).sort().join());
    check('B pod názvem je zákazník', popis === 'Jan Novák,Petr Svoboda', popis);
    check('B čistě archivní řádky se neoznamují', !(await p.evaluate(() => document.getElementById('modal-pzk').classList.contains('open'))));
    const J = async (n, zpr, cekam, odb) => { const x = await R(p, zpr, null, odb); const t = x.map(y => y.ev).sort().join(' + '); check('B ' + n, t === cekam, t); };
    const M = (uid, o) => Object.assign({ uid, misto: 'Rodinný dům', datum: '2025-01-0' + uid.slice(-1) }, o);
    await J('jméno s jinými mezerami a velikostí = týž', [M('x1', { provozovatel: 'ALFA s.r.o.' }), M('x2', { provozovatel: 'Alfa  s. r. o.' })], 'x1,x2');
    await J('jednou s IČO, jednou bez = týž', [M('x1', { provozovatel: 'Alfa', provozovatel_ico: '12345678' }), M('x2', { provozovatel: 'Alfa' })], 'x1,x2');
    await J('IČO napsané v textu provozovatele', [M('x1', { provozovatel: 'Alfa\nIČ: 12345678' }), M('x2', { provozovatel: 'Alfa závod 2', provozovatel_ico: '12345678' })], 'x1,x2');
    await J('stejný název, různé IČO = dva', [M('x1', { provozovatel: 'Alfa', provozovatel_ico: '12345678' }), M('x2', { provozovatel: 'Alfa', provozovatel_ico: '87654321' })], 'x1 + x2');
    await J('stejný odběratel z knihovny, jiný text = týž', [M('x1', { od: 'od1', provozovatel: 'Alfa' }), M('x2', { od: 'od1', provozovatel: 'Alfa závod' })], 'x1,x2');
    await J('stejné jméno, různé karty bez IČO = dva', [M('x1', { od: 'od1', provozovatel: 'Jan Novák' }), M('x2', { od: 'od2', provozovatel: 'Jan Novák' })], 'x1 + x2');
    await J('IČO se dohledá v knihovně odběratelů', [M('x1', { od: 'od1' }), M('x2', { provozovatel: 'Něco', provozovatel_ico: '1234567' })], 'x1,x2', [{ id: 'od1', nazev: 'Alfa', ico: '01234567' }]);
    await J('bez zákazníka u jediného řádku', [M('x1', { provozovatel: 'Alfa' }), M('x2', {})], 'x1,x2');
    r = await R(p, [M('x1', { provozovatel: 'Alfa' }), M('x2', { provozovatel: 'Beta' }), M('x3', {})]);
    check('B bez zákazníka při více řádcích = vlastní řádek', r.length === 3 && r.find(x => x.ev === 'x3').zak === 'zákazník neuveden', r.map(x => x.ev + ':' + x.zak).join(' '));
    const st = (uid, prov) => ({ uid, typ: 'stroje', misto: 'Hala', datum: '2025-03-01', pristi: '2026-03-01', provozovatel: prov, stroje: { seznam: [{ nazev: 'Lis', umisteni: 'Hala 1' }] } });
    r = await R(p, [st('m1', 'Alfa'), st('m2', 'Beta')]);
    check('B stejně u strojů', r.length === 2 && r.every(x => /^stroj:lis\|hala 1/.test(x.klic)), r.map(x => x.klic).join(' '));

    // uložený objekt: podle složky, jinak podle nejnovější zprávy; oznámení jednou
    const plan = (rodic) => ({ slozky: [{ id: 'f1', typ: 'provozovatel', nazev: 'Jan Novák', rodic: '', odberatel_id: '' }, { id: 'b1', typ: 'budova', nazev: 'Dům', rodic: 'f1' }],
      objekty: [{ id: 'o1', klic: 'rodinný dům', nazev: 'Rodinný dům', cislo: '7', skupina: '', rodic, ex: false, technik: '', poznamka: '', cyklus: {}, terminy: [] }] });
    r = await R(p, [svo, nov], plan('b1'));
    check('B objekt ve složce Novák zůstane Novákovi', r.find(x => x.id === 'o1').ev === 'n1', r.map(x => x.id + ':' + x.ev).join(' '));
    r = await R(p, [svo, nov], plan(''));
    check('B nezařazený objekt zůstane tomu s nejnovější zprávou', r.find(x => x.id === 'o1').ev === 's1', r.map(x => x.id + ':' + x.ev).join(' '));
    const oz = await p.evaluate(() => { const v = {}; planData(); const puv = window.saveStore; let n = 0; saveStore = function() { n++; return puv.apply(this, arguments); }; const ot = () => JSON.stringify([STORE.plan.objekty, STORE.plan.skryte, STORE.plan.skryteInfo]); v.pred = ot(); otevritPlan(); v.po = ot(); v.zapisu = n; saveStore = puv;
      v.okno = document.getElementById('modal-pzk').classList.contains('open'); v.text = document.getElementById('pzk-seznam').innerText.replace(/\s+/g, ' ');
      document.querySelector('#modal-pzk [data-action="pzkRozumim"]').click(); v.klic = STORE.plan.objekty[0].klic;
      v.r1 = __T.radky().map(x => x.id + ':' + x.ev).join(' '); showScreen('home'); otevritPlan(); v.znovu = document.getElementById('modal-pzk').classList.contains('open');
      // od potvrzení se zákazník nemění, i když druhý dostane novější zprávu
      archiv.push(__T.z({ uid: 'n9', misto: 'Rodinný dům', datum: '2026-03-01', pristi: '2031-03-01', provozovatel: 'jan novák' })); v.r2 = __T.radky().map(x => x.id.slice(0, 2) + ':' + x.ev).join(' '); return v; });
    check('B samotné otevření plán nezmění', oz.pred === oz.po && oz.zapisu === 0, 'zápisů ' + oz.zapisu);
    check('B oznámení se seznamem', oz.okno && /Rodinný dům/.test(oz.text) && /Petr Svoboda/.test(oz.text) && /Jan Novák/.test(oz.text), oz.text);
    check('B po potvrzení se podruhé neukáže', !oz.znovu && /¦/.test(oz.klic), oz.klic);
    check('B objekt drží zákazníka i po další zprávě', /o1:s1/.test(oz.r2) && /a::n1,n9/.test(oz.r2), oz.r2);

    // skrytý objekt
    r = await R(p, [nov, { uid: 'n2', misto: 'Rodinný dům', datum: '2024-01-01', provozovatel: 'Jan Novák' }], { skryte: ['rodinný dům'] });
    check('B skrytý objekt jednoho zákazníka zůstane skrytý', r.length === 0, r.length);
    r = await R(p, [svo, nov], { skryte: ['rodinný dům'], skryteInfo: { 'rodinný dům': { kdy: '2025-06-01', duvod: 'odebrano' } } });
    check('B skrytý zůstane jen původní zákazník', r.length === 1 && r[0].ev === 's1', r.map(x => x.ev).join());
    const skr = await p.evaluate(() => { otevritPlan(); const t = document.getElementById('pzk-seznam').innerText.replace(/\s+/g, ' '); pzkRozumim(); const d = planSkrytyPopis(STORE.plan.skryte[0]);
      return { t, k: STORE.plan.skryte.join(), info: Object.keys(STORE.plan.skryteInfo).join(), n: d.zprav, po: __T.radky().map(x => x.ev).join() }; });
    check('B seznam skrytých zná zprávy zákazníka', /skrytý/i.test(skr.t) && skr.n === 1 && skr.k === skr.info && skr.po === 's1', JSON.stringify(skr));
    const zpet = await p.evaluate(() => { planObnovitSkryte(); document.getElementById('plan-skryte-vse').click(); planSkryteVratit(); return __T.radky().map(x => x.ev).sort().join(); });
    check('B vrácení skrytého zákazníka', zpet === 'n1,s1', zpet);

    // starý plán beze změny (jeden zákazník): řádky, data i obrazovka jako v předchozí verzi
    const zprS = [{ uid: 'q1', misto: 'Hala 1', datum: '2023-04-02', pristi: '2028-04-02', provozovatel: 'Alfa' }, { uid: 'q2', typ: 'lps', misto: 'Hala 1', datum: '2024-09-02', pristi: '2028-09-02', provozovatel: 'Alfa' },
      { uid: 'q3', misto: 'Sklad', datum: '2022-04-02', pristi: '2027-04-02', provozovatel: 'Alfa' }, st('q4', 'Alfa'), { uid: 'q5', misto: 'Bez', datum: '2024-02-02' }];
    const planS = { slozky: [{ id: 'f1', typ: 'provozovatel', nazev: 'Alfa', rodic: '' }], skryte: ['sklad'], objekty: [{ id: 'o1', klic: 'hala 1', nazev: 'Hala 1', cislo: '3', rodic: 'f1', ex: true, cyklus: { LPS: 4 }, terminy: [{ rok: 2021, polozky: [{ druh: 'EL', mesic: 3, stav: 'hotovo' }], poznamka: '' }] },
      { id: 'o2', klic: '', nazev: 'Ruční', cyklus: { EL: 2 }, posledni: { EL: { rok: 2024, mesic: 5 } }, terminy: [{ rok: 2022, polozky: [{ druh: 'EL', mesic: 5, stav: 'hotovo' }] }] }] };
    const otisk = q => q.evaluate(([z, pl]) => { __T.zaloz(z, pl); planData(); const a = JSON.stringify(STORE.plan); otevritPlan();
      return { a, b: JSON.stringify(STORE.plan), radky: JSON.stringify(planRadky().map(r => [r.id, r.nazev, r.klic, r.rodic, Object.keys(r.roky).map(k => k + r.roky[k].polozky.map(x => x.druh + x.mesic + x.stav).join())])),
        tab: document.getElementById('plan-tabulka').innerText }; }, [zprS, planS]);
    const ps = await strana('2026-03-10T12:00:00+01:00', STARA);
    const n = await otisk(p), s = await otisk(ps); await ps.context().close();
    // data: v9.182 (port 8923, napevno) při otevření doplnila prázdný seznam přívlastků, od v9.183 se nedoplní nic; jiný rozdíl být nesmí
    const p182 = await strana('2026-03-10T12:00:00+01:00', 8923);
    const v182 = await p182.evaluate(() => document.querySelector('.ver').textContent), s182 = await otisk(p182); await p182.context().close();
    const oN = JSON.parse(n.b), oS = JSON.parse(s182.b), navic = JSON.stringify(oS.stitky); delete oS.stitky;
    const bezN = JSON.stringify(oS), dataOk = /^v9\.182 /.test(v182) && !('stitky' in oN) && navic === '[]' && n.b === bezN;
    check('B starý plán jednoho zákazníka: data beze změny', dataOk, dataOk ? '' : v182 + ', navíc ' + navic + ': ' + n.b + ' × ' + bezN);
    // plán s přívlastky: otevření ho nechá do znaku stejný
    const planP = JSON.parse(JSON.stringify(planS)); planP.stitky = [{ id: 's1', nazev: 'Kotelna', barva: '#aa3300' }, { id: 's2', nazev: 'Rozvodna', barva: '#0055aa' }]; planP.objekty[0].stitky = ['s2', 's1'];
    const pr = await p.evaluate(([z, pl]) => { __T.zaloz(z, pl); const pred = JSON.stringify(STORE.plan); otevritPlan(); return { pred, po: JSON.stringify(STORE.plan) }; }, [zprS, planP]);
    check('B plán s přívlastky: otevření ho nezmění', pr.pred === pr.po && /"stitky":\["s2","s1"\]/.test(pr.po) && /Kotelna/.test(pr.po), pr.pred === pr.po ? '' : pr.pred + ' × ' + pr.po);
    check('B starý plán jednoho zákazníka: řádky i termíny beze změny', n.radky === s.radky, n.radky === s.radky ? '' : n.radky + ' × ' + s.radky);
    check('B starý plán jednoho zákazníka: tabulka beze změny', n.tab === s.tab);
  }

  // ═══ D) PŘEKONANÝ TERMÍN ═════════════════════════════════════════════
  const d1 = (o) => Object.assign({ uid: 'd1', misto: 'Hala', datum: '2023-03-10', pristi: '2026-03-20' }, o), d2 = (o) => Object.assign({ uid: 'd2', misto: 'Hala', datum: '2025-11-05', pristi: '2028-11-05' }, o);
  r = await R(p, [d2({ pred: 'd1' }), d1()]);
  check('D navazující revize skryje termín 3/2026', !/2026/.test(r[0].roky) && /2028: EL\/plan\/10/.test(r[0].roky), r[0].roky);
  r = await R(p, [d2({ predmet_je: 'Celá hala <strong>včetně</strong> RH' }), d1({ predmet_je: 'Celá  hala včetně RH' })]);
  check('D shodný předmět revize skryje termín', !/2026/.test(r[0].roky), r[0].roky);
  if (await p.evaluate(() => typeof pvtNapoveda === 'function')) {
    r = await R(p, [d2({ predmet_je: 'Rozvaděč R2' }), d1({ predmet_je: 'Rozvaděč R1' })]);
    check('D jiný předmět termín nechá', /2026: EL\/plan\/2/.test(r[0].roky), r[0].roky);
    const nap = await p.evaluate(() => { otevritPlan(); return __T.bunka('Hala', 2026).querySelector('.plan-skupina-bunky').title; });
    check('D nápověda: ze které zprávy je a že existuje novější revize', /d1/.test(nap) && /novější revize/i.test(nap) && /d2/.test(nap) && /ověřte/.test(nap), nap);
    const rz = n => [{ nazev: n }];
    r = await R(p, [d2({ predmet_je: 'Provozovna', rozvadece: rz('R2') }), d1({ predmet_je: 'Provozovna', rozvadece: rz('R1') })]);
    check('D stejný předmět, ale jiné rozvaděče: termín zůstane', /2026/.test(r[0].roky), r[0].roky);
    r = await R(p, [d2({}), d1({})]);
    check('D bez předmětu a bez návaznosti: termín zůstane', /2026/.test(r[0].roky), r[0].roky);
    r = await R(p, [{ uid: 'd3', pred: 'd2', misto: 'Hala', datum: '2026-01-05', pristi: '2031-01-05' }, d2({ pred: 'd1' }), d1()]);
    check('D návaznost přes prostřední zprávu', !/EL\/plan\/2|2028/.test(r[0].roky), r[0].roky);
    r = await R(p, [Object.assign(d2({ predmet_je: 'X' }), { typ: 'spotrebice' }), Object.assign(d1({ predmet_je: 'X' }), { typ: 'spotrebice' })]);
    check('D u spotřebičů předmět nerozhoduje (pole ve formuláři není)', /2026/.test(r[0].roky), r[0].roky);
    r = await R(p, [d2({ datum: '2026-04-05', pred: 'd1' }), d1()]);
    check('D termín před novější revizí v témže roce je splněný jako dosud', /2026: EL\/hotovo\/3(?! EL)/.test(r[0].roky), r[0].roky);
    r = await R(p, [d2({ pristi: '2031-11-05' }), d1({ pristi: '2024-03-20' })]);
    check('D termín před novější revizí v dřívějším roce jako dosud', /2024: EL\/po\/2/.test(r[0].roky), r[0].roky);
  }

  // ═══ C) PO TERMÍNU PODLE MĚSÍCE ══════════════════════════════════════
  const rucni = (mesic) => ({ objekty: [{ id: 'o1', klic: '', nazev: 'Ruční', cyklus: {}, terminy: [{ rok: 2026, polozky: [{ druh: 'EL', mesic, stav: 'plan' }] }] }] });
  const stavK = async (cas, zpr, plan) => { await p.clock.setFixedTime(new Date(cas)); const x = await R(p, zpr, plan); return x[0].roky.split(' | ').find(t => /^2026/.test(t)); };
  let s;
  s = await stavK('2026-12-10T12:00:00+01:00', [], rucni(2)); check('C 3/2026 je v prosinci po termínu', s === '2026: EL/po/2', s);
  s = await stavK('2026-03-31T23:59:30+02:00', [], rucni(2)); check('C 31. 3. 23:59 ještě ne', s === '2026: EL/plan/2', s);
  s = await stavK('2026-04-01T00:00:30+02:00', [], rucni(2)); check('C 1. 4. 0:00 místního času už ano', s === '2026: EL/po/2', s);
  s = await stavK('2026-12-31T23:59:30+01:00', [], rucni(null)); check('C bez měsíce do konce roku ne', s === '2026: EL/plan/null', s);
  s = await stavK('2027-01-01T00:00:30+01:00', [], rucni(null)); check('C bez měsíce od Nového roku ano', s === '2026: EL/po/null', s);
  s = await stavK('2027-01-01T00:00:30+01:00', [], rucni(11)); check('C prosinec od Nového roku ano', s === '2026: EL/po/11', s);
  const zc = [{ uid: 'c9', misto: 'Hala', datum: '2021-03-15', pristi: '2026-03-15' }];
  s = await stavK('2026-03-15T23:59:00+01:00', zc); check('C přesné datum: v den termínu ne', s === '2026: EL/plan/2', s);
  s = await stavK('2026-03-16T00:00:30+01:00', zc); check('C přesné datum: den poté ano', s === '2026: EL/po/2', s);
  const f = await p.evaluate(() => { __T.zaloz([{ uid: 'g1', misto: 'Propadlá', datum: '2021-02-15', pristi: '2026-02-15' }, { uid: 'g2', misto: 'V pořádku', datum: '2024-02-15', pristi: '2029-02-15' }],
      { otevrene: { nezarazene: false } });
    otevritPlan(); const v = { souhrn: Array.from(document.querySelectorAll('.plan-souhrn.plan-s-po')).map(x => x.textContent.trim()).join() }; STORE.plan.otevrene.nezarazene = true; renderPlan();
    v.trida = __T.bunka('Propadlá', 2026).className; document.getElementById('plan-filtr').value = 'po'; renderPlan(); v.filtr = Array.from(document.querySelectorAll('.plan-nazev')).map(x => x.textContent).join();
    planVykreslitNahled(); v.tisk = document.querySelectorAll('#plan-pdf-pages td.po').length; showScreen('plan'); document.getElementById('plan-filtr').value = ''; return v; });
  check('C barva buňky, souhrn složky a tisk', /plan-po/.test(f.trida) && f.souhrn === 'EL úno' && f.tisk === 1, JSON.stringify(f));
  check('C filtr „Jen po termínu" ukáže jen propadlé', f.filtr === 'Propadlá', f.filtr);

  // ═══ VÝKON A TELEFON ═════════════════════════════════════════════════
  const mer = q => q.evaluate(() => { const z = []; for (let i = 0; i < 500; i++) z.push({ uid: 'v' + i, misto: 'Objekt ' + (i % 170), datum: (2021 + Math.floor(i / 170)) + '-0' + (1 + i % 9) + '-10', pristi: (2026 + Math.floor(i / 170)) + '-0' + (1 + i % 9) + '-10',
      provozovatel: 'Firma ' + (i % 170 % 40), predmet_je: 'Zařízení ' + 'x'.repeat(300) }); __T.zaloz(z); let nej = 1e9; const t0 = performance; for (let k = 0; k < 7; k++) { const a = t0.now(); renderPlan(); nej = Math.min(nej, t0.now() - a); } return nej; });
  const px = await strana('2026-03-10T12:00:00+01:00', STARA); const pn = await strana('2026-03-10T12:00:00+01:00');
  const tn = await mer(pn), ts = await mer(px); await px.context().close(); await pn.context().close();
  check('500 zpráv bez zpomalení (nejvýš o polovinu nebo 40 ms víc)', tn < Math.max(ts * 1.5, ts + 40), 'nová ' + tn.toFixed(0) + ' ms, předchozí ' + ts.toFixed(0) + ' ms');
  if (await p.evaluate(() => typeof pvtNapoveda === 'function')) {
    const m = await strana('2026-03-10T12:00:00+01:00', PORT, { width: 375, height: 800 });
    const t = await m.evaluate(() => { __T.zaloz([{ uid: 'c1', misto: 'Kotelna', datum: '2026-02-10', pristi: '2026-08-10' }]); otevritPlan(); planTermin(__T.bunka('Kotelna', 2026));
      const b = document.querySelector('#plan-termin-druhy [data-action="pvtPridat"]').getBoundingClientRect(); return { b: b.height, sirka: document.documentElement.scrollWidth }; });
    check('telefon: okno termínu se vejde, tlačítko aspoň 44 px', t.b >= 44 && t.sirka <= 375, JSON.stringify(t)); await m.context().close();
  }

  check('žádná chyba stránky', chyby.length === 0, chyby.join(' | '));
  await br.close();
  console.log(res.join('\n'));
  process.exit(res.some(x => x.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('CRASH ' + e.message); process.exit(1); });
