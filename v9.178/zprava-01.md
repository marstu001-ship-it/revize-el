# v9.178 – zpráva 01: ochrana dat při načítání, obnově a zálohování

- Datum a čas: 26. 12. 2026 17:27
- Verze: v9.178 · 2026-12-26
- Pracovní větev: `claude/modest-darwin-u2l04n`, commit `fed6fede9d95244a03ed21036253e89e876b0fd0`
- PR: zatím není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Body A–F jsou hotové. Do `main` nic nešlo, PR není a plná regrese neběžela. Chyby ze zadání jsem nejdřív vyvolal testem na v9.177.

## Co je nové
- **A** Načtení zprávy přes rozepsanou se zeptá: uložit a načíst, nebo zrušit. Když uložení selže, nic se nenačte.
- **B** Balík zpráv a jedna zpráva jdou přes „Obnovit" do běžného načtení. Cizí nebo poškozený soubor okno odmítne a data se nezmění. Co v záloze chybí, zůstane.
- **C** Před obnovou je přehled „teď máte / v záloze je" a jmenovitě, o co přijdete. Po obnově i po načtení plánu je ZPĚT. Plán bez seznamu objektů se nenačte.
- **D** Ve složce zůstává posledních 20 záloh, poslední z každého dne za 30 dnů a z každého měsíce za 12 měsíců. Prázdný program ani nenačtená data se nezálohují a nic nemažou.
- **E** Při převzetí rozvaděče od kolegy zůstane interní poznámka i značky původní / nový.
- **F** U automatické zálohy a souboru pro kolegu je napsáno, že fotky v nich nejsou. U ruční zálohy je zaškrtnutí předvyplněné s odhadem velikosti.

## Co zadání neurčuje a jak jsem to vyložil
**Obnova**
- Zálohy bez `_format` nikdy nevznikly, hlavičku mají od první verze z dubna 2026. Soubor bez ní se bere jako záloha, jen když má archiv a k tomu odběratele, přístroje nebo profil.
- Jediná poškozená položka odmítne celou zálohu. Při výběru složky se poškozená záloha přeskočí, vezme se starší a okno to řekne.
- Fotky ze zálohy se doplní k vašim, žádná se nesmaže.
- Za ztrátu se počítá, co v záloze vůbec není (červeně). Jiná podoba téže položky je zvlášť.
- Zpráva uložená těsně před obnovou se v přehledu ukáže mezi ztrátami, pokud v záloze není. ZPĚT ji vrátí.
- Stejně jako na zprávu se obnova zeptá i na neuložený dokument z Tvorby dokumentace.

**ZPĚT**
- Je v hlášce 30 sekund, potom na úvodu v kartě „Záloha a obnovení" a na Ctrl+Z. Platí do zavření programu nebo do první změny dat, i z jiného okna.
- Po načtení plánu se hlídá jen plán. Nová zpráva mezitím nevadí a zůstane.
- Dřívější tlačítka ZPĚT (třeba po smazání zprávy) obnova i načtení plánu zruší, sahala by do jiných dat.
- Otevřená zpráva se po obnově zavře i v ostatních oknech. Rozepsaná v jiném okně zůstane a před uložením se program zeptá.

**Zálohy**
- „30 dnů" a „12 měsíců" se počítá od dneška, dohromady nejvýš asi 64 souborů.
- První automatická záloha po obnově jde do nového souboru, takže ta s předchozími daty zůstane.
- Ruční záloha s fotkami se ptá, kam ji uložit. Bez fotek jde dál rovnou do složky.

**Novinky**
- Nic nepřibylo. Ve staré kartě ze 13. 7. jsem opravil větu „drží se posledních 20 záloh", už by nebyla pravda.

## Testy
- Nový `test-ochrana-nacitani.js`: 95 kontrol, všechny prošly. Na v9.177 jich většina spadne.
- Prošly i související testy: ukládání a obnova, víc oken, plán, rozvaděče, křížový test typů, Novinky, nová okna v mobilních šířkách a porovnání PDF s v9.177.
- `test-uloziste.js`: dvě kontroly závislé na čase spadly při souběhu s jinými testy. Samostatně prošly 3× ze 3, stejně jako na v9.177.
- Pět starších testů teď potvrzuje obnovu v přehledu místo dotazu. Test automatické zálohy má vyplněný profil, protože prázdný program se nezálohuje.

## Snímky
1. Dotaz přes rozepsanou zprávu: ![](snimky/1-rozepsana.png) ![](snimky/1-rozepsana-telefon.png)
2. Odmítnutý soubor: ![](snimky/2a-neni-zaloha.png) ![](snimky/2b-poskozena.png)
3. Přehled před obnovou: ![](snimky/3-prehled.png) ![](snimky/3-prehled-telefon.png) ![](snimky/3b-prehled-telefon-dole.png)
4. ZPĚT po obnově a po plánu: ![](snimky/4a-zpet-po-obnove.png) ![](snimky/4a-zpet-po-obnove-telefon.png) ![](snimky/4b-zpet-po-planu.png)
5. Nastavení automatické zálohy: ![](snimky/5-automaticka-zaloha.png)
6. Upozornění na fotky: ![](snimky/6a-fotky-rucni-zaloha.png) ![](snimky/6b-fotky-soubor-pro-kolegu.png)
