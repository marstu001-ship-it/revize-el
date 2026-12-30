// Uložení ve chvíli, kdy se data v paměti vyměňují (v9.180): databáze otevřená až po limitu,
// čtení rozběhnuté před uložením, dvě okna, otevřená zpráva s novější verzí v databázi.
// Nic nezávisí na hodinách ani na rychlosti počítače: otevření databáze i dočtení (`brana`) pouští test pokynem,
// časové limity programu pro databázi jsou vypnuté (kromě pomalého otevření), okna se čekají podle verze dat (`usazeno`)
// a hlášky se pamatují i po zmizení (`__toasty`).
// Vše vymyšlené. Proti předchozímu vydání: PORT=8902 (co tam neselže, je označené „hlídá").
const PORT = process.env.PORT || 8901, { chromium } = require('./pw');
const O = 'http://127.0.0.1:' + PORT, LIMIT = 180000;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const IOS = { userAgent: UA, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
let spatne = 0; const check = (n, ok, d) => { if (!ok) spatne++; console.log((ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : '')); };

const INIT = () => {
  if (location.protocol === 'about:') return;
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
  delete window.showSaveFilePicker; window.alert = () => {}; window.__dotazy = []; window.confirm = t => { window.__dotazy.push(String(t)); return true; };
  // hlášky po pár vteřinách zmizí; tady zůstanou i s tlačítkem ZPĚT
  window.__toasty = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) __toasty.push(n); }))).observe(document, { childList: true, subtree: true });
  window.__zpet = () => __toasty.map(t => Array.from(t.querySelectorAll('button')).find(b => b.textContent === 'ZPĚT')).filter(Boolean).pop();
  // limity programu na databázi: vytížený počítač by je překročil a zkoušelo by se něco jiného
  ['ULZ_CTENI', 'ULZ_ZAPIS'].concat(sessionStorage.getItem('t_brana') ? [] : 'ULZ_OTEVRENI').forEach(k => Object.defineProperty(window, k, { get: () => 1e9, set: () => {}, configurable: true }));
  // 1) databáze se otevře až na pokyn __pustDb()
  if (sessionStorage.getItem('t_brana')) {
    let pust; const g = new Promise(r => { pust = r; }); window.__pustDb = () => pust();
    const orig = indexedDB.open.bind(indexedDB);
    IDBFactory.prototype.open = function (...a) { const q = {}; g.then(() => { const r = orig(...a);
      r.onupgradeneeded = e => q.onupgradeneeded && q.onupgradeneeded(e); r.onsuccess = e => { q.result = r.result; q.onsuccess && q.onsuccess(e); }; r.onerror = e => q.onerror && q.onerror(e); }); return q; };
  }
  // 2) __zadrz(klíč): příští čtení, které sahá na klíč, přečte databázi hned, ale výsledek dostane program až po __pustCteni()
  let klic = null, pustC = null; window.__ceka = false;
  window.__zadrz = k => { klic = k; window.__ceka = false; }; window.__pustCteni = () => pustC && pustC();
  const get = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.get = function (k) {
    if (k !== klic || this.transaction.mode !== 'readonly') return get.call(this, k);
    klic = null; const tx = this.transaction, r = get.call(this, k), g = new Promise(x => { pustC = x; });
    if (k === 'dok_rozvKnihovna') { const q = {}; r.onsuccess = () => { window.__ceka = true; g.then(() => { q.result = r.result; q.onsuccess(); }); }; return q; }
    let fn = null; Object.defineProperty(tx, 'oncomplete', { set: f => { fn = f; } });
    tx.addEventListener('complete', () => { window.__ceka = true; g.then(() => fn && fn()); });
    return r;
  };
};
const cislo = i => 'RE-26-' + String(i).padStart(4, '0');
const zpr = (i, x) => Object.assign({ uid: 'z' + i, typ: 'elektro', podtyp: 'dum', ev_cislo: cislo(i), misto: 'Dům ' + i, datum: '2026-01-10', stav: 'aktivni', pinned: false,
  data: { typ: 'elektro', podtyp: 'dum', ev_cislo: cislo(i), misto: 'Dům ' + i, adresa: 'Vymyšlená ' + i, zahajeni: '2026-01-10' }, timestamp: '2026-01-10T08:00:00.000Z' }, x || {});
const odb = i => ({ id: 'o' + i, nazev: 'Firma ' + i, adresa: 'Zkušební ' + i });
const dok = i => ({ uid: 'd' + i, typ: 'pouvv', cislo: 'POUVV-000' + i, vytvoreno: '2026-01-01T00:00:00.000Z', upraveno: '2026-01-01T00:00:00.000Z', data: { cislo: 'POUVV-000' + i, stavba: 'Stavba ' + i, komise: [], skupiny: [] } });
const STARE = '2026-01-10T09:00:00.000Z', NOVE = '2026-01-12T09:00:00.000Z';
const spol = { technik: { jmeno: 'Petr Vymyšlený' }, pristroje: [], snippety: [], aiConfig: {}, tisk: {}, tisk_migrace_kolonky: 1, auto_cislovani: true };
// databáze: 6 zpráv, 3 odběratelé, 3 dokumenty; nouzová kopie je starší: 2 zprávy, 1 odběratel, 1 dokument
function data(o) {
  o = o || {};
  const A = [6, 5, 4, 3, 2, 1].map(i => zpr(i)); if (o.novejsi) A[5] = zpr(1, { misto: 'Dům 1 z databáze', timestamp: '2026-01-12T08:00:00.000Z', data: Object.assign(zpr(1).data, { misto: 'Dům 1 z databáze' }) });
  const idb = Object.assign({}, spol, { archiv: A, odberatele: [3, 2, 1].map(odb), plan: { objekty: [] }, store_zapsano: NOVE, dok_dokumenty: [3, 2, 1].map(dok), dok_vzory: [], dok_vzorySkryte: [], dok_osoby: [], dok_rozvOblibene: [], dok_rozvObjekty: [], dok_zapsano: NOVE });
  const ls = Object.assign({}, spol, { archiv: [2, 1].map(i => zpr(i)), odberatele: [odb(1)], plan: { objekty: [] }, _zapsano: STARE, _nouze: {} });
  const lsDok = { dokumenty: [dok(1)], vzory: [], vzorySkryte: [], osoby: [], rozvOblibene: [], rozvObjekty: [], _zapsano: STARE, _nouze: {} };
  if (o.stara) { delete idb.store_zapsano; delete idb.dok_zapsano; delete ls._nouze; delete lsDok._nouze; }
  if (o.shodne) { ls.archiv = A; ls.odberatele = idb.odberatele; ls._zapsano = NOVE; delete ls._nouze; lsDok.dokumenty = idb.dok_dokumenty; lsDok._zapsano = NOVE; delete lsDok._nouze; }
  return { idb, ls, lsDok, knih: o.knih || 0, plno: !!o.plno };
}
const seed = (p, d) => p.evaluate(d => new Promise(r => {
  localStorage.setItem('revize_el_store', JSON.stringify(d.ls)); localStorage.setItem('revize_el_dok', JSON.stringify(d.lsDok));
  if (d.knih) d.idb.dok_rozvKnihovna = Array.from({ length: d.knih }, (_, i) => ({ id: 'k' + i, druh: 'pristroj', kat: 'FA', nazev: 'Jistič zkušební ' + i, vyrobce: 'Výrobce A', typ: 'T' + i, poly: '1', In: 16, char: 'B', sirka: 1, zdroj: 'import' }));
  if (d.plno) { for (let n = 1 << 20, i = 0; n >= 64;) { try { localStorage.setItem('vypln' + i, 'x'.repeat(n)); i++; } catch (e) { n >>= 1; } } }   // skutečně plné localStorage
  const q = indexedDB.open('revize-el-db', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); Object.keys(d.idb).forEach(k => t.objectStore('kv').put(d.idb[k], k)); t.oncomplete = () => { q.result.close(); r(); }; };
}), d);
const vsechnoDb = p => p.evaluate(() => new Promise(r => { const q = indexedDB.open('revize-el-db', 1); q.onsuccess = () => { const s = q.result.transaction('kv').objectStore('kv'), a = s.getAllKeys(), b = s.getAll(); b.onsuccess = () => { r(JSON.stringify([a.result, b.result, localStorage.getItem('revize_el_store'), localStorage.getItem('revize_el_dok')])); q.result.close(); }; }; }));
const az = (p, fn) => p.waitForFunction(fn, null, { polling: 20, timeout: LIMIT });
const klid = p => p.evaluate(async () => { for (let a; ;) { a = [ULZ_STORE.slib, ULZ_DOK.slib]; await Promise.all(a); await new Promise(r => setTimeout(r, 30)); if (a[0] === ULZ_STORE.slib && a[1] === ULZ_DOK.slib) return; } });
// Obě okna mají v paměti právě tu verzi, která je v databázi (zpráva o změně došla a data se načetla). Počítá se na pokusy, ne na čas.
const usazeno = async (...okna) => {
  for (let i = 0, pred = ''; i < 400; i++) {
    const v = []; for (const p of okna) { await klid(p); v.push(await p.evaluate(async () => [ULZ_STORE.videl && ULZ_STORE.videl.zn, await idbGet('store_zapsano'), ULZ_DOK.videl && ULZ_DOK.videl.zn, await idbGet('dok_zapsano')])); }
    const ted = JSON.stringify(v), ok = v.every(x => x[0] === x[1] && x[2] === x[3] && x[1] === v[0][1] && x[3] === v[0][3]);
    if (ok && ted === pred) return true;
    pred = ok ? ted : ''; await new Promise(r => setTimeout(r, 50));
  }
  return false;
};
const start = p => p.evaluate(() => __ulzStart);
let br;
async function kontext(d, o) {
  const c = await br.newContext(Object.assign({ viewport: { width: 1366, height: 900 } }, o || {})); await c.addInitScript(INIT); c.setDefaultTimeout(LIMIT); c.setDefaultNavigationTimeout(LIMIT);
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());   // knihovny pro PDF a písma tu nejsou potřeba
  await c.route('**/seed.html', r => r.fulfill({ contentType: 'text/html', body: 's' }));
  const p = await c.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', x => x.accept().catch(() => {})); await p.goto(O + '/seed.html'); await seed(p, d); return p;
}
const otevri = async p => { await p.goto(O + '/index.html'); await start(p); await klid(p); return p; };
const okno = async p => { const q = await p.context().newPage(); q.__err = []; q.on('pageerror', e => q.__err.push(e.message)); q.on('dialog', x => x.accept().catch(() => {})); return otevri(q); };
const stav = p => p.evaluate(() => ({ z: archiv.map(x => x.ev_cislo).sort(), m: archiv.map(x => x.misto).sort(), o: odberatele.map(x => x.nazev).sort(), d: DOK.dokumenty.map(x => x.cislo).sort(), plan: ((STORE.plan || {}).objekty || []).length, knih: DOK.rozvKnihovna.length }));
const znovu = async p => { await p.evaluate(() => { window.__formDirty = false; sessionStorage.clear(); localStorage.removeItem('revize_el_autosave'); localStorage.removeItem('revize_el_dok_koncept'); }); await p.goto('about:blank'); await otevri(p); return stav(p); };
// Přesně mezi „databáze otevřená" a dočtením zbytku: provede `akce`, pak pustí dál. Vrací stav po novém otevření.
async function okenko(d, akce, o, pred) {
  const p = await kontext(d, o); await p.evaluate(() => sessionStorage.setItem('t_brana', '1')); await p.goto(O + '/index.html'); await start(p);
  if (await p.evaluate(() => ULZ.stav) !== 'ceka') throw new Error('databáze se měla otevírat');
  if (pred) await p.evaluate(pred);
  await p.evaluate(() => { __zadrz('dok_rozvKnihovna'); __pustDb(); }); await az(p, () => __ceka && ULZ.stav === 'ok');
  const r = await p.evaluate(akce); await p.evaluate(() => __pustCteni());
  await az(p, () => __toasty.some(t => /Databáze se otevřela/.test(t.textContent))); await klid(p); await p.evaluate(() => ulzPo(() => 0));
  const v = { p, r, ted: await stav(p), hlasky: await p.evaluate(() => __toasty.map(t => t.textContent).join(' | ')), dotazy: await p.evaluate(() => __dotazy) };
  v.pak = await znovu(p); return v;
}
const SEST = [1, 2, 3, 4, 5, 6].map(cislo), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NOVA = () => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0099'; document.getElementById('f_misto').value = 'Nová'; saveToArchiv(); window.__formDirty = false; };
const UPRAV = () => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); document.getElementById('f_misto').value = 'Dům 1 upravený'; window.__formDirty = true; saveToArchiv(); };
const SMAZ = () => smazatZpravu(archiv.findIndex(z => z.uid === 'z1'));
const ODB = (id, n) => { openOdberatelModal(id || undefined); document.getElementById('od_nazev').value = n; ulozitOdberatele(); };

(async () => {
  br = await chromium.launch(); const jen = process.env.JEN;
  // části mají vlastní kontexty, takže běží zároveň
  const bezi = [];
  const cast = (n, fn) => { if (!jen || jen === n) bezi.push(beh(n, fn)); };
  const beh = async (n, fn) => { try { await fn(); } catch (e) { check(n + ' doběhlo', false, String(e.message).slice(0, 300)); } };

  for (const [kde, d, o] of [['počítač', {}, null], ['iPhone', {}, IOS]]) cast(o ? 'A-ios' : 'A', async () => {
    let v = await okenko(data(d), NOVA, o);
    check(kde + ': nová zpráva v okénku – po novém otevření je všech 6 a nová', eq(v.pak.z, SEST.concat('RE-26-0099')), v.pak.z);
    check(kde + ': …a hned po otevření databáze taky', eq(v.ted.z, SEST.concat('RE-26-0099')), v.ted.z.length); await v.p.context().close();
    v = await okenko(data(d), UPRAV, o);
    check(kde + ': úprava staré zprávy v okénku – 6 zpráv, úprava zůstala, nic navíc', eq(v.pak.z, SEST) && v.pak.m.includes('Dům 1 upravený'), v.pak); await v.p.context().close();
    v = await okenko(data(d), SMAZ, o);
    check(kde + ': smazání zprávy v okénku – zůstane 5, smazaná se nevrátí', eq(v.pak.z, SEST.slice(1)), v.pak.z); await v.p.context().close();
    v = await okenko(data(d), `(${ODB})('', 'Firma nová')`, o);
    check(kde + ': nový odběratel v okénku – všichni 3 a nový', eq(v.pak.o, ['Firma 1', 'Firma 2', 'Firma 3', 'Firma nová']) && eq(v.pak.z, SEST), v.pak.o); await v.p.context().close();
    v = await okenko(data(d), `(${ODB})('o1', 'Firma 1 upravená')`, o);
    check(kde + ': upravený odběratel v okénku – všichni 3', eq(v.pak.o, ['Firma 1 upravená', 'Firma 2', 'Firma 3']), v.pak.o); await v.p.context().close();
    v = await okenko(data(d), () => smazatOdberatele('o1'), o);
    check(kde + ': smazaný odběratel v okénku – zbylí 2, smazaný se nevrátí', eq(v.pak.o, ['Firma 2', 'Firma 3']), v.pak.o); await v.p.context().close();
    v = await okenko(data(d), () => { STORE.plan.objekty = (STORE.plan.objekty || []).concat({ id: 'p1', nazev: 'Hala' }); saveStore(); }, o);
    check(kde + ' (hlídá): plán revizí v okénku', v.pak.plan === 1 && eq(v.pak.z, SEST), v.pak); await v.p.context().close();
    v = await okenko(data(d), async () => { await dokNovy('pouvv'); const e = dokForm().querySelector('[data-dk="stavba"]'); e.value = 'Nová stavba'; dokZmena(); await dokUlozitOtevreny(); }, o);
    check(kde + ' (hlídá): dokument v okénku', v.pak.d.length === 4 && eq(v.pak.z, SEST), v.pak.d); await v.p.context().close();
    v = await okenko(data(d), async () => { await dokNovy('rozv'); const e = dokForm().querySelector('[data-dk="oznaceni"]'); e.value = 'RH9'; dokZmena(); await dokUlozitOtevreny(); }, o);
    check(kde + ' (hlídá): rozvaděč v okénku', v.pak.d.includes('ROZ-0001') && v.pak.d.length === 4, v.pak.d); await v.p.context().close();
  });
  cast('stara', async () => {
    const v = await okenko(data({ stara: true }), NOVA, IOS);
    check('iPhone se starou databází z v5.0 (hlídá): platí localStorage, nová zpráva zůstala, ze staré databáze se nic nevrátilo', eq(v.pak.z, [cislo(1), cislo(2), 'RE-26-0099']), v.pak.z);
    const od = JSON.parse(await vsechnoDb(v.p)); check('…stará databáze leží odložená celá (6 zpráv)', od[1][od[0].indexOf('store_ios_puvodni')].data.archiv.length === 6); await v.p.context().close();
  });
  cast('koncept', async () => {
    let v = await okenko(data(), () => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0077'; document.getElementById('f_misto').value = 'Rozepsaná'; window.__formDirty = true; autoSave(); autoSaveHned(); return true; });
    check('koncept zprávy (hlídá): archiv úplný, koncept nic nepřepsal', eq(v.pak.z, SEST), v.pak.z); await v.p.context().close();
    v = await okenko(data(), async () => { await dokOtevrit('d1'); dokForm().querySelector('[data-dk="stavba"]').value = 'Rozepsaná stavba'; dokZmena(); dokKonceptHned(); await new Promise(r => setTimeout(r, 0)); await dokUlozitZmeny(); return Object.keys(dokKonceptyCist()).length; });
    check('automatické uložení dokumentu a jeho koncept (hlídá): 3 dokumenty', v.pak.d.length === 3 && v.r === 0, [v.pak.d, v.r]); await v.p.context().close();
  });
  cast('knihovna', async () => {
    let v = await okenko(data({ knih: 15000 }), NOVA);
    check('knihovna 15 000 položek: nová zpráva v okénku – všech 6 a nová', eq(v.pak.z, SEST.concat('RE-26-0099')) && v.pak.knih === 15000, [v.pak.z.length, v.pak.knih]); await v.p.context().close();
    v = await okenko(data({ knih: 15000 }), async () => { await dokNacist(); DOK.rozvKnihovna.push({ id: 'moje1', druh: 'pristroj', kat: 'FA', nazev: 'Můj jistič', sirka: 1, zdroj: 'vlastni' }); await rozvKnihovnaZmenena(); });
    check('knihovna: položka přidaná v okénku se neztratí', v.pak.knih === 15001, v.pak.knih); await v.p.context().close();
  });

  const OTEVRI = () => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); document.getElementById('f_misto').value = 'Dům 1 rozepsaný'; window.__formDirty = true; };
  const obe = m => m.includes('Dům 1 z databáze') && m.includes('Dům 1 rozepsaný') && m.length === 7;
  cast('B', async () => {
    let v = await okenko(data({ novejsi: true }), () => { saveToArchiv(); return window.__openZpravaUid; }, null, OTEVRI);
    check('otevřená zpráva, uložení v okénku: zůstanou obě verze', obe(v.pak.m), v.pak.m);
    check('…a program to řekne', /Změněno na dvou místech: RE-26-0001/.test(v.hlasky), v.hlasky.slice(0, 200)); await v.p.context().close();
    v = await okenko(data({ novejsi: true }), () => 0, null, OTEVRI); await v.p.context().close();
    // uložení až po překreslení
    const p = await kontext(data({ novejsi: true })); await p.evaluate(() => sessionStorage.setItem('t_brana', '1')); await p.goto(O + '/index.html'); await start(p); await p.evaluate(OTEVRI); await p.evaluate(() => __pustDb());
    await az(p, () => __toasty.some(t => /Databáze se otevřela/.test(t.textContent))); await klid(p);
    check('rozepsaný text po otevření databáze zůstal ve formuláři', await p.evaluate(() => document.getElementById('f_misto').value) === 'Dům 1 rozepsaný');
    await p.evaluate(() => { saveToArchiv(); saveToArchiv(); }); await klid(p); const s = await znovu(p);
    check('uložení po překreslení: taky obě verze, opakované uložení další nepřidá', obe(s.m), s.m); await p.context().close();
    v = await okenko(data({ novejsi: true }), () => { saveToArchiv(); return document.getElementById('f_misto').value; }, null, () => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); window.__formDirty = false; });
    check('neupravená otevřená zpráva: novější verze z databáze se nepřepíše', v.pak.m.includes('Dům 1 z databáze'), v.pak.m); await v.p.context().close();
    // koncept obnovený z minula, dokud se databáze otevírala
    const q = await kontext(data({ novejsi: true })); await q.evaluate(D => { sessionStorage.setItem('t_brana', '1'); localStorage.setItem('revize_el_autosave', JSON.stringify({ _t: '2026-01-11T08:00:00.000Z', uid: 'z1', data: D })); }, Object.assign(zpr(1).data, { misto: 'Dům 1 rozepsaný' }));
    await q.goto(O + '/index.html'); await start(q); await az(q, () => window.__formDirty === true); await q.evaluate(() => __pustDb());
    await az(q, () => __toasty.some(t => /Databáze se otevřela/.test(t.textContent))); await q.evaluate(() => { saveToArchiv(); }); await klid(q);
    const t = await znovu(q); check('obnovený koncept zprávy, která je v databázi novější: obě verze', obe(t.m), t.m); await q.context().close();
  });

  // Čtení rozběhnuté před uložením; localStorage je plné, takže nezachrání nouzová kopie.
  cast('C', async () => {
    const DOKUL = async () => { DOK.dokumenty.unshift({ uid: 'dn', typ: 'pouvv', cislo: 'POUVV-0009', data: { cislo: 'POUVV-0009', stavba: 'x'.repeat(3000), komise: [], skupiny: [] } }); await dokZapsat(); };
    let p = await kontext(data({ shodne: true, plno: true })); await otevri(p);
    await p.evaluate(() => { __zadrz('dok_dokumenty'); window.__cte = dokNacist(); }); await az(p, () => __ceka);
    await p.evaluate(DOKUL); await p.evaluate(async () => { __pustCteni(); await __cte; }); let s = await stav(p);
    check('dokument uložený během čtení nezmizí z paměti', s.d.length === 4, s.d);
    await p.evaluate(() => dokZapsat()); s = await znovu(p); check('…ani dalším uložením z databáze', s.d.length === 4, s.d);
    await p.evaluate(() => { __zadrz('dok_dokumenty'); window.__cte = dokNacist(); }); await az(p, () => __ceka);
    await p.evaluate(async () => { DOK.dokumenty = DOK.dokumenty.filter(x => x.uid !== 'd1'); await dokZapsat(); }); await p.evaluate(async () => { __pustCteni(); await __cte; await dokZapsat(); }); s = await znovu(p);
    check('dokument smazaný během čtení se nevrátí', s.d.length === 3 && !s.d.includes('POUVV-0001'), s.d);
    await p.evaluate(() => { __zadrz('archiv'); window.__cte = loadStore().then(storePrekreslit); }); await az(p, () => __ceka);
    await p.evaluate(() => { archiv.unshift({ uid: 'zn', typ: 'elektro', ev_cislo: 'RE-26-0098', misto: 'y'.repeat(3000), data: { typ: 'elektro' }, timestamp: '2026-02-01T00:00:00.000Z' }); STORE.archiv = archiv; saveStore(); });
    await p.evaluate(async () => { __pustCteni(); await __cte; saveStore(); }); await klid(p); s = await znovu(p);
    check('zpráva uložená během načítání z jiného okna nezmizí', eq(s.z, SEST.concat('RE-26-0098')), s.z);
    check('bez chyb stránky', !p.__err.length, p.__err); await p.context().close();
  });

  // Dvě okna: A o uložení z B ještě neví (zpráva o změně k němu nedošla).
  cast('okna', async () => {
    const dve = async (fb, fa, d) => { const A = await kontext(data(Object.assign({ shodne: true }, d))); await otevri(A); const B = await okno(A);
      await A.evaluate(() => { __storeKanal.onmessage = null; __dokKanal.onmessage = null; }); await B.evaluate(fb); await klid(B); await A.evaluate(fa); await klid(A); await A.evaluate(() => ulzPo(() => 0));
      const h = await A.evaluate(() => __toasty.map(t => t.textContent).join(' | ')), ted = await stav(A); await B.close(); const s = await znovu(A); check('  bez chyb stránky', !A.__err.length, A.__err); await A.context().close(); return { s, h, ted }; };
    let r = await dve(NOVA, `(${ODB})('', 'Firma nová')`);
    check('dvě okna: zpráva z B a odběratel z A zůstanou oba', eq(r.s.z, SEST.concat('RE-26-0099')) && r.s.o.length === 4, r.s);
    check('…a okno A ukazuje i zprávu z B', r.ted.z.length === 7, r.ted.z.length);
    r = await dve(() => smazatZpravu(archiv.findIndex(z => z.uid === 'z2')), UPRAV);
    check('dvě okna: smazaná v B se nevrátí, úprava z A zůstane', eq(r.s.z, SEST.filter(x => x !== cislo(2))) && r.s.m.includes('Dům 1 upravený'), r.s);
    r = await dve(NOVA, SMAZ);
    check('dvě okna: smazání v A platí a nová z B zůstane', eq(r.s.z, SEST.slice(1).concat('RE-26-0099')), r.s.z);
    r = await dve(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); document.getElementById('f_misto').value = 'Dům 1 z B'; window.__formDirty = true; saveToArchiv(); }, UPRAV);
    check('dvě okna: táž zpráva upravená v obou – zůstanou obě verze', r.s.m.includes('Dům 1 z B') && r.s.m.includes('Dům 1 upravený') && r.s.m.length === 7, r.s.m);
    check('…a program to řekne', /Změněno na dvou místech/.test(r.h), r.h.slice(0, 160));
    r = await dve(() => { DOK.dokumenty = DOK.dokumenty.filter(x => x.uid !== 'd2'); return dokZapsat(); }, () => { DOK.dokumenty.unshift({ uid: 'dA', typ: 'pouvv', cislo: 'POUVV-0008', data: { komise: [], skupiny: [] } }); return dokZapsat(); });
    check('dvě okna: dokument přidaný v A, smazaný v B', eq(r.s.d, ['POUVV-0001', 'POUVV-0003', 'POUVV-0008']), r.s.d);
    // obě okna ukládají zároveň, bez jakéhokoli zdržování
    const A = await kontext(data({ shodne: true })); await otevri(A); const B = await okno(A);
    const rada = (p, k) => p.evaluate(async k => { for (let i = 0; i < 15; i++) { archiv.unshift({ uid: k + i, typ: 'elektro', ev_cislo: k + i, misto: 'M', data: { typ: 'elektro', ev_cislo: k + i }, timestamp: new Date().toISOString() }); STORE.archiv = archiv; saveStore(); await dokNacist(); DOK.dokumenty.unshift({ uid: 'q' + k + i, typ: 'pouvv', cislo: k + i, data: { komise: [], skupiny: [] } }); await dokZapsat(); } }, k);
    await Promise.all([rada(A, 'A'), rada(B, 'B')]); await usazeno(A, B); await B.close(); const s = await znovu(A);
    check('dvě okna ukládají zároveň po 15 zprávách a dokumentech: nic se neztratí ani nezdvojí', s.z.length === 36 && s.d.length === 33, [s.z.length, s.d.length]); await A.context().close();
  });

  // ── Uložení bez čekání na předchozí: starý snímek nesmí přepsat sloučená data ──
  const mnoho = () => { const d = data({ shodne: true }), n = Array.from({ length: 30 }, (_, i) => 30 - i); d.idb.archiv = n.map(i => zpr(i)); d.idb.odberatele = n.map(odb); d.idb.dok_dokumenty = n.map(dok); d.ls.archiv = d.idb.archiv; d.ls.odberatele = d.idb.odberatele; d.lsDok.dokumenty = d.idb.dok_dokumenty; return d; };
  // jedno okno: 25 nových, 5 úprav a 5 smazání zpráv, odběratelů i dokumentů, rozestup 0–25 ms, na nic se nečeká
  const RYCHLE = async ([k, od]) => {
    const kroky = []; for (let i = 0; i < 25; i++) { kroky.push(['n', i]); if (i < 5) kroky.push(['u', od + i], ['s', od + 5 + i]); }
    for (const [co, i] of kroky) {
      if (co === 'n') { archiv.unshift({ uid: 'n' + k + i, typ: 'elektro', ev_cislo: 'N' + k + i, misto: 'M', data: { typ: 'elektro' }, timestamp: new Date().toISOString() }); odberatele.push({ id: 'n' + k + i, nazev: 'N' + k + i }); DOK.dokumenty.unshift({ uid: 'n' + k + i, typ: 'pouvv', cislo: 'N' + k + i, data: { komise: [], skupiny: [] } }); }
      if (co === 'u') { archiv.find(x => x.uid === 'z' + i).misto = 'Upraveno ' + k; odberatele.find(x => x.id === 'o' + i).nazev = 'Upraveno ' + k + i; DOK.dokumenty.find(x => x.uid === 'd' + i).data.stavba = 'Upraveno ' + k; }
      if (co === 's') { STORE.archiv = archiv.filter(x => x.uid !== 'z' + i); STORE.odberatele = odberatele.filter(x => x.id !== 'o' + i); DOK.dokumenty = DOK.dokumenty.filter(x => x.uid !== 'd' + i); }
      saveStore(); dokZapsat(); await new Promise(r => setTimeout(r, Math.random() * 25));
    }
  };
  const POCTY = () => { const f = (a, id, up, p) => { const u = a.map(x => x[id]); return { nove: u.filter(x => /^n[AB]\d+$/.test(x)).length, uprav: a.filter(up).length, smazane: u.filter(x => { const m = x.match(new RegExp('^' + p + '(\\d+)$')), i = m && +m[1]; return (i > 5 && i <= 10) || (i > 15 && i <= 20); }).length, celkem: a.length, dvakrat: u.length - new Set(u).size }; };
    return { zpravy: f(archiv, 'uid', x => /^Upraveno/.test(x.misto), 'z'), odberatele: f(odberatele, 'id', x => /^Upraveno/.test(x.nazev), 'o'), dokumenty: f(DOK.dokumenty, 'uid', x => /^Upraveno/.test(x.data.stavba), 'd') }; };
  const MA = { nove: 50, uprav: 10, smazane: 0, celkem: 70, dvakrat: 0 };
  cast('rychle', async () => {
    const vady = { zpravy: [], odberatele: [], dokumenty: [] }; let chyby = [];
    for (let b = 1; b <= 10; b++) {
      const A = await kontext(mnoho()); await otevri(A); const B = await okno(A);
      await Promise.all([A.evaluate(RYCHLE, ['A', 1]), B.evaluate(RYCHLE, ['B', 11])]);
      if (!await usazeno(A, B)) chyby.push('okna nedošla ke stejné verzi dat');
      const pam = [await A.evaluate(POCTY), await B.evaluate(POCTY)]; chyby = chyby.concat(A.__err, B.__err); await B.close(); await znovu(A); pam.push(await A.evaluate(POCTY));
      Object.keys(vady).forEach(k => pam.forEach((s, i) => { if (!eq(s[k], MA)) vady[k].push([b, ['okno A', 'okno B', 'po otevření'][i], s[k]]); })); await A.context().close();
    }
    Object.keys(vady).forEach(k => check('dvě okna, 25 nových, 5 úprav a 5 smazání v každém bez čekání na uložení, 10 běhů – ' + k + ' úplné v obou oknech i po otevření', !vady[k].length, vady[k].slice(0, 4)));
    check('…bez chyb stránky', !chyby.length, chyby);
  });

  // Totéž bez náhody: v okně B se změní data, okno A o tom neví, uloží, a `akce` se provede přesně po zahájení sloučení.
  const ZMENB = () => { STORE.archiv = archiv.filter(x => x.uid !== 'z3'); archiv.find(x => x.uid === 'z2').misto = 'Upraveno v B'; archiv.unshift({ uid: 'nB', typ: 'elektro', ev_cislo: 'NB', misto: 'M', data: { typ: 'elektro' }, timestamp: '2026-03-01T00:00:00.000Z' });
    STORE.odberatele = odberatele.filter(x => x.id !== 'o3').concat({ id: 'nB', nazev: 'NB' }); DOK.dokumenty = [{ uid: 'nB', typ: 'pouvv', cislo: 'NB', data: { komise: [], skupiny: [] } }].concat(DOK.dokumenty.filter(x => x.uid !== 'd3')); return Promise.all([saveStore(), dokZapsat()]); };
  const NOVEA = n => { archiv.unshift({ uid: n, typ: 'elektro', ev_cislo: n, misto: 'M', data: { typ: 'elektro' }, timestamp: '2026-03-02T00:00:00.000Z' }); odberatele.push({ id: n, nazev: n }); DOK.dokumenty.unshift({ uid: n, typ: 'pouvv', cislo: n, data: { komise: [], skupiny: [] } }); };
  const dveOkna = async () => { const A = await kontext(data({ shodne: true })); await otevri(A); const B = await okno(A); await A.evaluate(`__storeKanal.onmessage = null; __dokKanal.onmessage = null; window.NOVEA = ${NOVEA}; 0`); return [A, B]; };
  const VSE = () => ({ z: archiv.map(x => x.uid).sort().join(), m: archiv.filter(x => x.misto === 'Upraveno v B').length, o: odberatele.map(x => x.id).sort().join(), d: DOK.dokumenty.map(x => x.uid).sort().join() });
  const po = async (A, B) => { await klid(A); await klid(B); await B.evaluate(() => loadStore().then(dokNacist)); await klid(B); const b = await B.evaluate(VSE); await B.close(); await znovu(A); const a = await A.evaluate(VSE); check('  bez chyb stránky', !A.__err.length && !B.__err.length, A.__err.concat(B.__err)); await A.context().close(); return { a, b }; };
  const CEKA = { z: 'nA1,nA2,nB,z1,z2,z4,z5,z6', m: 1, o: 'nA1,nA2,nB,o1,o2', d: 'd1,d2,nA1,nA2,nB' };
  const maBez = (r, n) => eq(r.a, n) && eq(r.b, n);
  cast('rizeny', async () => {
    let [A, B] = await dveOkna(); await B.evaluate(ZMENB);
    const kolik = await A.evaluate(async () => { const puv = ulzZapisSlouc; let n = 0;
      ulzZapisSlouc = function (u, db) { const p = puv(u, db); if (++n === 1) { NOVEA('nA2'); saveStore(); dokZapsat(); } return p; };   // snímek z doby před výměnou čeká ve frontě
      NOVEA('nA1'); saveStore(); await ULZ_STORE.slib; const s = n; dokZapsat(); await ULZ_DOK.slib; return s; });
    let r = await po(A, B); check('uložení zpráv přesně během sloučení: nové, úpravy i smazání z obou oken platí', kolik > 0 && maBez(r, CEKA), r);
    [A, B] = await dveOkna(); await B.evaluate(ZMENB);
    await A.evaluate(async () => { const puv = ulzZapisSlouc; let n = 0;
      ulzZapisSlouc = function (u, db) { const p = puv(u, db); if (u === ULZ_DOK && ++n === 1) { NOVEA('nA2'); saveStore(); dokZapsat(); } return p; };
      NOVEA('nA1'); dokZapsat(); await ULZ_DOK.slib; await ULZ_STORE.slib; });
    r = await po(A, B); check('uložení dokumentů přesně během sloučení: totéž', maBez(r, CEKA), r);
  });
  cast('znacka', async () => {
    // druhé okno zapsalo se stejnou milisekundovou značkou, jakou má můj zápis, který teprve čeká ve frontě
    for (const [co, uloz] of [['ULZ_STORE', 'saveStore'], ['ULZ_DOK', 'dokZapsat']]) {
      const [A, B] = await dveOkna(), cas = n => `ULZ_STORE.posledni = ULZ_DOK.posledni = '2099-01-01T00:00:00.00${n}Z'`;
      await B.evaluate(cas(1)); await B.evaluate(ZMENB);   // značka …002
      await A.evaluate(`(async () => { ${cas(0)}; NOVEA('nA1'); ${uloz}(); NOVEA('nA2'); ${uloz}(); await ${co}.slib; ${uloz === 'saveStore' ? 'dokZapsat' : 'saveStore'}(); })()`);
      const r = await po(A, B); check('stejná značka v obou oknech (' + (co === 'ULZ_DOK' ? 'dokumenty' : 'zprávy') + '): cizí zápis se nepokládá za vlastní', maBez(r, CEKA), r);
    }
  });
  cast('cteni', async () => {
    // čtení z databáze doběhne mezi zrušeným zápisem a jeho sloučením
    for (const [co, naZ, uloz, nacti] of [['zprávy', 'ULZ_STORE', 'saveStore', 'loadStore'], ['dokumenty', 'ULZ_DOK', 'dokZapsat', 'dokNacist']]) {
      let [A, B] = await dveOkna(); await B.evaluate(ZMENB);
      await A.evaluate(`(async () => { let pust; ${naZ}.slib = new Promise(r => { pust = r; }); const c = ${nacti}(); NOVEA('nA1'); NOVEA('nA2'); ${uloz}(); pust(); await c; await ${naZ}.slib; ${uloz === 'saveStore' ? 'dokZapsat' : 'saveStore'}(); })()`);
      let r = await po(A, B); check(co + ': načtení dat, když uložení teprve čeká na sloučení, změny nezahodí', maBez(r, CEKA), r);
      // uložení mezi přečtením databáze a výměnou dat v paměti
      [A, B] = await dveOkna(); await B.evaluate(ZMENB);
      await A.evaluate(`(async () => { const puv = ulzVyber; let n = 0; ulzVyber = async function (u, z, ls) { const r = await puv(u, z, ls); if (u === ${naZ} && ++n === 1) { NOVEA('nA1'); NOVEA('nA2'); ${uloz}(); } return r; }; await ${nacti}(); await ${naZ}.slib; ${uloz === 'saveStore' ? 'dokZapsat' : 'saveStore'}(); })()`);
      r = await po(A, B); check(co + ': uložení mezi přečtením databáze a výměnou dat nepřepíše cizí ani vlastní změny', maBez(r, CEKA), r);
    }
    // zápis do databáze selhal, kopie v localStorage je; mezitím uložilo jiné okno
    const [A, B] = await dveOkna(); await B.evaluate(ZMENB);
    await A.evaluate(async () => { const puv = ulzDbZapis, ot = ulzOtevri; ulzDbZapis = () => Promise.resolve(false); ulzOtevri = () => Promise.resolve(null); NOVEA('nA1'); NOVEA('nA2'); saveStore(); dokZapsat(); await ULZ_STORE.slib; await ULZ_DOK.slib; ulzDbZapis = puv; ulzOtevri = ot; await loadStore(); await dokNacist(); });
    const r = await po(A, B); check('zápis do databáze selhal a mezitím uložilo jiné okno: načtení sloučí obojí', maBez(r, CEKA), r);
  });
  cast('obnova', async () => {
    const zal = await (async () => { const p = await kontext(data({ shodne: true })); await otevri(p); await p.evaluate(() => { STORE.archiv = archiv.filter(x => /^z[12]$/.test(x.uid)); archiv.unshift({ uid: 'zal', typ: 'elektro', ev_cislo: 'ZAL', misto: 'Ze zálohy', data: { typ: 'elektro' }, timestamp: '2026-01-01T00:00:00.000Z' }); STORE.odberatele = [{ id: 'zal', nazev: 'Ze zálohy' }]; DOK.dokumenty = DOK.dokumenty.filter(x => x.uid === 'd1'); });
      const t = await p.evaluate(async () => { const b = await buildZalohaBlob(); return b.text ? b.text() : b.blob.text(); }); await p.context().close(); return JSON.parse(t); })();
    // obnova spuštěná přesně během sloučení
    let [A, B] = await dveOkna(); await B.evaluate(NOVEA, 'nB').then(() => B.evaluate(() => Promise.all([saveStore(), dokZapsat()])));
    await A.evaluate(async z => { const puv = ulzZapisSlouc; let n = 0, hot; ulzZapisSlouc = function (u, db) { const p = puv(u, db); if (++n === 1) hot = obnovZeZalohyProvest(z); return p; }; NOVEA('nA1'); saveStore(); await ULZ_STORE.slib; await hot; }, zal);
    let r = await po(A, B); const OBN = { z: 'nB,z1,z2,zal', m: 0, o: 'nB,zal', d: 'd1,nB' };
    check('obnova ze zálohy přesně během sloučení: platí data ze zálohy a zůstane i to, co mezitím uložilo druhé okno', maBez(r, OBN), r);
    // ZPĚT (smazaná zpráva) stisknuté přesně během sloučení
    [A, B] = await dveOkna(); await B.evaluate(ZMENB);
    await A.evaluate(async () => { NOVEA('nA1'); NOVEA('nA2'); dokZapsat(); smazatZpravu(archiv.findIndex(x => x.uid === 'z1')); await ULZ_STORE.slib; }); await az(A, () => !!__zpet());
    await B.evaluate(() => loadStore()); await B.evaluate(() => { archiv.unshift({ uid: 'nB2', typ: 'elektro', ev_cislo: 'NB2', misto: 'M', data: { typ: 'elektro' }, timestamp: '2026-03-03T00:00:00.000Z' }); return saveStore(); });
    await A.evaluate(async () => { const puv = ulzZapisSlouc; let n = 0; ulzZapisSlouc = function (u, db) { const p = puv(u, db); if (++n === 1) __zpet().click(); return p; }; saveStore(); await ULZ_STORE.slib; });
    r = await po(A, B); const ZP = Object.assign({}, CEKA, { z: 'nA1,nA2,nB,nB2,z1,z2,z4,z5,z6' });
    check('ZPĚT přesně během sloučení: vrátí smazanou zprávu a nic z druhého okna nepřepíše', maBez(r, ZP), r);
    // ZPĚT celé obnovy, když druhé okno mezitím uložilo
    [A, B] = await dveOkna(); const od = await A.evaluate(async z => { const s = await ozdSnimek(z); await obnovZeZalohyProvest(z); ozdZpetNabidnout(s, 'Obnoveno.', 'Obnova'); return 1; }, zal);
    await B.evaluate(() => loadStore().then(dokNacist)); await B.evaluate(NOVEA, 'nB'); await B.evaluate(() => Promise.all([saveStore(), dokZapsat()]));
    const vr = await A.evaluate(() => ozdZpetProvest()); r = await po(A, B);
    check('(hlídá) ZPĚT obnovy, když druhé okno mezitím uložilo: odmítne se a nic se neztratí', od && vr === false && maBez(r, OBN), [vr, r]);
    // druhé okno přitom ukládá bez čekání: obnova začne po jeho 10. uložení a okno skončí, až po dokončené obnově uloží dalších 10 (strop 2000 uložení)
    const vady = [];
    for (let b = 0; b < 5; b++) {
      A = await kontext(data({ shodne: true })); await otevri(A); B = await okno(A);
      const bezi = B.evaluate(async () => { const po = []; window.__ulozil = 0; window.__obnoveno = false; for (let i = 0; i < 2000 && po.length < 10; i++) { const n = 'n' + i; archiv.unshift({ uid: n, typ: 'elektro', ev_cislo: n, misto: 'M', data: { typ: 'elektro' }, timestamp: new Date().toISOString() }); odberatele.push({ id: n, nazev: n }); DOK.dokumenty.unshift({ uid: n, typ: 'pouvv', cislo: n, data: { komise: [], skupiny: [] } }); if (window.__obnoveno) po.push(n); saveStore(); dokZapsat(); window.__ulozil++; await new Promise(r => setTimeout(r, Math.random() * 25)); } return po; });
      await az(B, () => window.__ulozil >= 10); await A.evaluate(async z => { await obnovZeZalohyProvest(z); }, zal); await B.evaluate(() => { window.__obnoveno = true; });
      const poObn = await bezi, usaz = await usazeno(A, B); await B.close(); await znovu(A); const s = await A.evaluate(VSE); await A.context().close();
      const ma = (t, a) => a.filter(x => !t.split(',').includes(x)), dv = t => t.split(',').length - new Set(t.split(',')).size, stare = [s.z, s.o, s.d].join().split(',').filter(x => /^(z[3-6]|o[1-3]|d[23])$/.test(x));
      const v = [ma(s.z, poObn.concat('z1', 'z2', 'zal')), ma(s.o, poObn.concat('zal')), ma(s.d, poObn.concat('d1')), dv(s.z) + dv(s.o) + dv(s.d), stare]; if (v[0].length || v[1].length || v[2].length || v[3] || v[4].length || poObn.length < 10 || !usaz) vady.push([poObn.length, usaz, v]);
    }
    check('obnova ze zálohy, zatímco druhé okno bez čekání ukládá (5 běhů): data ze zálohy i vše uložené po obnově, nahrazená data se nevrátí', !vady.length, vady);
  });

  cast('zpet', async () => {
    const p = await kontext(data({ shodne: true })); await otevri(p);
    await p.evaluate(z => { zpravyImportDavka([z], ''); }, zpr(50)); await az(p, () => !!__zpet());
    await p.evaluate(() => { archiv.unshift({ uid: 'zn', typ: 'elektro', ev_cislo: 'RE-26-0097', misto: 'Mezitím', data: { typ: 'elektro' }, timestamp: '2026-02-01T00:00:00.000Z' }); STORE.archiv = archiv; saveStore();
      __zpet().click(); }); await klid(p);
    let s = await znovu(p); check('ZPĚT po načtení zpráv od kolegy nesmaže zprávu uloženou mezitím', eq(s.z, SEST.concat('RE-26-0097')), s.z);
    await p.evaluate(x => dokSouborNacist({ _format: DOK_SOUBOR_FORMAT, dokumenty: [x], objekty: [] }).then(() => 0), dok(5)); await az(p, () => !!__zpet());
    await p.evaluate(async () => { DOK.dokumenty.unshift({ uid: 'dm', typ: 'pouvv', cislo: 'POUVV-0007', data: { komise: [], skupiny: [] } }); await dokZapsat();
      __zpet().click(); }); await az(p, () => __toasty.some(t => /vzato zpět/.test(t.textContent))); await klid(p);
    s = await znovu(p); check('…totéž u dokumentů', eq(s.d, ['POUVV-0001', 'POUVV-0002', 'POUVV-0003', 'POUVV-0007']), s.d); await p.context().close();
  });

  cast('vymaz', async () => {
    const p = await kontext(data({ shodne: true })); await otevri(p);
    await p.evaluate(() => new Promise(r => { const t = idb.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = r; }));
    await p.evaluate(NOVA); await p.evaluate(() => dokZapsat()); await klid(p); const s = await znovu(p);
    check('(hlídá) databázi za běhu někdo vyprázdnil: uložení vrátí všechno z paměti', eq(s.z, SEST.concat('RE-26-0099')) && s.d.length === 3, s); await p.context().close();
  });
  cast('beze zmeny', async () => {
    const p = await kontext(data({ shodne: true })); const a = await vsechnoDb(p); await otevri(p); await p.evaluate(async () => { await dokOtevritSeznam('pouvv'); await dokNacist(); await loadStore(); showScreen('home'); }); await klid(p);
    check('(hlídá) pouhé otevření nezmění databázi ani nouzovou kopii ani o bajt', a === await vsechnoDb(p)); await p.context().close();
  });
  await Promise.all(bezi); await br.close(); console.log(spatne ? 'SELHALO: ' + spatne : 'VŠE V POŘÁDKU'); process.exit(spatne ? 1 : 0);
})();
