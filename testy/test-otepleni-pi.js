// Oteplení — jmenovitý proud obvodu Inc (oprava 2026-12-18, chyba metody ve v9.166): Inc je proud, na který
// výrobce rozvaděče obvod DEKLARUJE, ne očekávaný provozní proud. Pořadí zdrojů u vývodu: ručně (deklarované)
// → 0,8 In (čl. 10.10.4.1 e), obojí × RDF (tab. 101). Pi ani Ib Inc NEOVLIVNÍ. Ručně pod 0,8 In = poznámka
// v tabulce i PDF a upozornění v „Co nejvíc přispívá". Stykač: součet Inc spínaných vývodů po RDF (nejvíc
// zatížená fáze), nejvýš In; chránič a hlavní vypínač: součet vývodů za nimi, nejvýš In, hlavní vypínač i InA
// a předjištění. „Vyplnit podle druhu objektu…" je v panelu Soudobost a hlavní jistič (Pi pro soudobost).
// Vymyšlený kancelářský rozvaděč (testy/rozvadec-kancelar.js): vyplnění Pi výsledek nezlepší.
// Starý rozvaděč bez Pi, Ib a stykačů vychází stejně jako předchozí verze (STARA_PORT). Vše vymyšlené.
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

  // ── 1. pořadí zdrojů Inc: ručně → 0,8 In; Pi ani Ib nic ─────────────────
  const s1 = await p.evaluate(U => {
    const A = __T.x(U.a), out = {};
    const vez = (d) => { const q = (d ? rozvOteplVypocet(d) : __T.v()).radky.find(r => r.x.uid === U.a); return { z: q.zdrojInc, eff: q.eff, t: rotZdrojIncText(q), pod: !!q.pod08 }; };
    out.vychozi = vez();
    A.pi = '1,6'; dokZmena(); out.pi = vez();
    A.ib = '5'; dokZmena(); out.ib = vez();
    let d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { inc: { [U.a]: 7 } }); out.rucne = vez(d);
    d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { inc: { [U.a]: 14 } }); out.rucne14 = vez(d);
    d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { inc: { [U.a]: 7 }, rdfRezim: 'tabulka' }); out.rucneRdf = vez(d);
    d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { rdfRezim: 'tabulka' }); out.v08Rdf = vez(d); out.k = rozvOteplVypocet(d).rdf.k;
    delete A.ib; A.pi = ''; dokZmena();
    return out;
  }, U);
  check('bez Ib a Pi: Inc = 0,8 In = 12,8 A, zdroj „0,8 In"', s1.vychozi.z === '08' && s1.vychozi.eff === 12.8 && s1.vychozi.t === '0,8 In', JSON.stringify(s1.vychozi));
  check('Pi 1,6 kW Inc nezmění (0,8 In = 12,8 A)', s1.pi.z === '08' && s1.pi.eff === 12.8, JSON.stringify(s1.pi));
  check('Ib 5 A Inc nezmění (0,8 In = 12,8 A)', s1.ib.z === '08' && s1.ib.eff === 12.8, JSON.stringify(s1.ib));
  check('ručně zadané Inc má přednost (7 A), zdroj „ručně"', s1.rucne.z === 'rucne' && s1.rucne.eff === 7 && s1.rucne.t === 'ručně', JSON.stringify(s1.rucne));
  check('RDF tabulka (5 vývodů → 0,7) na ručně: 7 × 0,7 = 4,9 A, „ručně · RDF 0,7"', s1.k === 0.7 && blizko(s1.rucneRdf.eff, 4.9) && s1.rucneRdf.t === 'ručně · RDF 0,7', JSON.stringify(s1.rucneRdf));
  check('RDF tabulka na 0,8 In: 12,8 × 0,7 = 8,96 A, „0,8 In · RDF 0,7"', blizko(s1.v08Rdf.eff, 8.96) && s1.v08Rdf.t === '0,8 In · RDF 0,7', JSON.stringify(s1.v08Rdf));
  check('ručně 7 A pod 0,8 In (12,8) → příznak „deklarováno nižší"; 14 A ne', s1.rucne.pod && !s1.rucne14.pod, JSON.stringify([s1.rucne, s1.rucne14]));

  // ── 2. Pi na všech vývodech (i 3f, β) Inc nezmění ─────────────────────
  const s2 = await p.evaluate(U => {
    const v0 = JSON.stringify(__T.v().radky.map(q => [q.x.ozn, q.eff, q.zdrojInc]));
    __T.x(U.e).pi = '5'; __T.x(U.e).soudSk = 'kuchyne'; __T.x(U.t).pi = '6'; __T.x(U.a).pi = '1,6'; __T.x(U.c).ib = '3'; dokZmena();
    const v1 = JSON.stringify(__T.v().radky.map(q => [q.x.ozn, q.eff, q.zdrojInc]));
    __T.x(U.e).pi = ''; delete __T.x(U.e).soudSk; __T.x(U.t).pi = ''; __T.x(U.a).pi = ''; delete __T.x(U.c).ib; dokZmena();
    return { stejne: v0 === v1, v0 };
  }, U);
  check('Pi (i β skupiny a 3f) ani Ib nezmění Inc žádného řádku', s2.stejne, s2.v0.slice(0, 200));

  // ── 3. stykač, chránič, hlavní vypínač po fázích ──────────────────────
  const s4 = await p.evaluate(U => {
    const out = {}; let v = __T.v();
    out.kmBez = { z: __T.q(v, U.km).zdrojInc, eff: __T.q(v, U.km).eff };
    __T.x(U.a).spina = U.km; __T.x(U.c).spina = U.km; dokZmena(); v = __T.v();
    out.km = { z: __T.q(v, U.km).zdrojInc, eff: __T.q(v, U.km).eff, t: rotZdrojIncText(__T.q(v, U.km)) };   // L1 12,8 / L3 12,8 → 12,8
    __T.x(U.c).faze = 'L1'; dokZmena(); v = __T.v(); out.kmL1 = { eff: __T.q(v, U.km).eff, t: rotZdrojIncText(__T.q(v, U.km)) };   // 25,6 → nejvýš In 25
    __T.x(U.c).faze = 'L3'; dokZmena();
    let d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { rdfRezim: 'tabulka' });
    out.kmRdf = rozvOteplVypocet(d).radky.find(r => r.x.uid === U.km).eff;   // 12,8 × 0,7 = 8,96
    v = __T.v();
    out.fi = { eff: __T.q(v, U.fi).eff, z: __T.q(v, U.fi).zdrojInc };   // L1 a, e: 25,6
    d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { inc: { [U.e]: 30 } });
    out.fiLim = (r => ({ eff: r.eff, t: rotZdrojIncText(r) }))(rozvOteplVypocet(d).radky.find(r => r.x.uid === U.fi));   // 12,8 + 30 → nejvýš 40
    out.q = (r => ({ eff: r.eff, z: r.zdrojInc, t: rotZdrojIncText(r) }))(__T.q(v, U.q));   // L1: a, e + 3f t 12,8 = 38,4
    d = DOK_TYPY.rozv.cist(dokForm()); d.privodJistic = '3×32 A';
    out.qPj = (r => ({ eff: r.eff, t: rotZdrojIncText(r) }))(rozvOteplVypocet(d).radky.find(r => r.x.uid === U.q));
    d = DOK_TYPY.rozv.cist(dokForm()); d.tech = Object.assign({}, d.tech, { ina: '25' });
    out.qIna = (r => ({ eff: r.eff, t: rotZdrojIncText(r) }))(rozvOteplVypocet(d).radky.find(r => r.x.uid === U.q));
    __T.x(U.a).spina = undefined; delete __T.x(U.a).spina; delete __T.x(U.c).spina; dokZmena();
    return out;
  }, U);
  check('stykač bez spínaných vývodů: 0,8 In = 20 A', s4.kmBez.z === '08' && s4.kmBez.eff === 20, JSON.stringify(s4.kmBez));
  check('stykač 4P spíná L1 a L3 (po 12,8 A): nejvíc zatížená fáze 12,8 A, „součet spínaných (2)"', s4.km.z === 'spina' && blizko(s4.km.eff, 12.8) && s4.km.t === 'součet spínaných (2)', JSON.stringify(s4.km));
  check('oba spínané na L1: 25,6 A → nejvýš In stykače 25 A, „omezeno In"', s4.kmL1.eff === 25 && /omezeno In$/.test(s4.kmL1.t), JSON.stringify(s4.kmL1));
  check('stykač s RDF: součet Inc vývodů po RDF (12,8 × 0,7 = 8,96 A)', blizko(s4.kmRdf, 8.96), String(s4.kmRdf));
  check('chránič = součet Inc vývodů za ním na nejvíc zatížené fázi (L1: 2 × 12,8 = 25,6 A), „součet vývodů"', blizko(s4.fi.eff, 25.6) && s4.fi.z === 'soucet', JSON.stringify(s4.fi));
  check('chránič: součet nad In → nejvýš In 40 A, „omezeno In"', s4.fiLim.eff === 40 && /omezeno In$/.test(s4.fiLim.t), JSON.stringify(s4.fiLim));
  check('hlavní vypínač: L1 2 × 12,8 + 3f 12,8 = 38,4 A (nejvýš In 40)', blizko(s4.q.eff, 38.4) && s4.q.z === 'soucet', JSON.stringify(s4.q));
  check('hlavní vypínač s předjištěním 3×32 A: nejvýš 32 A, „omezeno předjištění"', s4.qPj.eff === 32 && /omezeno předjištění/.test(s4.qPj.t), JSON.stringify(s4.qPj));
  check('hlavní vypínač s InA 25 A: nejvýš 25 A, „omezeno InA"', s4.qIna.eff === 25 && /omezeno InA/.test(s4.qIna.t), JSON.stringify(s4.qIna));

  // ── 4. tabulka a PDF: zdroj Inc, ručně pod 0,8 In ─────────────────────
  const s5 = await p.evaluate(U => {
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    const inp = document.querySelector('.rot-inc[data-uid="' + U.a + '"]'); inp.value = '6'; inp.dispatchEvent(new Event('input', { bubbles: true }));
    const z = u => (document.querySelector('.rot-tab tr[data-uid="' + u + '"] [data-rot="zdroj"]') || {}).textContent;
    const pod = document.querySelector('.rot-tab tr[data-uid="' + U.a + '"] [data-rot="pod08"]'), podC = document.querySelector('.rot-tab tr[data-uid="' + U.c + '"] [data-rot="pod08"]');
    const d = DOK_TYPY.rozv.cist(dokForm()), pdf = rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join('');
    const upoz = Array.from(document.querySelectorAll('#rot-prispiva .rot-pr-upoz li')).map(t => t.textContent);
    return { a: z(U.a), c: z(U.c), fi: z(U.fi), pod: pod && !pod.hidden ? pod.textContent : '', podC: podC ? podC.hidden : null, ph: document.querySelector('.rot-inc[data-uid="' + U.c + '"]').placeholder,
      pdf: /Inc deklarováno nižší než 0,8 In – musí být doloženo v dokumentaci rozvaděče/.test(pdf) && /0,8 In/.test(pdf) && /součet vývodů/.test(pdf) && !/z Pi|Ib/.test(pdf.replace(/Ib[a-zá]/g, '')),
      upoz };
  }, U);
  check('tabulka: zdroj Inc „ručně", „0,8 In", „součet vývodů"; náznak „0,8 In = 12,8"', s5.a === 'ručně' && s5.c === '0,8 In' && s5.fi === 'součet vývodů' && s5.ph === '0,8 In = 12,8', JSON.stringify(s5));
  check('ručně 6 A pod 0,8 In: poznámka v tabulce, u 0,8 In ne', s5.pod === 'Inc deklarováno nižší než 0,8 In – musí být doloženo v dokumentaci rozvaděče' && s5.podC === true, JSON.stringify(s5));
  check('PDF oteplení: poznámka u ručního Inc pod 0,8 In, zdroje Inc, žádné „z Pi" ani Ib', s5.pdf);
  check('„Co nejvíc přispívá": upozornění s počtem vývodů deklarovaných pod 0,8 In', s5.upoz.some(t => /^⚠ 1 vývod má ručně deklarované Inc nižší než 0,8 In/.test(t)) && !s5.upoz.some(t => /počítá.* s 0,8 In/.test(t)), JSON.stringify(s5.upoz));
  await p.evaluate(U => { const inp = document.querySelector('.rot-inc[data-uid="' + U.a + '"]'); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); }, U);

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
    __T.dk('[data-dk="otepleni.civkyAuto"]', false);   // upozornění na pevné ztráty 0 W je od v9.171 jen při vypnutém započtení cívek
    __T.dk('[data-dk="otepleni.penc"]', '8'); __T.dk('[data-dk="otepleni.tmax"]', '55');
    const box = document.getElementById('rot-prispiva'), v = __T.v();
    const pol = Array.from(box.querySelectorAll('.rot-pr-pol')).map(b => b.textContent);
    const w = Array.from(box.querySelectorAll('.rot-pr-pvw, .rot-pr-pol')).map(b => parseFloat(b.textContent.replace(/^\d+\.\s*\S+\s*/, '').replace(',', '.')));
    return { v125: document.querySelectorAll('#rot-vysledek .ovyd-v125').length, stav: v.stav, pol, w, tipy: Array.from(box.querySelectorAll('.rot-pr-tip')).map(t => t.textContent), upoz: Array.from(box.querySelectorAll('.rot-pr-upoz li')).map(t => t.textContent) };
  });
  check('nad Penc: blok „Co nejvíc přispívá" s pěti položkami', s7.stav === 'nevyhovuje' && s7.pol.length === 5, JSON.stringify(s7.pol));
  check('položky seřazené podle Pv při Inc sestupně, s W, % a zdrojem Inc', s7.w.every((x, i) => i === 0 || x <= s7.w[i - 1]) && s7.pol.every(t => / W · [\d,]+ % · Inc /.test(t)), JSON.stringify(s7.w));
  check('tip u vývodu s 0,8 In: „Inc = 0,8 In · RDF – nižší Inc jen jako deklarovaný jmenovitý proud obvodu (ručně)"', s7.tipy.some(t => t === 'Inc = 0,8 In · RDF – nižší Inc jen jako deklarovaný jmenovitý proud obvodu (ručně)') && !s7.tipy.some(t => /Ib nebo Pi/.test(t)), JSON.stringify(s7.tipy));
  check('obecná upozornění: 125 % je od v9.173 hned u výsledku (ne podruhé tady), pevné ztráty 0 W se stykačem; „N vývodů počítá s 0,8 In" už ne', s7.v125 === 1 && !s7.upoz.some(t => /125/.test(t)) && !s7.upoz.some(t => /s 0,8 In/.test(t)) && s7.upoz.some(t => /Pevné ztráty jsou 0 W/.test(t)), JSON.stringify(s7.upoz));
  const s7b = await p.evaluate(() => {
    __T.dk('[data-dk="otepleni.vodice125"]', true); __T.dk('[data-dk="otepleni.penc"]', '500'); __T.dk('[data-dk="otepleni.tmax"]', '');
    const box = document.getElementById('rot-prispiva'), v = __T.v();
    const r = { stav: v.stav, pol: box.querySelectorAll('.rot-pr-pol').length, upoz: Array.from(box.querySelectorAll('.rot-pr-upoz li')).map(t => t.textContent) };
    __T.dk('[data-dk="otepleni.tmax"]', '55'); r.stav2 = __T.v().stav; r.upoz2 = Array.from(document.querySelectorAll('#rot-prispiva .rot-pr-upoz li')).map(t => t.textContent); r.pol2 = document.querySelectorAll('#rot-prispiva .rot-pr-pol').length;
    return r;
  });
  check('pod 80 % Penc: žádné položky, upozornění dál (chybí max. teplota); 125 % potvrzeno → zmizí', s7b.pol === 0 && s7b.upoz.some(t => /Chybí nejnižší max\. provozní teplota/.test(t)) && !s7b.upoz.some(t => /125 %/.test(t)), JSON.stringify(s7b));
  check('ztráty se vejdou (stav „podminka“ kvůli 0,8 In) a upozornění se ukazují i tak', s7b.stav2 === 'podminka' && s7b.pol2 === 0 && s7b.upoz2.some(t => /Pevné ztráty/.test(t)), JSON.stringify(s7b));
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

  // ── 8. „Vyplnit podle druhu objektu…" je v panelu Soudobost a hlavní jistič, na Inc nemá vliv ──
  await p.evaluate(U => { __T.x(U.c).pi = ''; __T.x(U.b).pi = ''; __T.x(U.t).pi = '6'; __T.x(U.a).pi = '1,6'; dokZmena(); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; }, U);
  await w(200);
  const mist = await p.evaluate(() => ({ vOtepleni: !!document.querySelector('[data-oddil="otepleni"] [data-action="tdRPipOtevrit"]') }));
  check('v Oteplení tlačítko „Vyplnit podle druhu objektu…" už není', !mist.vOtepleni);
  await p.evaluate(() => { rozvZalozkaNastavit('navrh'); __rz.vyber = null; __rz.soudOtevreno = true; rozvVlastnostiVykreslit(); });
  await w(200);
  const vPanelu = await p.evaluate(() => { const b = document.querySelector('#rz-soud-panel [data-action="tdRPipOtevrit"]'); return b ? b.textContent : ''; });
  check('tlačítko je v panelu „Soudobost a hlavní jistič"', /Vyplnit podle druhu objektu/.test(vPanelu), vPanelu);
  const incPred = await p.evaluate(() => JSON.stringify(__T.v().radky.map(q => [q.x.ozn, q.eff])));
  await p.locator('#rz-soud-panel [data-action="tdRPipOtevrit"]').click(); await w(300);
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
    inc: JSON.stringify(__T.v().radky.map(q => [q.x.ozn, q.eff])), panel: !!document.querySelector('#rz-soud-panel .rz-soud-sk') }), U);
  check('vyplněno jen prázdné Pi; vyplněná Pi beze změny; soudobost Pi použije', s8b.b === '1,2' && s8b.c === '0,3' && s8b.a === '1,6' && s8b.t === '6' && s8b.prof === 'kancelář' && s8b.panel, JSON.stringify(s8b).slice(0, 200));
  check('vyplnění Pi Inc v oteplení nezmění', s8b.inc === incPred, s8b.inc.slice(0, 120));
  await p.locator('.toast button', { hasText: 'ZPĚT' }).last().click(); await w(400);
  const poZpet = await p.evaluate(() => JSON.stringify(DOK_TYPY.rozv.cist(dokForm()).rady));
  check('ZPĚT vrátí Pi přesně do původního stavu', poZpet === predPip);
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
    V('v-qm-3-40', 0); V('v-fi-4-40-30-A', 1); ['L1', 'L2', 'L3', 'L1'].forEach(f => V('v-fa-1-B16', 1, { faze: f })); V('v-fa-1-B10', 1, { faze: 'L2' });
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
  check('rozvaděč bez Pi, Ib a stykačů: Inc, Pv a výsledek stejně jako předchozí verze (bez RDF i s RDF)', n1 === s1s, n1.slice(0, 160) + ' | ' + s1s.slice(0, 160));

  // ── 11. vymyšlený kancelářský rozvaděč: vyplnění Pi výsledek nezlepší ──
  await p.evaluate('window.__kanc = ' + require('./rozvadec-kancelar.js').toString());
  const kc = await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); const U = window.__kanc(); await new Promise(r => setTimeout(r, 200));
    const vys = () => { const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { tmax: '55', vodice125: true }); const v = rozvOteplVypocet(d); return { stav: v.stav, celkem: Math.round(v.celkem * 100) / 100, sum: Math.round(v.sumPv * 100) / 100, r: v.radky.map(q => [q.x.ozn, q.eff, rotZdrojIncText(q)]) }; };
    const a = vys();
    const n = { vyv: rfVse(__rz.rady).filter(x => x.p.kat === 'FA' || x.p.kat === 'FIFA').length, km: rfVse(__rz.rady).filter(x => x.p.kat === 'KM').map(x => rfVse(__rz.rady).filter(y => y.spina === x.uid).length).join('+') };
    rfVse(__rz.rady).forEach(x => { if (rfVyvod(x)) x.pi = /Osvětlení|osvětlení/.test(x.vyvod) ? '0,2' : '0,4'; }); dokZmena();
    const b = vys();
    const q = a.r.find(r => r[0] === '-QH1'), k1 = a.r.find(r => r[0] === '-KM1'), k2 = a.r.find(r => r[0] === '-KM2'), f1 = a.r.find(r => r[0] === '-FI1');
    return { a, b, n, q, k1, k2, f1, uid: window.__dokOtevreny && window.__dokOtevreny.uid };
  });
  check('kancelář: 17 vývodů, stykače spínají 4 a 5 vývodů', kc.n.vyv === 17 && kc.n.km === '4+5', JSON.stringify(kc.n));
  check('kancelář: hlavní vypínač omezen předjištěním 32 A', kc.q && kc.q[1] === 32 && /omezeno předjištění/.test(kc.q[2]), JSON.stringify(kc.q));
  check('kancelář: stykače = součet spínaných (4) a (5)', kc.k1 && /součet spínaných \(4\)/.test(kc.k1[2]) && kc.k2 && /součet spínaných \(5\)/.test(kc.k2[2]), JSON.stringify([kc.k1, kc.k2]));
  check('kancelář: výsledek s 0,8 In (Penc 30 W) — ' + kc.a.stav + ', ΣPv ' + kc.a.celkem + ' W', kc.a.stav === 'nevyhovuje' && kc.a.celkem > 30, JSON.stringify({ stav: kc.a.stav, celkem: kc.a.celkem }));
  check('kancelář: vyplnění Pi u všech vývodů výsledek nezlepší (stejné Inc, ΣPv, stav)', JSON.stringify(kc.a) === JSON.stringify(kc.b), kc.b.celkem + ' / ' + kc.a.celkem);

  // ── 12. podmínka 0,8 In u součtových přístrojů bez ručně zadaného Inc ──
  const k12 = await p.evaluate(() => {
    const d = DOK_TYPY.rozv.cist(dokForm()); d.otepleni = Object.assign({}, d.otepleni, { tmax: '55', vodice125: true });
    const v = rozvOteplVypocet(d), fi = v.radky.find(q => q.x.ozn === '-FI1');
    const h = document.createElement('div'); h.innerHTML = rotPrispivaHtml(v, d);
    return { rucne: Object.keys(d.otepleni.inc || {}).length, eff: fi.eff, nad: fi.nad08, upoz: Array.from(h.querySelectorAll('.rot-pr-upoz li')).map(t => t.textContent),
      pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join('').match(/Zatížení nad 0,8 × In: [^<]*/) };
  });
  check('kancelář bez ručního Inc: -FI1 součet 33,6 A > 0,8 In (32 A) → „> 0,8 In"', k12.rucne === 0 && Math.abs(k12.eff - 33.6) < 1e-9 && k12.nad, JSON.stringify(k12).slice(0, 200));
  check('„Co nejvíc přispívá": „Podmínka čl. 10.10.4.1 e není splněna: -FI1 33,6 A > 0,8 In (32 A)."', k12.upoz.some(t => t === '⚠ Podmínka čl. 10.10.4.1 e není splněna: -FI1 33,6 A > 0,8 In (32 A).'), JSON.stringify(k12.upoz));
  check('PDF: v předpokladech „Zatížení nad 0,8 × In: … -FI1"', !!k12.pdf && /-FI1/.test(k12.pdf[0]), JSON.stringify(k12.pdf));
  await p.evaluate(() => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; });
  await w(300);
  const zn = await p.evaluate(() => (document.querySelector('.rot-tab tr[data-uid="' + rfVse(__rz.rady).filter(x => x.ozn === '-FI1')[0].uid + '"] [data-rot="08"]') || {}).textContent);
  check('tabulka: u -FI1 značka „> 0,8 In"', /> 0,8 In/.test(zn), zn);

  // ── 13. PDF oteplení: dlouhá tabulka se dělí po řádcích, záhlaví na každé straně ──
  const zl = await p.evaluate(async () => {
    window.__dokOtevreny.data.dokVyber = { cp: false, schema: false, tech: true, prohl: false, ko: false, otepleni: true };
    dokForm().querySelectorAll('[data-dk^="dokVyber."]').forEach(x => { if (x.type === 'checkbox') { x.checked = ['dokVyber.otepleni', 'dokVyber.tech'].indexOf(x.getAttribute('data-dk')) !== -1; x.dispatchEvent(new Event('change', { bubbles: true })); } });
    await TD_AKCE.tdRDokPdf(); await new Promise(r => setTimeout(r, 1200));
    const S = dokPdfStranky(), i = S.findIndex(x => /OVĚŘENÍ OTEPLENÍ VÝPOČTEM/.test(x.innerText));
    const tabs = S.map(x => Array.from(x.querySelectorAll('table.rot-pdf')));
    const r = { i, prvni: i >= 0 ? tabs[i].length : -1, radkuPrvni: i >= 0 && tabs[i][0] ? tabs[i][0].rows.length : 0, stran: tabs.filter(t => t.length).length,
      zahlavi: tabs.every(t => t.every(tb => tb.rows[0].querySelector('th') && /Přístroj/.test(tb.rows[0].textContent))),
      radku: tabs.reduce((a, t) => a + t.reduce((b, tb) => b + tb.rows.length - 1, 0), 0), vys: S.map(x => Math.round(x.getBoundingClientRect().height)) };
    TD_AKCE.tdPdfZpet && TD_AKCE.tdPdfZpet();
    return r;
  });
  check('PDF oteplení: tabulka začíná hned pod hlavičkou (strana s nadpisem nemá jen hlavičku)', zl.i >= 0 && zl.prvni === 1 && zl.radkuPrvni > 2, JSON.stringify(zl));
  check('PDF oteplení: tabulka přes ' + zl.stran + ' strany, záhlaví na každé, všech 22 přístrojů', zl.stran >= 2 && zl.zahlavi && zl.radku === 22, JSON.stringify(zl));
  check('PDF: žádná strana nepřetéká A4', zl.vys.every(h => h <= 1124), JSON.stringify(zl.vys));

  await p.evaluate(() => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený' }); });
  // ── 14. podmínka čl. 10.10.4.1 e ve výsledku, potvrzení na vlastní odpovědnost (v9.168) ──
  const K = await p.evaluate(async () => {
    const S = window.__S = {};
    S.set = async (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 120)); };
    S.vys = () => { const b = document.getElementById('rot-vysledek'); return { cls: (b.querySelector('.rot-vys') || {}).className || '', t: b.innerText }; };
    S.ukaz = () => { rozvOteplUkazatelHned(); return document.getElementById('rz-otepl-ukaz').className; };
    S.chybi = () => rzsKontrola().map(n => n.u + ':' + n.text);
    S.pdf = () => { const d = DOK_TYPY.rozv.cist(dokForm()); return (rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join('').match(/<b>(PODMÍNKA NESPLNĚNA|VYHOVUJE|NEVYHOVUJE)[^<]*<\/b>/) || [''])[0]; };
    S.pdfVse = () => { const d = DOK_TYPY.rozv.cist(dokForm()); return rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join(''); };
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    await S.set('otepleni.tmax', '55'); await S.set('otepleni.vodice125', true);
    const r = {};
    // 3. ΣPv > Penc (30 W) a podmínka nesplněna → červený, druhý důvod bez tlačítka
    r.cerveny = Object.assign(S.vys(), { btn: !!document.querySelector('#rot-vysledek [data-action="tdROtPotvrdit"]'), seznam: Array.from(document.querySelectorAll('#rot-vysledek .rot-podm-pol')).map(b => b.textContent), moz: document.querySelectorAll('#rot-vysledek .rot-podm08 ol li').length });
    // 2. Penc 80 W → oranžový stav
    await S.set('otepleni.penc', '80');
    r.oranz = Object.assign(S.vys(), { btn: !!document.querySelector('#rot-vysledek [data-action="tdROtPotvrdit"]'), seznam: Array.from(document.querySelectorAll('#rot-vysledek .rot-podm-pol')).map(b => b.textContent), moz: document.querySelectorAll('#rot-vysledek .rot-podm08 ol li').length,
      ukaz: S.ukaz(), chybi: S.chybi().filter(t => /Oteplení/.test(t)), pdf: S.pdf(), pdfMoz: /Možnosti:<ol><li>zapnout součinitel soudobosti RDF/.test(S.pdfVse()) && !/potvrdit vyhodnocení/.test(S.pdfVse()), stav: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav });
    return r;
  });
  check('ΣPv > Penc a podmínka nesplněna: červený „Nevyhovuje", pod ním druhý důvod se seznamem, 4 možnosti, bez tlačítka potvrzení', /rot-chyba/.test(K.cerveny.cls) && /Druhý důvod/.test(K.cerveny.t) && K.cerveny.seznam.join() === '-FI1 33,6 A > 0,8 In (32 A)' && K.cerveny.moz === 4 && !K.cerveny.btn, JSON.stringify(K.cerveny).slice(0, 300));
  check('ΣPv ≤ Penc a podmínka nesplněna: oranžový stav „Ztráty se vejdou, ale podmínka … nelze použít", stav „podminka"', K.oranz.stav === 'podminka' && /rot-neuplne/.test(K.oranz.cls) && /⚠ Ztráty se vejdou, ale podmínka čl\. 10\.10\.4\.1 e není splněna – výpočet nelze použít/.test(K.oranz.t), K.oranz.t.slice(0, 200));
  check('vysvětlivka: 80 %, seznam „-FI1 33,6 A > 0,8 In (32 A)", 5 možností a tlačítko „Vydat jako vyhovující na vlastní odpovědnost…"', /80 % jmenovitého proudu/.test(K.oranz.t) && K.oranz.seznam.join() === '-FI1 33,6 A > 0,8 In (32 A)' && K.oranz.moz === 5 && K.oranz.btn, JSON.stringify(K.oranz.seznam));
  check('oranžový stav: ukazatel v liště oranžový, „Co ještě chybí" upozornění', /oranzova/.test(K.oranz.ukaz) && K.oranz.chybi.some(t => t === 'upoz:Oteplení: podmínka čl. 10.10.4.1 e není splněna – výpočet nelze použít'), JSON.stringify([K.oranz.ukaz, K.oranz.chybi]));
  check('PDF: „PODMÍNKA NESPLNĚNA – ΣPv … ≤ Penc …, ale nesplněna podmínka čl. 10.10.4.1 e (-FI1 33,6 A > 32 A); ověření výpočtem nelze použít." a možnosti 1–4', /PODMÍNKA NESPLNĚNA – ΣPv [\d,]+ W ≤ Penc 80 W, ale nesplněna podmínka čl\. 10\.10\.4\.1 e \(-FI1 33,6 A &gt; 32 A\); ověření výpočtem nelze použít\./.test(K.oranz.pdf) && K.oranz.pdfMoz, K.oranz.pdf);
  // klepnutí na položku seznamu označí přístroj
  const fiUid = await p.evaluate(() => rfVse(__rz.rady).filter(x => x.ozn === '-FI1')[0].uid);
  await p.locator('#rot-vysledek .rot-podm-pol').first().click(); await w(400);
  check('klepnutí na „-FI1 …" ve vysvětlivce označí přístroj v čelním pohledu', await p.evaluate(u => __rz.zalozka === 'navrh' && __rz.vyber === u, fiUid));
  // „Co ještě chybí": klepnutí otevře sekci Oteplení
  await p.evaluate(() => { rzsChybiVykreslit(); const el = document.getElementById('rz-chybi'); el.open = true; });
  const iOt = await p.evaluate(() => (__rz.__chybi || []).findIndex(n => n.otepleni));
  await p.evaluate(i => document.querySelector('#rz-chybi [data-action="tdRChybiKlik"][data-i="' + i + '"]').click(), iOt); await w(400);
  check('„Co ještě chybí": klepnutí na upozornění otevře sekci Oteplení', await p.evaluate(() => __rz.zalozka === 'dok' && document.querySelector('#rz-pan-dok [data-oddil="otepleni"]').open));
  // 4. potvrzení
  await p.locator('#rot-vysledek [data-action="tdROtPotvrdit"]').click(); await w(200);
  const ok0 = await p.evaluate(() => ({ open: document.getElementById('modal-rot-potvrzeni').classList.contains('open'), dis: document.getElementById('rot-pot-ok').disabled, text: document.getElementById('rot-pot-text').textContent }));
  const sty0 = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('rot-pot-ok')); return c.cursor + '|' + c.backgroundColor; });
  check('neaktivní „Potvrdit" vypadá neaktivně (šedé, kurzor not-allowed)', sty0 === 'not-allowed|rgb(214, 214, 214)', sty0);
  await p.fill('#rot-pot-duvod', 'krátké'); await p.check('#rot-pot-rozumim');
  const ok1 = await p.evaluate(() => document.getElementById('rot-pot-ok').disabled);
  await p.fill('#rot-pot-duvod', 'skutečný odběr kanceláře do 10 A, ověřeno měřením'); await p.uncheck('#rot-pot-rozumim');
  const ok2 = await p.evaluate(() => document.getElementById('rot-pot-ok').disabled);
  await p.check('#rot-pot-rozumim');
  const ok3 = await p.evaluate(() => document.getElementById('rot-pot-ok').disabled);
  check('okno: text se seznamem; „Potvrdit" neaktivní bez zdůvodnění (≥ 10 znaků) nebo bez zaškrtnutí', ok0.open && ok0.dis && /není splněna u: -FI1 33,6 A > 0,8 In \(32 A\)\. Ověření výpočtem podle normy proto neplatí\. Potvrzením přebíráte odpovědnost za vyhodnocení oteplení a v PDF bude výsledek VYHOVUJE\./.test(ok0.text) && ok1 && ok2 && !ok3, JSON.stringify([ok0, ok1, ok2, ok3]));
  await w(500); const sty1 = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('rot-pot-ok')); return c.cursor + '|' + c.backgroundColor; });
  check('aktivní „Potvrdit" je zlaté s běžným kurzorem', sty1.split('|')[0] !== 'not-allowed' && sty1.split('|')[1] !== 'rgb(214, 214, 214)', sty1);
  await p.click('#rot-pot-ok'); await w(400);
  const P = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); return { vys: __S.vys(), pot: d.otepleni.potvrzeni08, ukaz: __S.ukaz(), chybi: __S.chybi().filter(t => /Oteplení/.test(t)), pdf: __S.pdf(), pdfVse: __S.pdfVse(), stav: rozvOteplVypocet(d).stav, prisp: document.getElementById('rot-prispiva').innerText, jmeno: (STORE.technik || {}).jmeno || '' }; });
  check('po potvrzení: zelený „✓ Vyhovuje – podmínka čl. 10.10.4.1 e potvrzena na vlastní odpovědnost", šedě zdůvodnění, datum a „Zrušit potvrzení"', P.stav === 'vyhovuje' && /rot-ok/.test(P.vys.cls) && /potvrzena na vlastní odpovědnost/.test(P.vys.t) && /skutečný odběr kanceláře do 10 A/.test(P.vys.t) && /Zrušit potvrzení/.test(P.vys.t), P.vys.t.slice(0, 250));
  check('záznam v datech: potvrzeno, zdůvodnění, datum, jméno z profilu, přístroje s Inc', P.pot && P.pot.potvrzeno === true && P.pot.duvod === 'skutečný odběr kanceláře do 10 A, ověřeno měřením' && /^\d{4}-\d\d-\d\d$/.test(P.pot.datum) && P.pot.jmeno === P.jmeno && JSON.stringify(P.pot.pristroje.map(q => [q.ozn, q.inc])) === '[["-FI1",33.6]]', JSON.stringify(P.pot));
  check('PDF po potvrzení: „VYHOVUJE – ΣPv … ≤ Penc …" bez poznámky o potvrzení; „Zatížení nad 0,8 × In" v předpokladech zůstává', /^<b>VYHOVUJE — ΣPv/.test(P.pdf) && !/vlastní odpovědnost|potvrzena|PODMÍNKA NESPLNĚNA|zdůvodn|ověřeno měřením/i.test(P.pdfVse) && /Zatížení nad 0,8 × In: -FI1/.test(P.pdfVse), P.pdf);
  check('po potvrzení: ukazatel zelený, „Co ještě chybí" jen tip, upozornění v „Co nejvíc přispívá" zůstává', /zelena/.test(P.ukaz) && P.chybi.join() === 'tip:Oteplení: podmínka čl. 10.10.4.1 e potvrzena na vlastní odpovědnost' && /Podmínka čl\. 10\.10\.4\.1 e není splněna: -FI1/.test(P.prisp), JSON.stringify([P.ukaz, P.chybi]));
  // ZPĚT (Ctrl+Z) vrátí potvrzení
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); }); await w(400);
  const Z = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); return { stav: rozvOteplVypocet(d).stav, klic: 'potvrzeni08' in (d.otepleni || {}) }; });
  check('Ctrl+Z (ZPĚT) potvrzení vrátí: znovu oranžový stav, klíč v datech není', Z.stav === 'podminka' && !Z.klic, JSON.stringify(Z));
  // znovu potvrdit (programově přes okno), pak neplatnost
  const N = await p.evaluate(async () => {
    TD_AKCE.tdROtPotvrdit(); document.getElementById('rot-pot-duvod').value = 'skutečný odběr kanceláře do 10 A, ověřeno měřením'; document.getElementById('rot-pot-rozumim').checked = true; rotPotOkStav(); TD_AKCE.tdROtPotOk();
    await new Promise(r => setTimeout(r, 200));
    const r = { stav0: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav };
    const fa = rfVse(__rz.rady).filter(x => x.ozn === '-FA1')[0], i = document.querySelector('.rot-inc[data-uid="' + fa.uid + '"]');
    i.value = '14'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));   // FI1: 33,6 → 34,8 A
    r.inc = Object.assign(__S.vys(), { stav: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav, klic: !!DOK_TYPY.rozv.cist(dokForm()).otepleni.potvrzeni08 });
    i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
    r.zpet = rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav;
    // další přístroj nad 0,8 In: FI2 na 33 A (ručně)
    const fi2 = rfVse(__rz.rady).filter(x => x.ozn === '-FI2')[0], j = document.querySelector('.rot-inc[data-uid="' + fi2.uid + '"]');
    j.value = '33'; j.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
    r.dalsi = Object.assign(__S.vys(), { stav: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav });
    j.value = ''; j.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
    // nižší Inc (FA1 ručně 12 A → FI1 32,8 A) — potvrzení platí dál
    i.value = '12'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
    r.nizsi = rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav + '|' + !!rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).potvrzeno;
    i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 150));
    // podmínka splněna (RDF tabulka) → běžný zelený, „Smazat nepotřebné potvrzení"
    await __S.set('otepleni.rdfRezim', 'tabulka');
    r.rdf = Object.assign(__S.vys(), { v: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())), btn: !!document.querySelector('#rot-vysledek [data-action="tdROtPotZrusitPotvrzeni"]') });
    r.rdf = { cls: r.rdf.cls, t: r.rdf.t, stav: r.rdf.v.stav, nep: !!r.rdf.v.potvrzeniNepotreba, pot: !!r.rdf.v.potvrzeno, btn: r.rdf.btn };
    return r;
  });
  check('neplatnost: zvýšení Inc (FI1 34,8 A) → oranžový stav s „Potvrzení na vlastní odpovědnost neplatí – změnily se přístroje nebo proudy", záznam zůstane', N.stav0 === 'vyhovuje' && N.inc.stav === 'podminka' && /Potvrzení na vlastní odpovědnost neplatí – změnily se přístroje nebo proudy/.test(N.inc.t) && N.inc.klic && N.zpet === 'vyhovuje', JSON.stringify(N.inc).slice(0, 250));
  check('neplatnost: další přístroj nad 0,8 In (-FI2 33 A) → oranžový stav, potvrzení neplatí', N.dalsi.stav === 'podminka' && /neplatí/.test(N.dalsi.t), N.dalsi.t.slice(0, 200));
  check('nižší Inc než při potvrzení → potvrzení platí dál', N.nizsi === 'vyhovuje|true', N.nizsi);
  check('podmínka splněna (RDF): běžný zelený výsledek s rezervou, potvrzení se nepoužije, „Smazat nepotřebné potvrzení"', N.rdf.stav === 'vyhovuje' && !N.rdf.pot && N.rdf.nep && /✓ Vyhovuje — rezerva/.test(N.rdf.t) && /Smazat nepotřebné potvrzení/.test(N.rdf.t) && N.rdf.btn, JSON.stringify(N.rdf).slice(0, 250));
  await p.locator('#rot-vysledek [data-action="tdROtPotZrusitPotvrzeni"]').click(); await w(300);
  const sm = await p.evaluate(async () => { const d = DOK_TYPY.rozv.cist(dokForm()); const r = { klic: 'potvrzeni08' in (d.otepleni || {}), t: __S.vys().t }; await __S.set('otepleni.rdfRezim', 'bez'); r.stav = rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav; return r; });
  check('„Smazat nepotřebné potvrzení" klíč odebere; po vypnutí RDF zase oranžový stav', !sm.klic && !/Smazat nepotřebné/.test(sm.t) && sm.stav === 'podminka', JSON.stringify(sm));
  // potvrdit, „Zrušit potvrzení"
  const zr = await p.evaluate(async () => {
    TD_AKCE.tdROtPotvrdit(); document.getElementById('rot-pot-duvod').value = 'skutečný odběr do 10 A podle měření'; document.getElementById('rot-pot-rozumim').checked = true; rotPotOkStav(); TD_AKCE.tdROtPotOk(); await new Promise(r => setTimeout(r, 200));
    const a = rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav;
    document.querySelector('#rot-vysledek [data-action="tdROtPotZrusitPotvrzeni"]').click(); await new Promise(r => setTimeout(r, 200));
    const d = DOK_TYPY.rozv.cist(dokForm()); return { a, b: rozvOteplVypocet(d).stav, klic: 'potvrzeni08' in (d.otepleni || {}) };
  });
  check('„Zrušit potvrzení": zpět oranžový stav, klíč v datech není', zr.a === 'vyhovuje' && zr.b === 'podminka' && !zr.klic, JSON.stringify(zr));
  // 1. podmínka splněna → zelený (FI1 63 A místo 40 A)
  const g = await p.evaluate(async () => { const fi = rfVse(__rz.rady).filter(x => x.ozn === '-FI1')[0], In0 = fi.p.In; fi.p.In = 63; dokZmena(); rozvOteplObnovit(); await new Promise(r => setTimeout(r, 150));
    const r = Object.assign(__S.vys(), { stav: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav, ukaz: __S.ukaz(), chybi: __S.chybi().filter(t => /Oteplení/.test(t)) }); fi.p.In = In0; dokZmena(); rozvOteplObnovit(); return r; });
  check('ΣPv ≤ Penc a podmínka splněna (chránič 63 A): zelený „✓ Vyhovuje", ukazatel zelený, v „Co ještě chybí" nic o oteplení', g.stav === 'vyhovuje' && /rot-ok/.test(g.cls) && /✓ Vyhovuje — rezerva/.test(g.t) && /zelena/.test(g.ukaz) && !g.chybi.length, JSON.stringify(g).slice(0, 200));
  // 7. byte-identita bez potvrzení i s ním
  const bi = await p.evaluate(async () => {
    const krok = async () => { await dokUlozitOtevreny(); const u = __dokOtevreny.uid; await dokNacist(); const pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === u));
      if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 300));
      rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; await new Promise(r => setTimeout(r, 300));
      await dokUlozitOtevreny(); await dokNacist(); return { stejne: pred === JSON.stringify(DOK.dokumenty.find(x => x.uid === u)), pot: /potvrzeni08/.test(pred) }; };
    const a = await krok();
    TD_AKCE.tdROtPotvrdit(); document.getElementById('rot-pot-duvod').value = 'skutečný odběr do 10 A podle měření'; document.getElementById('rot-pot-rozumim').checked = true; rotPotOkStav(); TD_AKCE.tdROtPotOk(); await new Promise(r => setTimeout(r, 200));
    const b = await krok();
    return { a, b, stavB: rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())).stav };
  });
  check('bez potvrzení: otevřít, Oteplení, uložit = data bajtově beze změny, žádný klíč potvrzení', bi.a.stejne && !bi.a.pot, JSON.stringify(bi.a));
  check('s potvrzením: otevřít, Oteplení, uložit = data bajtově beze změny, potvrzení platí', bi.b.stejne && bi.b.pot && bi.stavB === 'vyhovuje', JSON.stringify(bi));

  check('bez chyb v konzoli', !p.__err.length && !ps.__err.length, p.__err.concat(ps.__err).join(' | '));
  res.forEach(r => console.log(r));
  await br.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { res.forEach(r => console.log(r)); console.log('❌ SELHALO', e.message); process.exit(1); });
