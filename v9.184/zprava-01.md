- **Datum a čas:** 2026-12-31 15:00 UTC
- **Verze:** v9.184
- **Pracovní větev:** `claude/awesome-einstein-9vcrlz` (základ main `b87fc15`, v9.183)
- **Commit:** `d4596c410dbbea674bac4958d9ce2ecda775d25a`
- **PR:** zatím není
- **Stav:** ČEKÁ NA SCHVÁLENÍ

# Výsledky bez předvyplnění, závady z minulé revize, body prohlídky

Všechny tři části jsou naprogramované. Čeká to na vaše schválení. Celá regrese, PR ani sloučení se nedělaly.

## Co se změnilo

**Výsledky.** Nová zpráva začíná s „— vyberte —“ u prohlídky, zkoušení, zkoušek a) až i) i celkového výsledku, nevybrané pole je oranžové. Totéž po Navázat a Kopírovat. U LPS je výsledek prohlídky dole na záložce Prohlídka LPS, u strojů prohlídka na Kontrolách a zkoušení na Měření. Tlačítko „✓ Vše vyhovuje“ je u zkoušek i u spotřebičů, se ZPĚT.

**Závady z minulé revize.** Sbalený pruh nad seznamem závad, u každé závady Odstraněno a Trvá, po volbě i Zrušit volbu. Zmizí-li vložená závada ze seznamu, je znovu nerozhodnutá.

**Body prohlídky.** Přepínač do PDF, příloha na konci zprávy, tlačítko „Vytisknout do terénu“ a volba v okně měřicího listu. Body jsou i v exportu listu do Excelu.

Starší zprávy: data i PDF z v9.183 vycházejí bajt po bajtu stejně u všech typů, s hodnotami i s chybějícími klíči.

## Kde se výsledky čtou (bod A8)

| Místo | Nevybraný výsledek |
|---|---|
| Posudek na titulní straně (elektro, stroje, LPS) | „Celkový výsledek není vyplněn.“ Vlastní posudek má přednost |
| Závěr na konci PDF | proměnná se skládala, ale nikde netiskla. Ošetřená je stejně, tiskne se jen váš text závěru |
| Řádky „Výsledek prohlídky / zkoušení“ v PDF | „—“ |
| Tabulka zkoušek v PDF | „—“ a hlavička „Podle“ místo „Vyhovuje dle“ |
| Věty o impedanci smyčky a o chráničích v PDF | **navíc:** tvrdily splnění natvrdo. Bez výsledku zkoušení, e) nebo f) se netvrdí nic |
| Hůlka závěru | nic nevloží, upozorní a skočí na pole. **V programu ji ale nespouští žádné tlačítko.** Závěr se vkládá přes „Typický text“, kde si text schopno / neschopno vybíráte sami |
| Text e-mailu | větu o výsledku vynechá |
| Seznam archivu a filtr | „—“, filtr „neuvedeno“ |
| Hromadný tisk, soubor pro kolegu, načtení souboru | jdou stejnou cestou, "" se zachová |
| Protokol jednoho spotřebiče i všech po jednom | „—“ a „Celkový výsledek není vyplněn.“ |
| Kontrola před PDF | tři chyby a jedno upozornění se seznamem písmen |

## Prosím rozhodněte

1. **Vše vyhovuje u spotřebičů.** Celkové hodnocení V nedostane spotřebič, který má u chodu N nebo zapsanou závadu. Zadání to neříkalo, ale jinak by protokol tvrdil „schopen provozu“ u vadného kusu. Nechat?
2. **Spotřebiče v archivu.** Pole celkového výsledku nemají a dřív tam svítilo ✅ vždy. Teď se bere z řádků: jedno N = ❌, vše vyhovělo = ✅, jinak „—“. Nechat?

## Další věci, které zadání neurčilo

- Řádek spotřebiče od v9.184 nese neviditelnou značku. Starší řádky měly prázdné hodnoty odjakživa a bez značky by se jejich PDF změnilo.
- Zkouška chodu bez výsledku je jen upozornění, chybějící celkové hodnocení chyba.
- Dvě okna rozepsaná naráz: když přepíšete verzi z druhého okna, volby u závad se sloučí a žádná se neztratí. Ostatní pole se přepíší jako dosud.
- Enter u bodu prohlídky jen přejde dál, zaškrtává mezerník. V tabulce spotřebičů jde Enter o řádek dolů jako dosud.
- Šipky vlevo a vpravo ve výběrech spotřebičů dřív měnily hodnotu, teď jen chodí.
- Na telefonu je výsledek zkoušky pod jejím názvem, předtím byl až za posunem tabulky.
- Otevření elektro zprávy, LPS a strojů přidávalo do dat formuláře skrytý prázdný řádek spotřebiče. Už ne.

## Na co jsem narazil a neopravoval

Když je zkouška e) nebo f) „Nevyhovuje“, PDF pod tabulkou dál píše, že impedance a chrániče vyhověly. Bylo to tak i dřív a zadání to neřešilo. Doporučuji opravit.

## Upravené testy

| Test | Úprava a důvod |
|---|---|
| `porovnani2`, `porovnani2-riso`, `test-nabijeci-stanice`, `test-stanice-ovladani`, `test-spotrebice-lhuty` | novou zprávu srovnávají se starší verzí, výsledky proto nejdřív vyplní na dřívější „Vyhovuje“ |
| `test-normy`, `test-normy-lps`, `test-stanice-ovladani` | z dat starší verze odečtou přesně ten jeden skrytý řádek spotřebiče |
| `test-kontrola-pdf` | „čistá zpráva“ výsledky vyplní, u spotřebiče i chod |
| `test-navazat-cisto` | body prohlídky se už nepřenášejí, přepínač jen přes Navázat |
| `test-mobil` | přibyly dva stavy |

Kontroly zůstaly všechny. Nové: `test-vysledky-prazdne` (128), `test-zavady-minule` (41), `test-body-prohlidky` (19).

## Výsledky cílených testů

- 72 testů prošlo: 3 nové, 68 stávajících k revizním zprávám, archivu, záloze a plánu a mobilní test. Sedm stávajících napoprvé neprošlo kvůli starému předvyplnění, po úpravách z tabulky výš prošly.
- `porovnani2` (elektro a LPS proti v9.183 po vyplnění výsledků): shodné.
- `test-mobil`: všech 246 stavů a kontrol na každé z pěti šířek (360, 375, 390, 414, na šířku), pravidla pro PC na 1366 a 1920 px.
- Po prvním průchodu přibyly dvě drobné úpravy (rozložení zkoušek na telefonu, ZPĚT nesáhne do jiné zprávy). Znovu po nich běželo 24 testů včetně nových, `test-typy-krizem` a mobilního, zbytek ne.

## Co ověřené není

- Celá regrese (testy rozvaděčů, oteplení a rizika LPS se nespouštěly).
- Skutečný telefon a tiskárna, Firefox a Safari. Oranžové zvýraznění potřebuje prohlížeč zhruba od roku 2023, jinak pole zůstane bez barvy.
- Zpráva s nevybranými výsledky otevřená ve v9.183: starší program u ní vytiskne „není schopno“.

## Snímky

**Zkoušky před Vše vyhovuje**

![Zkoušky před Vše vyhovuje](snimky/01-zkousky-pred.png)

**Po Vše vyhovuje**

![Po Vše vyhovuje](snimky/02-zkousky-po.png)

**Kontrola před PDF**

![Kontrola před PDF](snimky/03-kontrola.png)

**PDF, titulní strana bez výsledku**

![PDF, titulní strana bez výsledku](snimky/04-pdf-titulka.png)

**PDF, zkoušky bez výsledku**

![PDF, zkoušky bez výsledku](snimky/05-pdf-zkousky.png)

**Spotřebiče**

![Spotřebiče](snimky/06-spotrebice.png)

**LPS, výsledek prohlídky**

![LPS, výsledek prohlídky](snimky/07-lps-prohlidka.png)

**Stroje, výsledek prohlídky**

![Stroje, výsledek prohlídky](snimky/08-stroje-prohlidka.png)

**Stroje, výsledek zkoušení**

![Stroje, výsledek zkoušení](snimky/09-stroje-zkouseni.png)

**Závady z minulé revize, sbalené**

![Závady z minulé revize, sbalené](snimky/10-pruh-sbaleny.png)

**Závady z minulé revize, rozbalené**

![Závady z minulé revize, rozbalené](snimky/11-pruh-rozbaleny.png)

**Karta Prohlídka**

![Karta Prohlídka](snimky/12-karta-prohlidka.png)

**Příloha v PDF**

![Příloha v PDF](snimky/13-pdf-priloha.png)

**Okno měřicího listu**

![Okno měřicího listu](snimky/14-teren-okno.png)

**List do terénu**

![List do terénu](snimky/15-teren-list.png)

**Telefon, zkoušky**

![Telefon, zkoušky](snimky/16-telefon-zkousky.png)

**Telefon, závady**

![Telefon, závady](snimky/17-telefon-zavady.png)

**Telefon, Prohlídka**

![Telefon, Prohlídka](snimky/18-telefon-prohlidka.png)
