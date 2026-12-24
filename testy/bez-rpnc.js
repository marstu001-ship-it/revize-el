// v9.172 — záměrné změny oteplení, které porovnání se starší verzí vynechává: nové pomocné klíče výpočtu
// (Penc po přepočtu na dovolené oteplení, chybějící ΔT; dtNad zrušeno) a věta „U Penc není uvedeno ΔT…" ve výsledku PDF.
// Čísla výsledku (penc, rezerva, stav) ani řádek přepočtu se NEvynechávají — bez přepočtu musí být stejné jako dřív.
module.exports = function bezRpnc(s) {
  return String(s)
    .replace(/,"(pencVyp|dtChybi|pencPrepocet|dtNad)":(?:"[^"]*"|[\d.e+-]+|true|false|null)/g, '')
    .replace(/<br><small class=\\?"rpnc-pdf\\?">U Penc není uvedeno ΔT[^<]*<\/small>/g, '');
};
