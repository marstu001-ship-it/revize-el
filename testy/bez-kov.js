// v9.185 (vědomá výjimka): předvyplněná poznámka protokolu o kusovém ověření u 11.4, 11.6 a 11.10 se tiskne jen
// s výsledkem „vyhovuje". Porovnání se starší verzí vyjme přesně tyhle tři texty, a to jen v řádku BEZ výsledku;
// vše ostatní se dál porovnává znak po znaku. Umí HTML, řetězce s escapovanými uvozovkami (\" z JSON.stringify) i innerText.
const POZN = '(?:prohlídkou; šroubové spoje – namátková kontrola utažení|namátkově zkontrolováno __ spojů, utahovací moment dle výrobce přístroje|úplnost štítku a dokumentace; funkční zkouška chráničů tlačítkem T(?: \\([^<\\n]*\\))?)';
const HTML = new RegExp('(<td class=\\\\?"c\\\\?">(?:S/P|P)</td><td class=\\\\?"c\\\\?"></td><td>)' + POZN + '(?=</td>)', 'g');
const TEXT = new RegExp('(\\t(?:S/P|P)\\t\\t)' + POZN + '(?=\\n|$)', 'g');
module.exports = s => String(s == null ? '' : s).replace(HTML, '$1').replace(TEXT, '$1');
