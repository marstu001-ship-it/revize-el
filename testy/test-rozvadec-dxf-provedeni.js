// Import DXF — tři opravy (2026-12-15, v9.161):
// 1) „Provedení" z tabulky výkresu: PSC do hlavičky (nástěnné / zapuštěné / volně stojící), DBO do skříně (provedení
//    a materiál — přednost má skříň téhož provedení); bez jednoznačné shody „— vyberte —" a v náhledu původní text;
// 2) popisy u přístroje („Větrání", „Záložní", „Zás.230V", „Osvětlení chodba", „Topení") jdou do popisu vývodu, ne do
//    typu; katalogová čísla (LTN 16B/1, NSYCCOTHO, DR-120-12, A9F74116) zůstávají typem; náhled ukazuje obojí;
// 3) PSC: DIN lišta vzniklá u pole s montážní deskou leží NA desce (deska se nezkracuje), ve volném pruhu desky;
//    když volný není, nic se nemaže — upozornění přeplnění. Starší rozvaděče se otevřením nemění ani o bajt.
// Výkresy vymyšlené (testy/vstupy/dxf-import-provedeni.py). Na v9.160 spadne: PORT=8902 node testy/test-rozvadec-dxf-provedeni.js
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const b64 = f => fs.readFileSync(path.join(__dirname, 'vstupy', f)).toString('base64');
const BLOK = b64('dxf-provedeni-blok.dxf'), BUNKY = b64('dxf-provedeni-bunky.dxf'), NEJASNE = b64('dxf-provedeni-nejasne.dxf');
const SNIMKY = path.join(__dirname, '_beh'); fs.mkdirSync(SNIMKY, { recursive: true });

const pripravit = async (ctx, port) => {
  const p = await ctx.newPage(); p.on('pageerror', e => res.push('❌ chyba stránky ' + port + ' — ' + e.message));
  p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1200);
  await p.evaluate(async () => {
    await dokNacist();
    window.W = ms => new Promise(r => setTimeout(r, ms));
    window.nacti = async (b, jm) => { rozvDxfSoubor(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], jm)); await W(1000); };
    DOK.rozvKnihovna = (DOK.rozvKnihovna || []).concat([
      rozvPolozkaNorm({ id: 'u-t-th', kat: 'TH', nazev: 'Termostat (test)', vyrobce: 'Výrobce A', typ: 'NSYCCOTHO', obj: 'NSYCCOTHO', zdroj: 'import' }, 'pristroj'),
      Object.assign(rozvValidovat({ druh: 'skrin', nazev: 'Skříň s deskou (test)', vyrobce: 'Výrobce A', typ: 'SKD-1', typSkrine: 'prumyslova', montazniDeska: '554x730' }).polozka, { id: 'u-t-skd' })
    ]);
    rozvKnihovnaZmenena();
  });
  return p;
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await pripravit(ctx, PORT);

  // ── 2) popisy vývodů × typ (DBO, tabulka jako blok) ──
  const n = await p.evaluate(async (s) => {
    await dokOtevritSeznam('rozv'); await W(300); await nacti(s, 'provedeni.dxf');
    const box = document.getElementById('rzd-obsah');
    const R = {};
    __rzDxf.radky.forEach((r, i) => { const pp = box.querySelector('[data-rzd-popis="' + i + '"]'), kb = box.querySelector('[data-rzd-kabel="' + i + '"]');
      R[r.ozn] = { typ: r.typText, vyr: r.q.vyrobce || '', popis: pp ? pp.value : null, kabel: kb ? kb.value : null, vyk: (box.querySelector('tr[data-rzd="' + i + '"] .rzd-popis-vyk') || {}).textContent || '' }; });
    return { R, hlava: document.querySelector('#modal-rz-dxf .rzd-hlava').textContent };
  }, BLOK);
  await p.locator('#modal-rz-dxf .modal').first().screenshot({ path: path.join(SNIMKY, 'dxf-provedeni-nahled.png') }).catch(() => {});
  const R = n.R;
  check('2a) „Větrání", „Záložní", „Zás.230V", „Topení" jdou do popisu vývodu, ne do typu',
    R['-FA1'].popis === 'Větrání' && R['-FA2'].popis === 'Záložní' && R['-FA3'].popis === 'Zás.230V' && R['-FA5'].popis === 'Topení' && R['-FA7'].popis === 'Zás.230V' && R['-FA7'].typ === '',
    JSON.stringify([R['-FA1'], R['-FA2'], R['-FA3'], R['-FA5'], R['-FA7']]));
  check('2b) dva texty u přístroje se spojí do popisu v pořadí ve výkresu („Osvětlení chodba")', R['-FA4'].popis === 'Osvětlení chodba', JSON.stringify(R['-FA4']));
  check('2c) katalogová čísla zůstala v typu (LTN 16B/1, A9F74116, NSYCCOTHO, DR-120-12), i když popis stojí před nimi',
    R['-FA1'].typ === 'LTN 16B/1' && R['-FA5'].typ === 'A9F74116' && R['-TH1'].typ === 'NSYCCOTHO' && R['-G1'].typ === 'DR-120-12' && R['-FA8'].typ === 'A9F74110' && R['-FA8'].popis === 'Větrání',
    JSON.stringify([R['-FA5'], R['-TH1'], R['-G1'], R['-FA8']]));
  check('2d) zdroj: typ DR-120-12 a popis vývodu „Záložní"', R['-G1'].typ === 'DR-120-12' && R['-G1'].popis === 'Záložní', JSON.stringify(R['-G1']));
  check('2e) kabel u přístroje jde do sloupce Kabel', R['-FA3'].kabel === 'CYKY-J 3x2,5', JSON.stringify(R['-FA3']));
  check('2h) samostatný název výrobce nejde do popisu: FA5 „Schneider" → výrobce Schneider Electric, G1 „Mean Well", FA7 „ABB"; FA2 má výrobce OEZ z řady, „Hager" se ignoruje',
    R['-FA5'].vyr === 'Schneider Electric' && R['-FA5'].popis === 'Topení' && R['-G1'].vyr === 'Mean Well' && R['-G1'].popis === 'Záložní'
    && R['-FA7'].vyr === 'ABB' && R['-FA7'].popis === 'Zás.230V' && R['-FA2'].vyr === 'OEZ' && R['-FA2'].popis === 'Záložní' && !/Hager/.test(R['-FA2'].popis),
    JSON.stringify([R['-FA2'], R['-FA5'], R['-G1'], R['-FA7']]));
  check('2f) náhled ukazuje, co šlo do popisu vývodu („→ popis vývodu: Větrání")', /popis vývodu: Větrání/.test(R['-FA1'].vyk) && !R['-TH1'].vyk, R['-FA1'].vyk);
  check('1a) náhled DBO: „Provedení: Nástěnná oceloplechová → skříň: nástěnná, oceloplech"', /Provedení:\s*Nástěnná oceloplechová → skříň: nástěnná, oceloplech/.test(n.hlava), n.hlava);
  const z = await p.evaluate(async () => {
    await TD_AKCE.tdRDxfOk(); await W(800);
    const d = DOK_TYPY.rozv.cist(dokForm()), x = o => rfVse(d.rady).concat(...d.rady.map(r => r.prvky)).find(q => q.ozn === o);
    return { fa1: { vyvod: x('-FA1').vyvod, typ: x('-FA1').p.typ }, fa4: x('-FA4').vyvod, g1: { vyvod: x('-G1').vyvod, typ: x('-G1').p.typ, vyr: x('-G1').p.vyrobce }, fa2: { vyvod: x('-FA2').vyvod, vyr: x('-FA2').p.vyrobce },
      skrin: { pr: d.skrin.provedeni, mat: d.skrin.material, nazev: d.skrin.nazev } };
  });
  check('2g) po založení: vývod FA1 „Větrání", typ přístroje „LTN 16B/1"; zdroj G1 typ DR-120-12, vývod „Záložní"',
    z.fa1.vyvod === 'Větrání' && z.fa1.typ === 'LTN 16B/1' && z.fa4 === 'Osvětlení chodba' && z.g1.typ === 'DR-120-12' && z.g1.vyvod === 'Záložní', JSON.stringify(z));
  check('2i) po založení: zdroj G1 má výrobce Mean Well a vývod „Záložní"; FA2 zůstal OEZ (výrobce „Hager" se nepřepsal) s vývodem „Záložní"',
    z.g1.vyr === 'Mean Well' && z.g1.vyvod === 'Záložní' && z.fa2.vyr === 'OEZ' && z.fa2.vyvod === 'Záložní', JSON.stringify([z.fa2, z.g1]));
  check('1b) DBO: skříň s provedením nástěnná a materiálem oceloplech', z.skrin.pr === 'nástěnná' && z.skrin.mat === 'oceloplech', JSON.stringify(z.skrin));

  // ── 1) PSC: provedení do hlavičky ──
  const h1 = await p.evaluate(async (s) => {
    await dokUlozitZmeny(); await dokOtevritSeznam('psc'); await W(300); await nacti(s, 'bunky.dxf');
    const hl = document.querySelector('#modal-rz-dxf .rzd-hlava').textContent;
    await TD_AKCE.tdRDxfOk(); await W(800);
    const e = dokForm().querySelector('select[data-dk="provedeni"]');
    return { hl, v: e.value, d: DOK_TYPY.psc.cist(dokForm()).provedeni };
  }, BUNKY);
  check('1c) PSC (oddělené buňky): „volně stojící, plechové" → hlavička Provedení = volně stojící', h1.v === 'volně stojící' && h1.d === 'volně stojící' && /volně stojící, plechové → hlavička: volně stojící/.test(h1.hl), JSON.stringify(h1));
  await p.evaluate(() => { const d = document.querySelector('details.rz-hlavicka'); if (d) d.open = true; });
  await p.locator('details.rz-hlavicka').first().screenshot({ path: path.join(SNIMKY, 'dxf-provedeni-hlavicka.png') }).catch(() => {});
  const h2 = await p.evaluate(async (s) => {
    await dokUlozitZmeny(); await dokOtevritSeznam('psc'); await W(300); await nacti(s, 'blok.dxf');
    const hl = document.querySelector('#modal-rz-dxf .rzd-hlava').textContent;
    await TD_AKCE.tdRDxfOk(); await W(800);
    return { v: dokForm().querySelector('select[data-dk="provedeni"]').value, hl };
  }, BLOK);
  check('1d) PSC (tabulka v bloku): „Nástěnná oceloplechová" → hlavička nástěnné', h2.v === 'nástěnné', h2.v);
  check('1g) PSC náhled: „materiál: oceloplech (v hlavičce není, jen informace)"', /materiál: oceloplech \(v hlavičce není, jen informace\)/.test(h2.hl) && !/jen tady/.test(h2.hl), h2.hl);
  const h3 = await p.evaluate(async (s) => {
    await dokUlozitZmeny(); await dokOtevritSeznam('psc'); await W(300); await nacti(s, 'nejasne.dxf');
    const hl = document.querySelector('#modal-rz-dxf .rzd-hlava').textContent;
    await TD_AKCE.tdRDxfOk(); await W(800);
    const e = dokForm().querySelector('select[data-dk="provedeni"]');
    return { hl, v: e.value, prvni: e.options[0].text };
  }, NEJASNE);
  check('1e) nejasný text: pole „— vyberte —", v náhledu původní text', h3.v === '' && h3.prvni === '— vyberte —' && /dle dohody s investorem \(nepřiřazeno/.test(h3.hl), JSON.stringify(h3));
  const f = await p.evaluate(() => typeof dxfProvedeniZTextu !== 'function' ? 'funkce chybí' : [dxfProvedeniZTextu('nástěnný'), dxfProvedeniZTextu('na stěnu, plast'), dxfProvedeniZTextu('Stojanový'), dxfProvedeniZTextu('volně stojící nerezová'),
    dxfProvedeniZTextu('polozapuštěná'), dxfProvedeniZTextu('do duté stěny'), dxfProvedeniZTextu('nástěnná nebo zapuštěná'), dxfProvedeniZTextu('plechová')]
    .map(x => x.provedeni + '|' + x.material).join(';'));
  check('1f) rozpoznání tvarů slova (nástěnný, na stěnu, stojanový, volně stojící, polozapuštěná, dutá stěna); dvě provedení = nic',
    f === 'nástěnná|;nástěnná|plast;stojanová|;stojanová|nerez;polozapuštěná|;dutá stěna|;|;|oceloplech', f);

  // ── 3) DIN lišta na montážní desce ──
  const d1 = await p.evaluate(async (s) => {
    await dokUlozitZmeny(); await dokOtevritSeznam('psc'); await W(300); await nacti(s, 'blok.dxf');
    await TD_AKCE.tdRDxfOk(); await W(800);
    const pocet = rfVse(__rz.rady).length + __rz.rady.reduce((a, r) => a + r.prvky.length, 0);
    rozvSkrinNastavit(rozvKnihPolozka('u-t-skd')); await W(200); TD_AKCE.tdPscVymenit(); await W(300);
    const pl = __rz.skrin.pole[0], din = pl.dily.find(q => q.druh === 'din'), dsk = pl.dily.find(q => q.druh === 'deska'), geo = pscGeo(__rz);
    const gd = geo.pole[0].dily.find(g => g.dil === din), gk = geo.pole[0].dily.find(g => g.dil === dsk);
    return { naDesce: din.naDesce === true, deskaV: dsk.vyska, uvnitr: gd.y >= gk.y - 0.01 && gd.y + gd.h <= gk.y + gk.h + 0.01, obs: geo.pole[0].obsazeno,
      prepl: rozvPreplnene(__rz).map(q => q.text), pocet, po: rfVse(__rz.rady).length + __rz.rady.reduce((a, r) => a + r.prvky.length, 0),
      kol: Object.keys(pscKolize(__rz, geo)).length };
  }, BLOK);
  await p.locator('#rz-pohled .rz-svg-ram').first().screenshot({ path: path.join(SNIMKY, 'dxf-psc-din-na-desce.png') }).catch(() => {});
  check('3a) výměna za skříň s montážní deskou: DIN lišta je na desce, deska 730 mm (nezkrácená), lišta v ploše desky',
    d1.naDesce && d1.deskaV === 730 && d1.uvnitr && d1.obs === 730, JSON.stringify(d1));
  check('3b) nic přeplněné ani v kolizi, přístroje všechny zůstaly', !d1.prepl.length && d1.kol === 0 && d1.po === d1.pocet, JSON.stringify(d1));
  const d2 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('u-t-skd'), true); await W(200);
    const qf = rozvKnihovnaVse().find(it => it.kat === 'QF'); const a = rozvVlozit(qf.id); await W(150);
    const pa = dokKopie(a.pos), s = pscRozmer(a);
    const x = rozvVlozit('v-fa-1-B16'); await W(200);
    const pl = __rz.skrin.pole[0], din = pl.dily.find(q => q.druh === 'din'), dsk = pl.dily.find(q => q.druh === 'deska');
    const geo = pscGeo(__rz), gd = geo.pole[0].dily.find(g => g.dil === din), gk = geo.pole[0].dily.find(g => g.dil === dsk);
    const rel = gd.y - gk.y, prekryv = !(rel >= pa.y + s.h - 0.01 || rel + gd.h <= pa.y + 0.01);
    const vDin = geo.rady.some(g => !g.deska && __rz.rady[g.i].prvky.indexOf(x) !== -1);
    // drag cíl v ploše lišty = řada DIN (ne deska)
    const r0 = geo.rady.find(g => g.naDesce), cil = r0 && pscCilZBodu({ x: r0.x0 + 30, y: r0.y + 10 }, null, null);
    return { naDesce: din.naDesce === true, deskaV: dsk.vyska, rel, prekryv, vDin, qfPos: JSON.stringify(a.pos) === JSON.stringify(pa), cilDin: cil && !cil.deska,
      kol: Object.keys(pscKolize(__rz, geo)).length };
  });
  check('3c) deska s výkonovým jističem nahoře: lišta se přišroubuje do volného pruhu pod ním, jistič se nehnul, jistič B16 sedí na liště',
    d2.naDesce && d2.deskaV === 730 && !d2.prekryv && d2.rel > 0 && d2.qfPos && d2.vDin && d2.kol === 0, JSON.stringify(d2));
  check('3d) klepnutí / puštění v ploše lišty míří do řady DIN, ne na desku', d2.cilDin, JSON.stringify(d2));
  const d3 = await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('u-t-skd'), true); await W(200);
    const qf = rozvKnihovnaVse().find(it => it.kat === 'QF'); for (let i = 0; i < 40; i++) rozvVlozit(qf.id);
    await W(150); const pred = __rz.rady.reduce((a, r) => a + r.prvky.length, 0);
    rozvVlozit('v-fa-1-B16'); await W(200);
    return { pred, po: __rz.rady.reduce((a, r) => a + r.prvky.length, 0), prepl: rozvPreplnene(__rz).map(q => q.text).join(' | ') };
  });
  check('3e) plná deska: nic se nesmaže, upozornění přeplnění (překrývají se s DIN lištou)', d3.po === d3.pred + 1 && /montážní desce se .* překrývají .*\(i s DIN lištou na desce\)/.test(d3.prepl), JSON.stringify(d3));
  const d4 = await p.evaluate(async () => {   // DBO bez desky — beze změny
    await dokUlozitZmeny(); await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('v-pole-600'), true); await W(200);
    return __rz.skrin.pole[0].dily.map(q => q.druh + (q.naDesce ? '*' : '')).join();
  });
  check('3f) pole bez desky z knihovny se chová jako dřív (DIN segment nad deskou, bez lišty na desce)', d4 === 'din,deska', d4);

  // ── starší rozvaděče se otevřením nezmění (proti STARA_PORT) ──
  const s = await pripravit(ctx, STARA);
  const stary = await s.evaluate(async () => {
    await dokNovy('psc'); pscPolePridat(rozvKnihPolozka('u-t-skd'), true); rozvVlozit('v-fa-1-B16'); rozvVlozit('v-fa-1-B16');
    const qf = rozvKnihovnaVse().find(it => it.kat === 'QF'); rozvVlozit(qf.id);
    pscPolePridat(rozvKnihPolozka('v-pole-600'), true); rozvVlozit('v-fa-1-B10');
    await W(300); await dokUlozitZmeny(); await dokNacist();
    const doc = DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid);
    return { doc: JSON.stringify(doc), geo: JSON.stringify(pscGeo(doc.data).pole.map(q => q.dily.map(g => [g.x, g.y, g.w, g.h]))), svg: rozvSvg(doc.data, { tisk: true }) };
  });
  const nove = await p.evaluate(async (j) => {
    const doc = JSON.parse(j); DOK.dokumenty = [doc].concat(DOK.dokumenty.filter(x => x.uid !== doc.uid)); await dokZapsat();
    await dokOtevrit(doc.uid); await W(400);
    for (const zz of ['sch', 'dok', 'navrh']) { rozvZalozkaNastavit(zz); await W(200); }
    await dokUlozitZmeny(); await dokNacist();
    const d2 = DOK.dokumenty.find(x => x.uid === doc.uid);
    return { doc: JSON.stringify(d2), neul: dokNeulozeno(), geo: JSON.stringify(pscGeo(d2.data).pole.map(q => q.dily.map(g => [g.x, g.y, g.w, g.h]))), svg: rozvSvg(d2.data, { tisk: true }) };
  }, stary.doc);
  check('4a) PSC uložený v9.160 (DIN nad zkrácenou deskou): otevření a záložky — data bajtově stejná, nic neuloženo', nove.doc === stary.doc && !nove.neul);
  check('4b) … a geometrie dílů i čelní pohled v tisku znak po znaku jako v9.160', nove.geo === stary.geo && nove.svg === stary.svg, nove.geo.slice(0, 120));

  await b.close();
  res.forEach(r => console.log(r));
  const spatne = res.filter(r => r.startsWith('❌')).length;
  console.log((res.length - spatne) + ' ✅ / ' + spatne + ' ❌');
  process.exit(spatne ? 1 : 0);
})();
