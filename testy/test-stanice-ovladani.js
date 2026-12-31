// Ovládání nabíjecí stanice (v9.183): celá karta z klávesnice, pole rozváděče nad tabulkou, rychlé zadávání, skrytá
// záložka Prohlídka, čtyři nové řádky provedení, upozornění na vzor popisu, telefon 320 px.
// Tabulka obvodů, zprávy bez stanice a zpráva z v9.182 se porovnávají s portem 8923 = v9.182 napevno. Data jsou vymyšlená.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, V182 = 8923;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 900)));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const UDAJE = { ozn: 'WB1', um: 'Garáž', vyr: 'Výrobce A Wall 11', vc: 'A-000123', kw: '11', ip: 'IP54', kde: 'venku', pristup: 'verejny', druh: 'AC', prip: 't2z', imax: '16' };
const NOVE = ['pMech', 'pZas', 'pOzn', 'pTest'], NOVE_T = ['Upevnění, kryt a kabely bez poškození', 'Zásuvka nebo konektor pro vozidlo bez poškození', 'Označení obvodu a stanice', 'Testovací tlačítko chrániče'];

(async () => {
  const b = await chromium.launch(), chyby = [];
  const stranka = async (port, o) => {
    const c = await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 } }, o || {})), p = await c.newPage(); p.setDefaultTimeout(60000);
    p.on('pageerror', e => chyby.push(port + ': ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await p.evaluate(() => __ulzStart);
    await p.evaluate(() => { STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26', ico: '12345678', mesto: 'Kyjov' }; });
    return p;
  };
  const klid = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(() => requestAnimationFrame(r), 0))));
  const zal = (p, t) => p.click('#tab-bar-el [data-tab="' + (t || 'mereni') + '"]');
  const nova = async (p, pt) => { await p.evaluate(pt => { aktPodtyp = pt; novaZprava('elektro'); showScreen('form'); }, pt); await zal(p); await klid(p); };
  const karta = async (p, o, i) => { for (const k in o) {
    const l = p.locator('.nst-karta').nth(i || 0).locator('[data-nst="' + k + '"]');
    if (await l.evaluate(e => e.tagName) === 'SELECT') await l.selectOption(o[k]); else await l.fill(o[k]);
  } await klid(p); };
  const data = p => p.evaluate(() => { const D = getData(); delete D.timestamp; return JSON.stringify(D); });
  const stanice = p => p.evaluate(() => getData().nabijeci_stanice);
  // kde je kurzor, co v poli je a jestli je pole vidět (nezakryté)
  const akt = p => p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 12));
    return { k: a.dataset.nst || a.className || a.tagName, i: Array.from(document.querySelectorAll('.nst-karta')).indexOf(a.closest('.nst-karta')), v: a.value, vid: x === a || a.contains(x) }; });
  const pole = (p, i, k) => p.locator('.nst-karta').nth(i).locator('[data-nst="' + k + '"]');
  const oddil = async (n, f) => { const t = Date.now(); try { await f(); } catch (e) { ok(n + ': oddíl doběhl', false, e.message); } if (process.env.CAS) console.log(n, Date.now() - t); };
  const p = await stranka(PORT), q = await stranka(V182);
  ok('port 8923 je v9.182', (await q.evaluate(() => document.querySelector('.ver').textContent)).startsWith('v9.182'));

  // ── 1) celá karta z klávesnice ──
  await oddil('klávesy karty', async () => {
    await nova(p, 'nabijeni'); await karta(p, UDAJE); await p.click('[data-action="nstPridat"]'); await karta(p, Object.assign({}, UDAJE, { ozn: 'WB2' }), 1);
    for (const [jm, cfg] of [['AC řešení 1', { druh: 'AC', reseni: '1' }], ['AC řešení 2', { reseni: '2' }], ['AC řešení 3', { reseni: '3', rTyp: 'A' }], ['AC řešení 4', { reseni: '4', rTyp: 'B' }], ['AC řešení 5', { reseni: '5' }], ['DC', { druh: 'DC', dcRcd: 'ano' }]]) {
      await karta(p, cfg); await karta(p, cfg, 1);
      const D0 = await data(p);
      const cekat = await p.evaluate(() => [].concat(...Array.from(document.querySelectorAll('.nst-karta')).map((k, i) => Array.from(k.querySelectorAll('[data-nst]')).filter(e => e.offsetParent).map(e => i + e.dataset.nst))));
      const projdi = async zpet => { const s = [], skryte = []; for (let i = 0; i < cekat.length; i++) { const a = await akt(p); s.push(a.i + a.k); if (!a.vid) skryte.push(a.k); await p.keyboard.press(zpet ? 'Shift+Enter' : a.k === 'pozn' ? 'Control+Enter' : 'Enter'); } return { s, skryte }; };
      await pole(p, 0, 'ozn').click();
      const tam = await projdi(false), konec = await akt(p);
      ok(jm + ': Enter projde všech ' + cekat.length + ' polí dvou karet, každé je vidět', eq(tam.s, cekat) && !tam.skryte.length, tam);
      ok(jm + ': za posledním polem je tlačítko Další', /tab-nav-next/.test(konec.k) && konec.vid, konec);
      const posl = cekat[cekat.length - 1]; await pole(p, +posl[0], posl.slice(1)).focus();
      const zpet = await projdi(true); ok(jm + ': Shift+Enter totéž zpátky', eq(zpet.s, cekat.slice().reverse()) && !zpet.skryte.length, zpet);
      ok(jm + ': Enter nic nezměnil', await data(p) === D0);
      // změnu hodnoty klávesou prohlížeč vždy ohlásí událostí input; konečná data se porovnají celá
      await p.evaluate(() => { window.__zm = []; document.oninput = e => __zm.push(e.target.dataset.nst); });
      for (const x of cekat) for (const k of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End']) {
        await pole(p, +x[0], x.slice(1)).focus(); await p.keyboard.press(k);
      }
      const zmena = await p.evaluate(() => { document.oninput = null; return __zm; });
      ok(jm + ': šipky, Home a End na žádném poli nezmění hodnotu', !zmena.length && await data(p) === D0, zmena);
    }
  });

  await oddil('výsledky, poznámka, kolečko', async () => {
    await karta(p, { druh: 'AC', reseni: '2' }); await pole(p, 0, 'pMech').focus();
    for (const [k, v] of [['v', 'v'], ['n', 'n'], ['x', 'x'], ['V', 'v'], ['Delete', '']]) { await p.keyboard.press(k); const a = await akt(p); ok('klávesa ' + k + ' na výsledku', a.k === 'pMech' && a.v === v, a); }
    await p.keyboard.press('n'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+d'); let a = await akt(p);
    ok('Ctrl+D převezme výsledek nad ním', a.k === 'pZas' && a.v === 'n', a);
    await pole(p, 0, 'pMech').focus(); await p.keyboard.press('Delete'); await pole(p, 0, 'pZas').focus(); await p.keyboard.press('Control+d');
    ok('Ctrl+D z prázdného nic neudělá', (await akt(p)).v === 'n');
    ok('hodnoty jsou i v datech', (await stanice(p))[0].pZas === 'n' && !(await stanice(p))[0].pMech);
    await pole(p, 0, 'druh').focus(); await p.keyboard.press('v'); ok('V na výběru, který není výsledek, hodnotu nezmění', (await akt(p)).v === 'AC');
    // kolečko nad výběrem s kurzorem posune stránku, ne hodnotu
    for (const k of ['pZas', 'reseni']) {
      await pole(p, 0, k).focus(); const pred = (await akt(p)).v, m = await pole(p, 0, k).evaluate(e => { const r = e.getBoundingClientRect(); return [r.left + 8, r.top + 8, scrollY]; });
      await p.mouse.move(m[0], m[1]); await p.mouse.wheel(0, -120); await p.waitForFunction(y => scrollY < y, m[2]);
      ok('kolečko nad „' + k + '“ posune stránku a hodnotu nezmění', await pole(p, 0, k).inputValue() === pred);
    }
    await pole(p, 0, 'pozn').click(); await p.keyboard.type('první'); await p.keyboard.press('Enter'); await p.keyboard.type('druhý');
    a = await akt(p); ok('poznámka: Enter je nový řádek', a.k === 'pozn' && a.v === 'první\ndruhý', a);
    await p.keyboard.press('Control+Enter'); a = await akt(p); ok('poznámka: Ctrl+Enter jde dál', a.k !== 'pozn' && (await stanice(p))[0].pozn === 'první\ndruhý', a);
    await p.keyboard.press('Shift+Enter'); await p.keyboard.press('Shift+Enter'); a = await akt(p); ok('poznámka: Shift+Enter jde zpět', a.k !== 'pozn' && a.k !== 'TEXTAREA' && (await stanice(p))[0].pozn === 'první\ndruhý', a);
  });

  // ── 2) pole rozváděče nad tabulkou a tabulka obvodů ──
  await oddil('pole rozváděče', async () => {
    await nova(p, 'dum'); await p.locator('.rozv-nazev').first().click();
    const cekat = await p.evaluate(() => Array.from(document.querySelectorAll('#rozvadece-container > .scard input[type="text"],#rozvadece-container > .scard select')).filter(e => !e.closest('.meas-table-wrap') && e.offsetParent && !e.disabled && !e.readOnly).map(e => e.className + (e.dataset.faze || '')));
    const D0 = await data(p), s = []; let vid = true;
    for (let i = 0; i < cekat.length; i++) { const a = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return [e.className + (e.dataset.faze || ''), document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e]; }); s.push(a[0]); vid = vid && a[1]; await p.keyboard.press('Enter'); }
    ok('Enter projde ' + cekat.length + ' polí rozváděče a každé je vidět', cekat.length >= 16 && eq(s, cekat) && vid, s);
    ok('a skončí v první buňce tabulky obvodů', await p.evaluate(() => { const e = document.activeElement; return !!e.closest('td') && e === document.querySelector('.meas-table tbody input'); }));
    ok('hodnoty se nezměnily', await data(p) === D0);
  });
  await oddil('tabulka obvodů', async () => {
    const stopa = async s => {
      await nova(s, 'dum'); await s.evaluate(() => { document.querySelector('[data-action="addMereniRow"]').click(); document.querySelector('[data-action="addRcdRow"]').click(); document.querySelector('[data-action="addInfoRow"]').click();
        document.querySelectorAll('.meas-table tbody input').forEach((e, i) => { if (!e.readOnly) e.value = 'h' + i; }); });
      const kde = () => s.evaluate(() => { const e = document.activeElement, t = e.closest('td'); return (t ? t.parentNode.rowIndex + '/' + t.cellIndex : e.className) + ':' + e.value + ':' + (e.selectionStart === undefined ? '' : e.selectionStart + '-' + e.selectionEnd); });
      const o = [], n = await s.evaluate(() => document.querySelectorAll('.meas-table tbody input, .meas-table tbody select').length);
      for (let i = 0; i < n; i += 3) for (const k of ['Enter', 'Shift+Enter', 'Tab', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Control+d', 'v', 'Delete']) {
        await s.evaluate(i => document.querySelectorAll('.meas-table tbody input, .meas-table tbody select')[i].focus(), i); await s.keyboard.press(k); o.push(i + ' ' + k + ' ' + await kde());
      }
      return [o, await s.evaluate(() => JSON.stringify(getData().rozvadece.map(r => r.mereni.map(m => Object.assign({}, m, { rcdGroup: '' })))))];
    };
    const [A, B] = await Promise.all([stopa(p), stopa(q)]);
    ok('tabulka obvodů: ' + A[0].length + ' stisků stejně jako ve v9.182', eq(A, B), A[0].filter((x, i) => x !== B[0][i]).slice(0, 4).concat(B[0].filter((x, i) => x !== A[0][i]).slice(0, 4)));
  });

  // ── 3) rychlé zadávání ──
  await oddil('rychlé zadávání', async () => {
    await nova(p, 'nabijeni'); await karta(p, Object.assign({}, UDAJE, { reseni: '2' })); await p.click('[data-action="rychleZadaniOtevrit"]:visible');
    const pol = await p.evaluate(() => __rz.polozky.filter(x => x.input.dataset.nst).map(x => x.input.dataset.nst)), vid = await p.evaluate(() => Array.from(document.querySelectorAll('.nst-karta .nst-radek [data-nst]')).filter(e => { for (let x = e; x && !x.classList.contains('nst-karta'); x = x.parentNode) if (x.style.display === 'none') return false; return true; }).map(e => e.dataset.nst));
    ok('bere viditelná měření, provedení a zkoušky v pořadí karty', eq(pol, vid) && NOVE.every(k => pol.includes(k)) && pol.includes('zPeT'), [pol, vid]);
    const na = async k => { await p.evaluate(k => { __rz.i = __rz.polozky.findIndex(x => x.input.dataset.nst === k); rychleZadaniVykresli(); }, k); };
    await na('pMech');
    const tl = await p.locator('.rz-volba').allInnerTexts(); ok('tlačítka ukazují obě klávesy', eq(tl.map(t => t.replace(/\s+/g, ' ').trim().toLowerCase()), ['1 / v — vyhovuje', '2 / n — nevyhovuje', '3 / x — neposuzováno']), tl);
    const kl = ['v', '2', 'x', 'N', '1']; let k0 = pol.indexOf('pMech'); const cil = pol.slice(k0, k0 + kl.length), hod = ['v', 'n', 'x', 'n', 'v'];
    for (const k of kl) await p.keyboard.press(k);
    let S = (await stanice(p))[0]; ok('V, 2, X, N, 1 zapíšou výsledek a jdou dál', eq(cil.map(k => S[k]), hod), cil.map(k => [k, S[k]]));
    await na('pMech'); await p.keyboard.press('Delete'); await p.keyboard.press('Enter'); await p.keyboard.press('Shift+Enter'); S = (await stanice(p))[0]; ok('Delete výsledek smaže', !S.pMech && S.pZas === 'n', S);
    await na('zPeT'); await p.keyboard.type('62'); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); S = (await stanice(p))[0]; ok('naměřená hodnota se zapíše', S.zPeT === '62', S);
    await p.click('[data-action="rychleZadaniOtevrit"]:visible'); await p.uncheck('.rz-nst'); await p.click('[data-action="rychleZadaniStart"]'); ok('stanici jde z výběru vynechat', await p.evaluate(() => __rz.polozky.length > 0 && !__rz.polozky.some(x => x.input.dataset.nst))); await p.keyboard.press('Escape');
    // stroje
    await p.evaluate(() => { aktPodtyp = 'stroje'; novaZprava('stroje'); showScreen('form'); rychleZadaniOtevrit(); __rz.i = __rz.polozky.findIndex(x => x.jeSelect); rychleZadaniVykresli(); window.__od = __rz.i; });
    const ts = await p.locator('.rz-volba').allInnerTexts(); ok('stroje: tlačítka ukazují obě klávesy', eq(ts.map(t => t.replace(/\s+/g, ' ').trim().toLowerCase()), ['1 / v — vyhovuje', '2 / n — nevyhovuje', '3 / x — nehodnotí se']), ts);
    for (const k of ['v', 'n', 'X', '1', '2', '3']) await p.keyboard.press(k); await p.keyboard.press('Escape');
    const st = await p.evaluate(() => getData().stroje.seznam[0].kontroly.filter(x => x.rowtype !== 'stroj-nadpis').slice(0, 6).map(x => x.vysledek)); ok('stroje: V, N, X i 1, 2, 3', eq(st, ['vyhovuje', 'nevyhovuje', 'nehodnotí se', 'vyhovuje', 'nevyhovuje', 'nehodnotí se']), st);
  });

  // ── 4) záložka Prohlídka a nové řádky ──
  await oddil('Prohlídka', async () => {
    await nova(p, 'nabijeni'); const z = p.locator('#tab-bar-el [data-tab="checklist"]');
    ok('nabíječka: záložka Prohlídka není vidět', !(await z.isVisible()) && await p.locator('#tab-checklist').count() === 1);
    await p.evaluate(() => { document.querySelectorAll('[id^="chk-"]').forEach((e, i) => { e.checked = i % 2 === 0; }); f_ev_cislo.value = 'RE-CHK'; f_misto.value = 'M'; window.__ch = getData().prohlidka_checks; saveToArchiv(); novaZprava('elektro'); otevritZpravu(archiv.findIndex(x => x.ev_cislo === 'RE-CHK')); saveToArchiv(); });
    ok('zaškrtnutí zůstala i po uložení a otevření', await p.evaluate(() => __ch.length > 3 && JSON.stringify(archiv.find(x => x.ev_cislo === 'RE-CHK').data.prohlidka_checks) === JSON.stringify(__ch)));
    await zal(p); await p.click('#tab-mereni .tab-nav-next'); const t = await p.evaluate(() => document.querySelector('.tab-panel.active').id); ok('Další skrytou záložku přeskočí', t !== 'tab-checklist' && t !== 'tab-mereni', t);
    for (const pt of ['dum', 'byt', 'prumysl', 'spolecne']) { await nova(p, pt); ok(pt + ': záložka Prohlídka je vidět', await z.isVisible()); }
  });
  await oddil('nové řádky', async () => {
    await nova(p, 'nabijeni'); await karta(p, Object.assign({}, UDAJE, { reseni: '2', pMech: 'v', pZas: 'n', pOzn: 'v', pTest: 'v' }));
    const vidi = () => p.evaluate(() => Array.from(document.querySelectorAll('.nst-karta [data-nst]')).filter(e => e.offsetParent && /^p[A-Z]/.test(e.dataset.nst)).map(e => e.dataset.nst));
    ok('jsou první v Provedení', eq((await vidi()).slice(0, 4), NOVE) || eq((await vidi()).filter(k => NOVE.includes(k)), NOVE), await vidi());
    const D = JSON.parse(await data(p));
    const v = await p.evaluate(([D, T]) => { generujPDF(); const pdf = document.getElementById('pdf-pages').innerText; terenOtevrit(); terenVytvorit(); const t = document.getElementById('teren-pdf-pages').innerText;
      const x = JSON.stringify(terenExcelListy(D, window.__terenVyber)); return T.map(r => [pdf.includes(r), t.includes(r), x.includes(r)]); }, [D, NOVE_T]);
    ok('jsou v PDF, v měřicím listu i v sešitu Excelu', v.every(r => r.every(Boolean)), v);
    await p.evaluate(() => showScreen('form'));
    await karta(p, { reseni: '5' }); ok('řešení 5: tlačítko chrániče není', !(await vidi()).includes('pTest'));
    await karta(p, { druh: 'DC', dcRcd: 'ne' }); ok('DC bez chrániče: tlačítko chrániče není', !(await vidi()).includes('pTest')); await karta(p, { dcRcd: 'ano' }); ok('DC s chráničem: je', (await vidi()).includes('pTest'));
  });

  // ── 5) upozornění na vzor popisu ──
  await oddil('vzor popisu', async () => {
    await nova(p, 'nabijeni'); await karta(p, UDAJE); const U = () => p.evaluate(() => Array.from(document.querySelectorAll('.nst-vzor')).map(e => e.style.display === 'none' ? '' : e.textContent));
    await p.evaluate(() => { magicPopis(); }); await zal(p); await klid(p); ok('vzor AC a stanice AC: nic', (await U()).every(x => !x), await U());
    const ac = await p.evaluate(() => f_popis.value); await karta(p, { druh: 'DC' });
    ok('vzor AC a stanice DC: upozornění na kartě i u popisu', (await U()).length === 2 && (await U()).every(x => /vzor pro AC, stanice je DC/.test(x)), await U());
    ok('text se sám nezměnil', await p.evaluate(() => f_popis.value) === ac);
    await p.click('.nst-karta .nst-vzor-btn'); ok('Vložit vzor DC: text i upozornění', await p.evaluate(() => nstVzorVPopisu()) === 'DC' && (await U()).every(x => !x));
    await p.locator('.toast button', { hasText: 'ZPĚT' }).last().click(); await klid(p); ok('ZPĚT vrátí původní text i upozornění', await p.evaluate(() => f_popis.value) === ac && (await U()).every(x => /vzor pro AC/.test(x)));
    await zal(p, 'popis'); await p.locator('[data-rich-pro="f_popis"]').click(); await p.keyboard.press('End'); await p.keyboard.type(' vlastní dovětek'); await klid(p);
    ok('upravený text už vzor není: nic', (await U()).every(x => !x), await U());
  });

  // ── 6) zprávy bez stanice a zpráva z v9.182 ──
  await oddil('beze změny proti v9.182', async () => {
    const p = await stranka(PORT), q = await stranka(V182);   // skrytý blok LPS v datech závisí na dřív otevřených zprávách, proto čisté stránky
    const { STARE_VYSLEDKY, bezSkrytehoRadku, spojStrany } = require('./predvyplneno');
    const f = ([typ, pt, D, stare]) => { let n = 0; const mr = Math.random, dn = Date.now; Math.random = () => ((n = (n * 16807 + 11) % 2147483647) / 2147483647); Date.now = () => 1790000000000 + (++n);
      if (D) nacistData(D); else { aktPodtyp = pt; novaZprava(typ); (0, eval)(stare); f_ev_cislo.value = 'X-1'; f_misto.value = 'M'; const i = document.querySelectorAll('#rozvadece-container tbody tr')[0]; if (i) { const x = i.querySelectorAll('input'); x[1].value = 'Zásuvky'; x[4].value = '16'; } if (typ !== 'spotrebice') { magicPopis(); magicZaver(); } }
      const E = JSON.parse(JSON.stringify(getData())); delete E.timestamp; if (E.tisk && E.tisk.nst) delete E.tisk.nst.z; const ciste = JSON.stringify(E).replace(/"uid":"[^"]*"/g, ''), dirty = window.__formDirty; if (typ === 'spotrebice') spotrebiceNahled(); else generujPDF();
      const h = document.getElementById(typ === 'spotrebice' ? 'screen-spotrebice-pdf' : 'pdf-pages')[typ === 'spotrebice' ? 'innerText' : 'innerHTML']; Math.random = mr; Date.now = dn; return { D: ciste, pdf: h, dirty }; };
    const bezZk = async (typ, A, B) => { if (typ === 'spotrebice') return; A.pdf = await spojStrany(p, A.pdf); B.pdf = await spojStrany(p, B.pdf, { bezMezni: typ === 'stroje' }); };   // v9.185: seznam zkoušek v kapitole 1 podle výsledků
    for (const x of [['elektro', 'dum'], ['elektro', 'byt'], ['elektro', 'prumysl'], ['elektro', 'spolecne'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']]) {
      const [A, B] = await Promise.all([p.evaluate(f, [x[0], x[1], null, STARE_VYSLEDKY]), q.evaluate(f, [x[0], x[1], null, ''])]);
      await bezZk(x[0], A, B); ok(x.join(' ') + ': data i PDF jako ve v9.182 (mimo seznam zkoušek v kapitole 1)', A.D === B.D && A.pdf === B.pdf && A.pdf.length > 300, [A.D === B.D, A.pdf === B.pdf, A.pdf.length, (() => { const i = [...A.D].findIndex((c, i) => c !== B.D[i]); return [A.D.slice(i - 60, i + 60), B.D.slice(i - 60, i + 60)]; })()]);
    }
    await nova(q, 'nabijeni'); await karta(q, Object.assign({}, UDAJE, { reseni: '2', pVyhr: 'v', pPen: 'n', zA: 'v', zPe: 'v', zPeT: '62', acI: '22' }));
    const Z = await q.evaluate(() => { f_ev_cislo.value = 'RE-182'; f_misto.value = 'Garáž'; f_celkovy_vysledek.value = 'neschopno'; f_zhodnoceni.value = 'Závěr'; saveToArchiv(); return JSON.parse(JSON.stringify(archiv.find(x => x.ev_cislo === 'RE-182'))); });
    const [A, B] = await Promise.all([p.evaluate(f, ['elektro', 'nabijeni', Z.data]), q.evaluate(f, ['elektro', 'nabijeni', Z.data])]);
    await bezZk('elektro', A, B); ok('zpráva se stanicí uložená ve v9.182: stejná data i PDF (mimo seznam zkoušek v kapitole 1)', A.D === bezSkrytehoRadku(B.D) && A.pdf === B.pdf && !A.dirty, [A.D === B.D, A.pdf === B.pdf, A.dirty]);
    ok('pouhé otevření uloženou zprávu nezmění', await p.evaluate(z => { archiv.unshift(z); const pred = JSON.stringify(z.data); otevritZpravu(0); return JSON.stringify(archiv.find(x => x.uid === z.uid).data) === pred && !window.__formDirty; }, Z));
  });

  // ── 7) telefon 320 px ──
  await oddil('telefon 320 px', async () => {
    const t = await stranka(PORT, { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await nova(t, 'nabijeni'); await t.evaluate(() => magicPopis()); await zal(t); await karta(t, Object.assign({}, UDAJE, { druh: 'DC', dcRcd: 'ano' }));
    const mer = kde => t.evaluate(kde => { const k = document.querySelector(kde), v = Array.from(k.querySelectorAll('*')).filter(e => e.getClientRects().length && !e.closest('.meas-table-wrap'));
      return { sirka: document.documentElement.scrollWidth, mimo: v.filter(e => e.getBoundingClientRect().right > innerWidth + 1).length, male: v.filter(e => /^(INPUT|SELECT|BUTTON)$/.test(e.tagName) && e.type !== 'checkbox' && e.getBoundingClientRect().height < 40).map(e => e.className + (e.dataset.nst || '')) }; }, kde);
    const dobre = r => r.sirka <= 320 && !r.mimo && !r.male.length;
    let r = await mer('.nst-karta'); ok('karta DC s upozorněním na vzor', dobre(r) && await t.locator('.nst-karta .nst-vzor').isVisible(), r);
    await karta(t, { druh: 'AC', reseni: '2' }); r = await mer('.nst-karta'); ok('karta AC s novými řádky', dobre(r), r);
    const h = await t.evaluate(() => Array.from(document.querySelectorAll('.nst-karta input[data-nst]')).filter(e => !/next/.test(e.enterKeyHint)).map(e => e.dataset.nst)); ok('klávesa „Další“ u polí karty', !h.length, h);
    const skryte = []; await pole(t, 0, 'ozn').focus(); for (let i = 0; i < 30; i++) { const a = await akt(t); if (!a.vid) skryte.push(a.k); await t.keyboard.press(a.k === 'pozn' ? 'Control+Enter' : 'Enter'); } ok('při přecházení Enterem je pole vidět', !skryte.length, skryte);
    await t.evaluate(() => { rychleZadaniOtevrit(); __rz.i = __rz.polozky.findIndex(x => x.input.dataset.nst === 'pMech'); rychleZadaniVykresli(); }); r = await mer('#modal-rz .modal'); ok('rychlé zadávání s tlačítky „1 / V“', dobre(r) && await t.locator('.rz-volba').first().isVisible(), r);
    await t.keyboard.press('Escape'); await karta(t, { druh: 'DC' }); await zal(t, 'popis'); r = await mer('#nst-vzor-popis'); ok('upozornění u popisu', dobre(r) && await t.locator('#nst-vzor-popis').isVisible(), r);
  });

  ok('bez chyb stránky', !chyby.length, chyby.slice(0, 3));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('CRASH:', e.message); process.exit(2); });
