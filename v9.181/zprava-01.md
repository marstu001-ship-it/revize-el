- **Datum a čas:** 2026-12-30 19:25 UTC
- **Verze:** v9.181
- **Pracovní větev:** `claude/stoic-galileo-5gc2bb` (základ main `73013fd`)
- **Commit:** `1af3a17e0352a4073ad023e2b21f2e4ff4fb75e7`
- **PR:** zatím není
- **Stav:** ČEKÁ NA SCHVÁLENÍ

# Dvě otevřená okna: knihovna, zavření uprostřed ukládání, pořadí zprávy

Všechny čtyři body jsou hotové. Nový test `test-okna-zbytek.js` má na v9.180 42 chyb, na v9.181 projde všech 80 kontrol. Prošel 8× po sobě, z toho 3× se zatíženým procesorem.

## 1. Knihovna výrobců
**Příčina:** přesně jak píšete. Překreslení po zprávě z jiného okna volalo funkci, která knihovnu zapíše a pošle zprávu zpátky.

**Změna:**
- Po zprávě z jiného okna se jen překreslí, i po sloučení dat a po pozdním otevření databáze. Nic se nezapíše, nepošle ani nespustí záloha knihovny.
- Knihovna má v databázi značku poslední podoby. Když se nezměnila, znovu se nečte.
- Přidání, úprava, smazání, import i ZPĚT se promítnou do toho, co je v databázi, v jedné transakci. Stejná položka upravená v obou oknech = obě verze a hláška. Totéž, když ji technik má otevřenou k úpravě a mezitím ji změní druhé okno.
- Týž soubor načtený v obou oknech se nezdvojí. ZPĚT importu vrátí jen import, ne celou starou knihovnu.

**Na v9.180 selhalo:** uložení dokumentu vyvolalo v druhém okně zápis i čtení celé knihovny a spuštění její zálohy; položka přidaná jinde zmizela; smazaná se vrátila; úprava se ztratila potichu; ZPĚT importu smazal položky z druhého okna.

**Časy** (15 000 položek, 150 zpráv, medián z 15 uložení, rozsah ze 3 měření):

| | v9.180 | v9.181 |
|---|---|---|
| uložení položky knihovny | 239–246 ms | 208–217 ms |
| uložení dokumentu | 29–34 ms | 4,7–5,4 ms |
| uložení zprávy | 37–42 ms | 43–44 ms |

## 2. Zavření okna uprostřed ukládání
**Příčina:** kopie v localStorage neříkala, z čeho vychází. Při otevření proto vyhrála celá a změny druhého okna zmizely. Druhá cesta ke ztrátě: okno, které zůstalo otevřené, kopii zavřeného okna přepsalo svým uložením.

**Změna:**
- Kopie nese verzi databáze, ze které vychází, a deník změn proti ní. Slučuje se stávajícím `ulzSlouc`.
- To samo nestačilo. Náhodný test se třemi okny ukázal, že si okna společnou kopii přepíšou dřív, než ji druhé uvidí. Každé okno má proto navíc **vlastní malý záznam jen se změněnými položkami**, který po dopsání do databáze zmizí.
- Databáze ví, čí zápisy v ní jsou, takže se nic nepřidá dvakrát, ani když třetí okno dopíše změny za první a to pak pokračuje.
- Platí i pro okno, kterému se databáze teprve otevírá.

**Na v9.180 selhalo:** zavření i otevření třetího okna ve fázi „kopie zapsaná, databáze ještě ne" a „zápis zrušený, sloučení nezačalo", dál přepsání kopie druhým oknem ve všech třech fázích a náhodný test tří oken. Zprávy, odběratelé, plán i dokumenty stejně.

**Nešlo vyvolat:** fáze „sloučení zapsalo kopii, ale databáze ho nepotvrdila", když se pak program jen znovu otevře. Kopie v té chvíli už obsahuje změny obou oken, takže se nic neztratí ani na v9.180. Kontrola zůstala jako pojistka.

**Velikost:** kopie 1,5 MB narostla o 116 znaků. Vlastní záznam okna nese jen změněné položky a po uložení zmizí.

**Starší verze:** data z v9.181 přečte v9.180 a naopak, i nedopsaná. Hlídá to test se skutečnou předchozí verzí.

## 3. Pořadí zprávy
„Přiřadit odběratele" i „Připojit starší zprávu" drží uid. Zpráva bez uid se pozná podle obsahu a nic se jí nedoplní. Zmizelá zpráva = nic se nezmění a program to řekne.

**Našel jsem a stejně opravil:**
1. **Všechna tlačítka v archivu** (✕, dokončit, navázat, připnout, hlídat, vyjmout, protokol závad, otevření). Když se data vyměnila a seznam se ještě nepřekreslil, ✕ smazalo jinou zprávu.
2. **Postranní archiv i v jediném okně:** rozepsaná nová zpráva → klepnutí na jinou → „Uložit a odejít" otevřelo sousední zprávu.
3. **ZPĚT hromadného dokončení** po výměně dat nic nevrátilo, ale tvrdilo, že ano.
4. **ZPĚT smazání** (jedné i hromadného) zdvojilo zprávu, která kvůli úpravě v druhém okně v archivu zůstala.
5. Zaškrtnutí zpráv bez uid a výběr takové zprávy při zakreslení rozvaděče.

U dokumentů a odběratelů se pořadí nikde nedrží.

**Neopraveno, mimo zadání:** podle pořadí se dál mažou technici a přívlastky v Plánu revizí a upravují přístroje a vlastní normy v Nastavení. Změní-li je ve stejné chvíli druhé okno, může se trefit jiný řádek. Vyplývá to z kódu, nezkoušel jsem to.

## 4. Shoda verze
`test-verze.js` porovnává verzi i datum v horní liště, `sw.js` a `CLAUDE.md`. Na `d4b2284` selže, na `73013fd` a teď projde.

## Hlášky, které uvidí technik
![Zpráva mezitím zmizela](snimky/01-zprava-mezitim-zmizela.png)
![Připojit starší zprávu, která zmizela](snimky/02-pripojit-starsi-zmizela.png)
![Okno zavřené uprostřed, obě verze](snimky/03-okno-zavrene-uprostred-obe-verze.png)
![Knihovna, obě verze](snimky/04-knihovna-obe-verze.png)

Bez snímku: „Tenhle odběratel už v seznamu není. Nic se nezměnilo.", „Tahle zpráva už je připojená jinde. Nic se nezměnilo.", „Zpráva … v archivu je. Nic se nezměnilo." (ZPĚT smazání), „… uloženo do knihovny (v jiném okně ji mezitím někdo smazal, je tu znovu)", „Položky, které jste po importu upravili, zůstaly: 2."

## Co ještě vědět
- Změny zavřeného okna se v druhém otevřeném okně ukážou, až když něco uloží nebo se program znovu otevře. Do té doby čekají v jeho záznamu.
- Je-li localStorage plné, vlastní záznam se nemusí vejít. Pak zbývá jen databáze a zavření v těch milisekundách změnu neuchová.
- iPhone jen v emulaci.

## Testy
- Nad obsahem tohoto commitu prošlo 48 testů (2 337 kontrol), mimo jiné soubeh, úložiště, dvě okna, obnova, zálohy, archiv, dokumenty, rozvaděče a plán, a porovnání zpráv elektro a LPS. Plnou regresi, PR ani sloučení jsem nedělal.
- Upravené testy: `test-knihovna-uloziste.js` hlídá zápisy přímo v databázi; `test-uloziste-pojistky.js`, `test-riziko-lps.js`, `test-rozvadec-psc.js` a `test-rozvadec.js` vynechávají z porovnání kopie pomocnou hlavičku `_vychazi`, jako dřív značku `_zapsano`.
- Do Novinek nic nepřibylo.
