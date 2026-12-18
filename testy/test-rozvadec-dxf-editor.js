// „📐 Stáhnout pro CAD (DXF)" i v editoru rozvaděče a na záložce Dokumenty (v9.166).
// Dřív šel výkres pro CAD stáhnout jen z náhledu PDF. Hlídá se, že:
//  - tlačítko je v liště editoru vedle „Náhled PDF" (DBO, PSC, ZS), ne u protokolu vnějších vlivů,
//    se stejným popiskem a nápovědou jako v náhledu PDF,
//  - soubor z editoru i ze záložky Dokumenty je BAJTOVĚ SHODNÝ se souborem z náhledu PDF
//    téhož rozvaděče a má tentýž název,
//  - stažení beze změny dokument nezapíše (data bajtově stejná),
//  - soubor jde načíst zpátky přes „📐 Načíst výkres z CAD (DXF)" (program pozná vlastní výkres).
// Vše vymyšlené (rozvadec-byt.js, rozvadec-psc-hala.js, zasuvkova-skrin.js).
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const VYST = path.join(__dirname, '_beh', 'dxf-editor'); fs.mkdirSync(VYST, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(() => {
    try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
    try { delete window.showSaveFilePicker; window.showSaveFilePicker = undefined; } catch (e) {}
  });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  if (process.env.LADIT) p.on('console', m => console.log('C', m.text()));
  await p.goto(URL); await w(1200);

  const stahni = async (klik, jm) => {
    await w(1700);   // ulozitSoubor má pojistku 1,5 s proti dvojímu stažení
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(async e => { console.log('TOAST', await p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent).join('|'))); throw e; }), klik()]);
    const f = path.join(VYST, jm); await dl.saveAs(f);
    return { nazev: dl.suggestedFilename(), data: fs.readFileSync(f), cesta: f };
  };
  const ulozenaData = () => p.evaluate(() => { const o = window.__dokOtevreny; const x = DOK.dokumenty.filter(y => y.uid === o.uid)[0]; return JSON.stringify(x); });

  const zkus = async (typ, pripravit) => {
    await pripravit();
    await p.evaluate(async () => { await dokUlozitZmeny(); dokOznacUlozeno && dokOznacUlozeno(); });
    await w(300);
    const btn = p.locator('#dok-btn-dxf');
    check(typ + ': tlačítko v liště editoru je vidět', await btn.isVisible());
    const lista = await p.evaluate(() => { const a = [...document.querySelectorAll('#screen-dok-form .dok-lista-akce > button')].filter(x => x.offsetParent); return a.map(x => x.textContent.trim()); });
    const iD = lista.indexOf('📐 Stáhnout pro CAD (DXF)'), iN = lista.indexOf('📄 Náhled PDF');
    check(typ + ': je hned vedle „Náhled PDF"', iD >= 0 && iN === iD + 1, lista.join(' | '));
    const pred = await ulozenaData();
    const E = await stahni(() => btn.click(), typ + '-editor.dxf');
    await w(400);
    check(typ + ': stažení beze změny dokument nezapíše', (await ulozenaData()) === pred);
    // Záložka Dokumenty
    await p.evaluate(() => rozvZalozkaNastavit('dok')); await w(400);
    const bd = p.locator('#rz-pan-dok .rz-dok-dxf-btn');
    check(typ + ': tlačítko na záložce Dokumenty', await bd.isVisible());
    const D = await stahni(() => bd.click(), typ + '-dokumenty.dxf');
    await p.evaluate(() => rozvZalozkaNastavit('navrh')); await w(300);
    // Náhled PDF
    await p.evaluate(() => dokNahled()); await w(2500);
    const bp = p.locator('#dok-pdf-dxf');
    const tit = await p.evaluate(() => ({ a: document.getElementById('dok-pdf-dxf').title, b: document.getElementById('dok-btn-dxf').title,
      ta: document.getElementById('dok-pdf-dxf').textContent.trim(), tb: document.getElementById('dok-btn-dxf').textContent.trim() }));
    check(typ + ': stejný popisek a nápověda jako v náhledu PDF', tit.a === tit.b && tit.ta === tit.tb, tit.tb + ' / ' + tit.b);
    const N = await stahni(() => bp.click(), typ + '-nahled.dxf');
    check(typ + ': soubor z editoru je bajtově shodný se souborem z náhledu PDF', E.data.length > 1000 && E.data.equals(N.data), E.data.length + ' / ' + N.data.length + ' B');
    check(typ + ': soubor ze záložky Dokumenty je bajtově shodný', D.data.equals(N.data));
    check(typ + ': stejný název souboru', E.nazev === N.nazev && D.nazev === N.nazev && /\.dxf$/.test(E.nazev), E.nazev);
    await p.evaluate(() => { const b2 = document.querySelector('#screen-dok-pdf [data-action="tdPdfZpet"], #screen-dok-pdf .dok-mini'); if (b2) b2.click(); });
    await w(400);
    return E;
  };

  // DBO — byt 3+1
  const E = await zkus('DBO', () => p.evaluate(async (src) => {
    await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + src + ')')();
  }, require('./rozvadec-byt.js').toString()));
  // Zpětné načtení přes „Načíst výkres z CAD (DXF)" na seznamu rozvaděčů
  await p.evaluate(async () => { await dokUlozitZmeny(); await dokOtevritSeznam('rozv'); }); await w(600);
  const bImp = p.locator('#screen-dok-seznam [data-action="tdRDxf"]');
  check('na seznamu je „📐 Načíst výkres z CAD (DXF)"', await bImp.isVisible());
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), bImp.click()]);
  await fc.setFiles(E.cesta); await w(1500);
  const imp = await p.evaluate(() => { const m = document.getElementById('modal-rz-dxf'); return { open: m.classList.contains('open'), txt: m.innerText, aktual: !!(window.__rzDxf && __rzDxf.aktual) }; });
  check('soubor jde načíst zpátky (otevře se náhled importu)', imp.open, imp.txt.slice(0, 80).replace(/\s+/g, ' '));
  check('program pozná vlastní výkres (nabídne aktualizaci existujícího)', imp.aktual && /vznikl v tomto programu/i.test(imp.txt));
  await p.evaluate(() => TD_AKCE.tdRDxfZavrit()); await w(200);

  // PSC a ZS
  await zkus('PSC', () => p.evaluate(require('./rozvadec-psc-hala.js')));
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  await zkus('ZS', () => p.evaluate(() => window.__zs()));

  // Protokol vnějších vlivů tlačítko nemá
  await p.evaluate(async () => { await dokUlozitZmeny(); await dokNovy('pouvv'); }); await w(400);
  check('protokol vnějších vlivů tlačítko nemá', !(await p.locator('#dok-btn-dxf').isVisible()));
  await p.evaluate(async () => { await dokUlozitZmeny(); }).catch(() => {});

  check('bez chyb na stránce', !err.length, err.join(' | '));
  await b.close();
  res.forEach(r => console.log(r));
  console.log(res.filter(r => r.startsWith('✅')).length + ' ✅ / ' + res.filter(r => r.startsWith('❌')).length + ' ❌');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.error('SELHALO', e); process.exit(1); });
