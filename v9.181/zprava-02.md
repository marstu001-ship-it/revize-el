- **Datum a čas:** 2026-12-30, 20:39 UTC
- **Verze:** v9.181
- **Pracovní větev:** `claude/stoic-galileo-5gc2bb`
- **Testovaný commit:** `1af3a17e0352a4073ad023e2b21f2e4ff4fb75e7`
- **PR:** nezaložený
- **Stav:** POTŘEBUJI ROZHODNOUT

# v9.181 není vydaná: v regresi selhal jeden test

Nic není sloučené ani opravené. Main zůstává na `73013fd` (v9.180), pracovní větev na `1af3a17`.

## Regrese
- Jeden celý běh `testy/regrese.sh` nad `1af3a17`, testy jeden po druhém: **CELKEM ŠPATNĚ: 1**.
- 147 testů: 146 prošlo (6 502 kontrol), 1 selhal. Porovnání zpráv elektro a LPS s v9.180 vyšlo shodně.
- `test-okna-zbytek.js` proběhl (80 kontrol), `test-verze.js` proběhl (4 kontroly).

## Co selhalo
`test-rozvadec-schema.js`: 51 kontrol prošlo, pak spadl a posledních 9 se nespustilo:
`TypeError: Cannot read properties of undefined (reading 'uid')`, řádek 319.
Při druhém spuštění spadl na stejném místě. Není to náhoda ani rychlost počítače.

## Příčina
- Řádek 311 testu vloží zkušební přístroj přímo do seznamu knihovny v paměti a neohlásí změnu (`rozvKnihovnaZmenena()`).
- Do v9.180 to vycházelo, protože každé načtení dokumentů vyměnilo celý seznam knihovny. Od v9.181 se nezměněná knihovna znovu nečte, takže program dál používá připravený seznam bez vloženého přístroje.
- V programu jsem chybu nenašel. Místa, která do knihovny přidávají, změnu ohlásí (z kódu). Vyzkoušeno na v9.181: dva vlastní přístroje a vlastní velikost skříně uložené po sobě se hned najdou, přístroje jdou vložit do řady.
- Kopie testu mimo repozitář s doplněným `await rozvKnihovnaZmenena();` na řádku 311: všech 60 kontrol prošlo.

## Moje opomenutí
Tento test nebyl mezi 48 souvisejícími testy, které jsem pustil před zprávou 01, i když se knihovny týká.

## K rozhodnutí
Návrh: doplnit na řádek 311 testu `await rozvKnihovnaZmenena();`. Kód programu se nezmění. Potom nová plná regrese nad novým commitem a při nule chyb PR a sloučení.
