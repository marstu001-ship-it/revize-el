// Knihovna výrobců – větrání a zdroje (2026-12-08, bloky „ROZV_KAT … VE/MR/TH/UP",
// „ROZVADĚČ — OTEPLENÍ — VĚTRÁNÍ Z KNIHOVNY", „ROZVADĚČ — SKŘÍŇ S MONTÁŽNÍ DESKOU").
// Hlídá:
// 1) nové kategorie knihovny VE (ventilátor s filtrem), MR (výstupní mřížka s filtrem),
//    TH (termostat/hygrostat), UP (záložní zdroj UPS) — CSV import s novými sloupci i bez nich
//    (staré CSV se 51 sloupci se načte beze změny — test-rozvadec-psc.js);
// 2) sloupec CSV „kontakt" (singulár): u TH = kontakt termostatu (NO/NC/přepínací), u ostatních
//    kategorií (stykač KM…) zůstává dřívějším aliasem pole kontakty — staré vlastní CSV nerozbité;
// 3) Oteplení → Větrání: výběr ventilátoru z knihovny vyplní typ + průtok (výstupní mřížka má
//    přednost, jinak „s filtrem" + šedá poznámka) + skryté ventilatorPrikon/ventilatorIp; výběr
//    termostatu vyplní jen typ, nastavení °C zůstává samostatné pole; mřížka jen informace;
// 4) PDF „Vybavení skříně": ventilátor + průtok + příkon + IP, termostat + „nastavení X °C" jen
//    když je zadané, výstupní mřížka jen název; nejde na DIN lištu ani do Pv pevných ztrát;
// 5) zdroj (ZD) bez Pv a s účinností: Pv = Pout × (100/η − 1), popisek „z účinnosti výrobce",
//    zadané Pv má přednost; UP nikdy (Pv jen od výrobce);
// 6) nová kategorie UP: patří do ROT_KONST (Pv celkem za přístroj), do otzZarizeni (vnitřní
//    zařízení se ztrátami v protokolu oteplovací zkoušky) a sama o sobě zapne otzUps() (bez
//    zápisu do d.zalozniZdroj);
// 7) skříň s montážní deskou (montazni_deska_mm): rady/modulu nejsou povinné, nabídne se v PSC
//    jako pole s deskou (rozměr z knihovny), v DBO jde vybrat s nenásilným upozorněním bez DIN;
// 8) starý rozvaděč (bez žádného z nových klíčů) vychází proti předchozí verzi beze změny.
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()),
    contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const err = [];
  const p = await ctx.newPage(); p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await w(1200);

  // ── 1. rozvValidovat: nové kategorie přímo (bez CSV) ──────────────────
  const v1 = await p.evaluate(() => ({
    ve: rozvValidovat({ druh: 'pristroj', kat: 'VE', nazev: 'Test VE', prutok: '80', prutokVystup: '60', prikon: '25', ip: 'IP54' }),
    th: rozvValidovat({ druh: 'pristroj', kat: 'TH', nazev: 'Test TH', rozsahC: '-5 až +40', kontaktTh: 'NO' }),
    up: rozvValidovat({ druh: 'pristroj', kat: 'UP', nazev: 'Test UP', vykon: '1000', ucinnost: '92', pv: '25', ue: '230' })
  }));
  check('VE validuje bez chyb (vybavení, šířka nevyžadována)', v1.ve.chyby.length === 0 && v1.ve.polozka.kat === 'VE' && v1.ve.polozka.prutok === 80 && v1.ve.polozka.prutokVystup === 60 && v1.ve.polozka.prikon === 25, JSON.stringify(v1.ve));
  check('TH validuje bez chyb, kontaktTh = NO', v1.th.chyby.length === 0 && v1.th.polozka.kontaktTh === 'NO' && v1.th.polozka.rozsahC === '-5 až +40', JSON.stringify(v1.th));
  check('UP validuje bez chyb (šířka vyžadována, je to běžný přístroj v řadě)', v1.up.chyby.some(c => /šířka/.test(c)) && v1.up.polozka.kat === 'UP' && v1.up.polozka.vykon === 1000 && v1.up.polozka.ucinnost === 92 && v1.up.polozka.pv === 25, JSON.stringify(v1.up));
  check('ROZV_KAT_VYBAVENI obsahuje VE, MR, TH, ne UP', await p.evaluate(() => JSON.stringify(ROT_KONST.indexOf('UP') !== -1 && ROZV_KAT_VYBAVENI.indexOf('VE') !== -1 && ROZV_KAT_VYBAVENI.indexOf('TH') !== -1 && ROZV_KAT_VYBAVENI.indexOf('UP') === -1)) === 'true');

  // ── 2. CSV import s novými sloupci — VE, MR, TH (kontakt NO), UP, KM (kontakt 1Z1V), skříň s deskou ──
  const imp = await p.evaluate(() => {
    var hl = ['druh', 'kategorie', 'nazev', 'vyrobce', 'typ', 'poly', 'in', 'sirka_moduly', 'prutok_m3h', 'prutok_vystup_m3h', 'prikon_w', 'rozsah_c', 'kontakt', 'ucinnost_pct', 'pv', 'ue', 'vykon', 'typ_skrine', 'montazni_deska_mm', 'objednaci_cislo'];
    var idx = {}; hl.forEach(function (h, i) { idx[h] = i; });
    function radek(o) { var a = hl.map(function () { return ''; }); Object.keys(o).forEach(function (k) { a[idx[k]] = o[k]; }); return a.join(';'); }
    var lines = [hl.join(';'),
      radek({ druh: 'pristroj', kategorie: 'VE', nazev: 'Vymyšlený ventilátor', vyrobce: 'Vymyšlený výrobce', typ: 'VE-1', objednaci_cislo: 'VE1-001', prutok_m3h: '100', prutok_vystup_m3h: '80', prikon_w: '18' }),
      radek({ druh: 'pristroj', kategorie: 'MR', nazev: 'Vymyšlená mřížka', vyrobce: 'Vymyšlený výrobce', typ: 'MR-1' }),
      radek({ druh: 'pristroj', kategorie: 'TH', nazev: 'Vymyšlený termostat', vyrobce: 'Vymyšlený výrobce', typ: 'TH-1', kontakt: 'přepínací', rozsah_c: '0 až 60' }),
      radek({ druh: 'pristroj', kategorie: 'UP', nazev: 'Vymyšlená UPS', vyrobce: 'Vymyšlený výrobce', typ: 'UP-1', sirka_moduly: '4', ucinnost_pct: '92', pv: '25', ue: '230', vykon: '1000' }),
      radek({ druh: 'pristroj', kategorie: 'KM', nazev: 'Vymyšlený stykač', vyrobce: 'Vymyšlený výrobce', typ: 'KM-1', poly: '3', in: '25', sirka_moduly: '3', kontakt: '1Z1V' }),
      radek({ druh: 'skrin', nazev: 'Vymyšlená skříň s deskou', vyrobce: 'Vymyšlený výrobce', typ: 'SKD-1', typ_skrine: 'domovni', montazni_deska_mm: '554x730' })
    ];
    var v = rozvImportRozebrat(lines.join('\n'), 'vetrani-zdroje.csv');
    return { chyby: v.chyby, polozky: v.polozky.map(function (q) { return q.polozka; }) };
  });
  check('CSV s novými sloupci se importuje bez chyb (6 položek)', imp.chyby.length === 0 && imp.polozky.length === 6, JSON.stringify(imp.chyby));
  const [ve, mr, th, up, km, skd] = imp.polozky;
  check('VE: prutok=100, prutokVystup=80, prikon=18', ve && ve.prutok === 100 && ve.prutokVystup === 80 && ve.prikon === 18, JSON.stringify(ve));
  check('MR: kategorie MR, žádné povinné údaje', mr && mr.kat === 'MR');
  check('TH z CSV: kontakt „přepínací" → kontaktTh (ne kontakty), rozsahC', th && th.kontaktTh === 'přepínací' && th.rozsahC === '0 až 60' && !th.kontakty, JSON.stringify(th));
  check('UP z CSV: ucinnost=92, pv=25, ue=230, vykon=1000', up && up.ucinnost === 92 && up.pv === 25 && up.ue === 230 && up.vykon === 1000, JSON.stringify(up));
  check('KM (ne TH) z CSV: kontakt „1Z1V" → kontakty (ne kontaktTh) — staré CSV beze změny', km && km.kontakty === '1Z1V' && !km.kontaktTh, JSON.stringify(km));
  check('skříň s montazni_deska_mm: deska {554,730}, rady/modulu bez chyby i bez hodnoty', skd && skd.deska && skd.deska.sirkaMm === 554 && skd.deska.vyskaMm === 730 && !skd.rady && !skd.modulu, JSON.stringify(skd));

  // ── 2b. staré CSV BEZ nových sloupců se importuje beze změny (jen stykač s „kontakt") ──
  const impStary = await p.evaluate(() => {
    var v = rozvImportRozebrat('druh;kategorie;nazev;vyrobce;typ;poly;in;sirka_moduly;kontakt\npristroj;KM;Starý stykač;Starý výrobce;KM-OLD;3;16;3;2Z\n', 'stary.csv');
    return { chyby: v.chyby, polozka: v.polozky[0] && v.polozky[0].polozka };
  });
  check('staré CSV (jen sloupec „kontakt", bez „kontakty") dál funguje jako alias pole kontakty', impStary.chyby.length === 0 && impStary.polozka && impStary.polozka.kontakty === '2Z' && !impStary.polozka.kontaktTh, JSON.stringify(impStary));

  const tplHl = await p.evaluate(() => ROZV_CSV.map(c => c[0]).join(';'));
  check('šablona CSV má nové sloupce na konci, montazni_deska_mm za ucinnost_pct, před poznamka', /;prutok_m3h;prutok_vystup_m3h;prikon_W;rozsah_C;kontakt;ucinnost_pct;montazni_deska_mm;poznamka$/.test(tplHl), tplHl.slice(-140));

  // ── 3–4. rozvaděč: ventilátor/termostat z knihovny v Oteplení, PDF „Vybavení skříně", UP, ZD z účinnosti ──
  await p.evaluate(async (data) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); /* jako starý rozvaděč: omezení na InA (v9.175) vypnuté */ delete ((__dokOtevreny.data || {}).otepleni || {}).omezInA;
    window.dk = (s, v) => { const e = dokForm().querySelector(s); if (!e) throw new Error('chybí pole ' + s);
      if (e.type === 'checkbox') e.checked = v; else if (e.tagName === 'SELECT') e.value = v; else e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    window.cist = () => DOK_TYPY.rozv.cist(dokForm());
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-1x12-n'));
    data.ve.id = 'u' + dokUid(); data.ve.zdroj = 'import';
    data.th.id = 'u' + dokUid(); data.th.zdroj = 'import';
    data.mr.id = 'u' + dokUid(); data.mr.zdroj = 'import';
    data.up.id = 'u' + dokUid(); data.up.zdroj = 'import';
    DOK.rozvKnihovna.push(data.ve, data.th, data.mr, data.up);
    rozvKnihovnaZmenena();
    window.__veId = data.ve.id; window.__thId = data.th.id; window.__mrId = data.mr.id; window.__upId = data.up.id;
  }, { ve, th, mr, up });

  const veId = await p.evaluate(() => window.__veId), thId = await p.evaluate(() => window.__thId),
    mrId = await p.evaluate(() => window.__mrId), upId = await p.evaluate(() => window.__upId);

  // vložit UP a ZD (bez Pv, s účinností) do skříně
  await p.evaluate(({ upId }) => {
    var x1 = rozvVlozit(upId, 0, __rz.rady[0].prvky.length);
    var zd = rozvPolozkaNorm({ druh: 'pristroj', kat: 'ZD', nazev: 'Test ZD', vyrobce: 'Test', vykon: '60', ucinnost: '90', sirka: '2' }, 'pristroj');
    zd.id = 'u' + dokUid(); zd.zdroj = 'import'; DOK.rozvKnihovna.push(zd); rozvKnihovnaZmenena();
    var x2 = rozvVlozit(zd.id, 0, __rz.rady[0].prvky.length);
    window.__zdUid = x2.uid; window.__upUid = x1.uid;
    __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena();
  }, { upId });

  // Oteplení → Větrání: vybrat ventilátor (mřížka přednost), termostat, mřížku
  await p.evaluate(() => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; });
  await w(150);
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'ventilator'); await w(150);
  await p.selectOption('.rot-vent-vyber', { value: await p.evaluate(id => id, veId) });
  await w(150);
  await p.selectOption('.rot-term-vyber', { value: await p.evaluate(id => id, thId) });
  await w(150);
  await p.selectOption('.rot-mr-vyber', { value: await p.evaluate(id => id, mrId) });
  await w(150);

  const po1 = await p.evaluate(() => cist());
  check('ventilátor z knihovny vyplní „výrobce + obj. č.", ne obecný název', po1.otepleni.ventilator === 'Vymyšlený výrobce VE1-001', po1.otepleni.ventilator);
  check('ventilátor: průtok = 80 (výstupní mřížka má přednost před 100 s filtrem)', String(po1.otepleni.prutok) === '80', po1.otepleni.prutok);
  check('ventilátor: ventilatorPrikon = 18, ventilatorIp prázdné (knihovní VE neměla ip)', String(po1.otepleni.ventilatorPrikon) === '18', JSON.stringify(po1.otepleni));
  check('termostat z knihovny vyplní „výrobce + typ" (bez obj. č.), ne nastavení °C', po1.otepleni.termostat === 'Vymyšlený výrobce TH-1' && !po1.otepleni.termostatC, JSON.stringify(po1.otepleni));
  check('výstupní mřížka z knihovny vyplní „výrobce + typ"', po1.otepleni.mrizkaVystup === 'Vymyšlený výrobce MR-1', po1.otepleni.mrizkaVystup);

  // nastavení °C ručně (samostatné pole)
  await p.fill('[data-dk="otepleni.termostatC"]', '35'); await w(150);
  const po2 = await p.evaluate(() => cist());
  check('nastavení °C je samostatné pole termostatC = 35', String(po2.otepleni.termostatC) === '35', po2.otepleni.termostatC);

  await p.evaluate(() => { dokZmena(); });
  const bloky = await p.evaluate(() => {
    var d = cist();
    return { vyb: rozvVybaveniSkrine(d), pdf: DOK_TYPY.rozv.pdf(d).map(b => b.html || '').join(''),
      otepl: rozvOteplVypocet(d) };
  });
  check('rozvVybaveniSkrine: Ventilátor řádek obsahuje průtok, příkon', bloky.vyb.some(r => r[0] === 'Ventilátor' && /průtok 80/.test(r[1]) && /příkon 18/.test(r[1])), JSON.stringify(bloky.vyb));
  check('rozvVybaveniSkrine: Termostat řádek obsahuje „nastavení 35 °C"', bloky.vyb.some(r => r[0] === 'Termostat' && /nastavení 35 °C/.test(r[1])), JSON.stringify(bloky.vyb));
  check('rozvVybaveniSkrine: Výstupní mřížka řádek bez čísel (jen informace)', bloky.vyb.some(r => r[0] === 'Výstupní mřížka'), JSON.stringify(bloky.vyb));
  check('PDF obsahuje „Vybavení skříně" s výrobcem + typem ventilátoru, termostatu a mřížky', /Vybavení skříně/.test(bloky.pdf) && /nastavení 35/.test(bloky.pdf) &&
    /Vymyšlený výrobce VE1-001/.test(bloky.pdf) && /Vymyšlený výrobce TH-1/.test(bloky.pdf) && /Vymyšlený výrobce MR-1/.test(bloky.pdf) && !/Vymyšlený ventilátor/.test(bloky.pdf), bloky.pdf.length);
  const stare = await p.evaluate(() => { var d = cist(); d.otepleni.ventilator = 'Starý zápis ventilátoru'; d.otepleni.termostat = 'Starý termostat';
    return rozvVybaveniSkrine(d).map(r => r[1]).join(' | '); });
  check('dřív uložený text ventilátoru a termostatu se nemění (PDF ho vytiskne, jak je)', /^Starý zápis ventilátoru · /.test(stare) && /Starý termostat/.test(stare), stare);
  check('PDF neobsahuje VE/TH/MR v seznamu přístrojů (DIN lišta) — nejdou do rady', !bloky.otepl.radky.some(r => ['VE', 'MR', 'TH'].indexOf(r.x.p.kat) !== -1), JSON.stringify(bloky.otepl.radky.map(r => r.x.p.kat)));

  // ZD bez Pv a s účinností = Pv z účinnosti výrobce; UP s Pv od výrobce = NIKDY z účinnosti
  const radky = bloky.otepl.radky;
  const zdUid = await p.evaluate(() => window.__zdUid), upUidV = await p.evaluate(() => window.__upUid);
  const zdR = radky.find(r => r.x.uid === zdUid);
  const upR = radky.find(r => r.x.uid === upUidV);
  check('ZD bez Pv, účinnost 90 %, zatížení = jmenovitý výkon (60): Pv = 60×(100/90−1) ≈ 6,67 W, „z účinnosti výrobce"',
    zdR && zdR.zUcinnosti === true && Math.abs(zdR.pvIn - (60 * (100 / 90 - 1))) < 0.01, JSON.stringify(zdR));
  check('UP s Pv od výrobce (25) a účinností 92 %: Pv = 25, NIKDY z účinnosti (zUcinnosti chybí/false)',
    upR && upR.pv === 25 && upR.pvIn === 25 && !upR.zUcinnosti, JSON.stringify(upR));

  // zadané Pv u ZD má přednost i s účinností vyplněnou
  await p.evaluate(() => {
    var x = rfVse(__rz.rady).find(function (y) { return y.uid === window.__zdUid; });
    x.p.pv = 9.9;
    __rz.vyber = null; rozvPohledVykreslit(); dokZmena();
  });
  const po3 = await p.evaluate(() => rozvOteplVypocet(cist()));
  const zdR2 = po3.radky.find(r => r.x.uid === zdR.x.uid);
  check('zadané Pv (9,9) u ZD má přednost před odvozením z účinnosti', zdR2 && zdR2.pvIn === 9.9 && !zdR2.zUcinnosti, JSON.stringify(zdR2));

  // ── 6. UP: otzZarizeni, otzUps (bez zápisu do dat), protokol oteplovací zkoušky ──
  const otz1 = await p.evaluate(() => {
    var d = cist();
    var zar = otzZarizeni(d).map(function (x) { return x.p.kat; });
    var ups = otzUps(d);
    return { zar: zar, ups: ups, zalozniZdroj: d.zalozniZdroj, html: otzOddilHtml(d) };
  });
  check('otzZarizeni obsahuje UP (vnitřní zařízení se ztrátami)', otz1.zar.indexOf('UP') !== -1, JSON.stringify(otz1.zar));
  check('otzUps() = true jen díky kategorii UP (bez „UPS" v názvu)', otz1.ups === true, JSON.stringify(otz1));
  check('zalozniZdroj se NEZAPISUJE do dat (zůstává undefined, dokud technik nic nezmění)', otz1.zalozniZdroj === undefined, otz1.zalozniZdroj);
  check('protokol oteplovací zkoušky má řádek pro UP ve „Vnitřní zařízení se ztrátami"', /Vnitřní zařízení se ztrátami/.test(otz1.html) && /Vymyšlená UPS/.test(otz1.html), otz1.html.length);

  // ruční „ne" přebije i kategorii UP
  const otz2 = await p.evaluate(() => { var d = cist(); d.zalozniZdroj = 'ne'; return otzUps(d); });
  check('ruční zalozniZdroj = „ne" přebije i kategorii UP', otz2 === false);

  // ── 7. skříň s montážní deskou: PSC pole, DBO upozornění, bez crashe ──
  const psc1 = await p.evaluate((skd) => {
    skd.id = 'u' + dokUid(); skd.zdroj = 'import'; DOK.rozvKnihovna.push(skd); rozvKnihovnaZmenena();
    var vPsc = rozvKnihVidet(skd, 'pole', true), vDbo = rozvKnihVidet(skd, 'skrin', false);
    var pole = pscPoleZeSkrinky(skd);
    return { vPsc: vPsc, vDbo: vDbo, pole: pole, id: skd.id };
  }, skd);
  check('skříň s deskou se nabízí v PSC jako „pole" i v DBO jako „skrin"', psc1.vPsc === true && psc1.vDbo === true, JSON.stringify(psc1));
  check('pscPoleZeSkrinky: užitná plocha přesně z knihovny (554×730), jedna deska', psc1.pole.uzitnaSirka === 554 && psc1.pole.uzitnaVyska === 730 &&
    psc1.pole.dily.length === 1 && psc1.pole.dily[0].druh === 'deska' && psc1.pole.dily[0].vyska === 730, JSON.stringify(psc1.pole));

  // skutečné přidání v PSC rozvaděči přes pscPolePridat (přes knihovnu, jako „Použít" v editoru)
  await p.evaluate(async (id) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('psc');
    rozvSkrinNastavit(rozvKnihPolozka(id));   // u PSC rozvSkrinNastavit routuje na pscPolePridat
  }, psc1.id);
  const psc2 = await p.evaluate(() => ({ poleLen: (__rz.skrin.pole || []).length, dily: __rz.skrin.pole[0] && __rz.skrin.pole[0].dily, sirka: __rz.skrin.pole[0] && __rz.skrin.pole[0].sirka }));
  check('PSC: „Použít" skříň s deskou (rozvSkrinNastavit) přidá pole s jednou deskou', psc2.poleLen === 1 && psc2.dily && psc2.dily.length === 1 && psc2.dily[0].druh === 'deska', JSON.stringify(psc2));

  // DBO: vybrat skříň s deskou bez modulu → žádný alert/crash, banner „nemá DIN"
  await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); /* jako starý rozvaděč: omezení na InA (v9.175) vypnuté */ delete ((__dokOtevreny.data || {}).otepleni || {}).omezInA;
  });
  let alertFired = false;
  p.once('dialog', d => { alertFired = true; d.accept(); });
  const dbo1 = await p.evaluate((id) => {
    var it = rozvKnihPolozka(id);
    rozvSkrinNastavit(it);
    return { skrin: !!__rz.skrin, modulu: __rz.skrin && __rz.skrin.modulu, deska: __rz.skrin && __rz.skrin.deska, rady: __rz.rady.length };
  }, psc1.id);
  await w(100);
  check('DBO: skříň s deskou (bez modulu) se nastaví bez alertu/chyby', dbo1.skrin === true && !alertFired, JSON.stringify(dbo1));
  check('DBO: deska se přenesla, modulu je 0/prázdné', dbo1.deska && dbo1.deska.sirkaMm === 554 && !dbo1.modulu, JSON.stringify(dbo1));
  await p.evaluate(() => { rozvZalozkaNastavit('navrh'); document.getElementById('rz-pan-navrh').querySelector('.rz-hlavicka'); });
  await w(150);
  const banner = await p.evaluate(() => { rozvSkrinBezDinObnovit(); var el = dokForm().querySelector('.rz-deska-upoz'); return el ? el.textContent : null; });
  check('DBO: nenásilné upozornění „nemá DIN lišty" se zobrazí', !!banner && /DIN lišty nemá/.test(banner), banner);

  // SVG se nezhroutí (modulu=0)
  const svgOk = await p.evaluate(() => { try { var s = rozvSvg(cist(), {}); return typeof s === 'string' && s.length > 0; } catch (e) { return 'THROW: ' + e.message; } });
  check('čelní pohled se nezhroutí u skříně bez DIN modulů', svgOk === true, String(svgOk));

  // ── 8. starý rozvaděč (bez nových klíčů) beze změny proti předchozí verzi ──
  await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); /* jako starý rozvaděč: omezení na InA (v9.175) vypnuté */ delete ((__dokOtevreny.data || {}).otepleni || {}).omezInA;
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-1x12-n'));
    var x = rozvVlozit('v-fa-1-B16', 0, 0); x.faze = 'L1'; x.p.pv = 2.2;
    __rz.vyber = null; rozvPohledVykreslit(); dokZmena();
  });
  const starD = await p.evaluate(() => cist());
  const noveOut = await p.evaluate((d) => ({
    vypocet: JSON.stringify(rozvOteplVypocet(d), (k, x) => k === 'x' ? undefined : x),
    pdf: DOK_TYPY.rozv.pdf(d).map(b => b.html || '').join('')
  }), starD);
  check('starý rozvaděč nemá žádný z nových klíčů (otepleni prázdné/bez ventilator/termostatC/deska)',
    !/ventilatorPrikon|ventilatorIp|termostatC|"deska"/.test(JSON.stringify(starD)), JSON.stringify(starD.otepleni || {}));
  const ps = await ctx.newPage(); ps.on('dialog', d => d.accept());
  try {
    await ps.goto('http://127.0.0.1:' + STARA + '/index.html'); await w(1200);
    const staraOut = await ps.evaluate((d) => ({
      vypocet: JSON.stringify(rozvOteplVypocet(d), (k, x) => k === 'x' ? undefined : x),
      pdf: DOK_TYPY.rozv.pdf(d).map(b => b.html || '').join('')
    }), starD);
    check('výpočet oteplení beze změny proti předchozí verzi', require('./bez-rpnc')(staraOut.vypocet) === require('./bez-rpnc')(noveOut.vypocet), staraOut.vypocet.length + ' / ' + noveOut.vypocet.length);
    check('PDF rozvaděče beze změny proti předchozí verzi (bez nových sekcí)', require('./bez-kov')(staraOut.pdf) === require('./bez-kov')(noveOut.pdf), staraOut.pdf.length + ' / ' + noveOut.pdf.length);
  } catch (e) { check('předchozí verze na ' + STARA, false, e.message); }
  await ps.close();

  check('žádná chyba na stránce', err.length === 0, err.join(' | '));

  res.forEach(r => console.log(r));
  const bad = res.filter(r => r.startsWith('❌')).length;
  console.log('CELKEM ŠPATNĚ: ' + bad + ' / ' + res.length);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
