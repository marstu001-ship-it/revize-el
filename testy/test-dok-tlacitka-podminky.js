// Tlačítka „🌡 Tisk protokolu zkoušky" a „⚠ Tisk štítku UPS" na záložce Dokumenty
// se ukazují jen za svých podmínek (oprava v9.166). Dřív je CSS .rz-dok-tisk2
// {display:inline-flex} ukazovalo vždy, i s atributem hidden.
//  - rozvaděč bez UPS a bez protokolu zkoušky: obě tlačítka schovaná,
//  - po zvolení „ventilátor" (výpočet nelze → protokol) a „UPS: ano": obě vidět,
//  - rozvaděč s přístrojem kategorie UP otevřený znovu: štítek UPS vidět hned.
// Na v9.165 padá (PORT=8902). Vše vymyšlené (rozvadec-byt.js).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901, URL = 'http://127.0.0.1:' + PORT + '/index.html';
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d ? ' — ' + d : ''));
const w = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  const err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(URL); await w(1200);
  await p.evaluate(async (src) => {
    if (typeof dokUlozitZmeny === 'function') await dokUlozitZmeny();
    await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n')); eval('(' + src + ')')();
    rozvZalozkaNastavit('dok');
  }, require('./rozvadec-byt.js').toString());
  await w(500);
  const vid = () => p.evaluate(() => {
    const v = s => { const e = document.querySelector('#rz-pan-dok ' + s); return !!(e && e.offsetParent && e.getBoundingClientRect().width > 0); };
    return { otz: v('.otz-tisk-btn'), ups: v('.otz-ups-btn'), dxf: v('.rz-dok-dxf-btn'), stitek: v('.rz-dok-stitek-btn') };
  });
  let s = await vid();
  check('bez UPS a bez protokolu: „Tisk protokolu zkoušky" není vidět', !s.otz);
  check('bez UPS a bez protokolu: „Tisk štítku UPS" není vidět', !s.ups);
  check('ostatní tlačítka v řadě vidět jsou (Tisk štítku, Stáhnout pro CAD)', s.stitek && s.dxf);

  // Podmínky splněné: ventilátor (výpočet nelze → protokol zkoušky) a UPS: ano
  await p.evaluate(() => {
    const f = dokForm(), nast = (sel, v) => { const e = f.querySelector(sel); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    nast('[data-dk="otepleni.vetrani"]', 'ventilator');
    nast('[data-dk="zalozniZdroj"]', 'ano');
  });
  await w(500);
  s = await vid();
  check('s ventilátorem: „Tisk protokolu zkoušky" je vidět', s.otz);
  check('s UPS: „Tisk štítku UPS" je vidět', s.ups);

  // UPS znovu „ne" → schová se
  await p.evaluate(() => { const e = dokForm().querySelector('[data-dk="zalozniZdroj"]'); e.value = 'ne'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  await w(400);
  s = await vid();
  check('UPS „ne": štítek UPS se zase schová', !s.ups);

  // Rozvaděč s přístrojem kategorie UP (bez slova v názvu) otevřený znovu
  await p.evaluate(async () => {
    await dokUlozitZmeny(); await dokNovy('rozv'); rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
    const it = rozvKnihovnaVse().filter(x => x.druh === 'pristroj' && x.kat === 'UP')[0]
      || { id: 'test-up', druh: 'pristroj', kat: 'UP', nazev: 'Zařízení G', vyrobce: 'Výrobce A', sirka: 4 };
    if (it.id === 'test-up') { DOK.rozvKnihovna = (DOK.rozvKnihovna || []).concat([it]); rozvKnihovnaZmenena(); }
    rozvVlozit(it.id, 0, 0);
    await dokUlozitZmeny();
    const uid = window.__dokOtevreny.uid; await dokOtevrit(uid); rozvZalozkaNastavit('dok');
  });
  await w(600);
  s = await vid();
  check('rozvaděč s přístrojem UP po otevření: „Tisk štítku UPS" je vidět', s.ups);
  check('…a bez ventilátoru „Tisk protokolu zkoušky" vidět není', !s.otz);

  check('bez chyb na stránce', !err.length, err.join(' | '));
  await b.close();
  res.forEach(r => console.log(r));
  console.log(res.filter(r => r.startsWith('✅')).length + ' ✅ / ' + res.filter(r => r.startsWith('❌')).length + ' ❌');
  process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.error('SELHALO', e); process.exit(1); });
