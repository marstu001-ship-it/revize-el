// Nabíjecí stanice elektromobilů (v9.182): karta stanice, meze, upozornění, vzorové popisy, norma, lhůta, PDF,
// měřicí list, Navázat / Kopírovat a kopie karet v nastavení tisku (nesmí do výchozího ani do jiné zprávy).
// Stará strana = port 8922, napevno v9.181 (poslední vydání, které stanice nezná). Data jsou vymyšlená.
const { chromium } = require('./pw');
const { bezSeznamuZkousek } = require('./predvyplneno');
const PORT = process.env.PORT || 8901, V181 = 8922;
const res = [];
const ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 700)));
const UDAJE = { ozn: 'WB1', um: 'Garáž', vyr: 'Výrobce A Wall 11', vc: 'A-000123', kw: '11', ip: 'IP54', kde: 'venku', pristup: 'soukromy', druh: 'AC', prip: 't2z', imax: '16' };
const PROV = { pVyhr: 'v', pPen: 'v', pRcd: 'v', pDc: 'v', pProud: 'v', pIp: 'v' };
const ZK = { zkCim: 'adapter', zkAdapter: 'Výrobce M', zA: 'v', zB: 'v', zC: 'v', zD: 'x', zSled: 'v', zPe: 'v', zPeT: '62', zCp: 'v', zCpT: '0,4', zDio: 'v', zDioT: '0,6' };
const MER2 = { acI: '22', acT: '28', pdT: '350', dcI: '5,1', dc6: '800 ms', dc60: '>300' };

(async () => {
  const b = await chromium.launch();
  const chyby = [];
  const stranka = async (port, o) => {
    const c = await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 } }, o || {}));
    const p = await c.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => chyby.push(port + ': ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await p.waitForTimeout(700);
    await p.evaluate(() => { STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26', ico: '12345678', mesto: 'Kyjov' }; saveStore(); });
    return p;
  };
  const zal = p => p.evaluate(() => switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')));
  const nova = async (p, pt) => { await p.evaluate(pt => { aktPodtyp = pt; novaZprava('elektro'); showScreen('form'); }, pt); await p.waitForTimeout(150); await zal(p); };
  const radek = (p, v, i) => p.evaluate(([v, i]) => {
    const n = document.querySelectorAll('#rozvadece-container tbody tr')[i].querySelectorAll('input');
    for (const k in v) { n[k].value = v[k]; n[k].dispatchEvent(new Event('input', { bubbles: true })); }
  }, [v, i || 0]);
  const karta = async (p, o, i) => {
    for (const k in o) {
      const l = p.locator('.nst-karta').nth(i || 0).locator('[data-nst="' + k + '"]');
      if (await l.evaluate(e => e.tagName) === 'SELECT') await l.selectOption(o[k]); else await l.fill(o[k]);
    }
  };
  const upoz = (p, i) => p.evaluate(i => { const e = document.querySelectorAll('.nst-karta')[i || 0].querySelector('.nst-upoz'); return e.offsetHeight ? e.innerText : ''; }, i || 0);
  const data = p => p.evaluate(() => { const D = JSON.parse(JSON.stringify(getData())); delete D.timestamp; return D; });
  const popis = p => p.evaluate(() => { magicPopis(); return document.getElementById('f_popis').value; });
  const oddil = async (n, f) => { try { await f(); } catch (e) { ok(n + ': oddíl doběhl', false, e.message); } };
  const p = await stranka(PORT), q = await stranka(V181);
  ok('port 8922 je v9.181', (await q.evaluate(() => document.querySelector('.ver').textContent)).startsWith('v9.181'));
  let D1;   // uložená zpráva se stanicí

  await oddil('karta', async () => {
    await p.evaluate(() => showScreen('podtyp'));
    ok('dlaždice Nabíjecí stanice je vidět', await p.locator('#pt-nabijeni').isVisible());
    await nova(p, 'nabijeni');
    let D = await data(p);
    ok('nová zpráva: jedna karta navázaná na obvod „Nabíjecí stanice“', D.nabijeci_stanice.length === 1 && D.rozvadece[0].mereni.length === 1 &&
      D.rozvadece[0].mereni[0].n === 'Nabíjecí stanice' && D.rozvadece[0].mereni[0].nstUid === D.nabijeci_stanice[0].obvod, D.nabijeci_stanice);
    await p.evaluate(() => { f_ev_cislo.value = 'RE-T-1'; f_misto.value = 'Rodinný dům, garáž'; });
    await p.fill('.rozv-nazev', 'RH1');
    await radek(p, { 2: 'OEZ LTN', 3: 'B/A', 4: '3x16A', 5: '0,03', 7: '0,85', 8: '>200', 9: '0,12', 15: 'CYKY-J 5×4' });
    await karta(p, Object.assign({}, UDAJE, { reseni: '2' })); await karta(p, Object.assign({}, MER2, PROV, ZK));
    const info = await p.evaluate(() => document.querySelector('.nst-obvod').innerText.replace(/\s+/g, ' '));
    ok('údaje obvodu z tabulky měření', /B 3x16A/.test(info) && /CYKY-J 5×4/.test(info) && /typ A 30 mA/.test(info) && /0,85 Ω/.test(info), info);
    const barvy = await p.evaluate(() => { const o = {}; document.querySelectorAll('.nst-karta input[data-nst]').forEach(e => { if (/nst-(ok|chyba)/.test(e.className)) o[e.dataset.nst] = /nst-ok/.test(e.className); }); return o; });
    ok('meze: vyhovuje / nevyhovuje i s jednotkou a „>“', JSON.stringify(Object.entries(barvy).sort()) === JSON.stringify(Object.entries({ acI: true, acT: true, pdT: false, dcI: true, dc6: true, dc60: false, zPeT: true, zCpT: true, zDioT: true }).sort()), barvy);
    const vid = r => p.evaluate(() => Array.from(document.querySelectorAll('.nst-mereni [data-nst-obal]')).filter(e => e.offsetHeight).map(e => e.dataset.nstObal).join());
    const cekat = { 1: 'acI,acT,bI,bT', 2: 'acI,acT,pdT,dcI,dc6,dc60', 5: '' };
    for (const r in cekat) { await karta(p, { reseni: r }); ok('řešení ' + r + ': jen svoje měření', await vid() === cekat[r], await vid()); }
    await karta(p, { reseni: '3', rTyp: 'A' }); ok('řešení 3 s typem A: měření chrániče i hlídání DC', await vid() === cekat[2], await vid());
    await karta(p, { rTyp: 'B' }); ok('řešení 3 s typem B: hladký DC', await vid() === cekat[1], await vid());
    await karta(p, { rTyp: '', reseni: '2' });
    await p.evaluate(() => { saveToArchiv(); });
    D1 = await p.evaluate(() => JSON.parse(JSON.stringify(archiv[0])));
    const pred = await data(p);
    await p.evaluate(() => otevritZpravu(0)); await p.waitForTimeout(300);
    const po = await data(p); delete pred.spotrebice; delete po.spotrebice;   // prázdný řádek spotřebičů se mění i ve v9.181
    ok('otevření zprávy data nezmění', JSON.stringify(pred) === JSON.stringify(po) && !(await p.evaluate(() => window.__formDirty)),
      Object.keys(pred).filter(k => JSON.stringify(pred[k]) !== JSON.stringify(po[k])));
    ok('hledání v archivu najde výrobce i „wallbox“', await p.evaluate(() => /výrobce a wall 11/.test(archivHay(archiv[0])) && /wallbox/.test(archivHay(archiv[0]))));
  });

  await oddil('kopie a obvod', async () => {
    await zal(p);
    await p.click('[data-action="nstKopie"]');
    let S = (await data(p)).nabijeci_stanice;
    ok('kopie karty: údaje ano, výrobní číslo a výsledky ne', S.length === 2 && S[1].ozn === 'WB1' && S[1].uid !== S[0].uid && !['vc', 'acI', 'pVyhr', 'zA', 'zPeT', 'zkCim'].some(k => S[1][k]), S[1]);
    ok('dvě karty na stejném obvodu = upozornění', /Na stejném obvodu/.test(await upoz(p, 1)));
    await p.click('[data-action="nstOdebrat"] >> nth=1');
    ok('odebrat', (await data(p)).nabijeci_stanice.length === 1);
    await p.evaluate(() => zpetPosledni()); ok('ZPĚT vrátí odebranou', (await data(p)).nabijeci_stanice.length === 2);
    await p.click('[data-action="nstOdebrat"] >> nth=1');
    const vaz = () => p.evaluate(() => getData().rozvadece.map(r => r.mereni.filter(m => m.nstUid).length).join());
    await p.evaluate(() => { addMereniRow(); const t = document.querySelector('#rozvadece-container tbody'); t.insertBefore(t.lastElementChild, t.firstChild); renumberRows(t); });
    await p.waitForTimeout(80);
    ok('vazba drží po vložení řádku nad obvod', /B 3x16A/.test(await p.evaluate(() => { nstPrepocet(); return document.querySelector('.nst-obvod').innerText; })));
    await p.evaluate(() => copyRozvadec({ dataset: { rozvadec: document.querySelector('[data-rozvadec-id]').dataset.rozvadecId } })); await p.waitForTimeout(80);
    ok('kopie rozváděče vazbu nepřevezme', await vaz() === '1,0', await vaz());
    await p.evaluate(() => { const t = document.querySelectorAll('#rozvadece-container tbody tr')[1]; deleteRowsWithUndo([t], 'x', t.parentNode); }); await p.waitForTimeout(100);
    ok('zmizelý obvod karta napíše, výsledky zůstanou', /už v tabulce měření není/.test(await p.evaluate(() => document.querySelector('.nst-obvod').innerText)) && (await data(p)).nabijeci_stanice[0].acI === '22');
    await p.evaluate(() => zpetPosledni()); await p.waitForTimeout(100);
    ok('po ZPĚT je obvod zase navázaný', await vaz() === '1,0' && /CYKY/.test(await p.evaluate(() => document.querySelector('.nst-obvod').innerText)));
  });

  await oddil('upozornění', async () => {
    await nova(p, 'nabijeni');
    const T_AC = /722\.531\.3\.101/, T_30 = /722\.411\.3\.3/;
    const zk = async (n, ch, idn, o, ac, tricet) => {
      await radek(p, { 3: ch, 4: '3x16A', 5: idn }); await karta(p, { druh: 'AC', reseni: o.reseni });
      if (o.rTyp !== undefined) await karta(p, { rTyp: o.rTyp, rIdn: o.rIdn });
      const u = await upoz(p); ok('upozornění – ' + n, T_AC.test(u) === ac && T_30.test(u) === tricet, u);
    };
    await zk('řešení 1, obvod 30 mA: nic', 'B/B', '0,03', { reseni: '1' }, false, false);
    await zk('řešení 1, obvod 100 mA', 'B/B', '0,1', { reseni: '1' }, false, true);
    await zk('řešení 2, obvod 300 mA', 'B/A', '0,3', { reseni: '2' }, false, true);
    await zk('řešení 2, obvod 10 mA: nic', 'B/A', '0,01', { reseni: '2' }, false, false);
    await zk('řešení 2, IΔn nevyplněné: nic', 'B/A', '', { reseni: '2' }, false, false);
    await zk('řešení 3, stanice typ A 30 mA: nic, i když je v obvodu 300 mA', 'B/A', '0,3', { reseni: '3', rTyp: 'A', rIdn: '30' }, false, false);
    await zk('řešení 3, stanice typ A 100 mA', 'B/A', '0,03', { reseni: '3', rTyp: 'A', rIdn: '100' }, false, true);
    await zk('řešení 3, stanice typ AC', 'B', '', { reseni: '3', rTyp: 'AC', rIdn: '30' }, true, false);
    await zk('řešení 4, stanice typ AC', 'B/A', '0,03', { reseni: '4', rTyp: 'AC', rIdn: '30' }, true, false);
    await zk('řešení 4, 30 mA jen ve stanici: nic', 'B/A', '0,3', { reseni: '4', rTyp: 'A', rIdn: '30' }, false, false);
    await zk('řešení 4, 30 mA jen v obvodu: nic', 'B/A', '0,03', { reseni: '4', rTyp: 'A', rIdn: '100' }, false, false);
    await zk('řešení 4, ani jeden do 30 mA', 'B/A', '0,3', { reseni: '4', rTyp: 'A', rIdn: '100' }, false, true);
    await zk('řešení 5: nic', 'B', '0,3', { reseni: '5' }, false, false);
    await zk('před DC', 'B/A', '0,3', { reseni: '4', rTyp: 'AC', rIdn: '100' }, true, true);
    await karta(p, { druh: 'DC' }); ok('upozornění – stanice DC je nemá', !T_AC.test(await upoz(p)) && !T_30.test(await upoz(p)), await upoz(p));
    await karta(p, { druh: 'AC', reseni: '3', imax: '20' });
    await p.evaluate(() => { const l = Array.from(document.querySelectorAll('#napetova-checkboxy .char-row')).find(e => /\bTT\b/.test(e.textContent)); document.querySelectorAll('#napetova-checkboxy input').forEach(x => { x.checked = false; }); l.querySelector('input').click(); });
    await p.waitForTimeout(80); await karta(p, { imax: '25' });
    const u = await upoz(p);
    ok('upozornění – síť TT, chybějící dokumentace, proud větší než jistič', /V síti TT/.test(u) && /dokumentace výrobce/.test(u) && /25 A je větší než jistič obvodu 16 A/.test(u), u);
    ok('upozornění nic neblokuje (uložit a PDF jde)', await p.evaluate(() => { f_ev_cislo.value = 'RE-T-U'; f_misto.value = 'U'; const r = saveToArchiv(); generujPDF(); return r !== false && /Nabíjecí stanice EV/i.test(document.getElementById('pdf-pages').innerText); }));
    for (const t of ['dum', 'byt', 'prumysl', 'spolecne'])
      ok('síť TT ani TN-S není u: ' + t, await p.evaluate(t => !NAPETOVE[t].some(x => /\bTT\b|TN-S$/.test(typeof x === 'string' ? x : JSON.stringify(x).replace(/"[,}\]].*$/, ''))) && JSON.stringify(NAPETOVE[t]), t) === await q.evaluate(t => JSON.stringify(NAPETOVE[t]), t));
  });

  await oddil('vzorové popisy', async () => {
    const HOTOVE = /byla ověřena|byl porovnán|byly provedeny/;
    await nova(p, 'nabijeni');
    const prazdny = await popis(p);
    ok('bez druhu = text AC', /chráničem s IΔn ≤ 30 mA/.test(prazdny) && /stavy vozidla/.test(prazdny) && !/výstupem DC/.test(prazdny), prazdny);
    ok('AC: výsledky odkazují na kapitolu, nic není napsané jako hotové', !HOTOVE.test(prazdny) && /Výsledky[^.]*jsou uvedeny v kapitole Naměřené hodnoty/.test(prazdny), prazdny);
    await zal(p); await karta(p, { druh: 'DC' });
    ok('změna druhu vložený text nezmění', await p.evaluate(() => document.getElementById('f_popis').value) === prazdny);
    const dc = await popis(p);
    ok('DC: bez 30 mA, stavů vozidla a řídicího obvodu', !/30 mA|stavy vozidla|řídicího obvodu|CP/.test(dc), dc);
    ok('DC: samostatný obvod, odpojení, předřazený chránič podle výrobce, hlídač, rozsah zkoušek', /samostatným obvodem/.test(dc) && /automatickým odpojením od zdroje/.test(dc) &&
      /předřazený proudový chránič[^.]*dokumentace výrobce/.test(dc) && /hlídačem izolačního stavu/.test(dc) && /Rozsah zkoušek je uveden u karty stanice/.test(dc) && !HOTOVE.test(dc), dc);
    await p.evaluate(() => { document.getElementById('f_popis').value = 'Můj vlastní text'; }); await zal(p); await karta(p, { druh: 'AC', reseni: '1' });
    ok('přepsaný text zůstane', (await data(p)).popis === 'Můj vlastní text', (await data(p)).popis);
    ok('AC řešení 1: doplňková ochrana chráničem', /doplňkovou ochranou proudovým chráničem/.test(await popis(p)));
    await zal(p); await karta(p, { reseni: '5' }); const p5 = await popis(p);
    ok('AC řešení 5: bez chrániče natvrdo', !/doplňkovou ochranou|30 mA/.test(p5) && /elektrické oddělení, SELV/.test(p5), p5);
    await zal(p); await p.click('[data-action="nstPridat"]'); await karta(p, { druh: 'DC' }, 1);
    ok('rozhoduje první karta', !/výstupem DC/.test(await popis(p)));
    const nab = await p.evaluate(() => { otevritTypickeTexty('f_popis'); const t = Array.from(document.querySelectorAll('#typy-textu-list > div > div:first-child')).map(e => e.textContent); zavritTypickeTexty(); return t; });
    ok('knihovna: „Nabíjecí stanice AC“ a „Nabíjecí stanice DC“', nab.join('|') === 'Nabíjecí stanice AC|Nabíjecí stanice DC', nab);
    await nova(p, 'dum');
    ok('dům má svůj text', /rodinného domu/.test(await popis(p)));
  });

  await oddil('normy, závady, lhůta', async () => {
    await nova(p, 'nabijeni');
    const D = await data(p);
    ok('normy 722 a 61851-1 předvybrané, správný název', /33 2000-7-722/.test(D.normy) && /61851-1 ed\.3 — Systém nabíjení elektrických vozidel vodivým propojením/.test(D.normy), D.normy);
    const n = await p.evaluate(() => [].concat(...Object.values(NORMY.elektro).map(x => Array.isArray(x) ? x : x.items || x.normy || [])).find(x => x.id === 'csn61851') || JSON.stringify(NORMY.elektro).match(/\{"id":"csn61851"[^}]*\}/)[0]);
    ok('61851-1 platí od 06/2020', /06\/2020/.test(JSON.stringify(n)), n);
    ok('starý název nikde', !(await p.evaluate(() => document.documentElement.innerHTML.includes('vodivým připojením'))));
    const L = await p.evaluate(() => { openModalRevize(); const x = [m_typ_obj.value, !!m_typ_obj.querySelector('[value=vyrobce]')]; potvrditRevize(); return x.concat(gv('f_lhuta'), gv('f_pristi').slice(0, 4), String(new Date().getFullYear() + 4)); });
    ok('lhůta 4 roky a volba podle výrobce', L[0] === '4' && L[1] && L[3] === L[4], L);
    await nova(p, 'dum');
    ok('u domu volba podle výrobce není', await p.evaluate(() => { openModalRevize(); const r = !m_typ_obj.querySelector('[value=vyrobce]'); closeModal('modal-revize'); return r; }));
  });

  await oddil('PDF a měřicí list', async () => {
    const pdf = async D => { await p.evaluate(D => { nacistData(D); generujPDF(); }, D); await p.waitForTimeout(500);
      return p.evaluate(() => ({ t: document.getElementById('pdf-pages').innerText, mm: Array.from(document.querySelectorAll('#pdf-pages .a4')).map(e => [e.classList.contains('a4-landscape') ? 210 : 297, e.getBoundingClientRect().height / 96 * 25.4]),
        siroke: Array.from(document.querySelectorAll('.nst-pdf td,.nst-pdf th')).filter(e => e.scrollWidth > e.clientWidth + 1).length })); };
    const vejde = r => r.mm.every(x => x[1] <= x[0] + 1) && !r.siroke;
    const P = await pdf(D1.data);
    ok('PDF AC: údaje, provedení i zkoušky', ['Nabíjecí stanice EV: WB1', 'A-000123', 'Vyhrazený obvod', 'Přerušený PE', '62 ms', '5,1 mA DC'].every(x => P.t.includes(x)) && !/Neposuzováno/.test(P.t));
    ok('PDF AC se vejde', vejde(P), P.mm);
    const Z = JSON.parse(JSON.stringify(D1.data));   // zátěž: 4 stanice, 40 obvodů, dlouhá poznámka
    const m0 = Z.rozvadece[0].mereni[0]; for (let i = 0; i < 40; i++) Z.rozvadece[0].mereni.push(Object.assign({}, m0, { nstUid: undefined, c: String(i + 2), n: 'Zásuvky ' + i }));
    for (let i = 0; i < 3; i++) Z.nabijeci_stanice.push(Object.assign({}, Z.nabijeci_stanice[0], { uid: 'x' + i, ozn: 'WB' + (i + 2), pozn: 'Vymyšlená dlouhá poznámka o stavu stanice. '.repeat(60) }));
    const R = await pdf(Z); ok('PDF se 4 stanicemi, 41 obvody a dlouhou poznámkou nepřeteče', vejde(R) && ['WB1', 'WB2', 'WB3', 'WB4'].every(x => R.t.includes('Nabíjecí stanice EV: ' + x)), R.mm);
    const DC = JSON.parse(JSON.stringify(D1.data)); DC.nabijeci_stanice = [{ uid: 'dc', ozn: 'DC1', druh: 'DC', prip: 'ccs', dcRcd: 'ne', dok: 'Příručka, vyd. 2', dcHlidac: 'v', dcNouz: 'nema', zA: 'v', acI: '22' }];
    const X = await pdf(DC); ok('PDF DC: hlídač ano, AC zkoušky ne', /Hlídač izolačního stavu/.test(X.t) && !/Stav A|AC – vypínací/.test(X.t) && vejde(X));
    await p.evaluate(D => { nacistData(D); showScreen('form'); terenOtevrit(); terenVytvorit(); }, D1.data); await p.waitForTimeout(400);
    const T = await p.evaluate(() => ({ t: document.getElementById('teren-pdf-pages').innerText, mm: Array.from(document.querySelectorAll('#teren-pdf-pages .a4')).map(e => [e.classList.contains('a4-landscape') ? 210 : 297, e.getBoundingClientRect().height / 96 * 25.4]),
      x: terenExcelListy(getData(), window.__terenVyber).map(l => l.nazev) }));
    ok('měřicí list se stanicí se vejde', /WB1/.test(T.t) && /Přerušený PE/.test(T.t) && T.mm.every(x => x[1] <= x[0] + 1), T.mm);
    ok('sešit měřicího listu má list stanice', T.x.some(x => /WB1/.test(x)), T.x);
  });

  await oddil('zámek, Navázat, Kopírovat, jiné typy', async () => {
    await p.evaluate(z => { archiv.length = 0; archiv.push(z); STORE.archiv = archiv; }, D1);
    await p.evaluate(() => { otevritZpravu(0); setFormReadOnly(true); }); await zal(p);
    ok('dokončená zpráva: karta jen pro čtení', await p.evaluate(() => Array.from(document.querySelectorAll('.nst-karta [data-nst]')).every(e => e.disabled || e.readOnly) && Array.from(document.querySelectorAll('.nst-karta button')).every(e => !e.offsetHeight)));
    const cisto = s => !['acI', 'dc6', 'pVyhr', 'zA', 'zPeT', 'zkCim'].some(k => s[k]);
    const jde = async (n, vc) => {
      const D = await data(p), s = D.nabijeci_stanice[0], o = D.rozvadece[0].mereni[0];
      ok(n + ': údaje a vazba zůstanou, výsledky prázdné', D.podtyp === 'nabijeni' && s.vyr === UDAJE.vyr && s.reseni === '2' && cisto(s) && o.nstUid === s.obvod && !!s.vc === vc && !o.zsm, s);
      ok(n + ': kopie v tisku patří nové zprávě a nemá cizí výsledky', D.tisk.nst.z === await p.evaluate(() => window.__openZpravaUid) && D.tisk.nst.z !== D1.uid && cisto(D.tisk.nst.st[0]));
    };
    await p.evaluate(() => navazatZpravu(0)); await p.waitForTimeout(400); await jde('Navázat', true);
    await p.evaluate(u => formArchivKopirovat(u), D1.uid); await p.waitForTimeout(500); await jde('Kopírovat zprávu', false);
    ok('původní zpráva v archivu beze změny', await p.evaluate(z => { const e = archiv.find(x => x.uid === z.uid); return JSON.stringify(e.data) === JSON.stringify(z.data); }, D1));
    for (const t of ['lps', 'stroje', 'spotrebice', 'elektro']) {
      await p.evaluate(t => { otevritZpravu(archiv.findIndex(z => z.uid === window.__puv)); }, t).catch(() => {});
      await p.evaluate(([D, t]) => { nacistData(D); aktPodtyp = 'dum'; novaZprava(t); }, [D1.data, t]);
      const D = await data(p); ok('po zprávě se stanicí je nová „' + t + '“ bez stanic i bez kopie', !('nabijeci_stanice' in D) && !(D.tisk || {}).nst && !(await p.evaluate(() => document.querySelector('.nst-karta'))), D.tisk);
    }
  });

  // ── Kopie karet v nastavení tisku ──
  await oddil('kopie ve výchozím nastavení tisku', async () => {
    await p.evaluate(z => { archiv.length = 0; archiv.push(z); STORE.archiv = archiv; STORE.tisk = {}; }, D1);
    ok('uložená zpráva kopii nese', D1.data.tisk.nst.st.length === 1 && D1.data.tisk.nst.z === D1.uid);
    await p.evaluate(() => { otevritZpravu(0); setFormReadOnly(false); generujPDF(); }); await p.waitForTimeout(300);
    ok('v nastavení tisku otevřené zprávy kopie není', await p.evaluate(() => !('nst' in window.__tiskZpravy) && !('nst' in tiskNastaveni()) && !('nst' in tiskNastaveni(getData()))));
    await p.evaluate(() => { tiskBarva({ getAttribute: () => '#eef3f8' }); tiskUlozitVychozi(); }); await p.waitForTimeout(300);
    ok('„Uložit jako výchozí“: barva ano, kopie ne', await p.evaluate(() => STORE.tisk.pozadiTisku === '#eef3f8' && !('nst' in STORE.tisk)));
    ok('a zpráva o kopii nepřijde', !!(await data(p)).tisk.nst);
    await p.evaluate(() => tiskZpetVychozi()); await p.waitForTimeout(200); ok('ani po „Zpět na výchozí“', !!(await data(p)).tisk.nst);
    // výchozí nastavení uložené ve v9.181 kopii obsahuje — v nové verzi se uklidí
    await q.evaluate(z => { archiv.length = 0; archiv.push(z); STORE.archiv = archiv; otevritZpravu(0); generujPDF(); tiskUlozitVychozi(); }, D1);
    ok('(v9.181 kopii do výchozího opravdu uloží)', await q.evaluate(() => !!STORE.tisk.nst));
    const st = await q.evaluate(() => STORE.tisk);
    await p.evaluate(async t => { STORE.tisk = t; window.__formDirty = false; showScreen('home'); await saveStore(); }, st);
    ok('nové uložení výchozího ji zahodí', await p.evaluate(() => !('nst' in tiskNastaveni())));
    await p.reload(); await p.waitForTimeout(900);
    ok('po startu ve výchozím nastavení není', await p.evaluate(() => !('nst' in (STORE.tisk || {})) && STORE.tisk.mistoTucne !== undefined));
    await nova(p, 'dum'); ok('nová zpráva s takovým výchozím je čistá', !(await data(p)).tisk.nst);
    await p.evaluate(() => { STORE.tisk = {}; saveStore(); });
  });

  await oddil('v9.181 a zpět', async () => {
    const stara = (akce, a) => q.evaluate(async ([z, akce, a]) => {
      archiv.length = 0; archiv.push(JSON.parse(JSON.stringify(z))); STORE.archiv = archiv; STORE.tisk = {}; otevritZpravu(0); setFormReadOnly(false);
      if (akce === 'ulozit') saveToArchiv();
      if (akce === 'cislo') { f_ev_cislo.value = 'RE-JINE-9'; saveToArchiv(); }
      if (akce === 'navazat') navazatZpravu(0);
      if (akce === 'kopie') formArchivKopirovat(z.uid);
      // bez {NNNN} v šabloně zůstane číslo a potvrzený dotaz přepíše původní záznam (stejné uid)
      if (akce === 'stejne') { const o = cisloDalsi; cisloDalsi = () => null; f_ev_cislo.value = z.ev_cislo; navazatZpravu(0); cisloDalsi = o; }
      await new Promise(r => setTimeout(r, 400));
      const e = archiv.find(x => x.uid === window.__openZpravaUid); return JSON.parse(JSON.stringify(e));
    }, [D1, akce, a]);
    const otevri = z => p.evaluate(async z => {
      archiv.length = 0; archiv.push(z); STORE.archiv = archiv; const pred = JSON.stringify(archiv[0].data); const hay = archivHay(archiv[0]);
      otevritZpravu(0); await new Promise(r => setTimeout(r, 300)); const D = JSON.parse(JSON.stringify(getData())); delete D.timestamp;
      return { D, nezm: pred === JSON.stringify(archiv[0].data), hay };
    }, z);
    const s = await stara('ulozit'); ok('v9.181 karty zahodí, kopie v tisku přežije', !s.data.nabijeci_stanice && !!s.data.tisk.nst);
    let r = await otevri(s); const a = JSON.parse(JSON.stringify(D1.data)); delete a.timestamp;
    const dif = Object.keys(Object.assign({}, a, r.D)).filter(k => k !== 'spotrebice' && JSON.stringify(a[k]) !== JSON.stringify(r.D[k]));
    ok('po návratu z v9.181 je zpráva celá zpátky', !dif.length, dif.map(k => [k, a[k], r.D[k]]));
    ok('samotné otevření uložená data nezmění, hledání stanici najde', r.nezm && /wall 11/.test(r.hay));
    r = await otevri(await stara('cislo')); ok('přečíslování ve v9.181 karty nezahodí', r.D.nabijeci_stanice && r.D.nabijeci_stanice[0].acI === '22');
    for (const k of ['navazat', 'kopie', 'stejne']) {
      const z = await stara(k); r = await otevri(z);
      ok('v9.181 ' + { navazat: 'Navázat', kopie: 'Kopírovat', stejne: 'Navázat se stejným číslem' }[k] + ': cizí karty se do jiné zprávy nevrátí', (k === 'stejne' || z.uid !== D1.uid) && !!z.data.tisk.nst && !r.D.nabijeci_stanice && !r.D.tisk.nst && !/wall 11/.test(r.hay), r.D.nabijeci_stanice);
    }
    r = await p.evaluate(async D => { nacistData(D); const x = getData().nabijeci_stanice; return x && x[0].acI; }, s.data);
    ok('zpráva ze souboru (bez uid) karty dostane podle čísla a data', r === '22', r);
    const N = await p.evaluate(async z => { archiv.length = 0; archiv.push(z); STORE.archiv = archiv; navazatZpravu(0); await new Promise(r => setTimeout(r, 300)); const D = getData(); return [D.nabijeci_stanice && D.nabijeci_stanice[0].vyr, D.nabijeci_stanice && D.nabijeci_stanice[0].acI]; }, s);
    ok('Navázat na zprávu uloženou ve v9.181: stanice ano, výsledky ne', N[0] === UDAJE.vyr && !N[1], N);
  });

  await oddil('telefon 320 px', async () => {
    const t = await stranka(PORT, { viewport: { width: 320, height: 720 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await nova(t, 'nabijeni');
    for (const [n, o] of [['AC řešení 2', { reseni: '2', kde: 'venku', pristup: 'verejny' }], ['AC řešení 4', { reseni: '4', rTyp: 'AC' }], ['DC', { druh: 'DC', dcRcd: 'ano' }]]) {
      await karta(t, o);
      const r = await t.evaluate(() => [document.documentElement.scrollWidth, Array.from(document.querySelectorAll('.nst-karta *')).filter(e => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth).length,
        Array.from(document.querySelectorAll('.nst-karta input,.nst-karta select,.nst-karta button')).filter(e => e.offsetHeight && (e.offsetHeight < 40 || (e.tagName !== 'BUTTON' && parseFloat(getComputedStyle(e).fontSize) < 16))).length]);
      ok('320 px ' + n + ': bez posunu, prvky od 40 px, písmo od 16 px', r[0] <= 320 && !r[1] && !r[2], r);
    }
  });

  await oddil('zprávy bez stanice', async () => {
    const f = ([t, stare]) => { let n = 0; const mr = Math.random; Math.random = () => ((n = (n * 16807 + 11) % 2147483647) / 2147483647);
      aktPodtyp = t; novaZprava('elektro'); (0, eval)(stare); f_ev_cislo.value = 'X-' + t; f_misto.value = 'M'; const i = document.querySelectorAll('#rozvadece-container tbody tr')[0].querySelectorAll('input'); i[1].value = 'Zásuvky'; i[4].value = '16';
      const D = JSON.parse(JSON.stringify(getData())); delete D.timestamp; D.rozvadece.forEach(r => delete r.uid); generujPDF(); Math.random = mr; return { D: JSON.stringify(D), pdf: document.getElementById('pdf-pages').innerHTML }; };
    for (const x of [p, q]) await x.evaluate(() => { archiv.length = 0; STORE.archiv = archiv; STORE.tisk = {}; });
    for (const t of ['dum', 'byt', 'prumysl', 'spolecne']) {
      const A = await p.evaluate(f, [t, require('./predvyplneno').STARE_VYSLEDKY]), B = await q.evaluate(f, [t, '']);
      A.pdf = bezSeznamuZkousek(A.pdf); B.pdf = bezSeznamuZkousek(B.pdf);   // v9.185: seznam zkoušek v kapitole 1 podle výsledků
      ok(t + ': data i PDF jako ve v9.181 (mimo seznam zkoušek v kapitole 1)', A.D === B.D && A.pdf === B.pdf, [A.D === B.D, A.pdf === B.pdf]);
    }
  });

  ok('bez chyb stránky', !chyby.length, chyby.slice(0, 3));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('CRASH:', e.message); process.exit(2); });
