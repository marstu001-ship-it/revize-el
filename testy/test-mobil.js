// Mobil — program musí jít ovládat na telefonu (360–414 px na výšku
// i telefon na šířku). Projde všechny obrazovky, záložky každého typu zprávy,
// dialogy, nabídky a bubliny a u každého stavu hledá:
//   posun-stránky   stránka je širší než displej (vodorovný posun celé stránky)
//   přesah          prvek leze za kraj displeje (a nejde k němu doscrollovat)
//   oříznuto        text uříznutý (overflow hidden / text-overflow) nebo
//                   rozbalovátko užší než zvolená hodnota
//   přetéká         text leze z prvku přes sousední (overflow visible)
//   nedosažitelné   ovládací prvek, na který nejde doscrollovat ani klepnout
//   zakryto         ovládací prvek trvale zakrytý pevně umístěným prvkem
//   pevný-prvek     pevně umístěný prvek zabírá velkou část displeje
//   mimo-obrazovku  dialog / nabídka / bublina se otevřela za krajem displeje
//   písmo<16        vstupní pole s písmem pod 16 px (iPhone při klepnutí přiblíží)
//   malý-prvek      ovládací prvek menší než 40 × 40 px
//   nalepené        dva ovládací prvky blíž než 4 px (a menší než 44 px ve směru, kde sousedí)
// Povolená výjimka: obsah uvnitř rámečku s vlastním vodorovným posunem
// (tabulka měření, náhled A4…) — je dosažitelný posunem rámečku. Takové
// rámečky se jen vypíšou (vnitrniPosun), nepočítají se jako problém.
//
// REZIM=test (výchozí)   ✅/❌ za každý stav a šířku — součást regrese
// REZIM=soupis           navíc JSON + snímky (375 px) do $VYSTUP
// REZIM=pc               jen snímky celé stránky v 1366 a 1920 px do $VYSTUP
// REZIM=pcstyly          v 1366 a 1920 px otisk spočítaných stylů a polohy KAŽDÉHO
//                        prvku v každém stavu do $VYSTUP/styly.json (porovnání PC
//                        před a po úpravě bez šumu z rasterizace snímků)
// Všechna data vymyšlená. Čas a náhoda jsou zmrazené (shodné snímky).
const { chromium } = require('./pw');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8901;
const REZIM = process.env.REZIM || 'test';
const VYSTUP = process.env.VYSTUP || path.join(__dirname, '_beh', 'mobil');
const JEN = process.env.STAVY ? new RegExp(process.env.STAVY) : null;
const VPJEN = process.env.VP ? process.env.VP.split(',') : null;
const MOBIL = [
  { n: '360', w: 360, h: 740 }, { n: '375', w: 375, h: 812 }, { n: '390', w: 390, h: 844 },
  { n: '414', w: 414, h: 896 }, { n: 'na šířku', w: 844, h: 390 },
];
const PC = [{ n: '1366', w: 1366, h: 768 }, { n: '1920', w: 1920, h: 1080 }];
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));

// ── v prohlížeči: data, úklid, kontrola ─────────────────────────────────
function pomocnik() {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const nastav = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } };
  const bunka = (tr, sl, v) => { const i = fillCilovyInput(tr, sl); if (i) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } };
  const M = window.__M = {};
  M.w = w;
  M.akce = (jmeno, koren) => {
    const el = Array.from((koren || document).querySelectorAll('[data-action="' + jmeno + '"]')).find(e => e.offsetParent !== null || e.getClientRects().length);
    if (el) el.click();
    return !!el;
  };
  M.fixture = async () => {
    localStorage.clear(); archiv.length = 0; STORE.archiv = archiv;
    Object.assign(STORE.technik = STORE.technik || {}, { jmeno: 'Jan Vymyšlený', osvedceni: '1234/5/26/EZ-E2A', telefon: '+420 600 000 000',
      email: 'jan.vymysleny@example.cz', mesto: 'Kyjov', ico: '12345678' });
    // ELEKTRO — průmysl, dva rozváděče provázané, chránič, jiný řádek, závady
    aktPodtyp = 'prumysl'; novaZprava('elektro'); await w(250);
    nastav('f_ev_cislo', 'RE-26-0101');
    nastav('f_misto', 'Vymyšlená výrobní hala 3 – lisovna a sklad hotových výrobků');
    nastav('f_adresa', 'Průmyslová 1234/56, 697 01 Kyjov');
    nastav('f_provozovatel', 'Vymyšlená strojírna s.r.o., Průmyslová 1234/56, 697 01 Kyjov, IČO 12345678');
    switchTab('mereni');
    let karta = document.querySelector('#rozvadece-container [data-rozvadec-id]');
    karta.querySelector('.rozv-nazev').value = 'RH';
    let tb = karta.querySelector('tbody');
    while (tb.querySelectorAll('tr[data-rowtype="obvod"]').length < 4) addMereniRowTo(tb);
    const ob = Array.from(tb.querySelectorAll('tr[data-rowtype="obvod"]'));
    [['Světla kancelář', 'B', '10', '', '0,85'], ['Zásuvky dílna – pracovní stůl u okna', 'B', '16', '', '2,50'],
     ['Koupelna', 'B', '16', '0,03', '2,50'], ['Vývod do RS1', 'C', '32', '', '0,40']].forEach((d, i) => {
      bunka(ob[i], 1, d[0]); bunka(ob[i], 2, 'OEZ LTN'); bunka(ob[i], 3, d[1]); bunka(ob[i], 4, d[2]); bunka(ob[i], 5, d[3]); bunka(ob[i], 7, d[4]);
      bunka(ob[i], 8, '>20'); bunka(ob[i], 15, 'CYKY-J 3×2,5');
    });
    addRcdRow(karta.querySelector('[data-action="addRcdRow"]') || null);
    M.akce('addInfoRow', karta);
    addRozvadec(); await w(50);
    const karty = document.querySelectorAll('#rozvadece-container [data-rozvadec-id]');
    const k2 = karty[karty.length - 1];
    k2.querySelector('.rozv-nazev').value = 'RS1';
    const uid2 = k2.dataset.rozvUid;
    if (uid2 && typeof napajiZapsat === 'function') napajiZapsat(ob[3], [uid2], []);
    if (typeof stromZajistitTlacitka === 'function') stromZajistitTlacitka();
    addZavada(); addZavada();
    const zt = document.querySelectorAll('#zavady-list .zavada-item textarea');
    if (zt[0]) zt[0].value = 'V rozváděči RH chybí označení obvodů a schéma zapojení, kryty nejsou zajištěny proti otevření nepovolanou osobou.';
    addDokumentace();
    window.__formDirty = false; saveToArchiv();
    // LPS
    aktPodtyp = 'lps'; novaZprava('lps'); await w(250);
    nastav('f_ev_cislo', 'RE-26-0102'); nastav('f_misto', 'Vymyšlený rodinný dům s garáží');
    nastav('f_adresa', 'Polní 12, 697 01 Kyjov');
    for (let i = 0; i < 3; i++) M.akce('addLpsMereni') || (typeof addLpsMereni === 'function' && addLpsMereni());
    window.__formDirty = false; saveToArchiv();
    // STROJE
    aktPodtyp = 'dum'; novaZprava('stroje'); await w(250);
    nastav('f_ev_cislo', 'RS-26-0001'); nastav('f_misto', 'Vymyšlená kuchyně školní jídelny');
    document.querySelectorAll('#stroje-blok input[type=text]').forEach((e, i) => { if (i < 6 && !e.value) e.value = ['Konvektomat', 'CPC 61', 'Vymyšlený výrobce a.s.', 'VC-0001', '2019', 'Kuchyně'][i]; });
    window.__formDirty = false; saveToArchiv();
    // SPOTŘEBIČE
    novaZprava('spotrebice'); await w(250);
    nastav('f_ev_cislo', 'RSP-26-0001'); nastav('f_misto', 'Vymyšlená kancelář – 2. patro');
    for (let i = 0; i < 3; i++) addSpotrebic();
    window.__formDirty = false; saveToArchiv();
    // TVORBA DOKUMENTACE — protokol o určení vnějších vlivů se dvěma skupinami
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('pouvv');
    const f = dokForm(), dk = (s, v, r) => { const e = (r || f).querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    dk('[data-dk="stavba"]', 'Vymyšlená administrativní budova s dlouhým názvem stavby'); dk('[data-dk="investor.nazev"]', 'Vymyšlená stavební s.r.o.');
    dk('[data-dk="misto"]', 'Polní 12, 697 01 Kyjov'); dk('[data-k="jmeno"]', 'Ing. Petr Vymyšlený'); dk('[data-k="funkce"]', 'projektant');
    let sk = f.querySelector('.dk-skupina');
    dokProstoryVlozit(sk, dokRozborProstoru('101\tKancelář\n102\tChodba'));
    let sel = sk.querySelector('.dk-vzor-vyber'); sel.value = 'vest-kotelna'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    TD_AKCE.tdSkupinaPridat(); sk = f.querySelectorAll('.dk-skupina')[1];
    dokProstoryVlozit(sk, dokRozborProstoru('104 Sprcha'));
    sel = sk.querySelector('.dk-vzor-vyber'); sel.value = 'vest-sprcha'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    await dokUlozitOtevreny();
    // ROZVADĚČ DBO — byt 3+1 ve skříni 3×12
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv');
    dk('[data-dk="oznaceni"]', 'RH1'); dk('[data-dk="stavba"]', 'Byt 3+1, Vymyšlená 12'); dk('[data-dk="investor.nazev"]', 'Petr Smyšlený');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    if (window.__rozvByt) window.__rozvByt();   // testy/rozvadec-byt.js
    await dokUlozitOtevreny();
    __M.rozvRH1 = dokKopie(DOK.dokumenty.find(x => x.uid === window.__dokOtevreny.uid));   // stav „seznam s objekty" seznam rozvaděčů přepisuje — M.rozv si RH1 vrátí
    // ROZVADĚČ PSC — tři pole, DIN segment, montážní deska, sběrnice přes dvě pole
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('psc');
    dk('[data-dk="oznaceni"]', 'RH-hala'); dk('[data-dk="stavba"]', 'Hala Vymyšlená 3');
    ['v-pole-600', 'v-pole-800', 'v-pole-400'].forEach(k => rozvSkrinNastavit(rozvKnihPolozka(k)));
    __rz.pole = 0; __rz.aktRada = 0; ['v-fi-4-40-30-A', 'v-fa-1-B16', 'v-fa-1-B16', 'v-fa-1-B10'].forEach(k => rozvVlozit(k));
    __rz.pole = 1; ['v-qf-3-630', 'v-qs-3-400', 'v-fu-nh00-3'].forEach(k => rozvVlozit(k));
    pscDilAkce(0, 0, 'pridat', 'sbernice'); pscDilAkce(1, 0, 'pridat', 'sbernice');
    pscDilZmena(0, __rz.skrin.pole[0].dily.length - 1, 'spojka', true);
    __rz.vyber = null; __rz.vic = null;
    await dokUlozitOtevreny();
    showScreen('home');
  };
  M.dok = async () => { if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(DOK.dokumenty.find(x => x.typ === 'pouvv').uid); await w(150); };
  M.zrevize = async () => {
    // vymyšlená zpráva jen v paměti (nic se neukládá)
    const o = (c, n, typ, ch, a, x) => Object.assign({ rowtype: 'obvod', napaji: [], c, n, typ, ch, a, idn: '', kabel: '' }, x || {});
    if (!archiv.some(z => z.uid === 'm-zr')) archiv.unshift({ uid: 'm-zr', typ: 'elektro', ev_cislo: 'RE-26-0012', misto: 'Byt Polní 12', datum: '2026-10-19', stav: '',
      data: { typ: 'elektro', ev_cislo: 'RE-26-0012', misto: 'Byt Polní 12', zahajeni: '2026-10-19', provozovatel: 'Jan Vymyšlený\nPolní 12', napetova_soustava: '1NPE ~50Hz 230V / TN-C-S',
        rozvadece: [{ uid: 'm-rh', nazev: 'RH', umisteni: 'Chodba', mereni: [o('1', 'Sporák', 'Hager', 'B', '3x16A'), o('2', 'Vývod RS1', '', 'B', '1x20', { napaji: ['m-rs1'] })] },
          { uid: 'm-rs1', nazev: 'RS1 kuchyň', umisteni: 'Kuchyň', mereni: [o('1', 'Chránič', '', 'A', '40', { rowtype: 'rcd-header', idn: '0,03' }), o('2', 'Zásuvky', '', 'B', '1x16')] }] } });
    dokOtevritSeznam('rozv'); await w(100); TD_AKCE.tdRZRevize(); await w(100);
  };
  // RH1 z fixture, ne „první rozvaděč v seznamu" — jiné stavy seznam mění (seznam s objekty, zakreslení, CAD)
  // a stav by pak závisel na pořadí; každý stav musí jít spustit sám i s filtrem STAVY
  M.rozv = async () => {
    const z = M.rozvRH1, i = z ? DOK.dokumenty.findIndex(x => x.uid === z.uid) : -1;
    if (z) { if (i === -1) DOK.dokumenty.push(dokKopie(z)); else DOK.dokumenty[i] = dokKopie(z); }
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(z ? z.uid : DOK.dokumenty.find(x => x.typ === 'rozv').uid); await w(200);
  };
  M.rlps = async (pln) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rlps'); await w(100);
    if (!pln) return;
    TD_AKCE.tdRlTyp({ getAttribute: () => 'rd' }); await w(100);
    Object.assign(__rl.d.v, { L: '15', W: '20', H: '6', td: '40' }); rlKreslit(); await w(100);
    document.getElementById('toast-wrap') && (document.getElementById('toast-wrap').innerHTML = '');
  };
  M.psc = async () => { if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); var ps = DOK.dokumenty.filter(x => x.typ === 'psc'); await dokOtevrit((ps.find(x => JSON.stringify(x.data || {}).indexOf('"-QF1"') !== -1) || ps[ps.length - 1]).uid); await w(200); document.getElementById('toast-wrap') && (document.getElementById('toast-wrap').innerHTML = ''); };
  M.otevri = async (ev) => {
    const i = archiv.findIndex(z => (z.ev_cislo || (z.data && z.data.ev_cislo)) === ev);
    otevritZpravu(i); await w(400);
    if (window.__formReadOnly) setFormReadOnly(false);
    window.__formDirty = false;
  };
  // Vymyšlená data hlídání závad; původní archiv a nastavení vrátí další úklid.
  M.zodPriprav = async () => {
    const z = JSON.stringify({ a: archiv, p: STORE.zodProtokoly || [], n: STORE.zodNast || {}, t: STORE.technik, r: STORE.pristroje });
    window.__zodObnov = () => { const o = JSON.parse(z); archiv.length = 0; o.a.forEach(x => archiv.push(x)); STORE.archiv = archiv;
      STORE.zodProtokoly = o.p; STORE.zodNast = o.n; STORE.technik = o.t; STORE.pristroje = o.r; __zodForm = null; saveStore(); renderArchiv(); };
    window.__zodFixt({ protokoly: true, zap: true });
    const p = STORE.zodProtokoly.find(x => x.uid === 'zod-a');
    p.radky['1'] = { oprava: 'Poškozený úsek kabelu vyměněn.', kdo: 'Elektro Vzor s.r.o.' };
    p.radky['2'] = { neresit: true };
    p.radky['3'] = { neresit: true, pozn: 'Kovové zábradlí bylo odstraněno, zařízení zrušeno.' };
    saveStore(); renderArchiv();
  };
  M.uklid = async () => {
    ulzPruh();   // pruh úložiště (v9.174) zmizí, stav je v pořádku
    if (window.__zodObnov) { const o = window.__zodObnov; window.__zodObnov = null; o(); }
    document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    document.querySelectorAll('.kt-menu, .sp-volby, .zs-lim-bublina').forEach(e => e.remove());
    if (typeof zsLimBublinaSkryj === 'function') zsLimBublinaSkryj();
    const tl = document.getElementById('txt-lista'); if (tl) tl.style.display = 'none';
    const tw = document.getElementById('toast-wrap'); if (tw) tw.innerHTML = '';
    if (typeof formArchivZapnut === 'function' && formArchivZapnut()) formArchivNastavit(false);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (window.__formReadOnly) setFormReadOnly(false);
    try { localStorage.removeItem('revize_el_rz_info'); } catch (e) {}
    window.__formDirty = false;
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();   // od 2026-12-07 se dokument sám neukládá
    showScreen('home'); window.scrollTo(0, 0); await w(30);
  };

  // ── kontrola ──
  const vid = el => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    return true;
  };
  const GEN = /\d{2,}|^(ns|n|och|chk|rozv|rcd)-/;
  const sig = el => {
    const casti = [];
    let e = el;
    for (let i = 0; i < 3 && e && e !== document.body; i++) {
      let s = e.tagName.toLowerCase();
      if (e.id && !GEN.test(e.id)) { casti.unshift(s + '#' + e.id); break; }
      const cl = Array.from(e.classList).filter(c => !/^(active|open|selected|dirty|saved|zs-lim-(ok|chyba|rcd)|mr-vybrany|row-|fill-|kt-aktivni)/.test(c)).slice(0, 2);
      if (cl.length) s += '.' + cl.join('.');
      if (e.dataset && e.dataset.action) s += '[' + e.dataset.action + ']';
      if (e.type && e.tagName === 'INPUT') s += '[' + e.type + ']';
      casti.unshift(s);
      e = e.parentElement;
    }
    const kontext = el.closest('[id]:not(input):not(textarea):not(select)');
    const k = kontext && kontext !== el && !GEN.test(kontext.id) && casti[0].indexOf('#') === -1 ? '#' + kontext.id + ' … ' : '';
    return k + casti.join(' > ');
  };
  const popis = el => (el.getAttribute('aria-label') || el.title || el.placeholder || el.value || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const posunPredek = el => {
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && a.scrollWidth > a.clientWidth + 1) return a;
    }
    return null;
  };
  // Prvek celý mimo viditelnou část předka s vlastním posunem (položka dlouhého
  // seznamu odrolovaná pryč) není vidět — nemůže být „nalepený" na nic.
  const vRameci = el => {
    const r = el.getBoundingClientRect();
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (r.bottom <= q.top || r.top >= q.bottom || r.right <= q.left || r.left >= q.right) return false;
    }
    return true;
  };
  const pevnyPredek = el => {
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const p = getComputedStyle(a).position;
      if (p === 'fixed' || (p === 'sticky' && !a.closest('table'))) return a;
    }
    return null;
  };
  const TEXTOVE = /^(text|search|email|tel|url|number|password|date|time|datetime-local|month|week|)$/;
  const jeCil = el => {
    const t = el.tagName;
    if (t === 'BUTTON' || t === 'SELECT' || t === 'TEXTAREA' || t === 'SUMMARY') return true;
    if (t === 'A' && el.hasAttribute('href')) return true;
    if (t === 'INPUT') return el.type !== 'hidden';
    if (el.getAttribute('role') === 'button') return true;
    if (el.isContentEditable && el.getAttribute('contenteditable') === 'true') return true;
    if (el.dataset.action && t !== 'TR' && t !== 'TD' && t !== 'DIV' && t !== 'TH' && t !== 'TABLE' && t !== 'LI') return true;
    if (el.dataset.action && (t === 'TH' || t === 'DIV')) return getComputedStyle(el).cursor === 'pointer';
    return false;
  };
  // Plocha, na kterou se dá klepnout: u zaškrtávátka i jeho popisek
  const plocha = el => {
    let r = el.getBoundingClientRect();
    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
      const lab = el.closest('label') || (el.id && document.querySelector('label[for="' + el.id + '"]'));
      if (lab && vid(lab)) {
        const q = lab.getBoundingClientRect();
        r = { left: Math.min(r.left, q.left), top: Math.min(r.top, q.top), right: Math.max(r.right, q.right), bottom: Math.max(r.bottom, q.bottom) };
        r.width = r.right - r.left; r.height = r.bottom - r.top;
      }
    }
    return r;
  };
  const vRadku = el => {   // odkaz uprostřed textu (WCAG výjimka)
    if (el.tagName !== 'A') return false;
    const p = el.parentElement;
    return p && getComputedStyle(el).display === 'inline' && (p.textContent || '').trim().length > (el.textContent || '').trim().length + 15;
  };
  M.kontrola = async (o) => {
    const VW = o.vw, VH = o.vh;
    const koren = o.koren ? document.querySelector(o.koren) : null;
    const korenEl = koren || document.querySelector('.screen.active') || document.body;
    const pr = [];
    const add = (kat, el, extra) => pr.push({ kat, sig: typeof el === 'string' ? el : sig(el), text: typeof el === 'string' ? '' : popis(el), extra: extra || '' });
    const vnitrni = new Set();
    // 1) posun celé stránky
    const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    if (sw > VW + 1) add('posun-stránky', 'stránka', sw + ' px');
    // prvky v kořeni (+ topbar a pevné prvky, když kořen není dialog)
    const vse = Array.from(korenEl.querySelectorAll('*'));
    if (!koren) {
      document.querySelectorAll('.topbar, .topbar *, #stavovy-radek, #stavovy-radek *, .voice-fab, .form-archiv, .form-archiv *').forEach(e => vse.push(e));
    } else vse.unshift(koren);
    const vid2 = new Map();
    const jeVid = e => { if (!vid2.has(e)) vid2.set(e, vid(e)); return vid2.get(e); };
    // 2) přesah a oříznutí
    for (const el of vse) {
      if (!jeVid(el)) continue;
      const t = el.tagName;
      if (t === 'OPTION' || t === 'SCRIPT' || t === 'STYLE' || t === 'BR') continue;
      const r = el.getBoundingClientRect();
      if (r.right > VW + 1 || r.left < -1) {
        const sp = posunPredek(el);
        const sr = sp && sp.getBoundingClientRect();
        if (sp && sr.left >= -1 && sr.right <= VW + 1) vnitrni.add(sig(sp));
        else if (!pevnyPredek(el) || getComputedStyle(pevnyPredek(el)).pointerEvents !== 'none') {
          const rp = el.parentElement && el.parentElement.getBoundingClientRect();
          const rodicLeze = rp && (rp.right > VW + 1 || rp.left < -1) && el.parentElement !== document.body;
          if (!rodicLeze) add('přesah', el, Math.round(r.left) + '–' + Math.round(r.right) + ' px');
        }
      }
      if (t === 'SELECT' && el.selectedIndex >= 0) {
        // rozbalovátko užší než zvolená hodnota (vidět jen šipka nebo kus textu)
        const cs = getComputedStyle(el);
        const ctx = (M.__cv = M.__cv || document.createElement('canvas')).getContext('2d');
        ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        const w = ctx.measureText(el.options[el.selectedIndex].text).width;
        const volno = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 18;
        // Dlouhou volbu zkrátí i nativní rozbalovátko telefonu — vadou je,
        // když není vidět aspoň 80 px textu (nebo celý kratší text).
        if (volno + 2 < Math.min(w, 80)) add('oříznuto', el, 'rozbalovátko ' + Math.round(w) + '/' + Math.round(volno) + ' px');
      }
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || t === 'IMG' || t === 'CANVAS' || t === 'svg' || el.closest('svg')) continue;
      const cs = getComputedStyle(el);
      const txt = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()) || el.children.length === 0 && el.textContent.trim();
      if (!txt) continue;
      if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 1) add('oříznuto', el, 'šířka ' + el.clientWidth + '/' + el.scrollWidth);
      else if (cs.overflowX === 'visible' && cs.display !== 'inline' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && !(cs.overflowY === 'auto' || cs.overflowY === 'scroll'))
        add('přetéká', el, 'text ' + el.scrollWidth + ' px v ' + el.clientWidth + ' px');
      else if ((cs.overflowY === 'hidden' || cs.overflowY === 'clip') && el.scrollHeight > el.clientHeight + 2) add('oříznuto', el, 'výška ' + el.clientHeight + '/' + el.scrollHeight);
    }
    // 3) písmo, velikost, rozestupy
    // Zakázaný prvek (dokončená zpráva) ani prvek bez reakce na dotyk
    // se ovládat nedá — nepočítá se jako ovládací.
    const cile = vse.filter(e => jeVid(e) && jeCil(e) && !e.disabled && getComputedStyle(e).pointerEvents !== 'none');
    const plochy = new Map();
    for (const el of cile) {
      const t = el.tagName;
      if ((t === 'INPUT' && TEXTOVE.test(el.type)) || t === 'SELECT' || t === 'TEXTAREA' || (el.isContentEditable && el.getAttribute('contenteditable') === 'true')) {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 16) add('písmo<16', el, fs + ' px');
      }
      if (vRadku(el)) continue;
      const r = plocha(el);
      plochy.set(el, r);
      if (r.width < 40 - 0.5 || r.height < 40 - 0.5) add('malý-prvek', el, Math.round(r.width) + '×' + Math.round(r.height));
    }
    // Buňky tabulky (včetně záhlaví) sousedí jako v Excelu, to vadu nedělá;
    // pevně umístěné prvky (mikrofon) se posouvají přes obsah — u nich
    // rozhoduje kontrola „zakryto", ne sousedství.
    const seznam = Array.from(plochy.entries()).filter(([el]) => !(el.closest('td, th') && el.closest('table')) && !pevnyPredek(el) && vRameci(el));
    for (let i = 0; i < seznam.length; i++) for (let j = i + 1; j < seznam.length; j++) {
      const [a, ra] = seznam[i], [b, rb] = seznam[j];
      if (a.contains(b) || b.contains(a)) continue;
      const la = a.closest('label'), lb = b.closest('label');
      if ((la && (la.contains(b))) || (lb && lb.contains(a))) continue;
      const dx = Math.max(0, rb.left - ra.right, ra.left - rb.right);
      const dy = Math.max(0, rb.top - ra.bottom, ra.top - rb.bottom);
      // Těsně u sebe nevadí, když je každý dost velký ve směru, ve kterém
      // sousedí (položky nabídky pod sebou, každá aspoň 44 px vysoká).
      const podSebou = dx === 0, vedle = dy === 0;
      const dost = (podSebou && ra.height >= 44 && rb.height >= 44) || (vedle && !podSebou && ra.width >= 44 && rb.width >= 44);
      if (dx < 4 && dy < 4 && !dost) {
        const s = [sig(a), sig(b)].sort();
        add('nalepené', s[0] + ' ↔ ' + s[1]);
      }
    }
    // 4) dialog / nabídka / bublina mimo obrazovku
    if (koren) {
      const box = koren.classList.contains('modal-overlay') ? (koren.querySelector('.modal') || koren.firstElementChild) : koren;
      const r = box.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > VW + 1 || r.bottom > VH + 1) add('mimo-obrazovku', box, Math.round(r.left) + ',' + Math.round(r.top) + '–' + Math.round(r.right) + ',' + Math.round(r.bottom));
    }
    // 5) pevné prvky, které zabírají displej
    if (!koren) {
      document.querySelectorAll('body *').forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
        if (el.closest('table') || el.closest('.modal-overlay')) return;
        if (!vid(el)) return;
        const r = el.getBoundingClientRect();
        const vyska = Math.min(r.bottom, VH) - Math.max(r.top, 0);
        if (vyska > VH * 0.25 && (r.width > VW * 0.5)) add('pevný-prvek', el, Math.round(vyska) + ' px');
      });
    }
    // 6) dosažitelnost — doscrollovat a klepnout (jako prst)
    const sx = window.scrollX, sy = window.scrollY;
    const ulozene = [];
    for (const el of cile) {
      if (!el.isConnected || !vid(el)) continue;
      // posun rámečků, které se scrollIntoView pohnou, se po kontrole vrátí
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (a.scrollLeft || a.scrollTop) ulozene.push([a, a.scrollLeft, a.scrollTop]);
      el.scrollIntoView({ block: 'center', inline: 'center' });
      // klepne se do VIDITELNÉ části (průnik s displejem a s rámečky, které
      // obsah ořezávají) — široký prvek může přečnívat přes kraj rámečku
      let r = el.getBoundingClientRect();
      let x0 = Math.max(r.left, 0), x1 = Math.min(r.right, VW), y0 = Math.max(r.top, 0), y1 = Math.min(r.bottom, VH);
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const q = a.getBoundingClientRect();
          x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); y0 = Math.max(y0, q.top); y1 = Math.min(y1, q.bottom);
        }
      }
      const mimo = x1 - x0 < 1 || y1 - y0 < 1;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const h = mimo ? null : document.elementFromPoint(cx, cy);
      const lab = h && h.closest && h.closest('label');
      const ok = h && (h === el || el.contains(h) || (lab && (lab.contains(el) || (el.id && lab.htmlFor === el.id))));
      if (!ok) {
        const pv = h && pevnyPredek(h);
        if (pv && !pv.contains(el) && !(koren && koren.contains(pv) && pv === koren)) add('zakryto', el, 'zakrývá ' + sig(pv));
        else add('nedosažitelné', el, h ? 'na místě je ' + sig(h) : 'mimo displej');
      }
    }
    ulozene.reverse().forEach(([a, l, t]) => { a.scrollLeft = l; a.scrollTop = t; });
    window.scrollTo(sx, sy);
    // sloučit stejné
    const m = new Map();
    pr.forEach(p => { const k = p.kat + '|' + p.sig; if (!m.has(k)) m.set(k, Object.assign({ pocet: 0 }, p)); m.get(k).pocet++; });
    return { problemy: Array.from(m.values()), vnitrniPosun: Array.from(vnitrni) };
  };
}

// ── stavy ───────────────────────────────────────────────────────────────
// Každý stav: { id, skupina, krok(p) [, koren] }. `koren` = co se kontroluje
// (dialog, nabídka); bez něj aktivní obrazovka + lišta + pevné prvky.
const E = (f, ...a) => p => p.evaluate(f, ...a);

async function rozbalitZalozky(p) {
  // seznam záložek pro každý typ zprávy (podle viditelné lišty)
  const out = {};
  for (const ev of ['RE-26-0101', 'RE-26-0102', 'RS-26-0001', 'RSP-26-0001']) {
    out[ev] = await p.evaluate(async (ev) => {
      await __M.otevri(ev);
      const bar = aktivniTabBar();
      return { typ: aktTyp, taby: bar ? Array.from(bar.querySelectorAll('.tab-btn')).filter(b => b.offsetParent).map(b => b.getAttribute('data-tab')) : [] };
    }, ev);
  }
  return out;
}

function vsechnyStavy(zalozky) {
  const S = [];
  const add = (id, skupina, krok, koren) => S.push({ id, skupina, krok, koren });
  add('domů', 'Úvod a archiv', E(async () => { showScreen('home'); await __M.w(100); }));
  add('domů – výběr zpráv', 'Úvod a archiv', E(async () => {
    showScreen('home'); await __M.w(50);
    const cb = Array.from(document.querySelectorAll('#archiv-container input[type=checkbox]')).filter(c => c.offsetParent);
    cb.slice(1, 3).forEach(c => c.click()); await __M.w(100);
  }));
  add('výběr typu zprávy', 'Úvod a archiv', E(async () => { showScreen('podtyp'); await __M.w(50); }));
  add('novinky', 'Novinky', E(async () => { showScreen('novinky'); await __M.w(50); }));
  add('novinky – hledání', 'Novinky', E(async () => {
    showScreen('novinky'); const i = document.querySelector('#screen-novinky input');
    if (i) { i.value = 'chránič'; i.dispatchEvent(new Event('input', { bubbles: true })); } await __M.w(100);
  }));
  add('nastavení', 'Nastavení', E(async () => { showScreen('nastaveni'); await __M.w(80); }));
  const JMENA = { elektro: 'Formulář elektro', lps: 'Formulář LPS', stroje: 'Formulář stroje', spotrebice: 'Formulář spotřebiče' };
  for (const ev of Object.keys(zalozky)) {
    const z = zalozky[ev];
    for (const tab of z.taby) {
      const sk = tab === 'mereni' ? 'Tabulka měření' : JMENA[z.typ];
      add(z.typ + ' – ' + tab, sk, E(async ([ev, tab]) => {
        await __M.otevri(ev); showScreen('form');
        const bt = aktivniTabBar().querySelector('.tab-btn[data-tab="' + tab + '"]');
        switchTab(tab, bt); await __M.w(120);
      }, [ev, tab]));
    }
  }
  // Nabíjecí stanice (v9.182) — karta se vším, co se podle řešení ukáže; zpráva se neukládá
  for (const [jm, vyb] of [['AC, chránič v rozváděči', { druh: 'AC', reseni: '2', kde: 'venku', pristup: 'verejny', zkCim: 'adapter' }],
    ['AC, chránič ve stanici', { druh: 'AC', reseni: '3', rTyp: 'AC', prip: 'jine' }], ['DC', { druh: 'DC', dcRcd: 'ano', prip: 'ccs' }]])
    add('měření – nabíjecí stanice ' + jm, 'Tabulka měření', E(async (vyb) => {
      aktPodtyp = 'nabijeni'; novaZprava('elektro'); showScreen('form'); await __M.w(200);
      switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
      __rozvStrom.sbaleno = true; renderRozvStrom();   // řádek schématu s jediným rozváděčem má 37 px už od v9.181, tady jde o kartu
      const k = document.querySelector('.nst-karta');
      for (const x in vyb) { const e = k.querySelector('[data-nst="' + x + '"]'); e.value = vyb[x]; e.dispatchEvent(new Event('change', { bubbles: true })); }
      k.scrollIntoView(); await __M.w(120);
    }, vyb));
  add('měření – nabíjecí stanice, upozornění na vzor popisu', 'Tabulka měření', E(async () => {
    aktPodtyp = 'nabijeni'; novaZprava('elektro'); showScreen('form'); await __M.w(200); magicPopis();
    switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); __rozvStrom.sbaleno = true; renderRozvStrom();
    const e = document.querySelector('.nst-karta [data-nst="druh"]'); e.value = 'DC'; e.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('.nst-karta .nst-vzor').scrollIntoView(); await __M.w(120);
  }));
  add('měření – rychlé zadávání, výsledek 1 / V', 'Tabulka měření', E(async () => {
    aktPodtyp = 'nabijeni'; novaZprava('elektro'); showScreen('form'); await __M.w(200); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    rychleZadaniOtevrit(); __rz.i = __rz.polozky.findIndex(x => x.input.dataset.nst === 'pMech'); rychleZadaniVykresli(); await __M.w(120);
  }), '#modal-rz');
  // tabulka měření — další stavy
  add('měření – odrolováno (plovoucí hlavička)', 'Tabulka měření', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); await __M.w(100);
    const t = document.querySelector('#rozvadece-container .meas-table tbody tr:nth-child(3)');
    window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 60); window.dispatchEvent(new Event('scroll')); await __M.w(150);
  }));
  add('měření – dokončená zpráva', 'Tabulka měření', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    setFormReadOnly(true); await __M.w(120);
  }));
  add('měření – bublina Zs', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); await __M.w(150);
    const ik = document.querySelectorAll('#rozvadece-container .zs-lim-ikona')[1];
    const td = ik ? ik.closest('td') : zsLimBunka(document.querySelectorAll('#rozvadece-container tr[data-rowtype="obvod"]')[1], 7);
    td.scrollIntoView({ block: 'center', inline: 'center' }); await __M.w(150); zsLimBublinaUkaz(td, 'ikona'); await __M.w(80);
  }), '.zs-lim-bublina');
  add('měření – kontextové menu', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); await __M.w(100);
    const td = document.querySelectorAll('#rozvadece-container tr[data-rowtype="obvod"] td')[14];
    td.scrollIntoView({ block: 'center', inline: 'center' }); await __M.w(150);
    const r = td.getBoundingClientRect();
    td.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.right - 2, clientY: r.bottom - 2, button: 2 }));
    await __M.w(80);
  }), '.kt-menu');
  add('elektro – postranní archiv', 'Formulář elektro', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); formArchivNastavit(true); await __M.w(150);
  }), '.form-archiv');
  add('elektro – našeptávač místa', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('titulni', aktivniTabBar().querySelector('[data-tab="titulni"]')); await __M.w(80);
    const m = document.getElementById('f_misto'); m.scrollIntoView({ block: 'center' }); await __M.w(150); m.focus(); m.value = ''; await __M.w(150);
    mistoNabidkaOtevrit(m); await __M.w(150);
  }), '.misto-nabidka');
  add('elektro – lišta formátování textu', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('popis', aktivniTabBar().querySelector('[data-tab="popis"]')); await __M.w(80);
    const r = Array.from(document.querySelectorAll('#tab-popis .rich-edit')).find(e => e.offsetParent);
    r.scrollIntoView({ block: 'center' }); await __M.w(150); r.focus(); r.dispatchEvent(new Event('focusin', { bubbles: true })); await __M.w(120);
  }), '#txt-lista');
  add('elektro – hláška se ZPĚT', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form');
    showToast('Řádek smazán — dlouhá hláška, aby bylo vidět zalomení na úzkém displeji', { timeout: 60000, actionLabel: '↩ ZPĚT', action: function () {} }); await __M.w(80);
  }), '#toast-wrap');
  add('spotřebiče – nabídka voleb', 'Plovoucí prvky', E(async () => {
    await __M.otevri('RSP-26-0001'); showScreen('form'); await __M.w(150);
    const sel = Array.from(document.querySelectorAll('#tab-spotrebice select.sp-pole')).find(s => s.offsetParent);
    sel.scrollIntoView({ block: 'center', inline: 'center' }); await __M.w(150); spotrNabidkaOtevrit(sel); await __M.w(100);
  }), '.sp-volby');
  // náhledy PDF a plán
  add('náhled PDF zprávy', 'Náhledy a tisk', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); generujPDF(); await __M.w(1500); }));
  add('měřicí list do terénu', 'Náhledy a tisk', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); terenOtevrit(); await __M.w(100); terenVytvorit(); await __M.w(1200);
  }));
  add('schéma rozváděčů', 'Náhledy a tisk', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); stromTisk(); await __M.w(1200); }));
  add('protokol spotřebičů', 'Náhledy a tisk', E(async () => { await __M.otevri('RSP-26-0001'); showScreen('form'); spotrebiceNahled(); await __M.w(1200); }));
  add('plán revizí', 'Plán revizí', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); await __M.w(50); }));
  add('plán – výběr objektů', 'Plán revizí', E(async () => {
    otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    const cb = Array.from(document.querySelectorAll('#screen-plan input[type=checkbox]')).filter(c => c.offsetParent).slice(1, 3);
    cb.forEach(c => c.click()); await __M.w(120);
  }));
  // tvorba dokumentace (samostatná část mimo revize)
  add('dokumentace – typy dokumentů', 'Tvorba dokumentace', E(async () => { dokOtevritTypy(); await __M.w(100); }));
  add('dokumentace – seznam', 'Tvorba dokumentace', E(async () => { dokOtevritSeznam('pouvv'); await __M.w(100); }));
  add('dokumentace – seznam, správa vzorů rozbalená', 'Tvorba dokumentace', E(async () => {
    dokOtevritSeznam('pouvv'); await __M.w(100); document.getElementById('dok-vzory-karta').open = true; await __M.w(100);
  }));
  add('dokumentace – protokol', 'Tvorba dokumentace', E(async () => { await __M.dok(); }));
  add('dokumentace – protokol, skupiny prostorů', 'Tvorba dokumentace', E(async () => {
    await __M.dok(); document.querySelector('.dk-skupina').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('dokumentace – náhled PDF', 'Tvorba dokumentace', E(async () => { await __M.dok(); await dokNahled(); await __M.w(300); }));
  // rozvaděč DBO (konfigurátor)
  add('rozvaděč – seznam, knihovna rozbalená', 'Tvorba dokumentace', E(async () => {
    dokOtevritSeznam('rozv'); await __M.w(100); document.getElementById('dok-knihovna-karta').open = true; await __M.w(100);
  }));
  add('rozvaděč – seznam s objekty', 'Tvorba dokumentace', E(async () => {
    // vymyšlené objekty a rozvaděče, jen v paměti (nic se neukládá)
    DOK.rozvObjekty = [{ id: 'm-o1', nazev: 'Byt Polní 12, Kyjov' }, { id: 'm-o2', nazev: 'Dům Lipová 5' }];
    const r = (uid, c, ozn, obj, nz) => ({ uid, typ: 'rozv', cislo: c, data: Object.assign(DOK_TYPY.rozv.novy(), { cislo: c, oznaceni: ozn, objekt: obj, napajenZ: nz, stavba: 'Byt Polní 12' }) });
    DOK.dokumenty = DOK.dokumenty.filter(x => x.typ !== 'rozv').concat([r('m-a', 'ROZ-0001', 'RH1', 'm-o1'),
      r('m-b', 'ROZ-0002', 'RS1', 'm-o1', { uid: 'm-a', ozn: '-FA12' }), r('m-c', 'ROZ-0003', 'RS2 kuchyň', 'm-o1', { uid: 'm-a', ozn: '-FA13' }),
      r('m-d', 'ROZ-0004', 'RX', '')]);
    dokOtevritSeznam('rozv'); await __M.w(100);
  }));
  add('rozvaděč – výpis materiálu z více rozvaděčů (okno)', 'Tvorba dokumentace', E(async () => {
    const r = (uid, c, ozn) => ({ uid, typ: 'rozv', cislo: c, data: Object.assign(DOK_TYPY.rozv.novy(), { cislo: c, oznaceni: ozn, stavba: 'Byt Polní 12, vymyšlená stavba' }) });
    DOK.dokumenty = DOK.dokumenty.filter(x => x.typ !== 'rozv').concat([r('m-a', 'ROZ-0001', 'RH1'), r('m-b', 'ROZ-0002', 'RS1'), r('m-c', 'ROZ-0003', 'RS2 kuchyň')]);
    dokOtevritSeznam('rozv'); await __M.w(100); TD_AKCE.tdVymVice(); await __M.w(100);
  }), '#modal-vym');
  add('rozvaděč – výpis materiálu, rekonstrukce (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __dokOtevreny.data.druh = 'rekonstrukce'; rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="vymat"]'); o.open = true; o.scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – zakreslit z revizní zprávy, krok 1', 'Tvorba dokumentace', E(async () => { await __M.zrevize(); }), '#modal-rz-zrevize');
  add('rozvaděč – zakreslit z revizní zprávy, krok 2', 'Tvorba dokumentace', E(async () => {
    await __M.zrevize(); document.querySelector('#rzz-zpravy [data-zuid="m-zr"]').click(); await __M.w(150);
  }), '#modal-rz-zrevize');
  add('rozvaděč – zakreslit, krok 2 s vlastní velikostí skříně', 'Tvorba dokumentace', E(async () => {
    await __M.zrevize(); document.querySelector('#rzz-zpravy [data-zuid="m-zr"]').click(); await __M.w(150);
    const s = document.querySelector('select[data-rzz-skrin="m-rs1"]'); s.value = '@vlastni'; s.dispatchEvent(new Event('change', { bubbles: true })); await __M.w(150);
    document.querySelector('.rz-vel input[data-vel="zpusob"][value="listy"]').click(); await __M.w(100);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }), '#modal-rz-zrevize');
  add('rozvaděč – vlastní velikost skříně (okno v editoru)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = ''; TD_AKCE.tdRVelikost(); await __M.w(100);
  }), '#modal-rz-velikost');
  add('rozvaděč – editor, sbalený informační pruh, karta Skříně', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); localStorage.setItem('revize_el_rz_info', 'sbaleno'); rozvInfoPrekreslit();
    TD_AKCE.tdRTab(document.querySelector('.rz-tab[data-tab="skrine"]')); document.querySelector('.rz-knihovna').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – správa knihovny s importem výrobce', 'Tvorba dokumentace', E(async () => {
    // vymyšlený výrobce, jen v paměti (nic se neukládá)
    DOK.rozvKnihovna = [];
    for (let i = 0; i < 70; i++) DOK.rozvKnihovna.push({ id: 'u-m' + i, druh: 'pristroj', kat: i % 5 ? 'FA' : 'FI', nazev: '', vyrobce: 'Výrobce A',
      typ: 'A-' + i, poly: '1', In: 16, char: 'B', sirka: 1, zdroj: 'import' });
    dokOtevritSeznam('rozv'); await __M.w(100); document.getElementById('dok-knihovna-karta').open = true;
    const e = document.querySelector('#rz-sprava .rz-sf[data-sf="vyrobce"]'); e.value = 'Výrobce A'; e.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#rz-sprava .rz-sf-radek').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – editor', 'Tvorba dokumentace', E(async () => { await __M.rozv(); }));
  add('rozvaděč – filtry knihovny, Jističe', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.querySelector('#rz-filtry-hlavni .rz-skup[data-k="FA"]').click();
    document.getElementById('rz-filtry-hlavni').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – editor, hlavička a filtry rozbalené', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.querySelector('.rz-hlavicka').open = true; document.getElementById('rz-filtry').open = true; await __M.w(100);
  }));
  add('rozvaděč – čelní pohled', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  // kdo koho napájí (zapojení podle vzoru): režim 🔌 Zapojení s panelem „Kdo koho napájí" a vybraný vodič
  add('rozvaděč – režim Zapojení, panel Kdo koho napájí', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    TD_AKCE.tdRNapRezim();
    document.querySelector('.rz-banner-nap').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.napRezim = false; } }, 3000);
  }));
  add('rozvaděč – režim Zapojení, vybraný vodič v panelu', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    TD_AKCE.tdRNapRezim();
    const a = __rz.rady[0].prvky[0], c = __rz.rady[1].prvky[0], pr = rzpPredpoved({ uid: a.uid, strana: 'b', pol: 0 }, { uid: c.uid, strana: 't', pol: 0 });
    if (pr.nw) { pr.nw.uid = 'wm1'; rozvZmena('t', () => { __rz.vodice = (__rz.vodice || []).concat([pr.nw]); }); __rz.napVodic = 'wm1'; rozvSvgPrekreslit(); rozvVlastnostiVykreslit(); }
    document.getElementById('toast-wrap').innerHTML = '';
    document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.napRezim = false; __rz.napVodic = null; } }, 3000);
  }));
  add('rozvaděč – nástroj Hřeben a vybraný hřeben v panelu', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const r = __rz.rady[1], poz = rozvPozice(r);
    if (r.prvky.length > 1) { const h = rzhNovy(1, poz[0], poz[r.prvky.length - 1] + rozvW(r.prvky[r.prvky.length - 1]), '1'); __rz.hrebeny = [h]; __rz.hrVyber = h.uid; }   // bez rozvZmena — stav se neukládá
    __rz.hrNastroj = true; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.getElementById('toast-wrap').innerHTML = '';
    document.querySelector('.rz-banner-hr').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.hrNastroj = false; __rz.hrVyber = null; __rz.hrebeny = []; } }, 3000);
  }));
  add('rozvaděč – hřeben 2P v panelu (zapojení dvě fáze, fáze)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const r = __rz.rady[1], poz = rozvPozice(r);
    if (r.prvky.length > 1) { const h = rzhNovy(1, poz[0], poz[r.prvky.length - 1] + rozvW(r.prvky[r.prvky.length - 1]), '2'); h.zapojeni = '2L'; __rz.hrebeny = [h]; __rz.hrVyber = h.uid; }   // bez rozvZmena — stav se neukládá
    rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.getElementById('toast-wrap').innerHTML = '';
    document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.hrVyber = null; __rz.hrebeny = []; } }, 3000);
  }));
  add('rozvaděč – navrhnout hřebeny (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    rzhNavrhyOtevrit(); await __M.w(100);
  }), '#modal-rz-hrebeny');
  // čelní pohled „jako v dílně", fáze 2 (2026-11-11): pole příkazu s náhledem, lišta akcí dole, chránič nad, výměna, průvodce
  add('rozvaděč – pole příkazu s náhledem (22x B10)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    rozvVyberNastavit([]); rozvPohledVykreslit();
    const p = document.getElementById('rzc-pole'); p.value = '22x B10'; rzcNahled();
    p.scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – lišta akcí u výběru (dole na obrazovce)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const r = __rz.rady[1].prvky.filter(x => x.p.kat === 'FA'); rozvVyberNastavit(r.map(x => x.uid)); rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.getElementById('rz-svg-ram').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { rozvVyberNastavit([]); const e = document.getElementById('rz-akce'); if (e) e.remove(); } }, 3000);
  }));
  add('rozvaděč – lišta akcí: chránič nad (návrh parametrů)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const r = __rz.rady[1].prvky.filter(x => x.p.kat === 'FA'); rozvVyberNastavit(r.map(x => x.uid)); rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    TD_AKCE.tdRaChranic();
    document.getElementById('rz-svg-ram').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.akceFi = null; rozvVyberNastavit([]); const e = document.getElementById('rz-akce'); if (e) e.remove(); } }, 3000);
  }));
  add('rozvaděč – vyměnit za… (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const r = __rz.rady[1].prvky.filter(x => x.p.kat === 'FA'); rozvVyberNastavit([r[0].uid]); rozvPohledVykreslit();
    TD_AKCE.tdRaVymenit(); await __M.w(100);
    setTimeout(() => { if (__rz) { rozvVyberNastavit([]); const e = document.getElementById('rz-akce'); if (e) e.remove(); } }, 3000);
  }), '#modal-rz-vymena');
  add('rozvaděč – průvodce prvním rozvaděčem (krok 1)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    rozvVyberNastavit([]); rozvPohledVykreslit(); rzvStart(); await __M.w(150);
    setTimeout(() => { rzvKonec(); }, 3000);
  }));
  add('rozvaděč – režim Zapojení, vodič s průřezem a barvou', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    TD_AKCE.tdRNapRezim();
    const a = __rz.rady[0].prvky[0], c = __rz.rady[1].prvky[0], pr = rzpPredpoved({ uid: a.uid, strana: 'b', pol: 0 }, { uid: c.uid, strana: 't', pol: 0 });
    if (pr.nw) { pr.nw.uid = 'wm2'; pr.nw.prurez = '10'; __rz.vodice = (__rz.vodice || []).concat([pr.nw]); __rz.napVodic = 'wm2'; rozvSvgPrekreslit(); rozvVlastnostiVykreslit(); }
    document.getElementById('toast-wrap').innerHTML = '';
    (document.querySelector('#rz-vlastnosti .rz-vodic-pole') || document.getElementById('rz-vlastnosti')).scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.napRezim = false; __rz.napVodic = null; __rz.vodice = (__rz.vodice || []).filter(q => q.uid !== 'wm2'); } }, 3000);
  }));
  // víc přívodů (oprava 2026-11-16): tři kabely v liště i v Zapojení, popisky bez překryvu
  add('rozvaděč – Zapojení, tři přívody', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    TD_AKCE.tdRPrivodPridat(); await __M.w(30);
    TD_AKCE.tdRPrivodPridat(); await __M.w(30);
    const karty = document.querySelectorAll('[data-priv-i]');
    karty.forEach((k, i) => {
      const oz = k.querySelector('[data-priv=ozn]'); oz.value = i === 0 ? 'Přívod 2 – HDO' : 'Přívod 3 – záložní zdroj'; oz.dispatchEvent(new Event('input', { bubbles: true }));
      const kab = k.querySelector('[data-priv=kabel]'); kab.value = 'CYKY-J'; kab.dispatchEvent(new Event('input', { bubbles: true }));
      const pr = k.querySelector('[data-priv=prurez]'); pr.value = '5×' + (6 + i); pr.dispatchEvent(new Event('input', { bubbles: true }));
    });
    rozvSvgPrekreslit();
    document.getElementById('toast-wrap').innerHTML = '';
    document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { __rz.privody = []; rozvPrivodyVykreslit(); rozvPohledVykreslit(); } }, 3000);
  }));
  // oprava 2026-11-16: pruh „Vybráno: …" nad čelním pohledem se silnějším obrysem vybraného přístroje
  add('rozvaděč – pruh „Vybráno" nad čelním pohledem', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const x = __rz.rady[0].prvky[0]; rozvVyberNastavit([x.uid], x.uid); rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('.rz-vybrano').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (__rz) { rozvVyberNastavit([]); rozvPohledVykreslit(); } }, 3000);
  }));
  add('rozvaděč – vlastnosti: Napájen z a → napájí', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const x = __rz.rady[1].prvky[0]; __rz.vyber = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('#rz-vlastnosti .rp-napaji-deti').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – svorkovnice ve vlastnostech a svorkové lišty', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const x = rozvVlozit('v-x-svork', 2, __rz.rady[2].prvky.length); __rz.rady[2].svorky = true;
    __rz.vyber = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); document.getElementById('toast-wrap').innerHTML = '';
    document.querySelector('#rz-vlastnosti .rp-svorkovnice').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – Dokumenty: nechat prázdné a jiný výrobce', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); window.__dokOtevreny.data.bezOdv = { 'ko.zkousel.jmeno': true }; window.__dokOtevreny.data.bezProfilu = true;
    rozvZalozkaNastavit('dok'); await __M.w(150);
    dokForm().querySelectorAll('details.rz-dok-oddil').forEach(x => x.open = true);
    document.querySelector('.rz-bez-profilu').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { if (window.__dokOtevreny) { delete window.__dokOtevreny.data.bezOdv; delete window.__dokOtevreny.data.bezProfilu; } }, 3000);
  }));
  // předloha z fotky: vymyšlená „fotka" řady nakreslená na plátno, jen v paměti
  const fotka = `(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 600; const g = c.getContext('2d');
    g.fillStyle = '#777'; g.fillRect(0, 0, 900, 600); for (let m = 0; m < 12; m++) { g.fillStyle = '#fff'; g.fillRect(90 + m * 60 + 2, 220, 56, 180); }
    return c.toDataURL('image/jpeg', 0.7); })()`;
  add('rozvaděč – předloha z fotky, ořez (okno)', 'Tvorba dokumentace', E(async F => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = ''; rzpOtevrit(0, eval(F)); await __M.w(400);
  }, fotka), '#modal-rz-predloha');
  add('rozvaděč – předloha nad řadou, nastavení čelního pohledu', 'Tvorba dokumentace', E(async F => {
    await __M.rozv(); await rzpNacist(); (FOT.rzp.vse = FOT.rzp.vse || {})[rzpUid()] = { 0: { src: eval(F), w: 900, h: 600, op: 0.5 } };
    rozvPohledVykreslit(); rozvVlastnostiVykreslit(); const d = document.querySelector('.rz-nast-pohledu'); if (d) d.open = true;
    document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(150);
    setTimeout(() => { FOT.rzp.vse = {}; }, 3000);   // ať předloha (jen v paměti) nezůstane v dalších stavech
  }, fotka));
  add('rozvaděč – barvy podle ampéráže s legendou, ukazatel oteplení', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); localStorage.setItem('revize_el_rz_barvy', 'proud'); __rz.skrin.penc = 20;
    __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.p.kat === 'FA') x.p.pv = 2; }));
    rozvPohledVykreslit(); await __M.w(150); const l = document.querySelector('.rz-barvy-leg'); if (l) l.open = true;
    document.querySelector('.rz-lista').scrollIntoView({ block: 'start' }); await __M.w(100);
    setTimeout(() => { localStorage.removeItem('revize_el_rz_barvy'); }, 3000);
  }));
  add('rozvaděč – odhad instalovaného příkonu Pi (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const x = __rz.rady[1].prvky[3]; x.spotr = 'spotrebic'; __rz.vyber = x.uid; rozvVlastnostiVykreslit();
    TD_AKCE.tdRPiOdhad(); await __M.w(100); document.querySelector('.rz-pi-volba[data-v="sporak"]').click();
    document.querySelector('#rz-pi-obsah .rz-pi-nastaveni').open = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); await __M.w(100);
  }), '#modal-rz-pi');
  add('rozvaděč – vyplnit Pi podle druhu objektu (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    rozvZalozkaNastavit('dok'); TD_AKCE.tdRPipOtevrit(); await __M.w(100);
    const i = document.querySelector('.rz-pip-in[data-pip="zasuvka"]'); i.value = '6'; i.dispatchEvent(new Event('input', { bubbles: true }));
    await __M.w(100); localStorage.removeItem('revize_el_rz_pi_profily');
  }), '#modal-rz-piprofil');
  add('rozvaděč – oteplení: skupiny pod sebou a Co nejvíc přispívá', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.p && x.p.In) x.p.pv = 2; })); if (__rz.skrin) __rz.skrin.penc = 5; dokZmena();
    rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="otepleni"]'); if (o) { o.open = true; o.scrollIntoView(); }
    await __M.w(150);
  }));
  add('rozvaděč – doplnit Pv z knihovny výrobců (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    const pred = DOK.rozvKnihovna.slice();
    [['FA', '1', 10, 'B', 'LSN 10B/1'], ['FA', '1', 16, 'B', 'LSN 16B/1'], ['FI', '4', 40, '', 'LFN 40/4/030/A']].forEach(a => DOK.rozvKnihovna.push(rozvPolozkaNorm({
      id: 'u-m-' + a[4], druh: 'pristroj', kat: a[0], poly: a[1], In: a[2], char: a[3], idn: a[0] === 'FI' ? 30 : '', rcdTyp: a[0] === 'FI' ? 'A' : '',
      vyrobce: 'Výrobce A', rada: a[4].split(' ')[0], typ: a[4], pv: 2, sirka: 1, zdroj: 'import' }, 'pristroj')));
    rozvZalozkaNastavit('dok'); TD_AKCE.tdRPvkOtevrit(); await __M.w(150);
    setTimeout(() => { DOK.rozvKnihovna = pred; }, 3000);
  }), '#modal-rz-pvknih');
  add('rozvaděč – vývod s odhadem Pi ve vlastnostech', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const x = __rz.rady[1].prvky[3]; x.pi = '1,6'; x.piOdhad = '8 zásuvek × 0,2 kW';
    __rz.vyber = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('#rz-vlastnosti .rp-pi').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  // soudobý příkon a návrh hlavního jističe (2026-10-29)
  const soudPriprav = `(() => { const pis = ['0,5', '2', '7,4', '3,5', '2', '6', '11', '1,5', '2,2', '1'];
    let i = 0; __rz.rady.forEach(r => r.prvky.forEach(x => { if (rzsMaPole(x)) x.pi = pis[i++ % pis.length]; }));
    __rz.soud = { evDyn: true, evLimit: '3,7' }; })()`;
  add('rozvaděč – panel Soudobost a souhrn Pp v liště', 'Tvorba dokumentace', E(async F => {
    await __M.rozv(); eval(F); __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); await __M.w(150);
    document.getElementById('rz-soud-panel').scrollIntoView({ block: 'start' }); await __M.w(100);
  }, soudPriprav));
  add('rozvaděč – vývod: skupina soudobosti a „Nepracuje současně s"', 'Tvorba dokumentace', E(async F => {
    await __M.rozv(); eval(F); const v = rzsVyvody({ rady: __rz.rady }); v[0].soudBlok = [v[1].uid];
    __rz.vyber = v[0].uid; __rz.soudBlokOtevreno = true; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('#rz-vlastnosti .rp-soud').scrollIntoView({ block: 'start' }); await __M.w(100);
    __rz.soudBlokOtevreno = false;
  }, soudPriprav));
  add('rozvaděč – soudobost: více bytů a Nastavení konfigurátoru β', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.soud = { byty: { zap: true, n: '10', stupen: 'B' } }; __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); await __M.w(150);
    const n = document.querySelector('#rz-vlastnosti .rz-pi-nastaveni'); n.open = true; n.querySelector('.rz-soud-nast').open = true;
    document.getElementById('rz-soud-panel').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – vybraný přístroj a vlastnosti', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.vyber = __rz.rady[1].prvky[3].uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  // ovládací obvody (2026-10-29)
  add('rozvaděč – šablony ovládání (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.vyber = __rz.rady[1].prvky[3].uid; rozvPohledVykreslit(); TD_AKCE.tdROvlSablony(); await __M.w(100);
  }), '#modal-rz-ovl');
  // průvodce „Nastavit ovládání stykače" (v9.169)
  add('rozvaděč – průvodce Nastavit ovládání stykače (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const r = __rz.rady.length - 1, km = rozvVlozit('v-km-25-4', r, __rz.rady[r].prvky.length);
    rzwOtevrit(km); Object.assign(__rzWz, { cim: 'vypinac', kde: 'mimo', kdeText: 'u dveří kanceláře' }); rzwVykreslit(); await __M.w(100);
  }), '#modal-rz-pruv');
  // průvodce sestavením (v9.176): každý krok všech tří cest + okno rozdělaného průvodce
  const PRS = async (cesta, k) => {
    await dokOtevritSeznam('rozv'); await __M.w(80); prsOtevrit(null); const S = __prs; S.cesta = cesta; Object.assign(S.zaklad, { oznaceni: 'RH1', stavba: 'Rodinný dům Vzor' }); Object.assign(S.privod, { soustava: '3NPE ~400/230 V TN-S', jistic: '3×25 A', ina: '25', icc: '6' });
    if (cesta === 'novy') S.vyvody = [prsRadek('svetla', 4), prsRadek('zasuvky', 6)];
    else { const d = prsSestavNovy(Object.assign(prsNovyStav(), { cesta: 'novy', privod: S.privod, vyvody: [prsRadek('svetla', 3), prsRadek('zasuvky', 5)] })).d; S.zdroj = 'podobny'; S.base = { skrin: d.skrin, rady: d.rady }; S.base.rady[0].prvky.push(prsSRz(d, () => rozvNovyPrvek(rozvKnihPolozka('v-rez-2')))); if (cesta === 'rekonstrukce') { S.zmeny.pridat.push(Object.assign(prsRadek('klima', 1), { jist: 'B16' })); S.zmeny.vymena[rozvPrvkyVse(S.base.rady).find(x => x.p.kat === 'FA').uid] = 'B20'; } }
    S.krok = PRS_KROKY[cesta].indexOf(k); prsVykreslit(true); await __M.w(120);
  };
  [['novy', ['zaklad', 'privod', 'vyvody', 'skrin', 'souhrn']], ['rekonstrukce', ['vychozi', 'zustava', 'meni', 'kontrola', 'souhrn']], ['dokumentace', ['stitek', 'souhrn']]].forEach(c => c[1].forEach(k =>
    add('rozvaděč – průvodce sestavením, ' + c[0] + ': ' + k, 'Tvorba dokumentace', p => p.evaluate('(' + PRS + ")('" + c[0] + "','" + k + "')"), '#modal-prs')));
  add('rozvaděč – rozdělaný průvodce (okno)', 'Tvorba dokumentace', E(async () => { await dokOtevritSeznam('rozv'); await __M.w(80); const S = prsNovyStav(); S.cesta = 'novy'; localStorage.setItem('revize_el_prs', JSON.stringify(S)); TD_AKCE.tdPrsOtevrit(); prsZahodit(); await __M.w(100); }), '#modal-prs-ceka');
  add('rozvaděč – příslušenství, dotaz na stranu (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const q = __rz.rady[0].prvky.find(x => x.p.kat === 'QM'); __rz.vyber = q.uid; rozvVlastnostiVykreslit();
    TD_AKCE.tdRPrislOtevrit(); await __M.w(50); document.querySelector('#rz-prisl-obsah [data-kid="v-prisl-nap"]').click(); await __M.w(100);
  }), '#modal-rz-prisl');
  add('rozvaděč – cívka stykače s ovládáním, prvky mimo rozvaděč, svorky', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = '';
    rozvOvlSablona('stop', 'nap'); __rz.vyber = __rz.rady[1].prvky[3].uid; rozvOvlSablona('hdo', 'auto');
    document.getElementById('toast-wrap').innerHTML = ''; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('#rz-vlastnosti .rp-ovl').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – prvek mimo rozvaděč ve vlastnostech', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('toast-wrap').innerHTML = ''; rozvOvlSablona('stop', 'podp');
    document.getElementById('toast-wrap').innerHTML = ''; __rz.vyber = null; __rz.vyberVn = __rz.vnejsi[0].uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelector('.rz-vnejsi').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – záložka Schéma, list ovládacích obvodů', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvOvlSablona('stop', 'nap'); document.getElementById('toast-wrap').innerHTML = '';
    rozvZalozkaNastavit('sch'); await __M.w(300); __rzSch.list = 99; rozvSchKreslit(); await __M.w(100);
  }));
  add('rozvaděč – výběr více přístrojů (pruh a vlastnosti výběru)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvRezimVyberu(__rz.rady[1].prvky[1].uid);
    rozvVyberNastavit(__rz.rady[1].prvky.slice(1, 4).map(x => x.uid)); rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.querySelectorAll('.toast').forEach(t => t.remove());
    document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – výběr více přístrojů, vlastnosti výběru', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvVyberNastavit(__rz.rady[1].prvky.slice(1, 4).map(x => x.uid)); rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – přístroj vybraný k vložení klepnutím', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.knihVyber = 'v-fa-1-B16'; rozvKnihovnaVykreslit(); rozvPohledVykreslit();
    document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – kontextové menu přístroje', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
    const g = document.querySelector('#rz-pohled [data-puid]'), r = g.getBoundingClientRect();
    rozvKontextZkusit(r.left + r.width / 2, r.top + 10, g); await __M.w(100);
  }), '.kt-menu');
  add('rozvaděč – záložka Dokumenty, všechny oddíly otevřené', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); document.querySelectorAll('.rz-dok-oddil').forEach(d => { d.open = true; }); await __M.w(100);
  }));
  add('rozvaděč – kusové ověření, měření izolačního odporu', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="ko"]'); o.open = true;
    const m = document.querySelector('.rz-ko-metoda'); m.value = 'B'; m.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.rz-ko-met[data-met="B"]').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – záložka Schéma, list 1', 'Tvorba dokumentace', E(async () => { await __M.rozv(); rozvZalozkaNastavit('sch'); await __M.w(300); }));
  add('rozvaděč – záložka Schéma, jednopólový list a údaje výkresu', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('sch'); __rzSch.list = 1; rozvSchKreslit();
    const o = document.querySelector('[data-oddil="schema"]'); o.open = true; await __M.w(200);
  }));
  // schéma se dvěma přívody (2026-11-19, odpověď uživatele na otázku A/B/C):
  // vlastní rozvaděč (nesahá na sdílený RH1), případ 2 — PZ (-Q2) za hlavním
  // vypínačem přívodu 1, vstup II přímo ze sběrnice přívodu 2 (odkaz + protiodkaz).
  add('rozvaděč – schéma se dvěma přívody', 'Tvorba dokumentace', E(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv');
    const dk = (s, v) => { const e = dokForm().querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    dk('[data-dk="oznaceni"]', 'RS2'); dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S');
    rozvSkrinNastavit(rozvKnihPolozka('v-sk-4x24-ocel') || rozvKnihPolozka('v-sk-3x18-n'));
    const pr = (kat, o) => Object.assign({ uid: rozvUid(), knih: null, p: Object.assign({ kat, vyrobce: 'obecný', poly: '3', In: '40', sirka: 4 }, o || {}), ozn: '', vyvod: '', faze: '' }, {});
    const Q1 = pr('QM', { In: '63' }); Q1.ozn = '-Q1'; Q1.nadr = '@privod';
    const PZ = pr('PZ', { In: '32', ovladani: 'ats' }); PZ.ozn = '-Q2'; PZ.nadr = Q1.uid; PZ.nadr2 = '@privod~pv1';
    const FA1 = pr('FA', { In: '16', poly: '1', char: 'B' }); FA1.ozn = '-FA1'; FA1.nadr = PZ.uid; FA1.vyvod = 'Obvod A'; FA1.kabel = 'CYKY-J'; FA1.prurez = '3×1,5'; FA1.faze = 'L1';
    const FA2 = pr('FA', { In: '16', poly: '1', char: 'B' }); FA2.ozn = '-FA2'; FA2.nadr = PZ.uid; FA2.vyvod = 'Obvod B'; FA2.kabel = 'CYKY-J'; FA2.prurez = '3×1,5'; FA2.faze = 'L2';
    __rz.rady = [{ prvky: [Q1, PZ, FA1, FA2] }];
    __rz.privody = [{ uid: 'pv1', ozn: 'Přívod 2', kabel: 'CYKY-J', prurez: '4Bx10', in: '40', nSpolecne: true }];
    rozvZalozkaNastavit('sch'); await __M.w(100); rozvSchKreslit();
    document.getElementById('toast-wrap').innerHTML = ''; await __M.w(200);
  }));
  // pohled 3D (etapa 5c) — jen na prohlížení
  add('rozvaděč – záložka 3D, šikmo s otevřenými dveřmi', 'Tvorba dokumentace', E(async () => { await __M.rozv(); rozvZalozkaNastavit('3d'); await __M.w(300); }));
  add('rozvaděč – náhled schématu (PDF)', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await TD_AKCE.tdRSchPdf(); await __M.w(300); }));
  add('rozvaděč – výrobní štítek', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await TD_AKCE.tdRStitek(); await __M.w(300); }));
  // návod k obsluze (2026-11-13): oddíl v Dokumentech se smíšenými intervaly TEST a vlastním oddílem, náhled tisku návodu
  add('rozvaděč – návod k obsluze (oddíl, smíšené intervaly TEST, vlastní oddíl)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const r = []; __rz.rady.forEach(ra => ra.prvky.forEach(x => { if (x.p.kat === 'FI' || x.p.kat === 'FIFA') r.push(x); }));
    r.forEach((x, i) => { x.p.vyrobce = i === 2 ? 'Eaton' : 'OEZ'; x.p.rada = i === 2 ? 'PFL7' : 'LFN'; });
    rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="navod"]'); o.open = true;
    TD_AKCE.tdRNvPridat(); const v = document.querySelector('.rz-nv-vl'); v.querySelector('.rz-nv-vl-n').value = 'Kontakt na servis'; v.querySelector('.rz-nv-vl-t').value = 'Servisní linka: 800 000 000 (vymyšlené).';
    o.scrollIntoView({ block: 'start' }); await __M.w(150);
  }));
  add('rozvaděč – náhled tisku návodu k obsluze (PDF)', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await TD_AKCE.tdRNavod(); await __M.w(300); }));
  // zásuvková skříň (2026-11-25): editor s čelem, vlastnosti zásuvky, hlavička s vidlicí, předání a poučení
  add('zásuvková skříň – editor s čelem a zásuvkami', 'Tvorba dokumentace', E(async () => { await window.__zsSkrin(); document.getElementById('zs-celo').scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('zásuvková skříň – vlastnosti vybrané zásuvky', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); __rz.vyberZas = 'z2'; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('zásuvková skříň – hlavička s pohyblivým přívodem a vidlicí', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); const h = document.querySelector('.rz-hlavicka'); h.open = true; h.scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('zásuvková skříň – Dokumenty, předání a poučení obsluhy', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="pouceni"]'); o.open = true; o.scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('zásuvková skříň – čelo: výběr víc zásuvek (vlastnosti, zarovnání)', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); zsVyberNastavit(['z1', 'z2', 'z3']); rozvPohledVykreslit(); rozvVlastnostiVykreslit(); document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('zásuvková skříň – vyměnit zásuvku za… (okno, výběr z knihovny)', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); document.getElementById('toast-wrap').innerHTML = ''; zsVymenaOtevrit('Z', ['z1']); await __M.w(100);
  }), '#modal-zs-vymena');
  add('zásuvková skříň – vyměnit zásuvku za… (co se mění při změně pólů)', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); document.getElementById('toast-wrap').innerHTML = ''; zsVymenaOtevrit('Z', ['z0']); TD_AKCE.tdZsVymVybrat({ getAttribute: () => 'v-xz-32-400-4p' }); await __M.w(100);
  }), '#modal-zs-vymena');
  add('zásuvková skříň – čelo v pohledu Zapojení (spojení zásuvka ↔ jistič)', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); __rz.zsPohled = 'zapojeni'; delete zsZasNajit('z5').napajen; rozvPohledVykreslit(); document.getElementById('zs-celo').scrollIntoView({ block: 'start' }); await __M.w(150); document.querySelectorAll('.toast').forEach(t => t.remove()); }));
  add('zásuvková skříň – Dokumenty, vrtací plán a šablona 1:1', 'Tvorba dokumentace', E(async () => {
    await window.__zsSkrin(); rozvZalozkaNastavit('dok'); const v = document.querySelector('.zs-vrt'); v && v.scrollIntoView({ block: 'start' }); await __M.w(150); document.querySelectorAll('.toast').forEach(t => t.remove()); }));
  add('zásuvková skříň – náhled štítků na čelo', 'Tvorba dokumentace', E(async () => { await window.__zsSkrin(); await TD_AKCE.tdZsStitky(); await __M.w(300); }));
  add('zásuvková skříň – náhled tisku předání a poučení (PDF)', 'Tvorba dokumentace', E(async () => { await window.__zsSkrin(); await TD_AKCE.tdZsPouceni(); await __M.w(300); }));
  // hlídání odstranění závad (v9.170): archiv se sloupečky a řádkem protokolu, formulář protokolu
  add('archiv – hlídání odstranění závad (sloupečky, řádek protokolu)', 'Úvod a archiv', E(async () => {
    await __M.zodPriprav(); showScreen('home'); document.getElementById('zod-souhrn').scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('archiv – hlídání závad, tabulka posunutá na sloupec Místo', 'Úvod a archiv', E(async () => {
    await __M.zodPriprav(); showScreen('home'); const c = document.getElementById('archiv-container');
    c.scrollLeft = c.querySelector('[data-archiv-misto]').offsetLeft - 4; document.getElementById('zod-souhrn').scrollIntoView({ block: 'start' }); await __M.w(150); }));
  add('protokol o odstranění revizních závad (formulář)', 'Úvod a archiv', E(async () => {
    await __M.zodPriprav(); zodOtevrit('zf-2'); await __M.w(150); }));
  add('protokol o odstranění revizních závad (náhled PDF)', 'Úvod a archiv', E(async () => {
    await __M.zodPriprav(); zodPdfVykreslit('zf-2', 'home'); await __M.w(300); }));
  // výměna s CAD (2026-11-02): náhled PDF s „Stáhnout pro CAD (DXF)", seznam s „Načíst výkres z CAD", náhled importu
  add('rozvaděč – náhled PDF s tlačítkem Stáhnout pro CAD (DXF)', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await dokNahled(); await __M.w(400); }));
  add('rozvaděč – seznam s Načíst výkres z CAD (DXF)', 'Tvorba dokumentace', E(async () => { dokOtevritSeznam('rozv'); await __M.w(150); }));
  add('rozvaděč – náhled importu výkresu z CAD (okno)', 'Tvorba dokumentace', E(async (b64) => {
    dokOtevritSeznam('rozv'); await __M.w(100);
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    await rozvDxfNahled('elmer-ordinace.dxf', dxfRozpoznat(dxfNacist(bin.buffer))); await __M.w(150);
  }, require('fs').readFileSync(require('path').join(__dirname, 'vstupy', 'elmer-ordinace.dxf')).toString('base64')), '#modal-rz-dxf');
  add('rozvaděč – náhled importu z CAD s provedením a popisy vývodů (okno)', 'Tvorba dokumentace', E(async (b64) => {
    dokOtevritSeznam('psc'); await __M.w(100);
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    await rozvDxfNahled('dxf-provedeni-blok.dxf', dxfRozpoznat(dxfNacist(bin.buffer))); await __M.w(150);
  }, require('fs').readFileSync(require('path').join(__dirname, 'vstupy', 'dxf-provedeni-blok.dxf')).toString('base64')), '#modal-rz-dxf');
  add('rozvaděč – popisky pod přístroje', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await TD_AKCE.tdRPopisky(); await __M.w(300); }));
  add('rozvaděč – výrobní štítek, jednoduché rozvržení', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); const e = dokForm().querySelector('[data-dk="stitek.styl"]');
    e.value = 'jednoduche'; e.dispatchEvent(new Event('change', { bubbles: true })); await TD_AKCE.tdRStitek(); await __M.w(300); }));
  add('rozvaděč – vlastnosti s přístroji různých výrobců', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.rady[1].prvky[1].p.vyrobce = 'Výrobce A'; __rz.rady[1].prvky[2].p.vyrobce = 'Výrobce B';
    __rz.vyber = null; rozvVlastnostiVykreslit(); document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – panel fází (nesymetrie, bez fáze, nastavení)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.rady[1].prvky[1].faze = ''; __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
    const pf = document.querySelector('#rz-vlastnosti .rp-faze'); pf.querySelector('details').open = true; pf.scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – přefázovat, náhled změn', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __rz.vyber = null; rozvVlastnostiVykreslit(); TD_AKCE.tdRPrefazovat(); await __M.w(150);
  }), '#modal-rz-faze');
  add('rozvaděč – oteplení výpočtem (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="otepleni"]'); o.open = true;
    o.scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – oteplení: seznam cívek a kontrolek, chybějící příkon, vypnutý přepínač (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const a = rozvVlozit('v-km-25-4', 0); rozvVlozit('v-km-25-4', 0); a.p.prikon = 3; a.p.vyrobce = 'Výrobce A'; a.p.typ = 'KX-25-40-230'; dokZmena();
    document.getElementById('toast-wrap').innerHTML = '';   // hláška o vložení přístroje
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    const v = dokForm().querySelector('[data-dk="otepleni.civkyAuto"]'); v.checked = false; v.dispatchEvent(new Event('change', { bubbles: true }));
    const o = document.querySelector('#rot-civ details'); o.open = true; o.scrollIntoView({ block: 'center' }); await __M.w(100);
  }));
  add('rozvaděč – oteplení: omezení na InA, vodiče podle přílohy H s chybějícím průřezem (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); Object.assign(__rz.skrin, { penc: 40, pozn: 'ΔT = 20 K' }); dokZmena(); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    const n = (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); };
    n('otepleni.omezInA', true); n('otepleni.prirazka', 'H'); n('otepleni.vodDelka', '0,5'); document.querySelector('.rvod-det').open = true; document.querySelector('.rvod-box').scrollIntoView();
  }));
  add('rozvaděč – oteplení: přepočet Penc na dovolené oteplení a rozdíl proti knihovně (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv();
    const zal = DOK.rozvKnihovna; DOK.rozvKnihovna = (zal || []).concat([rozvPolozkaNorm({ id: 'mob-rpnc', druh: 'skrin', zdroj: 'import', vyrobce: 'Výrobce A', typ: 'SK-312', rady: 3, modulu: 12, penc: 55.4, pozn: 'ΔT = 20 K' })]);
    Object.assign(__rz.skrin, { vyrobce: 'Výrobce A', typ: 'SK-312', penc: 69.3, pozn: 'ΔT = 35 K' }); dokZmena();
    document.getElementById('toast-wrap') && (document.getElementById('toast-wrap').innerHTML = '');
    rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true; DOK.rozvKnihovna = zal;
    document.querySelector('.rpnc-btn').scrollIntoView({ block: 'center' }); await __M.w(100);
  }));
  add('rozvaděč – oteplení: hláška o vydaném PDF s jiným výsledkem (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); __dokOtevreny.data.otepleniVydano = { datum: '2026-12-24', verze: 'v9.171', celkem: 28.8, penc: 69.3, dt: '22,5', pencVyp: 69.3, stav: 'vyhovuje' };
    Object.assign(__rz.skrin, { penc: 5, pozn: 'ΔT = 22,5 K' }); dokZmena(); rozvZalozkaNastavit('dok'); document.querySelector('[data-oddil="otepleni"]').open = true;
    document.querySelector('.ovyd-box').scrollIntoView({ block: 'center' }); await __M.w(100);
  }));
  add('rozvaděč – dotaz před vydáním PDF bez přílohy oteplení (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); await dokNahled(); await __M.w(300); document.getElementById('ovyd-text').textContent = 'Příloha oteplení v PDF nebude: výsledek je Nevyhovuje.'; document.getElementById('modal-ovyd').classList.add('open'); await __M.w(100);
  }), '#modal-ovyd');
  add('rozvaděč – kusové ověření: nevyhovuje a nevyplněno (Dokumenty)', 'Tvorba dokumentace', E(async () => {   // v9.185
    await __M.rozv(); rozvZalozkaNastavit('dok'); const e = dokForm().querySelector('[data-dk="ko.v.k11_4"]'); e.value = 'nevyhovuje'; e.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('rz-dok-chybi').scrollIntoView({ block: 'center' }); await __M.w(150);
  }));
  add('dialog kusové ověření a oteplení před vydáním PDF', 'Tvorba dokumentace', E(async () => {   // v9.185: jedno okno, všechny jeho části
    await __M.rozv(); await dokNahled(); await __M.w(300); document.getElementById('ovyd-text').textContent = 'Příloha oteplení v PDF nebude: výsledek je Nevyhovuje.'; kovOkno(kovStav(__dokPdf.x.data), true); document.getElementById('modal-ovyd').classList.add('open'); await __M.w(100);
  }), '#modal-ovyd');
  add('rozvaděč – oteplení s ventilátorem a protokol oteplovací zkoušky (Dokumenty)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); const o = document.querySelector('[data-oddil="otepleni"]'); o.open = true;
    const v = dokForm().querySelector('[data-dk="otepleni.vetrani"]'); v.value = 'ventilator'; v.dispatchEvent(new Event('change', { bubbles: true }));
    const z = document.querySelector('[data-oddil="otzk"]'); z.open = true; TD_AKCE.tdOtzMistoPridat(); TD_AKCE.tdOtzOkoliPridat();
    const r = z.querySelector('.otz-misto .otz-m-pr'); r.checked = true; otzPrubehPrekreslit();
    z.scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč – náhled tisku protokolu oteplovací zkoušky (PDF)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvZalozkaNastavit('dok'); const v = dokForm().querySelector('[data-dk="otepleni.vetrani"]'); v.value = 'ventilator'; v.dispatchEvent(new Event('change', { bubbles: true }));
    await TD_AKCE.tdROtzTisk(); await __M.w(400);
  }));
  add('rozvaděč – náhled PDF', 'Tvorba dokumentace', E(async () => { await __M.rozv(); await dokNahled(); await __M.w(400); }));
  add('rozvaděč – přeplněná řada', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); rozvVlozit('v-fa-3-C32', 0, 0); document.getElementById('toast-wrap').innerHTML = '';   // hláška by na telefonu stála nad lištou akcí a zakryla tlačítka vlastností (přeplnění hlásí i pruh v pohledu)
    document.getElementById('rz-pohled').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  // rozvaděč PSC (etapa 5a)
  add('rozvaděč – výstraha DBO nad 250 A (převést na PSC)', 'Tvorba dokumentace', E(async () => {
    await __M.rozv(); const e = dokForm().querySelector('[data-dk="privodIn"]'); e.value = '400'; rozvPscUpozObnovit(); await __M.w(100);
  }));
  add('rozvaděč PSC – seznam', 'Tvorba dokumentace', E(async () => { dokOtevritSeznam('psc'); await __M.w(100); }));
  add('rozvaděč PSC – editor se třemi poli a panelem pole', 'Tvorba dokumentace', E(async () => { await __M.psc(); }));
  add('rozvaděč PSC – hlavička rozbalená (forma, Icw, Ipk, provedení)', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); document.querySelector('.rz-hlavicka').open = true; await __M.w(100);
  }));
  add('rozvaděč PSC – DIN lišta na montážní desce (panel pole)', 'Tvorba dokumentace', E(async () => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('psc'); pscPolePridat(rozvPolozkaNorm({ druh: 'skrin', nazev: 'Skříň s deskou', rady: '', modulu: '', deska: { sirkaMm: 554, vyskaMm: 730 } }, 'skrin'), true);
    rozvVlozit('v-fa-1-B16'); __rz.vyber = null; __rz.pole = 0; rozvVlastnostiVykreslit(); await __M.w(150);
    document.querySelectorAll('#toast-wrap .toast').forEach(t => t.remove());
    document.getElementById('rz-vlastnosti').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('rozvaděč PSC – karta Pole a skříně', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); __rzF.tab = 'skrine'; rozvFiltryVykreslit(); rozvKnihovnaVykreslit(); await __M.w(100);
  }));
  add('rozvaděč PSC – MCCB na montážní desce vybraný', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); const x = __rz.rady.flatMap(r => r.prvky).find(x => x.ozn === '-QF1'); __rz.vyber = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); await __M.w(100);
  }));
  add('rozvaděč PSC – MCCB vybraný k vložení klepnutím', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); __rz.knihVyber = 'v-qf-3-250'; rozvKnihovnaVykreslit(); rozvPohledVykreslit(); await __M.w(100);
  }));
  add('rozvaděč PSC – náhled PDF', 'Tvorba dokumentace', E(async () => { await __M.psc(); await dokNahled(); await __M.w(400); }));
  // rozvaděč PSC (etapa 5b) — dokumenty, schéma, štítek
  add('rozvaděč PSC – záložka Dokumenty, všechny oddíly otevřené (ověření návrhu)', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); rozvZalozkaNastavit('dok'); document.querySelectorAll('#rz-pan-dok details').forEach(d => { d.open = true; }); await __M.w(150);
  }));
  add('rozvaděč PSC – záložka Schéma, jednopólový list', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); rozvZalozkaNastavit('sch'); await __M.w(200); TD_AKCE.tdRSchList({ getAttribute: () => '1' }); await __M.w(200);
  }));
  add('rozvaděč PSC – záložka 3D, tři pole', 'Tvorba dokumentace', E(async () => { await __M.psc(); rozvZalozkaNastavit('3d'); await __M.w(300); }));
  add('rozvaděč PSC – výrobní štítek', 'Tvorba dokumentace', E(async () => { await __M.psc(); await TD_AKCE.tdRStitek(); await __M.w(300); }));
  add('rozvaděč PSC – vlastní pole (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.psc(); __rzF.tab = 'skrine'; rozvFiltryVykreslit(); rozvKnihovnaVykreslit(); TD_AKCE.tdRVlastni(); await __M.w(100);
  }), '#modal-rz-polozka');
  // výpočet rizika LPS (ČSN EN IEC 62305-2 ed. 3)
  add('riziko LPS – seznam', 'Tvorba dokumentace', E(async () => { dokOtevritSeznam('rlps'); await __M.w(100); }));
  add('riziko LPS – výběr typu objektu', 'Tvorba dokumentace', E(async () => { await __M.rlps(false); }));
  add('riziko LPS – formulář s výsledkem a grafem', 'Tvorba dokumentace', E(async () => { await __M.rlps(true); }));
  add('riziko LPS – vedení, zóny a pokročilé rozbalené', 'Tvorba dokumentace', E(async () => {
    await __M.rlps(true); TD_AKCE.tdRlVedeniPridat({ getAttribute: () => 'tel' }); TD_AKCE.tdRlZonaPridat({ getAttribute: () => 'venku' });
    dokForm().querySelectorAll('details').forEach(d => { d.open = true; }); document.getElementById('toast-wrap').innerHTML = ''; await __M.w(100);
    document.querySelector('.rl-vedeni').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('riziko LPS – chybí Td', 'Tvorba dokumentace', E(async () => { await __M.rlps(true); delete __rl.d.v.td; delete __rl.d.prevz.td; rlKreslit(); await __M.w(100); }));
  add('riziko LPS – návrh ochrany (okno)', 'Tvorba dokumentace', E(async () => { await __M.rlps(true); TD_AKCE.tdRlNavrh(); await __M.w(150); }), '#modal-rl-navrh');
  add('riziko LPS – převzít z revize (okno)', 'Tvorba dokumentace', E(async () => { await __M.rlps(true); TD_AKCE.tdRlPrevzit(); await __M.w(150); }), '#modal-rl-prevzit');
  add('riziko LPS – mapa okresů s vybraným okresem (okno)', 'Tvorba dokumentace', E(async () => {
    await __M.rlps(true); TD_AKCE.tdRlMapa(); __rlMapa.vyber = 'CZ0722000000'; rlMapaKreslit(); await __M.w(150);
  }), '#modal-rl-mapa');
  add('riziko LPS – Td podle okresu, návrh z adresy', 'Tvorba dokumentace', E(async () => {
    await __M.rlps(true); delete __rl.d.v.td; delete __rl.d.prevz.td; __rl.d.misto = 'Polní 12, Kyjov'; rlKreslit();
    document.querySelector('.rl-okres-akce').scrollIntoView({ block: 'start' }); await __M.w(100);
  }));
  add('riziko LPS – náhled PDF', 'Tvorba dokumentace', E(async () => { await __M.rlps(true); await dokNahled(); await __M.w(400); }));
  // dialogy
  const D = (id, krok) => add('dialog ' + id, 'Dialogy', krok, '#' + id);
  D('modal-revize', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); openModalRevize(); await __M.w(100); }));
  // Ochrana před ztrátou dat (v9.159) — okna jsou v testech potlačená příznakem, tady se otevírají přímo
  const OBN = (krok) => E(async (krok) => {
    showScreen('home');
    const Z = { _format: 'revize-el-backup', _timestamp: '2026-12-13T16:42:00Z', technik: { jmeno: 'Jan Vymyšlený' }, archiv: [{}, {}, {}], odberatele: [], plan: { objekty: [] },
      dokumentace: { dokumenty: [{}], rozvKnihovna: [], rozvKnihovnaBezImportu: true } };
    const K = { _format: 'revize-el-knihovna-zaloha', datum: '2026-12-10T09:15:00Z', polozky: [{}, {}] };
    __obn = krok === 'nahled' ? { krok, handle: { name: 'Revize zálohy' }, zaloha: { nazev: 'revize-el-zaloha-2026-12-13_17-42.json', data: Z }, knih: { nazev: 'revize-el-knihovna.json', data: K } }
      : krok === 'knihovna' ? { krok, poObnove: true } : { krok, zPrazdneho: true };
    obnVykreslit(); document.getElementById('modal-obnova').classList.add('open'); await __M.w(100);
  }, krok);
  add('dialog modal-obnova (Program je prázdný)', 'Dialogy', OBN('volba'), '#modal-obnova');
  add('dialog modal-obnova (náhled obnovy ze složky)', 'Dialogy', OBN('nahled'), '#modal-obnova');
  add('dialog modal-obnova (obnovit i knihovnu výrobců)', 'Dialogy', OBN('knihovna'), '#modal-obnova');
  // Ochrana dat při načítání a obnově (v9.178)
  D('modal-ozd-nacist', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); window.__formDirty = true; ozdDriv({ co: 'nacist', nova: 'RE-26-0050' }, function () {}); document.getElementById('ozd-nac-chyba').textContent = 'Rozepsanou práci se nepodařilo uložit do tohoto zařízení. Nic se nenačetlo.'; await __M.w(100); }));
  add('dialog modal-obnova (odmítnutý soubor)', 'Dialogy', E(async () => { showScreen('home'); ozdOdmitnout('Smlouva_o_dilo_kopie_z_e-mailu_2026-12-01.json', 'zaloha', 'Zprávy v archivu – 12. položka je prázdná nebo poškozená'); await __M.w(100); }), '#modal-obnova');
  add('úvod – vrátit stav před obnovou, fotky v záloze', 'Úvod', E(async () => {
    showScreen('home'); __ozdZpet = { popis: 'Data obnovena ze zálohy', cas: '14:05', bezi: true }; ozdZpetRadek(); __ozdZpet = null;
    document.getElementById('ozd-foto-text').textContent = '(12 fotek, soubor bude asi o 8,4 MB větší)'; document.getElementById('ozd-zpet').scrollIntoView(); await __M.w(100);
  }));
  // Pruh o stavu úložiště (v9.174) — vykreslí se a stav se hned vrátí, ať se ukládání testu nezdrží.
  const PRUH = (typ) => E(async (typ) => {
    await __M.otevri('RE-26-0101'); showScreen('form');
    const n = ulzNeulozeno, st = ULZ.stav;
    if (typ === 'neulozeno') ulzNeulozeno = () => true; else ULZ.stav = 'ceka';
    ulzPruh(); ulzNeulozeno = n; ULZ.stav = st; await __M.w(100);
  }, typ);
  add('pruh úložiště – data se neuložila', 'Zpráva', PRUH('neulozeno'), '#ulz-pruh');
  add('pruh úložiště – databáze se otevírá pomalu', 'Zpráva', PRUH('ceka'), '#ulz-pruh');
  D('modal-ulz-ios', E(async () => {
    showScreen('home');
    document.getElementById('ulz-ios-text').innerHTML = '<p>V tomto zařízení zůstala stará databáze programu. V dnešních datech z ní chybí <b>2 zprávy</b>:</p><p class="ulz-ios-sez">RE-26-0050 – Zapomenutý dům<br>RE-26-0051 – Dům 51</p>';
    document.getElementById('modal-ulz-ios').classList.add('open'); await __M.w(100);
  }));
  D('modal-leave-form', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); window.__formDirty = true; attemptLeaveForm(function () {}); await __M.w(100); }));
  D('modal-najit', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); najitOtevrit(); await __M.w(100); }));
  D('modal-napaji', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); await __M.w(80);
    const b = document.querySelector('#rozvadece-container [data-action="stromPriradit"]'); if (b) stromPriradit(b); await __M.w(100);
  }));
  D('modal-normy-editor', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); otevritNormyEditor(); await __M.w(100); }));
  D('modal-odberatel', E(async () => { showScreen('home'); openOdberatelModal(); await __M.w(100); }));
  D('modal-snippety', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); otevritKnihovnuTextu('f_zhodnoceni'); await __M.w(100); }));
  D('modal-typicke-texty', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); otevritTypickeTexty('f_zhodnoceni'); await __M.w(100); }));
  D('modal-teren', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); terenOtevrit(); await __M.w(100); }));
  D('modal-teren (stroje)', E(async () => { await __M.otevri('RS-26-0001'); showScreen('form'); terenOtevrit(); await __M.w(100); }));
  S[S.length - 1].koren = '#modal-teren';
  // v9.184: body prohlídky v listu do terénu, závady z minulé revize
  D('modal-teren (body prohlídky)', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); terenOtevrit({ body: true }); await __M.w(100); }));
  S[S.length - 1].koren = '#modal-teren';
  add('zpráva – závady z minulé revize (rozbalený pruh)', 'Zpráva', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form');
    const p = { uid: 'z-min-test', typ: 'elektro', ev_cislo: 'RE-22-0007', data: { typ: 'elektro', ev_cislo: 'RE-22-0007', ukonceni: '2022-05-14', zavady: [
      { kod: 'C1', popis: 'Poškozený kryt zásuvky v technické místnosti, přístupné živé části', norma: 'ČSN 1' }, { kod: 'C3', popis: 'Chybí popis obvodů', norma: 'ČSN 2' }] } };
    const ja = archiv.find(z => z.uid === __openZpravaUid), puv = ja.predchudce_uid; archiv.push(p); ja.predchudce_uid = p.uid;
    switchTab('zaver', aktivniTabBar().querySelector('[data-tab="zaver"]')); __zmr = { 'z-min-test': {} }; __zmrOtevr = true; zmrObnovit();
    ja.predchudce_uid = puv; archiv.pop(); __zmr = {}; __zmrOtevr = false; await __M.w(100);
  }));
  D('modal-rz', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); rychleZadaniOtevrit(); await __M.w(150); }));
  D('modal-vlozit-mereni', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    vlozitMereniOtevrit({ od: 1, text: 'Pračka\tABB\tB\t16\t\t\t3,00\nMyčka\tABB\tB\t16\t\t\t0,90' }); await __M.w(150);
  }));
  D('modal-vlozit-mereni (chránič)', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    vlozitMereniOtevrit({ od: 1, text: 'Č.\tNázev obvodu\tCh./Typ\tA\tIΔn\tPoznámka\nFI20\t\t\t40\t0,03A\tCHRÁNIČ\n21\tZásuvky\tB\t16\t\t\n22\tSvětla\tB\t10\t\t' }); await __M.w(150);
  }));
  S[S.length - 1].koren = '#modal-vlozit-mereni';
  D('modal-metrel (strom, hledání)', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    const r = await fetch('testy/vstupy/metrel-areal.padfx'); await mtlOtevritSoubor(new File([await r.arrayBuffer()], 'metrel-areal.padfx'));
    const h = document.getElementById('mtl-hledat'); h.value = 'RS-A1'; h.dispatchEvent(new Event('input', { bubbles: true }));
    mtlZaskrtnout(__mtl.M.rozv[1].id, true); await __M.w(150);
  }));
  S[S.length - 1].koren = '#modal-metrel';
  D('modal-metrel (rozvaděč už ve zprávě)', E(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]'));
    const r = await fetch('testy/vstupy/metrel-areal.padfx'); await mtlOtevritSoubor(new File([await r.arrayBuffer()], 'metrel-areal.padfx'));
    const id = __mtl.M.rozv[0].id; mtlZaskrtnout(id, true);
    document.querySelector('#rozvadece-container .rozv-nazev').value = __mtl.M.rozv[0].nazev;
    document.querySelector('#rozvadece-container .rozv-umisteni').value = 'x';
    mtlNacistVybrane(); await __M.w(150);
  }));
  S[S.length - 1].koren = '#modal-metrel';
  D('modal-sp-pristroje', E(async () => { await __M.otevri('RSP-26-0001'); showScreen('form'); spotrPristrojeOtevrit(); await __M.w(100); }));
  D('modal-sp-lhuty', E(async () => { await __M.otevri('RSP-26-0001'); showScreen('form'); spotrLhutyOtevrit(); await __M.w(100); }));
  D('modal-vnorit', E(async () => { showScreen('home'); otevritVnoritModal(0); await __M.w(100); }));
  D('modal-dok-vzor', E(async () => { await __M.dok(); TD_AKCE.tdVzorZeSkupiny(document.querySelector('.dk-skupina [data-action="tdVzorZeSkupiny"]')); await __M.w(100); }));
  D('modal-dok-vlozit', E(async () => { await __M.dok(); dokVlozitDialog(document.querySelector('.dk-skupina')); await __M.w(100); }));
  D('modal-dok-katalog', E(async () => { dokOtevritSeznam('pouvv'); dokKatalogOtevrit(); await __M.w(100); }));
  D('modal-dok-vzor-jmeno', E(async () => {
    await __M.dok(); dokVzorDialog({ nazev: 'Kotelna (plynová, bez trvalé obsluhy)', kody: {}, pozn: '', texty: {} }, null);
    await dokVzorUlozit(); await __M.w(100);
  }));
  D('modal-rz-polozka', E(async () => { await __M.rozv(); TD_AKCE.tdRVlastni(); await __M.w(100); }));
  D('modal-rz-import', E(async () => {
    dokOtevritSeznam('rozv');
    await rozvImportSoubor(new File(['kategorie;typ;sirka_moduly;poly\nFA;VYM-1;1;1\nXY;VYM-2;;5\n'], 'vymysleny.csv')); await __M.w(100);
  }));
  add('rozvaděč – import knihovny, výběr výrobců (okno)', 'Tvorba dokumentace', E(async () => {
    dokOtevritSeznam('rozv');
    await rozvImportSoubor(new File(['druh;kategorie;vyrobce;typ;sirka_moduly;poly;in;charakteristika\npristroj;FA;Výrobce A;VA-1;1;1;16;B\npristroj;FA;Výrobce B s delším jménem;VB-1;1;1;10;B\npristroj;FA;Výrobce C;VC-1;1;3;25;C\n'], 'vymysleny.csv'));
    __rzImport.vyrOtevr = true; __rzImport.vyrVyp = { 'Výrobce C': 1 }; rozvImportNahled(); await __M.w(100);
  }), '#modal-rz-import');
  D('modal-plan-objekt', E(async () => {
    otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    const el = document.querySelector('#screen-plan [data-action="planOtevritObjekt"], #screen-plan .plan-nazev');
    if (el) el.click(); await __M.w(150);
    if (!document.querySelector('#modal-plan-objekt.open')) { planOtevritObjekt(null); await __M.w(100); }
  }));
  D('modal-plan-slozka', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planOtevritSlozku(null, 'budova'); await __M.w(100); }));
  D('modal-plan-stitky', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planSpravaStitku(); await __M.w(100); }));
  D('modal-plan-technici', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planTechnici(); await __M.w(100); }));
  D('modal-plan-termin', E(async () => {
    otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    const c = document.querySelector('#screen-plan [data-action="planTermin"]'); if (c) planTermin(c); await __M.w(100);
  }));
  // v9.177: víc termínů jednoho druhu v buňce, oznámení o zákaznících se stejným místem
  add('dialog modal-plan-termin (víc termínů)', 'Dialogy', E(async () => {
    otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
    const c = document.querySelector('#screen-plan [data-action="planTermin"]'); if (c) planTermin(c); await __M.w(50);
    const b = document.querySelector('[data-action="pvtPridat"]'); b.click(); b.click(); await __M.w(80);
  }), '#modal-plan-termin');
  add('dialog modal-pzk (dva zákazníci)', 'Dialogy', E(async () => {
    const A = archiv, P = STORE.plan; const z = (uid, prov) => ({ uid, typ: 'elektro', misto: 'Rodinný dům', datum: '2026-02-0' + uid, data: { provozovatel: prov, pristi: '2031-02-01' } });
    archiv = [z('1', 'Jan Vymyšlený, Dlouhá ulice 125, Vymyšlené Město'), z('2', 'Petr Smyšlený')]; STORE.plan = { migraceSkupin: true, objekty: [{ id: 'x', klic: 'rodinný dům', nazev: 'Rodinný dům', cyklus: {}, terminy: [] }] };
    showScreen('plan'); renderPlan(); pzkOznamit(); archiv = A; STORE.plan = P; await __M.w(80);
  }), '#modal-pzk');
  D('modal-plan-tisk', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planExport(); await __M.w(150); }));
  D('modal-plan-vlozit', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planVlozitZExcelu(); await __M.w(100); }));
  add('dialog modal-plan-vlozit (náhled s ručním doplněním)', 'Dialogy', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planVlozitZExcelu();
    document.getElementById('plan-vlozit-text').value = 'Č.\tObjekt\t2026\t2027\n1\tKotelna u vymyšlené haly\tH+S\tS+H\n\t\tleden+září\tleden+květen+září'; planVlozitRozebrat(); await __M.w(100); }), '#modal-plan-vlozit');
  D('modal-plan-skryte', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planObnovitSkryte(); await __M.w(100); }));
  D('modal-plan-hv', E(async () => { otevritPlan(); await __M.w(300); document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open')); planHromadnaVolba('technik'); await __M.w(100); }));
  // ostatní dialogy otevřené natvrdo (obsah dosadí program až při skutečném použití)
  // Kontrola zprávy před PDF — skutečné nálezy (v9.153)
  D('modal-pdf-options', E(async () => { await __M.otevri('RE-26-0101'); showScreen('form'); document.getElementById('f_ev_cislo').value = ''; generujPDFAsk(); await __M.w(200); }));
  for (const id of ['modal-email', 'modal-pretazeni', 'modal-ai', 'modal-ai-panel', 'modal-prirazit-odb', 'modal-plan-shody']) {
    D(id, E(async (id) => { await __M.otevri('RE-26-0101'); showScreen('form'); document.getElementById(id).classList.add('open'); await __M.w(80); }, id));
  }
  return S;
}

// Cílené kontroly tabulky měření (nad rámec obecného soupisu)
async function zvlastni(p, vp) {
  await p.evaluate(() => __M.uklid());
  // Hlídání závad (v9.170): tlačítka ve sloupcích Místo i řádek protokolu „ODSTR."
  // musí být celé ve viditelné šířce archivu (tabulka se posouvá do strany).
  const zod = await p.evaluate(async () => {
    await __M.zodPriprav(); showScreen('home'); await __M.w(100);
    const c = document.getElementById('archiv-container');
    const mez = () => { const r = c.getBoundingClientRect(); return [r.left - 0.5, Math.min(r.right, innerWidth) + 0.5]; };
    const mimo = [];
    c.scrollLeft = 0; await __M.w(50);
    let [L, R] = mez();
    const m = document.querySelectorAll('.zod-m-in');
    m.forEach(e => [e].concat(Array.from(e.children)).forEach(x => { const r = x.getBoundingClientRect();
      if (r.width && (r.left < L || r.right > R)) mimo.push('ODSTR: ' + (x.className || x.tagName) + ' ' + Math.round(r.left) + '–' + Math.round(r.right)); }));
    const tl = Array.from(document.querySelectorAll('.zod-sl button'));
    for (const b of tl) {
      c.scrollLeft = b.closest('td').offsetLeft - 4; await __M.w(20); [L, R] = mez();
      const r = b.getBoundingClientRect();
      if (r.left < L || r.right > R) mimo.push(b.textContent.trim() + ' ' + Math.round(r.left) + '–' + Math.round(r.right) + ' (vidět ' + Math.round(L) + '–' + Math.round(R) + ')');
    }
    c.scrollLeft = 0;
    // datum v archivu na jednom řádku (v9.170)
    const dat = Array.from(c.querySelectorAll('.archiv-dat')).filter(e => e.getClientRects().length);
    const dat2 = dat.filter(e => e.getClientRects().length !== 1).map(e => e.textContent);
    await __M.uklid();
    return { n: tl.length, m: m.length, mimo, dat: dat.length, dat2 };
  });
  check(vp.n + ' · archiv: datum zprávy na jednom řádku', zod.dat >= 5 && !zod.dat2.length, JSON.stringify(zod.dat2));
  check(vp.n + ' · archiv: tlačítka hlídání závad a řádek protokolu jsou celé ve viditelné šířce', zod.n >= 4 && zod.m >= 1 && !zod.mimo.length, JSON.stringify(zod));
  const t = await p.evaluate(async () => {
    await __M.otevri('RE-26-0101'); showScreen('form'); switchTab('mereni', aktivniTabBar().querySelector('[data-tab="mereni"]')); await __M.w(150);
    const wrap = document.querySelector('#rozvadece-container .meas-table-wrap');
    wrap.scrollIntoView({ block: 'start' }); await __M.w(100);
    const tr = wrap.querySelector('tr[data-rowtype="obvod"]');
    const pred = [0, 1].map(i => tr.children[i].getBoundingClientRect().left);
    wrap.scrollLeft = 500; wrap.dispatchEvent(new Event('scroll')); await __M.w(150);
    const po = [0, 1].map(i => tr.children[i].getBoundingClientRect().left);
    const th = Array.from(wrap.querySelectorAll('thead th')).map(h => parseFloat(getComputedStyle(h).fontSize));
    const r = wrap.getBoundingClientRect();
    return { posunuto: wrap.scrollLeft, pred, po, sirsi: wrap.scrollWidth > wrap.clientWidth, thMin: Math.min(...th), wrapVDispleji: r.left >= 0 && r.right <= innerWidth + 1 };
  });
  check(vp.n + ' · měření: tabulka se posouvá uvnitř rámečku, rámeček je v displeji', t.sirsi && t.posunuto > 0 && t.wrapVDispleji, JSON.stringify(t));
  check(vp.n + ' · měření: ukotvený sloupec Č. + Název při posunu zůstává na místě', Math.abs(t.pred[0] - t.po[0]) < 1 && Math.abs(t.pred[1] - t.po[1]) < 1, JSON.stringify([t.pred, t.po]));
  check(vp.n + ' · měření: záhlaví čitelné (písmo ≥ 11 px)', t.thMin >= 11, String(t.thMin));
  // nejvzdálenější buňku (Kabel) vyplnit prstem
  const bod = await p.evaluate(async () => {
    const tr = document.querySelectorAll('#rozvadece-container tr[data-rowtype="obvod"]')[1];
    const i = fillCilovyInput(tr, 15); i.value = ''; window.__formDirty = false;
    i.scrollIntoView({ block: 'center', inline: 'center' }); await __M.w(200);
    const r = i.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await p.touchscreen.tap(bod.x, bod.y);
  await p.keyboard.type('CYKY 3×1,5');
  const vypl = await p.evaluate(async () => {
    const tr = document.querySelectorAll('#rozvadece-container tr[data-rowtype="obvod"]')[1];
    const i = fillCilovyInput(tr, 15);
    const D = getData();
    return { fokus: document.activeElement === i, hodnota: i.value, dirty: !!window.__formDirty,
             vDatech: D.rozvadece[0].mereni.filter(m => m.rowtype === 'obvod')[1].kabel };
  });
  check(vp.n + ' · měření: buňku Kabel jde klepnutím vyplnit a hodnota jde do dat', vypl.fokus && vypl.hodnota === 'CYKY 3×1,5' && vypl.dirty && vypl.vDatech === 'CYKY 3×1,5', JSON.stringify(vypl));
}

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const err = [];
  const PCREZIM = REZIM === 'pc' || REZIM === 'pcstyly';
  const viewporty = (PCREZIM ? PC : MOBIL).filter(v => !VPJEN || VPJEN.includes(v.n));
  const vysledky = [];
  const styly = {};
  if (REZIM !== 'test') fs.mkdirSync(VYSTUP, { recursive: true });
  for (const vp of viewporty) {
    const mobil = !PCREZIM;
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1,
      isMobile: mobil, hasTouch: mobil });
    const p = await ctx.newPage();
    p.on('pageerror', e => err.push(vp.n + ': ' + e.message));
    p.on('dialog', d => d.accept());
    await p.addInitScript(() => {
      try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {}
      const T = Date.UTC(2026, 9, 15, 8, 0, 0); const D0 = Date;
      class FD extends D0 { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }
      FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
      let s = 42; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    });
    await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(900);
    await p.evaluate(pomocnik);
    await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString()); await p.evaluate('window.__zsSkrin = ' + require('./zasuvkova-skrin.js').toString()); await p.evaluate('window.__zodFixt = ' + require('./zavady-odstraneni-data.js').toString());
    await p.evaluate(() => __M.fixture());
    const zalozky = await rozbalitZalozky(p);
    const S = vsechnyStavy(zalozky).filter(s => !JEN || JEN.test(s.id));
    for (const s of S) {
      await p.evaluate(() => __M.uklid());
      let chyba = '';
      try { await s.krok(p); } catch (e) { chyba = e.message.split('\n')[0]; }
      const soubor = (vp.n + '-' + s.id).replace(/[^a-z0-9áčďéěíňóřšťúůýž–-]+/gi, '_');
      if (REZIM === 'pc') {
        await p.screenshot({ path: path.join(VYSTUP, soubor + '.png'), fullPage: true, animations: 'disabled', caret: 'hide' });
        continue;
      }
      if (REZIM === 'pcstyly') {
        styly[soubor] = await p.evaluate(() => {
          // FNV-1a — stačí na porovnání, celé styly by byly stovky MB
          const h = t => { let x = 0x811c9dc5; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
          return Array.from(document.querySelectorAll('*')).map(e => {
            const r = e.getBoundingClientRect();
            const poz = [r.x, r.y, r.width, r.height].map(v => v.toFixed(2)).join(',');
            // běžící animace (pulsující 📰) by se lišila podle okamžiku — jen poloha
            if (e.getAnimations && e.getAnimations().length) return e.tagName + '#' + e.id + ' ' + poz + ' anim';
            // seřazené — pořadí vlastních proměnných (--accent…) Chrome vypisuje podle
            // toho, kde v souboru jsou, i když se hodnoty nezměnily
            const c = getComputedStyle(e); const v = [];
            for (let k = 0; k < c.length; k++) v.push(c[k] + ':' + c.getPropertyValue(c[k]));
            const t = v.sort().join(';');
            return e.tagName + '#' + e.id + '.' + (typeof e.className === 'string' ? e.className : '') + ' ' + poz + ' ' + h(t);
          });
        });
        continue;
      }
      if (REZIM === 'soupis' && vp.n === '375') {
        await p.screenshot({ path: path.join(VYSTUP, soubor + '.jpg'), type: 'jpeg', quality: 55, animations: 'disabled', caret: 'hide' });
      }
      const korenOk = !s.koren || await p.evaluate(k => !!document.querySelector(k), s.koren);
      const v = korenOk && !chyba ? await p.evaluate(o => __M.kontrola(o), { vw: vp.w, vh: vp.h, koren: s.koren || null }) : { problemy: [], vnitrniPosun: [] };
      if (chyba || !korenOk) v.problemy.push({ kat: 'stav-nejde-otevřít', sig: chyba || ('nenalezeno ' + s.koren), text: '', pocet: 1 });
      vysledky.push({ stav: s.id, skupina: s.skupina, vp: vp.n, problemy: v.problemy, vnitrniPosun: v.vnitrniPosun });
      const n = v.problemy.length;
      check(vp.n + ' · ' + s.id, n === 0, n ? v.problemy.slice(0, 4).map(x => x.kat + ' ' + x.sig + (x.extra ? ' (' + x.extra + ')' : '')).join(' | ') + (n > 4 ? ' … +' + (n - 4) : '') : '');
    }
    if (!PCREZIM && !JEN) await zvlastni(p, vp);
    await ctx.close();
  }
  // PC: mobilní pravidla se nesmí uplatnit — hlavně vlastní zaškrtávátko
  if (REZIM === 'test' && !VPJEN) {
    for (const vp of PC) {
      const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
      const p = await ctx.newPage();
      p.on('pageerror', e => err.push(vp.n + ': ' + e.message));
      await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
      await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
      await p.waitForTimeout(900);
      await p.evaluate(pomocnik);
      await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString()); await p.evaluate('window.__zsSkrin = ' + require('./zasuvkova-skrin.js').toString()); await p.evaluate('window.__zodFixt = ' + require('./zavady-odstraneni-data.js').toString());
    await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString()); await p.evaluate('window.__zsSkrin = ' + require('./zasuvkova-skrin.js').toString()); await p.evaluate('window.__zodFixt = ' + require('./zavady-odstraneni-data.js').toString());
      await p.evaluate(() => __M.fixture());
      const v = await p.evaluate(async () => {
        const out = { mq: matchMedia('(max-width:600px), (pointer:coarse) and (max-height:500px)').matches, spatne: [], n: 0 };
        const zkontroluj = () => document.querySelectorAll('input[type=checkbox], input[type=radio]').forEach(c => {
          if (!c.getClientRects().length) return;
          out.n++;
          const cs = getComputedStyle(c);
          if (cs.appearance !== 'auto' || cs.borderTopWidth === '11px' || parseFloat(cs.width) > 30) out.spatne.push((c.id || c.className || c.type) + ' ' + cs.appearance + ' ' + cs.width);
        });
        showScreen('home'); zkontroluj();
        showScreen('nastaveni'); zkontroluj();
        await __M.otevri('RE-26-0101'); showScreen('form');
        for (const t of ['titulni', 'popis', 'checklist', 'mereni']) { switchTab(t, aktivniTabBar().querySelector('[data-tab="' + t + '"]')); await __M.w(50); zkontroluj(); }
        return out;
      });
      check(vp.n + ' (PC) · mobilní pravidla se neuplatní', !v.mq);
      check(vp.n + ' (PC) · zaškrtávátka a přepínače mají nativní vzhled (' + v.n + ' kusů)', v.n > 20 && v.spatne.length === 0, v.spatne.slice(0, 3).join(' | '));
      await ctx.close();
    }
  }
  if (REZIM === 'pcstyly') fs.writeFileSync(path.join(VYSTUP, 'styly.json'), JSON.stringify(styly));
  if (!PCREZIM) {
    if (REZIM === 'soupis') fs.writeFileSync(path.join(VYSTUP, 'vysledky.json'), JSON.stringify(vysledky, null, 1));
    check('bez chyb stránky', err.length === 0, err.slice(0, 3).join(' | '));
    console.log(res.join('\n'));
  } else console.log((REZIM === 'pc' ? 'snímky PC: ' : 'otisky stylů PC: ') + VYSTUP + (err.length ? '\nchyby: ' + err.join(' | ') : ''));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.error('CRASH:', e.message); process.exit(2); });
