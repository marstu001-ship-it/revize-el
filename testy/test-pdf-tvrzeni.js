// v9.185: PDF smí tvrdit provedenou zkoušku nebo splnění jen podle vyplněného výsledku.
// Kusové ověření rozvaděče (kov), zkoušky v kapitole 1 a spotřebiče (pdt), čísla svorek LPS (lpc), znak „<" (mnv).
// Stará strana je napevno v9.184 (port 8925). JEN=a|b|c|d|s pustí jednu část. Vše vymyšlené.
const { chromium } = require('./pw');
const { STARE_VYSLEDKY, spojStrany } = require('./predvyplneno');
const PORT = process.env.PORT || 8901, STARY = 8925, JEN = process.env.JEN || 'abcds';
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 1200)));
const w = ms => new Promise(r => setTimeout(r, ms));

const stranka = async (b, port, o) => {
  const p = await (await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 }, timezoneId: 'Europe/Prague' }, o))).newPage(); p.setDefaultTimeout(30000);
  p.chyby = []; p.on('pageerror', e => p.chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await p.evaluate(() => window.__ulzStart);
  await p.evaluate(() => {
    STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26', firma: 'Elektro Vzor', ulice: 'Polní 1', mesto: 'Vzorov' };
    window.nova = async (typ, pt) => { aktPodtyp = pt || 'dum'; novaZprava(typ); showScreen('form'); document.getElementById('f_misto').value = 'Vymyšlený objekt'; await new Promise(r => setTimeout(r, 30)); };
    window.pdf = () => new Promise(r => { window.__pdfHotovoCb = () => r(document.getElementById('pdf-pages')); generujPDF(); });
    window.kap1 = b => b.querySelector('[data-p2sec="1"]').innerText;
    window.V = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    // Rozvaděč
    window.dk = (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    window.dNyni = () => DOK_TYPY.rozv.cist(dokForm());
    window.chybi = () => document.getElementById('rz-dok-chybi').innerText;
    window.vydano = []; renderPagesToPDF = (els, n, o) => { vydano.push((o.kvalita || 'uložit') + ' ' + n); return Promise.resolve(null); };
    window.open = () => ({ document: { write() {}, close() {} }, close() {}, location: {} });
    window.okno = () => { const m = document.getElementById('modal-ovyd'), vid = x => { const e = document.getElementById(x); return !!e && getComputedStyle(e).display !== 'none'; };
      return { otevreno: m.classList.contains('open'), text: vid('kov-text') ? document.getElementById('kov-text').innerText : '', otepl: vid('ovyd-text') ? document.getElementById('ovyd-text').innerText : '',
        tl: Array.from(m.querySelectorAll('button')).filter(x => x.offsetParent).map(x => x.textContent).join('|') }; };
    window.zaloz = async typ => {
      await dokUlozitZmeny(); await dokNovy(typ); dk('oznaceni', 'R1'); dk('soustava', '3NPE ~400/230 V TN-S'); dk('privodIn', '40'); if (dokForm().querySelector('[data-dk="privodSmer"]')) dk('privodSmer', 'shora');
      rozvSkrinNastavit(rozvKnihPolozka(typ === 'psc' ? 'v-pole-600' : 'v-sk-3x12-n')); rozvVlozit('v-fi-4-40-30-A', 0, 0); rozvVlozit('v-fa-1-B16', 0, 1); rozvZalozkaNastavit('dok');
      document.querySelectorAll('#rz-pan-dok details').forEach(x => { x.open = true; }); dk('tech.ina', '40'); dk('vyrobce.adresa', 'Polní 1');
    };
    window.vse = v => ROZV_KO_POLOZKY.forEach(q => dk('ko.v.' + rozvKoKlic(q.cl), v));
    window.hotovo = () => { vse('vyhovuje'); dk('ko.metoda', 'B'); dk('ko.b.u', '500'); ['l1', 'l2', 'l3', 'n'].forEach(k => dk('ko.b.' + k, '150')); dk('ko.zkousel.datum', '2026-12-30'); dk('ko.p.k11_6', 'zkontrolováno 12 spojů'); };
    window.protokol = () => { const d = dNyni(), e = document.createElement('div'); e.innerHTML = rozvPdfProtokol(d, rozvDokEff(d)).map(b => b.html).join(''); const o = {};
      e.querySelectorAll('.rz-ko-pdf tr').forEach(r => { if (r.cells[3] && /^11/.test(r.cells[0].textContent)) o[r.cells[0].textContent] = [r.cells[3].textContent, r.cells[4].textContent]; }); return o; };
  });
  return p;
};
const cekej = (p, f, a) => p.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);

const casti = {
  // ── A. Kusové ověření ─────────────────────────────────────────────────
  a: async b => {
    const p = await stranka(b, PORT);
    for (const typ of ['rozv', 'psc', 'zs']) {
      const r = await p.evaluate(async typ => {
        const o = {}; await zaloz(typ); o.prazdne = [chybi(), protokol()];
        hotovo(); o.vse = [chybi(), protokol(), document.getElementById('rz-dok-chybi').className];
        dk('ko.v.k11_4', 'nevyhovuje'); o.nevyh = [chybi(), protokol(), document.querySelector('.kov-nevyh button').dataset.cil, getComputedStyle(document.querySelector('.kov-nevyh')).color];
        dk('ko.v.k11_4', 'netýká se'); o.netyka = [chybi(), protokol()];
        dk('ko.p.k11_4', 'vlastní text technika'); dk('ko.v.k11_4', ''); o.vlastni = protokol()['11.4'];
        dk('ko.v.k11_4', 'vyhovuje'); dk('ko.p.k11_6', ''); rozvZalozkaNastavit('dok'); o.podtr = [chybi(), protokol()['11.6'], dokForm().querySelector('[data-dk="ko.p.k11_6"]').value];
        dk('ko.p.k11_6', 'utaženo __ svorek'); o.podtrVl = protokol()['11.6']; dk('ko.p.k11_6', 'utaženo 8 svorek'); o.podtrOk = protokol()['11.6'];
        dk('ko.v.k11_10', ''); o.sede = dokForm().querySelector('[data-dk="ko.p.k11_10"]').classList.contains('kov-netisk'); dk('ko.v.k11_10', 'vyhovuje'); o.sede2 = dokForm().querySelector('[data-dk="ko.p.k11_10"]').classList.contains('kov-netisk');
        dk('ko.b.l2', '0,3'); o.iso = chybi(); dk('ko.b.l2', ''); o.isoP = chybi(); dk('ko.v.k11_9', 'netýká se'); o.iso9 = chybi();
        dk('ko.v.k11_9', 'vyhovuje'); dk('ko.metoda', ''); o.bezMet = chybi(); dk('ko.metoda', 'A'); o.metA = chybi(); dk('ko.a.i', '3,5'); dk('ko.a.v', 'nevyhovuje'); o.metAn = chybi();
        return o;
      }, typ);
      const T = typ + ': ', P = r.prazdne[1];
      ok(T + 'nic nevyplněno → chybí devět bodů, způsob 11.9 a datum, zelená věta není', ['11.2', '11.6', '11.10', 'způsob ověření 11.9', 'datum zkoušky'].every(x => r.prazdne[0].includes(x)) && !/✓/.test(r.prazdne[0]), r.prazdne[0]);
      ok(T + 'nic nevyplněno → poznámky 11.4, 11.6 a 11.10 v protokolu prázdné, 11.2 zůstala', ['11.4', '11.6', '11.10'].every(k => P[k].join('') === '') && /^deklarované krytí/.test(P['11.2'][1]), P);
      ok(T + 'vše vyhovuje → zelená věta', /^✓ Pro štítek a prohlášení je vyplněno vše potřebné\.$/.test(r.vse[0]) && r.vse[2] === 'rz-dok-chybi', r.vse[0]);
      ok(T + 'vše vyhovuje → předvyplněné poznámky 11.4 a 11.10 se tisknou jako dřív', /^prohlídkou; šroubové/.test(r.vse[1]['11.4'][1]) && /^úplnost štítku.*tlačítkem T \(-FI1\)/.test(r.vse[1]['11.10'][1]), r.vse[1]);
      ok(T + '11.4 nevyhovuje → červené upozornění s bodem, bez zelené věty, poznámka prázdná', /nevyhovuje: 11\.4/.test(r.nevyh[0]) && !/✓/.test(r.nevyh[0]) && r.nevyh[1]['11.4'].join('|') === 'nevyhovuje|' && r.nevyh[2] === '[data-dk="ko.v.k11_4"]' && r.nevyh[3] === 'rgb(181, 41, 28)', r.nevyh);
      ok(T + '11.4 netýká se → nic nechybí, poznámka prázdná', /✓/.test(r.netyka[0]) && r.netyka[1]['11.4'].join('|') === 'netýká se|', r.netyka);
      ok(T + 'text, který technik napsal sám, se tiskne i bez výsledku', r.vlastni.join('|') === '|vlastní text technika', r.vlastni);
      ok(T + '„__" se nevytiskne ani u „vyhovuje", v poli zůstane a kontrola upozorní', /doplnit „__".*11\.6/.test(r.podtr[0]) && r.podtr[1].join('|') === 'vyhovuje|' && /__ spojů/.test(r.podtr[2]), r.podtr);
      ok(T + '„__" ve vlastním textu se nevytiskne, po doplnění ano', r.podtrVl[1] === '' && r.podtrOk[1] === 'utaženo 8 svorek', [r.podtrVl, r.podtrOk]);
      ok(T + 'poznámka, která se nevytiskne, je v poli šedě', r.sede && !r.sede2);
      ok(T + '11.9 B: izolační odpor pod 1 MΩ nevyhovuje, chybějící se vypíše, „netýká se" nic nechce', /nevyhovuje: 11\.9 izolační odpor L2/.test(r.iso) && /nevyplněno: izolační odpor L2/.test(r.isoP) && /✓/.test(r.iso9), [r.iso, r.isoP, r.iso9]);
      ok(T + '11.9: bez způsobu chybí způsob, u A vybavovací proud a výsledek, nevyhovující zkouška červeně', /způsob ověření 11\.9/.test(r.bezMet) && /vybavovací proud 11\.9, výsledek zkoušky 11\.9/.test(r.metA) && /nevyhovuje: 11\.9 výsledek zkoušky/.test(r.metAn), [r.bezMet, r.metA, r.metAn]);
    }
    // jednofázový rozvaděč: L2 a L3 se nechtějí
    const j = await p.evaluate(async () => { await zaloz('rozv'); dk('soustava', '1NPE ~230 V'); rozvZalozkaNastavit('dok'); hotovo(); dk('ko.b.l2', ''); dk('ko.b.l3', ''); const a = chybi(); dk('ko.b.n', ''); return [a, chybi()]; });
    ok('jednofázový rozvaděč: L2 a L3 u 11.9 nechybí, N ano', /✓/.test(j[0]) && /izolační odpor N/.test(j[1]), j);
    // „✓ Všechny prohlídky vyhovují" překreslí chybějící
    const s = await p.evaluate(async () => { await zaloz('rozv'); const a = chybi(); document.querySelector('[data-action="tdRKoS"]').click(); return [a, chybi()]; });
    ok('„Všechny prohlídky (S) vyhovují" hned zmizí z chybějících', /11\.2/.test(s[0]) && !/11\.2|11\.5|11\.7/.test(s[1]) && /11\.3/.test(s[1]), s);

    // Cesty vydání: náhled z Dokumentů, z lišty, ze seznamu × uložit, tisk, Ctrl+P
    for (const cesta of ['Dokumenty', 'lišta', 'seznam']) for (const jak of ['tdPdfUlozit', 'tdPdfTisk', 'Ctrl+P']) {
      const r = await p.evaluate(async ([cesta, jak]) => {
        await zaloz('rozv'); hotovo(); dk('ko.v.k11_4', 'nevyhovuje'); dk('ko.v.k11_6', ''); await dokUlozitOtevreny(); const uid = __dokOtevreny.uid; vydano = []; window.vydano = vydano; vydano.length = 0;
        if (cesta === 'Dokumenty') await TD_AKCE.tdRDokPdf(); else if (cesta === 'lišta') await dokNahled(); else { dokOtevritSeznam('rozv'); await new Promise(r => setTimeout(r, 200)); await dokNahledZeSeznamu(uid); }
        if (jak === 'Ctrl+P') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true })); else TD_AKCE[jak]();
        const a = okno(), n0 = vydano.length, fok = document.activeElement.textContent; document.getElementById('kov-presto').click(); await new Promise(r => setTimeout(r, 60));
        return { a, n0, n1: vydano.length, fok, zav: okno().otevreno };
      }, [cesta, jak]);
      ok('vydání: ' + cesta + ' → ' + jak + ': jedno okno s nálezy, „Přesto vydat" vydá', r.a.otevreno && /^Kusové ověření: nevyhovuje 11\.4, nevyplněno 11\.6\.$/.test(r.a.text) && r.a.tl === 'Opravit|Přesto vydat' && r.n0 === 0 && r.n1 === 1 && !r.zav && r.fok === 'Opravit', r);
    }
    const nic = await p.evaluate(async () => {
      const o = {}; await zaloz('rozv'); hotovo(); await dokUlozitOtevreny(); vydano.length = 0; await dokNahled(); TD_AKCE.tdPdfUlozit(); o.ok = [okno().otevreno, vydano.length];
      await dokOtevrit(__dokOtevreny.uid); rozvZalozkaNastavit('dok'); dk('ko.v.k11_4', 'nevyhovuje'); await TD_AKCE.tdRStitek(); vydano.length = 0; TD_AKCE.tdPdfUlozit(); o.stitek = [okno().otevreno, vydano.length];
      showScreen('dok-form'); ['prohl', 'ko'].forEach(k => { const e = dokForm().querySelector('[data-dk="dokVyber.' + k + '"]'); e.checked = false; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
      await dokNahled(); vydano.length = 0; TD_AKCE.tdPdfUlozit(); o.bez = [okno().otevreno, vydano.length]; showScreen('dok-form');
      await zaloz('rozv'); vse('vyhovuje'); await dokNahled(); vydano.length = 0; const puv = kovStav; kovStav = () => { throw new Error('zkouška pojistky'); }; TD_AKCE.tdPdfUlozit(); kovStav = puv; o.pad = [okno().otevreno, vydano.length]; showScreen('dok-form');
      return o;
    });
    ok('vydání bez nálezů, štítek a PDF bez prohlášení i protokolu se neptají', nic.ok.join() === 'false,1' && nic.stitek.join() === 'false,1' && nic.bez.join() === 'false,1', nic);
    ok('spadlá kontrola vydání nezastaví', nic.pad.join() === 'false,1', nic.pad);
    const all = await p.evaluate(async () => { await zaloz('rozv'); await dokNahled(); TD_AKCE.tdPdfUlozit(); return okno(); });
    ok('úplně nevyplněné ověření se vypíše souhrnně', /nevyplněno všechny body 11\.2 až 11\.10, způsob ověření 11\.9, datum zkoušky\.$/.test(all.text), all);
    // Klávesnice a Opravit
    await p.keyboard.press('Tab'); const f1 = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Tab'); const f2 = await p.evaluate(() => document.activeElement.id);
    await p.keyboard.press('Escape'); const esc1 = await p.evaluate(() => [okno().otevreno, vydano.length, document.querySelector('.screen.active').id]);
    ok('okno z klávesnice: Tab chodí jen po tlačítkách, Esc zavře a nic nevydá', f1 === 'kov-presto' && f2 === 'kov-opravit' && !esc1[0] && esc1[2] === 'screen-dok-pdf', [f1, f2, esc1]);
    for (const cesta of ['form', 'seznam']) {
      const uid = await p.evaluate(async cesta => { showScreen('dok-form'); await zaloz('rozv'); hotovo(); dk('ko.v.k11_8', ''); await dokUlozitOtevreny(); const u = __dokOtevreny.uid; if (cesta === 'form') await dokNahled(); else { dokOtevritSeznam('rozv'); await new Promise(r => setTimeout(r, 200)); await dokNahledZeSeznamu(u); } TD_AKCE.tdPdfUlozit(); return u; }, cesta);
      await p.keyboard.press('Enter');
      const dobre = await cekej(p, uid => document.querySelector('.screen.active').id === 'screen-dok-form' && __dokOtevreny.uid === uid && document.activeElement.getAttribute('data-dk') === 'ko.v.k11_8', uid);
      ok('„Opravit" (Enter) z náhledu – ' + cesta + ': otevře Dokumenty a stojí na prvním poli', dobre, await p.evaluate(() => [document.querySelector('.screen.active').id, document.activeElement.outerHTML.slice(0, 120)]));
    }
    // Spolu s oteplením jedno okno
    const ot = await p.evaluate(async () => {
      const o = {}; const priprav = async () => { showScreen('dok-form'); await zaloz('rozv'); __rz.skrin.penc = 1; __rz.rady[0].prvky.forEach(x => { x.p.pv = 5; }); rozvZalozkaNastavit('dok'); dk('otepleni.tmax', '55'); dk('otepleni.pevne', '10'); dk('ko.v.k11_4', 'nevyhovuje'); await dokNahled(); vydano.length = 0; TD_AKCE.tdPdfUlozit(); };
      await priprav(); o.a = okno(); document.getElementById('kov-presto').click(); await new Promise(r => setTimeout(r, 60)); o.bez = [vydano.length, okno().otevreno, /OVĚŘENÍ OTEPLENÍ/.test(document.getElementById('dok-pdf-pages').textContent)];
      await priprav(); document.getElementById('kov-otepl').click(); document.getElementById('kov-presto').click(); await new Promise(r => setTimeout(r, 200)); o.s = [vydano.length, okno().otevreno, /OVĚŘENÍ OTEPLENÍ/.test(document.getElementById('dok-pdf-pages').textContent)];
      showScreen('dok-form'); await zaloz('rozv'); hotovo(); __rz.skrin.penc = 1; __rz.rady[0].prvky.forEach(x => { x.p.pv = 5; }); rozvZalozkaNastavit('dok'); dk('otepleni.tmax', '55'); dk('otepleni.pevne', '10'); await dokNahled(); TD_AKCE.tdPdfUlozit(); o.jen = okno(); TD_AKCE.tdOvydZpet();
      return o;
    });
    ok('kusové ověření i oteplení v jednom okně', ot.a.otevreno && /nevyhovuje 11\.4/.test(ot.a.text) && /Příloha oteplení v PDF nebude/.test(ot.a.otepl) && ot.a.tl === 'Opravit|Přesto vydat', ot.a);
    ok('… bez zaškrtnutí se vydá bez přílohy, se zaškrtnutím s ní', ot.bez.join() === '1,false,false' && ot.s.join() === '1,false,true', ot);
    ok('… jen oteplení: okno jako dřív', ot.jen.otevreno && !ot.jen.text && ot.jen.tl === 'Zpět|Vydat bez přílohy|Přiložit i tak', ot.jen);
    // Dokumentace beze změny
    const dz = await p.evaluate(async () => { showScreen('dok-form'); await zaloz('rozv'); __dokOtevreny.data.druh = 'dokumentace'; rozvZalozkaNastavit('dok'); const a = chybi(); await dokNahled(); vydano.length = 0; TD_AKCE.tdPdfUlozit(); return [a, okno().otevreno, vydano.length, JSON.stringify(kovStav({ druh: 'dokumentace' }))]; });
    ok('dokumentace beze změny: nic nechybí a nic se neptá', dz[0] === '' && !dz[1] && dz[2] === 1, dz);
    // Klepnutí v seznamu chybějících skočí na pole
    await p.evaluate(async () => { showScreen('dok-form'); await zaloz('rozv'); document.querySelectorAll('#rz-pan-dok details').forEach(x => { x.open = false; }); });
    await p.click('#rz-dok-chybi [data-cil*="ko.zkousel.datum"]');
    ok('klepnutí na „datum zkoušky" otevře oddíl a stojí v poli', await cekej(p, () => document.activeElement.getAttribute('data-dk') === 'ko.zkousel.datum' && document.activeElement.offsetHeight > 0));
    // Telefon
    const m = await stranka(b, PORT, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const tm = await m.evaluate(async () => { await zaloz('rozv'); await dokNahled(); TD_AKCE.tdPdfUlozit(); const g = document.querySelector('#modal-ovyd .modal').getBoundingClientRect(); return { o: okno(), l: g.left, r: g.right, b: g.bottom, tl: Array.from(document.querySelectorAll('#modal-ovyd button')).filter(x => x.offsetParent).map(x => x.getBoundingClientRect().height), sir: document.documentElement.scrollWidth }; });
    ok('telefon 390 px: okno se vejde a tlačítka mají aspoň 44 px', tm.o.otevreno && tm.l >= 0 && tm.r <= 390 && tm.b <= 844 && tm.tl.every(h => h >= 44), tm);
    ok('rozvaděč: žádná chyba v konzoli', !p.chyby.length && !m.chyby.length, p.chyby.concat(m.chyby));
  },

  // ── B. Spotřebiče ─────────────────────────────────────────────────────
  b: async b => {
    const p = await stranka(b, PORT);
    const V = 'Provedeno s výsledkem – vyhovuje';
    const q = await p.evaluate(async () => {
      await nova('spotrebice'); const o = {}, D = { typ: 'spotrebice', pristroje: [], misto: 'M' };
      const mer = r => { const e = document.createElement('div'); e.innerHTML = spotrJedenHtml(D, r); return Array.from(e.querySelectorAll('tr')).filter(t => /^Měření:/.test(t.textContent))[0].cells[1].textContent; };
      const z = { nazev: 'A', hodnoceni: 'V', chod: 'V', zavady: '', metoda: 'V', bezV: '1' };
      o.bez = mer(z); o.jedna = ['rpe', 'riso', 'imA', 'bmn'].map(k => mer(Object.assign({}, z, { [k]: '0,5' })));
      o.pom = ['-', '---', '—', 'neměřeno', 'nelze', 'Neprovedeno', ' '].map(x => mer(Object.assign({}, z, { rpe: x, bmn: x }))); o.vetsi = mer(Object.assign({}, z, { riso: '>19,9' })); o.nula = mer(Object.assign({}, z, { imA: '0,0' }));
      o.nev = mer(Object.assign({}, z, { hodnoceni: 'N' })); o.nevM = mer(Object.assign({}, z, { hodnoceni: 'N', riso: '0,1' })); const s = Object.assign({}, z); delete s.bezV; o.stary = mer(s);
      const body = () => document.getElementById('spotrebice-body'); body().innerHTML = '';
      [['Bez hodnot', {}, 1], ['S hodnotou', { rpe: '0,1' }, 1], ['Bez hodnot 2', { bmn: '---' }, 1], ['Starší', {}, 0], ['Se závadou', { zavady: 'prasklý kryt' }, 1]].forEach(x => body().insertAdjacentHTML('beforeend', spotrRadekHtml(Object.assign({ nazev: x[0], sestava: 'P', metoda: 'V' }, x[1], x[2] ? { bezV: '1' } : {}), { edit: true })));
      const h = () => Array.from(body().rows).map(t => t.querySelector('[data-k="chod"]').value + t.querySelector('[data-k="hodnoceni"]').value).join();
      vybSpotrVyhovuje(); o.po = h(); o.hlaska = document.getElementById('toast') ? document.getElementById('toast').innerText : Array.from(document.querySelectorAll('[class*=toast]')).map(x => x.innerText).join(' ');
      Array.from(body().rows).forEach(t => { t.querySelector('[data-k="hodnoceni"]').value = 'V'; });
      const n = kontrolaZpravy().filter(x => x.id === 'hodnoceni-bez-mereni'); o.kz = n.map(x => [x.u, x.t, x.casti.map(c => c.t)]);
      kzVykreslit(kontrolaZpravy()); document.getElementById('modal-pdf-options').classList.add('open'); return o;
    });
    ok('protokol jednoho kusu: V bez hodnoty má u měření „—"', q.bez === '—' && q.nev === '—', q);
    ok('… stačí kterákoli ze čtyř hodnot, i „>19,9" a „0,0"', q.jedna.every(x => x === V) && q.vetsi === V && q.nula === V && q.nevM === 'Provedeno s výsledkem – NEVYHOVUJE', q);
    ok('… pomlčka, „neměřeno", „nelze" ani „neprovedeno" hodnota není', q.pom.every(x => x === '—'), q.pom);
    ok('… starší řádek beze změny', q.stary === V, q.stary);
    ok('„Vše vyhovuje": bez hodnoty jen chod, s hodnotou a u staršího řádku i hodnocení', q.po === 'V,VV,V,VV,V', q.po);
    ok('… hláška řekne kolika', /Celkové hodnocení nedoplněno u 2 spotřebičů bez naměřené hodnoty\./.test(q.hlaska), q.hlaska);
    ok('kontrola před PDF: upozornění se seznamem názvů, starší řádek v něm není', q.kz.length === 1 && q.kz[0][0] === 'upoz' && q.kz[0][1] === 'Hodnocení V bez naměřené hodnoty:' && q.kz[0][2].join() === 'Bez hodnot,Bez hodnot 2,Se závadou', q.kz);
    await p.click('.kz-cast:has-text("Bez hodnot 2")'); await w(200);
    ok('… klepnutí na název skočí na jeho řádek', await p.evaluate(() => document.activeElement.closest('tr') === document.getElementById('spotrebice-body').rows[2] && document.activeElement.dataset.k === 'rpe' && !document.getElementById('modal-pdf-options').classList.contains('open')));
    ok('spotřebiče: žádná chyba v konzoli', !p.chyby.length, p.chyby);
  },

  // ── C. Zkoušky v kapitole 1 ───────────────────────────────────────────
  c: async b => {
    const p = await stranka(b, PORT);
    const r = await p.evaluate(async () => {
      const o = {}; await nova('elektro');
      const cti = async () => { const b = await pdf(), k = kap1(b), i = k.indexOf('Provedené zkoušky'); const tab = Array.from(b.querySelectorAll('tr')).filter(t => /^(ch|[a-i])\)$/.test(t.cells[0].textContent)).map(t => t.cells[0].textContent + ' ' + t.cells[1].textContent);
        return { kap: k.slice(i).split('\n').slice(1).filter(Boolean), tab, spoj: /Před měřením impedance poruchové smyčky byla provedena/.test(b.innerText) }; };
      o.nic = await cti(); VYB_ZKOUSKY.forEach(k => V('zk_' + k, 'Vyhovuje')); o.vse = await cti();
      V('zk_a', 'Nevyhovuje'); V('zk_c', 'Neprovedeno'); V('zk_d', ''); V('zk_h', 'Nevyhovuje'); o.mix = await cti();
      V('zk_a', 'Neprovedeno'); o.aNe = await cti(); V('zk_a', ''); o.aPr = await cti();
      const D = getData(); delete D.zkousky.a; delete D.zkousky.c; o.klic = [pdtZkousky(D).split('\n').map(x => x.split(')')[0]).join(), pdtProvedena(undefined)]; delete D.zkousky; o.bezZk = pdtZkousky(D).split('\n').length;
      VYB_ZKOUSKY.forEach(k => V('zk_' + k, 'Neprovedeno')); o.nep = await cti(); V('zk_c', ''); o.nepPr = await cti(); return o;
    });
    ok('elektro: nic nevyplněno → „Výsledky zkoušek nejsou vyplněné."', r.nic.kap.join() === 'Výsledky zkoušek nejsou vyplněné.' && !r.nic.spoj, r.nic);
    ok('elektro: vše vyhovuje → a) až i) se stejnými písmeny a názvy jako v tabulce', r.vse.kap.length === 10 && r.vse.kap.join('|') === r.vse.tab.join('|') && r.vse.spoj, r.vse);
    ok('elektro: neprovedená a nevybraná chybí, nevyhovující zůstala', r.mix.kap.map(x => x.split(')')[0]).join() === 'a,b,e,f,g,h,ch,i' && r.mix.spoj, r.mix.kap);
    ok('elektro: věta o spojitosti ne při a) neprovedeno a nevybráno', !r.aNe.spoj && !r.aPr.spoj);
    ok('elektro: chybějící klíč = provedeno (starší zpráva), i bez celých zkoušek', r.klic[0] === 'a,b,c,e,f,g,h,ch,i' && r.klic[1] && r.bezZk === 10, r.klic);
    ok('elektro: vše neprovedeno → „Žádná zkouška nebyla provedena."', r.nep.kap.join() === 'Žádná zkouška nebyla provedena.' && !r.nep.spoj, r.nep.kap);
    ok('elektro: neprovedené a aspoň jedna nevybraná → „Výsledky zkoušek nejsou vyplněné."', r.nepPr.kap.join() === 'Výsledky zkoušek nejsou vyplněné.', r.nepPr.kap);
    const s = await p.evaluate(async () => {
      const o = {}; await nova('stroje', 'stroje');
      const cti = async () => { const k = kap1(await pdf()); return k.slice(k.indexOf('Provedené zkoušky')).split('\n').slice(1).filter(Boolean); };
      const D = () => getData().stroje.seznam, H = (st, t) => ({ rowtype: 'stroj-polozka', text: 'm', hodnota: t }), N = t => ({ rowtype: 'stroj-nadpis', text: t });
      const s = m => pdtStroje([{ mereni: m }], 5).split('\n').map(x => x.slice(0, 4)).join();
      o.nic = await cti();
      const radky = document.querySelectorAll('#stroje-mereni-hosty tr'); let sk = ''; radky.forEach(t => { const i = t.querySelectorAll('input'); if (t.dataset.rowtype === 'stroj-nadpis') { const m = /^18\.(\d)/.exec(i[0].value); if (m) sk = m[1]; } else if (t.dataset.rowtype === 'stroj-polozka') { if (sk === '2' && /spojitosti/.test(i[0].value)) i[1].value = '0,1'; if (sk === '4') i[1].value = 'neprovedena'; if (sk === '6') i[1].value = 'vyhověly'; } });
      o.form = await cti(); o.data = D()[0].mereni.filter(x => x.hodnota).map(x => x.hodnota);
      o.podnad = s([N('18.2: Ochrana'), N('Zkouška 1'), H(0, ''), N('Zkouška 2'), H(0, '0,4'), N('pomocná měření:'), H(0, '')]);
      o.cizi = s([N('18.6: Funkční'), H(0, ''), N('Vlastní měření'), H(0, '5'), N('18.7 další'), H(0, '5'), N('18.20 x'), H(0, '3')]);
      o.bezNad = s([H(0, '1')]); o.druhy = pdtStroje([{ mereni: [N('18.3'), H(0, '')] }, { mereni: [N('čl. 18.3 Izolace'), H(0, '>550')] }], 5); o.neg = s([N('18.4'), H(0, 'neprovedena'), N('18.3'), H(0, 'neobsahuje'), N('18.5'), H(0, '-')]); return o;
    });
    ok('stroje: bez hodnot odkaz na kapitolu s naměřenými hodnotami', s.nic.length === 1 && /^Naměřené hodnoty a výsledky zkoušek jsou uvedeny v kapitole 5\.$/.test(s.nic[0]), s.nic);
    ok('stroje: jen skupiny s hodnotou, „neprovedena" se za provedenou nepočítá', s.form.map(x => x.slice(0, 4)).join() === '18.2,18.6' && s.data.join() === '0,1,neprovedena,vyhověly', s);
    ok('stroje: podnadpisy „Zkouška 2" a „pomocná měření" patří ke skupině 18.2', s.podnad === '18.2', s.podnad);
    ok('stroje: skupina bez poznatelného čísla se neuvádí', /^Namě/.test(s.cizi) && /^Namě/.test(s.bezNad), [s.cizi, s.bezNad]);
    ok('stroje: stačí hodnota u kteréhokoli stroje; „neobsahuje" a pomlčka hodnota není', /^18\.3/.test(s.druhy) && /^Namě/.test(s.neg), [s.druhy, s.neg]);
    // Věta o pospojování u chráničů: jen s provedenou a) i f), pro všechny stavy obou zkoušek
    const pp = await p.evaluate(async () => {
      const S = ['Vyhovuje', 'Nevyhovuje', undefined, '', 'Neprovedeno'], o = []; await nova('elektro'); addRcdRow(); VYB_ZKOUSKY.forEach(k => V('zk_' + k, 'Vyhovuje')); const D0 = JSON.parse(JSON.stringify(getData()));
      for (const a of S) for (const f of S) { const D = JSON.parse(JSON.stringify(D0)); [['a', a], ['f', f]].forEach(([k, v]) => { if (v === undefined) delete D.zkousky[k]; else D.zkousky[k] = v; });
        archiv.length = 0; archiv.push({ uid: 'pp', typ: 'elektro', data: D, stav: '' }); const pred = JSON.stringify(D); otevritZpravu(0); const beze = JSON.stringify(archiv[0].data) === pred, t = (await pdf()).textContent;
        o.push([a, f, t.split('Bylo provedeno měření přechodových odporů a kontrola průřezu vodičů doplňujícího ochranného pospojování — ČSN 33 2000-4-41 ed.3, čl. 415.2').length - 1, /Proudové chrániče/i.test(t), beze]); } return o;
    });
    const prov = x => x == null || x === 'Vyhovuje' || x === 'Nevyhovuje';
    ok('elektro s chrániči: věta o pospojování jen s provedenými a) i f) (25 kombinací, i chybějící klíč), data beze změny', pp.length === 25 && pp.every(x => x[2] === (prov(x[0]) && prov(x[1]) ? 1 : 0) && x[3] && x[4]), pp.filter(x => x[2] !== (prov(x[0]) && prov(x[1]) ? 1 : 0)));

    // Stroje: závorka u 18.2 a věty pod tabulkou; měření i kontroly pohromadě a starší podoba se dvěma kapitolami
    const IZO = 'Mezní hodnoty: izolační odpor měřen při 500 V DC, nejmenší přípustná hodnota 1 MΩ (čl. 18.3).', SPO = 'Spojitost ochranného obvodu ověřena zkušebním proudem podle čl. 18.2.2.';
    const B182 = '18.2 ověření podmínek pro ochranu automatickým odpojením napájení', Z = ['spojitost ochranného obvodu', 'impedance poruchové smyčky', 'vhodnost jistícího přístroje'];
    const PRIP = [ // [název, { začátek textu řádku: hodnota }, bod 18.2, věty]
      ['bez hodnot', {}, null, ''],
      ['jen spojitost', { 'Ověření spojitosti': '0,1' }, [0], SPO],
      ['jen impedance smyčky', { 'Ověření impedance': '0,4' }, [1], ''],
      ['jen jistící přístroj', { 'Vhodnost přidruženého': 'vyhovuje' }, [2], ''],
      ['smyčka a jistící přístroj', { 'Ověření impedance': '0,4', 'Vhodnost přidruženého': 'vyhovuje' }, [1, 2], ''],
      ['spojitost, smyčka i přístroj', { 'Ověření spojitosti': '0,1', 'Ověření impedance': '0,4', 'Vhodnost přidruženého': 'vyhovuje' }, [0, 1, 2], SPO],
      ['jen pomocná měření', { 'unikající proud': '0,4', 'vybavovací čas': '22' }, [], ''],
      ['jen vlastní řádek', { VLASTNI: '5' }, [], ''],
      ['jen izolační odpor', { 'silové obvody proti PE': '>550' }, null, IZO],
      ['izolační odpor i spojitost', { 'FELV': '20', 'Ověření spojitosti': '0,1' }, [0], IZO + ' ' + SPO],
      ['„neobsahuje", pomlčka a „neměřeno"', { 'FELV': 'neobsahuje', 'Ověření spojitosti': 'neměřeno', 'Ověření impedance': '-' }, null, '']
    ];
    const zmer = (pg, D) => pg.evaluate(async D => {
      archiv.length = 0; archiv.push({ uid: 'str', typ: 'stroje', podtyp: 'stroje', ev_cislo: 'RS-26-1', data: D, stav: '' }); const pred = JSON.stringify(D); otevritZpravu(0); await new Promise(r => setTimeout(r, 40)); const beze = JSON.stringify(archiv[0].data) === pred, b = await pdf(), t = kap1(b);
      return { k: t.slice(t.indexOf('Provedené zkoušky')).split('\n').filter(x => /^18\.2/.test(x)).join(), v: Array.from(b.querySelectorAll('div')).filter(x => !x.children.length && /^(Mezní hodnoty|Spojitost ochranného)/.test(x.textContent)).map(x => x.textContent).join('|'), beze, izo: /izolační odpor měřen/.test(b.textContent), spo: /ověřena zkušebním proudem/.test(b.textContent) }; }, D);
    const o84 = await stranka(b, STARY);
    for (const [kde, zdroj] of [['nová zpráva', p], ['zpráva z v9.184', o84]]) for (const spolu of [true, false]) {
      const D0 = await zdroj.evaluate(async spolu => { await nova('stroje', 'stroje'); const D = JSON.parse(JSON.stringify(getData())); if (!spolu) delete D.stroje.spolu; return D; }, spolu);
      const spatne = [];
      for (const [n, h, bod, vety] of PRIP) {
        const D = JSON.parse(JSON.stringify(D0)), m = D.stroje.seznam[0].mereni; let kolik = 0;
        if (h.VLASTNI) { const i = m.findIndex(r => /^pomocná/.test(r.text)); m.splice(i, 0, { rowtype: 'stroj-polozka', text: 'Vlastní měření jističe', hodnota: h.VLASTNI, jednotka: 'A' }); kolik++; }
        Object.keys(h).filter(k => k !== 'VLASTNI').forEach(k => m.forEach(r => { if (r.rowtype === 'stroj-polozka' && r.text.startsWith(k)) { r.hodnota = h[k]; kolik++; } }));
        const x = await zmer(p, D), cek = bod ? B182 + (bod.length ? ' (' + bod.map(i => Z[i]).join(', ') + ')' : '') : '';
        if (kolik < Object.keys(h).length || !x.beze || x.k !== cek || x.v !== vety || x.izo !== vety.includes(IZO) || x.spo !== vety.includes(SPO)) spatne.push([n, kolik, x, cek]);
      }
      ok('stroje, ' + kde + (spolu ? '' : ', starší podoba se dvěma kapitolami') + ': závorka u 18.2 a věty pod tabulkou podle hodnot (' + PRIP.length + ' případů), data beze změny', !spatne.length, spatne);
    }
    const dva = await p.evaluate(() => { const N = t => ({ rowtype: 'stroj-nadpis', text: t }), H = (t, v) => ({ rowtype: 'stroj-polozka', text: t, hodnota: v }), S = [{ mereni: [N('18.2'), H('Ověření spojitosti ochranného obvodu', '0,1')] }, { mereni: [N('18.2'), H('Ověření impedance poruchové smyčky', '0,3'), N('18.3'), H('L1', '>550')] }]; return [pdtStroje(S, 5).split('\n')[0], pdtStrojeMezni(S), pdtStrojeMezni([{ mereni: [N('Jiné'), H('Ověření spojitosti ochranného obvodu', '0,1')] }]), pdtStrojeMezni([])]; });
    ok('stroje: soubor strojů — stačí hodnota u kteréhokoli; mimo 18.2 a 18.3 věty nejsou', dva[0] === B182 + ' (' + Z[0] + ', ' + Z[1] + ')' && dva[1] === IZO + ' ' + SPO && dva[2] === '' && dva[3] === '', dva);
    ok('zkoušky: žádná chyba v konzoli', !p.chyby.length, p.chyby);
  },

  // ── D. Čísla svorek LPS, znak „<" ─────────────────────────────────────
  d: async b => {
    const p = await stranka(b, PORT);
    const r = await p.evaluate(async () => {
      const o = {}, tb = () => document.getElementById('lps-mereni-body'), C = () => Array.from(tb().rows).map(t => t.querySelector('input').value).join();
      await nova('lps'); tb().innerHTML = ''; for (let i = 0; i < 4; i++) addLpsMereni(); o.nove = C();
      const pis = (i, v) => { const e = tb().rows[i].querySelector('input'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      pis(1, 'ZS5'); tb().rows[1].querySelectorAll('input')[2].value = '4,1'; pis(3, '3a'); o.psani = C(); addLpsMereni(); o.pridat = C();
      saveToArchiv(); const u = __openZpravaUid, z = () => archiv.find(x => x.uid === u), pred = JSON.stringify(z().data); await nova('elektro'); otevritZpravu(archiv.indexOf(z())); await new Promise(r => setTimeout(r, 60)); o.otevreni = C(); o.data = JSON.stringify(z().data) === pred && JSON.stringify(getData().lps.mereni) === JSON.stringify(JSON.parse(pred).lps.mereni);
      addLpsMereni(); o.pridat2 = C(); tb().rows[0].querySelector('.del-btn[data-action="delRow"], [data-action="delRow"]').click(); o.smazat = C();
      const zp = Array.from(document.querySelectorAll('button')).filter(x => /ZPĚT/.test(x.textContent) && x.offsetParent)[0]; zp.click(); o.zpet = C();
      tb().appendChild(tb().rows[1]); renumberRows(tb()); o.presun = C(); o.cisla = getData().lps.mereni.map(m => m.cislo).join();
      copyRow(tb().rows[0].querySelector('button')); o.kopie = C();
      const D = getData(); D.lps.mereni = [{ cislo: '1', svorka: 'a' }, { cislo: '', svorka: 'b' }, { svorka: 'c' }, { cislo: '9', svorka: 'd' }]; nacistData(D); o.zvlastni = C();
      const b = await pdf(); o.pdf = Array.from(b.querySelectorAll('.pdf-lps-mereni-tab tbody tr')).map(t => t.cells[0].textContent).join(); return o;
    });
    ok('LPS: nové řádky 1, 2, 3, 4', r.nove === '1,2,3,4', r.nove);
    ok('LPS: ZS5 a 3a po přidání zůstanou, ostatní podle pořadí', r.psani === '1,ZS5,3,3a' && r.pridat === '1,ZS5,3,3a,5', r);
    ok('LPS: po uložení a otevření stejné, data beze změny', r.otevreni === '1,ZS5,3,3a,5' && r.data, r);
    ok('LPS: přidání, smazání a ZPĚT po otevření', r.pridat2 === '1,ZS5,3,3a,5,6' && r.smazat === 'ZS5,2,3a,4,5' && r.zpet === '1,ZS5,3,3a,5,6', r);
    ok('LPS: přesun řádku — označení jde s řádkem', r.presun === '1,2,3a,4,5,ZS5' && r.cisla === r.presun, r);
    ok('LPS: kopie prostého čísla se přečísluje', r.kopie === '1,2,3,3a,5,6,ZS5', r.kopie);
    ok('LPS: prázdné číslo zůstane prázdné, chybějící podle pořadí, PDF tiskne pořadí', r.zvlastni === '1,,3,9' && r.pdf === '1,2,3,9', r);
    // skutečné tažení myší
    await p.evaluate(async () => { await nova('lps'); const t = document.getElementById('lps-mereni-body'); t.innerHTML = ''; for (let i = 0; i < 3; i++) addLpsMereni(); t.rows[0].querySelector('input').value = 'ZS5'; aktivniTabBar().querySelector('[data-tab="lps-mereni"]').click(); });
    const h = await p.$('#lps-mereni-body tr:nth-child(1) .drag-handle'), c = await p.$('#lps-mereni-body tr:nth-child(3)');
    if (h) { const a = await h.boundingBox(), d = await c.boundingBox(); await p.mouse.move(a.x + 3, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 6, a.y + a.height / 2 + 6, { steps: 3 }); await p.mouse.move(d.x + 60, d.y + d.height - 3, { steps: 8 }); await p.mouse.up(); await w(200); }
    const tah = await p.evaluate(() => Array.from(document.getElementById('lps-mereni-body').rows).map(t => t.querySelector('input').value).join());
    ok('LPS: přetažení myší — ZS5 na konec', tah === '1,2,ZS5', tah);

    const m = await p.evaluate(async () => {
      const o = {}; await nova('elektro'); const ed = document.getElementById('f_popis').__richEd, ta = document.getElementById('f_popis');
      const T = 'Platí In<Iz a Zs<Zsmax, dále Ik>Ia. Konec.';
      switchTab(ta.closest('.tab-panel').id.slice(4), aktivniTabBar().querySelector('[data-tab="' + ta.closest('.tab-panel').id.slice(4) + '"]')); ed.focus(); document.execCommand('insertText', false, T); o.psani = [ed.innerText.trim(), richText(ta.value)];
      const dt = new DataTransfer(); dt.setData('text/plain', ' Vloženo a<b>c a x<y.'); ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); o.vloz = richText(ta.value);
      const D = getData(); Object.assign(D, { ev_cislo: 'RE<9', popis: T + '\n\n<strong>Tučně In<Iz</strong> a <span style="color:#c0392b">červeně</span> a **postaru**', predmet_je: T, predmet_neni: T, zhodnoceni: T, prilohy: T, druh: 'Mimořádná', duvod_mimoradne: T, nadpis_vlastni: 'Nadpis In<Iz <strong>tučně</strong>', nadpis_doplnek: 'Doplněk In<Iz', podnadpis_vlastni: 'Pod In<Iz<br>řádek 2', posudek_vlastni: 'Posudek Zs<Zsmax vyhovuje. <em>Kurzíva</em>', zavady: [{ kod: 'C1', popis: T, dalsi: T, norma: 'ČSN' }] });
      nacistData(D); o.pole = [document.getElementById('f_popis').__richEd.innerText, document.getElementById('f_popis').value === D.popis, document.getElementById('f_posudek_vlastni').value]; const b = await pdf(), t = b.innerText; o.kolik = t.split('In<Iz a Zs<Zsmax, dále Ik>Ia. Konec.').length - 1;
      o.h1 = b.querySelector('.ptitle h1').innerHTML; o.pp = b.querySelector('.ptitle p').innerHTML; o.pos = Array.from(b.querySelectorAll('.pbox')).filter(x => /Posudek/.test(x.textContent))[0].innerHTML; o.hl = b.querySelectorAll('.a4-hbox')[2].textContent;
      o.form = [/<strong>Tučně In&lt;Iz<\/strong>/.test(b.innerHTML), /<span style="color: ?rgb\(192, ?57, ?43\)">červeně<\/span>/.test(b.innerHTML), /<strong>postaru<\/strong>/.test(b.innerHTML)];
      o.f = ['a<b>c</b>', 'x<b a>y', '<strong>t</strong><br>r', '<div>o1</div><div>o2</div>', '<b style="color:red">x</b>', '<font color="#ff0000">f</font>', 'R&D', '5 < 6', '<', 'a<', '<!-- k -->', '<h1>N</h1>', '<img src=x>', 'I<n'].map(x => richHtml(x)); return o;
    });
    ok('„<" psaní i vložení do pole: text celý', m.psani.every(x => x === 'Platí In<Iz a Zs<Zsmax, dále Ik>Ia. Konec.') && /Vloženo a<b>c a x<y\.$/.test(m.vloz), [m.psani, m.vloz]);
    ok('„<" ze souboru: v editoru celý text, hodnota pole beze změny', /In<Iz a Zs<Zsmax, dále Ik>Ia\. Konec\./.test(m.pole[0]) && m.pole[1] && /Zs<Zsmax vyhovuje/.test(m.pole[2]), m.pole);
    ok('„<" v PDF: všechna pole s textem celá', m.kolik >= 7, m.kolik);
    ok('„<" ve vlastním nadpisu, doplňku, podnadpisu a posudku, formátování funguje', m.h1 === 'Nadpis In&lt;Iz <strong>tučně</strong>' && m.pp === 'Doplněk In&lt;Iz\nPod In&lt;Iz<br>řádek 2' && m.pos === 'Posudek Zs&lt;Zsmax vyhovuje. <em>Kurzíva</em>', [m.h1, m.pp, m.pos]);
    ok('číslo zprávy v záhlaví PDF je text', m.hl === 'RE<9', m.hl);
    ok('tučně, barva a dřívější značky ** beze změny', m.form.every(Boolean), m.form);
    ok('povolené značky fungují, ostatní „<" je znak', JSON.stringify(m.f) === JSON.stringify(['a<strong>c</strong>', 'x&lt;b a&gt;y', '<strong>t</strong>\nr', 'o1\no2', '<strong>x</strong>', '<span style="color:#ff0000">f</span>', 'R&amp;D', '5 &lt; 6', '&lt;', 'a&lt;', '&lt;!-- k --&gt;', '&lt;h1&gt;N&lt;/h1&gt;', '&lt;img src=x&gt;', 'I&lt;n']), m.f);
    ok('LPS a „<": žádná chyba v konzoli', !p.chyby.length, p.chyby);
  },

  // ── S. Starší zprávy a rozvaděče proti v9.184 ─────────────────────────
  s: async b => {
    const p = await stranka(b, STARY), q = await stranka(b, PORT);
    for (const [t, pt] of [['elektro', 'dum'], ['elektro', 'prumysl'], ['elektro', 'nabijeni'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']]) {
      const D = await p.evaluate(async ([t, pt, st]) => {
        await nova(t, pt); (0, eval)(st);
        document.querySelectorAll('#screen-form input[type="text"], #screen-form textarea').forEach((e, i) => { if (!e.value && !e.readOnly && !/_vlastni$|f_ev_cislo/.test(e.id)) e.value = 'Text ' + i; });
        document.querySelectorAll('#lps-mereni-body tr').forEach((t, i) => { t.querySelector('input').value = i + 1; });   // vlastní P.č. se od v9.185 záměrně nepřepisuje
        document.getElementById('f_popis').value = 'Odstavec <strong>tučně</strong> a <span style="color:rgb(192, 57, 43)">barva</span>\n\n**starší** __zápis__ R&D 5 &lt; 6'; document.getElementById('f_nadpis_vlastni').value = 'Vlastní „nadpis" & spol.'; document.getElementById('f_posudek_vlastni').value = 'Vlastní <strong>posudek</strong><br>druhý řádek';
        zavadaVlozit({ kod: 'C2', popis: 'Závada <em>k</em>', dalsi: 'd', norma: 'n', fotky: [] });
        const D = getData(); D.ev_cislo = 'RE-26-7001'; ['prohlídka', 'zkouseni', 'celkovy_vysledek', 'zkousky'].forEach(k => { delete D[k]; }); return JSON.parse(JSON.stringify(D));   // starší zpráva: klíče výsledků chybí
      }, [t, pt, STARE_VYSLEDKY]);
      const f = async ([D, t]) => {
        archiv.length = 0; archiv.push({ uid: 'st1', typ: t, ev_cislo: D.ev_cislo, misto: D.misto, stav: '', data: JSON.parse(JSON.stringify(D)) }); const pred = JSON.stringify(archiv[0].data);
        otevritZpravu(0); await new Promise(r => setTimeout(r, 80)); const beze = JSON.stringify(archiv[0].data) === pred, G = JSON.stringify(getData(), (k, v) => k === 'timestamp' ? undefined : v).replace(/"rcd-\d+"/g, '"rcd"');
        let h; if (t === 'spotrebice') { spotrebiceNahled(); await new Promise(r => setTimeout(r, 100)); h = document.getElementById('spotrebice-pdf-pages').innerHTML; spotrVsechnyNahled(); await new Promise(r => setTimeout(r, 100)); h += document.getElementById('spotrebice-pdf-pages').innerHTML; }
        else h = (await pdf()).innerHTML; return { beze, G, h };
      };
      const A = await p.evaluate(f, [D, t]), B = await q.evaluate(f, [D, t]);
      ok('starší ' + t + ' ' + pt + ': otevření data nezmění a formulář vrací totéž co v9.184', B.beze && A.G === B.G, (i => [B.beze, A.G.slice(i - 80, i + 100), B.G.slice(i - 80, i + 100)])([...A.G].findIndex((c, i) => c !== B.G[i])));
      if (t !== 'spotrebice') { A.h = await spojStrany(q, A.h); B.h = await spojStrany(q, B.h); }
      const i = [...A.h].findIndex((c, i) => c !== B.h[i]);
      ok('starší ' + t + ' ' + pt + ': PDF znak po znaku stejné (mimo seznam zkoušek v kapitole 1)', A.h === B.h && A.h.length > 3000, [A.h.slice(i - 80, i + 120), B.h.slice(i - 80, i + 120)]);
    }
    // Porovnání nezávisí na zlomu stran: totéž PDF vynuceně zalomené jinak je stejné, změněný text, pořadí i styl ne
    {
      const D = await q.evaluate(async () => { await nova('stroje', 'stroje'); document.getElementById('f_popis').value = POPIS_STROJE; addZavada(); document.querySelector('.zavada-item textarea').value = 'Vada'; const D = JSON.parse(JSON.stringify(getData())), m = D.stroje.seznam[0].mereni; for (let i = 0; i < 50; i++) m.push({ rowtype: 'stroj-polozka', text: 'Další měření ' + i, hodnota: '', jednotka: 'Ω' }); return D; });
      const sOdst = mm => q.evaluate(async ([D, mm]) => { let s = document.getElementById('zk-odst'); if (!s) { s = document.createElement('style'); s.id = 'zk-odst'; document.head.appendChild(s); } s.textContent = '#pdf-pages .a4:not(.a4-titulni) .a4-footer{padding-top:' + mm + 'mm}'; nacistData(JSON.parse(JSON.stringify(D))); const b = await pdf(), r = [b.querySelectorAll('.a4').length, b.innerHTML, b.querySelectorAll('[data-pokracovani]').length]; s.textContent = ''; return r; }, [D, mm]);
      const R = []; for (const mm of [0, 12, 30, 45, 60]) R.push(await sOdst(mm));
      const N = []; for (const r of R) N.push(await spojStrany(q, r[1]));
      ok('porovnání: jiný počet stran i rozdělené tabulky dají stejný obsah', new Set(R.map(r => r[0])).size > 1 && R.some(r => r[2]) && new Set(R.map(r => r[1])).size > 1 && new Set(N).size === 1, [R.map(r => [r[0], r[2]]), N.map(x => x.length)]);
      const h = R[0][1], zm = [h.replace('hlavní vypínač', 'hlavni vypínač'), h.replace(/(<tr[^>]*>(?:(?!<\/tr>)[\s\S])*technická dokumentace[\s\S]*?<\/tr>)([\s\S]*?<\/tr>)/, '$2$1'), h.replace('font-size:9.5pt', 'font-size:9.6pt').replace('font-size: 9.5pt', 'font-size: 9.6pt')], M = [];
      for (const x of zm) M.push(x !== h && await spojStrany(q, x) !== N[0]);
      ok('porovnání: změněné písmeno, pořadí řádků tabulky i styl pozná', M.every(Boolean), M);
    }
    // Kratší poznámka může ušetřit stranu protokolu: porovná se obsah stran za sebou bez čísla strany, záhlaví zvlášť
    const KON = /<\/div><div class="dok-pdf-paticka">(?:(?!<\/div>).)*<\/div><\/div><div class="a4 a4-dok[^>]*>(<div class="dok-pdf-zahlavi">(?:(?!<\/div>).)*<\/div>)?<div class="dok-pdf-obsah">/g;
    const obsahDok = h => h.replace(KON, '').replace(/Strana \d+ \/ \d+/g, 'Strana #'), zahlDok = h => [...new Set([...h.matchAll(/<div class="dok-pdf-zahlavi">(.*?)<\/div>/g)].map(m => m[1]))].join('|');
    // Rozvaděč bez chrániče (v9.184 → teď): 11.10 bez tlačítka T, zbytek PDF znak po znaku; vlastní text zůstane
    for (const typ of ['rozv', 'psc', 'zs']) {
      const f = async x => { await dokUlozitZmeny(); DOK.dokumenty = [JSON.parse(JSON.stringify(x))]; await dokZapsat(); const pred = JSON.stringify(DOK.dokumenty[0].data); await dokOtevrit(x.uid); rozvZalozkaNastavit('dok'); rozvZalozkaNastavit('navrh'); await dokUlozitOtevreny(); const po = JSON.stringify(dokNajit(x.uid).data); await dokNahled(); const h = document.getElementById('dok-pdf-pages').innerHTML; showScreen('dok-form'); return { beze: pred === po, h }; };
      const vyrob = vl => p.evaluate(async ([typ, vl]) => { await zaloz(typ); rozvZalozkaNastavit('navrh'); rozvZmena('bez', () => { __rz.rady[0].prvky = __rz.rady[0].prvky.filter(x => x.p.kat !== 'FI'); }); rozvZalozkaNastavit('dok'); hotovo(); if (vl) dk('ko.p.k11_10', vl); await dokUlozitOtevreny(); return JSON.parse(JSON.stringify(dokNajit(__dokOtevreny.uid))); }, [typ, vl]);
      const x = await vyrob(''), A = await p.evaluate(f, x), B = await q.evaluate(f, x), T = '; funkční zkouška chráničů tlačítkem T';
      ok(typ + ' bez chrániče: 11.10 tlačítko T nezmiňuje, ostatní PDF znak po znaku jako v9.184, data beze změny', B.beze && A.h.split(T).length === 2 && !/tlačítkem T/.test(B.h) && />úplnost štítku a dokumentace</.test(B.h) && obsahDok(A.h.replace(T, '')) === obsahDok(B.h), [B.beze, A.h.split(T).length, (i => [A.h.replace(T, '').slice(i - 100, i + 100), B.h.slice(i - 100, i + 100)])([...B.h].findIndex((c, i) => c !== [...A.h.replace(T, '')][i]))]);
      ok(typ + ' bez chrániče: záhlaví stran beze změny', zahlDok(A.h) === zahlDok(B.h));
      const VL = 'zkouška chrániče v předřazeném rozvaděči tlačítkem T', y = await vyrob(VL), C = await q.evaluate(f, y);
      ok(typ + ' bez chrániče: text, který technik napsal sám, zůstane', C.beze && C.h.includes('>' + VL + '<'));
      const z = await q.evaluate(async typ => { await zaloz(typ); const a = dokForm().querySelector('[data-dk="ko.p.k11_10"]').value; vse('vyhovuje'); const b = protokol()['11.10'][1]; rozvZmena('bez', () => { __rz.rady[0].prvky = __rz.rady[0].prvky.filter(x => x.p.kat !== 'FI'); }); rozvZalozkaNastavit('dok'); return [a, b, dokForm().querySelector('[data-dk="ko.p.k11_10"]').value, protokol()['11.10'][1]]; }, typ);
      ok(typ + ': s chráničem se tlačítko T uvede, po jeho odebrání zmizí', /tlačítkem T \(-FI1\)$/.test(z[0]) && z[1] === z[0] && z[2] === 'úplnost štítku a dokumentace' && z[3] === z[2], z);
    }
    // Rozvaděče z v9.184: vše vyhovuje, bez „__" → PDF i data stejné
    for (const typ of ['rozv', 'psc', 'zs']) {
      const x = await p.evaluate(async typ => { await zaloz(typ); hotovo(); await dokUlozitOtevreny(); return JSON.parse(JSON.stringify(dokNajit(__dokOtevreny.uid))); }, typ);
      const f = async x => { await dokUlozitZmeny(); DOK.dokumenty = [JSON.parse(JSON.stringify(x))]; await dokZapsat(); const pred = JSON.stringify(DOK.dokumenty[0].data); await dokOtevrit(x.uid); rozvZalozkaNastavit('dok'); rozvZalozkaNastavit('navrh'); await dokUlozitOtevreny(); const po = JSON.stringify(dokNajit(x.uid).data); await dokNahled(); return { beze: pred === po, h: document.getElementById('dok-pdf-pages').innerHTML }; };
      const A = await p.evaluate(f, x), B = await q.evaluate(f, x), i = [...A.h].findIndex((c, i) => c !== B.h[i]);
      ok('rozvaděč ' + typ + ' z v9.184: otevření, záložky a uložení data nezmění', B.beze);
      ok('rozvaděč ' + typ + ' z v9.184 s vyhovujícím ověřením: celé PDF znak po znaku stejné', A.h === B.h && A.h.length > 5000, [A.h.slice(i - 80, i + 120), B.h.slice(i - 80, i + 120)]);
    }
    ok('starší data: žádná chyba v konzoli', !q.chyby.length, q.chyby);
  }
};

(async () => {
  const b = await chromium.launch();
  await Promise.all(JEN.split('').map(k => casti[k](b).catch(e => ok('část ' + k + ' doběhla', false, e.message.slice(0, 700)))));
  await b.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
