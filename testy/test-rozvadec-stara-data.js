// Data se novou verzí nemění (přenos konfigurátoru, v9.135).
// Stará verze z gitu (STARA_PORT, 8902; servery.sh STARA=<commit>) × pracovní kopie:
//   * starý rozvaděč (s vypínačem — do v9.134 -QM1 — a ručním Pi) po otevření, projití záložek a uložení
//     bajtově stejný — nic se nepřeznačí, nezapíše se typ obvodu, skupina ani β,
//   * revizní zpráva (getData i archiv po uložení) bajtově stejná, zmrazený čas,
//   * záloha ze staré verze se obnoví beze ztráty, nová ve výchozím stavu bez fotek předloh,
//   * import knihovny CSV se 43, 50 i 51 sloupci,
//   * (v9.140, opravy norem) rozvaděč se soudobostí „stupen: 'B'" a oteplením „okoli55: true"
//     a zpráva LPS s vadami se staršími citacemi — po otevření a uložení bajtově jako ve staré verzi;
//     výkonový rozvaděč PSC (hala) uložený starou verzí — nové řádky tab. D.1 se prázdné neuloží.
// Vše vymyšlené (byt 3+1, „Výrobce A / B").
const T = __dirname + '/';
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const { chromium } = require(T + 'pw');
const path = require('path');
const bezN = require(T + 'bez-n');
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

async function stranka(b, port) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(T, 'knihovny', r.request().url().split('/').pop()),
    contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => {
    try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
    // zmrazený čas a náhoda
    const T0 = Date.UTC(2026, 9, 30, 9, 0, 0); let tick = 0;
    const OD = Date;
    function FD(...a) { if (!(this instanceof FD)) return new OD(T0).toString(); return a.length ? new OD(...a) : new OD(T0); }
    FD.prototype = OD.prototype; FD.now = () => T0; FD.UTC = OD.UTC; FD.parse = OD.parse;
    window.Date = FD;
    let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  });
  const p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1500);
  await p.evaluate('window.__rozvByt = ' + require(T + 'rozvadec-byt.js').toString());
  await p.evaluate(() => {
    STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', firma: 'Vymyšlená elektro s.r.o.', ico: '12345678', mesto: 'Kyjov' });
    saveStore();
    window.__T = {
      dk: (s, v) => { const e = dokForm().querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      naj: o => { let r = null; __rz.rady.forEach(ra => ra.prvky.forEach(x => { if (x.ozn === o) r = x; })); return r; }
    };
  });
  return { p, err };
}

// otevře rozvaděč, projde záložky a vybere přístroj, uloží; vrátí data.
// Porovnává se, CO se uloží, ne KDY: verze s autoukládáním (do v1.110) po návštěvě záložek zapsala sama,
// verze s 💾 Uložit (od v1.111) beze změny nezapíše nic a zapíše až při změně. Proto:
//   ulozenoBez = uložení beze změny (od v1.111 = načtená data; s autoukládáním = co zapsala sama),
//   ulozeno    = výslovné uložení se změnou (dokZmena + uložit) = co by zapsala autoukládající verze —
// v obou verzích vyjde stejně, takže test projde proti HEAD i proti verzi s autoukládáním bez STARA.
const otevritUlozit = async (p, uid) => p.evaluate(async (uid) => {
  const data = async () => { await dokNacist(); return JSON.stringify((DOK.dokumenty.find(x => x.uid === uid) || {}).data); };
  const nacteno = await data();
  if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(uid); await new Promise(r => setTimeout(r, 500));
  for (const z of ['sch', 'dok', 'navrh']) { try { rozvZalozkaNastavit(z); } catch (e) {} await new Promise(r => setTimeout(r, 300)); }
  const q = __T.naj('-FA3'); if (q) { rozvVybrat(q.uid); rozvVybrat(null); }
  const cist = JSON.stringify(DOK_TYPY.rozv.cist(dokForm()));
  await dokUlozitOtevreny();
  const ulozenoBez = await data();
  dokZmena(); await dokUlozitOtevreny();
  const ulozeno = await data();
  return { nacteno, cist, ulozenoBez, ulozeno };
}, uid);

const zpravaOtevritUlozit = async (p) => p.evaluate(async () => {
  const D = [];
  for (let i = archiv.length - 1; i >= 0; i--) {
    otevritZpravu(i); await new Promise(r => setTimeout(r, 600));
    D.push(JSON.stringify(getData()));
    saveToArchiv(); await new Promise(r => setTimeout(r, 300));
  }
  return { D: D.join('\n'), archiv: JSON.stringify(STORE.archiv) };
});

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const S = await stranka(b, STARA), N = await stranka(b, PORT);

  // ── stará verze: zpráva + rozvaděč + záloha ───────────────────────────────
  await S.p.evaluate(require(T + 'rozvadec-psc-hala.js')); await S.p.evaluate(async () => { dokZmena(); await dokUlozitOtevreny(); });
  const uidPsc = await S.p.evaluate(() => window.__dokOtevreny.uid);
  const staryPsc = await otevritUlozit(S.p, uidPsc);
  const st = await S.p.evaluate(async () => {
    archiv.length = 0; STORE.archiv = archiv;
    aktTyp = 'elektro'; aktPodtyp = 'dum'; novaZprava('elektro'); await new Promise(r => setTimeout(r, 300));
    const set = (id, x) => { const e = document.getElementById(id); if (e) { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); } };
    set('f_ev_cislo', 'RE-26-0100'); set('f_misto', 'Testovací objekt'); set('f_adresa', 'Ulice 1\n123 45 Město');
    set('f_provozovatel', 'Provozovatel s.r.o.'); set('f_zahajeni', '2026-04-01'); set('f_ukonceni', '2026-04-01');
    set('f_vypracovani', '2026-04-02'); set('f_pristi', '2031-04-01'); set('f_celkovy_vysledek', 'schopno');
    magicPopis(); magicZaver();
    saveToArchiv(); await new Promise(r => setTimeout(r, 300));

    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv');
    __T.dk('[data-dk="oznaceni"]', 'RH1'); __T.dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S'); __T.dk('[data-dk="privodIn"]', '40');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); window.__rozvByt();
    __T.naj('-FA2').pi = '1,5'; __T.naj('-FA3').p.pv = '2';
    dokZmena(); await dokUlozitOtevreny();
    const uid = window.__dokOtevreny.uid;

    // starší rozvaděč: soudobost se stupněm elektrizace B a oteplení s „okoli55: true"
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv');
    __T.dk('[data-dk="oznaceni"]', 'RD-STARY'); __T.dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); window.__rozvByt();
    __T.naj('-FA2').pi = '2';
    __rz.soud = { byty: { zap: true, n: '10', stupen: 'B' } };
    rozvZmena('t', () => {}); await dokUlozitOtevreny();
    const uid2 = window.__dokOtevreny.uid;
    const d2 = DOK_TYPY.rozv.cist(dokForm()); d2.otepleni = { okoli55: true, penc: '40' };
    window.__dokOtevreny.data = d2; dokZmena(); await dokUlozitOtevreny();   // dokZmena: od v1.111 se beze změny nic nezapisuje

    // starší zpráva LPS s vadami se staršími citacemi
    novaZprava('lps'); await new Promise(r => setTimeout(r, 300));
    const L = getData();
    L.ev_cislo = 'RE-25-0042'; L.misto = 'Testovací hromosvod'; L.zahajeni = '2025-05-01'; L.ukonceni = '2025-05-01'; L.vypracovani = '2025-05-02';
    L.zavady = [
      { kod: 'C1', popis: 'Naměřený zemní odpor zemniče přesahuje povolenou hodnotu (>10 Ω)', dalsi: 'svod 3', norma: 'ČSN EN 62305-3 ed.2, čl. 5.4.1', fotky: [] },
      { kod: 'C2', popis: 'Uvolněné nebo poškozené měřicí (zkušební) svorky na svodech', dalsi: '', norma: 'ČSN EN 62305-3 ed.2, čl. 5.3.5', fotky: [] }
    ];
    nacistData(L); await new Promise(r => setTimeout(r, 300));
    saveToArchiv(); await new Promise(r => setTimeout(r, 300));
    return { uid, uid2, csv: ROZV_CSV.map(c => c[0]) };
  });
  // označení vypínače, jak ho dala stará verze (do v9.134 -QM1, od v9.135 -QH1)
  const oznQ = j => (j.match(/"ozn": ?"-Q[MH]?\d*"/g) || []).map(x => x.replace(/\s/g, '')).join(',');
  // rozvaděč 1 a zprávy se ve staré verzi otevřou a uloží (s návštěvou Dokumentů) PŘED zálohou,
  // rozvaděč 2 se do zálohy dostane neotevřený a otevře se ve staré verzi až po ní
  const staryRozv = await otevritUlozit(S.p, st.uid);
  const staraZprava = await zpravaOtevritUlozit(S.p);
  st.zaloha = await S.p.evaluate(async () => await buildZalohaBlob().text());
  const oznStare = oznQ(staryRozv.ulozeno);
  check('stará verze: rozvaděč má vypínač (' + oznStare + ')', !!oznStare);
  const staryRozv2 = await otevritUlozit(S.p, st.uid2);
  check('stará verze: rozvaděč má stupen „B" a okoli55', /"stupen":"B"/.test(staryRozv2.ulozeno) && /"okoli55":true/.test(staryRozv2.ulozeno), staryRozv2.ulozeno.length);

  // ── nová verze: obnova zálohy ze staré verze ───────────────────────────────────
  const ob = await N.p.evaluate(async (z) => {
    archiv.length = 0; STORE.archiv = archiv;
    obnovZeZalohy(JSON.parse(z)); await new Promise(r => setTimeout(r, 200)); await TD_AKCE.tdObnPotvrdit(); await new Promise(r => setTimeout(r, 800));
    await dokNacist();
    return { archiv: JSON.stringify(STORE.archiv), dok: JSON.stringify(DOK.dokumenty), knih: JSON.stringify(DOK.rozvKnihovna), obj: JSON.stringify(DOK.rozvObjekty) };
  }, st.zaloha);
  const zal = JSON.parse(st.zaloha);
  check('záloha ze staré verze: archiv obnoven bajtově', ob.archiv === JSON.stringify(zal.archiv));
  check('záloha ze staré verze: dokumenty obnoveny bajtově', ob.dok === JSON.stringify(zal.dokumentace.dokumenty));
  check('záloha ze staré verze: knihovna a objekty', ob.knih === JSON.stringify(zal.dokumentace.rozvKnihovna || []) && ob.obj === JSON.stringify(zal.dokumentace.rozvObjekty || []));

  const novyRozv = await otevritUlozit(N.p, st.uid);
  check('starý rozvaděč (uložený starou verzí po návštěvě Dokumentů): načtená data = uložená starou verzí', novyRozv.nacteno === staryRozv.ulozeno);
  check('starý rozvaděč: cist() po otevření bajtově jako uložená data', novyRozv.cist === novyRozv.nacteno,
    novyRozv.cist.length + ' × ' + staryRozv.cist.length);
  check('starý rozvaděč: otevření, záložky a uložení beze změny nezapíší nic (data bajtově jako načtená)', novyRozv.ulozenoBez === novyRozv.nacteno,
    novyRozv.ulozenoBez.length + ' × ' + novyRozv.nacteno.length);
  check('starý rozvaděč: po otevření, projití záložek a uložení bajtově beze změny (i stitek.tridaII: false, bez ko.ui / ko.pe)', novyRozv.ulozeno === novyRozv.nacteno && novyRozv.ulozeno === staryRozv.ulozeno && (staryRozv.ulozeno.match(/"tridaII":[^,}]*/) || [''])[0] === (novyRozv.ulozeno.match(/"tridaII":[^,}]*/) || ['-'])[0]);
  check('starý rozvaděč: označení vypínače se nepřeznačilo (' + oznStare + ')', oznQ(novyRozv.ulozeno) === oznStare, oznQ(novyRozv.ulozeno));
  check('starý rozvaděč: nezapsal se typ obvodu, skupina ani β soudobosti',
    !/"typObv|"soud|"beta"|"obvTyp/.test(novyRozv.ulozeno), (novyRozv.ulozeno.match(/"(typObv|soud\w*|beta|obvTyp)"/g) || []).join(','));
  check('starý rozvaděč: Pi se nedopočítalo (jen ručně zadané 1,5)', (novyRozv.ulozeno.match(/"pi":/g) || []).length === (staryRozv.ulozeno.match(/"pi":/g) || []).length);

  // ── zpracovatel dokumentace (2026-11-16) — starý rozvaděč bez pole: PDF beze změny ──
  const pdfTexty = (p, uid) => p.evaluate(async ([uid, kov]) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(uid); rozvZalozkaNastavit('dok'); await new Promise(r => setTimeout(r, 300));
    ['cp', 'schema', 'tech', 'prohl', 'ko'].forEach(k => { const c = dokForm().querySelector('[data-dk="dokVyber.' + k + '"]'); if (c) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } });
    (0, eval)(kov);   // v9.185: poznámky 11.4, 11.6 a 11.10 se tisknou jen s výsledkem → ověření je v obou verzích vyplněné stejně
    await TD_AKCE.tdRDokPdf(); await new Promise(r => setTimeout(r, 400));
    // 2026-11-26: list osazení (ČB kresba přístrojů) se záměrně změnil — porovnává se bez něj
    const dok = [...document.getElementById('dok-pdf-pages').children].filter(pg => !/Osazení rozvaděče/.test(pg.innerText)).map(pg => pg.innerText).join('\n');
    await TD_AKCE.tdPdfZpet(); if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(uid); rozvZalozkaNastavit('dok'); await new Promise(r => setTimeout(r, 200));
    const d = DOK_TYPY.rozv.cist(dokForm()), e = rozvDokEff(d);
    return { dok, ot: rozvPdfOtepleni(d, e).map(b => b.html).join(''), sch: rozvSchemaListy(d).map(l => l.svg).join(''), soud: rozvSoudListSvg(d).svg };
  }, [uid, require('./predvyplneno').KOV_VYPLNIT]);
  const pdfS = await pdfTexty(S.p, st.uid), pdfN = await pdfTexty(N.p, st.uid);
  // 2026-11-20 (víc přívodů — zrušená lomítka počtu vodičů na vývodu a na přívodním
  // kabelu, viz testy/bez-n.js): schéma a soudobost (vlastní list, stejná funkce
  // rsListSchemaVice0/rsPrivod) se touhle ZÁMĚRNOU, globální změnou mění vzhledově
  // u každého rozvaděče — porovnávat bez téhle kresby, zbytek (texty, čísla, popisy)
  // dál bajtově.
  // „dok" je prostý text (innerText) — popisek N-FI/FAx koncového RCBO (2026-11-20,
  // zrušeno viz test-rozvadec-schema.js) se v něm objevuje jako vlastní řádek.
  const bezNradek = t => t.replace(/\nN-[^\n]*\n/g, '\n');
  // v9.166: rozvaděč má ručně zadané Pi 1,5 kW → Inc toho vývodu je nově z Pi × β (záměr). Oteplení se porovnává
  // bez Inc / Pv a součtů — popisy, Penc a předpoklady dál bajtově (rozvaděč bez Pi hlídá test-otepleni-pi.js).
  const bezCisel = t => require('./bez-rpnc')(require('./bez-otepl-pi')(t)).replace(/<td class="c">[\d,]+ A<\/td><td class="c">[^<]*<\/td><td class="c">[^<]*<\/td><td class="c">[^<]*<\/td><td class="c">[^<]*<\/td>/g, '').replace(/[\d,]+ W/g, 'W').replace(/\(-?[\d,]+ %\)/g, '').replace(/<li>– Zatížení nad 0,8 × In:[^<]*<\/li>/, '');
  const otStejne = bezCisel(pdfS.ot) === bezCisel(pdfN.ot);
  if (!otStejne && process.env.LADIT) { const a = bezCisel(pdfS.ot), b = bezCisel(pdfN.ot); let i = 0; while (a[i] === b[i]) i++; console.log('DIFF', a.slice(i - 80, i + 120), '\n ⟷ ', b.slice(i - 80, i + 120)); }
  const dokS = bezNradek(pdfS.dok), dokN = bezNradek(pdfN.dok), schS = bezN(pdfS.sch), schN = bezN(pdfN.sch), soudS = bezN(pdfS.soud), soudN = bezN(pdfN.soud);
  check('starý rozvaděč bez pole „zpracovatel": dokumentace (prohlášení i protokol), oteplení, schéma i soudobost bajtově stejné jako ve staré verzi',
    dokS === dokN && otStejne && schS === schN && soudS === soudN,
    'dok:' + (dokS === dokN) + ' ot:' + otStejne + ' sch:' + (schS === schN) + ' soud:' + (soudS === soudN));

  if (novyRozv.ulozeno !== staryRozv.ulozeno) {
    const a = staryRozv.ulozeno, c = novyRozv.ulozeno; let i = 0; while (a[i] === c[i]) i++;
    const A = JSON.parse(a), C = JSON.parse(c), cesty = [];
    const pr = (x, y, k) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { new Set(Object.keys(x).concat(Object.keys(y))).forEach(q => pr(x[q], y[q], k + '.' + q)); } else cesty.push(k + ': ' + JSON.stringify(x) + ' → ' + JSON.stringify(y)); };
    pr(A, C, 'data'); console.log('ROZDÍLY: ' + cesty.join(' ; '));
    console.log('ROZDÍL @' + i + '\n stará: ' + a.slice(i - 80, i + 120) + '\n nová:  ' + c.slice(i - 80, i + 120));
  }

  const novyRozv2 = await otevritUlozit(N.p, st.uid2);
  // Od 2026-12-07 se beze změny nic nezapisuje ani tlačítkem 💾 Uložit — uložená data zůstanou přesně jak byla.
  // Co by se zapsalo při první skutečné změně, je novyRozv2.cist (formulář) — porovnává se s tím, co zapsala stará verze.
  check('rozvaděč se „stupen: B" (Dokumenty poprvé): uložení beze změny data bajtově nemění', novyRozv2.ulozenoBez === novyRozv2.nacteno,
    novyRozv2.ulozenoBez.length + ' × ' + novyRozv2.nacteno.length);
  // jediný povolený rozdíl: klíč stitek.tridaII, který obě verze zapisují poprvé při návštěvě Dokumentů —
  // stará výchozí false, nová odvozenou hodnotu '' (třída ochrany není II → značka se netiskne, význam stejný)
  // 2026-11-26: 3D schované — stará verze z viditelného (nezaškrtnutého) zaškrtávátka zapsala dokVyber.pohled3d: false, nová ho nemá
  const bezTr = x => x.replace(/"tridaII":(false|"")/, '"tridaII":#').replace(/,"pohled3d":false|"pohled3d":false,?/, '');
  check('rozvaděč se „stupen: B" a „okoli55: true" (Dokumenty poprvé): načtený beze změny, formulář jako uložení ve staré verzi kromě nově zapsaného tridaII',
    novyRozv2.nacteno === staryRozv2.nacteno && bezTr(novyRozv2.cist) === bezTr(staryRozv2.ulozeno),
    novyRozv2.cist.length + ' × ' + staryRozv2.ulozeno.length);
  check('rozvaděč se „stupen: B": výslovné uložení zapíše bajtově totéž co stará verze (kromě tridaII)',
    bezTr(novyRozv2.ulozeno) === bezTr(staryRozv2.ulozeno), novyRozv2.ulozeno.length + ' × ' + staryRozv2.ulozeno.length);
  // (se STARA = v9.139 a starší stará verze zapíše false; se STARA = HEAD už '')
  check('rozvaděč (Dokumenty poprvé): stará verze zapsala tridaII: false nebo "", nová odvozené ""',
    /"tridaII":(false|"")/.test(staryRozv2.ulozeno) && /"tridaII":""/.test(novyRozv2.cist) && /"tridaII":""/.test(novyRozv2.ulozeno) && !/"tridaII"/.test(novyRozv2.nacteno));
  check('rozvaděč se „stupen: B": stupen ani okoli55 se nepřepsaly, tmax/okoli/vodice125 nepřibyly',
    [novyRozv2.cist, novyRozv2.ulozeno].every(x => /"stupen":"B"/.test(x) && /"okoli55":true/.test(x) && !/"tmax"|"okoli":|"vodice125"/.test(x)));
  if (bezTr(novyRozv2.cist) !== bezTr(staryRozv2.ulozeno)) {
    const a = staryRozv2.ulozeno, c = novyRozv2.cist; let i = 0; while (a[i] === c[i]) i++;
    console.log('ROZDÍL2 @' + i + '\n stará: ' + a.slice(i - 80, i + 120) + '\n nová:  ' + c.slice(i - 80, i + 120));
  }

  const novyPsc = await otevritUlozit(N.p, uidPsc);
  check('PSC uložený starou verzí: po otevření, záložkách a uložení bajtově beze změny (žádné prázdné řádky tab. D.1)',
    novyPsc.nacteno === staryPsc.ulozeno && novyPsc.ulozeno === novyPsc.nacteno, novyPsc.ulozeno.length + ' × ' + novyPsc.nacteno.length);
  check('PSC: uložení beze změny nezapíše nic', novyPsc.ulozenoBez === novyPsc.nacteno);

  const novaZpr = await zpravaOtevritUlozit(N.p);
  check('zprávy v archivu: elektro i LPS', (staraZprava.D.match(/\n/g) || []).length === 1 && /RE-25-0042/.test(staraZprava.D));
  check('zpráva LPS: vady se staršími citacemi beze změny', /ČSN EN 62305-3 ed\.2, čl\. 5\.3\.5/.test(novaZpr.archiv) && /povolenou hodnotu \(>10 Ω\)/.test(novaZpr.archiv));
  check('zpráva: getData() bajtově jako ve staré verzi', novaZpr.D === staraZprava.D);
  // `poleTisk` = zpráva uložená od v9.174 (upozornění na nově tištěná pole už netřeba), jinak nic navíc
  check('zpráva: archiv po uložení bajtově jako ve staré verzi (kromě příznaku poleTisk)', novaZpr.archiv.replace(/,"poleTisk":true/g, '') === staraZprava.archiv.replace(/,"poleTisk":true/g, ''));

  // ── nová záloha bez fotek předloh ────────────────────────────────────
  const nz = await N.p.evaluate(async () => { const t = await buildZalohaBlob().text(); return { predlohy: /rzPredlohy/.test(t), chk: !!document.getElementById('zaloha-predlohy'), chkVych: (document.getElementById('zaloha-predlohy') || {}).checked }; });
  check('záloha ve výchozím stavu bez fotek předloh', !nz.predlohy && nz.chk && nz.chkVych === false, JSON.stringify(nz));

  // ── import CSV 43 / 50 / 51 sloupců ──────────────────────────────────
  const im = await N.p.evaluate(() => {
    const nove = ROZV_CSV.map(c => c[0]);
    // sloupce přidané PO v9.134 — nový sloupec (hřeben, vložka, PZ…) se sem přidá, ať
    // „43 sloupců" dál znamená skutečnou šablonu do v9.134, ne „aktuální minus osm"
    const OVL = ['uc', 'kontakty', 'ie_ac1', 'pe_ac3_kw', 'rozsah_nastaveni', 'prislusenstvi_k', 'montaz', 'typ_prislusenstvi', 'ovladani', 'prurez', 'polu', 'roztec_mm', 'krytky'];
    const stare = nove.filter(k => OVL.indexOf(k) < 0);   // šablona do v9.134
    const radek = h => h.map(k => ({ druh: 'pristroj', kategorie: 'FA', nazev: 'Jistič test', vyrobce: 'Výrobce A', typ: 'VA-B16-' + h.length,
      poly: '1', in: '16', charakteristika: 'B', icn: '6', sirka_moduly: '1', overeno: 'ne', kontakty: '', montaz: '', typ_prislusenstvi: '' }[k] || '')).join(';');
    const s50 = nove.filter(k => k !== 'typ_prislusenstvi');
    const vys = {};
    // „50"/„51" jsou historické popisky (šablona před/po přidání typ_prislusenstvi) — počty
    // sloupců se počítají dynamicky z CELÉ aktuální ROZV_CSV, ať přidání dalšího sloupce
    // (hřeben, vložka, PZ…) tenhle test samo nerozbije.
    for (const [n, h] of [['43', stare], ['50', s50], ['51', nove]]) {
      const v = rozvImportRozebrat(h.join(';') + '\r\n' + radek(h) + '\r\n', 'k' + n + '.csv');
      vys[n] = { sl: h.length, pol: v.polozky.length, chyby: v.chyby.length, nezn: (v.neznameSloupce || []).length, typ: v.polozky[0] && v.polozky[0].polozka.typ };
    }
    vys.ocekS50 = s50.length; vys.ocekNove = nove.length;
    // nový řádek s příslušenstvím (aktuální počet sloupců)
    const pr = nove.map(k => ({ druh: 'pristroj', kategorie: 'PRISL', nazev: 'Napěťová spoušť', vyrobce: 'Výrobce B', typ: 'VB-NS', sirka_moduly: '0,5',
      montaz: 'bok vpravo', typ_prislusenstvi: 'nap', uc: '230 V AC' }[k] || '')).join(';');
    const v = rozvImportRozebrat(nove.join(';') + '\r\n' + pr + '\r\n', 'p.csv');
    vys.prisl = v.polozky[0] ? { montaz: v.polozky[0].polozka.montaz, typ: v.polozky[0].polozka.prislTyp, chyby: v.chyby.length } : { chyby: JSON.stringify(v.chyby) };
    return vys;
  });
  check('import CSV se 43 sloupci (šablona do v9.134)', im['43'].pol === 1 && !im['43'].chyby && !im['43'].nezn, JSON.stringify(im['43']));
  check('import CSV bez typ_prislusenstvi (' + im.ocekS50 + ' sloupců)', im['50'].sl === im.ocekS50 && im['50'].pol === 1 && !im['50'].chyby && !im['50'].nezn, JSON.stringify(im['50']));
  check('import CSV s aktuální šablonou (' + im.ocekNove + ' sloupců)', im['51'].sl === im.ocekNove && im['51'].pol === 1 && !im['51'].chyby && !im['51'].nezn, JSON.stringify(im['51']));
  check('import s aktuální šablonou: příslušenství s montáží a typem', im.prisl.montaz === 'bok vpravo' && im.prisl.typ === 'nap' && !im.prisl.chyby, JSON.stringify(im.prisl));

  check('bez chyb stránky', !S.err.length && !N.err.length, S.err.concat(N.err).join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log('CRASH ' + e.stack); process.exit(1); });
