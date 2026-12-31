// Protokol oteplovací zkoušky a záložní zdroj (UPS) u rozvaděče (2026-12-07):
// 1) DBO s ventilátorem: oddíl, zaškrtávátko a tisk se nabídnou; bez větrání s vyhovujícím výpočtem ne;
// 2) výpočty: průměr okolí, oteplení, přepočet na nejvyšší okolní teplotu, ✓/✗ (mez v K i v °C, i jen při max. okolí);
// 3) náznak zkušebního proudu = vyhlášené Inc × RDF; Zkoušel a Výrobce z profilu jen zobrazené (do dat až při změně),
//    u „Dokumentace pro jiného výrobce" prázdné;
// 4) nabídka „Oteplení ověřeno: zkouškou + protokol" — jen nabídka, ruční zadání nepřepíše;
// 5) PDF: příloha jen zaškrtnutá a vyplněná, samostatný tisk; uložení a znovuotevření bajtově;
// 6) starý rozvaděč beze změny (data i PDF proti předchozí verzi na STARA_PORT);
// 7) UPS automaticky / ano / ne: poznámka v technických údajích a nabídka štítku;
// 8) PSC s jedním polem (ventilátor) a se dvěma poli, zásuvková skříň.
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const blizko = (a, b) => Math.abs(a - b) < 1e-6;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()),
    contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const err = [];
  const p = await ctx.newPage(); p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await w(1200);

  // ── rozvaděč bez větrání (= „starý" rozvaděč) ─────────────────────────
  await p.evaluate(async () => {
    STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', firma: 'Vymyšlená elektro s.r.o.', ulice: 'Polní 1', psc: '697 01', mesto: 'Kyjov', ico: '12345679' });
    STORE.pristroje = [{ nazev: 'Teploměr TM-4 (vymyšlený)', vyrCislo: 'TM-0815', kalibrace: 'KL-221/2026', platnost: '2027-05-31' }];
    window.dk = (s, v) => { const e = dokForm().querySelector(s); if (e.type === 'checkbox') e.checked = v; else e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    window.cist = () => DOK_TYPY.rozv.cist(dokForm());
    window.otevrit = async () => { rozvZalozkaNastavit('dok'); document.querySelectorAll('[data-oddil]').forEach(x => x.open = true); };
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); /* jako starý rozvaděč: omezení na InA (v9.175) vypnuté */ delete ((__dokOtevreny.data || {}).otepleni || {}).omezInA; dk('[data-dk="oznaceni"]', 'RD1'); dk('[data-dk="soustava"]', '1NPE ~230 V TN-S'); dk('[data-dk="misto"]', 'Kyjov, serverovna');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-1x12-n'));
    const INC = window.__INC = [], V = (kid, o, pv) => { const ib = o.ib; delete o.ib; const x = Object.assign(rozvVlozit(kid, 0, __rz.rady[0].prvky.length), o); x.p.pv = pv; if (ib) INC.push([x.uid, ib]); return x; };   // 2026-12-18: Inc deklarované ručně (Ib už Inc neurčuje)
    V('v-qm-1-40', {}, 1.5); V('v-fa-1-B16', { faze: 'L1', ib: '12', vyvod: 'Zásuvky' }, 2.2); V('v-fa-1-B16', { faze: 'L2', ib: '10', vyvod: 'Kuchyň' }, 2.2);
    __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena(); await dokUlozitOtevreny();
    await otevrit();
    dk('[data-dk="otepleni.pevne"]', '5'); dk('[data-dk="otepleni.penc"]', '40'); dk('[data-dk="otepleni.tmax"]', '55'); dk('[data-dk="otepleni.vodice125"]', true);
    window.__INC.forEach(([u, v]) => { const i = dokForm().querySelector('.rot-inc[data-uid="' + u + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); });
    dokZmena(); await dokUlozitOtevreny(); window.__uid = __dokOtevreny.uid;
  });
  await w(300);

  // 6) starý rozvaděč beze změny
  const st = await p.evaluate(async () => {
    await dokNacist(); const pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid));
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(__uid); await new Promise(r => setTimeout(r, 300)); await otevrit();
    await dokUlozitOtevreny(); await dokNacist(); const po = JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid));
    const d = cist(), v = rozvOteplVypocet(d), f = dokForm();
    return { pred, po, d, stav: v.stav, oddil: f.querySelector('[data-oddil="otzk"]').hidden, zatrh: f.querySelector('[data-dk="dokVyber.otZk"]').closest('.otz-nabizet').hidden,
      tisk: f.querySelector('[data-action="tdROtzTisk"]').hidden, ups: f.querySelector('[data-action="tdROtzUpsStitek"]').hidden, klice: /otZk|zalozniZdroj/.test(po) };
  });
  check('starý rozvaděč: otevření, Dokumenty a uložení beze změny dat (bajtově), žádný klíč otZk / zalozniZdroj', st.pred === st.po && !st.klice);
  check('výpočet vyhovuje, bez větrání: protokol se nenabízí (oddíl, zaškrtávátko, tisk schované), štítek UPS ne', st.stav === 'vyhovuje' && st.oddil && st.zatrh && st.tisk && st.ups, st.stav);
  const nove = await p.evaluate(d => DOK_TYPY.rozv.pdf(d).map(q => q.html || q.cela || '').join(''), st.d);
  const ps = await ctx.newPage(); ps.on('dialog', d => d.accept());
  try {
    await ps.goto('http://127.0.0.1:' + STARA + '/index.html'); await w(1200);
    const stara = await ps.evaluate(d => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', firma: 'Vymyšlená elektro s.r.o.', ulice: 'Polní 1', psc: '697 01', mesto: 'Kyjov', ico: '12345679' }); return DOK_TYPY.rozv.pdf(d).map(q => q.html || q.cela || '').join(''); }, st.d);
    check('starý rozvaděč: celé PDF dokumentace znak po znaku jako předchozí verze', require('./bez-kov')(require('./bez-rpnc')(require('./bez-otepl-pi')(stara))) === require('./bez-kov')(require('./bez-rpnc')(require('./bez-otepl-pi')(nove))), stara.length + ' / ' + nove.length);
  } catch (e) { check('předchozí verze na ' + STARA, false, e.message); }
  await ps.close();

  // 1) ventilátor → protokol se nabídne
  await p.evaluate(() => { dk('[data-dk="otepleni.vetrani"]', 'ventilator'); dk('[data-dk="otepleni.ventilator"]', 'VF-120 (vymyšlený)'); dk('[data-dk="otepleni.prutok"]', '20'); dk('[data-dk="otepleni.termostat"]', 'TS-1, 35 °C'); });
  await w(200);
  const n1 = await p.evaluate(() => { const f = dokForm(), d = cist();
    return { stav: rozvOteplVypocet(d).stav, oddil: f.querySelector('[data-oddil="otzk"]').hidden, zatrh: f.querySelector('[data-dk="dokVyber.otZk"]').closest('.otz-nabizet').hidden,
      tisk: f.querySelector('[data-action="tdROtzTisk"]').hidden, vet: f.querySelector('#otz-vetrani').textContent, otz: 'otZk' in d, nab: f.querySelector('#otz-nabidka').hidden }; });
  check('ventilátor: výpočet „nelze", oddíl protokolu, zaškrtávátko i tisk se nabídnou', n1.stav === 'nelze' && !n1.oddil && !n1.zatrh && !n1.tisk, JSON.stringify(n1));
  check('protokol: větrání převzaté z Oteplení (ventilátor, průtok, termostat)', /nucené – ventilátor, VF-120 \(vymyšlený\), průtok 20 m³\/h, termostat TS-1, 35 °C/.test(n1.vet), n1.vet);
  check('prázdný protokol: do dat nic (žádný klíč otZk), nabídka „ověřeno zkouškou" schovaná', !n1.otz && n1.nab);

  // 3) profil: Zkoušel a Výrobce
  const pr = await p.evaluate(() => { const f = dokForm(), z = f.querySelector('[data-dk="otZk.zkousel"]'), v = f.querySelector('[data-dk="otZk.vyrobce"]');
    return { z: z.value, v: v.value, zo: z.getAttribute('data-odv') }; });
  check('Zkoušel předvyplněný jménem z profilu, Výrobce z hlavičky / profilu', pr.z === 'Petr Vymyšlený' && /^Vymyšlená elektro s\.r\.o\., Polní 1, 697 01 Kyjov, IČO 12345679$/.test(pr.v), pr.z + ' | ' + pr.v);
  // placeholder zkušebního proudu = Inc × RDF (RDF podle tabulky: 2 vývody = 0,8)
  await p.evaluate(() => dk('[data-dk="otepleni.rdfRezim"]', 'tabulka')); await w(150);
  const ph = await p.evaluate(() => Array.from(dokForm().querySelectorAll('.otz-ob .otz-ob-i')).map(i => i.placeholder));
  check('náznak zkušebního proudu = vyhlášené Inc × RDF (12 × 0,8 = 9,6; 10 × 0,8 = 8)', ph[0] === '9,6' && ph[1] === '8', ph.join(' / '));
  await p.evaluate(() => dk('[data-dk="otepleni.rdfRezim"]', 'bez')); await w(150);

  // 2) vyplnění a výpočty
  await p.evaluate(() => {
    const f = dokForm();
    dk('[data-dk="otZk.datum"]', '2026-12-07'); dk('[data-dk="otZk.dvere"]', 'zavrene'); dk('[data-dk="otZk.doba"]', '6 h');
    const s = f.querySelector('.otz-pridat'); s.value = '0'; s.dispatchEvent(new Event('change', { bubbles: true }));
    f.querySelectorAll('.otz-ok')[0].value = '24,0'; TD_AKCE.tdOtzOkoliPridat(); f.querySelectorAll('.otz-ok')[1].value = '24,6';
    f.querySelectorAll('.otz-ob')[0].querySelector('.otz-ob-i').value = '12'; f.querySelectorAll('.otz-ob')[0].querySelector('.otz-ob-p').value = 'topidlo';
    const M = [['svorka', '-QM1 svorka L', '48,2', '70', 'C', 'výrobce vypínače', true], ['vzduch', 'nahoře uvnitř', '38,5', '20', 'K', 'nejnižší max. teplota přístrojů', true],
      ['pristroj', 'okolí UPS', '41,0', '40', 'C', 'výrobce UPS', false], ['jine', 'kryt', '50,0', '55', 'C', 'zadal technik', false]];
    M.forEach((m, i) => { if (i) TD_AKCE.tdOtzMistoPridat(); const r = f.querySelectorAll('.otz-misto')[i];
      r.querySelector('.otz-m-druh').value = m[0]; r.querySelector('.otz-m-popis').value = m[1]; r.querySelector('.otz-m-t').value = m[2]; r.querySelector('.otz-m-mez').value = m[3];
      r.querySelector('.otz-m-typ').value = m[4]; r.querySelector('.otz-m-zdroj').value = m[5]; r.querySelector('.otz-m-pr').checked = m[6]; });
    otzPrubehPrekreslit(); TD_AKCE.tdOtzPrubehPridat();
    const R = f.querySelectorAll('.otz-pr-r'); [['0:00', '24,1', '24,3'], ['6:00', '48,2', '38,5']].forEach((v, i) => { const h = R[i].querySelectorAll('input'); h[0].value = v[0]; h[1].value = v[1]; h[2].value = v[2]; });
    f.querySelector('.otz-m-t').dispatchEvent(new Event('input', { bubbles: true }));
  });
  await w(200);
  const vy = await p.evaluate(() => { const f = dokForm(), d = cist(), P = d.otZk;
    const r = Array.from(f.querySelectorAll('.otz-misto')).map(t => [t.querySelector('[data-otz="dt"]').textContent, t.querySelector('[data-otz="tmax"]').textContent, t.querySelector('[data-otz="ok"]').textContent]);
    return { P, avg: otzOkoliPrumer(P), mx: otzMaxOkoli(d, P), r, prumer: f.querySelector('#otz-ok-prumer').textContent, vys: otzVysledek(d), vtxt: f.querySelector('#otz-vysl').textContent,
      M: P.mista.map(m => otzMistoVyp(m, otzOkoliPrumer(P), otzMaxOkoli(d, P))) }; });
  check('průměr okolí (24,0 + 24,6) / 2 = 24,3 °C', blizko(vy.avg, 24.3) && vy.prumer === '24,3 °C', vy.prumer);
  check('nejvyšší okolní teplota pro přepočet = teplota okolí z Oteplení (35 °C, prázdné pole)', vy.mx === 35);
  check('oteplení = T − průměr okolí (48,2 − 24,3 = 23,9 K)', blizko(vy.M[0].dT, 23.9) && vy.r[0][0] === '23,9', vy.r[0][0]);
  check('přepočet na max. okolí = oteplení + 35 (58,9 °C)', blizko(vy.M[0].tMax, 58.9) && vy.r[0][1] === '58,9', vy.r[0][1]);
  check('✓: mez 70 °C (naměřeno i přepočet pod mezí), mez 20 K (oteplení 14,2 K)', vy.M[0].ok === true && vy.M[1].ok === true && vy.r[0][2] === '✓' && vy.r[1][2] === '✓');
  check('✗: mez 40 °C překročená už při zkoušce (41 °C)', vy.M[2].ok === false && vy.M[2].okZk === false && vy.r[2][2] === '✗');
  check('✗ jen při max. okolí: 50 °C ≤ 55 °C při zkoušce, ale 25,7 + 35 = 60,7 °C > 55 °C', vy.M[3].okZk === true && vy.M[3].okMax === false && vy.M[3].ok === false && vy.r[3][1] === '60,7', vy.r[3].join(' / '));
  check('závěr – návrh programu „NEVYHOVUJE"', vy.vys.stav === 'nevyhovuje' && /Návrh programu: NEVYHOVUJE/.test(vy.vtxt), vy.vtxt);
  check('data: měřicí místa, okolí, obvody, průběh, přístroj s platností kalibrace', vy.P.mista.length === 4 && vy.P.okoli.join() === '24,0,24,6' && vy.P.obvody && Object.values(vy.P.obvody)[0].i === '12' &&
    vy.P.prubeh.length === 2 && vy.P.pristroje[0].platnost === '2027-05-31' && vy.P.mista[0].prubeh === true && !('prubeh' in vy.P.mista[2]), JSON.stringify(vy.P).slice(0, 200));
  check('Zkoušel / Výrobce / Číslo / Místo z odvozených hodnot se do dat nezapíší', !('zkousel' in vy.P) && !('vyrobce' in vy.P) && !('cislo' in vy.P) && !('misto' in vy.P), Object.keys(vy.P).join(','));
  // nejvyšší okolní teplota ručně
  await p.evaluate(() => dk('[data-dk="otZk.maxOkoli"]', '40')); await w(150);
  const mx2 = await p.evaluate(() => { const d = cist(), r = dokForm().querySelectorAll('.otz-misto')[0]; return { t: r.querySelector('[data-otz="tmax"]').textContent, poz: !!dokForm().querySelector('.otz-max-pozn') && dokForm().querySelector('.otz-max-pozn').textContent }; });
  check('nejvyšší okolní teplota 40 °C: přepočet 23,9 + 40 = 63,9 °C, nápověda k mezím v °C', mx2.t === '63,9' && /U mezí přístrojů v °C \(např\. UPS\) počítejte s nejvyšší okolní teplotou místa, ne jen s průměrem za 24 h\./.test(mx2.poz), mx2.t);
  await p.evaluate(() => dk('[data-dk="otZk.maxOkoli"]', '')); await w(150);
  // změna Zkoušel → do dat
  await p.evaluate(() => dk('[data-dk="otZk.zkousel"]', 'Jan Jiný')); await w(100);
  const zk = await p.evaluate(() => cist().otZk.zkousel);
  check('Zkoušel přepsaný technikem se uloží', zk === 'Jan Jiný', zk);
  await p.evaluate(() => dk('[data-dk="otZk.zkousel"]', 'Petr Vymyšlený')); await w(100);

  // 4) nabídka „ověřeno zkouškou"
  const nb = await p.evaluate(() => { const f = dokForm(); return { h: f.querySelector('#otz-nabidka').hidden, c: f.querySelector('#otz-nabidka .otz-nab-c').textContent }; });
  check('vyplněný protokol: v Oteplení nabídka „Použít: oteplení ověřeno zkouškou + protokol" s číslem protokolu', !nb.h && /^OZ-/.test(nb.c), nb.c);
  await p.click('#otz-nabidka [data-action="tdOtzOverenoPouzit"]'); await w(200);
  const nb2 = await p.evaluate(() => { const d = cist(), f = dokForm(); return { o: d.otepleni, h: f.querySelector('#otz-nabidka').hidden, pr: rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join(''), c: otzCisloEff(d) }; });
  check('klepnutí: oteplení ověřeno zkouškou + dokument „Protokol oteplovací zkoušky č. …", nabídka zmizí', nb2.o.overeno === 'zkouska' && nb2.o.dokument === 'Protokol oteplovací zkoušky č. ' + nb2.c && nb2.h, JSON.stringify(nb2.o));
  check('prohlášení bod 7: „oteplení ověřeno zkouškou (Protokol oteplovací zkoušky č. …)"', nb2.pr.indexOf('oteplení ověřeno zkouškou (Protokol oteplovací zkoušky č. ' + nb2.c + ')') !== -1);
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.overeno"]', ''); dk('.rot-vet-ov [data-dk="otepleni.dokument"]', 'Ruční dokument X'); }); await w(150);
  const nb3 = await p.evaluate(() => ({ h: dokForm().querySelector('#otz-nabidka').hidden, o: cist().otepleni }));
  check('ručně zadaný dokument: nabídka se neukáže a nic se nepřepíše', nb3.h && nb3.o.dokument === 'Ruční dokument X' && !nb3.o.overeno, JSON.stringify(nb3.o));
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.dokument"]', ''); }); await w(150);

  // 5) PDF
  const pdf = await p.evaluate(() => { const d = cist(); const bez = DOK_TYPY.rozv.pdf(d).map(q => q.html || '').join('');
    d.dokVyber = Object.assign({}, d.dokVyber, { otZk: true }); const s = DOK_TYPY.rozv.pdf(d).map(q => q.html || '').join('');
    const prazdny = dokKopie(d); delete prazdny.otZk.mista; const pp = DOK_TYPY.rozv.pdf(prazdny).map(q => q.html || '').join('');
    return { bez: /Protokol oteplovací zkoušky/.test(bez), s, pp: /Protokol oteplovací zkoušky/.test(pp) }; });
  check('PDF: bez zaškrtnutí protokol nejde, se zaškrtnutím ano, nevyplněný (bez naměřených míst) nejde', !pdf.bez && /Protokol oteplovací zkoušky/.test(pdf.s) && !pdf.pp);
  check('PDF protokolu: hlavička, výrobce a zkoušel z profilu, podmínky, měřicí místa s oteplením a přepočtem, závěr',
    /Zkoušený rozvaděč/.test(pdf.s) && /Vymyšlená elektro s\.r\.o\./.test(pdf.s) && /Petr Vymyšlený/.test(pdf.s) && /průměr 24,3 °C/.test(pdf.s) && /23,9 K/.test(pdf.s) && /58,9 °C/.test(pdf.s) &&
    /60,7 °C/.test(pdf.s) && /NEVYHOVUJE — aspoň jedno měřicí místo/.test(pdf.s) && /Teploměr TM-4/.test(pdf.s) && /31\. 5\. 2027/.test(pdf.s));
  check('PDF protokolu: pomůcka k ventilátoru jen jako informace (není ověření), žádný verdikt bilance', /pomůcka pro výběr ventilátoru \(není ověření\): Potřebný průtok/.test(pdf.s) && !/průtok (ne)?vyhovuje/.test(pdf.s));
  await p.evaluate(() => dk('[data-dk="dokVyber.otZk"]', true)); await w(100);
  await p.evaluate(async () => { await TD_AKCE.tdROtzTisk(); }); await w(900);
  const tisk = await p.evaluate(() => ({ n: document.querySelectorAll('#dok-pdf-pages .a4').length, info: document.getElementById('dok-pdf-info').textContent, txt: document.getElementById('dok-pdf-pages').textContent, nazev: __dokPdf.nazev }));
  check('samostatný tisk: jen protokol, A4 na výšku, název souboru', tisk.n >= 1 && /^Protokol oteplovací zkoušky · \d strany? na výšku/.test(tisk.info) && !/EU PROHLÁŠENÍ/.test(tisk.txt) && /_oteplovaci_zkouska\.pdf$/.test(tisk.nazev), tisk.info + ' ' + tisk.nazev);
  await p.evaluate(() => showScreen('dok-form')); await w(300);
  const ulo = await p.evaluate(async () => { await dokNacist(); const a = JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid));
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(__uid); await new Promise(r => setTimeout(r, 300)); await otevrit();
    await dokUlozitOtevreny(); await dokNacist(); const b2 = JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid)); const dd = JSON.parse(b2).data;
    return { a, b2, ma: !!dd.otZk && dd.dokVyber.otZk === true, n: (dd.otZk.mista || []).length, prubeh: (dd.otZk.prubeh || []).length }; });
  check('tisk protokol uložil; znovuotevření a Dokumenty bajtově beze změny, data drží místa i průběh', ulo.a === ulo.b2 && ulo.ma && ulo.n === 4 && ulo.prubeh === 2, ulo.n + ' / ' + ulo.prubeh);
  // dokumentace pro jiného výrobce: zkoušel a výrobce z profilu ne
  const bp = await p.evaluate(() => { dk('[data-dk="bezProfilu"]', true); const d = cist(); d.vyrobce = {}; return { z: otzZkouselOdv(d), v: otzVyrobceOdv(d) }; });
  check('„Dokumentace pro jiného výrobce": Zkoušel ani Výrobce z profilu se nepředvyplní', bp.z === '' && bp.v === '', JSON.stringify(bp));
  await p.evaluate(() => dk('[data-dk="bezProfilu"]', false));

  // 7) UPS automaticky / ano / ne
  const u = await p.evaluate(async () => {
    const out = {}, f = () => dokForm(), tech = d => rozvPdfTech(d, rozvDokEff(d)).map(q => q.html || '').join('');
    let d = cist(); out.auto0 = otzUps(d); out.tech0 = /napájeno i ze záložního zdroje/.test(tech(d)); out.btn0 = f().querySelector('[data-action="tdROtzUpsStitek"]').hidden;
    dk('[data-dk="zalozniZdroj"]', 'ano'); d = cist(); out.ano = otzUps(d); out.klicAno = d.zalozniZdroj; out.btnAno = f().querySelector('[data-action="tdROtzUpsStitek"]').hidden;
    out.techAno = tech(d); out.pscAno = /napájeno i ze záložního zdroje/.test(pscPdfTech(d, rozvDokEff(d)).map(q => q.html || '').join(''));
    dk('[data-dk="zalozniZdroj"]', ''); const x = __rz.rady[0].prvky[2]; x.p.nazev = 'UPS 1 kVA (vymyšlená)'; dokZmena(); otzUpsObnovit();
    d = cist(); out.auto1 = otzUps(d); out.klicAuto = 'zalozniZdroj' in d; out.btnAuto = f().querySelector('[data-action="tdROtzUpsStitek"]').hidden;
    dk('[data-dk="zalozniZdroj"]', 'ne'); d = cist(); out.ne = otzUps(d); out.klicNe = d.zalozniZdroj; out.techNe = /napájeno i ze záložního zdroje/.test(tech(d)); out.btnNe = f().querySelector('[data-action="tdROtzUpsStitek"]').hidden;
    dk('[data-dk="zalozniZdroj"]', 'ano'); await TD_AKCE.tdROtzUpsStitek(); await new Promise(r => setTimeout(r, 500));
    out.st = document.querySelectorAll('#dok-pdf-pages .otz-ups-st').length; out.stTxt = (document.querySelector('#dok-pdf-pages .otz-ups-st') || {}).textContent || '';
    showScreen('dok-form'); await new Promise(r => setTimeout(r, 200));
    x.p.nazev = 'Zdroj 24 V DC'; dk('[data-dk="zalozniZdroj"]', ''); dokZmena();
    return out;
  });
  check('UPS automaticky bez UPS v rozvaděči: nic (bez poznámky, bez štítku)', !u.auto0 && !u.tech0 && u.btn0);
  check('UPS „ano": poznámka o odpojení v technických údajích (DBO i PSC), nabídka štítku, uloží se „ano"', u.ano && u.klicAno === 'ano' && !u.btnAno &&
    /POZOR – napájeno i ze záložního zdroje \(UPS\)\./.test(u.techAno) && /vypněte přívod i výstup UPS/.test(u.techAno) && u.pscAno);
  check('UPS automaticky podle názvu přístroje „UPS …": nabídka štítku, do dat nic', u.auto1 && !u.klicAuto && !u.btnAuto);
  check('UPS „ne": potlačí poznámku i nabídku štítku i u přístroje „UPS …", uloží se „ne"', !u.ne && u.klicNe === 'ne' && !u.techNe && u.btnNe);
  check('štítek UPS: arch 10 štítků „POZOR – napájeno i ze záložního zdroje (UPS)"', u.st === 10 && /POZOR/.test(u.stTxt) && /napájeno i ze záložního zdroje \(UPS\)/.test(u.stTxt), u.st);

  // 8) PSC jedno pole s ventilátorem, PSC se dvěma poli, zásuvková skříň
  const psc = await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('psc'); rozvSkrinNastavit(rozvKnihPolozka('v-pole-600'));
    const g = pscGeo(__rz).rady, deska = g.find(q => q.deska).i, din = g.find(q => !q.deska).i;
    const qf = rozvVlozit('v-qf-3-250', deska, 0), fa = rozvVlozit('v-fa-3-C32', din, 0);
    rozvZmena('t', () => { qf.p.pv = 30; qf.p.pvCelkem = true; fa.p.pv = 3; __rz.skrin.pole[0].penc = 150; });
    await otevrit();
    const f = dokForm(), out = { pred: f.querySelector('[data-oddil="otzk"]').hidden };
    dk('[data-dk="otepleni.vetrani"]', 'ventilator'); dk('[data-dk="otepleni.prutok"]', '20');
    out.stav = rozvOteplVypocet(cist()).stav; out.po = f.querySelector('[data-oddil="otzk"]').hidden;
    f.querySelectorAll('.otz-ok')[0].value = '22'; const r = f.querySelector('.otz-misto'); r.querySelector('.otz-m-t').value = '60'; r.querySelector('.otz-m-mez').value = '45'; r.querySelector('.otz-m-typ').value = 'K';
    r.querySelector('.otz-m-t').dispatchEvent(new Event('input', { bubbles: true }));
    let d = cist(); out.v = otzVysledek(d).stav; out.ok = r.querySelector('[data-otz="ok"]').textContent; d.dokVyber = Object.assign({}, d.dokVyber, { otZk: true });
    out.pdf = /Protokol oteplovací zkoušky/.test(DOK_TYPY.rozv.pdf(d).map(q => q.html || '').join(''));
    // dvě pole → výpočet nelze, protokol se nabídne
    const d2 = dokKopie(d); d2.skrin.pole.push(dokKopie(d2.skrin.pole[0])); delete d2.otepleni.vetrani; delete d2.otZk; out.dve = otzNabidnout(d2) && rozvOteplVypocet(d2).stav === 'nelze';
    out.dveOddil = /data-oddil="otzk"(?![^>]*hidden)/.test(rozvDokHtml(d2).match(/<details[^>]*data-oddil="otzk"[^>]*>/)[0].replace(/^<details/, '<details '));
    return out;
  });
  check('PSC jedno pole: bez větrání protokol nenabízí, s ventilátorem „nelze" a nabídne', psc.pred && psc.stav === 'nelze' && !psc.po, JSON.stringify({ pred: psc.pred, s: psc.stav, po: psc.po }));
  check('PSC jedno pole: mez 45 K, oteplení 38 K → ✓, PDF příloha', psc.v === 'vyhovuje' && psc.ok === '✓' && psc.pdf, psc.v);
  check('PSC se dvěma poli: výpočet nelze, protokol se nabídne (oddíl vidět)', psc.dve && psc.dveOddil);
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  const zs = await p.evaluate(async () => {
    await __zs(); await otevrit(); const f = dokForm(), out = { pred: f.querySelector('[data-oddil="otzk"]').hidden };
    dk('[data-dk="otepleni.vetrani"]', 'ventilator'); out.po = f.querySelector('[data-oddil="otzk"]').hidden;
    f.querySelectorAll('.otz-ok')[0].value = '25'; const r = f.querySelector('.otz-misto'); r.querySelector('.otz-m-t').value = '52'; r.querySelector('.otz-m-mez').value = '60'; r.querySelector('.otz-m-typ').value = 'C';
    r.querySelector('.otz-m-t').dispatchEvent(new Event('input', { bubbles: true }));
    const d = cist(); out.M = otzMistoVyp(d.otZk.mista[0], otzOkoliPrumer(d.otZk), otzMaxOkoli(d, d.otZk)); d.dokVyber = Object.assign({}, d.dokVyber, { otZk: true });
    out.pdf = /Protokol oteplovací zkoušky/.test(DOK_TYPY.rozv.pdf(d).map(q => q.html || '').join(''));
    return out;
  });
  check('zásuvková skříň: s ventilátorem nabídne protokol', zs.po === false, JSON.stringify({ pred: zs.pred, po: zs.po }));
  check('zásuvková skříň: 52 °C při okolí 25 °C → 27 K, při 35 °C 62 °C > mez 60 °C → ✗, PDF příloha', blizko(zs.M.dT, 27) && blizko(zs.M.tMax, 62) && zs.M.ok === false && zs.pdf, JSON.stringify(zs.M));

  check('bez chyb na stránce', !err.length, err.join(' | '));
  console.log(res.join('\n'));
  const spatne = res.filter(r => r.startsWith('❌')).length;
  console.log('\n' + (res.length - spatne) + ' / ' + res.length + ' OK');
  await b.close();
  process.exit(spatne ? 1 : 0);
})();
