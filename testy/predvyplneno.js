// Porovnání nové zprávy s verzí do v9.183, která výsledky předvyplňovala („Vyhovuje", „schopno", spotřebič V).
// STARE_VYSLEDKY (spustit ve stránce hned po novaZprava) vyplní v nové verzi tytéž hodnoty, porovnává se pak
// tatáž zpráva. Ve starší verzi neudělá nic.
const STARE_VYSLEDKY = `if (typeof VYB_ZKOUSKY !== 'undefined') {
  ['f_prohlídka', 'f_zkouseni'].concat(VYB_ZKOUSKY.map(k => 'zk_' + k)).forEach(i => { document.getElementById(i).value = 'Vyhovuje'; });
  document.getElementById('f_celkovy_vysledek').value = 'schopno';
  document.querySelectorAll('#spotrebice-body tr').forEach(t => { delete t.dataset.bezv; ['chod', 'hodnoceni'].forEach(k => { t.querySelector('[data-k="' + k + '"]').value = 'V'; }); });
}`;
// Verze do v9.183 přidala otevřením do dat zprávy jiného typu skrytý prázdný řádek spotřebiče. Odstraní se
// přesně tenhle jeden řádek, cokoli jiného v seznamu zůstane a porovná se.
const RADEK = '{"nazev":"","oznaceni":"","vyrobce":"","rok":"","vyrcislo":"","trida":"","skupina":"","un":"","in":"","pn":"","sestava":"P","delka":"","rpe":"","riso":"","metoda":"V","imA":"","bmn":"","chod":"V","hodnoceni":"V","zavady":""}';
const bezSkrytehoRadku = j => j.split('"seznam":[' + RADEK + ']').join('"seznam":[]');
// Vědomá výjimka v9.185: seznam „Provedené zkoušky" v kapitole 1 se u elektro a strojů skládá podle výsledků.
// Vyjme se přesně tenhle seznam (konec bloku kapitoly 1), všechno ostatní se dál porovnává znak po znaku.
const bezSeznamuZkousek = h => h.replace(/<br><br><strong>Provedené zkoušky dle ČSN (?:33 2000-6 ed\.2 čl\. 6\.4\.3|EN 60204-1 ed\.3 čl\. 18):<\/strong>[^<]*(?=<\/div>)/g, '')
  .replace(/Provedené zkoušky dle ČSN (?:33 2000-6 ed\.2 čl\. 6\.4\.3|EN 60204-1 ed\.3 čl\. 18):\n[\s\S]*?(?=\n\s*2\.\s*CHARAKTERISTIKA)/gi, '');   // totéž v innerText
// Kratší seznam zkoušek může ušetřit stranu, a pak se liší jen počet listů, čísla stran a místo zlomu. Porovnává se proto
// obsah všech stran spojený za sebou (HTML znak po znaku, tedy text, tabulky, styl i pořadí): bez počtu listů, bez čísla
// strany a s tabulkami, které zlom rozdělil, složenými zpátky. Záhlaví a zápatí (bez čísla strany) se přidají jednou na konec.
// o.bezMezni: věty pod měřením stroje (vědomá výjimka v9.185) — jen pro starší verzi u zprávy bez naměřených hodnot;
// vyjme se přesně tenhle blok a musí tam být právě jednou.
const spojStrany = (page, html, o) => page.evaluate(([html, o]) => {
  const t = document.createElement('template'); t.innerHTML = html; const strany = [...t.content.querySelectorAll('.a4')];
  if (!strany.length) return 'ŽÁDNÉ STRANY';
  const kraje = new Set(), vse = document.createElement('div');
  strany.forEach(s => {
    const c = s.querySelector('.a4-content'), typ = s.className;
    if (!c) { vse.appendChild(s); return; }
    const k = s.cloneNode(true); k.querySelector('.a4-content').remove(); const b = k.querySelectorAll('.a4-header .a4-hbox')[1]; if (b) b.textContent = b.textContent.replace(/^\d{3}\/\d{3}$/, '#');
    kraje.add(typ + '|' + k.innerHTML);
    if (/a4-titulni|a4-landscape/.test(typ)) vse.appendChild(c); else while (c.firstChild) vse.appendChild(c.firstChild);
  });
  vse.querySelectorAll('[data-pocet-listu]').forEach(x => { x.textContent = '#'; });
  const dily = {}; vse.querySelectorAll('table[data-tab-id]').forEach(x => {
    const id = x.getAttribute('data-tab-id'); x.removeAttribute('data-tab-id');
    if (x.hasAttribute('data-pokracovani') && dily[id]) { const cil = dily[id].tBodies[dily[id].tBodies.length - 1]; [...x.tBodies].forEach(b => { while (b.rows.length) cil.appendChild(b.rows[0]); }); x.remove(); } else dily[id] = x;
  });
  // kapitola odsunutá na novou stranu přijde o horní mezeru
  vse.querySelectorAll('[data-p2sec] > .sec-head').forEach(x => { x.style.marginTop = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); });
  // obal kapitoly nebo stroje (sám nic netiskne) zmizí, když je vyšší než strana
  vse.querySelectorAll('div[data-p2sec],div.stroj-blok-pdf').forEach(x => { if (x.attributes.length === 1) x.replaceWith(...x.childNodes); });
  if (o.bezMezni) {
    const v = [...vse.querySelectorAll('div')].filter(x => x.textContent === 'Mezní hodnoty: izolační odpor měřen při 500 V DC, nejmenší přípustná hodnota 1 MΩ (čl. 18.3). Spojitost ochranného obvodu ověřena zkušebním proudem podle čl. 18.2.2.');
    if (v.length !== 1) return 'VĚTY POD MĚŘENÍM STROJE: ' + v.length + '×'; v[0].remove();
  }
  return vse.innerHTML + '\n§ZÁHLAVÍ A ZÁPATÍ§\n' + [...kraje].sort().join('\n');
}, [html, o || {}]).then(bezSeznamuZkousek);
// Od v9.185 se vydání PDF ptá na nevyplněné kusové ověření. Testy, které zkouší něco jiného, si ho vyplní jako technik
// (spustit ve stránce s otevřenou záložkou Dokumenty).
const KOV_VYPLNIT = `(() => {
  const dk = (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  ROZV_KO_POLOZKY.forEach(q => dk('ko.v.' + rozvKoKlic(q.cl), 'vyhovuje'));
  dk('ko.p.k11_6', 'zkontrolováno 12 spojů'); dk('ko.metoda', 'A'); dk('ko.a.i', '3,5'); dk('ko.a.v', 'vyhovuje'); dk('ko.zkousel.datum', '2026-12-30');
})()`;
module.exports = { STARE_VYSLEDKY, bezSkrytehoRadku, bezSeznamuZkousek, spojStrany, KOV_VYPLNIT };
