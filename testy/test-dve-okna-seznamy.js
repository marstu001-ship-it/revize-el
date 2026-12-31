// Seznamy upravované ze dvou oken (v9.183): přístroje, vlastní normy, technici a přívlastky plánu. Řádek se pozná podle
// totožnosti, ne podle pořadí. A okno vlastních norem v otevřené zprávě nesmí změnit ruční zaškrtnutí norem.
// Čeká se na stav dat, ne na čas. Vše vymyšlené.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, LIMIT = +process.env.LIMIT || 60000;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 900)));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const N = [1, 2, 3, 4];

// Společné ovládání seznamů ve stránce: vypis řádků, pole textu, tlačítko smazání, přidání
const SEZNAMY = {
  přístroje: { otevri: () => { showScreen('nastaveni'); renderPristrojePreset(); }, box: '#pristroje-preset-list', radek: '.pristroj-row', pridej: () => addPristrojPreset(), cti: () => (STORE.pristroje || []).map(x => x.nazev) },
  technici: { otevri: () => planTechnici(), box: '#plan-technici-list', pridej: () => planTechnikPridat(), cti: () => (STORE.plan.technici || []).map(x => x.jmeno) },
  přívlastky: { otevri: () => planSpravaStitku(), box: '#plan-stitky-list', pridej: () => planStitekPridat(), cti: () => (STORE.plan.stitky || []).map(x => x.nazev) }
};

(async () => {
  const b = await chromium.launch(), chyby = [];
  const okno = async c => { const p = await c.newPage(); p.setDefaultTimeout(LIMIT); p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept()); await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await p.evaluate(() => __ulzStart); return p; };
  const kontext = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 900 } }); await c.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} window.confirm = () => true;
    window.__toasty = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) __toasty.push(n.textContent); }))).observe(document, { childList: true, subtree: true }); }); return c; };
  const az = (p, f, a) => p.waitForFunction(f, a, { polling: 20 }).then(() => true, () => false);
  const oddil = async (n, f) => { try { await f(); } catch (e) { ok(n + ': oddíl doběhl', false, e.message); } };
  const nasad = (p, uid) => p.evaluate(async ([N, uid]) => { const m = (x, i) => uid ? Object.assign({ [uid === 1 ? 'uid' : 'id']: 'k' + i }, x) : x;
    STORE.pristroje = N.map(i => m({ nazev: 'P' + i, vyrCislo: '' + i, kalibrace: '', platnost: '' }, i)); planData().technici = N.map(i => ({ id: 't' + i, jmeno: 'P' + i, barva: '#111111' })); STORE.plan.stitky = N.map(i => ({ id: 's' + i, nazev: 'P' + i, barva: '#111111' }));
    STORE.vlastniNormy = { elektro: N.map(i => ({ id: 'c' + i, t: 'P' + i, od: '' })) }; await saveStore(); }, [N, uid]);
  const c = await kontext(), A = await okno(c); await nasad(A, 0); const B = await okno(c);
  const cti = (p, s) => p.evaluate(s.cti);
  const obe = async (s, cekat) => { const f = `JSON.stringify([...(${s.cti})()].sort()) === ${JSON.stringify(JSON.stringify(cekat.slice().sort()))}`; const r = await Promise.all([az(A, f), az(B, f)]); return r[0] && r[1]; };
  // n-tý řádek seznamu: jeho textové pole a tlačítko smazání, tak jak je technik vidí
  const radky = (p, s) => p.locator(s.box + ' input[type="text"]').evaluateAll((l, r) => l.filter(e => !r || e === e.closest(r).querySelector('input')).map(e => e.value), s.radek || '');
  const napis = async (p, s, z, na) => { const l = p.locator(s.box + ' input[type="text"]'); const n = await l.count(); for (let i = 0; i < n; i++) if (await l.nth(i).inputValue() === z) { await l.nth(i).fill(na); await l.nth(i).blur(); return true; } return false; };
  const smaz = async (p, s, z) => p.evaluate(([box, z]) => { const e = Array.from(document.querySelectorAll(box + ' input[type="text"]')).find(x => x.value === z); if (!e) return false; let r = e.parentNode; while (r && !r.querySelector('button')) r = r.parentNode; r.querySelector('button:last-of-type').click(); return true; }, [s.box, z]);

  for (const [jm, s] of Object.entries(SEZNAMY)) await oddil(jm, async () => {
    const otisk = p => p.evaluate(() => JSON.stringify([STORE.pristroje, STORE.plan.technici, STORE.plan.stitky, STORE.vlastniNormy]));
    const o0 = await otisk(B); for (const p of [A, B]) await p.evaluate(s.otevri); ok(jm + ': otevření seznamu data nezmění', await otisk(B) === o0);
    // smazání v A, úprava dalšího řádku v B — pořadí se posunulo
    ok(jm + ': řádek k smazání je vidět', await smaz(A, s, 'P1')); await obe(s, ['P2', 'P3', 'P4']); await az(B, x => !Array.from(document.querySelectorAll(x + ' input[type="text"]')).some(e => e.value === 'P1'), s.box);
    ok(jm + ': druhé okno smazaný řádek přestane ukazovat', !(await radky(B, s)).includes('P1'), await radky(B, s));
    await napis(B, s, 'P3', 'P3 upraveno'); ok(jm + ': úprava po smazání jiného řádku patří správnému řádku', await obe(s, ['P2', 'P3 upraveno', 'P4']), [await cti(A, s), await cti(B, s)]);
    // souběžné přidání
    const prid = (p, n) => p.evaluate(([f, b, r, n]) => { (0, eval)('(' + f + ')')(); let l = Array.from(document.querySelectorAll(b + ' input[type="text"]')); if (r) l = l.filter(e => e === e.closest(r).querySelector('input'));
      const e = l[l.length - 1]; e.focus(); e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [String(s.pridej), s.box, s.radek || '', n]);
    await Promise.all([prid(A, 'NA'), prid(B, 'NB')]); ok(jm + ': souběžně přidané řádky zůstanou oba', await obe(s, ['P2', 'P3 upraveno', 'P4', 'NA', 'NB']), [await cti(A, s), await cti(B, s)]);
    // řádek smazaný druhým oknem, o kterém tohle okno ještě neví (starý výpis)
    await B.evaluate(b => { window.__stary = Array.from(document.querySelectorAll(b + ' input[type="text"]')).find(e => e.value === 'P4'); window.__toasty.length = 0; }, s.box);
    await smaz(A, s, 'P4'); await obe(s, ['P2', 'P3 upraveno', 'NA', 'NB']);
    await B.evaluate(b => { const box = document.querySelector(b), i = window.__stary; box.appendChild(i); i.value = 'duch'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, s.box);
    ok(jm + ': úprava zmizelého řádku nic nepřepíše a program to řekne', eq((await cti(B, s)).slice().sort(), ['NA', 'NB', 'P2', 'P3 upraveno']) && await B.evaluate(() => __toasty.some(t => /už v seznamu není/.test(t))), [await cti(B, s), await B.evaluate(() => __toasty)]);
    await Promise.all([A, B].map(p => p.evaluate(() => document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')))));
  });

  await oddil('normy', async () => {
    const s = { cti: () => STORE.vlastniNormy.elektro.map(x => x.t) };
    for (const p of [A, B]) await p.evaluate(() => { aktTyp = 'elektro'; aktPodtyp = 'dum'; novaZprava('elektro'); showScreen('form'); otevritNormyEditor(); });
    const napisN = (p, z, na) => napis(p, { box: '#normy-editor-list' }, z, na), smazN = (p, z) => p.evaluate(z => { const e = Array.from(document.querySelectorAll('.normy-editor-t')).find(x => x.value === z); e.parentNode.querySelector('[data-action="smazatVlastniNormu"]').click(); }, z);
    const uloz = p => p.click('#modal-normy-editor [data-action="ulozitVlastniNormy"]');
    await smazN(A, 'P1'); await napisN(A, 'P3', 'P3 A'); await uloz(A); await obe(s, ['P2', 'P3 A', 'P4']);
    await napisN(B, 'P2', 'P2 B'); await B.click('#modal-normy-editor [data-action="normyEditorPridat"]'); await B.locator('.normy-editor-t').last().fill('NOVÁ'); await uloz(B);
    ok('normy: dva otevřené editory – smazání, úpravy i přidání se sejdou', await obe(s, ['P2 B', 'P3 A', 'P4', 'NOVÁ']), [await cti(A, s), await cti(B, s)]);
    for (const p of [A, B]) await p.evaluate(() => otevritNormyEditor()); await smazN(A, 'P4'); await uloz(A); await obe(s, ['P2 B', 'P3 A', 'NOVÁ']); await B.evaluate(() => { __toasty.length = 0; }); await napisN(B, 'P4', 'duch'); await uloz(B);
    ok('normy: úprava normy smazané v druhém okně nic nepřepíše a program to řekne', eq((await cti(B, s)).slice().sort(), ['NOVÁ', 'P2 B', 'P3 A']) && await B.evaluate(() => __toasty.some(t => /už v seznamu není/.test(t))), await cti(B, s));
  });

  // ── Okno vlastních norem a ruční zaškrtnutí ──
  for (const [typ, pt] of [['elektro', 'dum'], ['elektro', 'nabijeni'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']]) await oddil('zaškrtnutí ' + typ + ' ' + pt, async () => {
    const jm = 'okno norem, ' + typ + (typ === 'elektro' ? ' ' + pt : ''), stav = () => A.evaluate(() => { const o = {}; document.querySelectorAll('#normy-obsah input[id^="n-"]').forEach(e => { o[e.id] = e.checked; }); return o; });
    await A.evaluate(async ([typ, pt]) => { STORE.vlastniNormy = STORE.vlastniNormy || {}; STORE.vlastniNormy[typ] = [{ id: 'v1', t: 'Vlastní 1', od: '' }, { id: 'v2', t: 'Vlastní 2', od: '' }, { id: 'v3', t: 'Vlastní 3', od: '' }]; aktPodtyp = pt; novaZprava(typ); showScreen('form');
      document.querySelectorAll('#normy-obsah input[id^="n-"]').forEach(e => { if (!/csn341390/.test(e.id)) e.checked = !e.checked; }); document.getElementById('n-v3').checked = false; }, [typ, pt]);
    const pred = await stav(), n0 = await A.evaluate(() => getData().normy);
    const otevri = () => A.evaluate(() => { window.__formDirty = false; otevritNormyEditor(); }), uloz = () => A.click('#modal-normy-editor [data-action="ulozitVlastniNormy"]');
    await otevri(); await uloz(); ok(jm + ': uložení beze změny nechá všechno zaškrtnutí', eq(await stav(), pred) && await A.evaluate(() => getData().normy) === n0 && !(await A.evaluate(() => window.__formDirty)), Object.keys(pred).filter(k => pred[k] !== undefined).length);
    await otevri(); await A.evaluate(() => { const e = Array.from(document.querySelectorAll('.normy-editor-t')).find(x => x.value === 'Vlastní 1'); e.parentNode.querySelector('[data-action="smazatVlastniNormu"]').click(); });
    await A.click('#modal-normy-editor [data-action="normyEditorPridat"]'); await A.locator('.normy-editor-t').last().fill('Přidaná norma'); await uloz();
    const po = await stav(), nova = Object.keys(po).filter(k => !(k in pred)), ost = Object.assign({}, pred); delete ost['n-v1']; const zb = Object.assign({}, po); nova.forEach(k => delete zb[k]);
    ok(jm + ': nová nezaškrtnutá, smazaná zmizí, ostatní beze změny', eq(zb, ost) && nova.length === 1 && po[nova[0]] === false && pred['n-v2'] === true && po['n-v2'] === true && po['n-v3'] === false, [zb, ost, nova]);
    ok(jm + ': smazaná zaškrtnutá norma zmizí i ze zprávy a zpráva se označí jako změněná', await A.evaluate(() => { const n = getData().normy; return !n.includes('Vlastní 1') && n.includes('Vlastní 2') && !n.includes('Přidaná norma') && window.__formDirty === true; }));
  });

  ok('bez chyb stránky', !chyby.length, chyby.slice(0, 3));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('CRASH:', e.message); process.exit(2); });
