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
module.exports = { STARE_VYSLEDKY, bezSkrytehoRadku };
