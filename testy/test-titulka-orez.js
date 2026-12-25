// v9.160 — titulní strana se v náhledu a v „Uložit zprávu PDF" uřízla
// pod podpisovými okénky. Titulku zmenšovaly DVĚ funkce po sobě
// (vejdiNaStranku a titulkaVejit) a druhé zmenšení zmenšilo i oblast,
// která ořezává. Teď zmenšuje jen titulkaVejit, jedním měřítkem.
//
// Kontroluje: podpisová okénka a oba popisky celé nad patičkou v náhledu
// (LPS s dlouhou titulkou, elektro se všemi normami) a VIDITELNĚ v PDF
// z „Uložit zprávu PDF" (popisky se v testu obarví čistě červeně a hledají
// se v rastru první strany). V náhledu musí okénka i popisky ležet uvnitř
// každého ořezávajícího předka (overflow ≠ visible, po transformacích) a nad
// patičkou. Krátká titulka se nezmenšuje.
// Vymyšlená data. Port: NOVA_PORT (výchozí 8901).
const { chromium } = require('./pw');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const PORT = process.env.NOVA_PORT || '8901';
const BEH = path.join(__dirname, '_beh', 'titulka-orez');
fs.mkdirSync(BEH, { recursive: true });
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));

(async () => {
  const br = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await br.newContext({ viewport: { width: 1400, height: 1200 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()),
    contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => {
    navigator.serviceWorker.register = () => new Promise(() => {});
  });
  const p = await ctx.newPage();
  const chyby = []; p.on('pageerror', e => chyby.push(e.message));
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1400);

  const zprava = (typ, plno) => p.evaluate(async (o) => {
    localStorage.clear(); archiv.length = 0; STORE.archiv = archiv;
    STORE.technik = { jmeno: 'Jan Novák', ulice: 'Zkušební 1', psc: '600 00',
      mesto: 'Nedakonice', osvedceni: '6960/26/R-EZ-E2A' };
    aktTyp = o.typ; aktPodtyp = (o.typ === 'elektro') ? 'dum' : o.typ;
    novaZprava(o.typ);
    await new Promise(r => setTimeout(r, 900));
    const v = (id, x) => { const el = document.getElementById(id); if (el) { el.value = x;
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } };
    v('f_misto', 'Sklad B – hala 2, areál Vzorová 15');
    v('f_zahajeni', '2026-12-10'); v('f_ukonceni', '2026-12-10');
    v('f_predano_datum', '2026-12-10'); v('f_ev_cislo', 'RE-26-0101');
    if (o.plno) {
      v('f_provozovatel', 'Vzorová firma s.r.o.\nPrůmyslová 123, 686 01 Uherské Hradiště\nIČ: 12345678');
      v('f_pritomen2', 'Petr Zkušební, vedoucí údržby');
      v('f_prebira', 'Petr Zkušební');
      document.querySelectorAll('#normy-obsah input[type=checkbox]').forEach(c => { c.checked = true;
        c.dispatchEvent(new Event('change', { bubbles: true })); });
    }
    if (o.typ === 'lps' && o.plno) {
      v('lps_trida', 'III'); v('lps_zemina', 'jíl'); v('lps_stav_zeminy', 'vlhká');
      ['vedeni', 'mrizova', 'tyce', 'nahodne'].forEach(k => {
        const c = document.getElementById('lpsj_' + k); if (c) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } });
      await new Promise(r => setTimeout(r, 200));
      v('lpsj_mrizova_oko', '15'); v('lpsj_tyce_ks', '12'); v('lpsj_tyce_vyskaOd', '0,5'); v('lpsj_tyce_vyskaDo', '1,5');
      v('lpsj_nahodne_text', 'plechová střecha, oplechování atiky, ocelové žebříky');
      v('lps_jim_mat', 'AlMgSi ⌀8 mm'); v('lps_svody_pocet', '6');
      ['tycovy', 'pasovy', 'zakladovy'].forEach(k => {
        const c = document.getElementById('lpsz_' + k); if (c) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } });
      await new Promise(r => setTimeout(r, 200));
      v('lpsz_tycovy_ks', '6'); v('lpsz_tycovy_delka', '2'); v('lpsz_pasovy_delka', '120');
    }
    if (o.plno > 1) {
      const z = document.getElementById('f_posudek_vlastni');
      if (z) z.value = ('Provedenou prohlídkou, měřením a zkouškami bylo zjištěno, že zařízení je schopno provozu. ').repeat(o.plno);
    }
    generujPDF();
    await new Promise(r => setTimeout(r, 2600));
  }, { typ, plno });

  const zmer = () => p.evaluate(() => {
    const str = document.querySelector('#pdf-pages .a4-titulni');
    const pat = str.querySelector('.a4-footer').getBoundingClientRect();
    const obsah = str.querySelector('.a4-content');
    const oR = obsah.getBoundingClientRect();
    const boxy = [...str.querySelectorAll('.podp-inner')];
    const lbl = [...str.querySelectorAll('.podp-lbl')];
    const sc = [...str.querySelectorAll('[style*="scale("]')].map(e => e.style.transform);
    // co je vidět = průnik s oblastí obsahu (overflow:hidden ořezává právě tady)
    // Prvek je celý vidět, když leží uvnitř KAŽDÉHO předka, který ořezává
    // (overflow jiné než visible) — po transformacích, tedy getBoundingClientRect
    // prvku proti getBoundingClientRect předka — a zároveň nad horní hranou patičky.
    const orez = [];
    const vidim = el => {
      const r = el.getBoundingClientRect();
      if (!(r.height > 0) || r.bottom > pat.top + 0.5) { orez.push('patička: ' + (el.className) + ' ' + r.bottom.toFixed(1) + ' > ' + pat.top.toFixed(1)); return false; }
      for (let a = el.parentElement; a && a !== str.parentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflow === 'visible' && cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const q = a.getBoundingClientRect();
        if (r.top < q.top - 0.5 || r.bottom > q.bottom + 0.5 || r.left < q.left - 0.5 || r.right > q.right + 0.5) {
          orez.push(el.className + ' ' + r.bottom.toFixed(1) + ' mimo ' + (a.className || a.tagName) + ' ' + q.bottom.toFixed(1));
          return false;
        }
      }
      return true;
    };
    return {
      pocet: boxy.length, popisky: lbl.map(l => l.textContent.trim()),
      boxyVidet: boxy.map(vidim).every(Boolean), popiskyVidet: lbl.map(vidim).every(Boolean), orez,
      nejnizsi: Math.max(...boxy.map(b => b.getBoundingClientRect().bottom)),
      obsahDole: oR.bottom, patTop: pat.top,
      vyskaStrany: str.getBoundingClientRect().height,
      a4: str.getBoundingClientRect().width * 297 / 210,
      meritka: sc
    };
  });

  // 150 dpi: při 60 dpi některé verze pdftoppm tenkou modrou čáru nevykreslí. Prahy jsou přepočtené z 60 dpi —
  // délka čáry × 2,5 (20 → 50), plocha písma × 6,25 (15 → 94).
  // Popisky čistě červeně → v rastru PDF se dají najít.
  const pdfPopisky = async (nazev) => {
    await p.evaluate(() => document.querySelectorAll('#pdf-pages .a4-titulni .podp-lbl')
      .forEach(l => { l.style.color = '#ff0000'; l.style.fontWeight = 'bold'; }) ||
      document.querySelectorAll('#pdf-pages .a4-titulni .podp-inner')
      .forEach(b => { b.style.borderBottom = '2px solid #0000ff'; }));
    // Tatáž cesta jako „📄 Uložit zprávu PDF" (stahnoutPDF → renderPagesToPDF),
    // jen se soubor vrátí sem místo stažení. Stačí titulní strana.
    const b64pdf = await p.evaluate(async () => {
      const blob = await renderPagesToPDF([document.querySelector('#pdf-pages .a4-titulni')], 'x.pdf', { vratitBlob: true });
      if (!blob) return null;
      const a = new Uint8Array(await blob.arrayBuffer()); let s = '';
      for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192));
      return btoa(s);
    });
    const soubor = path.join(BEH, nazev + '.pdf');
    fs.writeFileSync(soubor, Buffer.from(b64pdf || '', 'base64'));
    execFileSync('pdftoppm', ['-f', '1', '-l', '1', '-r', '150', '-png', soubor, path.join(BEH, nazev)]);
    const png = fs.readdirSync(BEH).filter(f => f.startsWith(nazev) && f.endsWith('.png'))[0];
    const b64 = fs.readFileSync(path.join(BEH, png)).toString('base64');
    return p.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      // popisky = červené, spodní hrana okének = modrá; okénko je celé,
      // když pod posledním červeným bodem leží modrá čára (v každé půlce)
      const pul = (x0, x1) => {
        let red = 0, redY = -1, blueY = -1;
        for (let y = 0; y < c.height; y++) {
          let b = 0;
          for (let x = x0; x < x1; x++) {
            const i = (y * c.width + x) * 4;
            if (d[i] > 190 && d[i + 1] < 90 && d[i + 2] < 90) { red++; redY = y; }
            if (d[i + 2] > 190 && d[i] < 90 && d[i + 1] < 90) b++;
          }
          if (b > 50) blueY = y;
        }
        return { red, redY, blueY };
      };
      return { vlevo: pul(0, c.width / 2 | 0), vpravo: pul(c.width / 2 | 0, c.width) };
    }, b64);
  };

  const celeVPdf = r => [r.vlevo, r.vpravo].every(h => h.red > 94 && h.blueY > h.redY);

  // ══ 1. Krátká titulka — beze změny ═══════════════════════════════
  await zprava('elektro', 0);
  const a = await zmer();
  check('krátká titulka se nezmenšuje', a.meritka.length === 0, a.meritka.join(','));
  check('krátká titulka: okénka i popisky vidět', a.pocet === 2 && a.boxyVidet && a.popiskyVidet);

  // ══ 2. LPS s dlouhou titulkou ═══════════════════════════════════
  await zprava('lps', 5);
  const b = await zmer();
  check('LPS: titulka se zmenšila JEDNÍM měřítkem', b.meritka.length === 1, b.meritka.join(' + '));
  check('LPS: podpisová okénka celá nad patičkou (náhled)', b.pocet === 2 && b.boxyVidet,
    'spodek okének ' + b.nejnizsi.toFixed(1) + ', konec obsahu ' + b.obsahDole.toFixed(1) + ', patička ' + b.patTop.toFixed(1));
  check('LPS: oba popisky celé vidět (náhled)', b.popiskyVidet, b.popisky.join(' | ') + (b.orez.length ? ' — ' + b.orez.join('; ') : ''));
  check('LPS: strana zůstala A4', Math.abs(b.vyskaStrany - b.a4) < 2, b.vyskaStrany.toFixed(1) + ' vs ' + b.a4.toFixed(1));
  const bp = await pdfPopisky('lps');
  check('LPS: oba popisky i spodek okének v PDF z „Uložit zprávu PDF"', celeVPdf(bp), JSON.stringify(bp));

  // ══ 3. Elektro se všemi normami a dlouhým posudkem ══════════════
  await zprava('elektro', 4);
  const c = await zmer();
  check('elektro: zmenšilo se jedním měřítkem', c.meritka.length === 1, c.meritka.join(' + '));
  check('elektro: okénka i popisky celé nad patičkou (náhled)', c.pocet === 2 && c.boxyVidet && c.popiskyVidet,
    'spodek ' + c.nejnizsi.toFixed(1) + ', konec obsahu ' + c.obsahDole.toFixed(1) + (c.orez.length ? ' — ' + c.orez.join('; ') : ''));
  const cp = await pdfPopisky('elektro');
  check('elektro: oba popisky i spodek okének v PDF', celeVPdf(cp), JSON.stringify(cp));

  // ══ 4. pojistka testu: uměle uříznuté okénko musí kontrola PDF poznat ══
  await p.evaluate(() => { const str = document.querySelector('#pdf-pages .a4-titulni'), o = str.querySelector('.a4-content'), b = str.querySelector('.podp-inner').getBoundingClientRect();
    const z = document.createElement('div'); z.style.cssText = 'position:absolute;left:0;right:0;bottom:0;background:#fff;z-index:9;height:' + (str.getBoundingClientRect().bottom - b.bottom + 6) + 'px'; str.style.position = 'relative'; str.appendChild(z); });
  const u = await pdfPopisky('uriznute');
  check('pojistka: okénko bez spodní hrany kontrola PDF pozná', !celeVPdf(u), JSON.stringify(u));

  check('bez chyb stránky', chyby.length === 0, chyby.join(' | '));
  await br.close();
  console.log(res.join('\n'));
  const ok = res.every(x => x[0] === '✅');
  console.log(ok ? '\nVŠE OK (' + res.length + ')' : '\nSELHALO');
  process.exit(ok ? 0 : 1);
})();
