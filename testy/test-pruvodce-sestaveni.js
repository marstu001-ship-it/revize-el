// Průvodce sestavením rozvaděče (v9.176, prefix prs) a společné úložiště fotek (prefix fot).
// Tři cesty na počítači i telefonu, přerušení, ZPĚT, rozdělení vývodů, rezerva, přípojnice, fotky, soukromé údaje,
// starý rozvaděč proti předchozí verzi (STARA_PORT, při přenosu STARA=<předchozí vydání>). Vše vymyšlené.
// SNIMKY=<složka> uloží snímky pro zprávu.
const pw = require('./pw'), byt = require('./rozvadec-byt.js');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902, SN = process.env.SNIMKY || '';
const res = []; const check = (n, ok, d) => { const r = (ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''); res.push(r); console.log(r.slice(0, 700)); };
const w = ms => new Promise(r => setTimeout(r, ms)), SOU = '3NPE ~400/230 V TN-S';
let FOTO = null; const PNG = () => ({ name: 'stitek.png', mimeType: 'image/png', buffer: FOTO });
const chyby = [], CAST = k => !process.env.CAST || process.env.CAST === k;   // CAST=a | b | c = jen třetina testu (dají se pustit naráz)
const INIT = () => {
  if (location.protocol === 'about:') return;
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
  delete window.showSaveFilePicker;
  const zp = +(sessionStorage.getItem('t_zpozdi') || 0);
  if (zp) { const orig = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (...a) { const q = {}; setTimeout(() => { const r = orig(...a);
    r.onupgradeneeded = e => q.onupgradeneeded && q.onupgradeneeded(e); r.onsuccess = e => { q.result = r.result; q.onsuccess && q.onsuccess(e); }; r.onerror = e => q.onerror && q.onerror(e); }, zp); return q; }; }
  window.__T = {
    // vymyšlený rozvaděč: řady = [[položka knihovny | [klíč, změny]]]
    base(rady, mod) { const S = prsNovyStav(); S.cesta = 'rekonstrukce'; S.privod.soustava = '3NPE ~400/230 V TN-S'; const sk = rozvSkrinKopie(rozvVestavene().find(s => s.druh === 'skrin')); sk.rady = rady.length; sk.modulu = mod || 12;
      const d = { skrin: sk, rady: rady.map(() => ({ prvky: [] })) };
      prsSRz(d, () => rady.forEach((r, i) => r.forEach(q => { const k = [].concat(q), x = rozvNovyPrvek(rozvKnihPolozka(k[0])); Object.assign(x, k[1] || {}); if (k[2]) x.p.sirka = k[2]; d.rady[i].prvky.push(x); }))); S.base = d; return S; },
    okruh(S, k, o) { const r = Object.assign(prsRadek(k || 'zasuvky', 1), o || {}); S.zmeny.pridat.push(r); return r; },
    mapa(d) { return d.rady.map(r => { const p = rozvPozice(r); return r.prvky.map((x, i) => (x.ozn || x.p.kat) + '@' + p[i] + ':' + rozvW(x)).join(' '); }); },
    kont(S, R) { return prsKontroly(S, R).map(q => q[1]).join(' | '); },
    novy(n, zmen) { const S = prsNovyStav(); S.cesta = 'novy'; S.privod.soustava = '3NPE ~400/230 V TN-S'; S.privod.jistic = '25'; S.vyvody = [prsRadek('svetla', Math.floor(n / 3)), prsRadek('zasuvky', n - Math.floor(n / 3))]; if (zmen) zmen(S); return S; },
    prip(d) { return prsSRz(d, () => { const np = rzsNP(d.rady, d); return { bary: rozvPrvkyVse(d.rady).filter(x => x.p.prip).map(x => x.p.prip + (x.nadr ? '-' + (rozvPrvkyVse(d.rady).find(y => y.uid === x.nadr) || {}).ozn : '') + ':' + x.p.pocet).sort(), ok: np.PE.kap >= np.PE.potreba && np.N.every(g => g.kap >= g.potreba), N: np.N.map(g => g.nazev + ' ' + g.kap + '/' + g.potreba) }; }); },
    db(k) { return new Promise(r => { const q = indexedDB.open('revize-el-db', 1); q.onsuccess = () => { const t = q.result.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => { r(t.result); q.result.close(); }; }; }); },
    foto(t) { return { src: 'data:image/jpeg;base64,' + t, w: 4, h: 3, t: new Date().toISOString() }; }
  };
};
async function ktx(b, o) { const c = await b.newContext(Object.assign({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: SN ? 2 : 1 }, o || {})); await c.addInitScript(INIT); return c; }
async function str(c, port) {
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.dial = []; p.ano = true;
  p.on('dialog', d => { p.dial.push(d.message()); (p.ano ? d.accept() : d.dismiss()).catch(() => {}); });
  p.on('pageerror', e => chyby.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|net::/.test(m.text())) chyby.push(m.text()); });
  await p.goto('http://127.0.0.1:' + (port || PORT) + '/index.html'); await p.waitForFunction(() => typeof DOK !== 'undefined' && document.querySelector('#screen-home')); await w(900); return p;
}
const M = '#modal-prs ', snim = (p, n, o) => SN ? p.screenshot(Object.assign({ path: SN + '/' + n + '.png', style: '#toast-wrap{visibility:hidden}' }, o || {})) : null;
const set = async (p, k, v) => { const e = p.locator(M + (k[0] === '[' || k[0] === '.' ? k : '[data-prs="' + k + '"]')).first(); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(v); else await e.fill(v); };
const dal = async (p, a) => { await w(60); await p.locator(M + '[data-action=' + (a || 'tdPrsDal') + ']').click(); await w(150); };
const krok = p => p.evaluate(() => prsKrok());
const pretek = p => p.evaluate(() => { const o = document.getElementById('prs-obsah'); return Math.max(o.scrollWidth - o.clientWidth, document.documentElement.scrollWidth - innerWidth); });
const seznam = async p => { await p.evaluate(async () => { if (window.__dokOtevreny) dokZahodit(); await dokOtevritSeznam('rozv'); }); await w(250); };

(async () => {
  const b = await pw.chromium.launch();
  const c0 = await ktx(b), p = await str(c0);
  FOTO = Buffer.from((await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, 400, 240); x.fillStyle = '#111'; x.font = '34px sans-serif'; x.fillText('VZOR – štítek', 60, 120); return c.toDataURL('image/png'); })).split(',')[1], 'base64');
  await p.evaluate(async () => { STORE.technik = Object.assign(STORE.technik || {}, { jmeno: 'Jan Vzorný', firma: 'Elektro Vzor', ico: '12345678', ulice: 'Dlouhá 1', psc: '600 00', mesto: 'Brno' }); await saveStore(); });

  const cestaA = async (p, tel, knih) => {
    await seznam(p); await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('.prs-cesta[data-k=novy]');
    await set(p, 'zaklad.oznaceni', 'RD-A'); await set(p, 'zaklad.stavba', 'Rodinný dům Vzor'); await dal(p);
    await set(p, 'privod.soustava', SOU); await set(p, 'privod.jistic', '3×25 A'); await set(p, 'privod.icc', '6'); await set(p, 'privod.ina', '25'); await dal(p);
    await p.evaluate(kn => { const S = __prs; if (kn) { S.vyr.vyrobce = 'Výrobce A'; prsRadyVychozi(S); } S.vyvody = [prsRadek('svetla', 4), prsRadek('zasuvky', 7), Object.assign(prsRadek('bojler', 1), { jist: 'B16' })]; if (kn) S.vyvody.pop(); prsZmena(true); }, knih);
    const o = { pret: [await pretek(p)] }; if (tel) await snim(p, 'e1-vyvody-A3-telefon');
    await dal(p); o.k4 = await krok(p); o.t4 = await p.innerText('#prs-obsah'); o.pret.push(await pretek(p)); if (knih) { await p.locator(M + '[data-prssk^=as]').first().check(); await w(150); await set(p, 'tmax', '55'); await p.locator('#prs-titul, .prs-hlava').first().click().catch(() => {}); await w(200); }
    await snim(p, tel ? 'a4-telefon' : 'skrin-s-pripojnicemi'); await dal(p);
    o.k5 = await krok(p); o.t5 = await p.innerText('#prs-obsah'); o.pret.push(await pretek(p)); if (knih) await snim(p, 'f1-souhrn-otepleni-vychazi'); return o;
  };
  const cestaB = async (p, tel, uid) => {
    await seznam(p); await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('.prs-cesta[data-k=rekonstrukce]'); await p.click('[data-k=podobny]'); await set(p, '[data-prsref]', uid);
    await p.click('#modal-prs .prs-interni summary'); await set(p, 'interni.vyrobce', 'STARYVYROBCE'); await set(p, 'interni.cislo', 'STARE-123'); await set(p, 'interni.rok', '1987'); await set(p, 'interni.pozn', 'TAJNAPOZNAMKA');
    await p.locator('[data-prsfoto]').setInputFiles(PNG()); await p.waitForSelector('#modal-prs .prs-f1'); const o = { pret: [await pretek(p)] }; await dal(p);
    await set(p, 'zaklad.oznaceni', 'RH-REK'); await dal(p); await dal(p, 'tdPrsPreskocit'); o.k = await krok(p); o.t = await p.innerText('#prs-obsah'); o.pret.push(await pretek(p)); o.prip = await p.locator('[data-action=tdPrsPrip]').count(); return o;
  };
  if (CAST('a')) {
  // ── 1. Rezerva ──
  const rz = await p.evaluate(() => {
    const FA = 'v-fa-1-b-16', fi = 'v-fi-4-40-30-a'; const o = {}; const T = __T;
    const kFA = rozvVestavene().find(x => x.kat === 'FA' && x.poly === '1' && +x.In === 16 && x.char === 'B').id, kFI = rozvVestavene().find(x => x.kat === 'FI' && x.poly === '4').id;
    const zak = rez => [kFI, kFA, kFA, kFA, kFA].concat(rez);
    const REZ = n => ['v-rez-1', {}, n];
    const b1 = (rady, n, ok) => { const S = T.base(rady); for (let i = 0; i < (n || 1); i++) T.okruh(S, 'zasuvky', ok); const R = prsSestav(S); return { m: T.mapa(R.d), nev: R.nevejde, k: T.kont(S, R), nov: R.novinky }; };
    o.vetsi = b1([zak([REZ(4)])]); o.stejna = b1([zak([kFA, REZ(1), kFA, kFA])], 1, { kam: 'bez' }); o.mensi = b1([zak([REZ(0.5), kFA, kFA, kFA])], 1, { kam: 'bez' }); o.mensi2 = b1([zak([kFA, kFA, kFA, REZ(0.5)])], 1, { kam: 'bez' }); o.vic = b1([zak([REZ(4)])], 3);
    o.prazdne = b1([zak([REZ(2)])]); o.druha = b1([zak([kFA, kFA, kFA, kFA]), [REZ(12)]], 1, { kam: 'bez' }); o.poradi = b1([zak([REZ(4)]), []]);
    // stykač 1 M + jistič
    const S2 = T.base([zak([REZ(4)])]); T.okruh(S2, 'bojler', { poly: '1', stykac: true }); let R2 = prsSestav(S2); o.styk = { m: T.mapa(R2.d), nev: R2.nevejde, km: rozvPrvkyVse(R2.d.rady).filter(x => x.p.kat === 'KM').length };
    // výměna jističe 1P za 3P (rezerva hned vedle, přístroj za ní se nesmí hnout)
    const S3 = T.base([[kFA, kFA, REZ(4), kFA]]); S3.zmeny.vymena[S3.base.rady[0].prvky[1].uid] = 'B16 3P'; let R3 = prsSestav(S3); o.vym = { m: T.mapa(R3.d), k: T.kont(S3, R3), hl: R3.hlasky };
    const S4 = T.base([[kFA, kFA, kFA, REZ(4)]], 7); S4.zmeny.vymena[S4.base.rady[0].prvky[1].uid] = 'B16 3P'; R3 = prsSestav(S4); o.vym2 = { m: T.mapa(R3.d), hl: R3.hlasky, nev: R3.nevejde };
    const S5 = T.base([zak([REZ(4)])]); o.volnoPred = T.kont(S5, prsSestav(S5)); __prs = S5; o.zustava = PRS_KRESBA.zustava(S5); __prs = null;
    const S6 = T.base([zak([REZ(4)])]); STORE.technik.prs_volno = 40; o.v40 = T.kont(S6, prsSestav(S6)); delete STORE.technik.prs_volno;
    return o;
  });
  check('rezerva 4 M: nový jistič do ní, zbude 3 M, ostatní na místě', rz.vetsi.m[0] === '-FI1@0:4 -FA1@4:1 -FA2@5:1 -FA3@6:1 -FA4@7:1 -FA5@8:1 REZ@9:3' && !rz.vetsi.nev.length, rz.vetsi.m);
  check('souhrn: použila se rezerva a volné místo i s ní', /Použila se rezerva: -FA5 1 modul v řadě 1/.test(rz.vetsi.k) && /volno 3 z 12 modulů, z toho 3 rezerva \(25 %\)/.test(rz.vetsi.k), rz.vetsi.k.slice(0, 160));
  check('rezerva stejně velká zmizí', !/REZ/.test(rz.stejna.m[0]) && /-FA8@9:1 -FA6@10:1/.test(rz.stejna.m[0]) && !rz.stejna.nev.length, rz.stejna.m);
  check('rezerva menší než přístroj a nic vedle: nevejde se a rezerva zůstane', rz.mensi.nev.length === 1 && /REZ@8:0.5/.test(rz.mensi.m[0]), [rz.mensi.m, rz.mensi.nev]);
  check('malá rezerva s volným místem vedle: použije se obojí', !rz.mensi2.nev.length && /-FA8@11:1$/.test(rz.mensi2.m[0]), rz.mensi2.m);
  check('tři okruhy po sobě: zbude 1 M rezervy', /-FA7@10:1 REZ@11:1$/.test(rz.vic.m[0]) && !rz.vic.nev.length, rz.vic.m);
  check('nejdřív prázdné místo v téže řadě, rezerva zůstane', /REZ@8:2 -FA5@10:1$/.test(rz.prazdne.m[0]) && !/Použila/.test(rz.prazdne.k), rz.prazdne.m);
  check('plná řada: rezerva v jiné řadě', /^-FA9@0:1 REZ@1:11$/.test(rz.druha.m[1]) && !rz.druha.nev.length, rz.druha.m);
  check('rezerva v téže řadě má přednost před prázdnou jinou řadou', /-FA5@8:1 REZ@9:3$/.test(rz.poradi.m[0]) && rz.poradi.m[1] === '', rz.poradi.m);
  check('jistič i stykač do rezervy', !rz.styk.nev.length && rz.styk.km === 1 && /-FA5@8:1 -KM1@9/.test(rz.styk.m[0]), rz.styk);
  check('výměna za širší: zabere rezervu vedle, další přístroj se nehne', rz.vym.m[0] === '-FA1@0:1 -FA2@1:3 REZ@4:2 -FA3@6:1' && !rz.vym.hl.length && /Použila se rezerva: -FA2 2 moduly/.test(rz.vym.k), rz.vym.m);
  check('výměna za širší, vedle není místo: jde do rezervy, ostatní stojí a program to řekne', rz.vym2.m[0] === '-FA1@0:1 -FA3@2:1 -FA2@3:3 REZ@6:1' && rz.vym2.hl.length === 1 && !rz.vym2.nev.length, rz.vym2);
  check('volno i v kroku „Co zůstává“', /volno 4 z 12 modulů, z toho 4 rezerva/.test(rz.zustava) && /volno 4 z 12 modulů, z toho 4 rezerva \(33 %\)/.test(rz.volnoPred));
  check('hranice volného místa počítá rezervu a jde změnit', !/méně než/.test(rz.volnoPred) && /méně než nastavených 40 %/.test(rz.v40));

  // ── 2. Rozdělení a přípojnice ──
  const ro = await p.evaluate(() => [5, 7, 8, 15, 30].map(n => { const R = prsSestav(__T.novy(n)); return prsSRz(R.d, () => ({ n, F: prsPodText(R.d.rady).map(q => q.n), svetla: prsPodText(R.d.rady).map(q => prsPodFi(R.d.rady, q.x.uid).filter(y => /Světla/.test(y.vyvod)).length), prepln: R.prepln, volno: prsVolnoText(R.d).pct, prip: __T.prip(R.d) })); }));
  check('rozdělení 5, 7, 8, 15, 30 vývodů rovnoměrně, nejvýš 7', JSON.stringify(ro.map(r => r.F)) === '[[5],[7],[4,4],[5,5,5],[6,6,6,6,6]]', ro.map(r => r.F));
  check('světla na každém chrániči, nic přeplněného, volno ≥ 20 %', ro.every(r => !r.prepln && r.volno >= 20 && r.svetla.every(x => x > 0)), ro.map(r => [r.volno, r.svetla]));
  check('přípojnice u 1, 2 a 5 chráničů: jedna PE, N pro každý chránič, svorek dost', [0, 2, 4].every(i => { const q = ro[i].prip; return q.ok && q.bary.filter(x => /^PE/.test(x)).length === 1 && q.bary.filter(x => /^N-/.test(x)).length === ro[i].F.length; }), [0, 2, 4].map(i => ro[i].prip.bary));
  const ex = await p.evaluate(() => {
    const o = {}, T = __T; let S = T.novy(8, s => { const r = prsRadek('bojler', 1); r.ochr = 'bez'; s.vyvody.push(r); }); o.mimo = T.prip(prsSestav(S).d);
    // skříň s vlastními přípojnicemi
    DOK.rozvKnihovna = [['N pod, PE pod', 'Vzorovka NPE'], ['PE pod', 'Vzorovka PE']].map(q => rozvPolozkaNorm({ druh: 'skrin', id: 'u-' + q[1], vyrobce: 'Výrobce A', typ: q[1], nazev: q[1], rady: 3, modulu: 12, ip: 'IP40', svorkovnice: q[0], zdroj: 'import' })); rozvKnihovnaVse.__x = 0; rozvKnihovnaZmenena();
    S = T.novy(5, s => { s.skrin = 'u-Vzorovka NPE'; }); o.tov = T.prip(prsSestav(S).d); o.tovM = prsZabere(prsJednotky(S), rozvKnihPolozka(S.skrin)); S.skrin = ''; o.bezM = prsZabere(prsJednotky(S), rozvVestavene().find(s => s.druh === 'skrin'));
    S = T.novy(5, s => { s.skrin = 'u-Vzorovka PE'; }); o.tovPe = T.prip(prsSestav(S).d);
    S = T.novy(14, s => { s.skrin = 'u-Vzorovka NPE'; }); o.tov2 = T.prip(prsSestav(S).d);
    // 5 vývodů, 1 fáze
    S = T.novy(5, s => { s.privod.soustava = '1NPE ~230 V TN-S'; }); const R1 = prsSestav(S); o.f1 = { fi: rozvPrvkyVse(R1.d.rady).filter(x => x.p.kat === 'FI').map(x => x.p.poly), pr: R1.prepln, prip: T.prip(R1.d).ok };
    // meze 7 a 20 %
    STORE.technik.prs_max_vyvodu = 4; STORE.technik.prs_volno = 50; S = T.novy(8); let R = prsSestav(S); o.mez = [prsSRz(R.d, () => prsPodText(R.d.rady).map(q => q.n)), prsVolnoText(R.d).pct]; delete STORE.technik.prs_max_vyvodu; delete STORE.technik.prs_volno;
    // řada bez potřebného přístroje
    DOK.rozvKnihovna.push(rozvPolozkaNorm({ druh: 'pristroj', id: 'u-fa', kat: 'FA', vyrobce: 'Výrobce B', rada: 'RB', typ: 'RB-B16', nazev: 'RB B16', poly: '1', In: 16, char: 'B', sirka: 1, zdroj: 'import' })); rozvKnihovnaZmenena();
    S = T.novy(6, s => { s.vyr.vyrobce = 'Výrobce B'; s.vyr.rady = { FA: 'Výrobce B|RB' }; }); o.chybi = prsChybejici(S, S.vyvody).length; R = prsSestav(S); o.zRady = rozvPrvkyVse(R.d.rady).filter(x => x.p.rada === 'RB').length; o.jine = rozvPrvkyVse(R.d.rady).filter(x => x.p.kat === 'FA' && x.p.rada !== 'RB').map(x => x.p.vyrobce || '—');
    // žádná vhodná skříň
    S = T.novy(320); const j = prsJednotky(S); o.zadna = prsSkrine(j).length; o.zv = prsSkrinZvolena(S, j); o.zv = [o.zv.rady, o.zv.modulu, prsVejde(o.zv, j)];
    DOK.rozvKnihovna = []; rozvKnihovnaZmenena(); return o;
  });
  check('vývod mimo chrániče dostane společnou N', ex.mimo.bary.filter(x => /^N:/.test(x)).length === 1 && ex.mimo.bary.filter(x => /^N-/.test(x)).length === 2 && ex.mimo.ok, ex.mimo);
  check('skříň s vlastními přípojnicemi N a PE: nic se nevkládá a nezabírá místo', !ex.tov.bary.length && ex.tov.ok && ex.tovM < ex.bezM, [ex.tov, ex.tovM, ex.bezM]);
  check('skříň jen s PE: vloží se N', ex.tovPe.bary.length === 1 && /^N-/.test(ex.tovPe.bary[0]) && ex.tovPe.ok, ex.tovPe);
  check('jedna N od výroby a dva chrániče: obě N na lištu, PE od výroby', ex.tov2.bary.length === 2 && ex.tov2.ok, ex.tov2);
  check('jednofázový rozvaděč: chránič 2P, přípojnice v pořádku', ex.f1.fi.every(x => x === '2') && !ex.f1.pr && ex.f1.prip, ex.f1);
  check('změněné meze: nejvýš 4 pod chráničem, volno aspoň 50 %', ex.mez[0].every(n => n <= 4) && ex.mez[1] >= 50, ex.mez);
  check('řada bez potřebného přístroje: program to řekne a použije se obecný', ex.chybi > 0 && ex.zRady > 0, [ex.chybi, ex.zRady, ex.jine]);
  check('žádná vhodná skříň: vlastní velikost, do které se vše vejde', ex.zadna === 0 && ex.zv[2] === true, ex.zv);

  // ── 3. Cesta A na počítači (s vymyšlenou knihovnou výrobce), ZPĚT ──
  await p.evaluate(() => {
    const L = []; const P = o => L.push(rozvPolozkaNorm(Object.assign({ druh: 'pristroj', vyrobce: 'Výrobce A', zdroj: 'import', overeno: true }, o)));
    [10, 16, 20, 25].forEach(i => { ['B', 'C'].forEach(ch => { P({ id: 'a1' + ch + i, kat: 'FA', rada: 'RA', typ: 'RA-' + ch + i, nazev: 'Jistič RA ' + ch + i, poly: '1', In: i, char: ch, icn: 10, sirka: 1, pv: 2.1 }); P({ id: 'a3' + ch + i, kat: 'FA', rada: 'RA', typ: 'RA-' + ch + i + '/3', nazev: 'Jistič RA ' + ch + i + '/3', poly: '3', In: i, char: ch, icn: 10, sirka: 3, pv: 2.1 }); }); });
    P({ id: 'afi', kat: 'FI', rada: 'RF', typ: 'RF-40/4', nazev: 'Chránič RF 40/4', poly: '4', In: 40, idn: 30, rcdTyp: 'A', sirka: 4, pv: 1.5 }); P({ id: 'aqm', kat: 'QM', rada: 'RQ', typ: 'RQ-40/3', nazev: 'Vypínač RQ 40/3', poly: '3', In: 40, sirka: 3, pv: 0.8 });
    [[3, 12, 44], [4, 12, 52], [2, 18, 46], [3, 18, 60], [4, 18, 70], [3, 24, 78], [4, 24, 96]].forEach(q => L.push(rozvPolozkaNorm({ druh: 'skrin', id: 'as' + q[0] + q[1], vyrobce: 'Výrobce A', rada: 'SK', typ: 'SK-' + q[0] + 'x' + q[1], nazev: 'Skříň SK ' + q[0] + '×' + q[1], provedeni: 'nástěnná', material: 'oceloplech', rady: q[0], modulu: q[1], ip: 'IP40', ina: 63, penc: q[2], pozn: 'ΔT = 30 K', zdroj: 'import', overeno: true })));
    DOK.rozvKnihovna = L; rozvKnihovnaZmenena();
  });
  const A = await cestaA(p, false, true);
  check('A: krok Skříň ukazuje přípojnice v zabraném místě', A.k4 === 'skrin' && /přístroje s přípojnicemi N a PE zaberou/i.test(A.t4), A.t4.match(/přístroje s[^\n]*/i));
  check('A: s knihovnou výrobce, Penc a teplotou přístrojů oteplení vychází', A.k5 === 'souhrn' && /Oteplení[^\n]*vyhovuje/i.test(A.t5) && !/nevyhovuje/i.test(A.t5), (A.t5.match(/Oteplení[^\n]*/) || [])[0]);
  const predV = await p.evaluate(() => (DOK.dokumenty || []).length); await p.click('[data-action=tdPrsVlozit]'); await w(900);
  const v1 = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()); return { druh: 'druh' in d, n: rozvPrvkyVse(d.rady).length, k: rzsKontrola(__rz.rady, d).filter(q => /přípojnic|PE|svork/i.test(q.t || q.text || '')).map(q => q.t || q.text), pr: __T.prip(d), otepl: rozvOteplVypocet(d).stav, uloz: (DOK.dokumenty || []).length }; });
  await snim(p, 'f2-novy-s-knihovnou-po-vlozeni', { fullPage: true });
  check('A: vloženo, přípojnice v pořádku, „není přípojnice“ se nehlásí', v1.pr.ok && !v1.k.some(t => /není|chybí přípoj|málo/i.test(t)) && !v1.druh, v1);
  check('A: oteplení po vložení vyhovuje', v1.otepl === 'vyhovuje', v1.otepl);
  await p.evaluate(() => document.querySelector('.toast button, .toast .toast-action').click()); await w(500);
  const z1 = await p.evaluate(() => ({ prazdny: !__rz.skrin && !rozvPrvkyVse(__rz.rady).length, ls: !!prsCti(), krok: (prsCti() || {}).krok }));
  check('ZPĚT po vložení: rozvaděč je zase prázdný a průvodce zůstal', z1.prazdny && z1.ls, z1);
  await p.click('[data-action=tdPrsOtevrit]:visible'); await w(150); await snim(p, 'b-okno-rozdelany-pruvodce');

  // ── 4. Okno rozdělaného průvodce ──
  const otev = () => p.evaluate(() => ({ ceka: document.getElementById('modal-prs-ceka').classList.contains('open'), pr: document.getElementById('modal-prs').classList.contains('open'), s: localStorage.getItem('revize_el_prs') }));
  let q0 = await otev(); check('rozdělaný průvodce: okno se třemi tlačítky, žádné OK / Zrušit', q0.ceka && !q0.pr && await p.locator('#modal-prs-ceka button').allInnerTexts().then(t => t.map(x => x.trim().toLowerCase()).sort().join('|')) === 'pokračovat v rozdělaném|zavřít|začít znovu', await p.locator('#modal-prs-ceka button').allInnerTexts());
  await p.click('[data-action=tdPrsCekaZavrit]'); let q1 = await otev(); check('„Zavřít“ nic nezmění', !q1.ceka && !q1.pr && q1.s === q0.s);
  await p.click('[data-action=tdPrsOtevrit]:visible'); await p.keyboard.press('Escape'); await w(150); q1 = await otev(); check('Esc nic nezahodí', !q1.ceka && !q1.pr && q1.s === q0.s, [q1.ceka, q1.pr]);
  await p.click('[data-action=tdPrsOtevrit]:visible'); p.ano = false; p.dial = []; await p.click('[data-action=tdPrsZnovu]'); await w(150); q1 = await otev(); check('„Začít znovu“ se ptá a bez potvrzení nic nesmaže', p.dial.length === 1 && q1.ceka && q1.s === q0.s, p.dial);
  await p.click('#modal-prs-ceka [data-action=tdPrsPokracovat]'); q1 = await otev(); check('„Pokračovat v rozdělaném“ otevře tentýž stav', q1.pr && await p.evaluate(() => __prs.zaklad.oznaceni) === 'RD-A');
  await p.keyboard.press('Escape'); await w(200); q1 = await otev(); check('Esc v průvodci jen zavře, stav zůstane', !!q1.s && JSON.parse(q1.s).zaklad.oznaceni === 'RD-A', q1.pr);
  await p.evaluate(() => { if (__prs) TD_AKCE.tdPrsZavrit(); }); p.ano = true; await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('[data-action=tdPrsZnovu]'); await w(200); q1 = await otev(); check('po potvrzení začne znovu', q1.pr && !q1.ceka && await krok(p) === 'uvod');
  await p.evaluate(() => { TD_AKCE.tdPrsZavrit(); DOK.rozvKnihovna = []; rozvKnihovnaZmenena(); });

  // ── 5. Podobné a revize: ne ZS a PSC ──
  const zd = await p.evaluate(async () => {
    dokZahodit(); const D = (typ, rezim, sk) => { const d = DOK_TYPY[typ].novy(); d.oznaceni = 'X-' + typ; d.skrin = sk; return { uid: 'u-' + typ + rezim, typ, cislo: typ, data: d }; };
    const sk = rozvSkrinKopie(rozvVestavene().find(s => s.druh === 'skrin')); const kopie = DOK.dokumenty.slice();
    DOK.dokumenty = [D('rozv', 'DBO', sk), D('zs', 'ZS', sk), D('psc', 'PSC', sk)]; const z = D('rozv', 'ZSx', sk); z.data.rezim = 'ZS'; DOK.dokumenty.push(z);
    const pod = prsPodobne().map(x => x.uid); DOK.dokumenty = kopie;
    archiv.unshift({ uid: 'zz', typ: 'elektro', ev_cislo: 'RE-26-0007', misto: 'Dílna Vzor', data: { typ: 'elektro', misto: 'Dílna Vzor', rozvadece: [['r1', 'RD1', '3x25'], ['r2', 'Zásuvková skříň ZS1', '3x32'], ['r3', 'RH výkon', '3x400A']].map(q => ({ uid: q[0], nazev: q[1], hlavniJistic: q[2], mereni: [{ rowtype: 'obvod', n: '1', nazev: 'Světla', ch: 'B', a: '10' }] })) } });
    const rev = prsRevize().map(a => a.text || a.nazev || JSON.stringify(a)); archiv.shift(); return { pod, rev };
  });
  check('„Podle podobného“ nabízí jen DBO', JSON.stringify(zd.pod) === '["u-rozvDBO"]', zd.pod);
  check('z revizní zprávy jen DBO (bez zásuvkové skříně a výkonového)', zd.rev.length === 1 && /RD1/.test(zd.rev[0]), zd.rev);

  }
  if (CAST('b')) {
  // ── 6. Rekonstrukce: podle podobného, interní poznámka, PDF, DXF, export ──
  await p.evaluate(async () => { await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka(rozvVestavene().find(s => s.druh === 'skrin' && s.rady === 4 && s.modulu === 12).id)); }); await p.evaluate('(' + byt.toString() + ')()');
  await p.evaluate(async S => {
    const f = dokForm(), s = (k, v) => { f.querySelector('[data-dk="' + k + '"]').value = v; }; s('oznaceni', 'R-VZOR'); s('misto', 'TAJNEMISTO'); s('soustava', S); s('privodJistic', '3×25 A'); s('icc', '6'); s('datum', '2024-02-03');
    const d = window.__dokOtevreny.data; d.vyroba = { cislo: 'VYRCISLO-777', typ: 'T', datum: '2024-02-03' }; d.interni = { pozn: 'INTERNISTARE' }; d.ko = Object.assign({}, d.ko, { b: { u: '500', l1: '888,5' }, v: { k11_2: 'V' } }); d.otepleniVydano = { datum: '2024-02-03', verze: 'OVYDSTARE' }; d.otepleni = Object.assign({}, d.otepleni, { potvrzeni08: { duvod: 'POTVRZENISTARE' } }); d.pouceni = { x: 1 };
    dokZmena(); await dokUlozitOtevreny();
  }, SOU);
  const pod = await p.evaluate(() => { const o = window.__dokOtevreny, S = prsNovyStav(), x = dokNajit(o.uid), t = JSON.stringify(prsZPodobneho(x.data)); return { t: ['TAJNEMISTO', 'VYRCISLO', 'INTERNISTARE', '888,5', 'OVYDSTARE', 'POTVRZENISTARE', '2024-02-03', x.cislo].filter(k => t.includes(k)), radky: t.length > 1000 }; });
  check('„Podle podobného“ nepřenese číslo, výrobní číslo, datum, místo, poznámku, měření, zkoušky, vydané PDF ani potvrzení', !pod.t.length && pod.radky, pod.t);
  const zdrojUid = await p.evaluate(() => window.__dokOtevreny.uid);
  const B = await cestaB(p, false, zdrojUid);
  check('B: přípojnice se u rekonstrukce jen nabídnou', B.k === 'zustava' && B.prip === 4 && await p.evaluate(() => !rozvPrvkyVse(__prs.base.rady).some(x => x.p.prip)), B.prip);
  await p.locator('[data-action=tdPrsPrip]').first().click(); await w(150); const jd = await p.evaluate(() => [rozvPrvkyVse(__prs.base.rady).filter(x => x.p.prip).length, __T.mapa(__prs.base), document.body.innerText.match(/se do volného místa nevejde/)]); check('… a po klepnutí se jedna doplní', jd[0] === 1 && await p.locator('[data-action=tdPrsPrip]').count() === 3, jd);
  await dal(p); const puv = await p.evaluate(() => { const o = {}; __prs.base.rady.forEach((r, i) => { const z = rozvPozice(r); r.prvky.forEach((x, k) => { if (x.p.kat !== 'REZ') o[x.uid] = [i, z[k], x.ozn, x.faze || '']; }); }); return o; });
  await p.evaluate(() => { const S = __prs, r = Object.assign(prsRadek('klima', 1), { jist: 'B16' }); S.zmeny.pridat.push(r); const f = rozvPrvkyVse(S.base.rady).filter(x => x.p.kat === 'FA' && x.p.poly === '1'); S.zmeny.vymena[f[0].uid] = 'B20'; S.zmeny.zrusit[f[1].uid] = true; prsZmena(true); window.__vz = [f[0].uid, f[1].uid]; });
  await w(150); await snim(p, 'a1-okruh-do-rezervy-co-se-meni');
  await p.click('[data-action=tdPrsZavrit]'); await p.reload(); await w(1200); await p.evaluate(() => dokOtevritSeznam('rozv')); await w(300);
  check('přerušení: po novém načtení je rozdělaný průvodce na seznamu', /rekonstrukce/i.test(await p.textContent('.prs-pruh')));
  await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('#modal-prs-ceka [data-action=tdPrsPokracovat]'); check('… a pokračuje ve stejném kroku se zadanými změnami', await krok(p) === 'meni' && await p.evaluate(() => __prs.zmeny.pridat.length === 1 && Object.keys(__prs.zmeny.zrusit).length === 1));
  await dal(p); check('B: krok Kontrola', await krok(p) === 'kontrola'); await snim(p, 'a2-vysledek-kontrola'); await dal(p); await snim(p, 'a3-vysledek-souhrn'); await p.click('[data-action=tdPrsVlozit]'); await w(900);
  const poB = await p.evaluate(() => { const d = DOK_TYPY.rozv.cist(dokForm()), o = {}; d.rady.forEach((r, i) => { const z = rozvPozice(r); r.prvky.forEach((x, k) => { o[x.uid] = [i, z[k], x.ozn, x.faze || '', x.puvod]; }); }); return { o, druh: d.druh, int: d.interni, uid: window.__dokOtevreny.uid, foto: prsFotoSeznam(window.__dokOtevreny.uid).length, ko: JSON.stringify(d.ko || {}), misto: d.misto }; });
  const zm = Object.keys(puv).filter(u => !poB.o[u] || JSON.stringify(poB.o[u].slice(0, 3)) !== JSON.stringify(puv[u].slice(0, 3)));
  check('rekonstrukce: původní přístroje na svém místě a se svým číslem, zmizel jen zrušený', zm.length === 1 && !poB.o[zm[0]] && poB.druh === 'rekonstrukce', zm);
  check('původní přístroje si drží fáze', Object.keys(puv).filter(u => poB.o[u] && poB.o[u][4] === 'puvodni' && poB.o[u][3] !== puv[u][3] && puv[u][3]).length === 0);
  check('interní poznámka a fotka jsou u rozvaděče v programu', poB.int && poB.int.pozn === 'TAJNAPOZNAMKA' && poB.foto === 1, poB.int);
  const vystupy = await p.evaluate(async () => {
    const f = dokForm(); rozvZalozkaNastavit('dok'); const d = DOK_TYPY.rozv.cist(f); d.dokVyber = Object.assign({}, d.dokVyber, { puvFoto: true, navod: true, otepleni: true, popisky: true, otZk: true, svPlan: true });
    const el = document.createElement('div'), B = DOK_TYPY.rozv.pdf(d); el.innerHTML = B.map(b => b.html || b.cela || '').join(''); const st = document.createElement('div'); st.innerHTML = rozvStitekHtml(d, ROZV_STITKY['90x45']);
    const dx = rozvDxfVytvor(d, {}, 'u'); let ex = ''; const pu = window.ulozitSoubor; window.ulozitSoubor = (n, c) => { ex = typeof c === 'string' ? c : c; return true; }; const bl = window.Blob; let t = ''; window.Blob = function (a, o) { t += a.join(''); return new bl(a, o); }; dokSouborKolegovi(); await new Promise(r => setTimeout(r, 200)); window.Blob = bl; window.ulozitSoubor = pu;
    return { pdf: el.innerHTML, stitek: st.innerHTML, dxf: typeof dx === 'string' ? dx : new TextDecoder('windows-1250').decode(dx.buffer || dx), exp: t };
  });
  const TAJ = ['STARYVYROBCE', 'STARE-123', '1987', 'TAJNAPOZNAMKA', 'puvodni', 'interni', 'TAJNEMISTO', 'data:image/jpeg'];
  for (const k of ['pdf', 'stitek', 'dxf', 'exp']) check('rekonstrukce: v ' + k + ' není interní poznámka, příznak ani fotka', vystupy[k].length > 200 && !TAJ.some(t => vystupy[k].includes(t)), [vystupy[k].length, TAJ.filter(t => vystupy[k].includes(t))]);
  check('technické údaje: „Druh: rekonstrukce rozvaděče“ a v dokumentech je prohlášení', /rekonstrukce rozvaděče/.test(vystupy.pdf) && /EU prohlášení o shodě/i.test(vystupy.pdf));
  p.dial = []; await p.evaluate(() => TD_AKCE.tdRDokPdf()); await w(1500);
  if (SN) { const a = p.locator('#dok-pdf-pages .a4'), t = await a.evaluateAll(x => x.map(e => e.innerText)); await p.evaluate(() => document.querySelectorAll('#screen-dok-pdf *').forEach(e => { if (/sticky|fixed/.test(getComputedStyle(e).position)) e.style.position = 'static'; })); const i = t.findIndex(x => /prohlášení o shodě/i.test(x) && /podepsáno/i.test(x)); if (i >= 0) await a.nth(i).screenshot({ path: SN + '/d-prohlaseni-rekonstrukce.png', style: '#toast-wrap,.topbar,header{display:none!important}' }); }

  // ── 7. Záloha a obnova s novými klíči a fotkami ──
  await p.evaluate(async () => { showScreen('dok-form'); await dokUlozitOtevreny(); });
  const zal = await p.evaluate(async uid => { const bez = JSON.parse(await buildZalohaBlob().text()), s = JSON.parse(await buildZalohaBlob({ prsFoto: await prsFotoZaloha() }).text()); const d = s.dokumentace.dokumenty.find(x => x.uid === uid).data; return { bez: 'prsFoto' in bez, s: Object.keys((s.prsFoto || {})[uid] || {}).length, int: d.interni, druh: d.druh, text: JSON.stringify(s) }; }, poB.uid);
  check('záloha: interní poznámka vždy, fotky jen na vyžádání', !zal.bez && zal.s === 1 && zal.int.pozn === 'TAJNAPOZNAMKA' && zal.druh === 'rekonstrukce', [zal.bez, zal.s]);
  const c2 = await ktx(b), p2 = await str(c2); const obn = await p2.evaluate(async q => { await obnovZeZalohyProvest(JSON.parse(q.t)); await new Promise(r => setTimeout(r, 700)); const d = dokNajit(q.uid); return { int: d && d.data.interni, puv: d && rozvPrvkyVse(d.data.rady).filter(x => x.puvod === 'novy').length, foto: Object.keys(((await __T.db('dok_prsFoto')) || {})[q.uid] || {}).length }; }, { t: zal.text, uid: poB.uid });
  check('obnova v jiném prohlížeči vrátí vše i s fotkou', obn.int && obn.int.cislo === 'STARE-123' && obn.puv >= 2 && obn.foto === 1, obn); await c2.close();

  // ── 8. Dokumentace beze změny: fotky, přepnutí ──
  await seznam(p); await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('.prs-cesta[data-k=dokumentace]'); check('C: první krok je původní štítek', await krok(p) === 'stitek');
  await p.evaluate(() => { const S = __prs; Object.assign(S.stitek, { vyrobce: 'PUVODNIVYROBCE', typ: 'PTYP-1', cislo: 'PC-55', rok: '1991' }); S.stitek.nezj = { norma: true }; prsZmena(true); }); await p.locator('[data-prsfoto]').setInputFiles(PNG()); await p.waitForSelector('#modal-prs .prs-f1'); await snim(p, 'c1-stitek');
  await dal(p, 'tdPrsPreskocit'); await p.click('[data-k=podobny]'); await set(p, '[data-prsref]', zdrojUid); await dal(p); await set(p, 'zaklad.oznaceni', 'RS-DOK');
  for (let i = 0; i < 5 && await krok(p) !== 'souhrn'; i++) await dal(p, 'tdPrsPreskocit'); check('C: až do souhrnu', await krok(p) === 'souhrn'); await p.click('[data-action=tdPrsVlozit]'); await w(900);
  const tisk = async () => { await p.evaluate(async () => { rozvZalozkaNastavit('dok'); await TD_AKCE.tdRDokPdf(); }); await w(1300); const r = await p.evaluate(() => { const e = document.getElementById('dok-pdf-pages'); return { t: e.innerText, f: e.querySelectorAll('img[alt*="štítku"]').length, h: Math.max(...[...e.querySelectorAll('.a4')].map(a => a.offsetHeight / (a.classList.contains('a4-landscape') ? 794 : 1123))) }; }); await p.evaluate(() => showScreen('dok-form')); await w(150); return r; };
  let T1 = await tisk(); check('dokumentace: výchozí bez fotek, bez prohlášení a protokolu, údaje z původního štítku', T1.f === 0 && !/prohlášení o shodě/i.test(T1.t) && !/kusové(m|ho)? ověření/i.test(T1.t) && /PUVODNIVYROBCE/.test(T1.t) && /nezjištěno/.test(T1.t) && /Dokumentace skutečného stavu/i.test(T1.t), T1.f);
  await p.locator('[data-dk="dokVyber.puvFoto"]').check(); await w(100); T1 = await tisk(); check('po zaškrtnutí je fotka na vlastní straně', T1.f === 1 && /Fotografie původního štítku/i.test(T1.t) && T1.h < 1.01, [T1.f, T1.h]);
  await p.evaluate(() => TD_AKCE.tdRStitek && TD_AKCE.tdRStitek({ getAttribute: () => '' })); await w(500); const st = await p.evaluate(() => document.getElementById('dok-pdf-pages').innerText); check('místo výrobního štítku doplňkový, bez CE a výrobního čísla', /Dokumentaci skutečného stavu zpracoval/.test(st) && !/Výrobní číslo/i.test(st), st.slice(0, 120)); await p.evaluate(() => showScreen('dok-form'));
  p.dial = []; await p.evaluate(() => TD_AKCE.tdPrsNaRek({ getAttribute: () => '' })); await w(600); T1 = await tisk();
  const pr = await p.evaluate(() => DOK_TYPY.rozv.cist(dokForm())); check('přepnutí na rekonstrukci: zeptá se, původní údaje ani fotka se netisknou a jsou v interní poznámce', p.dial.length >= 1 && T1.f === 0 && !/PUVODNIVYROBCE|PC-55/.test(T1.t) && pr.druh === 'rekonstrukce' && !pr.puvStitek && pr.interni.vyrobce === 'PUVODNIVYROBCE' && !(pr.dokVyber || {}).puvFoto, pr.interni);

  // ── 9. Fotky: dvě okna, smazání, pozdní databáze, předlohy ──
  await p.evaluate(async () => { await dokUlozitOtevreny(); });
  const pB = await str(c0); await pB.evaluate(async () => { await fotNacist('prs'); await fotNacist('rzp'); });
  await p.evaluate(async () => { await fotZapsat('prs', [{ u: 'A', k: '1', v: __T.foto('AA') }]); await fotZapsat('rzp', [{ u: 'A', k: '0', v: __T.foto('RA') }]); });
  await pB.evaluate(async () => { await fotZapsat('prs', [{ u: 'B', k: '1', v: __T.foto('BB') }]); await fotZapsat('rzp', [{ u: 'B', k: '0', v: __T.foto('RB') }]); }); await w(300);
  const dv = await p.evaluate(async () => { const a = await __T.db('dok_prsFoto'), r = await __T.db('dok_rzPredlohy'), m = await fotNacist('prs'); return [!!a.A, !!a.B, !!r.A, !!r.B, !!(m.A && m.B)]; }); check('dvě okna: fotky štítků i předloh z obou zůstanou a okno vidí i druhé', dv.every(Boolean), dv);
  const chyba = await pB.evaluate(async () => { FOT.prs.vse = null; const g = IDBObjectStore.prototype.get; IDBObjectStore.prototype.get = function () { throw new Error('test'); }; const n = await fotNacist('prs'), z = await fotZapsat('prs', [{ u: 'C', k: '1', v: __T.foto('CC') }]); IDBObjectStore.prototype.get = g; const d = await __T.db('dok_prsFoto'); return [n, z, FOT.prs.vse, !!d.A, !!d.B, !!d.C]; });
  check('chyba čtení není prázdný seznam: nic se neuloží ani nepřepíše', chyba[0] === null && chyba[1] === false && chyba[2] === null && chyba[3] && chyba[4] && !chyba[5], chyba);
  // smazání rozvaděče a ZPĚT
  const sm = await p.evaluate(async uid => { dokZahodit(); await dokOtevritSeznam('rozv'); await fotZapsat('rzp', [{ u: uid, k: '0', v: __T.foto('RR') }]); await dokSmazat(uid); await new Promise(r => setTimeout(r, 200)); const a = await __T.db('dok_prsFoto'), r = await __T.db('dok_rzPredlohy'), o = [!!a[uid], !!r[uid], !!a.A]; [...document.querySelectorAll('.toast button, .toast .toast-action')].pop().click(); await new Promise(r => setTimeout(r, 500)); const a2 = await __T.db('dok_prsFoto'), r2 = await __T.db('dok_rzPredlohy'); return o.concat([!!a2[uid], !!r2[uid], !!dokNajit(uid)]); }, poB.uid);
  check('smazání rozvaděče smaže jen jeho fotky, ZPĚT je vrátí', JSON.stringify(sm) === '[false,false,true,true,true,true]', sm);
  // zahození průvodce
  await p.click('[data-action=tdPrsOtevrit]:visible'); await p.click('.prs-cesta[data-k=rekonstrukce]'); await p.click('#modal-prs .prs-interni summary'); await p.locator('[data-prsfoto]').setInputFiles(PNG()); await p.waitForSelector('#modal-prs .prs-f1'); const wu = await p.evaluate(() => __prs.uid); await p.click('[data-action=tdPrsZavrit]'); const pz = await p.evaluate(async u => !!(await __T.db('dok_prsFoto'))[u], wu);
  await p.evaluate(() => TD_AKCE.tdPrsZahodit()); await w(300); check('zahození průvodce smaže i jeho fotky', pz && !(await p.evaluate(async u => (await __T.db('dok_prsFoto'))[u], wu)), pz);
  await pB.close();
  // databáze se otevře až za 6 s: fotka přidaná předtím se sloučí, starší v databázi zůstanou
  const pC = await c0.newPage(); await pC.goto('about:blank'); await pC.addInitScript(() => { if (location.protocol !== 'about:') sessionStorage.setItem('t_zpozdi', '6000'); }); pC.on('pageerror', e => chyby.push(e.message)); pC.on('dialog', d => d.accept());
  await pC.goto('http://127.0.0.1:' + PORT + '/index.html'); await pC.waitForTimeout(300); await pC.evaluate(() => sessionStorage.setItem('t_zpozdi', '6000')); await pC.reload(); await pC.waitForFunction(() => typeof ULZ !== 'undefined' && ULZ.stav === 'ceka', null, { timeout: 9000 });
  const lt = await pC.evaluate(async () => { const n = await fotNacist('prs'); const ok = [await fotZapsat('prs', [{ u: 'D', k: '1', v: __T.foto('DD') }]), await fotZapsat('rzp', [{ u: 'D', k: '0', v: __T.foto('RD') }])]; await fotSmazatDokument('B'); return [Object.keys(n).length, ok]; });
  await pC.waitForFunction(() => ULZ.stav === 'ok', null, { timeout: 20000 }); await w(900);
  const lt2 = await p.evaluate(async () => { const a = await __T.db('dok_prsFoto'), r = await __T.db('dok_rzPredlohy'); return [!!a.A, !!a.D, !!r.A, !!r.D, !!a.B, !!r.B, localStorage.getItem('revize_el_prs_foto')]; });
  check('pozdní databáze: dřívější fotky zůstaly, nové se doplnily, smazané zmizely', lt2[0] && lt2[1] && lt2[2] && lt2[3] && !lt2[4] && !lt2[5] && !lt2[6], [lt, lt2]); await pC.close();

  }
  if (CAST('c')) {
  // ── 10. Bez knihovny: přípojnice po vložení (snímek), zdroj 40 W ──
  await cestaA(p, false, false); await p.click('[data-action=tdPrsVlozit]'); await w(900); await snim(p, 'c-novy-s-pripojnicemi-po-vlozeni', { fullPage: true }); check('nový rozvaděč z obecné knihovny má přípojnice', await p.evaluate(() => __T.prip(DOK_TYPY.rozv.cist(dokForm())).ok));
  const zdw = await p.evaluate(() => { const S = __T.base([[rozvVestavene().find(x => x.kat === 'ZD').id]]), d = Object.assign(DOK_TYPY.rozv.novy(), S.base, { soustava: '3NPE ~400/230 V TN-S' }), x = d.rady[0].prvky[0]; x.p.ucinnost = 85; x.p.uVstup = '230'; x.faze = 'L1'; d.otepleni.zatezW = { [x.uid]: 40 }; const a = zdwStav(d, x); x.p.ucinnost = ''; return [a, zdwStav(d, x)]; });
  check('zdroj 40 W, účinnost 0,85, 230 V = asi 0,20 A; bez účinnosti nic', JSON.stringify(zdw[0]).match(/0[.,]20/) && !(zdw[1] && zdw[1].I > 0), zdw);
  await c0.close();

  // ── 11. Telefon: všechny tři cesty ──
  const cT = await ktx(b, { viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true }), t = await str(cT);
  const At = await cestaA(t, true, false); check('telefon A: do souhrnu bez vodorovného posunu', At.k5 === 'souhrn' && At.pret.every(x => x <= 0), At.pret); await t.click('[data-action=tdPrsVlozit]'); await w(800); check('telefon A: vloženo', await t.evaluate(() => rozvPrvkyVse(__rz.rady).length > 10)); await t.evaluate(async () => { await dokUlozitOtevreny(); }); const tu = await t.evaluate(() => window.__dokOtevreny.uid);
  const Bt = await cestaB(t, true, tu); await dal(t); await t.click('[data-action=tdPrsRadekPridat][data-k=klima]'); await w(200); const pB3 = await pretek(t); await snim(t, 'e2-co-se-meni-B3-telefon'); await dal(t, 'tdPrsPreskocit'); const pB4 = await pretek(t); await dal(t, 'tdPrsPreskocit'); check('telefon B: do souhrnu bez vodorovného posunu', await krok(t) === 'souhrn' && Math.max(pB3, pB4, ...Bt.pret) <= 0, [pB3, pB4, Bt.pret]); await t.click('[data-action=tdPrsVlozit]'); await w(800); check('telefon B: vloženo jako rekonstrukce', await t.evaluate(() => DOK_TYPY.rozv.cist(dokForm()).druh) === 'rekonstrukce');
  await seznam(t); await t.click('[data-action=tdPrsOtevrit]:visible'); await t.click('.prs-cesta[data-k=dokumentace]'); let mp = 0; for (let i = 0; i < 9 && await krok(t) !== 'souhrn'; i++) { mp = Math.max(mp, await pretek(t)); await dal(t, 'tdPrsPreskocit'); } check('telefon C: do souhrnu bez vodorovného posunu', await krok(t) === 'souhrn' && mp <= 0, mp); await t.click('[data-action=tdPrsZavrit]'); await t.click('[data-action=tdPrsOtevrit]:visible'); await w(150); const bw = await t.locator('#modal-prs-ceka button').evaluateAll(a => a.map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.right <= 375]; })); check('telefon: okno rozdělaného průvodce, tlačítka přes šířku a ≥ 44 px', bw.every(x => x[1] >= 44 && x[2] && x[0] > 250), bw); await cT.close();

  // ── 12. Starý rozvaděč proti předchozí verzi: data, PDF, štítek ──
  const cS = await ktx(b), s1 = await str(cS, STARA); await s1.evaluate(async () => { STORE.technik = { jmeno: 'Jan Vzorný', firma: 'Elektro Vzor' }; await saveStore(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka(rozvVestavene().find(s => s.druh === 'skrin' && s.rady === 3 && s.modulu === 12).id)); }); await s1.evaluate('(' + byt.toString() + ')()');
  // v9.185: poznámky 11.4, 11.6 a 11.10 se tisknou jen s výsledkem → starý rozvaděč má kusové ověření vyplněné
  await s1.evaluate(async () => { dokForm().querySelector('[data-dk=soustava]').value = '3NPE ~400/230 V TN-S'; dokZmena(); rozvZalozkaNastavit('dok'); }); await s1.evaluate(require('./predvyplneno').KOV_VYPLNIT); await s1.evaluate(async () => { await dokUlozitOtevreny(); }); const dok = await s1.evaluate(() => JSON.stringify(DOK.dokumenty[0]));
  const otisk = async (q, dk) => q.evaluate(async dk => { const x = JSON.parse(dk); STORE.technik = { jmeno: 'Jan Vzorný', firma: 'Elektro Vzor' }; if (!dokNajit(x.uid)) { DOK.dokumenty.push(x); await dokZapsat(); } await dokOtevrit(x.uid); await new Promise(r => setTimeout(r, 400)); const pred = JSON.stringify(dokNajit(x.uid)); await dokUlozitZmeny(); const d = dokNajit(x.uid).data; return { data: JSON.stringify(dokNajit(x.uid)) === dk && pred === dk, pdf: DOK_TYPY.rozv.pdf(d).map(b => b.html || b.cela || '').join('\n'), st: rozvStitekHtml(d, ROZV_STITKY['90x45']), dxf: String(rozvDxfVytvor(d, {}, 'u')).length }; }, dk);
  const oS = await otisk(s1, dok), cN = await ktx(b), n1 = await str(cN), oN = await otisk(n1, dok);
  check('starý rozvaděč: data po otevření a uložení bajtově stejná', oN.data); check('starý rozvaděč: PDF, štítek i DXF jako v předchozí verzi', oS.pdf === oN.pdf && oS.st === oN.st && oS.dxf === oN.dxf && oS.pdf.length > 5000, [oS.pdf.length, oN.pdf.length, oS.dxf, oN.dxf]);
  }
  check('žádná chyba v konzoli', !chyby.filter(x => x !== 'test' && !/Error: test/.test(x)).length, chyby.slice(0, 5));
  await b.close(); const zle = res.filter(r => r[0] === '❌').length; console.log('\n' + res.length + ' kontrol, chyb ' + zle); process.exit(zle ? 1 : 0);
})().catch(e => { console.log('❌ PÁD ' + e.stack); process.exit(1); });
