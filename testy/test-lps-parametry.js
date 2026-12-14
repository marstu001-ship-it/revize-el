// LPS – parametry jímací soustavy, svodů a zemniče (v9.157).
// Staré revize (vytvořené verzí v9.156) se v nové verzi otevřou a data i PDF
// vyjdou znak po znaku stejně; nová revize nic nepředvyplňuje; text „Jímací
// soustava / Svody / Uzemnění" je na všech místech PDF stejný; přepínání normy
// nic nesmaže.
//
// STARÁ STRANA JE NAPEVNO v9.156 (commit 89c558f, port 8921 z testy/servery.sh),
// NE „předchozí verze" (STARA / STARA_PORT se tu záměrně nepoužívá).
// Test ověřuje převod starých LPS revizí z doby PŘED v9.157 — a starou revizi
// vyrábí přes starý výběr jímací soustavy (#lps_jimaci, mřížka, výška jímače),
// který v9.157 (a4455f6) z programu odstranila. Proti v9.157 a čemukoli
// pozdějšímu by test spadl hned na začátku, aniž by v programu byla chyba.
// Nová strana je pracovní kopie (8901); NOVA_PORT dovolí pustit test i proti
// jinému vydání (např. NOVA_PORT=8902 se STARA=<vydání> v servery.sh).
const { chromium } = require('./pw');
const NOVA = 'http://localhost:' + (process.env.NOVA_PORT || 8901) + '/', STARA = 'http://localhost:8921/'; // v9.156 napevno
const res = [];
const check = (n, ok, info) => { console.log((ok ? '✅ ' : '❌ ') + n + (ok || info === undefined ? '' : ' — ' + String(info).slice(0, 400))); res.push((ok ? '✅ ' : '❌ ') + n + (ok || info === undefined ? '' : ' — ' + String(info).slice(0, 400))); };
const cekej = ms => new Promise(r => setTimeout(r, ms));
const VYNECH = ['uid', 'ulozeno', 'predchudce_uid', 'timestamp', 'stroje', 'spotrebice'];
const PROHLIZECE = [];
const json = D => JSON.stringify(D, (k, v) => VYNECH.includes(k) ? undefined : v);

async function stranka(url) {
  // Každá stránka ve vlastním prohlížeči — stránka na pozadí nedostává
  // requestAnimationFrame a stránkování PDF by se nedokončilo.
  const b = await chromium.launch(); PROHLIZECE.push(b);
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  p.on('pageerror', e => { console.log('❌ chyba stránky: ' + e.message); res.push('❌ chyba stránky'); });
  p.on('dialog', d => d.accept());
  await p.goto(url); await p.waitForTimeout(700);
  await p.evaluate(() => {
    localStorage.clear(); archiv.length = 0; STORE.archiv = archiv; STORE.tisk = {};
    STORE.technik = { jmeno: 'M. Technik', ulice: 'Zkušební 1', psc: '697 01', mesto: 'Kyjov' };
    window.__T = {
      pdf: async () => { generujPDF(); await new Promise(r => setTimeout(r, 1300));
        return Array.from(document.querySelectorAll('#pdf-pages .a4')).map(s => s.textContent.replace(/\s+/g, ' ').trim()).join('\n§\n'); },
      set: (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); },
      chk: (id, v) => { const e = document.getElementById(id); e.checked = v !== false; e.dispatchEvent(new Event('change', { bubbles: true })); },
      norma: async n => { const s = document.getElementById('lps_prohlidka_norma'); s.value = n; s.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); },
      zaklad: () => { ['f_ev_cislo', 'RE-26-0100'], ['f_misto', 'Testovací objekt']; const s = (i, v) => { const e = document.getElementById(i); if (e) e.value = v; };
        s('f_ev_cislo', 'RE-26-0100'); s('f_misto', 'Testovací objekt'); s('f_provozovatel', 'Provozovatel s.r.o.');
        s('f_zahajeni', '2026-04-01'); s('f_ukonceni', '2026-04-01'); s('f_vypracovani', '2026-04-02'); s('f_pristi', '2030-04-01'); }
    };
  });
  return p;
}

(async () => {
  const stara = await stranka(STARA), nova = await stranka(NOVA);
  // pojistka: stará strana MUSÍ být v9.156 (jinak test hlásí nesmysly, ne chybu programu)
  const verStara = await stara.evaluate(() => (document.querySelector('.ver') || {}).textContent || '');
  check('stará strana je v9.156 (port 8921 z testy/servery.sh)', /v9\.156\b/.test(verStara), 'na 8921 běží „' + verStara.trim() + '" – spusťte testy/servery.sh');
  if (!/v9\.156\b/.test(verStara)) { for (const b of PROHLIZECE) await b.close(); process.exit(1); }

  // ── 1) Staré revize: každá stará hodnota jímací soustavy, obě normy ──
  const VARIANTY = [
    { jimaci: 'tyče', vyska: '1,5' }, { jimaci: 'závěsná lana' },
    { jimaci: 'vodiče mřížové soustavy', mrizka: '10x10m' }, { jimaci: 'vodiče mřížové soustavy', mrizka: 'jiné' },
    { jimaci: 'kombinace', mrizka: '5x5m', vyska: '0,8' }, { jimaci: 'tyče' },
    { jimaci: 'vodiče mřížové soustavy', norma: '1390' }, { jimaci: 'kombinace', norma: '1390', vyska: '2' }
  ];
  for (const v of VARIANTY) {
    const nazev = `stará revize (${v.jimaci}${v.mrizka ? ', ' + v.mrizka : ''}${v.vyska ? ', výška ' + v.vyska : ''}${v.norma ? ', ČSN 34 1390' : ''})`;
    const A = await stara.evaluate(async v => {
      novaZprava('lps'); await new Promise(r => setTimeout(r, 200));
      if (v.norma) await __T.norma(v.norma);
      __T.zaklad();
      document.getElementById('lps_jimaci').value = v.jimaci; updateLpsMrizka();
      if (v.mrizka) document.getElementById('lps_mrizka').value = v.mrizka;
      if (v.vyska) document.getElementById('lps_vyska_jimace').value = v.vyska;
      document.getElementById('lps_material_strechy').value = 'plech';
      const D = getData(); const text = await __T.pdf(); return { D, text };
    }, v);
    const B = await nova.evaluate(async D => {
      nacistData(D); await new Promise(r => setTimeout(r, 300));
      const zobr = ['vedeni', 'mrizova', 'tyce', 'lana', 'jine'].filter(k => document.getElementById('lpsj_' + k).checked);
      const oko = (document.getElementById('lpsj_mrizova_oko') || {}).value;
      const D2 = getData(); const text = await __T.pdf();
      return { D2, text, zobr, oko };
    }, A.D);
    check(nazev + ': data po otevření bajtově stejná', json(B.D2) === json(A.D), json(B.D2));
    // Jediná záměrná změna PDF (v9.157, bod 3): prázdný řádek přístroje se tiskne jako „—".
    A.text = A.text.split('Použité přístroje: | | kal.: | platnost: ').join('Použité přístroje:—');
    check(nazev + ': PDF znak po znaku stejné (kromě prázdného přístroje → „—")', B.text === A.text, (() => { let i = 0; while (i < A.text.length && B.text[i] === A.text[i]) i++; return 'stará: …' + A.text.slice(i - 40, i + 80) + ' | nová: …' + B.text.slice(i - 40, i + 80); })());
    const cek = { 'tyče': ['tyce'], 'závěsná lana': ['lana'], 'vodiče mřížové soustavy': ['mrizova'], 'kombinace': ['mrizova', 'tyce'] }[v.jimaci];
    check(nazev + ': ve formuláři zaškrtnuto ' + cek.join(' + '), B.zobr.join() === cek.join(), B.zobr.join());
  }
  // velikost ok převedená do nového výběru, 'jiné' jako vlastní text
  const okoKonv = await nova.evaluate(() => [lpsOkoZeStareho('15x15m'), lpsOkoZeStareho('jiné'), JSON.stringify(lpsJimZeStarych('kombinace', '10x10m', '1,0'))]);
  check('převod velikosti ok: 15x15m → 15×15, jiné → vlastní text', okoKonv[0] === '15×15' && okoKonv[1] === 'jiné', okoKonv.join(' | '));
  check('kombinace → mřížová (oka 10×10) + tyče (výška 1,0)', okoKonv[2] === '{"prvky":{"mrizova":{"oko":"10×10"},"tyce":{"vyskaOd":"1,0"}}}', okoKonv[2]);

  // stará revize, technik změní jímací soustavu → nový tvar se zapíše; vrácení zpět = zase starý
  const zmena = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150));
    const D = getData(); delete D.lps.jim; Object.assign(D.lps, { jimaci: 'tyče', mrizka: '15x15m', vyska_jimace: '1,0', trida: 'III', zemneni_typ: 'Typ B', zemina: 'jíl', stav_zeminy: 'vlhká', potencial: 'TN' });
    nacistData(D); await new Promise(r => setTimeout(r, 200));
    const a = getData().lps;
    __T.chk('lpsj_lana');
    const b = getData().lps;
    __T.chk('lpsj_lana', false);
    const c = getData().lps;
    return { a: [a.jimaci, a.jim === undefined], b: [b.jimaci, JSON.stringify(b.jim)], c: [c.jimaci, c.jim === undefined] };
  });
  check('stará revize beze změny: ukládá jimaci, žádné jim', zmena.a[0] === 'tyče' && zmena.a[1], JSON.stringify(zmena.a));
  check('stará revize, přidaná závěsná lana: zapíše se nový tvar', zmena.b[0] === undefined && zmena.b[1] === '{"prvky":{"tyce":{"vyskaOd":"1,0"},"lana":{}}}', JSON.stringify(zmena.b));
  check('změna vrácená zpět: zase starý tvar beze změny', zmena.c[0] === 'tyče' && zmena.c[1], JSON.stringify(zmena.c));

  // kategorie hromosvodu u ČSN 34 1390 po otevření zůstane (dřív se přepsala na „obyčejný")
  const kat = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150));
    const D = getData(); delete D.lps.jim; Object.assign(D.lps, { prohlidka_norma: '1390', trida: 'Hromosvod zesílený', jimaci: 'tyče', mrizka: '15x15m', vyska_jimace: '', zemneni_typ: 'Typ B', zemina: 'jíl', stav_zeminy: 'vlhká', potencial: 'TN' });
    nacistData(D); await new Promise(r => setTimeout(r, 200));
    return [gv('lps_trida'), getData().lps.trida];
  });
  check('ČSN 34 1390: uložená kategorie „Hromosvod zesílený" po otevření zůstane', kat.join() === 'Hromosvod zesílený,Hromosvod zesílený', kat.join());

  // ── 2) Ostatní typy: skrytý LPS blok v datech beze změny ──
  for (const typ of ['elektro', 'stroje']) {
    const f = async (p) => p.evaluate(async t => { novaZprava(t); await new Promise(r => setTimeout(r, 150)); return JSON.stringify(getData().lps); }, typ);
    const [a, bb] = [await f(stara), await f(nova)];
    check(typ + ': skrytý LPS blok v datech nové zprávy beze změny', a === bb, bb);
  }
  // elektro po otevřené LPS 1390 (sada třídy přestavěná) — jako dřív
  const elPo = async (p) => p.evaluate(async () => { novaZprava('lps'); await new Promise(r => setTimeout(r, 150)); await __T.norma('1390'); novaZprava('elektro'); await new Promise(r => setTimeout(r, 150)); return getData().lps.trida; });
  const e1 = await elPo(stara), e2 = await elPo(nova);
  check('elektro po revizi LPS 1390: skrytá třída jako dřív (' + e1 + ')', e1 === e2, e2);
  const elPo62 = async (p) => p.evaluate(async () => { novaZprava('lps'); await new Promise(r => setTimeout(r, 150)); novaZprava('elektro'); await new Promise(r => setTimeout(r, 150)); return JSON.stringify(getData().lps); });
  const e3 = await elPo62(stara), e4 = await elPo62(nova);
  check('elektro po revizi LPS 62305: skrytý LPS blok jako dřív', e3 === e4, e4.slice(0, 200));

  // ── 3) Nová revize LPS bez předvyplnění + upozornění ──
  const nov = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 200));
    const vals = ['lps_trida', 'lps_zemneni_typ', 'lps_zemina', 'lps_stav_zeminy', 'lps_potencial', 'lpsj_mrizova_oko'].map(gv);
    const chk = Array.from(document.querySelectorAll('#scard-lps-parametry input[type=checkbox]')).filter(c => c.checked).length;
    const t = kontrolaZpravy().map(x => x.t);
    return { vals, chk, t, jim: JSON.stringify(getData().lps.jim) };
  });
  check('nová revize: třída, typ A/B, zemina, stav, potenciál a oko prázdné', nov.vals.every(x => x === ''), nov.vals.join('|'));
  check('nová revize: nic nezaškrtnuto, jim = {}', nov.chk === 0 && nov.jim === '{}', nov.chk + ' ' + nov.jim);
  for (const t of ['Není vybraná třída LPS.', 'Není vybraná jímací soustava.', 'Není vybrané uspořádání zemnící soustavy (typ A / B).', 'Není vybraný druh zeminy.', 'Není vybraný stav zeminy.', 'Není vybrané potenciálové vyrovnání.'])
    check('kontrola před PDF upozorní: ' + t, nov.t.includes(t), nov.t.join(' / '));

  // ── 4) vedení + tyče bez ok; oko vs. třída ──
  const vt = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150));
    __T.chk('lpsj_vedeni'); __T.chk('lpsj_tyce'); __T.set('lpsj_tyce_ks', '12'); __T.set('lpsj_tyce_vyskaOd', '0,5'); __T.set('lpsj_tyce_vyskaDo', '1,0'); __T.set('lps_jim_mat', 'AlMgSi ⌀8 mm');
    const okoVid = document.getElementById('lpsj_mrizova_oko').closest('.lpsp-par').style.display;
    const tyceVid = document.getElementById('lpsj_tyce_ks').closest('.lpsp-par').style.display;
    const t1 = kontrolaZpravy().map(x => x.t).filter(x => /ok/.test(x));
    const txt = lpsJimText(getData().lps);
    __T.chk('lpsj_mrizova'); __T.set('lpsj_mrizova_oko', '15×15'); __T.set('lps_trida', 'II');
    const t2 = kontrolaZpravy().map(x => x.t);
    __T.set('lpsj_mrizova_oko', 'vlastní');
    const vlVid = document.getElementById('lpsj_mrizova_oko_vl').closest('.f').style.display;
    __T.set('lpsj_mrizova_oko_vl', '12×12'); __T.set('lps_trida', 'III');
    const t3 = kontrolaZpravy().map(x => x.t).filter(x => /Velikost ok/.test(x));
    __T.set('lps_trida', 'II');
    const t4 = kontrolaZpravy().map(x => x.t).filter(x => /Velikost ok/.test(x));
    return { okoVid, tyceVid, t1, txt, t2, vlVid, t3, t4 };
  });
  check('vedení + tyče: velikost ok schovaná, parametry tyčí vidět', vt.okoVid === 'none' && vt.tyceVid === '', vt.okoVid + '/' + vt.tyceVid);
  check('vedení + tyče: žádné upozornění na velikost ok', vt.t1.length === 0, vt.t1.join());
  check('text: „jímací vedení AlMgSi ⌀8 mm; jímací tyče 12 ks, výška 0,5–1,0 m"', vt.txt === 'jímací vedení AlMgSi ⌀8 mm; jímací tyče 12 ks, výška 0,5–1,0 m', vt.txt);
  check('oko 15×15 u třídy II → upozornění', vt.t2.includes('Velikost ok 15×15 m je větší, než odpovídá třídě LPS II (10×10 m).'), vt.t2.join(' / '));
  check('vlastní velikost ok: pole se ukáže', vt.vlVid === '', vt.vlVid);
  check('vlastní oko 12×12 u třídy III bez upozornění, u třídy II s upozorněním', vt.t3.length === 0 && vt.t4.length === 1, vt.t3.join() + ' | ' + vt.t4.join());

  // ── 5) svody, zemnič tyčový a deskový, tři místa v PDF ──
  const pl = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150)); __T.zaklad();
    __T.set('lps_trida', 'III'); __T.chk('lpsj_mrizova'); __T.set('lpsj_mrizova_oko', '10×10'); __T.set('lps_jim_mat', 'FeZn ⌀8 mm');
    __T.set('lps_svody_pocet', '4'); __T.set('lps_svody_mat', 'AlMgSi ⌀8 mm'); __T.set('lps_svody_proved', 'na povrchu'); __T.set('lps_svody_svorky', 'částečně');
    __T.chk('lpsz_tycovy'); __T.set('lpsz_tycovy_ks', '3'); __T.set('lpsz_tycovy_delka', '2× 2 m, 1× 1,5 m'); __T.set('lpsz_tycovy_mat', 'FeZn ⌀25 mm');
    __T.chk('lpsz_deskovy'); __T.set('lpsz_deskovy_ks', '2'); __T.set('lpsz_deskovy_rozmer', '1×1 m'); __T.set('lpsz_deskovy_mat', 'Cu');
    __T.set('lps_zemneni_typ', 'Typ A'); __T.set('lps_zemina', 'písčitá'); __T.set('lps_stav_zeminy', 'suchá');
    const D = getData();
    const t = { jim: lpsJimText(D.lps), sv: lpsSvodyText(D.lps), uz: lpsUzemText(D.lps, false) };
    const text = await __T.pdf();
    const cnt = s => text.split(s).length - 1;
    // znovu otevřít → nic se neztratí
    nacistData(JSON.parse(JSON.stringify(D))); await new Promise(r => setTimeout(r, 200));
    const D2 = getData();
    return { t, cnt: [cnt(t.jim), cnt(t.sv), cnt(t.uz)], znovu: JSON.stringify(D2.lps) === JSON.stringify(D.lps) };
  });
  check('svody: „4 ks, AlMgSi ⌀8 mm, na povrchu, zkušební svorky: částečně"', pl.t.sv === '4 ks, AlMgSi ⌀8 mm, na povrchu, zkušební svorky: částečně', pl.t.sv);
  check('zemnič tyčový a deskový v textu', pl.t.uz === 'uspořádání typu A; tyčový zemnič 3 ks, délka 2× 2 m, 1× 1,5 m, FeZn ⌀25 mm; deskový zemnič 2 ks, 1×1 m, Cu; zemina písčitá (suchá)', pl.t.uz);
  check('mřížová: „mřížová soustava FeZn ⌀8 mm, oka 10×10 m"', pl.t.jim === 'mřížová soustava, FeZn ⌀8 mm, oka 10×10 m' || pl.t.jim === 'mřížová soustava FeZn ⌀8 mm, oka 10×10 m', pl.t.jim);
  check('PDF: jímací soustava, svody i uzemnění na všech třech místech stejným textem', pl.cnt.every(n => n === 3), pl.cnt.join());
  check('uložit → otevřít: parametry beze ztráty', pl.znovu);

  // ── 6) ČSN 34 1390: přepínání normy nic nesmaže, PDF bez typu A/B a LPZ ──
  const n13 = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150)); __T.zaklad();
    const tr62 = gv('lps_trida');
    __T.chk('lpsj_vedeni'); __T.chk('lpsj_tyce'); __T.set('lpsj_tyce_ks', '2');
    __T.set('lps_svody_pocet', '2'); __T.chk('lpsz_pasovy'); __T.set('lpsz_pasovy_delka', '40');
    __T.set('lps_zemneni_typ', 'Typ B'); __T.set('lps_potencial', 'TN'); __T.set('lps_zemina', 'jíl'); __T.set('lps_stav_zeminy', 'vlhká');
    const pred = JSON.stringify(getData().lps.jim) + JSON.stringify(getData().lps.svody) + JSON.stringify(getData().lps.zem);
    await __T.norma('1390');
    const tr13 = gv('lps_trida');
    const opts = Array.from(document.getElementById('lps_trida').options).map(o => o.value).join('|');
    const skryto = ['lps-zemneni-typ-wrap', 'scard-lpz-spd'].map(id => document.getElementById(id).style.display);
    const D13 = getData();
    const kz = kontrolaZpravy().map(x => x.t);
    __T.set('lps_trida', 'Hromosvod zesílený');
    const text = await __T.pdf();
    await __T.norma('62305');
    const po = JSON.stringify(getData().lps.jim) + JSON.stringify(getData().lps.svody) + JSON.stringify(getData().lps.zem);
    return { tr62, tr13, opts, skryto, pred, po, typ13: D13.lps.zemneni_typ, kz, text, jimT: lpsJimText(D13.lps), uzT: lpsUzemText(D13.lps, true), zpet: [gv('lps_zemneni_typ'), gv('lps_potencial')] };
  });
  check('nová revize: třída „— vyberte —" u 62305 i u ČSN 34 1390', n13.tr62 === '' && n13.tr13 === '' && n13.opts === '|Hromosvod obyčejný|Hromosvod zesílený|Hromosvod zvláštní', n13.tr62 + '/' + n13.tr13 + '/' + n13.opts);
  check('1390: skrytý jen typ A/B a karta LPZ/SPD', n13.skryto.join() === 'none,none', n13.skryto.join());
  check('62305 → 1390 → 62305: jímací soustava, svody i zemnič beze ztráty', n13.pred === n13.po, n13.pred + ' ≠ ' + n13.po);
  check('typ A/B a potenciál schované u 1390 zůstanou v datech a po návratu', n13.typ13 === 'Typ B' && n13.zpet.join() === 'Typ B,TN', n13.typ13 + ' ' + n13.zpet);
  check('1390: kontrola nechce typ A/B ani potenciál', !n13.kz.some(t => /typ A \/ B|potenciálové/.test(t)), n13.kz.join(' / '));
  check('1390: PDF má jímací soustavu, svody a zemnič', n13.text.includes(n13.jimT) && n13.text.includes('2 ks') && n13.text.includes(n13.uzT) && n13.uzT.indexOf('páskový nebo drátový zemnič, délka 40 m') !== -1, n13.uzT);
  check('1390: PDF bez typu A/B a bez LPZ', !/typu B|Typ B|Zóny LPZ|Potenciálové/.test(n13.text), (n13.text.match(/.{40}(typu B|Typ B|Zóny LPZ|Potenciálové).{40}/) || [''])[0]);
  check('1390: oko vs. třída se nehlídá', !n13.kz.some(t => /Velikost ok/.test(t)));

  // ── 7a) Prohlídka LPS: nová revize prázdná, závislé položky, stará revize jen nabídka ──
  const pr = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150));
    const z = k => document.querySelector('#lps-prohlidka-container select[data-lps-z="' + k + '"]');
    const ostatni = Array.from(document.querySelectorAll('#lps-prohlidka-container select:not([data-lps-z])')).map(x => x.value);
    const start = ['mrizova', 'uhel', 'svorky', 'typA'].map(k => z(k).value);
    __T.chk('lpsj_vedeni'); __T.set('lps_zemneni_typ', 'Typ B'); __T.set('lps_svody_svorky', 'ano');
    const vedeniB = ['mrizova', 'uhel', 'svorky', 'typA'].map(k => z(k).value);
    __T.chk('lpsj_mrizova'); __T.chk('lpsj_tyce'); __T.set('lps_zemneni_typ', 'Typ A');
    const po = ['mrizova', 'uhel', 'svorky', 'typA'].map(k => z(k).value);
    __T.set('lps_svody_svorky', 'ne');
    const sv = z('svorky').value;
    z('uhel').value = 'Odpovídá'; z('uhel').dispatchEvent(new Event('change', { bubbles: true }));
    __T.chk('lpsj_tyce', false);
    const uhel = z('uhel').value;
    const hintUhel = z('uhel').parentNode.querySelector('.lps-p-hint').style.display !== 'none';
    const kz = kontrolaZpravy().map(x => x.t);
    __T.zaklad(); const text = await __T.pdf();
    return { ostatni, start, vedeniB, po, sv, uhel, hintUhel, kz, text };
  });
  check('nová revize: položky prohlídky začínají „— vyberte —"', pr.ostatni.length > 10 && pr.ostatni.every(v => v === ''), pr.ostatni.join('|'));
  check('nová revize bez vyplněných parametrů: závislé položky zůstanou „— vyberte —"', pr.start.join('|') === '|||', pr.start.join('|'));
  check('jen jímací vedení, typ B, svorky ano → mřížová, úhel, délka zemničů „netýká se", svorka prázdná', pr.vedeniB.join('|') === 'netýká se|netýká se||netýká se', pr.vedeniB.join('|'));
  check('zaškrtnutí mřížové, tyčí a typ A vrátí položky na „— vyberte —"', pr.po.join('|') === '|||', pr.po.join('|'));
  check('zkušební svorky: ne → „netýká se"', pr.sv === 'netýká se', pr.sv);
  check('ručně vybraný „Ochranný úhel" po odškrtnutí tyčí zůstane, jen nabídka', pr.uhel === 'Odpovídá' && pr.hintUhel, pr.uhel + ' ' + pr.hintUhel);
  check('kontrola před PDF: položky prohlídky bez výsledku', pr.kz.some(t => /^Prohlídka LPS: \d+ polož(ek|ky|ka) (nemá|nemají) výsledek\.$/.test(t)), pr.kz.join(' / '));
  check('PDF prohlídky: nevyplněné „—", ne „Odpovídá"; „netýká se" se tiskne', /Zvolené jímací zařízeníČSN EN 62305-3 ed\.2, čl\. 5\.2\.1—/.test(pr.text) && /Mřížová soustava.{0,60}netýká se/.test(pr.text) === false && /Zkušební svorka.{0,60}netýká se/.test(pr.text), (pr.text.match(/Zvolené jímací zařízení.{0,80}/) || [''])[0]);
  const prS = await nova.evaluate(async () => {
    novaZprava('lps'); await new Promise(r => setTimeout(r, 150));
    const D = getData(); delete D.lps.jim;
    Object.assign(D.lps, { jimaci: 'tyče', mrizka: '15x15m', vyska_jimace: '', trida: 'III', zemneni_typ: 'Typ B', zemina: 'jíl', stav_zeminy: 'vlhká', potencial: 'TN' });
    D.lps.prohlidkaChecks = LPS_PROHLIDKA_62305.map(s => s.items.map(() => 'Odpovídá'));
    nacistData(D); await new Promise(r => setTimeout(r, 200));
    const sel = document.querySelector('#lps-prohlidka-container select[data-lps-z="mrizova"]');
    const hint = sel.parentNode.querySelector('.lps-p-hint');
    const r = { val: sel.value, hint: hint.style.display !== 'none' ? hint.textContent : '', data: JSON.stringify(getData().lps.prohlidkaChecks) === JSON.stringify(D.lps.prohlidkaChecks), opt: Array.from(sel.options).map(o => o.value).join('|') };
    hint.querySelector('button').click();
    r.po = sel.value;
    return r;
  });
  check('stará revize: prohlídka po otevření beze změny dat, bez „— vyberte —"', prS.val === 'Odpovídá' && prS.data && prS.opt === 'Odpovídá|Neodpovídá|netýká se|—', prS.val + ' ' + prS.data + ' ' + prS.opt);
  check('stará revize: u „Mřížová soustava" jen nabídka „nastavit netýká se"', /mřížová soustava není zaškrtnutá/.test(prS.hint), prS.hint);
  check('stará revize: klepnutí na nabídku nastaví „netýká se"', prS.po === 'netýká se', prS.po);

  // ── 7b) Použité přístroje, rámeček na titulní straně, odkaz u velikosti ok ──
  const ti = await nova.evaluate(async () => {
    const r = {};
    for (const typ of ['lps', 'elektro', 'stroje']) {
      novaZprava(typ); await new Promise(x => setTimeout(x, 150)); __T.zaklad();
      const t = await __T.pdf(); r[typ] = (t.match(/Použité přístroje:.{0,40}/) || [''])[0];
    }
    novaZprava('lps'); await new Promise(x => setTimeout(x, 150)); __T.zaklad();
    document.querySelector('#pristroje-body tr input').value = 'Metrel MI 3152';
    let t = await __T.pdf(); r.plny = (t.match(/Použité přístroje:.{0,60}/) || [''])[0];
    r.ramNovy = /Jímací soustava, svody a střecha:/.test(t);
    __T.chk('lpsj_mrizova'); __T.set('lpsj_mrizova_oko', '20×20'); __T.set('lps_trida', 'I');
    generujPDFAsk(); await new Promise(x => setTimeout(x, 400));
    const pol = Array.from(document.querySelectorAll('#pdf-warnings .kz-polozka')).map(b => b.textContent);
    r.ok = pol.find(x => /Velikost ok/.test(x)) || '';
    r.lpsPolozky = pol.filter(x => /třída LPS|jímací soustava|typ A \/ B|druh zeminy/.test(x));
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    return r;
  });
  check('LPS: prázdný přístroj → „Použité přístroje: —"', /^Použité přístroje:—/.test(ti.lps), ti.lps);
  check('elektro: prázdný přístroj → „—"', /^Použité přístroje:—/.test(ti.elektro), ti.elektro);
  check('stroje: prázdný přístroj → „—"', /^Použité přístroje:—/.test(ti.stroje), ti.stroje);
  check('vyplněný přístroj se tiskne jako dřív', /^Použité přístroje:Metrel MI 3152 \| \| kal\.: \| platnost:/.test(ti.plny), ti.plny);
  check('nový formát: rámeček „Jímací soustava, svody a střecha"', ti.ramNovy);
  check('velikost ok vs. třída: odkaz ČSN EN 62305-3 ed.2, tab. 2, ne NV 190/2022', /ČSN EN 62305-3 ed\.2, tab\. 2$/.test(ti.ok) && !/NV 190/.test(ti.ok), ti.ok);
  check('okno kontroly ukáže nevyplněný typ A/B a zeminu', ti.lpsPolozky.length >= 2, ti.lpsPolozky.join(' / '));

  // ── 7) dokončená zpráva: zaškrtávátka zamčená ──
  await nova.evaluate(async () => { novaZprava('lps'); await new Promise(r => setTimeout(r, 150)); switchTab('lps-objekt'); setFormReadOnly(true); });
  await nova.locator('label:has(#lpsj_vedeni)').click({ force: true });
  const ro = await nova.evaluate(() => { const r = !document.getElementById('lpsj_vedeni').checked; setFormReadOnly(false); return r; });
  check('dokončená zpráva: zaškrtávátka jímací soustavy nejdou měnit', ro);

  for (const b of PROHLIZECE) await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
