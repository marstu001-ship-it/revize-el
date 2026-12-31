# Zpráva 02 – v9.185

- **Datum a čas:** 31. 12. 2026 23:03
- **Verze:** v9.185
- **Pracovní větev:** `claude/admiring-gauss-0dy11c`
- **Otestovaný commit:** `3bc140facf137cf8ef393e0bf04c30049fb07b64`
- **PR:** #91
- **Sloučení do `main`:** `b4b6874934f32f0dfc4ac29b5776dac67c329a5e` (obsah shodný s otestovaným commitem)
- **Stav:** HOTOVO

## Výsledek
Celá regrese v jednom běhu nad otestovaným commitem: **156 testů, 7475 kontrol, CELKEM ŠPATNĚ: 0**. `porovnani2.js` beze změny mimo povolené výjimky.
Žádný test neselhal.

**Nasazení:** https://marstu001-ship-it.github.io/revize-el i https://revize-el.vercel.app ukazují v9.185; `index.html`, `sw.js`, `manifest.json` a `CLAUDE.md` jsou bajtově shodné s `main`.

## Co se doplnilo proti zprávě 01
- **Všechny zkoušky „Neprovedeno":** „Žádná zkouška nebyla provedena." Je-li aspoň jedna nevybraná a žádná provedená, zůstává „Výsledky zkoušek nejsou vyplněné."
- **Stroje, pod tabulkou:** věta o izolačním odporu jen s hodnotou v 18.3, o spojitosti jen s hodnotou spojitosti. Bez hodnot nic.
- **Stroje, 18.2 v kapitole 1:** v závorce jen vyplněné. Jen pomocná měření nebo vlastní řádky = bod bez závorky.
- **Elektro s chrániči:** věta o pospojování jen s provedenými a) i f).
- **Rozvaděč bez chrániče:** poznámka 11.10 je „úplnost štítku a dokumentace". Vlastní text technika se nemění.

Řádek u 18.2 se pozná podle textu (spojitost + ochranný / PE / pospojování / uzemnění; impedance + smyčka; vhodnost + jisticí). Když ho technik přejmenuje jinak, věta ani závorka se nevytiskne. U souboru strojů stačí hodnota u kteréhokoli stroje.

## Upravené testy a důvod
| Test | Úprava | Důvod |
|---|---|---|
| `predvyplneno.js` | nová pomůcka `spojStrany` | porovná obsah stran za sebou znak po znaku, bez počtu listů a čísel stran; tabulky rozdělené zlomem složí zpátky, záhlaví a zápatí porovná zvlášť |
| `test-vysledky-prazdne` | porovnání přes `spojStrany`; stroje bez hodnot bez vět pod tabulkou; věta o pospojování u f) nevybráno | nezávislost na zlomu stran, změněné věty |
| `test-body-prohlidky`, `test-nabijeci-stanice` | porovnání přes `spojStrany` | nezávislost na zlomu stran |
| `test-stanice-ovladani` | totéž; navíc porovnává celé HTML místo pouhého textu | nezávislost na zlomu stran, přísnější |
| `test-pdf-tvrzeni` | nové kontroly vět, starší zprávy přes `spojStrany` | bod 5 zadání |

Žádná kontrola nebyla vypuštěna. Že porovnání opravdu nezávisí na zlomu, hlídá nová kontrola: totéž PDF zalomené pěti způsoby vyjde stejně, změněné písmeno, pořadí řádků i styl pozná.

## Nové kontroly vět
- pospojování: 25 kombinací a) a f) včetně chybějícího klíče,
- stroje: 11 případů hodnot, nová zpráva i zpráva z v9.184, obě podoby kapitol,
- 11.10: DBO, PSC i ZS, rozvaděč z v9.184, vlastní text, odebrání chrániče,
- data se otevřením nemění.

## Neověřeno
Skutečný telefon, sdílení souboru a tiskárna.

## Snímky
Stroj **bez hodnot**: kapitola 1 a měření

![](snimky/15-stroj-bez-hodnot-kapitola-1.png)
![](snimky/15-stroj-bez-hodnot-mereni.png)

Stroj **s hodnotami**: kapitola 1 a měření

![](snimky/16-stroj-s-hodnotami-kapitola-1.png)
![](snimky/16-stroj-s-hodnotami-mereni.png)
