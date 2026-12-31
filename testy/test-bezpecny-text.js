// Text ze souboru se nesmí v programu spustit ani načíst (v9.185): zpráva každého typu i dokument, kde je v KAŽDÉM
// textovém údaji <img onerror>, <svg onload> a <script>, se otevře, projde všemi záložkami, seznamy a PDF. Vše vymyšlené.
// `JEN=elektro` pustí jen jednu část, `PORT=8902` předchozí verzi.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, JEN = process.env.JEN || '';
const res = [], ok = (n, x, d) => { const t = (x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 1500)); res.push(t); };
const w = ms => new Promise(r => setTimeout(r, ms));

const stranka = async (b) => {
  const p = await (await b.newContext({ viewport: { width: 1400, height: 950 } })).newPage(); p.setDefaultTimeout(60000);
  p.chyby = []; p.on('pageerror', e => p.chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => {
    try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
    window.__zasah = {}; window.X = c => { __zasah[c] = (__zasah[c] || 0) + 1; };
    // Tisková okna: zapsané HTML se vykreslí do rámečku téže stránky, aby se spustilo totéž co v okně
    window.open = () => { let h = ''; return { document: { write: t => { h += t; }, close: () => { const f = document.createElement('iframe'); f.srcdoc = '<script>window.X=c=>parent.X("okno "+c)<\/script>' + h; document.body.appendChild(f); }, open: () => {} }, location: {}, print() {}, close() {}, focus() {}, addEventListener() {}, set onload(f) {} }; };
    // Každý textový údaj dostane značky s cestou, podle které se pozná, odkud se spustily
    window.otravit = (o, nech, cesta) => {
      if (typeof o === 'string') { const c = cesta.replace(/[^\w.À-ž]/g, ''); return o + '\'"><img src=x onerror=X(\'' + c + '\')><svg onload=X(\'' + c + '\')></svg><script>X(\'' + c + '\')<\/script>'; }
      if (/^\.rozvadece\.\d+\.faze$/.test(cesta)) return o;   // klíč fáze = kód, podle kterého se hledá pole
      if (Array.isArray(o)) return o.map((x, i) => otravit(x, nech, cesta + '.' + i));
      if (o && typeof o === 'object') { const v = {}; Object.keys(o).forEach(k => { v[k] = nech.indexOf(k) !== -1 ? o[k] : otravit(o[k], nech, cesta + '.' + k); }); return v; }
      return o;
    };
  });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html'); await p.evaluate(() => window.__ulzStart);
  await p.evaluate(() => { STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26' }; });
  return p;
};
const zasahy = p => p.evaluate(() => { const z = Object.keys(__zasah); window.__zasah = {}; return z; });
const klid = p => p.evaluate(() => new Promise(r => setTimeout(r, 250)));

(async () => {
  const b = await chromium.launch();
  let p = await stranka(b);
  await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<img src=x onerror="X(\'zkouska\')">'; document.body.appendChild(d); }); await klid(p);
  ok('značka se ve stránce opravdu spustí (jinak by test nic nehlídal)', (await zasahy(p)).join() === 'zkouska');

  for (const [t, pt] of [['elektro', 'nabijeni'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']]) {
    if (JEN && JEN !== t) continue;
    p = await stranka(b);
    // Zpráva s vyplněnými všemi poli
    await p.evaluate(([t, pt]) => {
      aktPodtyp = pt; novaZprava(t); showScreen('form');
      const zk = f => { try { f(); } catch (e) {} };
      if (t === 'elektro') { zk(() => addRcdRow()); zk(() => addRozvadec()); zk(() => document.querySelector('[data-action="addInfoRow"]').click()); zk(() => nstPridat()); }
      if (t === 'lps') zk(() => addLpsMereni());
      if (t === 'stroje') { document.getElementById('f_stroje_rozsah').value = 'soubor'; zk(() => addStroj({})); }
      zk(() => addDokumentace()); zk(() => zavadaVlozit({ kod: 'C1', popis: 'Závada', dalsi: 'dál', norma: 'ČSN', fotky: ['data:image/png;base64,iVBORw0KGgo='] }));
      document.querySelectorAll('#screen-form input, #screen-form textarea').forEach(e => { if (/^(text|textarea|tel|email)$/.test(e.type) && !e.readOnly && !e.value) e.value = 'A'; });
      document.querySelectorAll('#screen-form input[type="date"]').forEach(e => { e.value = '2026-05-05'; });
      document.getElementById('f_druh').value = 'Mimořádná';
    }, [t, pt]);
    const D = await p.evaluate(() => { const D = getData(); D.ev_cislo = 'ZK-1'; return D; });
    for (const nech of [['typ', 'podtyp', 'rowtype', 'prohlidka_norma', 'rozsah'], ['typ', 'podtyp', 'rowtype', 'uid', 'napaji', 'zahajeni', 'ukonceni', 'pristi', 'prohlidka_norma', 'rozsah', 'nstUid', 'obvod', 'druh', 'zkousky', 'metoda']]) {
      const jm = t + (nech.length > 6 ? ' (platná data a vazby)' : ' (úplně všechny údaje)');
      await p.evaluate(([D, nech]) => { window.__D = otravit(D, nech, ''); archiv.length = 0; novaZprava('elektro'); zpracovatZpravuData(__D); }, [D, nech]); await klid(p);
      { const z = await zasahy(p); ok(jm + ': otevření ze souboru', !z.length, z); }
      const kroky = {
        'všechny záložky': () => { showScreen('form'); aktivniTabBar().querySelectorAll('.tab-btn').forEach(x => switchTab(x.dataset.tab, x)); },
        'archiv, naposledy otevřené a postranní archiv': () => { showScreen('home'); archiv[0].pinned = true; renderArchiv(); try { formArchivPrepnout(); } catch (e) {} },
        'kontrola před PDF': () => { showScreen('form'); kzVykreslit(kontrolaZpravy()); document.getElementById('modal-pdf-options').classList.add('open'); closePdfOptions(); },
        'PDF': () => { if (aktTyp === 'spotrebice') spotrebiceNahled(); else generujPDF(); },
        'dokončená zpráva, navázat a závady z minulé revize': () => { otevritZpravu(0); navazatZpravu(0); aktivniTabBar().querySelectorAll('.tab-btn').forEach(x => switchTab(x.dataset.tab, x)); zmrObnovit(); },
        'plán revizí': () => { otevritPlan(); },
      };
      if (t === 'spotrebice') kroky['protokoly po jednom'] = () => { otevritZpravu(archiv.length - 1); spotrebiceNahled(); spotrVsechnyNahled(); };
      if (t !== 'spotrebice') kroky['protokol o odstranění závad'] = () => { STORE.zodNast = { zap: true, paticka: 'x' }; renderArchiv(); const i = archiv.length - 1; zodZalozit(i); zodOtevrit(archiv[i].uid); document.querySelectorAll('#screen-zod input[type="text"], #screen-zod textarea').forEach(e => { e.value = 'x'; }); zodPdfVykreslit(); };
      if (t === 'elektro' || t === 'stroje') kroky['měřicí list a tisk měření'] = () => { otevritZpravu(archiv.length - 1); terenOtevrit(); terenVytvorit(); };
      if (t === 'elektro') kroky['tisk měření, schéma rozváděčů, zakreslení do rozvaděče'] = () => { try { tiskMereni(); } catch (e) {} try { stromTisk(); } catch (e) {} };
      for (const k of Object.keys(kroky)) {
        const ch = await p.evaluate(f => { try { (0, eval)('(' + f + ')')(); return ''; } catch (e) { return e.message; } }, kroky[k].toString()); await w(300); await klid(p);
        const z = await zasahy(p); ok(jm + ': ' + k, !z.length && !ch, { z, ch });
      }
    }
    ok(t + ': žádná chyba v konzoli', !p.chyby.length, p.chyby.slice(0, 4));
    await p.context().close();
  }
  // Dokumenty: protokol vnějších vlivů, rozvaděč DBO, PSC, zásuvková skříň, výpočet rizika
  for (const typ of ['pouvv', 'rozv', 'psc', 'zs', 'rlps']) {
    if (JEN && JEN !== typ) continue;
    p = await stranka(b);
    if (typ === 'rozv') await p.evaluate(f => { window.__rozvByt = (0, eval)('(' + f + ')'); }, require('./rozvadec-byt.js').toString());
    if (typ === 'zs') await p.evaluate(require('./zasuvkova-skrin.js')); else if (typ === 'psc') await p.evaluate(require('./rozvadec-psc-hala.js'));
    else await p.evaluate(async typ => { await dokNovy(typ); if (typ === 'rozv') { rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); __rozvByt(); } if (typ === 'rlps') __rl.d = Object.assign(__rl.d || {}, { typ: 'rd', v: Object.assign({}, (__rl.d || {}).v, { L: '12', W: '10', H: '8', td: '25' }) }); }, typ);
    const D = await p.evaluate(async typ => {
      if (DOK_TYPY[typ].rozvadec) rozvZalozkaNastavit('dok');
      dokForm().querySelectorAll('input, textarea').forEach(e => { if (/^(text|textarea)$/.test(e.type) && e.getAttribute('data-dk') && !e.value) e.value = '1'; });
      const o = window.__dokOtevreny, d = DOK_TYPY[typ].cist(dokForm());
      if (DOK_TYPY[typ].rozvadec) { d.dokVyber = { popisky: true, navod: true, vymat: true, pouceni: true, otZk: true, otepleni: true, prohl: true, ko: true };
        d.ko = Object.assign({}, d.ko, { metoda: 'B', pomocne: 'x', pristroje: [{ nazev: 'P', vyrCislo: '1', kalibrace: 'k' }], v: Object.fromEntries(ROZV_KO_POLOZKY.map(q => [rozvKoKlic(q.cl), 'vyhovuje'])), p: Object.fromEntries(ROZV_KO_POLOZKY.map(q => [rozvKoKlic(q.cl), 'vlastní'])) });
        d.navod = { text: { kdo: 'x' }, vlastni: [{ nadpis: 'N', text: 'T' }], kontakt: 'k', rcdInterval: 'r' }; d.pouceni = Object.assign({ osoby: [{ jmeno: 'J', funkce: 'F' }], pokyny: 'P', rozsah: 'R' }, d.pouceni);
        d.schema = Object.assign({}, d.schema, { metKreslit: true, met: ['m'], nazev: 'n', projekt: 'p', zakazka: 'z' }); d.objekt = 'ob1'; }
      return JSON.parse(JSON.stringify({ _format: DOK_SOUBOR_FORMAT, verze: 1, odesilatel: 'Kolega', dokumenty: [{ uid: o.uid, typ, cislo: d.cislo, data: d }], objekty: [{ id: 'ob1', nazev: 'Objekt' }] }));
    }, typ);
    const VZDY = ['_format', 'kat', 'rezim', 'dokVyber'];
    for (const [jm0, nech] of [['úplně všechny údaje', VZDY], ['platné vazby', VZDY.concat(['uid', 'knih', 'nadr', 'faze', 'druh', 'soustava', 'napajen', 'u', 'i', 'id', 'objekt', 'metoda', 'provedeni', 'poly', 'polyZ', 'druhZas'])]]) {
      const jm = typ + ' (' + jm0 + ')';
      const ch0 = await p.evaluate(async ([D, nech, typ]) => {
        try { DOK.dokumenty = []; DOK.rozvObjekty = []; await dokZapsat(); window.__dokOtevreny = null; __rz = null; showScreen('home'); const X = otravit(D, nech, ''); X.dokumenty[0].typ = typ; await dokSouborNacist(X); return DOK.dokumenty.length === 1 ? '' : 'dokument se nenačetl'; } catch (e) { return e.message + (e.stack || '').slice(0, 300); }
      }, [D, nech, typ]); await klid(p);
      let z = await zasahy(p); ok(jm + ': načtení ze souboru', !z.length && !ch0, { z, ch0 });
      const kroky = [['seznam a hledání', () => { dokOtevritSeznam(DOK.dokumenty[0].typ); dokSeznamPolozky(); }], ['otevření v editoru', () => dokOtevrit(DOK.dokumenty[0].uid)]];
      if (typ === 'rozv' || typ === 'psc' || typ === 'zs') kroky.push(
        ['výběr přístroje, prázdný výběr a zapojení', async () => { for (const r of __rz.rady) for (const x of r.prvky) { __rz.vyber = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); } __rz.vyber = null; rozvVlastnostiVykreslit(); }],
        ['záložky Schéma a Dokumenty', () => { rozvZalozkaNastavit('sch'); rozvZalozkaNastavit('dok'); document.querySelectorAll('#rz-pan-dok details').forEach(x => { x.open = true; }); }],
        ['okno před vydáním', async () => { await TD_AKCE.tdRDokPdf(); ovydVydat(() => {}); TD_AKCE.tdOvydZpet(); }],
        ['štítek', async () => { await dokOtevrit(DOK.dokumenty[0].uid); await TD_AKCE.tdRStitek(); }],
        ['návod', async () => { await dokOtevrit(DOK.dokumenty[0].uid); await TD_AKCE.tdRNavod(); }],
        ['výpis materiálu', async () => { await dokOtevrit(DOK.dokumenty[0].uid); await TD_AKCE.tdVymPdf(); }]);
      else kroky.push(['PDF', () => dokNahled()]);
      for (const [k, f] of kroky) {
        const ch = await p.evaluate(async f => { try { await (0, eval)('(' + f + ')')(); return ''; } catch (e) { return e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join('|'); } }, f.toString()); await klid(p);
        z = await zasahy(p); ok(jm + ': ' + k, !z.length && (!ch || (/is not a valid selector/.test(ch) && nech === VZDY)), { z, ch });   // poškozený identifikátor nic nespustí, jen se prvek nenajde
      }
    }
    ok(typ + ': žádná chyba v konzoli', !p.chyby.length, p.chyby.slice(0, 4));
    await p.context().close();
  }
  // Celá záloha: odběratelé, přístroje, knihovna textů, vlastní normy, plán, technik, nastavení
  if (!JEN || JEN === 'zaloha') {
    p = await stranka(b);
    for (const nech of [['_format'], ['_format', 'uid', 'id', 'rodic', 'typ', 'pole', 'klic', 'kategorie', 'druh', 'stav', 'technik', 'mesic', 'stitky', 'barva', 'doDne']]) {
      const jm = 'záloha (' + (nech.length === 1 ? 'úplně všechny údaje' : 'platné vazby') + ')';
      const ch0 = await p.evaluate(async nech => {
        const Z = { _format: 'revize-el-backup', _version: 1, technik: { jmeno: 'T', osvedceni: '1', adresa: 'a', ulice: 'u', mesto: 'm', psc: 'p', firma: 'f', ico: '1', telefon: '1', email: 'e', razitko: 'data:image/png;base64,AA', podpis: 'data:image/png;base64,AA', logo: 'data:image/png;base64,AA', cislo_format: 'X' },
          pristroje: [{ nazev: 'P', vyrCislo: '1', kalibrace: 'k', platnost: '2027-01-01' }],
          archiv: [{ uid: 'z1', typ: 'elektro', ev_cislo: 'E1', misto: 'Hala', datum: '2026-01-01', stav: '', vysledek: 'schopno', poznamka: 'p', data: { typ: 'elektro', ev_cislo: 'E1', misto: 'Hala', ukonceni: '2026-01-01', zahajeni: '2026-01-01', pristi: '2028-01-01', provozovatel: 'P', zavady: [{ kod: 'C1', popis: 'Z' }] } }],
          odberatele: [{ id: 'o1', nazev: 'O', adresa: 'A', ico: '1', dic: '2', telefon: '3', email: '4', iban: '5', poznamka: '6' }],
          snippety: [{ id: 's1', nazev: 'S', text: 'text', pole: 'f_popis', typ: 'elektro' }], vlastniNormy: { elektro: [{ id: 'v1', n: 'Norma', nazev: 'Norma', text: 'N', platnost: 'x', skupina: 'S', p: 'od 1', t: 'N' }] },
          plan: { objekty: [{ id: 'p1', nazev: 'Obj', cislo: '1', umisteni: 'U', poznamka: 'pz', popis: 'pp', rodic: 'b1', technik: 't1', stitky: ['g1'], cyklus: { EL: 2 }, terminy: [{ rok: new Date().getFullYear(), polozky: [{ druh: 'EL', mesic: 3, stav: 'plan', pozn: 'x' }] }] }],
            slozky: [{ id: 'a1', typ: 'provozovatel', nazev: 'Pro', adresa: 'A' }, { id: 'b1', typ: 'budova', nazev: 'Bud', rodic: 'a1' }], technici: [{ id: 't1', jmeno: 'Tech', barva: '#123456' }], stitky: [{ id: 'g1', nazev: 'Kotelna', barva: '#123456' }], otevrene: { a1: true, b1: true }, skryte: ['sk'], skryteInfo: { sk: { nazev: 'Skr', popis: 'x', duvod: 'slouceno', do: 'Y', kdy: '2026-01-01' } }, tisk: { nadpis: 'n', podnadpis: 'p' } },
          tisk: { textyTyp: { elektro: { nadpis: 'n', podnadpis: 'p', posudek: 'q' } } }, strojeMereni: [{ n: '18.2' }, { p: 'm', j: 'V', ph: 'x', tip: 't', popis: 'y' }], strojeKontroly: [{ p: 'k' }], zodNast: { zap: true, paticka: 'x', logo: 'data:image/png;base64,AA' }, zodProtokoly: [{ uid: 'zp', zprava: 'z1', vytvoreno: '2026-01-01', radky: { 0: { oprava: 'o', datum: '2026-01-02', kdo: 'k', pozn: 'p' } } }] };
        try { window.__leaveObejit = true; window.__formDirty = false; obnovZeZalohy(otravit(Z, nech, ''), 'soubor'); await new Promise(r => setTimeout(r, 200)); await TD_AKCE.tdObnPotvrdit(); return archiv.length === 1 ? '' : 'neobnoveno'; } catch (e) { return e.message + (e.stack || '').slice(0, 300); }
      }, nech); await klid(p);
      let z = await zasahy(p); ok(jm + ': přehled a obnova', !z.length && !ch0, { z, ch0 });
      const kroky = [
        ['úvod s archivem a odběrateli', () => { obnZavrit(); showScreen('home'); __zodOtevr = 1; renderArchiv(); renderOdberatele(); openOdberatelModal(odberatele[0].id); }],
        ['nastavení', () => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelector('[data-action="nastaveni"], [data-action="otevritNastaveni"]').click(); renderRazitkoPreview(); renderPodpisPreview(); }],
        ['editor norem', () => { otevritNormyEditor(); }],
        ['nová zpráva: normy, odběratel, knihovna textů, typické texty', () => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); aktPodtyp = 'dum'; novaZprava('elektro'); showScreen('form'); otevritKnihovnuTextu('f_popis'); renderSnippetyList(); otevritTypickeTexty('f_popis'); }],
        ['nová zpráva o stroji a spotřebičích', () => { novaZprava('stroje'); aktivniTabBar().querySelectorAll('.tab-btn').forEach(x => switchTab(x.dataset.tab, x)); novaZprava('spotrebice'); }],
        ['PDF s texty z nastavení', () => { novaZprava('elektro'); showScreen('form'); generujPDF(); }],
        ['plán', () => { otevritPlan(); planRozbalitVse(true); }],
        ['plán: okna objektu, složky, techniků, štítků a skrytých', () => { const o = STORE.plan.objekty[0]; planOtevritObjekt(o.id); planObjektZavrit(); STORE.plan.slozky.forEach(s => { planOtevritSlozku(s.id, s.typ); planSlozkaZavrit(); }); planTechnici(); planSpravaStitku(); planObnovitSkryte(); }],
        ['plán: náhled PDF', () => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); planVykreslitNahled(); }],
        ['protokol o odstranění závad', () => { zodOtevrit('z1'); zodPdfVykreslit('z1'); }]];
      for (const [k, f] of kroky) {
        const ch = await p.evaluate(async f => { try { await (0, eval)('(' + f + ')')(); return ''; } catch (e) { return e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join('|'); } }, f.toString()); await klid(p);
        z = await zasahy(p); ok(jm + ': ' + k, !z.length && (!ch || nech.length === 1), { z, ch });   // s poškozenými identifikátory se vazba jen nenajde
      }
    }
    ok('záloha: žádná chyba v konzoli', !p.chyby.length, p.chyby.slice(0, 4));
  }
  await b.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('SELHALO', e.message); process.exit(1); });
