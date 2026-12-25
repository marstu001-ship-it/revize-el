// Penc skříně: chybějící ΔT, přepočet na dovolené oteplení, porovnání s knihovnou (v9.172, prefix rpnc).
// Kontrolní čísla na obrazovce i v PDF, čtyři pravidla pro ΔT, převzetí z knihovny a ZPĚT, bilance ventilátoru,
// PSC se dvěma poli, rozvaděč uložený předchozí verzí (STARA_PORT) bajtově beze změny. Vše vymyšlené.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (!ok && d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const ma = (t, s) => String(t).replace(/\s+/g, ' ').includes(s);

(async () => {
  const br = await chromium.launch();
  const otevri = async port => {
    const ctx = await br.newContext({ viewport: { width: 1366, height: 900 } });
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1000);
    await p.evaluate(() => { window.__T = {
      dk: (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      h: k => dokForm().querySelector('[data-dk="' + k + '"]').value,
      d: () => DOK_TYPY.rozv.cist(dokForm()), v: () => rozvOteplVypocet(__T.d()),
      vys: () => document.getElementById('rot-vysledek').innerText, knih: () => document.getElementById('rpnc-knih').innerText.trim(), btn: () => document.querySelector('#rpnc-knih .rpnc-btn'),
      pdf: () => { const d = __T.d(), e = document.createElement('div'); e.innerHTML = rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join(' '); return e.textContent; },
      dok: () => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; },
      sk: o => { ['penc', 'pencDt', 'pencZdroj', 'pozn', 'vyrobce', 'typ'].forEach(k => delete __rz.skrin[k]); Object.assign(__rz.skrin, o); dokZmena(); __T.dok(); } }; });
    return p;
  };
  // rozvaděč s jediným zdrojem ztrát = pevné ztráty (+ jistič s Pv 0,0001 W)
  const zaloz = p => p.evaluate(async () => {
    await dokNovy('rozv'); __T.dk('oznaceni', 'RP1'); __T.dk('privodIn', '32'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    const f = rozvVlozit('v-fa-1-B16', 0, 0); f.p.pv = 0.0001; dokZmena(); __T.dok(); __T.dk('otepleni.pevne', '30'); __T.dk('otepleni.tmax', '55');
  });
  const p = await otevri(PORT); await zaloz(p);

  // ── 1. kontrolní čísla ────────────────────────────────────────────────
  for (const [penc, dt, ma2, txt] of [[45, '35', 22.48, '22,5 W'], [100, '30', 60.48, '60,5 W'], [100, '22', 88.85, '88,9 W'], [100, '20', 100, ''], [100, '15', 100, ''], [100, '', 100, '']]) {
    const o = await p.evaluate(([penc, dt]) => { __T.sk({ penc, pozn: dt ? 'ΔT = ' + dt + ' K' : 'bez údaje' }); __T.dk('otepleni.pevne', '10'); const v = __T.v(); return { v: v.pencVyp, penc: v.penc, stav: v.stav, rez: v.rezerva, cel: v.celkem, t: __T.vys(), pdf: __T.pdf(), uk: (rozvOteplUkazatelHned(), document.getElementById('rz-otepl-ukaz').textContent) }; }, [penc, dt]);
    const veta = 'Penc výrobce ' + penc + ' W při ΔT ' + dt + ' K → ' + txt + ' při dovolených 20 K (přepočet programu)', upoz = 'U Penc chybí ΔT, pro které ho výrobce udává. Program nemůže ověřit, že platí pro dovolené oteplení 20 K. Doplňte ΔT z podkladů výrobce.';
    check(penc + ' W při ΔT ' + (dt || '—') + ' K → ' + ma2 + ' W (výpočet, údaj výrobce zvlášť, rezerva, ukazatel)', Math.abs(o.v - ma2) < 0.005 && o.penc === penc && o.stav === 'vyhovuje' && Math.abs(o.rez - (o.v - o.cel)) < 1e-9 && o.uk.includes(' / ' + Math.round(ma2) + ' W'), JSON.stringify(o));
    check('… obrazovka a PDF: ' + (txt ? 'obě hodnoty a „přepočet programu"' : dt ? 'nic navíc' : 'upozornění na chybějící ΔT'),
      txt ? ma(o.t, veta) && ma(o.pdf, veta) && ma(o.pdf, '≤ Penc přepočtené ' + txt) && ma(o.pdf, 'je přepočet programu, ne údaj výrobce') && ma(o.t, 'zadejte ho i s ΔT') && !ma(o.t, 'chybí ΔT')
        : dt ? !/přepočet|chybí ΔT/.test(o.t) && !/přepočet programu|není uvedeno ΔT/.test(o.pdf) : ma(o.t, upoz) && ma(o.pdf, 'U Penc není uvedeno ΔT') && !/přepočet/.test(o.t), o.t + ' || ' + o.pdf.slice(-1500, -900));
  }
  // ── 2. ztráty mezi přepočteným a plným Penc; dovolené oteplení 0 K ────
  const s2 = await otevri(STARA); await zaloz(s2);
  const dNyni = await p.evaluate(() => { __T.sk({ penc: 45, pozn: 'ΔT = 35 K' }); __T.dk('otepleni.pevne', '30'); return __T.d(); });
  const dr = await s2.evaluate(d => rozvOteplVypocet(d).stav, dNyni);
  const ny = await p.evaluate(() => ({ s: __T.v().stav, t: __T.vys(), pdf: __T.pdf(), pr: document.getElementById('rot-prispiva').innerText, uk: rozvOteplOdhad() && rozvOteplOdhad().stav, dov: document.getElementById('rot-dovolene').innerText }));
  check('ztráty 30 W, Penc 45 W při 35 K: ' + (dr === 'vyhovuje' ? 'dřív Vyhovuje, ' : '') + 'teď Nevyhovuje (překročeno o 7,5 W), i v PDF a ukazateli', ny.s === 'nevyhovuje' && ma(ny.t, '✗ Nevyhovuje — překročeno o 7,5 W') && ma(ny.pdf, 'NEVYHOVUJE — ΣPv 30 W > Penc přepočtené 22,5 W') && ny.uk === 'cervena' && /Co nejvíc přispívá/.test(ny.pr) && !/ověřte Penc/.test(ny.dov), JSON.stringify(ny));
  const nula = await p.evaluate(() => { const o = {}; for (const [k, t, pe] of [['nula', '55', 45], ['minus', '60', 45], ['bezdt', '55', 45]]) { __T.sk({ penc: pe, pozn: k === 'bezdt' ? '' : 'ΔT = 35 K' }); __T.dk('otepleni.okoli', t); o[k] = [__T.v().stav, __T.vys(), __T.pdf(), rozvOteplOdhad().stav]; } __T.dk('otepleni.okoli', '35'); return o; });
  check('dovolené oteplení 0 K i záporné nikdy „Vyhovuje" (obrazovka, PDF, ukazatel)', Object.values(nula).every(q => q[0] === 'nevyhovuje' && /dovolené oteplení je/.test(q[1]) && /NEVYHOVUJE — dovolené oteplení/.test(q[2]) && q[3] === 'cervena') && ma(nula.minus[1], '-5 K'), JSON.stringify(nula));
  const kn = await p.evaluate(() => { __rzOteplKnih = 30; __rzOteplKnihDov = 20; const f = (penc, pozn) => rozvOteplKnihHtml({ druh: 'skrin', penc, pozn }).replace(/<[^>]*>/g, '').trim(); const o = [f(45, 'ΔT = 35 K'), f(45, ''), f(45, 'ΔT 20 K')]; __rzOteplKnihDov = 0; o.push(f(45, '')); __rzOteplKnih = null; return o.map(x => x.replace(/\u00a0/g, ' ')); });
  check('procenta u skříní v knihovně se stejným přepočtem', kn.join('|') === '≈ 133 %|≈ 67 %|≈ 67 %|✗ 0 K', kn.join('|'));

  // ── 3. podmínka 0,8 In a hranice 80 % proti přepočtenému Penc ─────────
  const pod = await p.evaluate(() => { __T.sk({ penc: 45, pozn: 'ΔT = 35 K' }); __T.dk('otepleni.pevne', '20'); const o = { pr: /Co nejvíc/.test(document.getElementById('rot-prispiva').innerText), uk: rozvOteplOdhad().stav };
    const i = document.querySelector('.rot-inc'); i.value = '15'; i.dispatchEvent(new Event('input', { bubbles: true })); o.s20 = __T.v().stav; o.pdf = __T.pdf(); __T.dk('otepleni.pevne', '30'); o.s30 = __T.v().stav; i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); return o; });
  check('nad 80 % přepočteného Penc: „Co nejvíc přispívá" a oranžový ukazatel', pod.pr && pod.uk === 'oranzova', JSON.stringify(pod));
  check('podmínka 0,8 In se posuzuje proti přepočtenému Penc', pod.s20 === 'podminka' && pod.s30 === 'nevyhovuje' && ma(pod.pdf, '≤ Penc přepočtené 22,5 W, ale nesplněna podmínka'), JSON.stringify([pod.s20, pod.s30]));

  // ── 4. které ΔT k Penc patří ──────────────────────────────────────────
  const dt = await p.evaluate(() => { const o = {}, S = k => { o[k] = [__T.v().dt, __T.h('otepleni.dt'), __T.v().pencVyp, (__T.d().otepleni || {}).dt || '']; };
    __T.dk('otepleni.pevne', '10'); __T.sk({ penc: 45, pozn: 'ΔT = 35 K' }); S('pozn');
    __T.dk('otepleni.penc', '60'); S('rucniPenc'); o.txt = __T.vys(); o.pole = __T.d().otepleni.penc;
    __T.dok(); S('rucniPo'); __T.dk('otepleni.dt', '35'); S('obaRucni');
    __T.dk('otepleni.dt', ''); __T.dk('otepleni.penc', ''); S('zpet');
    __T.dk('otepleni.dt', '25'); S('rucniDt'); __T.dk('otepleni.dt', '');
    __T.sk({ penc: 45, pozn: 'ΔT = 35 K', pencZdroj: 'Výrobce A S-1', pencDt: '30' }); S('zdroj');
    __T.sk({ penc: 45, pozn: 'ΔT = 35 K', pencZdroj: 'Výrobce A S-1' }); S('zdrojStary'); __T.sk({ penc: 45, pozn: 'ΔT = 35 K' }); return o; });
  check('ΔT z poznámky skříně jako dosud', dt.pozn[0] === '35' && dt.pozn[1] === '35' && dt.pozn[3] === '', JSON.stringify(dt.pozn));
  check('ručně zadané Penc bez ΔT: ΔT neuvedené, pole ho hned přestane nabízet, upozornění', dt.rucniPenc[0] === '' && dt.rucniPenc[1] === '' && dt.rucniPenc[2] === 60 && dt.pole === '60' && dt.rucniPo[1] === '' && ma(dt.txt, 'U Penc chybí ΔT'), JSON.stringify(dt));
  check('ručně zadané ΔT má přednost a uloží se, i když je stejné jako u skříně', dt.obaRucni[0] === '35' && dt.obaRucni[3] === '35' && Math.abs(dt.obaRucni[2] - 60 * Math.pow(20 / 35, 1.24)) < 1e-9 && dt.rucniDt[0] === '25', JSON.stringify(dt));
  check('smazané ruční Penc vrátí ΔT skříně', dt.zpet[0] === '35' && dt.zpet[1] === '35' && dt.zpet[3] === '', JSON.stringify(dt.zpet));
  check('Penc z jiné položky: pencDt, bez něj neuvedené (ne poznámka skříně)', dt.zdroj[0] === '30' && dt.zdroj[1] === '30' && dt.zdrojStary[0] === '' && dt.zdrojStary[1] === '', JSON.stringify([dt.zdroj, dt.zdrojStary]));

  // ── 5. porovnání s knihovnou ──────────────────────────────────────────
  await p.evaluate(() => { let i = 0; const S = (typ, penc, d, o) => rozvPolozkaNorm(Object.assign({ id: 'rp' + i++, druh: 'skrin', zdroj: 'import', vyrobce: 'Výrobce A', typ, rady: 3, modulu: 12, penc, pozn: d ? 'ΔT = ' + d + ' K' : '' }, o));
    window.__K = [S('S-1', 55.4, '20'), S('S-2', 40, ''), S('S-3', 50, '20'), S('S-3', 60, '20'), S('S-4', '', '20'), S('S-5', 70, '30'), S('S-5', 70, '30', { nazev: 'jiná barva' }), S('S-6', 70, '20'), S('S-6', 70, '30'), S('P-1', 90, '35', { druh: 'pole', sirkaMm: 600, vyskaMm: 2000 })];
    DOK.rozvKnihovna = __K; rozvKnihovnaZmenena(); });
  const A = { vyrobce: 'Výrobce A' };
  const kd = await p.evaluate(A => { const o = {}, T = (k, s) => { __T.sk(Object.assign({}, A, s)); o[k] = [__T.knih(), !!__T.btn()]; };
    T('jine', { typ: 'S-1', penc: 69.3 }); T('bezDt', { typ: 'S-1', penc: 55.4 }); T('jineDt', { typ: 'S-1', penc: 55.4, pozn: 'ΔT 35 K' }); T('stejne', { typ: 'S-1', penc: 55.4, pozn: 'ΔT = 20 K' });
    T('knihBezDt', { typ: 'S-2', penc: 40, pozn: 'ΔT = 35 K' }); T('vic', { typ: 'S-3', penc: 1 }); T('bezPenc', { typ: 'S-4', penc: 1 }); T('neni', { typ: 'S-1x', penc: 1 }); T('velikost', { typ: 's-1', penc: 1 }); T('dvaStejne', { typ: 'S-5', penc: 1 }); T('ruzneDt', { typ: 'S-6', penc: 1 });
    T('zdroj', { typ: 'S-1', penc: 69, pencZdroj: 'Výrobce A S-5' }); T('chybi', { typ: 'S-1', penc: '' }); return o; }, A);
  check('hláška „Knihovna má teď Penc 55,4 W při ΔT 20 K, v rozvaděči je 69,3 W bez ΔT." a tlačítko Převzít', ma(kd.jine[0], 'Knihovna má teď Penc 55,4 W při ΔT 20 K, v rozvaděči je 69,3 W bez ΔT.') && kd.jine[1], JSON.stringify(kd.jine));
  check('chybějící nebo jiné ΔT se hlásí, stejné ne', kd.bezDt[1] && ma(kd.jineDt[0], '55,4 W při ΔT 35 K.') && kd.stejne[0] === '' && kd.knihBezDt[0] === '', JSON.stringify(kd));
  check('nejednoznačná, chybějící, nepřesná položka a položka bez Penc → nic; dvě shodné ano', ['vic', 'bezPenc', 'neni', 'velikost', 'ruzneDt'].every(k => kd[k][0] === '') && kd.dvaStejne[1], JSON.stringify(kd));
  check('Penc převzaté z jiné položky se porovná s ní', ma(kd.zdroj[0], 'Penc 70 W při ΔT 30 K, v rozvaděči je 69 W bez ΔT'), kd.zdroj[0]);
  check('skříň bez Penc: „v rozvaděči Penc chybí"', ma(kd.chybi[0], 'v rozvaděči Penc chybí') && kd.chybi[1], kd.chybi[0]);

  const pr = await p.evaluate(async A => { const o = {}; __T.sk(Object.assign({}, A, { typ: 'S-1', penc: 69.3, pozn: 'ΔT = 35 K' })); const pred = JSON.stringify(__rz.skrin), rady = JSON.stringify(__rz.rady);
    rozvZalozkaNastavit('navrh'); __T.dok(); rozvKnihovnaZmenena(); o.sam = JSON.stringify(__rz.skrin) === pred;
    __T.btn().click(); const sk = JSON.parse(JSON.stringify(__rz.skrin)); o.penc = sk.penc; o.dt = sk.pencDt; o.v = __T.v().pencVyp; o.h = [__T.h('otepleni.penc'), __T.h('otepleni.dt')]; o.kn = __T.knih(); o.ot = JSON.stringify(__T.d().otepleni);
    const b = JSON.parse(pred); delete sk.pencDt; b.penc = sk.penc = 0; o.jen = JSON.stringify(sk) === JSON.stringify(b) && JSON.stringify(__rz.rady) === rady;
    zpetPosledni(); o.zpet = JSON.stringify(__rz.skrin) === pred; o.znovu = !!__T.btn();
    __T.sk(Object.assign({}, A, { typ: 'S-2', penc: 69.3, pozn: 'ΔT = 35 K' })); __T.btn().click(); o.bez = [__rz.skrin.penc, __rz.skrin.pencDt, __T.v().dt, __T.knih()]; return o; }, A);
  check('program sám nic nepřevezme (otevření, změna knihovny)', pr.sam);
  check('Převzít zapíše jen Penc a pencDt, hláška zmizí, výpočet i pole se přepočtou', pr.penc === 55.4 && pr.dt === '20' && pr.v === 55.4 && pr.jen && pr.kn === '' && !/"(penc|dt)":"[^"]/.test(pr.ot), JSON.stringify(pr));
  check('ZPĚT vrátí Penc i neexistující klíč pencDt', pr.zpet && pr.znovu);
  check('převzetí Penc bez ΔT: staré ΔT z poznámky k němu nepatří', pr.bez[0] === 40 && pr.bez[1] === '' && pr.bez[2] === '' && pr.bez[3] === '', JSON.stringify(pr.bez));
  const ru = await p.evaluate(A => { const o = {}; __T.sk(Object.assign({}, A, { typ: 'S-1', penc: 69.3 })); __T.dk('otepleni.penc', '60'); o.penc = [__T.knih(), !!__T.btn()]; __T.dk('otepleni.penc', ''); __T.dk('otepleni.dt', '25'); o.dt = [__T.knih(), !!__T.btn()]; __T.dk('otepleni.dt', ''); o.zpet = !!__T.btn();
    const pred = JSON.stringify(__rz.skrin); window.__formReadOnly = true; __T.dok(); o.ro = [__T.knih(), !!__T.btn()]; __T.btn().click(); o.roData = __rz.skrin.penc === 55.4; zpetPosledni(); o.roData = o.roData && JSON.stringify(__rz.skrin) === pred; window.__formReadOnly = false; o.pdf = __T.pdf(); __T.dok(); return o; }, A);
  check('ručně zadané Penc nebo ΔT: hláška, že má přednost, bez tlačítka', ma(ru.penc[0], 'je Penc zadané ručně a má přednost') && !ru.penc[1] && ma(ru.dt[0], 'je ΔT zadané ručně a má přednost') && !ru.dt[1] && ru.zpet, JSON.stringify(ru));
  check('zámek dokončené zprávy se rozvaděče netýká (v9.173): hláška i Převzít zůstanou a zapíší; do PDF hláška nejde', ma(ru.ro[0], 'Knihovna má teď Penc') && ru.ro[1] && ru.roData && !/Knihovna má/.test(ru.pdf), JSON.stringify(ru.ro));

  // převzetí z jiné položky (Doplnit z knihovny) uloží ΔT té položky
  const dop = await p.evaluate(async () => { const o = {}; __T.sk({ penc: '', pozn: 'ΔT = 35 K' }); const pred = JSON.stringify(__rz.skrin);
    TD_AKCE.tdRPvkOtevrit(); const s = document.querySelector('#rz-pvk-obsah select[data-pvk-penc]'); s.value = 'rp5'; s.dispatchEvent(new Event('change', { bubbles: true })); TD_AKCE.tdRPvkPouzit(); o.a = [__rz.skrin.penc, __rz.skrin.pencZdroj, __rz.skrin.pencDt, __T.v().dt]; zpetPosledni(); o.zpet = JSON.stringify(__rz.skrin) === pred;
    TD_AKCE.tdRPvkOtevrit(); const t = document.querySelector('#rz-pvk-obsah select[data-pvk-penc]'); t.value = 'rp1'; t.dispatchEvent(new Event('change', { bubbles: true })); TD_AKCE.tdRPvkPouzit(); o.b = [__rz.skrin.penc, 'pencDt' in __rz.skrin, __T.v().dt]; zpetPosledni(); return o; });
  check('„Doplnit z knihovny" uloží Penc i ΔT položky, bez ΔT je neuvedené; ZPĚT bajtově', JSON.stringify(dop.a) === '[70,"Výrobce A S-5","30","30"]' && JSON.stringify(dop.b) === '[40,false,""]' && dop.zpet, JSON.stringify(dop));

  // číslo a jednotka se nesmí rozdělit na dva řádky (pevná mezera na obrazovce i v PDF); Převzít na telefonu vlevo pod textem
  const nb = await p.evaluate(A => { const zle = /\d (?:W|K)(?![A-Za-zÀ-ž])|ΔT \d/, o = {}; __T.dk('otepleni.pevne', '10');
    __T.sk(Object.assign({}, A, { typ: 'S-1', penc: 69.3, pozn: 'ΔT = 35 K' })); const T = s => [...document.querySelectorAll(s)].map(e => e.textContent).join(' | ');
    o.a = T('.rpnc-box') + T('.rot-souc'); const e = document.createElement('div'), d = __T.d(); e.innerHTML = rozvPdfOtepleni(d, rozvDokEff(d)).map(b => b.html || '').join(' ');
    o.pdf = [...e.querySelectorAll('.rot-pdf-souc tr')].map(r => r.textContent).filter(t => /přepočt|přepočet/.test(t)).join(' | '); __T.sk(Object.assign({}, A, { typ: 'S-1', penc: 69.3 })); o.b = T('.rpnc-box');
    o.zle = ['a', 'pdf', 'b'].filter(k => zle.test(o[k]) || !/\d\u00a0W/.test(o[k])); o.jine = rpncNb('5 Whr, 3 kusy, 2 Kč'); return o; }, A);
  check('pevná mezera mezi číslem a W / K i za ΔT (obrazovka, PDF)', !nb.zle.length && nb.jine === '5 Whr, 3 kusy, 2 Kč', JSON.stringify(nb));
  const poloha = () => p.evaluate(() => { const b = document.querySelector('#rpnc-knih .rpnc-btn'), k = b.parentNode, r = document.createRange(); r.selectNodeContents(k.firstChild); const t = r.getClientRects(), q = b.getBoundingClientRect(); return { dx: q.left - t[0].left, pod: q.top - t[t.length - 1].bottom }; });
  const pPc = await poloha(); await p.setViewportSize({ width: 375, height: 800 }); await w(300); const pTel = await poloha(); await p.setViewportSize({ width: 1366, height: 900 }); await w(300);
  check('Převzít: na telefonu vlevo pod textem hlášky bez odsazení, na PC vedle textu', Math.abs(pTel.dx) < 1 && pTel.pod >= 0 && pPc.dx > 50 && pPc.pod < 0, JSON.stringify([pPc, pTel]));

  // ── 6. bilance ventilátoru ────────────────────────────────────────────
  const bil = await p.evaluate(() => { __T.sk({ penc: 45, pozn: 'ΔT = 35 K' }); __T.dk('otepleni.pevne', '80'); __T.dk('otepleni.vetrani', 'ventilator'); const v = __T.v(), o = { p: v.pomucka.pencBil, vyp: v.pencVyp, Q: v.pomucka.Q, c: v.celkem, t: __T.vys() }; __T.sk({ penc: 45 }); o.bez = __T.v().pomucka.Q === __T.v().celkem; __T.dk('otepleni.vetrani', 'bez'); return o; });
  check('bilance ventilátoru: stejný přepočet (22,48 W), bez ΔT se Penc neodečítá', bil.p === bil.vyp && Math.abs(bil.p - 22.48) < 0.005 && Math.abs(bil.Q - (bil.c - bil.p)) < 1e-9 && ma(bil.t, '45 W při 35 K → 22,5 W při 20 K (přepočet programu)') && bil.bez, JSON.stringify(bil));

  // ── 7. PSC: jedno pole, dvě různá pole, převod z DBO ──────────────────
  const psc = await p.evaluate(async () => { const o = {}; await dokUlozitZmeny(); await dokNovy('psc'); rozvSkrinNastavit(rozvKnihPolozka('v-pole-600')); __T.dk('oznaceni', 'RP2'); __T.dk('privodIn', '250');
    const P = __rz.skrin.pole; Object.assign(P[0], { penc: 45, pozn: 'ΔT = 35 K' }); rozvVlozit('v-fa-1-B16', 0, 0).p.pv = 1; dokZmena(); __T.dok(); __T.dk('otepleni.tmax', '55'); o.jedno = [__T.v().pencVyp, __T.v().stav];
    pscPolePridat(rozvKnihPolozka('v-pole-800'), true); Object.assign(__rz.skrin.pole[1], { vyrobce: 'Výrobce A', typ: 'P-1', penc: 120, pozn: '' }); dokZmena(); __T.dok();
    o.pole = [...document.querySelectorAll('.rpnc-pole')].map(x => x.innerText); o.stav = __T.v().stav; const p0 = JSON.stringify(__rz.skrin.pole[0]), p1 = JSON.stringify(__rz.skrin.pole[1]);
    document.querySelector('.rpnc-pole .rpnc-btn').click(); o.po = [JSON.stringify(__rz.skrin.pole[0]) === p0, __rz.skrin.pole[1].penc, __rz.skrin.pole[1].pencDt]; o.pole2 = [...document.querySelectorAll('.rpnc-pole')].map(x => x.innerText); zpetPosledni(); o.zpet = JSON.stringify(__rz.skrin.pole[1]) === p1; return o; });
  check('PSC s jedním polem: přepočet z údajů pole', Math.abs(psc.jedno[0] - 22.48) < 0.005 && psc.jedno[1] === 'vyhovuje', JSON.stringify(psc.jedno));
  check('PSC se dvěma poli: každé zvlášť (přepočet × chybějící ΔT + knihovna)', psc.stav === 'nelze' && psc.pole.length === 2 && ma(psc.pole[0], '→ 22,5 W') && !/Knihovna/.test(psc.pole[0]) && ma(psc.pole[1], 'U Penc chybí ΔT') && ma(psc.pole[1], 'Knihovna má teď Penc 90 W při ΔT 35 K, v rozvaděči je 120 W bez ΔT'), JSON.stringify(psc.pole));
  check('PSC: Převzít změní jen své pole, ZPĚT ho vrátí', psc.po[0] && psc.po[1] === 90 && psc.po[2] === '35' && ma(psc.pole2[1], 'Penc výrobce 90 W při ΔT 35 K') && psc.zpet, JSON.stringify(psc));
  const prev = await p.evaluate(async () => { await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); Object.assign(__rz.skrin, { penc: 45, pencZdroj: 'Výrobce A S-5', pencDt: '30', pozn: 'ΔT = 35 K' }); dokZmena(); await rozvPrevest('psc'); const a = __rz.skrin.pole[0], o = [a.pencZdroj, a.pencDt]; await rozvPrevest('rozv'); return o.concat([__rz.skrin.pencZdroj, __rz.skrin.pencDt]); });
  check('převod DBO → PSC → DBO nese zdroj Penc i jeho ΔT', prev.join('|') === 'Výrobce A S-5|30|Výrobce A S-5|30', prev.join('|'));

  // ── 8. rozvaděč uložený předchozí verzí ───────────────────────────────
  const st = await s2.evaluate(async () => { Object.assign(__rz.skrin, { penc: 69.3, vyrobce: 'Výrobce A', typ: 'S-1', pencZdroj: 'Výrobce A S-1', pozn: 'ΔT = 35 K' }); dokZmena(); __T.dok(); await dokUlozitRucne(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid)); });
  const po = await p.evaluate(async t => { const d = JSON.parse(t); await dokUlozitZmeny(); DOK.dokumenty.push(d); await dokZapsat(); await dokOtevrit(d.uid); __T.dok(); const o = { hl: !!__T.btn(), dt: __T.h('otepleni.dt') }; rozvZalozkaNastavit('navrh'); __T.dok(); o.neul = dokNeulozeno(); await dokUlozitRucne(); await dokOtevritSeznam('rozv'); o.d = JSON.stringify(DOK.dokumenty.find(x => x.uid === d.uid)); return o; }, st);
  check('rozvaděč z předchozí verze: hláška ano, otevření a zavření data bajtově nezmění', po.d === st && !po.neul && po.hl && po.dt === '', po.d.length + ' / ' + st.length + ' ' + JSON.stringify([po.neul, po.hl, po.dt]));

  // ── 9. rychlost s velkou knihovnou, předpona ──────────────────────────
  const ry = await p.evaluate(async A => { DOK.rozvKnihovna = __K.concat(Array.from({ length: 16000 }, (_, i) => rozvPolozkaNorm({ id: 'v' + i, druh: i % 4 ? 'pristroj' : 'skrin', kat: 'FA', zdroj: 'import', vyrobce: 'Výrobce ' + i % 30, typ: 'T-' + i, rady: 2, modulu: 12, penc: 20, sirka: 1 }))); rozvKnihovnaZmenena();
    await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); rozvVlozit('v-fa-1-B16', 0, 0); __T.sk(Object.assign({}, A, { typ: 'S-1', penc: 69.3 }));
    __rpncRejstrik = null; let t = performance.now(); rpncRejstrik(); const stav = performance.now() - t; const sk = __rz.skrin; t = performance.now(); for (let i = 0; i < 1000; i++) rpncRozdil(sk); const h = (performance.now() - t) / 1000;
    const d = __T.d(); t = performance.now(); for (let i = 0; i < 20; i++) rozvOteplObnovit(); return { n: DOK.rozvKnihovna.length, stav, h, prekr: (performance.now() - t) / 20, je: !!__T.btn() }; }, A);
  check('knihovna 16 000 položek: hledání pod 0,1 ms, rejstřík jednou pod 100 ms', ry.je && ry.h < 0.1 && ry.stav < 100, JSON.stringify(ry));
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  const fn = [...src.matchAll(/^(?:async )?function (\w+)\(/gm)].map(m => m[1]), rp = fn.filter(f => /^rpnc/.test(f));
  check('předpona rpnc: každá funkce jen jednou', rp.length > 10 && new Set(rp).size === rp.length, rp.join(','));
  check('bez chyb na stránce', !p.__err.length && !s2.__err.length, p.__err.concat(s2.__err).join(' | '));
  console.log(res.join('\n') + '\n   rychlost: ' + JSON.stringify(ry)); await br.close(); process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n') + '\n❌ SELHALO ' + e.message); process.exit(1); });
