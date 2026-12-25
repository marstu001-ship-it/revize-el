// Oteplení — příkon cívek stykačů, relé a kontrolek (v9.171, prefix rotc, čl. 10.10.4.2).
// p.prikon (W) u KM, KA, KT, HL; přepínač otepleni.civkyAuto: nový rozvaděč zapnuto, chybějící klíč = vypnuto.
// Součet jde do celkových ztrát bez přirážky za vodiče a spoje, 0 W je platný údaj. „Doplnit příkon z knihovny"
// jen do prázdných polí. Starý rozvaděč (uložený předchozí verzí, STARA_PORT) se nemění ani o bajt. Vše vymyšlené.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const blizko = (a, b) => Math.abs(a - b) < 1e-6;

const KNIH = [
  { kat: 'KM', vyrobce: 'Výrobce A', rada: 'KX', typ: 'KX-25-40', poly: '4', in: '25', sirka_moduly: '2', uc: '230 V AC', prikon_W: '3' },
  { kat: 'KA', vyrobce: 'Výrobce A', rada: 'IR', typ: 'IR-16', poly: '1', in: '16', sirka_moduly: '1', uc: '230 V AC', prikon_W: '0' },
  { kat: 'KT', vyrobce: 'Výrobce B', rada: 'CR', typ: 'CR-1', poly: '1', in: '', sirka_moduly: '1', uc: '230 V AC', prikon_W: '1,2' },
  { kat: 'HL', vyrobce: 'Výrobce B', rada: 'LED', typ: 'LED-Z', poly: '1', in: '', sirka_moduly: '1', uc: '230 V AC', prikon_W: '0,8' },
  { kat: 'KM', vyrobce: 'Výrobce B', rada: 'S', typ: 'S-40', poly: '4', in: '40', sirka_moduly: '3', uc: '', prikon_W: '' },
  { kat: 'KM', vyrobce: 'Výrobce C', rada: 'D', typ: 'D-20', poly: '2', in: '20', sirka_moduly: '1', uc: '24 V', prikon_W: '2' },
  { kat: 'KM', vyrobce: 'Výrobce C', rada: 'D', typ: 'D-20', poly: '2', in: '20', sirka_moduly: '1', uc: '230 V', prikon_W: '4', nazev: 'jiná cívka' }];
const SL = ['kat', 'nazev', 'vyrobce', 'rada', 'typ', 'poly', 'in', 'sirka_moduly', 'uc', 'prikon_W'];
const CSV = 'druh;kategorie;' + SL.slice(1).join(';') + '\n' + KNIH.map(k => 'pristroj;' + SL.map(s => k[s] || '').join(';')).join('\n');

(async () => {
  const br = await chromium.launch();
  const otevri = async (port, vp) => {
    const ctx = await br.newContext({ viewport: vp || { width: 1366, height: 900 } });
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1200);
    await p.evaluate(() => { window.__T = {
      dk: (s, v) => { const e = dokForm().querySelector(s); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      x: u => { let r = null; __rz.rady.forEach(ra => ra.prvky.forEach(x => { if (x.uid === u) r = x; })); return r; },
      d: () => DOK_TYPY.rozv.cist(dokForm()), v: () => rozvOteplVypocet(DOK_TYPY.rozv.cist(dokForm())),
      text: () => document.getElementById('rot-civ').innerText, souc: () => document.querySelector('#rot-vysledek .rot-souc').innerText,
      dok: () => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; } }; });
    return p;
  };
  const p = await otevri(PORT);

  // ── 1. knihovna: sloupec prikon_W i s nulou, popisky polí ─────────────
  const k1 = await p.evaluate(async (csv) => {
    await dokNacist();
    const r = rozvImportRozebrat(csv, 'k.csv');
    DOK.rozvKnihovna = r.polozky.map((x, i) => { const q = x.polozka || x; q.id = 'test' + i; q.zdroj = 'import'; return q; }); rozvKnihovnaZmenena();
    const el = document.createElement('div');
    const pop = kat => { rozvPolozkaDialog({ id: 'z', druh: 'pristroj', kat: kat, vyrobce: 'A', typ: 'T', prikon: 0, zdroj: 'vlastni' });
      const i = document.querySelector('#rz-pol-obsah [data-rp="prikon"]'), t = i ? i.closest('.f').querySelector('label').textContent.trim() + '=' + i.value : 'není'; closeModal('modal-rz-polozka'); return t; };
    return { n: DOK.rozvKnihovna.length, pr: DOK.rozvKnihovna.map(q => 'prikon' in q ? q.prikon : null), KM: pop('KM'), KA: pop('KA'), KT: pop('KT'), HL: pop('HL'), VE: pop('VE'), FA: pop('FA') };
  }, CSV);
  check('import CSV: příkon cívek včetně 0 W, prázdný = žádný klíč', JSON.stringify(k1.pr) === '[3,0,1.2,0.8,null,2,4]', JSON.stringify(k1.pr));
  check('popisek pole: KM, KA, KT „Příkon cívky přídržný (W)", HL a VE „Příkon (W)", FA nic; 0 se ukáže',
    [k1.KM, k1.KA, k1.KT].every(t => t === 'Příkon cívky přídržný (W)=0') && k1.HL === 'Příkon (W)=0' && k1.VE === 'Příkon (W)=0' && k1.FA === 'není', JSON.stringify(k1));

  // ── 2. nový rozvaděč: 2× stykač 3 W + relé 0 W + kontrolka 0,8 W ───────
  const n = await p.evaluate(async () => {
    await dokNovy('rozv'); const novy = JSON.stringify(__T.d().otepleni);
    __T.dk('[data-dk="oznaceni"]', 'RC1'); __T.dk('[data-dk="privodIn"]', '32');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); __rz.skrin.penc = 40;
    const V = (kid, r) => rozvVlozit(kid, r, __rz.rady[r].prvky.length);
    const fa = V('v-fa-1-B16', 0); fa.p.pv = 2; fa.faze = 'L1';
    const a = V('test0', 1), b = V('test0', 1), rel = V('test1', 1), hl = V('test3', 1);
    [a, b].forEach(x => { x.p.pv = 1; });
    dokZmena(); __T.dok(); __T.dk('[data-dk="otepleni.pevne"]', '5'); __T.dk('[data-dk="otepleni.tmax"]', '55');
    const v = __T.v();
    return { novy, fa: fa.uid, a: a.uid, b: b.uid, rel: rel.uid, hl: hl.uid, relP: rel.p.prikon, suma: v.civky.suma, sumPv: v.sumPv, prirW: v.prirW, celkem: v.celkem, stav: v.stav,
      zap: dokForm().querySelector('[data-dk="otepleni.civkyAuto"]').checked, text: __T.text(), souc: __T.souc(), popis: document.getElementById('rot-pevne-popis').textContent };
  });
  check('nový rozvaděč má klíč civkyAuto: true a přepínač zapnutý', n.novy === '{"civkyAuto":true,"omezInA":true}' && n.zap, n.novy);
  check('relé 0 W převzalo z knihovny nulu', n.relP === 0, String(n.relP));
  check('cívky a kontrolky 2 × 3 + 0 + 0,8 = 6,8 W', blizko(n.suma, 6.8), String(n.suma));
  check('přirážka se z cívek nepočítá a celkem = Σ Pv + přirážka + pevné + cívky', blizko(n.prirW, n.sumPv * 0.5) && blizko(n.celkem, n.sumPv * 1.5 + 5 + 6.8), JSON.stringify(n));
  check('souhrnný řádek obsahuje „+ cívky a kontrolky 6,8 W ="', n.souc.includes('+ pevné ztráty 5 W + cívky a kontrolky 6,8 W ='), n.souc);
  check('vše vyplněné (0 W relé se nehlásí): žádné upozornění ani nápověda', !/chybí příkon|doplňte|Zapněte/.test(n.text) && /Cívky a kontrolky \(4\) — 6,8 W/.test(n.text), n.text);
  check('popisek pevných ztrát bez slova „cívky"', n.popis === 'Pevné ztráty (UPS, IT zařízení, elektroměr, …) W', n.popis);

  const up = await p.evaluate((U) => {
    __T.dk('[data-dk="otepleni.pevne"]', ''); const zap = document.getElementById('rot-prispiva').innerText;
    __T.dk('[data-dk="otepleni.civkyAuto"]', false);
    const o = { zap, vyp: document.getElementById('rot-prispiva').innerText, popis: document.getElementById('rot-pevne-popis').textContent, text: __T.text(), klic: 'civkyAuto' in (__T.d().otepleni || {}), civ: __T.v().civky, souc: __T.souc() };
    __T.dk('[data-dk="otepleni.civkyAuto"]', true); __T.dk('[data-dk="otepleni.pevne"]', '5'); return o;
  }, n);
  check('„Pevné ztráty jsou 0 W a … (cívky)" jen při vypnutém přepínači', !/Pevné ztráty jsou 0 W/.test(up.zap) && /Pevné ztráty jsou 0 W/.test(up.vyp));
  check('vypnuto: nápověda se součtem, popisek s „cívky", součet beze cívek, klíč se neukládá',
    /cívky \/ kontrolky s příkonem 6,8 W\. Zapněte/.test(up.text) && /cívky, elektroměr/.test(up.popis) && !up.civ && !/cívky a kontrolky/.test(up.souc) && !up.klic, JSON.stringify(up));

  // ── 3. chybějící příkon ───────────────────────────────────────────────
  const ch = await p.evaluate(U => { const x = __T.x(U.b); x.p.typ = 'NEZNAMY-1'; delete x.p.prikon; dokZmena(); rozvOteplObnovit();
    document.querySelector('#rot-civ details').open = true; const tr = [...document.querySelectorAll('.rot-civ-bez')];
    return { text: __T.text(), n: tr.length, tr: tr[0] && tr[0].innerText, barva: tr[0] && getComputedStyle(tr[0].cells[0]).backgroundColor, bezna: getComputedStyle(document.querySelector('.rot-civ-tab tr:nth-child(2) td')).backgroundColor, suma: __T.v().civky.suma }; }, n);
  check('stykač bez příkonu: „U 1 přístroje s cívkou chybí příkon", řádek „doplňte příkon cívky", relé 0 W ne',
    ch.text.includes('U 1 přístroje s cívkou chybí příkon') && ch.n === 1 && /doplňte příkon cívky/.test(ch.tr) && blizko(ch.suma, 3.8), JSON.stringify(ch));
  check('řádek bez příkonu je podbarvený', ch.barva !== ch.bezna, ch.barva);
  const ot = await p.evaluate(() => { __T.dk('[data-dk="otepleni.pevne"]', '6'); return document.querySelector('#rot-civ details').open; });
  check('psaní v oddílu rozbalený seznam nezavře', ot === true);

  const lom = await p.evaluate(() => { const b = document.getElementById('rot-civ'), s = b.style.width; b.style.width = '180px';
    const S = [...b.querySelectorAll('.rot-civ-tab td:nth-child(2) .rot-civ-slovo')], o = { n: S.length, zlom: S.filter(x => x.getClientRects().length > 1).map(x => x.textContent), t: S.map(x => x.textContent).join(' ') }; b.style.width = s; return o; });
  check('typ se v úzkém seznamu neláme na pomlčce, jen na mezerách', lom.n > 4 && !lom.zlom.length && /KX-25-40/.test(lom.t), JSON.stringify(lom));

  // ── 4. doplnění z knihovny ───────────────────────────────────────────
  const dop = await p.evaluate(async U => {
    const a = __T.x(U.a), b = __T.x(U.b), hl = __T.x(U.hl); a.p.prikon = 2.5; b.p.vyrobce = 'vyrobce a'; b.p.typ = 'KX 25-40'; hl.p.typ = 'LED-NENI'; delete hl.p.prikon; dokZmena(); rozvOteplObnovit();
    const x3 = dokKopie(b.p); const pred = JSON.stringify(__rz.rady);
    document.querySelector('[data-action="tdRotcDoplnit"]').click(); await new Promise(r => setTimeout(r, 100));
    const o = { a: a.p.prikon, b: b.p.prikon, hl: 'prikon' in hl.p, rel: __T.x(U.rel).p.prikon, toast: document.body.innerText.match(/Doplněno u[^\n]*/)[0], text: __T.text() };
    zpetPosledni(); o.zpet = JSON.stringify(__rz.rady) === pred;
    const kn = rozvKnihovnaVse(); o.dvoj = rotcZKnihovny({ vyrobce: 'Výrobce C', typ: 'D-20' }, kn); o.prazdny = rotcZKnihovny({ vyrobce: 'Výrobce B', typ: 'S-40' }, kn); o.bezTypu = rotcZKnihovny({ vyrobce: 'Výrobce A', typ: '' }, kn);
    return o;
  }, n).catch(e => ({ chyba: e.message }));
  check('„Doplnit příkon z knihovny" doplní jen prázdné, ruční 2,5 W ani 0 W relé nepřepíše', dop.a === 2.5 && dop.b === 3 && dop.rel === 0 && dop.hl === false, JSON.stringify(dop));
  check('hlášení „Doplněno u 1 přístroje, 1 se v knihovně nenašlo / nemá příkon."', dop.toast && dop.toast.startsWith('Doplněno u 1 přístroje, 1 se v knihovně nenašlo / nemá příkon.'), dop.toast);
  check('ZPĚT vrátí doplnění', dop.zpet === true);
  check('dvojí příkon u téhož typu, prázdný příkon a chybějící typ → nic', dop.dvoj === '' && dop.prazdny === '' && dop.bezTypu === '', JSON.stringify(dop));

  // ── 5. vlastnosti přístroje, kontrolka na dveřích ─────────────────────
  const vl = await p.evaluate(U => {
    rozvZalozkaNastavit('navrh'); rozvVybrat(U.a, false); const i = document.querySelector('#rz-vlastnosti [data-rp2="prikon"]'), o = { pop: i.closest('.f').querySelector('label').textContent, h: i.value };
    const pis = v => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
    pis('4,5'); o.p1 = __T.x(U.a).p.prikon; pis('abc'); o.p2 = __T.x(U.a).p.prikon; pis('0'); o.p3 = __T.x(U.a).p.prikon; pis(''); o.p4 = 'prikon' in __T.x(U.a).p; o.navic = 'prikon' in __T.x(U.a); pis('3'); o.zmena = dokNeulozeno();
    rozvVybrat(U.hl, false); o.hl = document.querySelector('#rz-vlastnosti [data-rp2="prikon"]').closest('.f').querySelector('label').textContent;
    rozvVybrat(U.fa, false); o.fa = !!document.querySelector('#rz-vlastnosti [data-rp2="prikon"]');
    const it = rozvKnihPolozka('test3'), s0 = __T.v().civky.suma, dv = rozvVnejsiPridat(it, { dvere: true }); o.dvere = __T.v().civky.suma - s0;
    dv.dvere = false; o.mimo = __T.v().civky.suma - s0; dv.dvere = true;
    const vi = document.querySelector('#rz-vlastnosti [data-vn="prikon"]'); vi.value = '1,8'; vi.dispatchEvent(new Event('input', { bubbles: true })); o.vn = dv.p.prikon;
    __T.dok(); document.querySelector('#rot-civ details').open = true;
    document.querySelector('.rot-civ-tab [data-uid="' + dv.uid + '"]').click(); o.vnVyb = __rz.vyberVn === dv.uid && __rz.zalozka !== 'dok';
    __T.dok(); document.querySelector('.rot-civ-tab [data-uid="' + U.a + '"]').click(); o.vyb = __rz.vyber === U.a; return o;
  }, n);
  check('vlastnosti stykače: „Příkon cívky přídržný (W)", ruční přepis, nesmysl nic, 0 platí, prázdné smaže',
    /^Příkon cívky přídržný \(W\)/.test(vl.pop) && vl.h === '2,5' && vl.p1 === 4.5 && vl.p2 === 4.5 && vl.p3 === 0 && vl.p4 === false && !vl.navic && vl.zmena, JSON.stringify(vl));
  check('kontrolka „Příkon (W)", jistič pole nemá', /^Příkon \(W\)/.test(vl.hl) && !vl.fa);
  check('kontrolka na dveřích se započítá (0,8 W), mimo rozvaděč ne; její příkon jde přepsat', blizko(vl.dvere, 0.8) && blizko(vl.mimo, 0) && vl.vn === 1.8, JSON.stringify(vl));
  check('klepnutí na označení v seznamu vybere přístroj (i na dveřích)', vl.vnVyb && vl.vyb);

  // ── 6. PDF ───────────────────────────────────────────────────────────
  const pdf = await p.evaluate(U => {
    const d = __T.d(), t = q => { const e = document.createElement('div'); e.innerHTML = rozvPdfOtepleni(q, rozvDokEff(q)).map(b => b.html).join(''); return e.textContent; };
    const a = t(d); delete d.vnejsi; d.otepleni.pevne = '5'; d.rady.forEach(r => r.prvky.forEach(x => { if (x.uid === U.hl) x.p.prikon = 0.8; if (x.uid === U.b) x.p.prikon = 3; }));
    const b = t(d); delete d.otepleni.civkyAuto; return { a, b, c: t(d) };
  }, n);
  check('PDF: řádek „Cívky a kontrolky 6,8 W" a souhrn „+ cívky a kontrolky 6,8 W ="', /Cívky a kontrolky6,8 W/.test(pdf.b) && /\+ pevné ztráty 5 W \+ cívky a kontrolky 6,8 W = /.test(pdf.b), pdf.b.slice(0, 900));
  check('PDF: předpoklad „trvale pod napětím", chybějící příkon jmenuje', /trvale pod napětím/.test(pdf.b) && !/příkon neuveden/.test(pdf.b) && /příkon neuveden: -KM2, -HL1/.test(pdf.a));
  check('PDF s vypnutým přepínačem o cívkách nic nepíše', !/[Cc]ívky a kontrolky|trvale pod napětím/.test(pdf.c));

  // ── 7. starý rozvaděč (uložený předchozí verzí) ───────────────────────
  const s = await otevri(STARA);
  const st = await s.evaluate(async () => {
    await dokNovy('rozv'); __T.dk('[data-dk="oznaceni"]', 'RS1'); __T.dk('[data-dk="privodIn"]', '32'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); __rz.skrin.penc = 40;
    const f = rozvVlozit('v-fa-1-B16', 0, 0), k = rozvVlozit('v-km-25-4', 0, 1), k2 = rozvVlozit('v-km-25-4', 1, 0); f.p.pv = 2; k.p.pv = 1; k2.p.pv = 1; k.p.prikon = 3;
    dokZmena(); __T.dok(); __T.dk('[data-dk="otepleni.pevne"]', '5'); __T.dk('[data-dk="otepleni.tmax"]', '55'); await dokUlozitRucne();
    const d = JSON.parse(JSON.stringify(DOK.dokumenty.find(x => x.uid === __dokOtevreny.uid)));
    if (d.data.otepleni) delete d.data.otepleni.civkyAuto;   // je-li na STARA_PORT už v9.171+, rozvaděč dostane podobu z doby před ní
    const v = rozvOteplVypocet(d.data); return { d: JSON.parse(JSON.stringify(d)), v: JSON.stringify(v), pdf: JSON.stringify(rozvPdfOtepleni(d.data, rozvDokEff(d.data))) };
  });
  const no = await p.evaluate(async (d) => {
    await dokUlozitZmeny(); DOK.dokumenty.push(JSON.parse(JSON.stringify(d))); await dokZapsat(); await dokOtevrit(d.uid);
    const v = rozvOteplVypocet(__dokOtevreny.data), o = { v: JSON.stringify(v), pdf: JSON.stringify(rozvPdfOtepleni(__dokOtevreny.data, rozvDokEff(__dokOtevreny.data))) };
    __T.dok(); o.text = __T.text(); o.zap = dokForm().querySelector('[data-dk="otepleni.civkyAuto"]').checked; o.neul = dokNeulozeno(); await dokUlozitRucne();
    o.ulozeno = JSON.stringify(DOK.dokumenty.find(x => x.uid === d.uid).data); o.cist = JSON.stringify(__T.d());
    __T.dk('[data-dk="otepleni.civkyAuto"]', true); o.zapV = __T.v().celkem; __T.dk('[data-dk="otepleni.civkyAuto"]', false); o.zpet = JSON.stringify(__T.d()); return o;
  }, st.d);
  check('starý rozvaděč: výsledek výpočtu beze změny', require('./bez-rpnc')(no.v) === require('./bez-rpnc')(st.v));
  check('starý rozvaděč: PDF oteplení beze změny', require('./bez-rpnc')(no.pdf) === require('./bez-rpnc')(st.pdf));
  check('starý rozvaděč: otevření a uložení nezmění ani bajt', no.ulozeno === JSON.stringify(st.d.data) && !no.neul, no.neul ? 'neuloženo' : '');
  check('starý rozvaděč: přepínač vypnutý a nápověda „s příkonem 3 W"', !no.zap && /cívky \/ kontrolky s příkonem 3 W\. Zapněte jejich započtení — a pokud jste je už zadali do Pevných ztrát, odečtěte je tam, ať nejsou dvakrát\./.test(no.text), no.text);
  check('zapnutí přičte 3 W, vypnutí vrátí data do původního stavu', blizko(no.zapV, JSON.parse(st.v).celkem + 3) && no.zpet === no.cist, String(no.zapV));

  // ── 8. nový PSC a zásuvková skříň, nový rozvaděč bez cívek ────────────
  const ost = await p.evaluate(async () => { const o = {}; for (const t of ['psc', 'zs']) o[t] = DOK_TYPY[t].novy().otepleni.civkyAuto;
    await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); rozvVlozit('v-fa-1-B16', 0, 0); __T.dok(); o.text = __T.text(); o.souc = __T.souc(); o.tip = rzsKontrola().some(x => /bez Pv/.test(x.t || x.text || '')); await dokUlozitZmeny(); return o; });
  check('nový PSC i zásuvková skříň mají přepínač zapnutý', ost.psc === true && ost.zs === true);
  check('rozvaděč bez cívek: žádný seznam ani řádek 0 W, tip „bez Pv" samotný klíč nevyvolá', ost.text === '' && !/cívky/.test(ost.souc) && !ost.tip, JSON.stringify(ost));

  check('bez chyb v konzoli', !p.__err.length && !s.__err.length, p.__err.concat(s.__err).join('; '));
  await br.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('❌ SELHALO: ' + e.stack); process.exit(1); });
