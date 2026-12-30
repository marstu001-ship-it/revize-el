# v9.180 – uložení ve chvíli, kdy se data v paměti vyměňují

- Datum a čas: 30. 12. 2026 12:40 (Praha)
- Verze: v9.180 · 2026-12-30
- Pracovní větev: `claude/stoic-galileo-5gc2bb`
- Commit: `f22051c740dc2d1d2d4885ba3845003a36b2acc3` (základ main `84cbe4c`)
- PR: není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Oprava je hotová. Nový test má 54 kontrol: na v9.179 jich selže 35, na v9.180 projdou všechny. Plnou regresi, PR ani sloučení jsem nedělal. Vzhled se nemění, snímky proto nejsou.

## Co se na v9.179 potvrdilo
- **A. Zprávy a odběratelé:** po uložení zprávy zbyly 3 ze 7. Po smazání jednoho odběratele zmizeli i zbylí dva.
- **B. Otevřená zpráva:** novější verze z databáze se tiše přepsala. Stejně dopadl i koncept obnovený při startu, dokud se databáze otevírala.
- **C. Dokumenty:** dokument uložený během čtení zmizel z paměti a dalším uložením i z databáze. Stává se to, jen když je plné localStorage, jinak ho zachrání nouzová kopie. Totéž platí pro zprávu načítanou kvůli jinému oknu.
- **D. Dvě okna:** okno, které o změně z druhého ještě nevědělo, ji přepsalo. Při souběžném ukládání se ztratilo 15 zpráv z 30 a 15 dokumentů z 30.
- **ZPĚT po načtení zpráv nebo dokumentů od kolegy** smazalo i to, co se uložilo mezitím.
- **Knihovna:** položka přidaná v té chvíli do velké knihovny zmizela.

## Jak je to opravené
- **A:** `archiv` a `odberatele` už nejsou samostatné proměnné, ukazují přímo na data v `STORE`. Rozejít se nemůžou nikde v programu, ani po obnově a ZPĚT. Seznam se překreslí hned ve stejném kroku.
- **B:** uložení nechá obě verze vedle sebe a program to řekne. Rozepsaný text zůstane ve formuláři. Neptá se, protože dosavadní dotaz nabízel jen přepsat, nebo zahodit.
- **C:** po otevření databáze se dočítá jen knihovna. Když se během čtení něco uloží, čte se znovu.
- **D:** program si pamatuje, z které verze databáze paměť vychází. Je-li v databázi jiná, nezapíše nic a v jedné transakci data sloučí. Smazané zůstane smazané, z dvakrát upravené zprávy zůstanou obě verze. Samotné porovnání `archiv` a `STORE.archiv`, které jste navrhoval, by dvě okna nezachytilo.
- **ZPĚT** po načtení od kolegy vrací jen to, co načtení změnilo.

Formát dat ani zálohy se nemění a pouhé otevření nezmění data ani o bajt. Ukládání je o něco pomalejší: při 40 MB dat výpočet navíc trval asi 80 ms na zdejším stroji.

## Co na v9.179 neselhalo
Tyto kontroly v testu zůstaly jako pojistka:
- plán revizí, dokument a rozvaděč uložené v té chvíli (na počítači i na iPhonu),
- koncept zprávy, automatické uložení dokumentu a jeho koncept,
- iPhone se starou databází z v5.0: platí localStorage a stará databáze zůstane odložená,
- rozepsaný text ve formuláři po otevření databáze,
- databáze vyprázdněná za běhu programu,
- pouhé otevření beze změny dat a žádné chyby stránky.

Podobné místo je při slučování nouzové kopie knihovny s databází. Žádným testem jsem ho nevyvolal, kód jsem tam proto nechal beze změny.

## Testy
- Nový `testy/test-ulozeni-soubeh.js`: databázi i dočtení pouští na pokyn, ne podle hodin. Prošel i se šestkrát zpomaleným procesorem. iPhone je emulace v Chromiu, ne skutečné Safari.
- Po poslední úpravě prošly: úložiště (98), pojistky úložiště (39), knihovna (36), ochrana při načítání (95), všechny typy zpráv křížem (7).
- Dalších 19 souvisejících testů prošlo před dvěma posledními drobnými úpravami: vyprázdněná databáze a vrácení změny u nouzové kopie knihovny. Dva z nich, na dvě okna, prošly znovu i po první z nich.

## Našel jsem a neopravoval
1. **Dvě otevřená okna si pořád dokola přepisují knihovnu výrobců.** Stačí v jednom uložit dokument: druhé pak zapsalo knihovnu 13× za 4 sekundy a samo nepřestalo. S 15 000 položkami to zbytečně zatěžuje počítač a podle kódu by se tak mohla ztratit i čerstvě přidaná položka. Ztrátu jsem nezkoušel.
2. **Otevřené okno „Přiřadit odběratele" nebo „Připojit starší zprávu"** si pamatuje pořadí zprávy v seznamu. Když se seznam mezitím vymění, může podle kódu změnit jinou zprávu. Nezkoušel jsem to.

Úklid větve: odstraněna složka `v9.177`.
