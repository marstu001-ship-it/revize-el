// Dlouhá tabulka na stránce na výšku se při zalomení nesmí rozpadnout (oprava v9.162).
// Do v9.161 rozbalPrilisVysokyBlok() rozbalila i <table> na holé <thead>/<tr>
// v .a4-content: druhá stránka bez záhlaví, úzké sloupce a „Uložit měření PDF"
// pokračovací stránku vynechala. Teď se tabulka dělí po řádcích do kopie
// tabulky se záhlavím. Vymyšlená data (revize LPS 47 a 120 svodů, stroj se
// 120 měřeními, protokol se 120 spotřebiči).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, timezoneId: 'Europe/Prague' });
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(900);

  // Rozbor vygenerovaných stránek: tabulky, holé řádky, šířky záhlaví, přetečení.
  async function rozbor(selTab) {
    return p.evaluate((selTab) => {
      const stranky = Array.from(document.querySelectorAll('#pdf-pages .a4'));
      const hole = [];
      stranky.forEach((s, i) => {
        const c = s.querySelector('.a4-content'); if (!c) return;
        const nahoru = c.querySelectorAll(':scope > tr, :scope > thead, :scope > tbody, :scope > [data-fit-wrap] > tr, :scope > [data-fit-wrap] > thead');
        if (nahoru.length) hole.push((i + 1) + ':' + nahoru.length);
      });
      const tabulky = Array.from(document.querySelectorAll('#pdf-pages ' + selTab));
      const info = tabulky.map(t => {
        const s = t.closest('.a4');
        return {
          strana: stranky.indexOf(s) + 1,
          thead: !!t.tHead,
          sirky: t.tHead ? Array.from(t.tHead.rows[0].cells).map(c => Math.round(c.getBoundingClientRect().width * 10) / 10) : [],
          tabSirka: Math.round(t.getBoundingClientRect().width * 10) / 10,
          radky: Array.from(t.tBodies).reduce((a, tb) => a.concat(Array.from(tb.rows).map(r => r.cells[1] ? r.cells[1].textContent.trim() : r.textContent.trim())), [])
        };
      });
      const preteka = stranky.filter(s => s.scrollHeight > s.clientHeight + 2).map(s => stranky.indexOf(s) + 1);
      return { pocet: stranky.length, hole, info, preteka };
    }, selTab);
  }
  async function mereniStrany() {
    return p.evaluate(() => {
      let list = null; const puvodni = window.renderPagesToPDF;
      window.renderPagesToPDF = (l) => { list = l; return Promise.resolve(); };
      try { stahnoutMereniPDF(); } finally { window.renderPagesToPDF = puvodni; }
      const stranky = Array.from(document.querySelectorAll('#pdf-pages .a4'));
      return (list || []).map(s => stranky.indexOf(s) + 1);
    });
  }
  function kontroly(nazev, r, ocek, mereni) {
    check(nazev + ': žádné holé <tr>/<thead> mimo tabulku', r.hole.length === 0, r.hole.join(', '));
    check(nazev + ': tabulka se rozdělila na víc stran', r.info.length >= 2, r.info.length + ' tabulek');
    check(nazev + ': každý díl má záhlaví a aspoň jeden řádek', r.info.every(t => t.thead && t.radky.length >= 1));
    const vse = [].concat(...r.info.map(t => t.radky));
    check(nazev + ': všechny řádky právě jednou a v pořadí', JSON.stringify(vse) === JSON.stringify(ocek), vse.length + ' z ' + ocek.length);
    const s0 = JSON.stringify(r.info[0] && r.info[0].sirky);
    check(nazev + ': šířky sloupců záhlaví shodné na všech dílech', r.info.every(t => JSON.stringify(t.sirky) === s0 && t.tabSirka === r.info[0].tabSirka), r.info.map(t => t.sirky.join('/')).join(' | '));
    check(nazev + ': žádná stránka nepřetéká', r.preteka.length === 0, r.preteka.join(','));
    if (mereni) {
      const chybi = r.info.map(t => t.strana).filter(s => mereni.indexOf(s) < 0);
      check(nazev + ': Uložit měření PDF obsahuje všechny strany tabulky', chybi.length === 0, 'strany měření ' + mereni.join(',') + (chybi.length ? '; chybí ' + chybi.join(',') : ''));
    }
  }

  // ===== LPS =====
  for (const N of [47, 120]) {
    await p.evaluate((N) => {
      novaZprava('lps');
      const D = getData();
      D.ev_cislo = 'RE-26-' + (9700 + N); D.misto = 'Hala Vzorová ' + N;
      D.lps = D.lps || {};
      D.lps.mereni = Array.from({ length: N }, (_, i) => ({ cislo: String(i + 1), svorka: 'ZS' + (i + 1), rZem: (3 + i % 7) + ',1', rZemnic: (2 + i % 5) + ',4', rPrechod: '0,0' + (1 + i % 9) }));
      nacistData(D);
    }, N);
    await p.evaluate(() => generujPDF()); await p.waitForTimeout(2500);
    const r = await rozbor('.pdf-lps-mereni-tab');
    const ocek = Array.from({ length: N }, (_, i) => 'ZS' + (i + 1));
    kontroly('LPS ' + N + ' svodů', r, ocek, await mereniStrany());
    if (N === 47) await p.screenshot({ path: __dirname + '/_beh/tabulka-zlom-lps47.png', fullPage: true });
  }

  // ===== Stroj se 120 měřeními =====
  await p.evaluate(() => {
    novaZprava('stroje');
    const D = getData();
    D.ev_cislo = 'RS-26-9701';
    const st = D.stroje.seznam[0];
    st.nazev = 'Lis Vzorový';
    st.mereni = Array.from({ length: 120 }, (_, i) => ({ rowtype: 'stroj-polozka', text: 'Měření č. ' + (i + 1), hodnota: String(i + 1), jednotka: 'Ω' }));
    st.kontroly = [];
    nacistData(D);
  });
  await p.evaluate(() => generujPDF()); await p.waitForTimeout(2500);
  {
    const vsechny = await rozbor('table');
    // jen tabulky měření stroje (sloupec Hodnota)
    vsechny.info = vsechny.info.filter(t => t.radky.length && /^\d+$/.test(t.radky[0]));
    const ocek = Array.from({ length: 120 }, (_, i) => String(i + 1));
    kontroly('Stroj 120 měření', vsechny, ocek, await mereniStrany());
  }

  // ===== Spotřebiče (vlastní stránkování) — jen kontrola, že se nerozpadá =====
  await p.evaluate(() => {
    novaZprava('spotrebice');
    const D = getData();
    D.ev_cislo = 'RSP-26-9701';
    D.spotrebice = { lhuta: '24', seznam: Array.from({ length: 120 }, (_, i) => ({ id: String(i + 1), nazev: 'Spotřebič ' + (i + 1) })) };
    nacistData(D);
  });
  await p.evaluate(() => spotrebiceNahled()); await p.waitForTimeout(3000);
  const sp = await p.evaluate(() => {
    const st = Array.from(document.querySelectorAll('#spotrebice-pdf-pages .a4'));
    const tabs = Array.from(document.querySelectorAll('#spotrebice-pdf-pages table.spotr-tab'));
    const hole = st.filter(s => s.querySelector('.a4-content > tr, .a4-content > thead')).length;
    return { stran: st.length, tabs: tabs.length, sHead: tabs.filter(t => t.tHead).length, hole };
  });
  check('Spotřebiče 120: každá strana má tabulku se záhlavím, nic holého', sp.tabs >= 2 && sp.sHead === sp.tabs && sp.hole === 0, JSON.stringify(sp));

  check('bez chyb v konzoli', err.length === 0, err.join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
