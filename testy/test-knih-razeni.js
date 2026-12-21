// Řazení výsledků hledání v knihovně podle relevance (v9.165, 2026-12-17). Filtrování se nemění,
// mění se jen pořadí: 1 typ / obj. č. přesně, 2 začíná dotazem, 3 vše v typu / řadě / obj. č.,
// 4 vše mimo poznámku, 5 jen přes poznámku. Uvnitř úrovně pořadí knihovny. Knihovna vymyšlená:
// řada „LSN" je v knihovně PŘED „LPN" a má v poznámce „nástupce LPN → LTN" (dřív LSN nahoře).
// SNIMKY=<složka> uloží snímky panelu knihovny pro „lpn", „lpn b16", „apn"
// (PREDTIM=1 jen snímky, bez kontrol — pro porovnání se starou verzí).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, STARA = process.env.STARA_PORT || 8902;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

function knihovna() {
  const K = [], fa = (rada, In, ch, poly, extra) => Object.assign({ druh: 'pristroj', kat: 'FA', vyrobce: 'Výrobce T', rada, poly: String(poly), In, char: ch, sirka: +poly || 1,
    typ: rada + '-' + In + ch + '-' + poly, nazev: 'Jistič ' + rada + ' ' + ch + In + ' ' + poly + 'P', zdroj: 'import' }, extra || {});
  // LSN nejdřív, s poznámkou o LPN
  [6, 10, 13, 16, 20, 25].forEach(In => ['B', 'C'].forEach(ch => [1, 3].forEach(p => K.push(fa('LSN', In, ch, p, { pozn: 'nástupce LPN → LTN' })))));
  // APN jen zmíněná v poznámce LTN, které jsou před APN
  [10, 16].forEach(In => K.push(fa('LTN', In, 'B', 1, { pozn: 'dříve APN' })));
  [6, 10, 16, 20].forEach((In, i) => K.push(fa('LPN', In, 'B', 1, { obj: '0099.' + (1600 + i) })));
  K.push(fa('LPN', 16, 'C', 1)); K.push(fa('LPN', 16, 'B', 3));
  [10, 16].forEach(In => K.push(fa('APN', In, 'B', 1)));
  return K.map((x, i) => Object.assign(x, { id: 'kr' + i }));
}

(async () => {
  const b = await chromium.launch();
  const otevri = async port => {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } });
    await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
    const p = await ctx.newPage(); p.__err = [];
    p.on('pageerror', e => p.__err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://127.0.0.1:' + port + '/index.html'); await w(900);
    await p.evaluate(async K => { if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny(); await dokNovy('rozv'); DOK.rozvKnihovna = K; rozvKnihovnaZmenena(); }, knihovna());
    await w(300);
    await p.click('[data-action="tdRTab"][data-tab="pristroje"]'); await w(150);
    return p;
  };
  const hledej = async (p, q) => {
    await p.fill('#rz-hledat', q); await w(250);
    return p.evaluate(q => {
      const f = Object.assign({}, __rzF, { q, limit: 9999 });
      // vestavěné položky přidané po staré verzi se z porovnání vynechávají (v9.169: vypínač / přepínač mimo rozvaděč)
      const s = rozvFiltrovat(rozvKnihovnaVse(), f).filter(it => ['v-vn-vyp'].indexOf(it.id) === -1);
      return { typy: s.map(it => it.typ), pocet: s.length, dom: [...document.querySelectorAll('#rz-seznam .rz-polozka b')].map(x => x.textContent) };
    }, q);
  };
  const snimky = async (p, pref) => {
    if (!process.env.SNIMKY) return;
    for (const q of ['lpn', 'lpn b16', 'apn']) {
      await hledej(p, q);
      const el = await p.$('.rz-knihovna') || await p.$('#rz-seznam');
      await el.screenshot({ path: process.env.SNIMKY + '/' + pref + '-' + q.replace(/\s+/g, '_') + '.png' });
    }
  };

  const p = await otevri(PORT);
  await snimky(p, process.env.PREDTIM ? 'pred' : 'po');
  if (process.env.PREDTIM) { await b.close(); console.log('snímky před změnou uloženy'); return; }

  // počty u staré verze (filtrování se nesmí změnit)
  let stara = null;
  try { stara = await otevri(STARA); } catch (e) { stara = null; }
  const DOTAZY = ['', 'lpn', 'lpn-16b-1', 'lpn b16', '0099.1602', '00991602', 'nastupce', 'apn', 'jistic', 'ltn', 'c16', 'xyz'];
  const R = {}, S = {};
  for (const q of DOTAZY) { R[q] = await hledej(p, q); if (stara) S[q] = await hledej(stara, q); }

  const lpn = R['lpn'].typy, prvniLsn = lpn.findIndex(t => /^LSN/.test(t)), posledniLpn = lpn.map(t => /^LPN/.test(t)).lastIndexOf(true);
  check('„lpn": první výsledek je LPN', /^LPN/.test(lpn[0]), lpn.slice(0, 3).join(','));
  check('„lpn": všechny LSN až za všemi LPN', prvniLsn > posledniLpn && posledniLpn >= 0, 'poslední LPN ' + posledniLpn + ', první LSN ' + prvniLsn);
  check('„lpn": uvnitř LPN i LSN zůstává pořadí knihovny', (() => { const K = knihovna().map(x => x.typ), ix = lpn.map(t => K.indexOf(t));
    const lp = ix.filter((_, i) => /^LPN/.test(lpn[i])), ls = ix.filter((_, i) => /^LSN/.test(lpn[i]));
    return [lp, ls].every(a => a.every((v, i) => !i || a[i - 1] < v)); })());
  check('„lpn-16b-1": první je přesně LPN-16B-1', R['lpn-16b-1'].typy[0] === 'LPN-16B-1', R['lpn-16b-1'].typy.slice(0, 3).join(','));
  check('„lpn b16": první je LPN-16B-1 (typ začíná prvním slovem), LSN až za LPN', R['lpn b16'].typy[0] === 'LPN-16B-1' &&
    R['lpn b16'].typy.findIndex(t => /^LSN/.test(t)) > R['lpn b16'].typy.map(t => /^LPN/.test(t)).lastIndexOf(true), R['lpn b16'].typy.join(','));
  check('dotaz obj. číslem „0099.1602" i „00991602": ta položka je první', R['0099.1602'].typy[0] === 'LPN-16B-1' && R['00991602'].typy[0] === 'LPN-16B-1',
    R['0099.1602'].typy[0] + ' / ' + R['00991602'].typy[0]);
  check('„apn": první jsou APN, LTN s poznámkou „dříve APN" až za nimi', /^APN/.test(R['apn'].typy[0]) && /^LTN/.test(R['apn'].typy[R['apn'].pocet - 1]), R['apn'].typy.join(','));
  const K = knihovna().map(x => x.typ), vse = (await p.evaluate(() => rozvFiltrovat(rozvKnihovnaVse(), Object.assign({}, __rzF, { q: '', limit: 9999 })).filter(it => it.id !== 'v-vn-vyp').map(it => it.typ)));
  check('prázdný dotaz: pořadí beze změny (vestavěné a za nimi knihovna v pořadí)', JSON.stringify(vse.filter(t => K.indexOf(t) !== -1)) === JSON.stringify(K) && R[''].pocet === vse.length);
  const jenPozn = R['nastupce'].typy;
  check('slovo jen v poznámkách „nastupce": všechny LSN, v pořadí knihovny', jenPozn.length === 24 && JSON.stringify(jenPozn) === JSON.stringify(K.filter(t => /^LSN/.test(t))), jenPozn.length);
  if (stara) {
    const lisi = DOTAZY.filter(q => R[q].pocet !== S[q].pocet || JSON.stringify(R[q].typy.slice().sort()) !== JSON.stringify(S[q].typy.slice().sort()));
    check('počet i sada výsledků u všech ' + DOTAZY.length + ' dotazů stejné jako ve staré verzi (' + STARA + ')', !lisi.length, lisi.join(',') || DOTAZY.map(q => q + ':' + R[q].pocet).join(' '));
    check('„nastupce" a prázdný dotaz: i pořadí stejné jako ve staré verzi', JSON.stringify(R['nastupce'].typy) === JSON.stringify(S['nastupce'].typy) && JSON.stringify(R[''].typy) === JSON.stringify(S[''].typy));
  } else check('stará verze nedostupná — počty proti ' + STARA + ' nekontrolovány', false);
  check('obrazovka ukazuje totéž pořadí jako rozvFiltrovat („lpn")', JSON.stringify(R['lpn'].dom.slice(0, 5)) === JSON.stringify(
    await p.evaluate(() => rozvFiltrovat(rozvKnihovnaVse(), Object.assign({}, __rzF, { q: 'lpn' })).slice(0, 5).map(rozvNazev))), R['lpn'].dom.slice(0, 3).join(' | '));

  // oblíbená: zůstává nahoře jen uvnitř své úrovně (prázdný dotaz = nahoře jako dřív)
  const obl = await p.evaluate(() => { const lsn = rozvKnihovnaVse().find(x => x.typ === 'LSN-16B-1'); DOK.rozvOblibene = [lsn.id];
    const a = rozvFiltrovat(rozvKnihovnaVse(), Object.assign({}, __rzF, { q: '' })).map(x => x.typ), b = rozvFiltrovat(rozvKnihovnaVse(), Object.assign({}, __rzF, { q: 'lpn' })).map(x => x.typ);
    DOK.rozvOblibene = []; return { a0: a[0], lsnPrvni: b.indexOf('LSN-16B-1'), lsnOst: b.findIndex(t => /^LSN/.test(t)), lpnPosl: b.map(t => /^LPN/.test(t)).lastIndexOf(true) }; });
  check('oblíbená položka: bez dotazu nahoře, s dotazem první ve své úrovni (ne nad lepší shodou)', obl.a0 === 'LSN-16B-1' && obl.lsnPrvni === obl.lsnOst && obl.lsnPrvni > obl.lpnPosl, JSON.stringify(obl));

  // správa knihovny a výměna zásuvky řadí stejně
  const sp = await p.evaluate(() => { __rzSF.q = 'lpn'; const s = rozvSpravaFiltrovat(rozvKnihovnaVse().filter(x => x.zdroj !== 'vestaveny')).map(x => x.typ); __rzSF.q = ''; return s; });
  check('správa knihovny: „lpn" — první LPN, LSN až za LPN', /^LPN/.test(sp[0]) && sp.findIndex(t => /^LSN/.test(t)) > sp.map(t => /^LPN/.test(t)).lastIndexOf(true), sp.slice(0, 3).join(','));
  const zs = await p.evaluate(() => {
    const zas = (typ, In, pozn, i) => ({ id: 'zsr' + i, druh: 'pristroj', kat: 'XZ', vyrobce: 'Výrobce T', typ, In, ue: 400, druhZas: 'cee', polyZ: '5P', ip: 'IP44', sirka: '', zdroj: 'import', pozn });
    const sada = [zas('ZK-16', 16, 'náhrada za ZQ-32', 1), zas('ZK-32', 32, 'náhrada za ZQ-32', 2), zas('ZQ-32', 32, '', 3), zas('ZQ-16', 16, '', 4)];
    DOK.rozvKnihovna = DOK.rozvKnihovna.concat(sada); rozvKnihovnaZmenena();
    const r = zsVymKandidati({ druhZas: 'cee', In: 32 }, 'XZ', 'zq-32').map(k => k.it.typ + ':' + k.sk);
    DOK.rozvKnihovna = DOK.rozvKnihovna.filter(x => !/^zsr/.test(x.id)); rozvKnihovnaZmenena(); return r;
  });
  check('výměna zásuvky: v oddílu „stejný druh a In" je přesná shoda ZQ-32 před ZK-32 (jen poznámka)', zs[0] === 'ZQ-32:0' && zs[1] === 'ZK-32:0', zs.join(','));

  // pomocná pole: v knihovně jsou, do kopie se nedostanou
  const kop = await p.evaluate(() => { const it = rozvKnihovnaVse().find(x => x.typ === 'LPN-16B-1'); const k = rozvKopieZKnihovny(it);
    return { pom: Object.keys(it).filter(k => k.charAt(0) === '_'), kop: Object.keys(k).filter(k => k.charAt(0) === '_') }; });
  check('kopie položky do návrhu nemá žádné pole s podtržítkem (v knihovně jsou: ' + kop.pom.join(', ') + ')', kop.kop.length === 0 && kop.pom.length >= 3, kop.kop.join(','));
  const vlozeno = await p.evaluate(() => { rozvSkrinNastavit(rozvKnihovnaVse().find(x => x.druh === 'skrin')); const it = rozvKnihovnaVse().find(x => x.typ === 'LPN-16B-1'); rozvVlozit(it.id, 0); const x = __rz.rady[0].prvky.find(x => x.knih === it.id);
    return x ? Object.keys(x.p).filter(k => k.charAt(0) === '_').join(',') : 'nevloženo'; });
  check('přístroj vložený z knihovny do řady nemá v `p` pole s podtržítkem', vlozeno === '', vlozeno);

  // výkon: 15 000 položek
  const cas = await p.evaluate(() => {
    const V = []; for (let i = 0; i < 15000; i++) V.push({ id: 'v' + i, druh: 'pristroj', kat: 'FA', vyrobce: 'Výrobce ' + (i % 7), rada: ['LSN', 'LPN', 'LTN', 'APN'][i % 4], typ: ['LSN', 'LPN', 'LTN', 'APN'][i % 4] + '-' + (i % 63) + 'B-1',
      obj: String(1000 + i), poly: '1', In: i % 63, char: 'B', sirka: 1, zdroj: 'import', pozn: i % 4 === 0 ? 'nástupce LPN → LTN' : '' });
    DOK.rozvKnihovna = V; rozvKnihovnaZmenena();
    __rozvKnihovnaVseCache = null; let t0 = performance.now(); rozvKnihovnaVse(); const priprava = performance.now() - t0;
    const m = {};
    ['lpn', 'lpn b16', '1500', 'nastupce', 'l'].forEach(q => { const f = Object.assign({}, __rzF, { q }); rozvFiltrovat(rozvKnihovnaVse(), f);
      const t = performance.now(); let n = 0; for (let k = 0; k < 5; k++) n = rozvFiltrovat(rozvKnihovnaVse(), f).length; m[q] = { ms: +((performance.now() - t) / 5).toFixed(1), n }; });
    return { priprava: +priprava.toFixed(1), m };
  });
  const max = Math.max.apply(null, Object.values(cas.m).map(x => x.ms));
  check('výkon: filtrace + řazení nad 15 000 položkami pod 60 ms na dotaz (nejhorší ' + max + ' ms, příprava mezipaměti ' + cas.priprava + ' ms)', max < 60, JSON.stringify(cas.m));

  check('bez chyb na stránce', !p.__err.length, p.__err.join(' | '));
  await b.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})();
