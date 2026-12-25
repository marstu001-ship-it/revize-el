// Riziko LPS – opravy v9.174: koordinované SPD a PC (čl. B.5, pozn. 1), hodnoty „lepší než
// LPL I" jen pro PM a PZ, zápis čísel s exponentem, dříve uložené výpočty. Data vymyšlená.
// Proti v9.173: PORT=8902 (hlavní kontroly tam padají).
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const { chromium } = require('./pw');
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const bl = (a, b, t) => Math.abs(a - b) <= Math.abs(b) * (t || 0.01);
const NEM = (x, o) => Object.assign({ model: 1, cislo: 'RLPS-0001', typ: 'nemocnice', nazev: 'Vymyšlená nemocnice', investor: {}, datum: '2026-01-05', prevz: {}, prevzato: {},
  v: Object.assign({ L: '40', W: '20', H: '10', cd: '0.25', ps: 'zdivo', td: '25', kat: 'vysoka', lo: '1', 's.b.ll': '200', 's.b.uloz': 'pod', 's.b.ce': '0.1', 'v.a.uw': '2,5', 'v.a.pspd': 'I', 'z.c.rf': 'pniz', hodnotitF: '' }, x || {}),
  vedeni: [{ uid: 'a', druh: 'nn', sekce: [{ uid: 'b' }] }], zony: [{ uid: 'c', druh: 'vnitrni' }] }, o || {});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1366, height: 1000 }, deviceScaleFactor: process.env.SNIMKY ? 2 : 1 });
  await c.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1100);
  const V = (d, pr) => p.evaluate(([d, pr]) => { const r = rlVypocet(d, pr); return { R: r.R, F: r.F, PC: r.PC, PM: r.PM, ok: r.vyhovuje, nez: !!r.spdNezap, ch: r.chyby, PW: r.zony[0] && r.zony[0].linky && r.zony[0].linky[0].PW, PZ: r.zony[0] && r.zony[0].linky && r.zony[0].linky[0].PZ }; }, [d, pr || null]);

  // B1 — nezávislý přepočet PC v testu: ND·(1 − 0,01)·Pe·(PP·LO1 + LO2) je rozdíl proti původnímu
  const k = await V(NEM()), ND = 5 * (800 + 60 * 60 + Math.PI * 900) * 0.25e-6;
  check('B1 kontrolní příklad: PC = 1 a R asi 2,4·10⁻⁵ (nevyhovuje)', k.PC === 1 && bl(k.R, 2.4e-5, 0.03) && !k.ok && k.nez, k);
  check('B1 rozdíl proti dřívějšku odpovídá ND·0,99·(LO1 + LO2)', bl(k.R - 6.4e-6, ND * 0.99 * 2e-3, 0.02), k.R - 6.4e-6);
  const lps = await V(NEM({ lps: 'III' })), zb = await V(NEM({ ps: 'zb' })), zbp = await V(NEM({ ps: 'zb', psLps: '1' }));
  check('B1 s vnějším LPS se SPD do PC započítají', bl(lps.PC, 0.01) && !lps.nez, lps.PC);
  check('B1 samotná propojená ŽB konstrukce nestačí', zb.PC === 1 && zb.nez, zb.PC);
  check('B1 ŽB konstrukce jako přirozený LPS: PC s PSPD', bl(zbp.PC, 0.01) && !zbp.nez, zbp.PC);
  check('B1 PM, PW, PZ se PSPD počítají dál', bl(k.PM, 0.01) && bl(k.PW, 0.01 * 1) && bl(k.PZ, 0.01), { PM: k.PM, PW: k.PW, PZ: k.PZ });
  const n = await p.evaluate(d => { const v = rlNavrh(d); return { n: v.varianty.map(x => ({ t: x.popis.text, R: x.r.R, znovu: rlVypocet(d, x.prepis).R })), pot: rlLpsPotreba(d), r: rlVypocet(d, { lps: rlLpsPotreba(d) || 'I' }).vyhovuje }; }, NEM());
  check('B1 návrh: varianty vyhoví i při novém výpočtu a jen s LPS', n.n.length > 0 && n.n.every(x => x.R <= 1e-5 && x.R === x.znovu && /LPS/.test(x.t)), n);
  check('B1 potřebná třída LPS počítá stejně', n.pot !== '0' && n.pot != null && n.r, n.pot);

  // B2
  const b2 = await V(NEM({ lps: 'I', 'v.a.pspd': 'L3' }));
  check('B2 „lepší než LPL I": PC a PW 0,01, PM a PZ 1·10⁻⁵', bl(b2.PC, 0.01) && bl(b2.PW, 0.01) && bl(b2.PM, 1e-5) && bl(b2.PZ, 1e-5), b2);
  check('B2 popisek volby to říká', await p.evaluate(() => RL_PSPD.filter(o => /^L\d/.test(o[0])).every(o => /PM a PZ/.test(o[1]) && /PC a PW/.test(o[1]))));
  check('B2 návrh nesníží SPD „lepší než LPL I"', await p.evaluate(d => rlNavrh(d).varianty.every(v => v.prepis['v.a.pspd'] === 'L3'), NEM({ 'v.a.pspd': 'L3' })));

  // B3
  const cis = await p.evaluate(() => ['1·10^-5', '1×10^-5', '1x10-5', '10⁻⁵', '1·10⁻⁵', '2,5·10^-3', '1e-5', '1E-5', '0,01', '1 000', '1·10^3', '10', '-2'].map(x => rlCislo(x)));
  check('B3 zápisy čísel', JSON.stringify(cis) === JSON.stringify([1e-5, 1e-5, 1e-5, 1e-5, 1e-5, 2.5e-3, 1e-5, 1e-5, 0.01, 1000, 1000, 10, -2]), cis);
  const nec = await p.evaluate(() => ['1x105', '1.000,5', 'cca 5', '10-5', '3x2', '5 m'].map(x => isNaN(rlCislo(x))));
  check('B3 nejednoznačné zápisy se nečtou', nec.every(Boolean), nec);

  // formulář: otevřít dříve uložený výpočet
  const ulozeny = { uid: 'r1', typ: 'rlps', cislo: 'RLPS-0001', vytvoreno: '2026-01-05T08:00:00.000Z', upraveno: '2026-01-05T08:00:00.000Z', data: NEM() };
  const nedotceny = { uid: 'r2', typ: 'rlps', cislo: 'RLPS-0002', vytvoreno: '2026-01-05T08:00:00.000Z', upraveno: '2026-01-05T08:00:00.000Z', data: NEM({ 'v.a.pspd': '0' }, { cislo: 'RLPS-0002' }) };
  const pred = JSON.stringify([ulozeny, nedotceny]);
  await p.evaluate(async a => { await dokNacist(); DOK.dokumenty = a; await dokZapsat(); await dokOtevrit('r1'); }, [ulozeny, nedotceny]); await w(400);
  const T = () => p.evaluate(() => document.getElementById('rl-vys').innerText.replace(/\s+/g, ' '));
  let t = await T();
  check('B4 hláška u dříve uloženého výpočtu: dříve 6,4·10⁻⁶, nyní 2,4·10⁻⁵', /Výpočet byl ve v9\.174 opraven, výsledek se změnil: dříve R = 6,\d+·10⁻⁶ .*nyní R = 2,\d+·10⁻⁵/.test(t), t.slice(0, 260));
  check('B1 u výsledku je věta, proč se SPD do PC nezapočítaly', /Koordinované SPD se do pravděpodobnosti PC nezapočítaly/.test(t));
  check('B1 zdivo: volba přirozeného LPS se nenabízí', await p.evaluate(() => !document.querySelector('[data-pole="psLps"]')));
  if (process.env.SNIMKY) { await p.evaluate(() => window.scrollTo(0, 0)); await w(300); await p.screenshot({ path: process.env.SNIMKY + '/04-riziko-oprava-hlaska.png' });
    await p.evaluate(() => TD_AKCE.tdRlNavrh()); await w(300); await p.screenshot({ path: process.env.SNIMKY + '/03-riziko-navrh.png' }); await p.evaluate(() => closeModal('modal-rl-navrh')); }
  const pdf = await p.evaluate(() => rlPdfBloky(__rl.d).map(x => x.html).join(' ').replace(/<[^>]+>/g, ' '));
  check('B1 PDF má větu a „do PC nezapočteno"', /Koordinované SPD se do pravděpodobnosti PC nezapočítaly/.test(pdf) && /do PC nezapočteno/.test(pdf));
  await p.evaluate(() => dokUlozitZmeny());
  await p.evaluate(async () => { await dokOtevrit('r2'); }); await w(300);
  check('B4 výpočet, kterého se oprava netýká, hlášku nemá', !/opraven/.test(await T()));
  check('B4 otevření uložená data nemění', (await p.evaluate(async () => { await dokNacist(); return JSON.stringify(DOK.dokumenty); })) === pred);
  await p.evaluate(async () => { await dokOtevrit('r1'); }); await w(300);
  await p.selectOption('[data-rl="ps"]', 'zb'); await w(150);
  check('B1 u ŽB konstrukce je volba přirozeného LPS, výchozí ne', await p.evaluate(() => { const i = document.querySelector('[data-pole="psLps"] input'); return !!i && !i.checked; }));
  await p.check('[data-pole="psLps"] input'); await w(150);
  check('B1 zaškrtnutí větu odstraní', !/nezapočítaly/.test(await T()));
  await p.selectOption('[data-rl="ps"]', 'zdivo'); await w(100);
  await p.evaluate(() => { document.querySelectorAll('details').forEach(x => x.open = true); });
  await p.fill('[data-rl="LO1"]', '1x105'); await w(150);
  const e1 = await p.evaluate(() => { const f = document.querySelector('.rl-form [data-pole="LO1"]'); return { t: f.querySelector('.rl-necit').innerText, c: f.classList.contains('rl-chybi') }; });
  check('B3 nečitelné číslo je u pole označené a výpočet se zastaví', /nejde přečíst/.test(e1.t) && e1.c && /LO1/.test(await T()), e1);
  await p.fill('[data-rl="LO1"]', '1·10^-3'); await w(150);
  check('B3 po opravě chyba zmizí', await p.evaluate(() => !document.querySelector('.rl-form [data-pole="LO1"]').classList.contains('rl-chybi') && !rlVypocet(__rl.d).chyby.length));
  await p.evaluate(() => dokUlozitRucne()); await w(400);
  check('B4 po uložení nového výpočtu hláška zmizí', !/opraven/.test(await T()) && await p.evaluate(() => dokNajit('r1').data.vypocet === 174));
  check('žádná chyba stránky', !err.length, err);
  console.log(res.join('\n')); await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('SELHALO: ' + e.message); process.exit(1); });
