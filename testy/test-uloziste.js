// Ukládání dat (v9.174, blok „ÚLOŽIŠTĚ ZPRÁV A DOKUMENTŮ", prefix ulz).
// Plné úložiště na iPhonu, převod do databáze i jeho selhání, pomalá databáze (4 a 10 s),
// databáze, která se neotevře, selhání transakce, dvě okna, data bez časové značky.
// Vše vymyšlené. Proti předchozímu vydání: PORT=8902 (tam mají hlavní kontroly padat).
const T = __dirname + '/', PORT = process.env.PORT || 8901, fs = require('fs');
const { chromium } = require(T + 'pw');
const res = []; const check = (n, ok, d) => { const r = (ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''); res.push(r); console.log(r); };
const w = ms => new Promise(r => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const IOS = { userAgent: UA, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const URL = 'http://127.0.0.1:' + PORT + '/index.html';

// zpozdi: ms, o které se zdrží otevření databáze (-1 = nikdy). Čte se z localStorage t_zpozdi,
// takže se dá měnit mezi načteními. t_put: 'vzdy' | 'jednou' = zápis do databáze se přeruší.
const INIT = () => {
  if (location.protocol === 'about:') return;
  delete window.showSaveFilePicker;   // v headless by čekal na dialog
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
  window.__toasty = []; window.__alerty = []; window.alert = t => { window.__alerty.push(String(t)); }; window.confirm = () => true;
  const zp = +(localStorage.getItem('t_zpozdi') || 0);
  if (zp && window.indexedDB) {
    const orig = indexedDB.open.bind(indexedDB);
    IDBFactory.prototype.open = function (...a) {
      const q = {}; if (zp < 0) return q;
      setTimeout(() => { const r = orig(...a);
        r.onupgradeneeded = e => q.onupgradeneeded && q.onupgradeneeded(e);
        r.onsuccess = e => { q.result = r.result; q.onsuccess && q.onsuccess(e); };
        r.onerror = e => q.onerror && q.onerror(e); }, zp);
      return q;
    };
  }
  window.__putChyba = localStorage.getItem('t_put') || '';
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (v, k) {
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
async function stranka(c, cekej) { const p = await c.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept().catch(() => {})); await p.goto(URL); await w(cekej || 1200); return p; }
const znovu = async (p, ms) => { await p.goto('about:blank'); await p.goto(URL); await w(ms || 1200); };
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
    await w(600);
    check('iPhone: 14 zpráv s fotkou 600 kB v paměti', r === 14, r);
    await p.evaluate(() => { window.__formDirty = false; });
    await znovu(p);
    const s = await stav(p);
    check('iPhone: po znovuotevření je všech 14 zpráv', s.n === 14, s.n);
    check('iPhone: zprávy mají celé fotky', (await p.evaluate(() => archiv.filter(z => (z.data.foto || '').length >= 600000).length)) === 14);
    // dokumenty
    await p.evaluate(async () => { await dokNacist(); for (let i = 1; i <= 12; i++) DOK.dokumenty.push({ uid: 'd' + i, typ: 'pouvv', cislo: 'POUVV-' + i, data: { cislo: 'POUVV-' + i, stavba: 'x'.repeat(600000) } }); await dokZapsat(); });
    await znovu(p);
    check('iPhone: 12 dokumentů po 600 kB přežije znovuotevření', (await stav(p)).dok === 12, (await stav(p)).dok);
    // obnova zálohy
    await p.evaluate(() => { const a = []; for (let i = 1; i <= 20; i++) a.push({ uid: 'o' + i, typ: 'elektro', ev_cislo: 'OB-' + i, misto: 'Obnova ' + i, data: { typ: 'elektro', ev_cislo: 'OB-' + i, foto: 'y'.repeat(400000) }, timestamp: '2026-01-01T00:00:00.000Z' });
      window.__toasty.length = 0; return obnovZeZalohy({ _format: 'revize-el-backup', technik: { jmeno: 'Jan Zkušební' }, archiv: a, dokumentace: { dokumenty: [] } }); });
    await w(500);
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
    await p.goto(URL); await w(1500);
    let s = await stav(p);
    check('převod selhal: program pokračuje se všemi daty', s.n === 3 && s.dok === 2, { n: s.n, dok: s.dok });
    check('převod selhal: program to řekne', s.toasty.some(t => /nepodařilo převést/.test(t)), s.toasty);
    check('převod selhal: původní kopie zůstala beze změny', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS));
    await p.evaluate(async () => { archiv[0].misto = 'Změněno po selhání'; await saveStore(); });
    await p.evaluate(() => localStorage.setItem('t_put', '')); await znovu(p, 1500);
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
    await p.goto(URL); await w(1200);
    check('data bez značky (v9.173): otevření nic nepřepíše', (await p.evaluate(() => localStorage.getItem('revize_el_store'))) === JSON.stringify(LS) &&
      JSON.stringify(await db(p, 'archiv')) === JSON.stringify(LS.archiv) && (await db(p, 'store_zapsano')) === undefined);
    await c.close();
  });

  // ═ 3) nikam se neuloží ═
  cast('plno', async () => {
    const c = await kontext(b, IOS), p = await stranka(c);
    await p.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^revize_el_(store|dok)$/.test(k)) throw new DOMException('plno', 'QuotaExceededError'); return window.__set.call(this, k, v); }; window.__putChyba = 'vzdy';
      novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0099'; document.getElementById('f_misto').value = 'Dům bez místa'; showScreen('form'); window.__toasty.length = 0; ulozitDoArchivu(); });
    await w(700);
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
    await w(300);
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
    await p.evaluate(ms => localStorage.setItem('t_zpozdi', ms), ms);
    await p.goto(URL); await w(3500);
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
    await w(ms - 3500 + 1800);
    s = await stav(p);
    const ma = await p.evaluate(() => ({ z3: (archiv.find(z => z.uid === 'z3') || {}).misto, z2: archiv.some(z => z.uid === 'z2'), rozepsane: document.getElementById('f_misto').value, dirty: window.__formDirty }));
    check(n + 'po otevření databáze 12 − 1 smazaná + 1 nová = 12 zpráv, pruh zmizel', s.n === 12 && s.pruh === '', { n: s.n, pruh: s.pruh });
    check(n + 'úprava i smazání z nouzové podoby platí', ma.z3 === 'Dům 3 upravený' && !ma.z2, ma);
    check(n + 'rozepsaná zpráva se neztratila', ma.rozepsane === 'Rozepsané místo' && ma.dirty === true);
    check(n + 'dokumenty sloučené (3 + 1)', s.dok === 4, s.dok);
    const da = (await db(p, 'archiv')) || [];
    check(n + 'v databázi je 12 zpráv včetně těch, které kopie neznala', da.length === 12 && ['z12', 'z11', 'z10', 'z9'].every(u => da.some(z => z.uid === u)), da.length);
    await p.evaluate(() => { window.__formDirty = false; localStorage.removeItem('revize_el_autosave'); localStorage.setItem('t_zpozdi', 0); }); await znovu(p);
    s = await stav(p);
    check(n + 'po znovuotevření beze ztráty', s.n === 12 && s.dok === 4 && !p.__err.length, { n: s.n, dok: s.dok, e: p.__err });
    await c.close();
  });
  cast('pomala beze zmen', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c), A = rozs(1, 5).map(i => zpr(i));
    const I = store(A); await seed(p, { idb: I, ls: store(A.slice(0, 2)) });
    await p.evaluate(() => localStorage.setItem('t_zpozdi', 4000)); await p.goto(URL); await w(5800);
    check('pomalá databáze bez úprav: načte se 5 zpráv a nic se do ní nezapíše', (await stav(p)).n === 5 && (await db(p, 'store_zapsano')) === undefined && JSON.stringify(await db(p, 'archiv')) === JSON.stringify(A));
    await c.close();
  });
  cast('stret', async () => {
    const c = await kontext(b), p = await prazdnaStranka(c);
    const novejsi = zpr(1, { misto: 'Novější v databázi', timestamp: '2026-02-01T00:00:00.000Z' });
    await seed(p, { idb: store([zpr(2), novejsi]), ls: store([zpr(2), zpr(1)]) });
    await p.evaluate(() => localStorage.setItem('t_zpozdi', 4000)); await p.goto(URL); await w(3400);
    await p.evaluate(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z1')); setFormReadOnly(false); document.getElementById('f_misto').value = 'Upraveno v nouzi'; saveToArchiv(); });
    await w(2600);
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
    await p.evaluate(() => localStorage.setItem('t_zpozdi', -1)); await p.goto(URL); await w(3500);
    await p.evaluate(() => { novaZprava('elektro'); document.getElementById('f_ev_cislo').value = 'RE-26-0200'; document.getElementById('f_misto').value = 'Bez databáze'; window.__toasty.length = 0; ulozitDoArchivu(); });
    let s = await stav(p);
    check('bez databáze: uložení do kopie platí a program nabízí 4 zprávy', s.n === 4 && s.toasty.some(t => /Uloženo do archivu/.test(t)) && s.pruh === 'ceka', s);
    await znovu(p, 3500); s = await stav(p);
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
    await uloz(a, 'A-1'); await w(500); await uloz(p, 'B-1'); await w(500);
    check('dvě okna: obě zprávy vidí obě okna', (await stav(a)).n === 2 && (await stav(p)).n === 2);
    // okno A se nemůže uložit, B mezitím uloží
    await a.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'revize_el_store') throw new DOMException('plno', 'QuotaExceededError'); return window.__set.call(this, k, v); }; window.__putChyba = 'vzdy'; });
    await uloz(a, 'A-2'); await w(500); await uloz(p, 'B-2'); await w(700);
    check('dvě okna: neuložená zpráva v okně A nezmizí, když uloží okno B', (await stav(a)).ev.slice().sort().join() === 'A-1,A-2,B-1,B-2', (await stav(a)).ev);
    await a.evaluate(() => { Storage.prototype.setItem = window.__set; window.__putChyba = ''; return saveStore(); }); await w(600);
    check('… a po uložení jsou všechny čtyři i v okně B a v databázi', (await stav(p)).n === 4 && (await db(p, 'archiv')).length === 4, (await stav(p)).ev);
    await c.close();
  });

  await Promise.all(bezi);
  await b.close();
  console.log(res.some(r => r[0] === '❌') ? 'NĚCO SELHALO' : 'vše v pořádku');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
