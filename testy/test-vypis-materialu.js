// Výpis materiálu k objednání (v9.179, prefix vym). Vše vymyšlené: „Výrobce A / B".
// Sčítání (6 stejných = 1 řádek, jiná charakteristika / IΔn = 2), stejné číslo s jinými údaji, obecný × výrobce,
// součet kusů = přístroje bez rezerv, svorky, krytky, příslušenství, vložky, rekonstrukce, dokumentace beze změny,
// Excel (openpyxl i xlsxCti, úvodní nula, čeština), PDF, kopírování, prázdný a starší rozvaděč, dva rozvaděče, telefon.
// Snímky: SNIMKY=<složka>. Starý rozvaděč se porovnává s předchozí verzí (STARA_PORT 8902).
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html', STARA = 'http://127.0.0.1:' + (process.env.STARA_PORT || 8902) + '/index.html';
const OUT = path.join(__dirname, '_beh', 'out'), SN = process.env.SNIMKY; fs.mkdirSync(OUT, { recursive: true });
const res = []; const check = (n, ok, d) => { const s = (ok ? '✅' : '❌') + ' ' + n + (ok || d == null ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d))); res.push(s); console.log(s); };
const w = ms => new Promise(r => setTimeout(r, ms));
const POMOC = () => { window.__V = {
  P: (id, o) => Object.assign({ id, druh: 'pristroj', vyrobce: 'Výrobce A', rada: 'VA', zdroj: 'import', overeno: true, sirka: 1, poly: '1', In: 16, char: 'B', icn: 10, kat: 'FA', idn: '', rcdTyp: '', nazev: '' }, o),
  X: (uid, ozn, p, o) => Object.assign({ uid, knih: '', p: Object.assign({}, p), ozn, vyvod: '', faze: 'L1', kabel: '', prurez: '', nadr: '' }, o),
  rad: V => V.radky.map(r => ({ ks: r.ks, jed: r.jed, obj: r.obj, typ: r.typ, vyr: r.vyrobce, naz: r.nazev, ozn: vymOznText(r.zdroje), pozn: r.pozn.join('; '), gen: r.gen, kat: r.p.kat, sekce: r.sekce, neover: r.neover })),
  vyp: (prvky, o, volba) => { const d = Object.assign(DOK_TYPY.rozv.novy(), { oznaceni: 'RT', rady: [{ prvky }] }, o); return vymVypis(d, volba); }
}; };

(async () => {
  const b = await chromium.launch();
  const cx = await b.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true, deviceScaleFactor: SN ? 2 : 1 }), p = await cx.newPage();
  const err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await cx.addInitScript(() => { try { delete window.showSaveFilePicker; } catch (e) {} window.showSaveFilePicker = undefined; });
  await p.goto(URL); await w(1200); await p.evaluate(() => { delete window.showSaveFilePicker; }); await p.evaluate(POMOC);

  // ── 1. sčítání ──
  let r = await p.evaluate(() => {
    const { P, X, vyp, rad } = __V, B16 = P('a', { typ: 'VA-B16/1', obj: '0012345' }), n = (k, f) => Array.from({ length: k }, (_, i) => f(i + 1));
    const bez = o => P('b', Object.assign({ typ: 'VA-X' }, o)), FI = o => P('f', Object.assign({ kat: 'FI', typ: 'VF', poly: '4', In: 40, char: '', idn: 30, rcdTyp: 'A' }, o));
    const R = q => rad(vyp(q)).filter(z => z.sekce !== 'skrin');
    return {
      sest: R(n(6, i => X('u' + i, '-FA' + i, B16))),
      char: R([X('1', '-FA1', bez()), X('2', '-FA2', bez({ char: 'C' }))]), idn: R([X('1', '-FI1', FI()), X('2', '-FI2', FI({ idn: 100 }))]), icn: R([X('1', '-FA1', bez()), X('2', '-FA2', bez({ icn: 6 }))]),
      typRcd: R([X('1', '-FI1', FI()), X('2', '-FI2', FI({ rcdTyp: 'AC' }))]), pv: R([X('1', '-FA1', bez({ pv: 2 })), X('2', '-FA2', bez({ pv: '', pozn: 'jiná poznámka' }))]),
      kolize: R([X('1', '-FA1', B16), X('2', '-FA2', Object.assign({}, B16, { char: 'C' })), X('3', '-FA3', B16)]), rozdil: vyp([X('1', '-FA1', B16), X('2', '-FA2', Object.assign({}, B16, { char: 'C' }))]).rozdil,
      chybi: R([X('1', '-FA1', B16), X('2', '-FA2', Object.assign({}, B16, { icn: '' }))]),
      jinyVyr: R([X('1', '-FA1', B16), X('2', '-FA2', Object.assign({}, B16, { vyrobce: 'Výrobce B' }))]),
      obecny: R([X('1', '-FA1', B16), X('2', '-FA2', Object.assign({}, B16, { vyrobce: 'obecný', typ: '', obj: '' })), X('3', '-FA3', Object.assign({}, B16, { vyrobce: '', typ: '', obj: '' }))]),
      bezTypu: R([X('1', '-FA1', bez({ typ: '' }))]), skokem: R([1, 2, 3, 7, 10].map(i => X('u' + i, '-FA' + i, B16)))[0].ozn
    };
  });
  check('6 stejných jističů = 1 řádek, 6 ks, označení -FA1…-FA6', r.sest.length === 1 && r.sest[0].ks === 6 && r.sest[0].ozn === '-FA1…-FA6' && r.sest[0].obj === '0012345', r.sest);
  check('jen jiná charakteristika / IΔn / Icn / typ chrániče = 2 řádky', [r.char, r.idn, r.icn, r.typRcd].every(q => q.length === 2 && q.every(z => z.ks === 1)), [r.char, r.idn]);
  check('jiné Pv nebo poznámka u téhož typu součet nerozdělí', r.pv.length === 1 && r.pv[0].ks === 2, r.pv);
  check('stejné objednací číslo s jinými údaji: zvlášť a s upozorněním', r.kolize.length === 2 && r.kolize.map(z => z.ks).sort().join() === '1,2' && r.kolize.every(z => /stejné objednací číslo/.test(z.pozn)) && r.rozdil === 2, r.kolize);
  check('stejné číslo, u jednoho údaj jen chybí: sečte se', r.chybi.length === 1 && r.chybi[0].ks === 2, r.chybi);
  check('stejné číslo jiného výrobce se nesčítá', r.jinyVyr.length === 2, r.jinyVyr);
  check('obecný se s výrobcem nesloučí a je mezi „Doplnit"', r.obecny.length === 2 && r.obecny.filter(z => z.gen).length === 1 && r.obecny.filter(z => z.gen)[0].ks === 2 && !r.obecny.filter(z => !z.gen)[0].gen, r.obecny);
  check('výrobce bez typu i čísla patří mezi „Doplnit"', r.bezTypu[0].gen === true, r.bezTypu);
  check('nesouvislá označení se vypíšou správně', r.skokem === '-FA1…-FA3, -FA7, -FA10', r.skokem);

  // objednací číslo z poznámky
  r = await p.evaluate(() => {
    const c = q => vymCisloZPozn('Ue dle katalogu: 230/400 V | ' + q + ' | Icu 15 kA'), { P, X, vyp, rad } = __V, FA = o => P('a', Object.assign({ typ: 'VA-1' }, o)), R = (q, o) => rad(vyp(q, o)).filter(z => z.sekce !== 'skrin');
    const vse = 'obj. č. 0099';
    return {
      ano: [['obj. č. 41636', '41636'], ['obj. č. 2CDS251001R0065', '2CDS251001R0065'], ['obj. č. 3 372 02', '3 372 02'], ['kat. č. VX 8406.000', 'VX 8406.000'], ['obj. č. 78.12.1.230.1200', '78.12.1.230.1200'], ['obj. č. (ETI kód) 001101044', '001101044'], ['obj. č. OEZ: 41636', '41636'], ['obj. č. 3NP1123-1CA20 (OEZ prodává pod jiným číslem)', '3NP1123-1CA20']].filter(q => c(q[0]) !== q[1]).map(q => [q, c(q[0])]),
      ne: ['obj. č. ověřit', 'obj. č. neuvedeno', 'obj. č. v ČR nedohledáno, zeptat se 2026', 'obj. č. 5SX2106-6 – podle systematiky řady', 'viz obj. č. 41636', 'katalog 41636', '41636', 'obj. č.', 'obj. č. dopočítána z řady', 'obj. č. (41636)'].filter(q => c(q) !== ''),
      dve: c('obj. č. 41636 | kat. č. 41637'), stejne: c('obj. č. 41636 | kat. č. 41636'), nic: [vymCisloZPozn(''), vymCisloZPozn(null), vymCisloZPozn(undefined)].join(''),
      pred: R([X('1', '-FA1', FA({ obj: '777', pozn: 'obj. č. 888' }))])[0].obj,
      sect: R([X('1', '-FA1', FA({ obj: '777' })), X('2', '-FA2', FA({ pozn: 'obj. č. 777' })), X('3', '-FA3', FA({ pozn: 'obj. č. 778' }))]).map(z => z.ks + ':' + z.obj).sort().join(),
      druhy: (() => { const d = Object.assign(DOK_TYPY.rozv.novy(), { skrin: { vyrobce: 'Výrobce C', typ: 'S', rady: 1, modulu: 12, pozn: vse + '1' }, rady: [{ prvky: [1, 2, 3].map(i => X('u' + i, '-FA' + i, FA({ pozn: vse + '2' }))).concat([X('x', '-X1', P('x', { kat: 'X', typ: 'VX', In: '', char: '', poly: '', pozn: vse + '3' })), X('f', '-FU1', P('u', { kat: 'FU', typ: 'VFU', char: '' }), { vlozka: '25 gG', vlozkaP: { druh: 'vlozka', vyrobce: 'Výrobce A', typ: 'V25', In: 25, char: 'gG', pozn: vse + '4' } })]) }], hrebeny: [{ uid: 'h', rada: 0, od: 0, do: 3, poly: '1', strana: 'dole', prurez: 16, p: { druh: 'hreben', vyrobce: 'Výrobce A', typ: 'VH', polu: 12, pozn: vse + '5' } }] });
        const psc = vymVypis({ rezim: 'PSC', rady: [], skrin: { pole: [{ uid: 'p', vyrobce: 'Výrobce C', typ: 'P6', sirka: 600, vyska: 2000, dily: [], pozn: vse + '6' }] } }, {});
        return rad(vymVypis(d, {})).concat(rad(psc)).map(z => z.obj).filter(Boolean).sort().join(); })(),
      nevD: R([X('1', '-FA1', FA({ pozn: 'už se nevyrábí' }))], { druh: 'dokumentace' })[0].pozn, castN: R([X('1', '-FA1', FA({ obj: '1' })), X('2', '-FA2', FA({ obj: '1', pozn: 'DŘÍVE VYRÁBĚNÝ' }))])[0].pozn,
      kopie: vymText(vyp([X('1', '-FA1', FA({ nazev: 'Jistič VA-1 B16' })), X('2', '-FA2', FA({ typ: 'VA-2', pozn: 'obj. č. 41636 | DŘÍVE VYRÁBĚNÝ' })), X('3', '-FA3', FA({ typ: 'VA-3', pozn: 'obj. č. 41637 | cena dopočítána' }))]))
    };
  });
  check('číslo z poznámky: všechny platné tvary', !r.ano.length, r.ano);
  check('číslo z poznámky: co není číslo, se nebere', !r.ne.length, r.ne);
  check('dvě různá čísla = žádné, dvakrát totéž projde, prázdná poznámka nevadí', r.dve === '' && r.stejne === '41636' && r.nic === '', r);
  check('obj má přednost před poznámkou', r.pred === '777', r.pred);
  check('číslo z poznámky se sčítá stejně jako obj', r.sect === '1:778,2:777', r.sect);
  check('platí i pro skříň, svorku, vložku, hřeben a pole', r.druhy === '00991,00992,00993,00994,00995,00996', r.druhy);
  check('dokumentace beze změny: „už se nevyrábí" bez výzvy; část kusů se vypíše počtem', r.nevD === 'už se nevyrábí' && r.castN === '1× už se nevyrábí, vyberte náhradu', [r.nevD, r.castN]);
  check('kopie: bez čísla vždy „typ …", upozornění u řádku', /^1 ks · typ VA-1 · Výrobce A · Jistič VA-1 B16/m.test(r.kopie) && /41636.*\(už se nevyrábí, vyberte náhradu\)/.test(r.kopie) && /41637.*\(objednací číslo dopočítané z řady, ověřte\)/.test(r.kopie), r.kopie);

  // ── 2. svorky, příslušenství, vložky, krytky, hřeben, vodiče, prvky mimo rozvaděč, větrání ──
  r = await p.evaluate(() => {
    const { P, X, vyp, rad } = __V, FA = P('a', { typ: 'VA-B16/1' }), sv = rozvKnihPolozka('v-x-rad-4'), bl = rozvKnihPolozka('v-x-svork'), pe = rozvKnihPolozka('v-x-prip-pe');
    const cis = o => { const q = dokKopie(o); delete q.id; return q; };
    const prvky = [1, 2, 3, 4, 5].map(i => X('u' + i, '-FA' + i, FA)).concat([
      X('s1', '-X1', cis(sv)), X('s2', '-X2', cis(sv)), X('b1', '-X4', cis(bl), { pocet: 12 }), X('pe', '-X20', cis(pe)),
      X('km', '-KM1', P('k', { kat: 'KM', typ: 'VKM', char: '', poly: '2', In: 25, kontakty: '2Z', uc: '230 V AC' })), X('pk', '-KM1', P('q', { kat: 'PRISL', typ: 'VPK', char: '', In: '', poly: '', prislTyp: 'pom', kontakty: '1Z1V', sirka: 0.5 }), { prislNa: 'km' }),
      X('fu', '-FU1', P('u', { kat: 'FU', typ: 'VFU', char: '', poly: '3', In: 32, sirka: 3 }), { vlozka: '25 A gG', vlozkaP: { druh: 'vlozka', vyrobce: 'Výrobce A', typ: 'VPV25', obj: '0777', velikost: '10×38', In: 25, char: 'gG' } }),
      X('fu2', '-FU2', P('u', { kat: 'FU', typ: 'VFU', char: '', poly: '3', In: 32, sirka: 3 }), { vlozka: '40 gG' }), X('rez', '', { kat: 'REZ', nazev: 'Rezerva', sirka: 2 }), X('rez2', '', { kat: 'REZ', nazev: 'Rezerva', sirka: 1 })]);
    const o = { hrebeny: [{ uid: 'h1', rada: 0, od: 0, do: 5, poly: '1', strana: 'dole', prurez: 16, krytky: [3, 4], p: { druh: 'hreben', vyrobce: 'Výrobce A', typ: 'VH-12', obj: '088', polu: 12, roztecMm: 17.5 } }],
      vodice: [{ uid: 'w1', a: { uid: '@privod', strana: 'o', pol: 0 }, b: { uid: 'u1', strana: 't', pol: 0 }, n: 3, prurez: '10' }, { uid: 'w2', a: { uid: 'u1', strana: 'b', pol: 0 }, b: { uid: 'u2', strana: 't', pol: 0 }, n: 1 }],
      vnejsi: [{ uid: 'v1', ozn: '-SB1', p: P('t', { kat: 'VNEJSI', typ: 'VSB', char: '', In: '', poly: '', nazev: 'Vyrážecí tlačítko' }), misto: 'vstup' }, { uid: 'v2', ozn: '-SB2', dvere: true, p: P('t', { kat: 'VNEJSI', typ: 'VSB', char: '', In: '', poly: '', nazev: 'Vyrážecí tlačítko' }) }],
      otepleni: { vetrani: 'ventilator', ventilator: 'Výrobce A 0555', termostat: 'neznámý termostat', prutok: 20 } };
    DOK.rozvKnihovna = [P('ve1', { kat: 'VE', typ: 'VVE', obj: '0555', nazev: 'Ventilátor s filtrem', In: '', char: '', poly: '' })]; rozvKnihovnaZmenena();
    const d = Object.assign(DOK_TYPY.rozv.novy(), { rady: [{ prvky }] }, o), V = vymVypis(d, {}), R = rad(V), pr = rozvDokPrvky(d);
    const najdi = re => R.filter(z => re.test(z.naz + ' ' + z.typ));
    return { R, pocetPristroju: pr.length, vRadach: V.radky.reduce((s, q) => s + q.zdroje.filter(z => z.cil && z.cil.uid && z.p.kat !== 'VLOZKA').length, 0), rez: najdi(/Rezerva/).length, svorky: najdi(/^Svorka řadová/), pe: najdi(/PE/), pom: najdi(/VPK/), vlozky: R.filter(z => z.kat === 'VLOZKA'),
      hr: R.filter(z => z.kat === 'HREBEN'), kr: R.filter(z => z.kat === 'KRYTKA'), vod: R.filter(z => z.kat === 'VODIC'), sb: najdi(/VSB/), ve: najdi(/VVE|0555/), th: najdi(/neznámý/), info: V.info.map(q => q.t), pdf: rzhMaterial(d).concat(rzvMaterial(d)) };
  });
  check('počet záznamů přístrojů = přístroje v návrhu, rezervy nejsou', r.vRadach === r.pocetPristroju && r.rez === 0, [r.vRadach, r.pocetPristroju]);
  check('svorky podle kusů: 2 řadové + svorkovnice 12', r.svorky.map(z => z.ks).sort((a, c) => a - c).join() === '2,12' && r.svorky.some(z => /X4…X15/.test(z.ozn)), r.svorky);
  check('přípojnice PE = 1 kus s počtem svorek', r.pe.length === 1 && r.pe[0].ks === 1 && /10 svorek/.test(r.pe[0].naz), r.pe);
  check('příslušenství 1 ks', r.pom.length === 1 && r.pom[0].ks === 1, r.pom);
  check('pojistkové vložky: na každý pól jedna, z knihovny i ručně zadané', r.vlozky.length === 2 && r.vlozky.every(z => z.ks === 3) && r.vlozky.some(z => z.obj === '0777') && r.vlozky.some(z => z.gen), r.vlozky);
  check('hřeben a krytky jako v dnešním PDF', r.hr.length === 1 && r.hr[0].ks === 1 && r.hr[0].obj === '088' && r.kr.length === 1 && r.kr[0].ks === 2 && /1 ks \+ krytky 2 ks/.test(r.pdf[0]), [r.hr, r.kr, r.pdf]);
  check('vodiče: průřez, barva, počet propojek, bez délky', r.vod.length === 3 && r.vod.every(z => z.ks === 1 && /10 mm² (hnědý|černý|šedý)/.test(z.naz) && /délku změřte/.test(z.pozn)), r.vod);
  check('propojka bez průřezu se připomene', r.info.some(t => /^1 natažená propojka nemá zadaný průřez/.test(t)), r.info);
  check('prvek na dveřích a mimo rozvaděč', r.sb.length === 1 && r.sb[0].ks === 2 && /na dveřích/.test(r.sb[0].pozn) && /mimo rozvaděč/.test(r.sb[0].pozn), r.sb);
  check('ventilátor podle knihovny s číslem, neznámý termostat mezi „Doplnit"', r.ve.length === 1 && r.ve[0].obj === '0555' && !r.ve[0].gen && r.th.length === 1 && r.th[0].gen, [r.ve, r.th]);

  // ── 3. skutečný rozvaděč v editoru (~30 přístrojů) ──
  await p.evaluate(async () => {
    // CSV stavby skutečné knihovny: bez sloupce pro objednací číslo, číslo je v poznámce
    const H = ROZV_CSV.map(q => q[0]).filter(q => q !== 'objednaci_cislo'), ue = 'Ue dle katalogu: 230/400 V | ', L = [
      { druh: 'pristroj', kategorie: 'FA', vyrobce: 'Výrobce A', typ: 'VA-B10/1', poly: '1P', in: 10, charakteristika: 'B', icn: 10, sirka_moduly: 1, overeno: 'ano', poznamka: ue + 'obj. č. 0010010 | Icu 15 kA' },
      { druh: 'pristroj', kategorie: 'FA', vyrobce: 'Výrobce A', typ: 'VA-B16/1', poly: '1P', in: 16, charakteristika: 'B', icn: 10, sirka_moduly: 1, overeno: 'ano', poznamka: ue + 'obj. č. (ETI kód) 0010016 | Icu 15 kA' },
      { druh: 'pristroj', kategorie: 'FA', vyrobce: 'Výrobce A', typ: 'VA-C16/1', poly: '1P', in: 16, charakteristika: 'C', icn: 10, sirka_moduly: 1, overeno: 'ano', poznamka: ue + 'kat. č. 0010116 | obj. č. dopočítána z řady' },
      { druh: 'pristroj', kategorie: 'FA', vyrobce: 'Výrobce A', typ: 'VA-B25/3', poly: '3P', in: 25, charakteristika: 'B', icn: 10, sirka_moduly: 3, overeno: 'ano', poznamka: ue + 'obj. č. 0030025 | DŘÍVE VYRÁBĚNÝ' },
      { druh: 'pristroj', kategorie: 'FI', vyrobce: 'Výrobce B', typ: 'VB-FI40/4/30A', poly: '4P', in: 40, idn: 30, typ_chranice: 'A', icn: 10, sirka_moduly: 4, overeno: 'ano', poznamka: 'obj. č. 2VBS251001R0065' },
      { druh: 'pristroj', kategorie: 'QM', vyrobce: 'Výrobce B', typ: 'VB-HV63/3', poly: '3P', in: 63, sirka_moduly: 3, overeno: 'ne', poznamka: 'obj. č. neuvedeno' },
      { druh: 'skrin', nazev: 'Skříň oceloplech 4×18', vyrobce: 'Výrobce C', typ: 'VC-4x18', rady: 4, moduly_v_rade: 18, material: 'oceloplech', provedeni: 'nástěnná', overeno: 'ano', poznamka: 'obj. č. 0418000 (prodává se bez dveří)' }];
    DOK.rozvKnihovna = []; rozvKnihovnaZmenena();
    await rozvImportSoubor(new File([H.join(';') + '\n' + L.map(q => H.map(h => q[h] == null ? '' : q[h]).join(';')).join('\n')], 'knihovna.csv', { type: 'text/csv' }));
    await TD_AKCE.tdRImportUlozit(); await new Promise(z => setTimeout(z, 200));
    const K = {}; DOK.rozvKnihovna.forEach(q => { K[q.typ] = q.id; }); window.__imp = { n: DOK.rozvKnihovna.length, obj: DOK.rozvKnihovna.filter(q => q.obj).length, chyby: L.length };
    const ID = { 'k-b10': K['VA-B10/1'], 'k-b16': K['VA-B16/1'], 'k-c16': K['VA-C16/1'], 'k-b25': K['VA-B25/3'], 'k-fi': K['VB-FI40/4/30A'], 'k-qm': K['VB-HV63/3'], 'k-sk': K['VC-4x18'] };
    await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka(ID['k-sk']));
    const f = dokForm(), nast = (k, v) => { const e = f.querySelector('[data-dk="' + k + '"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    nast('oznaceni', 'RH1'); nast('stavba', 'Příšerně žluťoučký dům – Kyjov');
    const v = (k, r, n) => { for (let i = 0; i < (n || 1); i++) rozvVlozit(ID[k] || k, r, __rz.rady[r].prvky.length); };
    v('k-qm', 0); v('v-spd-2-3N', 0); v('k-b25', 0, 2); v('v-rez-2', 0); v('k-fi', 1); v('k-b10', 1, 6); v('k-b16', 1, 6); v('k-fi', 2); v('k-b16', 2, 6); v('k-c16', 2, 4); v('v-fa-1-B16', 3, 2); v('v-x-rad-4', 3, 4); v('v-x-prip-pe', 3);
    __rz.vyber = null; await dokUlozitOtevreny(); if (__rz.rady.some(z => z.prvky.some(q => q.p.obj))) throw new Error('obj nemá být v datech'); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="vymat"]').open = true;
  });
  await w(400);
  const sek = () => p.evaluate(() => { const o = document.querySelector('#rz-pan-dok [data-oddil="vymat"]'); return { t: o.querySelector('summary').textContent, tx: o.innerText, casti: Array.from(o.querySelectorAll('.vym-cast')).map(c => c.getAttribute('data-cast')), radky: Array.from(o.querySelectorAll('.vym-tab tbody tr')).map(r => Array.from(r.cells).map(c => c.innerText.trim())) }; });
  let s = await sek();
  check('sekce „🛒 Výpis materiálu": skříň první, pak výrobci, „Doplnit" na konci', s.t === '🛒 Výpis materiálu' && /0418000/.test(s.radky[0][1]) && s.casti[s.casti.length - 1] === 'doplnit', s);
  const vyr = s.radky.slice(1).map(q => q[3]).filter(Boolean);
  check('řazení podle výrobce a uvnitř podle druhu a proudu', vyr.join() === vyr.slice().sort((a, c) => a.localeCompare(c, 'cs')).join() && s.radky.findIndex(q => /0010010/.test(q[1])) < s.radky.findIndex(q => /0010016/.test(q[1])), s.radky.map(q => q[1]));
  check('B16 ze dvou řad sečteno 12 ks, úvodní nula zůstává', s.radky.some(q => q[0] === '12 ks' && q[1] === '0010016'), s.radky);
  check('nahoře počet k doplnění, neověřené s hvězdičkou', /Doplnit před objednáním: 4 položky \(8 ks\)/.test(s.tx) && s.radky.some(q => /VB-HV63/.test(q[2]) && / \*$/.test(q[4])), s.tx.slice(0, 500));
  const sum = await p.evaluate(() => { const V = vymAktualni().V, d = DOK_TYPY.rozv.cist(dokForm()); return [V.radky.filter(r => r.sekce === 'mat').reduce((a, r) => a + r.ks, 0), rozvDokPrvky(d).length]; });
  check('součet kusů ve výpisu = přístroje v návrhu bez rezerv (' + sum[1] + ')', sum[0] === sum[1] && sum[1] > 25, sum);
  const im = await p.evaluate(() => __imp);
  check('knihovna z CSV bez sloupce pro objednací číslo: 7 položek, obj nemá žádná, čísla jsou z poznámky', im.n === 7 && im.obj === 0 && ['0418000', '0010010', '0010016', '0010116', '0030025', '2VBS251001R0065'].every(c => s.radky.some(q => q[1] === c)), [im, s.radky.map(q => q[1])]);
  check('„obj. č. neuvedeno": sloupec prázdný, platí typ', s.radky.some(q => q[1] === '' && q[2] === 'VB-HV63/3' && q[3] === 'Výrobce B'), s.radky);
  check('dopočítané číslo a nevyráběný přístroj upozorní, nad výpisem počet', s.radky.some(q => q[1] === '0010116' && q[6] === 'objednací číslo dopočítané z řady, ověřte') && s.radky.some(q => q[1] === '0030025' && q[6] === 'už se nevyrábí, vyberte náhradu') && /Už se nevyrábí: 1 řádek – vyberte náhradu/.test(s.tx), s.tx.slice(0, 400));
  if (SN) await p.addStyleTag({ content: '#toast,.toast,#toast-container,.voice-fab,[id*=toast]{display:none!important}' });
  if (SN) await (await p.$('#rz-pan-dok [data-oddil="vymat"]')).screenshot({ path: path.join(SN, '01-vypis-pocitac.png') });

  // klepnutí na označení
  await p.click('#vym-box [data-cast="doplnit"] button.vym-ozn:has-text("SPD")'); await w(500);
  check('klepnutí na označení otevře přístroj v Návrhu', await p.evaluate(() => !document.getElementById('rz-pan-navrh').hidden && rozvNajit(__rz.vyber).x.p.kat === 'SPD'), await p.evaluate(() => [document.getElementById('rz-pan-navrh').hidden, __rz.vyber, __vymCile.length]));

  // otevření nemění data, výběr do PDF jen po zaškrtnutí
  let dt = await p.evaluate(async () => { const u = __dokOtevreny.uid, pred = JSON.stringify(dokNajit(u)); await dokOtevrit(u); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="vymat"]').open = true; rozvZalozkaNastavit('sch'); rozvZalozkaNastavit('dok'); await dokUlozitZmeny(); await dokUlozitOtevreny();
    const po = JSON.stringify(Object.assign({}, dokNajit(u), { upraveno: JSON.parse(pred).upraveno })); return { shoda: po === pred, vyb: /vymat/.test(po), chk: dokForm().querySelector('[data-dk="dokVyber.vymat"]').checked }; });
  check('otevření, záložky a uložení data nezmění ani o bajt; do PDF výchozí vypnuto', dt.shoda && !dt.vyb && !dt.chk, dt);

  // ── 4. Excel ──
  const stah = async (akce, jm) => { await w(1600); const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(a => { TD_AKCE[a](); }, akce)]); const f = path.join(OUT, jm); await dl.saveAs(f); return { f, n: dl.suggestedFilename() }; };
  const ctiPy = f => JSON.parse(execFileSync('python3', ['-c', 'import openpyxl,json,sys\nw=openpyxl.load_workbook(sys.argv[1])\nprint(json.dumps([{"n":s.title,"r":[[c.value for c in r] for r in s.iter_rows()]} for s in w]))', f]).toString());
  let x = await stah('tdVymExcel', 'vypis.xlsx'), L = ctiPy(x.f), hi = L[0].r.findIndex(q => q[0] === 'Počet');
  check('Excel: název souboru, osm sloupců', /^Vypis_materialu_RH1/.test(x.n) && x.n.endsWith('.xlsx') && L[0].r[hi].slice(0, 8).join('|') === 'Počet|Jednotka|Objednací číslo|Typ|Výrobce|Název|Označení v rozvaděči|Poznámka', [x.n, L[0].r[hi]]);
  const b16 = L[0].r.find(q => q[2] === '0010016');
  check('Excel: číslo s úvodní nulou je text, počet je číslo, čeština v pořádku', b16 && b16[0] === 12 && b16[4] === 'Výrobce A' && L[0].r.some(q => /žluťoučký/.test(q[1] || '')), b16);
  check('Excel: počet k doplnění nahoře, část na konci', L[0].r.slice(0, hi).some(q => /Doplnit před objednáním: 4 položky/.test(q[1] || '')) && L[0].r.findIndex(q => /^Doplnit před objednáním/.test(q[0] || '')) > hi);
  check('Excel: upozornění u řádků i nahoře', L[0].r.some(q => q[2] === '0010116' && q[7] === 'objednací číslo dopočítané z řady, ověřte') && L[0].r.some(q => q[2] === '0030025' && /už se nevyrábí/.test(q[7])) && L[0].r.slice(0, hi).some(q => /Už se nevyrábí: 1 řádek/.test(q[1] || '')));
  const zpet = await p.evaluate(async a => { const l = await xlsxCti(new Uint8Array(a).buffer); return l[0].radky.find(q => q[2] === '0010016'); }, Array.from(fs.readFileSync(x.f)));
  check('Excel jde znovu načíst i programem', zpet && String(zpet[0]) === '12' && zpet[4] === 'Výrobce A', zpet);

  // ── 5. kopírování a PDF ──
  const tx = await p.evaluate(() => vymText(vymAktualni().V));
  check('kopírování: počet · objednací číslo · výrobce · název', /^12 ks · 0010016 · Výrobce A · .*B16/m.test(tx) && /Doplnit před objednáním:/.test(tx), tx);
  await p.evaluate(async () => { await TD_AKCE.tdVymPdf(); }); await w(400);
  let pd = await p.evaluate(() => { const a = Array.from(document.querySelectorAll('#dok-pdf-pages .a4')); return { n: a.length, sir: a.every(q => q.classList.contains('a4-landscape')), t: a.map(q => q.innerText).join('\n'), pret: a.some(q => q.scrollWidth > q.clientWidth + 1 || q.getBoundingClientRect().height > 210 * 96 / 25.4 + 1) }; });
  check('PDF výpisu: na šířku, všechno vidět', pd.sir && !pd.pret && /Výpis materiálu/i.test(pd.t) && /dopočítané z řady/.test(pd.t) && /Už se nevyrábí: 1 řádek/.test(pd.t) && /0010016/.test(pd.t) && /Doplnit před objednáním/.test(pd.t), pd.n + ' ' + pd.pret);
  if (SN) await (await p.$('#dok-pdf-pages .a4')).screenshot({ path: path.join(SN, '05-pdf.png') });
  const pv = await p.evaluate(async () => { const u = __dokPdf.x.uid; await dokOtevrit(u); rozvZalozkaNastavit('dok'); const t = () => DOK_TYPY.rozv.pdf(DOK_TYPY.rozv.cist(dokForm())).map(q => q.html || q.cela).join(''); const a = t(), c = dokForm().querySelector('[data-dk="dokVyber.vymat"]'); c.checked = true; const d = DOK_TYPY.rozv.cist(dokForm()), bb = t(); c.checked = false; return { bez: /Výpis materiálu/.test(a), s: bb.startsWith(a) && /Výpis materiálu/.test(bb), ulozi: d.dokVyber.vymat === true, zpet: JSON.stringify(DOK_TYPY.rozv.cist(dokForm()).dokVyber || {}).indexOf('vymat') }; });
  check('do souhrnného PDF jen po zaškrtnutí, zbytek PDF beze změny', !pv.bez && pv.s && pv.ulozi && pv.zpet === -1, pv);

  // ── 6. rekonstrukce ──
  await p.evaluate(async () => {
    const u = __dokOtevreny.uid, z = dokKopie(dokNajit(u)); z.uid = 'rek1'; z.cislo = z.data.cislo = 'ROZ-0900'; z.data.oznaceni = 'RH2'; z.data.druh = 'rekonstrukce';
    let i = 0; z.data.rady.forEach(r => r.prvky.forEach(q => { if (q.p.kat === 'REZ') return; i++; q.puvod = i <= 20 ? 'puvodni' : i === 21 ? undefined : 'novy'; if (!q.puvod) { delete q.puvod; window.__nej = q.ozn; } }));
    z.data.hrebeny = [{ uid: 'h9', rada: 2, od: 4, do: 9, poly: '1', strana: 'dole', prurez: 16 }];
    DOK.dokumenty.push(z); await dokZapsat(); await dokOtevrit('rek1'); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="vymat"]').open = true;
  }); await w(400);
  const ksum = () => p.evaluate(() => { const V = vymAktualni().V, d = dokAktualni().data; return { mat: V.radky.filter(q => q.sekce === 'mat' && q.p.kat !== 'HREBEN' && q.p.kat !== 'KRYTKA').reduce((a, q) => a + q.ks, 0), nove: rozvDokPrvky(d).filter(q => q.puvod !== 'puvodni').length, vse: rozvDokPrvky(d).length, skrin: V.radky.some(q => q.sekce === 'skrin'), ov: V.radky.filter(q => q.overit).map(q => q.pozn.join()), vyb: V.casti.some(c => c.k === 'vybrat'), nej: __nej }; });
  let k1 = await ksum(); s = await sek();
  check('rekonstrukce: výchozí jen nové a nejasný, skříň ne (a program to řekne)', k1.mat === k1.nove && k1.nove < k1.vse && !k1.skrin && /Skříň ve výpisu není/.test(s.tx), k1);
  check('nejasný přístroj se neztratí: „ověřit, zda objednat"', k1.ov.length === 1 && /ověřit, zda objednat/.test(k1.ov[0]) && s.tx.indexOf(k1.nej) !== -1, k1);
  check('hřebeny zvlášť s „vyberte, co je potřeba"', k1.vyb && /vyberte, co je potřeba/.test(s.tx));
  if (SN) await (await p.$('#rz-pan-dok [data-oddil="vymat"]')).screenshot({ path: path.join(SN, '03-rekonstrukce-jen-nove.png') });
  await p.click('.vym-prep-b[data-cely="1"]'); let k2 = await ksum();
  check('přepnutí na celý rozvaděč ukáže všechno i skříň', k2.mat === k2.vse && k2.skrin && !k2.ov.length, k2);
  await p.click('.vym-prep-b[data-cely="0"]'); await p.click('[data-action="tdVymSkrin"][data-zap="1"]'); let k3 = await ksum();
  check('novou skříň jde přidat i k „jen nové", data se tím nemění', k3.skrin && k3.mat === k3.nove && await p.evaluate(() => !dokNeulozeno()), k3);
  await p.evaluate(() => { VYM_VOLBA = {}; });

  // ── 7. dokumentace beze změny ──
  await p.evaluate(async () => { const z = dokKopie(dokNajit('rek1')); z.uid = 'dok1'; z.cislo = z.data.cislo = 'ROZ-0901'; z.data.oznaceni = 'RH3'; z.data.druh = 'dokumentace'; z.data.rady.forEach(r => r.prvky.forEach(q => { delete q.puvod; })); DOK.dokumenty.push(z); await dokZapsat(); await dokOtevrit('dok1'); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="vymat"]').open = true; }); await w(300);
  s = await sek(); let k4 = await ksum();
  check('dokumentace beze změny: „Soupis použitého materiálu", celý rozvaděč, bez přepínače a slova objednat', s.t === '📋 Soupis použitého materiálu' && k4.mat === k4.vse && k4.skrin && !/Jen nové|Doplnit před objednáním/.test(s.tx), [s.t, k4, s.tx.slice(0, 600)]);

  // ── 8. prázdný rozvaděč ──
  s = await p.evaluate(async () => { await dokNovy('rozv'); rozvZalozkaNastavit('dok'); await TD_AKCE.tdVymExcel(); const t = document.getElementById('vym-box').textContent, V = vymVypis({}, {}), V2 = vymVypis({ rezim: 'PSC', skrin: { pole: [] } }, {}); vymPdfBloky({}, 'x'); vymList(V, 'x'); await TD_AKCE.tdVymKopie(); return { t, n: V.radky.length + V2.radky.length }; });
  check('prázdný rozvaděč neskončí chybou', /není žádný materiál/.test(s.t) && s.n === 0, s);

  // ── 9. PSC a zásuvková skříň ──
  await p.evaluate('(' + require('./rozvadec-psc-hala.js').toString() + ')()'); await w(300);
  r = await p.evaluate(() => { const d = dokAktualni().data, V = vymVypis(d, {}); return { mat: V.radky.filter(q => q.sekce === 'mat' && q.p.kat !== 'VLOZKA').reduce((a, q) => a + q.ks, 0), n: rozvDokPrvky(d).length, pole: V.radky.filter(q => q.sekce === 'skrin').reduce((a, q) => a + q.ks, 0), sb: V.radky.filter(q => q.p.kat === 'SBERNICE').map(q => q.ks + ' ' + q.jed + ' ' + q.nazev) }; });
  check('PSC: přístroje, tři pole a sběrnice', r.mat === r.n && r.pole === 3 && r.sb.length === 1 && /1 sada Sběrnice.*40×10/.test(r.sb[0]), r);
  await p.evaluate('(' + require('./zasuvkova-skrin.js').toString() + ')()'); await w(300);
  r = await p.evaluate(() => { const d = dokAktualni().data, V = vymVypis(d, {}); rozvZalozkaNastavit('dok'); return { n: rozvDokPrvky(d).length + d.celo.zasuvky.length + 1, mat: V.radky.filter(q => q.sekce === 'mat').reduce((a, q) => a + q.ks, 0), vid: V.radky.filter(q => q.p.kat === 'XP').length, vod: V.radky.filter(q => q.sekce === 'vodic').reduce((a, q) => a + q.ks, 0), pdf: rzvMaterial(d).reduce((a, t) => a + +/(\d+) ks$/.exec(t)[1], 0), box: !!document.getElementById('vym-box'), sv: V.radky.some(q => /svorkovnice/i.test(q.nazev)) }; });
  check('zásuvková skříň: zásuvky, vidlice i vodiče, svorkovnice od výroby se neobjednává', r.mat === r.n && r.vid === 1 && r.vod === r.pdf && r.vod > 0 && r.box && !r.sv, r);

  // ── 10. víc rozvaděčů ──
  await p.evaluate(async () => { await dokUlozitZmeny(); dokOtevritSeznam('rozv'); }); await w(300);
  await p.click('[data-action="tdVymVice"]'); await w(200);
  await p.evaluate(() => { document.querySelectorAll('#modal-vym .vym-vyb').forEach(l => { if (/RH1|RH2|RH3/.test(l.innerText)) l.querySelector('input').click(); }); });
  if (SN) { await w(200); await p.screenshot({ path: path.join(SN, '04-vic-rozvadecu.png') }); }
  check('okno: tlačítko s počtem', /3 rozvaděče/i.test(await p.innerText('#vym-vice-btn')));
  x = await stah('tdVymViceExcel', 'vice.xlsx'); L = ctiPy(x.f);
  const ks = (l, o) => { const q = l.r.find(z => z[2] === o); return q ? q[0] : 0; };
  check('společný Excel: součet + list za každý rozvaděč', L.map(q => q.n).join() === 'Součet,RH1,RH2,RH3', L.map(q => q.n));
  check('součet = RH1 + RH2 (jen nové), dokumentace beze změny mimo součet', ks(L[0], '0010116') === ks(L[1], '0010116') + ks(L[2], '0010116') && ks(L[2], '0010116') > 0 && ks(L[3], '0010116') > 0 && L[0].r.some(q => /RH3 \(dokumentace beze změny/.test(q[1] || '')) && /RH1: -FA.*; RH2: /.test(L[0].r.find(z => z[2] === '0010116')[6]), [ks(L[0], '0010116'), ks(L[1], '0010116'), ks(L[2], '0010116')]);

  // ── 11. telefon ──
  const cm = await b.newContext({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, storageState: await cx.storageState({ indexedDB: true }) }), m = await cm.newPage(); m.on('pageerror', e => err.push('tel ' + e.message));
  await m.goto(URL); await w(1500);
  await m.evaluate(async () => { const z = DOK.dokumenty.find(q => (q.data || {}).oznaceni === 'RH1'); await dokOtevrit(z.uid); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="vymat"]').open = true; }); await w(500);
  r = await m.evaluate(() => { const o = document.querySelector('[data-oddil="vymat"]'); return { str: document.documentElement.scrollWidth, pret: Array.from(o.querySelectorAll('*')).filter(e => e.getBoundingClientRect().right > 376).length, n: o.querySelectorAll('.vym-tab tbody tr').length, btn: Array.from(o.querySelectorAll('button')).filter(q => q.offsetHeight < 43).map(q => q.innerText) }; });
  check('telefon 375 px: bez posunu do strany, tlačítka na prst', r.str <= 375 && r.pret === 0 && r.n > 5 && !r.btn.length, r);
  if (SN) await m.addStyleTag({ content: '[id*=toast],.toast,.voice-fab{display:none!important}' });
  if (SN) await (await m.$('[data-oddil="vymat"]')).screenshot({ path: path.join(SN, '02-vypis-telefon.png') });

  // ── 12. starší rozvaděč z předchozí verze: data a PDF beze změny ──
  const stary = async u => {
    const c = await b.newContext({ viewport: { width: 1366, height: 900 } }), q = await c.newPage(); q.on('dialog', d => d.accept()); await q.goto(u); await w(1200);
    const v = await q.evaluate(async src => {
      Math.random = () => 0.42; let n = 0; window.rozvUid = () => 'r' + (++n);
      await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + src + ')')(); delete __rz.rady[0].prvky[0].hlavni;
      rozvZmena('t', () => { __rz.hrebeny = [{ uid: 'h1', rada: 1, od: 4, do: 12, poly: '3', strana: 'dole', prurez: 16, krytky: [2] }]; __rz.vodice = [{ uid: 'w1', a: { uid: '@privod', strana: 'o', pol: 0 }, b: { uid: __rz.rady[0].prvky[0].uid, strana: 't', pol: 0 }, n: 3, prurez: '10' }]; });
      await dokUlozitOtevreny(); const uid = __dokOtevreny.uid, a = JSON.stringify(dokNajit(uid).data); await dokOtevrit(uid); rozvZalozkaNastavit('dok'); await dokUlozitOtevreny();
      const d = dokNajit(uid).data; return { a, b: JSON.stringify(d), pdf: DOK_TYPY.rozv.pdf(d).map(z => z.html || z.cela).join('\n'), mat: rzhMaterial(d).concat(rzvMaterial(d)).join('|'), vym: typeof vymVypis === 'function' ? vymVypis(d, {}).radky.length : -1, dxf: rozvDxfVytvor(d, {}, 'x') };
    }, require('./rozvadec-byt.js').toString()); await c.close(); return v;
  };
  const n1 = await stary(URL), s1 = await stary(STARA), bezU = t => require('./bez-kov')(t).replace(/ROZ-\d+/g, '');
  check('starší rozvaděč: data po otevření a uložení stejná, výpis funguje', n1.a === n1.b && n1.vym > 5, n1.vym);
  check('PDF návrhu, propojovací materiál a DXF znak po znaku jako v předchozí verzi', bezU(n1.pdf) === bezU(s1.pdf) && n1.mat === s1.mat && n1.mat.length > 20 && n1.dxf === s1.dxf, [n1.mat, s1.mat, n1.pdf.length, s1.pdf.length]);

  check('žádná chyba v konzoli', !err.length, err);
  await b.close();
  const ko = res.filter(q => q.startsWith('❌')).length; console.log('=== ' + (res.length - ko) + '/' + res.length);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
