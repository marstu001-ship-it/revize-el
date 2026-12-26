// v9.177 — Vložení plánu z Excelu: víc měsíců u jednoho druhu, pořadí druhů podle buňky, nesedící poměr
// k ručnímu doplnění, opakované vložení. Vymyšlená data. Proti staré verzi: PORT=8902 (musí selhat).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => { res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined && d !== '' ? ' — ' + d : '')); };
(async () => {
  const br = await chromium.launch(); const chyby = [];
  const strana = async (vp) => {
    const ctx = await br.newContext({ viewport: vp || { width: 1400, height: 950 }, timezoneId: 'Europe/Prague' });
    await ctx.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); });
    const p = await ctx.newPage(); p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(new Date('2026-03-10T12:00:00+01:00'));
    await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200);
    await p.evaluate(() => { window.__T = {
      plan: (objekty) => { archiv.length = 0; STORE.archiv = archiv; STORE.plan = { migraceSkupin: true, migraceZnacek: true, technici: [], objekty: objekty || [], slozky: [], otevrene: { nezarazene: true }, nastaveni: { rokOd: 2025, pocetLet: 8, rucne: true } }; otevritPlan(); },
      // celá cesta: okno, vložený text, náhled, potvrzení
      vloz: (text) => { planVlozitZExcelu(); document.getElementById('plan-vlozit-text').value = text; planVlozitRozebrat();
        const n = document.getElementById('plan-vlozit-nahled'); const v = { nahled: n.innerText, rucne: n.querySelectorAll('.pvx-bunka').length, objektu: n.querySelectorAll('tbody tr').length };
        planVlozitPotvrdit(); v.hlaska = (document.getElementById('toast-wrap') || { innerText: '' }).innerText; return v; },
      stav: () => { const v = {}; STORE.plan.objekty.forEach(o => { (o.terminy || []).forEach(t => { v[o.nazev + ' ' + t.rok] = t.polozky.map(q => q.druh + '/' + q.mesic).join(' '); }); }); return v; }
    }; });
    return p; };
  const p = await strana();
  const T = (radky) => ['Č.\tObjekt\t2026\t2027'].concat(radky).join('\n');
  const jeden = async (radky, objekty) => p.evaluate(([t, o]) => { __T.plan(o); const v = __T.vloz(t); v.stav = __T.stav(); v.pozn = STORE.plan.objekty.map(x => x.poznamka || '').join('|'); return v; }, [T(radky), objekty || null]);
  const rok = (v, n) => v.stav[(n || 'Kotelna') + ' 2027'];
  let v;
  const pripady = [
    ['jeden druh, pod ním dva měsíce', ['1\tKotelna\t\tS', '\t\t\tleden+září'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['jen dva měsíce bez značky', ['1\tKotelna\t\tleden+září'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['druh i měsíce v jedné buňce', ['1\tKotelna\t\tH leden+září'], 'LPS/0 LPS/8', '2027 LPS (led, zář)'],
    ['buňka s Alt+Enter', ['1\tKotelna\t\t"S\nleden+září"'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['tři měsíce u jednoho druhu', ['1\tKotelna\t\tT', '\t\t\tbřezen, červen, září'], 'T/2 T/5 T/8', '2027 T (bře, čvn, zář)'],
    ['měsíce ve dvou řádcích pod sebou', ['1\tKotelna\t\tS', '\t\t\tleden', '\t\t\tzáří'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['„leden a září" a bez háčků', ['1\tKotelna\t\tS', '\t\t\tleden a zari'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['měsíce číslem', ['1\tKotelna\t\tS', '\t\t\t1+9'], 'EL/0 EL/8', '2027 EL (led, zář)'],
    ['S+H a leden+září', ['1\tKotelna\t\tS+H', '\t\t\tleden+září'], 'EL/0 LPS/8', '2027 EL (led) + LPS (zář)'],
    ['H+S a leden+září: hromosvod v lednu, elektro v září', ['1\tKotelna\t\tH+S', '\t\t\tleden+září'], 'LPS/0 EL/8', '2027 LPS (led) + EL (zář)'],
    ['LPS + EL slovy', ['1\tKotelna\t\tLPS + EL', '\t\t\tduben/říjen'], 'LPS/3 EL/9', '2027 LPS (dub) + EL (říj)'],
    ['T+S+H a tři měsíce', ['1\tKotelna\t\tT+S+H', '\t\t\tleden+květen+září'], 'T/0 EL/4 LPS/8', '2027 T (led) + EL (kvě) + LPS (zář)'],
    ['S+H+S a tři měsíce', ['1\tKotelna\t\tS+H+S', '\t\t\tleden+květen+září'], 'EL/0 EL/8 LPS/4', '2027 EL (led, zář) + LPS (kvě)'],
    ['dva druhy a jeden měsíc', ['1\tKotelna\t\tS+H', '\t\t\tčervenec'], 'EL/6 LPS/6', '2027 EL (čvc) + LPS (čvc)'],
    ['druhy bez měsíce', ['1\tKotelna\t\tS+H'], 'EL/null LPS/null', '2027 EL + LPS'],
    ['jeden druh a jeden měsíc', ['1\tKotelna\t\tS', '\t\t\tčerven'], 'EL/5', '2027 EL (čvn)']
  ];
  for (const [n, r, ceka, nahled] of pripady) {
    v = await jeden(r); check(n, rok(v) === ceka && v.nahled.includes(nahled) && v.rucne === 0, rok(v) + ' · ' + (v.nahled.split('\n').pop() || ''));
  }

  // ═══ NESEDÍCÍ POMĚR ═══
  for (const [n, r, text] of [
    ['tři měsíce a dva druhy', ['1\tKotelna\tS\tS+H', '\t\tleden\tleden+květen+září'], 'S+H / leden+květen+září'],
    ['dva měsíce a tři druhy', ['1\tKotelna\tS\tS+T+H', '\t\tleden\tleden+září'], 'S+T+H / leden+září'],
    ['druhý měsíc nečitelný', ['1\tKotelna\tS\tS', '\t\tleden\tleden+?'], 'S / leden+?']]) {
    v = await jeden(r);
    check(n + ': nic se nevymýšlí, buňka je označená', rok(v) === undefined && v.rucne === 1 && v.nahled.includes('Doplnit ručně: 1×') && v.nahled.includes('„' + text + '“ – doplnit ručně') && v.stav['Kotelna 2026'] === 'EL/0', JSON.stringify(v.stav));
    check(n + ': text zůstane v poznámce objektu', v.pozn === 'Z Excelu 2027: „' + text + '“ – termíny doplnit ručně', v.pozn);
  }
  check('hláška po vložení buňku jmenuje', /Termíny doplňte ručně: Kotelna 2027/.test(v.hlaska));
  v = await p.evaluate((t) => { __T.plan(); __T.vloz(t); __T.vloz(t); const a = STORE.plan.objekty[0].poznamka;
    const o = STORE.plan.objekty[0]; o.poznamka = ''; o.terminy.push({ rok: 2027, polozky: [{ druh: 'EL', mesic: 0, stav: 'plan' }, { druh: 'LPS', mesic: 4, stav: 'plan' }, { druh: 'EL', mesic: 8, stav: 'plan' }], poznamka: '' });
    __T.vloz(t); return { a, b: o.poznamka, n: o.terminy.length }; }, T(['1\tKotelna\t\tS+H', '\t\t\tleden+květen+září']));
  check('poznámka se opakovaným vložením nezdvojí a po ručním doplnění nevrátí', v.a.split('Z Excelu').length === 2 && v.b === '' && v.n === 1, JSON.stringify(v));

  // ═══ OPAKOVANÉ VLOŽENÍ ═══
  const cela = T(['1\tKotelna\tS\tleden+září', '\t\tleden+září', '2\tSklad\tH+S\tS+H', '\t\tleden+září\tčerven']);
  v = await p.evaluate((t) => { __T.plan(); __T.vloz(t); const a = JSON.stringify(STORE.plan.objekty); __T.vloz(t); __T.vloz(t); return { stejne: a === JSON.stringify(STORE.plan.objekty), a: __T.stav() }; }, cela);
  check('trojí vložení téhož Excelu nic nezdvojí', v.stejne && v.a['Kotelna 2026'] === 'EL/0 EL/8' && v.a['Sklad 2026'] === 'LPS/0 EL/8', JSON.stringify(v.a));
  const obj = (pol) => [{ id: 'o1', klic: '', nazev: 'Kotelna', cislo: '1', rodic: '', cyklus: {}, posledni: {}, terminy: [{ rok: 2027, polozky: pol, poznamka: 'klíče na vrátnici' }] }];
  const el = (m, s) => ({ druh: 'EL', mesic: m, stav: s || 'plan' });
  const dva = ['1\tKotelna\t\tS', '\t\t\tleden+září'];
  v = await p.evaluate((o) => { const a = JSON.stringify(o); __T.plan(o); renderPlan(); planVykreslitNahled(); showScreen('plan'); return a === JSON.stringify(STORE.plan.objekty); }, obj([el(0)]));
  check('dřív vložený plán se otevřením nemění', v);
  v = await jeden(dva, obj([el(0)])); check('dřív vložený plán s jedním měsícem: druhý se doplní', rok(v) === 'EL/0 EL/8', rok(v));
  v = await jeden(dva, obj([el(null)])); check('termín bez měsíce měsíc dostane, nezůstane navíc', rok(v) === 'EL/0 EL/8', rok(v));
  v = await jeden(dva, obj([el(2)])); check('první termín přesunutý na březen: doplní se jen září', rok(v) === 'EL/2 EL/8', rok(v));
  check('přesunutý termín hláška vyjmenuje', /jiný měsíc než v Excelu, nechal jsem ho: Kotelna 2027 EL/.test(v.hlaska));
  v = await jeden(dva, obj([el(0), el(6)])); check('druhý termín přesunutý: nic nepřibude', rok(v) === 'EL/0 EL/6', rok(v));
  v = await jeden(dva, obj([{ druh: 'LPS', mesic: 0, stav: 'plan' }])); check('jiný druh ve stejném měsíci nevadí', rok(v) === 'LPS/0 EL/0 EL/8', rok(v));

  v = await jeden(['1\tKotelna\t\tH+S', '\t\t\tleden+září'], obj([el(0), { druh: 'LPS', mesic: 8, stav: 'plan' }]));
  check('dřív prohozené H+S se samo nepřepíše, hláška ho vyjmenuje', rok(v) === 'EL/0 LPS/8' && /Kotelna 2027 LPS, Kotelna 2027 EL/.test(v.hlaska), rok(v));

  // ═══ CELÁ CESTA A NÁHLED ═══
  v = await p.evaluate((t) => { __T.plan(); __T.vloz(t); const tr = Array.from(document.querySelectorAll('#plan-tabulka tr.plan-objekt-radek')).find(x => /Kotelna/.test(x.textContent)); return tr.querySelector('td[data-rok="2027"]').innerText.replace(/\s+/g, ' '); }, T(dva));
  check('oba termíny jsou vidět v plánu', /led/.test(v) && /zář/.test(v), v);
  v = await p.evaluate((t) => { __T.plan(); return __T.vloz(t); }, T(Array.from({ length: 90 }, (_, i) => (i + 1) + '\tObjekt ' + (i + 1) + '\t\tS leden+září')));
  check('náhled ukáže všechny objekty a spočítá všechny termíny', v.objektu === 90 && /90 objektů, 180 termínů/.test(v.nahled) && /Objekt 90/.test(v.nahled), v.objektu + '');
  v = await jeden(['1\tKotelna\tzrušeno\tS', '\t\t\tleden+září']); check('„zrušeno" beze změny', v.stav['Kotelna 2026'] === 'EL/null' && rok(v) === 'EL/0 EL/8', JSON.stringify(v.stav));

  const m = await strana({ width: 375, height: 800 });
  v = await m.evaluate((t) => { __T.plan(); planVlozitZExcelu(); document.getElementById('plan-vlozit-text').value = t; planVlozitRozebrat(); const d = document.querySelector('#modal-plan-vlozit .modal'), o = document.querySelector('.pvx-bunka, #plan-vlozit-nahled td:last-child');
    return { s: document.documentElement.scrollWidth, d: d.scrollWidth - d.clientWidth, v: o.offsetHeight }; }, T(['1\tKotelna u vymyšlené haly\tS+H\tS+H', '\t\tleden+květen+září\tleden+září']));
  check('telefon 375 px: náhled se vejde', v.s <= 375 && v.d <= 0 && v.v > 0, JSON.stringify(v));
  check('žádná chyba stránky', chyby.length === 0, chyby.join(' | '));
  await br.close(); console.log(res.join('\n')); process.exit(res.some(x => x.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('CRASH ' + e.message); process.exit(1); });
