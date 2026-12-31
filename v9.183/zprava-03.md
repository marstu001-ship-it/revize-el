# v9.183 – vydáno

- **Datum a čas:** 31. 12. 2026, 13:15 UTC
- **Verze:** v9.183
- **Pracovní větev:** `claude/festive-albattani-eg5mqj`
- **Otestovaný commit:** `20c2049a5a35cb7f05a57711501c20819071e4a4`
- **PR:** #89
- **Merge commit:** `b87fc15854019f44d6c3f6ddf1dd290f8648bc56`
- **Stav:** HOTOVO

## Úprava testu (varianta 1)

Proti `d0c99fc` se změnil jen `testy/test-plan-terminy-zakaznici.js`, program ani ostatní testy ne.

- Nová verze nesmí při otevření plánu doplnit klíč `stitky`.
- V9.182 smí mít navíc jen prázdné `stitky: []`. Po jeho odebrání musí být obě podoby do znaku stejné.
- Porovnává se vždy s v9.182 (port 8923), takže kontrolu nerozbije příští vydání.
- Nová kontrola: plán, který přívlastky má, se otevřením nezmění ani o znak.

Test samostatně: 73 kontrol, bez chyby. Puštěný na v9.182 podle očekávání selže.

## Plná regrese

Jeden celý běh přesně nad `20c2049`, testy jeden po druhém, 12:22–13:13 UTC.

- **151 testů, 6 914 kontrol, CELKEM ŠPATNĚ: 0**
- `test-navazat-cisto.js` 99, `test-stanice-ovladani.js` 91, `test-dve-okna-seznamy.js` 36, `test-plan-terminy-zakaznici.js` 73
- `porovnani2.js`: všechny varianty elektro i LPS beze změny

## Vydání

- Těsně před sloučením: hlava PR = `20c2049`, `main` = `0ee9cdb`.
- Sloučeno merge commitem, bez force push.
- Strom `main` po sloučení je shodný s otestovaným commitem (`0353d0c7ce7c28a8b92b73633d6032392ca7d4ee`).

| Adresa | Horní lišta | `sw.js` | `index.html` a `sw.js` proti `main` |
|---|---|---|---|
| marstu001-ship-it.github.io/revize-el | v9.183 | `revize-el-v9.183-20261231` | shodné |
| revize-el.vercel.app | v9.183 | `revize-el-v9.183-20261231` | shodné |

Neověřeno: skutečný telefon, Firefox a Safari. Do Novinek nic nepřibylo a na další verzi se nezačalo.
