// Výběr přístroje se nesmí zrušit při práci s polem ve vlastnostech (oprava v9.166).
// Hlášení: v panelu vybraného přístroje (např. Pi u -FA9) označí technik hodnotu
// tažením myší, aby ji přepsal — uvolnění myši mimo pole (nad mřížkou editoru nebo
// čelním pohledem) bral program jako klik do prázdna a zrušil výběr i s panelem.
// Zkouší se skutečnou myší: tah z pole doleva / dolů přes čelní pohled, dvojklik,
// trojklik a psaní — u jističe, řadové svorky, prvku mimo rozvaděč a zásuvky na
// čele zásuvkové skříně. A že obyčejný klik do prázdna výběr dál ruší.
// Na v9.165 selže (PORT=8902 při STARA=HEAD před opravou).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  await p.evaluate(async (src) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + src + ')')();
    rozvVlozit('v-x-rad', 2, __rz.rady[2].prvky.length);
    rozvVnejsiPridat(rozvKnihPolozka('v-vn-tl'), { bezVyberu: true });
    __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit();
  }, require('./rozvadec-byt.js').toString());
  await w(300);

  const stav = () => p.evaluate(() => ({ vyber: __rz.vyber, vn: __rz.vyberVn, zas: __rz.vyberZas, panel: document.querySelectorAll('#rz-vlastnosti input[type=text]').length }));
  const tah = async (sel, dx, dy) => {
    const bb = await p.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null);
    if (!bb) return;   // pole zmizelo (výběr se zrušil) — kontrola za tím to ohlásí
    await p.mouse.move(bb.x + bb.width - 3, bb.y + bb.height / 2); await p.mouse.down();
    await p.mouse.move(bb.x + dx, bb.y + bb.height / 2 + dy, { steps: 10 }); await p.mouse.up(); await w(250);
  };
  const vybratPristroj = async (ozn) => {
    const uid = await p.evaluate(o => { let u = null; __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.ozn === o) u = x.uid; })); return u; }, ozn);
    await p.locator('#rz-pohled .rz-svg [data-puid="' + uid + '"]').first().click(); await w(250);
    return uid;
  };

  // ── jistič -FA9 a pole Pi ─────────────────────────────────────────────
  const fa = await vybratPristroj('-FA9');
  const pi = '#rz-vlastnosti input[data-rp2="pi"]';
  await p.locator(pi).fill('1,5'); await w(200);
  check('jistič vybraný, pole Pi v panelu', (await stav()).vyber === fa && await p.locator(pi).count() === 1);
  await tah(pi, -500, 0);
  check('tah z pole Pi doleva přes čelní pohled výběr nezruší', (await stav()).vyber === fa && await p.locator(pi).count() === 1, JSON.stringify(await stav()));
  await tah(pi, -250, 0);
  check('tah z pole Pi kousek doleva (mřížka editoru) výběr nezruší', (await stav()).vyber === fa, JSON.stringify(await stav()));
  await tah(pi, 0, 160);
  check('tah z pole Pi dolů mimo panel výběr nezruší', (await stav()).vyber === fa, JSON.stringify(await stav()));
  if (!(await stav()).vyber) await vybratPristroj('-FA9');   // starší verze: znovu vybrat, ať jdou další kontroly
  await p.locator(pi).dblclick(); await w(200);
  check('dvojklik do pole výběr nezruší', (await stav()).vyber === fa);
  await p.locator(pi).click({ clickCount: 3 }); await w(200);
  check('trojklik do pole výběr nezruší', (await stav()).vyber === fa);
  await p.keyboard.type('2,5'); await w(300);
  const po = await p.evaluate(() => ({ v: __rz.vyber, a: document.activeElement && document.activeElement.dataset.rp2, x: (function () { let r; __rz.rady.forEach(ra => ra.prvky.forEach(x => { if (x.uid === __rz.vyber) r = x.pi; })); return r; })() }));
  check('psaní přepíše hodnotu, přístroj zůstane vybraný a kurzor v poli', po.v === fa && po.a === 'pi' && po.x === '2,5', JSON.stringify(po));
  // název vývodu: tah doprava ven z panelu
  await tah('#rz-vlastnosti input[data-rp2="vyvod"]', -600, 40);
  check('tah z pole Název vývodu výběr nezruší', (await stav()).vyber === fa);

  // ── řadová svorka ─────────────────────────────────────────────────────
  const sv = await vybratPristroj('-X1');
  const svPole = '#rz-vlastnosti input[type=text]';
  check('svorka vybraná', (await stav()).vyber === sv && await p.locator(svPole).count() > 0);
  await tah(svPole, -500, 0);
  check('svorka: tah z pole ve vlastnostech výběr nezruší', (await stav()).vyber === sv, JSON.stringify(await stav()));

  // ── obyčejný klik do prázdna výběr dál ruší ───────────────────────────
  const ram = await p.locator('#rz-svg-ram').boundingBox();
  await p.evaluate(() => { const r = document.getElementById('rz-svg-ram'); r.scrollTop = 0; });
  await p.mouse.click(ram.x + 4, ram.y + 4); await w(250);
  check('klik do prázdna čelního pohledu výběr zruší (beze změny)', (await stav()).vyber === null, JSON.stringify(await stav()));

  // ── prvek mimo rozvaděč ───────────────────────────────────────────────
  const vn = await p.evaluate(() => { const x = __rz.vnejsi[0]; __rz.vyber = null; __rz.vyberVn = x.uid; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); return x.uid; });
  await w(200);
  const vnPole = '#rz-vlastnosti input[type=text]';
  if (await p.locator(vnPole).count()) {
    await tah(vnPole, -500, 0);
    check('prvek mimo rozvaděč: tah z pole výběr nezruší', (await stav()).vn === vn, JSON.stringify(await stav()));
  } else check('prvek mimo rozvaděč má pole v panelu', false);

  // ── zásuvková skříň: zásuvka na čele ─────────────────────────────────
  await p.evaluate(async (src) => { await (eval('(' + src + ')'))(); rozvZalozkaNastavit('navrh'); }, require('./zasuvkova-skrin.js').toString());
  await w(400);
  await p.evaluate(() => { zsVyberNastavit(['z1']); zsPrekreslit(); });
  await w(300);
  const zsPole = '#rz-vlastnosti input[type=text]';
  const zsMa = await p.locator(zsPole).count();
  check('ZS: vybraná zásuvka má pole v panelu', zsMa > 0 && (await stav()).zas === 'z1', JSON.stringify(await stav()));
  if (zsMa) {
    await tah(zsPole, -500, 0);
    check('ZS: tah z pole zásuvky výběr nezruší', (await stav()).zas === 'z1', JSON.stringify(await stav()));
    await p.locator(zsPole).first().dblclick(); await w(200);
    check('ZS: dvojklik do pole výběr nezruší', (await stav()).zas === 'z1');
  }
  // ZS: jistič v DIN liště
  const zfa = await p.evaluate(() => __rz.rady[0].prvky.find(x => x.p.kat === 'FA').uid);
  await p.evaluate(u => rozvVybrat(u, false), zfa); await w(200);
  await tah(pi, -500, 0);
  check('ZS: tah z pole Pi jističe výběr nezruší', (await stav()).vyber === zfa, JSON.stringify(await stav()));

  check('bez chyb v konzoli', !err.length, err.join(' | '));
  res.forEach(r => console.log(r));
  await b.close();
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log('❌ SELHALO', e.message); process.exit(1); });
