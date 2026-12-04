// Import z Metrel ES Manageru (.padfx) do zprávy elektro (v9.154).
// Vymyšlená data: testy/vstupy/ukazka_vymyslena.padfx (od uživatele)
// a testy/vstupy/metrel-areal.padfx (100 rozvaděčů, skript metrel-areal.py).
// Skutečné soubory zákazníka do repozitáře nikdy.
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901;
const UKAZKA = path.join(__dirname, 'vstupy/ukazka_vymyslena.padfx');
const AREAL = path.join(__dirname, 'vstupy/metrel-areal.padfx');
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));

// Malý soubor přímo jako DataSource.padf (bez ZIPu) — měření v automatickém
// testu (AT), opakované měření téže zásuvky, Riso L/PE a N/PE, chránič se
// dvěma obvody pod sebou.
const so = (id, oid, n, pid, ps, ms) => `<SO Id="${id}"><OID>${oid}</OID><N>${n}</N><PID>${pid}</PID><Ps>${(ps || []).map(([k, v]) => `<P Id="${k}"><V>${v}</V></P>`).join('')}</Ps><Ms>${ms || ''}</Ms></SO>`;
const m = (mid, dat, rs, mps) => `<M Id="x"><MID>${mid}</MID><MPs><MP Id="1"><V>${dat}</V></MP>${(mps || []).map(([k, v]) => `<MP Id="${k}"><V>${v}</V></MP>`).join('')}</MPs><Rs>${rs.map(([k, v]) => `<R Id="${k}"><V>${v}</V><S>1</S></R>`).join('')}</Rs><S>1</S></M>`;
const at = inner => `<AT Id="a"><AT_Header><N>@test</N></AT_Header><Steps><Step><Commands><Command type="measurement"><Ms>${inner}</Ms></Command></Commands></Step></Steps></AT>`;
const PADF = '﻿<?xml version="1.0" encoding="utf-8"?><Database Id="df0c"><Header/><Data>' +
  so('U', 0, 'Budova T', '-1') + so('O', 1, 'T', 'U') +
  so('R', 2, 'RT1', 'O', [['71', 'RT1'], ['73', 'Chodba'], ['3', 'TN-C-S'], ['14', '230/400 V'], ['15', '50 Hz'], ['27', 'Výrobce A J32'], ['28', '3'], ['34', '32 A'], ['430', 'C']]) +
  so('F1', 9, 'Zásuvka dílna', 'R', [['96', 'Zásuvka dílna'], ['95', 'FA1'], ['97', 'Výrobce A L16'], ['108', 'B'], ['110', '16 A'], ['102', '2.5 mm2'], ['106', '3'], ['99', 'CYKY-j']],
    at(m(183, '01.02.2026 08:00:00', [['261', '1.20Ohm'], ['271', '190A']]) + m(4, '01.02.2026 08:01:00', [['9', '300MOhm']], [['11', 'L/PE']]) + m(4, '01.02.2026 08:01:30', [['9', '>999MOhm']], [['11', 'N/PE']]) +
       m(4, '01.02.2026 08:02:00', [['9', '']], [['11', 'L/PE']])) +
    at(m(183, '01.02.2026 08:05:00', [['261', '0.60Ohm'], ['271', '380A']]) + m(7, '01.02.2026 08:06:00', [['21', '0.31Ohm']]) + m(94, '01.02.2026 08:04:00', [['253', '0.50Ohm']]))) +
  so('FI', 10, 'Chránič FA2-FA3', 'R', [['119', 'Chránič FA2-FA3'], ['95', 'FI2'], ['115', '40 A'], ['114', '30 mA'], ['113', 'A']]) +
  so('F2', 9, 'Světla', 'FI', [['96', 'Světla'], ['95', 'FA2'], ['108', 'B'], ['110', '10 A']],
    at(m(13, '01.02.2026 09:00:00', [['124', '24.0mA'], ['125', '27.0mA'], ['114', '0.2V']], [['20', 'A']]) + m(183, '01.02.2026 09:00:10', [['261', '0.80Ohm'], ['271', '280A']]))) +
  so('F3', 9, 'Zásuvky', 'FI', [['96', 'Zásuvky'], ['95', 'FA3'], ['108', 'B'], ['110', '16 A']],
    m(14, '01.02.2026 09:10:00', [['116', '15.0ms'], ['117', '18.0ms'], ['120', '8.0ms'], ['121', '9.0ms'], ['124', '22.5mA'], ['125', '25.5mA'], ['114', '0.1V']], [['20', 'A']])) +
  so('RB', 10, 'Pračka', 'R', [['119', 'Pračka'], ['95', 'FA4'], ['120', 'OEZ OLI B16'], ['108', 'B'], ['110', '16 A'], ['114', '30 mA'], ['113', 'A'], ['106', '3']],
    m(13, '01.02.2026 09:20:00', [['124', '21.0mA'], ['125', '24.0mA'], ['114', '0.1V']], [['20', 'A']])) +
  so('Z', 19, 'Hlavní zemnicí vodič', 'R', [['153', 'Hlavní zemnicí vodič']], m(20, '01.02.2026 10:00:00', [['43', '4.10Ohm']])) +
  so('X', 9, 'Neznámé', 'R', [['96', 'Neznámé'], ['95', 'FA5']], m(77, '01.02.2026 10:00:00', [['5', '1Ohm']])) +
  '</Data></Database>';

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, timezoneId: 'Europe/Prague' });
  const p = await ctx.newPage();
  const err = []; p.on('pageerror', e => err.push(e.message));
  let dialogy = []; p.on('dialog', d => { dialogy.push(d.message()); d.accept(); });
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(800);
  const nova = async () => { await p.evaluate(() => { novaZprava('elektro'); [...document.querySelectorAll('.tab-btn')].find(x => /Měření/.test(x.textContent) && x.offsetParent).click(); }); };
  const otevrit = async (f) => {
    await p.evaluate(() => { document.getElementById('mtl-soubor').value = ''; });
    await p.setInputFiles('#mtl-soubor', f);
    await p.waitForSelector('#modal-metrel.open');
  };
  const uzel = (nazev) => p.evaluate(n => { const u = [...document.querySelectorAll('.mtl-uzel')].find(x => x.querySelector('.mtl-nazev').textContent === n); return u ? u.dataset.mtl : null; }, nazev);
  const radky = () => p.evaluate(() => [...document.querySelectorAll('.mtl-uzel')].map(x => x.querySelector('.mtl-nazev').textContent));

  // ── 1. Tlačítko a ukázkový soubor ──
  await nova();
  const btn = await p.evaluate(() => { const x = document.querySelector('[data-action="mtlVybratSoubor"]'); return x && x.offsetParent && x.textContent; });
  check('tlačítko „Načíst z Metrel ES Manageru" v záložce Měření', /Metrel ES Manageru/.test(btn || ''));
  const pred = await p.evaluate(() => (() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); })());
  await otevrit(UKAZKA);
  check('ukázka: malý soubor se otevře celý rozbalený', (await radky()).join('|') === 'Vymyšlená budova|Objekt A|RH1');
  await p.click('[data-action="mtlZavrit"]');
  check('zrušení okna nic nezmění (data bajtově stejná)', await p.evaluate(() => (() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); })()) === pred);
  await otevrit(UKAZKA);
  await p.evaluate(id => mtlZaskrtnout(id, true), await uzel('RH1'));
  check('souhrn výběru', /Vybráno: 1 rozvaděč, 3 obvody, 2 měření/.test(await p.innerText('#mtl-souhrn')), await p.innerText('#mtl-souhrn'));
  await p.click('#mtl-nacist'); await p.waitForTimeout(200);
  let D = await p.evaluate(() => getData().rozvadece);
  check('ukázka: prázdný výchozí rozvaděč nahrazen jedním RH1', D.length === 1 && D[0].nazev === 'RH1' && D[0].umisteni === 'Chodba 1. NP');
  const r1 = D[0].mereni;
  check('bez charakteristiky = hlavní vypínač (jiný řádek), pole Hlavní jistič prázdné', r1[0].rowtype === 'info' && r1[0].popis === 'Hlavní vypínač Výrobce A J40' && r1[0].hodnota === '3P, 40 A' && !D[0].hlavniJistic, r1[0].popis + ' / ' + D[0].hlavniJistic);
  check('obvod FA1: označení, název, B 10, kabel, Riso >999', r1[1].c === 'FA1' && r1[1].n === 'Osvětlení' && r1[1].ch === 'B' && r1[1].a === '1x10A' && r1[1].kabel === 'CYKY-j 3×1,5' && r1[1].riso === '>999', JSON.stringify(r1[1]));
  check('obvod bez měření má prázdné buňky', r1[2].c === 'FA2' && !r1[2].zsm && !r1[2].riso);
  const hl = r1.find(x => x.rowtype === 'rcd-header'), sub = r1.find(x => x.rowtype === 'rcd-mereni');
  check('chránič s In 40 A: hlavička A+ a podřádek A−', hl && hl.c === 'FI1' && hl.a === '2x40A' && hl.idn === '0,03' && hl.ch === 'A' && hl.vyp === '30' && hl.cas === '9,1' && hl.t5idn === '5,4' && sub.faze === 'A-' && sub.vyp === '27' && sub.cas === '13,2', JSON.stringify(hl));
  check('napěťová soustava ze souboru v Přívodu', D[0].privod === 'TN-C-S, 230/400 V, 50 Hz');

  // ── 2. ZPĚT vrací zprávu bajtově ──
  await nova();
  await p.evaluate(() => {
    const c = document.querySelector('#rozvadece-container .scard'); c.querySelector('.rozv-nazev').value = 'RD';
    const t = c.querySelector('tbody'); addRcdRow(c.querySelector('[data-action="addRcdRow"]'));
    const i = t.querySelectorAll('tr[data-rowtype="obvod"] input'); i[1].value = 'Kuchyň'; i[7].value = '0,45';
  });
  const predZ = await p.evaluate(() => (() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); })());
  await otevrit(UKAZKA);
  await p.evaluate(id => mtlZaskrtnout(id, true), await uzel('RH1'));
  await p.click('#mtl-nacist'); await p.waitForTimeout(200);
  check('import přidá k vyplněnému rozvaděči (ten se nenahrazuje)', (await p.evaluate(() => getData().rozvadece.map(r => r.nazev).join(','))) === 'RD,RH1');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(200);
  check('Ctrl+Z vrátí zprávu bajtově do stavu před importem', await p.evaluate(() => (() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); })()) === predZ);

  // ── 3. Vlastní soubor: automatický test, časově poslední měření, chránič se skupinou ──
  await nova();
  const P = await p.evaluate(t => { const M = mtlRozebrat(t); const v = {}; M.rozv.forEach(r => v[r.id] = true); return { M: { rozv: M.rozv.length, mer: M.rozv[0].mereni }, P: mtlPrevod(M, v) }; }, PADF);
  const rt = P.P.rozvadece[0].mereni;
  const fa1 = rt.find(x => x.c === 'FA1');
  check('měření uvnitř automatického testu se čtou, neprovedené se nepočítají', P.M.mer === 12, 'měření ' + P.M.mer);
  check('opakované měření: bere se časově poslední (Zs 0,6 ne 1,2), Ipsc do Isc nejde', fa1.zsm === '0,6' && fa1.isc === '', fa1.zsm + ' / ' + fa1.isc);
  check('sloupec A: jistič se 3 žilami = 1x16A', fa1.a === '1x16A', fa1.a);
  check('Riso L/PE a N/PE: u každého poslední, do zprávy horší', fa1.riso === '300', fa1.riso);
  check('Rpe jen z měření Rpe (MID 94), R 200 mA se nepřevádí ani nehlásí', fa1.rpe === '0,5' && !P.P.nezar.some(x => /200 mA/.test(x.co)), fa1.rpe);
  check('číslo obvodu z pole 95, značka z pole 97, kabel z pole 99', fa1.c === 'FA1' && fa1.n === 'Zásuvka dílna' && fa1.typ === 'Výrobce A L16' && fa1.kabel === 'CYKY-j 3×2,5', JSON.stringify(fa1));
  const hFI = rt.find(x => x.rowtype === 'rcd-header');
  check('chránič s obvody pod sebou = hlavička skupiny (FI2, 40 A, 30 mA, typ A)', hFI && hFI.c === 'FI2' && hFI.a === '40' && hFI.idn === '0,03' && hFI.ch === 'A');
  check('test chrániče přes obvody jde do hlavičky (časově poslední)', hFI.vyp === '22,5' && hFI.cas === '15' && hFI.t5idn === '8' && hFI.ut === '0,1', JSON.stringify(hFI));
  const iFI = rt.indexOf(hFI), fa2 = rt[iFI + 2], fa3 = rt[iFI + 3];
  check('obvody chrániče hned pod ním, bez hodnot RCD', fa2.c === 'FA2' && fa3.c === 'FA3' && fa2.zsm === '0,8' && !fa2.vyp && !fa3.vyp);
  const rb = rt.find(x => x.c === 'FA4');
  const rbM = rt[rt.indexOf(rb) + 1];
  check('jističochránič (bez In chrániče) = hlavička B/A a řádky A+ / A−, značka z pole 120', rb.rowtype === 'rcd-header' && rb.ch === 'B/A' && rb.idn === '0,03' && rb.typ === 'OEZ OLI B16' && rb.faze === 'A+' && rb.vyp === '21' && rb.kabel === '' && rbM.rowtype === 'rcd-mereni' && rbM.faze === 'A-' && rbM.vyp === '24', JSON.stringify(rb));
  check('jističochránič: A = 2x16A, Isc 10 kA (OEZ OLI)', rb.a === '2x16A' && rb.isc === '10', rb.a + ' / ' + rb.isc);
  check('Isc prázdné u jiného výrobce i u chrániče bez značky', fa1.isc === '' && hFI.isc === '');
  check('zemnič jako jiný řádek se zemním odporem, odpor i do pole zprávy', rt.some(x => x.rowtype === 'info' && /zemnicí vodič/.test(x.popis) && /4,1 Ω/.test(x.hodnota)) && P.P.zem && P.P.zem.text === '4,1');
  check('neznámé měření jen v „nezařazeno" (s cestou)', P.P.nezar.some(x => /FA5|Neznámé/.test(x.cesta) && /MID 77/.test(x.co)), JSON.stringify(P.P.nezar));
  check('hlavní jistič s charakteristikou', rt[0].hodnota === '3P, C, 32 A');
  const PADF2 = '<?xml version="1.0" encoding="utf-8"?><Database Id="x"><Header/><Data>' + so('O', 1, 'O', '-1') +
    so('R', 2, 'RS2', 'O', [['71', 'RS2'], ['27', 'Výrobce A V32'], ['28', '3'], ['34', '32 A']]) +
    so('Q', 9, 'Hlavní vypínač', 'R', [['96', 'Hlavní vypínač'], ['95', 'QH'], ['97', 'Výrobce A V32']]) +
    so('F', 10, 'Chránič', 'Q', [['119', 'Chránič'], ['95', 'FI1'], ['115', '40 A'], ['114', '30 mA'], ['113', 'A'], ['106', '5']]) + '</Data></Database>';
  const P2 = await p.evaluate(t => { const M = mtlRozebrat(t); const v = {}; M.rozv.forEach(r => v[r.id] = true); return mtlPrevod(M, v).rozvadece[0]; }, PADF2);
  check('vypínač zapsaný jako obvod (QH): bez řádku „Hlavní vypínač" a bez pole Hlavní jistič', P2.mereni[0].c === 'QH' && !P2.mereni.some(x => x.rowtype === 'info') && !P2.hlavniJistic, JSON.stringify(P2.mereni.map(x => x.c || x.popis)));
  check('chránič s 5 žilami = 4x40A', P2.mereni[1].a === '4x40A', P2.mereni[1].a);

  // ── 4. Areál se 100 rozvaděči: rychlost, strom, hledání, filtry, výběr ──
  await nova();
  const t0 = Date.now();
  await otevrit(AREAL);
  const ms = Date.now() - t0;
  check('100 rozvaděčů: okno se otevře pod 1 s', ms < 1000, ms + ' ms');
  check('výchozí stav: rozbalený jen kořen', (await radky()).join('|') === 'Vymyšlený areál Polní|Budova A|Budova B|Budova C', (await radky()).join('|'));
  check('u uzlu počet rozvaděčů a měření', /100 rozvaděčů · \d+ měření/.test(await p.innerText('.mtl-uzel')));
  await p.fill('#mtl-hledat', 'prakt');
  const hl1 = await radky();
  check('hledání rozbalí cestu k nálezu (obvod FA02 i navazující rozvaděč)', hl1.join('|') === 'Vymyšlený areál Polní|Budova A|1. NP|RH-A|FA02 - Vývod pro RS-A-prakt|RS-A-prakt', hl1.join('|'));
  check('nález je zvýrazněný', (await p.$$('#mtl-strom mark')).length >= 1);
  await p.fill('#mtl-hledat', '');
  // Výběr patra = všechny rozvaděče pod ním, rozvaděč jen sám sebe
  await p.evaluate(() => { const S = __mtl; S.M.poradi.forEach(u => { if (u.maRozv) S.otevrene[u.id] = true; }); mtlVykreslit(); });
  const patro = await p.evaluate(() => { const b = __mtl.M.poradi.find(u => u.nazev === 'Budova A'); return b.deti.find(x => x.nazev === '2. NP').id; });
  await p.click(`.mtl-chk[data-mtl="${patro}"]`);
  check('zaškrtnutí patra vybere jeho rozvaděče', /Vybráno: 11 rozvaděčů/.test(await p.innerText('#mtl-souhrn')), await p.innerText('#mtl-souhrn'));
  const budA = await p.evaluate(() => __mtl.M.poradi.find(u => u.nazev === 'Budova A').id);
  check('budova nad vybraným patrem je částečně zaškrtnutá', await p.$eval(`.mtl-chk[data-mtl="${budA}"]`, c => c.indeterminate && !c.checked));
  await p.click(`.mtl-chk[data-mtl="${patro}"]`);
  await p.click(`.mtl-chk[data-mtl="${await uzel('RH-A')}"]`);
  check('rozvaděč se zaškrtává sám (navazující RS-A-prakt ne)', /Vybráno: 1 rozvaděč/.test(await p.innerText('#mtl-souhrn')));
  await p.check('#mtl-jen-mer');
  check('filtr „jen s měřením" schová rozvaděče bez měření', !(await radky()).includes('RS-B2.09') && (await radky()).includes('RS-B2.08'));
  await p.uncheck('#mtl-jen-mer');
  await p.fill('#mtl-od', '2026-01-01'); await p.dispatchEvent('#mtl-od', 'change');
  check('filtr „měřeno od" schová starší měření (budova C, 3. NP)', !(await radky()).includes('RS-C3.02') && (await radky()).includes('RS-C2.02'));
  await p.fill('#mtl-od', ''); await p.dispatchEvent('#mtl-od', 'change');
  // RH-A + RS-A-prakt → propojení
  await p.click(`.mtl-chk[data-mtl="${await uzel('RS-A-prakt')}"]`);
  await p.click('#mtl-nacist'); await p.waitForTimeout(300);
  D = await p.evaluate(() => getData().rozvadece);
  const rh = D.find(r => r.nazev === 'RH-A'), pr = D.find(r => r.nazev === 'RS-A-prakt');
  const fa02 = rh.mereni.find(x => x.c === 'FA02');
  check('pořadí podle stromu (RH-A, pak RS-A-prakt)', D.map(r => r.nazev).join(',') === 'RH-A,RS-A-prakt');
  check('obvod FA02 napájí RS-A-prakt (strom rozvaděčů)', fa02.napaji.length === 1 && fa02.napaji[0] === pr.uid);
  check('přívod RS-A-prakt z nadřazeného obvodu', pr.privod === 'CYKY-j 3×2,5 z RH-A (FA02, B 16 A); TN-C-S, 230/400 V, 50 Hz', pr.privod);
  check('měření na zásuvce pod obvodem patří obvodu', fa02.zsm === '1,92', fa02.zsm);
  check('provázání rozvaděčů zapnuté', await p.evaluate(() => stromZapnut()));
  check('zemní odpor do pole zprávy', await p.inputValue('#f_zemni_odpor') === '5,28');

  // ── 5. Rozvaděč už ve zprávě: přepsat / přidat jako jiný ──
  await otevrit(AREAL);
  await p.evaluate(() => { const S = __mtl; S.M.poradi.forEach(u => { if (u.maRozv) S.otevrene[u.id] = true; }); mtlVykreslit(); });
  await p.click(`.mtl-chk[data-mtl="${await uzel('RH-A')}"]`);
  await p.click(`.mtl-chk[data-mtl="${await uzel('RS-A-prakt')}"]`);
  await p.click('#mtl-nacist');
  check('dotaz u rozvaděčů, které už ve zprávě jsou', /RH-A[\s\S]*RS-A-prakt/.test(await p.innerText('#mtl-krok-konflikt')) && await p.isVisible('#mtl-konf-0'));
  check('volby: přidat jako jiný (výchozí) / přepsat', (await p.$$eval('#mtl-konf-0 option', o => o.map(x => x.value).join(','))) === 'jiny,prepsat');
  await p.selectOption('#mtl-konf-1', 'prepsat');
  await p.click('[data-action="mtlKonfliktPotvrdit"]'); await p.waitForTimeout(300);
  D = await p.evaluate(() => getData().rozvadece);
  check('přidat jako jiný = další karta, přepsat = stejný uid', D.map(r => r.nazev).join(',') === 'RH-A,RS-A-prakt,RH-A' && D[1].uid === pr.uid);

  // ── 6. Dokončená zpráva, přetažení, špatný soubor ──
  await nova();
  await p.evaluate(() => { window.__formReadOnly = true; });
  await p.evaluate(() => { document.getElementById('mtl-soubor').value = ''; });
  await p.setInputFiles('#mtl-soubor', UKAZKA); await p.waitForTimeout(300);
  check('dokončená zpráva: okno se neotevře', !(await p.isVisible('#modal-metrel.open')));
  await p.evaluate(() => { window.__formReadOnly = false; });
  const buf = require('fs').readFileSync(UKAZKA).toString('base64');
  await p.evaluate(b64 => {
    const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const dt = new DataTransfer(); dt.items.add(new File([u8], 'ukazka.padfx'));
    window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, buf);
  await p.waitForTimeout(400);
  check('přetažení souboru .padfx otevře okno', await p.isVisible('#modal-metrel.open'));
  await p.click('[data-action="mtlZavrit"]');
  dialogy = [];
  await p.evaluate(() => mtlOtevritSoubor(new File(['nesmysl'], 'x.padfx')));
  await p.waitForTimeout(200);
  check('cizí soubor: srozumitelná hláška, nic se nezmění', dialogy.some(x => /nepodařilo načíst/.test(x)) && !(await p.isVisible('#modal-metrel.open')));

  check('bez chyb v konzoli', !err.length, err.join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
