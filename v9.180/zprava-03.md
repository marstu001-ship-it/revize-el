- **Datum:** 2026-12-30
- **Verze:** v9.180
- **Pracovní větev:** `claude/stoic-galileo-5gc2bb`
- **Commit:** `d4b2284ce8b95ed748c00fadf19812db29a610da` (proti `d4a4b67` jen `testy/test-ulozeni-soubeh.js`)
- **PR:** zatím není
- **Stav:** POTŘEBUJI ROZHODNOUT (regrese nad tímto commitem běží)

# Test je opravený, ale v horní liště programu je pořád v9.179

## Co je potřeba rozhodnout
V obou commitech (f22051c i d4a4b67) jsem zvedl verzi v `sw.js` a `CLAUDE.md`, ale **v horní liště `index.html` zůstalo „v9.179 · 2026-12-29"**. V předchozích zprávách jsem verzi uváděl jako hotovou, to byla chyba.

Data ani načtení nové verze to neovlivní, `CACHE_NAME` je nový. Nasazená stránka by ale dál hlásila v9.179, takže by neprošel bod 5. Opravit to znamená změnit jeden řádek `index.html`, a to schválení nepovoluje. Nic jsem proto neslučoval.

Návrh: nový commit, který změní jen tento řádek na „v9.180 · 2026-12-30", nad ním plná regrese a pak PR a sloučení podle původního zadání.

## Co se v testu změnilo
- **Část „obnova":** obnova začne po 10. uložení druhého okna a to ukládá, dokud po dokončené obnově neuloží dalších 10 položek (strop 2000 uložení). Podmínka je přísnější: dřív aspoň 5, teď aspoň 10.
- **Čekání na druhé okno:** místo pevných 250 ms se čeká, až obě okna mají v paměti verzi dat z databáze.
- **Limity programu pro databázi** (3, 15 a 20 s) jsou v testu vypnuté, na vytíženém počítači by se zkoušelo něco jiného. Zůstal jen limit 3 s v částech, které pomalé otevření zkoušejí.
- **Hlášky a tlačítko ZPĚT** si test pamatuje i po zmizení, dřív je musel stihnout do pár vteřin.
- Žádná kontrola nezmizela ani se neoslabila, test se při selhání neopakuje.

## Výsledky
- 15 běhů celého souboru po sobě: 15× 83 z 83, z toho posledních 6 se zatíženým procesorem (8 zátěžových procesů na 4 jádrech).
- Na f22051c: 15 chyb, 68 v pořádku, stejně jako dřív.
