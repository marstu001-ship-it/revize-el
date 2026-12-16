// Krytí přístrojů v obalu proti deklarovanému krytí rozvaděče (v9.165) — „Co ještě chybí".
// Vymyšlená data: zásuvková skříň ZS1 (testy/zasuvkova-skrin.js) a byt 3+1 (testy/rozvadec-byt.js)
// s vymyšlenými prvky „na dveřích" a „mimo rozvaděč". Kontrola jen počítá, nic neukládá.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const SNIMKY = process.env.SNIMKY;   // složka pro snímky ke schválení (nepovinné)
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 } });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1500);
  await p.evaluate(() => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', mesto: 'Kyjov' }); saveStore(); });
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString());

  // ── 0. rozbor kódu IP ──
  const r0 = await p.evaluate(() => {
    const t = (pr, dek) => rzsIpNizsi(rzsIpNejvyssi(pr), rzsIpKody(dek)[0]);
    return {
      a: t('IP44', 'IP54'), b: t('IP44/IP54', 'IP54'), c: t('IP44, IP54', 'IP54'), d: t('IP67', 'IP54'),
      e: t('IPX4', 'IP55'), e2: t('IPX4', 'IP54'), f: t('IP20', 'IP2XC'), g: t('IP2XC', 'IP54'), h: t('ip 44', 'IP54'),
      n1: rzsIpNejvyssi(''), n2: rzsIpNejvyssi('neuvedeno'), n3: rzsIpKody('IP4')[0] || null, k: rzsIpNejvyssi('IP44/IP54').kod
    };
  });
  check('rozbor: IP44 < IP54 = nález, IP44/IP54 i „IP44, IP54" = bere se nejvyšší (bez nálezu)', r0.a === true && r0.b === false && r0.c === false && r0.k === 'IP54', JSON.stringify(r0));
  check('rozbor: IP67 proti IP54 bez nálezu, malá písmena a mezera („ip 44") se přečtou', r0.d === false && r0.h === true);
  check('rozbor: IPX4 — první číslice se neporovná, druhá ano (IPX4 / IP55 nález, IPX4 / IP54 bez)', r0.e === true && r0.e2 === false);
  check('rozbor: IP2XC — porovná se jen platná číslice (IP20 / IP2XC bez nálezu, IP2XC / IP54 nález)', r0.f === false && r0.g === true);
  check('rozbor: prázdné, nečitelné a jednomístné krytí = nic', r0.n1 === null && r0.n2 === null && r0.n3 === null);

  // ── 1. zásuvková skříň ──
  await p.evaluate(async () => { await window.__zs(); });
  await w(300);
  const chybi = () => p.evaluate(() => { rzsChybiVykreslit(); return (__rz.__chybi || []).map(n => n.text); });
  const kryti = L => L.filter(t => /^Krytí přístroje/.test(t));
  const otisk = () => p.evaluate(() => JSON.stringify(DOK.dokumenty.find(x => x.uid === window.__dokOtevreny.uid)));
  check('ZS1 (IP54, zásuvky IP67 a IP54): žádný nález krytí', kryti(await chybi()).length === 0, kryti(await chybi()).join(' | '));
  const ulozeno1 = await otisk();
  // jedna zásuvka IP44 (zapsaná v datech skříně jako po výběru z knihovny)
  await p.evaluate(async () => { zsZasNajit('z2').p.ip = 'IP44'; rozvPohledVykreslit(); dokZmena(); await dokUlozitOtevreny(); });
  let L = kryti(await chybi());
  check('ZS IP54 se zásuvkou IP44 → nález s textem', L.length === 1 && L[0] === 'Krytí přístroje -XZ3 je IP44, rozvaděč deklaruje IP54 (dveře zavřené) – snižte deklarované krytí nebo vyměňte přístroj.', L.join(' | '));
  check('nález je upozornění (⚠), ne chyba', await p.evaluate(() => (__rz.__chybi || []).some(n => /^Krytí/.test(n.text) && n.u === 'upoz')));
  // pruh se zobrazí i v Dokumentech
  await p.evaluate(() => { const d = document.getElementById('rz-chybi'); if (d) d.open = true; });
  if (SNIMKY) { await p.evaluate(() => { const e = document.getElementById('rz-chybi'); e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); }); await w(300); await p.screenshot({ path: SNIMKY + '/1-zs-pruh.png' }); }
  // klepnutí na nález
  const btn = p.locator('#rz-chybi .rzs-n-text', { hasText: 'Krytí přístroje -XZ3' }).first();
  await btn.click(); await w(500);
  const sel = await p.evaluate(() => ({ vz: __rz.vyberZas, vy: __rz.vyber, pan: (document.getElementById('rz-vlastnosti') || {}).innerText || '' }));
  check('klepnutí na nález vybere zásuvku -XZ3 na čele', [].concat(sel.vz || []).length === 1 && [].concat(sel.vz)[0] === 'z2', JSON.stringify(sel.vz));
  if (SNIMKY) { await p.evaluate(() => { const e = document.getElementById('zs-celo'); if (e) e.scrollIntoView({ block: 'center' }); }); await w(400); await p.screenshot({ path: SNIMKY + '/2-zs-po-klepnuti.png' }); }
  await p.evaluate(() => rozvZalozkaNastavit('dok')); await w(400);
  const vDok = await p.evaluate(() => { rzsChybiVykreslit(); const e = document.getElementById('rzs-chybi-dok'); return e ? e.innerText : null; });
  check('v Dokumentech („Co ještě chybí") je tentýž nález', vDok != null && /Krytí přístroje -XZ3 je IP44/.test(vDok), vDok && vDok.slice(0, 200));
  await p.evaluate(() => rozvZalozkaNastavit('navrh')); await w(300);
  // varianty
  const varianta = async (ip, dek) => { await p.evaluate(([ip, dek]) => { zsZasNajit('z2').p.ip = ip; const e = dokForm().querySelector('[data-dk="krytiZavreno"]'); e.value = dek; e.dispatchEvent(new Event('input', { bubbles: true })); }, [ip, dek]); return kryti(await chybi()); };
  check('zásuvka IP44/IP54 → bez nálezu', (await varianta('IP44/IP54', 'IP54')).length === 0);
  check('zásuvka IP67 → bez nálezu', (await varianta('IP67', 'IP54')).length === 0);
  L = (await varianta('IPX4', 'IP55')).filter(t => /-XZ3 /.test(t));   // ostatní zásuvky IP67 / IP54 se tu hlídají zvlášť
  check('IPX4 proti IP55 → nález kvůli druhé číslici', L.length === 1 && /je IPX4, rozvaděč deklaruje IP55/.test(L[0]), L.join(' | '));
  check('IPX4 proti IP54 → bez nálezu (druhá číslice shodná, první neuvedená)', (await varianta('IPX4', 'IP54')).length === 0);
  L = await varianta('IP20', 'IP2XC');
  check('deklarace IP2XC → porovná se jen platná číslice (IP20 bez nálezu)', L.length === 0, L.join(' | '));
  L = await varianta('IP10', 'IP2XC');
  check('deklarace IP2XC, zásuvka IP10 → nález (první číslice), text s deklarací IP2XC', L.length === 1 && /je IP10, rozvaděč deklaruje IP2XC \(dveře zavřené\)/.test(L[0]), L.join(' | '));
  check('chybějící IP u zásuvky → bez nálezu a bez hlášky „neuvedeno"', (await varianta('', 'IP54')).length === 0 && !(await chybi()).some(t => /neuvedeno/i.test(t)));
  check('chybějící deklarované krytí → bez nálezu', (await varianta('IP20', '')).length === 0);
  // vidlice se nekontroluje
  await p.evaluate(() => { zsZasNajit('z2').p.ip = 'IP67'; const e = dokForm().querySelector('[data-dk="krytiZavreno"]'); e.value = 'IP54'; e.dispatchEvent(new Event('input', { bubbles: true })); const v = dokForm().querySelector('[data-dk="vidlice.ip"]'); v.value = 'IP20'; v.dispatchEvent(new Event('input', { bubbles: true })); });
  check('vidlice IP20 (na kabelu) se nekontroluje', kryti(await chybi()).length === 0);
  // zahodit změny ve formuláři ZS, aby uložená data zůstala jak byla
  await p.evaluate(async () => { const v = dokForm().querySelector('[data-dk="vidlice.ip"]'); v.value = 'IP67'; v.dispatchEvent(new Event('input', { bubbles: true })); zsZasNajit('z2').p.ip = 'IP44'; await dokUlozitOtevreny(); });

  // ── 2. otevření a uložení beze změny (ZS) ──
  const ulozeno2 = await otisk();
  const uidZs = await p.evaluate(() => window.__dokOtevreny.uid);
  await p.evaluate(async uid => { await dokOtevrit(uid); }, uidZs); await w(400);
  await chybi();
  await p.evaluate(() => rozvZalozkaNastavit('dok')); await w(300); await p.evaluate(() => rozvZalozkaNastavit('navrh')); await w(200);
  await p.evaluate(async () => { await dokUlozitOtevreny(); });
  const ulozeno3 = await otisk();
  check('ZS: otevření, kontrola a uložení — data bajtově stejná', ulozeno2 === ulozeno3, ulozeno2.length + ' / ' + ulozeno3.length);
  check('ZS: kontrola nezapsala do dat nic navíc (žádný nový klíč)', !/rzsKryti|krytiNalez/.test(ulozeno3) && ulozeno1.length > 0);

  // ── 3. běžný rozvaděč: prvek na dveřích a mimo rozvaděč ──
  const uidRz = await p.evaluate(async () => {
    const dk = (s, v) => { const e = dokForm().querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv');
    dk('[data-dk="oznaceni"]', 'RH1'); dk('[data-dk="stavba"]', 'Byt 3+1, Vymyšlená 12'); dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
    dk('[data-dk="krytiZavreno"]', 'IP54'); dk('[data-dk="krytiOtevreno"]', 'IP20'); dk('[data-dk="privodSmer"]', 'shora');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    window.__rozvByt();
    const N = o => rozvPolozkaNorm(Object.assign({ kat: 'VNEJSI', vyrobce: 'obecný', zdroj: 'vestaveny' }, o), 'pristroj');
    rozvVnejsiPridat(N({ nazev: 'Signálka na dveřích', prislTyp: 'jine', ip: 'IP40' }), { dvere: true, uvnitr: true, bezVyberu: true });
    rozvVnejsiPridat(N({ nazev: 'Tlačítko na dveřích', prislTyp: 'tlacitko', ip: 'IP65' }), { dvere: true, uvnitr: true, bezVyberu: true });
    rozvVnejsiPridat(N({ nazev: 'Tlačítko mimo rozvaděč', prislTyp: 'tlacitko', ip: 'IP20' }), { misto: 'chodba', uvnitr: true, bezVyberu: true });
    rozvVnejsiPridat(N({ nazev: 'Přepínač na dveřích bez IP', prislTyp: 'jine' }), { dvere: true, uvnitr: true, bezVyberu: true });
    rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena(); await dokUlozitOtevreny();
    return window.__dokOtevreny.uid;
  });
  await w(400);
  const vn = await p.evaluate(() => __rz.vnejsi.map(x => ({ uid: x.uid, ozn: x.ozn, ip: x.p.ip, dvere: !!x.dvere })));
  check('prvky mimo rozvaděč mají v datech krytí z knihovny (x.p.ip)', vn.length === 4 && vn[0].ip === 'IP40' && vn[2].ip === 'IP20', JSON.stringify(vn));
  L = kryti(await chybi());
  check('prvek na dveřích IP40 v rozvaděči IP54 → nález', L.length === 1 && L[0] === 'Krytí přístroje ' + vn[0].ozn + ' je IP40, rozvaděč deklaruje IP54 (dveře zavřené) – snižte deklarované krytí nebo vyměňte přístroj.', L.join(' | '));
  check('prvek mimo rozvaděč IP20 → bez nálezu', !L.some(t => t.indexOf(vn[2].ozn + ' ') !== -1));
  check('prvek na dveřích IP65 i bez IP → bez nálezu', !L.some(t => t.indexOf(vn[1].ozn + ' ') !== -1 || t.indexOf(vn[3].ozn + ' ') !== -1));
  check('přístroje na lištách se nekontrolují (žádný jiný nález krytí)', L.length === 1);
  await p.evaluate(() => { const d = document.getElementById('rz-chybi'); if (d) d.open = true; });
  if (SNIMKY) { await p.evaluate(() => { const e = document.getElementById('rz-chybi'); e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); }); await w(300); await p.screenshot({ path: SNIMKY + '/3-rozvadec-pruh.png' }); }
  await p.locator('#rz-chybi .rzs-n-text', { hasText: 'Krytí přístroje ' + vn[0].ozn }).first().click(); await w(500);
  const s3 = await p.evaluate(() => ({ vn: __rz.vyberVn, vyb: (document.querySelector('.rz-vn.vyb .rz-vn-b') || {}).getAttribute && document.querySelector('.rz-vn.vyb .rz-vn-b').getAttribute('data-uid') }));
  check('klepnutí na nález označí řádek prvku na dveřích', s3.vn === vn[0].uid && s3.vyb === vn[0].uid, JSON.stringify(s3));
  if (SNIMKY) { await p.evaluate(() => { const e = document.querySelector('.rz-vn.vyb'); if (e) e.scrollIntoView({ block: 'center' }); }); await w(400); await p.screenshot({ path: SNIMKY + '/4-rozvadec-po-klepnuti.png' }); }

  // ── 4. otevření a uložení beze změny (rozvaděč) ──
  const r1 = await otisk();
  await p.evaluate(async uid => { await dokOtevrit(uid); }, uidRz); await w(400);
  await chybi(); await p.evaluate(() => rozvZalozkaNastavit('dok')); await w(300); await chybi();
  await p.evaluate(() => rozvZalozkaNastavit('navrh')); await w(200);
  await p.evaluate(async () => { await dokUlozitOtevreny(); });
  const r2 = await otisk();
  check('rozvaděč: otevření, kontrola a uložení — data bajtově stejná', r1 === r2, r1.length + ' / ' + r2.length);

  check('žádná chyba JavaScriptu', chyby.length === 0, chyby.join(' | '));
  await b.close();
  res.forEach(r => console.log(r));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log('❌ SELHALO ' + e.message); process.exit(1); });
