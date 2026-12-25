// Větrání skříně v oteplení (2026-12-07):
// 0) rozvaděč bez klíče otepleni.vetrani — výpočet, stránka PDF i data jako v předchozí verzi (STARA_PORT);
// 1) mřížky bez zatržení „Penc udává výrobce…" = výpočet nelze, pole „Oteplení ověřeno" + dokument,
//    propsání do prohlášení; se zatržením běžný výpočet a pole ověření se neukládají;
// 2) ventilátor: výpočet nelze (ověřit zkouškou / odvozením); tepelná bilance V = 3,1 × Q / ΔT jen jako
//    šedá pomůcka bez verdiktu (Penc přepočtené na dovolené ΔT, jen zmenšuje; bez ΔT k Penc / bez Penc
//    se neodečítá); „Oteplení ověřeno" jen zkouškou / odvozením; PDF bez přílohy výpočtu;
// 3) návrat na „bez větrání" klíče smaže.
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const blizko = (a, b) => Math.abs(a - b) < 1e-6;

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

  await p.evaluate(async () => {
    window.dk = (s, v) => { const e = dokForm().querySelector(s); if (e.type === 'checkbox') e.checked = v; else if (e.tagName === 'SELECT') e.value = v; else e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    window.cist = () => DOK_TYPY.rozv.cist(dokForm());
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); /* jako starý rozvaděč: omezení na InA (v9.175) vypnuté */ delete ((__dokOtevreny.data || {}).otepleni || {}).omezInA; dk('[data-dk="oznaceni"]', 'RO1'); dk('[data-dk="soustava"]', '1NPE ~230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-1x12-n'));
    const INC = window.__INC = [], V = (kid, o, pv) => { const ib = o.ib; delete o.ib; const x = Object.assign(rozvVlozit(kid, 0, __rz.rady[0].prvky.length), o); x.p.pv = pv; if (ib) INC.push([x.uid, ib]); return x; };   // 2026-12-18: Inc deklarované ručně (Ib už Inc neurčuje)
    V('v-qm-1-40', {}, 1.5); V('v-fa-1-B16', { faze: 'L1', ib: '12', vyvod: 'Zásuvky' }, 2.2); V('v-fa-1-B16', { faze: 'L1', ib: '14', vyvod: 'Kuchyň' }, 2.2);
    __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena(); await dokUlozitOtevreny();
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    dk('[data-dk="otepleni.pevne"]', '25'); dk('[data-dk="otepleni.penc"]', '18'); dk('[data-dk="otepleni.dt"]', '35');
    dk('[data-dk="otepleni.tmax"]', '55'); dk('[data-dk="otepleni.vodice125"]', true);
    window.__INC.forEach(([u, v]) => { const i = dokForm().querySelector('.rot-inc[data-uid="' + u + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); });
    dokZmena(); await dokUlozitOtevreny(); window.__uid = __dokOtevreny.uid;
  });
  await w(300);

  // ── 0. bez větrání = jako předchozí verze ─────────────────────────────
  const d0 = await p.evaluate(() => cist());
  const d020 = JSON.parse(JSON.stringify(d0)); d020.otepleni.dt = '20';   // v9.172: s ΔT 35 K se Penc přepočte (záměr), porovnání proto s ΔT 20 K
  const nove = await p.evaluate(d => { const v = rozvOteplVypocet(d); return { v: JSON.stringify(v, (k, x) => k === 'x' || k === 'vetrani' || k === 'nad08' ? undefined : x),
    pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(q => q.html || '').join(''), stav: v.stav, vet: v.vetrani, bil: !!v.bilance }; }, d020);
  check('bez klíče vetrani: „bez větrání", žádná bilance, výsledek podle Penc', nove.vet === 'bez' && !nove.bil && (nove.stav === 'nevyhovuje'), nove.stav);
  check('uložená data nemají žádný klíč větrání', !/vetrani|ventilator|prutok|termostat|pencVetrani|overeno/.test(JSON.stringify(d0.otepleni)), JSON.stringify(d0.otepleni));
  const ps = await ctx.newPage(); ps.on('dialog', d => d.accept());
  try {
    await ps.goto('http://127.0.0.1:' + STARA + '/index.html'); await w(1200);
    const stara = await ps.evaluate(d => { const v = rozvOteplVypocet(d); return { v: JSON.stringify(v, (k, x) => k === 'x' || k === 'vetrani' || k === 'nad08' ? undefined : x),
      pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(q => q.html || '').join('') }; }, d020);
    const BP = t => require('./bez-rpnc')(require('./bez-otepl-pi')(t));   // v9.166: zdroj Inc (záměr)
    check('výpočet beze změny proti předchozí verzi', BP(stara.v) === BP(nove.v), stara.v.length + ' / ' + nove.v.length);
    check('stránka PDF oteplení znak po znaku jako předchozí verze', BP(stara.pdf) === BP(nove.pdf), stara.pdf.length + ' / ' + nove.pdf.length);
  } catch (e) { check('předchozí verze na ' + STARA, false, e.message); }
  await ps.close();
  const ulozeno = await p.evaluate(async () => { await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid)); });
  await p.evaluate(async () => { if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); dokOtevrit(__uid); });
  await w(400);
  const znovu = await p.evaluate(async () => { rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === __uid)); });
  check('otevření a návštěva Dokumentů data nemění ani o bajt', ulozeno === znovu);

  // popisek pevných ztrát
  const pev = await p.evaluate(() => dokForm().querySelector('[data-dk="otepleni.pevne"]').closest('.f').textContent);
  check('pevné ztráty: UPS, IT zařízení… a „údaj výrobce nebo změřený příkon"', /UPS, IT zařízení/.test(pev) && /údaj výrobce nebo změřený příkon/.test(pev), pev);

  // ── 1. mřížky ─────────────────────────────────────────────────────────
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'mrizky'); await w(200);
  const m1 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()), f = dokForm();
    return { stav: v.stav, nel: v.nelzeVetrani, vys: f.querySelector('#rot-vysledek').textContent, ov: !f.querySelector('.rot-vet-ov').hidden,
      pol: !!f.querySelector('.rot-vet-ov [data-dk="otepleni.overeno"]') && !!f.querySelector('.rot-vet-ov [data-dk="otepleni.dokument"]'), pril: rozvOteplPriloha(cist(), v) }; });
  check('mřížky bez zatržení: výpočet nelze, text „neplatí – IEC TR 60890"', m1.stav === 'nelze' && m1.nel && /Penc uzavřené skříně pro skříň s otvory neplatí/.test(m1.vys), m1.vys);
  check('mřížky bez zatržení: pole „Oteplení ověřeno" a „Dokument…" vidět, příloha do PDF nejde', m1.ov && m1.pol && m1.pril === false, JSON.stringify(m1));
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.overeno"]', 'zkouska'); dk('.rot-vet-ov [data-dk="otepleni.dokument"]', 'Protokol PZ-7/2026'); });
  await w(200);
  const m2 = await p.evaluate(() => { const d = cist(); const B = rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join('');
    return { o: d.otepleni, pro: /oteplení ověřeno zkouškou \(Protokol PZ-7\/2026\)/.test(B), odkaz: /ověření oteplení výpočtem dle čl\. 10\.10\.4\.2/.test(B) }; });
  check('mřížky: uloží vetrani, overeno, dokument (pencVetrani ne)', m2.o.vetrani === 'mrizky' && m2.o.overeno === 'zkouska' && m2.o.dokument === 'Protokol PZ-7/2026' && !('pencVetrani' in m2.o), JSON.stringify(m2.o));
  check('prohlášení bod 7: „oteplení ověřeno zkouškou (Protokol PZ-7/2026)", bez odkazu na výpočet', m2.pro && !m2.odkaz);
  await p.check('[data-dk="otepleni.pencVetrani"]'); await w(200);
  const m3 = await p.evaluate(() => { const d = cist(), v = rozvOteplVypocet(d); return { o: d.otepleni, stav: v.stav, ov: dokForm().querySelector('.rot-vet-ov').hidden, pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(q => q.html || '').join('') }; });
  check('mřížky se zatržením: běžný výpočet dle 10.10.4.2, pole ověření schovaná a neuložená', m3.stav === 'nevyhovuje' && m3.ov && m3.o.pencVetrani === true && !('overeno' in m3.o) && !('dokument' in m3.o), JSON.stringify(m3.o));
  check('PDF: oddíl „Větrání skříně – přirozené – větrací mřížky; Penc udává výrobce…"', /Větrání skříně/.test(m3.pdf) && /větrací mřížky; Penc udává výrobce pro skříň s těmito větracími otvory/.test(m3.pdf));

  // ── 2. ventilátor (od 2026-12-07 druhé kolo: výpočet nelze, bilance jen pomůcka bez verdiktu) ──
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'ventilator'); await w(200);
  await p.evaluate(() => { dk('[data-dk="otepleni.ventilator"]', 'VF-120 s filtrem (vymyšlený)'); dk('[data-dk="otepleni.prutok"]', '20'); dk('[data-dk="otepleni.termostat"]', 'TS-1, sepnutí 35 °C'); });
  await w(200);
  const v1 = await p.evaluate(() => { const d = cist(), v = rozvOteplVypocet(d), f = dokForm(), pom = f.querySelector('#rot-vysledek .rot-pomucka');
    return { d: d.otepleni, celkem: v.celkem, b: v.pomucka, stav: v.stav, nv: v.nelzeVentilator, bil: 'bilance' in v, vys: f.querySelector('#rot-vysledek').innerHTML, vzorec: rotBilanceVzorec(v, v.pomucka),
      hlavni: f.querySelector('#rot-vysledek .rot-vys').textContent, hlTr: f.querySelector('#rot-vysledek .rot-vys').className,
      pom: pom ? pom.textContent : '', pomBarva: pom ? getComputedStyle(pom).color : '' }; });
  const pencBil = 18 * Math.pow(20 / 35, 1.24), Q = v1.celkem - pencBil, potreba = 3.1 * Q / 20;
  check('pomůcka: Penc přepočtené na dovolené ΔT: 18 × (20 / 35)^1,24', blizko(v1.b.pencBil, pencBil) && v1.b.pencPrepocet === true, v1.b.pencBil);
  check('pomůcka: Q = celkem − Penc_ΔT, V = 3,1 × Q / 20 K', blizko(v1.b.Q, Q) && blizko(v1.b.potreba, potreba), v1.b.Q + ' / ' + v1.b.potreba);
  check('vzorec ukazuje „Penc 18 W při 35 K → 9 W při 20 K (přepočet programu)"', v1.vzorec.replace(/\u00a0/g, ' ').indexOf('Penc 18 W při 35 K → 9 W při 20 K (přepočet programu)') !== -1, v1.vzorec);
  check('ventilátor: stav „nelze" s textem „S nuceným větráním nelze oteplení ověřit výpočtem – ověřte oteplovací zkouškou (čl. 10.10.2), případně odvozením od výrobce systému (čl. 10.10.3)."',
    v1.stav === 'nelze' && v1.nv === true && !v1.bil && v1.hlavni.indexOf('S nuceným větráním nelze oteplení ověřit výpočtem – ověřte oteplovací zkouškou (čl. 10.10.2), případně odvozením od výrobce systému (čl. 10.10.3).') === 0 && /rot-nelze/.test(v1.hlTr), v1.hlavni);
  check('bez verdiktu: žádné ✓ / ✗, „vyhovuje" ani „nevyhovuje", žádné rot-ok / rot-chyba', !/rot-ok|rot-chyba|✓|✗|vyhovuje/.test(v1.vys), v1.vys.slice(0, 200));
  check('pomůcka šedě „Pomůcka pro výběr ventilátoru (není ověření)" s potřebným průtokem', /^Pomůcka pro výběr ventilátoru \(není ověření\)/.test(v1.pom) && /Potřebný průtok ≈ .* m³\/h, zvolený ventilátor s filtrem 20 m³\/h/.test(v1.pom) && v1.pomBarva !== 'rgb(154, 29, 16)', v1.pom);
  check('poznámka „Inženýrská tepelná bilance … není metodou ověření dle ČSN EN 61439-1 čl. 10.10"', v1.vys.indexOf('Inženýrská tepelná bilance podle katalogů výrobců (nadmořská výška do 100 m), není metodou ověření dle ČSN EN 61439-1 čl. 10.10.') !== -1);
  check('uloží vetrani, ventilator, prutok, termostat', v1.d.vetrani === 'ventilator' && v1.d.ventilator && v1.d.prutok === '20' && v1.d.termostat && !('pencVetrani' in v1.d), JSON.stringify(v1.d));
  // malý průtok — pořád žádný verdikt
  await p.evaluate(() => dk('[data-dk="otepleni.prutok"]', '2')); await w(150);
  const v2 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()); return { stav: v.stav, t: dokForm().querySelector('#rot-vysledek').textContent }; });
  check('průtok 2 m³/h: pořád „nelze", pomůcka bez verdiktu (jen čísla)', v2.stav === 'nelze' && /zvolený ventilátor s filtrem 2 m³\/h/.test(v2.t) && !/vyhovuje/.test(v2.t), v2.t);
  // ΔT k Penc ≥ dovolené → bez přepočtu
  await p.evaluate(() => { dk('[data-dk="otepleni.prutok"]', '20'); dk('[data-dk="otepleni.dt"]', '15'); }); await w(150);
  const v3 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()); return { b: v.pomucka, vz: rotBilanceVzorec(v, v.pomucka) }; });
  check('ΔT k Penc 15 K, dovolené 20 K → Penc beze změny (jen zmenšuje)', v3.b.pencBil === 18 && !v3.b.pencPrepocet && v3.vz.indexOf('− Penc 18 W =') !== -1, v3.vz);
  // bez ΔT k Penc → Penc se neodečítá
  await p.evaluate(() => dk('[data-dk="otepleni.dt"]', '')); await w(150);
  const v4 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()); return { dt: v.dt, b: v.pomucka, celkem: v.celkem, stav: v.stav, vz: rotBilanceVzorec(v, v.pomucka) }; });
  check('bez ΔT k Penc: Penc do pomůcky nejde, Q = celé ztráty', v4.dt === '' && !v4.b.pencOdecten && blizko(v4.b.Q, v4.celkem) && v4.stav === 'nelze' && /ΔT, pro které výrobce udává Penc, nezadáno – Penc se neodečítá, na stranu bezpečnosti/.test(v4.vz), v4.vz);
  // bez Penc
  await p.evaluate(() => { dk('[data-dk="otepleni.dt"]', '35'); dk('[data-dk="otepleni.penc"]', ''); }); await w(150);
  const v5 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()); return { penc: v.penc, b: v.pomucka, celkem: v.celkem, stav: v.stav, info: !!dokForm().querySelector('.rot-penc-info') }; });
  check('bez Penc: pomůcka s celými ztrátami, stav „nelze", žádná informace podle Penc', v5.penc === '' && blizko(v5.b.Q, v5.celkem) && v5.stav === 'nelze' && !v5.info, JSON.stringify({ s: v5.stav, i: v5.info }));
  // bez průtoku
  await p.evaluate(() => { dk('[data-dk="otepleni.penc"]', '18'); dk('[data-dk="otepleni.prutok"]', ''); }); await w(150);
  const v6 = await p.evaluate(() => { const v = rozvOteplVypocet(cist()); return { stav: v.stav, t: dokForm().querySelector('#rot-vysledek').textContent }; });
  check('bez průtoku: „nelze" (ne „neúplné"), pomůcka jen s potřebným průtokem', v6.stav === 'nelze' && /Potřebný průtok ≈/.test(v6.t) && !/zvolený ventilátor/.test(v6.t) && !/Neúplné/.test(v6.t), v6.t);
  await p.evaluate(() => dk('[data-dk="otepleni.prutok"]', '20')); await w(150);
  // „Oteplení ověřeno" u ventilátoru: jen zkouškou / odvozením, volba „bilance" se nenabízí
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.overeno"]', ''); dk('.rot-vet-ov [data-dk="otepleni.dokument"]', ''); }); await w(150);
  const ov = await p.evaluate(() => { const f = dokForm(), d = cist(), B = rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join('');
    return { vid: !f.querySelector('.rot-vet-ov').hidden, bil: !!f.querySelector('.rot-vet-ov option[value="bilance"]'), volby: Array.from(f.querySelectorAll('.rot-vet-ov [data-dk="otepleni.overeno"] option')).map(o => o.value).join(','), pr: B }; });
  check('ventilátor: pole „Oteplení ověřeno" + „Dokument" vidět, volby jen zkouškou / odvozením (bilance zrušena)', ov.vid && !ov.bil && ov.volby === ',zkouska,odvozeni', ov.volby);
  check('ventilátor bez volby: prohlášení o oteplení nic nepíše', !/oteplení (ověřeno|posouzeno)|ověření oteplení/.test(ov.pr));
  // rozvaděč s dřív uloženou volbou „bilance": nabízí se jen jako zrušená, do prohlášení nic
  const ov2 = await p.evaluate(() => { const d = cist(); d.otepleni.overeno = 'bilance'; d.otepleni.dokument = 'Výpočet TB-3';
    const h = rozvOteplHtml(d); return { opt: /<option value="bilance" selected>posouzeno tepelnou bilancí – zrušená volba/.test(h), po: pscOteplOvereno(d), pr: rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join('') }; });
  check('starší volba „bilance": ukáže se jako zrušená (data se nemění), prohlášení o bilanci nic nepíše', ov2.opt && ov2.po === '' && !/tepelnou bilancí|oteplení ověřeno/.test(ov2.pr), ov2.po);
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.overeno"]', 'zkouska'); dk('.rot-vet-ov [data-dk="otepleni.dokument"]', 'Protokol OZ-1'); }); await w(150);
  const ov3 = await p.evaluate(() => { const d = cist(); return { o: d.otepleni, pr: rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join('') }; });
  check('volba zkouškou u ventilátoru: uloží se, prohlášení „oteplení ověřeno zkouškou (Protokol OZ-1)"', ov3.o.overeno === 'zkouska' && /oteplení ověřeno zkouškou \(Protokol OZ-1\)/.test(ov3.pr) && !/tepelnou bilancí/.test(ov3.pr), JSON.stringify(ov3.o));
  await p.evaluate(() => dk('.rot-vet-ov [data-dk="otepleni.overeno"]', 'odvozeni')); await w(150);
  const ov4 = await p.evaluate(() => { const d = cist(); return rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join(''); });
  check('volba odvozením: prohlášení „oteplení ověřeno odvozením od ověřeného referenčního návrhu výrobce systému"', /oteplení ověřeno odvozením od ověřeného referenčního návrhu výrobce systému \(Protokol OZ-1\)/.test(ov4));
  await p.evaluate(() => { dk('.rot-vet-ov [data-dk="otepleni.overeno"]', ''); dk('.rot-vet-ov [data-dk="otepleni.dokument"]', ''); }); await w(150);
  const pdf = await p.evaluate(() => { const d = cist(); return { pr: rozvPdfProhlaseni(d, rozvDokEff(d)).map(q => q.html || '').join(''), pril: rozvOteplPriloha(d), zatrh: rozvOteplZatrh(d), odkaz: rozvOteplOdkaz(d),
    vse: DOK_TYPY.rozv.pdf(d).map(q => q.html || q.cela || '').join('') }; });
  check('PDF: stránka „Ověření oteplení výpočtem" nejde, zaškrtávátko přílohy se nenabízí', pdf.pril === false && pdf.zatrh === '' && !/OVĚŘENÍ OTEPLENÍ VÝPOČTEM/.test(pdf.vse));
  check('prohlášení neodkazuje na výpočet dle 10.10.4.2, PDF bez verdiktu bilance', !pdf.odkaz && !/ověření oteplení výpočtem dle čl\. 10\.10\.4\.2/.test(pdf.pr) && !/Nucené větrání: průtok/.test(pdf.vse));

  // ── 3. zpět na bez větrání ───────────────────────────────────────────
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'bez'); await w(150);
  const z = await p.evaluate(() => cist().otepleni);
  check('„bez větrání": klíče větrání, ventilátoru i ověření zmizí', !/vetrani|ventilator|prutok|termostat|pencVetrani|overeno|dokument/.test(JSON.stringify(z)), JSON.stringify(z));

  // mřížky bez zatržení: volba „bilance" se nenabízí a neuloží
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'mrizky'); await w(150);
  await p.uncheck('[data-dk="otepleni.pencVetrani"]'); await w(150);
  const mb = await p.evaluate(() => ({ h: !dokForm().querySelector('.rot-vet-ov option[value="bilance"]'), v: !dokForm().querySelector('.rot-vet-ov').hidden }));
  check('mřížky bez zatržení: volba „posouzeno tepelnou bilancí" se nenabízí', mb.h && mb.v);
  await p.selectOption('[data-dk="otepleni.vetrani"]', 'bez'); await w(150);

  // ── 4. PSC ───────────────────────────────────────────────────────────
  const psc = await p.evaluate(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('psc'); rozvSkrinNastavit(rozvKnihPolozka('v-pole-600'));
    const g = pscGeo(__rz).rady, deska = g.find(q => q.deska).i, din = g.find(q => !q.deska).i;
    const qf = rozvVlozit('v-qf-3-250', deska, 0), fa = rozvVlozit('v-fa-3-C32', din, 0), fa2 = rozvVlozit('v-fa-1-B16', din, 1);
    rozvZmena('t', () => { qf.p.pv = 30; qf.p.pvCelkem = true; fa.p.pv = 3; fa2.p.pv = 2; __rz.skrin.pole[0].penc = 150; });
    const z = DOK_TYPY.rozv.cist(dokForm()); z.tech = { ina: '250' };
    const V = o => { const d = dokKopie(z); d.otepleni = Object.assign({ tmax: '55', prirazka: '30' }, o); return rozvOteplVypocet(d); };
    const vb = V({}), vf = V({ vetrani: 'ventilator', prutok: '20', dt: '35' }), vm0 = V({ vetrani: 'mrizky' }), vm1 = V({ vetrani: 'mrizky', pencVetrani: true });
    const d2 = dokKopie(z); d2.skrin.pole.push(dokKopie(d2.skrin.pole[0])); d2.otepleni = { tmax: '55', vetrani: 'ventilator', prutok: '20' }; const v2 = rozvOteplVypocet(d2);
    // UI: Dokumenty PSC s jedním polem mají volbu větrání
    rozvZalozkaNastavit('dok'); const od = document.querySelector('[data-oddil="otepleni"]'); if (od) od.open = true;
    const sel = !!dokForm().querySelector('[data-dk="otepleni.vetrani"]');
    return { vb: [vb.stav, vb.penc], vf: { stav: vf.stav, penc: vf.penc, pencBil: vf.pomucka && vf.pomucka.pencBil, Q: vf.pomucka && vf.pomucka.Q, celkem: vf.celkem, nv: vf.nelzeVentilator, info: vf.stavPenc },
      vm0: [vm0.stav, !!vm0.nelzeVetrani], vm1: [vm1.stav, vm1.stav === vb.stav, Math.abs(vm1.celkem - vb.celkem) < 1e-9], v2: [v2.stav, !!v2.pomucka, !!v2.nelzeVetrani], sel };
  });
  check('PSC jedno pole: ventilátor — „nelze", pomůcka s Penc 150 W z pole přepočteným na 20 K ((20/35)^1,24), bez verdiktu',
    psc.vf.penc === 150 && blizko(psc.vf.pencBil, 150 * Math.pow(20 / 35, 1.24)) && blizko(psc.vf.Q, Math.max(0, psc.vf.celkem - 150 * Math.pow(20 / 35, 1.24))) && psc.vf.stav === 'nelze' && psc.vf.nv === true && psc.vf.info === undefined, JSON.stringify(psc.vf));
  check('PSC jedno pole: mřížky bez zatržení = nelze (mřížky), se zatržením výpočet jako bez větrání', psc.vm0[0] === 'nelze' && psc.vm0[1] && psc.vm1[1] && psc.vm1[2] && psc.vb[1] === 150, JSON.stringify(psc));
  check('PSC se 2 poli + ventilátor: pořád „nelze", žádná pomůcka', psc.v2[0] === 'nelze' && !psc.v2[1] && !psc.v2[2], JSON.stringify(psc.v2));
  check('PSC jedno pole: v Dokumentech je volba „Větrání skříně"', psc.sel);

  // ── 5. zásuvková skříň ───────────────────────────────────────────────
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  const zs0 = await p.evaluate(async () => { await __zs(); const u = __dokOtevreny.uid; await dokNacist(); const pred = JSON.stringify(DOK.dokumenty.find(x => x.uid === u));
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 300)); rozvZalozkaNastavit('dok'); const od = document.querySelector('[data-oddil="otepleni"]'); if (od) od.open = true;
    await dokNacist(); const po = JSON.stringify(DOK.dokumenty.find(x => x.uid === u));
    const d = cist(); if (d.otepleni) delete d.otepleni.omezInA;   // porovnává se starý rozvaděč (v9.175)
    return { u, pred, po, d, sel: !!dokForm().querySelector('[data-dk="otepleni.vetrani"]') }; });
  check('ZS bez větrání: otevření a Dokumenty data nemění, žádný klíč větrání', zs0.pred === zs0.po && !/vetrani/.test(zs0.po) && zs0.sel);
  const zsNove = await p.evaluate(d => ({ v: JSON.stringify(rozvOteplVypocet(d), (k, x) => k === 'x' || k === 'vetrani' || k === 'nad08' ? undefined : x), pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(q => q.html || '').join('') }), zs0.d);
  const ps2 = await ctx.newPage(); ps2.on('dialog', d => d.accept());
  try {
    await ps2.goto('http://127.0.0.1:' + STARA + '/index.html'); await w(1200);
    const zsSt = await ps2.evaluate(d => ({ v: JSON.stringify(rozvOteplVypocet(d), (k, x) => k === 'x' || k === 'vetrani' || k === 'nad08' ? undefined : x), pdf: rozvPdfOtepleni(d, rozvDokEff(d)).map(q => q.html || '').join('') }), zs0.d);
    check('ZS bez větrání: výpočet i stránka PDF oteplení jako předchozí verze', [['v'], ['pdf']].every(([k]) => require('./bez-rpnc')(require('./bez-otepl-pi')(zsSt[k])) === require('./bez-rpnc')(require('./bez-otepl-pi')(zsNove[k]))), zsSt.v.length + ' / ' + zsNove.v.length);
  } catch (e) { check('ZS: předchozí verze na ' + STARA, false, e.message); }
  await ps2.close();
  const zsv = await p.evaluate(() => { __rz.rady.forEach(r => r.prvky.forEach(x => { x.p.pv = 2; })); dokZmena();
    const d = cist(); d.otepleni = Object.assign({}, d.otepleni, { tmax: '55', vetrani: 'ventilator', prutok: '30', ventilator: 'VF-1' }); const v = rozvOteplVypocet(d);
    return { stav: v.stav, ch: v.chybi, penc: v.penc, Q: v.pomucka && v.pomucka.Q, celkem: v.celkem, pr: v.pomucka && v.pomucka.potreba }; });
  check('ZS ventilátor: „nelze", pomůcka s celými ztrátami (skříň bez Penc), bez verdiktu', zsv.penc === '' && blizko(zsv.Q, zsv.celkem) && zsv.stav === 'nelze' && blizko(zsv.pr, 3.1 * zsv.celkem / 20), JSON.stringify(zsv));

  check('bez chyb na stránce', !err.length, err.join(' | '));
  await b.close();
  res.forEach(r => console.log(r));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
