// Navázat a Kopírovat (v9.183): výsledky, závěr a naměřené hodnoty musí být jako v nově založené zprávě.
// Test vyplní KAŽDÉ pole zprávy hodnotou jinou než výchozí (co nevyplní, je chyba) a výsledek porovná s novou zprávou.
// Co z původní zprávy smí zůstat, je v PRENESE. Pole navíc = chyba: u nového pole je potřeba rozhodnout, kam patří.
// Vše vymyšlené. Výpis všech přenesených polí: VYPIS=1.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 1500)));
const HLASKA = 'Naměřené hodnoty jsou prázdné, výsledky a závěr jsou jako v nové zprávě. Doplňte nové.';

// ── Co se smí přenést (cesta v datech, [] = kterýkoli řádek) ──
const SPOLECNE = `typ podtyp vytisk druh misto adresa normy provozovatel provozovatel_ico objednatel objednatel_ico firma_zmena2 firma_opravneni2
 napetova_soustava trida zdroj ochrana ochrana_vybrane[] predano_misto vyhotoveni rozdelovnik prilohy predmet_je predmet_neni popis zemnič lhuta
 nadpis_vlastni nadpis_doplnek podnadpis_vlastni tisk.pozadiTisku tisk.mistoTucne odberatel_id
 ochrana_checks[] napetova_checks[] normy_checks[] dokumentace[].cislo dokumentace[].datum dokumentace[].nazev
 rozvStrom.zapnuto rozvStrom.sbaleno rozvadec rozvadec_umisteni`.split(/\s+/);
// od v9.184: body prohlídky (prohlidka_checks) začínají prázdné, přepínač do PDF přejde jen přes Navázat
const NAVAZAT = ['pritomen2', 'prebira', 'prohlidka_pdf', 'nabijeci_stanice[].vc', 'tisk.nst.st[].vc'];   // jen Navázat; kopie je jiný objekt
const RADEK = 'rowtype c n typ ch a idn isc faze kabel popis hodnota napajiNazev[] napaji[] nstUid'.split(' ');
const ROZV = ['uid', 'nazev', 'umisteni', 'privod', 'hlavniJistic', 'auto_cislovani', 'faze[].faze'].map(k => 'rozvadece[].' + k)
  .concat(RADEK.map(k => 'rozvadece[].mereni[].' + k), RADEK.map(k => 'mereni[].' + k));
const STANICE = 'uid ozn um vyr kw ip kde pristup druh prip pripJine imax reseni rTyp rIdn dcRcd dcTyp dcIdn dok pozn rozv obvod obvRozv obvC obvN'.split(' ');
const PRENESE = {
  elektro: SPOLECNE.concat(ROZV, STANICE.map(k => 'nabijeci_stanice[].' + k), STANICE.map(k => 'tisk.nst.st[].' + k), ['tisk.nst.normy[]', 'tisk.nst.ns[]']),
  lps: SPOLECNE.concat(ROZV, ['typ_objektu', 'strecha_zarizeni', 'trida', 'material_strechy', 'zemneni_typ', 'zemina', 'stav_zeminy', 'lpz', 'potencial', 'spd', 'prohlidka_norma',
    'rozsah_vnejsi', 'rozsah_vnitrni', 'mereni[].svorka', 'jim.mat', 'svody.pocet', 'svody.mat', 'svody.provedeni', 'svody.svorky',
    ...'mrizova.oko tyce.ks tyce.vyskaOd tyce.vyskaDo nahodne.text jine.text'.split(' ').map(k => 'jim.prvky.' + k),
    ...'tycovy.ks tycovy.delka tycovy.mat pasovy.delka pasovy.mat deskovy.ks deskovy.rozmer deskovy.mat nahodny.text jine.text'.split(' ').map(k => 'zem.druhy.' + k)].map(k => 'lps.' + k)),
  stroje: SPOLECNE.concat(ROZV, ['stroje.rozsah', 'stroje.spolu'], ('nazev typ vyrobce vyrobni_cislo rok_vyroby ev_cislo prikon proud napeti jisteni_typ jisteni_proud predjisteni_typ predjisteni_proud ridici_napeti napajeno_z privodni_kabel ' +
    'umisteni vnejsi_vlivy kryti trida_ochrany ochrana poznamka mereni[].rowtype mereni[].text mereni[].jednotka mereni[].napoveda mereni[].popis kontroly[].rowtype kontroly[].text').split(' ').map(k => 'stroje.seznam[].' + k)),
  spotrebice: SPOLECNE.concat(ROZV, ['spotrebice.lhuta', 'spotrebice.druh'], 'nazev oznaceni vyrobce rok vyrcislo trida skupina un in pn sestava delka metoda'.split(' ').map(k => 'spotrebice.seznam[].' + k))
};
// Co vyplnit nejde nebo jen jednou hodnotou: druhy řádků, označení fází, zvolená norma LPS
const NEVYPLNITELNE = /^(typ|podtyp|timestamp|rozvStrom\.zapnuto|lps\.prohlidka_norma|stroje\.spolu|(rozvadece\[\]\.)?mereni\[\]\.(rowtype|rcdGroup)|rozvadece\[\]\.faze\[\]\.faze)$/;
// Program je nastavuje sám při Navázat i Kopírovat
const NOVE = ['ev_cislo', 'zahajeni', 'ukonceni', 'vypracovani', 'predano_datum', 'predchozi', 'timestamp',
  'lps.mereni[].cislo', 'rozvadece[].mereni[].rcdGroup', 'mereni[].rcdGroup', 'tisk.nst.z', 'tisk.nst.c', 'tisk.nst.d', 'tisk.nst.m'];   // pořadová čísla a vnitřní označení

// Vyplnění všech polí ve stránce. Vrací data zprávy.
const VYPLN = async ([typ, pt, v]) => {
  const cekej = t => new Promise(r => setTimeout(r, t));
  aktPodtyp = pt; novaZprava(typ); showScreen('form'); await cekej(50);
  if (typ === 'elektro') {
    document.querySelector('[data-action="addRcdRow"]').click();
    document.querySelector('[data-action="addInfoRow"]').click(); addRozvadec();
    if (!document.querySelector('.nst-karta')) nstPridat(); if (pt === 'nabijeni') nstPridat();
    // zapojení: druhý rozváděč napájí první řádek prvního
    const k = document.querySelectorAll('#rozvadece-container [data-rozvadec-id]');
    napajiZapsat(k[0].querySelector('tbody tr'), [k[1].dataset.rozvUid], ['Rozváděč, který ještě není']);
  }
  if (typ === 'lps') { const n = document.getElementById('lps_prohlidka_norma'); n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); }
  if (typ === 'stroje') addStroj();
  if (typ === 'spotrebice') { addSpotrebic(); addSpotrebicPrivod(); }
  addZavada(); await cekej(30);
  let i = 0;
  const pevne = ['lps_prohlidka_norma', 'f_odberatel_select'];
  document.querySelectorAll('#screen-form input, #screen-form textarea, #screen-form select').forEach(e => {
    if (pevne.includes(e.id) || e.type === 'file' || e.type === 'hidden' || e.classList.contains('rozv-napajen-z') || e.closest('.rozv-napajen')) return;
    if (typ !== 'lps' && e.closest('[id^="tab-lps"]') || typ !== 'spotrebice' && (e.closest('#spotrebice-list') || /^f_sp_/.test(e.id))) return;   // skrytý blok jiného typu zprávy
    i++;
    if (e.type === 'checkbox' || e.type === 'radio') e.checked = !e.checked;
    else if (e.tagName === 'SELECT') { const o = Array.from(e.options).filter(x => x.value && !x.selected && !x.disabled); if (o.length) e.value = o[o.length - 1].value; }
    else if (e.type === 'date') e.value = '2021-0' + (1 + i % 9) + '-1' + (i % 10);
    else if (!e.readOnly) e.value = 'q' + i;
  });
  document.querySelectorAll('#rozvadece-container tr select').forEach(e => e.dispatchEvent(new Event('change', { bubbles: true })));   // typ chrániče přestaví podřádky
  document.querySelectorAll('#rozvadece-container tr input').forEach(e => { if (!e.readOnly && !e.value) e.value = 'q' + (++i); });
  document.getElementById('f_druh').value = 'Mimořádná';
  window.__aktualniOdberatelId = 'odb1'; __rozvStrom.sbaleno = true;
  document.querySelectorAll('[data-rozvadec-id]').forEach(k => { k.dataset.autoCislovani = '0'; });
  Object.assign(window.__tiskZpravy, { pozadiTisku: '#fdf6e8', mistoTucne: false });
  const g = document.querySelector('.zavada-fotky'); addZavadaThumb(g, 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=');
  document.getElementById('f_lhuta').value = '5 let (ČSN 33 1500 čl. 3.9)';
  const D = getData(); if (!saveToArchiv()) throw new Error('neuloženo');
  return { D: JSON.parse(JSON.stringify(D)), uid: window.__openZpravaUid, z: JSON.stringify(archiv.find(x => x.uid === window.__openZpravaUid).data) };
};
const NOVA = async ([typ, pt, v]) => {
  aktPodtyp = pt; novaZprava(typ);
  if (typ === 'lps') { const n = document.getElementById('lps_prohlidka_norma'); n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); }
  return JSON.parse(JSON.stringify(getData()));
};

// Listy dat: cesta s [] → všechny hodnoty; prázdné pole ani objekt list nemá
function listy(o, c, out) {
  out = out || {}; c = c || '';
  if (Array.isArray(o)) o.forEach(x => listy(x, c + '[]', out));
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => listy(o[k], c ? c + '.' + k : k, out));
  else if (o !== undefined) (out[c] = out[c] || []).push(o);
  return out;
}
const smi = (seznam, c) => seznam.includes(c);
const prazdne = a => a.every(x => x === '' || x === null);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Která pole se v Z (Navázat / Kopírovat) liší od nové zprávy, a přitom se přenést nesmějí; a která se přenést měla a nejsou
function porovnej(Z, N, P, seznam) {
  const z = listy(Z), n = listy(N), p = listy(P), navic = [], chybi = [], prenesene = [];
  Object.keys(z).forEach(c => {
    if (NOVE.includes(c) || c.startsWith('lps.') && Z.typ !== 'lps' || c.startsWith('spotrebice.') && Z.typ !== 'spotrebice') return;   // skrytý blok jiného typu
    if (c === 'pristi' && Z.typ === 'spotrebice') return;   // počítá se z lhůty, zvlášť níž
    if (smi(seznam, c)) { if (p[c] && eq(z[c], p[c])) prenesene.push(c); return; }
    // jako nová: každá hodnota je prázdná, nebo taková, jakou má v témže poli nová zpráva
    const vz = n[c] || []; if (!z[c].every(x => x === '' || x === null || vz.some(y => y === x))) navic.push([c, z[c].slice(0, 3)]);
  });
  Object.keys(p).forEach(c => { if (!NOVE.includes(c) && smi(seznam, c) && !eq(z[c], p[c])) chybi.push([c, (p[c] || []).slice(0, 3), (z[c] || []).slice(0, 3)]); });
  return { navic, chybi, prenesene };
}

(async () => {
  const b = await chromium.launch(), chyby = [];
  const pripady = [['elektro', 'dum'], ['elektro', 'byt'], ['elektro', 'prumysl'], ['elektro', 'spolecne'], ['elektro', 'nabijeni'], ['lps', 'dum', '62305'], ['lps', 'dum', '1390'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']];
  const c = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const p = await c.newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} window.confirm = () => true;
    window.__toasty = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('toast')) __toasty.push(n.textContent); }))).observe(document, { childList: true, subtree: true }); });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await p.evaluate(() => __ulzStart);
  await p.evaluate(() => {
    STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26', ico: '12345678', mesto: 'Kyjov' }; STORE.pristroje = [{ nazev: 'Přístroj z profilu', vyrCislo: '1', kalibrace: '2', platnost: '2027-01-01' }];
    odberatele.push({ id: 'odb1', nazev: 'Odběratel vymyšlený' });
    const t = { posudek: 'Můj posudek pro tento typ', nadpis: 'Můj nadpis' }; STORE.tisk = { textyTyp: { elektro: t, lps: t, stroje: t, spotrebice: t } };
  });
  for (const x of pripady) {
    const jm = x.filter((y, i) => i === 0 || y !== x[0]).join(' ');
    try {
      const N = await p.evaluate(NOVA, x), S = await p.evaluate(VYPLN, x);
      // 1) opravdu je vyplněné všechno
      const n = listy(N), d = listy(S.D), seznam = PRENESE[x[0]];
      const nevypl = Object.keys(d).filter(c => !NEVYPLNITELNE.test(c) && !(c.startsWith('lps.') && x[0] !== 'lps') && !(c.startsWith('spotrebice.') && x[0] !== 'spotrebice') && (prazdne(d[c]) || (n[c] && eq(d[c], n[c]))));
      ok(jm + ': vyplněná jsou všechna pole zprávy', !nevypl.length, nevypl);
      for (const co of ['Navázat', 'Kopírovat']) {
        const Z = await p.evaluate(async ([co, uid]) => {
          __toasty.length = 0; const i = archiv.findIndex(z => z.uid === uid);
          if (co === 'Navázat') navazatZpravu(i); else formArchivKopirovat(uid, i);
          await new Promise(r => setTimeout(r, 0)); const e = archiv.find(z => z.uid === window.__openZpravaUid);
          return { D: JSON.parse(JSON.stringify(getData())), A: JSON.parse(JSON.stringify(e.data)), uid: e.uid, t: __toasty.slice(), puv: JSON.stringify(archiv.find(z => z.uid === uid).data) };
        }, [co, S.uid]);
        const r = porovnej(Z.D, N, S.D, seznam.concat(co === 'Navázat' ? NAVAZAT : []));
        ok(jm + ' – ' + co + ': co se přenést nesmí, je jako v nové zprávě', !r.navic.length, r.navic);
        ok(jm + ' – ' + co + ': co se přenést má, zůstalo', !r.chybi.length, r.chybi);
        ok(jm + ' – ' + co + ': totéž je uložené v archivu, původní zpráva beze změny', Z.uid !== S.uid && Z.puv === S.z && !porovnej(Z.A, N, S.D, seznam.concat(NAVAZAT)).navic.length);
        if (x[0] === 'spotrebice') ok(jm + ' – ' + co + ': termín příští revize se spočítal z lhůty jako v nové zprávě', Z.D.pristi === await p.evaluate(l => dtmPlus(dtmDnes(), +l), S.D.spotrebice.lhuta) && Z.D.pristi !== S.D.pristi, Z.D.pristi);
        ok(jm + ' – ' + co + ': hláška', Z.t.some(t => t.includes(HLASKA)), Z.t);
        if (process.env.VYPIS && co === 'Navázat') console.log(jm, 'přenáší', r.prenesene.join(' '));
      }
    } catch (e) { ok(jm + ': oddíl doběhl', false, e.message); }
  }
  // ── Doporučená lhůta: zůstane, jen když v ní není datum ani rok (čísla předpisů a norem se nepočítají) ──
  try {
    const L = [['5 let', 1], ['4 roky (dle NV č. 190/2022 Sb. §10 písm. n), ČSN 33 1500 č. 3.9)', 1], ['2 roky (dle NV č. 378/2001 Sb. a ČSN EN 60204-1 ed.3)', 1], ['5 let dle ČSN 33 2000-6 ed.2', 1], ['1x za 24 měsíců', 1],
      ['podle návodu výrobce nebo řádu provozovatele; NV č. 190/2022 Sb. § 10 písm. n)', 1], ['podle zákona č. 250/2021 Sb., 5 let', 1], ['', 1],
      ['5 let — do 01/2031 (dle NV č. 190/2022 Sb. §10 písm. n), ČSN 33 1500 č. 3.9)', 0], ['dle řádu provozovatele do konce roku 2030', 0], ['do 15. 3. 2030', 0], ['do 15. března', 0], ['5 let, do 3/31', 0], ['5 let dle ČSN 33 1500, do roku 2031', 0]];
    const r = await p.evaluate(async L => { const o = [];
      for (const [t] of L) { aktPodtyp = 'dum'; novaZprava('elektro'); f_ev_cislo.value = 'LH-' + o.length; f_misto.value = 'M'; f_lhuta.value = t; saveToArchiv(); navazatZpravu(archiv.findIndex(z => z.uid === window.__openZpravaUid)); await new Promise(r => setTimeout(r, 0)); o.push([gv('f_lhuta'), document.getElementById('lhuta-info').textContent]); }
      return o; }, L);
    L.forEach(([t, z], i) => ok('lhůta „' + t + '“ ' + (z ? 'zůstane' : 'se vyprázdní'), eq(r[i], z ? [t, t] : ['', '']), r[i]));
  } catch (e) { ok('lhůta: oddíl doběhl', false, e.message); }

  // ── Starší LPS zpráva (do v9.156) by prohlídku předvyplnila „Odpovídá“ ──
  try {
    const r = await p.evaluate(async () => {
      aktPodtyp = 'dum'; novaZprava('lps'); f_ev_cislo.value = 'LPS-STARA'; f_misto.value = 'M'; const n = getData().lps; const D = JSON.parse(JSON.stringify(getData()));
      delete D.lps.jim; delete D.lps.svody; delete D.lps.zem; Object.assign(D.lps, { jimaci: 'kombinace', mrizka: '10x10m', vyska_jimace: '3', trida: 'II', zemneni_typ: 'Typ A', prohlidkaChecks: n.prohlidkaChecks.map(s => s.map(() => 'Neodpovídá')) });
      const uid = genZpravaUid(); archiv.unshift({ uid, typ: 'lps', ev_cislo: 'LPS-STARA', misto: 'M', data: D, timestamp: D.timestamp }); const pred = JSON.stringify(D);
      navazatZpravu(0); await new Promise(r => setTimeout(r, 0)); const Z = getData().lps;
      return { proh: JSON.stringify(Z.prohlidkaChecks) === JSON.stringify(n.prohlidkaChecks), jim: Z.jim, stare: Z.jimaci, trida: Z.trida, typ: Z.zemneni_typ, puv: JSON.stringify(archiv.find(z => z.uid === uid).data) === pred };
    });
    ok('starší LPS: prohlídka jako v nové zprávě, údaje zůstanou, původní beze změny', r.proh && r.puv && r.trida === 'II' && r.typ === 'Typ A' && r.jim && r.jim.prvky.mrizova && r.jim.prvky.tyce && r.jim.prvky.tyce.vyskaOd === '3', r);
  } catch (e) { ok('starší LPS: oddíl doběhl', false, e.message); }
  ok('bez chyb stránky', !chyby.length, chyby.slice(0, 3));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('CRASH:', e.message); process.exit(2); });
