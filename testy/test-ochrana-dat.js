// v9.159 — Ochrana technika před ztrátou dat, když prohlížeč smaže data webu.
// Okno „Program je prázdný" (obnova ze složky / Začít nový), záloha knihovny výrobců
// do složky jen při změně, nabídka knihovny po obnově, upozornění v Tvorbě dokumentace,
// přehled záloh v Nastavení a žádost o trvalé úložiště. Vše vymyšlená data.
process.env.OKNA_OBNOVY = '1';   // tenhle test okna zkouší — příznak, který je potlačuje, nedostane
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const W = ms => new Promise(r => setTimeout(r, ms));

const ZALOHA = (n, ts, knih) => ({ _format: 'revize-el-backup', _version: 1, _timestamp: ts,
  technik: { jmeno: 'Jan Vymyšlený' },
  archiv: Array.from({ length: n }, (_, i) => ({ uid: 'z' + i, typ: 'elektro', ev_cislo: 'RE-26-' + (100 + i), misto: 'Objekt ' + i, datum: '2026-11-01', stav: '', data: { typ: 'elektro', ev_cislo: 'RE-26-' + (100 + i), misto: 'Objekt ' + i } })),
  odberatele: [{ id: 'o1', nazev: 'Firma A' }], plan: { objekty: [{ id: 'p1', nazev: 'Budova 1' }] },
  dokumentace: { _format: 'revize-el-dokumentace', dokumenty: [{ uid: 'd1', typ: 'pouvv', cislo: 'POUVV-0001', data: {} }, { uid: 'd2', typ: 'rozv', cislo: 'ROZ-0001', data: {} }],
    rozvKnihovna: knih || [], rozvKnihovnaBezImportu: !knih } });
const POL = (i, v) => ({ id: 'k' + i, druh: 'pristroj', kat: 'FA', nazev: 'Jistič ' + i, vyrobce: v || 'Výrobce A', typ: 'T' + i, sirka: 1, zdroj: 'import' });
const KNIH = { _format: 'revize-el-knihovna-zaloha', _version: 1, datum: '2026-12-10T09:15:00.000Z', pocet: 3, polozky: [1, 2, 3].map(i => POL(i)) };

// Složka napodobená v paměti (sdílená mezi načteními stránky přes sessionStorage-free globál kontextu)
const SLOZKA_INIT = ([soubory]) => {
  navigator.serviceWorker.register = () => new Promise(() => {});
  window.__zapisy = {};
  const soub = window.__soubory = Object.assign({}, soubory);
  window.__slozka = { name: 'Revize zálohy', kind: 'directory',
    queryPermission: async () => 'granted', requestPermission: async () => 'granted',
    values: async function* () { for (const k of Object.keys(soub)) yield { kind: 'file', name: k }; },
    getFileHandle: async (n) => ({ getFile: async () => ({ text: async () => soub[n] }),
      createWritable: async () => { let b = ''; return { write: async x => { b = typeof x === 'string' ? x : await x.text(); }, close: async () => { soub[n] = b; window.__zapisy[n] = (window.__zapisy[n] || 0) + 1; } }; } }),
    removeEntry: async (n) => { delete soub[n]; } };
  window.showDirectoryPicker = async () => window.__slozka;
};

(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const chyby = [];
  const nova = async (soubory, vp) => {
    const ctx = await br.newContext({ viewport: vp || { width: 1300, height: 900 } });
    await ctx.addInitScript(SLOZKA_INIT, [soubory || {}]);
    const p = await ctx.newPage(); p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(URL); await p.waitForTimeout(1300);
    return { ctx, p };
  };
  const otevreno = p => p.evaluate(() => document.getElementById('modal-obnova').classList.contains('open'));
  const SOUB = {
    'revize-el-zaloha-2026-12-12_10-00.json': JSON.stringify(ZALOHA(5, '2026-12-12T09:00:00Z')),
    'revize-el-zaloha-2026-12-13_17-42.json': JSON.stringify(ZALOHA(23, '2026-12-13T16:42:00Z')),
    'revize-el-knihovna.json': JSON.stringify(KNIH), 'cizi.txt': 'x' };

  // ── A) prázdný program → obnova ze složky ──
  {
    const { ctx, p } = await nova(SOUB);
    check('prázdné úložiště → okno „Program je prázdný"', await otevreno(p) && /Program je prázdný/.test(await p.textContent('#obn-titul')));
    check('okno má dvě volby: Obnovit ze zálohy a Začít nový', await p.locator('#obn-obsah [data-action="tdObnVybrat"]').isVisible() && await p.locator('#obn-obsah [data-action="tdObnNovy"]').isVisible());
    await p.click('[data-action="tdObnVybrat"]'); await p.waitForTimeout(400);
    const n = await p.textContent('#obn-obsah');
    check('náhled vybere NEJNOVĚJŠÍ zálohu ze složky', /2026-12-13_17-42/.test(n), n.slice(0, 120));
    check('náhled ukáže počty: 23 revizí, 2 dokumenty, knihovna 3 položky, datum', /Revize v archivu\s*23/.test(n) && /tvorba dokumentace\)\s*2/.test(n) && /3 položky/.test(n) && /13\. 12\. 2026/.test(n), n);
    check('náhled řekne, že se složka nastaví pro automatické zálohy', /se zároveň nastaví pro automatické zálohy/.test(n));
    check('bez potvrzení se nic neobnoví', await p.evaluate(() => archiv.length === 0 && DOK.dokumenty.length === 0 && !backupDirHandle));
    await p.click('[data-action="tdObnZpet"]'); await p.waitForTimeout(200);
    check('Zpět vrátí na volbu a nic neobnoví', /Program je prázdný/.test(await p.textContent('#obn-titul')) && await p.evaluate(() => archiv.length === 0));
    await p.click('[data-action="tdObnVybrat"]'); await p.waitForTimeout(400);
    await p.click('[data-action="tdObnPotvrdit"]'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ a: archiv.length, d: DOK.dokumenty.length, k: DOK.rozvKnihovna.filter(x => x.zdroj === 'import').length,
      h: !!backupDirHandle && backupDirHandle.name, at: STORE.auto_zaloha_at, zap: Object.assign({}, window.__zapisy),
      t: document.getElementById('obn-titul').textContent, txt: document.getElementById('obn-obsah').textContent }));
    check('po potvrzení obnoveno: revize, dokumenty i knihovna výrobců', r.a === 23 && r.d === 2 && r.k === 3, JSON.stringify(r).slice(0, 200));
    check('složka nastavená pro automatické zálohy', r.h === 'Revize zálohy');
    const noveZal = Object.keys(r.zap).filter(k => /^revize-el-zaloha-/.test(k));
    check('hned po obnově proběhla automatická záloha do složky (čerstvý stav)', !!r.at && noveZal.length === 1, JSON.stringify(r.zap));
    check('knihovna obnovená ze složky se do ní hned znovu nezapisuje', !r.zap['revize-el-knihovna.json']);
    check('okno ukáže „Data obnovena" se souhrnem', /Data obnovena/.test(r.t) && /23 revizí, 2 dokumenty, knihovna výrobců \(3 položky\)/.test(r.txt), r.txt);
    await p.click('[data-action="tdObnZavrit"]');
    await p.evaluate(() => showScreen('nastaveni')); await p.waitForTimeout(500);
    const pr = await p.textContent('#zal-prehled');
    check('Nastavení po obnově: automatická záloha má datum, ne „zatím žádná"', !/automatická záloha: (zatím žádná|vypnuto)/.test(pr) && /\d+\. \d+\. 2026/.test(pr), pr);
    check('Nastavení: záloha knihovny s datem a počtem', /Záloha knihovny: 10\. 12\. 2026.*\(3 položky\)/.test(pr), pr);
    check('se zapnutou složkou žádná výzva', (await p.textContent('#zal-vyzva')).trim() === '');
    // druhé načtení: data jsou, okno se neukáže, data beze změny
    const pred = await p.evaluate(() => JSON.stringify([STORE.archiv, DOK.dokumenty, DOK.rozvKnihovna]));
    await p.reload(); await p.waitForTimeout(1300);
    check('po obnově (data v úložišti) se okno už neukáže', !(await otevreno(p)));
    check('pouhé otevření data nezmění', pred === await p.evaluate(() => JSON.stringify([STORE.archiv, DOK.dokumenty, DOK.rozvKnihovna])));
    await ctx.close();
  }

  // ── B) Začít nový ──
  {
    const { ctx, p } = await nova({});
    await p.click('[data-action="tdObnNovy"]'); await p.waitForTimeout(200);
    check('„Začít nový" okno zavře a nic jiného nedělá', !(await otevreno(p)) && await p.evaluate(() => archiv.length === 0 && STORE.zacit_novy === true));
    await p.reload(); await p.waitForTimeout(1300);
    check('po „Začít nový" se okno už neukáže (i s prázdným úložištěm)', !(await otevreno(p)));
    await ctx.close();
  }

  // ── C) uživatel s daty okno nikdy nevidí; příznak testů okno potlačí ──
  {
    const { ctx, p } = await nova({});
    await p.evaluate(() => { obnZavrit(); archiv.push({ uid: 'x1', typ: 'elektro', ev_cislo: 'RE-26-0001', misto: 'Dům', datum: '2026-12-01', stav: 'rozprac', data: { typ: 'elektro', ev_cislo: 'RE-26-0001', misto: 'Dům' } }); STORE.archiv = archiv; saveStore(); });
    await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(1300);
    check('uživatel se zprávou v archivu okno nevidí', !(await otevreno(p)));
    await ctx.close();
    const n2 = await nova({}); await n2.p.evaluate(() => { obnZavrit(); STORE.technik = { jmeno: 'Petr Test' }; saveStore(); });
    await n2.p.waitForTimeout(300); await n2.p.reload(); await n2.p.waitForTimeout(1300);
    check('uživatel jen s profilem technika okno nevidí', !(await otevreno(n2.p)));
    await n2.ctx.close();
    const n3 = await nova({}); await n3.p.evaluate(() => { obnZavrit(); localStorage.setItem('revize_el_test_bez_oken', '1'); });
    await n3.p.reload(); await n3.p.waitForTimeout(1300);
    check('příznak testů (localStorage) okno potlačí', !(await otevreno(n3.p)));
    await n3.ctx.close();
  }

  // ── D) záloha knihovny výrobců jen při změně ──
  {
    const { ctx, p } = await nova({});
    const r = await p.evaluate(async ([pol]) => {
      const W = ms => new Promise(r => setTimeout(r, ms));
      obnZavrit(); STORE.zacit_novy = true; saveStore();
      backupDirHandle = window.__slozka;
      const o = {};
      await autoZaloha(true);
      o.bezKnihovny = !window.__soubory['revize-el-knihovna.json'];
      DOK.rozvKnihovna.push({ id: 'vl1', druh: 'pristroj', kat: 'FA', nazev: 'Můj', sirka: 1, zdroj: 'vlastni' }); rozvKnihovnaZmenena(); await W(2200);
      o.jenVlastni = !window.__soubory['revize-el-knihovna.json'];
      pol.forEach(x => DOK.rozvKnihovna.push(x)); rozvKnihovnaZmenena(); await W(2200);
      const k = window.__soubory['revize-el-knihovna.json'];
      o.zapsano = !!k && JSON.parse(k).pocet === 2 && JSON.parse(k).polozky.every(x => x.zdroj === 'import');
      o.zapisu1 = window.__zapisy['revize-el-knihovna.json'];
      // běžné uložení dat a automatická záloha → knihovna se nezapisuje
      archiv.push({ uid: 'y', typ: 'elektro', ev_cislo: 'RE-26-0009', misto: 'X', datum: '2026-12-01', stav: '', data: {} }); STORE.archiv = archiv; saveStore();
      await autoZaloha(true); await autoZaloha(false); await W(2200);
      o.zapisu2 = window.__zapisy['revize-el-knihovna.json'];
      // úprava vlastní položky (import se nezměnil) → nic
      DOK.rozvKnihovna[0].nazev = 'Můj 2'; rozvKnihovnaZmenena(); await W(2200);
      o.zapisu3 = window.__zapisy['revize-el-knihovna.json'];
      // změna importu → zapíše se
      DOK.rozvKnihovna.push(Object.assign({}, pol[0], { id: 'k9', typ: 'T9' })); rozvKnihovnaZmenena(); await W(2200);
      o.zapisu4 = window.__zapisy['revize-el-knihovna.json'];
      o.pocet4 = JSON.parse(window.__soubory['revize-el-knihovna.json']).pocet;
      // smazání všech výrobců → dobrá záloha se prázdnou nepřepíše
      DOK.rozvKnihovna = DOK.rozvKnihovna.filter(x => x.zdroj !== 'import'); rozvKnihovnaZmenena(); await W(2200);
      o.zapisu5 = window.__zapisy['revize-el-knihovna.json'];
      o.pocet5 = JSON.parse(window.__soubory['revize-el-knihovna.json']).pocet;
      o.stav = [STORE.knih_zaloha_at, STORE.knih_zaloha_pocet];
      return o;
    }, [[POL(1), POL(2)]]);
    check('bez importované knihovny se soubor knihovny nezapíše', r.bezKnihovny && r.jenVlastni);
    check('změna importované knihovny → revize-el-knihovna.json s importovanými položkami', r.zapsano && r.zapisu1 === 1, JSON.stringify(r));
    check('automatická záloha dat knihovnu znovu nezapisuje', r.zapisu2 === 1);
    check('úprava vlastní položky knihovnu nezapisuje', r.zapisu3 === 1);
    check('další změna importu se zapíše (přepíše tentýž soubor)', r.zapisu4 === 2 && r.pocet4 === 3);
    check('prázdná knihovna dobrou zálohu nepřepíše', r.zapisu5 === 2 && r.pocet5 === 3);
    await ctx.close();
  }

  // ── E) obnova automatické zálohy bez knihovny (tlačítko v Nastavení) → nabídka knihovny ──
  {
    const { ctx, p } = await nova({ 'revize-el-knihovna.json': JSON.stringify(KNIH) });
    await p.evaluate(() => { obnZavrit(); backupDirHandle = window.__slozka; });
    await p.evaluate(async z => { obnovZeZalohy(z); await new Promise(r => setTimeout(r, 200)); await TD_AKCE.tdObnPotvrdit(); }, ZALOHA(4, '2026-12-13T10:00:00Z')); await p.waitForTimeout(600);
    const t = await p.evaluate(() => ({ o: document.getElementById('modal-obnova').classList.contains('open'), t: document.getElementById('obn-titul').textContent, x: document.getElementById('obn-obsah').textContent }));
    check('po obnově zálohy bez knihovny se nabídne „Obnovit i knihovnu výrobců"', t.o && /knihovna výrobců/i.test(t.t) && /Obnovit i knihovnu výrobců/.test(t.x), JSON.stringify(t));
    check('nabídka našla zálohu knihovny ve složce (datum, počet)', /revize-el-knihovna\.json/.test(t.x) && /10\. 12\. 2026/.test(t.x) && /Položek\s*3/.test(t.x), t.x);
    check('bez potvrzení knihovna obnovená není', await p.evaluate(() => DOK.rozvKnihovna.filter(x => x.zdroj === 'import').length === 0));
    await p.click('[data-action="tdObnKnihObnovit"]'); await p.waitForTimeout(400);
    check('„Obnovit i knihovnu výrobců" vrátí importované položky', await p.evaluate(() => DOK.rozvKnihovna.filter(x => x.zdroj === 'import').length === 3));
    await ctx.close();
    // bez složky: nabídka výběru souboru a obnova ze souboru
    const n2 = await nova({});
    await n2.p.evaluate(() => obnZavrit());
    await n2.p.evaluate(async z => { obnovZeZalohy(z); await new Promise(r => setTimeout(r, 200)); await TD_AKCE.tdObnPotvrdit(); }, ZALOHA(2, '2026-12-13T10:00:00Z')); await n2.p.waitForTimeout(500);
    check('bez složky nabídka nabízí složku i soubor', await n2.p.locator('[data-action="tdObnKnihSlozka"]').isVisible() && await n2.p.locator('[data-action="tdObnKnihSoubor"]').isVisible());
    const [fc] = await Promise.all([n2.p.waitForEvent('filechooser'), n2.p.click('[data-action="tdObnKnihSoubor"]')]);
    await fc.setFiles({ name: 'revize-el-knihovna.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(KNIH)) });
    await n2.p.waitForTimeout(400);
    check('soubor knihovny → náhled s počtem, ještě neobnoveno', /Položek\s*3/.test(await n2.p.textContent('#obn-obsah')) && await n2.p.evaluate(() => DOK.rozvKnihovna.length === 0));
    await n2.p.click('[data-action="tdObnKnihObnovit"]'); await n2.p.waitForTimeout(400);
    check('knihovna obnovená ze souboru', await n2.p.evaluate(() => DOK.rozvKnihovna.filter(x => x.zdroj === 'import').length === 3));
    // ruční záloha s knihovnou → žádná nabídka
    await n2.p.evaluate(() => obnZavrit());
    await n2.p.evaluate(async z => { obnovZeZalohy(z); await new Promise(r => setTimeout(r, 200)); await TD_AKCE.tdObnPotvrdit(); }, ZALOHA(2, '2026-12-13T10:00:00Z', [POL(7)])); await n2.p.waitForTimeout(500);
    check('záloha s knihovnou výrobců nabídku neukáže', !(await otevreno(n2.p)));
    await n2.ctx.close();
  }

  // ── F) Tvorba dokumentace: upozornění ──
  {
    const { ctx, p } = await nova({});
    await p.evaluate(() => { obnZavrit(); STORE.zacit_novy = true; saveStore(); showScreen('dokumentace'); dokOtevritSeznam('rozv'); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const d = document.getElementById('dok-knihovna-karta'); if (d) d.open = true; });
    const t = await p.evaluate(() => { const e = document.querySelector('#rz-sprava .rz-knih-chybi'); return e ? e.textContent : ''; });
    check('bez knihovny výrobců: „Knihovna výrobců není načtená" s Obnovit / Nahrát CSV', /není načtená/.test(t) && /Obnovit ze zálohy/.test(t) && /Nahrát CSV/.test(t), t);
    await p.evaluate(async () => { await dokNovy('rozv'); }); await p.waitForTimeout(600);
    check('upozornění i v editoru rozvaděče nad knihovnou', await p.locator('#screen-dok-form .rz-knih-chybi').isVisible());
    await p.click('#screen-dok-form .rz-knih-chybi [data-action="tdRKnihObnovit"]'); await p.waitForTimeout(400);
    check('„Obnovit ze zálohy" otevře okno knihovny', await otevreno(p) && /Obnovit knihovnu výrobců/.test(await p.textContent('#obn-titul')));
    await p.evaluate(() => obnZavrit());
    await p.evaluate(() => { DOK.rozvKnihovna.push({ id: 'k1', druh: 'pristroj', kat: 'FA', nazev: 'J', vyrobce: 'Výrobce A', typ: 'T1', sirka: 1, zdroj: 'import' }); rozvKnihovnaZmenena(); });
    await p.waitForTimeout(300);
    check('po načtení knihovny upozornění zmizí', await p.locator('.rz-knih-chybi').count() === 0);
    await ctx.close();
  }

  // ── G) Nastavení: výzva a trvalé úložiště ──
  for (const povoli of [false, true]) {
    const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.addInitScript(([pov]) => {
      navigator.serviceWorker.register = () => new Promise(() => {});
      window.showDirectoryPicker = async () => ({});
      let trv = false;
      const st = navigator.storage;
      st.persisted = async () => trv; st.estimate = async () => ({ usage: 1048576, quota: 1e9 });
      st.persist = async () => { window.__persistKlik = (window.__persistKlik || 0) + 1; if (window.__poStartu && pov) trv = true; return trv; };
    }, [povoli]);
    const p = await ctx.newPage(); p.on('pageerror', e => chyby.push(e.message));
    await p.goto(URL); await p.waitForTimeout(1300);
    await p.evaluate(() => { obnZavrit(); window.__poStartu = true; showScreen('nastaveni'); }); await p.waitForTimeout(400);
    if (!povoli) {
      const v = await p.textContent('#zal-vyzva');
      check('bez složky výrazná výzva „Zapněte automatické zálohy…" s tlačítkem', /Zapněte automatické zálohy do složky – jinak můžete o data přijít/.test(v) && await p.locator('#zal-vyzva [data-action="vybratSlozkuZaloh"]').isVisible());
      const pr = await p.textContent('#zal-prehled');
      check('přehled: trvalé ne, automatická záloha vypnuto, knihovna není načtená', /Trvalé úložiště: ne/.test(pr) && /automatická záloha: vypnuto/.test(pr) && /knihovna výrobců není načtená/.test(pr), pr);
    }
    check('„Trvalé úložiště: ne" → tlačítko Požádat o trvalé úložiště' + (povoli ? ' (povolí)' : ''), await p.locator('#btn-persist').isVisible());
    await p.click('#btn-persist'); await p.waitForTimeout(400);
    const pr2 = await p.textContent('#zal-prehled');
    if (povoli) check('povoleno → hned „Trvalé úložiště: ano"', /Trvalé úložiště: ano/.test(pr2) && !(await p.locator('#btn-persist').count()), pr2);
    else check('nepovoleno → „prohlížeč nepovolil – zapněte automatické zálohy, jsou jediná ochrana"', /prohlížeč nepovolil – zapněte automatické zálohy, jsou jediná ochrana/.test(pr2), pr2);
    await ctx.close();
  }

  // ── H) bez výběru složky (Firefox, iOS): výběr souboru zálohy ──
  {
    const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); delete window.showDirectoryPicker; });
    const p = await ctx.newPage(); p.on('pageerror', e => chyby.push(e.message));
    await p.goto(URL); await p.waitForTimeout(1300);
    check('bez výběru složky okno nabízí soubor zálohy', await otevreno(p) && /soubor zálohy/.test(await p.textContent('#obn-obsah')));
    const [fc2] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-action="tdObnVybrat"]')]);
    await fc2.setFiles({ name: 'revize-el-zaloha-2026-12-13_17-42.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(ZALOHA(7, '2026-12-13T16:42:00Z'))) });
    await p.waitForTimeout(400);
    check('soubor → náhled (7 revizí), bez potvrzení nic', /Revize v archivu\s*7/.test(await p.textContent('#obn-obsah')) && await p.evaluate(() => archiv.length === 0));
    await p.click('[data-action="tdObnPotvrdit"]'); await p.waitForTimeout(600);
    check('po potvrzení obnoveno a nabídnuta knihovna', await p.evaluate(() => archiv.length === 7) && /knihovna výrobců/i.test(await p.textContent('#obn-titul')));
    await ctx.close();
  }

  check('žádná chyba stránky', chyby.length === 0, chyby.join(' | '));
  await br.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
