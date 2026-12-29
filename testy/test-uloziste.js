// Ukládání dat (v9.174, blok „ÚLOŽIŠTĚ ZPRÁV A DOKUMENTŮ", prefix ulz).
// Plné úložiště na iPhonu, převod do databáze i jeho selhání, pomalá databáze (4 a 10 s),
// databáze, která se neotevře, selhání transakce, dvě okna, data bez časové značky.
// Test nezávodí s hodinami: databázi pouští `pust()` a na výsledek se čeká podle stavu programu
// (`hotovo`, `dopsano`, `az`, nejvýš LIMIT). Pevný čas má jen to, co čas zkouší: databáze se neotevře dřív než za t_zpozdi ms.
// Vše vymyšlené. Proti předchozímu vydání: PORT=8902 (tam mají hlavní kontroly padat).
const T = __dirname + '/', PORT = process.env.PORT || 8901, fs = require('fs');
const { chromium } = require(T + 'pw');
const res = []; const check = (n, ok, d) => { const r = (ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''); res.push(r); console.log(r); };
const w = ms => new Promise(r => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const IOS = { userAgent: UA, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const URL = 'http://127.0.0.1:' + PORT + '/index.html';

// t_zpozdi: ms, o které se zdrží otevření databáze (-1 = nikdy); t_brana: navíc se otevře až na pokyn `pust()`.
// Čtou se z localStorage, takže se dají měnit mezi načteními. t_put: 'vzdy' | 'jednou' = zápis do databáze se přeruší.
const INIT = () => {
  if (location.protocol === 'about:') return;
  delete window.showSaveFilePicker;   // v headless by čekal na dialog
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
  window.__toasty = []; window.__alerty = []; window.alert = t => { window.__alerty.push(String(t)); }; window.confirm = () => true;
  const zp = +(localStorage.getItem('t_zpozdi') || 0);
  let pustDb; const brana = localStorage.getItem('t_brana') ? new Promise(r => { pustDb = r; }) : null; let zavrena = !!(zp || brana);
  window.__pustDb = () => pustDb && pustDb(); window.__dbZavrena = () => zavrena; window.__mrtvo = () => mrtvo;
  // sliby programu, na které jde čekat: pozdní otevření databáze a okno staré databáze z iPhonu
  window.__beh = {}; document.addEventListener('DOMContentLoaded', () => ['ulzPozde', 'ulzIosHlaska'].forEach(k => { const f = window[k]; if (typeof f === 'function') window[k] = function () { return (window.__beh[k] = f.apply(this, arguments)); }; }));
  if ((zp || brana) && window.indexedDB) {
    const orig = indexedDB.open.bind(indexedDB);
    IDBFactory.prototype.open = function (...a) {
      const q = {}; if (zp < 0) return q;
      Promise.all([new Promise(r => setTimeout(r, zp)), brana]).then(() => { zavrena = false; const r = orig(...a);
        r.onupgradeneeded = e => q.onupgradeneeded && q.onupgradeneeded(e);
        r.onsuccess = e => { q.result = r.result; q.onsuccess && q.onsuccess(e); };
        r.onerror = e => q.onerror && q.onerror(e); });
      return q;
    };
  }
  window.__putChyba = localStorage.getItem('t_put') || '';
  const put = IDBObjectStore.prototype.put;
  // t_prerus: 'archiv' = transakce se zprávami se přeruší, 'kill' = po ní se už nic nezapíše ani nepřečte (zavřený program)
  const prerus = localStorage.getItem('t_prerus'); let mrtvo = false;
  if (prerus === 'kill') { const tr = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { if (mrtvo) return { objectStore: () => ({ get: () => ({}), put: () => ({}) }) }; return tr.apply(this, a); }; }
  IDBObjectStore.prototype.put = function (v, k) {
    if (prerus && k === 'store_prevod' && v === 'rozdelany') {
      const r = put.call(this, v, k);
      if (prerus === 'archiv') this.transaction.abort(); else this.transaction.addEventListener('complete', () => { mrtvo = true; });
      return r;
    }
    if (window.__putChyba && !/^backup/.test(k)) {
      if (window.__putChyba === 'jednou') window.__putChyba = '';
      const r = put.call(this, v, k); this.transaction.abort(); return r;
    }
    return put.call(this, v, k);
  };
  document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) window.__toasty.push(n.textContent); }))).observe(document.body, { childList: true, subtree: true });
  });
};
async function kontext(b, o) { const c = await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: process.env.SNIMKY ? 2 : 1 }, o || {})); await c.addInitScript(INIT); return c; }
const LIMIT = 60000;
// čeká, až platí podmínka ve stránce; po limitu vrátí false a rozhodne následující kontrola
const az = (p, fn, arg) => p.waitForFunction(fn, arg, { polling: 50, timeout: LIMIT }).then(() => true, e => { if (/Timeout/.test(e.message)) return false; throw e; });
const sLimitem = q => Promise.race([q, w(LIMIT).then(() => false)]);
// všechny rozběhnuté zápisy zpráv i dokumentů doběhly (povedené i nepovedené)
const dopsano = p => sLimitem(p.evaluate(async () => {
  if (typeof ULZ_STORE === 'undefined') return new Promise(r => setTimeout(r, 1000));   // vydání před v9.174
  for (let a; ;) { a = [ULZ_STORE.slib, ULZ_DOK.slib]; await Promise.all(a); await ulzCekani(); if (a[0] === ULZ_STORE.slib && a[1] === ULZ_DOK.slib) return true; }
}));
// program nastartoval, databáze (není-li zavřená schválně) je sloučená a všechno je zapsané
const hotovo = async p => { await sLimitem(p.evaluate(async () => {
  if (typeof ULZ === 'undefined') return new Promise(r => setTimeout(r, 1500));
  await __ulzStart;
  // až do konce ulzPozde: stav „ok“ je dřív, než se překreslí archiv
  while (!__dbZavrena()) { await __beh.ulzPozde; if (ULZ.stav !== 'ceka') break; await new Promise(r => setTimeout(r, 50)); }
  await __beh.ulzIosHlaska; return true;
})); await dopsano(p); };
// pokyn k otevření databáze a počkání, až ji program sloučí
const pust = async p => { await p.evaluate(() => __pustDb()); await az(p, () => !__dbZavrena()); await hotovo(p); };
async function stranka(c) { const p = await c.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept().catch(() => {})); await p.goto(URL); await hotovo(p); return p; }
const znovu = async p => { await p.goto('about:blank'); await p.goto(URL); await hotovo(p); };
const stav = p => p.evaluate(() => ({ n: archiv.length, ev: archiv.map(z => z.ev_cislo), dok: DOK.dokumenty.length,
  pruh: (document.getElementById('ulz-pruh') || { getAttribute: () => '' }).getAttribute('data-typ') || '', toasty: window.__toasty.slice(), alerty: window.__alerty.slice() }));
// surový obsah databáze, mimo program
const db = (p, k) => p.evaluate(k => new Promise(r => { const q = indexedDB.open('revize-el-db', 1); q.onsuccess = () => { const t = q.result.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => { r(t.result); q.result.close(); }; }; }), k);
const seed = (p, d) => p.evaluate(d => new Promise(r => {
  if (d.ls) localStorage.setItem('revize_el_store', JSON.stringify(d.ls));
  if (d.lsDok) localStorage.setItem('revize_el_dok', JSON.stringify(d.lsDok));
  if (!d.idb) return r();
  const q = indexedDB.open('revize-el-db', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); Object.keys(d.idb).forEach(k => t.objectStore('kv').put(d.idb[k], k)); t.oncomplete = () => { q.result.close(); r(); }; };
}), d);
async function prazdnaStranka(c) { const p = await c.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await c.route('**/seed.html', r => r.fulfill({ contentType: 'text/html', body: '<p>seed' })); await p.goto('http://127.0.0.1:' + PORT + '/seed.html'); return p; }
const zpr = (i, x) => Object.assign({ uid: 'z' + i, typ: 'elektro', podtyp: 'dum', ev_cislo: 'RE-26-' + String(i).padStart(4, '0'), misto: 'Dům ' + i, datum: '2026-01-10', stav: '', pinned: false,
  data: { typ: 'elektro', podtyp: 'dum', ev_cislo: 'RE-26-' + String(i).padStart(4, '0'), misto: 'Dům ' + i, adresa: 'Vymyšlená ' + i, zahajeni: '2026-01-10' }, timestamp: '2026-01-10T08:00:00.000Z' }, x || {});
const store = (arch, x) => Object.assign({ technik: { jmeno: 'Petr Vymyšlený' }, pristroje: [], archiv: arch, odberatele: [], snippety: [], aiConfig: {}, plan: {}, tisk: {}, tisk_migrace_kolonky: 1, auto_cislovani: true }, x || {});
const dokl = (i, x) => Object.assign({ uid: 'd' + i, typ: 'pouvv', cislo: 'POUVV-000' + i, vytvoreno: 'x', upraveno: 'x', data: { cislo: 'POUVV-000' + i, stavba: 'Stavba ' + i, komise: [], skupiny: [] } }, x || {});
const rozs = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const NEUL = /neuložila – stáhněte zálohu/;

(async () => {
  const b = await chromium.launch();
  const jen = process.env.JEN;
  // části mají vlastní prohlížečové kontexty, takže běží zároveň
  const bezi = [];
  const cast = (n, fn) => { if (jen && jen !== n) return; bezi.push((async () => { try { await fn(); } catch (e) { check(n + ' doběhlo', false, String(e.message).slice(0, 200)); } })()); };

  // ═ 1) iPhone, plné localStorage: 14 zpráv po 600 kB ═
  cast('ios', async () => {
    const c = await kontext(b, IOS), p = await stranka(c);
    const r = await p.evaluate(async () => {
      for (let i = 1; i <= 14; i++) {
        novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-' + String(i).padStart(4, '0'); document.getElementById('f_misto').value = 'Dům ' + i;
        saveToArchiv(); archiv[0].data.foto = ('F' + i).repeat(300000); ulozitDoArchivu.length; saveStore();
        await new Promise(r => setTimeout(r, 60));
      }
      return archiv.length;
    });
    await dopsano(p);
    check('iPhone: 14 zpráv s fotkou 600 kB v paměti', r === 14, r);
    await p.evaluate(() => { window.__formDirty = false; });
    await znovu(p);
    const s = await stav(p);
    check('iPhone: po znovuotevření je všech 14 zpráv', s.n === 14, s.n);
    check('iPhone: zprávy mají celé fotky', (await p.evaluate(() => archiv.filter(z => (z.data.foto || '').length >= 600000).length)) === 14);
    // dokumenty
    await p.evaluate(async () => { await dokNacist(); for (let i = 1; i <= 12; i++) DOK.dokumenty.push({ uid: 'd' + i, typ: 'pouvv', cislo: 'POUVV-' + i, data: { cislo: 'POUVV-' + i, stavba: 'x'.repeat(600000) } }); await dokZapsat(); });
    await dopsano(p); await znovu(p);
    check('iPhone: 12 dokumentů po 600 kB přežije znovuotevření', (await stav(p)).dok === 12, (await stav(p)).dok);
    // obnova zálohy
    await p.evaluate(async () => { const a = []; for (let i = 1; i <= 20; i++) a.push({ uid: 'o' + i, typ: 'elektro', ev_cislo: 'OB-' + i, misto: 'Obnova ' + i, data: { typ: 'elektro', ev_cislo: 'OB-' + i, foto: 'y'.repeat(400000) }, timestamp: '2026-01-01T00:00:00.000Z' });
      window.__toasty.length = 0; const Z = { _format: 'revize-el-backup', technik: { jmeno: 'Jan Zkušební' }, archiv: a, dokumentace: { dokumenty: [] } }; if (typeof ozdDriv === 'function') { obnovZeZalohy(Z); for (let i = 0; i < 600 && !(__obn && __obn.zaloha && document.getElementById('modal-obnova').classList.contains('open')); i++) await new Promise(r => setTimeout(r, 50)); await TD_AKCE.tdObnPotvrdit(); } else return obnovZeZalohy(Z); });
    await az(p, () => __toasty.some(t => /úspěšně obnovena/.test(t))); await dopsano(p);
    const o = await stav(p);
    check('obnova zálohy hlásí úspěch až po zápisu', o.toasty.some(t => /úspěšně obnovena/.test(t)), o.toasty);
    await znovu(p);
    check('iPhone: obnovená záloha (20 zpráv po 400 kB) přežije znovuotevření', (await stav(p)).n === 20, (await stav(p)).n);
    check('iPhone: žádná chyba stránky', !p.__err.length, p.__err);
    await c.close();
  });

  // ═ 2) převod dat z v9.173 na iPhonu, i s přerušením ═
  cast('prevod', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c);
    const LS = store([zpr(3), zpr(2), zpr(1)]), LD = { _zapsano: '2026-01-02T00:00:00.000Z', dokumenty: [dokl(1), dokl(2)], vzory: [], vzorySkryte: [], osoby: [], rozvOblibene: [], rozvObjekty: [] };
    await seed(p, { ls: LS, lsDok: LD });
    await p.evaluate(() => localStorage.setItem('t_put', 'vzdy'));
    await p.goto(URL); await hotovo(p);
    await az(p, () => __toasty.some(t => /nepodařilo převést/.test(t)));
    let s = await stav(p);
    check('převod selhal: program pokračuje se všemi daty', s.n === 3 && s.dok === 2, { n: s.n, dok: s.dok });
    check('převod selhal: program to řekne', s.toasty.some(t => /nepodařilo převést/.test(t)), s.toasty);
    check('převod selhal: původní kopie zůstala beze změny', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS));
    await p.evaluate(async () => { archiv[0].misto = 'Změněno po selhání'; await saveStore(); });
    await p.evaluate(() => localStorage.setItem('t_put', '')); await znovu(p);
    s = await stav(p);
    const d = await db(p, 'archiv'), dd = await db(p, 'dok_dokumenty');
    check('další spuštění: převod dokončen do databáze', d && d.length === 3 && d[0].misto === 'Změněno po selhání' && dd.length === 2, { a: d && d.length, d: dd && dd.length });
    check('převod: původní kopie v localStorage zůstala', (await p.evaluate(() => JSON.parse(localStorage.getItem('revize_el_store')).archiv.length)) === 3);
    check('převod: data odpovídají', s.ev.join() === 'RE-26-0003,RE-26-0002,RE-26-0001', s.ev);
    await c.close();
  });
  cast('beze zmeny', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c);
    const LS = store([zpr(2), zpr(1)]), I = Object.assign({}, LS, { dok_dokumenty: [dokl(1)], dok_zapsano: '2026-01-02T00:00:00.000Z' });
    await seed(p, { ls: LS, idb: I });
    await p.goto(URL); await hotovo(p);
    check('data bez značky (v9.173): otevření nic nepřepíše', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS) &&
      JSON.stringify(await db(p, 'archiv')) === JSON.stringify(LS.archiv) && (await db(p, 'store_zapsano')) === undefined);
    await c.close();
  });

  // ═ 2b) iPhone se STAROU databází (v5.0 psala do IndexedDB i na iOS, v5.2 to vypnula) ═
  // Databáze bez značky store_zapsano na iOS nikdy nemá přednost před localStorage.
  const LS6 = n => store(rozs(1, n || 6).reverse().map(i => zpr(i)), { plan: { objekty: [{ id: 'p1', nazev: 'Hala nová' }] } });   // jako v9.173: bez značky
  const stareDb = () => store([zpr(2, { misto: 'Dům 2 (stará podoba)' }), zpr(1)], { snippety: [{ id: 's1', text: 'starý text' }] });
  const lsN = p => p.evaluate(() => JSON.parse(localStorage.getItem('revize_el_store') || '{"archiv":[]}').archiv.length);
  const okno = p => p.evaluate(() => { const m = document.getElementById('modal-ulz-ios'); return m && m.classList.contains('open') ? m.innerText : ''; });
  cast('ios stara', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c), LS = LS6();
    await seed(p, { ls: LS, idb: stareDb() });
    await p.goto(URL); await hotovo(p);
    let s = await stav(p);
    check('iOS stará databáze: vidět je 6 zpráv z localStorage, ne 2 staré', s.n === 6, s.n);
    check('iOS stará databáze: kopie v localStorage beze změny', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS), await lsN(p));
    check('iOS stará databáze: převedeno do databáze se značkou', ((await db(p, 'archiv')) || []).length === 6 && !!(await db(p, 'store_zapsano')) && !(await db(p, 'store_prevod')));
    check('iOS stará databáze: platí i novější podoba téže zprávy', (await p.evaluate(() => archiv.find(z => z.uid === 'z2').misto)) === 'Dům 2');
    const od = await db(p, 'store_ios_puvodni');
    check('iOS stará databáze: původní data odložená stranou celá', !!od && JSON.stringify(od.data.archiv) === JSON.stringify(stareDb().archiv) && od.data.snippety.length === 1, od && Object.keys(od));
    check('iOS stará databáze: nic nechybí → žádné okno', (await okno(p)) === '');
    await znovu(p);
    check('iOS stará databáze: po dalším otevření pořád 6', (await stav(p)).n === 6 && (await lsN(p)) === 6);
    await p.evaluate(() => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0300'; document.getElementById('f_misto').value = 'Nová'; saveToArchiv(); window.__formDirty = false; }); await dopsano(p);
    await znovu(p);
    check('iOS stará databáze: nová zpráva zůstane (7) a odložená data taky', (await stav(p)).n === 7 && !!(await db(p, 'store_ios_puvodni')));
    check('iOS stará databáze: žádná chyba stránky', !p.__err.length, p.__err);
    await c.close();
  });
  cast('ios chybi', async () => {
    const c = await kontext(b, Object.assign({ acceptDownloads: true }, IOS)), p = await prazdnaStranka(c), S = stareDb();
    S.archiv.push(zpr(50, { misto: 'Zapomenutý dům' }), zpr(3, { uid: 'jine' }), zpr(51)); delete S.archiv[4].uid;   // 3 = jiné uid, stejné ev. číslo; 51 bez uid
    await seed(p, { ls: LS6(), idb: S });
    await p.goto(URL); await hotovo(p);
    let t = await okno(p);
    check('iOS chybějící zprávy: okno s počtem a seznamem', /2 zprávy/.test(t) && /RE-26-0050/.test(t) && /RE-26-0051/.test(t) && !/RE-26-0003/.test(t), t.slice(0, 260));
    check('iOS chybějící zprávy: do archivu se samy nedoplnily', (await stav(p)).n === 6);
    if (process.env.SNIMKY) await p.screenshot({ path: process.env.SNIMKY + '/09-stara-databaze-iphone.png' });
    if (t) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.locator('#ulz-ios-zpr').tap()]);
      const f = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
      check('iOS chybějící zprávy: soubor jde načíst jako balík zpráv', f._format === 'revize-el-zpravy' && f.zpravy.length === 2 && f.zpravy.every(z => z.uid && z.data), f.zpravy && f.zpravy.map(z => z.ev_cislo));
      await p.locator('#modal-ulz-ios button', { hasText: 'Zavřít' }).tap(); for (let i = 0; i < 600 && (await db(p, 'store_ios_puvodni') || {}).hlaska === 'ceka'; i++) await w(50);
    }
    await znovu(p);
    check('iOS chybějící zprávy: okno se podruhé neukáže, data zůstala odložená', (await okno(p)) === '' && ((await db(p, 'store_ios_puvodni')) || { data: { archiv: [] } }).data.archiv.length === 5);
    await c.close();
  });
  cast('ios plno', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c), LS = LS6(8);
    LS.archiv.forEach((z, i) => { z.data.foto = ('F' + i).repeat(280000); });   // ~4,5 MB
    await seed(p, { ls: LS, idb: stareDb() });
    const zbytek = await p.evaluate(() => { let n = 0; try { for (let k = 65536; k >= 64; k /= 2) for (;;) { try { localStorage.setItem('v' + n, 'x'.repeat(k)); n++; } catch (e) { break; } } } catch (e) {} return n; });
    await p.goto(URL); await hotovo(p);
    const s = await stav(p);
    check('iOS plné localStorage + stará databáze: všech 8 zpráv i s fotkami', s.n === 8 && (await p.evaluate(() => archiv.every(z => (z.data.foto || '').length === 560000))), { n: s.n, zbytek });
    await p.evaluate(() => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0301'; document.getElementById('f_misto').value = 'Přes limit'; saveToArchiv(); archiv[0].data.foto = 'x'.repeat(900000); window.__formDirty = false; return saveStore(); });
    await znovu(p);
    check('iOS plné localStorage: devátá zpráva se uloží do databáze', (await stav(p)).n === 9, (await stav(p)).n);
    await c.close();
  });
  cast('ios preruseni', async () => {
    // a) nejde zapsat nic, b) odložení projde a převod se přeruší v půlce, c) zavření programu mezi zápisem a ověřením
    for (const [jak, jm] of [['vzdy', 'nejde zapsat nic'], ['archiv', 'spadne zápis dat'], ['kill', 'zavřeno před ověřením']]) {
      const c = await kontext(b, IOS), p = await prazdnaStranka(c), LS = LS6(), S = stareDb(); S.archiv.push(zpr(50));
      await seed(p, { ls: LS, idb: S });
      if (jak === 'vzdy') await p.evaluate(() => localStorage.setItem('t_put', 'vzdy'));
      else await p.evaluate(j => localStorage.setItem('t_prerus', j), jak);
      await p.goto(URL); if (jak === 'kill') await az(p, () => __mrtvo()); else await hotovo(p);
      if (jak !== 'kill') check('iOS přerušený převod (' + jm + '): vidět je 6', (await stav(p)).n === 6, (await stav(p)).n);
      if (jak === 'kill') await p.goto('http://127.0.0.1:' + PORT + '/seed.html');
      if (jak === 'kill') check('iOS přerušený převod (' + jm + '): databáze zůstala označená jako rozdělaná', (await db(p, 'store_prevod')) === 'rozdelany');
      check('iOS přerušený převod (' + jm + '): localStorage nedotčené', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS));
      if (jak !== 'kill') await p.evaluate(async () => { archiv[0].misto = 'Změna po přerušení'; await saveStore(); });
      await p.evaluate(() => { localStorage.removeItem('t_put'); localStorage.removeItem('t_prerus'); });
      await znovu(p);
      const s = await stav(p), od = await db(p, 'store_ios_puvodni');
      check('iOS přerušený převod (' + jm + '): příště platí localStorage a převod doběhne', s.n === 6 && ((await db(p, 'archiv')) || []).length === 6 && !!(await db(p, 'store_zapsano')) && (jak === 'kill' || (await p.evaluate(() => archiv[0].misto)) === 'Změna po přerušení'), s.n);
      check('iOS přerušený převod (' + jm + '): stará data odložená a okno nabídne chybějící zprávu', !!od && od.data.archiv.length === 3 && /1 zpráva/.test(await okno(p)));
      check('iOS přerušený převod (' + jm + '): nezůstaly texty ze staré databáze', (await p.evaluate(() => STORE.snippety.length)) === 0);
      await c.close();
    }
  });
  cast('ios prazdne ls', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c);
    await seed(p, { idb: Object.assign(stareDb(), { dok_dokumenty: [dokl(1)] }) });
    await p.goto(URL); await hotovo(p);
    let s = await stav(p);
    check('iOS prázdné localStorage: načte se databáze (2 zprávy, 1 dokument), bez okna', s.n === 2 && s.dok === 1 && (await okno(p)) === '', s);
    await p.evaluate(() => saveStore()); await znovu(p);
    check('iOS prázdné localStorage: po uložení pořád 2 a se značkou', (await stav(p)).n === 2 && !!(await db(p, 'store_zapsano')));
    await c.close();
    // localStorage založené, ale bez jediného údaje
    const c2 = await kontext(b, IOS), q = await prazdnaStranka(c2);
    await seed(q, { ls: { technik: {}, pristroje: [], archiv: [], odberatele: [], tisk_migrace_kolonky: 1 }, idb: stareDb() });
    await q.goto(URL); await hotovo(q);
    check('iOS localStorage jen s výchozími hodnotami: platí databáze', (await stav(q)).n === 2, (await stav(q)).n);
    await c2.close();
  });
  cast('ios dokumenty', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c);
    const rz = (i, o) => dokl(i, { uid: 'r' + i, typ: 'rozv', cislo: 'ROZ-000' + i, data: { cislo: 'ROZ-000' + i, oznaceni: 'RH' + i, rady: [], objekt: o || '' } });
    const LD = { _zapsano: '2026-12-02T00:00:00.000Z', dokumenty: [dokl(1), dokl(2), dokl(3), rz(4)], vzory: [], vzorySkryte: [], osoby: [], rozvOblibene: [], rozvObjekty: [] };
    await seed(p, { ls: LS6(), lsDok: LD, idb: Object.assign(stareDb(), { dok_dokumenty: [dokl(1, { data: { cislo: 'POUVV-0001', stavba: 'STARÉ', komise: [], skupiny: [] } }), rz(9, 'o9')], dok_rozvObjekty: [{ id: 'o9', nazev: 'Starý objekt' }] }) });
    const pred = await p.evaluate(() => localStorage.getItem('revize_el_dok'));
    await p.goto(URL); await hotovo(p);
    const s = await stav(p), od = await db(p, 'dok_ios_puvodni'), t = await okno(p);
    check('iOS dokumenty a rozvaděče: platí localStorage (4), ne stará databáze (2)', s.dok === 4 && (await p.evaluate(() => DOK.dokumenty.find(x => x.uid === 'd1').data.stavba)) === 'Stavba 1', s.dok);
    check('iOS dokumenty: kopie beze změny, databáze převedená, stará data stranou', (await p.evaluate(() => localStorage.getItem('revize_el_dok'))) === pred && (await db(p, 'dok_dokumenty')).length === 4 && !!od && od.data.dokumenty.length === 2);
    check('iOS dokumenty: objekt ze staré databáze se sám nedoplnil', (await p.evaluate(() => DOK.rozvObjekty.length)) === 0);
    check('iOS dokumenty: okno nabídne chybějící rozvaděč', /1 dokument/.test(t) && /ROZ-0009/.test(t), t.slice(0, 200));
    if (t) { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.locator('#ulz-ios-dok').tap()]); const f = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
      check('iOS dokumenty: soubor nese rozvaděč i jeho objekt', f._format === 'revize-el-dokumenty' && f.dokumenty.length === 1 && f.objekty[0].nazev === 'Starý objekt'); }
    await c.close();
  });
  cast('ios pomala', async () => {
    const c = await kontext(b, IOS), p = await prazdnaStranka(c), S = stareDb(); S.archiv.push(zpr(50));
    await seed(p, { ls: LS6(), idb: S }); await p.evaluate(() => { localStorage.setItem('t_zpozdi', 5000); localStorage.setItem('t_brana', 1); });
    await p.goto(URL); await hotovo(p);
    check('iOS pomalá stará databáze: zatím 6 zpráv z kopie', (await stav(p)).n === 6, (await stav(p)).n);
    await p.evaluate(() => { archiv[0].misto = 'Změna během čekání'; return saveStore(); }); await pust(p);
    const s = await stav(p), od = await db(p, 'store_ios_puvodni');
    check('iOS pomalá stará databáze: po otevření pořád 6 i se změnou', s.n === 6 && (await p.evaluate(() => archiv[0].misto)) === 'Změna během čekání' && (await db(p, 'archiv')).length === 6, s.n);
    check('iOS pomalá stará databáze: stará data stranou a nabídnutá', !!od && od.data.archiv.length === 3 && /1 zpráva/.test(await okno(p)));
    // změna v nouzovém režimu, program zavřený dřív, než se databáze otevřela
    const c2 = await kontext(b, IOS), q = await prazdnaStranka(c2);
    await seed(q, { ls: LS6(), idb: stareDb() }); await q.evaluate(() => localStorage.setItem('t_zpozdi', -1));
    await q.goto(URL); await hotovo(q);
    await q.evaluate(() => { archiv[0].misto = 'Změna bez databáze'; return saveStore(); });
    await q.evaluate(() => localStorage.setItem('t_zpozdi', 0)); await znovu(q);
    check('iOS databáze se otevřela až příště: 6 zpráv i se změnou', (await stav(q)).n === 6 && (await q.evaluate(() => archiv[0].misto)) === 'Změna bez databáze', (await stav(q)).n);
    await c.close(); await c2.close();
  });
  cast('pc stara', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c), LS = store([zpr(2), zpr(1)]), D6 = LS6();
    await seed(p, { ls: LS, idb: D6 });
    await p.goto(URL); await hotovo(p);
    check('PC: databáze bez značky (6) platí před localStorage (2)', (await stav(p)).n === 6, (await stav(p)).n);
    check('PC: otevření nic nepřepíše ani neodloží', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS) && (await db(p, 'store_ios_puvodni')) === undefined && (await db(p, 'store_zapsano')) === undefined && (await okno(p)) === '');
    await c.close();
  });

  // ═ 3) nikam se neuloží ═
  cast('plno', async () => {
    const c = await kontext(b, IOS), p = await stranka(c);
    await p.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^revize_el_(store|dok)$/.test(k)) throw new DOMException('plno', 'QuotaExceededError'); return window.__set.call(this, k, v); }; window.__putChyba = 'vzdy';
      novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0099'; document.getElementById('f_misto').value = 'Dům bez místa'; showScreen('form'); window.__toasty.length = 0; ulozitDoArchivu(); });
    await az(p, () => (document.getElementById('ulz-pruh') || { getAttribute: () => '' }).getAttribute('data-typ') === 'neulozeno' && __toasty.some(t => /neuložila – stáhněte zálohu/.test(t)));
    let s = await stav(p);
    check('neuloženo: trvalý červený pruh', s.pruh === 'neulozeno', s.pruh);
    check('neuloženo: pruh má text a tlačítko Stáhnout zálohu', await p.evaluate(() => { const x = document.getElementById('ulz-pruh'); return /Data se do tohoto zařízení neuložila – stáhněte zálohu hned/.test(x.textContent) && !!x.querySelector('[data-action="exportDatabaze"]') && x.offsetHeight > 20; }));
    check('neuloženo: nikde se netvrdí „Uloženo do archivu"', !s.toasty.some(t => /Uloženo do archivu/.test(t)) && s.toasty.some(t => NEUL.test(t)) && !(await p.evaluate(() => /Uloženo/.test(document.getElementById('btn-ulozit-archiv').textContent))), s.toasty);
    check('neuloženo: zpráva zůstala v paměti a formulář hlásí neuložené změny', s.n === 1 && await p.evaluate(() => window.__formDirty === true));
    check('neuloženo: zavření okna se ptá', await p.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; }));
    if (process.env.SNIMKY) await p.screenshot({ path: process.env.SNIMKY + '/01-neulozeno-iphone.png' });
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('#ulz-pruh button')]);
    const z = dl && JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    check('neuloženo: tlačítko stáhne zálohu i s neuloženou zprávou', !!z && z.archiv.length === 1 && z.archiv[0].ev_cislo === 'RE-26-0099');
    // dokument se chová stejně
    await p.evaluate(async () => { window.__formDirty = false; window.__toasty.length = 0; await dokNovy('pouvv'); document.querySelector('#dok-form-obsah [data-dk="stavba"]').value = 'Vymyšlená stavba'; dokZmena(); await dokUlozitRucne(); });
    s = await stav(p);
    check('neuloženo: dokument – žádné „Dokument uložen", zůstává v paměti jako neuložený', !s.toasty.some(t => /Dokument uložen/.test(t)) && s.dok === 1 && await p.evaluate(() => dokNeulozeno()), s.toasty);
    await p.evaluate(async () => { await dokNacist(); });
    check('neuloženo: opětovné načtení dokumentů neuložený dokument nezahodí', (await stav(p)).dok === 1);
    await p.evaluate(async () => { Storage.prototype.setItem = window.__set; window.__putChyba = ''; await saveStore(); await dokZapsat(); });
    await az(p, () => !((document.getElementById('ulz-pruh') || { getAttribute: () => '' }).getAttribute('data-typ')));
    check('po uvolnění místa se uloží a pruh zmizí', (await stav(p)).pruh === '');
    await p.evaluate(() => { window.__formDirty = false; __dokUlozenoGen = __dokGen; }); await znovu(p);
    s = await stav(p);
    check('… a zpráva i dokument jsou po znovuotevření zpátky', s.n === 1 && s.dok === 1, { n: s.n, dok: s.dok });
    await c.close();
  });
  cast('transakce', async () => {
    const c = await kontext(b), p = await stranka(c);
    const r = await p.evaluate(async () => { window.__putChyba = 'jednou'; archiv.unshift({ uid: 'a1', ev_cislo: 'T-1', data: { ev_cislo: 'T-1' } }); STORE.archiv = archiv; const ok = await saveStore(); return ok; });
    check('přerušená transakce: zapsala se kopie, výsledek je „uloženo"', r === true);
    check('přerušená transakce: idbSetMulti chybu hlásí', (await p.evaluate(async () => { window.__putChyba = 'jednou'; return idbSetMulti({ t: 1 }); })) === false);
    await p.evaluate(() => { window.__putChyba = 'vzdy'; archiv.unshift({ uid: 'a2', ev_cislo: 'T-2', data: { ev_cislo: 'T-2' } }); STORE.archiv = archiv; return saveStore(); });
    await znovu(p);
    check('databáze zápis nevzala: další start použije novější kopii', (await stav(p)).ev.join() === 'T-2,T-1', (await stav(p)).ev);
    check('… a databázi doplní', ((await db(p, 'archiv')) || []).length === 2);
    await c.close();
  });

  // ═ 4) pomalá databáze: 12 zpráv v databázi, 8 v kopii ═
  for (const [ms, znacky] of [[4000, false], [10000, true]]) cast('pomala' + ms, async () => {
    const c = await kontext(b), p = await prazdnaStranka(c);
    const A = rozs(1, 12).reverse().map(i => zpr(i)), B = A.slice(4).map(z => JSON.parse(JSON.stringify(z)));
    const I = Object.assign(store(A), { dok_dokumenty: [dokl(1), dokl(2), dokl(3)], dok_zapsano: '2026-01-05T00:00:00.000Z' }), LS = store(B);
    if (znacky) { I.store_zapsano = '2026-01-05T00:00:00.000Z'; LS._zapsano = '2026-01-03T00:00:00.000Z'; }
    await seed(p, { idb: I, ls: LS, lsDok: { _zapsano: '2026-01-03T00:00:00.000Z', dokumenty: [dokl(1)], vzory: [], vzorySkryte: [], osoby: [], rozvOblibene: [], rozvObjekty: [] } });
    if (znacky) await p.evaluate(() => localStorage.setItem('revize_el_store_zapis', '2026-01-05T00:00:00.000Z'));
    await p.evaluate(ms => { localStorage.setItem('t_zpozdi', ms); localStorage.setItem('t_brana', 1); }, ms);   // nejdřív za ms a až po úpravách
    await p.goto(URL); await hotovo(p);
    const n = (ms / 1000) + ' s: ';
    let s = await stav(p);
    check(n + 'zatím nouzová kopie (8 zpráv) a pruh „Databáze se otevírá pomalu, čekám"', s.n === 8 && s.pruh === 'ceka' && await p.evaluate(() => /Databáze se otevírá pomalu, čekám/.test(document.getElementById('ulz-pruh').textContent)), { n: s.n, pruh: s.pruh });
    if (process.env.SNIMKY && ms === 10000) await p.screenshot({ path: process.env.SNIMKY + '/02-pomala-databaze.png' });
    // uložit novou zprávu, upravit jednu, jednu smazat, rozepsat další
    await p.evaluate(async () => {
      novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0100'; document.getElementById('f_misto').value = 'Nový dům'; saveToArchiv();
      const u = archiv.find(z => z.uid === 'z3'); u.misto = u.data.misto = 'Dům 3 upravený'; archiv.splice(archiv.findIndex(z => z.uid === 'z2'), 1); STORE.archiv = archiv; saveStore();
      DOK.dokumenty.unshift({ uid: 'd9', typ: 'pouvv', cislo: 'POUVV-0009', data: { cislo: 'POUVV-0009' } }); dokZapsat();
      showScreen('form'); const m = document.getElementById('f_misto'); m.value = 'Rozepsané místo'; m.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await pust(p);
    s = await stav(p);
    const ma = await p.evaluate(() => ({ z3: (archiv.find(z => z.uid === 'z3') || {}).misto, z2: archiv.some(z => z.uid === 'z2'), rozepsane: document.getElementById('f_misto').value, dirty: window.__formDirty }));
    check(n + 'po otevření databáze 12 − 1 smazaná + 1 nová = 12 zpráv, pruh zmizel', s.n === 12 && s.pruh === '', { n: s.n, pruh: s.pruh });
    check(n + 'úprava i smazání z nouzové podoby platí', ma.z3 === 'Dům 3 upravený' && !ma.z2, ma);
    check(n + 'rozepsaná zpráva se neztratila', ma.rozepsane === 'Rozepsané místo' && ma.dirty === true);
    check(n + 'dokumenty sloučené (3 + 1)', s.dok === 4, s.dok);
    const da = (await db(p, 'archiv')) || [];
    check(n + 'v databázi je 12 zpráv včetně těch, které kopie neznala', da.length === 12 && ['z12', 'z11', 'z10', 'z9'].every(u => da.some(z => z.uid === u)), da.length);
    await p.evaluate(() => { window.__formDirty = false; localStorage.removeItem('revize_el_autosave'); localStorage.setItem('t_zpozdi', 0); localStorage.removeItem('t_brana'); }); await znovu(p);
    s = await stav(p);
    check(n + 'po znovuotevření beze ztráty', s.n === 12 && s.dok === 4 && !p.__err.length, { n: s.n, dok: s.dok, e: p.__err });
    await c.close();
  });
  cast('pomala beze zmen', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c), A = rozs(1, 5).map(i => zpr(i));
    const I = store(A); await seed(p, { idb: I, ls: store(A.slice(0, 2)) });
    await p.evaluate(() => { localStorage.setItem('t_zpozdi', 4000); localStorage.setItem('t_brana', 1); }); await p.goto(URL); await hotovo(p); await pust(p);
    check('pomalá databáze bez úprav: načte se 5 zpráv a nic se do ní nezapíše', (await stav(p)).n === 5 && (await db(p, 'store_zapsano')) === undefined && JSON.stringify(await db(p, 'archiv')) === JSON.stringify(A));
    await c.close();
  });
  cast('stret', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c);
    const novejsi = zpr(1, { misto: 'Novější v databázi', timestamp: '2026-02-01T00:00:00.000Z' });
    await seed(p, { idb: store([zpr(2), novejsi]), ls: store([zpr(2), zpr(1)]) });
    await p.evaluate(() => localStorage.setItem('t_brana', 1)); await p.goto(URL); await hotovo(p);
    await p.evaluate(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); setFormReadOnly(false); document.getElementById('f_misto').value = 'Upraveno v nouzi'; saveToArchiv(); });
    await dopsano(p);
    const nz = await p.evaluate(() => ({ kopie: JSON.parse(localStorage.getItem('revize_el_store')).archiv.filter(z => z.uid === 'z1').map(z => z.misto).join(), denik: !!JSON.parse(localStorage.getItem('revize_el_store'))._nouze, zavrena: __dbZavrena(), stav: ULZ.stav }));
    check('střet: úprava je v nouzové kopii a databáze je pořád zavřená', nz.kopie === 'Upraveno v nouzi' && nz.denik && nz.zavrena && nz.stav === 'ceka', nz);
    await pust(p); await az(p, () => __toasty.some(t => /Databáze se otevřela/.test(t)));
    const s = await stav(p), m = await p.evaluate(() => archiv.filter(z => z.ev_cislo === 'RE-26-0001').map(z => z.misto).sort());
    check('střet téže zprávy: zůstanou obě verze', m.join('|') === 'Novější v databázi|Upraveno v nouzi' && s.n === 3, m);
    check('střet: program to řekne a zprávu jmenuje', s.toasty.some(t => /RE-26-0001/.test(t) && /obě verze/.test(t)), s.toasty);
    check('střet: otevřený formulář patří k té mojí verzi', await p.evaluate(() => (archiv.find(z => z.uid === window.__openZpravaUid) || {}).misto === 'Upraveno v nouzi'));
    await c.close();
  });

  // ═ 5) databáze se neotevře vůbec, sloučí se až příště ═
  cast('nikdy', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c), A = rozs(1, 6).map(i => zpr(i));
    await seed(p, { idb: store(A), ls: store(A.slice(0, 3)) });
    await p.evaluate(() => localStorage.setItem('t_zpozdi', -1)); await p.goto(URL); await hotovo(p);
    await p.evaluate(() => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0200'; document.getElementById('f_misto').value = 'Bez databáze'; window.__toasty.length = 0; ulozitDoArchivu(); });
    await az(p, () => __toasty.some(t => /Uloženo do archivu/.test(t)));
    let s = await stav(p);
    check('bez databáze: uložení do kopie platí a program nabízí 4 zprávy', s.n === 4 && s.toasty.some(t => /Uloženo do archivu/.test(t)) && s.pruh === 'ceka', s);
    await znovu(p); s = await stav(p);
    check('bez databáze i podruhé: změna v kopii přežila', s.n === 4 && s.ev.includes('RE-26-0200'), s.ev);
    await p.evaluate(() => { localStorage.setItem('t_zpozdi', 0); }); await znovu(p); s = await stav(p);
    check('databáze se příště otevře: 6 + 1 nová zpráva', s.n === 7 && s.ev.includes('RE-26-0200'), s.ev);
    await znovu(p); check('… a podruhé se nic nezdvojí', (await stav(p)).n === 7);
    await c.close();
  });

  // ═ 6) dvě okna ═
  cast('dve okna', async () => {
    const c = await kontext(b), a = await stranka(c), p = await stranka(c);
    const uloz = (x, ev) => x.evaluate(ev => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = ev; document.getElementById('f_misto').value = 'Místo ' + ev; saveToArchiv(); window.__formDirty = false; }, ev);
    const vidi = (x, ...ev) => az(x, ev => ev.every(e => archiv.some(z => z.ev_cislo === e)), ev);
    await uloz(a, 'A-1'); await vidi(p, 'A-1'); await uloz(p, 'B-1'); await vidi(a, 'A-1', 'B-1');
    check('dvě okna: obě zprávy vidí obě okna', (await stav(a)).n === 2 && (await stav(p)).n === 2);
    // okno A se nemůže uložit, B mezitím uloží
    await a.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'revize_el_store') throw new DOMException('plno', 'QuotaExceededError'); return window.__set.call(this, k, v); }; window.__putChyba = 'vzdy'; });
    await uloz(a, 'A-2'); await dopsano(a); await az(a, () => ULZ_STORE.neulozeno && !!ULZ_STORE.zaklad); await uloz(p, 'B-2'); await dopsano(p); await vidi(a, 'B-2');
    check('dvě okna: neuložená zpráva v okně A nezmizí, když uloží okno B', (await stav(a)).ev.slice().sort().join() === 'A-1,A-2,B-1,B-2', (await stav(a)).ev);
    await a.evaluate(() => { Storage.prototype.setItem = window.__set; window.__putChyba = ''; return saveStore(); }); await dopsano(a); await vidi(p, 'A-1', 'A-2', 'B-1', 'B-2'); await dopsano(p);
    check('… a po uložení jsou všechny čtyři i v okně B a v databázi', (await stav(p)).n === 4 && (await db(p, 'archiv')).length === 4, (await stav(p)).ev);
    await c.close();
  });

  await Promise.all(bezi);
  await b.close();
  console.log(res.some(r => r[0] === '❌') ? 'NĚCO SELHALO' : 'vše v pořádku');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
