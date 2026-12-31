- **Datum a čas:** 2026-12-31 10:41 UTC
- **Verze:** v9.183
- **Pracovní větev:** `claude/festive-albattani-eg5mqj` (základ main `0ee9cdb`, v9.182)
- **Commit:** `416c31ddbb68ba52d7a900c893af0202ea97bdc1`
- **PR:** zatím není
- **Stav:** ČEKÁ NA SCHVÁLENÍ

# Navázat bez starých hodnot, klávesnice, prohlídka u nabíječky, dvě okna

Všech sedm bodů je naprogramovaných. Nové testy, regrese, PR ani sloučení se nedělaly. Vyzkoušeno skripty v prohlížeči (Chrome):

- Celá karta skutečnými stisky Enter a Shift+Enter, dvě karty, AC se všemi pěti řešeními a DC. Kurzor prošel všechna viditelná pole ve správném pořadí a každé bylo vidět. Šipky, Home a End na každém poli nezměnily žádnou hodnotu, kolečko nad výběrem také ne.
- Navázat a Kopírovat u elektro, nabíječky, LPS, strojů a spotřebičů: původní zpráva beze změny, prohlídka a zkoušky a) až i) jako v nové zprávě.
- Zpráva bez stanice (dům, byt, průmysl, společné prostory, LPS, stroje): stejná data i text PDF jako ve v9.182. Totéž zpráva se stanicí uložená ve v9.182.
- Dvě okna naráz: mazání, úprava i souběžné přidání řádků.
- Telefon 320 a 375 px, světlý i tmavý: bez vodorovného posunu, prvky od 40 px.

## Potřebuji rozhodnout

1. **Hláška a skutečný stav zkoušek.** Úplně nová zpráva má prohlídku, zkoušení i zkoušky předvyplněné na „Vyhovuje“. Podle zadání je po Navázat vracím na tento stav, takže nejsou prázdné, i když hláška říká „výsledky jsou prázdné“. Navrhuji hlášku „Naměřené hodnoty jsou prázdné, výsledky zkoušek jsou jako v nové zprávě. Doplňte nové.“ Teď je tam vaše znění.
2. **LPS a spotřebiče mají jinou hlášku.** Vaše věta by tam neplatila, protože část výsledků zůstává (viz tabulka níž). U LPS se dodává „Výsledky prohlídky LPS zůstaly z minulé revize, projděte je.“, u spotřebičů je „Naměřené hodnoty spotřebičů zůstaly z minulé revize, přepište je.“

## Co se z minulé revize dál přenáší

Nic z toho jsem neměnil.

| Co zůstává | Kde | Můj názor |
|---|---|---|
| Celkový výsledek (schopno / neschopno) | všechny | **chyba** – „neschopno“ zůstane, i když jsou závady smazané |
| Závěr, vlastní znění posudku | všechny | **chyba** – popisuje minulou revizi |
| Poznámka k závadám | všechny | **chyba** – závady se mažou, poznámka zůstane a tiskne se |
| Termín příští revize | Navázat | **chyba** – zůstane starý termín; Kopírovat ho maže |
| Přerušení revize od–do | všechny | **chyba** – staré dny |
| Důvod mimořádné revize | všechny | **chyba**, u pravidelné revize se pole neukazuje |
| Naměřené hodnoty, výsledky a závady spotřebičů | spotřebiče | **chyba**, nejzávažnější z celého seznamu |
| Výsledky prohlídky LPS | LPS | **chyba** |
| Hodnota v „jiném řádku“ tabulky obvodů | elektro | nejasné – bývá tam údaj o přístroji i naměřená hodnota |
| Doporučená lhůta | všechny | záměr |
| Kdo přebírá, kdo byl přítomen | všechny | záměr u Navázat, u Kopírovat (jiný objekt) spíš chyba |
| Popis, předmět, dokumentace, přílohy, normy, soustava, ochrana, zaškrtnutí Prohlídky | elektro, většina i jinde | záměr |
| Rozváděče, obvody, jištění, Isc, kabely, údaje stanic | elektro | záměr, podle zadání |
| Údaje o jímací soustavě, svodech, zemniči a zemině | LPS | záměr |
| Údaje o strojích, seznam měření a kontrol | stroje | záměr |

Závady, naměřené hodnoty LPS a měření i kontroly strojů se mazaly už dřív a mažou se dál.

## Jak se chová to, co zadání přesně neurčilo

- **Poznámka:** Enter nový řádek, Ctrl+Enter dál, Shift+Enter zpět. Šipka z ní odejde, až když je kurzor na úplném začátku nebo konci textu.
- **Šipky vlevo a vpravo** na výběru přejdou na sousední pole v řádku (výsledek → naměřený čas). Dřív také měnily hodnotu.
- **Po skoku** se označí obsah i u textových polí, stejně jako při Tab.
- **Ctrl+D** nic neudělá, když je výsledek nad ním prázdný.
- **Shift+Enter** z prvního pole první karty nikam nejde.
- **Výběry v kartě rozváděče** („Napájen z“) se chovají stejně: šipky ani kolečko hodnotu nezmění.
- **Rychlé zadávání** bere měření, provedení a zkoušky. „Zkoušeno čím“ a typ adaptéru v něm nejsou, ty se vyplní na kartě.
- **Upozornění na vzor** se ukáže, až když je na kartě vybraný druh.
- **Okno vlastních norem** pracuje s rozepsanou kopií a do dat ji zapíše až Uložit. Dřív se po „Přidat normu“ ztratil text rozepsaný v jiném řádku, to je tím opravené.
- **Přístroj** dostane při první úpravě neviditelné označení (nový nepovinný klíč), otevřením nic.

## Na co jsem narazil a neopravoval

- Uložení okna vlastních norem v otevřené zprávě vrátí zaškrtnutí norem na výchozí stav, ruční výběr se ztratí. Je to tak i ve v9.182. Mám to opravit v této verzi?
- Zprávu z v9.183 uloženou znovu ve v9.182 připraví starší verze o čtyři nové řádky provedení. Ostatní údaje stanice zůstanou.
- Pouhé otevření plánu si v paměti doplní výchozí rozsah let (tak to bylo vždy). Techniků, přívlastků, norem ani přístrojů se to netýká.

**Zkuste prosím na skutečném telefonu:** klávesu „Další“ u polí na kartě a jestli pole nezůstane pod klávesnicí. Emulace to neověří. Ve Firefoxu a Safari jsem to také nezkoušel.

## Snímky

Horní pruh bez Prohlídky:
![](snimky/s1-pruh-bez-prohlidky.png)
Nové řádky na kartě:
![](snimky/s2-karta-nove-radky.png)
Rychlé zadávání se stanicí:
![](snimky/s3-rychle-zadavani.png)
Upozornění na vzor na kartě a u popisu:
![](snimky/s4-vzor-na-karte.png)
![](snimky/s5-vzor-u-popisu.png)
Telefon 320 px:
![](snimky/s6-telefon-320.png)

PDF (vymyšlená data): [AC, chránič v rozváděči](pdf/pdf-1-ac-chranic-v-rozvadeci.pdf) · [AC, chránič ve stanici](pdf/pdf-2-ac-chranic-ve-stanici.pdf) · [DC](pdf/pdf-3-dc.pdf)
