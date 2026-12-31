- **Datum a čas:** 2026-12-31 09:40 UTC
- **Verze:** v9.182
- **Pracovní větev:** `claude/festive-albattani-eg5mqj`
- **Commit:** `de920e7788df3924ef3962cbb1b76d450d27f2eb`
- **PR:** [88](https://github.com/marstu001-ship-it/revize-el/pull/88), sloučeno
- **Stav:** HOTOVO

# v9.182 vydána: revize nabíjecích stanic elektromobilů

## Regrese
Jeden celý běh `testy/regrese.sh` přesně nad `de920e7` (08:45 až 09:35 UTC, porovnání proti v9.181 `fece56c`):
**148 testů, 6 677 kontrol, CELKEM ŠPATNĚ: 0.** Neselhal žádný. Je v něm i `test-nabijeci-stanice.js` (99 kontrol). Porovnání PDF elektro a LPS s v9.181 vyšlo shodně.

## Sloučení
- Těsně před sloučením: hlava PR `de920e7`, main `fece56c`.
- Merge commit `0ee9cdbc17758a894c94eabde59d6194a05ad3fb`, bez force push.
- Strom main je shodný s otestovaným commitem (`cded93ff9b52cb4f96943139f40f749f3389ab5f`).

## Nasazení (09:37 UTC)
| Adresa | Horní lišta | `sw.js` | Soubory proti main |
|---|---|---|---|
| marstu001-ship-it.github.io/revize-el | v9.182 | `revize-el-v9.182-20261231` | `index.html` a `sw.js` shodné |
| revize-el.vercel.app | v9.182 | `revize-el-v9.182-20261231` | `index.html` a `sw.js` shodné |

GitHub Pages přešly na novou verzi asi minutu po sloučení. Jeden z dotazů na `sw.js` na Vercelu mezitím nevrátil číslo verze, předchozí i oba další byly v pořádku.

## Co se změnilo proti zprávě 01
1. **Vzorový popis:** zvlášť AC a DC, vybírá druh první karty, bez druhu AC. Vložený text se sám nemění. Výsledky jen odkazují na kapitolu Naměřené hodnoty. Při řešení 5 text neuvádí chránič 30 mA.
2. **Upozornění:** chránič typu AC ve stanici, IΔn připojovacího místa nad 30 mA. Nevyplněné IΔn se nehlásí.
3. **ČSN EN IEC 61851-1 ed. 3:** správný název, od 06/2020.
4. **Kopie karet v nastavení tisku** nese totožnost zprávy. Bez toho by ji Navázat nebo Kopírovat ve v9.181 přeneslo do jiné zprávy a karty by se tam po otevření ve v9.182 vrátily i s cizími výsledky. Z výchozího nastavení tisku, kam ji uloží v9.181, se při spuštění smaže.
5. **Měřicí list:** list s kartou stanice byl o 2 mm vyšší než papír, teď se vejde.

## Zbývá
- **Na pořadí záleží:** vzor popisu se vybírá ve chvíli klepnutí. Popis je v záložce před Měřením, takže kdo ho vloží dřív, než na kartě zvolí DC, dostane text AC a musí tlačítko použít znovu. Vyplývá to ze zadání (vložený text se sám nemění), program na to neupozorní.
- Bod 6 zadání („Testy“) přišel useknutý za slovy „Nový soubor pro nabíjecí stanice, nej“. Testy jsou napsané podle pravidel projektu, zbytek bodu jsem neviděl.
- Klikací řádek schématu s jediným rozváděčem má na telefonu 37 px místo 40. Stejně je to ve v9.181, neměněno.
- Do Novinek nic nepřibylo.

## PDF
- [AC, chránič v rozváděči](pdf/vydani-ac-chranic-v-rozvadeci.pdf)
- [AC, chránič ve stanici](pdf/vydani-ac-chranic-ve-stanici.pdf)
- [DC](pdf/vydani-dc.pdf)

## Snímek
Nová upozornění
![](snimky/s10-upozorneni-chranic.png)
