// Import knihovny výrobců — svorky (kat X) se sloupci funkce_svorky a pocet_svorek (2026-12-03).
// Test hlídá:
//  - CSV se třemi řádky (řadová svorka L, svorkovnice N 7 svorek, PE 12 svorek) → funkce
//    a počet z dat, ne z názvu; svorkovnice se chová jako vestavěná (svorky: true),
//  - po vložení do rozvaděče: L svorka je zásobník L, N/PE bloky dají svorky ve svorkovém
//    plánu (N · 1…7, PE · 1…12) a kontrola počtu N/PE je bere v úvahu,
//  - PEN = PE s poznámkou, jediná svorka N = funkce N, neplatná funkce / počet = chyba řádku,
//  - prázdné sloupce = dnešní chování (položka bajtově stejná jako bez sloupců).
// Všechna data vymyšlená („Výrobce S").
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => { res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : '')); };
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1000);
  await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString());

  const r = await p.evaluate(async () => {
    const o = {};
    const hl = 'druh;kategorie;nazev;vyrobce;typ;sirka_moduly;funkce_svorky;pocet_svorek';
    const csv = hl + '\r\n' +
      'pristroj;X;Řadová svorka 4 mm²;Výrobce S;VS-RS4;0,35;L;\r\n' +
      'pristroj;X;Svorkovnice;Výrobce S;VS-N7;2;N;7\r\n' +
      'pristroj;X;Svorkovnice;Výrobce S;VS-PE12;3;PE;12\r\n';
    const v = rozvImportRozebrat(csv, 'svorky.csv');
    o.chyby = v.chyby.length; o.nezn = (v.neznameSloupce || []).length;
    const pol = v.polozky.map(x => x.polozka);
    o.L = JSON.stringify(pol[0]); o.N = pol[1]; o.PE = pol[2];
    // doplňkové řádky (jen rozbor)
    const v2 = rozvImportRozebrat(hl + '\r\npristroj;X;Svorka N;Výrobce S;VS-N1;0,35;N;\r\npristroj;X;Přípojnice PEN;Výrobce S;VS-PEN;2;PEN;6\r\n' +
      'pristroj;X;Svorka;Výrobce S;VS-ZZ;0,35;ZZ;\r\npristroj;X;Svorka;Výrobce S;VS-ZP;0,35;N;2,5\r\npristroj;X;PE svorka bez funkce;Výrobce S;VS-PX;0,35;;\r\n', 's2.csv');
    o.n1 = v2.polozky[0] && v2.polozky[0].polozka; o.pen = v2.polozky[1] && v2.polozky[1].polozka;
    o.chyby2 = v2.chyby.map(c => c.radek + ': ' + c.text);
    o.bezFce = v2.polozky[2] && JSON.stringify(v2.polozky[2].polozka);
    // prázdné sloupce = stejná položka jako bez nich
    const a = rozvImportRozebrat('druh;kategorie;nazev;vyrobce;typ;sirka_moduly\r\npristroj;X;Svorka;Výrobce S;VS-1;0,5\r\n', 'a.csv').polozky[0].polozka;
    const c = rozvImportRozebrat(hl + '\r\npristroj;X;Svorka;Výrobce S;VS-1;0,5;;\r\n', 'c.csv').polozky[0].polozka;
    o.stejne = JSON.stringify(a) === JSON.stringify(c); o.stejneTxt = JSON.stringify(a);
    // do knihovny a do rozvaděče
    pol.forEach((x, i) => { x.id = 'imp-sv-' + i; x.zdroj = 'import'; });
    DOK.rozvKnihovna = (DOK.rozvKnihovna || []).concat(pol); rozvKnihovnaZmenena();
    o.knih = rozvKnihPolozka('imp-sv-1'); o.knihPE = rozvKnihPolozka('imp-sv-2');
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-4x24-ocel')); window.__rozvByt();
    const xL = rozvVlozit('imp-sv-0', 3, 0), xN = rozvVlozit('imp-sv-1', 3, 1), xP = rozvVlozit('imp-sv-2', 3, 2);
    rozvPrecislovat(); rozvPohledVykreslit(); dokZmena();
    o.fce = [xL, xN, xP].map(rozvSvorkaFunkce).join(',');
    o.svork = [xL, xN, xP].map(x => !!x.p.svorky + '/' + (x.p.prip || '') + '/' + (x.p.pocet || '')).join(',');
    o.rozsah = rozvSvorkyRozsah(xN) + '|' + rozvSvorkyRozsah(xP);
    const Z = rzsZasobniky(__rz.rady);
    o.zas = Z.map(z => z.x.ozn + ':' + z.f + ':' + z.n + ':' + (z.bar ? 'bar' : z.blok ? 'blok' : '1')).join(',');
    const d = DOK_TYPY.rozv.cist(dokForm());
    const np = rzsNP(__rz.rady, d);
    const gN = np.N.filter(g => !g.fi)[0];
    o.nKap = gN ? gN.kap + '/' + gN.potreba : '—';
    o.peKap = np.PE.kap + '/' + np.PE.potreba;
    const rad = rzsNPRadky(__rz.rady, d).map(x => x.svorka);
    o.radN = rad.filter(s => /^N · /.test(s)).length; o.radPE = rad.filter(s => /^PE · /.test(s)).length;
    o.radky = rad.join(' | ');
    o.nalezy = rzsNPNaleza(__rz.rady, d).map(n => n.text).join(' / ');
    // v Dokumentech (oddíl Svorky) je vidět
    rozvZalozkaNastavit('dok'); await new Promise(r => setTimeout(r, 150));
    const od = document.querySelector('#rz-pan-dok [data-oddil="svorky"]'); if (od) od.open = true;
    const tab = document.querySelector('#rz-pan-dok .rzs-tab');
    o.tab = tab ? tab.innerText : '';
    // uložení rozvaděče a stará knihovna beze změny
    o.ulozeno = JSON.stringify(d.rady).indexOf('"prip":"PE"') > -1 && JSON.stringify(d.rady).indexOf('"pocet":12') > -1;
    o.vest = JSON.stringify(rozvKnihPolozka('v-x-svork'));
    return o;
  });

  check('CSV se 3 řádky svorek: bez chyb a bez neznámých sloupců', r.chyby === 0 && r.nezn === 0, r.chyby + '/' + r.nezn);
  check('řadová svorka L: žádný klíč funkce, svorky ani počtu (L = výchozí)', !/"funkce"|"svorky"|"pocet"|"prip"/.test(r.L), r.L);
  check('svorkovnice N 7: svorky true, prip N, pocet 7', r.N && r.N.svorky === true && r.N.prip === 'N' && r.N.pocet === 7, JSON.stringify(r.N));
  check('svorkovnice PE 12: svorky true, prip PE, pocet 12', r.PE && r.PE.svorky === true && r.PE.prip === 'PE' && r.PE.pocet === 12, JSON.stringify(r.PE));
  check('knihovna (rozvKnihovnaVse → rozvPolozkaNorm) klíče svorek drží', r.knih && r.knih.svorky === true && r.knih.prip === 'N' && r.knih.pocet === 7 && r.knihPE.prip === 'PE', JSON.stringify(r.knih));
  check('jediná svorka N = funkce N (ne svorkovnice)', r.n1 && r.n1.funkce === 'N' && !r.n1.svorky && !r.n1.prip, JSON.stringify(r.n1));
  check('PEN = PE s poznámkou PEN', r.pen && r.pen.prip === 'PE' && r.pen.pocet === 6 && /PEN/.test(r.pen.pozn), JSON.stringify(r.pen));
  check('neplatná funkce a necelý počet = chyba řádku', r.chyby2.length === 2 && /funkce svorky „ZZ"/.test(r.chyby2.join()) && /počet svorek „2,5"/.test(r.chyby2.join()), r.chyby2.join(' / '));
  check('prázdné sloupce = položka stejná jako bez nich (bez nových klíčů)', r.stejne && !/funkce|svorky|pocet|prip/.test(r.stejneTxt), r.stejneTxt);
  check('vestavěná svorkovnice beze změny', /"svorky":true/.test(r.vest) && /"pocet":10/.test(r.vest) && !/"prip"/.test(r.vest), r.vest);
  check('funkce v rozvaděči z dat: L, N, PE', r.fce === 'L,N,PE', r.fce);
  check('vložené: L jednotlivá, N a PE jako svorkovnice', r.svork === 'false//,true/N/7,true/PE/12', r.svork);
  check('označení s rozsahem svorkovnice', /…/.test(r.rozsah), r.rozsah);
  check('zásobníky svorek: L jednotlivá, N 7 a PE 12 jako přípojnice', /:L:1:1/.test(r.zas) && /:N:7:bar/.test(r.zas) && /:PE:12:bar/.test(r.zas), r.zas);
  check('kontrola počtu N: kapacita 7 ze svorkovnice', /^7\//.test(r.nKap), r.nKap);
  check('kontrola počtu PE: kapacita 12', /^12\//.test(r.peKap), r.peKap);
  check('svorkový plán: svorky N · i a PE · i ze svorkovnic', r.radN >= 1 && r.radPE >= 1 && /PE · 1/.test(r.radky) && /N · 1/.test(r.radky), r.radky);
  check('svorkový plán v Dokumentech ukazuje N · a PE ·', /N · 1/.test(r.tab) && /PE · 1/.test(r.tab), r.tab.slice(0, 200));
  check('uložená data rozvaděče nesou prip a pocet v kopii přístroje', r.ulozeno);
  check('bez chyb na stránce', !err.length, err.join(' | '));

  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(x => x.startsWith('❌')) ? 1 : 0);
})();
