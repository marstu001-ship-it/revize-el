- **Datum a čas:** 2026-12-30, 18:38 UTC
- **Verze:** v9.180
- **Pracovní větev:** `claude/stoic-galileo-5gc2bb`
- **Otestovaný commit:** `b14ea7fed4cff1519ba573800862d94c051a0229`
- **PR:** #86, sloučený
- **Merge commit v main:** `73013fd0aeb6a0fb01c0ecc8f18958d2a9a633c1`
- **Stav:** HOTOVO

# v9.180 je vydaná

## Regrese
- Jeden celý běh `testy/regrese.sh` nad `b14ea7f`, testy jeden po druhém: **CELKEM ŠPATNĚ: 0**.
- 145 testů, 6 478 kontrol, žádný test neselhal. Porovnání zpráv elektro a LPS s v9.179 vyšlo shodně.

## Sloučení
- Těsně před sloučením: hlava PR `b14ea7f`, main `84cbe4c`. Merge commit, žádný force push.
- Strom main po sloučení je shodný s otestovaným commitem (`4d351838c967c27fec80a54e42be9ce652b18085`).

## Nasazená verze
Stažené `index.html` a `sw.js` z obou adres:

| adresa | horní lišta | sw.js | index.html proti main |
|---|---|---|---|
| https://marstu001-ship-it.github.io/revize-el | v9.180 · 2026-12-30 | revize-el-v9.180-20261230 | shodný |
| https://revize-el.vercel.app | v9.180 · 2026-12-30 | revize-el-v9.180-20261230 | shodný |

## Co se změnilo od schváleného d4a4b67
- `d4b2284`: jen `testy/test-ulozeni-soubeh.js`, výsledek nezávisí na rychlosti počítače (podrobně zpráva 03).
- `b14ea7f`: jen řádek 3316 v `index.html`, verze v horní liště.

## Odloženo na v9.181 (nezačato)
- Zavření okna v milisekundách mezi uložením a sloučením.
- Knihovna výrobců přepisovaná dokola mezi dvěma okny.
- Okna „Přiřadit odběratele" a „Připojit starší zprávu" drží pořadí zprávy v seznamu.
