// Import DXF — tabulka údajů rozvaděče v SAMOSTATNÝCH buňkách (2026-12-11):
// „Přívod" | „zdola", „Krytí" | „IP54/00", „Soustava" | „1 NPE AC 50 Hz 230 V / TN-C-S"… se spojí po řádcích
// (hodnota je MTEXT na středu buňky daleko vpravo, spodní řádek u rámu listu). Bez zjištěného přívodu
// hlavička „— vyberte —" a kontrola „Není vybraný směr přívodu". Ručně založený a starší rozvaděč beze změny.
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const b64 = f => fs.readFileSync(path.join(__dirname, 'vstupy', f)).toString('base64');
const S1 = b64('dxf-tabulka-bunky.dxf'), S2 = b64('dxf-tabulka-bez-privodu.dxf'), S3 = b64('dxf-tabulka-blok.dxf');
const SNIMKY = path.join(__dirname, '_beh'); fs.mkdirSync(SNIMKY, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await ctx.newPage(); p.on('pageerror', e => res.push('❌ chyba stránky — ' + e.message));
  const dialogy = []; let prijmout = true; p.on('dialog', d => { dialogy.push(d.message()); prijmout ? d.accept() : d.dismiss(); });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await w(1200);
  await p.evaluate(async () => {
    await dokNacist();
    window.W = ms => new Promise(r => setTimeout(r, ms));
    window.nacti = async (b64, jm) => { rozvDxfSoubor(new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], jm)); await W(1000); };
    window.sel = () => { const e = dokForm().querySelector('select[data-dk="privodSmer"]'); return { v: e.value, volby: [...e.options].map(o => o.text) }; };
    window.kontrola = () => rzsKontrola().map(n => n.text).join(' | ');
  });

  // ── 1) tabulka v buňkách → náhled ──
  const n1 = await p.evaluate(async (s) => {
    await dokOtevritSeznam('rozv'); await W(300); await nacti(s, 'tabulka.dxf');
    const H = __rzDxf.M.hlava;
    return { hlava: document.querySelector('#modal-rz-dxf .rzd-hlava').textContent, H: { kryti: H.kryti, soustava: H.soustava, privod: H.privod, provedeni: H.provedeni, rozmery: H.rozmery } };
  }, S1);
  await p.locator('#modal-rz-dxf .modal').first().screenshot({ path: path.join(SNIMKY, 'dxf-tabulka-nahled.png') }).catch(async () => p.screenshot({ path: path.join(SNIMKY, 'dxf-tabulka-nahled.png') }));
  check('1a) náhled: „Přívod: zespodu" z buněk „Přívod" | „zdola"', /Přívod:\s*zespodu/.test(n1.hlava), n1.hlava);
  check('1b) náhled: Krytí, Soustava, Provedení a Rozměry z oddělených buněk', /Krytí:\s*IP54\/00/.test(n1.hlava) && /Soustava:\s*1 NPE AC 50 Hz 230 V \/ TN-C-S/.test(n1.hlava) &&
    /Provedení:\s*nástěnné/.test(n1.hlava) && /Rozměry:\s*300x545x90/.test(n1.hlava), JSON.stringify(n1.H));
  const z1 = await p.evaluate(async () => { await TD_AKCE.tdRDxfOk(); await W(800); return { sel: sel(), d: cist2(), k: kontrola() };
    function cist2() { const d = DOK_TYPY.rozv.cist(dokForm()); return { privodSmer: d.privodSmer, soustava: d.soustava, kryti: d.krytiZavreno }; } });
  check('1c) po založení hlavička „Přívod do skříně" = zespodu, bez volby „— vyberte —"', z1.sel.v === 'zespodu' && z1.d.privodSmer === 'zespodu' && !z1.sel.volby.some(t => /vyberte/.test(t)), JSON.stringify(z1));
  check('1d) kontrola nehlásí chybějící směr přívodu', !/Není vybraný směr přívodu/.test(z1.k), z1.k);

  // ── 2) bez přívodu ──
  const n2 = await p.evaluate(async (s) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokOtevritSeznam('rozv'); await W(300); await nacti(s, 'bez.dxf');
    const hl = document.querySelector('#modal-rz-dxf .rzd-hlava').textContent;
    await TD_AKCE.tdRDxfOk(); await W(800);
    return { hl, sel: sel(), smer: DOK_TYPY.rozv.cist(dokForm()).privodSmer, k: kontrola(), uid: __dokOtevreny.uid };
  }, S2);
  check('2a) náhled bez přívodu: „směr nezjištěn – vyberete v hlavičce"', /Přívod:\s*směr nezjištěn/.test(n2.hl), n2.hl);
  check('2b) hlavička „— vyberte —", v datech prázdný směr (ne tiché „shora")', n2.sel.v === '' && n2.sel.volby[0] === '— vyberte —' && n2.smer === '', JSON.stringify(n2.sel) + ' ' + n2.smer);
  check('2c) kontrola „Co ještě chybí" upozorní „Není vybraný směr přívodu"', /Není vybraný směr přívodu/.test(n2.k), n2.k);
  const n2u = await p.evaluate(async (uid) => { await dokUlozitZmeny(); return DOK.dokumenty.find(x => x.uid === uid).data.privodSmer; }, n2.uid);
  check('2d) uložený rozvaděč má směr prázdný', n2u === '', JSON.stringify(n2u));
  prijmout = false; dialogy.length = 0;
  const n2p = await p.evaluate(async () => { rozvZalozkaNastavit('dok'); await W(300); await TD_AKCE.tdRDokPdf(); await W(400); return document.querySelector('#screen-dok-pdf').classList.contains('active'); });
  check('2e) kontrola před PDF: dotaz „Není vybraný směr přívodu", Zrušit = žádné PDF', dialogy.some(t => /Není vybraný směr přívodu/.test(t)) && !n2p, dialogy.join(' | '));
  prijmout = true;
  const n2s = await p.evaluate(async () => {
    rozvZalozkaNastavit('navrh'); await W(200);
    const e = dokForm().querySelector('select[data-dk="privodSmer"]'); e.value = 'shora'; e.dispatchEvent(new Event('change', { bubbles: true })); await W(300);
    return { smer: DOK_TYPY.rozv.cist(dokForm()).privodSmer, k: kontrola() };
  });
  check('2f) výběr „shora" upozornění zruší a uloží shora', n2s.smer === 'shora' && !/Není vybraný směr přívodu/.test(n2s.k), JSON.stringify(n2s));

  // ── 3) ručně založený a starší rozvaděč beze změny ──
  const n3 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('rozv'); await W(400);
    const s = sel(), k = kontrola(), smer = DOK_TYPY.rozv.cist(dokForm()).privodSmer;
    // starší rozvaděč bez klíče privodSmer
    const data = DOK_TYPY.rozv.novy(); delete data.privodSmer; data.oznaceni = 'RS-stary';
    const uid = 'stary-' + Date.now(); DOK.dokumenty.push({ uid, typ: 'rozv', vytvoreno: Date.now(), upraveno: Date.now(), data }); await dokZapsat();
    const pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === uid));
    await dokUlozitZmeny(); await dokOtevrit(uid); await W(500);
    const s2 = sel(); await dokUlozitZmeny();
    return { s, k, smer, s2, beze: pred === JSON.stringify(DOK.dokumenty.find(x => x.uid === uid)) };
  });
  check('3a) ručně založený nový rozvaděč: shora, bez „— vyberte —", bez upozornění', n3.s.v === 'shora' && n3.smer === 'shora' && !n3.s.volby.some(t => /vyberte/.test(t)) && !/Není vybraný/.test(n3.k), JSON.stringify(n3));
  check('3b) starší rozvaděč bez klíče: ukáže shora jako dřív a otevřením se data nezmění', n3.s2.v === 'shora' && !n3.s2.volby.some(t => /vyberte/.test(t)) && n3.beze, JSON.stringify(n3.s2) + ' ' + n3.beze);

  // ── 4) tabulka jako blok s TEXTy: „sdola", „Rozměr  š x v x h [mm]", „IP65/00", ochrana o půl řádku níž ──
  const n4 = await p.evaluate(async (s) => {
    await dokUlozitZmeny(); await dokOtevritSeznam('rozv'); await W(300); await nacti(s, 'blok.dxf');
    const hl = document.querySelector('#modal-rz-dxf .rzd-hlava').textContent;
    await TD_AKCE.tdRDxfOk(); await W(800);
    const d = DOK_TYPY.rozv.cist(dokForm());
    return { hl, H: __rzDxf && __rzDxf.M ? __rzDxf.M.hlava : null, smer: d.privodSmer, kz: d.krytiZavreno, ko: d.krytiOtevreno, tech: d.tech || {}, skrin: (d.skrin || {}).rozmery,
      jedn: [dxfSmerZTextu('sdola'), dxfSmerZTextu('ze spodu'), dxfSmerZTextu('spodem'), dxfSmerZTextu('zhora'), dxfSmerZTextu('vrchem'), rozvSmerNorm('sdola'), JSON.stringify(dxfKryti('IP54 / IP20'))] };
  }, S3);
  check('4a) náhled: „Přívod: zespodu" z překlepu „sdola" (text „Přívod WL 08" jinde ho nepřebije)', /Přívod:\s*zespodu/.test(n4.hl), n4.hl);
  check('4b) náhled: Rozměry 600x760x355 (ne „š x v x h [mm]"), Krytí IP65/00, Vnější vlivy normální', /Rozměry:\s*600x760x355/.test(n4.hl) && !/š x v x h/.test(n4.hl) && /Krytí:\s*IP65\/00/.test(n4.hl) && /Vnější vlivy:\s*normální/.test(n4.hl), n4.hl);
  check('4c) založený: přívod zespodu, krytí zavřeno IP65 / otevřeno IP00', n4.smer === 'zespodu' && n4.kz === 'IP65' && n4.ko === 'IP00', JSON.stringify([n4.smer, n4.kz, n4.ko]));
  check('4d) technické údaje: rozměry v × š × h = 760 × 600 × 355, vlivy normální', n4.tech.rozmery === '760 × 600 × 355' && n4.tech.vlivy === 'normální', JSON.stringify(n4.tech));
  check('4e) ochrana z hodnoty o půl řádku níž, hmotnost „-" = prázdné', n4.tech.ochrana === 'samočinným odpojením od zdroje' && !n4.tech.hmotnost, JSON.stringify(n4.tech));
  check('4f) směr: sdola / ze spodu / spodem = zespodu, zhora / vrchem = shora; IP54 / IP20', n4.jedn.join('|') === 'zespodu|zespodu|zespodu|shora|shora|zespodu|{"zavreno":"IP54","otevreno":"IP20"}', n4.jedn.join('|'));

  await b.close();
  console.log(res.join('\n'));
  console.log('\n' + res.filter(r => r.startsWith('✅')).length + '/' + res.length);
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
