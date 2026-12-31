- **Datum a čas:** 2026-12-31 16:04 UTC
- **Verze:** v9.184
- **Pracovní větev:** `claude/awesome-einstein-9vcrlz` (základ main `b87fc15`, v9.183)
- **Otestovaný commit:** `071643a12b85180fe3f5fbd7d931eefaafa5962e`
- **PR:** zatím není
- **Sloučení:** NEPROBĚHLO
- **Stav:** POTŘEBUJI ROZHODNOUT

# v9.184: oprava vět v PDF hotová, regrese našla jeden test k úpravě

Celá regrese v jednom běhu: 154 testů, **153 prošlo, 1 neprošel (CELKEM ŠPATNĚ: 1)**. Kontrol prošlo 7 153, neprošla 1. Porovnání PDF s v9.183: IDENTICKY. Podle zadání jsem se zastavil: PR není založený a nic není sloučené. Main se během regrese nezměnil.

## Co neprošlo

`test-normy-61439.js`, kontrola „ČSN EN 50110-1 ed. 4 v textu nové zprávy o kontrole stroje i v seznamu norem“.

- Test založí novou zprávu o stroji, spustí hůlku závěru a hledá v textu normu. Počítal s předvyplněným „schopno“.
- Od v9.184 je celkový výsledek nevybraný, takže hůlka schválně nic nevloží a upozorní. Program se chová podle zadání, chyba v něm není.
- Proti v9.183 stejná kontrola projde. Souvisí to s předvyplněním z první části v9.184, ne s dnešní opravou vět. Ve zprávě 01 jsem tenhle test nespouštěl, proto se to ukázalo až teď.

**Navržená úprava testu:** před spuštěním hůlky vybrat „schopno“. Jeden řádek, kontrolovaný text i norma zůstanou stejné. Vyzkoušeno na kopii mimo git: všech 19 kontrol prošlo. V repozitáři test upravený není.

## Co se změnilo v opravě

Ve zprávě elektro, kapitoly Zkoušení, Měření impedance poruchové smyčky a Proudové chrániče:

| Zkouška | Text kapitoly |
|---|---|
| Vyhovuje nebo chybějící klíč | bajt po bajtu jako ve v9.183 |
| Nevyhovuje, prázdné | neutrální text bez tvrzení o splnění |
| Neprovedeno | jen „Zkouška nebyla provedena.“ |

- Impedance se řídí zkouškou e), chrániče zkouškou f). Bez výsledku zkoušení se splnění netvrdí ani u jedné.
- Hlavička sloupce je „Podle“, jakmile některá zkouška není „Vyhovuje“. Týká se to PDF, tabulka ve formuláři zůstala.
- Nadpisy, čísla kapitol a uložená data se nemění.

## Testy k opravě

`test-vysledky-prazdne.js`: 170 kontrol, všechny prošly. Nově e) i f) v pěti stavech, s chrániči i bez nich, čísla kapitol a hlavička.

Dvě úpravy v tomto testu:
- **Oprava mé chyby:** zkušební zpráva chránič ve skutečnosti neobsahovala, takže ve zprávě 01 tuto kapitolu nic nekontrolovalo. Teď ho obsahuje. Číslo skupiny chrániče se při každém otevření přiděluje znovu, i ve v9.183, proto se porovnává podle pořadí.
- **Vaše výjimka:** u starší zprávy se zkouškou „Nevyhovuje“ test čeká hlavičku „Podle“, všechno ostatní musí být stejné.

Neověřeno: skutečný telefon, tiskárna, Firefox, Safari.

## Snímky

e) Nevyhovuje:

![e) Nevyhovuje](snimky/19-pdf-e-nevyhovuje.png)

f) Neprovedeno:

![f) Neprovedeno](snimky/20-pdf-f-neprovedeno.png)

## K rozhodnutí

Schvalujete úpravu jednoho řádku v `test-normy-61439.js`? Potom zopakuji celou regresi nad novým commitem a při nule chyb založím PR, sloučím do main a ověřím nasazení.
