# v9.176, krok 2 – průvodce sestavením rozvaděče

- 26. 12. 2026 10:38
- Verze v9.176, větev `claude/ecstatic-bell-redgez`, commit `250696f`, PR zatím není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Všechny čtyři opravy a obě rozhodnutí jsou hotové. Do `main` nic nešlo, plná regrese zatím neběžela (až po schválení).

## Opravy
1. **Rezerva** se bere jako volné místo: nejdřív prázdné místo v téže řadě, pak rezerva v téže řadě, pak stejně ostatní řady. Zmenší se o zabrané moduly, při nule zmizí, ostatní přístroje stojí. Platí pro nový i vyměněný přístroj a stykač. Volné místo se píše „volno 4 z 12 modulů, z toho 4 rezerva“ a souhrn řekne, že se rezerva použila.
2. **Fotky:** ukládá se jen změna nad aktuálním stavem databáze, chyba čtení už není prázdný seznam. Ošetřená jsou dvě okna i pozdní otevření databáze. **Stejná chyba byla i u fotek předloh, tedy i ve vydaných verzích**, a je opravená také. Smazání rozvaděče smaže i jeho fotky (ZPĚT je vrátí), zahození průvodce také.
3. **Rozdělaný průvodce:** vlastní okno Pokračovat v rozdělaném / Začít znovu (po potvrzení) / Zavřít. Zavření ani Esc nic nezahodí.
4. **„Podle podobného“ a revizní zpráva** nenabízejí zásuvkové skříně ani PSC.

## Rozhodnutí
- **Přípojnice:** jedna PE, N pro každý chránič a N pro vývody mimo chrániče. Počítají se do volného místa i výběru skříně. Přípojnice skříně z knihovny se použijí. U rekonstrukce se jen nabídnou v kroku „Co zůstává“.
- **Fotky původního štítku** jdou do PDF jen u dokumentace beze změny a jen po zaškrtnutí. U rekonstrukce nikdy.

## Co zadání neurčuje a jak jsem to vyložil
- Skříň z knihovny má jednu lištu N a rozvaděč víc chráničů: jedna N je nepokryje, proto se vloží N pro všechny chrániče a od výroby se použije jen PE.
- Zásuvkovou skříň v revizní zprávě poznám podle názvu, výkonový rozvaděč podle hlavního jističe nad 250 A. Jiný údaj ve zprávě není.
- Vymění-li se přístroj za širší a vedle není místo, jde na jiné volné místo a program to napíše. Ostatní se kvůli němu neposunou.
- Přípojnice, která se u rekonstrukce doplní tlačítkem, smí taky zabrat rezervu. Nevejde-li se, nevloží se a program to řekne.
- V kroku Skříň přibylo nepovinné pole „Nejvyšší provozní teplota přístrojů“. Bez ní oteplení nejde vyhodnotit ani s Penc.
- Fotky předloh rozvaděčů smazaných ve starších verzích v databázi zůstanou. Hromadný úklid při startu jsem odstranil, protože mohl smazat fotky rozvaděče rozepsaného v jiném okně.
- Otevření průvodce schová hlášku z předchozí akce, na telefonu zakrývala volby.

## Testy
- Nový `test-pruvodce-sestaveni.js`: 79 kontrol, bez chyby. Všechny tři cesty na počítači i telefonu a celý seznam ze zadání včetně doplňků.
- Dalších 20 dotčených testů bez chyby a mobilní test pro stavy průvodce, dokumentů a předlohy. V jednom starším testu jsem opravil výběr tlačítka na seznamu, protože tam přibyl průvodce. Test úložiště při souběhu pěti testů spadl na časování, samostatně prošel celý (97 kontrol).
- Pozdní databáze a dvě okna se zkoušely v Chromu, na skutečném iPhonu ne.

## Snímky
a) `k2-a1` co se mění, `k2-a2` kontrola, `k2-a3` výsledek
![](snimky/k2-a1-okruh-do-rezervy-co-se-meni.png)
![](snimky/k2-a2-vysledek-kontrola.png)
![](snimky/k2-a3-vysledek-souhrn.png)
b) okno rozdělaného průvodce
![](snimky/k2-b-okno-rozdelany-pruvodce.png)
c) nový rozvaděč s přípojnicemi po vložení
![](snimky/k2-c-novy-s-pripojnicemi-po-vlozeni.png)
d) prohlášení u rekonstrukce
![](snimky/k2-d-prohlaseni-rekonstrukce.png)
e) kroky A3 a B3 na telefonu
![](snimky/k2-e1-vyvody-A3-telefon.png)
![](snimky/k2-e2-co-se-meni-B3-telefon.png)
f) vymyšlená knihovna výrobce, skříně s Penc, oteplení vychází
![](snimky/k2-skrin-s-pripojnicemi.png)
![](snimky/k2-f1-souhrn-otepleni-vychazi.png)
![](snimky/k2-f2-novy-s-knihovnou-po-vlozeni.png)
Navíc: `k2-c1-stitek.png` (původní štítek s fotkou), `k2-e3-skrin-A4-telefon.png`.
