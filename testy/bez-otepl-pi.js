// v9.166 — záměrné změny oteplení, které porovnání se starší verzí vynechávají:
// zdroj Inc u řádků (tabulka, PDF, nové klíče výpočtu), delší věta o Inc v předpokladech PDF,
// a nové rozvržení formuláře Oteplení (skupiny pod sebou, blok „Co nejvíc přispívá").
// Výsledky výpočtu (Inc, Pv, součty, stav) se porovnávají dál.
module.exports = function bezOteplPi(s) {
  return String(s)
    .replace(/<br><small class="rot-pdf-zdroj">[^<]*<\/small>/g, '')
    .replace(/<col style="width:52mm"><col><col style="width:30mm">/g, '<col style="width:58mm"><col><col>')
    .replace(/Zatěžovací proud Inc: zadaný technikem, jinak provozní proud Ib, jinak z instalovaného příkonu[^<]*?(?=<\/li>)/g, 'Zatěžovací proud Inc: zadaný technikem, jinak provozní proud Ib, jinak 0,8 × In (čl. 10.10.4.1 e); u chráničů a hlavního vypínače součet proudů vývodů za nimi.')
    .replace(/,?"(zdrojInc|kx|odvPi|spinaN)":(?:"[^"]*"|[\d.e+-]+|true|false|null)/g, '')
    .replace(/,?"pi":\{"i":[^}]*\}/g, '')
    .replace(/(<details[^>]*data-oddil="otepleni"[^>]*>)[\s\S]*?(<\/details>)/g, '$1$2')
    .replace(/<button class="rz-dok-tisk2 rz-dok-dxf-btn"[^>]*>[^<]*<\/button>/g, '');   // v9.166: „Stáhnout pro CAD (DXF)" na záložce Dokumenty
};
