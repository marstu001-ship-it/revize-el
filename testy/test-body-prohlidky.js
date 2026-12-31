// Body prohlídky (v9.184, prefix pbo): přepínač do PDF, příloha, list do terénu, Navázat a Kopírovat. Vše vymyšlené.
const { chromium } = require('./pw');
const { bezSeznamuZkousek } = require('./predvyplneno');
const PORT = process.env.PORT || 8901, STARY = 8924;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 900)));
const pripoj = async (b, port, o) => {
  const p = await (await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 } }, o))).newPage(); p.setDefaultTimeout(20000); p.chyby = []; p.dialogy = [];
  p.on('pageerror', e => p.chyby.push(e.message)); p.on('dialog', d => { p.dialogy.push(d.message()); d.accept(); });
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await p.evaluate(() => __ulzStart);
  await p.evaluate(() => {
    window.pauza = t => new Promise(r => setTimeout(r, t || 40));
    window.nova = async pt => { aktPodtyp = pt || 'dum'; novaZprava('elektro'); showScreen('form'); document.getElementById('f_misto').value = 'Vymyšlený dům'; document.getElementById('f_ev_cislo').value = 'T-' + Math.random(); await pauza(); };
    window.pdf = () => new Promise(r => { window.__pdfHotovoCb = () => r(document.getElementById('pdf-pages')); generujPDF(); });
    window.zas = (...a) => a.forEach(i => { document.getElementById(i).checked = true; });
    window.klic = () => JSON.parse(JSON.stringify(getData())).prohlidka_pdf;
    window.karta = () => switchTab('checklist', document.querySelector('#tab-bar-el [data-tab="checklist"]'));
  });
  return p;
};
(async () => {
  const b = await chromium.launch(), p = await pripoj(b, PORT);
  let q = await p.evaluate(async () => { const o = []; for (const t of ['dum', 'byt', 'prumysl', 'spolecne', 'nabijeni']) { await nova(t); o.push(document.querySelector('#tab-bar-el [data-tab="checklist"]').style.display + '/' + pboMa()); } await nova('dum'); karta(); return o.concat(document.getElementById('tab-checklist').innerText.includes('Pomůcka pro prohlídku. Do PDF se body přidají, jen když to níže zapnete.'), document.getElementById('f_prohlidka_pdf').checked, klic() === undefined); });
  ok('karta u domu, bytu, průmyslu a společných prostor, u nabíječky skrytá; přepínač vypnutý, klíč v datech není', q.join() === '/true,/true,/true,/true,none/false,true,false,true', q);
  // vypnuto = PDF stejné jako ve v9.183 (i se zaškrtnutými body)
  const st = await pripoj(b, STARY);
  const D = await st.evaluate(async () => { await nova('dum'); zas('chk-0-0', 'chk-3-1'); return JSON.parse(JSON.stringify(getData())); });
  const otevri = pg => pg.evaluate(async D => { nacistData(D); return (await pdf()).innerHTML; }, D);
  const h1 = await otevri(st), h2 = await otevri(p); ok('vypnuto: PDF znak po znaku jako ve v9.183 (mimo seznam zkoušek v kapitole 1, v9.185)', bezSeznamuZkousek(h1) === bezSeznamuZkousek(h2) && h1.length > 1000, [h1.length, h2.length]);
  // zapnuto
  q = await p.evaluate(async () => {
    await nova('dum'); const bez = (await pdf()).querySelectorAll('.a4').length; showScreen('form'); karta();
    document.getElementById('f_prohlidka_pdf').click(); const k1 = klic(), kz = kontrolaZpravy().filter(x => x.id === 'body-prohlidky').map(x => x.u).join(), P0 = (await pdf()).querySelectorAll('.a4').length;
    zas('chk-0-1', 'chk-3-0'); const P = await pdf(), s = [...P.querySelectorAll('.a4')], posl = s[s.length - 1];
    const o = { bez, P0, k1, kz, stran: s.length, text: posl.textContent, body: [...posl.querySelectorAll('.pbo-bod')].map(x => x.textContent.replace(/^✓\s*/, '')), cisla: s.map(x => x.querySelectorAll('.a4-header .a4-hbox')[1].textContent), poc: P.querySelector('[data-pocet-listu]').textContent, kz2: kontrolaZpravy().filter(x => x.id === 'body-prohlidky').length, tisk: JSON.stringify([STORE.tisk, getData().tisk]) };
    o.cl = [CL[0].items[1], CL[3].items[0]]; o.jiny = CL[1].s; saveToArchiv(); o.arch = archiv[0].data.prohlidka_pdf;
    const u = __openZpravaUid; await nova('dum'); o.dalsi = klic(); otevritZpravu(archiv.findIndex(z => z.uid === u)); await pauza(); o.zpet = klic(); document.getElementById('f_prohlidka_pdf').click(); o.vyp = 'prohlidka_pdf' in JSON.parse(JSON.stringify(getData())); return o;
  });
  ok('zapnuto bez zaškrtnutého bodu: příloha se netiskne a kontrola upozorní', q.P0 === q.bez && q.kz === 'upoz' && q.k1 === true, q);
  ok('zapnuto: příloha na konci jen se zaškrtnutými body pod nadpisy, prázdné skupiny chybí', q.stran === q.bez + 1 && /Příloha – body prohlídky/.test(q.text) && q.body.join('|') === q.cl.join('|') && !q.text.includes(q.jiny) && !q.kz2, q.body);
  ok('číslování stran a Počet listů sedí', q.cisla.every((x, i) => +x.split('/')[0] === i + 1 && +x.split('/')[1] === q.stran) && +q.poc === q.stran, [q.cisla, q.poc]);
  ok('platí pro jednu zprávu, do nastavení tisku se nedostane, vypnutím klíč zmizí', q.arch === true && q.dalsi === undefined && q.zpet === true && !q.vyp && !/prohlidka/.test(q.tisk), q);
  // všechny body: stránkování, nadpis nikdy sám dole
  q = await p.evaluate(async () => {
    await nova('dum'); document.querySelectorAll('#checklist-container input').forEach(x => { x.checked = true; }); document.getElementById('f_prohlidka_pdf').checked = true;
    const zkus = async () => { const s = [...(await pdf()).querySelectorAll('.a4')].filter(x => x.querySelector('.pbo-bod')); return { n: s.length, body: s.reduce((a, x) => a + x.querySelectorAll('.pbo-bod').length, 0), sam: s.filter(x => x.querySelector('.a4-content').lastElementChild.className === 'pbo-nadpis').length, vys: s.filter(x => x.getBoundingClientRect().height > 297 * 96 / 25.4 + 2).length }; };
    const a = await zkus(), puv = CL.map(x => x.items.slice()), sam = [];
    for (let n = 1; n < 16; n++) { CL[0].items = puv[0].concat(Array(n).fill('Zkušební bod navíc')); renderChecklist(); document.querySelectorAll('#checklist-container input').forEach(x => { x.checked = true; }); const r = await zkus(); if (r.sam || r.vys) sam.push(n); a.max = Math.max(a.max || 0, r.n); }
    CL.forEach((x, i) => { x.items = puv[i]; }); renderChecklist(); a.vse = CL.reduce((s, x) => s + x.items.length, 0); a.chyby = sam; return a;
  });
  ok('všechny body: žádný nechybí, nadpis nezůstane sám dole, stránka nepřeteče', q.body === q.vse && !q.sam && !q.vys && !q.chyby.length && q.max > 1, q);
  // ── list do terénu ──
  await p.evaluate(async () => { await nova('dum'); zas('chk-0-0'); karta(); });
  await p.locator('[data-action="pboTisk"]').click();
  q = await p.evaluate(() => [document.getElementById('modal-teren').classList.contains('open'), document.getElementById('teren-body').checked, document.querySelectorAll('.teren-ch:checked').length, document.querySelectorAll('.teren-ch').length]);
  ok('Vytisknout do terénu: otevře stávající okno a předvybere jen body', q.join() === 'true,true,0,1', q);
  await p.locator('[data-action="terenVytvorit"]').click();
  const list = () => p.evaluate(() => { const s = [...document.querySelectorAll('#teren-pdf-pages .a4')]; return { n: s.length, land: s.filter(x => x.classList.contains('a4-landscape')).length, body: document.querySelectorAll('#teren-pdf-pages [data-pbo-bod]').length, okna: document.querySelectorAll('#teren-pdf-pages [data-pbo-bod] span').length, vse: CL.reduce((a, x) => a + x.items.length, 0), prvni: (document.querySelector('#teren-pdf-pages [data-pbo-bod]') || {}).textContent, hl: [...document.querySelectorAll('.pbo-tab')].map(t => t.querySelector('thead').textContent), posl: [...document.querySelectorAll('.pbo-tab')].filter(t => t.tBodies[0].lastElementChild.hasAttribute('data-pbo-nadpis')).length, vys: s.filter(x => x.getBoundingClientRect().height > (x.classList.contains('a4-landscape') ? 210 : 297) * 96 / 25.4 + 2).length, info: document.getElementById('teren-pdf-info').textContent, t: s.map(x => x.textContent).join() }; });
  q = await list();
  ok('list jen s body: na výšku, všechny body prázdné se třemi políčky, sloupec Poznámka, nic nepřeteče', q.land === 0 && q.body === q.vse && q.okna === q.vse * 3 && !/✓|☑/.test(q.t) && q.hl.every(x => x === 'Prohlídka — bodv pořádkuzávadanetýká sePoznámka') && !q.posl && !q.vys && /body prohlídky/.test(q.info), q);
  q = await p.evaluate(() => { terenOtevrit(); const a = [document.getElementById('teren-body').checked, document.querySelectorAll('.teren-ch:checked').length]; terenZavrit(); showScreen('form'); terenOtevrit(); return a.concat(document.getElementById('teren-body').checked, document.querySelectorAll('.teren-ch:checked').length, 'body' in (STORE.teren || {})); });
  ok('Změnit výběr drží body, běžné otevření je má vypnuté a rozváděče vybrané; volba se nepamatuje', q.join() === 'true,0,false,1,false', q);
  await p.evaluate(() => { document.getElementById('teren-body').checked = true; terenVytvorit(); }); q = await list();
  ok('rozváděč i body: rozváděč na šířku, body na výšku', q.land >= 1 && q.n > q.land && q.body === q.vse && !q.vys && /1 rozváděč \+ body prohlídky/.test(q.info), q);
  const listy = await p.evaluate(() => terenExcelListy(getData(), __terenVyber).map((x, i) => i ? x.nazev + ':' + (x.radky.length - 7 - CL.length - CL.reduce((a, y) => a + y.items.length, 0)) : x.nazev)); ok('Excel: přibyl list Body prohlídky se všemi body', listy.length === 2 && listy[1] === 'Body prohlídky:0', listy);
  q = await p.evaluate(async () => { await nova('dum'); document.getElementById('rozvadece-container').innerHTML = ''; terenOtevrit({ body: true }); const a = document.getElementById('modal-teren').classList.contains('open'); terenVytvorit(); return [a, document.querySelectorAll('#teren-pdf-pages [data-pbo-bod]').length === CL.reduce((a, x) => a + x.items.length, 0)]; });
  ok('zpráva bez rozváděče: body jdou vytisknout samostatně', q.join() === 'true,true' && !p.dialogy.length, [q, p.dialogy]);
  q = await p.evaluate(async () => { const o = []; await nova('nabijeni'); terenOtevrit(); o.push(document.getElementById('pbo-teren-wrap').style.display); terenZavrit(); aktPodtyp = 'stroje'; novaZprava('stroje'); terenOtevrit(); o.push(document.getElementById('pbo-teren-wrap').style.display); terenZavrit(); return o; });
  ok('nabíječka a stroje volbu Body prohlídky nemají', q.join() === 'none,none', q);
  // Navázat / Kopírovat
  q = await p.evaluate(async () => {
    const o = []; await nova('dum'); zas('chk-0-0', 'chk-1-1', 'f_prohlidka_pdf'); saveToArchiv(); const u = __openZpravaUid;
    navazatZpravu(archiv.findIndex(z => z.uid === u)); await pauza(); let D = JSON.parse(JSON.stringify(getData())); o.push(D.prohlidka_checks.length, D.prohlidka_pdf);
    formArchivKopirovat(u, archiv.findIndex(z => z.uid === u)); await pauza(); D = JSON.parse(JSON.stringify(getData())); o.push(D.prohlidka_checks.length, 'prohlidka_pdf' in D, archiv.find(z => z.uid === u).data.prohlidka_checks.length); return o;
  });
  ok('Navázat: body prázdné, přepínač zůstal; Kopírovat: body prázdné, přepínač pryč; původní beze změny', q.join() === '0,true,0,false,2', q);
  // Klávesnice + dokončená
  await p.evaluate(async () => { await nova('dum'); karta(); document.getElementById('f_prohlidka_pdf').focus(); });
  await p.keyboard.press('Space'); await p.keyboard.press('Enter'); const f1 = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Space'); await p.keyboard.press('ArrowDown'); const f2 = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Shift+Enter');
  q = await p.evaluate(() => [document.activeElement.id, collectCheckboxIds('chk-').join(), document.getElementById('f_prohlidka_pdf').checked]);
  ok('klávesnice: mezerník zaškrtne, Enter a šipky chodí a nic nemění', f1 === 'chk-0-0' && f2 === 'chk-0-1' && q.join() === 'chk-0-0,chk-0-0,true', [f1, f2, q]);
  await p.evaluate(() => { setFormReadOnly(true); document.getElementById('chk-0-1').focus(); }); await p.keyboard.press('Space'); q = await p.evaluate(() => [collectCheckboxIds('chk-').join(), document.querySelector('[data-action="pboTisk"]').offsetHeight > 0]);
  ok('dokončená zpráva: zaškrtnout nejde, vytisknout do terénu ano', q.join() === 'chk-0-0,true', q);
  ok('žádná chyba v konzoli', !p.chyby.length, p.chyby);
  const m = await pripoj(b, PORT, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  q = await m.evaluate(async () => { await nova('dum'); karta(); await pauza(); const s = document.documentElement.scrollWidth, h = document.querySelector('[data-action="pboTisk"]').getBoundingClientRect().height, l = document.querySelector('.pbo-prep').getBoundingClientRect().height; terenOtevrit({ body: true }); return [s, h >= 44, l >= 44, document.documentElement.scrollWidth]; });
  ok('telefon 390 px: bez posunu do strany, prvky aspoň 44 px', q[0] <= 390 && q[1] && q[2] && q[3] <= 390, q);
  await b.close();
  console.log(res.join('\n')); process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('❌ SELHALO ' + e.stack); process.exit(1); });
