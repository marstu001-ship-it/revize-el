// Barvy v tabulce měření (v9.155): Riso, Rpe (mez v Nastavení), vybavovací
// proud a časy chrániče, Ut. Jen formulář — data a PDF se nemění.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(800);
  await p.evaluate(() => { novaZprava('elektro'); [...document.querySelectorAll('.tab-btn')].find(x => /Měření/.test(x.textContent) && x.offsetParent).click(); });
  // Rozvaděč: obvod, chránič typu A s podřádkem, chránič AC, RCBO B/A, chránič B
  await p.evaluate(() => {
    rozvadeceObnovit([{ uid: 'r1', nazev: 'RT', umisteni: '', privod: '', faze: [], auto_cislovani: false, mereni: [
      { rowtype: 'obvod', rcdGroup: '', napaji: [], napajiNazev: [], c: 'FA1', n: 'a', typ: '', ch: 'B', a: '1x16A', idn: '', isc: '', zsm: '', riso: '0,8', rpe: '0,6', faze: '', vyp: '', cas: '', t5idn: '', ut: '', kabel: '' },
      { rowtype: 'obvod', rcdGroup: '', napaji: [], napajiNazev: [], c: 'FA2', n: 'b', typ: '', ch: 'B', a: '1x16A', idn: '', isc: '', zsm: '', riso: '>999', rpe: '0,2', faze: '', vyp: '', cas: '', t5idn: '', ut: '', kabel: '' },
      { rowtype: 'rcd-header', rcdGroup: 'g1', napaji: [], napajiNazev: [], c: 'FI1', n: 'A', typ: '', ch: 'A', a: '2x40A', idn: '0,03', isc: '', zsm: '', riso: '', rpe: '', faze: 'A+', vyp: '28', cas: '310', t5idn: '45', ut: '60', kabel: '' },
      { rowtype: 'rcd-mereni', rcdGroup: 'g1', c: '', n: '', typ: '', ch: '', a: '', idn: '', zsm: '', riso: '', faze: 'A-', vyp: '37,5', cas: '20', t5idn: '9', ut: '', kabel: '' },
      { rowtype: 'rcd-header', rcdGroup: 'g2', napaji: [], napajiNazev: [], c: 'FI2', n: 'AC', typ: '', ch: 'AC', a: '2x25A', idn: '0,03', isc: '', zsm: '', riso: '', rpe: '', faze: 'AC+', vyp: '37,5', cas: '', t5idn: '', ut: '10', kabel: '' },
      { rowtype: 'rcd-mereni', rcdGroup: 'g2', c: '', n: '', typ: '', ch: '', a: '', idn: '', zsm: '', riso: '', faze: 'AC-', vyp: '14', cas: '', t5idn: '', ut: '', kabel: '' },
      { rowtype: 'rcd-header', rcdGroup: 'g3', napaji: [], napajiNazev: [], c: 'FA3', n: 'RCBO', typ: '', ch: 'B/A', a: '2x16A', idn: '0,03', isc: '', zsm: '', riso: '', rpe: '', faze: 'A+', vyp: '10', cas: '', t5idn: '', ut: '', kabel: '' },
      { rowtype: 'rcd-mereni', rcdGroup: 'g3', c: '', n: '', typ: '', ch: '', a: '', idn: '', zsm: '', riso: '', faze: 'A-', vyp: 'x', cas: '', t5idn: '', ut: '', kabel: '' },
      { rowtype: 'rcd-header', rcdGroup: 'g4', napaji: [], napajiNazev: [], c: 'FI4', n: 'B', typ: '', ch: 'B', a: '4x40A', idn: '0,03', isc: '', zsm: '', riso: '', rpe: '', faze: 'B+', vyp: '50', cas: '', t5idn: '', ut: '', kabel: '' }
    ] }], {});
    zsLimPrepocet();
  });
  const stav = (c, sl, i) => p.evaluate(([c, sl, i]) => {
    const rows = [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')];
    let tr = rows.find(r => r.querySelector('input') && r.querySelector('input').value === c);
    for (let k = 0; k < (i || 0); k++) tr = tr.nextElementSibling;
    const td = zsLimBunka(tr, sl);
    return td.classList.contains('mz-ok') ? 'ok' : td.classList.contains('mz-chyba') ? 'chyba' : '-';
  }, [c, sl, i]);
  const pred = await p.evaluate(() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); });
  check('Riso 0,8 červeně, >999 zeleně (mez 1 MΩ)', await stav('FA1', 8) === 'chyba' && await stav('FA2', 8) === 'ok');
  check('Rpe bez meze v Nastavení se nebarví', await stav('FA1', 9) === '-' && await stav('FA2', 9) === '-');
  check('typ A: A+ 28 a A− 37,5 mA zeleně (0,35–1,4 × IΔn)', await stav('FI1', 11) === 'ok' && await stav('FI1', 11, 1) === 'ok');
  check('typ AC: 37,5 mA červeně, 14 mA červeně (0,5–1 × IΔn)', await stav('FI2', 11) === 'chyba' && await stav('FI2', 11, 1) === 'chyba');
  check('RCBO B/A: 10 mA pod 0,35 × IΔn červeně, nečitelné bez barvy', await stav('FA3', 11) === 'chyba' && await stav('FA3', 11, 1) === '-');
  check('typ B se nebarví', await stav('FI4', 11) === '-');
  check('čas při IΔn 310 ms červeně, 20 ms zeleně', await stav('FI1', 12) === 'chyba' && await stav('FI1', 12, 1) === 'ok');
  check('čas při 5×IΔn 45 ms červeně, 9 ms zeleně', await stav('FI1', 13) === 'chyba' && await stav('FI1', 13, 1) === 'ok');
  check('Ut 60 V červeně, 10 V zeleně (mez 50 V)', await stav('FI1', 14) === 'chyba' && await stav('FI2', 14) === 'ok');
  check('bublina říká mez', await p.evaluate(() => { const tr = [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')].find(r => r.querySelector('input').value === 'FA1'); return zsLimBunka(tr, 8).title; }) === 'Nevyhovuje: Riso nejméně 1 MΩ');
  // Nastavení
  await p.evaluate(() => showScreen('nastaveni')); await p.waitForTimeout(200);
  await p.fill('#rt_mez_rpe', '0,5'); await p.dispatchEvent('#rt_mez_rpe', 'change');
  await p.fill('#rt_mez_ut', '25'); await p.dispatchEvent('#rt_mez_ut', 'change');
  await p.fill('#rt_mez_riso', '1'); await p.dispatchEvent('#rt_mez_riso', 'change');
  check('Nastavení ukládá jen změněné meze', await p.evaluate(() => JSON.stringify(STORE.technik.mez)) === '{"rpe":"0,5","ut":"25"}');
  check('Rpe 0,6 červeně, 0,2 zeleně podle meze 0,5 Ω', await stav('FA1', 9) === 'chyba' && await stav('FA2', 9) === 'ok');
  check('Ut 10 V zeleně i při 25 V, 60 V červeně', await stav('FI2', 14) === 'ok' && await stav('FI1', 14) === 'chyba');
  await p.fill('#rt_mez_rpe', ''); await p.dispatchEvent('#rt_mez_rpe', 'change');
  await p.fill('#rt_mez_ut', ''); await p.dispatchEvent('#rt_mez_ut', 'change');
  check('vymazání vrátí výchozí (klíč mez zmizí)', await p.evaluate(() => STORE.technik.mez === undefined) && await stav('FA1', 9) === '-');
  // Psaní přebarví
  await p.evaluate(() => { const tr = [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')].find(r => r.querySelector('input').value === 'FA1'); const i = zsLimBunka(tr, 8).querySelector('input'); i.value = '5'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(150);
  check('psaní hodnotu přebarví', await stav('FA1', 8) === 'ok');
  await p.evaluate(() => { const tr = [...document.querySelectorAll('#rozvadece-container .meas-table tbody tr')].find(r => r.querySelector('input').value === 'FA1'); const i = zsLimBunka(tr, 8).querySelector('input'); i.value = '0,8'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(150);
  check('barvy do dat nejdou (getData beze změny)', await p.evaluate(() => { const d = getData(); delete d.timestamp; return JSON.stringify(d); }) === pred);
  check('bez chyb v konzoli', !err.length, err.join(' | '));
  console.log(res.join('\n'));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
