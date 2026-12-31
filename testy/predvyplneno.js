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
// Od v9.185 se vydání PDF ptá na nevyplněné kusové ověření. Testy, které zkouší něco jiného, si ho vyplní jako technik
// (spustit ve stránce s otevřenou záložkou Dokumenty).
const KOV_VYPLNIT = `(() => {
  const dk = (k, v) => { const e = dokForm().querySelector('[data-dk="' + k + '"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  ROZV_KO_POLOZKY.forEach(q => dk('ko.v.' + rozvKoKlic(q.cl), 'vyhovuje'));
  dk('ko.p.k11_6', 'zkontrolováno 12 spojů'); dk('ko.metoda', 'A'); dk('ko.a.i', '3,5'); dk('ko.a.v', 'vyhovuje'); dk('ko.zkousel.datum', '2026-12-30');
})()`;
module.exports = { STARE_VYSLEDKY, bezSkrytehoRadku, bezSeznamuZkousek, KOV_VYPLNIT };
