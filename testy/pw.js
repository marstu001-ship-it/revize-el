// Najde Playwright — cesta se mezi prostředími Claude Code liší
// (/opt/node-tools, /opt/node22/…). Testy ho berou přes require('./pw').
const kandidati = [
  '/opt/node-tools/node_modules/playwright-core',
  '/opt/node22/lib/node_modules/playwright/node_modules/playwright-core',
  'playwright-core', 'playwright',
];
let pw = null;
for (const k of kandidati) { try { pw = require(k); break; } catch (e) { /* další */ } }
if (!pw) throw new Error('Playwright nenalezen — doplňte cestu do testy/pw.js');
module.exports = pw;
// Testy mají místy napevno executablePath z jiného prostředí (chromium-1194);
// když tam prohlížeč není, spustí se ten, který k Playwrightu patří.
if (pw.chromium && !pw.chromium.__cestaOpravena) {
  const fs = require('fs'), puv = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = (o) => {
    if (o && o.executablePath && !fs.existsSync(o.executablePath)) { o = Object.assign({}, o); delete o.executablePath; }
    return puv(o);
  };
  pw.chromium.__cestaOpravena = true;
}
// Okna „Program je prázdný" a „Obnovit i knihovnu výrobců" (v9.159) by se jinak
// ukázala v každém testu, který začíná s prázdným úložištěm. Každá stránka proto
// dostane příznak `revize_el_test_bez_oken` v localStorage. Test, který okna
// zkouší, nastaví před require('./pw') proměnnou OKNA_OBNOVY=1 a příznak nedostane.
if (pw.chromium && !pw.chromium.__bezOken) {
  const PRIZNAK = () => { try { localStorage.setItem('revize_el_test_bez_oken', '1'); } catch (e) {} };
  const puvLaunch = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = async (o) => {
    const br = await puvLaunch(o);
    if (process.env.OKNA_OBNOVY) return br;
    const nc = br.newContext.bind(br), np = br.newPage.bind(br);
    br.newContext = async (...a) => { const c = await nc(...a); await c.addInitScript(PRIZNAK); return c; };
    br.newPage = async (...a) => { const p = await np(...a); await p.addInitScript(PRIZNAK); return p; };
    return br;
  };
  pw.chromium.__bezOken = true;
}
