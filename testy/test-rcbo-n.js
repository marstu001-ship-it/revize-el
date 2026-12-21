// Jističochránič (RCBO) má průchozí pól N (2026-12-18, hlášení uživatele: N vývodu za RCBO se kreslilo
// odbočkou z hlavní přípojnice N). Test hlídá:
//  - schéma: vstup N do jističochrániče ani chrániče se NEKRESLÍ (v9.169, pokyn uživatele 2026-12-21), výstup N
//    z přístroje rovnou do vývodu (přes sběrnice bez tečky), popisek „N-FI/FA…"; chránič na N-FI1 s tečkou,
//    sběrnice N-FI1 nekončí ani nepokračuje pod jističochráničem, odbočka jističe z N-FI1 s tečkou,
//  - DXF (vzniká z téhož SVG): popisky a tečky spojů stejně jako ve schématu,
//  - čelní pohled, režim Zapojení: šipka N vývodu ze spodní svorky N jističochrániče, nic se nenatahuje,
//  - svorkový plán: N vývodu za RCBO mimo hlavní N i N-skupinu chrániče (bez svorky, z přístroje);
//    jistič za jističochráničem patří do N-skupiny jističochrániče,
//  - „Co ještě chybí": vývody za RCBO se do přípojnice N nepočítají; starší natažený vodič N zásuvky za RCBO
//    z přípojnice N = upozornění s „Přepojit N na výstup jističochrániče", ZPĚT ho vrátí,
//  - otevření a uložení staršího dokumentu bajtově beze změny.
// Všechna data vymyšlená.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => { const t = (ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''); res.push(t); if (process.env.LADIT) console.log(t); };
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());

  // ── DBO: tři RCBO přímo z přípojnice, chránič se dvěma jističi a jedním RCBO ──
  await p.evaluate(async () => {
    STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený' }); saveStore();
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    const so = dokForm().querySelector('[data-dk="soustava"]'); so.value = '3NPE ~400/230 V TN-S'; so.dispatchEvent(new Event('change', { bubbles: true }));   // 3/N/PE 400 V: vypínač 3P, chránič 4P
    const V = (k, r, nm, f, pr) => { const x = rozvVlozit(k, r, __rz.rady[r].prvky.length); Object.assign(x, { vyvod: nm || '', faze: f || x.faze, kabel: nm ? 'CYKY-J' : '', prurez: pr || '' }); return x; };
    V('v-qm-3-40', 0); V('v-fifa-1N-B10', 0, 'Osvětlení', 'L1', '3×1,5'); V('v-fifa-1N-B16', 0, 'Zásuvky kuchyň', 'L2', '3×2,5'); V('v-fifa-1N-B16', 0, 'Zásuvky pokoj', 'L3', '3×2,5');
    const fi = V('v-fi-4-40-30-A', 1, '', '3f'); V('v-fa-1-B10', 1, 'Světla chodba', 'L1', '3×1,5'); V('v-fa-1-B16', 1, 'Zásuvky koupelna', 'L2', '3×2,5');
    const rc = V('v-fifa-1N-B16', 1, 'Pračka', 'L3', '3×2,5');
    V('v-x-prip-pe', 2);
    rozvZmena('t', () => { rc.nadr = fi.uid; rc.nadrRucne = true; });
    rozvPrecislovat(); __rz.vyber = null; rozvPohledVykreslit(); dokZmena();
  });

  // 1. schéma
  const sch = await p.evaluate(() => {
    const d = DOK_TYPY.rozv.cist(dokForm()), L = rozvSchemaListy(d), host = document.createElement('div');
    host.innerHTML = L[1].svg; document.body.appendChild(host);
    const g = { yD: 72, yGN: 91, yN: 95, yJ: 106, yFI: 50 }, T = 11.52, eq = (a, b) => Math.abs(a - b) < 0.05;
    const car = el => [...el.querySelectorAll('line')].filter(l => l.getAttribute('stroke-dasharray') === '1.6 1' && eq(+l.getAttribute('x1'), +l.getAttribute('x2')))
      .map(l => ({ x: +l.getAttribute('x1'), a: Math.min(+l.getAttribute('y1'), +l.getAttribute('y2')), b: Math.max(+l.getAttribute('y1'), +l.getAttribute('y2')) }));
    const tecky = [...host.querySelectorAll('circle[data-spoj]')].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy') }));
    const tecka = (x, y) => tecky.some(t => eq(t.x, x) && eq(t.y, y));
    const naj = o => { let r = null; __rz.rady.forEach(a => a.prvky.forEach(x => { if (x.ozn === o) r = x; })); return r; };
    const sl = o => { const x = naj(o), el = host.querySelector('g[data-puid="' + x.uid + '"]'); const L0 = [...el.querySelectorAll('line')].filter(l => !l.getAttribute('stroke-dasharray') && eq(+l.getAttribute('x1'), +l.getAttribute('x2')))[0]; return { el, xx: +L0.getAttribute('x1') }; };
    const r = {};
    ['-FI/FA1', '-FI/FA2', '-FI/FA3'].forEach(o => {
      const s = sl(o), C = car(s.el), vyst = C.filter(c => eq(c.x, s.xx + 1.6)), vst = C.filter(c => eq(c.x, s.xx - 1.6));
      r[o] = { vyst: vyst.some(c => eq(c.a, g.yD + T) && eq(c.b, g.yJ)), vst: vst.some(c => eq(c.a, g.yD + T) && eq(c.b, g.yN)),
        tVst: tecka(s.xx - 1.6, g.yN), tVyst: tecka(s.xx + 1.6, g.yN), popis: [...s.el.querySelectorAll('text')].some(t => t.textContent === 'N-' + o.slice(1)) };
    });
    const s4 = sl('-FI/FA4'), C4 = car(s4.el);
    r.fa4 = { vst: C4.some(c => eq(c.x, s4.xx - 1.6) && eq(c.a, g.yD + T) && eq(c.b, g.yGN)), tVst: tecka(s4.xx - 1.6, g.yGN), tGN: tecka(s4.xx + 1.6, g.yGN), tN: tecka(s4.xx + 1.6, g.yN),
      vyst: C4.some(c => eq(c.x, s4.xx + 1.6) && eq(c.a, g.yD + T) && eq(c.b, g.yJ)) };
    // sběrnice N-FI1 končí u vstupu N posledního (RCBO), ne na jeho výstupu
    const bus = [...host.querySelectorAll('line')].filter(l => eq(+l.getAttribute('y1'), g.yGN) && eq(+l.getAttribute('y2'), g.yGN)).map(l => Math.max(+l.getAttribute('x1'), +l.getAttribute('x2')));
    r.bus = bus; r.busKonec = bus.length > 0 && bus.every(x => x < s4.xx - 1.6 - 0.01);
    const rcdX = ['-FI/FA1', '-FI/FA2', '-FI/FA3', '-FI/FA4', '-FI1'].map(o => sl(o).xx - 1.6);
    r.vstupu = [...host.querySelectorAll('line')].filter(l => l.getAttribute('stroke-dasharray') && eq(+l.getAttribute('x1'), +l.getAttribute('x2')) && rcdX.some(x => eq(x, +l.getAttribute('x1')))).length;
    const tFi = [...host.querySelectorAll('text')].filter(t => t.textContent === 'N-FI1')[0];
    if (tFi) { const a = tFi.getBBox(); r.prekryvFi = [...host.querySelectorAll('text')].filter(t => t !== tFi && t.textContent.trim()).filter(t => { const b = t.getBBox(); return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height; }).length; } else r.prekryvFi = -1;
    const sf = sl('-FA1'); r.fa1 = tecka(sf.xx + 1.6, g.yGN);
    const sc = sl('-FI1'), Cc = car(sc.el);
    r.fi = { vst: Cc.some(c => eq(c.x, sc.xx - 1.6) && eq(c.a, g.yFI + T) && eq(c.b, g.yN)), tVst: tecka(sc.xx - 1.6, g.yN), tGN: tecka(sc.xx + 1.6, g.yGN), vyst: Cc.some(c => eq(c.x, sc.xx + 1.6) && eq(c.a, g.yFI + T) && eq(c.b, g.yGN)) };
    r.popisFi = [...host.querySelectorAll('text')].some(t => t.textContent === 'N-FI1');
    r.spoju = tecky.length;
    host.remove();
    return r;
  });
  ['-FI/FA1', '-FI/FA2', '-FI/FA3'].forEach(o => {
    const q = sch[o];
    check('schéma ' + o + ': výstup N z přístroje do vývodu, přes N bez tečky', q.vyst && !q.tVyst, JSON.stringify(q));
    check('schéma ' + o + ': BEZ vstupu N z přípojnice N (ani tečky), popisek „N-' + o.slice(1) + '"', !q.vst && !q.tVst && q.popis, JSON.stringify(q));
  });
  check('schéma RCBO pod chráničem: BEZ vstupu N z N-FI1, výstup do vývodu bez tečky na N-FI1 i N', !sch.fa4.vst && !sch.fa4.tVst && sch.fa4.vyst && !sch.fa4.tGN && !sch.fa4.tN, JSON.stringify(sch.fa4));
  check('schéma: sběrnice N-FI1 končí u posledního jističe, pod jističochráničem není', sch.busKonec, JSON.stringify(sch.bus));
  check('schéma: na celém listu žádná svislá čárkovaná čára vlevo od chrániče / jističochrániče (vstup N)', sch.vstupu === 0, sch.vstupu);
  check('schéma: popisek N-FI1 se nepřekrývá s žádným jiným textem', sch.prekryvFi === 0, sch.prekryvFi);
  check('schéma: jistič pod chráničem dál bere N z N-FI1 (tečka)', sch.fa1);
  check('schéma: chránič bez vstupu N, výstup z transformátoru na N-FI1, popisek N-FI1', !sch.fi.vst && !sch.fi.tVst && sch.fi.vyst && sch.popisFi, JSON.stringify(sch.fi));

  // 2. DXF
  const dxf = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); const t = rozvDxfVytvor(d, {}, __dokOtevreny && __dokOtevreny.uid); return typeof t === 'string' ? t : new TextDecoder('windows-1250').decode(t); });
  const spoj = (dxf.match(/\nSPOJ\r?\n/g) || []).length - 1;   // bez definice bloku
  check('DXF: popisky N-FI/FA1…4 a N-FI1', ['N-FI/FA1', 'N-FI/FA2', 'N-FI/FA3', 'N-FI/FA4', 'N-FI1'].every(t => dxf.indexOf(t) !== -1));
  check('DXF: tečky spojů jako ve schématu (výstup N jističochrániče bez tečky)', spoj >= sch.spoju, spoj + ' / ' + sch.spoju);
  // DXF vzniká z týchž SVG: čárkovaných entit je stejně jako čárkovaných prvků ve schématu — vstup N tedy ani v DXF není
  const carky = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); let n = 0; rozvSchemaListy(d).forEach(L => { const h = document.createElement('div'); h.innerHTML = L.svg; n += h.querySelectorAll('[stroke-dasharray]').length; }); return n; });
  const carkyDxf = (dxf.match(/\n\s*6\r?\nRS_CARKY\d+/g) || []).length;
  check('DXF: čárkovaných čar stejně jako ve schématu (bez vstupu N)', carkyDxf === carky, carkyDxf + ' / ' + carky);

  // 3. Zapojení
  const zap = await p.evaluate(async () => {
    TD_AKCE.tdRNapRezim(); await new Promise(r => setTimeout(r, 300));
    const r = { sipky: document.querySelectorAll('#rz-svg-ram .rz-n-vyst').length, vodicu: (__rz.vodice || []).length };
    TD_AKCE.tdRNapRezim(); return r;
  });
  check('Zapojení: šipka N vývodu ze spodní svorky N u všech 4 jističochráničů, žádný natažený vodič N', zap.sipky === 4 && zap.vodicu === 0, JSON.stringify(zap));

  // 4. svorkový plán + 5. kontroly (DBO)
  const sv = await p.evaluate(() => {
    const d = DOK_TYPY.rozv.cist(dokForm()), np = rzsNP(d.rady, d), R = rzsNPRadky(d.rady, d);
    const hl = np.N.filter(g => !g.fi)[0], fi1 = np.N.filter(g => g.nazev === 'N-FI1')[0];
    const nal = rzsNPNaleza(d.rady, d).map(n => n.text);
    return { hl: hl ? hl.vyvody.length : 0, fi1: fi1 ? fi1.vyvody.map(x => x.ozn).join(',') : '', fi1pot: fi1 ? fi1.potreba : 0, rcbo: np.rcbo.map(x => x.ozn).join(','),
      radky: R.filter(r => r.rcboN).map(r => r.svorka).join('|'), nal: nal.join(' / ') };
  });
  check('svorkový plán: hlavní N bez vývodů za RCBO, N-FI1 jen -FA1,-FA2 (3 svorky)', sv.hl === 0 && sv.fi1 === '-FA1,-FA2' && sv.fi1pot === 3, JSON.stringify(sv));
  check('svorkový plán: N vývodů za RCBO bez svorky přípojnice, z výstupu přístroje', sv.rcbo === '-FI/FA1,-FI/FA2,-FI/FA3,-FI/FA4' && sv.radky.split('|').length === 4 && /z -FI\/FA4:N/.test(sv.radky), sv.radky);
  check('Co ještě chybí: N-FI1 počítá 2 vývody, hlavní přípojnice N se pro samé RCBO nehlásí', /N-FI1 — 2 vývody s N/.test(sv.nal) && !/Chybí přípojnice N —/.test(sv.nal), sv.nal);
  // jistič za jističochráničem: do N-skupiny jističochrániče
  const hl = await p.evaluate(() => {
    const rc = __rz.rady[0].prvky.filter(x => x.ozn === '-FI/FA1')[0];
    const x = rozvVlozit('v-fa-1-B10', 0, __rz.rady[0].prvky.length); x.vyvod = 'Za RCBO'; x.kabel = 'CYKY-J'; x.prurez = '3×1,5';
    rozvZmena('t', () => { x.nadr = rc.uid; x.nadrRucne = true; });
    const d = DOK_TYPY.rozv.cist(dokForm()), np = rzsNP(d.rady, d), g = np.N.filter(q => q.fi && q.fi.uid === rc.uid)[0];
    const r = { g: g ? g.nazev + ':' + g.vyvody.map(q => q.ozn).join(',') : '', nal: rzsNPNaleza(d.rady, d).map(n => n.text).join(' / ') };
    rozvZmena('t', () => { __rz.rady[0].prvky = __rz.rady[0].prvky.filter(q => q !== x); });
    return r;
  });
  check('jistič za jističochráničem patří do N-skupiny N-FI/FA1', /^N-FI\/FA1:-FA\d+$/.test(hl.g) && /pod jističochráničem -FI\/FA1/.test(hl.nal), JSON.stringify(hl));

  // 6a. starý DBO dokument: otevřít a uložit beze změny
  const st = await p.evaluate(async () => {
    await dokUlozitOtevreny(); const u = __dokOtevreny.uid, ul = JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 400));
    rozvZalozkaNastavit('sch'); await new Promise(r => setTimeout(r, 200)); rozvZalozkaNastavit('dok'); await new Promise(r => setTimeout(r, 200)); rozvZalozkaNastavit('navrh');
    await dokUlozitOtevreny(); return ul === JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
  });
  check('DBO s jističochrániči: otevřít, projít záložky a uložit = data bajtově beze změny', st);

  // ── ZS: zásuvka za RCBO se starším nataženým vodičem N z přípojnice ──
  const zs = await p.evaluate(async () => {
    await window.__zs(); document.querySelectorAll('.toast').forEach(t => t.remove());
    const rc = rozvVlozit('v-fifa-1N-B16', 0, __rz.rady[0].prvky.length); rc.faze = 'L3'; rc.kabel = 'H07V-K'; rc.prurez = '3×2,5';
    rozvZmena('staré vodiče', () => {
      zsZasNajit('z5').napajen = rc.uid;
      __rz.celo.vodice = [{ uid: 'w1', a: { t: 'J', u: rc.uid, k: 0 }, b: { u: 'z5', s: 'L' }, prurez: '2,5' },
        { uid: 'w2', a: { t: 'S', i: 0, k: 1 }, b: { u: 'z5', s: 'N' }, prurez: '2,5' }, { uid: 'w3', a: { t: 'S', i: 1, k: 1 }, b: { u: 'z5', s: 'PE' }, prurez: '2,5' }];
    });
    await dokUlozitOtevreny(); const u = __dokOtevreny.uid, ul = JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 400));
    await dokUlozitOtevreny(); const stejne = ul === JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
    const L = rzsKontrola(), n = L.filter(q => /jističochránič – N vývodu patří/.test(q.text))[0];
    rzsChybiVykreslit(); __rz.chybiOtevr = true; const el = document.getElementById('rz-chybi'); if (el) el.open = true;
    const btn = document.querySelector('#rz-chybi [data-action="tdZsNNaRcbo"]');
    return { stejne, n: n ? n.text + ' | ' + n.u : '', btn: btn ? btn.textContent : '', w2: JSON.stringify(__rz.celo.vodice[1].a), ul };
  });
  check('ZS starší dokument s nataženými vodiči: otevřít a uložit beze změny dat', zs.stejne);
  check('Co ještě chybí: N zásuvky za RCBO z přípojnice = upozornění', /-XZ6: N je natažené z přípojnice/.test(zs.n) && /\| upoz$/.test(zs.n), zs.n);
  check('nabídka „Přepojit N na výstup jističochrániče", samo se nic nepřepojilo', zs.btn === 'Přepojit N na výstup jističochrániče' && /"t":"S"/.test(zs.w2), zs.btn + ' ' + zs.w2);
  if (process.env.SNIMEK) { await p.evaluate(() => { document.getElementById('rz-chybi').scrollIntoView({ block: 'start' }); window.scrollBy(0, -260); }); await w(200); await (await p.$('#rz-chybi')).screenshot({ path: process.env.SNIMEK }); }
  await p.click('#rz-chybi [data-action="tdZsNNaRcbo"]'); await w(300);
  const po = await p.evaluate(() => ({ a: JSON.stringify(__rz.celo.vodice.filter(w => w.b.s === 'N')[0].a), zbyva: rzsKontrola().some(q => /N vývodu patří/.test(q.text)),
    plan: zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).filter(r => r.do === '-XZ6:N').map(r => r.od).join(), toast: [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' ') }));
  check('po přepojení: N zásuvky z výstupu jističochrániče, upozornění zmizí, svorkový plán „-FI/FA…:N"', /"k":"N"/.test(po.a) && /"t":"J"/.test(po.a) && !po.zbyva && /:N \(vlastní N jističochrániče\)/.test(po.plan), JSON.stringify(po));
  check('hláška s ZPĚT', /ZPĚT/.test(po.toast), po.toast);
  const zp = await p.evaluate(async () => { document.activeElement && document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); await new Promise(r => setTimeout(r, 300));
    return { a: JSON.stringify(__rz.celo.vodice.filter(w => w.b.s === 'N')[0].a), znovu: rzsKontrola().some(q => /N vývodu patří/.test(q.text)) }; });
  check('Ctrl+Z vrátí vodič N na přípojnici a upozornění se vrátí', /"t":"S"/.test(zp.a) && zp.znovu, JSON.stringify(zp));

  // ── chránič 30 mA: zásuvka za jističochráničem ≤ 30 mA je chráněná i pod chráničem 100 mA ──
  const ch30 = await p.evaluate(() => {
    const d = DOK_TYPY.zs.cist(dokForm()), jen = u => Object.assign({}, d, { celo: Object.assign({}, d.celo, { zasuvky: d.celo.zasuvky.filter(z => z.uid === u) }) });
    const t = L => L.filter(x => /vyžadují chránič 30 mA/.test(x)).join(' | ');
    const rc = rfVse(d.rady).filter(x => x.p.kat === 'FIFA')[0];
    const r = { rcbo: t(zsUpozorneni(jen('z5'), {})), fa: t(zsUpozorneni(jen('z1'), {})) };
    // RCBO pod chráničem 100 mA (chránič nad ním) — pořád chráněná
    const d2 = dokKopie(jen('z5')), fi = rfVse(d2.rady).filter(x => x.p.kat === 'FI')[0], rc2 = rfVse(d2.rady).filter(x => x.p.kat === 'FIFA')[0];
    rc2.nadr = fi.uid; rc2.nadrRucne = true; r.podFi = t(zsUpozorneni(d2, {}));
    rc2.p.idn = 300; r.rcbo300 = t(zsUpozorneni(d2, {}));
    r.kontrola = rzsKontrola().filter(x => /vyžadují chránič 30 mA/.test(x.text)).map(x => x.text).join(' | ');
    return r;
  });
  check('ZS: zásuvka jen za jističochráničem 30 mA — hláška „vyžadují chránič 30 mA" není', ch30.rcbo === '', ch30.rcbo);
  check('ZS: jističochránič 30 mA pod chráničem 100 mA — zásuvka chráněná, hláška není', ch30.podFi === '', ch30.podFi);
  check('ZS: zásuvka za jističem pod chráničem 100 mA — hláška je (jmenuje -FI1 100 mA)', /-FI1 má 100 mA/.test(ch30.fa), ch30.fa);
  check('ZS: jističochránič 300 mA (bez 30 mA na cestě) — hláška je', /má 300 mA/.test(ch30.rcbo300), ch30.rcbo300);
  check('ZS „Co ještě chybí": hláška se počítá jen za nechráněné zásuvky (ostatní z ZS1 dál hlásí)', /-FI1 má 100 mA/.test(ch30.kontrola), ch30.kontrola);
  // rozvaděč (DBO): kontrola „chránič 30 mA" pro zásuvky v rozvaděči není, vývod za RCBO pod chráničem 100 mA nic nevyvolá
  const dbo30 = await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    const fi = rozvVlozit('v-fi-4-40-30-A', 0, 0); const rc = rozvVlozit('v-fifa-1N-B16', 0, 1); rc.vyvod = 'Zásuvky'; rc.kabel = 'CYKY-J'; rc.prurez = '3×2,5';
    rozvZmena('t', () => { fi.p.idn = 100; rc.nadr = fi.uid; rc.nadrRucne = true; });
    return rzsKontrola().filter(x => /30 mA/.test(x.text)).map(x => x.text).join(' | ');
  });
  check('rozvaděč: vývod zásuvek za RCBO 30 mA pod chráničem 100 mA — žádná hláška o 30 mA', dbo30 === '', dbo30);

  check('bez chyb na stránce', !chyby.length, chyby.join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
