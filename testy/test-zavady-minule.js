// Závady z minulé revize (v9.184, prefix zmr): pruh nad seznamem závad, volby Odstraněno / Trvá. Vše vymyšlené.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARY = 8924;
const res = [], ok = (n, x, d) => res.push((x ? '✅' : '❌') + ' ' + n + (x || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 900)));
const FOTKA = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
const Z = [{ kod: 'C1', popis: '<strong>Poškozený</strong> kryt zásuvky', dalsi: 'nová revize', norma: 'ČSN 1', fotky: [FOTKA] }, { kod: 'C3', popis: 'Chybí popis obvodů', dalsi: '', norma: 'ČSN 2', fotky: [] }, { kod: 'C3', popis: 'Chybí popis obvodů', dalsi: '', norma: 'ČSN 2', fotky: [] }];

const pripoj = async (c, port) => {
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.chyby = []; p.dialogy = []; p.odpoved = true;
  p.on('pageerror', e => p.chyby.push(e.message)); p.on('dialog', d => { p.dialogy.push(d.message()); p.odpoved ? d.accept() : d.dismiss(); });
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + (port || PORT) + '/index.html'); await p.evaluate(() => __ulzStart);
  await p.evaluate(Z => {
    window.pauza = t => new Promise(r => setTimeout(r, t || 40));
    window.zaloz = async (typ, zav) => {   // předchozí zpráva se závadami + Navázat
      aktPodtyp = typ === 'stroje' ? 'stroje' : 'dum'; novaZprava(typ); showScreen('form');
      document.getElementById('f_misto').value = 'Vymyšlený dům ' + typ; document.getElementById('f_ev_cislo').value = cisloDalsi(typ) || document.getElementById('f_ev_cislo').value; document.getElementById('f_ukonceni').value = '2024-05-14';
      (zav || Z).forEach(z => zavadaVlozit(z)); saveToArchiv(); const uid = __openZpravaUid;
      navazatZpravu(archiv.findIndex(z => z.uid === uid)); await pauza();
      switchTab('zaver', aktivniTabBar().querySelector('[data-tab="zaver"]')); return uid;
    };
    window.pruh = () => (document.querySelector('#zmr-box summary') || {}).textContent || '';
    window.zav = () => getData().zavady;
    window.volba = (i, s) => document.querySelector('#zmr-box .zmr-r[data-i="' + i + '"] [data-s="' + s + '"]').click();
    window.stavy = () => { const S = zmrStav(); return S ? S.radky.map(x => x.volba || '-').join() : 'nic'; };
    window.bezT = D => JSON.stringify(D, (k, v) => k === 'timestamp' ? undefined : v);
  }, Z);
  return p;
};

(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const p = await pripoj(c);
  for (const typ of ['elektro', 'lps', 'stroje']) {
    const r = await p.evaluate(async typ => {
      const uid = await zaloz(typ), pred = bezT(archiv.find(z => z.uid === uid).data), out = { t0: pruh(), sbal: !document.querySelector('#zmr-box details').open, nic: 'zavady_minule' in JSON.parse(JSON.stringify(getData())) };
      out.kz = kontrolaZpravy().filter(x => x.id === 'zavady-minule').map(x => x.u + ':' + x.t);
      volba(0, 'trva'); volba(0, 'trva'); out.po = zav(); out.stav = stavy(); out.t1 = pruh();
      volba(1, 'odstraneno'); out.po2 = zav().length; out.stav2 = stavy(); volba(2, 'odstraneno'); out.t2 = pruh(); out.kz2 = kontrolaZpravy().filter(x => x.id === 'zavady-minule').length;
      out.pdf = await new Promise(r => { window.__pdfHotovoCb = () => r(document.getElementById('pdf-pages').textContent); generujPDF(); }); showScreen('form');
      const mu = __openZpravaUid; saveToArchiv(); novaZprava('elektro'); await pauza(); out.jina = pruh();
      otevritZpravu(archiv.findIndex(z => z.uid === mu)); await pauza(); out.znovu = stavy(); out.zavad = zav().length; volba(0, 'trva'); out.zavad2 = zav().length;
      out.puv = bezT(archiv.find(z => z.uid === uid).data) === pred; return out;
    }, typ);
    ok(typ + ': pruh sbalený, číslo, datum a počty', r.sbal && /^Z minulé (revize|kontroly) \(R[ES]-\d\d-\d{4}, 14\.0?5\.2024\): 3 závady, 3 nerozhodnuté$/.test(r.t0.replace(/\. /g, '.').replace(/ /g, ' ')), r.t0);
    ok(typ + ': bez volby v datech nic nepřibude, kontrola upozorní na 3 nerozhodnuté', !r.nic && r.kz.length === 1 && /^upoz:.*3 nerozhodnuté/.test(r.kz[0]), r.kz);
    ok(typ + ': Trvá vloží kód, popis, další text, normu i fotku; druhé klepnutí nic', r.po.length === 1 && ['kod', 'popis', 'dalsi', 'norma'].every(k => r.po[0][k] === Z[0][k]) && r.po[0].fotky.length === 1 && r.stav === 'trva,-,-', r.po);
    ok(typ + ': Odstraněno jen volba; dvě stejné závady se rozlišují', r.po2 === 1 && r.stav2 === 'trva,odstraneno,-' && /2 nerozhodnuté/.test(r.t1) && /vše rozhodnuto/.test(r.t2) && !r.kz2, r);
    ok(typ + ': pruh se netiskne', !/Z minulé|nerozhodnut|Odstraněno/.test(r.pdf) && r.pdf.includes('kryt zásuvky'));
    ok(typ + ': po uložení a otevření volby drží a Trvá závadu nezdvojí, jiná zpráva pruh nemá', r.jina === '' && r.znovu === 'trva,odstraneno,odstraneno' && r.zavad === 1 && r.zavad2 === 1, r);
    ok(typ + ': předchozí zpráva se nezměnila', r.puv);
  }
  // Zrušení volby
  p.dialogy.length = 0;
  let q = await p.evaluate(async () => { await zaloz('elektro'); volba(1, 'trva'); volba(1, ''); return [zav().length, stavy(), 'zavady_minule' in JSON.parse(JSON.stringify(getData()))]; });
  ok('Zrušit volbu: neupravenou závadu nabídne odebrat a klíč z dat zmizí', p.dialogy.some(x => /Odebrat/.test(x)) && q.join() === '0,-,-,-,false', [q, p.dialogy]);
  p.odpoved = false; p.dialogy.length = 0;
  q = await p.evaluate(() => { volba(1, 'trva'); volba(1, 'odstraneno'); return [zav().length, stavy()]; }); p.odpoved = true;
  ok('Trvá → Odstraněno: odmítnuté odebrání závadu nechá', p.dialogy.length === 1 && q.join() === '1,-,odstraneno,-', [q, p.dialogy]);
  p.dialogy.length = 0;
  q = await p.evaluate(async () => { await zaloz('elektro'); volba(0, 'trva'); document.querySelector('.zavada-item input[type=text]').value = 'moje úprava'; volba(0, ''); const a = zav().length; volba(0, 'trva'); return [a, zav().length, stavy()]; });
  ok('upravenou závadu odebrat nenabízí a další Trvá ji nezdvojí', !p.dialogy.length && q.join() === '1,1,trva,-,-', [q, p.dialogy]);
  q = await p.evaluate(async () => { document.querySelector('.zavada-item [data-action="removeZavada"]').click(); await pauza(); const a = stavy(), t = document.querySelector('.zmr-stav').textContent; [...document.querySelectorAll('.toast button')].pop().click(); await pauza(); return [a, stavy(), t]; });
  ok('smazaná vložená závada = znovu nerozhodnuto, ZPĚT to vrátí', q[0] === '-,-,-' && q[1] === 'trva,-,-' && /smazána/.test(q[2]), q);
  q = await p.evaluate(async () => { await zaloz('elektro'); zavadaVlozit({ kod: 'C3', popis: 'Chybí popis obvodů', dalsi: '', norma: '' }); volba(1, 'trva'); return [zav().length, stavy()]; });
  ok('závadu, kterou technik zapsal sám, Trvá nezdvojí', q.join() === '1,-,trva,-', q);
  // Totožnost, ne pořadí
  q = await p.evaluate(async () => { const uid = await zaloz('elektro'); volba(1, 'odstraneno'); const e = archiv.find(z => z.uid === uid); e.data.zavady = [e.data.zavady[1], { kod: 'C2', popis: 'Nová', norma: '' }, e.data.zavady[0]]; zmrObnovit(); return stavy(); });
  ok('volba drží u závady, i když se změní jejich pořadí', q === 'odstraneno,-,-', q);
  // Navázat dál a Kopírovat volby nepřenesou
  q = await p.evaluate(async () => {
    await zaloz('elektro'); volba(0, 'trva'); volba(1, 'odstraneno'); saveToArchiv(); const u = __openZpravaUid; navazatZpravu(archiv.findIndex(z => z.uid === u)); await pauza(); const D = JSON.parse(JSON.stringify(getData())), t = pruh();
    formArchivKopirovat(u, 0); await pauza(); return ['zavady_minule' in D, D.zavady.length, t, pruh(), 'zavady_minule' in JSON.parse(JSON.stringify(getData()))];
  });
  ok('další Navázat volby nepřenese a ukáže závady té poslední; Kopírovat pruh nemá', q[0] === false && q[1] === 0 && /1 závada, 1 nerozhodnutá/.test(q[2]) && q[3] === '' && q[4] === false, q);
  // Bez předchůdce, bez závad, spotřebiče, dokončená
  q = await p.evaluate(async () => {
    const out = []; const uid = await zaloz('elektro', []); out.push(pruh()); await zaloz('elektro'); volba(0, 'odstraneno'); saveToArchiv(); const mu = __openZpravaUid, e = archiv.find(z => z.uid === mu);
    e.stav = ''; otevritZpravu(archiv.indexOf(e)); await pauza(); switchTab('zaver', aktivniTabBar().querySelector('[data-tab="zaver"]')); const d = document.querySelector('#zmr-box details'); d.open = true; await pauza();
    out.push(pruh(), document.querySelectorAll('#zmr-box button').length, d.querySelector('.zmr-stav').textContent, d.querySelector('summary').offsetHeight > 0);
    archiv.splice(archiv.findIndex(z => z.uid === e.predchudce_uid), 1); zmrObnovit(); out.push(pruh()); return out;
  });
  ok('předchůdce bez závad nebo chybějící = pruh není', q[0] === '' && q[5] === '', q);
  ok('dokončená zpráva: pruh jen ke čtení', /2 nerozhodnuté/.test(q[1]) && q[2] === 0 && q[3] === 'Odstraněno' && q[4], q);
  // Protokol o odstranění
  q = await p.evaluate(async () => { const uid = await zaloz('elektro', [{ kod: 'C1', popis: 'Kryt', norma: 'N', fotky: [] }, { kod: 'C2', popis: 'Spoj', norma: 'N', fotky: [] }, { kod: 'C2', popis: 'Třetí', norma: 'N', fotky: [] }]);
    STORE.zodProtokoly = [{ uid: 'pr', zprava: uid, radky: { 0: { datum: '2024-06-20', oprava: 'x' }, 1: { neresit: true, pozn: 'zrušený obvod' }, 2: { oprava: 'bez data' } } }]; zmrObnovit(); const t = [...document.querySelectorAll('.zmr-r')].map(x => (x.querySelector('.zmr-zod') || {}).textContent || ''); STORE.zodProtokoly = []; return t.concat(stavy()); });
  ok('uzavřená v protokolu: informace s datem, volba zůstává na technikovi', /odstraněno 20\. ?0?6\. ?2024/.test(q[0]) && /neřeší se – zrušený obvod/.test(q[1]) && q[2] === '' && q[3] === '-,-,-', q);
  // Klávesnice
  await p.evaluate(async () => { await zaloz('elektro'); document.getElementById('f_celkovy_vysledek').focus(); });
  const f = () => p.evaluate(() => { const a = document.activeElement; return a.tagName + (a.closest('.zmr-r') ? a.closest('.zmr-r').dataset.i + a.dataset.s : ''); });
  await p.keyboard.press('Enter'); const f1 = await f(); await p.keyboard.press('Enter'); await p.waitForTimeout(60); const otv = await p.evaluate(() => document.querySelector('#zmr-box details').open); await p.keyboard.press('ArrowDown'); const f2 = await f(); await p.keyboard.press('ArrowRight'); const f3 = await f();
  await p.keyboard.press('Enter'); await p.waitForTimeout(60); const f4 = await f(), st = await p.evaluate(() => stavy()); await p.keyboard.press('Shift+Enter'); const f5 = await f();
  ok('klávesnice: Enter rozbalí, šipky mezi tlačítky, Enter potvrdí a skočí na další závadu, Shift+Enter zpět', f1 === 'SUMMARY' && otv && /^BUTTON0/.test(f2) && f3 !== f2 && /^BUTTON1odst/.test(f4) && st !== '-,-,-' && /^BUTTON0/.test(f5), [f1, otv, f2, f3, f4, st, f5]);
  const sk = await p.evaluate(async () => { await zaloz('elektro'); switchTab('titulni', aktivniTabBar().querySelector('[data-tab="titulni"]')); kzSkok(kontrolaZpravy().find(x => x.id === 'zavady-minule')); return [document.querySelector('#zmr-box details').open, !!document.activeElement.closest('.zmr-r')].join(); });
  ok('klepnutí na upozornění pruh rozbalí a skočí na nerozhodnutou', sk === 'true,true', sk);
  ok('hlavní okno: žádná chyba v konzoli', !p.chyby.length, p.chyby);

  // ── Dvě okna téhož programu ──
  const uid = await p.evaluate(async () => { await zaloz('elektro'); saveToArchiv(); await saveStore(); await pauza(300); return __openZpravaUid; });
  const o2 = await pripoj(c); await o2.evaluate(async u => { otevritZpravu(archiv.findIndex(z => z.uid === u)); showScreen('form'); await pauza(100); }, uid);
  await p.waitForTimeout(500);
  await p.evaluate(async () => { volba(0, 'trva'); saveToArchiv(); await saveStore(); }); await o2.waitForTimeout(700);
  q = await o2.evaluate(() => [stavy(), zav().length]); ok('dvě okna: volba uložená v prvním se v druhém ukáže', q.join() === 'trva,-,-,1', q);
  q = await o2.evaluate(() => { volba(0, 'trva'); return zav().length; }); ok('dvě okna: Trvá v druhém závadu nezdvojí', q === 1, q);
  // obě okna rozepsaná: první uloží, druhé přepíše svou verzí
  await o2.evaluate(() => { volba(1, 'odstraneno'); }); await p.evaluate(async () => { volba(2, 'trva'); volba(0, 'odstraneno'); saveToArchiv(); await saveStore(); }); await o2.waitForTimeout(700);
  o2.dialogy.length = 0;
  q = await o2.evaluate(async () => { saveToArchiv(); await saveStore(); await pauza(200); const D = archiv.find(z => z.uid === __openZpravaUid).data; return [stavy(), D.zavady.map(z => z.popis + (z.zMin ? '*' : '')).length, Object.keys(Object.values(D.zavady_minule)[0]).length]; });
  ok('dvě okna rozepsaná naráz: po přepsání nezmizela ani jedna volba a závady nejsou dvakrát', o2.dialogy.some(x => /JINÉM OKNĚ/.test(x)) && q.join() === 'odstraneno,odstraneno,trva,1,3', [q, o2.dialogy]);
  await p.waitForTimeout(700); q = await p.evaluate(() => stavy()); ok('dvě okna: první okno pak ukazuje totéž', q === 'odstraneno,odstraneno,trva', q);
  ok('druhé okno: žádná chyba v konzoli', !o2.chyby.length, o2.chyby);

  // ── Starší navázaná zpráva: data i PDF beze změny ──
  const st83 = await (await b.newContext()).newPage(); await st83.goto('http://127.0.0.1:' + STARY + '/index.html'); await st83.evaluate(() => __ulzStart);
  const A = await st83.evaluate(async () => { aktPodtyp = 'dum'; novaZprava('elektro'); document.getElementById('f_misto').value = 'Dům'; addZavada(); document.querySelector('.zavada-item textarea').value = 'Vada'; saveToArchiv(); const u = __openZpravaUid; navazatZpravu(0); saveToArchiv(); return JSON.parse(JSON.stringify(archiv)); });
  q = await p.evaluate(async A => { archiv.length = 0; A.forEach(x => archiv.push(x)); const i = archiv.findIndex(z => z.predchudce_uid), a = bezT(archiv[i].data); otevritZpravu(i); await pauza(); return [pruh(), bezT(archiv[i].data) === a, bezT(getData()) === a]; }, A);
  ok('zpráva navázaná ve v9.183: pruh se ukáže a data zůstanou bajt po bajtu stejná', /1 závada, 1 nerozhodnutá/.test(q[0]) && q[1] && q[2], q);

  // ── Telefon ──
  const m = await pripoj(await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }));
  q = await m.evaluate(async () => { await zaloz('elektro'); document.querySelector('#zmr-box details').open = true; await pauza(); volba(0, 'trva'); return [document.documentElement.scrollWidth, [...document.querySelectorAll('#zmr-box button,#zmr-box summary')].map(e => Math.round(e.getBoundingClientRect().height)).filter(h => h < 44).length]; });
  ok('telefon 390 px: bez posunu do strany, tlačítka aspoň 44 px', q[0] <= 390 && !q[1], q);
  await b.close();
  console.log(res.join('\n')); process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('❌ SELHALO ' + e.stack); process.exit(1); });
