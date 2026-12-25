// v9.172 — záměrné změny oteplení, které porovnání se starší verzí vynechává: nové pomocné klíče výpočtu
// (Penc po přepočtu na dovolené oteplení, chybějící ΔT; dtNad zrušeno) a věta „U Penc není uvedeno ΔT…" ve výsledku PDF.
// Čísla výsledku (penc, rezerva, stav) ani řádek přepočtu se NEvynechávají — bez přepočtu musí být stejné jako dřív.
// v9.173: věta „Podmínka vodičů na 125 %…" ve výsledku PDF a mezera nad podpisem (klíč bloku `mezera`, odsazení obalu,
// výška podpisového pole). Výsledek ani ostatní texty se nevynechávají.
module.exports = function bezRpnc(s) {
  return String(s)
    .replace(/,"(pencVyp|dtChybi|pencPrepocet|dtNad)":(?:"[^"]*"|[\d.e+-]+|true|false|null)/g, '')
    .replace(/<br><small class=\\?"ovyd-pdf125\\?">[^<]*<\/small>/g, '')
    .replace(/"mezera":6,/g, '').replace(/ style=\\?"padding-top: [\d.]+mm;\\?"/g, '').replace(/(rz-ps-p\\?") style=\\?"height: [\d.]+mm;\\?"/g, '$1')
    .replace(/<br><small class=\\?"rpnc-pdf\\?">U Penc není uvedeno ΔT[^<]*<\/small>/g, '');
};
