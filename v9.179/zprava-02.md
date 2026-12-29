# v9.179 – zpráva 02: regrese s jedním selháním, nesloučeno

- Datum a čas: 29. 12. 2026 22:09 (Praha)
- Verze: v9.179 · 2026-12-29
- Pracovní větev: `claude/stoic-galileo-5gc2bb`, commit `34fe5a4ae8f77edc7d0cdc64dd6eed5186d17a8b`
- PR: není, nezakládal jsem ho
- Stav: **POTŘEBUJI ROZHODNOUT**

## Výsledek
Plná regrese, jeden celý běh, testy jeden po druhém, porovnání s vydanou v9.178: **CELKEM ŠPATNĚ: 1**. Do `main` nic nešlo, hlava `main` je dál `066638f`.
- 143 ze 144 testů prošlo (6297 kontrol), `porovnani2.js` identické.
- Selhal `test-uloziste.js`, 95 kontrol prošlo a 2 ne:
  - střet téže zprávy: zůstanou obě verze
  - střet: program to řekne a zprávu jmenuje

## Příčina
Test je citlivý na čas, na chybu v9.179 to neukazuje.
- Databázi v testu otevírá uměle po 4 sekundách a zprávu má upravit ještě předtím, po 3,4 sekundy. Když se počítač zpozdí, úprava přijde až po otevření a střet vůbec nevznikne.
- Stejná dvě selhání jsem vyvolal i na vydané v9.178, když jsem úpravu v testu záměrně zpozdil.
- Test puštěný znovu nad v9.179 prošel celý (97 z 97).
- Když běželo víc kopií testu naráz, padaly jeho časově citlivé části na obou verzích, pokaždé jiné.
- v9.179 v kódu úložiště nic nemění.

## Co je potřeba rozhodnout
1. **Regresi pustit znovu celou** nad týmž commitem a při „CELKEM ŠPATNĚ: 0" sloučit. Kód se nemění, náhodné selhání se ale může opakovat.
2. **Nejdřív opravit test**, aby na čase nezávisel, pak regrese. Vznikne nový commit, mění se jen test.
