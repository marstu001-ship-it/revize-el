// Tvorba dokumentace se ukládá STEJNĚ jako revize (2026-12-07): jen tlačítkem
// 💾 Uložit (Ctrl+S), odchod s neuloženými změnami přes tentýž modal jako
// u revizí (Zůstat / Zahodit / Uložit a odejít), koncept bokem pro obnovu
// po pádu, tisk a náhled PDF dokument uloží. K tomu modal v revizích i při
// odchodu do Nastavení a Novinek. Vše vymyšlené (byt 3+1, zásuvková skříň ZS1).
const { chromium } = require('./pw');
const path = require('path');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));
const KON = 'revize_el_dok_koncept';   // čte se uvnitř stránky (v labu ho blok oddělení přesměruje)

async function stranka(ctx) {
  const p = await ctx.newPage();
  p.__err = []; p.__dotazy = []; p.__odpovedi = [];
  p.on('pageerror', e => p.__err.push(e.message));
  p.on('dialog', d => { p.__dotazy.push(d.message()); const a = p.__odpovedi.length ? p.__odpovedi.shift() : true; a ? d.accept() : d.dismiss(); });
  await p.goto(URL); await w(1200);
  await vlozit(p);
  return p;
}
async function vlozit(p) {
  await p.evaluate('window.__rozvByt = ' + require('./rozvadec-byt.js').toString());
  await p.evaluate('window.__zs = ' + require('./zasuvkova-skrin.js').toString());
}
async function kontext(b) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route(/cdnjs\.cloudflare\.com\/.*\/(jspdf\.umd\.min\.js|html2canvas\.min\.js)$/, r => r.fulfill({
    path: path.join(__dirname, 'knihovny', r.request().url().split('/').pop()), contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch (e) {} });
  return ctx;
}
const st = p => p.evaluate(K => {
  const o = window.__dokOtevreny, b = document.getElementById('dok-btn-ulozit');
  const z = o && DOK.dokumenty.find(x => x.uid === o.uid);
  let kon = {}; try { kon = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) {}
  return { dirty: typeof dokNeulozeno === 'function' && dokNeulozeno(), btn: b ? b.textContent : '', cls: b ? b.className : '',
    stav: (document.getElementById('dok-stav') || {}).textContent || '', vDok: !!z, ozn: z ? z.data.oznaceni : null,
    kon: o ? !!kon[o.uid] : false, konOzn: o && kon[o.uid] ? kon[o.uid].data.oznaceni : null,
    akt: (document.querySelector('.screen.active') || {}).id, modal: document.getElementById('modal-leave-form').classList.contains('open'),
    mNadpis: document.getElementById('leave-form-title').textContent, mZahodit: document.getElementById('leave-form-discard').textContent };
}, KON);
const pis = (p, v) => p.evaluate(v => { const e = dokForm().querySelector('[data-dk="oznaceni"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);

(async () => {
  const b = await chromium.launch();
  const ctx = await kontext(b);
  const p = await stranka(ctx);

  // ── 1. nový dokument, změna se sama neuloží ─────────────────────────────
  await p.evaluate(async () => { await dokNovy('rozv'); });
  await w(500);
  let s = await st(p);
  check('nový dokument: nic neuloženého, disketka „💾 Uložit" bez tečky', !s.dirty && s.btn === '💾 Uložit' && !/dirty/.test(s.cls), JSON.stringify(s));
  await pis(p, 'RH1');
  await p.evaluate(() => { rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); __rozvByt(); });
  await w(1800);
  s = await st(p);
  check('změna: disketka zlatá „💾 Uložit •", stav „● neuložené změny"', s.dirty && s.btn === '💾 Uložit •' && /dirty/.test(s.cls) && /neuložené změny/.test(s.stav), JSON.stringify(s));
  check('změna se BEZ tlačítka neuloží (ani po 1,8 s)', !s.vDok, JSON.stringify(s));
  check('koncept pro obnovu po pádu je bokem (localStorage)', s.kon && s.konOzn === 'RH1', JSON.stringify(s));

  // ── 2. modal u nového dokumentu ─────────────────────────────────────────
  await p.click('[data-action="tdZpetNaSeznam"]'); await w(300);
  s = await st(p);
  check('odchod z nového dokumentu: modal „Rozepsaný dokument" s „Zahodit dokument"', s.modal && /Rozepsaný dokument/.test(s.mNadpis) && /Zahodit dokument/.test(s.mZahodit), JSON.stringify(s));
  await p.click('#modal-leave-form [data-action="leaveFormStay"]'); await w(200);
  s = await st(p);
  check('Zůstat: modal zavřený, editor zůstal, nic se neuložilo', !s.modal && s.akt === 'screen-dok-form' && !s.vDok && s.dirty, JSON.stringify(s));

  // ── 3. 💾 Uložit ─────────────────────────────────────────────────────────
  await p.click('#dok-btn-ulozit'); await w(500);
  s = await st(p);
  check('💾 Uložit: dokument v DOK, koncept smazaný, disketka „💾 Uloženo"', s.vDok && s.ozn === 'RH1' && !s.kon && !s.dirty && s.btn === '💾 Uloženo', JSON.stringify(s));
  check('stav „✓ Uloženo HH:MM"', /✓ Uloženo \d{1,2}:\d{2}/.test(s.stav), s.stav);
  const uid = await p.evaluate(() => __dokOtevreny.uid);

  // ── 4. Zahodit změny ─────────────────────────────────────────────────────
  await pis(p, 'RH-ZAHODIT'); await w(900);
  await p.click('[data-action="tdZpetNaSeznam"]'); await w(300);
  s = await st(p);
  check('odchod z uloženého: modal „Neuložené změny" s „Zahodit změny"', s.modal && /Neuložené změny/.test(s.mNadpis) && /Zahodit změny/.test(s.mZahodit), JSON.stringify(s));
  await p.click('#leave-form-discard'); await w(400);
  const zah = await p.evaluate((a) => { const z = DOK.dokumenty.find(x => x.uid === a.uid); let k = {}; try { k = JSON.parse(localStorage.getItem(a.K) || '{}'); } catch (e) {}
    return { ozn: z.data.oznaceni, kon: !!k[a.uid], akt: document.querySelector('.screen.active').id }; }, { uid, K: KON });
  check('Zahodit změny: v DOK zůstala uložená verze, koncept smazaný, jsem na seznamu', zah.ozn === 'RH1' && !zah.kon && zah.akt === 'screen-dok-seznam', JSON.stringify(zah));

  // ── 5. Uložit a odejít ──────────────────────────────────────────────────
  await p.evaluate(async u => { await dokOtevrit(u); }, uid); await w(500);
  await pis(p, 'RH2'); await w(300);
  await p.click('[data-action="tdZpetNaSeznam"]'); await w(300);
  await p.click('#modal-leave-form [data-action="leaveFormSave"]'); await w(800);
  const ul = await p.evaluate(u => ({ ozn: DOK.dokumenty.find(x => x.uid === u).data.oznaceni, akt: document.querySelector('.screen.active').id }), uid);
  check('Uložit a odejít: uloženo a jsem na seznamu', ul.ozn === 'RH2' && ul.akt === 'screen-dok-seznam', JSON.stringify(ul));

  // ── 6. modal i při odchodu do Nastavení / Novinek ───────────────────────
  await p.evaluate(async u => { await dokOtevrit(u); }, uid); await w(500);
  await pis(p, 'RH3'); await w(300);
  await p.click('button[data-action="nastaveni"]'); await w(300);
  s = await st(p);
  check('dokument → ⚙ Nastavení: modal, obrazovka se nezměnila', s.modal && s.akt === 'screen-dok-form', JSON.stringify(s));
  await p.click('#modal-leave-form [data-action="leaveFormStay"]'); await w(200);
  await p.click('#btn-novinky'); await w(300);
  s = await st(p);
  check('dokument → 📰 Novinky: modal', s.modal && s.akt === 'screen-dok-form', JSON.stringify(s));
  await p.click('#modal-leave-form [data-action="leaveFormStay"]'); await w(200);

  // ── 7. tisk a náhled PDF dokument ULOŽÍ (jako revize) ──────────────────
  const tisky = [['dokNahled', 'RH-PDF'], ['tdRStitek', 'RH-STITEK'], ['tdRPopisky', 'RH-POPISKY'], ['tdRSchPdf', 'RH-SCHEMA'], ['tdRNavod', 'RH-NAVOD']];
  for (const [fn, v] of tisky) {
    await pis(p, v); await w(900);
    const pred = await st(p);
    await p.evaluate(async fn => { if (fn === 'dokNahled') await dokNahled(); else await TD_AKCE[fn](); }, fn); await w(700);
    const r = await p.evaluate(a => { const z = DOK.dokumenty.find(x => x.uid === a.uid); let k = {}; try { k = JSON.parse(localStorage.getItem(a.K) || '{}'); } catch (e) {}
      return { ozn: z.data.oznaceni, kon: !!k[a.uid], akt: document.querySelector('.screen.active').id, dirty: dokNeulozeno() }; }, { uid, K: KON });
    check('tisk ' + fn + ': dokument se uložil a koncept smazal', pred.dirty && pred.kon && r.ozn === v && !r.kon && !r.dirty && r.akt === 'screen-dok-pdf', JSON.stringify(r));
    await p.evaluate(() => { TD_AKCE.tdPdfZpet(); }); await w(400);
  }
  // náhled PDF beze změny nic nezapíše
  const predTisk = await p.evaluate(u => JSON.stringify(DOK.dokumenty.find(x => x.uid === u)), uid);
  await p.evaluate(async () => { await dokNahled(); }); await w(600); await p.evaluate(() => TD_AKCE.tdPdfZpet()); await w(300);
  const poTisk = await p.evaluate(async u => { await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === u)); }, uid);
  check('náhled PDF beze změny: uložená data bajtově stejná (ani čas úpravy)', poTisk === predTisk, poTisk.length + ' / ' + predTisk.length);

  // ── 8. otevření beze změny: data i disketka beze změny ─────────────────
  const pred8 = await p.evaluate(async u => { await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === u)); }, uid);
  await p.evaluate(async () => { showScreen('home'); }); await w(200);
  await p.evaluate(async u => { await dokOtevrit(u); }, uid); await w(600);
  for (const z of ['sch', 'dok', 'navrh']) { await p.evaluate(z => rozvZalozkaNastavit(z), z); await w(600); }
  await p.evaluate(() => document.querySelectorAll('#dok-form-obsah details').forEach(d => { d.open = true; })); await w(900);
  s = await st(p);
  check('otevření + návštěva záložek: nic neuloženého, disketka bez tečky', !s.dirty && s.btn === '💾 Uložit', JSON.stringify(s));
  await p.click('#dok-btn-ulozit'); await w(400);
  const po8 = await p.evaluate(async u => { await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === u)); }, uid);
  check('otevření beze změny (i 💾 Uložit navíc): uložená data bajtově stejná', po8 === pred8, po8.length + ' / ' + pred8.length);
  await p.click('[data-action="tdZpetNaSeznam"]'); await w(300);
  s = await st(p);
  check('odchod bez změn: žádný modal', !s.modal && s.akt === 'screen-dok-seznam', JSON.stringify(s));

  // ── 9. pád: zavřít okno bez uložení → nabídka obnovy ───────────────────
  await p.evaluate(async u => { await dokOtevrit(u); }, uid); await w(500);
  await pis(p, 'RH-PAD'); await w(200);   // koncept dopíše pagehide
  const p2 = await stranka(ctx);   // nové okno (jiná sessionStorage) se ptá
  await p.close({ runBeforeUnload: false }); await w(300);
  await p2.reload(); await w(1800); await vlozit(p2);
  const ob = await p2.evaluate(u => ({ akt: document.querySelector('.screen.active').id, ozn: (dokForm().querySelector('[data-dk="oznaceni"]') || {}).value,
    dirty: dokNeulozeno(), ul: DOK.dokumenty.find(x => x.uid === u).data.oznaceni }), uid);
  check('po pádu: nabídka obnovy jmenuje dokument', p2.__dotazy.some(t => /neuložený rozepsaný dokument/.test(t) && /RH-PAD/.test(t)), JSON.stringify(p2.__dotazy));
  check('obnoveno: editor s rozepsanou hodnotou, neuloženo, uložená verze nedotčená', ob.akt === 'screen-dok-form' && ob.ozn === 'RH-PAD' && ob.dirty && ob.ul === 'RH-NAVOD', JSON.stringify(ob));
  await p2.click('#dok-btn-ulozit'); await w(500);
  const ob2 = await p2.evaluate(a => { let k = {}; try { k = JSON.parse(localStorage.getItem(a.K) || '{}'); } catch (e) {} return { ozn: DOK.dokumenty.find(x => x.uid === a.uid).data.oznaceni, kon: !!k[a.uid] }; }, { uid, K: KON });
  check('obnovený dokument uložen tlačítkem, koncept smazaný', ob2.ozn === 'RH-PAD' && !ob2.kon, JSON.stringify(ob2));

  // ── 10. obnovení téhož okna (F5) → bez dotazu ───────────────────────────
  await pis(p2, 'RH-F5'); await w(900);
  p2.__dotazy = [];
  await p2.reload(); await w(1800); await vlozit(p2);
  const f5 = await p2.evaluate(() => ({ akt: document.querySelector('.screen.active').id, ozn: (dokForm().querySelector('[data-dk="oznaceni"]') || {}).value, dirty: dokNeulozeno() }));
  check('F5 v témže okně: dokument se vrátí BEZ dotazu, rozepsaný a neuložený', f5.akt === 'screen-dok-form' && f5.ozn === 'RH-F5' && f5.dirty && !p2.__dotazy.length, JSON.stringify(f5) + ' ' + JSON.stringify(p2.__dotazy));
  p2.__odpovedi = [true];   // Zahodit přes modal
  await p2.click('[data-action="tdZpetNaSeznam"]'); await w(300); await p2.click('#leave-form-discard'); await w(300);

  // ── 11. zásuvková skříň (druhý typ) ─────────────────────────────────────
  await p2.evaluate(async () => { await __zs(); }); await w(600);
  s = await st(p2);
  const zsUid = await p2.evaluate(() => __dokOtevreny.uid);
  check('zásuvková skříň: po uložení čisto', s.vDok && !s.dirty, JSON.stringify(s));
  await pis(p2, 'ZS-ZMENA'); await w(1200);
  s = await st(p2);
  check('zásuvková skříň: změna se sama neuloží, disketka zlatá', s.dirty && s.ozn === 'ZS1' && /dirty/.test(s.cls), JSON.stringify(s));
  await p2.evaluate(async () => { await TD_AKCE.tdZsStitky(); }); await w(600);
  let zr = await p2.evaluate(u => ({ ozn: DOK.dokumenty.find(x => x.uid === u).data.oznaceni, dirty: dokNeulozeno() }), zsUid);
  check('zásuvková skříň: štítky čela dokument uloží', zr.ozn === 'ZS-ZMENA' && !zr.dirty, JSON.stringify(zr));
  await p2.evaluate(() => TD_AKCE.tdPdfZpet()); await w(300);
  await pis(p2, 'ZS-POUC'); await w(300);
  await p2.evaluate(async () => { await TD_AKCE.tdZsPouceni(); }); await w(600);
  zr = await p2.evaluate(u => ({ ozn: DOK.dokumenty.find(x => x.uid === u).data.oznaceni, dirty: dokNeulozeno() }), zsUid);
  check('zásuvková skříň: předání a poučení dokument uloží', zr.ozn === 'ZS-POUC' && !zr.dirty, JSON.stringify(zr));
  await p2.evaluate(() => TD_AKCE.tdPdfZpet()); await w(300);
  const zsPred = await p2.evaluate(u => JSON.stringify(DOK.dokumenty.find(x => x.uid === u)), zsUid);
  await p2.evaluate(async u => { showScreen('home'); await dokOtevrit(u); }, zsUid); await w(800);
  for (const z of ['sch', 'dok', 'navrh']) { await p2.evaluate(z => rozvZalozkaNastavit(z), z); await w(500); }
  await w(800);
  s = await st(p2);
  const zsPo = await p2.evaluate(async u => { await dokNacist(); return JSON.stringify(DOK.dokumenty.find(x => x.uid === u)); }, zsUid);
  check('zásuvková skříň: otevření beze změny — data bajtově stejná, disketka bez tečky', zsPo === zsPred && !s.dirty, s.btn);

  // ── 12. dvě okna ────────────────────────────────────────────────────────
  const pB = await stranka(ctx);
  await pB.evaluate(async u => { await dokOtevrit(u); }, zsUid); await w(600);
  await pis(p2, 'ZS-OKNO-A'); await p2.click('#dok-btn-ulozit'); await w(1200);
  let ob3 = await pB.evaluate(() => ({ ozn: dokForm().querySelector('[data-dk="oznaceni"]').value, dirty: dokNeulozeno() }));
  check('dvě okna: druhé okno bez změn si uložený dokument načte', ob3.ozn === 'ZS-OKNO-A' && !ob3.dirty, JSON.stringify(ob3));
  await pis(pB, 'ZS-OKNO-B'); await w(300);
  await pis(p2, 'ZS-OKNO-A2'); await p2.click('#dok-btn-ulozit'); await w(1200);
  ob3 = await pB.evaluate(() => ({ ozn: dokForm().querySelector('[data-dk="oznaceni"]').value, dirty: dokNeulozeno() }));
  check('dvě okna: rozepsané změny v druhém okně se nezahodí', ob3.ozn === 'ZS-OKNO-B' && ob3.dirty, JSON.stringify(ob3));
  await pB.close({ runBeforeUnload: false });

  // ── 13. revize: modal i u Nastavení a Novinek, náhled PDF bez modalu ───
  await p2.evaluate(() => { showScreen('home'); }); await w(200);
  if ((await st(p2)).modal) { await p2.click('#leave-form-discard'); await w(300); }
  await p2.evaluate(() => { novaZprava('elektro'); }); await w(600);
  await p2.evaluate(() => { const e = document.getElementById('f_misto'); e.value = 'Rodinný dům Vymyšlená 1'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await w(300);
  await p2.click('button[data-action="nastaveni"]'); await w(300);
  let rv = await st(p2);
  check('revize → ⚙ Nastavení: modal „Rozepsaná zpráva"', rv.modal && /Rozepsaná zpráva/.test(rv.mNadpis) && /Zahodit zprávu/.test(rv.mZahodit) && rv.akt === 'screen-form', JSON.stringify(rv));
  await p2.click('#modal-leave-form [data-action="leaveFormStay"]'); await w(200);
  await p2.click('#btn-novinky'); await w(300);
  rv = await st(p2);
  check('revize → 📰 Novinky: modal, Zůstat drží formulář', rv.modal && rv.akt === 'screen-form', JSON.stringify(rv));
  await p2.click('#modal-leave-form [data-action="leaveFormStay"]'); await w(200);
  rv = await st(p2);
  check('revize: po Zůstat jsem dál ve formuláři', !rv.modal && rv.akt === 'screen-form', JSON.stringify(rv));
  await p2.click('#btn-novinky'); await w(300);
  await p2.click('#leave-form-discard'); await w(400);
  rv = await st(p2);
  check('revize: Zahodit zprávu → Novinky', !rv.modal && rv.akt === 'screen-novinky', JSON.stringify(rv));
  await p2.evaluate(() => { novaZprava('elektro'); }); await w(600);
  await p2.evaluate(() => { const e = document.getElementById('f_misto'); e.value = 'Byt Vymyšlená 2'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await w(300);
  await p2.click('button[data-action="nastaveni"]'); await w(300);
  await p2.click('#modal-leave-form [data-action="leaveFormSave"]'); await w(600);
  rv = await st(p2);
  const vArchivu = await p2.evaluate(() => archiv.some(z => z.misto === 'Byt Vymyšlená 2'));
  check('revize: Uložit a odejít → zpráva v archivu a Nastavení', !rv.modal && rv.akt === 'screen-nastaveni' && vArchivu, JSON.stringify(rv));
  await p2.evaluate(() => { novaZprava('elektro'); }); await w(600);
  await p2.evaluate(() => { const e = document.getElementById('f_misto'); e.value = 'Byt Vymyšlená 3'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await w(300);
  await p2.evaluate(() => { showScreen('pdf'); }); await w(300);
  rv = await st(p2);
  check('revize: přechod na náhled PDF bez modalu', !rv.modal && rv.akt === 'screen-pdf', JSON.stringify(rv));

  check('bez chyb v konzoli', !p2.__err.length && !p.__err.length, p.__err.concat(p2.__err).join(' | '));
  await b.close();
  console.log(res.join('\n'));
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error(e); process.exit(1); });
