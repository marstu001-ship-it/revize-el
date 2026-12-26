// v9.177 — E) vybavovací proud se znaménkem (barvy měření), F) jednotka v hlavičce sloupce při vložení
// z Excelu. Vymyšlená data. Proti staré verzi: PORT=8902 (musí selhat).
const { chromium } = require('./pw');
const PORT = process.env.PORT || 8901;
const res = []; const check = (n, ok, d) => res.push((ok ? '✅' : '❌') + ' ' + n + (d !== undefined && d !== '' ? ' — ' + d : ''));

(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const ctx = await br.newContext({ viewport: { width: 1400, height: 950 } });
  await ctx.addInitScript(() => { navigator.serviceWorker.register = () => new Promise(() => {}); });
  const p = await ctx.newPage(); const chyby = []; p.on('pageerror', e => chyby.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { novaZprava('elektro'); showScreen('form'); switchTab(document.querySelector('.tab-btn[data-tab="mereni"]') || document.querySelector('[data-tab="mereni"]')); });

  // ═══ E) VYBAVOVACÍ PROUD SE ZNAMÉNKEM ════════════════════════════════
  const barvy = (typ, hodnoty) => p.evaluate(([typ, hodnoty]) => {
    const tb = document.querySelector('#rozvadece-container tbody'); tb.innerHTML = '';
    const b = document.createElement('button'); b.dataset.rozvadec = tb.closest('[data-rozvadec-id]').getAttribute('data-rozvadec-id'); addRcdRow(b);
    const tr = tb.querySelector('tr[data-rowtype="rcd-header"]'); const sel = tr.querySelector('select'); sel.value = typ; rcdTypZmenen(sel);
    const h = tb.querySelector('tr[data-rowtype="rcd-header"]'); fillCilovyInput(h, 5).value = '0,03'; const inp = fillCilovyInput(h, 11);
    return hodnoty.map(x => { inp.value = x; mezPrepocet(); const td = inp.closest('td'); return x + '=' + (inp.value !== x ? 'ZMĚNA' : td.classList.contains('mz-ok') ? 'ok' : td.classList.contains('mz-chyba') ? 'ne' : '-'); }).join(' ');
  }, [typ, hodnoty]);
  let b = await barvy('A', ['45', '>45', '>42', '>41', '42', '<10,5', '<9', '<11', '10,5', '10,4', '25', '> 45 mA', '>0,05 A', 'x']);
  check('E typ A 30 mA', b === '45=ne >45=ne >42=ne >41=- 42=ok <10,5=ne <9=ne <11=- 10,5=ok 10,4=ne 25=ok > 45 mA=ne >0,05 A=ne x=-', b);
  b = await barvy('AC', ['>30', '>29', '30', '<15', '<16', '15', '14']);
  check('E typ AC 30 mA', b === '>30=ne >29=- 30=ok <15=ne <16=- 15=ok 14=ne', b);

  // ═══ F) JEDNOTKA V HLAVIČCE ══════════════════════════════════════════
  const vloz = (text, upr) => p.evaluate(([text, upr]) => {
    const tb = document.querySelector('#rozvadece-container tbody'); tb.innerHTML = '';
    vlozitMereniOtevrit({ text });
    const v = {}; v.mapa = __vlozeni.mapa.map(i => i === null ? '-' : TEREN_KOLONKY[i].klic).join();
    if (upr) (new Function(upr))();
    v.nahled = Array.from(document.querySelectorAll('#vm-tabulka tbody tr')).map(t => Array.from(t.children).slice(1).map(c => c.innerText.replace(/\s+/g, ' ').trim()));
    v.prep = Array.from(document.querySelectorAll('#vm-tabulka .vlj-prep')).map(x => x.innerText.trim()); v.upoz = Array.from(document.querySelectorAll('.vlj-upoz')).map(x => x.innerText).join(' ');
    vlozitMereniPotvrdit();
    v.data = getData().rozvadece[0].mereni; return v;
  }, [text, upr || '']);
  const sl = (v, k) => v.data.map(m => m[k]).join('|');
  let v = await vloz('Název\tZs (mΩ)\nTrouba\t350\nMyčka\t>999\nPračka\t0,35 Ω\nSušička\t1 200\nLedá\tneměřeno');
  check('F Zs (mΩ) 350 → 0,35', sl(v, 'zsm') === '0,35|>0,999|0,35 Ω|1,2|neměřeno', sl(v, 'zsm'));
  check('F náhled ukáže převod', v.nahled[0] && v.nahled[0][1] === '350 mΩ → 0,35 Ω' && v.nahled[2][1] === '0,35 Ω', JSON.stringify(v.nahled.map(x => x[1])));
  v = await vloz('Název\tRiso [GΩ]\tRpe (mΩ)\ttvyp (s)\tIsc (A)\tIn (mA)\nA\t1,5\t120\t0,025\t6000\t16000');
  check('F sloupce s jednotkou se poznají', v.mapa === 'n,riso,rpe,cas,isc,a', v.mapa);
  check('F převod na jednotky programu', v.data[0] && [v.data[0].riso, v.data[0].rpe, v.data[0].cas, v.data[0].isc, v.data[0].a].join('|') === '1500|0,12|25|6|16', JSON.stringify(v.data[0]));
  v = await vloz('Název\tRiso (MΩ)\tZs (Ω)\tVyp. (mA)\tčas (ms)\nA\t200\t0,45\t21\t18');
  check('F stejná jednotka = beze změny, bez přepínače', v.data[0] && [v.data[0].riso, v.data[0].zsm, v.data[0].vyp, v.data[0].cas].join('|') === '200|0,45|21|18' && !v.prep.length, JSON.stringify(v.prep));
  v = await vloz('Název\tRiso (kΩ)\tRiso\nA\t500\t');
  check('F Riso (kΩ) → MΩ', sl(v, 'riso') === '0,5', sl(v, 'riso'));
  v = await vloz('Název\tCh.\tIΔn (mA)\nFI1\tAC\t30\nFI2\tA\t1000\nFA3\tB\t30\nFI4\tA\t0,1 A');
  check('F IΔn (mA) u chráničů i jističe s chráničem', v.mapa === 'n,ch,idn' && v.data.filter(m => m.idn).map(m => m.idn).join('|') === '0,03|1|0,03|0,1', v.data.filter(m => m.idn).map(m => m.idn).join('|'));
  v = await vloz('Název\tZs (mΩ)\nA\t350', "document.querySelector('.vlj-zap').click()");
  check('F převod jde u sloupce vypnout', sl(v, 'zsm') === '350' && v.nahled[0][1] === '350', sl(v, 'zsm') + ' / ' + v.nahled[0][1]);
  v = await vloz('Název\tRiso (mΩ)\tZs (kV)\nA\t500\t0,4');
  check('F nepatřičná jednotka se nepřevede a upozorní', sl(v, 'riso') === '500' && sl(v, 'zsm') === '0,4' && /Riso \(mΩ\)/.test(v.upoz) && /Zs \(kV\)/.test(v.upoz), v.upoz);
  v = await vloz('Název\tZs (mΩ)\nA\t0,4/0,5');
  check('F nečitelná hodnota se nechá a označí', sl(v, 'zsm') === '0,4/0,5' && /⚠/.test(v.nahled[0][1]) && /nejde převést 1 hodnota/.test(v.upoz), v.upoz);
  v = await vloz('Název\tRiso (L-PE)\tPopis (kabel)\tZs (MOHM)\tRpe (mohm)\nA\t1\t2\t3\t400');
  check('F závorka bez jednotky se nehádá, MOHM a mohm se liší', v.mapa === 'n,-,-,zsm,rpe' && sl(v, 'zsm') === '3' && sl(v, 'rpe') === '0,4', v.mapa + ' ' + sl(v, 'zsm') + ' ' + sl(v, 'rpe'));
  v = await vloz('Název\tZs (mΩ)\nA\t350', "var s = document.querySelectorAll('.vm-mapa')[1]; s.value = '9'; s.dispatchEvent(new Event('change', { bubbles: true }))");
  check('F po přemapování se převádí na jednotku nového sloupce', sl(v, 'rpe') === '0,35' && v.prep.length === 1 && v.nahled[0][1] === '350 mΩ → 0,35 Ω', sl(v, 'rpe'));
  v = await vloz('Název\tUt (mV)\tVyp. (µA)\tčas (µs)\nA\t500\t21000\t25000');
  check('F napětí, mikroampéry, mikrosekundy', v.data[0] && [v.data[0].ut, v.data[0].vyp, v.data[0].cas].join('|') === '0,5|21|25', JSON.stringify([v.data[0].ut, v.data[0].vyp, v.data[0].cas]));
  const x = await p.evaluate(() => { const tb = document.querySelector('#rozvadece-container tbody'); tb.innerHTML = ''; vlozitMereniOtevrit({});
    vlozitZListu([{ nazev: 'L', radky: [['Místo', 'X'], ['Název obvodu', 'Rpe (mΩ)', 'Riso [GΩ]'], ['A', '80', '2']] }], 'a.xlsx'); vlozitMereniPotvrdit(); const m = getData().rozvadece[0].mereni[0]; return m.rpe + '|' + m.riso; });
  check('F totéž při načtení .xlsx', x === '0,08|2000', x);

  check('žádná chyba stránky', chyby.length === 0, chyby.join(' | '));
  await br.close();
  console.log(res.join('\n'));
  process.exit(res.some(x => x.startsWith('❌')) ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.log('CRASH ' + e.message); process.exit(1); });
