# v9.176 – zpráva 01 (krok 1)

- **Datum a čas:** 26. 12. 2026
- **Verze:** v9.176
- **Pracovní větev:** `claude/ecstatic-bell-redgez`, commit `9997d46`
- **PR:** zatím není
- **Stav: ČEKÁ NA SCHVÁLENÍ**

Průvodce funguje celý ve všech třech cestách a watty u zdroje jsou opravené. Prosím o schválení snímků. Plná regrese ani nový test průvodce ještě nejsou, patří do kroku 2.

## Co je hotové
- **Nový rozvaděč:** základ → přívod → vývody → chrániče, fáze a skříň → souhrn → Vložit.
- **Rekonstrukce:** výchozí stav (prázdný / z revizní zprávy / podle podobného) → údaje → co zůstává → co se mění → kontrola a K dohledání → souhrn.
- **Dokumentace beze změny:** původní štítek → výchozí stav → údaje → co zůstává → kontrola → souhrn. Místo výrobního štítku se tiskne doplňkový.
- Přepnutí z dokumentace na rekonstrukci, vložení jako jeden krok ZPĚT, pokračování po zavření okna.
- **Zdroj:** 40 W při účinnosti 85 % a 230 V se do hlavního vypínače počítá jako 0,20 A. U zdroje jde zadat i cos φ.
- **UPS a transformátory:** stejnou chybu nemají, zatížení ve wattech se u nich nezadává. K poli Inc přibyla jen bublina, že tam patří ampéry ze sítě.

## Co jsem vyzkoušel
- Průchod všemi cestami v prohlížeči, dokumentaci beze změny na telefonu.
- 5 / 7 / 8 / 15 / 30 vývodů: 1 / 1 / 2 / 3 / 5 chráničů, světla i zásuvky na každém.
- Údaje z interní poznámky a označení původní / nový nejsou v PDF, štítku, DXF ani v souboru pro kolegu.
- Pět stávajících testů rozvaděče prošlo (shoda starých dat, dokumenty, PSC, oteplení, větrání a zdroje). V testu omezení na InA jsem opravil přípravu dat, padal i na v9.175.

## Co jsem doplnil nad zadání
- Pole **Jmenovitý proud rozvaděče InA** v kroku Přívod. Bez něj by na štítku chybělo.
- U vývodu zaškrtávátko **spínat stykačem**, aby po vložení bylo k čemu nabídnout „Nastavit ovládání…“.
- Rekonstrukce i dokumentace mají také kroky Základní údaje a Přívod.

## Prosím rozhodnout
1. **Přípojnice N a PE.** Průvodce je nevkládá, protože v zadání nejsou. Hned po vložení proto „Co ještě chybí“ hlásí chybu „není přípojnice PE“. Mám je vkládat a počítat do volného místa? Doporučuji ano.
2. **Fotky původního štítku.** U dokumentace beze změny se netisknou, jen se ukazují v programu. Mají jít do PDF?
3. **Konec zadání.** Text skončil u bodu 9 „štítek, techn“. Doplnil jsem si „technické údaje“. Bylo tam ještě něco?

## Snímky
| | |
|---|---|
| 1 úvod | ![](snimky/01-uvod.png) |
| 2 vývody (A3) | ![](snimky/02-vyvody.png) |
| 3 chrániče a skříň (A4) | ![](snimky/03-chranice-skrin.png) |
| 4 souhrn (A5) | ![](snimky/04-souhrn.png) ![](snimky/04b-souhrn-dole.png) |
| 5 po vložení | ![](snimky/05-po-vlozeni.png) |
| 6 výchozí stav a interní poznámka (B1) | ![](snimky/06-vychozi-stav-interni.png) |
| 7 co se mění (B3) | ![](snimky/07a-co-se-meni-pridat-okruh.png) ![](snimky/07-co-se-meni.png) |
| 8 kontrola a K dohledání (B4) | ![](snimky/08-kontrola-k-dohledani.png) |
| 9 štítek a technické údaje rekonstrukce | ![](snimky/09-stitek-rekonstrukce.png) ![](snimky/10-technicke-udaje-rekonstrukce.png) |
| rekonstrukce po vložení (N = nový, jen na obrazovce) | ![](snimky/11-rekonstrukce-po-vlozeni.png) |
| co zůstává (B2) | ![](snimky/12-co-zustava.png) |
| dokumentace beze změny | ![](snimky/13-dokumentace-doplnkovy-stitek.png) ![](snimky/14-dokumentace-technicke-udaje.png) ![](snimky/15-dokumentace-k-dohledani.png) ![](snimky/16-dokumentace-zalozka.png) |
| zdroj ve wattech | ![](snimky/17-zdroj-watty.png) |
| telefon | ![](snimky/18-telefon.png) |
