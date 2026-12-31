- **Datum a čas:** 2026-12-31, 07:42 UTC
- **Verze:** v9.181
- **Pracovní větev:** `claude/stoic-galileo-5gc2bb`
- **Otestovaný commit:** `72eef9e0a56fa952be4a39f593d69e13bc412591`
- **PR:** #87, sloučený
- **Merge commit v main:** `fece56c12e41f44a53da6dcb7845c236766fd128`
- **Stav:** HOTOVO

# v9.181 je vydaná

## Regrese
- Jeden celý běh `testy/regrese.sh` nad `72eef9e`, testy jeden po druhém: **CELKEM ŠPATNĚ: 0**.
- 147 testů, 6 562 kontrol, žádný test neselhal. Porovnání zpráv elektro a LPS s v9.180 vyšlo shodně.
- `test-okna-zbytek.js` 80 kontrol, `test-verze.js` 4, `test-rozvadec-schema.js` 60 (v předchozí regresi spadl, zpráva 02).

## Sloučení
- Těsně před sloučením: hlava PR `72eef9e`, main `73013fd`. Merge commit, žádný force push.
- Strom main po sloučení je shodný s otestovaným commitem (`89c5f82c1ee6ffa73d88775d3fe40c7dc8a6f9c5`).

## Nasazená verze
Stažené `index.html` a `sw.js` z obou adres:

| adresa | horní lišta | sw.js | index.html proti main |
|---|---|---|---|
| https://marstu001-ship-it.github.io/revize-el | v9.181 · 2026-12-30 | revize-el-v9.181-20261230 | shodný |
| https://revize-el.vercel.app | v9.181 · 2026-12-30 | revize-el-v9.181-20261230 | shodný |

## Co se změnilo od schváleného 1af3a17
- `72eef9e`: jen řádek 311 v `testy/test-rozvadec-schema.js`, doplněné `await rozvKnihovnaZmenena();`. Kód programu beze změny.

## Neřešeno (nezačato)
- Technici a přívlastky v Plánu revizí a přístroje a vlastní normy v Nastavení se upravují podle pořadí.
