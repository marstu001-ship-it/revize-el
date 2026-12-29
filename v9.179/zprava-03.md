# v9.179 – vydáno

- Datum a čas: 29. 12. 2026 23:15 (Praha)
- Verze: v9.179 · 2026-12-29
- Pracovní větev: `claude/stoic-galileo-5gc2bb`
- Otestovaný commit: `ecd8d29700428e653c97b9275ce12fefca132ed2`
- PR: #85, https://github.com/marstu001-ship-it/revize-el/pull/85
- Merge commit: `84cbe4cb3cc6b3a61c18c9d4a82311ef3815f393`
- Stav: **HOTOVO**

PR #85 je sloučený do main jako merge commit, bez force push. Těsně před sloučením byla hlava PR `ecd8d29` a main `066638f`.

## Výsledek
- Plná regrese, jeden celý běh, testy jeden po druhém: 144 ze 144 testů, 6395 kontrol, `porovnani2.js` identické, **CELKEM ŠPATNĚ: 0**.
- Strom main po sloučení je shodný s otestovaným commitem (`4d1ba7b`).
- Nasazená stránka hlásí v9.179 na GitHub Pages i na Vercelu, `index.html` je shodný s main.

## Co se změnilo v testu
Commit `ecd8d29` mění proti schválenému `34fe5a4` jen `testy/test-uloziste.js`.
- Střet: databáze se otevře až na pokyn testu. Nejdřív se zpráva upraví, ověří se, že je v nouzové kopii a databáze je zavřená, a pak se databáze pustí.
- Stejně čekají na pokyn i ostatní části s pomalou databází. Zůstalo, že se neotevře dřív než za 4, 5 nebo 10 sekund.
- Na výsledky se v celém testu čeká podle stavu programu, nejvýš 60 sekund na jedno čekání.
- Původních 97 kontrol má stejný text i podmínky, jedna přibyla. Test se při selhání neopakuje.

Ověření:
- 10 běhů po sobě bez selhání. První pokus o tuto sérii selhal (1. a 3. běh), test nečekal na překreslení archivu. Opravil jsem čekání a sérii pustil celou znovu.
- Prošel se šestkrát zpomaleným procesorem stránky i ve čtyřech kopiích naráz.
- V kopii programu mimo repozitář jsem vypnul zachování obou verzí: test selhal ve dvou kontrolách střetu, jak má.

## ⚠ Nalezená chyba programu, k opravě
Není z této verze. Vyvolal jsem ji na vydané v9.178 a v9.179 ji nemění.
- **Kdy:** databáze se otevírá pomalu a program ukazuje nouzovou kopii. Zpráva se uloží přesně mezi otevřením databáze a překreslením archivu.
- **Co se stane:** databáze se přepíše starším seznamem. V pokusu zmizely natrvalo 4 zprávy ze 6, ty, které v nouzové kopii nebyly.
- **Příčina:** `ulzPozde` vymění `STORE.archiv`, ale proměnná `archiv` se přepojí až po `await dokNacist()`. Uložení mezitím zapíše starý seznam.
- **Jak často:** zřídka, ta chvíle je krátká. Delší může být s velkou knihovnou výrobců.
- **Návrh:** opravit jako hned další verzi a přidat na to test.
