// Kontrola zprávy před PDF (v9.153): nálezy ⛔ chyba / ⚠ upozornění v okně
// #modal-pdf-options, klik skočí na pole. Kontrola nic nemění a tisk se nesmí
// nikdy zablokovat (výjimka v kontrole → PDF jako dřív). Vymyšlená data.
const { chromium } = require('./pw');
const { STARE_VYSLEDKY } = require('./predvyplneno');   // v9.184
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, timezoneId: 'Europe/Prague' });
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(900);
  await p.evaluate(s => { window.__stare = s; }, STARE_VYSLEDKY);
  await p.evaluate(() => {
    window.__K = {
      set(id, x) { const e = document.getElementById(id); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); },
      ids() { return kontrolaZpravy().map(n => n.id + ':' + n.u); },
      txt() { return kontrolaZpravy().map(n => n.t).join(' | '); },
      // Zpráva bez jediného nálezu — výchozí bod, ke kterému se přidá jedna chyba.
      cista(typ) {
        STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Jan Vymyšlený', osvedceni: '123/2020' });
        novaZprava(typ || 'elektro');
        (0, eval)(window.__stare);   // od v9.184 nová zpráva výsledky nemá, čistá zpráva je vyplní
        const s = __K.set;
        s('f_ev_cislo', 'RE-26-9801'); s('f_misto', 'Dům Vzorová 1'); s('f_zahajeni', '2026-11-20'); s('f_ukonceni', '2026-11-21');
        s('f_pristi', '2031-11-01'); s('f_vypracovani', '2026-11-22'); s('f_predano_datum', '2026-11-22'); s('f_prebira', 'Petr Vzorový');
        s('f_predchozi', '2021-11-01'); s('f_rt_jmeno', 'Jan Vymyšlený'); s('f_rt_osvedceni', '123/2020');
        s('f_zhodnoceni', 'Zařízení je schopné bezpečného provozu.');
        if (typ === 'stroje') return;
        s('f_provozovatel', 'Petr Vzorový\nVzorová 1\n697 01 Kyjov'); s('f_provozovatel_ico', '25596641');
        s(typ === 'lps' ? 'f_lps_predmet_je' : 'f_predmet_je', 'Elektroinstalace domu');
        document.getElementById('pristroje-body').innerHTML = '';
        addPristrojRow({ nazev: 'Metrel MI 3152', vyrCislo: '1', kalibrace: 'KL', platnost: '2027-06-30' });
        if (typ === 'lps') {
          document.getElementById('lps-mereni-body').innerHTML = ''; addLpsMereni();
          const i = document.querySelectorAll('#lps-mereni-body tr input'); i[0].value = '1'; i[1].value = 'ZS1'; i[2].value = '4,2';
          // v9.157: nová revize LPS nic nepředvyplňuje — čistá zpráva parametry vyplní sama
          s('lps_trida', 'III'); document.getElementById('lpsj_vedeni').checked = true;
          s('lps_zemneni_typ', 'Typ B'); s('lps_zemina', 'jíl'); s('lps_stav_zeminy', 'vlhká'); s('lps_potencial', 'TN');
          document.querySelectorAll('#lps-prohlidka-container select').forEach(x => { if (!x.value) x.value = 'Odpovídá'; });
          return;
        }
        document.getElementById('dokumentace-body').innerHTML = ''; addDokumentace();
        const d = document.querySelectorAll('#dokumentace-body tr input'); d[2].value = 'Projekt elektroinstalace';
        const och = document.getElementById('och-0-0'); och.checked = true; och.dispatchEvent(new Event('change', { bubbles: true }));
        const ns = document.querySelector('#napetova-checkboxy input[type=checkbox]'); if (ns && !getNapetoveSoustavy().length) { ns.checked = true; ns.dispatchEvent(new Event('change', { bubbles: true })); }
        const karta = document.querySelector('#rozvadece-container .scard');
        karta.querySelector('.rozv-nazev').value = 'RH';
        const tb = karta.querySelector('.meas-table tbody');
        [...tb.querySelectorAll('tr')].slice(1).forEach(tr => tr.remove());
        const inp = tb.querySelector('tr').querySelectorAll('input');
        inp[1].value = 'Zásuvky'; inp[3].value = 'B'; inp[4].value = '16'; inp[7].value = '0,5'; inp[8].value = '>20';
      }
    };
  });

  // 0) výchozí bod bez nálezů — pro každý typ (spotřebiče zvlášť)
  for (const typ of ['elektro', 'lps', 'stroje']) {
    const n = await p.evaluate(t => { __K.cista(t); return __K.txt(); }, typ);
    check('čistá zpráva ' + typ + ' nemá žádný nález', n === '', n);
  }

  // 1) Každé pravidlo zvlášť (elektro)
  const PRIPADY = [
    ['povinne', 'chyba', `__K.set('f_ev_cislo','')`],
    ['povinne', 'chyba', `__K.set('f_misto','')`],
    ['povinne', 'chyba', `__K.set('f_ukonceni','')`],
    ['datum-nesmysl', 'chyba', `__K.set('f_vypracovani','2062-11-22')`],
    ['datum-nesmysl', 'chyba', `document.querySelector('#dokumentace-body input[type=date]').value='1850-01-01'`],
    ['pristi-pred-revizi', 'chyba', `__K.set('f_pristi','2026-11-21')`],
    ['zahajeni-po-ukonceni', 'chyba', `__K.set('f_zahajeni','2026-11-25')`],
    ['zahajeni-po-ukonceni', 'chyba', `__K.set('f_preruseni_od','2026-11-21');__K.set('f_preruseni_do','2026-11-20')`],
    ['vysledek', 'chyba', `__K.set('f_zhodnoceni','')`],
    ['vysledek', 'chyba', `__K.set('f_celkovy_vysledek','neschopno')`],
    ['provozovatel', 'upoz', `__K.set('f_provozovatel','')`],
    ['provozovatel', 'upoz', `__K.set('f_provozovatel','Petr Vzorový')`],
    ['ico', 'upoz', `__K.set('f_provozovatel_ico','12345678')`],
    ['rozsah', 'upoz', `__K.set('f_predmet_je','')`],
    ['osvedceni', 'upoz', `__K.set('f_rt_osvedceni','')`],
    ['druh', 'upoz', `__K.set('f_druh','Mimořádná');document.getElementById('f_druh').dispatchEvent(new Event('change',{bubbles:true}))`],
    ['data-predani', 'upoz', `__K.set('f_predano_datum','2026-11-19')`],
    ['pristroje', 'upoz', `document.getElementById('pristroje-body').innerHTML=''`],
    ['kalibrace', 'upoz', `document.querySelector('#pristroje-body input[type=date]').value='2026-06-30'`],
    ['dokumentace', 'upoz', `document.getElementById('dokumentace-body').innerHTML=''`],
    ['ochrana', 'upoz', `document.querySelectorAll('#ochrana-checkboxy input:checked').forEach(c=>c.checked=false)`],
    ['soustava', 'upoz', `document.querySelectorAll('#napetova-checkboxy input:checked').forEach(c=>c.checked=false)`],
    ['mereni-elektro', 'upoz', `document.querySelector('#rozvadece-container .rozv-nazev').value=''`],
    ['mereni-elektro', 'upoz', `addMereniRowTo(document.querySelector('#rozvadece-container .meas-table tbody'))`],
    ['mereni-elektro', 'upoz', `document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[7].value='0,2O'`],
    ['mereni-elektro', 'upoz', `document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[7].value='-0,5'`],
    ['mereni-elektro', 'upoz', `document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[8].value='0'`],
    ['mereni-elektro', 'upoz', `document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[1].value=''`],
    ['zs-c1', 'upoz', `document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[7].value='5'`],
    ['zemni-odpor', 'upoz', `__K.set('f_zemnič','Zemnič typu A — tyčový zemnič');__K.set('f_zemni_odpor','')`],
    ['zavady', 'upoz', `addZavada(); document.querySelector('#zavady-list .zavada-item:last-child textarea').value='Chybí kryt'`],
    ['predchozi', 'upoz', `__K.set('f_predchozi','')`],
    ['lhuta', 'upoz', `__K.set('f_pristi','2032-01-15')`],
    ['prevzeti', 'upoz', `__K.set('f_prebira','')`],
    ['prevzeti', 'upoz', `__K.set('f_predano_datum','')`],
  ];
  for (const [id, u, kod] of PRIPADY) {
    const n = await p.evaluate(k => { __K.cista('elektro'); eval(k); return __K.ids(); }, kod);
    check('pravidlo ' + id + ' (' + kod.slice(0, 60) + ')', n.includes(id + ':' + u) && n.every(x => x.startsWith(id + ':') || (id === 'zs-c1' && x.startsWith('mereni'))), n.join(', '));
  }

  // 2) Povolené nečíselné zápisy se nehlásí
  const povol = await p.evaluate(() => {
    __K.cista('elektro');
    const i = document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input');
    const out = [];
    for (const v of ['>20', '<0,1', '∞', 'nelze', 'OK', '0,45 Ω', '≥ 1', '-']) { i[8].value = v; out.push(v + '=' + __K.ids().length); }
    return out;
  });
  check('zápisy >20, <0,1, ∞, nelze, OK, jednotka nejsou nečitelné', povol.every(x => x.endsWith('=0')), povol.join(' '));

  // 3) Neexistující den v datovém poli (prohlížeč: validity.badInput)
  const bad = await p.evaluate(async () => {
    __K.cista('elektro'); switchTab('titulni', aktivniTabBar().querySelector('[data-tab="titulni"]'));
    return true;
  });
  const pd = p.locator('#f_vypracovani'); await pd.click(); await p.keyboard.press('Control+a'); await p.keyboard.type('02312026');
  const badR = await p.evaluate(() => ({ b: document.getElementById('f_vypracovani').validity.badInput, n: __K.txt() }));
  check('neplatný kalendářní den hlásí chybu „Nesmyslné datum"', /Nesmyslné datum/.test(badR.n), JSON.stringify(badR));

  // 4) LPS
  for (const [id, kod] of [['mereni-lps', `document.querySelectorAll('#lps-mereni-body tr input')[2].value=''`],
                           ['mereni-lps', `document.getElementById('lps-mereni-body').innerHTML=''`],
                           ['mereni-lps', `document.querySelectorAll('#lps-mereni-body tr input')[2].value='abc'`],
                           ['mereni-lps', `document.getElementById('lps_trida').value=''`]]) {
    const n = await p.evaluate(k => { __K.cista('lps'); eval(k); return __K.ids(); }, kod);
    check('LPS: ' + id + ' (' + kod.slice(0, 60) + ')', n.includes(id + ':upoz'), n.join(', '));
  }
  const lpsBez = await p.evaluate(() => { __K.cista('lps'); document.getElementById('f_lps_predmet_je').value = ''; return __K.ids(); });
  check('LPS bere rozsah z vlastního pole a nehlásí elektro pravidla (dokumentace, ochrana, soustava)', lpsBez.join() === 'rozsah:upoz', lpsBez.join());

  // 5) Stroje: jen základ
  const stroj = await p.evaluate(() => {
    __K.cista('stroje');
    __K.set('f_predchozi', ''); __K.set('f_prebira', ''); __K.set('f_rt_osvedceni', '');
    const z1 = __K.ids();
    __K.set('f_pristi', '2026-01-01'); document.querySelector('#pristroje-body input[type=date]') && (document.querySelector('#pristroje-body input[type=date]').value = '2020-01-01');
    __K.set('f_zhodnoceni', '');
    return { z1, z2: __K.ids() };
  });
  check('stroje: upozornění NV 190 (předchozí, převzetí, osvědčení, přístroje) se nehlásí', stroj.z1.length === 0, stroj.z1.join());
  check('stroje: chyba data, platnost kalibrace a chybějící závěr se hlásí',
    stroj.z2.includes('pristi-pred-revizi:chyba') && stroj.z2.includes('vysledek:chyba'), stroj.z2.join());

  // 6) Spotřebiče: jen základ, pak „Přesto" otevře protokol spotřebičů
  const sp = await p.evaluate(async () => {
    novaZprava('spotrebice'); await new Promise(r => setTimeout(r, 200));
    __K.set('f_ev_cislo', 'RSP-26-0001'); __K.set('f_misto', 'Dílna'); __K.set('f_zahajeni', '2026-11-20'); __K.set('f_pristi', '2026-11-01');
    const tr = document.querySelector('#spotrebice-body tr');
    tr.querySelector('.sp-pole[data-k="nazev"]').value = 'Vrtačka'; tr.querySelector('.sp-pole[data-k="hodnoceni"]').value = ''; tr.querySelector('.sp-pole[data-k="chod"]').value = 'V';   // od v9.184 začíná prázdná i zkouška chodu
    const n = __K.ids();
    generujPDFAsk(); await new Promise(r => setTimeout(r, 300));
    const okno = document.getElementById('modal-pdf-options').classList.contains('open');
    tr.querySelector('.sp-pole[data-k="hodnoceni"]').value = 'V';
    document.querySelector('#kz-presto').click(); await new Promise(r => setTimeout(r, 1200));
    return { n, okno, scr: document.querySelector('.screen.active').id };
  });
  check('spotřebiče: příští revize před revizí a chybějící hodnocení = chyby, nic z NV 190',
    sp.n.includes('pristi-pred-revizi:chyba') && sp.n.includes('vysledek-spotrebice:chyba') && sp.n.every(x => /chyba|kalibrace|ico/.test(x)), sp.n.join());
  check('spotřebiče: okno a „Přesto vygenerovat" otevře protokol spotřebičů', sp.okno && sp.scr === 'screen-spotrebice-pdf', sp.scr);

  // 7) Okno: bez nálezů rovnou PDF; s nálezy okno, skupiny, skok, data beze změny
  const bez = await p.evaluate(async () => {
    __K.cista('elektro'); generujPDFAsk(); await new Promise(r => setTimeout(r, 1500));
    return { okno: document.getElementById('modal-pdf-options').classList.contains('open'), scr: document.querySelector('.screen.active').id };
  });
  check('bez nálezů se PDF vygeneruje rovnou (bez okna)', !bez.okno && bez.scr === 'screen-pdf', JSON.stringify(bez));

  const okno = await p.evaluate(async () => {
    __K.cista('elektro'); showScreen('form');
    __K.set('f_pristi', '2026-10-01'); __K.set('f_prebira', '');
    const pred = JSON.stringify(Object.assign(getData(), { timestamp: 0 }));
    generujPDFAsk(); await new Promise(r => setTimeout(r, 300));
    const box = document.getElementById('pdf-warnings');
    const po = JSON.stringify(Object.assign(getData(), { timestamp: 0 }));
    return { open: document.getElementById('modal-pdf-options').classList.contains('open'), chyb: box.querySelectorAll('.kz-chyby .kz-polozka').length,
      upoz: box.querySelectorAll('.kz-upoz .kz-polozka').length, nv: box.textContent.includes('NV 190/2022 Sb., § 10 odst. 1 písm. o)'),
      stejne: pred === po, hl: document.getElementById('kz-opravit').className };
  });
  check('okno: skupiny ⛔ 1 a ⚠ 1, citace § 10 odst. 1 písm. o)', okno.open && okno.chyb === 1 && okno.upoz === 1 && okno.nv, JSON.stringify(okno));
  check('s chybou je hlavní akcí „Opravit"', /btn-gold/.test(okno.hl));
  check('kontrola nezměnila data zprávy', okno.stejne);
  await p.locator('.kz-upoz .kz-polozka').click();
  await p.waitForTimeout(400);
  const skok = await p.evaluate(() => ({ open: document.getElementById('modal-pdf-options').classList.contains('open'),
    focus: document.activeElement && document.activeElement.id, zv: !!document.querySelector('.kz-zvyrazni'),
    tab: document.querySelector('.tab-panel.active').id }));
  check('klik na nález zavře okno, přepne záložku, zaměří a zvýrazní pole', !skok.open && skok.focus === 'f_prebira' && skok.zv && skok.tab === 'tab-titulni', JSON.stringify(skok));
  // klik na nález na jiné záložce (prázdný řádek měření)
  await p.evaluate(async () => { switchTab('titulni', aktivniTabBar().querySelector('[data-tab="titulni"]')); __K.set('f_prebira', 'X'); __K.set('f_pristi', '2031-11-01');
    document.querySelector('#rozvadece-container .meas-table tbody tr').querySelectorAll('input')[7].value = 'abc'; generujPDFAsk(); await new Promise(r => setTimeout(r, 300)); });
  await p.locator('.kz-polozka').first().click(); await p.waitForTimeout(400);
  const skok2 = await p.evaluate(() => ({ tab: document.querySelector('.tab-panel.active').id, v: document.activeElement && document.activeElement.value }));
  check('skok na buňku měření přepne na záložku Měření', skok2.tab === 'tab-mereni' && skok2.v === 'abc', JSON.stringify(skok2));
  // Opravit = první chyba
  await p.evaluate(async () => { __K.set('f_ev_cislo', ''); generujPDFAsk(); await new Promise(r => setTimeout(r, 300)); });
  await p.locator('#kz-opravit').click(); await p.waitForTimeout(400);
  check('„Opravit" skočí na první chybu', await p.evaluate(() => document.activeElement.id === 'f_ev_cislo'));
  // Přesto vygenerovat
  await p.evaluate(async () => { generujPDFAsk(); await new Promise(r => setTimeout(r, 300)); });
  await p.locator('#kz-presto').click(); await p.waitForTimeout(1500);
  check('„Přesto vygenerovat PDF" vygeneruje PDF', await p.evaluate(() => document.querySelector('.screen.active').id === 'screen-pdf'));

  // 8) POJISTKY: výjimka v kontrole / v okně / v jednom pravidle
  const pojistka = await p.evaluate(async () => {
    const out = {};
    const orig = window.kontrolaZpravy, origV = window.kzVykreslit;
    __K.cista('elektro'); showScreen('form'); __K.set('f_ev_cislo', '');
    window.kontrolaZpravy = () => { throw new Error('test'); };
    generujPDFAsk(); await new Promise(r => setTimeout(r, 1500));
    out.a = document.querySelector('.screen.active').id + '/' + document.getElementById('modal-pdf-options').classList.contains('open');
    window.kontrolaZpravy = orig; showScreen('form');
    window.kzVykreslit = () => { throw new Error('test'); };
    generujPDFAsk(); await new Promise(r => setTimeout(r, 1500));
    out.b = document.querySelector('.screen.active').id + '/' + document.getElementById('modal-pdf-options').classList.contains('open');
    window.kzVykreslit = origV; showScreen('form');
    const pr = KZ_PRAVIDLA[0], t = pr.test; pr.test = () => { throw new Error('test'); };
    __K.set('f_pristi', '2026-01-01');
    out.c = __K.ids(); pr.test = t;
    return out;
  });
  check('výjimka v kontrole → PDF se vygeneruje bez okna', pojistka.a === 'screen-pdf/false', pojistka.a);
  check('výjimka při kreslení okna → PDF se vygeneruje', pojistka.b === 'screen-pdf/false', pojistka.b);
  check('spadlé pravidlo nezastaví ostatní', pojistka.c.includes('pristi-pred-revizi:chyba') && !pojistka.c.some(x => x.startsWith('povinne')), pojistka.c.join());

  // 9) Stará zpráva z archivu: otevření + kontrola + okno nemění uložená data
  const stara = await p.evaluate(async () => {
    const zaz = { uid: 'kz-stara', typ: 'elektro', ev_cislo: 'RE-20-0007', misto: 'Starý dům', timestamp: '2020-05-01T10:00:00.000Z',
      data: { typ: 'elektro', ev_cislo: 'RE-20-0007', misto: 'Starý dům', zahajeni: '2020-05-01', ukonceni: '2020-05-01', pristi: '2019-05-01', druh: 'Pravidelná', celkovy_vysledek: 'neschopno', zavady: [{ kod: 'C1', popis: '', norma: '' }] } };
    archiv.unshift(zaz); saveStore();
    otevritZpravu(0); await new Promise(r => setTimeout(r, 400));
    // otevření samo si zapíše „naposledy otevřeno" — porovnává se až od teď
    const pred = JSON.stringify(archiv.find(z => z.uid === 'kz-stara'));
    const n = kontrolaZpravy().length;
    kzVykreslit(kontrolaZpravy());
    const po = JSON.stringify(archiv.find(z => z.uid === 'kz-stara'));
    return { n, stejne: pred === po };
  });
  check('stará zpráva: kontrola najde nálezy, uložená data beze změny', stara.n > 0 && stara.stejne, JSON.stringify(stara));

  check('bez chyb stránky', err.length === 0, err.join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
