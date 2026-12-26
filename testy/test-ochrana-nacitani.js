// v9.178 — Ochrana dat při načítání, obnově a zálohování (prefix ozd).
//  A načtení zprávy přes rozepsanou · B obnova jiným souborem / poškozenou zálohou ·
//  C přehled „teď máte / v záloze je" a ZPĚT · D automatická záloha a mazání starých ·
//  E interní údaje rozvaděče při převzetí od kolegy · F fotky · K úplné kolo.
// Jde pustit i proti předchozí verzi: PORT=8902 (chyby se tam ukážou jako ❌).
// CAST=a|b|c|d|e|f|k = jen jeden oddíl. Všechna data vymyšlená.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html', CAST = process.env.CAST || '';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300)));
const w = ms => new Promise(r => setTimeout(r, ms));

const zpr = (i, o) => { const ev = 'RE-26-' + String(i).padStart(4, '0'); return Object.assign({ uid: 'z' + i, typ: 'elektro', podtyp: 'dum', ev_cislo: ev, misto: 'Dům ' + i, datum: '2026-05-0' + (i % 9 + 1), vysledek: '', stav: '', timestamp: '2026-05-01T10:00:00.000Z',
  data: { typ: 'elektro', podtyp: 'dum', ev_cislo: ev, misto: 'Dům ' + i, zahajeni: '2026-05-01', popis: 'Popis ' + i } }, o); };
const FOTO = 'data:image/jpeg;base64,' + 'A'.repeat(40000);
const ROZV = () => ({ uid: 'r1', typ: 'rozv', cislo: 'ROZ-0001', vytvoreno: '2026-06-01T08:00:00.000Z', upraveno: '2026-06-01T08:00:00.000Z', data: { cislo: 'ROZ-0001', oznaceni: 'RH1', model: 1, objekt: 'ob1', druh: 'rekonstrukce', interni: { vyrobce: 'Stará dílna', pozn: 'zákazník dluží schéma' }, skrin: null,
  rady: [{ prvky: [{ uid: 'p1', p: { kat: 'FA', nazev: 'Jistič', In: 16, sirka: 1 }, ozn: '-FA1', puvod: 'puvodni' }, { uid: 'p2', p: { kat: 'FA', nazev: 'Jistič', In: 10, sirka: 1 }, ozn: '-FA2', puvod: 'novy' }, { uid: 'p3', p: { kat: 'FA', nazev: 'Jistič', In: 6, sirka: 1 }, ozn: '-FA3', puvod: 'puvodni' }] }] } });
const DATA = () => ({
  store: { technik: { jmeno: 'Jan Vymyšlený', osvedceni: 'EV-1' }, pristroje: [{ nazev: 'Měřák A', vyrCislo: 'A1', kalibrace: 'K1', platnost: '2027-01-01' }, { nazev: 'Měřák B', vyrCislo: 'B2', kalibrace: '', platnost: '' }],
    archiv: [zpr(1), zpr(2, { data: Object.assign(zpr(2).data, { zavady: [{ kod: 'C1', popis: 'Vada' }] }) }), zpr(3)], odberatele: [{ id: 'o1', nazev: 'Firma Alfa' }, { id: 'o2', nazev: 'Firma Beta' }], snippety: [{ id: 's1', nazev: 'Text', text: 'x' }],
    plan: { objekty: [{ id: 'pl1', nazev: 'Hala 1', terminy: [{ rok: 2027, polozky: [{ druh: 'EL', mesic: 3, stav: 'plan' }] }] }, { id: 'pl2', nazev: 'Hala 2' }], technici: [], slozky: [{ id: 'sl1', typ: 'budova', nazev: 'Areál', rodic: '' }], nastaveni: { rokOd: 2024, pocetLet: 12 }, migraceSkupin: true, otevrene: {} },
    tisk: { mistoTucne: false }, zodNast: { zap: true }, zodProtokoly: [{ uid: 'q1', zprava: 'z2', vytvoreno: '2026-05-02T10:00:00.000Z', zmeneno: '2026-05-02T10:00:00.000Z', radky: { 0: { oprava: 'Opraveno' } } }], tisk_migrace_kolonky: 1 },
  dok: { dokumenty: [ROZV(), { uid: 'd2', typ: 'pouvv', cislo: 'POUVV-0001', vytvoreno: '2026-06-01T08:00:00.000Z', upraveno: '2026-06-01T08:00:00.000Z', data: { cislo: 'POUVV-0001', stavba: 'Kotelna' } }], vzory: [], vzorySkryte: [], osoby: [{ jmeno: 'Petr Zkušební', funkce: 'člen' }], rozvKnihovna: [{ id: 'k1', druh: 'pristroj', kat: 'FA', nazev: 'Můj jistič', sirka: 1, zdroj: 'vlastni' }], rozvOblibene: [], rozvObjekty: [{ id: 'ob1', nazev: 'Bytový dům' }] },
  foto: { rzp: { r1: { 0: { src: FOTO, w: 10, h: 10, op: 0.5, skryto: false, t: '2026-06-02T08:00:00.000Z' } } }, prs: { r1: { a1: { src: FOTO, w: 10, h: 10, t: '2026-06-02T08:00:00.000Z' } } } } });
const ZAL = (o) => Object.assign({ _format: 'revize-el-backup', _version: 1, _timestamp: '2026-12-01T10:00:00.000Z', technik: { jmeno: 'Jan Vymyšlený', osvedceni: 'EV-1' }, pristroje: [DATA().store.pristroje[0]], archiv: [zpr(1), zpr(9)], odberatele: [{ id: 'o1', nazev: 'Firma Alfa' }] }, o);

const POMOC = () => {
  window.__T = {
    w: ms => new Promise(r => setTimeout(r, ms)),
    async nasad(d) {
      Object.keys(d.store).forEach(k => { STORE[k] = d.store[k]; });
      archiv = STORE.archiv; odberatele = STORE.odberatele; await saveStore();
      DOK = Object.assign(dokPrazdny(), d.dok); await dokZapsat(); rozvKnihovnaZmenena();
      for (const co of ['rzp', 'prs']) await fotZapsat(co, fotLsOps(d.foto[co] || {}));
      renderArchiv(); renderOdberatele(); showScreen('home'); await __T.w(150);
    },
    async otisk(bez) {   // všechno, co technik má, kromě údajů o zálohách
      const s = {}; STORE_KEYS.forEach(k => { if (!/^(last_backup_at|archiv_count|auto_zaloha|zacit_novy|knih_zaloha)/.test(k) && (bez || []).indexOf(k) < 0) s[k] = STORE[k]; });
      return JSON.stringify([s, DOK, await fotNacist('rzp'), await fotNacist('prs')]);
    },
    async disk() { const o = {}; for (const k of ['archiv', 'odberatele', 'pristroje', 'technik', 'plan', 'dok_dokumenty', 'dok_rozvKnihovna', 'zodProtokoly']) o[k] = await idbGet(k); return JSON.stringify(o); },
    async zaloha(navic) { const j = JSON.parse(await buildZalohaBlob(navic).text()); delete j._timestamp; return JSON.stringify(j); },
    rozbit(ano) {   // zápis do databáze i localStorage selže
      if (!window.__puvPut) { window.__puvPut = IDBObjectStore.prototype.put; window.__puvSet = Storage.prototype.setItem; }
      IDBObjectStore.prototype.put = ano ? function () { throw new Error('plno'); } : window.__puvPut;
      Storage.prototype.setItem = ano ? function () { throw new Error('plno'); } : window.__puvSet;
    },
    pretahni(txt, jmeno) { const dt = new DataTransfer(); dt.items.add(new File([txt], jmeno || 'soubor.json', { type: 'application/json' })); window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); },
    rozepis() { novaZprava('elektro'); showScreen('form'); const s = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; s('f_ev_cislo', 'RE-26-0777'); s('f_misto', 'Rozepsaná chata'); },
    modal: id => { const e = document.getElementById(id); return !!e && e.classList.contains('open') && e.offsetHeight > 0; },
    toast: () => Array.from(document.querySelectorAll('#toast-wrap .toast')).map(e => e.innerText).join(' | ')
  };
};
const SLOZKA = (jmena) => {
  const soub = window.__soubory = {}; (jmena || []).forEach(n => { soub[n] = '{}'; });
  window.__slozka = { name: 'Zálohy', kind: 'directory', queryPermission: async () => 'granted', requestPermission: async () => 'granted',
    values: async function* () { for (const k of Object.keys(soub)) yield { kind: 'file', name: k }; },
    getFileHandle: async n => ({ getFile: async () => ({ text: async () => soub[n] }), createWritable: async () => { let b = ''; return { write: async x => { b = typeof x === 'string' ? x : await x.text(); }, close: async () => { soub[n] = b; } }; } }),
    removeEntry: async n => { delete soub[n]; } };
};

(async () => {
  const b = await chromium.launch(), chyby = [];
  const ctx = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 900 } }); await c.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); window.showSaveFilePicker = undefined; }); return c; };
  const str = async (c, data) => {
    const p = await c.newPage(); p.dotazy = []; p.odp = [];
    p.on('pageerror', e => chyby.push(e.message));
    p.on('dialog', d => { p.dotazy.push(d.type() + ': ' + d.message()); const a = p.odp.length ? p.odp.shift() : true; (a ? d.accept() : d.dismiss()).catch(() => {}); });
    await p.goto(URL); await w(1000); await p.evaluate(POMOC); if (data) await p.evaluate(d => __T.nasad(d), data);
    return p;
  };
  const cast = async (n, fn) => { if (CAST && CAST !== n) return; try { await fn(); } catch (e) { check(n.toUpperCase() + ' oddíl doběhl', false, String(e.message).split('\n')[0]); } };
  const klik = async (p, a) => { await p.click('[data-action="' + a + '"]', { timeout: 1500 }); await w(500); };
  const obnovit = async (p, obsah, jmeno) => {   // tlačítko „Obnovit ze zálohy" a výběr souboru
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => importDatabaze())]);
    await fc.setFiles({ name: jmeno || 'zaloha.json', mimeType: 'application/json', buffer: Buffer.from(typeof obsah === 'string' ? obsah : JSON.stringify(obsah)) }); await w(600);
  };
  const potvrdit = async p => { if (await p.evaluate(() => __T.modal('modal-obnova') && !!document.querySelector('#modal-obnova [data-action="tdObnPotvrdit"]'))) { await klik(p, 'tdObnPotvrdit'); await w(500); } };
  const nacistTl = async (p, d) => { await p.setInputFiles('#json-input', { name: 'z.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }); await w(500); };
  const CIZI = zpr(50).data;

  // ═══ A) NAČTENÍ PŘES ROZEPSANOU ═══════════════════════════════════════
  await cast('a', async () => {
    for (const zp of ['Načíst', 'přetažení']) {
      const c = await ctx(), p = await str(c, DATA());
      const nacti = () => zp === 'Načíst' ? nacistTl(p, CIZI) : p.evaluate(t => __T.pretahni(t), JSON.stringify(CIZI)).then(() => w(500));
      await p.evaluate(() => __T.rozepis());
      await nacti();
      let s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist'), ev: gv('f_ev_cislo'), n: archiv.length, t: (document.getElementById('modal-ozd-nacist') || {}).innerText }));
      check('A ' + zp + ': rozepsaná zpráva se nepřepíše, program se zeptá', s.m && s.ev === 'RE-26-0777' && s.n === 3 && /RE-26-0777/.test(s.t) && /RE-26-0050/.test(s.t), s);
      if (!s.m) { await c.close(); continue; }
      await klik(p, 'tdOzdZrusit');
      s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist'), ev: gv('f_ev_cislo'), mi: gv('f_misto'), n: archiv.length, d: window.__formDirty }));
      check('A ' + zp + ': Zrušit načtení nechá rozepsanou tak, jak je', !s.m && s.ev === 'RE-26-0777' && s.mi === 'Rozepsaná chata' && s.n === 3 && s.d === true, s);
      await nacti(); await klik(p, 'tdOzdUlozit');
      s = await p.evaluate(() => ({ ev: gv('f_ev_cislo'), a: archiv.map(z => z.ev_cislo), mi: (archiv.find(z => z.ev_cislo === 'RE-26-0777') || {}).misto, k: localStorage.getItem('revize_el_autosave') }));
      check('A ' + zp + ': Uložit a načíst — obě zprávy v archivu, ve formuláři nová', s.ev === 'RE-26-0050' && s.mi === 'Rozepsaná chata' && s.a.length === 5, s);
      // bez neuložených změn beze změny
      p.dotazy.length = 0; await p.evaluate(() => otevritZpravu(archiv.findIndex(z => z.uid === 'z1'))); await p.evaluate(() => showScreen('form')); await nacti();
      s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist'), ev: gv('f_ev_cislo') }));
      check('A ' + zp + ': bez neuložených změn žádný nový dotaz', !s.m && s.ev === 'RE-26-0050', s);
      await c.close();
    }
    const c = await ctx(), p = await str(c, DATA());
    if (!(await p.evaluate(() => typeof ozdDriv === 'function'))) throw new Error('chybí');
    await p.evaluate(() => { novaZprava('elektro'); showScreen('form'); }); await nacistTl(p, CIZI);
    check('A čerstvá nevyplněná zpráva se neptá', await p.evaluate(() => !__T.modal('modal-ozd-nacist') && gv('f_ev_cislo') === 'RE-26-0050'));
    // uložení selže
    await p.evaluate(() => { __T.rozepis(); __T.rozbit(true); }); await nacistTl(p, zpr(51).data); await klik(p, 'tdOzdUlozit'); await w(400);
    let s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist'), ev: gv('f_ev_cislo'), t: document.getElementById('modal-ozd-nacist').innerText, n: archiv.some(z => z.ev_cislo === 'RE-26-0051') }));
    check('A uložení rozepsané selže → nic se nenačte a program to řekne', s.m && s.ev === 'RE-26-0777' && !s.n && /nepodařilo uložit/.test(s.t), s);
    await p.evaluate(() => __T.rozbit(false)); await klik(p, 'tdOzdUlozit');
    s = await p.evaluate(() => ({ ev: gv('f_ev_cislo'), a: archiv.map(z => z.ev_cislo).join(), t: document.getElementById('ozd-nac-chyba').textContent, m: __T.modal('modal-ozd-nacist'), st: ULZ.stav, n: [ULZ_STORE.neulozeno, ULZ_DOK.neulozeno] }));
    check('A druhý pokus po uvolnění místa projde', s.ev === 'RE-26-0051' && /RE-26-0777/.test(s.a), s);
    // bez čísla i místa nejde uložit
    await p.evaluate(() => { novaZprava('elektro'); showScreen('form'); document.getElementById('f_ev_cislo').value = ''; const e = document.getElementById('f_adresa'); e.value = 'Dlouhá 1'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    await nacistTl(p, zpr(52).data); await klik(p, 'tdOzdUlozit');
    s = await p.evaluate(() => ({ a: gv('f_adresa'), t: document.getElementById('modal-ozd-nacist').innerText }));
    check('A rozepsaná bez čísla a místa: nenačte se a řekne, co doplnit', s.a === 'Dlouhá 1' && /ev\. číslo|místo/.test(s.t), s);
    await klik(p, 'tdOzdZrusit');
    // číslo už v archivu je a technik dotaz na přepsání zruší → uloží se obě
    await p.evaluate(() => { document.getElementById('f_ev_cislo').value = 'RE-26-0001'; document.getElementById('f_misto').value = 'Jiný dům'; window.__formDirty = true; });
    p.odp = [false]; await nacistTl(p, zpr(53).data); await klik(p, 'tdOzdUlozit');
    s = await p.evaluate(() => archiv.filter(z => z.ev_cislo === 'RE-26-0001').map(z => z.misto).sort().join());
    check('A stejné číslo v archivu: nic se nepřepíše bez souhlasu', s === 'Dům 1,Jiný dům', s);
    // poškozená zpráva
    p.dotazy.length = 0; await p.evaluate(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z3')); showScreen('form'); });
    await nacistTl(p, Object.assign({}, CIZI, { ev_cislo: 'RE-26-0099', rozvadece: [null] }));
    s = await p.evaluate(() => ({ ev: gv('f_ev_cislo'), n: archiv.some(z => z.ev_cislo === 'RE-26-0099') }));
    check('A poškozená zpráva: hláška a otevřená zpráva zůstane', s.ev === 'RE-26-0003' && !s.n && p.dotazy.some(x => /poškozen/.test(x)), [s, p.dotazy]);
    await c.close();
  });

  // ═══ B) OBNOVA JINÝM SOUBOREM ═════════════════════════════════════════
  await cast('b', async () => {
    const c = await ctx(), p = await str(c, DATA());
    const o0 = await p.evaluate(() => __T.otisk()), d0 = await p.evaluate(() => __T.disk());
    const nic = async (n, obsah, re) => {
      p.dotazy.length = 0; await obnovit(p, obsah, 'soubor-test.json'); await potvrdit(p);
      const s = await p.evaluate(() => ({ t: (document.getElementById('modal-obnova') || {}).innerText || '', m: __T.modal('modal-obnova') }));
      const stejne = (await p.evaluate(() => __T.otisk())) === o0 && (await p.evaluate(() => __T.disk())) === d0;
      const hl = (s.m ? s.t : '') + p.dotazy.filter(x => /^alert/.test(x)).join();
      check('B ' + n + ': odmítnuto hláškou, data beze změny', stejne && re.test(hl), (stejne ? '' : 'DATA ZMĚNĚNA ') + hl.replace(/\s+/g, ' '));
      if (!stejne) await p.evaluate(d => __T.nasad(d), DATA());
      if (s.m) await p.evaluate(() => obnZavrit());
    };
    await nic('cizí JSON', { jmeno: 'něco', hodnoty: [1, 2] }, /není záloha/i);
    await nic('pole místo objektu', '[1,2,3]', /není záloha/i);
    await nic('null', 'null', /není záloha/i);
    await nic('nečitelný soubor', '{"_format":"revize-el-backup","archiv":[', /přečíst|poškozen/i);
    await nic('záloha knihovny výrobců', { _format: 'revize-el-knihovna-zaloha', polozky: [] }, /knihovn/);
    await nic('archiv: null', ZAL({ archiv: null }), /poškozen/i);
    await nic('archiv není seznam', ZAL({ archiv: { a: 1 } }), /poškozen/i);
    await nic('prázdná položka archivu', ZAL({ archiv: [zpr(1), null] }), /poškozen/i);
    await nic('zpráva bez obsahu {}', ZAL({ archiv: [{}] }), /poškozen/i);
    await nic('zpráva s poškozeným obsahem', ZAL({ archiv: [zpr(1, { data: 'text' })] }), /poškozen/i);
    await nic('rozváděč null uvnitř zprávy', ZAL({ archiv: [zpr(1, { data: { ev_cislo: 'x', rozvadece: [null] } })] }), /poškozen/i);
    await nic('odběratelé jako text', ZAL({ odberatele: 'Alfa' }), /poškozen/i);
    await nic('profil jako seznam', ZAL({ technik: [] }), /poškozen/i);
    await nic('plán bez objektů v seznamu', ZAL({ plan: { objekty: [null] } }), /poškozen/i);
    await nic('dokument bez dat', ZAL({ dokumentace: { dokumenty: [{ uid: 'x', typ: 'rozv', data: null }] } }), /poškozen/i);
    await nic('dokumentace: null', ZAL({ dokumentace: null }), /poškozen/i);
    await nic('fotky poškozené', ZAL({ prsFoto: { r1: null } }), /poškozen/i);
    if (!(await p.evaluate(() => typeof ozdDriv === 'function'))) { check('B jedna zpráva a balík přes Obnovit nesmažou archiv', false); await c.close(); return; }
    // balík a jedna zpráva → běžné načtení
    p.dotazy.length = 0; await obnovit(p, { _format: 'revize-el-zpravy', zpravy: [zpr(20), zpr(21)] });
    let s = await p.evaluate(() => ({ n: archiv.length, o: odberatele.length, pr: STORE.pristroje.length, j: STORE.technik.jmeno }));
    check('B balík zpráv přes Obnovit = běžné načtení (3 + 2 zprávy, ostatní zůstane)', s.n === 5 && s.o === 2 && s.pr === 2 && s.j === 'Jan Vymyšlený', s);
    await obnovit(p, CIZI);
    s = await p.evaluate(() => ({ n: archiv.length, o: odberatele.length, ev: gv('f_ev_cislo'), a: document.querySelector('.screen.active').id }));
    check('B jedna zpráva přes Obnovit = běžné načtení', s.n === 6 && s.o === 2 && s.ev === 'RE-26-0050' && s.a === 'screen-form', s);
    // chybějící část zůstane, prázdná se vyprázdní, bez _format se pozná podle obsahu
    await p.evaluate(d => __T.nasad(d), DATA());
    const jen = { _version: 1, archiv: [zpr(1)], odberatele: [], dokumentace: { dokumenty: [] } };
    await obnovit(p, jen); await potvrdit(p);
    s = await p.evaluate(() => ({ n: archiv.length, o: odberatele.length, pr: STORE.pristroje.length, j: STORE.technik.jmeno, sn: STORE.snippety.length, pl: STORE.plan.objekty.length, d: DOK.dokumenty.length, ob: DOK.rozvObjekty.length, os: DOK.osoby.length, k: DOK.rozvKnihovna.length }));
    check('B záloha bez hlavičky: přítomné části se obnoví, prázdný seznam vyprázdní', s.n === 1 && s.o === 0 && s.d === 0, s);
    check('B chybějící části zůstanou (profil, přístroje, texty, plán, objekty rozvaděčů, knihovna)', s.pr === 2 && s.j === 'Jan Vymyšlený' && s.sn === 1 && s.pl === 2 && s.ob === 1 && s.os === 1 && s.k === 1, s);
    // stará záloha z 4/2026 (jen čtyři části)
    await p.evaluate(() => obnZavrit()); await p.evaluate(d => __T.nasad(d), DATA());
    await obnovit(p, { _format: 'revize-el-backup', _version: 1, _timestamp: '2026-04-22T10:00:00.000Z', technik: { jmeno: 'Jan Starý' }, pristroje: [], archiv: [{ ev_cislo: 'RE-26-0005', misto: 'Bez dat', typ: 'elektro' }], odberatele: [] }); await potvrdit(p);
    s = await p.evaluate(() => ({ n: archiv.length, j: STORE.technik.jmeno, pl: STORE.plan.objekty.length, d: DOK.dokumenty.length }));
    check('B nejstarší skutečná záloha (duben 2026) jde obnovit', s.n === 1 && s.j === 'Jan Starý' && s.pl === 2 && s.d === 2, s);
    // zápis selže → žádná hláška o úspěchu
    await p.evaluate(() => obnZavrit()); await p.evaluate(d => __T.nasad(d), DATA());
    await obnovit(p, ZAL()); await p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); __T.rozbit(true); }); await potvrdit(p); await w(400);
    s = await p.evaluate(() => ({ t: __T.toast(), pruh: !!document.getElementById('ulz-pruh') }));
    check('B zápis selže: program úspěch nehlásí a varuje', !/úspěšně|✓/.test(s.t) && /neulož|nezapsal/i.test(s.t) && s.pruh, s);
    await p.evaluate(() => __T.rozbit(false));
    // poškozená nejnovější záloha ve složce se přeskočí
    s = await p.evaluate(async q => { (0, eval)('(' + q.f + ')')(); window.__soubory['revize-el-zaloha-2026-12-20_10-00.json'] = JSON.stringify(q.d); window.__soubory['revize-el-zaloha-2026-12-21_10-00.json'] = JSON.stringify(q.v); const r = await obnCtiSlozku(window.__slozka); return { n: r.zaloha && r.zaloha.nazev, v: r.vynechane }; }, { f: SLOZKA.toString(), d: ZAL(), v: ZAL({ archiv: [null] }) });
    check('B poškozená záloha ve složce se přeskočí a řekne se to', s.n === 'revize-el-zaloha-2026-12-20_10-00.json' && (s.v || []).length === 1, s);
    await c.close();
  });

  // ═══ C) PŘEHLED A ZPĚT ════════════════════════════════════════════════
  await cast('c', async () => {
    const c = await ctx(), p = await str(c, DATA());
    const novejsi = zpr(1); novejsi.data.popis = 'Starší podoba';
    const Z = ZAL({ archiv: [novejsi, zpr(9)], technik: { jmeno: 'Petr Jiný' }, dokumentace: { dokumenty: [], rozvKnihovna: [], rozvKnihovnaBezImportu: true }, zodProtokoly: [], prsFoto: { r1: { b1: { src: FOTO + 'BB', w: 5, h: 5, t: '2026-07-01T00:00:00.000Z' } } } });
    const o0 = await p.evaluate(() => __T.otisk());
    await obnovit(p, Z);
    let s = await p.evaluate(() => ({ m: __T.modal('modal-obnova'), t: document.getElementById('obn-obsah').innerText.replace(/\s+/g, ' '), z: Array.from(document.querySelectorAll('.ozd-ztrata, .ozd-jine')).map(e => e.innerText.replace(/\s+/g, ' ')), n: archiv.length }));
    check('C přehled „Teď máte / V záloze je" před obnovou, zatím nic', s.m && /Teď máte/i.test(s.t) && /V záloze je/i.test(s.t) && s.n === 3, s.t);
    const Z1 = s.z.join(' # ');
    check('C ztráta zpráv jmenovitě (RE-26-0002, RE-26-0003)', /Zprávy/.test(Z1) && /RE-26-0002/.test(Z1) && /RE-26-0003/.test(Z1), Z1);
    check('C ztráta odběratele a přístroje', /Firma Beta/.test(Z1) && /Měřák B/.test(Z1), Z1);
    check('C ztráta dokumentů a protokolu, jiný profil', /tvorba dokumentace\) 2 0/.test(Z1) && /ROZ-0001/.test(Z1) && /POUVV-0001/.test(Z1) && /Protokoly/.test(Z1) && /Profil/.test(Z1), Z1);
    check('C stejná zpráva s jiným obsahem je označená', /jin(á|ou) (podoba|podobu)/i.test(s.t) && /RE-26-0001/.test(s.t), s.t);
    check('C co v záloze není, zůstane', /zůstane/.test(s.t) && /Plán/.test(s.t));
    if (!s.m) throw new Error('chybí přehled');
    await klik(p, 'tdObnZavrit');
    check('C Zrušit: data beze změny', (await p.evaluate(() => __T.otisk())) === o0);
    await obnovit(p, Z); await potvrdit(p); await w(400);
    s = await p.evaluate(() => ({ n: archiv.length, t: __T.toast(), r: (document.getElementById('ozd-zpet') || {}).innerText }));
    check('C po obnově hláška se ZPĚT a řádek na úvodu', s.n === 2 && /úspěšně obnovena/.test(s.t) && /ZPĚT/.test(s.t) && /Vrátit/i.test(s.r), s);
    await p.evaluate(() => { obnZavrit(); Array.from(document.querySelectorAll('.toast button')).find(x => x.textContent === 'ZPĚT').click(); }); await w(900);
    check('C ZPĚT vrátí přesně předchozí stav (i dokumenty, protokoly a fotky)', (await p.evaluate(() => __T.otisk())) === o0);
    await p.reload(); await w(1000); await p.evaluate(POMOC);
    check('C stav po ZPĚT je i na disku', (await p.evaluate(() => __T.otisk())) === o0);
    // Ctrl+Z
    await obnovit(p, Z); await potvrdit(p); await p.evaluate(() => { obnZavrit(); document.activeElement.blur(); }); await p.keyboard.press('Control+z'); await w(900);
    check('C Ctrl+Z vrátí obnovu', (await p.evaluate(() => __T.otisk())) === o0);
    // mezitím přibyla zpráva → ZPĚT zmizí
    await obnovit(p, Z); await potvrdit(p); await p.evaluate(async () => { obnZavrit(); archiv.unshift({ uid: 'nova', typ: 'elektro', ev_cislo: 'RE-26-0500', misto: 'Přibylo', data: { ev_cislo: 'RE-26-0500' } }); STORE.archiv = archiv; await saveStore(); }); await w(1500);
    s = await p.evaluate(() => ({ t: __T.toast(), r: (document.getElementById('ozd-zpet') || {}).innerText }));
    check('C po nové zprávě se ZPĚT přestane nabízet', !/ZPĚT/.test(s.t) && !/Vrátit/i.test(s.r || ''), s);
    await p.keyboard.press('Control+z'); await w(500);
    check('C ani Ctrl+Z novou zprávu nesmaže', await p.evaluate(() => archiv.some(z => z.uid === 'nova')));
    // změna v jiném okně: ZPĚT to pozná
    await p.evaluate(d => __T.nasad(d), DATA()); await obnovit(p, Z); await potvrdit(p); await p.evaluate(() => { obnZavrit(); window.__f = Array.from(document.querySelectorAll('.toast button')).filter(x => x.textContent === 'ZPĚT').pop(); });
    const p2 = await str(c); await p2.evaluate(async () => { odberatele.push({ id: 'nove', nazev: 'Z druhého okna' }); STORE.odberatele = odberatele; await saveStore(); }); await p.evaluate(() => window.__f.click()); await w(900);
    check('C změna z jiného okna se přes ZPĚT neztratí', await p.evaluate(() => STORE.odberatele.some(o => o.id === 'nove')));
    await p2.close();
    // otevřená zpráva se po obnově sama nezapíše
    await p.evaluate(d => __T.nasad(d), DATA()); await p.evaluate(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z3')); showScreen('form'); });
    await obnovit(p, Z); await potvrdit(p);
    s = await p.evaluate(() => { obnZavrit(); const a = document.querySelector('.screen.active').id; saveToArchiv(); return { a, u: archiv.map(z => z.uid).join() }; });
    check('C otevřená zpráva se po obnově zavře a do archivu se sama nezapíše', s.a !== 'screen-form' && s.u === 'z1,z9', s);
    await p.evaluate(() => novaZprava('elektro')); await p.evaluate(() => { document.getElementById('f_ev_cislo').value = 'RE-26-0600'; saveToArchiv(); });
    check('C nová zpráva po obnově se uloží normálně', await p.evaluate(() => archiv.some(z => z.ev_cislo === 'RE-26-0600')));
    // rozepsaná zpráva při obnově
    await p.evaluate(d => __T.nasad(d), DATA()); await p.evaluate(() => __T.rozepis()); await obnovit(p, Z);
    s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist'), o: __T.modal('modal-obnova'), n: archiv.length }));
    check('C obnova při rozepsané zprávě se nejdřív zeptá', s.m && !s.o && s.n === 3, s);
    await klik(p, 'tdOzdZrusit');
    check('C zrušení nechá rozepsanou i data', await p.evaluate(() => gv('f_ev_cislo') === 'RE-26-0777' && window.__formDirty && archiv.length === 3));
    await obnovit(p, Z); await klik(p, 'tdOzdUlozit');
    s = await p.evaluate(() => ({ t: document.getElementById('obn-obsah').innerText, m: __T.modal('modal-obnova') }));
    check('C uložená rozepsaná je v přehledu mezi ztrátami', s.m && /RE-26-0777/.test(s.t), s.t);
    await potvrdit(p); await p.evaluate(() => { obnZavrit(); return ozdZpetProvest(); }); await w(700);
    check('C ZPĚT vrátí i ji', await p.evaluate(() => archiv.some(z => z.ev_cislo === 'RE-26-0777')));
    // neuložený dokument při obnově
    await p.evaluate(d => __T.nasad(d), DATA()); await p.evaluate(async () => { await dokOtevrit('d2'); await __T.w(200); const e = dokForm().querySelector('[data-dk="stavba"]'); e.value = 'Kotelna 2'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    await obnovit(p, Z); s = await p.evaluate(() => ({ m: __T.modal('modal-ozd-nacist') })); await klik(p, 'tdOzdUlozit');
    check('C obnova při neuloženém dokumentu se zeptá a uloží ho', s.m && await p.evaluate(() => (DOK.dokumenty.find(x => x.uid === 'd2') || {}).data.stavba === 'Kotelna 2'));
    await p.evaluate(() => { obnZavrit(); showScreen('home'); });
    // druhé okno s otevřenou zprávou
    await p.evaluate(d => __T.nasad(d), DATA()); const p3 = await str(c); await p3.evaluate(() => { otevritZpravu(archiv.findIndex(z => z.uid === 'z3')); showScreen('form'); }); await w(300);
    await obnovit(p, Z); await potvrdit(p); await w(700);
    s = await p3.evaluate(() => { saveToArchiv(); return { a: document.querySelector('.screen.active').id, u: archiv.map(z => z.uid).join() }; });
    check('C ani otevřená zpráva v jiném okně se sama nezapíše', s.a !== 'screen-form' && s.u === 'z1,z9', s);
    await p3.close(); await p.evaluate(() => obnZavrit());

    // plán od kolegy
    await p.evaluate(d => __T.nasad(d), DATA()); const pl0 = await p.evaluate(() => { otevritPlan(); return JSON.stringify(STORE.plan); });
    for (const [n, pl] of [['bez seznamu objektů', { slozky: [] }], ['objekty: null', { objekty: null }], ['objekty jako text', { objekty: 'x' }], ['prázdná položka', { objekty: [{ id: 'a', nazev: 'A' }, null] }], ['plán null', null]]) {
      p.dotazy.length = 0; await p.evaluate(x => planNacistData({ _format: 'revize-el-plan', plan: x }), pl); await w(150);
      check('C plán ' + n + ': odmítnut, stávající zůstane', (await p.evaluate(() => JSON.stringify(STORE.plan))) === pl0 && p.dotazy.length === 1 && /^alert/.test(p.dotazy[0]), p.dotazy);
      await p.evaluate(t => { STORE.plan = JSON.parse(t); return saveStore(); }, pl0);
    }
    const PL = { _format: 'revize-el-plan', _technik: 'Karel Kolega', _timestamp: '2026-12-01T10:00:00.000Z', plan: { objekty: [{ id: 'kk', nazev: 'Hala kolegy' }], technici: [], nastaveni: { rokOd: 2024, pocetLet: 12 }, migraceSkupin: true } };
    await p.evaluate(x => planNacistData(x), PL); await w(500);
    s = await p.evaluate(() => ({ o: STORE.plan.objekty.map(x => x.nazev).join(), t: __T.toast() }));
    check('C po načtení plánu hláška se ZPĚT', s.o === 'Hala kolegy' && /Plán načten/.test(s.t) && /ZPĚT/.test(s.t), s);
    await p.evaluate(async () => { archiv.unshift({ uid: 'mez', typ: 'elektro', ev_cislo: 'RE-26-0501', misto: 'Mezitím', data: { ev_cislo: 'RE-26-0501' } }); STORE.archiv = archiv; await saveStore(); }); await w(1300);
    await p.evaluate(() => Array.from(document.querySelectorAll('.toast button')).filter(x => x.textContent === 'ZPĚT').pop().click()); await w(700);
    s = await p.evaluate(() => ({ p: JSON.stringify(STORE.plan), m: archiv.some(z => z.uid === 'mez') }));
    check('C ZPĚT vrátí původní plán a mezitím přidanou zprávu nechá', s.p === pl0 && s.m, s.m);
    await p.evaluate(x => planNacistData(x), PL); await w(400); await p.evaluate(() => { STORE.plan.objekty.push({ id: 'novy', nazev: 'Přidaný' }); planUlozit(); }); await w(1400);
    await p.keyboard.press('Control+z'); await w(400);
    check('C po úpravě načteného plánu se ZPĚT nenabízí a nic nesmaže', await p.evaluate(() => !/ZPĚT/.test(__T.toast()) && STORE.plan.objekty.some(x => x.id === 'novy')));
    // dřívější ZPĚT nesmí po obnově sahat do nových dat
    await p.evaluate(d => __T.nasad(d), DATA()); await p.evaluate(() => { showScreen('home'); const s = planSnimek(); STORE.plan.objekty.pop(); planUlozit(); planNabidnoutZpet('Objekt smazán', s); }); await obnovit(p, ZAL({ plan: { objekty: [] } })); await potvrdit(p); await p.evaluate(() => { obnZavrit(); __ozdZpet = null; });
    check('C dřívější ZPĚT po obnově zmizí', await p.evaluate(() => !/Objekt smazán/.test(__T.toast()) && !__zpetZasobnik.some(z => /Objekt smazán/.test(z.text))));
    await c.close();
  });

  // ═══ D) AUTOMATICKÁ ZÁLOHA ════════════════════════════════════════════
  await cast('d', async () => {
    const c = await ctx(), p = await str(c, DATA());
    // 14 měsíců práce: každý den 3 zálohy, poslední den 30
    const jm = [], dnes = new Date(); dnes.setHours(12, 0, 0, 0); const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    for (let i = 425; i >= 1; i--) { const d = new Date(dnes); d.setDate(d.getDate() - i); ['08-00', '12-30', '17-45'].forEach(t => jm.push('revize-el-zaloha-' + iso(d) + '_' + t + '.json')); }
    for (let i = 0; i < 30; i++) jm.push('revize-el-zaloha-' + iso(dnes) + '_' + '0' + Math.floor(i / 6) + '-' + (i % 6) + '0.json');
    const cizi = ['revize-el-knihovna.json', 'revize-el-zaloha-2026-04-22.json', 'moje-zaloha.json', 'revize-el-zaloha-2025-01-01_10-00 (1).json', 'kopie revize-el-zaloha-2025-01-01_10-00.json', 'revize-el-zaloha-2025-13-45_10-00.json', 'foto.jpg'];
    const po = await p.evaluate(async q => { (0, eval)('(' + q.f + ')')(q.j); backupDirHandle = window.__slozka; await rotaceZaloh(); return Object.keys(window.__soubory).sort(); }, { f: SLOZKA.toString(), j: jm.concat(cizi) });
    const zbylo = po.filter(n => jm.includes(n)), S = new Set(zbylo);
    check('D posledních 20 souborů zůstane', jm.slice(-20).every(n => S.has(n)));
    const posl = {}, poslM = {}; jm.forEach(n => { posl[n.slice(17, 27)] = n; poslM[n.slice(17, 24)] = n; });
    const pred30 = new Date(dnes); pred30.setDate(pred30.getDate() - 29); const pred12 = new Date(dnes.getFullYear(), dnes.getMonth() - 11, 1);
    const dny = Object.keys(posl).filter(d => d >= iso(pred30)), mes = Object.keys(poslM).filter(m => m >= iso(pred12).slice(0, 7));
    check('D poslední záloha každého z 30 dnů zůstane', dny.length === 30 && dny.every(d => S.has(posl[d])), dny.filter(d => !S.has(posl[d])));
    check('D poslední záloha každého z 12 měsíců zůstane', mes.length === 12 && mes.every(m => S.has(poslM[m])), mes.filter(m => !S.has(poslM[m])));
    check('D ostatní se smažou (z ' + jm.length + ' zbylo ' + zbylo.length + ')', zbylo.length >= 55 && zbylo.length <= 64, zbylo.length);
    check('D záloha starší než 13 měsíců nezůstane', !zbylo.some(n => n.slice(17, 27) < iso(new Date(dnes.getFullYear(), dnes.getMonth() - 13, dnes.getDate()))));
    check('D cizí soubory a jiné názvy zůstanou', cizi.every(n => po.includes(n)), cizi.filter(n => !po.includes(n)));
    check('D text v Nastavení popisuje nové pravidlo', await p.evaluate(() => { const t = document.getElementById('screen-nastaveni').textContent; return /30 dn/.test(t) && /12 měsíc/.test(t) && /posledních 20/.test(t); }));
    // prázdný program
    let s = await p.evaluate(async q => { (0, eval)('(' + q.f + ')')(q.j); backupDirHandle = window.__slozka; const pred = JSON.stringify(window.__soubory);
      ulzDoStore({}); archiv = STORE.archiv; odberatele = STORE.odberatele; DOK = dokPrazdny(); const r = await autoZaloha(true); await __T.w(200); return { r, st: JSON.stringify(window.__soubory) === pred }; }, { f: SLOZKA.toString(), j: jm });
    check('D prázdný program: záloha se nezapíše a nic se nesmaže', s.r === false && s.st, s);
    s = await p.evaluate(async d => { await __T.nasad(d); const r = await autoZaloha(true); await __T.w(200); return { r, n: Object.keys(window.__soubory).length }; }, DATA());
    check('D s daty se záloha zapíše a promaže', s.r === true && s.n < 70, s);
    s = await p.evaluate(async q => { (0, eval)('(' + q.f + ')')(q.j); backupDirHandle = window.__slozka; const pred = JSON.stringify(window.__soubory), o = [];
      for (const st of ['ceka', 'start']) { const b = ULZ.stav; ULZ.stav = st; o.push(await autoZaloha(true)); ULZ.stav = b; }
      ULZ_DOK.nacteno = false; o.push(await autoZaloha(true)); ULZ_DOK.nacteno = true; ULZ.stav = 'bezdb'; ULZ.stara = true; o.push(await autoZaloha(true)); ULZ.stav = 'ok'; ULZ.stara = false;
      await __T.w(200); return { o, st: JSON.stringify(window.__soubory) === pred, pak: await autoZaloha(true) }; }, { f: SLOZKA.toString(), j: jm });
    check('D nenačtená data: záloha se nezapíše a nic se nesmaže', s.o.every(x => x === false) && s.st && s.pak === true, s.o);
    // jen vlastní normy nejsou prázdný program
    s = await p.evaluate(async () => { ulzDoStore({ vlastniNormy: { elektro: [{ id: 'n', t: 'Norma', od: '' }] } }); DOK = dokPrazdny(); return autoZaloha(true); });
    check('D program jen s vlastními normami prázdný není', s === true);
    // obnova nepřepíše soubor zálohy z doby před ní
    s = await p.evaluate(async q => { await __T.nasad(q.d); const jm = zalohaFilename(); STORE.auto_zaloha_soubor = jm; STORE.auto_zaloha_soubor_od = new Date().toISOString(); window.__soubory[STORE.auto_zaloha_soubor] = 'PRED'; await obnovZeZalohyProvest(q.z); await autoZaloha(false); return window.__soubory[jm]; }, { d: DATA(), z: ZAL() });
    check('D první záloha po obnově nepřepíše soubor z doby před ní', s === 'PRED', String(s).slice(0, 40));
    await c.close();
  });

  // ═══ E) ROZVADĚČ TAM A ZPĚT ═══════════════════════════════════════════
  await cast('e', async () => {
    const c = await ctx(), p = await str(c, DATA());
    const soubor = await p.evaluate(async () => { await dokOtevrit('r1'); await __T.w(300); let t = ''; window.ulozitSoubor = async x => { t = await x.text(); return true; }; dokSouborKolegovi(); await __T.w(400); return t; });
    check('E interní poznámka ani značky se kolegovi neposílají', !/interni|puvod|dluží/.test(soubor));
    const j = JSON.parse(soubor), x = j.dokumenty[0]; x.data.oznaceni = 'RH1-B'; x.data.rady[0].prvky = [Object.assign(x.data.rady[0].prvky[1], { ozn: '-FA9' }), x.data.rady[0].prvky[0], { uid: 'cizi', p: { kat: 'FA', nazev: 'Jistič', In: 2, sirka: 1 }, ozn: '-FA7' }];
    await p.evaluate(() => { showScreen('home'); window.__dokOtevreny = null; }); await p.evaluate(t => dokSouborNacist(JSON.parse(t)), JSON.stringify(j)); await w(400);
    let s = await p.evaluate(() => { const d = dokNajit('r1').data; return { o: d.oznaceni, i: d.interni, p: d.rady[0].prvky.map(q => q.ozn + ':' + (q.puvod || '')).join(), n: DOK.dokumenty.length }; });
    check('E přepsání: verze od kolegy, moje interní poznámka zůstane', s.o === 'RH1-B' && s.i && s.i.pozn === 'zákazník dluží schéma' && s.n === 2, s);
    check('E značky původní / nový podle uid, nový přístroj bez značky', s.p === '-FA9:novy,-FA1:puvodni,-FA7:', s.p);
    await p.reload(); await w(900); check('E i po novém otevření', await p.evaluate(() => (dokNajit('r1').data.interni || {}).pozn === 'zákazník dluží schéma'));
    await c.close();
  });

  // ═══ F) FOTKY ═════════════════════════════════════════════════════════
  await cast('f', async () => {
    const c = await ctx(), p = await str(c);
    let s = await p.evaluate(() => { const e = document.getElementById('zaloha-predlohy'); return { c: e.checked, t: e.parentNode.innerText, a: document.getElementById('screen-nastaveni').textContent }; });
    check('F bez fotek: zaškrtnutí prázdné, žádné upozornění', !s.c && !/asi o/.test(s.t) && !/v automatické záloze nejsou/.test(s.a), s.t);
    await p.evaluate(d => __T.nasad(d), DATA()); await p.reload(); await w(1100); await p.evaluate(POMOC);
    s = await p.evaluate(() => { const e = document.getElementById('zaloha-predlohy'); return { c: e.checked, t: e.parentNode.innerText }; });
    check('F s fotkami je „Přiložit i fotky" předvyplněné s odhadem velikosti', s.c && /2 fotky/.test(s.t) && /(78|79) kB/.test(s.t), s.t);
    await p.evaluate(() => showScreen('nastaveni')); await w(400);
    s = await p.evaluate(() => { const e = document.getElementById('ozd-foto-auto'); return e && e.offsetHeight ? e.innerText : ''; });
    check('F u automatické zálohy je napsáno, že fotky v ní nejsou', /nejsou/.test(s) && /2 fotky/.test(s), s);
    // vlastní volba technika se drží
    await p.evaluate(() => showScreen('home')); await p.click('#zaloha-predlohy'); await p.evaluate(() => { showScreen('nastaveni'); showScreen('home'); }); await w(300);
    check('F odškrtnutí technika se samo nevrátí', !(await p.isChecked('#zaloha-predlohy')));
    await p.click('#zaloha-predlohy');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => exportDatabaze())]);
    const j = JSON.parse(require('fs').readFileSync(await dl.path(), 'utf8'));
    check('F ruční záloha fotky opravdu nese', !!(j.rzPredlohy && j.rzPredlohy.r1 && j.prsFoto && j.prsFoto.r1));
    s = await p.evaluate(async () => { const t = await buildZalohaBlob(null, true).text(); return /rzPredlohy|prsFoto/.test(t); });
    check('F formát automatické zálohy se nezměnil (bez fotek)', !s);
    // soubor pro kolegu
    s = await p.evaluate(async () => { const o = []; window.ulozitSoubor = async () => true; for (const u of ['r1', 'd2']) { await dokOtevrit(u); await __T.w(250); document.querySelectorAll('.toast').forEach(t => t.remove()); dokSouborKolegovi(); await __T.w(400); o.push(__T.toast()); } return o; });
    check('F soubor pro kolegu: upozornění na fotky jen u dokumentu, který je má', /2 fotky/.test(s[0]) && /nejsou/.test(s[0]) && !/fotky/i.test(s[1]), s);
    await c.close();
  });

  // ═══ K) ÚPLNÉ KOLO ════════════════════════════════════════════════════
  await cast('k', async () => {
    const c = await ctx(), p = await str(c, DATA());
    const f = await p.evaluate(async () => __T.zaloha({ rzPredlohy: await rzpZalohaData(), prsFoto: await prsFotoZaloha() }));
    const c2 = await ctx(), q = await str(c2);
    await obnovit(q, f); await potvrdit(q); await w(400); await q.evaluate(() => obnZavrit());
    await q.reload(); await w(1100); await q.evaluate(POMOC);
    const g = await q.evaluate(async () => __T.zaloha({ rzPredlohy: await rzpZalohaData(), prsFoto: await prsFotoZaloha() }));
    check('K záloha → prázdný program → obnova → nové otevření → nová záloha má shodný obsah', f === g, f.length + ' / ' + g.length);
    // pouhé otevření nic nezapíše
    const vse = pg => pg.evaluate(() => new Promise(r => { const o = {}, rq = idb.transaction('kv').objectStore('kv').openCursor(); rq.onsuccess = () => { const k = rq.result; if (!k) { r(JSON.stringify([o, Object.keys(localStorage).filter(x => x !== 'revize_el_test_bez_oken').sort().map(x => [x, localStorage.getItem(x)])])); return; } o[k.key] = k.value; k.continue(); }; }));
    const v1 = await vse(q); await q.reload(); await w(1500); await q.evaluate(() => { showScreen('nastaveni'); showScreen('home'); }); await w(500);
    check('K pouhé otevření programu nezmění uložená data ani o bajt', v1 === await vse(q));
    await c.close(); await c2.close();
  });

  check('žádná chyba stránky', !chyby.length, chyby.slice(0, 3));
  await b.close();
  console.log(res.join('\n')); console.log(res.filter(r => r.startsWith('✅')).length + ' z ' + res.length);
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
