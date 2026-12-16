// Výměna zásuvky (a vidlice) na čele zásuvkové skříně za jiný typ z knihovny (2026-12-16).
// Vymyšlená skříň ZS1 (testy/zasuvkova-skrin.js) a vymyšlený „Výrobce B" v knihovně testu.
// Skutečnou myší: tlačítko v panelu zásuvky, okno se skupinou „stejný druh a In", hledání podle obj. č.,
// potvrzení se seznamem změn. Hlídá: stejný typ jiný výrobce (uid, označení, jistič, poloha, průřez
// zůstanou, výřez z knihovny se nabídne, rozteč zůstane s upozorněním), 5P → 4P (natažený vodič N
// se odstraní, schéma 3/N/PE → 3/PE), 4P → 5P („Co ještě chybí": chybí vodič N), 2P+E → 5P na
// jednopólovém jističi (chyba v kontrolách), víc vybraných, vidlice (a ZPĚT), ZPĚT bajtově, schéma,
// svorkový plán, výkres čela a vrtací plán se stejným označením a polohou.
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const stable = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, q) => (a[q] = v[q], a), {}) : v);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1100 } });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1500);
  await p.evaluate(() => { STORE.technik = Object.assign({}, STORE.technik, { jmeno: 'Petr Vymyšlený', mesto: 'Kyjov' }); saveStore(); });
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
  await p.evaluate(async () => {
    await window.__zs();
    const P = (id, kat, nazev, o) => Object.assign({ id: id, druh: 'pristroj', kat: kat, nazev: nazev, vyrobce: 'Výrobce B', rada: 'VB', zdroj: 'import', overeno: false }, o);
    DOK.rozvKnihovna = (DOK.rozvKnihovna || []).filter(x => !/^vb-/.test(x.id)).concat([
      P('vb-323', 'XZ', 'Zásuvka CEE 32 A 230 V 3P', { druhZas: 'cee', polyZ: '2P+E', In: 32, ue: 230, ip: 'IP67', typ: 'VB-CEE 323', obj: '323.6001', vyrez: '60', overeno: true }),
      P('vb-325', 'XZ', 'Zásuvka CEE 32 A 400 V 5P', { druhZas: 'cee', polyZ: '3P+N+E', In: 32, ue: 400, ip: 'IP67', typ: 'VB-CEE 325', obj: '325.6001', vyrez: '70x70', roztecSroubu: '60x50' }),
      P('vb-324', 'XZ', 'Zásuvka CEE 32 A 400 V 4P', { druhZas: 'cee', polyZ: '3P+E', In: 32, ue: 400, ip: 'IP67', typ: 'VB-CEE 324', obj: '324.6001' }),
      P('vb-165', 'XZ', 'Zásuvka CEE 16 A 400 V 5P', { druhZas: 'cee', polyZ: '3P+N+E', In: 16, ue: 400, ip: 'IP44', typ: 'VB-CEE 165', obj: '165.6001' }),
      P('vb-dom', 'XZ', 'Zásuvka domovní 16 A IP54', { druhZas: 'dom', polyZ: 'dom', In: 16, ue: 230, ip: 'IP54', typ: 'VB-Z16', obj: '160.0001', overeno: true }),
      P('vb-xp-16', 'XP', 'Vidlice CEE 16 A 400 V 5P', { polyZ: '3P+N+E', In: 16, ue: 400, ip: 'IP67', typ: 'VB-V165', obj: '165.9001' }),
      P('vb-xp-32', 'XP', 'Vidlice CEE 32 A 400 V 5P', { polyZ: '3P+N+E', In: 32, ue: 400, ip: 'IP67', typ: 'VB-V325', obj: '325.9001' })]);
    rozvKnihovnaZmenena();
    __rz.celo.zasuvky.find(z => z.uid === 'z0').prurez = '6';   // ruční průřez — výměna ho drží
    __rz.celo.zasuvky.find(z => z.uid === 'z1').p.roztecSroubu = '55';   // ruční rozteč — knihovna ji nemá
    rozvPohledVykreslit(); document.querySelectorAll('.toast').forEach(t => t.remove());
  });
  await w(400);
  const cist = () => p.evaluate(() => DOK_TYPY.zs.cist(dokForm()));
  const vyber = u => p.evaluate(u => { zsVyberNastavit(u); rozvPohledVykreslit(); rozvVlastnostiVykreslit(); document.querySelectorAll('.toast').forEach(t => t.remove()); }, u);

  // ── 1. tlačítko v panelu, okno, skupiny, hledání ──
  await vyber(['z1']); await w(200);
  const btn = p.locator('#rz-vlastnosti [data-action="tdZsVymena"]').first();
  check('panel zásuvky má tlačítko „🔁 Vyměnit za…"', await btn.count() === 1 && /Vyměnit za/.test(await btn.innerText()));
  await btn.scrollIntoViewIfNeeded(); await btn.click(); await w(300);
  const o1 = await p.evaluate(() => {
    const m = document.getElementById('modal-zs-vymena'), sk = [...m.querySelectorAll('.zs-vym-sk')].map(e => e.textContent);
    const ids = [...m.querySelectorAll('[data-action="tdZsVymVybrat"]')].map(e => e.getAttribute('data-kid'));
    const prvniSk = [], s = m.querySelector('#zs-vym-seznam'); let g = -1; [...s.children].forEach(e => { if (e.classList.contains('zs-vym-sk')) g++; else if (g === 0) prvniSk.push(e.querySelector('[data-kid]').getAttribute('data-kid')); });
    return { open: m.classList.contains('open'), sk: sk, ids: ids, prvni: prvniSk, txt: m.innerText };
  });
  check('okno výměny se otevře, nahoře „Stejný druh (CEE) a In 32 A"', o1.open && /Stejný druh \(CEE\) a In 32 A/i.test(o1.sk[0] || ''), o1.sk.join(' | '));
  check('ve skupině stejného druhu a In jsou zásuvky CEE 32 A, ne domovní ani 16 A', o1.prvni.includes('vb-323') && o1.prvni.includes('vb-325') && !o1.prvni.includes('vb-dom') && !o1.prvni.includes('vb-165'), o1.prvni.join(','));
  check('ostatní (domovní, 16 A) jsou pod tím, vidlice v nabídce zásuvek nejsou', o1.ids.includes('vb-dom') && o1.ids.includes('vb-165') && !o1.ids.some(i => /xp/.test(i)), '');
  check('u položky výrobce, typ, póly, In, Un, IP, ověřeno ano/ne', /Výrobce B VB-CEE 323 · obj\. č\. 323\.6001 · 3P · 32 A · 230 V · IP67 · ověřeno/.test(o1.txt) && /neověřeno/.test(o1.txt), '');
  await p.locator('#zs-vym-hledat').fill('3236001'); await w(200);
  const h1 = await p.evaluate(() => [...document.querySelectorAll('#modal-zs-vymena [data-action="tdZsVymVybrat"]')].map(e => e.getAttribute('data-kid')));
  check('hledání podle obj. č. bez tečky najde jen tu jednu', h1.length === 1 && h1[0] === 'vb-323', h1.join(','));

  // ── 2. stejný typ, jiný výrobce ──
  const pred2 = await p.evaluate(() => dokKopie(zsZasNajit('z1')));
  await p.locator('[data-action="tdZsVymVybrat"][data-kid="vb-323"]').click(); await w(200);
  const k2 = await p.evaluate(() => ({ txt: document.getElementById('zs-vym-obsah').innerText, pr: document.querySelector('[data-zs-vym-prevzit="vyrez"]') && document.querySelector('[data-zs-vym-prevzit="vyrez"]').checked }));
  check('stejný typ: „Póly, In ani Un se nemění"', /Póly, In ani Un se nemění/.test(k2.txt), k2.txt.slice(0, 300));
  check('výřez z knihovny se nabídne (předzaškrtnutý, ruční nebyl), rozteč zůstane s „ověřte"', k2.pr === true && /Rozteč montážních šroubů zůstává 55 mm – ověřte rozteč šroubů pro nový typ/.test(k2.txt), '');
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const po2 = await p.evaluate(() => dokKopie(zsZasNajit('z1')));
  check('výměna: uid, označení, jistič, poloha zůstanou; p z knihovny, knih', po2.uid === pred2.uid && po2.ozn === pred2.ozn && po2.napajen === pred2.napajen && stable(po2.pos) === stable(pred2.pos) && po2.knih === 'vb-323' && po2.p.typ === 'VB-CEE 323' && po2.p.vyrobce === 'Výrobce B' && po2.p.kat === 'XZ', JSON.stringify(po2));
  check('výroba: výřez převzatý z knihovny, ruční rozteč zachovaná, žádná pomocná pole knihovny', po2.p.vyrez === '60' && po2.p.roztecSroubu === '55' && !('id' in po2.p) && !Object.keys(po2.p).some(k => k[0] === '_'), JSON.stringify(po2.p));
  check('okno se zavřelo, hláška s ZPĚT', await p.evaluate(() => !document.getElementById('modal-zs-vymena').classList.contains('open') && [...document.querySelectorAll('.toast')].some(t => /-XZ2 → Zásuvka CEE 32 A 230 V 3P/.test(t.innerText))));

  // ── 3. ZPĚT bajtově ──
  const d3a = await cist();
  await vyber(['z3']); await p.evaluate(() => { zsVymenaOtevrit('Z'); TD_AKCE.tdZsVymVybrat({ getAttribute: () => 'vb-325' }); }); await w(100);
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  check('výměna 2P+E → 5P se zapíše', await p.evaluate(() => zsZasNajit('z3').p.polyZ === '3P+N+E'));
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); document.body.focus(); }); await p.keyboard.press('Control+z'); await w(300);
  const d3b = await cist();
  check('Ctrl+Z vrátí výměnu — data bajtově jako před ní', stable(d3a) === stable(d3b), '');

  // ── 4. 5P → 4P s nataženými vodiči ──
  await p.evaluate(() => { zsZapojAuto(['z0']); document.querySelectorAll('.toast').forEach(t => t.remove()); }); await w(200);
  const v4a = await p.evaluate(() => zsVodice({ celo: __rz.celo }).filter(w => w.b.u === 'z0').map(w => w.uid + ':' + w.b.s));
  const sch4a = await p.evaluate(() => rozvSchemaListy(DOK_TYPY.zs.cist(dokForm())).map(l => l.svg).join(''));
  await vyber(['z0']); await p.evaluate(() => { zsVymenaOtevrit('Z'); TD_AKCE.tdZsVymVybrat({ getAttribute: () => 'vb-324' }); }); await w(150);
  const k4 = await p.evaluate(() => document.getElementById('zs-vym-zmeny').innerText), k4f = await p.evaluate(() => document.getElementById('zs-vym-obsah').innerText);
  check('5P → 4P: okno ukáže póly a schéma 3/N/PE → 3/PE a odpojení vodiče N (bez prázdného oddílu Výroba)', !/Výroba \(vrtací/.test(k4f) && /3\/N\/PE → 3\/PE/.test(k4) && /vodič N se odpojí – natažený vodič N se odstraní/.test(k4), k4);
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const v4b = await p.evaluate(() => zsVodice({ celo: __rz.celo }).filter(w => w.b.u === 'z0').map(w => w.uid + ':' + w.b.s));
  check('vodič N odstraněn, L1–L3 a PE zůstaly (stejné uid)', v4a.length === 5 && v4b.length === 4 && !v4b.some(x => /:N$/.test(x)) && v4b.every(x => v4a.includes(x)), v4a.join(',') + ' → ' + v4b.join(','));
  const z1 = await p.evaluate(() => dokKopie(zsZasNajit('z0')));
  check('průřez a ostatní údaje zásuvky zůstaly', z1.prurez === '6' && z1.ozn === '-XZ1' && z1.pos.x === 164 && z1.pos.y === 440, JSON.stringify(z1));
  const sch4b = await p.evaluate(() => rozvSchemaListy(DOK_TYPY.zs.cist(dokForm())).map(l => l.svg).join(''));
  check('schéma: u -XZ1 je teď „3/PE" místo „3/N/PE"', (sch4a.match(/3\/N\/PE/g) || []).length > (sch4b.match(/3\/N\/PE/g) || []).length && /3\/PE/.test(sch4b) && /-XZ1/.test(sch4b), '');

  // ── 5. 4P → 5P: přibude N, „Co ještě chybí" ──
  await p.evaluate(() => { zsVymenaOtevrit('Z', ['z0']); TD_AKCE.tdZsVymVybrat({ getAttribute: () => 'vb-325' }); }); await w(150);
  const k5 = await p.evaluate(() => document.getElementById('zs-vym-zmeny').innerText);
  check('4P → 5P: „přibude svorka N – vodič N je potřeba doplnit" a 3/PE → 3/N/PE', /přibude svorka N – vodič N je potřeba doplnit/.test(k5) && /3\/PE → 3\/N\/PE/.test(k5), k5);
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const ch5 = await p.evaluate(() => rzsKontrola().map(n => n.text).join(' | '));
  check('po výměně „Co ještě chybí": -XZ1: chybí vodič N.', /-XZ1: chybí vodič N\./.test(ch5), ch5.slice(0, 400));
  check('výřez a rozteč: ruční nebyly → z knihovny (70x70, 60x50)', await p.evaluate(() => { const q = zsZasNajit('z0').p; return q.vyrez === '70x70' && q.roztecSroubu === '60x50'; }));

  // ── 6. 2P+E → 5P na jednopólovém jističi (odvozené vodiče) ──
  await p.evaluate(() => { zsVymenaOtevrit('Z', ['z2']); TD_AKCE.tdZsVymVybrat({ getAttribute: () => 'vb-325' }); }); await w(150);
  const k6 = await p.evaluate(() => document.getElementById('zs-vym-zmeny').innerText);
  check('2P+E → 5P: Un 230 → 400 V s barvou, jistič 1pólový, přibudou L1–L3', /Un 230 → 400 V · barva 🔵 modrá \(230 V\) → 🔴 červená \(400 V\)/.test(k6) && /je 1pólový, nová zásuvka je trojfázová/.test(k6) && /přibude svorka L2/.test(k6), k6);
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const ch6 = await p.evaluate(() => rzsKontrola().filter(n => /XZ3/.test(n.text)).map(n => n.u + ':' + n.text).join(' | '));
  check('po výměně chyba „je 1pólový, ale zásuvka -XZ3 je 5P"', /chyba:.*1pólový, ale zásuvka -XZ3 je 5P/.test(ch6), ch6);
  const sv6 = await p.evaluate(() => zsVodiceRadky(DOK_TYPY.zs.cist(dokForm())).filter(r => /^-XZ3:/.test(r.do)).map(r => r.do).join(','));
  check('svorkový plán: -XZ3 má L1, L2, L3, N, PE se stejným označením', sv6 === '-XZ3:L1,-XZ3:L2,-XZ3:L3,-XZ3:N,-XZ3:PE', sv6);

  // ── 7. víc vybraných stejného typu ──
  await vyber(['z4', 'z5']); await w(200);
  const vb = p.locator('#rz-vlastnosti [data-action="tdZsVymena"]').first();
  check('víc vybraných stejného typu: „🔁 Vyměnit vybrané za…"', await vb.count() === 1 && /Vyměnit vybrané za/.test(await vb.innerText()));
  await vb.click(); await w(200);
  check('okno: titulek pro vybrané, nahoře domovní 16 A', await p.evaluate(() => /vybrané zásuvky/.test(document.getElementById('zs-vym-titul').textContent) && /Stejný druh \(domovní\) a In 16 A/.test(document.querySelector('.zs-vym-sk').textContent)));
  await p.locator('[data-action="tdZsVymVybrat"][data-kid="vb-dom"]').click(); await w(150); await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const z56 = await p.evaluate(() => ["z4", "z5"].map(u => { const z = zsZasNajit(u); if (!z) return "chybí " + u + " " + __rz.celo.zasuvky.map(q => q.uid).join(); return z.ozn + '|' + z.knih + '|' + z.p.typ + '|' + z.pos.x + ',' + z.pos.y; }));
  check('obě vyměněné, označení a polohy zůstaly', z56[0] === '-XZ5|vb-dom|VB-Z16|64,440' && z56[1] === '-XZ6|vb-dom|VB-Z16|264,440', z56.join(' ; '));
  await vyber(['z0', 'z4']); await w(200);
  check('různé typy ve výběru: tlačítko výměny se nenabízí', await p.locator('#rz-vlastnosti [data-action="tdZsVymena"]').count() === 0);

  // ── 7b. rámeček výběru nezakrývá popisek ani text pod zásuvkou (oba pohledy) ──
  for (const pohled of ['', 'zapojeni']) {
    const r = await p.evaluate(async (pohled) => {
      __rz.zsPohled = pohled || null; zsVyberNastavit(['z0']); rozvPohledVykreslit(); rozvVlastnostiVykreslit(); await new Promise(r => setTimeout(r, 150));
      const g = document.querySelector('#zs-celo [data-zasuvka="z0"]'), ram = g && g.querySelector('.zs-vybrana');
      if (!ram) return { ok: false, d: 'rámeček nenalezen' };
      const R = ram.getBoundingClientRect(), T = [...document.querySelectorAll('#zs-celo text')].filter(t => { const b = t.getBoundingClientRect(), q = g.querySelector('rect').getBoundingClientRect(); return Math.abs((b.left + b.right) / 2 - (q.left + q.right) / 2) < 2 && b.top > q.top - 40 && b.bottom < q.bottom + 40; });
      const uvnitr = T.every(t => { const b = t.getBoundingClientRect(); return b.left >= R.left - 0.5 && b.right <= R.right + 0.5 && b.top >= R.top - 0.5 && b.bottom <= R.bottom + 0.5; });
      const pod = [...g.children].indexOf(ram) < [...g.children].findIndex(e => e !== ram && e.tagName !== 'rect' || (e.tagName === 'rect' && e.getAttribute('fill') !== 'transparent' && e !== ram));
      __rz.zsPohled = null;
      return { ok: T.length >= 2 && uvnitr && pod, d: T.map(t => t.textContent).join(' | ') + ' · uvnitř ' + uvnitr + ' · pod ' + pod };
    }, pohled);
    check('rámeček výběru obepíná označení i text pod zásuvkou a kreslí se pod ní (' + (pohled || 'zvenku') + ')', r.ok, r.d);
  }

  // ── 8. výkres čela, vrtací plán ──
  const vy = await p.evaluate(() => { const d = DOK_TYPY.zs.cist(dokForm()); d.dokVyber = { vrtani: true }; const v = zsVrtaniSvg(d), c = zsCeloVykres(d, 0, 0, 280, 190); return { v: v.svg + "|" + v.meritko, c: typeof c === 'string' ? c : JSON.stringify(c) }; });
  check('výkres čela: všechna označení -XZ1…-XZ6 dál', ['-XZ1', '-XZ2', '-XZ3', '-XZ4', '-XZ5', '-XZ6'].every(o => vy.c.indexOf(o) !== -1), '');
  check('vrtací plán: -XZ1 výřez 70x70 a rozteč 60x50 z knihovny, -XZ2 výřez 60, poloha zůstala', /-XZ1/.test(vy.v) && /70x70/.test(vy.v) && /60x50/.test(vy.v) && />60</.test(vy.v) && /-XZ2/.test(vy.v) && />164</.test(vy.v), '');

  // ── 9. vidlice ──
  await p.evaluate(() => { const h = document.querySelector('.rz-hlavicka'); if (h) h.open = true; document.querySelectorAll('.toast').forEach(t => t.remove()); }); await w(150);
  const vbtn = p.locator('[data-action="tdZsVymena"][data-cil="V"]').first();
  check('hlavička: „🔁 Vyměnit vidlici za…"', await vbtn.count() === 1);
  const dv0 = await cist();
  await vbtn.scrollIntoViewIfNeeded(); await vbtn.click(); await w(200);
  const ov = await p.evaluate(() => ({ t: document.getElementById('zs-vym-titul').textContent, ids: [...document.querySelectorAll('#modal-zs-vymena [data-kid]')].map(e => e.getAttribute('data-kid')) }));
  check('okno vidlice nabízí jen vidlice (XP)', /vidlici/.test(ov.t) && ov.ids.includes('vb-xp-16') && ov.ids.every(i => /xp/.test(i)), ov.ids.join(','));
  await p.locator('[data-action="tdZsVymVybrat"][data-kid="vb-xp-16"]').click(); await w(150);
  const kv = await p.evaluate(() => document.getElementById('zs-vym-zmeny').innerText);
  check('vidlice 32 → 16 A: upozornění na In a na větší zásuvky', /In 32 → 16 A/.test(kv) && /mají větší In než nová vidlice/.test(kv), kv);
  await p.locator('#zs-vym-potvrdit').click(); await w(300);
  const dv1 = await cist();
  check('vidlice vyměněná, označení -XP1 zůstalo', dv1.vidlice.In === '16' && dv1.vidlice.ozn === '-XP1' && /VB-V165/.test(dv1.vidlice.typ) && dv1.vidlice.poly === '3P+N+E', JSON.stringify(dv1.vidlice));
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); }); await p.keyboard.press('Control+z'); await w(300);
  check('Ctrl+Z vrátí vidlici — data bajtově', stable(await cist()) === stable(dv0), '');

  // ── 10. dokončená zpráva / jen čtení: nic, uložení a otevření beze změny ──
  const ul = await p.evaluate(async () => { await dokUlozitOtevreny(); const u = __dokOtevreny.uid, d = dokKopie(DOK.dokumenty.find(x => x.uid === u).data); await dokOtevrit(u); await new Promise(r => setTimeout(r, 400)); return [d, DOK_TYPY.zs.cist(dokForm())]; }).then(([a, c]) => stable(a) === stable(c));
  check('uložená skříň po výměnách: otevření data nemění', ul);
  check('bez chyb v konzoli', !chyby.length, chyby.join(' | '));

  await b.close();
  res.forEach(r => console.log(r));
  console.log(res.filter(r => r.startsWith('✅')).length + ' / ' + res.length);
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
