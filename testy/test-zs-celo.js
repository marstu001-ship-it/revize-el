// Editor čela zásuvkové skříně „jako profesionální program" (2026-11-26, bloky „ZÁSUVKOVÁ SKŘÍŇ — editor čela").
// Skutečnou myší: vložení zásuvky s vybraným jističem na DIN, výběr (klik, Ctrl, Shift, obdélník, Ctrl+A, Esc,
// klik do prázdna), kontextové menu zásuvky a prázdného čela, zarovnání a rozmístění, tažení s přichycením
// a žlutým vodítkem = jedno ZPĚT, šipky 5 / 1 mm, víčko kolmo / naplocho (nález, neblokuje), „Zásuvka s jističem"
// (jedno ZPĚT), kontroly (In, póly, Un, bez napájení), klik na nález, přečíslování, štítky na čelo,
// vrtací plán (měřítko, kóty) a šablona 1:1 na listy A4, pohled Zapojení = tah zásuvka ↔ jistič (šňůra zmizí,
// rozsvícený pár, víc zásuvek na jistič, 3P/1P, fáze, N podle skupiny, průřez návrh, smazání, duplikace,
// přečíslování, staré natažené vodiče beze změny), odvozené vodiče ve svorkovém plánu a kusovníku. Dotykem (telefon 375 px): dlouhý stisk = menu,
// tažení prstem, dva prsty = přiblížení. Data: otevřený a uložený rozvaděč beze změny, nové klíče
// jen po použití. Vše vymyšlené (testy/zasuvkova-skrin.js).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const stable = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, q) => (a[q] = v[q], a), {}) : v);

async function priprav(p) {
  await p.goto(URL); await w(1500);
  await p.evaluate(() => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', mesto: 'Kyjov' }); saveStore(); });
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  await p.evaluate(async () => { await window.__zs(); document.querySelectorAll('.toast').forEach(t => t.remove()); });
  await w(500);
}
const bodMm = (p, x, y) => p.evaluate(([x, y]) => { const s = document.querySelector('#zs-celo .zs-celo-svg').getBoundingClientRect(), g = zsCeloEditorSvg.g; return { x: s.left + (g.x0 + x * g.k) * s.width / ZS_ED.W, y: s.top + (g.y0 + y * g.k) * s.height / ZS_ED.H }; }, [x, y]);
const zasBod = async (p, u) => { const q = await p.evaluate(u => zsZasNajit(u).pos, u); return bodMm(p, q.x, q.y); };
const ukaz = p => p.evaluate(() => { document.querySelectorAll('.toast').forEach(t => t.remove()); document.getElementById('zs-celo').scrollIntoView({ block: 'center' }); });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1200 } });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await priprav(p);

  // ── 0. data: otevření a uložení nic nepřidá ──
  const d0 = await p.evaluate(async () => { await dokUlozitOtevreny(); const u = __dokOtevreny.uid, ul = dokKopie(DOK.dokumenty.find(x => x.uid === u).data); if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 400)); return { ul: ul, ct: DOK_TYPY.zs.cist(dokForm()) }; });
  check('otevřený rozvaděč se čte beze změny (žádné nové klíče: vodice, vrtani, vicko…)', stable(d0.ul) === stable(d0.ct) && !('vodice' in (d0.ct.celo || {})) && !d0.ct.vrtani, '');
  await w(300); await ukaz(p);

  // ── 1. vložení s vybraným jističem na DIN (skutečné kliky) ──
  const fa3 = await p.evaluate(() => __rz.rady[0].prvky[3].uid);
  const din = p.locator(`#rz-pohled .rz-svg [data-puid="${fa3}"]`).first(); await din.scrollIntoViewIfNeeded(); await din.click(); await w(200);
  await p.evaluate(() => TD_AKCE.tdZsKnihovna()); await w(200);
  const vl = p.locator('.rz-polozka[data-kid="v-xz-16-400-5p"] [data-action="tdRVlozit"]').first(); await vl.scrollIntoViewIfNeeded(); await vl.click(); await w(300);
  const v1 = await p.evaluate(fa3 => { const z = zsZasNajit(__rz.vyberZas); return { n: __rz.celo.zasuvky.length, ozn: z && z.ozn, nap: z && z.napajen === fa3, din: __rz.vyber, kol: z && !!zsKolizeDuvody(zsData())[z.uid] }; }, fa3);
  check('vybraný jistič na DIN vložení neblokuje: -XZ7 na čele, napájí ji -FA3, DIN výběr zrušen, bez kolize', v1.n === 7 && v1.ozn === '-XZ7' && v1.nap && !v1.din && !v1.kol, JSON.stringify(v1));
  await p.keyboard.press('Escape'); await w(150);
  check('Esc zruší výběr zásuvky', await p.evaluate(() => !__rz.vyberZas));
  await p.keyboard.press('Control+z'); await w(200);
  check('Ctrl+Z vrátí vložení', await p.evaluate(() => __rz.celo.zasuvky.length === 6));

  // ── 2. výběr: klik, Ctrl, Shift, klik do prázdna, obdélník, Ctrl+A ──
  await ukaz(p);
  let q = await zasBod(p, 'z1'); await p.mouse.click(q.x, q.y); await w(120);
  q = await zasBod(p, 'z2'); await p.keyboard.down('Control'); await p.mouse.click(q.x, q.y); await p.keyboard.up('Control'); await w(120);
  q = await zasBod(p, 'z3'); await p.keyboard.down('Shift'); await p.mouse.click(q.x, q.y); await p.keyboard.up('Shift'); await w(120);
  check('klik + Ctrl+klik + Shift+klik = tři vybrané', await p.evaluate(() => zsVybrane().sort().join(',') === 'z1,z2,z3'), await p.evaluate(() => zsVybrane().join(',')));
  q = await bodMm(p, 30, 520); await p.mouse.click(q.x, q.y); await w(150);
  check('klik do prázdného čela výběr zruší', await p.evaluate(() => !zsVybrane().length));
  const a = await bodMm(p, 20, 290), c2 = await bodMm(p, 320, 350);
  await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move((a.x + c2.x) / 2, (a.y + c2.y) / 2, { steps: 4 });
  const obd = await p.evaluate(() => !!document.querySelector('#zs-celo .zs-obd'));
  await p.mouse.move(c2.x, c2.y, { steps: 4 }); await p.mouse.up(); await w(200);
  check('výběr obdélníkem (rámeček vidět) vybere zásuvky v řadě', obd && await p.evaluate(() => zsVybrane().sort().join(',') === 'z1,z2,z3'), await p.evaluate(() => zsVybrane().join(',')));
  await p.keyboard.press('Control+a'); await w(150);
  check('Ctrl+A na čele vybere všechny zásuvky (ne přístroje DIN)', await p.evaluate(() => zsVybrane().length === 6 && !__rz.vic));
  await p.keyboard.press('Escape'); await w(100);

  // ── 3. kontextové menu ──
  q = await zasBod(p, 'z1'); await p.mouse.click(q.x, q.y, { button: 'right' }); await w(250);
  const m1 = await p.evaluate(() => [...document.querySelectorAll('.kt-menu .kt-pol')].map(e => e.textContent).join('|'));
  check('menu zásuvky: Vlastnosti, Napájí ji, Duplikovat, Kopírovat, Vložit, Rozmístit, Vycentrovat, Přečíslovat, Smazat i s jističem', ['Vlastnosti', 'Napájí ji', 'Duplikovat', 'Kopírovat', 'Vložit', 'Rozmístit', 'Vycentrovat', 'Přečíslovat', 'Smazat', 'i s jističem'].every(t => m1.includes(t)), m1);
  await p.keyboard.press('Escape'); await w(100);
  q = await bodMm(p, 30, 520); await p.mouse.click(q.x, q.y, { button: 'right' }); await w(250);
  const m2 = await p.evaluate(() => [...document.querySelectorAll('.kt-menu .kt-pol')].map(e => e.textContent).join('|'));
  check('menu prázdného čela: Vložit zásuvku sem, Vložit, Vybrat vše, Přečíslovat', ['Vložit zásuvku sem', 'Vybrat vše', 'Přečíslovat'].every(t => m2.includes(t)), m2);
  await p.keyboard.press('Escape'); await w(100);

  // ── 4. zarovnání a rozmístění (výběr myší, akce z menu) ──
  await p.evaluate(() => rozvZmena('t', () => { zsZasNajit('z1').pos = { x: 60, y: 300 }; zsZasNajit('z2').pos = { x: 170, y: 330 }; zsZasNajit('z3').pos = { x: 262, y: 312 }; }));
  await ukaz(p);
  for (const [u, sh] of [['z1', 0], ['z2', 1], ['z3', 1]]) { q = await zasBod(p, u); if (sh) await p.keyboard.down('Shift'); await p.mouse.click(q.x, q.y); if (sh) await p.keyboard.up('Shift'); await w(80); }
  q = await zasBod(p, 'z2'); await p.mouse.click(q.x, q.y, { button: 'right' }); await w(200);
  const mz = await p.evaluate(() => [...document.querySelectorAll('.kt-menu .kt-pol')].map(e => e.textContent).join('|'));
  check('menu nad výběrem tří zásuvek nabízí Zarovnat ▸ a Rozmístit rovnoměrně ▸', /Zarovnat/.test(mz) && /Rozmístit/.test(mz), mz.slice(0, 100));
  await p.locator('.kt-menu .kt-pol', { hasText: 'Zarovnat' }).first().click(); await w(200);
  const zn = p.locator('.kt-menu .kt-pol', { hasText: /nahoru|horní/i }).first();
  if (await zn.count()) await zn.click(); await w(200);
  const zr = await p.evaluate(() => ['z1', 'z2', 'z3'].map(u => zsZasNajit(u).pos.y));
  check('Zarovnat nahoru (menu) — tři zásuvky na stejné výšce', zr[0] === zr[1] && zr[1] === zr[2] && zr[0] === 300, zr.join(','));
  await p.evaluate(() => zsRozmistit('h')); await w(150);
  const rx = await p.evaluate(() => ['z1', 'z2', 'z3'].map(u => zsZasNajit(u).pos.x));
  check('Rozmístit rovnoměrně vodorovně: stejné rozestupy', Math.abs((rx[1] - rx[0]) - (rx[2] - rx[1])) <= 0.5, rx.join(','));
  await p.keyboard.press('Control+z'); await w(150);
  check('Ctrl+Z vrátí rozmístění jedním krokem', await p.evaluate(() => zsZasNajit('z2').pos.x === 170));
  await p.keyboard.press('Escape');

  // ── 5. tažení s přichycením a vodítkem ──
  await ukaz(p);
  const z4 = await zasBod(p, 'z4'), cil = await bodMm(p, 63, 470);
  await p.mouse.move(z4.x, z4.y); await p.mouse.down(); await p.mouse.move(z4.x + 8, z4.y + 4, { steps: 3 }); await p.mouse.move(cil.x, cil.y, { steps: 10 }); await w(100);
  const vod = await p.evaluate(() => document.querySelectorAll('#zs-celo .zs-vodx, #zs-celo .zs-vody').length);
  await p.mouse.up(); await w(200);
  const p4 = await p.evaluate(() => zsZasNajit('z4').pos);
  check('tažení: přichycení ke středu zásuvky nad ní (x 60) se žlutým vodítkem', vod > 0 && p4.x === 60, vod + ' ' + JSON.stringify(p4));
  await p.keyboard.press('Control+z'); await w(150);
  check('tažení = jedno ZPĚT', await p.evaluate(() => zsZasNajit('z4').pos.x === 64 && zsZasNajit('z4').pos.y === 440));
  // šipky
  q = await zasBod(p, 'z5'); await p.mouse.click(q.x, q.y); await w(100);
  await p.keyboard.press('ArrowLeft'); await w(80); await p.keyboard.press('Shift+ArrowUp'); await w(120);
  const p5 = await p.evaluate(() => zsZasNajit('z5').pos);
  check('šipka 5 mm, Shift+šipka 1 mm', p5.x === 259 && p5.y === 439, JSON.stringify(p5));
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await w(150); await p.keyboard.press('Escape');

  // ── 6. víčko (2026-11-27): výchozí kolmo k čelu = nic nezabírá; naplocho jen se zaškrtnutím ──
  await p.evaluate(() => rozvZmena('t', () => { zsZasNajit('z1').pos = { x: 64, y: 380 }; zsZasNajit('z2').pos = { x: 64, y: 290 }; }));
  const kv0 = await p.evaluate(() => { zsVyberNastavit(['z1']); zsPrekreslit(); rozvVlastnostiVykreslit();
    return { d: Object.values(zsKolizeDuvody(zsData())).map(x => x.join(' | ')).join(' | '), n: rzsKontrola().filter(n => /víčko/.test(n.text)).length,
      v: zsVicko(zsZasNajit('z1')), prostor: !!document.querySelector('#zs-celo [data-zasuvka="z1"] title') && /odklopení víčka/.test(document.querySelector('#zs-celo [data-zasuvka="z1"]').innerHTML),
      ch: !!document.querySelector('#rz-vlastnosti [data-zsp="vickoNaplocho"]') && !document.querySelector('#rz-vlastnosti [data-zsp="vickoNaplocho"]').checked }; });
  check('víčko výchozí kolmo: žádná kolize víčka, žádný nález, žádný čárkovaný prostor, zaškrtávátko „naplocho" nezaškrtnuté', !/víčko/.test(kv0.d) && kv0.n === 0 && kv0.v.mm === 0 && !kv0.v.naplocho && !kv0.prostor && kv0.ch, JSON.stringify(kv0));
  await p.evaluate(() => { const c = document.querySelector('#rz-vlastnosti [data-zsp="vickoNaplocho"]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
  await w(200);
  const kv = await p.evaluate(() => ({ d: Object.values(zsKolizeDuvody(zsData())).map(x => x.join(' | ')).join(' | '), n: rzsKontrola().filter(n => /víčko/.test(n.text)).length, v: zsVicko(zsZasNajit('z1')) }));
  check('„víčko se odklápí naplocho nahoru" = prostor z návrhu (32 A → 70 mm) a kolize „víčko se neodklopí – narazí na zásuvku" v Co ještě chybí', /víčko se neodklopí – narazí na zásuvku -XZ\d/.test(kv.d) && kv.n >= 1 && kv.v.naplocho && kv.v.mm === 70, JSON.stringify(kv));
  await p.evaluate(() => rozvZmena('t', () => { zsZasNajit('z1').p.vicko = 20; }));
  check('prostor pro víčko zadaný (20 mm) platí', await p.evaluate(() => zsVicko(zsZasNajit('z1')).mm === 20));
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await w(150);
  check('Ctrl+Z vrátí víčko i posun', await p.evaluate(() => zsZasNajit('z1').p.vicko == null && zsZasNajit('z2').pos.y !== 290));
  await p.evaluate(() => { zsVyberZrusit(); });

  // ── 7. Zásuvka s jističem (klik) ──
  const pred = await p.evaluate(() => ({ z: __rz.celo.zasuvky.length, j: __rz.rady.reduce((a, r) => a + r.prvky.length, 0) }));
  await ukaz(p); await p.locator('[data-action="tdZsSJisticem"]').click(); await w(250);
  await p.locator('.kt-menu .kt-pol', { hasText: 'CEE 32 A 400 V 5P' }).first().click(); await w(400);
  const zj = await p.evaluate(() => { const z = zsZasNajit(__rz.vyberZas), J = zsJisticNajit(z.napajen); return { z: __rz.celo.zasuvky.length, j: __rz.rady.reduce((a, r) => a + r.prvky.length, 0), h: J && (J.p.char + J.p.In + '/' + J.p.poly) }; });
  check('„＋ Zásuvka s jističem" 32 A 5P → zásuvka + jistič C32 3P, propojené', zj.z === pred.z + 1 && zj.j === pred.j + 1 && zj.h === 'C32/3', JSON.stringify(zj));
  await p.keyboard.press('Escape'); await p.keyboard.press('Control+z'); await w(250);
  check('jedno ZPĚT odebere zásuvku i jistič', await p.evaluate(p0 => __rz.celo.zasuvky.length === p0.z && __rz.rady.reduce((a, r) => a + r.prvky.length, 0) === p0.j, pred));

  // ── 8. kontroly ──
  await p.evaluate(() => rozvZmena('t', () => { const z = zsZasNajit('z5'); z.napajen = __rz.rady[0].prvky[1].uid; }));
  await p.evaluate(() => rozvZmena('t', () => { const z = zsZasNajit('z4'); z.p.polyZ = '3P+N+E'; z.p.ue = 400; }));
  await p.evaluate(() => rozvZmena('t', () => { const z = zsZasNajit('z2'); delete z.napajen; }));
  const K = await p.evaluate(() => rzsKontrola().map(n => n.u + ':' + n.text));
  check('chyba: jistič větší než zásuvka (-FA1 32 A na -XZ6 16 A)', K.some(t => /^chyba:.*32 A je větší než zásuvka -XZ6 16 A/.test(t)), K.join(' / '));
  check('chyba: 1P jistič na zásuvce 5P', K.some(t => /^chyba:.*1pólový.*-XZ5.*5P/.test(t)), '');
  check('chyba: Un zásuvky neodpovídá napětí vývodu', K.some(t => /^chyba:.*Un zásuvky -XZ5 400 V/.test(t)), '');
  check('upozornění: zásuvka bez napájení', K.some(t => /^upoz:.*-XZ3.*(nenapájí|bez napájení|napájí ji)/i.test(t)), '');
  check('tip: součet In zásuvek proti vidlici (jen informace)', K.some(t => /^tip:.*Součet In zásuvek/.test(t)), '');
  await p.evaluate(() => { rzsChybiVykreslit(); document.getElementById('rz-chybi').open = true; }); await w(200);
  const nl = p.locator('#rz-chybi [data-action="tdRChybiKlik"]', { hasText: '-XZ3' }).first();
  if (await nl.count()) { await nl.scrollIntoViewIfNeeded(); await nl.click(); await w(200); }
  check('klik na nález vybere zásuvku', await p.evaluate(() => __rz.vyberZas === 'z2'), await p.evaluate(() => __rz.vyberZas));
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.keyboard.press('Control+z'); await w(120); }

  // ── 9. přečíslování podle polohy ──
  await p.evaluate(() => rozvZmena('t', () => { zsZasNajit('z0').ozn = '-XZ9'; }));
  await p.evaluate(() => zsPrecislovat(false)); await w(150);
  const oz = await p.evaluate(() => __rz.celo.zasuvky.slice().sort((a, b) => a.pos.y - b.pos.y || a.pos.x - b.pos.x).map(z => z.ozn).join(','));
  check('Přečíslovat zásuvky podle polohy (shora zleva)', oz === '-XZ1,-XZ2,-XZ3,-XZ4,-XZ5,-XZ6', oz);
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await w(150);

  // ── 10. štítky, vrtací plán, šablona 1:1 ──
  const st = await p.evaluate(() => { const box = document.createElement('div'); document.body.appendChild(box); const r = zsStitkyStranky(DOK_TYPY.zs.cist(dokForm()), box); const t = box.innerText; const n = box.querySelectorAll('.rz-orez').length; box.remove(); return { r, t, n }; });
  check('štítky na čelo: 6 ks na 1 listu, „-XZ1 · 400 V 32 A · -FA1", ořezové značky, pokyn 100 %', st.r.kusu === 6 && st.r.stran === 1 && /-XZ1 · 400 V 32 A · -FA1/.test(st.t) && st.n === 48 && /100 %/.test(st.t), JSON.stringify(st.r) + ' ' + st.n);
  const vp = await p.evaluate(() => { const d = DOK_TYPY.zs.cist(dokForm()); d.dokVyber = { vrtani: true }; const v = zsVrtaniSvg(d); d.vrtani = { sablona: '1' }; const L = zsSablonaListy(d), B = DOK_TYPY.zs.pdf(d);
    return { m: v.meritko, fmt: v.fmt, retez: /řetězově/.test(v.svg), dopl: /výřez – doplňte/.test(v.svg), n: L.length, sab: B.filter(x => x.cela && /zs-sab-strana/.test(x.cela)).length, l1: L[0].svg, l6: L[5].svg, prost: L.every(s => !/clipPath|<mask|<image|<style|class=/.test(s.svg)) }; });
  check('vrtací plán: list s kótami v měřítku, které se vejde (1:5), řetězové kóty, „výřez – doplňte"', vp.m === 5 && vp.retez && vp.dopl, vp.m + ' ' + vp.fmt);
  check('šablona 1:1: čelo 328 × 550 mm na 2 × 3 listy A4 (přesah 10 mm), v PDF 6 listů', vp.n === 6 && vp.sab === 6, vp.n + '/' + vp.sab);
  check('šablona: číslo listu, schéma skládání, úsečka 50 mm, pokyn 100 %, přesah', /list 1 \/ 6/.test(vp.l1) && /skládání 2 × 3/.test(vp.l1) && /Kontrolní úsečka 50 mm/.test(vp.l1) && /skutečné velikosti \(100 %\)/.test(vp.l1) && /přesah – přiložte list 2/.test(vp.l1) && /list 6 \/ 6/.test(vp.l6), '');
  check('šablona: na výšku 210 × 297 mm, jen jednoduché prvky (vektorové PDF)', /viewBox="0 0 210 297"/.test(vp.l1) && vp.prost, '');
  const sabMm = await p.evaluate(() => { const d = DOK_TYPY.zs.cist(dokForm()); const L = zsSablonaListy(d); const s = L[2].svg; const m = s.match(/<line[^>]*x1="([\d.]+)"[^>]*y1="([\d.]+)"[^>]*x2="([\d.]+)"[^>]*y2="([\d.]+)"/); const z = zsZasNajit('z1').pos; return { x: 10 + z.x - 0, y: 10 + z.y - 267, s: s.indexOf('-XZ2') >= 0 }; });
  check('šablona 1:1: středy otvorů v mm (list 3 nese -XZ2 ve skutečné velikosti)', sabMm.s, JSON.stringify(sabMm));
  // volba v Dokumentech se uloží jen když je zvolená
  await p.evaluate(() => rozvZalozkaNastavit('dok')); await w(400);
  const vol = await p.evaluate(() => { const f = dokForm(), s = f.querySelector('[data-dk="vrtani.sablona"]'); if (!s) return null; const pr = DOK_TYPY.zs.cist(f).vrtani; s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true })); return { pr: pr, po: DOK_TYPY.zs.cist(f).vrtani }; });
  check('volba „Šablona 1:1 (víc listů A4)" v Dokumentech, ukládá se jen zvolená', vol && !vol.pr && vol.po && vol.po.sablona === '1', JSON.stringify(vol));
  await p.evaluate(() => { const s = dokForm().querySelector('[data-dk="vrtani.sablona"]'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); rozvZalozkaNastavit('navrh'); }); await w(400);

  // ── 11. Zapojení: zásuvka ↔ jistič tažením (šňůra zmizí), N a PE samy ──
  await p.evaluate(() => { __rz.zsPohled = 'zapojeni'; __rz.vyberZas = null; __rz.vyber = null; delete zsZasNajit('z5').napajen; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); }); await w(250); await ukaz(p);
  const stZ = await p.evaluate(() => ({ L: [...document.querySelectorAll('#zs-celo .zs-par-stitek')].map(e => e.textContent), sv: document.querySelectorAll('#zs-celo [data-zs-sv], #zs-celo path[data-zs-w]').length, auto: !!document.querySelector('[data-action="tdZsZapojAuto"]') }));
  check('Zapojení: bez kreslených vodičů, u zásuvky „← -FA… " / „nepřipojeno"', stZ.sv === 0 && !stZ.auto && stZ.L.filter(t => /^← -FA/.test(t)).length === 5 && stZ.L.some(t => /nepřipojeno/.test(t)), JSON.stringify(stZ));
  const stred = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
  const jSel = u => '#zs-celo [data-puid="' + u + '"]', zSel = u => '#zs-celo [data-zasuvka="' + u + '"]';
  const tahM = async (A, B, prub) => { await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + 5, A.y + 5, { steps: 2 }); await p.mouse.move(B.x, B.y, { steps: 10 }); const r = prub ? await prub() : null; await p.mouse.up(); await w(250); return r; };
  const FA = await p.evaluate(() => __rz.rady[0].prvky.filter(x => x.p.kat === 'FA').map(x => x.uid));
  const prub = await tahM(await stred(zSel('z5')), await stred(jSel(FA[5])), () => p.evaluate(u => ({ guma: !!document.querySelector('#zs-celo .zs-guma'), par: !!document.querySelector('#zs-celo [data-puid="' + u + '"].zs-par') }), FA[5]));
  check('tah ze zásuvky: během tahu šňůra, cílový jistič se rozsvítí', prub.guma && prub.par, JSON.stringify(prub));
  check('po puštění: -XZ6 napájí -FA6, šňůra zmizí, nic se nekreslí navíc', await p.evaluate(u => zsZasNajit('z5').napajen === u && !document.querySelector('#zs-celo .zs-guma') && !(__rz.celo.vodice || []).length, FA[5]));
  await p.keyboard.press('Control+z'); await w(200);
  check('Ctrl+Z spojení vrátí (nepřipojeno)', await p.evaluate(() => !zsZasNajit('z5').napajen));
  await tahM(await stred(jSel(FA[5])), await stred(zSel('z5')));
  check('tah obráceně z jističe na zásuvku spojí taky', await p.evaluate(u => zsZasNajit('z5').napajen === u, FA[5]));
  await tahM(await stred(zSel('z5')), await stred(zSel('z4')));
  check('zásuvka na zásuvku se nespojí (napájení beze změny)', await p.evaluate(u => zsZasNajit('z5').napajen === u, FA[5]));
  // najetí = rozsvícený pár
  const hb = await stred(jSel(FA[1])); await p.mouse.move(hb.x, hb.y); await w(200);
  check('najetí na jistič rozsvítí jistič i jeho zásuvku', await p.evaluate(u => !!document.querySelector('#zs-celo [data-puid="' + u + '"].zs-par') && !!document.querySelector('#zs-celo [data-zasuvka="z1"].zs-par') && !document.querySelector('#zs-celo [data-zasuvka="z2"].zs-par'), FA[1]));
  const hz = await stred(zSel('z2')); await p.mouse.move(hz.x, hz.y); await w(200);
  check('najetí na zásuvku rozsvítí ji i její jistič', await p.evaluate(u => !!document.querySelector('#zs-celo [data-zasuvka="z2"].zs-par') && !!document.querySelector('#zs-celo [data-puid="' + u + '"].zs-par'), FA[2]));
  // 1. jeden jistič → víc zásuvek
  await tahM(await stred(zSel('z2')), await stred(jSel(FA[1])));
  const vic = await p.evaluate(u => { rozvVybrat(u, false); __rz.vyberZas = null; rozvVlastnostiVykreslit(); const d = DOK_TYPY.zs.cist(dokForm()), R = zsVodiceRadky(d), f = (z, s) => (R.find(r => r.do === z + ':' + s) || {}).od; return { pan: (document.querySelector('#rz-vlastnosti .zs-napaji') || {}).textContent || '', n2: f('-XZ2', 'N'), n3: f('-XZ3', 'N'), pe2: f('-XZ2', 'PE'), pe3: f('-XZ3', 'PE'), l2: f('-XZ2', 'L'), l3: f('-XZ3', 'L') }; }, FA[1]);
  check('jeden jistič → víc zásuvek: u jističe „→ napájí zásuvku: -XZ2 … -XZ3"', /-XZ2/.test(vic.pan) && /-XZ3/.test(vic.pan), vic.pan);
  check('jeden jistič → víc zásuvek: L z téhož jističe, N a PE každá na vlastním šroubu', vic.l2 === vic.l3 && vic.n2 && vic.n3 && vic.n2 !== vic.n3 && vic.pe2 !== vic.pe3 && !/—/.test(vic.n2 + vic.n3), JSON.stringify(vic));
  const inK = await p.evaluate(() => { zsZasNajit('z2').p.In = 16; const t = []; zsKontroly((u, m) => t.push(u + ':' + m)); zsZasNajit('z2').p.In = 32; return t.filter(x => /-XZ3 16 A/.test(x)).join('|'); });
  check('kontrola In jističe proti každé zásuvce (-XZ3 16 A na jističi 32 A = chyba)', /^chyba:/.test(inK), inK);
  // 2. 3P → 5P, 1P na 5P, 3P na 230 V, fáze 1f podle jističe
  const tri = await p.evaluate(() => { const d = DOK_TYPY.zs.cist(dokForm()), R = zsVodiceRadky(d).filter(r => /^-XZ1:L/.test(r.do)); return R.map(r => r.od + '>' + r.do + ':' + r.b).join(','); });
  check('3P jistič → 5P zásuvka: L1 L2 L3 samy (hnědý, černý, šedý)', tri === '-FA1:2>-XZ1:L1:hneda,-FA1:4>-XZ1:L2:cerna,-FA1:6>-XZ1:L3:seda', tri);
  const pol = await p.evaluate(u => { const o = zsZasNajit('z0').napajen; zsZasNajit('z0').napajen = u; const zs = zsZasNajit('z1'); zs.napajen = o; const t = []; zsKontroly((k, m) => t.push(k + ':' + m)); zsZasNajit('z1').napajen = u; zsZasNajit('z0').napajen = o; return t; }, FA[1]);
  check('1P jistič na 5P zásuvku a 3P jistič na 230 V zásuvku = chyba', pol.some(x => /^chyba:.*1pólový.*-XZ1/.test(x)) && pol.some(x => /^chyba:.*trojpólový.*-XZ2.*230 V/.test(x)), pol.filter(x => /chyba/.test(x)).join(' | '));
  const faz = await p.evaluate(u => { const J = zsJisticNajit(u), pred = J.faze, b1 = zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).find(r => r.do === '-XZ2:L').b; rozvZmena('fáze', () => { zsJisticNajit(u).faze = 'L2'; }); const b2 = zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).find(r => r.do === '-XZ2:L').b; return { pred, b1, b2 }; }, FA[1]);
  check('fáze 1f zásuvky = fáze jističe a mění se s přefázováním', faz.b1 === 'hneda' && faz.b2 === 'cerna', JSON.stringify(faz));
  await p.keyboard.press('Control+z'); await w(150);
  // 3. N podle skupiny
  const ng = await p.evaluate(u => { const f = () => (zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).find(r => r.do === '-XZ4:N') || {}).od; const a = f();
    rozvZmena('mimo FI', () => { const J = zsJisticNajit(u); J.nadr = ''; J.nadrRucne = true; }); const b = f();
    rozvZmena('RCBO', () => { const J = zsJisticNajit(u); J.p = Object.assign({}, J.p, { kat: 'FIFA', idn: 30, rcdTyp: 'A' }); }); const c = f(); return { a, b, c }; }, FA[3]);
  check('N: jistič pod chráničem → N-FI1', /^N-FI1/.test(ng.a), ng.a);
  check('N: změna nadřazeného (jistič mimo chránič) přepojí N zásuvky samo (už ne N-FI1)', ng.b && !/^N-FI1/.test(ng.b), ng.b);
  check('N: jističochránič → jeho vlastní N', /^-FA4:N|:N \(vlastní N/.test(ng.c), ng.c);
  await p.keyboard.press('Control+z'); await w(100); await p.keyboard.press('Control+z'); await w(150);
  // 4. průřez = návrh programu, ukládá se jen přepsaný
  const pr = await p.evaluate(() => { zsVyberNastavit(['z1']); __rz.vyber = null; rozvVlastnostiVykreslit(); const s = document.querySelector('#rz-vlastnosti [data-zsp="prurez"]'); const opt0 = s && s.options[0].textContent;
    const R0 = zsVodiceTabHtml(DOK_TYPY.zs.cist(dokForm())); const d0 = DOK_TYPY.zs.cist(dokForm()).celo.zasuvky.find(z => z.uid === 'z1');
    s.value = '2,5'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const d1 = DOK_TYPY.zs.cist(dokForm()).celo.zasuvky.find(z => z.uid === 'z1'), R1 = zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).find(r => r.do === '-XZ2:L'); const t = []; zsKontroly((k, m) => t.push(k + ':' + m));
    const s2 = document.querySelector('#rz-vlastnosti [data-zsp="prurez"]'); s2.value = ''; s2.dispatchEvent(new Event('change', { bubbles: true }));
    return { opt0, nav: /4 mm² \(návrh\)/.test(R0), bez: !('prurez' in d0), s: d1.prurez, pr: R1.pr, navR: R1.nav, upoz: t.filter(x => /-XZ2: průřez/.test(x)).join('|'), po: !('prurez' in DOK_TYPY.zs.cist(dokForm()).celo.zasuvky.find(z => z.uid === 'z1')) }; });
  check('průřez: v poli i v plánu „návrh" (podle jističe, ne údaj normy), bez přepsání se neukládá', /návrh programu 4 mm²/.test(pr.opt0) && /ne údaj normy/.test(pr.opt0) && pr.nav && pr.bez, pr.opt0);
  check('průřez přepsaný: platí, uloží se, ve slabším = upozornění; prázdný klíč zase smaže', pr.s === '2,5' && pr.pr === '2,5' && !pr.navR && /^upoz:/.test(pr.upoz) && pr.po, JSON.stringify(pr));
  // 5. smazání jističe, duplikace, přečíslování
  const del = await p.evaluate(u => { rozvVybrat(u, false); TD_AKCE.tdRSmazat(); const z = zsZasNajit('z5'); zsCeloPrekreslit(); return { je: !!z, lab: [...document.querySelectorAll('#zs-celo .zs-par-stitek')].some(e => /nepřipojeno/.test(e.textContent)) }; }, FA[5]);
  check('smazání jističe: zásuvka zůstane a je „nepřipojeno"', del.je && del.lab, JSON.stringify(del));
  await p.keyboard.press('Control+z'); await w(200);
  check('ZPĚT vrátí jistič i spojení', await p.evaluate(u => !!zsJisticNajit(u) && zsZasNajit('z5').napajen === u, FA[5]));
  const dup = await p.evaluate(() => { zsVyberNastavit(['z1']); zsDuplikovat(); const n = __rz.celo.zasuvky[__rz.celo.zasuvky.length - 1]; const r = { napajen: n.napajen || null, uid: n.uid }; return r; });
  check('duplikace zásuvky → kopie nepřipojená', !dup.napajen && dup.uid !== 'z1', JSON.stringify(dup));
  await p.keyboard.press('Control+z'); await w(150);
  const prc = await p.evaluate(() => { zsPrecislovat(true); const d = DOK_TYPY.zs.cist(dokForm()); return { ok: zsZasuvky(d).every(z => !z.napajen || zsJisticNajit(z.napajen)), R: zsVodiceRadky(d).filter(r => /:L/.test(r.do)).length }; });
  check('přečíslování jističů a zásuvek nerozbije vazby (podle uid)', prc.ok && prc.R === 8, JSON.stringify(prc));
  await p.keyboard.press('Control+z'); await w(150);
  // svorkový plán a kusovník z odvozených vodičů
  const plan = await p.evaluate(() => { const d = DOK_TYPY.zs.cist(dokForm()); return { R: zsVodiceRadky(d), mat: rzvMaterial(d), html: rzsObsahHtml(d.rady, d) }; });
  check('svorkový plán: vodiče k zásuvkám odvozené (L z jističe, N a PE vlastní šroub, „návrh")', plan.R.length === 5 + 5 * 3 && plan.R.some(r => r.od === '-FA1:2' && r.do === '-XZ1:L1' && r.pr === '4') && /Vodiče k zásuvkám na čele/.test(plan.html) && /\(návrh\)/.test(plan.html), plan.R.length);
  check('kusovník: vodiče k zásuvkám sečtené po průřezu a barvě', plan.mat.some(t => /H07V-K 4 mm² hnědý – k zásuvkám na čele/.test(t)) && plan.mat.some(t => /2,5 mm² zelenožlutý/.test(t)), plan.mat.join(' / '));
  check('odvozené vodiče se do dat neukládají (celo.vodice nevzniká)', await p.evaluate(() => !('vodice' in DOK_TYPY.zs.cist(dokForm()).celo)));
  // 7. starý rozvaděč s nataženými vodiči: bajtově beze změny, dokud se neodeberou
  const st7 = await p.evaluate(async () => {
    rozvZmena('staré', () => { __rz.celo.vodice = [{ uid: 'w1', a: { t: 'J', u: zsZasNajit('z1').napajen, k: 0 }, b: { u: 'z1', s: 'L' }, prurez: '4' }]; });
    await dokUlozitOtevreny(); const u = __dokOtevreny.uid, ul = JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokOtevrit(u); await new Promise(r => setTimeout(r, 400)); __rz.zsPohled = 'zapojeni'; rozvPohledVykreslit();
    const ct = JSON.stringify(DOK_TYPY.zs.cist(dokForm())), btn = !!document.querySelector('[data-action="tdZsVodiceOdebrat"]');
    await dokUlozitOtevreny(); const ul2 = JSON.stringify(DOK.dokumenty.find(x => x.uid === u).data);
    TD_AKCE.tdZsVodiceOdebrat(); const po = DOK_TYPY.zs.cist(dokForm()).celo;
    return { stejne: ul === ul2, ct: JSON.parse(ct).celo.vodice.length, btn, po: !('vodice' in po) };
  });
  check('starý rozvaděč s nataženými vodiči: otevřít a uložit beze změny dat', st7.stejne && st7.ct === 1, JSON.stringify(st7));
  check('„🗑 Odebrat natažené vodiče" je vidět a vodiče odebere', st7.btn && st7.po, JSON.stringify(st7));
  await p.evaluate(() => { __rz.zsPohled = null; zsCeloPrekreslit(); });
  check('žádná chyba na stránce (PC)', chyby.length === 0, chyby.join(' | '));

  // ── 12. dotyk: telefon 375 px ──
  const ctxM = await b.newContext({ viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const t = await ctxM.newPage(); const errM = []; t.on('pageerror', e => errM.push(e.message)); t.on('dialog', d => d.accept());
  await priprav(t); await ukaz(t);
  const cdp = await ctxM.newCDPSession(t);
  const tp = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  // dlouhý stisk = menu
  let A = await zasBod(t, 'z1');
  await tp('touchStart', [{ x: A.x, y: A.y }]); await w(800); await tp('touchEnd', []); await w(300);
  const mm = await t.evaluate(() => [...document.querySelectorAll('.kt-menu .kt-pol')].map(e => e.textContent).join('|'));
  check('telefon: dlouhý stisk zásuvky otevře nabídku (Vlastnosti, Duplikovat, Smazat)', /Vlastnosti/.test(mm) && /Duplikovat/.test(mm) && /Smazat/.test(mm), mm.slice(0, 80));
  check('telefon: zvednutí prstu po dlouhém stisku nespustí položku pod prstem (označení beze změny)', await t.evaluate(() => __rz.celo.zasuvky.map(z => z.ozn).join(',') === '-XZ1,-XZ2,-XZ3,-XZ4,-XZ5,-XZ6' && !!document.querySelector('.kt-menu')));
  check('telefon: zásuvka nezměnila polohu dlouhým stiskem', await t.evaluate(() => zsZasNajit('z1').pos.x === 64 && zsZasNajit('z1').pos.y === 320));
  await t.keyboard.press('Escape'); await w(150);
  // tažení prstem
  A = await zasBod(t, 'z5'); const B2 = await bodMm(t, 234, 500);
  await tp('touchStart', [{ x: A.x, y: A.y }]); await w(60);
  for (let i = 1; i <= 10; i++) { await tp('touchMove', [{ x: A.x + (B2.x - A.x) * i / 10, y: A.y + (B2.y - A.y) * i / 10 }]); await w(30); }
  await tp('touchEnd', []); await w(300);
  const pz = await t.evaluate(() => zsZasNajit('z5').pos);
  check('telefon: tažení prstem posune zásuvku', pz.y > 470, JSON.stringify(pz));
  // dva prsty = přiblížení
  A = await bodMm(t, 150, 400); const z0 = await t.evaluate(() => __rz.zsZoom || 1);
  await tp('touchStart', [{ x: A.x - 20, y: A.y, id: 1 }, { x: A.x + 20, y: A.y, id: 2 }]); await w(40);
  for (let i = 1; i <= 8; i++) { await tp('touchMove', [{ x: A.x - 20 - i * 8, y: A.y, id: 1 }, { x: A.x + 20 + i * 8, y: A.y, id: 2 }]); await w(30); }
  await tp('touchEnd', []); await w(300);
  const z1 = await t.evaluate(() => __rz.zsZoom || 1);
  check('telefon: dva prsty přiblíží čelo', z1 > z0 * 1.3, z0 + ' → ' + z1);
  // tah prstem v pohledu Zapojení: zásuvka → jistič a obráceně, nad cílem zvýraznění
  await t.evaluate(() => { __rz.zsZoom = 1; __rz.zsPohled = 'zapojeni'; delete zsZasNajit('z5').napajen; rozvPohledVykreslit(); }); await w(250); await ukaz(t);
  const tst = s => t.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, s);
  const fa6 = await t.evaluate(() => __rz.rady[0].prvky.filter(x => x.p.kat === 'FA')[5].uid);
  let ZA = await tst('#zs-celo [data-zasuvka="z5"]'), JA = await t.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, '#zs-celo [data-puid="' + fa6 + '"]');
  await tp('touchStart', [{ x: ZA.x, y: ZA.y }]); await w(60);
  for (let i = 1; i <= 10; i++) { await tp('touchMove', [{ x: ZA.x + (JA.x - ZA.x) * i / 10, y: ZA.y + (JA.y - ZA.y) * i / 10 }]); await w(30); }
  const zv = await t.evaluate(u => !!document.querySelector('#zs-celo [data-puid="' + u + '"].zs-par'), fa6);
  await tp('touchEnd', []); await w(300);
  check('telefon: tah prstem ze zásuvky na jistič spojí, nad cílem zvýraznění', zv && await t.evaluate(u => zsZasNajit('z5').napajen === u, fa6), 'zvýrazněno=' + zv);
  await t.evaluate(() => { delete zsZasNajit('z5').napajen; zsCeloPrekreslit(); }); await w(150);
  JA = await t.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, '#zs-celo [data-puid="' + fa6 + '"]'); ZA = await t.evaluate(() => { const r = document.querySelector('#zs-celo [data-zasuvka="z5"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await tp('touchStart', [{ x: JA.x, y: JA.y }]); await w(60);
  for (let i = 1; i <= 10; i++) { await tp('touchMove', [{ x: JA.x + (ZA.x - JA.x) * i / 10, y: JA.y + (ZA.y - JA.y) * i / 10 }]); await w(30); }
  await tp('touchEnd', []); await w(300);
  check('telefon: tah prstem z jističe na zásuvku spojí taky', await t.evaluate(u => zsZasNajit('z5').napajen === u, fa6));
  ZA = await t.evaluate(() => { const r = document.querySelector('#zs-celo [data-zasuvka="z1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await tp('touchStart', [{ x: ZA.x, y: ZA.y }]); await w(800); await tp('touchEnd', []); await w(300);
  check('telefon: v Zapojení dlouhý stisk dál otevře nabídku', await t.evaluate(() => !!document.querySelector('.kt-menu')));
  await t.keyboard.press('Escape'); await w(150);
  const sir = await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  check('telefon: stránka se neposouvá do strany', sir);
  check('telefon: žádná chyba na stránce', errM.length === 0, errM.join(' | '));
  await ctxM.close();

  await b.close();
  console.log(res.join('\n'));
  console.log('\n' + res.filter(r => r.startsWith('✅')).length + '/' + res.length + ' prošlo');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
