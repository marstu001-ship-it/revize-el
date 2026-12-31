// Dvě a tři otevřená okna (v9.181): okno zavřené uprostřed ukládání, knihovna výrobců ve dvou oknech,
// okna a ZPĚT, která si pamatovala pořadí zprávy. Fáze ukládání zastavuje a pouští test, ne hodiny.
// Vše vymyšlené. Proti předchozímu vydání: PORT=8902 (co tam neselže, je označené „hlídá"). Část: JEN=<název>.
const PORT = process.env.PORT || 8901, { chromium } = require('./pw');
const O = 'http://127.0.0.1:' + PORT, LIMIT = +process.env.LIMIT || 180000, JEN = process.env.JEN;
let spatne = 0; const check = (n, ok, d) => { if (!ok) spatne++; console.log((ok ? '✅' : '❌') + ' ' + n + (d !== undefined && !ok ? ' — ' + JSON.stringify(d).slice(0, 600) : '')); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const INIT = () => {
  if (location.protocol === 'about:') return;
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
  window.alert = t => { __hlasky.push(String(t)); }; window.__hlasky = []; window.confirm = () => true;
  ['ULZ_CTENI', 'ULZ_ZAPIS', 'ULZ_OTEVRENI'].forEach(k => Object.defineProperty(window, k, { get: () => 1e9, set: () => {}, configurable: true }));
  window.__toasty = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) __toasty.push(n); }))).observe(document, { childList: true, subtree: true });
  window.__rekl = re => __toasty.some(t => re.test(t.textContent));
  window.__zpet = () => __toasty.map(t => Array.from(t.querySelectorAll('button')).find(b => /ZPĚT/.test(b.textContent))).filter(Boolean).pop();
  // kolikrát se zapsala a celá přečetla knihovna výrobců
  window.__knihZ = 0; window.__knihC = 0; const put = IDBObjectStore.prototype.put, get = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.put = function (v, k) { if (k === 'dok_rozvKnihovna') __knihZ++; return put.call(this, v, k); };
  IDBObjectStore.prototype.get = function (k) { if (k === 'dok_rozvKnihovna') __knihC++; return get.call(this, k); };
};
const N = [6, 5, 4, 3, 2, 1], cislo = i => 'RE-26-' + String(i).padStart(4, '0');
const zpr = i => ({ uid: 'z' + i, typ: 'elektro', podtyp: 'dum', ev_cislo: cislo(i), misto: '' + i, datum: '2026-01-10', stav: 'aktivni', pinned: false, data: { typ: 'elektro', podtyp: 'dum', ev_cislo: cislo(i), misto: '' + i, zahajeni: '2026-01-10' }, timestamp: '2026-01-10T08:00:00.000Z' });
const ZN = '2026-01-12T09:00:00.000Z';
function data(knih) {
  const st = { technik: { jmeno: 'Petr Vymyšlený' }, pristroje: [], snippety: [], aiConfig: {}, tisk: {}, tisk_migrace_kolonky: 1, auto_cislovani: true, archiv: N.map(zpr), odberatele: N.map(i => ({ id: 'o' + i, nazev: '' + i })), plan: { objekty: N.map(i => ({ id: 'p' + i, nazev: '' + i })) } };
  const dk = { dokumenty: N.map(i => ({ uid: 'd' + i, typ: 'pouvv', cislo: 'POUVV-000' + i, data: { cislo: 'POUVV-000' + i, stavba: '' + i, komise: [], skupiny: [] } })), vzory: [], vzorySkryte: [], osoby: [], rozvOblibene: [], rozvObjekty: [] };
  return { st, dk, knih: knih || 0 };
}
const seed = (p, d) => p.evaluate(([d, ZN]) => new Promise(r => {
  localStorage.setItem('revize_el_store', JSON.stringify(Object.assign({}, d.st, { _zapsano: ZN }))); localStorage.setItem('revize_el_dok', JSON.stringify(Object.assign({}, d.dk, { _zapsano: ZN })));
  const o = Object.assign({ store_zapsano: ZN, dok_zapsano: ZN }, d.st); Object.keys(d.dk).forEach(k => { o['dok_' + k] = d.dk[k]; });
  o.dok_rozvKnihovna = Array.from({ length: d.knih }, (_, i) => ({ id: 'k' + i, druh: 'pristroj', kat: 'FA', nazev: 'Jistič zkušební ' + i, vyrobce: 'Výrobce A', rada: 'R', typ: 'T' + i, poly: '1', In: 16, char: 'B', sirka: 1, pozn: 'zkušební položka | obj. č. ' + (400000 + i) + ' | vymyšlená', zdroj: 'import' }));
  const q = indexedDB.open('revize-el-db', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); Object.keys(o).forEach(k => t.objectStore('kv').put(o[k], k)); t.oncomplete = () => { q.result.close(); r(); }; };
}), [d, ZN]);
const az = (p, fn, a) => p.waitForFunction(fn, a, { polling: 20, timeout: LIMIT });
const azDb = async (p, fn) => { for (let i = 0; i < 2000; i++) { if (await p.evaluate(`idbGet('dok_rozvKnihovna').then(k => (${fn})(k || []))`)) return; await new Promise(r => setTimeout(r, 20)); } throw new Error('v databázi se nedočkal: ' + fn); };
const klid = p => p.evaluate(async () => { for (let a; ;) { a = [ULZ_STORE.slib, ULZ_DOK.slib]; await Promise.all(a); await new Promise(r => setTimeout(r, 30)); if (a[0] === ULZ_STORE.slib && a[1] === ULZ_DOK.slib) return; } });
let br;
async function okno(c, stara, pred) {
  const p = await c.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', x => x.accept().catch(() => {}));
  if (stara) await p.route('**/index.html', async r => { const x = await (await fetch('http://127.0.0.1:8902/index.html')).text(); r.fulfill({ contentType: 'text/html; charset=utf-8', body: x }); });
  if (pred) await p.addInitScript(pred);
  await p.goto(O + '/index.html'); await p.evaluate(() => __ulzStart); await klid(p); return p;
}
async function kontext(d) {
  const c = await br.newContext({ viewport: { width: 1366, height: 900 } }); c.setDefaultTimeout(LIMIT); c.setDefaultNavigationTimeout(LIMIT); await c.addInitScript(INIT);
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await c.route('**/seed.html', r => r.fulfill({ contentType: 'text/html', body: 's' }));
  const p = await c.newPage(); await p.goto(O + '/seed.html'); await seed(p, d); await p.close(); return c;
}
const hluche = p => p.evaluate(() => { __storeKanal.onmessage = null; __dokKanal.onmessage = null; });   // zpráva o změně k oknu ještě nedošla
const chyby = (n, ...p) => check('  ' + n + ': bez chyb stránky', p.every(x => !x.__err.length), p.map(x => x.__err));

// ── 1) zavření okna uprostřed ukládání ─────────────────────────────────
// Okno upraví dvě položky, jednu smaže a jednu přidá — ve zprávách, odběratelích, plánu i dokumentech.
const ZMENA = ([k, uprav, smaz]) => {
  const n = 'n' + k;
  STORE.archiv = archiv.filter(x => x.uid !== 'z' + smaz); uprav.forEach(i => { const j = archiv.findIndex(x => x.uid === 'z' + i); archiv[j] = Object.assign({}, archiv[j], { misto: i + k }); }); archiv.unshift({ uid: n, typ: 'elektro', ev_cislo: n, misto: n, data: { typ: 'elektro' }, timestamp: '2026-03-01T00:00:00.000Z' });
  STORE.odberatele = odberatele.filter(x => x.id !== 'o' + smaz); uprav.forEach(i => { odberatele.find(x => x.id === 'o' + i).nazev = i + k; }); odberatele.push({ id: n, nazev: n });
  STORE.plan.objekty = STORE.plan.objekty.filter(x => x.id !== 'p' + smaz); uprav.forEach(i => { STORE.plan.objekty.find(x => x.id === 'p' + i).nazev = i + k; }); STORE.plan.objekty.push({ id: n, nazev: n });
  DOK.dokumenty = DOK.dokumenty.filter(x => x.uid !== 'd' + smaz); uprav.forEach(i => { DOK.dokumenty.find(x => x.uid === 'd' + i).data.stavba = i + k; }); DOK.dokumenty.unshift({ uid: n, typ: 'pouvv', cislo: n, data: { stavba: n, komise: [], skupiny: [] } });
};
const ULOZ = () => { saveStore(); dokZapsat(); };
const STAV = () => ({ zpravy: archiv.map(x => x.misto).sort(), odberatele: odberatele.map(x => x.nazev).sort(), plan: STORE.plan.objekty.map(x => x.nazev).sort(), dokumenty: DOK.dokumenty.map(x => x.data.stavba).sort() });
const vse = a => ({ zpravy: a, odberatele: a, plan: a, dokumenty: a });
const OBE = vse(['1A', '2A', '2B', '5B', '6', 'nA', 'nB']);   // A: upraví 1, 2, smaže 4; B: upraví 5, 2, smaže 3
// V okně A zastaví ukládání zpráv i dokumentů v dané fázi; __pustA() ho pustí dál.
const FAZE = {
  'kopie zapsaná, zápis do databáze nezačal': () => { const f = ulzDbZapis; ulzDbZapis = function () { const a = arguments; __stoji++; return __g.then(() => f.apply(null, a)); }; },
  'zápis zrušený kvůli jinému oknu, sloučení nezačalo': () => { const f = ulzZapisSlouc; ulzZapisSlouc = function () { const a = arguments; __stoji++; return __g.then(() => f.apply(null, a)); }; },
  'sloučení zapsalo kopii, ale databáze ho nepotvrdila': () => {
    const f = ulzZapisSlouc, ot = ulzOtevri, tr = IDBDatabase.prototype.transaction, si = Storage.prototype.setItem, tx = {}, hot = {}; let ted = '';
    IDBDatabase.prototype.transaction = function (s, m) { const t = tr.call(this, s, m); if (ted) tx[ted] = t; return t; };
    Storage.prototype.setItem = function (k, v) { si.call(this, k, v); if (tx[k]) { const t = tx[k]; delete tx[k]; t.abort(); } };
    ulzZapisSlouc = function (u, db) { if (hot[u.ls]) return f(u, db); hot[u.ls] = 1; ted = u.ls; const p = f(u, db); ted = ''; return p; };
    ulzOtevri = function () { __stoji++; return __g.then(ot); };
  }
};
async function zastavA(c, faze, driv) {   // B uložilo, A o tom neví a jeho ukládání stojí ve fázi
  const A = await okno(c), B = await okno(c); await hluche(A); await hluche(B);
  if (driv) await driv(A, B);
  await B.evaluate(ZMENA, ['B', [5, 2], 3]); await B.evaluate(ULOZ); await klid(B);
  await A.evaluate(`window.__stoji = 0; window.__g = new Promise(r => { window.__pustA = r; }); (${FAZE[faze]})(); 0`);
  await A.evaluate(ZMENA, ['A', [1, 2], 4]); await A.evaluate(ULOZ); await az(A, () => __stoji >= 2);
  return [A, B];
}
const casti = {};
casti.zavreni = async () => {
  await Promise.all(Object.keys(FAZE).map(async (f, i) => {
    const hl = i === 2 ? '(hlídá) ' : '';
    let c = await kontext(data()), [A, B] = await zastavA(c, f); await A.close(); await B.close();
    let C = await okno(c), s = await C.evaluate(STAV); check(hl + 'okno zavřené – ' + f + ': změny obou oken zůstanou, smazané se nevrátí, z dvakrát upravené obě verze', eq(s, OBE), s);
    if (i < 2) { await C.evaluate(() => ulzPo(() => 0)); check('…a program to řekne', await C.evaluate(() => __rekl(/Změněno na dvou místech/))); }
    await klid(C); await C.close(); C = await okno(c); s = await C.evaluate(STAV); check(hl + '…a stejné je to i po dalším otevření', eq(s, OBE), s); chyby(f, A, B, C); await c.close();
    // druhé okno zůstalo otevřené a po zavření prvního ještě uložilo (přepíše kopii v localStorage)
    c = await kontext(data()); [A, B] = await zastavA(c, f); await A.close();
    await B.evaluate(() => { odberatele.push({ id: 'pak', nazev: 'pak' }); saveStore(); dokZapsat(); }); await klid(B); s = await B.evaluate(STAV);
    const PAK = Object.assign({}, OBE, { odberatele: OBE.odberatele.concat('pak') }); check('druhé okno po zavření prvního uloží – ' + f + ': změny zavřeného okna se neztratí', eq(s, PAK), s);
    await B.close(); C = await okno(c); s = await C.evaluate(STAV); check('…ani po novém otevření', eq(s, PAK), s); chyby(f, A, B, C); await c.close();
  }));
};
casti.treti = async () => {   // třetí okno se otevře přesně ve chvíli, kdy ukládání prvního stojí; pak se první pustí dál
  await Promise.all(Object.keys(FAZE).map(async (f, i) => {
    for (const uklada of [false, true]) {
      const c = await kontext(data()), [A, B] = await zastavA(c, f), C = await okno(c);
      if (uklada) { await C.evaluate(() => { odberatele.push({ id: 'nC', nazev: 'nC' }); saveStore(); dokZapsat(); }); await klid(C); }
      const CEKA = uklada ? Object.assign({}, OBE, { odberatele: OBE.odberatele.concat('nC') }) : OBE;
      await A.evaluate(() => __pustA()); await klid(A); await klid(C);
      const a = await A.evaluate(STAV); await A.evaluate(ULOZ); await klid(A); await klid(C); await A.close(); await B.close(); await C.close();
      const D = await okno(c), s = await D.evaluate(STAV);
      check('třetí okno otevřené uprostřed – ' + f + (uklada ? ', a samo uloží' : '') + ': nic nechybí ani se nezdvojí', eq(s, CEKA) && eq(a, CEKA), { a, s }); chyby(f, A, B, C, D); await c.close();
    }
  }));
};
casti.pomala = async () => {   // okno A databázi ještě neotevřelo a píše jen do localStorage
  const POMALU = () => { if (location.protocol === 'about:') return; Object.defineProperty(window, 'ULZ_OTEVRENI', { get: () => 1, set: () => {}, configurable: true });
    const g = new Promise(r => { window.__pustDb = r; }), o = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (...a) { const q = {}; g.then(() => { const r = o(...a); r.onupgradeneeded = e => q.onupgradeneeded && q.onupgradeneeded(e); r.onsuccess = e => { q.result = r.result; q.onsuccess && q.onsuccess(e); }; }); return q; }; };
  await Promise.all([true, false].map(async zavri => {
    const c = await kontext(data()), B = await okno(c), A = await okno(c, false, POMALU); await hluche(A); await hluche(B);
    if (await A.evaluate(() => ULZ.stav) !== 'ceka') throw new Error('databáze se měla otevírat');
    await B.evaluate(ZMENA, ['B', [5, 2], 3]); await B.evaluate(ULOZ); await klid(B); await A.evaluate(ZMENA, ['A', [1, 2], 4]); await A.evaluate(ULOZ); if (zavri) await A.close();
    await B.evaluate(() => { odberatele.push({ id: 'pak', nazev: 'pak' }); saveStore(); dokZapsat(); }); await klid(B); const PAK = Object.assign({}, OBE, { odberatele: OBE.odberatele.concat('pak') });
    let s = await B.evaluate(STAV); const co = 'okno, kterému se databáze teprve otevírá, uloží' + (zavri ? ' a zavře se' : ' a databáze se mu pak otevře'); check(co + ': jeho změny druhé okno nepřepíše', eq(s, PAK), s);
    if (!zavri) { await A.evaluate(() => __pustDb()); await az(A, () => __rekl(/Databáze se otevřela/)); await klid(A); s = await A.evaluate(STAV); check('…a nic se nezdvojí', eq(s, PAK), s); await A.close(); }
    await B.close(); const C = await okno(c); s = await C.evaluate(STAV); check('…ani po novém otevření', eq(s, PAK), s); chyby('pomalá databáze', A, B, C); await c.close();
  }));
};
casti.nahoda = async () => {   // tři okna ukládají bez čekání, dvě se zavřou uprostřed; co se stihlo uložit, musí zůstat
  const vady = [];
  await Promise.all([1, 2, 3].map(async rada => { for (let b = 0; b < 3; b++) {
    const c = await kontext(data()), W = [await okno(c), await okno(c), await okno(c)], ulozeno = [], zapis = x => ulozeno.push(x);
    await Promise.all(W.map((p, w) => p.exposeFunction('__hotovo', zapis)));
    const beh = W.map((p, w) => p.evaluate(async ([w, konec]) => { for (let i = 0; i < (konec ? 25 : 200); i++) { const n = 'w' + w + '-' + i;
      archiv.unshift({ uid: n, typ: 'elektro', ev_cislo: n, misto: n, data: { typ: 'elektro' }, timestamp: new Date().toISOString() }); odberatele.push({ id: n, nazev: n }); STORE.plan.objekty.push({ id: n, nazev: n }); DOK.dokumenty.unshift({ uid: n, typ: 'pouvv', cislo: n, data: { stavba: n, komise: [], skupiny: [] } });
      if (i === 3 + w) { STORE.archiv = archiv.filter(x => x.uid !== 'z' + (w + 1)); DOK.dokumenty = DOK.dokumenty.filter(x => x.uid !== 'd' + (w + 1)); }
      saveStore(); dokZapsat(); __hotovo(n); await new Promise(r => setTimeout(r, Math.random() * 12)); } }, [w, w === 0]).catch(() => {}));
    for (const w of [1, 2]) { const cil = 6 + Math.floor(Math.random() * 12); while (ulozeno.filter(x => x[1] == w).length < cil) await new Promise(r => setTimeout(r, 2)); await W[w].close(); }
    await beh[0]; await klid(W[0]); await W[0].evaluate(ULOZ); await klid(W[0]); await W[0].close(); const D = await okno(c), s = await D.evaluate(STAV);
    const m = Object.keys(s).map(k => [k, ulozeno.filter(x => !s[k].includes(x)), s[k].filter((x, i) => s[k].indexOf(x) !== i), k === 'zpravy' || k === 'dokumenty' ? s[k].filter(x => /^[123]$/.test(x)) : []]).filter(x => x[1].length || x[2].length || x[3].length); if (m.length) vady.push([rada, b, m]); await c.close();
  } }));
  check('tři okna ukládají bez čekání, dvě se uprostřed zavřou (9 běhů): vše uložené zůstane, nic se nezdvojí ani nevrátí', !vady.length, vady);
};
casti.verze = async () => {   // v9.180 a v9.181 nad týmiž daty
  if (PORT != 8901) return;
  const c = await kontext(data()), A = await okno(c); await A.evaluate(ZMENA, ['A', [1, 2], 4]); await A.evaluate(ULOZ); await klid(A);
  const JEN_A = vse(['1A', '2A', '3', '5', '6', 'nA'].sort()), h = await A.evaluate(() => ['store', 'dok'].map(j => { const s = localStorage.getItem('revize_el_' + j), o = JSON.parse(s); return [s.length, JSON.stringify(o._vychazi || '').length, Object.keys(o._vychazi.d).length]; }));
  check('kopie nese jen změněné položky (zprávy, odběratelé, plán 12, dokumenty 4)', h[0][2] === 12 && h[1][2] === 4, h);
  await A.close(); let V = await okno(c, true), s = await V.evaluate(STAV); check('data z v9.181 přečte předchozí verze', /v9\.18[0-9]/.test(await V.evaluate(() => document.querySelector('.ver').textContent)) && eq(s, JEN_A), s);
  await V.evaluate(() => { odberatele.push({ id: 'v', nazev: 'v' }); saveStore(); dokZapsat(); }); await klid(V); await V.close();
  let C = await okno(c); s = await C.evaluate(STAV); const S_V = Object.assign({}, JEN_A, { odberatele: JEN_A.odberatele.concat('v') }); check('…a co předchozí verze uloží, zase v9.181', eq(s, S_V), s);
  // nedopsaný zápis předchozí verze (kopie bez informace, novější než databáze) → platí jako dosud
  await C.close(); V = await okno(c, true); await V.evaluate(() => { ulzDbZapis = () => new Promise(() => {}); odberatele.push({ id: 'w', nazev: 'w' }); saveStore(); }); await V.close();
  C = await okno(c); s = await C.evaluate(STAV); check('nedopsaná kopie z předchozí verze se čte jako dosud', eq(s.odberatele, S_V.odberatele.concat('w')), s.odberatele); await klid(C);
  // nedopsaný zápis v9.181 otevřený předchozí verzí
  await C.evaluate(() => { ulzDbZapis = () => new Promise(() => {}); odberatele.push({ id: 'x', nazev: 'x' }); saveStore(); }); await C.close();
  V = await okno(c, true); s = await V.evaluate(STAV); check('nedopsaná kopie z v9.181 otevřená předchozí verzí: nic se neztratí', eq(s.odberatele, S_V.odberatele.concat('w', 'x')), s.odberatele); chyby('verze', V, C); await c.close();
};
casti.otevreni = async () => {
  const c = await kontext(data(20)), A = await okno(c); await A.evaluate(ZMENA, ['A', [1, 2], 4]); await A.evaluate(ULOZ); await klid(A); await A.evaluate(() => rozvKnihovnaZmenena()); await A.close();
  const vypis = p => p.evaluate(() => new Promise(r => { const q = indexedDB.open('revize-el-db', 1); q.onsuccess = () => { const s = q.result.transaction('kv').objectStore('kv'), a = s.getAllKeys(), b = s.getAll(); b.onsuccess = () => { q.result.close(); r(JSON.stringify([a.result, b.result, Object.keys(localStorage).filter(k => /^revize_el_(store|dok|rz_kn)/.test(k)).sort().map(k => [k, localStorage.getItem(k)])])); }; }; }));
  const S = await c.newPage(); await S.goto(O + '/seed.html'); const pred = await vypis(S), B = await okno(c); await B.evaluate(async nove => { await dokOtevritSeznam('rozv'); showScreen('home'); prirazitOdberatele(nove ? 1 : { dataset: { idx: 1 } }); }, PORT == 8901); await B.evaluate(() => { closePrirazitOdb(); otevritVnoritModal(1); zavritVnoritModal(); }); await klid(B);
  check('(hlídá) pouhé otevření programu, seznamu a obou oken nezmění uložená data ani o bajt', pred === await vypis(S)); chyby('otevření', B); await c.close();
};

// ── 2) knihovna výrobců ve dvou oknech ─────────────────────────────────
const knihDbStav = p => p.evaluate(async () => (await idbGet('dok_rozvKnihovna')) || []);
const PRIDEJ = n => { DOK.rozvKnihovna.push({ id: n, druh: 'pristroj', kat: 'FA', nazev: 'Můj ' + n, vyrobce: 'Výrobce ' + n, typ: 'X' + n, sirka: 1, pozn: 'obj. č. 77' + n, zdroj: 'vlastni' }); return rozvKnihovnaZmenena(); };
casti.knihovna = async () => {
  const c = await kontext(data(15000)), A = await okno(c), B = await okno(c);
  const nuluj = p => p.evaluate(() => { __knihZ = 0; __knihC = 0; window.__zal = 0; window.__prisly = 0; if (!window.__obal) { window.__obal = 1; const z = knihZalohaNaplanovat; knihZalohaNaplanovat = () => { __zal++; z(); }; const f = dokPoNacteniZJinehoOkna; dokPoNacteniZJinehoOkna = function () { f(); __prisly++; }; } });
  await nuluj(A); await nuluj(B);
  await A.evaluate(() => { DOK.dokumenty.unshift({ uid: 'dn', typ: 'pouvv', cislo: 'POUVV-0009', data: { stavba: 'nová', komise: [], skupiny: [] } }); return dokZapsat(); }); await az(B, () => __prisly >= 1 && DOK.dokumenty.some(x => x.uid === 'dn')); await klid(B);
  let v = await B.evaluate(() => [__knihZ, __knihC, __zal]);
  check('dokument uložený v jednom okně: druhé knihovnu nezapíše', v[0] === 0, v); check('…ani ji znovu celou nečte', v[1] === 0, v); check('…a nespustí se záloha knihovny', v[2] === 0, v);
  await nuluj(A); await nuluj(B); await A.evaluate(PRIDEJ, 'pA'); await az(B, () => __prisly >= 1 && DOK.rozvKnihovna.length === 15001);
  v = await B.evaluate(() => [__knihZ, __knihC, __zal, rozvKnihovnaVse().filter(x => x.id === 'pA').length]);
  check('položka přidaná v jednom okně je i v druhém, které ji jen přečte', eq(v, [0, 1, 0, 1]), v);
  // přidání v obou naráz
  await hluche(A); await hluche(B); await Promise.all([A.evaluate(PRIDEJ, 'a1'), B.evaluate(PRIDEJ, 'b1')]);
  let k = await knihDbStav(A); check('různé položky přidané v obou oknech zůstanou obě (15 000 položek)', k.length === 15003 && ['pA', 'a1', 'b1'].every(i => k.some(x => x.id === i)), k.length);
  check('…i s objednacím číslem, které je jen v poznámce', k.find(x => x.id === 'k7').pozn === 'zkušební položka | obj. č. 400007 | vymyšlená' && k.find(x => x.id === 'b1').pozn === 'obj. č. 77b1');
  chyby('knihovna', A, B); await c.close();
};
casti.knihovna2 = async () => {
  const c = await kontext(data(30)), A = await okno(c), B = await okno(c); await hluche(A); await hluche(B); let k;
  const uprav = (p, id, n) => p.evaluate(([id, n]) => { const i = DOK.rozvKnihovna.findIndex(x => x.id === id); DOK.rozvKnihovna[i] = Object.assign({}, DOK.rozvKnihovna[i], { nazev: n }); return rozvKnihovnaZmenena(); }, [id, n]);
  const smaz = (p, id) => p.evaluate(id => { DOK.rozvKnihovna = DOK.rozvKnihovna.filter(x => x.id !== id); return rozvKnihovnaZmenena(); }, id);
  const ma = (k, id) => k.filter(x => x.id === id).map(x => x.nazev);
  await uprav(B, 'k1', 'B1'); await smaz(B, 'k2'); await uprav(A, 'k3', 'A3'); k = await knihDbStav(A);
  check('úprava a smazání v jednom okně, úprava jiné položky v druhém: platí všechno', eq([ma(k, 'k1'), ma(k, 'k2'), ma(k, 'k3'), k.length], [['B1'], [], ['A3'], 29]), k.length);
  await smaz(A, 'k4'); await uprav(B, 'k5', 'B5'); k = await knihDbStav(A); check('smazaná položka se úpravou z druhého okna nevrátí', !ma(k, 'k4').length && ma(k, 'k5')[0] === 'B5' && k.length === 28, k.length);
  await uprav(B, 'k6', 'B6'); await uprav(A, 'k6', 'A6'); k = await knihDbStav(A); const n6 = k.map(x => x.nazev);
  check('stejná položka upravená v obou oknech: zůstanou obě verze', n6.includes('A6') && n6.includes('B6') && k.length === 29 && new Set(k.map(x => x.id)).size === 29, n6.slice(-3)); check('…a program to řekne', await A.evaluate(() => __rekl(/Změněno na dvou místech.*A6/)));
  // ZPĚT smazání položky (tlačítka programu)
  await A.evaluate(() => dokOtevritSeznam('rozv')); await A.evaluate(() => { document.getElementById('dok-knihovna-karta').open = true; });
  await A.evaluate(async () => { const el = document.createElement('div'); el.setAttribute('data-kid', 'k8'); el.innerHTML = '<button></button>'; await TD_AKCE.tdRPolSmazat(el.firstChild); }); await az(A, () => !!__zpet());
  await B.evaluate(PRIDEJ, 'b2'); await A.evaluate(() => __zpet().click()); await azDb(A, k => k.some(x => x.id === 'k8')); k = await knihDbStav(A);
  check('ZPĚT smazání: položka je zpátky a přidaná v druhém okně zůstala', ma(k, 'k8').length === 1 && ma(k, 'b2').length === 1, k.length);
  // import v A, mezitím přidání v B, ZPĚT importu
  const csv = 'druh;kategorie;nazev;vyrobce;typ;poly;in;charakteristika;sirka_moduly;poznamka\npristroj;FA;Dovoz 1;Výrobce D;D1;1;10;B;1;obj. č. 9001\npristroj;FA;Dovoz 2;Výrobce D;D2;1;16;B;1;obj. č. 9002\n';
  const dovoz = (p, t) => p.evaluate(async t => { await rozvImportSoubor(new File([t], 'k.csv', { type: 'text/csv' })); }, t);
  await dovoz(A, csv); await dovoz(B, csv); await A.evaluate(() => TD_AKCE.tdRImportUlozit()); await B.evaluate(() => TD_AKCE.tdRImportUlozit()); await az(B, () => !!__zpet());
  await azDb(B, k => k.some(x => x.typ === 'D2')); await B.evaluate(PRIDEJ, 'b3'); k = await knihDbStav(B);
  check('týž soubor načtený v obou oknech se nezdvojí', k.filter(x => x.vyrobce === 'Výrobce D').length === 2, k.filter(x => x.vyrobce === 'Výrobce D').map(x => x.typ));
  await dovoz(A, csv.replace(/D1/g, 'E1').replace(/D2/g, 'E2').replace(/Výrobce D/g, 'Výrobce E')); await A.evaluate(() => TD_AKCE.tdRImportUlozit()); await azDb(A, k => k.some(x => x.typ === 'E2')); await az(A, () => __toasty.some(t => /uloženo 2 \(nových 2/.test(t.textContent) && t.querySelector('button')));
  await B.evaluate(PRIDEJ, 'b4'); await A.evaluate(() => __zpet().click()); await azDb(A, k => !k.some(x => x.typ === 'E2')); k = await knihDbStav(A);
  check('ZPĚT importu: import je pryč, položky přidané v druhém okně zůstaly', !k.some(x => x.vyrobce === 'Výrobce E') && ['b2', 'b3', 'b4'].every(i => ma(k, i).length === 1), k.slice(-6).map(x => x.id));
  // dialog položky otevřený, mezitím ji upravilo druhé okno
  await A.evaluate(() => dokNacist()); await A.evaluate(() => { rozvPolozkaDialog(DOK.rozvKnihovna.find(x => x.id === 'k10')); document.querySelector('#modal-rz-polozka [data-rp="nazev"], #modal-rz-polozka [data-pol="nazev"], #modal-rz-polozka input[data-k="nazev"]') || 0; });
  await uprav(B, 'k10', 'B10'); await A.evaluate(() => { const f = rozvPolozkaCist; rozvPolozkaCist = () => Object.assign(f(), { nazev: 'A10' }); return TD_AKCE.tdRPolUlozit(); }); await azDb(A, k => k.some(x => x.nazev === 'A10')); k = await knihDbStav(A);
  check('položka otevřená k úpravě, mezitím upravená jinde: zůstanou obě verze', k.some(x => x.nazev === 'A10') && k.some(x => x.nazev === 'B10'));
  const s = await A.evaluate(async () => { await dokNacist(); return [DOK.rozvKnihovna.length, new Set(DOK.rozvKnihovna.map(x => x.id)).size]; }); check('nic se nezdvojilo, paměť = databáze', s[0] === s[1] && s[0] === k.length, [s, k.length]); chyby('knihovna 2', A, B); await c.close();
};

// ── 3) okna, která si pamatovala pořadí zprávy ─────────────────────────
const POSUN = p => p.evaluate(async () => { archiv.unshift({ uid: 'nova', typ: 'elektro', ev_cislo: 'NOVA', misto: 'nová', data: { typ: 'elektro' }, timestamp: '2026-03-01T00:00:00.000Z' }); await saveStore(); });
casti.poradi = async () => {
  const c = await kontext(data()), A = await okno(c), B = await okno(c); await hluche(A); await hluche(B);
  const prekresli = p => p.evaluate(() => loadStore().then(storePrekreslit)), tl = (p, a, cis) => p.evaluate(([a, cis]) => { const tr = Array.from(document.querySelectorAll('#archiv-container tr')).find(t => t.querySelector('[data-archiv-ev]') && t.querySelector('[data-archiv-ev]').textContent.includes(cis)); tr.querySelector('[data-action="' + a + '"]').click(); }, [a, cis]);
  const o = (p, k) => p.evaluate(k => archiv.filter(x => x[k]).map(x => x.uid + ':' + x[k]), k);
  await tl(A, 'prirazitOdberatele', cislo(3)); await POSUN(B); await prekresli(A);
  await A.evaluate(() => { document.getElementById('modal-prirazit-select').value = 'o5'; ulozitPrirazeniOdb(); }); await klid(A);
  check('Přiřadit odběratele: archiv se mezitím posunul, odběratel patří správné zprávě', eq(await o(A, 'odberatel_id'), ['z3:o5']), await o(A, 'odberatel_id'));
  await tl(A, 'vnoritZpravu', cislo(4)); await prekresli(B); await B.evaluate(async () => { STORE.archiv = archiv.filter(x => x.uid !== 'nova'); await saveStore(); }); await prekresli(A);
  await A.evaluate(() => Array.from(document.querySelectorAll('[data-action="vnoritVybrat"]')).find(e => e.textContent.includes('RE-26-0002')).click()); await klid(A);
  check('Připojit starší zprávu: archiv se mezitím posunul, vnoří se ta vybraná pod správnou', eq(await o(A, 'predchudce_uid'), ['z4:z2']), await o(A, 'predchudce_uid'));
  // zpráva mezitím zmizela
  await tl(A, 'prirazitOdberatele', cislo(6)); await prekresli(B); await B.evaluate(async () => { STORE.archiv = archiv.filter(x => x.uid !== 'z6'); await saveStore(); }); await prekresli(A); let pred = await A.evaluate(() => JSON.stringify(archiv));
  await A.evaluate(() => { document.getElementById('modal-prirazit-select').value = 'o5'; ulozitPrirazeniOdb(); });
  check('Přiřadit odběratele zprávě, která mezitím zmizela: nic se nezmění', pred === await A.evaluate(() => JSON.stringify(archiv)), await o(A, 'odberatel_id')); check('…a program to řekne', await A.evaluate(() => __rekl(/už v archivu není/)));
  await tl(A, 'vnoritZpravu', cislo(5)); await prekresli(B); await B.evaluate(async () => { STORE.archiv = archiv.filter(x => x.uid !== 'z5'); await saveStore(); }); await prekresli(A); pred = await A.evaluate(() => JSON.stringify(archiv));
  await A.evaluate(() => { __toasty = []; document.querySelector('[data-action="vnoritVybrat"]').click(); }); check('Připojit pod zprávu, která mezitím zmizela: nic se nezmění a program to řekne', pred === await A.evaluate(() => JSON.stringify(archiv)) && await A.evaluate(() => __rekl(/už v archivu není/)), await o(A, 'predchudce_uid'));
  chyby('pořadí', A, B); await c.close();
};
casti.poradi2 = async () => {
  let c = await kontext(data()), A = await okno(c); const tl = (a, cis) => A.evaluate(([a, cis]) => { const tr = Array.from(document.querySelectorAll('#archiv-container tr')).find(t => t.querySelector('[data-archiv-ev]') && t.querySelector('[data-archiv-ev]').textContent.includes(cis)); tr.querySelector('[data-action="' + a + '"]').click(); }, [a, cis]);
  // zpráva bez uid (starší soubor)
  await A.evaluate(() => { delete archiv.find(x => x.uid === 'z3').uid; renderArchiv(); }); let pred = await A.evaluate(() => JSON.stringify(archiv)); await tl('prirazitOdberatele', cislo(3));
  check('(hlídá) zpráva bez uid: otevření okna nic nedoplní', pred === await A.evaluate(() => JSON.stringify(archiv)));
  await A.evaluate(() => { archiv.unshift({ uid: 'nova', typ: 'elektro', ev_cislo: 'NOVA', misto: 'nová', data: { typ: 'elektro' } }); document.getElementById('modal-prirazit-select').value = 'o5'; ulozitPrirazeniOdb(); });
  check('zpráva bez uid: odběratel se přiřadí jí, i když se archiv posunul', eq(await A.evaluate(() => archiv.filter(x => x.odberatel_id).map(x => x.ev_cislo + ':' + (x.uid || 'bez'))), [cislo(3) + ':bez']), await A.evaluate(() => archiv.filter(x => x.odberatel_id).map(x => x.ev_cislo)));
  await tl('vnoritZpravu', cislo(3)); await A.evaluate(() => Array.from(document.querySelectorAll('[data-action="vnoritVybrat"]')).find(e => e.textContent.includes('RE-26-0002')).click());
  check('(hlídá) zpráva bez uid: jde k ní připojit starší', await A.evaluate(() => archiv.filter(x => x.predchudce_uid).map(x => x.ev_cislo + x.predchudce_uid).join()) === cislo(3) + 'z2');
  // data se vyměnila, seznam se ještě nepřekreslil (sloučení čeká na databázi) a technik klepne
  await A.evaluate(() => { renderArchiv(); archiv.unshift({ uid: 'jina', typ: 'elektro', ev_cislo: 'JINA', misto: 'jiná', data: { typ: 'elektro' } }); }); await tl('smazatZpravu', cislo(5));
  let z = await A.evaluate(() => archiv.map(x => x.ev_cislo)); check('✕ v seznamu nakresleném před výměnou dat smaže zprávu, na kterou se klepne', !z.includes(cislo(5)) && z.includes(cislo(6)), z);
  // rozepsaná nová zpráva + „Uložit a odejít" při přepnutí v postranním archivu
  await A.evaluate(() => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0700'; document.getElementById('f_misto').value = 'Rozepsaná'; window.__formDirty = true; formArchivOtevrit('z4', archiv.findIndex(x => x.uid === 'z4')); leaveFormSave(); });
  z = await A.evaluate(() => [window.__openZpravaUid, document.getElementById('f_ev_cislo').value]); check('postranní archiv: po „Uložit a odejít" se otevře vybraná zpráva, ne sousední', eq(z, ['z4', cislo(4)]), z); await klid(A); chyby('pořadí 2', A); await c.close();
  // ZPĚT po výměně dat
  c = await kontext(data()); A = await okno(c); const B = await okno(c); await hluche(A); await hluche(B);
  await A.evaluate(() => { __archivVybrane = { z1: true, z2: true }; renderArchiv(); archivHromadneUzavrit(); }); await klid(A); await POSUN(B); await A.evaluate(() => loadStore().then(storePrekreslit)); await az(A, () => !!__zpet());
  await A.evaluate(() => __zpet().click()); z = await A.evaluate(() => archiv.filter(x => /^z[12]$/.test(x.uid)).map(x => x.stav)); check('ZPĚT hromadného dokončení platí i po výměně dat', eq(z, ['aktivni', 'aktivni']), z);
  await klid(A); await B.evaluate(() => loadStore()); await B.evaluate(() => { const j = archiv.findIndex(x => x.uid === 'z2'); archiv[j] = Object.assign({}, archiv[j], { misto: '2 z B' }); return saveStore(); });
  await A.evaluate(() => { __toasty = []; smazatZpravu(archiv.findIndex(x => x.uid === 'z2')); }); await klid(A); await az(A, () => !!__zpet()); await A.evaluate(() => __zpet().click()); await klid(A);
  z = await A.evaluate(() => archiv.filter(x => x.uid === 'z2').map(x => x.misto)); check('ZPĚT smazání: zprávu, která kvůli úpravě v druhém okně zůstala, nezdvojí', eq(z, ['2 z B']), z); chyby('ZPĚT', A, B); await c.close();
};

(async () => {
  br = await chromium.launch();
  await Promise.all(Object.keys(casti).filter(n => !JEN || JEN === n).map(async n => { try { await casti[n](); } catch (e) { check(n + ' doběhlo', false, String(e.message)); } }));
  await br.close(); console.log(spatne ? 'SELHALO: ' + spatne : 'VŠE V POŘÁDKU'); process.exit(spatne ? 1 : 0);
})();
