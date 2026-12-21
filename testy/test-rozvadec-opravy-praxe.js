// Opravy z praxe (rozvaděče RD5–RD10, PSC s montážní deskou, import DXF) — 2026-12-11:
// 1) PSC: „Použít" skříň z knihovny u jediného výchozího / prázdného pole se zeptá Vyměnit / Přidat, výměna drží přístroje i řady;
// 2) PSC jen s montážní deskou: modulový přístroj založí DIN segment (ručně i po výměně za skříň z importu DXF);
// 3) přívod zdola: DXF „Přívod / vývody: zdola / shora" = zespodu; „zdola" ze souboru = zespodu; cesta formulářem drží zespodu;
// 4) protokol oteplovací zkoušky: řádky obvodů jsou vývody (FA2 → zásuvka → UPS → FA3 = FA2 i FA3), staré proudy zůstanou v datech;
// 5) DXF: „VENT" / „VENTILÁTOR" s typem → Větrání, „VEN" bez typu ne; „možná: NSYCCOTHO" jen nabídka; „6", „+12V"… nejsou typ;
// 6) „Ověřeno technikem na místě (štítek)" — bez hvězdičky, poznámka v PDF, knihovna beze změny;
// 7) nápovědy PSC; 8) prohlášení bod 7 jeden text; 9) Ověření návrhu: nápověda, „netýká se" s poznámkou, kontrola před PDF;
// 10) přepnutí záložky knihovny nemění polohu stránky; 11) starý rozvaděč (DBO i PSC) beze změny dat i PDF proti STARA_PORT.
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const DXF = fs.readFileSync(path.join(__dirname, 'vstupy', 'dxf-opravy-praxe.dxf')).toString('base64');

const pripravit = async (ctx, port) => {
  const p = await ctx.newPage(); p.on('pageerror', e => res.push('❌ chyba stránky ' + port + ' — ' + e.message));
  p.__dialogy = []; p.on('dialog', d => { p.__dialogy.push(d.message()); d.accept(); });
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1200);
  await p.evaluate(() => {
    STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', firma: 'Vymyšlená elektro s.r.o.', ulice: 'Polní 1', psc: '697 01', mesto: 'Kyjov', ico: '12345679' });
    window.dk = (s, v) => { const e = dokForm().querySelector(s); if (e.type === 'checkbox') e.checked = v; else e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    window.cist = () => DOK_TYPY.rozv.cist(dokForm());
    window.W = ms => new Promise(r => setTimeout(r, ms));
  });
  return p;
};
const knihovna = () => {
  DOK.rozvKnihovna = (DOK.rozvKnihovna || []).concat([
    rozvPolozkaNorm({ id: 'u-t-th', kat: 'TH', nazev: 'Termostat (test)', vyrobce: 'Výrobce A', typ: 'NSYCCOTHO', obj: 'NSYCCOTHO', rozsah: '0–60', zdroj: 'import' }, 'pristroj'),
    rozvPolozkaNorm({ id: 'u-t-ve', kat: 'VE', nazev: 'Ventilátor (test)', vyrobce: 'Výrobce A', typ: 'NSYCVF38M230PF', obj: 'NSYCVF38M230PF', prutok: 38, prutokVystup: 25, prikon: 25, ip: 'IP54', zdroj: 'import' }, 'pristroj'),
    rozvPolozkaNorm({ id: 'u-t-ve2', kat: 'VE', nazev: 'Ventilátor (test)', vyrobce: 'Výrobce A', typ: 'NSYCVF85M230PF', obj: 'NSYCVF85M230PF', prutok: 85, zdroj: 'import' }, 'pristroj'),
    Object.assign(rozvValidovat({ druh: 'skrin', nazev: 'Skříň s deskou (test)', vyrobce: 'Výrobce A', typ: 'SKD-1', typSkrine: 'prumyslova', montazniDeska: '554x730' }).polozka, { id: 'u-t-skd' })
  ]);
  rozvKnihovnaZmenena();
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await pripravit(ctx, PORT);
  await p.evaluate(async (fn) => { await dokNacist(); eval('(' + fn + ')')(); }, knihovna.toString());

  // ── 5) náhled importu DXF ──
  const n5 = await p.evaluate(async (b64) => {
    await dokOtevritSeznam('psc'); await W(300);
    rozvDxfSoubor(new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], 'opravy.dxf')); await W(1000);
    const R = __rzDxf.radky.map(r => ({ ozn: r.ozn, kat: r.q.kat, typ: r.typText, stav: r.stav, volba: r.volba, mozna: r.mozna ? r.mozna.id : '' }));
    const mz = [...document.querySelectorAll('#modal-rz-dxf .rzd-mozna')].map(x => x.textContent);
    return { R, mz };
  }, DXF);
  const ve = n5.R.filter(r => r.kat === 'VE'), th = n5.R.find(r => r.kat === 'TH'), gu = n5.R.filter(r => /GU/.test(r.ozn));
  check('5a) „VENT" a „VENTILÁTOR" s typem = ventilátor do Větrání (přesná shoda typu), „VEN" bez typu se nebere',
    ve.length === 2 && ve.map(r => r.typ).join() === 'NSYCVF38M230PF,NSYCVF85M230PF' && ve.every(r => r.stav === 'zelena'), JSON.stringify(ve));
  check('5b) NSYCOTHO: nabídka „možná: NSYCCOTHO", program ji sám nevybral', th && th.mozna === 'u-t-th' && th.volba !== 'u-t-th' && n5.mz.some(t => /možná: NSYCCOTHO/.test(t)), JSON.stringify(th) + ' ' + n5.mz);
  check('5c) „+12V", „6", „24V", „230V" nejsou typ přístroje', gu.length === 2 && gu.every(r => r.typ === ''), JSON.stringify(gu));
  const funkce = await p.evaluate(() => ({ a: dxfNeniTyp('6'), b: dxfNeniTyp('+12V'), c: dxfNeniTyp('24 V DC'), d: dxfNeniTyp('230V'), e: dxfNeniTyp('NSYCCOTHO'), f: dxfNeniTyp('DR-120-12'),
    s1: dxfSmerZTextu('zdola / shora'), s2: dxfSmerZTextu('shora / zdola'), s3: dxfSmerZTextu('Přívod zespodu'), s4: dxfSmerZTextu('nic') }));
  check('5c / 3) rozpoznání textu: čísla a napětí nejsou typ, katalogová čísla ano; směr podle prvního slova', funkce.a && funkce.b && funkce.c && funkce.d && !funkce.e && !funkce.f &&
    funkce.s1 === 'zespodu' && funkce.s2 === 'shora' && funkce.s3 === 'zespodu' && funkce.s4 === '', JSON.stringify(funkce));
  const n5b = await p.evaluate(async () => {
    document.querySelector('#modal-rz-dxf [data-action="tdRDxfMozna"]').click(); await W(200);
    const r = __rzDxf.radky.find(r => r.q.kat === 'TH');
    await TD_AKCE.tdRDxfOk(); await W(800);
    const d = cist(); return { volba: r.volba, stav: r.stav, smer: d.privodSmer, ot: d.otepleni || {}, rady: rfVse(d.rady).map(x => x.ozn).join(','), uid: __dokOtevreny.uid };
  });
  check('5b) po klepnutí na „možná" se vybere NSYCCOTHO a termostat jde do Větrání', n5b.volba === 'u-t-th' && /NSYCCOTHO/.test(n5b.ot.termostat || ''), JSON.stringify(n5b.ot));
  check('5a) ventilátor z popisku VENT vyplní Větrání (ventilátor, průtok s mřížkou), do řady nejde', n5b.ot.vetrani === 'ventilator' && /NSYCVF38M230PF/.test(n5b.ot.ventilator || '') && n5b.ot.prutok === '25' && !/VENT|TH/.test(n5b.rady), n5b.rady);
  check('3) DXF „Přívod / vývody: zdola / shora" → přívod zespodu', n5b.smer === 'zespodu', n5b.smer);

  // ── 1) + 2) výměna výchozího pole za skříň s montážní deskou ──
  const n1 = await p.evaluate(async () => {
    const pred = JSON.stringify(__rz.rady.map(r => r.prvky.map(x => x.uid)));
    const pocet = rfVse(__rz.rady).length;
    rozvSkrinNastavit(rozvKnihPolozka('u-t-skd')); await W(200);
    const m = document.getElementById('modal-psc-vymena'), open = m && m.classList.contains('open'), text = m ? m.innerText : '';
    const ok = document.activeElement && document.activeElement.id === 'psc-vym-ok';
    TD_AKCE.tdPscVymenit(); await W(300);
    const pl = __rz.skrin.pole, din = pl[0].dily[0], dsk = pl[0].dily[1], geo = pscGeo(__rz);
    const r = { open, text, ok, poli: pl.length, dily: pl[0].dily.map(q => q.druh).join(), knih: pl[0].knih, uzit: pl[0].uzitnaSirka + 'x' + pl[0].uzitnaVyska,
      vyskaOk: din.naDesce === true && dsk.vyska === 730, pocet: rfVse(__rz.rady).length, pocetPred: pocet, dinRada: __rz.rady[0].prvky.length, mod: din.modulu,
      preplneno: rozvPreplnene(__rz).length, vsePred: pred };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); await W(300);
    r.zpet = __rz.skrin.pole.length === 1 && __rz.skrin.pole[0].dily.length === 1 && __rz.skrin.pole[0].dily[0].druh === 'din' && JSON.stringify(__rz.rady.map(r => r.prvky.map(x => x.uid))) === pred;
    rozvSkrinNastavit(rozvKnihPolozka('u-t-skd')); await W(200); TD_AKCE.tdPscPridatPole(); await W(300);
    r.pridano = __rz.skrin.pole.length;
    rozvSkrinNastavit(rozvKnihPolozka('v-pole-600')); await W(200);
    r.dotaz2 = document.getElementById('modal-psc-vymena').classList.contains('open'); r.poli3 = __rz.skrin.pole.length;
    return r;
  });
  check('1) jediné výchozí pole z DXF: „Použít" se zeptá, výchozí tlačítko = Vyměnit skříň', n1.open && /Vyměnit ho za/.test(n1.text) && n1.ok, n1.text.slice(0, 120));
  check('1) výměna: jedno pole ze skříně (užitná plocha 554×730), přístroje i řada zůstaly', n1.poli === 1 && n1.knih === 'u-t-skd' && n1.uzit === '554x730' && n1.pocet === n1.pocetPred && n1.dinRada === n1.pocetPred, JSON.stringify(n1));
  check('2) skříň jen s deskou dostala DIN lištu na desce (od 2026-12-15 deska se nezkracuje), nic přeplněné', n1.dily === 'din,deska' && n1.vyskaOk && n1.mod > 0 && n1.preplneno === 0, n1.dily + ' mod ' + n1.mod);
  check('1) výměna jde vzít zpět (Ctrl+Z) — původní pole a řady', n1.zpet);
  check('1) „Přidat jako další pole" přidá druhé pole; u dvou polí se už neptá', n1.pridano === 2 && !n1.dotaz2 && n1.poli3 === 3, JSON.stringify([n1.pridano, n1.dotaz2, n1.poli3]));

  const n2 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('u-t-skd'), true); await W(200);
    const pred = __rz.skrin.pole[0].dily.map(q => q.druh).join();
    const x = rozvVlozit('v-fa-1-B16'); await W(200);
    const geo = pscGeo(__rz), g = geo.rady.find(q => __rz.rady[q.i].prvky.indexOf(x) !== -1);
    const qf = rozvKnihovnaVse().find(it => it.kat === 'QF'), y = qf ? rozvVlozit(qf.id) : null;
    const g2 = y ? pscGeo(__rz).rady.find(q => __rz.rady[q.i].prvky.indexOf(y) !== -1) : null;
    return { pred, po: __rz.skrin.pole[0].dily.map(q => q.druh).join(), vDin: g && !g.deska, qfNaDesce: !g2 || g2.deska, dinu: __rz.skrin.pole[0].dily.filter(q => q.druh === 'din').length, nula: /0 \/ 0/.test(document.getElementById('rz-pohled').textContent) };
  });
  check('2) PSC s deskou z knihovny: jistič založí DIN segment a sedne do něj (ne „0 / 0 modulů")', n2.pred === 'deska' && n2.po === 'din,deska' && n2.vDin && !n2.nula, JSON.stringify(n2));
  check('2) výkonový jistič (rozměry v mm) jde na desku, druhý DIN segment nevznikne', n2.qfNaDesce && n2.dinu === 1, JSON.stringify(n2));
  const n1b = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('v-pole-600'), true); rozvVlozit('v-fa-1-B16'); await W(200);
    rozvSkrinNastavit(rozvKnihPolozka('u-t-skd')); await W(200);
    return { dotaz: document.getElementById('modal-psc-vymena').classList.contains('open'), poli: __rz.skrin.pole.length };
  });
  check('1) pole z knihovny s přístroji (vlastní volba technika) se nevyměňuje bez ptaní — přidá se další', !n1b.dotaz && n1b.poli === 2, JSON.stringify(n1b));

  // ── 3) přívod zespodu přes formulář a hodnota „zdola" ze souboru ──
  const n3 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('rozv'); dk('[data-dk="oznaceni"]', 'RD5'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-2x12-n'));
    rozvVlozit('v-qm-1-40', 0, 0); rozvVlozit('v-fa-1-B16', 0, 1);
    dk('[data-dk="privodSmer"]', 'zespodu'); await dokUlozitZmeny(); const uid = __dokOtevreny.uid;
    await dokOtevritSeznam('rozv'); await W(200); await dokOtevrit(uid); await W(300);
    const log = [rozvHlavicka('privodSmer')];
    for (const z of ['sch', 'dok', 'navrh']) { rozvZalozkaNastavit(z); await W(250); log.push(rozvHlavicka('privodSmer')); }
    rozvPosun(__rz.rady[0].prvky[1].uid, 'p'); await W(200); log.push(rozvHlavicka('privodSmer'));
    await dokUlozitZmeny(); await dokNacist(); log.push(dokNajit(uid).data.privodSmer);
    // „zdola" v uloženém souboru
    const doc = dokNajit(uid); doc.data.privodSmer = 'zdola'; await dokZapsat(); const pred = JSON.stringify(dokNajit(uid).data);
    await dokOtevritSeznam('rozv'); await W(200); await dokOtevrit(uid); await W(300);
    const vyb = rozvHlavicka('privodSmer'), svg = /Přívod zespodu/.test(document.getElementById('rz-pohled').innerHTML);
    rozvZalozkaNastavit('dok'); await W(200); rozvZalozkaNastavit('navrh'); await W(200);
    await dokUlozitZmeny(); await dokNacist();
    return { log, vyb, svg, beze: JSON.stringify(dokNajit(uid).data) === pred, neul: dokNeulozeno() };
  });
  check('3) zespodu → uložit → zavřít → otevřít → záložky → posun přístroje → uložit: pořád zespodu', n3.log.every(v => v === 'zespodu'), n3.log.join(','));
  check('3) „zdola" ze souboru: výběr ukáže zespodu, vývodka kreslená zespodu', n3.vyb === 'zespodu' && n3.svg, n3.vyb);
  check('3) otevření dokumentu se „zdola" data nemění (bajtově) a není neuložené', n3.beze && !n3.neul);

  // ── 4) protokol oteplovací zkoušky: řádky obvodů ──
  const n4 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('rozv'); dk('[data-dk="oznaceni"]', 'RD7'); dk('[data-dk="soustava"]', '1NPE ~230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-2x12-n'));
    const fiId = rozvKnihovnaVse().find(x => x.kat === 'FI' && x.poly === '2' && +x.In === 40).id;
    const V = (kid, r, o) => Object.assign(rozvVlozit(kid, r, __rz.rady[r].prvky.length), o || {});
    const N = (x, z) => { x.nadr = z.uid; x.nadrRucne = true; };
    V('v-qm-1-40', 0);
    const fa1 = V('v-fa-1-B16', 0, { vyvod: 'Zásuvky v rozvaděči' }); const xs1 = V('v-xs-16', 0); N(xs1, fa1);
    const fa2 = V('v-fa-1-B16', 0, { vyvod: 'UPS' }); const z1 = V('v-xs-16', 0); N(z1, fa2);
    const ups = V('v-zd-24-30', 0); ups.p.kat = 'UP'; ups.p.nazev = 'UPS 1000 VA'; N(ups, z1);
    const fa3 = V('v-fa-1-B10', 1, { vyvod: 'Server za UPS' }); N(fa3, ups);
    const fi = V(fiId, 1); const fa4 = V('v-fa-1-B10', 1, { vyvod: 'Světla' }); N(fa4, fi);
    __rz.vyber = null; rozvPohledVykreslit(); dokZmena(); await dokUlozitOtevreny();
    const o = window.__dokOtevreny; o.data = cist();
    o.data.otepleni = Object.assign({}, o.data.otepleni, { vetrani: 'ventilator', ventilator: 'Vent 25', prutok: '25' });
    o.data.otZk = { obvody: {} }; o.data.otZk.obvody[xs1.uid] = { i: '7,5' }; o.data.otZk.obvody[ups.uid] = { i: '2' }; o.data.otZk.obvody[fa2.uid] = { i: '3' };
    dokFormVykreslit(); await dokUlozitOtevreny(); await dokNacist(); const pred = JSON.stringify(dokNajit(o.uid).data.otZk);
    rozvZalozkaNastavit('dok'); await W(300);
    const rows = [...dokForm().querySelectorAll('.otz-ob')].map(r => r.querySelector('b') ? r.querySelector('b').textContent : r.textContent.split(' ')[0]);
    const zar = [...dokForm().querySelectorAll('.otz-zr')].map(r => r.textContent);
    const ob = cist().otZk.obvody;
    dk('[data-dk="otZk.doba"]', '6 h'); await dokUlozitZmeny(); await dokNacist();
    const po = dokNajit(o.uid).data.otZk.obvody;
    const pdf = DOK_TYPY.rozv.pdf(Object.assign(cist(), { dokVyber: { otZk: true } })).map(q => q.html || q.cela || '').join('');
    return { rows, zar: zar.join(' | '), ob, po, xs1: xs1.uid, ups: ups.uid, fa2: fa2.uid, pred, pdfFa3: /-FA3/.test(pdf) };
  });
  check('4) řádky Zatížení obvodů = vývody FA1, FA2, FA3, FA4 (chránič s jističi ne, zásuvky a UPS ne)', n4.rows.join(',') === '-FA1,-FA2,-FA3,-FA4', n4.rows.join(','));
  check('4) UPS zůstala ve „vnitřní zařízení se ztrátami"', /UPS 1000 VA/.test(n4.zar), n4.zar.slice(0, 120));
  check('4) staré zkušební proudy u zásuvky a UPS (už nejsou řádky) z dat nezmizely ani po uložení změny',
    n4.ob[n4.xs1] && n4.ob[n4.xs1].i === '7,5' && n4.po[n4.ups] && n4.po[n4.ups].i === '2' && n4.po[n4.fa2].i === '3', JSON.stringify(n4.po));

  // ── 6) ověřeno na místě ──
  const knihPred = await p.evaluate(() => JSON.stringify(DOK.rozvKnihovna));
  await p.evaluate(async () => { rozvZalozkaNastavit('navrh'); await W(200); __rz.vyber = __rz.rady[0].prvky[1].uid; rozvVlastnostiVykreslit(); });
  await p.locator('#rz-vlastnosti [data-rp2="overenoMisto"]').click(); await w(300);
  await p.evaluate(() => { __rz.vyber = null; rozvVlastnostiVykreslit(); });
  await p.locator('#rz-vlastnosti [data-rz-overeno="skrin"]').click(); await w(300);
  const n6 = await p.evaluate(async () => {
    const d = cist(), h = DOK_TYPY.rozv.pdf(d).map(q => q.html || '').join('');
    const r1 = (/<tr><td class="c">-FA1<\/td>.*?<\/tr>/.exec(h) || [''])[0], r2 = (/<tr><td class="c">-FA2<\/td>.*?<\/tr>/.exec(h) || [''])[0];
    return { x: d.rady[0].prvky[1].overenoMisto, p: 'overenoMisto' in d.rady[0].prvky[1].p, sk: d.skrin.overenoMisto, r1, r2,
      skText: (/Skříň<\/td><td>([^<]*)/.exec(h) || [])[1] || '', pozn: /\* Údaje přístroje nejsou ověřené/.test(h) };
  });
  check('6) zatržítko u přístroje zapíše overenoMisto do rozvaděče (ne do kopie knihovny)', n6.x === true && !n6.p);
  check('6) PDF: ověřený přístroj bez hvězdičky a s „údaje ověřeny na místě", ostatní dál s *', !/ \*/.test(n6.r1) && /údaje ověřeny na místě/.test(n6.r1) && / \*/.test(n6.r2) && n6.pozn, n6.r1.replace(/<[^>]+>/g, ' '));
  check('6) skříň ověřená na místě: v PDF „údaje ověřeny na místě"', n6.sk === true && /údaje ověřeny na místě/.test(n6.skText), n6.skText);
  check('6) knihovna se nezměnila', knihPred === await p.evaluate(() => JSON.stringify(DOK.rozvKnihovna)));

  // ── 7), 9), 8) PSC dokumenty ──
  const n7 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('v-pole-600'), true); rozvVlozit('v-fa-1-B16'); await W(200);
    const hl = document.querySelector('.rz-hlavicka').textContent;
    rozvZalozkaNastavit('dok'); await W(300); const f = dokForm();
    const tech = f.querySelector('[data-oddil="tech"]').textContent, ov = f.querySelector('[data-oddil="overeni"]');
    const ovText = ov.innerText, prvni = ov.querySelector('.dok-sprava-obsah').firstElementChild;
    const sel = ov.querySelector('[data-dk="ov.z.ko11_9"]'), volby = [...sel.options].map(o => o.value);
    return { hl, tech, ovPrvni: prvni.className + '|' + prvni.textContent, varov: f.querySelector('#rz-ov-jenz').textContent, volby, uid: __dokOtevreny.uid };
  });
  check('7) hlavička PSC: nápovědy u formy (forma 1 = bez přepážek) a Ipk / Icw', /Forma 1 = bez vnitřních přepážek/.test(n7.hl) && /Ipk \/ Icw vyhlašuje/.test(n7.hl));
  check('7) technické údaje PSC: nápovědy Icc, EMC (A / B), znečištění (průmysl 3), kategorie přepětí, připojení F / D / W',
    /s určeným jisticím přístrojem před sebou/.test(n7.tech) && /A = průmyslová síť/.test(n7.tech) && /B = veřejná síť/.test(n7.tech) && /Průmyslové prostředí obvykle 3/.test(n7.tech) &&
    /II = spotřebiče, III = pevná instalace/.test(n7.tech) && /F = pevné, D = odnímatelné, W = vyjímatelné/.test(n7.tech));
  check('9) Ověření návrhu: nahoře nápověda „Stavíte-li bez ověřeného systému výrobce…"', /psc-ov-nap/.test(n7.ovPrvni) &&
    /Stavíte-li bez ověřeného systému výrobce, jste výrobce návrhu – tabulku vyplňujete sami \(Z zkouška, S srovnání\/odvození, H posouzení\)\./.test(n7.ovPrvni), n7.ovPrvni.slice(0, 100));
  check('9) volba „netýká se" ve Způsobu ověření i u řádku jen se zkouškou', n7.volby.indexOf('netyka') !== -1, n7.volby.join(','));
  check('9) varování u řádků jen se zkouškou (výdržné napětí průmyslového kmitočtu)', /Výdržné napětí průmyslového kmitočtu/.test(n7.varov), n7.varov.slice(0, 80));
  // kontrola před PDF: dotaz při chybějící zkoušce
  p.__dialogy.length = 0;
  await p.evaluate(async () => { await TD_AKCE.tdRDokPdf(); await W(400); });
  const dotaz = p.__dialogy.find(m => /Přesto vygenerovat PDF s prohlášením o shodě/.test(m)) || '';
  check('9) kontrola před PDF prohlášení o shodě: chybějící zkouška = dotaz', /Výdržné napětí průmyslového kmitočtu/.test(dotaz), dotaz.slice(0, 80));
  const n9 = await p.evaluate(async (uid) => {
    if (document.getElementById('screen-dok-pdf').classList.contains('active')) { await dokOtevrit(uid); await W(300); }
    rozvZalozkaNastavit('dok'); await W(200);
    const jenZ = pscOvJenZ(cist()).map(q => q.k);
    jenZ.forEach((k, i) => dk('[data-dk="ov.z.' + k + '"]', i === 0 ? 'netyka' : 'zkouska'));
    await W(100);
    const bez = document.getElementById('rz-ov-jenz').textContent;
    dk('[data-dk="ov.p.' + jenZ[0] + '"]', 'kovová skříň'); await W(100);
    const d = cist(), s = pscOvJenZText(d);
    const pdf = pscPdfOvereni(d, rozvDokEff(d)).map(q => q.html || '').join('');
    return { bez, s, pdf: /netýká se – kovová skříň/.test(pdf), k: jenZ[0] };
  }, n7.uid);
  check('9) „netýká se" bez poznámky = varování, s poznámkou se nepočítá jako chybějící zkouška', /chybí poznámka proč/.test(n9.bez) && n9.s === '', n9.bez.slice(0, 90) + ' / ' + n9.s);
  check('9) PDF ověření návrhu: „netýká se – kovová skříň"', n9.pdf);
  p.__dialogy.length = 0;
  await p.evaluate(async () => { await TD_AKCE.tdRDokPdf(); await W(400); });
  check('9) vše vyplněno: PDF bez dotazu', !p.__dialogy.some(m => /Přesto vygenerovat/.test(m)), p.__dialogy.join('|').slice(0, 80));
  const n8 = await p.evaluate(async (uid) => {
    if (document.getElementById('screen-dok-pdf').classList.contains('active')) { await dokOtevrit(uid); await W(300); }
    const bod7 = d => { const h = rozvPdfProhlaseni(d, rozvDokEff(d), STORE.technik).map(q => q.html || '').join(''); return h; };
    const d = cist(); d.prohl = Object.assign({}, d.prohl, { overeni: 'vlastní ověření – protokol OV-1' }); d.dokVyber = Object.assign({}, d.dokVyber, { overeni: true });
    const a = bod7(d); const d2 = JSON.parse(JSON.stringify(d)); d2.ov = Object.assign({}, d2.ov, { dokNazev: 'Protokol systému X' }); const c = bod7(d2);
    return { vlastni: /vlastní ověření – protokol OV-1/.test(a), sys1: /systém výrobce/.test(a), sys2: /systém výrobce/.test(c) && /vlastní ověření/.test(c) };
  }, n7.uid);
  check('8) prohlášení bod 7: vlastní ověření návrhu = jen jeden text (bez „systém výrobce – příloha")', n8.vlastni && !n8.sys1, JSON.stringify(n8));
  check('8) s dokumentací systému výrobce zůstávají oba texty jako dřív', n8.sys2);

  // ── 10) přepnutí záložky knihovny nemění polohu stránky ──
  const n10 = await p.evaluate(async (uid) => {
    if (!document.getElementById('screen-dok-form').classList.contains('active')) { await dokOtevrit(uid); await W(300); }
    rozvZalozkaNastavit('navrh'); await W(300); document.querySelector('.rz-hlavicka').open = true; await W(100);
    window.scrollTo(0, 600); await W(100); const y0 = window.scrollY, ys = [];
    for (const i of [1, 0, 1]) { [...document.querySelectorAll('[data-action="tdRTab"]')].filter(x => x.offsetParent)[i].click(); await W(300); ys.push(window.scrollY); }
    return { y0, ys, tab: __rzF.tab };
  }, n7.uid);
  check('10) rozbalená hlavička + klik na záložku knihovny (Pole a skříně / Přístroje): stránka zůstane na místě', n10.y0 === 600 && n10.ys.every(y => y === 600), JSON.stringify(n10));

  // ── 11) starý rozvaděč beze změny (data i PDF) proti předchozí verzi ──
  const ps = await pripravit(ctx, STARA);
  try {
    const stare = await ps.evaluate(async (fns) => {
      await dokNacist(); await dokNovy('rozv'); dk('[data-dk="oznaceni"]', 'RH1'); dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
      rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + fns[0] + ')')(); dk('[data-dk="privodSmer"]', 'zespodu');
      await dokUlozitZmeny(); const a = DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid);
      await eval('(' + fns[1] + ')')(); await dokUlozitZmeny(); const c = DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid);
      const pdf = d => DOK_TYPY.rozv.pdf(d).map(q => q.html || q.cela || '').join('');
      return [{ doc: a, pdf: pdf(a.data) }, { doc: c, pdf: pdf(c.data) }];
    }, [require('./rozvadec-byt.js').toString(), require('./rozvadec-psc-hala.js').toString()]);
    for (const s of stare) {
      const r = await p.evaluate(async (doc) => {
        await dokUlozitZmeny(); await dokNacist(); DOK.dokumenty = [doc].concat(DOK.dokumenty.filter(x => x.uid !== doc.uid)); await dokZapsat();
        const pred = JSON.stringify(dokNajit(doc.uid).data);
        await dokOtevrit(doc.uid); await W(400);
        for (const z of ['sch', 'dok', 'navrh']) { rozvZalozkaNastavit(z); await W(250); }
        __rz.vyber = __rz.rady.find(r => r.prvky.length).prvky[0].uid; rozvVlastnostiVykreslit(); __rz.vyber = null; rozvVlastnostiVykreslit();
        const neul = dokNeulozeno(); await dokUlozitZmeny(); await dokNacist();
        const po = JSON.stringify(dokNajit(doc.uid).data);
        return { stejna: pred === po, neul, pdf: DOK_TYPY.rozv.pdf(dokNajit(doc.uid).data).map(q => q.html || q.cela || '').join('') };
      }, s.doc);
      const nazev = s.doc.typ === 'psc' ? 'PSC hala' : 'DBO byt 3+1';
      check('11) starý rozvaděč ' + nazev + ': otevření, záložky a výběr přístroje — data bajtově stejná, nic neuloženo', r.stejna && !r.neul);
      check('11) starý rozvaděč ' + nazev + ': PDF dokumentace znak po znaku jako předchozí verze', require('./bez-n')(r.pdf) === require('./bez-n')(s.pdf), r.pdf.length + ' / ' + s.pdf.length);
    }
  } catch (e) { check('předchozí verze na ' + STARA, false, e.message); }
  await ps.close();

  await b.close();
  console.log(res.join('\n'));
  console.log('\n' + res.filter(r => r.startsWith('✅')).length + ' ✅ / ' + res.filter(r => r.startsWith('❌')).length + ' ❌');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
