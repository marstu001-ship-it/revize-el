# v9.180 – starý snímek už nepřepíše sloučená data

- Datum a čas: 30. 12. 2026 13:29 (Praha)
- Verze: v9.180 · 2026-12-30
- Pracovní větev: `claude/stoic-galileo-5gc2bb`
- Commit: `d4a4b670bbd98e3414e7e9b20f7fe937ecc4a281` (navazuje na `f22051c`, základ main `84cbe4c`)
- PR: není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Ztráta v bodě D je opravená. Dvě okna, v každém 25 nových, 5 úprav a 5 smazání bez čekání na uložení: ve 100 bězích bez zpomalení a v 10 běžích s 6× zpomaleným procesorem se neztratilo nic, nic se nevrátilo ani nezdvojilo. Platí to pro zprávy, odběratele i dokumenty, v obou oknech i po novém otevření. Na f22051c test selže.

## Co je opravené
1. **Starý snímek po výměně dat:** vaše řešení s počítadlem `u.vymen`, tak jak jste ho popsal.
2. **Stejná značka ve dvou oknech – navíc.** Se samotným počítadlem (a s opravou čtení z bodu 3) se pořád něco ztratilo nejméně ve 4 bězích z 10. Obě okna totiž můžou dostat stejnou milisekundovou značku. Okno pak zápis z druhého okna pokládalo za svůj, který teprve čekal ve frontě, a přepsalo ho. Vlastní zápis se teď pozná jen podle starší značky.
3. **Načtení dat (`ulzNacti`, `loadStore`, `dokNacist`) – stejná chyba na dalších třech místech:**
   - načtení doběhlo mezi zrušeným zápisem a jeho sloučením a zahodilo neuložené změny,
   - uložení se vešlo mezi přečtení databáze a výměnu dat v paměti,
   - vlastní zápis do databáze selhal, mezitím uložilo druhé okno a načtení vzalo jen vlastní kopii.

   Data se teď vymění ve stejném kroku, ve kterém se naposledy ověří, že se mezitím nic neuložilo.
4. **Obnova ze zálohy a ZPĚT:** ztrácely data stejnou cestou jako bod 1, vlastní úpravu nepotřebovaly.

Vyprázdněná databáze se při sloučení dál nebere jako smazání všeho, platí paměť. Formát dat, zálohy ani vzhled se nemění.

## Testy
`test-ulozeni-soubeh.js` má 83 kontrol. Na f22051c jich 15 selže, teď projdou všechny. Nové části:
- **rychle:** dvě okna bez čekání, 10 běhů po sobě (zprávy, odběratelé, dokumenty),
- **rizeny:** uložení přesně během rozběhnutého sloučení, bez náhody, zvlášť zprávy a dokumenty,
- **znacka:** stejná značka v obou oknech,
- **cteni:** tři případy z bodu 3,
- **obnova:** obnova přesně během sloučení, obnova zatímco druhé okno ukládá (5 běhů), ZPĚT přesně během sloučení.

Z nových kontrol na f22051c neselhala jediná věcná: ZPĚT celé obnovy, když druhé okno mezitím uložilo (odmítne se a nic se neztratí). Zůstala jako pojistka.

Po posledním commitu prošlo všech 33 souvisejících testů: ulozeni-soubeh 83, uloziste 98, uloziste-pojistky 39, knihovna-uloziste 36, ochrana-nacitani 95, typy-krizem 7, dve-okna 11, dve-okna-zprava 14, autozaloha 9, ochrana-dat 50, obnova 22, dokumentace 115, dok-soubor 23, dok-ukladani 40, prenos-zprav 25, hromadne 41, rozvadec-stara-data 30, technik-zpravy 25, novinky-pravda 8, form-archiv 96, zavady-odstraneni 70, rozvadec-objekty 30, razeni-archivu 11, plan-shody 26, ctrlz 12, pruvodce-sestaveni 77, kontrola-pdf 62, plan-terminy-zakaznici 72, plan-lhuta-zprava 12, plan-excel-mesice 38, riziko-opravy 25, archiv-mobil 9, cislovani 55.

## Co zbývá a neopravoval jsem
- **Zavření okna uprostřed ukládání.** Podle kódu: když se okno zavře v těch milisekundách, než doběhne sloučení, zůstane v localStorage novější kopie jen s jeho daty. Další otevření jí dá přednost před databází a změna z druhého okna by se ztratila. Totéž hrozí, když se v té chvíli otevírá další okno. Nezkoušel jsem to vyvolat.
- Knihovna přepisovaná mezi okny a pořadí zprávy v oknech „Přiřadit odběratele" a „Připojit starší zprávu" zůstávají na v9.181, jak jste řekl.
- iPhone jen v emulaci.

Plnou regresi, PR ani sloučení jsem nedělal.
