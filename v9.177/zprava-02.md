# v9.177 – zpráva 02: vložení plánu z Excelu, víc měsíců u jednoho druhu

- Datum a čas: 26. 12. 2026 13:47
- Verze: v9.177 · 2026-12-26
- Pracovní větev: `claude/stoic-brahmagupta-nbf43x`, commit `37d4a1f10c744d687b891176961b31c1a657ebb4`
- PR: #83, otevřený, nesloučený
- Stav: **ČEKÁ NA SCHVÁLENÍ**

## Co je nové
- Jeden druh a víc měsíců = víc termínů v roce, i bez značky („leden+září“ = dvakrát EL).
- Druhy a měsíce se párují v pořadí, jak jsou v buňce. **Program je dřív řadil vždy EL, LPS, T**, takže „H+S“ a „leden+září“ vložil obráceně. Opraveno.
- Víc druhů a jeden měsíc = všechny v tom měsíci, jako dosud.
- Jiný poměr se nehádá. Buňka je v náhledu oranžově s původním textem, nic se z ní nevloží, text se uloží do poznámky objektu a hláška po vložení ji jmenuje.
- Náhled ukáže všechny termíny a všechny objekty (dřív jen prvních 60).
- Opakované vložení nic nezdvojí, jen doplní chybějící měsíc.

## Co zadání neurčuje a jak jsem to vyložil
- Přesunul-li jste termín v plánu na jiný měsíc, bere se jako jeden z těch v Excelu. Nic se nezdvojí a hláška řekne, že se měsíc liší.
- **Plány s „H+S“ vložené dřív zůstanou prohozené i po novém vložení.** Program nepozná chybu od ruční změny. Hláška je vyjmenuje (nejvýš pět, u dalších jen počet), opravíte je v okně buňky.
- Termín uložený bez měsíce při novém vložení měsíc dostane.
- Měsíce ve dvou řádcích pod sebou (S / leden / září) i v jedné buňce s Alt+Enter se přečtou. Také „leden a září“, bez háčků a „1+9“.
- Pomlčka mezi měsíci („únor-červen“) znamená jako dosud dva měsíce, ne období.
- Nečitelná část („leden+?“) jde také k ručnímu doplnění.

## Testy
- Nový `testy/test-plan-excel-mesice.js`: 38 kontrol, vše prošlo. Všechny opravované případy na v9.176 selhaly.
- Plná regrese nad commitem výše, jeden celý běh, testy jeden po druhém (26. 12. 2026, 13:47–14:33):
  - 142 ze 142 testů prošlo, `porovnani2.js` identické
  - **CELKEM ŠPATNĚ: 0**, žádný test neselhal
- Na skutečném telefonu nezkoušeno, jen v emulaci.

## Snímky
![Náhled před vložením](snimky/09-vlozeni-planu-z-excelu.png)
![Plán po vložení](snimky/10-plan-po-vlozeni.png)
![Náhled na telefonu](snimky/09b-vlozeni-planu-telefon.png)
