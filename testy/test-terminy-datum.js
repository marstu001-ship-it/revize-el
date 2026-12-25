// Termíny revizí a „dnešek" v místním čase (v9.173, prefix dtm). Datum + lhůta proti nezávislému kalendářnímu
// výpočtu pro každý den let 2026 a 2028 v pásmu Europe/Prague i UTC, 0:30 místního času v zimě i v létě, dopočet
// ve formuláři (spotřebiče, Výpočet termínu) a uložený termín, který se otevřením nesmí přepsat. Vymyšlená data.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (!ok && d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
// Nezávislý výpočet: přičítá po jednom měsíci v tabulce délek, žádný objekt Date.
const dny = (r, m) => m === 2 ? ((r % 4 === 0 && r % 100 !== 0) || r % 400 === 0 ? 29 : 28) : [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const plus = (iso, n) => { let [r, m, d] = iso.split('-').map(Number); for (let i = 0; i < n; i++) if (++m > 12) { m = 1; r++; } const p = dny(r, m); return r + '-' + String(m).padStart(2, '0') + '-' + String(d > p ? p : d).padStart(2, '0'); };

(async () => {
  const br = await chromium.launch();
  const otevri = async (port, tz, cas) => {
    const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, timezoneId: tz });
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); p.__err = []; p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    if (cas) await p.clock.setFixedTime(new Date(cas));
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(1000); return p;
  };
  const vstup = []; for (const r of [2026, 2028]) for (let m = 1; m <= 12; m++) for (let d = 1; d <= dny(r, m); d++) vstup.push(r + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'));
  const MES = [3, 6, 12, 24, 48, 96], ROKY = [0.5, 1, 2, 3, 4, 5];
  check('vzorek: každý den let 2026 a 2028', vstup.length === 731);
  for (const tz of ['Europe/Prague', 'UTC']) {
    const p = await otevri(PORT, tz);
    const o = await p.evaluate(([V, M, R]) => V.map(d => M.map(m => dtmPlus(d, m)).concat(R.map(r => revizeTerminZ(d, r)))), [vstup, MES, ROKY]);
    let zle = []; vstup.forEach((d, i) => MES.concat(ROKY.map(r => r * 12)).forEach((m, j) => { if (o[i][j] !== plus(d, m)) zle.push(d + '+' + m + '=' + o[i][j]); }));
    check(tz + ': ' + vstup.length * 12 + ' termínů odpovídá kalendáři', !zle.length, zle.slice(0, 5).join(', '));
    // skutečný formulář: spotřebiče a okno Výpočet termínu
    const f = await p.evaluate(async () => {
      const o = {}, T = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      aktTyp = 'spotrebice'; novaZprava('spotrebice'); showScreen('form');
      const S = (d, l) => { document.getElementById('f_pristi').value = ''; T('f_zahajeni', d); T('f_sp_lhuta', l); return document.getElementById('f_pristi').value; };
      o.sp = [S('2025-11-13', '6'), S('2026-08-31', '6'), S('2026-01-15', '3'), S('2028-02-29', '12')];
      T('f_pristi', '2030-01-01'); T('f_zahajeni', '2026-03-01'); o.rucne = document.getElementById('f_pristi').value;
      aktTyp = 'elektro'; aktPodtyp = 'dum'; novaZprava('elektro'); showScreen('form');
      const R = (d, l) => { document.getElementById('f_zahajeni').value = d; openModalRevize(); T('m_typ_obj', l); const t = document.getElementById('m_vysledek').textContent; potvrditRevize(); return [document.getElementById('f_pristi').value, document.getElementById('f_lhuta').value.split(' (')[0], t]; };
      o.re = [R('2025-11-13', '0.5'), R('2026-08-31', '0.5'), R('2028-02-29', '1'), R('2026-05-04', '4')]; return o;
    });
    check(tz + ': spotřebiče 13. 11. 2025 + 6 měsíců = 13. 5. 2026, 31. 8. + 6 = 28. 2.', f.sp.join() === '2026-05-13,2027-02-28,2026-04-15,2029-02-28', f.sp.join());
    check(tz + ': ručně zapsaný termín se změnou data revize nepřepíše', f.rucne === '2030-01-01', f.rucne);
    check(tz + ': okno Výpočet termínu – pole, text lhůty i výsledek souhlasí', f.re.map(x => x[0]).join() === '2026-05-13,2027-02-28,2029-02-28,2030-05-04' && f.re[0][1] === '6 měsíců — do 05/2026' && /13\. ?5\. ?2026/.test(f.re[0][2].replace(/\u00a0/g, ' ')), JSON.stringify(f.re));
    check(tz + ': bez chyb na stránce', !p.__err.length, p.__err.join(' | ')); await p.context().close();
  }

  // 0:30 místního času: v UTC je ještě předchozí den
  for (const [obd, cas, den, vcera] of [['zima', '2026-01-14T23:30:00Z', '2026-01-15', '2026-01-14T18:00:00.000Z'], ['léto', '2026-07-14T22:30:00Z', '2026-07-15', '2026-07-14T18:00:00.000Z']]) {
    const p = await otevri(PORT, 'Europe/Prague', cas);
    const o = await p.evaluate(async vcera => {
      const o = { dnes: dtmDnes() }; aktPodtyp = 'dum'; aktTyp = 'elektro'; novaZprava('elektro'); o.zahajeni = document.getElementById('f_zahajeni').value;
      await dokNovy('rozv'); o.rozv = DOK_TYPY.rozv.cist(dokForm()).datum; o.zal = zalohaFilename(); o.konci = zpravaKonci({ data: { pristi: dtmDnes().slice(0, 8) + '14' } });
      o.raz = [dtmZRazitka(vcera), dtmZRazitka(new Date().toISOString()), dtmZRazitka('2026-03-01'), dtmZRazitka('')];
      STORE.last_backup_at = vcera; o.st = getZalohaStatus().text.split(' · ')[0]; o.jm = typeof hromadnyNazevSouboru === 'function' ? hromadnyNazevSouboru() : ''; return o;
    }, vcera);
    check(obd + ' 0:30: předvyplněné datum zprávy, rozvaděče a názvy souborů jsou dnešní', [o.dnes, o.zahajeni, o.rozv].every(x => x === den) && o.zal.includes(den + '_00-30') && o.jm.includes(den), JSON.stringify(o));
    check(obd + ' 0:30: termín ze včerejška je po termínu, záloha z večera „včera", razítko dá místní den', o.konci && o.konci.proslo && o.st === 'Záloha včera' && o.raz.join() === vcera.slice(0, 10) + ',' + den + ',2026-03-01,', JSON.stringify(o)); await p.context().close();
  }

  // zpráva o spotřebičích uložená předchozí verzí: její (o den kratší) termín zůstane, ani dřív otevřená zpráva ho nezmění
  const s = await otevri(STARA, 'Europe/Prague'), n = await otevri(PORT, 'Europe/Prague');
  const zpr = await s.evaluate(async () => { aktTyp = 'spotrebice'; novaZprava('spotrebice'); showScreen('form'); const T = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    T('f_ev_cislo', 'RSP-26-0901'); T('f_misto', 'Vzorová dílna'); T('f_zahajeni', '2025-11-13'); T('f_sp_lhuta', '6'); saveToArchiv(); return JSON.parse(JSON.stringify(archiv[0])); });
  zpr.data.pristi = '2026-05-12';   // tak ho zapsala v9.172 a starší; v9.173 už počítá 13. 5.
  const o = await n.evaluate(async z => { archiv.unshift(z); STORE.archiv = archiv; await saveStore(); const pred = JSON.stringify(archiv[0].data);
    aktTyp = 'spotrebice'; novaZprava('spotrebice'); const e = document.getElementById('f_pristi'); e.value = '2026-05-12'; e.dataset.spocitano = '2026-05-12';   // zbytek po jiné zprávě
    const i = archiv.findIndex(x => x.uid === z.uid); otevritZpravu(i); await new Promise(r => setTimeout(r, 500)); const o = { p: document.getElementById('f_pristi').value }; showScreen('home'); o.d = JSON.stringify(archiv[i].data) === pred; return o; }, zpr);
  check('uložený termín 12. 5. 2026 z předchozí verze zůstane po otevření beze změny, data bajtově stejná', zpr.data.pristi === '2026-05-12' && o.p === '2026-05-12' && o.d, JSON.stringify([zpr.data.pristi, o]));
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  check('datum se nikde nebere z toISOString()', !/toISOString\(\)\s*\.\s*(slice|split|substr)/.test(src));
  const fn = [...src.matchAll(/^(?:async )?function (\w+)\(/gm)].map(m => m[1]).filter(f => /^(dtm|ovyd)/.test(f)); check('předpony dtm a ovyd: každá funkce jen jednou', fn.length > 10 && new Set(fn).size === fn.length, fn.join());
  console.log(res.join('\n')); await br.close(); process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n') + '\n❌ SELHALO ' + e.message); process.exit(1); });
