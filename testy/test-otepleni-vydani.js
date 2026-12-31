// v9.173 (prefix ovyd): zámek dokončené zprávy se netýká rozvaděčů; „nechat prázdné" u Penc a ΔT; desetinná čárka;
// záznam vydaného PDF s přílohou oteplení a hláška o jiném výsledku; dotaz před vydáním bez přílohy; věta o vodičích
// na 125 % a mezera nad podpisem v PDF. Rozvaděč a zpráva z předchozí verze (STARA_PORT) bajtově beze změny. Vše vymyšlené.
const { chromium } = require('./pw'); const path = require('path');
const { KOV_VYPLNIT } = require('./predvyplneno');   // v9.185: bez kusového ověření by se vydání ptalo
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (!ok && d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const no = t => String(t).replace(/\s+/g, ' ');

(async () => {
  const br = await chromium.launch();
  const otevri = async port => {
    const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, timezoneId: 'Europe/Prague' });
    await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({ path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} delete window.showSaveFilePicker; });
    const p = await ctx.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1000);
    await p.evaluate(KOV => { window.__T = {
      dk: (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      h: k => dokForm().querySelector('[data-dk="' + k + '"]').value, d: () => DOK_TYPY.rozv.cist(dokForm()), v: () => rozvOteplVypocet(__T.d()),
      vys: () => document.getElementById('rot-vysledek').innerText, dok: () => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; },
      pdf: () => { const d = __T.d(), e = document.createElement('div'); e.innerHTML = rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join(' '); return e.textContent; },
      ul: () => { const u = window.__dokOtevreny.uid; return DOK.dokumenty.find(x => x.uid === u); },
      sk: o => { ['penc', 'pencDt', 'pencZdroj', 'pozn', 'vyrobce', 'typ'].forEach(k => delete __rz.skrin[k]); Object.assign(__rz.skrin, o); dokZmena(); __T.dok(); },
      zaloz: async () => { await dokUlozitZmeny(); await dokNovy('rozv'); __T.dk('oznaceni', 'RP1'); __T.dk('privodIn', '32'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); Object.assign(__rz.skrin, { penc: 45, pozn: 'ΔT = 20 K' });
        rozvVlozit('v-fa-1-B16', 0, 0).p.pv = 2; dokZmena(); __T.dok(); __T.dk('otepleni.pevne', '10'); __T.dk('otepleni.tmax', '55'); (0, eval)(KOV); } }; }, KOV_VYPLNIT);
    return p;
  };
  const p = await otevri(PORT);

  // ── 1. zámek dokončené zprávy × rozvaděč ──────────────────────────────
  const ro = await p.evaluate(async () => {
    const o = {}; aktTyp = 'elektro'; aktPodtyp = 'dum'; novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0777'; document.getElementById('f_misto').value = 'Vzorový dům'; saveToArchiv();
    archiv[0].stav = ''; STORE.archiv = archiv; await saveStore(); const uid = archiv[0].uid, pred = JSON.stringify(archiv[0].data);
    otevritZpravu(0); await new Promise(r => setTimeout(r, 300)); o.zamek = window.__formReadOnly;
    DOK.rozvKnihovna = [rozvPolozkaNorm({ id: 'k1', druh: 'skrin', zdroj: 'import', vyrobce: 'Výrobce A', typ: 'S-1', rady: 3, modulu: 12, penc: 69.3, pozn: 'ΔT = 20 K' }),
      rozvPolozkaNorm({ id: 'k2', druh: 'pristroj', kat: 'FA', zdroj: 'import', vyrobce: 'Výrobce A', rada: 'JX', typ: 'JX-B16', nazev: 'JX B16', poly: '1', In: 16, char: 'B', sirka: 1, pv: 2.4 }),
      rozvPolozkaNorm({ id: 'k3', druh: 'pristroj', kat: 'KM', zdroj: 'import', vyrobce: 'Výrobce A', typ: 'KX-25', nazev: 'KX', poly: '2', In: 25, sirka: 1, prikon: 3 })]; rozvKnihovnaZmenena();
    await __T.zaloz(); o.stale = window.__formReadOnly;
    __T.sk({ penc: 40, vyrobce: 'Výrobce A', typ: 'S-1' }); const b = document.querySelector('#rpnc-knih .rpnc-btn'); o.btn = !!b; if (b) b.click(); o.prevzato = __rz.skrin.penc;
    delete __rz.rady[0].prvky[0].p.pv; __rz.rady[0].prvky[0].p.pv = ''; __T.dok(); TD_AKCE.tdRPvkOtevrit(); o.pvk = document.getElementById('modal-rz-pvknih').classList.contains('open'); closeModal('modal-rz-pvknih'); __rz.rady[0].prvky[0].p.pv = 2;
    const km = rozvVlozit('v-km-25-2', 0, 1); km.p.vyrobce = 'Výrobce A'; km.p.typ = 'KX-25'; delete km.p.prikon; __T.dok(); TD_AKCE.tdRotcDoplnit(); o.civka = __rz.rady[0].prvky.find(x => x.p.kat === 'KM').p.prikon;
    TD_AKCE.tdRPipOtevrit(); o.pip = document.getElementById('modal-rz-piprofil').classList.contains('open'); closeModal('modal-rz-piprofil');
    __rz.rady[0].prvky = __rz.rady[0].prvky.filter(x => x.p.kat === 'FA'); dokZmena(); __T.dok(); __T.dk('otepleni.penc', '200'); const i = document.querySelector('.rot-inc'); i.value = '15'; i.dispatchEvent(new Event('input', { bubbles: true })); o.podm = __T.v().stav; TD_AKCE.tdROtPotvrdit(); o.pot = document.getElementById('modal-rot-potvrzeni').classList.contains('open'); closeModal('modal-rot-potvrzeni');
    await dokUlozitZmeny(); await dokNovy('zs'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); const it = zsKnihZasuvky()[0]; zsZasSJisticem(it.id); o.zas = zsZasuvky({ celo: __rz.celo }).length;
    zsVymenaOtevrit('Z', [zsZasuvky({ celo: __rz.celo })[0].uid]); o.vym = document.getElementById('modal-zs-vymena').classList.contains('open'); closeModal('modal-zs-vymena'); await dokUlozitZmeny();
    o.data = JSON.stringify(archiv.find(z => z.uid === uid).data) === pred;
    showScreen('form'); const f = document.getElementById('f_misto'); o.zpet = [window.__formReadOnly, f.readOnly, f.value, document.getElementById('screen-form').classList.contains('form-readonly')];
    showScreen('home'); otevritZpravu(archiv.findIndex(z => z.uid === uid)); await new Promise(r => setTimeout(r, 300)); o.znovu = [window.__formReadOnly, f.readOnly]; o.data2 = JSON.stringify(archiv.find(z => z.uid === uid).data) === pred; return o; });
  check('dokončená zpráva otevřená a zamčená, zámek při práci s rozvaděčem trvá', ro.zamek && ro.stale, JSON.stringify(ro));
  check('… v rozvaděči přesto jde Převzít, Doplnit Pv, příkon cívek, Vyplnit Pi a potvrzení 0,8 In', ro.btn && ro.prevzato === 69.3 && ro.pvk && ro.civka === 3 && ro.pip && ro.podm === 'podminka' && ro.pot, JSON.stringify(ro));
  check('… a v zásuvkové skříni vložení zásuvky s jističem a výměna', ro.zas === 1 && ro.vym, JSON.stringify([ro.zas, ro.vym]));
  check('zpět ve zprávě: pořád zamčená, pole jen pro čtení, data bajtově stejná', ro.zpet[0] && ro.zpet[1] && ro.zpet[2] === 'Vzorový dům' && ro.zpet[3] && ro.znovu.every(Boolean) && ro.data && ro.data2, JSON.stringify(ro));

  // ── 2. „nechat prázdné", desetinná čárka ──────────────────────────────
  const np = await p.evaluate(async () => { const o = {}; DOK.rozvKnihovna = [rozvPolozkaNorm({ id: 'k1', druh: 'skrin', zdroj: 'import', vyrobce: 'Výrobce A', typ: 'S-1', rady: 3, modulu: 12, penc: 55.4, pozn: 'ΔT = 20 K' })]; rozvKnihovnaZmenena();
    await __T.zaloz(); __T.sk({ penc: 69.3, pozn: 'ΔT = 22,5 K', vyrobce: 'Výrobce A', typ: 'S-1' });
    const S = () => { const v = __T.v(), u = (rozvOteplUkazatelHned(), document.getElementById('rz-otepl-ukaz').textContent); return { penc: v.penc, dt: v.dt, stav: v.stav, chybi: v.chybi.join(), pole: [__T.h('otepleni.penc'), __T.h('otepleni.dt')], vys: __T.vys(), pdf: __T.pdf(), uk: u, kn: document.getElementById('rpnc-knih').innerText.trim(), btn: !!document.querySelector('#rpnc-knih .rpnc-btn') }; };
    const X = (k, z) => dokForm().querySelector('[data-cesta="otepleni.' + k + '"]' + (z ? '[data-zpet]' : '')).click();
    o.a = S(); X('penc'); o.p = S(); X('penc', 1); o.pz = S(); X('dt'); o.t = S(); __T.dk('otepleni.vetrani', 'ventilator'); o.bil = __T.v().pomucka.pencOdecten; __T.dk('otepleni.vetrani', 'bez');
    await dokUlozitRucne(); const uid = window.__dokOtevreny.uid; await dokOtevrit(uid); __T.dok(); o.tu = S(); X('dt', 1); o.tz = S(); X('penc'); __T.dk('otepleni.vetrani', 'ventilator'); o.bilP = [__T.v().penc, __T.v().pomucka.pencOdecten]; __T.dk('otepleni.vetrani', 'bez');
    __T.dk('otepleni.penc', '50,5'); o.car = __T.v().penc; __T.dk('otepleni.penc', '50.5'); o.tec = __T.v().penc; __T.dk('otepleni.penc', ''); o.skrin = __rz.skrin.penc; return o; });
  check('pole Penc a ΔT ukazují čárku (69,3 a 22,5), uložené číslo se nemění, čte se čárka i tečka', np.a.pole.join('|') === '69,3|22,5' && np.a.penc === 69.3 && np.skrin === 69.3 && np.car === 50.5 && np.tec === 50.5, JSON.stringify([np.a.pole, np.car, np.tec]));
  check('✕ u Penc: pole prázdné = Penc chybí, Neúplné na obrazovce, v PDF i v ukazateli', np.p.pole[0] === '' && np.p.penc === '' && np.p.stav === 'neuplne' && /Penc/.test(np.p.chybi) && /Neúplné/.test(np.p.vys) && /NEÚPLNÉ/.test(np.p.pdf) && /nechané prázdné/.test(np.p.uk), JSON.stringify(np.p));
  check('… hláška ke knihovně netvrdí, že se počítá s údajem skříně, a nemá Převzít', !np.p.btn && /nechané prázdné/.test(np.p.kn) && np.a.btn, np.p.kn);
  check('✕ u ΔT: ΔT neuvedené, upozornění na obrazovce i v PDF, bilance Penc neodečte', np.t.pole[1] === '' && np.t.dt === '' && /U Penc chybí ΔT/.test(no(np.t.vys)) && /U Penc není uvedeno ΔT/.test(no(np.t.pdf)) && np.bil === false && !np.t.btn, JSON.stringify(np.t));
  check('↺ hodnotu vrátí; volba přežije uložení a otevření; bilance ventilátoru bez Penc', np.pz.pole[0] === '69,3' && np.pz.penc === 69.3 && np.tz.pole[1] === '22,5' && np.tz.dt === '22,5' && np.tu.pole[1] === '' && np.tu.dt === '' && np.bilP[0] === '' && np.bilP[1] === false, JSON.stringify([np.pz.pole, np.tz.pole, np.tu.pole, np.bilP]));

  // ── 3. záznam vydaného PDF ────────────────────────────────────────────
  const nahled = () => p.evaluate(async () => { await TD_AKCE.tdRDokPdf(); });
  await p.evaluate(async () => { DOK.rozvKnihovna = []; rozvKnihovnaZmenena(); await __T.zaloz(); ['cp', 'schema', 'tech', 'prohl', 'soudobost'].forEach(k => { const e = dokForm().querySelector('[data-dk="dokVyber.' + k + '"]'); if (e) __T.dk('dokVyber.' + k, false); }); });
  await nahled(); const v0 = await p.evaluate(() => 'otepleniVydano' in __T.ul().data);
  let dl = p.waitForEvent('download', { timeout: 60000 }); await p.click('[data-action="tdPdfUlozit"]'); await dl; await w(500);
  const v1 = await p.evaluate(() => ({ z: __T.ul().data.otepleniVydano, neul: dokNeulozeno(), otisk: dokOtisk() === window.__dokOtevreny.zaklad, dnes: dtmDnes(), ver: getAppVer() }));
  check('náhled nic nezapíše, uložení PDF zapíše datum, verzi, čísla a výsledek', !v0 && v1.z && v1.z.datum === v1.dnes && v1.ver.startsWith(v1.z.verze) && /^v9\.\d+$/.test(v1.z.verze) && v1.z.penc === 45 && v1.z.dt === '20' && v1.z.pencVyp === 45 && v1.z.stav === 'vyhovuje' && v1.z.celkem > 10, JSON.stringify(v1));
  check('… a formulář zůstane „uloženo"', !v1.neul && v1.otisk, JSON.stringify([v1.neul, v1.otisk]));
  const zm = await p.evaluate(async () => { const o = {}; TD_AKCE.tdPdfZpet(); o.pred = document.querySelector('.ovyd-box') === null; const puv = __T.ul().data.otepleniVydano.celkem;
    const u = __T.ul(); u.data.otepleniVydano.datum = '2026-12-24'; u.data.otepleniVydano.verze = 'v9.171'; window.__dokOtevreny.data.otepleniVydano = dokKopie(u.data.otepleniVydano);
    __T.dk('otepleni.pevne', '20'); o.jinaCisla = document.querySelector('.ovyd-box') === null; __T.dk('otepleni.pevne', '80'); o.t = document.querySelector('.ovyd-box').innerText; o.barva = getComputedStyle(document.querySelector('.ovyd-box')).color; o.pdf = __T.pdf(); o.puv = puv; await dokUlozitRucne(); return o; });
  check('jiný výsledek: „Vydáno 24. 12. 2026 (v9.171) jako Vyhovuje, dnes vychází Nevyhovuje." s čísly tehdy a dnes', no(zm.t).includes('Vydáno 24. 12. 2026 (v9.171) jako Vyhovuje, dnes vychází Nevyhovuje.') && /Celkové ztráty/.test(zm.t) && /Penc k porovnání/.test(zm.t), zm.t);
  check('stejný výsledek (i s jinými čísly) = nic; do PDF hláška nejde', zm.pred && zm.jinaCisla && !/Vydáno/.test(zm.pdf), JSON.stringify([zm.pred, zm.jinaCisla]));
  const kop = await p.evaluate(async () => { const o = {}, uid = window.__dokOtevreny.uid; await dokKopirovat(uid); o.kopie = 'otepleniVydano' in DOK.dokumenty[0].data; o.puv = 'otepleniVydano' in DOK.dokumenty.find(x => x.uid === uid).data;
    await dokOtevrit(uid); await rozvPrevest('psc'); o.psc = 'otepleniVydano' in DOK_TYPY.psc.cist(dokForm()); await rozvPrevest('rozv'); o.zpetDbo = 'otepleniVydano' in __T.d(); dokZahodit(); await dokOtevrit(uid); o.uloz = 'otepleniVydano' in __T.d(); return o; });
  check('kopie ani převod DBO ↔ PSC záznam nenese, původní ho má', !kop.kopie && kop.puv && !kop.psc && !kop.zpetDbo && kop.uloz, JSON.stringify(kop));

  // ── 4. dotaz před vydáním bez přílohy ─────────────────────────────────
  await p.evaluate(() => { __T.dok(); }); await nahled(); await p.click('[data-action="tdPdfUlozit"]'); await w(200);
  const q = await p.evaluate(() => ({ o: document.getElementById('modal-ovyd').classList.contains('open'), t: document.getElementById('ovyd-text').textContent, b: [...document.querySelectorAll('#modal-ovyd button')].filter(b => b.offsetParent).map(b => b.textContent), pr: /OVĚŘENÍ OTEPLENÍ/.test(document.getElementById('dok-pdf-pages').textContent) }));
  check('Nevyhovuje a nezměněné zaškrtnutí: dotaz „Příloha oteplení v PDF nebude: výsledek je Nevyhovuje." se třemi volbami', q.o && q.t === 'Příloha oteplení v PDF nebude: výsledek je Nevyhovuje.' && q.b.slice().sort().join() === 'Přiložit i tak,Vydat bez přílohy,Zpět' && !q.pr, JSON.stringify(q));
  await p.click('[data-action="tdOvydZpet"]'); await w(200); const z1 = await p.evaluate(() => ({ o: document.getElementById('modal-ovyd').classList.contains('open'), r: !!window.__pdfRendering }));
  check('„Zpět" nic nevydá', !z1.o && !z1.r);
  await p.click('[data-action="tdPdfUlozit"]'); dl = p.waitForEvent('download', { timeout: 60000 }); await p.click('[data-action="tdOvydBez"]'); await dl; await w(400);
  const z2 = await p.evaluate(() => __T.ul().data.otepleniVydano.stav); check('„Vydat bez přílohy" vydá PDF a dřívější záznam nechá', z2 === 'vyhovuje', z2);
  await w(1300); await p.click('[data-action="tdPdfUlozit"]'); dl = p.waitForEvent('download', { timeout: 60000 }); await p.click('[data-action="tdOvydPrilozit"]'); await dl; await w(500);
  const z3 = await p.evaluate(() => { const o = { d: __T.ul().data, pr: /OVĚŘENÍ OTEPLENÍ/.test(document.getElementById('dok-pdf-pages').textContent), neul: dokNeulozeno() }; TD_AKCE.tdPdfZpet(); o.ch = dokForm().querySelector('[data-dk="dokVyber.otepleni"]').checked; o.box = document.querySelector('.ovyd-box') === null; o.cist = __T.d().dokVyber.otepleni; return o; });
  check('„Přiložit i tak" přílohu přidá, zaškrtne ji u rozvaděče a záznam je Nevyhovuje', z3.pr && z3.d.dokVyber.otepleni === true && z3.d.otepleniVydano.stav === 'nevyhovuje' && z3.ch && z3.cist === true && z3.box && !z3.neul, JSON.stringify([z3.pr, z3.d.dokVyber, z3.d.otepleniVydano, z3.ch, z3.neul]));
  const kdy = await p.evaluate(async () => { const o = {}; const Z = d => { const v = ovydChybi(d); return v && v.stav; }, d = __T.d(), k = f => { const x = dokKopie(d); delete x.dokVyber.otepleni; f(x); return Z(x); };
    o.ne = k(() => {}); o.odskrtl = k(x => { x.dokVyber.otepleni = false; }); o.vyh = k(x => { x.otepleni.pevne = '1'; }); o.neupl = k(x => { delete x.otepleni.tmax; }); o.bez = k(x => { x.otepleni = { civkyAuto: true }; }); return o; });
  check('ptá se jen u nezměněného zaškrtnutí; Neúplné jen u rozdělaného oteplení', kdy.ne === 'nevyhovuje' && kdy.odskrtl === null && kdy.vyh === null && kdy.neupl === 'neuplne' && kdy.bez === null, JSON.stringify(kdy));

  // tisk ze seznamu dokumentů; zrušené uložení není vydání
  const tisk = await p.evaluate(async () => { const o = {}; await __T.zaloz(); __T.dk('dokVyber.schema', false); await dokUlozitRucne(); const uid = window.__dokOtevreny.uid; await dokOtevritSeznam('rozv'); await dokNahledZeSeznamu(uid);
    const D = () => DOK.dokumenty.find(x => x.uid === uid).data.otepleniVydano, C = ms => new Promise(r => setTimeout(r, ms)); const us = window.ulozitSoubor; window.ulozitSoubor = async () => false; TD_AKCE.tdPdfUlozit(); while (window.__pdfRendering) await C(100); await C(400); o.zrus = !D(); window.ulozitSoubor = us;
    window.open = () => ({ document: { write() {}, close() {} }, location: {}, close() {}, print() {} }); TD_AKCE.tdPdfTisk(); while (window.__pdfRendering) await C(100); await C(600); o.tisk = D(); return o; });
  check('zrušené „Uložit jako" nic nezapíše, tisk ze seznamu záznam zapíše', tisk.zrus && tisk.tisk && tisk.tisk.stav === 'vyhovuje', JSON.stringify(tisk));

  // ── 5. vodiče na 125 % a mezera nad podpisem ──────────────────────────
  const V = 'Podmínka vodičů na 125 % (čl. 10.10.4.1 f) není potvrzena.', kolik = (t, x) => no(t).split(x).length - 1;
  const vo = await p.evaluate(async () => { const o = {}; await __T.zaloz(); const S = () => ({ vys: document.querySelector('[data-skup="vysledek"]').innerText, pdf: __T.pdf(), stav: __T.v().stav, b: document.querySelector('.ovyd-v125') && getComputedStyle(document.querySelector('.ovyd-v125')).color });
    o.ne = S(); __T.dk('otepleni.vodice125', true); o.ano = S(); __T.dk('otepleni.vodice125', false); return o; });
  check('nepotvrzené vodiče: věta u výsledku na obrazovce (oranžově) i v PDF, jen jednou, výsledek dál Vyhovuje', vo.ne.stav === 'vyhovuje' && kolik(vo.ne.vys, V) === 1 && kolik(vo.ne.vys, '125') === 1 && kolik(vo.ne.pdf, V) === 1 && vo.ne.b === 'rgb(138, 75, 0)', JSON.stringify(vo.ne));
  check('potvrzené vodiče: věta nikde', vo.ano.stav === 'vyhovuje' && !/není potvrzena/.test(vo.ano.vys + vo.ano.pdf) && /: potvrzeno/.test(vo.ano.pdf));
  const me = await p.evaluate(async () => { const o = [], d0 = __T.d(); d0.dokVyber = { cp: false, schema: false, tech: false, prohl: false, ko: true, otepleni: true, soudobost: false };
    for (let n = 1; n <= 34; n++) { const d = dokKopie(d0), x0 = d.rady[0].prvky[0]; d.rady[0].prvky = Array.from({ length: n }, (_, i) => Object.assign(dokKopie(x0), { uid: 'p' + i, ozn: '-FA' + (i + 1) })); d.skrin.modulu = 40; d.otepleni.pevne = '1'; d.skrin.penc = 900;
      const M = mez => { const puv = window.rozvPdfOtepleni; if (!mez) window.rozvPdfOtepleni = (a, b) => puv(a, b).map(q => { delete q.mezera; return q; }); dokPdfVykreslit({ typ: 'rozv', data: d }); window.rozvPdfOtepleni = puv;
        const L = [...document.querySelectorAll('#dok-pdf-pages .a4')].filter(a => a.querySelector('.rot-pdf, .rot-pdf-souc, .rz-ps-ul')), t = [...document.querySelectorAll('#dok-pdf-pages .rz-ps-podpis-tab')][0], u = [...document.querySelectorAll('#dok-pdf-pages .rz-ps-ul')][0], st = t.closest('.a4');
        return { n: document.querySelectorAll('#dok-pdf-pages .a4').length, mm: st === u.closest('.a4') ? (t.getBoundingClientRect().top - u.getBoundingClientRect().bottom) / 96 * 25.4 : null, v: st.getBoundingClientRect().height / 96 * 25.4 }; };
      o.push([n, M(true), M(false)]); } showScreen('dok-form'); return o; });
  check('mezera nad podpisem 6 mm (jeden přístroj)', Math.abs(me[0][1].mm - 6) < 0.6 && me[0][2].mm < 1, JSON.stringify(me[0]));
  check('mezera nikdy nepřidá stránku ani neubere víc než bílý okraj pod patičkou (1 až 34 přístrojů)', me.every(x => x[1].n <= x[2].n && x[1].v < 301.2), JSON.stringify(me.filter(x => x[1].n > x[2].n || x[1].v >= 301.2)));

  // nová věta ani mezera nesmí přidat stranu proti předchozí verzi
  const pocty = pg => pg.evaluate(async () => { const o = []; await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); rozvVlozit('v-fa-1-B16', 0, 0).p.pv = 1; dokZmena(); const d0 = DOK_TYPY.rozv.cist(dokForm());
    Object.assign(d0, { privodIn: '32', stavba: 'Vzorová hala', otepleni: { tmax: '55', pevne: '1' }, dokVyber: { cp: false, schema: false, tech: false, prohl: false, ko: true, otepleni: true, soudobost: false } });
    for (const pz of ['ΔT = 20 K', 'ΔT = 35 K']) for (let n = 1; n <= 34; n++) { const d = dokKopie(d0); Object.assign(d.skrin, { penc: 900, pozn: pz, modulu: 40 }); d.rady[0].prvky = Array.from({ length: n }, (_, i) => Object.assign(dokKopie(d0.rady[0].prvky[0]), { uid: 'p' + i, ozn: '-FA' + (i + 1) }));
      dokPdfVykreslit({ typ: 'rozv', data: d }); o.push(document.querySelectorAll('#dok-pdf-pages .a4').length); } showScreen('dok-form'); return o; });

  const s = await otevri(STARA);
  const pn = await pocty(p), pv = await pocty(s); check('PDF oteplení nemá proti předchozí verzi stranu navíc (1 až 34 přístrojů)', pn.every((x, i) => x <= pv[i]), pn.join('') + ' / ' + pv.join(''));

  // ── 6. data z předchozí verze ─────────────────────────────────────────
  const st = await s.evaluate(async () => { await __T.zaloz(); __T.sk({ penc: 69.3, pozn: 'ΔT = 22,5 K' }); dokForm().querySelector('[data-cesta="otepleni.dt"]').click(); await dokUlozitRucne(); return JSON.stringify(__T.ul()); });
  const po = await p.evaluate(async t => { const d = JSON.parse(t); await dokUlozitZmeny(); DOK.dokumenty.push(d); await dokZapsat(); await dokOtevrit(d.uid); __T.dok(); const o = { dt: __T.v().dt, box: !!document.querySelector('.ovyd-box') }; rozvZalozkaNastavit('navrh'); __T.dok(); o.neul = dokNeulozeno(); await dokUlozitRucne(); await dokOtevritSeznam('rozv'); o.d = JSON.stringify(DOK.dokumenty.find(x => x.uid === d.uid)); return o; }, st);
  check('rozvaděč z předchozí verze: otevření a zavření data bajtově nezmění, bez hlášky o vydání', po.d === st && !po.neul && !po.box && po.dt === '', JSON.stringify([po.d.length, st.length, po.neul, po.box, po.dt]));
  const zp = await s.evaluate(async () => { aktTyp = 'elektro'; aktPodtyp = 'dum'; novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0778'; document.getElementById('f_misto').value = 'Vzorová dílna'; saveToArchiv(); archiv[0].stav = ''; return JSON.stringify(archiv[0]); });
  const zo = await p.evaluate(async t => { const z = JSON.parse(t); archiv.unshift(z); STORE.archiv = archiv; otevritZpravu(0); await new Promise(r => setTimeout(r, 300)); showScreen('home'); const x = archiv.find(q => q.uid === z.uid); return JSON.stringify(x.data) === JSON.stringify(JSON.parse(t).data); }, zp);
  check('zpráva z předchozí verze: otevření a zavření data bajtově nezmění', zo);
  check('bez chyb na stránce', !p.__err.length && !s.__err.length, p.__err.concat(s.__err).join(' | '));
  console.log(res.join('\n')); await br.close(); process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n') + '\n❌ SELHALO ' + e.message); process.exit(1); });
