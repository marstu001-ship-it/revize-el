// Opravy v9.174, části C a D: vlastní čísla obvodů, chránič typu S, jednotky v měření,
// čtení příkonů v rozvaděči, dřív netištěná pole, termín u spotřebičů, teplota okolí.
// Data vymyšlená. Proti v9.173: PORT=8902 (hlavní kontroly tam padají).
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html', SN = process.env.SNIMKY;
const { chromium } = require('./pw');
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400) : ''));
const LISTY = '.topbar,.pdf-toolbar,#voice-fab{display:none!important}';
const w = ms => new Promise(r => setTimeout(r, ms));
const J = (x, y) => JSON.stringify(x) === JSON.stringify(y);
(async () => {
  const b = await chromium.launch();
  const bezi = [];
  const cast = (n, fn) => bezi.push((async () => {
    const c = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SN ? 2 : 1 });
    await c.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} window.__al = []; window.alert = t => __al.push(t); window.confirm = t => { __al.push(t); return true; }; });
    const p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
    try { await p.goto(URL); await w(1000); await fn(p); } catch (e) { check(n + ' doběhlo', false, e.message); }
    check(n + ': žádná chyba stránky', !err.length, err); await c.close();
  })());
  const ob = (c, x) => Object.assign({ rowtype: 'obvod', c, n: 'Obvod ' + c, typ: '', ch: 'B', a: '16', idn: '', isc: '', zsm: '', riso: '', rpe: '', faze: '', vyp: '', cas: '', t5idn: '', ut: '', kabel: 'CYKY-J 3x2,5' }, x || {});
  const fi = (c, g, x) => Object.assign(ob(c), { rowtype: 'rcd-header', rcdGroup: g, ch: 'A', a: '4x40', idn: '0,1', faze: 'A+' }, x || {});
  const zprava = (rozv, x) => Object.assign({ typ: 'elektro', podtyp: 'dum', ev_cislo: 'RE-26-0174', misto: 'Vymyšlený dům', adresa: 'Zkušební 1, Kyjov', zahajeni: '2026-01-10', ukonceni: '2026-01-10', vypracovani: '2026-01-11', rt_jmeno: 'Jan Vymyšlený', rozvadece: rozv, zavady: [], celkovy_vysledek: 'schopno', zhodnoceni: 'Závěr.' }, x || {});
  const mereniTab = p => p.evaluate(() => { showScreen('form'); [...document.querySelectorAll('.tab-btn')].find(x => /Měření/.test(x.textContent) && x.offsetParent).click(); });
  const cisla = p => p.evaluate(() => [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')].filter(t => /^(obvod|rcd-header|info)$/.test(t.dataset.rowtype)).map(t => t.querySelector('input').value));

  // ═ C1 ═
  cast('C1', async p => {
    await p.evaluate(D => nacistData(D), zprava([{ uid: 'r1', nazev: 'RH', auto_cislovani: true, faze: [], mereni: [ob('1'), ob('FA3.1'), fi('3', 'g1'), ob('7')] }]));
    check('C1 uložená čísla se zobrazí přesně tak, jak jsou uložená (i při automatice)', J(await cisla(p), ['1', 'FA3.1', '3', '7']), await cisla(p));
    if (SN) { await mereniTab(p); await w(200); await p.evaluate(() => document.querySelector('#rozvadece-container .meas-table').scrollIntoView({ block: 'center' })); await w(200); await p.screenshot({ path: SN + '/06-vlastni-cisla.png' }); }
    await p.evaluate(() => { addMereniRowTo(document.querySelector('#rozvadece-container tbody')); });
    check('C1 přidání řádku vlastní označení nepřepíše', J((await cisla(p)).slice(0, 4), ['1', 'FA3.1', '3', '7']), await cisla(p));
    await p.evaluate(D => nacistData(D), zprava([{ uid: 'r1', nazev: 'RH', auto_cislovani: true, faze: [], mereni: [ob('1'), ob('2'), ob('3')] }]));
    await mereniTab(p);
    const c2 = p.locator('#rozvadece-container .meas-table tbody tr').nth(1).locator('input').first();
    await c2.fill('FA3.1'); await c2.press('Tab'); await w(200);
    const t = await p.evaluate(() => ({ r: document.querySelector('[data-auto-cislovani]').dataset.autoCislovani, t: [...document.querySelectorAll('.toast')].map(x => x.textContent).join('|'), g: STORE.auto_cislovani }));
    check('C1 napsané označení přepne rozváděč na vlastní číslování a řekne to', t.r === '0' && /vlastní číslování/.test(t.t) && /FA3\.1/.test(t.t) && /ZPĚT/.test(t.t), t);
    await p.evaluate(() => { const tb = document.querySelector('#rozvadece-container tbody'); addMereniRowTo(tb); deleteRowsWithUndo([tb.children[0]], 'smazáno', tb); renumberRows(tb); });
    check('C1 přidání a smazání označení nechá', (await cisla(p))[0] === 'FA3.1' && (await cisla(p))[1] === '3', await cisla(p));
    const D = await p.evaluate(() => getData());
    await p.evaluate(D => nacistData(JSON.parse(JSON.stringify(D))), D);
    check('C1 po znovuotevření zůstane FA3.1', (await cisla(p))[0] === 'FA3.1' && J(await cisla(p), D.rozvadece[0].mereni.map(m => m.c)), await cisla(p));
    await p.evaluate(D => nacistData(D), zprava([{ uid: 'r1', nazev: 'RH', auto_cislovani: true, faze: [], mereni: [ob('1'), ob('2')] }])); await mereniTab(p);
    const c1 = p.locator('#rozvadece-container .meas-table tbody tr').nth(1).locator('input').first();
    await c1.fill('X9'); await c1.press('Tab'); await w(150);
    await p.evaluate(() => [...document.querySelectorAll('.toast button')].filter(x => x.textContent === 'ZPĚT').pop().click());
    check('C1 ZPĚT vrátí automatické číslování', J(await cisla(p), ['1', '2']) && await p.evaluate(() => document.querySelector('[data-auto-cislovani]').dataset.autoCislovani) === '1', await cisla(p));
    await c1.fill('2'); await c1.press('Tab');
    check('C1 pořadové číslo automatiku nevypne', await p.evaluate(() => document.querySelector('[data-auto-cislovani]').dataset.autoCislovani) === '1');
  });

  // ═ C2, C3 ═
  cast('C2–C3', async p => {
    const M = [
      fi('FI1', 'a', { typ: 'selektivní', n: 'S slovem', cas: '400', t5idn: '90', vyp: '70' }), fi('FI2', 'b', { typ: 'LFN S', n: 'S samostatné', cas: '120' }), fi('FI3', 'c', { typ: '[S]', n: 'S v závorce', cas: '520' }),
      fi('FI4', 'd', { n: 'bez typu', cas: '400', t5idn: '90' }), fi('FI5', 'e', { n: 'zásuvky s chráničem', typ: 'LFS-40', cas: '250' }), fi('FI6', 'f', { idn: '0,03', cas: '310', n: '30 mA' }),
      fi('FI7', 'g', { n: 'přes 500', cas: '600' }), fi('FI8', 'h', { n: 'jednotky', idn: '100 mA', cas: '0,025 s', vyp: '0,07 A', riso: '0,5 GΩ' }), fi('FI9', 'i', { typ: 'Selective', cas: '0,2 s', n: 'S en' }),
      ob('A1', { riso: '500 kΩ', zsm: '850 mΩ' }), ob('A2', { riso: '0,5 GΩ', zsm: '0,85' }), ob('A3', { riso: '5 xyz', zsm: '2 kΩ' }), ob('A4', { riso: '963 MΩ' }), ob('A5', { riso: '0,8' }), ob('A6', { riso: '1500 kOhm' })];
    await p.evaluate(D => { nacistData(D); STORE.technik.mez = { rpe: '0,5' }; }, zprava([{ uid: 'r1', nazev: 'RH', auto_cislovani: false, faze: [], mereni: M }], { napetova_soustava: '' }));
    await p.evaluate(() => { const i = [...document.querySelectorAll('#napetova-checkboxy input[type=checkbox]')].find(x => /TN/.test(x.closest('label,.char-row,div').textContent)); if (i && !i.checked) i.click(); zsLimPrepocet(); });
    const S = (c, sl) => p.evaluate(([c, sl]) => { const tr = [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')].find(r => r.querySelector('input') && r.querySelector('input').value === c), td = zsLimBunka(tr, sl); return (td.className.match(/mz-ok|mz-chyba|zs-lim-ok|zs-lim-chyba|zs-lim-rcd/) || ['-'])[0] + (td.title ? '|' + td.title : ''); }, [c, sl]);
    const je = async (c, sl, x) => (await S(c, sl)).split('|')[0] === x;
    check('C2 typ S (slovo „selektivní"): 400 ms vyhovuje, mez 130–500 ms', await je('FI1', 12, 'mz-ok') && /130–500/.test(await S('FI1', 12)), await S('FI1', 12));
    check('C2 typ S: čas při 5×IΔn se nebarví, proud ano', await je('FI1', 13, '-') && await je('FI1', 11, 'mz-ok'), [await S('FI1', 13), await S('FI1', 11)]);
    check('C2 samostatné S: 120 ms je málo', await je('FI2', 12, 'mz-chyba'), await S('FI2', 12));
    check('C2 [S]: 520 ms je moc; „Selective": 0,2 s vyhovuje', await je('FI3', 12, 'mz-chyba') && await je('FI9', 12, 'mz-ok'));
    check('C2 bez typu S a IΔn 100 mA: 400 ms bez barvy s nápovědou', await S('FI4', 12) === '-|Vyhovuje jen u typu S, doplňte do pole Značka.' && await je('FI4', 13, 'mz-chyba'), await S('FI4', 12));
    check('C2 předložka „s" ani „LFS-40" není typ S', await je('FI5', 12, 'mz-ok') && /nejvýš 300/.test(await S('FI5', 12)), await S('FI5', 12));
    check('C2 30 mA 310 ms a 100 mA 600 ms zůstává červeně', await je('FI6', 12, 'mz-chyba') && await je('FI7', 12, 'mz-chyba'));
    const TS = await p.evaluate(() => typeof mezTypS !== 'function' ? null : [['A-S', ''], ['LTS', ''], ['', 'Zásuvky s FI'], ['S40', ''], ['neselektivní', ''], ['100 mA S', ''], ['', 'Hlavní (S)'], ['', 'Hala S'], ['', '[S] rozvodna'], ['[S]', ''], ['', 'Hlavní chránič selektivní'], ['', 'Selective RCD']].map(x => mezTypS(x[0], x[1])));
    check('C2 rozpoznání S', J(TS, [false, false, false, false, false, true, false, false, false, true, true, true]), TS);
    check('C3 Riso: 500 kΩ ne, 0,5 GΩ ano, 963 MΩ ano, 0,8 ne, 1500 kOhm ano', await je('A1', 8, 'mz-chyba') && await je('A2', 8, 'mz-ok') && await je('A4', 8, 'mz-ok') && await je('A5', 8, 'mz-chyba') && await je('A6', 8, 'mz-ok'));
    check('C3 neznámá jednotka se nebarví', await je('A3', 8, '-'));
    check('C3 čas 0,025 s = 25 ms a proud 0,07 A = 70 mA vyhovují', await je('FI8', 12, 'mz-ok') && await je('FI8', 11, 'mz-ok'), [await S('FI8', 12), await S('FI8', 11)]);
    check('C3 Zs 850 mΩ = 0,85 Ω vyhovuje, 2 kΩ nevyhovuje', await je('A1', 7, 'zs-lim-ok') && await je('A2', 7, 'zs-lim-ok') && await je('A3', 7, 'zs-lim-chyba'), [await S('A1', 7), await S('A3', 7)]);
    check('C3 zapsaný text se nemění', await p.evaluate(() => { const m = getData().rozvadece[0].mereni; return m.some(x => x.riso === '500 kΩ' && x.zsm === '850 mΩ') && m.some(x => x.cas === '0,025 s'); }));
    if (SN) { await mereniTab(p); await w(200); await p.evaluate(() => document.querySelector('#rozvadece-container .meas-table').scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -170)); await w(200); await p.screenshot({ path: SN + '/05-typ-s-a-jednotky.png' }); }
  });

  // ═ C4, D4 ═
  cast('C4', async p => {
    const c = await p.evaluate(() => ['3x0,5', '3 × 0,5 kW', '500 W', '1 500 W', '2x500W', '2,2', '2.2 kW', '1 500', '8 ks', 'cca 2', '0,2 kW/ks', '2+1', 'dvě', '3x', '1 5', '-2', ''].map(rozvPiCislo));
    check('C4 čtení příkonů', J(c, [1.5, 1.5, 0.5, 1.5, 1, 2.2, 2.2, 1500, 8, 2, 0.2, 0, 0, 0, 0, 0, 0]), c);
    const uid = await p.evaluate(async src => { await dokNacist(); const d = src; const prvni = d.rady.flatMap(r => r.prvky).filter(x => x.p.kat === 'FA');
      prvni[0].pi = '3x0,5'; prvni[1].pi = '500 W'; prvni[2].pi = '2+1'; prvni[3].pi = '2'; delete prvni[0].piOdhad;
      DOK.dokumenty.unshift({ uid: 'rz1', typ: 'rozv', cislo: 'ROZ-0001', vytvoreno: 'x', upraveno: 'x', data: d }); await dokZapsat(); const pred = JSON.stringify(DOK.dokumenty[0]);
      await dokOtevrit('rz1'); window.__pred = pred; return prvni.slice(0, 3).map(x => x.uid); }, await byt(p));
    await w(400);
    const s = await p.evaluate(() => { const r = rozvSoudVypocet(rozvOteplData()); return { pi: r.skupiny.reduce((a, q) => a + q.pi, 0), upoz: r.upoz }; });
    check('C4 součet Pi v soudobosti: 1,5 + 0,5 + 2 (nečitelné „2+1" se nepočítá a hlásí se)', Math.abs(s.pi - 4) < 1e-9 && s.upoz.some(t => /2\+1.*nejde přečíst/.test(t)), s);
    const V = async u => { await p.evaluate(u => { rozvVybrat(u, false); }, u); await w(150); return p.evaluate(() => { const i = document.querySelector('input[data-rp2="pi"]'), q = document.getElementById('pci-popis'); return { v: i.value, nec: i.classList.contains('pci-necit'), t: q && q.style.display !== 'none' ? q.textContent : '' }; }); };
    const a = await V(uid[0]), b2 = await V(uid[1]), d = await V(uid[2]);
    check('C4 u pole je vidět, jak se hodnota čte (dřív 30,5 kW)', a.v === '3x0,5' && /Čte se jako 1,5 kW \(do verze 9\.173 chybně 30,5 kW\)/.test(a.t), a);
    check('C4 „500 W" = 0,5 kW', /Čte se jako 0,5 kW .*500 kW/.test(b2.t), b2);
    check('C4 nečitelné pole je označené', d.nec && /⚠/.test(d.t), d);
    check('C4 uložená data se otevřením nezměnila', await p.evaluate(async () => { await dokNacist(); return JSON.stringify(dokNajit('rz1')) === window.__pred; }));
    // D4
    await p.evaluate(() => { rozvVybrat(null); rozvZalozkaNastavit('dok'); }); await w(300);
    const st = () => p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()), v = rozvOteplVypocet(d); return { ok: v.okoliT, dov: v.dovolene, stav: v.stav, chybi: (v.chybi || []).join('; '), bez: (d.bezOdv || {})['otepleni.okoli'], pole: document.querySelector('[data-dk="otepleni.okoli"]').value, txt: document.getElementById('rot-dovolene').textContent, pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(x => x.html || '').join(' ') }; });
    const s0 = await st();
    check('D4 výchozí teplota okolí 35 °C', s0.ok === 35 && s0.pole === '35', { ok: s0.ok, pole: s0.pole });
    await p.evaluate(() => { document.querySelectorAll('#dok-form-obsah details').forEach(x => x.open = true); const i = document.querySelector('[data-dk="otepleni.okoli"]'); [...i.parentNode.querySelectorAll('.rz-odv-btn'), ...i.closest('.f').querySelectorAll('.rz-odv-btn')].find(x => !x.hasAttribute('data-zpet') && x.style.display !== 'none').click(); }); await w(300);
    const s1 = await st();
    check('D4 „nechat prázdné": pole prázdné, výpočet neúplný s výzvou', s1.pole === '' && s1.ok === '' && s1.stav === 'neuplne' && /teplota okolí/.test(s1.chybi) && /Doplňte/.test(s1.txt), { stav: s1.stav, chybi: s1.chybi, txt: s1.txt });
    check('D4 PDF nepíše 35 °C ani NaN', /teplota okolí neuvedena/.test(s1.pdf) && !/NaN|undefined/.test(s1.pdf + s1.txt));
    await p.evaluate(() => { const i = document.querySelector('[data-dk="otepleni.okoli"]'); i.value = '40'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await w(200);
    const s2 = await st(); check('D4 dopsaná hodnota platí', s2.ok === 40 && !/teplota okolí/.test(s2.chybi), { ok: s2.ok, chybi: s2.chybi });
  });

  // ═ D1 ═
  const strana = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.innerText).join('\n'), sel);
  cast('D1 elektro', async p => {
    const D = zprava([{ uid: 'r1', nazev: 'RH', umisteni: 'chodba', privod: 'CYKY-J 5×10', hlavniJistic: '3x25 A', faze: [], mereni: [ob('1', { zsm: '0,5', riso: '200' })] }, { uid: 'r2', nazev: 'RS', umisteni: 'dílna', privod: '', hlavniJistic: '', faze: [], mereni: [ob('1')] }],
      { zavady: [{ kod: 'C2', popis: 'Poškozený kryt zásuvky.', norma: '' }], poznamka_zavady: 'Kryt objednán.\nOprava do 14 dnů.' });
    await p.evaluate(D => { archiv.unshift({ uid: 'zz', typ: 'elektro', podtyp: 'dum', ev_cislo: D.ev_cislo, misto: D.misto, stav: 'ukoncena', data: D, timestamp: '2026-01-11T08:00:00.000Z' }); STORE.archiv = archiv; saveStore(); otevritZpravu(0); showScreen('form'); generujPDFAsk(); }, D);
    await w(300);
    const o = await p.evaluate(() => ({ open: document.getElementById('modal-pdf-options').classList.contains('open'), t: document.getElementById('pdf-warnings').innerText }));
    check('D1 dokončená zpráva: před PDF se vyjmenuje, co se nově vytiskne', o.open && /V PDF bude nově: Poznámka k závadám/.test(o.t) && /Rozváděč RH – Hlavní jistič „3x25 A"/.test(o.t), o.t);
    if (SN) await p.screenshot({ path: SN + '/07c-upozorneni-pred-pdf.png' });
    await p.evaluate(() => generujPDFPotvrzeno()); await w(900);
    const t = await strana(p, '#pdf-pages .a4');
    check('D1 PDF: poznámka k závadám pod seznamem závad', /Poškozený kryt zásuvky[\s\S]*Poznámka k závadám: Kryt objednán\.\s*Oprava do 14 dnů\.[\s\S]*Závěr a vyhodnocení/i.test(t));
    check('D1 PDF: hlavní jistič u přívodu jen tam, kde je vyplněný', /Přívod: CYKY-J 5×10\s*Hlavní jistič: 3x25 A/.test(t) && (t.match(/Hlavní jistič:/g) || []).length === 1);
    if (SN) { await p.addStyleTag({ content: LISTY }); const e1 = p.locator('#pdf-pages .a4', { hasText: 'Hlavní jistič:' }).first(), e2 = p.locator('#pdf-pages .a4', { hasText: 'Poznámka k závadám' }).first(); await e1.screenshot({ path: SN + '/07a-pdf-hlavni-jistic.png' }); await e2.screenshot({ path: SN + '/07b-pdf-poznamka-k-zavadam.png' }); }
    await p.evaluate(() => { showScreen('form'); generujPDFAsk(); }); await w(300);
    check('D1 po potvrzení se upozornění neopakuje', !/V PDF bude nově/.test(await p.evaluate(() => document.getElementById('modal-pdf-options').classList.contains('open') ? document.getElementById('pdf-warnings').innerText : '')));
    // rozpracovaná zpráva a prázdná pole
    await p.evaluate(() => { closePdfOptions(); setFormReadOnly(false); const D = JSON.parse(JSON.stringify(getData())); D.poznamka_zavady = '  '; D.rozvadece[0].hlavniJistic = ''; nacistData(D); generujPDF(); }); await w(700);
    const t2 = await strana(p, '#pdf-pages .a4');
    check('D1 prázdná pole nepřidají nic', !/Poznámka k závadám|Hlavní jistič:/.test(t2));
  });
  cast('D1 stroj', async p => {
    await p.evaluate(() => { novaZprava('stroje'); const s = (c, v) => { document.querySelector('.' + c).value = v; };
      document.getElementById('f_ev_cislo').value = 'RS-26-0001'; document.getElementById('f_misto').value = 'Vymyšlená dílna'; document.getElementById('f_provozovatel').value = 'Dílna Vzor s.r.o.\nZkušební 2, Kyjov';
      s('stroj-nazev', 'Sloupová vrtačka'); s('stroj-typ', 'VS 20'); s('stroj-vyrobce', 'Vzorové strojírny'); s('stroj-napeti', '3×400 V'); s('stroj-kryti', 'IP44'); s('stroj-trida', 'I'); s('stroj-ochrana', 'automatickým odpojením od zdroje'); s('stroj-poznamka', 'Stroj po výměně motoru.');
      const r = document.querySelector('.stroj-poznamka-radek'); if (r) r.value = 'TAJNÁ POZNÁMKA'; showScreen('form'); generujPDF(); }); await w(900);
    const t = await strana(p, '#pdf-pages .a4-titulni');
    check('D1 stroj: ochrana před úrazem a poznámka na titulní straně', /ochrana před úrazem\s*automatickým odpojením od zdroje/.test(t) && /poznámka\s*Stroj po výměně motoru\./.test(t), t.slice(300, 900));
    check('D1 stroj: poznámka „jen pro vás" se netiskne', !/TAJNÁ POZNÁMKA/.test(await strana(p, '#pdf-pages .a4')));
    if (SN) { await p.addStyleTag({ content: LISTY }); await p.locator('#pdf-pages .a4-titulni').first().screenshot({ path: SN + '/08-pdf-stroj.png' }); }
  });

  // ═ D2, D3 ═
  cast('D2', async p => {
    const S = { typ: 'spotrebice', podtyp: 'spotrebice', ev_cislo: 'RSP-26-0001', misto: 'Vymyšlená kancelář', zahajeni: '2026-01-10', pristi: '', spotrebice: { lhuta: '12', seznam: [{ inv: '1', nazev: 'Lampa' }] }, rt_jmeno: 'Jan Vymyšlený' };
    const pr = () => p.evaluate(() => document.getElementById('f_pristi').value);
    await p.evaluate(S => nacistData(S), S);
    check('D2 otevření prázdný termín nedoplní', await pr() === '', await pr());
    await p.evaluate(S => { const x = JSON.parse(JSON.stringify(S)); delete x.pristi; nacistData(x); }, S);
    check('D2 … ani u zprávy, která pole nemá', await pr() === '', await pr());
    await p.evaluate(() => { const l = document.getElementById('f_sp_lhuta'); l.value = '24'; l.dispatchEvent(new Event('change', { bubbles: true })); });
    check('D2 změna lhůty termín dopočítá', await pr() === '2028-01-10', await pr());
    await p.evaluate(S => { nacistData(S); const z = document.getElementById('f_zahajeni'); z.value = '2026-02-10'; z.dispatchEvent(new Event('change', { bubbles: true })); }, S);
    check('D2 změna data zahájení termín dopočítá', await pr() === '2027-02-10', await pr());
    await p.evaluate(() => novaZprava('spotrebice'));
    check('D2 nová zpráva termín má', /^\d{4}-/.test(await pr()), await pr());
    check('D3 200 osob', await p.evaluate(() => { const t = document.getElementById('m_typ_obj').textContent; return /více než 200 osob/.test(t) && !/250 osob/.test(t) && [...document.querySelectorAll('#m_typ_obj option')].find(o => /200 osob/.test(o.textContent)).value === '2'; }));
  });

  async function byt(p) { return p.evaluate(() => { const K = {}; rozvVestavene().forEach(x => { K[x.id] = x; });
    const it = (f) => dokKopie(rozvVestavene().find(f)), n = (p, i, x) => Object.assign({ uid: 'u' + i, knih: p.id, p, ozn: '-FA' + i, vyvod: 'Obvod ' + i, faze: 'L1', kabel: 'CYKY-J', prurez: '3×2,5' }, x || {});
    const j = it(x => x.kat === 'FA' && x.poly === '1' && x.In === 16), q = it(x => x.kat === 'QM' && x.poly === '3');
    const d = DOK_TYPY.rozv.novy(); d.cislo = 'ROZ-0001'; d.skrin = it(x => x.druh === 'skrin' && x.rady === 2); d.rady = [{ prvky: [n(q, 0, { ozn: '-QH1', vyvod: '', faze: '3f' }), n(dokKopie(j), 1), n(dokKopie(j), 2), n(dokKopie(j), 3), n(dokKopie(j), 4)] }, { prvky: [] }]; return d; }); }
  await Promise.all(bezi); await b.close();
  console.log(res.join('\n')); console.log(res.some(r => r[0] === '❌') ? 'NĚCO SELHALO' : 'vše v pořádku');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
