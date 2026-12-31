// Výsledky bez předvyplnění (v9.184): nová zpráva začíná „— vyberte —", starší zprávy a jejich PDF beze změny.
// Klíč v datech chybí = starší zpráva, chová se jako dřív. Klíč "" = technik zatím nevybral.
// Stará strana je napevno v9.183 (port 8924). Vše vymyšlené.
const { chromium } = require('./pw');
const { spojStrany } = require('./predvyplneno');   // v9.185: seznam zkoušek v kapitole 1 podle výsledků
const PORT = process.env.PORT || 8901, STARY = 8924;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 900)));
const PRIPADY = [['elektro', 'dum'], ['elektro', 'byt'], ['elektro', 'prumysl'], ['elektro', 'spolecne'], ['elektro', 'nabijeni'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'spotrebice']];

const stranka = async (b, port, o) => {
  const p = await (await b.newContext(Object.assign({ viewport: { width: 1366, height: 900 } }, o))).newPage(); p.setDefaultTimeout(30000);
  p.chyby = []; p.dialogy = [];
  p.on('pageerror', e => p.chyby.push(e.message)); p.on('dialog', d => { p.dialogy.push(d.message()); d.accept(); });
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + port + '/index.html'); await p.evaluate(() => __ulzStart);
  await p.evaluate(() => {
    STORE.technik = { jmeno: 'Petr Zkušební', osvedceni: '1234/5/26' };
    window.nova = async (typ, pt) => {
      aktPodtyp = pt; novaZprava(typ); showScreen('form');
      const set = (id, v) => { const e = document.getElementById(id); e.value = v; };
      set('f_misto', 'Vymyšlený objekt'); set('f_provozovatel', 'Firma Zkouška\nUlice 1'); set('f_zhodnoceni', 'Závěr zkušební.');
      if (typ === 'elektro') { addRcdRow(); }
      if (typ === 'spotrebice') document.querySelector('#spotrebice-body [data-k="nazev"]').value = 'Vrtačka';
      await new Promise(r => setTimeout(r, 40));
    };
    window.pdf = (fn) => new Promise(r => {
      if (aktTyp === 'spotrebice') { spotrebiceNahled(); setTimeout(() => r(document.getElementById('spotrebice-pdf-pages')), 60); return; }
      window.__pdfHotovoCb = () => r(document.getElementById('pdf-pages')); generujPDF();
    });
    // Číslo skupiny chrániče (rcd-N) je běžící čítač stránky a každé otevření ho přidělí znovu (i ve v9.183) → podle pořadí výskytu
    const rcdPoradi = t => { const m = {}; return t.replace(/"rcd-\d+"/g, x => m[x] = m[x] || '"rcd#' + (Object.keys(m).length + 1) + '"'); };
    window.bez = D => rcdPoradi(JSON.stringify(D, (k, v) => k === 'timestamp' || (k === 'nst' && (delete (v = Object.assign({}, v)).z, 0)) ? undefined
      // v9.183 si do zprávy jiného typu otevřením přidala skrytý prázdný řádek spotřebiče, od v9.184 už ne
      : k === 'seznam' && Array.isArray(v) && v.length === 1 && v[0].sestava === 'P' && v[0].nazev === '' && v[0].chod === 'V' && aktTyp !== 'spotrebice' ? [] : v));
  });
  return p;
};
const zavri = async (p, co) => ok(co + ': žádná chyba v konzoli', !p.chyby.length, p.chyby);

(async () => {
  const b = await chromium.launch();
  // ── 1. Nová zpráva: "" ve všech výsledcích, uložení a otevření beze změny ──
  let p = await stranka(b, PORT);
  for (const [t, pt] of PRIPADY) {
    const r = await p.evaluate(async ([t, pt]) => {
      await nova(t, pt); const D = getData(); saveToArchiv(); const uid = __openZpravaUid;
      const e = () => archiv.find(z => z.uid === uid), a = bez(e().data);
      novaZprava(t === 'elektro' ? 'lps' : 'elektro'); otevritZpravu(archiv.indexOf(e())); await new Promise(r => setTimeout(r, 40));
      const D2 = getData(), v = D => [D['prohlídka'], D.zkouseni, D.celkovy_vysledek].concat(Object.values(D.zkousky));
      return { v: v(D), v2: v(D2), stejne: bez(D2) === bez(D), archiv: bez(e().data) === a, vysledek: e().vysledek, sp: (D.spotrebice.seznam || []).map(x => x.chod + '|' + x.hodnoceni + '|' + x.sestava + '|' + x.metoda) };
    }, [t, pt]);
    ok(t + ' ' + pt + ': nová zpráva má všech 13 výsledků ""', r.v.length === 13 && r.v.every(x => x === ''), r.v);
    ok(t + ' ' + pt + ': uložení, zavření a otevření beze změny, v archivu bez výsledku', r.v2.every(x => x === '') && r.stejne && r.archiv && !r.vysledek, r);
    if (t === 'spotrebice') ok('spotřebiče: nový řádek bez výsledků, sestava a metoda zůstaly', r.sp.join() === '||P|V', r.sp);
  }
  // ── 2. Pole jsou vidět tam, kde se vyplňují, a je jen jedno ──
  const kde = await p.evaluate(async () => {
    const out = {};
    for (const [t, pt] of [['lps', 'dum'], ['stroje', 'stroje'], ['elektro', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'x'], ['elektro', 'dum'], ['lps', 'dum']]) {
      aktPodtyp = pt; novaZprava(t); showScreen('form');
      const vid = id => { const el = document.getElementById(id), pan = el.closest('.tab-panel'); const bt = aktivniTabBar().querySelector('[data-tab="' + pan.id.slice(4) + '"]'); if (!bt) return ''; switchTab(pan.id.slice(4), bt); return el.offsetHeight ? pan.id : ''; };
      (out[t] = out[t] || []).push(vid('f_prohlídka') + '/' + vid('f_zkouseni') + '/' + document.querySelectorAll('[id="f_prohlídka"]').length);
    }
    return out;
  });
  ok('LPS: výsledek prohlídky na záložce prohlídky (i po střídání typů)', kde.lps.every(x => x === 'tab-lps-prohlidka//1'), kde.lps);
  ok('stroje: prohlídka na kontrolách, zkoušení na měření', kde.stroje.every(x => x === 'tab-stroje-kontroly/tab-stroje-mereni/1'), kde.stroje);
  ok('elektro: obě pole na svém místě i po jiných typech', kde.elektro.every(x => x === 'tab-pristroje/tab-pristroje/1'), kde.elektro);

  // ── 3. PDF s nevybranými výsledky nic netvrdí; hůlka, e-mail ──
  for (const [t, pt] of PRIPADY.filter(x => x[0] !== 'spotrebice')) {
    const r = await p.evaluate(async ([t, pt]) => {
      await nova(t, pt); const box = await pdf(); const T = box.textContent, D = getData();
      return { T, mail: textEmailu(D), pan: __pdfVychoziTexty.posudek };
    }, [t, pt]);
    const m = r.T.match(/.{0,40}([Nn]ení schop|schopn[oa] provozu|[Vv]yhovuje|VYHOVUJE|vyhověl|NENÍ|způsobilém).{0,30}/);
    ok(t + ' ' + pt + ': PDF nikde netvrdí „vyhovuje", „schopno" ani „není schopno"', !m, m && m[0]);
    ok(t + ' ' + pt + ': posudek „Celkový výsledek není vyplněn.", výsledky „—"', r.T.includes('Celkový výsledek není vyplněn.') && r.T.includes('Výsledek prohlídky: —') && r.pan === 'Celkový výsledek není vyplněn.');
    ok(t + ' ' + pt + ': e-mail o výsledku mlčí', !/schopn/.test(r.mail), r.mail);
  }
  const zk = await p.evaluate(async () => {
    await nova('elektro', 'dum'); document.getElementById('f_celkovy_vysledek').value = 'neschopno'; document.getElementById('zk_b').value = 'Nevyhovuje'; document.getElementById('zk_c').value = 'Neprovedeno';
    document.getElementById('f_posudek_vlastni').value = '';
    let T = (await pdf()); const bunky = [...T.querySelectorAll('.a4 table tr')].filter(r => /^(a|b|c|d|e|f|g|h|ch|i)\)$/.test((r.cells[0] || {}).textContent)).map(r => r.cells[2].textContent); const ne = /NENÍ z hlediska bezpečnosti schopno/.test(T.textContent);
    showScreen('form'); document.getElementById('f_celkovy_vysledek').value = ''; document.getElementById('f_posudek_vlastni').value = 'Můj vlastní posudek.';
    T = (await pdf()).textContent; return { bunky, ne, vlastni: T.includes('Můj vlastní posudek.') && !T.includes('Celkový výsledek není vyplněn') };
  });
  ok('PDF zkoušek: vybrané se tisknou, nevybrané „—"', zk.bunky.join() === '—,Nevyhovuje,Neprovedeno,—,—,—,—,—,—,—', zk.bunky);
  ok('PDF: vybrané „neschopno" se tiskne, vlastní posudek má přednost', zk.ne && zk.vlastni, zk);
  const hul = await p.evaluate(async () => {
    await nova('elektro', 'dum'); const z = document.getElementById('f_zhodnoceni'); z.value = 'Moje věta';
    switchTab('titulni', document.querySelector('#tab-bar-el [data-tab="titulni"]')); magicZaver();
    const r = { t: z.value, f: document.activeElement.id, h: [...document.querySelectorAll('.toast')].map(x => x.textContent).join() };
    document.getElementById('f_celkovy_vysledek').value = 'schopno'; magicZaver(); r.po = z.value.length > 100; return r;
  });
  ok('hůlka závěru: nic nevloží, upozorní a skočí na celkový výsledek; po výběru vloží', hul.t === 'Moje věta' && hul.f === 'f_celkovy_vysledek' && /Nejdřív vyberte celkový výsledek/.test(hul.h) && hul.po, hul);
  const bal = await p.evaluate(async () => {   // soubor, balík a hromadný tisk
    await nova('elektro', 'dum'); saveToArchiv(); const e = archiv[0], D = JSON.parse(JSON.stringify(e.data));
    nacistZpravuZeSouboru(D); const ze = getData();
    return [ze.celkovy_vysledek, ze['prohlídka'], ze.zkousky.a, D.celkovy_vysledek];
  });
  ok('soubor: nevybraný výsledek se přenese jako ""', bal.every(x => x === ''), bal);

  // ── 4. Vše vyhovuje ──
  const klik = async s => { await p.locator(s).click(); };
  await p.evaluate(async () => { await nova('elektro', 'dum'); switchTab('pristroje', document.querySelector('#tab-bar-el [data-tab="pristroje"]')); document.getElementById('zk_c').value = 'Neprovedeno'; });
  const stav = () => p.evaluate(() => VYB_ZKOUSKY.map(k => document.getElementById('zk_' + k).value.slice(0, 4)).join() + ' ' + ['f_zkouseni', 'f_prohlídka', 'f_celkovy_vysledek'].map(i => document.getElementById(i).value).join('|'));
  await klik('[data-action="vybVseVyhovuje"]');
  let s = await stav(); ok('Vše vyhovuje: doplní nevybrané, Neprovedeno nechá, doplní zkoušení; prohlídku a celkový výsledek ne', s === 'Vyho,Vyho,Nepr,Vyho,Vyho,Vyho,Vyho,Vyho,Vyho,Vyho Vyhovuje||', s);
  await p.evaluate(() => { document.getElementById('zk_d').value = 'Nevyhovuje'; });
  await p.locator('.toast button', { hasText: 'ZPĚT' }).last().click();
  s = await stav(); ok('ZPĚT vrátí nevybráno a nesáhne na to, co technik mezitím změnil', s === ',,Nepr,Nevy,,,,,, ||', s);
  await klik('[data-action="vybVseVyhovuje"]');
  s = await stav(); ok('Vše vyhovuje: Nevyhovuje nepřepíše a výsledek zkoušení pak nevyplní', s === 'Vyho,Vyho,Nepr,Nevy,Vyho,Vyho,Vyho,Vyho,Vyho,Vyho ||', s);

  // ── 5. Spotřebiče ──
  await p.evaluate(async () => {
    await nova('spotrebice', 'x'); addSpotrebicPrivod(); addSpotrebic(); addSpotrebic(); addSpotrebic(); addSpotrebic();
    const set = (i, k, v) => { document.querySelectorAll('#spotrebice-body tr')[i].querySelector('[data-k="' + k + '"]').value = v; };
    set(3, 'nazev', 'Pila'); set(3, 'hodnoceni', 'N'); set(4, 'nazev', 'Bruska'); set(4, 'zavady', 'Poškozený přívod'); set(5, 'nazev', 'Konvice'); set(5, 'chod', 'N');
    [0, 1, 3, 4, 5].forEach(i => set(i, 'riso', '>19,9'));   // v9.185: bez naměřené hodnoty by hodnocení nedoplnilo (zkouší test-pdf-tvrzeni.js)
  });
  const sp = () => p.evaluate(() => [...document.querySelectorAll('#spotrebice-body tr')].map(t => ['chod', 'hodnoceni'].map(k => t.querySelector('[data-k="' + k + '"]').value || '-').join('')).join());
  const priv = await p.evaluate(() => { const r = getData().spotrebice.seznam[1]; return [r.trida, r.skupina, r.sestava, r.metoda, r.riso.replace('>19,9', ''), r.imA, r.bmn, r.chod, r.hodnoceni, r.zavady].join('|'); });
  ok('prodlužovací přívod: jen třída, skupina, sestava a metoda', priv === 'II|C|PP|V||||||', priv);
  const kz = await p.evaluate(() => kontrolaZpravy().filter(x => /hodnocení|chodu/.test(x.t)).map(x => x.u + ': ' + x.t));
  ok('kontrola: chybějící hodnocení = chyba, zkouška chodu = jedno upozornění; nepojmenovaný řádek nic', kz.length === 5 && kz.filter(x => x.startsWith('chyba')).length === 4 && kz.filter(x => x.startsWith('upoz')).length === 1, kz);
  await klik('[data-action="vybSpotrVyhovuje"]');
  s = await sp(); ok('Vše vyhovuje u spotřebičů: jen pojmenované, N zůstalo, hodnocení V nedostal vadný chod ani zapsaná závada', s === 'VV,VV,--,VN,V-,N-', s);
  await p.locator('.toast button', { hasText: 'ZPĚT' }).last().click();
  s = await sp(); ok('Vše vyhovuje u spotřebičů: ZPĚT', s === '--,--,--,-N,--,N-', s);
  const jeden = await p.evaluate(() => {
    const D = getData(), t = r => { const d = document.createElement('div'); d.innerHTML = spotrJedenHtml(D, r); return d.textContent; };
    const r = D.spotrebice.seznam;
    return { prazdny: t(r[0]), N: t(Object.assign({}, r[0], { hodnoceni: 'N' })), V: t(Object.assign({}, r[0], { hodnoceni: 'V' })), stary: t({ nazev: 'Starý', chod: '', hodnoceni: '', zavady: '' }) };
  });
  ok('protokol jednoho spotřebiče bez výsledku netvrdí nic', /není vyplněn/.test(jeden.prazdny) && !/vyhovuje|schopen/i.test(jeden.prazdny), jeden.prazdny);
  ok('protokol: N = NEVYHOVUJE, V = vyhovuje a nevybraný chod „—", starší řádek jako dřív', /NEVYHOVUJE/.test(jeden.N) && /schopen provozu/.test(jeden.V) && /Zkouška chodu:—/.test(jeden.V) && /schopen provozu/.test(jeden.stary) && !/—/.test(jeden.stary.split('Zkouška chodu:')[1].slice(0, 20)));
  const ar = await p.evaluate(() => { const v = (a) => vybVysledekArchivu({ typ: 'spotrebice', celkovy_vysledek: '', spotrebice: { seznam: a.map(h => ({ nazev: 'x', hodnoceni: h, bezV: '1' })) } }); return [v(['V', 'V']), v(['V', 'N', '']), v(['V', '']), v([])].join(); });
  ok('archiv: výsledek spotřebičů z řádků', ar === 'schopno,neschopno,,', ar);

  // ── 6. Navázat a Kopírovat ──
  for (const [t, pt] of [['elektro', 'dum'], ['lps', 'dum'], ['stroje', 'stroje'], ['spotrebice', 'x']]) for (const co of ['Navázat', 'Kopírovat']) {
    const r = await p.evaluate(async ([t, pt, co]) => {
      await nova(t, pt); ['f_prohlídka', 'f_zkouseni'].concat(VYB_ZKOUSKY.map(k => 'zk_' + k)).forEach(i => { document.getElementById(i).value = 'Vyhovuje'; }); document.getElementById('f_celkovy_vysledek').value = 'schopno';
      if (t === 'spotrebice') document.querySelectorAll('#spotrebice-body [data-k="chod"],#spotrebice-body [data-k="hodnoceni"]').forEach(e => { e.value = 'V'; });
      saveToArchiv(); const uid = __openZpravaUid, i = archiv.findIndex(z => z.uid === uid), pred = bez(archiv[i].data);
      if (co === 'Navázat') navazatZpravu(i); else formArchivKopirovat(uid, i);
      await new Promise(r => setTimeout(r, 40)); const D = archiv.find(z => z.uid === __openZpravaUid).data;
      return { v: [D['prohlídka'], D.zkouseni, D.celkovy_vysledek].concat(Object.values(D.zkousky), (D.spotrebice.seznam || []).flatMap(x => t === 'spotrebice' ? [x.chod, x.hodnoceni] : [])), puv: bez(archiv.find(z => z.uid === uid).data) === pred, jina: uid !== __openZpravaUid };
    }, [t, pt, co]);
    ok(t + ' – ' + co + ': výsledky jsou "" a původní zpráva beze změny', r.jina && r.puv && r.v.length >= 13 && r.v.every(x => x === ''), r);
  }

  // ── 7. Kontrola před PDF ──
  const kon = await p.evaluate(async () => {
    const out = {}, f = () => kontrolaZpravy().filter(x => /není vybraný výsledek|celkový výsledek|bez výsledku/i.test(x.t)).map(x => x.u + ':' + x.t);
    for (const [t, pt] of [['elektro', 'dum'], ['lps', 'dum'], ['stroje', 'stroje']]) { await nova(t, pt); out[t] = f(); }
    await nova('elektro', 'dum'); vybVseVyhovuje(); document.getElementById('f_prohlídka').value = 'Vyhovuje'; document.getElementById('f_celkovy_vysledek').value = 'schopno'; out.plna = f();
    document.getElementById('zk_ch').value = ''; document.getElementById('zk_i').value = ''; out.dve = f(); return out;
  });
  ok('kontrola elektro: 3 chyby a jedno upozornění se seznamem písmen', kon.elektro.length === 4 && kon.elektro[3] === 'upoz:Zkoušky bez výsledku: a), b), c), d), e), f), g), h), ch), i).', kon.elektro);
  ok('kontrola LPS: prohlídka a celkový výsledek; stroje i zkoušení', kon.lps.length === 2 && kon.stroje.length === 3, [kon.lps, kon.stroje]);
  ok('kontrola: vyplněné nic nehlásí, dvě chybějící zkoušky jmenuje', !kon.plna.length && kon.dve.join() === 'upoz:Zkoušky bez výsledku: ch), i).', kon);
  const skok = await p.evaluate(async () => { await nova('stroje', 'stroje'); generujPDFAsk(); const b = [...document.querySelectorAll('.kz-polozka')].find(x => /výsledek zkoušení/.test(x.textContent)); b.click(); return [document.activeElement.id, document.querySelector('.tab-panel.active').id, document.getElementById('modal-pdf-options').classList.contains('open')].join(); });
  ok('klepnutí na nález skočí na pole', skok === 'f_zkouseni,tab-stroje-mereni,false', skok);
  const presto = await p.evaluate(async () => { generujPDFAsk(); generujPDFPotvrzeno(); await new Promise(r => setTimeout(r, 300)); return document.getElementById('screen-pdf').classList.contains('active'); });
  ok('tisk se nezablokuje („Přesto vygenerovat PDF")', presto);
  const barva = await p.evaluate(async () => { await nova('elektro', 'dum'); switchTab('pristroje', document.querySelector('#tab-bar-el [data-tab="pristroje"]')); const e = document.getElementById('zk_a'), c = () => getComputedStyle(e).backgroundColor, a = c(); e.value = 'Vyhovuje'; return [a, c()]; });
  ok('nevybraný výsledek je barevně vidět', barva[0] !== barva[1] && barva[0] === 'rgb(255, 243, 214)', barva);

  // ── 8. Klávesnice ──
  await p.evaluate(() => { ['zk_a'].forEach(i => { document.getElementById(i).value = ''; }); document.getElementById('f_prohlídka').focus(); });
  const kl = async (...k) => { for (const x of k) await p.keyboard.press(x); return p.evaluate(() => document.activeElement.id || document.activeElement.className); };
  const v = id => p.evaluate(i => document.getElementById(i).value, id);
  ok('Enter jde po výsledcích a Shift+Enter zpět', await kl('Enter') === 'f_zkouseni' && await kl('Enter') === 'zk_a' && await kl('Shift+Enter') === 'f_zkouseni' && await kl('Enter') === 'zk_a');
  await kl('v'); const k1 = await v('zk_a'); await kl('ArrowDown'); const k2 = await v('zk_a'), kf = await p.evaluate(() => document.activeElement.id); await kl('n'); const k3 = await v('zk_b'); await kl('x'); const k4 = await v('zk_b'); await kl('ArrowUp'); const k4b = await v('zk_b'); await kl('ArrowDown', 'Delete'); const k5 = await v('zk_b');
  ok('V, N, X, Delete; šipky chodí a hodnotu nemění', [k1, k2, kf, k3, k4, k4b, k5].join() === 'Vyhovuje,Vyhovuje,zk_b,Nevyhovuje,Neprovedeno,Neprovedeno,', [k1, k2, kf, k3, k4, k4b, k5]);
  await kl('ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageDown'); ok('← → Home End PageDown hodnotu nemění', await v('zk_a') === 'Vyhovuje' && await v('zk_b') === '');
  await p.evaluate(() => document.getElementById('zk_i').focus()); ok('Enter z posledního pole jde na tlačítko Pokračovat', await kl('Enter') === 'tab-nav-next');
  await p.evaluate(() => { document.getElementById('f_prohlídka').value = ''; document.getElementById('f_prohlídka').focus(); }); await kl('x'); ok('X u prohlídky (tu volbu nemá) nic neudělá', await v('f_prohlídka') === '');
  await p.evaluate(() => { switchTab('zaver', document.querySelector('#tab-bar-el [data-tab="zaver"]')); document.getElementById('f_celkovy_vysledek').focus(); }); await kl('n'); const c1 = await v('f_celkovy_vysledek'); await kl('v'); const c2 = await v('f_celkovy_vysledek'); await kl('Delete');
  ok('celkový výsledek: V schopno, N neschopno, Delete nevybráno', c1 === 'neschopno' && c2 === 'schopno' && await v('f_celkovy_vysledek') === '', [c1, c2]);
  await p.evaluate(async () => { await nova('spotrebice', 'x'); addSpotrebic(); document.querySelector('#spotrebice-body [data-k="chod"]').focus(); });
  await kl('v', 'ArrowRight', 'n'); let q = await sp(); const kz2 = await p.evaluate(() => document.activeElement.dataset.k); await kl('ArrowDown', 'ArrowDown', 'ArrowLeft'); const q2 = await sp(); await kl('ArrowUp', 'Delete');
  ok('spotřebiče: V, N, Delete a šipky mezi poli bez změny hodnoty', q.split(',')[0] === 'VN' && kz2 === 'hodnoceni' && q2 === q && (await sp()).split(',')[0] === '-N', [q, q2, await sp()]);
  await zavri(p, 'nová verze');

  // ── 9. Starší zprávy: v9.183 je vyrobí, obě verze je otevřou → data i PDF bajt po bajtu stejné ──
  const st = await stranka(b, STARY), no = await stranka(b, PORT);
  for (const [t, pt] of PRIPADY) for (const druh of ['s hodnotami', 'bez klíčů']) {
    const D = await st.evaluate(async ([t, pt, druh]) => {
      await nova(t, pt); addZavada(); document.querySelector('.zavada-item textarea').value = 'Vada'; document.getElementById('chk-0-1').checked = true;
      if (druh === 's hodnotami') { document.getElementById('zk_c').value = 'Nevyhovuje'; document.getElementById('f_celkovy_vysledek').value = 'neschopno'; }
      if (t === 'spotrebice') { addSpotrebicPrivod(); document.querySelectorAll('#spotrebice-body [data-k="hodnoceni"]')[1].value = ''; document.querySelectorAll('#spotrebice-body [data-k="zavady"]')[1].value = ''; }
      const D = JSON.parse(JSON.stringify(getData()));
      if (druh === 'bez klíčů') { delete D['prohlídka']; delete D.zkouseni; delete D.zkousky; delete D.celkovy_vysledek; delete D.prohlidka_checks; }
      return D;
    }, [t, pt, druh]);
    const otevri = async pg => pg.evaluate(async D => {
      archiv.length = 0; archiv.push({ uid: 'z-stara', typ: D.typ, podtyp: D.podtyp, ev_cislo: D.ev_cislo, misto: D.misto, datum: D.zahajeni, vysledek: D.celkovy_vysledek, stav: 'aktivni', data: D, timestamp: '2026-01-01T00:00:00.000Z' });
      const a = JSON.stringify(D); otevritZpravu(0); await new Promise(r => setTimeout(r, 60));
      const archivStejny = JSON.stringify(archiv[0].data) === a, data = bez(getData()), k = typeof VYB_ZKOUSKY === 'undefined' ? [] : kontrolaZpravy().filter(x => /není vybraný výsledek|celkový výsledek|bez výsledku/i.test(x.t)).length;
      const h = (await pdf()).innerHTML; let j = ''; if (aktTyp === 'spotrebice') { spotrVsechnyNahled(); j = document.getElementById('spotrebice-pdf-pages').innerHTML; }
      return { archivStejny, data, pdf: h + j, k };
    }, JSON.parse(JSON.stringify(D)));
    const a = await otevri(st), c = await otevri(no), jm = t + ' ' + pt + ' (' + druh + ')';
    ok(jm + ': otevření uložená data nezmění a formulář drží totéž co v9.183', c.archivStejny && c.data === a.data, [c.archivStejny, a.data.length, c.data.length]);
    // Vědomá výjimka (pokyn uživatele): s nevyhovující zkouškou je hlavička sloupce „Podle", nic jiného se nezmění
    const cek = t === 'elektro' && druh === 's hodnotami' ? a.pdf.replace('>Vyhovuje dle</th>', '>Podle</th>') : a.pdf;
    ok(jm + ': PDF znak po znaku stejné (mimo seznam zkoušek v kapitole 1)', a.pdf.length > 500 && (t === 'spotrebice' ? cek === c.pdf : await spojStrany(no, cek, { bezMezni: t === 'stroje' }) === await spojStrany(no, c.pdf)), [a.pdf.length, c.pdf.length]);
    ok(jm + ': kontrola nic o nevybraných výsledcích nehlásí', !c.k, c.k);
  }
  await zavri(no, 'starší zprávy');

  // ── 9b. Věty o splnění podle zkoušek e) a f): každý stav proti PDF z v9.183 ──
  {
    const vychozi = await st.evaluate(async () => {
      await nova('elektro', 'dum'); const bezCh = JSON.parse(JSON.stringify(getData()));
      bezCh.rozvadece.forEach(r => { r.mereni = r.mereni.filter(m => !/^rcd/.test(m.rowtype)); });
      return { s: JSON.parse(JSON.stringify(getData())), bez: bezCh };
    });
    const pdfZ = (pg, D) => pg.evaluate(async D => {
      archiv.length = 0; archiv.push({ uid: 'z-ef', typ: 'elektro', podtyp: 'dum', data: D, stav: 'aktivni', timestamp: '2026-01-01T00:00:00.000Z' });
      const a = JSON.stringify(D); otevritZpravu(0); await new Promise(r => setTimeout(r, 60)); const beze = JSON.stringify(archiv[0].data) === a;
      const box = await pdf(), kap = [...box.querySelectorAll('.sec-head')].map(h => h.querySelector('.sec-num').textContent + ' ' + h.querySelector('.sec-name').textContent);
      const text = n => { const h = [...box.querySelectorAll('.sec-head')].find(x => x.querySelector('.sec-name').textContent === n); return h ? h.nextElementSibling.textContent.trim() : null; };
      return { h: box.innerHTML, beze, kap: kap.join('|'), e: text('Měření impedance poruchové smyčky'), f: text('Proudové chrániče'),
        hl: [...box.querySelectorAll('th')].map(x => x.textContent).filter(x => x === 'Podle' || x === 'Vyhovuje dle').join() };
    }, JSON.parse(JSON.stringify(D)));
    const NEPR = 'Zkouška nebyla provedena.', SPL_E = /odpovídá požadavkům|považují za splněné|nižší než vypočítané/, SPL_F = /vyhověly požadavkům/,
      POSP = 'Bylo provedeno měření přechodových odporů a kontrola průřezu vodičů doplňujícího ochranného pospojování — ČSN 33 2000-4-41 ed.3, čl. 415.2, ČSN 33 2000-5-54 ed.3 čl. 544, ČSN EN 61140 ed.3 čl. 5.5.2.';   // v9.185: jen s provedenou a) i f)
    for (const [jm, zaklad] of [['s chrániči', vychozi.s], ['bez chráničů', vychozi.bez]]) {
      const stare = await pdfZ(st, zaklad);
      const stav = async (e, f, zkous) => {
        const D = JSON.parse(JSON.stringify(zaklad)); [['e', e], ['f', f]].forEach(([k, v]) => { if (v === undefined) delete D.zkousky[k]; else D.zkousky[k] = v; });
        if (zkous !== undefined) D.zkouseni = zkous; return pdfZ(no, D);
      };
      ok(jm + ': kapitola chráničů ' + (jm === 's chrániči' ? 'je' : 'není'), !!stare.f === (jm === 's chrániči'), stare.kap);
      let neutr = null;
      for (const [n, h] of [['prázdné', ''], ['Vyhovuje', 'Vyhovuje'], ['chybějící klíč', undefined], ['Nevyhovuje', 'Nevyhovuje'], ['Neprovedeno', 'Neprovedeno']]) {
        const e = await stav(h, 'Vyhovuje'), f = await stav('Vyhovuje', h), vyh = h === undefined || h === 'Vyhovuje';
        if (h === '') neutr = { e: e.e, f: f.f };
        ok(jm + ', ' + n + ': čísla a názvy kapitol a uložená data beze změny', [e, f].every(x => x.beze && x.kap === stare.kap), [stare.kap, e.kap, f.kap]);
        ok(jm + ', ' + n + ': hlavička „' + (vyh ? 'Vyhovuje dle' : 'Podle') + '"', [e, f].every(x => x.hl === (vyh ? 'Vyhovuje dle' : 'Podle')), [e.hl, f.hl]);
        if (vyh) { ok(jm + ', ' + n + ': PDF bajt po bajtu jako v9.183 (mimo seznam zkoušek v kapitole 1)', await spojStrany(no, e.h) === await spojStrany(no, stare.h) && await spojStrany(no, f.h) === await spojStrany(no, stare.h)); continue; }
        ok(jm + ', e) ' + n + ': netvrdí splnění, text chráničů se nemění', !SPL_E.test(e.e) && e.f === stare.f && e.e === (n === 'Neprovedeno' ? NEPR : neutr.e) && (n === 'Neprovedeno' || /se posuzuje podle/.test(e.e)), e.e);
        ok(jm + ', f) ' + n + ': netvrdí splnění, text impedance se nemění', f.e === stare.e && (stare.f === null ? f.f === null : !SPL_F.test(f.f) && (n === 'Nevyhovuje' ? stare.f.includes(POSP) && f.f === stare.f.replace('Výsledky měření vyhověly požadavkům norem.', '') && neutr.f === f.f.replace(POSP, '') : f.f === (n === 'Neprovedeno' ? NEPR : neutr.f))), f.f);
      }
      const z = await stav('Vyhovuje', 'Vyhovuje', '');
      ok(jm + ': bez výsledku zkoušení nic netvrdí splnění', !SPL_E.test(z.e) && !SPL_F.test(z.f || ''), [z.e, z.f]);
      const oba = await stav('Neprovedeno', 'Neprovedeno');
      ok(jm + ': obojí Neprovedeno = jen věta o neprovedení', oba.e === NEPR && oba.f === (stare.f === null ? null : NEPR) && oba.kap === stare.kap, [oba.e, oba.f]);
    }
  }

  // ── 10. Telefon ──
  const m = await stranka(b, PORT, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mob = await m.evaluate(async () => {
    const out = [];
    for (const [t, pt, tabs] of [['elektro', 'dum', ['pristroje', 'checklist', 'zaver']], ['lps', 'dum', ['lps-prohlidka']], ['stroje', 'stroje', ['stroje-mereni', 'stroje-kontroly']], ['spotrebice', 'x', ['spotrebice']]]) {
      await nova(t, pt);
      for (const x of tabs) { switchTab(x, aktivniTabBar().querySelector('[data-tab="' + x + '"]')); await new Promise(r => setTimeout(r, 30));
        if (document.documentElement.scrollWidth > innerWidth) out.push(x + ' posun ' + document.documentElement.scrollWidth);
        document.querySelectorAll('.tab-panel.active .vyb-vse,.tab-panel.active .vyb-pole,.tab-panel.active .pbo-lista button').forEach(e => { const r = e.getBoundingClientRect(); if (x !== 'spotrebice' && r.height && (r.height < 44 || r.width < 44)) out.push(x + ' ' + (e.id || e.textContent) + ' ' + r.height); }); }
    }
    return out;
  });
  ok('telefon 390 px: prvky aspoň 44 px a žádný posun do strany', !mob.length, mob);
  await zavri(m, 'telefon');
  await b.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('❌ SELHALO ' + e.stack); process.exit(1); });
