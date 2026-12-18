// Oteplení — proud vývodů z Pi a β, stykač, hromadné vyplnění Pi, „Co nejvíc přispívá" (v9.166).
// Pořadí zdrojů Inc u vývodu: ručně → Ib → Pi × β (soudobost) → 0,8 In; Inc z Pi nejvýš In,
// 1f P / (230 · cos φ), 3f P / (√3 · 400 · cos φ) — cos φ z výpočtu soudobosti; Inc z Pi se NENÁSOBÍ
// RDF (β už soudobost obsahuje). Stykač: součet Inc spínaných vývodů (nejvíc zatížená fáze), nejvýš In.
// Chránič a hlavní vypínač: součet vývodů za nimi (i z Pi), nejvýš In. Starý rozvaděč bez Pi a bez
// stykačů vychází stejně jako v předchozí verzi (STARA_PORT, výchozí 8902). Hromadné vyplnění jen
// prázdných Pi a ZPĚT; blok „Co nejvíc přispívá" (pořadí, tipy, upozornění, klepnutí); otevření
// a uložení rozvaděče bajtově beze změny. Vše vymyšlené.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const blizko = (a, b, t) => Math.abs(a - b) <= (t || 0.011);

// rozvaděč: QM 3P 40, FI 4P 40/30, pod ním 4× B16 1P (L1, L2, L3, L1), B16 3P, stykač 4P 25 A
function postav() {
  const V = (kid, r, o) => Object.assign(rozvVlozit(kid, r, __rz.rady[r].prvky.length), o || {});
  const q = V('v-qm-3-40', 0), fi = V('v-fi-4-40-30-A', 1);
  const a = V('v-fa-1-B16', 1, { faze: 'L1', vyvod: 'Zásuvky kancelář 1' }), b = V('v-fa-1-B16', 1, { faze: 'L2', vyvod: 'Zásuvky kancelář 2' });
  const c = V('v-fa-1-B16', 1, { faze: 'L3', vyvod: 'Osvětlení' }), e = V('v-fa-1-B16', 1, { faze: 'L1', vyvod: 'Bojler' });
  const t = V('v-fa-3-B16', 2, { faze: '3f', vyvod: 'Klimatizace' }), km = V('v-km-25-4', 2);
  [q, fi, a, b, c, e, t].forEach(x => { x.p.pv = x.p.kat === 'FA' ? 2 : 1.5; }); km.p.pv = 1.8;
  __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena();
  return { q: q.uid, fi: fi.uid, a: a.uid, b: b.uid, c: c.uid, e: e.uid, t: t.uid, km: km.uid };
}

(async () => {
  const br = await chromium.launch();
  const otevri = async (port) => {
    const ctx = await br.newContext({ viewport: { width: 1366, height: 900 } });
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1200);
    await p.evaluate(() => { window.__T = {
      dk: (s, v) => { const e = dokForm().querySelector(s); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      x: u => { let r = null; __rz.rady.forEach(ra => ra.prvky.forEach(x => { if (x.uid === u) r = x; })); return r; },
      v: () => rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())),
      q: (v, u) => v.radky.find(r => r.x.uid === u) }; });
    return p;
  };
  const p = await otevri(PORT);
  const U = await p.evaluate(async (src) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); __T.dk('[data-dk="oznaceni"]', 'RK1'); __T.dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    return eval('(' + src + ')')();
  }, postav.toString());

  // ── 1. pořadí zdrojů Inc ──────────────────────────────────────────────
  const s1 = await p.evaluate(U => {
    const A = __T.x(U.a), out = {};
    const vez = () => { const q = __T.q(__T.v(), U.a); return { z: q.zdrojInc, eff: q.eff, t: rotZdrojIncText(q) }; };
    out.vychozi = vez();
    A.pi = '1,6'; dokZmena(); out.pi = vez();
    A.ib = '5'; dokZmena(); out.ib = vez();
    const v0 = __T.v(); const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { inc: { [U.a]: 7 } }); const q = rozvOteplVypocet(d).radky.find(r => r.x.uid === U.a);
    out.rucne = { z: q.zdrojInc, eff: q.eff };
    delete A.ib; dokZmena();
    return out;
  }, U);
  check('bez Ib a Pi: Inc = 0,8 In = 12,8 A, zdroj „0,8 In"', s1.vychozi.z === '08' && s1.vychozi.eff === 12.8 && s1.vychozi.t === '0,8 In', JSON.stringify(s1.vychozi));
  check('Pi 1,6 kW (zásuvky, β 1): Inc = 1600 / (230 · 0,9) = 7,73 A, zdroj „z Pi"', s1.pi.z === 'pi' && blizko(s1.pi.eff, 7.73) && /^z Pi/.test(s1.pi.t), JSON.stringify(s1.pi));
  check('Ib má přednost před Pi', s1.ib.z === 'ib' && s1.ib.eff === 5, JSON.stringify(s1.ib));
  check('ruční Inc má přednost před Ib', s1.rucne.z === 'rucne' && s1.rucne.eff === 7, JSON.stringify(s1.rucne));

  // ── 2. β skupiny, omezení na In, 3f ───────────────────────────────────
  const s2 = await p.evaluate(U => {
    const E = __T.x(U.e), T = __T.x(U.t), out = {};
    E.pi = '5'; E.soudSk = 'kuchyne'; dokZmena();
    let v = __T.v(); out.beta = { eff: __T.q(v, U.e).eff, t: rotZdrojIncText(__T.q(v, U.e)) };
    E.soudSk = 'ohrev'; E.pi = '10'; dokZmena(); v = __T.v(); out.limit = { eff: __T.q(v, U.e).eff, z: __T.q(v, U.e).zdrojInc };
    E.pi = '2'; dokZmena();
    T.pi = '6'; dokZmena(); v = __T.v(); out.f3 = __T.q(v, U.t).eff;
    out.cos = rozvSoudVypocet(DOK_TYPY.rozv.cist(dokForm())).cos;
    const d = DOK_TYPY.rozv.cist(dokForm()); d.soudobost = { cos: '0,8' }; out.cos08 = rozvOteplVypocet(d).radky.find(r => r.x.uid === U.t).eff;
    return out;
  }, U);
  check('β skupiny: kuchyně 5 kW × β 0,4 = 2 kW → 9,66 A, zdroj „z Pi (5 kW × β 0,4)"', blizko(s2.beta.eff, 9.66) && /5 kW × β 0,4/.test(s2.beta.t), JSON.stringify(s2.beta));
  check('Inc z Pi nejvýš In: 10 kW na B16 1f → 16 A', s2.limit.eff === 16 && s2.limit.z === 'pi', JSON.stringify(s2.limit));
  check('3f: 6 kW / (√3 · 400 · 0,9) = 9,62 A', s2.cos === 0.9 && blizko(s2.f3, 9.62), JSON.stringify(s2));
  check('cos φ z výpočtu soudobosti (0,8): 3f 6 kW → 10,83 A', blizko(s2.cos08, 10.83), String(s2.cos08));

  // ── 3. RDF bez dvojího započtení ──────────────────────────────────────
  const s3 = await p.evaluate(U => {
    const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { rdfRezim: 'tabulka' });
    const v = rozvOteplVypocet(d), a = v.radky.find(r => r.x.uid === U.a), c = v.radky.find(r => r.x.uid === U.c);
    const r = { k: v.rdf.k, aEff: a.eff, aKx: a.kx, aT: rotZdrojIncText(a), cEff: c.eff, cT: rotZdrojIncText(c) };
    return r;
  }, U);
  check('RDF tabulka (5 vývodů → 0,7): vývod 0,8 In × RDF = 8,96 A, zdroj „0,8 In · RDF 0,7"', s3.k === 0.7 && blizko(s3.cEff, 8.96) && s3.cT === '0,8 In · RDF 0,7', JSON.stringify(s3));
  check('RDF se na Inc z Pi nepoužije (β už je v Pi): 7,73 A, činitel 1', blizko(s3.aEff, 7.73) && s3.aKx === 1 && !/RDF/.test(s3.aT), JSON.stringify(s3));

  // ── 4. stykač, chránič, hlavní vypínač ────────────────────────────────
  const s4 = await p.evaluate(U => {
    const out = {}; let v = __T.v();
    out.kmBez = { z: __T.q(v, U.km).zdrojInc, eff: __T.q(v, U.km).eff };
    __T.x(U.a).spina = U.km; __T.x(U.c).spina = U.km; dokZmena(); v = __T.v();
    out.km = { z: __T.q(v, U.km).zdrojInc, eff: __T.q(v, U.km).eff, t: rotZdrojIncText(__T.q(v, U.km)) };   // L1 7,73 / L3 12,8 → 12,8
    __T.x(U.c).faze = 'L1'; dokZmena(); v = __T.v(); out.kmL1 = __T.q(v, U.km).eff;   // 7,73 + 12,8 = 20,53
    __T.x(U.c).pi = '9'; __T.x(U.a).pi = '9'; dokZmena(); v = __T.v(); out.kmLim = __T.q(v, U.km).eff;   // 2 × 16 → nejvýš 25
    __T.x(U.c).pi = ''; __T.x(U.a).pi = '1,6'; __T.x(U.c).faze = 'L3'; dokZmena(); v = __T.v();
    const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { rdfRezim: 'tabulka' });
    out.kmRdf = rozvOteplVypocet(d).radky.find(r => r.x.uid === U.km).eff;   // L3: 12,8 × 0,7 = 8,96; L1: 7,73 → 8,96
    // chránič = vývody pod ním po fázích: L1 7,73 + 2 kW bojler (9,66) = 17,39; L2 12,8; L3 12,8 → 17,39
    out.fi = { eff: __T.q(v, U.fi).eff, z: __T.q(v, U.fi).zdrojInc };
    out.q = { eff: __T.q(v, U.q).eff, z: __T.q(v, U.q).zdrojInc, In: __T.q(v, U.q).In };
    return out;
  }, U);
  check('stykač bez spínaných vývodů: 0,8 In = 20 A (beze změny)', s4.kmBez.z === '08' && s4.kmBez.eff === 20, JSON.stringify(s4.kmBez));
  check('stykač 4P spíná vývod L1 (7,73 A z Pi) a L3 (12,8 A): Inc = nejvíc zatížená fáze 12,8 A, zdroj „součet spínaných (2)"', s4.km.z === 'spina' && blizko(s4.km.eff, 12.8) && s4.km.t === 'součet spínaných (2)', JSON.stringify(s4.km));
  check('oba spínané vývody na L1: 7,73 + 12,8 = 20,53 A', blizko(s4.kmL1, 20.53), String(s4.kmL1));
  check('součet nad In stykače se omezí na In 25 A', s4.kmLim === 25, String(s4.kmLim));
  check('stykač s RDF: součet efektivních Inc vývodů (12,8 × 0,7 = 8,96 A)', blizko(s4.kmRdf, 8.96), String(s4.kmRdf));
  check('chránič = součet vývodů za ním i z Pi (L1 7,73 + 9,66 = 17,39 A), zdroj „součet vývodů"', blizko(s4.fi.eff, 17.39) && s4.fi.z === 'soucet', JSON.stringify(s4.fi));
  check('hlavní vypínač = součet všech vývodů, nejvýš In', s4.q.z === 'soucet' && s4.q.eff <= s4.q.In && s4.q.eff > 17, JSON.stringify(s4.q));

  // ── 5. tabulka a PDF: zdroj Inc ───────────────────────────────────────
  const s5 = await p.evaluate(U => {
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    const z = u => (document.querySelector('.rot-tab tr[data-uid="' + u + '"] [data-rot="zdroj"]') || {}).textContent;
    const pdf = rozvPdfOtepleni(DOK_TYPY.rozv.cist(dokForm()), rozvDokEff(DOK_TYPY.rozv.cist(dokForm()))).map(b => b.html || '').join('');
    return { a: z(U.a), c: z(U.c), km: z(U.km), fi: z(U.fi), pdf: /z Pi \(1,6 kW × β 1\)/.test(pdf) && /součet spínaných \(2\)/.test(pdf) && /0,8 In/.test(pdf), ph: document.querySelector('.rot-inc[data-uid="' + U.a + '"]').placeholder };
  }, U);
  check('tabulka ukazuje šedě zdroj Inc u každého řádku (z Pi, 0,8 In, součet spínaných, součet vývodů)', /^z Pi/.test(s5.a) && s5.c === '0,8 In' && s5.km === 'součet spínaných (2)' && s5.fi === 'součet vývodů', JSON.stringify(s5));
  check('náznak v poli Inc „z Pi = 7,73"', s5.ph === 'z Pi = 7,73', s5.ph);
  check('PDF oteplení má zdroj Inc u řádků', s5.pdf);

  // ── 6. rozvržení formuláře ────────────────────────────────────────────
  const s6 = await p.evaluate(() => {
    const f = document.querySelector('[data-oddil="otepleni"]');
    const sk = Array.from(f.querySelectorAll('.rot-skup')).map(s => s.querySelector('.rot-skup-h').textContent);
    const v = s => f.querySelector('[data-skup="' + s + '"]');
    return { sk, ev: !!v('podminky').querySelector('[data-dk="otepleni.evRizeni"]'), vod: !!v('podminky').querySelector('[data-dk="otepleni.vodice125"]'), rdf: !!v('podminky').querySelector('[data-dk="otepleni.rdfRezim"]'),
      poradi: (() => { const a = v('podminky').querySelector('[data-dk="otepleni.evRizeni"]'), b = v('podminky').querySelector('[data-dk="otepleni.vodice125"]'), c = v('podminky').querySelector('[data-dk="otepleni.rdfRezim"]'); return !!(a.compareDocumentPosition(b) & 4) && !!(b.compareDocumentPosition(c) & 4); })(),
      penc: !!v('skrin').querySelector('[data-dk="otepleni.penc"]'), vet: !!v('skrin').querySelector('[data-dk="otepleni.vetrani"]'), dok: !!v('skrin').querySelector('[data-dk="otepleni.dokument"]'),
      tmax: !!v('teploty').querySelector('[data-dk="otepleni.tmax"]'), dov: !!v('teploty').querySelector('#rot-dovolene'), prir: !!v('prirazky').querySelector('[data-dk="otepleni.prirazka"]'), pev: !!v('prirazky').querySelector('[data-dk="otepleni.pevne"]'),
      ov: !!v('vysledek').querySelector('[data-dk="otepleni.overeno"]'), vys: !!v('vysledek').querySelector('#rot-vysledek'),
      hned: f.querySelector('.rot-ram').nextElementSibling.nextElementSibling === f.querySelector('.rot-form') || f.querySelector('.rot-ram').compareDocumentPosition(f.querySelector('.rot-form')) & 4,
      skryte: getComputedStyle(f.querySelector('.rot-rdf-vl')).display };
  });
  check('Oteplení: skupiny pod sebou Podmínky provozu · Skříň · Teploty · Přirážky a pevné ztráty · Výsledek', JSON.stringify(s6.sk) === JSON.stringify(['Podmínky provozu', 'Skříň', 'Teploty', 'Přirážky a pevné ztráty', 'Výsledek']), JSON.stringify(s6.sk));
  check('Podmínky provozu: EV/FV, vodiče 125 %, RDF v tomto pořadí; ostatní pole ve svých skupinách', s6.ev && s6.vod && s6.rdf && s6.poradi && s6.penc && s6.vet && s6.dok && s6.tmax && s6.dov && s6.prir && s6.pev && s6.ov && s6.vys, JSON.stringify(s6));
  check('skrytá pole (RDF výrobce) jsou opravdu skrytá', s6.skryte === 'none', s6.skryte);

  // ── 7. „Co nejvíc přispívá" ───────────────────────────────────────────
  const s7 = await p.evaluate(() => {
    __T.dk('[data-dk="otepleni.penc"]', '8'); __T.dk('[data-dk="otepleni.tmax"]', '55');
    const box = document.getElementById('rot-prispiva'), v = __T.v();
    const pol = Array.from(box.querySelectorAll('.rot-pr-pol')).map(b => b.textContent);
    const w = Array.from(box.querySelectorAll('.rot-pr-pvw, .rot-pr-pol')).map(b => parseFloat(b.textContent.replace(/^\d+\.\s*\S+\s*/, '').replace(',', '.')));
    return { stav: v.stav, pol, w, tipy: Array.from(box.querySelectorAll('.rot-pr-tip')).map(t => t.textContent), upoz: Array.from(box.querySelectorAll('.rot-pr-upoz li')).map(t => t.textContent) };
  });
  check('nad Penc: blok „Co nejvíc přispívá" s pěti položkami', s7.stav === 'nevyhovuje' && s7.pol.length === 5, JSON.stringify(s7.pol));
  check('položky seřazené podle Pv při Inc sestupně, s W, % a zdrojem Inc', s7.w.every((x, i) => i === 0 || x <= s7.w[i - 1]) && s7.pol.every(t => / W · [\d,]+ % · Inc /.test(t)), JSON.stringify(s7.w));
  check('tipy: u 0,8 In „zadejte skutečný proud (Ib nebo Pi)", u stykače „součet spínaných vývodů"', s7.tipy.some(t => t === 'zadejte skutečný proud (Ib nebo Pi)') && s7.tipy.some(t => /součet spínaných vývodů – zkontrolujte/.test(t)), JSON.stringify(s7.tipy));
  check('obecná upozornění: 125 %, počet vývodů s 0,8 In, pevné ztráty 0 W se stykačem', s7.upoz.some(t => /Nepotvrzeno: vodiče na 125 %/.test(t)) && s7.upoz.some(t => /vývod.* s 0,8 In/.test(t)) && s7.upoz.some(t => /Pevné ztráty jsou 0 W/.test(t)), JSON.stringify(s7.upoz));
  const s7b = await p.evaluate(() => {
    __T.dk('[data-dk="otepleni.vodice125"]', true); __T.dk('[data-dk="otepleni.penc"]', '500'); __T.dk('[data-dk="otepleni.tmax"]', '');
    const box = document.getElementById('rot-prispiva'), v = __T.v();
    const r = { stav: v.stav, pol: box.querySelectorAll('.rot-pr-pol').length, upoz: Array.from(box.querySelectorAll('.rot-pr-upoz li')).map(t => t.textContent) };
    __T.dk('[data-dk="otepleni.tmax"]', '55'); r.stav2 = __T.v().stav; r.upoz2 = Array.from(document.querySelectorAll('#rot-prispiva .rot-pr-upoz li')).map(t => t.textContent); r.pol2 = document.querySelectorAll('#rot-prispiva .rot-pr-pol').length;
    return r;
  });
  check('pod 80 % Penc: žádné položky, upozornění dál (chybí max. teplota); 125 % potvrzeno → zmizí', s7b.pol === 0 && s7b.upoz.some(t => /Chybí nejnižší max\. provozní teplota/.test(t)) && !s7b.upoz.some(t => /125 %/.test(t)), JSON.stringify(s7b));
  check('výsledek vyhovuje a upozornění se ukazují i tak', s7b.stav2 === 'vyhovuje' && s7b.pol2 === 0 && s7b.upoz2.some(t => /0,8 In/.test(t)), JSON.stringify(s7b));
  const evf = await p.evaluate(U => {
    __T.x(U.b).vyvod = 'Nabíjení EV'; dokZmena(); __T.dk('[data-dk="otepleni.rdfRezim"]', 'tabulka');
    const a = Array.from(document.querySelectorAll('#rot-prispiva .rot-pr-upoz li')).map(t => t.textContent);
    __T.dk('[data-dk="otepleni.evRizeni"]', true);
    const b = Array.from(document.querySelectorAll('#rot-prispiva .rot-pr-upoz li')).map(t => t.textContent);
    __T.dk('[data-dk="otepleni.evRizeni"]', false); __T.dk('[data-dk="otepleni.rdfRezim"]', 'bez'); __T.x(U.b).vyvod = 'Zásuvky kancelář 2'; dokZmena();
    return { a, b };
  }, U);
  check('EV/FV bez řízení zátěže s RDF: upozornění, že se na ně RDF nepoužije; po zaškrtnutí zmizí', evf.a.some(t => /EV\/FV.*RDF nepoužije/.test(t)) && !evf.b.some(t => /EV\/FV/.test(t)), JSON.stringify(evf));
  // klepnutí na položku
  await p.evaluate(() => { __T.dk('[data-dk="otepleni.penc"]', '8'); });
  await w(200);
  const prvni = await p.evaluate(() => document.querySelector('#rot-prispiva .rot-pr-pol').getAttribute('data-uid'));
  await p.locator('#rot-prispiva .rot-pr-pol').first().click(); await w(400);
  const kl = await p.evaluate(u => ({ zal: __rz.zalozka, vyber: __rz.vyber, panel: !!document.querySelector('#rz-vlastnosti [data-rp2="vyvod"], #rz-vlastnosti .rp-pole') }), prvni);
  check('klepnutí na položku: čelní pohled s vybraným přístrojem a jeho vlastnosti', kl.zal === 'navrh' && kl.vyber === prvni && kl.panel, JSON.stringify(kl));
  const doPdf = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); return DOK_TYPY.rozv.pdf(Object.assign({}, d, { dokVyber: { otepleni: true } })).map(b => b.html || '').join('').indexOf('Co nejvíc přispívá'); });
  check('blok „Co nejvíc přispívá" do PDF nejde', doPdf === -1);

  // ── 8. hromadné vyplnění podle druhu objektu ──────────────────────────
  await p.evaluate(U => { __T.x(U.c).pi = ''; __T.x(U.b).pi = ''; __T.x(U.t).pi = '6'; __T.x(U.a).pi = '1,6'; dokZmena(); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; }, U);
  await w(200);
  await p.locator('[data-action="tdRPipOtevrit"]').click(); await w(300);
  const s8 = await p.evaluate(U => {
    const pr = document.getElementById('rz-pip-prof'); pr.value = 'kancelar'; pr.dispatchEvent(new Event('change', { bubbles: true }));
    const prazdno = Array.from(document.querySelectorAll('.rz-pip-in')).every(i => i.value === '');
    const set = (k, v) => { const i = document.querySelector('.rz-pip-in[data-pip="' + k + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
    set('zasuvka', '6'); set('svetlo', '10');
    const nahled = Array.from(document.querySelectorAll('#rz-pip-nahled .rz-pip-sez li')).map(l => l.textContent);
    const pred = JSON.stringify(__rz.rady);
    return { prazdno, nahled, tl: document.getElementById('rz-pip-pouzit').textContent, nezmeneno: pred === JSON.stringify(__rz.rady), ulozeno: localStorage.getItem('revize_el_rz_pi_profily') };
  }, U);
  check('profily nemají výchozí čísla programu (pole prázdná)', s8.prazdno, '');
  check('náhled: vyplní se jen vývody bez Pi (zásuvky 6 × 0,2 = 1,2 kW, osvětlení 10 × 0,03 = 0,3 kW), před potvrzením se nic nemění', s8.nahled.length === 2 && s8.nahled.some(t => /Zásuvky kancelář 2 → 1,2 kW/.test(t)) && s8.nahled.some(t => /Osvětlení → 0,3 kW/.test(t)) && s8.nezmeneno && /\(2\)/.test(s8.tl), JSON.stringify(s8));
  check('hodnoty profilu se pamatují jen v prohlížeči', /kancelar/.test(s8.ulozeno || ''), s8.ulozeno);
  const predPip = await p.evaluate(() => JSON.stringify(DOK_TYPY.rozv.cist(dokForm()).rady));
  await p.locator('#rz-pip-pouzit').click(); await w(400);
  const s8b = await p.evaluate(U => ({ b: __T.x(U.b).pi, c: __T.x(U.c).pi, a: __T.x(U.a).pi, t: __T.x(U.t).pi, prof: __T.x(U.b).piProfil, odh: __T.x(U.b).piOdhad,
    zdroj: (document.querySelector('.rot-tab tr[data-uid="' + U.b + '"] [data-rot="zdroj"]') || {}).textContent,
    pdf: rozvPdfOtepleni(DOK_TYPY.rozv.cist(dokForm()), rozvDokEff(DOK_TYPY.rozv.cist(dokForm()))).map(b => b.html || '').join('') }), U);
  check('vyplněno jen prázdné Pi; vyplněná Pi beze změny', s8b.b === '1,2' && s8b.c === '0,3' && s8b.a === '1,6' && s8b.t === '6', JSON.stringify(s8b).slice(0, 200));
  check('vyplněné z profilu: štítek odhadu a v PDF „odhad podle profilu „kancelář""', s8b.prof === 'kancelář' && /podle profilu „kancelář“/.test(s8b.odh) && /odhad podle profilu „kancelář“/.test(s8b.pdf) && /^z Pi/.test(s8b.zdroj), s8b.odh);
  await p.locator('.toast button', { hasText: 'ZPĚT' }).last().click(); await w(400);
  const poZpet = await p.evaluate(() => JSON.stringify(DOK_TYPY.rozv.cist(dokForm()).rady));
  const zdrojZpet = await p.evaluate(U => (document.querySelector('.rot-tab tr[data-uid="' + U.b + '"] [data-rot="zdroj"]') || {}).textContent, U);
  check('ZPĚT vrátí Pi přesně do původního stavu a tabulka oteplení se překreslí', poZpet === predPip && zdrojZpet === '0,8 In', zdrojZpet);
  await p.evaluate(() => localStorage.removeItem('revize_el_rz_pi_profily'));

  // ── 9. byte-identita po otevření a uložení ────────────────────────────
  const bt = await p.evaluate(async () => {
    await dokUlozitOtevreny(); const uid = window.__dokOtevreny.uid;
    await dokNacist(); const pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid));
    await dokOtevrit(uid); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; await new Promise(r => setTimeout(r, 300));
    await dokUlozitZmeny(); await dokNacist(); const po = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid));
    return { stejne: pred === po, d: pred.length };
  });
  check('otevření, Oteplení a uložení: data bajtově beze změny', bt.stejne, JSON.stringify(bt));

  // ── 10. starý rozvaděč bez Pi a bez stykačů: výsledek jako předchozí verze ──
  const stary = async (pp) => pp.evaluate(async () => {
    await dokNovy('rozv'); __T.dk('[data-dk="oznaceni"]', 'RS1'); __T.dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    const V = (kid, r, o) => Object.assign(rozvVlozit(kid, r, __rz.rady[r].prvky.length), o || {});
    V('v-qm-3-40', 0); V('v-fi-4-40-30-A', 1); ['L1', 'L2', 'L3', 'L1'].forEach(f => V('v-fa-1-B16', 1, { faze: f })); V('v-fa-1-B10', 1, { faze: 'L2', ib: '6' });
    __rz.rady.forEach(r => r.prvky.forEach(x => { x.p.pv = 2; })); __rz.skrin.penc = 40; dokZmena();
    const out = [];
    for (const rdf of ['bez', 'tabulka']) {
      const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = { rdfRezim: rdf, tmax: '55' };
      const v = rozvOteplVypocet(d);
      out.push({ stav: v.stav, celkem: Math.round(v.celkem * 1e6), r: v.radky.map(q => [q.x.ozn, q.eff, Math.round((q.pvInc || 0) * 1e6), q.nad08]) });
    }
    return JSON.stringify(out);
  });
  const ps = await otevri(STARA);
  const [n1, s1s] = [await stary(p), await stary(ps)];
  check('rozvaděč bez Pi a bez stykačů: Inc, Pv a výsledek stejně jako předchozí verze (bez RDF i s RDF)', n1 === s1s, n1.slice(0, 160) + ' | ' + s1s.slice(0, 160));

  check('bez chyb v konzoli', !p.__err.length && !ps.__err.length, p.__err.concat(ps.__err).join(' | '));
  res.forEach(r => console.log(r));
  await br.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { res.forEach(r => console.log(r)); console.log('❌ SELHALO', e.message); process.exit(1); });
