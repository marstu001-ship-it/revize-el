// Hlídání odstranění revizních závad (v9.170, prefix zod). Vymyšlená data
// (testy/zavady-odstraneni-data.js). Stará verze (v9.169) na STARA_PORT pro
// porovnání zálohy bajt po bajtu.
const { chromium } = require('./pw');
const FIXT = require('./zavady-odstraneni-data.js');
const PORT = process.env.PORT || 8901;
const STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => { res.push((ok ? '✅' : '❌') + ' ' + n + (ok || d === undefined ? '' : ' — ' + d)); };
const fixt = o => '(' + FIXT.toString() + ')(' + JSON.stringify(o || {}) + ')';

(async () => {
  const b = await chromium.launch();
  const err = [];
  const otevri = async (port, vp, mob) => {
    const ctx = await b.newContext(mob ? { viewport: vp, isMobile: true, hasTouch: true } : { viewport: vp || { width: 1400, height: 1000 } });
    await ctx.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); });
    const p = await ctx.newPage();
    p.on('pageerror', e => err.push(port + ': ' + e.message));
    p.__odpovedi = [];
    p.__dotazy = [];
    p.on('dialog', d => { p.__dotazy.push(d.message()); const o = p.__odpovedi.length ? p.__odpovedi.shift() : true; o ? d.accept() : d.dismiss(); });
    await p.goto('http://127.0.0.1:' + port + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(900);
    return p;
  };
  const p = await otevri(PORT);

  // ── 1. Přepínač: výchozí vypnuto, bez něj nic ──────────────────────────
  await p.evaluate(fixt({ protokoly: true, zap: false }));
  let r = await p.evaluate(() => ({
    zap: zodZap(), def: JSON.stringify(STORE_VYCHOZI.zodNast),
    tl: document.querySelectorAll('#archiv-container .zod-sl2, .zod-tl-nema, .zod-tl-rozprac, .zod-tl-hotovo, tr.zod-radek').length,
    souhrn: getComputedStyle(document.getElementById('zod-souhrn')).display,
    opt: !!document.querySelector('#archiv-stav option[value="zod"]'),
    chain: document.querySelectorAll('.zod-sl1 .zod-tl-chain').length,
    zaloha: null
  }));
  check('vypnuto ve výchozím stavu (STORE_VYCHOZI.zodNast prázdné)', !r.zap && r.def === '{}', r.def);
  check('vypnuto: žádné tlačítko, řádek protokolu ani sloupeček závad', r.tl === 0, r.tl);
  check('vypnuto: řádek nad archivem schovaný, ve filtru Stav volba není', r.souhrn === 'none' && !r.opt);
  check('vypnuto: tlačítko „starší" zůstává ve svém sloupečku', r.chain === 1, r.chain);
  r = await p.evaluate(async () => { const t = JSON.parse(await buildZalohaBlob().text()); return { n: (t.zodProtokoly || []).length, nast: t.zodNast }; });
  check('vypnuto: protokoly jdou do zálohy', r.n === 2 && r.nast === undefined, JSON.stringify(r));
  r = await p.evaluate(() => { showScreen('nastaveni'); return { zap: document.getElementById('zod-zap').checked, det: getComputedStyle(document.getElementById('zod-nast-detail')).display }; });
  check('Nastavení: přepínač nezaškrtnutý, firemní hlavička schovaná', !r.zap && r.det === 'none', JSON.stringify(r));
  await p.click('#zod-zap');
  r = await p.evaluate(() => ({ zap: zodZap(), det: getComputedStyle(document.getElementById('zod-nast-detail')).display, n: STORE.zodProtokoly.length }));
  check('zapnutí v Nastavení: hlídání běží, hlavička se ukáže, protokoly zůstaly', r.zap && r.det !== 'none' && r.n === 2, JSON.stringify(r));
  await p.click('#zod-zap');
  r = await p.evaluate(() => ({ zap: zodZap(), n: STORE.zodProtokoly.length, nast: JSON.stringify(STORE.zodNast) }));
  check('vypnutí nic nemaže (protokoly zůstanou, nastavení bez klíče zap)', !r.zap && r.n === 2 && r.nast === '{}', JSON.stringify(r));

  // ── 2. Které závady se počítají ────────────────────────────────────────
  await p.evaluate(fixt({ protokoly: true, zap: true }));
  r = await p.evaluate(() => ({
    zf1: zodZavady(archiv.find(z => z.uid === 'zf-1')).map(x => x.cislo + x.kod).join(','),
    zf4: zodZavady(archiv.find(z => z.uid === 'zf-4')).length,
    zf5: zodZavady(archiv.find(z => z.uid === 'zf-5')).length,
    typy: Object.keys(TYPY_ZPRAV).filter(t => TYPY_ZPRAV[t].zavadyC).join(',')
  }));
  check('počítají se jen C1 a C2 (C3 ne), číslo jako v PDF zprávy', r.zf1 === '1C1,3C2', r.zf1);
  check('LPS jen s C3 se nehlídá', r.zf4 === 0);
  check('spotřebiče se nehlídají (nemají klasifikaci C1/C2/C3)', r.zf5 === 0 && r.typy === 'elektro,lps,stroje', r.typy);

  // ── 3. Archiv: tři stavy, zarovnání, řádek nad archivem, filtr ─────────
  const showHome = async pg => pg.evaluate(() => { showScreen('home'); renderArchiv(); });
  await showHome(p);
  r = await p.evaluate(() => {
    const t = s => { const e = document.querySelector('tr[data-uid="' + s + '"] .zod-sl2, [data-archiv-misto] .zod-sl2'); return e; };
    const radek = uid => Array.from(document.querySelectorAll('#archiv-container tbody tr')).find(tr => tr.querySelector('[data-uid="' + uid + '"]') || (tr.innerHTML.indexOf('data-idx') > -1 && false));
    const tl = Array.from(document.querySelectorAll('.zod-sl2 button')).map(b => b.className.replace('zod-tl ', '') + '|' + b.textContent.trim());
    const sl1 = Array.from(document.querySelectorAll('.zod-sl1')).map(e => Math.round(e.getBoundingClientRect().left));
    const sl2 = Array.from(document.querySelectorAll('.zod-sl2')).map(e => Math.round(e.getBoundingClientRect().left));
    const w2 = Array.from(document.querySelectorAll('.zod-sl2')).map(e => Math.round(e.getBoundingClientRect().width));
    return { tl, sl1, sl2, w2, radky: document.querySelectorAll('tr.zod-radek').length,
             rText: (document.querySelector('tr.zod-radek .zod-r-text') || {}).textContent,
             souhrn: document.getElementById('zod-souhrn').textContent.trim() };
  });
  check('archiv: „► 🔧 3 závady" u zprávy bez protokolu (zf-1 má 2 C1/C2)', r.tl.some(x => x === 'zod-tl-nema|► 🔧 2 závady'), r.tl.join(' / '));
  check('archiv: „▼ 🔧 3 ze 4 zbývá" u rozpracovaného protokolu (rozbalený)', r.tl.some(x => x === 'zod-tl-rozprac|▼ 🔧 3 ze 4 zbývá'), r.tl.join(' / '));
  check('archiv: „► ✓ protokol" u hotového (sbalený)', r.tl.some(x => x === 'zod-tl-hotovo|► ✓ protokol'), r.tl.join(' / '));
  check('archiv: sloupeček 1 lícuje ve všech řádcích', new Set(r.sl1).size === 1 && r.sl1.length >= 5, r.sl1.join(','));
  check('archiv: sloupeček 2 lícuje ve všech řádcích (i bez tlačítka)', new Set(r.sl2).size === 1 && new Set(r.w2).size === 1, r.sl2.join(',') + ' / ' + r.w2.join(','));
  check('archiv: rozbalený je jen rozpracovaný protokol', r.radky === 1, r.radky);
  check('archiv: řádek protokolu bez neřešených = „Odstraněno 1 ze 4 závad. Zbývá: č. 2, 3, 4."',
    /Odstraněno 1 ze 4 závad\. Zbývá: č\. 2, 3, 4\./.test(r.rText), r.rText);
  check('řádek nad archivem: „🔧 2 zprávy s neodstraněnými závadami"', /^🔧 2 zprávy s neodstraněnými závadami – klepnutím zobrazíte jen je$/.test(r.souhrn), r.souhrn);
  await p.click('.zod-tl-hotovo');
  r = await p.evaluate(() => document.querySelectorAll('tr.zod-radek').length);
  check('klepnutí na „✓ protokol" rozbalí řádek protokolu', r === 2, r);
  await p.click('.zod-souhrn-btn');
  r = await p.evaluate(() => ({ f: document.getElementById('archiv-stav').value,
    ev: Array.from(document.querySelectorAll('#archiv-container [data-archiv-ev]')).map(e => e.textContent.trim()).join(','),
    souhrn: getComputedStyle(document.getElementById('zod-souhrn')).display }));
  check('klepnutí na řádek nad archivem nastaví filtr „s neodstraněnými závadami"', r.f === 'zod' && r.ev === 'RE-26-0041,RE-26-0038' && r.souhrn === 'none', JSON.stringify(r));
  await p.evaluate(() => { document.getElementById('archiv-stav').value = ''; renderArchiv(); });

  // nema → založení protokolu (skutečný klik) → rozprac → hotovo
  const zf1Pred = await p.evaluate(() => JSON.stringify(archiv.find(z => z.uid === 'zf-1')));
  await p.click('.zod-tl-nema');
  r = await p.evaluate(() => ({ scr: document.getElementById('screen-zod').classList.contains('active') || getComputedStyle(document.getElementById('screen-zod')).display !== 'none',
    n: STORE.zodProtokoly.length, karty: document.querySelectorAll('#zod-obsah .zod-karta').length,
    hl: document.querySelector('#zod-obsah .zod-hl').innerText }));
  check('„► 🔧 2 závady" založí protokol a otevře ho (karta za každou C1/C2)', r.scr && r.n === 3 && r.karty === 2, JSON.stringify(r));
  check('hlavička protokolu ze zprávy: místo, datum, číslo, technik ze zprávy (ne z profilu)',
    /Bytový dům Lipová 12/.test(r.hl) && /20\. 11\. 2026/.test(r.hl) && /RE-26-0041/.test(r.hl) && /Petr Externí, ev\. č\. osvědčení 0000\/99\/R-EZ-E2A/.test(r.hl) && !/Vzorový/.test(r.hl), r.hl);
  await p.fill('.zod-karta[data-zod-i="0"] textarea[data-zod="oprava"]', 'Doplněn ochranný vodič.');
  await p.fill('.zod-karta[data-zod-i="0"] input[data-zod="datum"]', '2026-12-01');
  await p.waitForTimeout(600);
  r = await p.evaluate(() => { zodZpet(); return Array.from(document.querySelectorAll('.zod-sl2 button')).map(b => b.textContent.trim()); });
  check('po vyplnění jedné ze dvou: „▼ 🔧 1 ze 2 zbývá"', r.includes('▼ 🔧 1 ze 2 zbývá'), r.join(' / '));
  const zf1Po = await p.evaluate(() => JSON.stringify(archiv.find(z => z.uid === 'zf-1')));
  check('zpráva se založením a úpravou protokolu nezměnila ani o bajt', zf1Pred === zf1Po);
  await p.evaluate(() => { zodOtevrit('zf-1'); });
  await p.fill('.zod-karta[data-zod-i="2"] textarea[data-zod="oprava"]', 'Schéma doplněno.');
  await p.fill('.zod-karta[data-zod-i="2"] input[data-zod="datum"]', '2026-12-02');
  await p.waitForTimeout(600);
  r = await p.evaluate(() => { zodZpet(); return { tl: Array.from(document.querySelectorAll('.zod-sl2 button')).map(b => b.textContent.trim()), souhrn: document.getElementById('zod-souhrn').textContent.trim() }; });
  check('vše uzavřené: „► ✓ protokol" a řádek nad archivem počítá jen 1 zprávu', r.tl.filter(x => /✓ protokol$/.test(x)).length === 2 && r.tl.includes('► ✓ protokol') && /^🔧 1 zpráva/.test(r.souhrn), JSON.stringify(r));
  check('zpráva i po druhé úpravě protokolu bajtově stejná', zf1Pred === await p.evaluate(() => JSON.stringify(archiv.find(z => z.uid === 'zf-1'))));

  // starší záznam bez uid: dostane uid, data zprávy beze změny
  r = await p.evaluate(() => {
    const z = archiv.find(x => x.uid === 'zf-4'); // C3 jen — použijeme kopii zf-1 bez uid
    const k = JSON.parse(JSON.stringify(archiv.find(x => x.uid === 'zf-1'))); delete k.uid; k.ev_cislo = 'RE-25-0001'; k.data.ev_cislo = 'RE-25-0001';
    archiv.push(k); STORE.archiv = archiv; saveStore();
    const dPred = JSON.stringify(k.data);
    zodZalozit(archiv.length - 1);
    const z2 = archiv[archiv.length - 1];
    const ok = !!z2.uid && JSON.stringify(z2.data) === dPred && !!zodNajit(z2.uid);
    archiv.pop(); STORE.zodProtokoly = STORE.zodProtokoly.filter(p => p.zprava !== z2.uid); STORE.archiv = archiv; saveStore(); zodZpet();
    return ok;
  });
  check('starší záznam bez uid: přidá se jen uid, data zprávy beze změny', r);

  // ── 4. Formulář: neřešit, chybí datum, Přeměřeno, souhrn ───────────────
  await p.evaluate(fixt({ protokoly: true, zap: true }));
  await p.evaluate(() => zodOtevrit('zf-2'));
  await p.check('.zod-karta[data-zod-i="2"] input[data-zod="neresit"]');
  await p.waitForTimeout(100);
  r = await p.evaluate(() => { const k = document.querySelector('.zod-karta[data-zod-i="2"]');
    return { st: k.querySelector('.zod-k-stav').textContent, chybi: k.classList.contains('zod-k-chybi'), pozn: !k.querySelector('.zod-f-pozn').hidden,
      uz: zodUzavreno(zodNajit('zf-2').radky['2']) }; });
  check('„neřešit" bez důvodu: ⚠ chybí důvod, pole důvodu vidět, neuzavřeno', r.st === '⚠ chybí důvod' && r.chybi && r.pozn && !r.uz, JSON.stringify(r));
  await p.fill('.zod-karta[data-zod-i="3"] textarea[data-zod="oprava"]', '');
  await p.check('.zod-karta[data-zod-i="3"] input[data-zod="neresit"]');
  await p.fill('.zod-karta[data-zod-i="3"] textarea[data-zod="pozn"]', 'Zábradlí odstraněno, zařízení zrušeno.');
  await p.waitForTimeout(100);
  r = await p.evaluate(() => ({ st: document.querySelector('.zod-karta[data-zod-i="3"] .zod-k-stav').textContent,
    souhrn: document.getElementById('zod-souhrn-f').textContent }));
  check('„neřešit" s důvodem: ✓ neřeší se (uzavřená)', r.st === '✓ neřeší se', r.st);
  check('nadpis formuláře: „Uzavřeno 2 ze 4 závad (odstraněno 1, neřeší se 1). Zbývá: č. 2, 3."', r.souhrn.indexOf('Uzavřeno 2 ze 4 závad (odstraněno 1, neřeší se 1). Zbývá: č. 2, 3.') === 0, r.souhrn);
  // chybí datum opravy
  await p.fill('.zod-karta[data-zod-i="1"] input[data-zod="kdo"]', 'Elektro Vzor s.r.o.');
  await p.waitForTimeout(100);
  r = await p.evaluate(() => { const k = document.querySelector('.zod-karta[data-zod-i="1"]');
    return { st: k.querySelector('.zod-k-stav').textContent, bez: k.classList.contains('zod-k-bezdata'),
      barva: getComputedStyle(k).borderLeftColor, uz: zodUzavreno(zodNajit('zf-2').radky['1']) }; });
  check('vyplněný „Závadu odstranil" bez data: oranžově „⚠ chybí datum opravy", dál neodstraněná', r.st === '⚠ chybí datum opravy' && r.bez && r.barva === 'rgb(217, 115, 13)' && !r.uz, JSON.stringify(r));
  await p.fill('.zod-karta[data-zod-i="1"] input[data-zod="kdo"]', '');
  await p.fill('.zod-karta[data-zod-i="1"] textarea[data-zod="oprava"]', 'Kabel vyměněn.');
  await p.waitForTimeout(100);
  r = await p.evaluate(() => document.querySelector('.zod-karta[data-zod-i="1"]').classList.contains('zod-k-bezdata'));
  check('vyplněný popis opravy bez data: taky „chybí datum opravy"', r);
  await p.fill('.zod-karta[data-zod-i="1"] input[data-zod="datum"]', '2026-12-10');
  await p.waitForTimeout(100);
  r = await p.evaluate(() => { const k = document.querySelector('.zod-karta[data-zod-i="1"]'); return [k.classList.contains('zod-k-bezdata'), k.querySelector('.zod-k-stav').textContent]; });
  check('po doplnění data: ✓ odstraněno', !r[0] && r[1] === '✓ odstraněno', r.join(' '));
  // Přeměřeno přístrojem
  await p.click('.zod-karta[data-zod-i="1"] [data-action="zodPremereno"]');
  await p.waitForTimeout(500);
  r = await p.evaluate(() => ({ v: document.querySelector('.zod-karta[data-zod-i="1"] textarea[data-zod="oprava"]').value, d: zodNajit('zf-2').radky['1'].oprava }));
  check('„Přeměřeno přístrojem" vloží větu s přístrojem z profilu a uloží ji',
    r.v === 'Kabel vyměněn. Po opravě přeměřeno přístrojem Měřič instalací VZOR 3000, výr. č. VZ-123456 – vyhovuje.' && r.d === r.v, r.v);
  await p.fill('.zod-karta[data-zod-i="1"] textarea[data-zod="oprava"]', r.v.replace(' – vyhovuje.', ' – vyhovuje, Riso > 200 MΩ.'));
  await p.waitForTimeout(500);
  r = await p.evaluate(() => zodNajit('zf-2').radky['1'].oprava);
  check('text po „Přeměřeno" jde upravit', /Riso > 200 MΩ/.test(r), r);
  r = await p.evaluate(() => { STORE.pristroje = []; return 1; });
  await p.click('.zod-karta[data-zod-i="0"] [data-action="zodPremereno"]');
  r = await p.evaluate(() => document.getElementById('toast-wrap').innerText);
  check('bez přístroje v profilu poradí, kde ho doplnit', /Měřicí přístroje/.test(r), r);

  // ── 5. PDF ─────────────────────────────────────────────────────────────
  // stav: 0 odstraněno (fixtura), 1 odstraněno, 2 neřešit bez důvodu, 3 neřešit s důvodem
  await p.evaluate(() => { const r = zodNajit('zf-2').radky; r['2'] = { neresit: true, oprava: 'nemá se tisknout', datum: '2026-12-11' }; saveStore(); zodPdfVykreslit('zf-2', 'zod'); });
  await p.waitForTimeout(300);
  r = await p.evaluate(() => {
    const s = document.querySelector('#zod-pdf-pages');
    const rows = Array.from(s.querySelectorAll('.zod-pdf-tab tr')).slice(1).map(tr => Array.from(tr.cells).map(c => c.innerText.trim()));
    const td = s.querySelector('.zod-pdf-tab tr:nth-child(2) td:nth-child(2)'), cs = getComputedStyle(td);
    return { t: s.innerText, rows, logo: !!s.querySelector('.zod-pdf-logo'), str: s.querySelectorAll('.a4').length,
      th: Array.from(s.querySelectorAll('.zod-pdf-tab th')).slice(0, 7).map(h => h.innerText.trim()).join('|'),
      klas: cs.textAlign === 'center' && parseInt(cs.fontWeight) === 400 && parseFloat(cs.fontSize) >= 11 && !td.querySelector('small') };
  });
  check('PDF: bez podpisů a doporučení', !/podpis/i.test(r.t) && !/doporuč/i.test(r.t), '');
  check('PDF: „neřešit" bez důvodu = neodstraněná (prázdný popis opravy i datum, žádné „Neřeší se:")',
    r.rows[2][4] === '' && r.rows[2][5] === '' && !/nemá se tisknout/.test(r.t), JSON.stringify(r.rows[2]));
  check('PDF: „neřešit" s důvodem = „Neřeší se: …" a „—"', /^Neřeší se: Zábradlí odstraněno/.test(r.rows[3][4]) && r.rows[3][5] === '—', JSON.stringify(r.rows[3]));
  check('PDF: samostatný sloupec „Klas." za „Č." (C1/C2 normálním písmem, vycentrované), v „Č." jen číslo',
    r.th === 'Č.|Klas.|Popis závady|Zjištěno|Popis provedené opravy|Datum opravy|Závadu odstranil' && r.rows.map(x => x[0] + x[1]).join(',') === '1C1,2C2,3C2,4C1' && r.klas, JSON.stringify([r.th, r.klas]));
  check('PDF: souhrn „Uzavřeno 3 ze 4 závad (odstraněno 2, neřeší se 1). Zbývá: č. 3."', r.t.indexOf('Uzavřeno 3 ze 4 závad (odstraněno 2, neřeší se 1). Zbývá: č. 3.') > -1, r.t.slice(-200));
  check('PDF bez firemní hlavičky: bez loga a bez patičky', !r.logo && !/Vzorová správa/.test(r.t));
  await p.evaluate(() => { const r = zodNajit('zf-2').radky; delete r['3']; saveStore(); zodPdfVykreslit('zf-2', 'zod'); });
  r = await p.evaluate(() => document.querySelector('#zod-pdf-pages').innerText);
  check('PDF: bez neřešených stačí „Odstraněno 2 ze 4 závad. Zbývá: č. 3, 4."', r.indexOf('Odstraněno 2 ze 4 závad. Zbývá: č. 3, 4.') > -1 && r.indexOf('Uzavřeno') === -1, '');
  await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 100; c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#1f497d'; x.fillRect(0, 0, 100, 40);
    STORE.zodNast.logo = c.toDataURL('image/png'); STORE.zodNast.paticka = 'Vzorová správa budov s.r.o. · IČO 12345678'; saveStore();
    zodPdfVykreslit('zf-2', 'zod');
  });
  r = await p.evaluate(() => ({ logo: !!document.querySelector('#zod-pdf-pages .zod-pdf-logo'), pat: document.querySelector('#zod-pdf-pages .zod-pdf-pat').textContent }));
  check('PDF s firemní hlavičkou: logo v záhlaví a patička z Nastavení', r.logo && r.pat === 'Vzorová správa budov s.r.o. · IČO 12345678', JSON.stringify(r));
  // „Stav ke dni" = poslední úprava protokolu, ne nejnovější datum opravy
  await p.evaluate(fixt({ protokoly: true, zap: true }));
  await p.evaluate(() => zodOtevrit('zf-2'));
  await p.fill('.zod-karta[data-zod-i="1"] input[data-zod="kdo"]', 'Elektro Vzor s.r.o.');
  await p.waitForTimeout(600);
  r = await p.evaluate(() => { const dnes = zodDnes(); const pr = zodNajit('zf-2'); zodZpet();
    const arch = document.querySelector('tr.zod-radek .zod-d .archiv-dat').textContent;
    zodPdfVykreslit('zf-2', 'home');
    return { dnes, ulozeno: pr.zmeneno, arch, pdf: document.querySelector('.zod-pdf-souhrn').textContent, fmt: fmtDate(dnes) }; });
  check('stav ke dni: datum opravy 15. 12., úprava protokolu později → v PDF i v archivu datum úpravy',
    r.dnes !== '2026-12-15' && r.arch === r.fmt && r.pdf.indexOf('Stav ke dni ' + r.fmt + '.') > -1 && r.pdf.indexOf('15. 12. 2026') === -1 && !!r.ulozeno, JSON.stringify(r));
  r = await p.evaluate(() => { const pr = zodNajit('zf-2'); delete pr.zmeneno; pr.vytvoreno = '2026-11-02T08:00:00.000Z';
    const a = zodStavKeDni(pr); delete pr.vytvoreno; const b = zodStavKeDni(pr); return [a, b, zodDnes()]; });
  check('stav ke dni bez data úpravy: datum vytvoření, bez obojího dnešek', r[0] === '2026-11-02' && r[1] === r[2], r.join(','));

  // dlouhá tabulka
  r = await p.evaluate(() => {
    const z = archiv.find(x => x.uid === 'zf-2');
    const dl = JSON.parse(JSON.stringify(z)); dl.uid = 'zf-dl'; dl.ev_cislo = 'RE-26-0099';
    dl.data.zavady = []; for (let i = 0; i < 40; i++) dl.data.zavady.push({ kod: i % 2 ? 'C1' : 'C2', popis: 'Vymyšlená závada č. ' + (i + 1) + ' – poškozená izolace vodiče v rozvodnici, chybějící kryt a nečitelné značení obvodu.', dalsi: '', norma: '', fotky: [] });
    archiv.push(dl); STORE.zodProtokoly.push({ uid: 'zod-dl', zprava: 'zf-dl', vytvoreno: '2026-12-01T00:00:00Z', zmeneno: '2026-12-01T00:00:00Z', radky: {} });
    zodPdfVykreslit('zf-dl', 'home');
    const str = Array.from(document.querySelectorAll('#zod-pdf-pages .a4'));
    const lim = 297 * 96 / 25.4 + 1;
    const out = { n: str.length, vys: str.map(s => Math.round(s.getBoundingClientRect().height)), hl: str.map(s => s.querySelectorAll('.zod-pdf-tab th').length),
      radku: document.querySelectorAll('#zod-pdf-pages .zod-pdf-tab tr').length - str.filter(s => s.querySelector('.zod-pdf-tab')).length,
      cisla: Array.from(document.querySelectorAll('#zod-pdf-pages .dok-pdf-strana')).map(e => e.textContent), lim };
    archiv.pop(); STORE.zodProtokoly.pop(); saveStore();
    return out;
  });
  check('PDF dlouhé tabulky: víc stran, žádná přes A4', r.n >= 2 && r.vys.every(v => v <= r.lim), JSON.stringify(r.vys));
  check('PDF dlouhé tabulky: záhlaví tabulky na každé straně, všech 40 řádků', r.hl.every(x => x === 7) && r.radku === 40, JSON.stringify(r.hl) + ' ' + r.radku);
  check('PDF: číslování „Strana i / N"', r.cisla[0] === 'Strana 1 / ' + r.n && r.cisla[r.n - 1] === 'Strana ' + r.n + ' / ' + r.n, r.cisla.join(','));

  // ── 6. Záloha, obnova, sirotek, mazání ─────────────────────────────────
  const st = await otevri(STARA);
  const stav169 = async pg => pg.evaluate(() => {
    STORE.technik = { jmeno: 'Jan Vzorový' }; STORE.pristroje = [];
    archiv.length = 0; archiv.push({ uid: 'zx-1', typ: 'elektro', ev_cislo: 'RE-26-0001', misto: 'Vzor 1', datum: '2026-01-01', vysledek: 'schopno', stav: '',
      data: { typ: 'elektro', ev_cislo: 'RE-26-0001', misto: 'Vzor 1', zavady: [{ kod: 'C1', popis: 'x' }] }, timestamp: '2026-01-01T10:00:00.000Z' });
    STORE.archiv = archiv; saveStore();
  });
  await stav169(st);
  const bez = async pg => pg.evaluate(async () => { const t = JSON.parse(await buildZalohaBlob().text()); delete t._timestamp; return JSON.stringify(t); });
  const z169 = await bez(st);
  const p2 = await otevri(PORT);
  await p2.evaluate(z => { obnovZeZalohyProvest(JSON.parse(z)); }, z169);
  const z170 = await bez(p2);
  check('záloha z v9.169 načtená a znovu uložená beze změny = bajtově stejná', z169 === z170, z169.length + ' / ' + z170.length);
  await stav169(p2);
  check('záloha v9.170 bez protokolů = bajtově jako v9.169', z169 === await bez(p2));
  await p2.evaluate(fixt({ protokoly: true, zap: true }));
  r = await p2.evaluate(async () => {
    const t = JSON.parse(await buildZalohaBlob().text());
    t.archiv = t.archiv.filter(z => z.uid !== 'zf-3');   // protokol zod-b bez zprávy
    const radek = zodZalohaRadek(t);
    STORE.zodProtokoly = []; STORE.zodNast = {};
    obnovZeZalohy(t); await new Promise(r => setTimeout(r, 200)); window.__prehled = document.getElementById('obn-obsah').innerText; await TD_AKCE.tdObnPotvrdit();
    await new Promise(r => setTimeout(r, 200));
    return { radek, n: STORE.zodProtokoly.length, sir: zodSirotci(), zap: zodZap(),
      toast: document.getElementById('toast-wrap').innerText,
      tl: Array.from(document.querySelectorAll('.zod-sl2 button')).map(b => b.textContent.trim()) };
  });
  check('obnova: protokoly i nastavení zpátky', r.n === 2 && r.zap, JSON.stringify(r));
  check('obnova: protokol bez zprávy zůstane, v archivu není, hláška ho počítá',
    r.sir === 1 && /1 protokol o odstranění závad bez zprávy/.test(r.toast) && !r.tl.includes('► ✓ protokol') && /z toho 1 bez zprávy/.test(r.radek), JSON.stringify(r));
  const prehled = await p2.evaluate(() => window.__prehled);   // od v9.178 přehled v okně místo dotazu
  check('obnova: přehled před obnovou počítá protokoly', /Protokoly o odstranění závad\s+0\s+2/.test(prehled) && /Z toho 1 bez zprávy v záloze/.test(prehled), prehled.replace(/\s+/g, ' ').slice(-300));
  // mazání zprávy s protokolem
  await p2.evaluate(fixt({ protokoly: true, zap: true }));
  p2.__dotazy = []; p2.__odpovedi = [true, true];
  r = await p2.evaluate(() => { smazatZpravu(archiv.findIndex(z => z.uid === 'zf-3')); return { n: STORE.zodProtokoly.length, a: archiv.length }; });
  check('smazání zprávy se zeptá na navázaný protokol (OK = smazat i protokol)', p2.__dotazy.some(d => /protokol o odstranění závad/.test(d)) && r.n === 1, JSON.stringify(r) + ' ' + p2.__dotazy.join(' | '));
  await p2.evaluate(() => { const b = Array.from(document.querySelectorAll('#toast-wrap button')).filter(x => /ZPĚT/i.test(x.textContent)).pop(); b && b.click(); });   // poslední hláška, obnova má svoje ZPĚT
  r = await p2.evaluate(() => ({ n: STORE.zodProtokoly.length, z: !!archiv.find(z => z.uid === 'zf-3') }));
  check('ZPĚT vrátí zprávu i protokol', r.n === 2 && r.z, JSON.stringify(r));
  await p2.evaluate(() => { STORE.zodNast = {}; saveStore(); });
  p2.__dotazy = []; p2.__odpovedi = [true, false];
  r = await p2.evaluate(() => { smazatZpravu(archiv.findIndex(z => z.uid === 'zf-3')); return { n: STORE.zodProtokoly.length, sir: zodSirotci() }; });
  check('dotaz i s vypnutým hlídáním; Zrušit = protokol zůstane', p2.__dotazy.length === 2 && r.n === 2 && r.sir === 1, JSON.stringify(r));
  p2.__dotazy = []; p2.__odpovedi = [true];
  await p2.evaluate(() => smazatZpravu(archiv.findIndex(z => z.uid === 'zf-4')));
  check('zpráva bez protokolu: jen obvyklý dotaz', p2.__dotazy.length === 1, p2.__dotazy.join(' | '));

  // otevření formuláře nic nezapíše
  await p2.evaluate(fixt({ protokoly: true, zap: true }));
  r = await p2.evaluate(async () => { const a = JSON.stringify(STORE); zodOtevrit('zf-2'); await new Promise(r => setTimeout(r, 600)); zodZpet(); return a === JSON.stringify(STORE); });
  check('otevření a zavření protokolu bez změny = data beze změny', r);

  // ── 7. Telefon: sloupečky pod místem, zarovnané a ve viditelné šířce ───
  for (const w of [360, 375]) {
    const m = await otevri(PORT, { width: w, height: 800 }, true);
    await m.evaluate(fixt({ protokoly: true, zap: true }));
    r = await m.evaluate(async () => {
      showScreen('home'); await new Promise(r => setTimeout(r, 100));
      const c = document.getElementById('archiv-container');
      const tl = Array.from(document.querySelectorAll('.zod-sl button'));
      const lefts = tl.map(b => Math.round(b.getBoundingClientRect().left - b.closest('td').getBoundingClientRect().left));
      const pod = tl.every(b => b.getBoundingClientRect().top >= b.closest('.zod-misto').querySelector('.zod-mtext').getBoundingClientRect().bottom - 1);
      const mimo = [];
      for (const b of tl) { c.scrollLeft = b.closest('td').offsetLeft - 4; const cr = c.getBoundingClientRect(), r = b.getBoundingClientRect();
        if (r.left < cr.left - .5 || r.right > Math.min(cr.right, innerWidth) + .5) mimo.push(b.textContent.trim()); }
      c.scrollLeft = 0;
      const mi = document.querySelector('.zod-m-in'), cr = c.getBoundingClientRect(), rr = mi.getBoundingClientRect();
      const dat = Array.from(c.querySelectorAll('.archiv-dat')).filter(e => e.getClientRects().length).map(e => e.getClientRects().length);
      return { dat, lefts, pod, mimo, odstr: [Math.round(rr.left), Math.round(rr.right), Math.round(cr.left), Math.round(cr.right), Math.round(rr.height)] };
    });
    check(w + ' px: datum zprávy v archivu na jednom řádku', r.dat.length >= 5 && r.dat.every(x => x === 1), JSON.stringify(r.dat));
    check(w + ' px: sloupečky pod názvem místa, zarovnané zleva', r.pod && new Set(r.lefts).size === 1, JSON.stringify(r.lefts));
    check(w + ' px: žádné tlačítko mimo viditelnou šířku archivu', !r.mimo.length, r.mimo.join(','));
    check(w + ' px: řádek protokolu začíná zleva a vejde se (zalamuje se)', r.odstr[0] >= r.odstr[2] && r.odstr[1] <= r.odstr[3] && r.odstr[4] > 40, JSON.stringify(r.odstr));
    await m.context().close();
  }

  // ── 8. Novinky ─────────────────────────────────────────────────────────
  r = await p.evaluate(() => { const k = Array.from(document.querySelectorAll('#screen-novinky .scard[data-nov-datum]')).slice(0, 2);
    return k.map(x => x.getAttribute('data-nov-datum') + '|' + x.querySelector('.scard-title').textContent.trim()); });
  check('Novinky: nahoře karta hlídání závad 22. 12. a pod ní průvodce stykačem 21. 12.',
    /^2026-12-22\|🔧 Hlídání odstranění revizních závad/.test(r[0]) && /^2026-12-21\|⚡ Průvodce ovládáním stykače/.test(r[1]), r.join(' / '));

  check('bez chyb stránky', err.length === 0, err.slice(0, 3).join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(x => x.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.error('CRASH:', e.message); process.exit(2); });
