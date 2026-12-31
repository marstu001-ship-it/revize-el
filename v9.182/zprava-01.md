- **Datum a čas:** 2026-12-31 08:09 UTC
- **Verze:** v9.182
- **Pracovní větev:** `claude/festive-albattani-eg5mqj` (základ main `fece56c`, v9.181)
- **Commit:** `b8dce39b6eabbab8ebc7e6343cad0563354d1cbe`
- **PR:** zatím není
- **Stav:** ČEKÁ NA SCHVÁLENÍ

# Revize nabíjecích stanic elektromobilů

Celé zadání je naprogramované. Nové testy, plná regrese, PR ani sloučení se nedělaly. Vyzkoušel jsem to ručními skripty v prohlížeči:

- Zpráva bez stanice (dům, byt, průmysl, společné prostory) má stejná data i stejné PDF jako ve v9.181. Jediné změny formuláře jsou nové tlačítko, dvě nové normy v seznamu a deset nových závad v nabídce.
- Otevření zprávy se stanicí nic nezmění.
- V PDF žádná strana nepřeteče, ani s pěti stanicemi, 46 obvody a dlouhou poznámkou.
- Na šířce 320 px se karta neposouvá do strany.

## Zpráva se stanicí ve v9.181
Otevře se bez chyby jako běžná elektro zpráva, karty stanic ale nejsou vidět ani v PDF. Při uložení v9.181 zahodí pole `nabijeci_stanice`, obě nové normy a zaškrtnutou síť TN-S nebo TT.
Nic se ale neztratí: v9.182 ukládá kopii karet i do nastavení tisku zprávy, které stará verze zachová. Po otevření ve v9.182 se karty, normy i síť vrátí.
**Výjimky:** kopie zmizí, když ve v9.181 v náhledu kliknete na „Uložit jako výchozí“ nebo „Zpět na výchozí“. A když ve v9.181 obvod přejmenujete nebo přečíslujete, je potřeba ho na kartě vybrat znovu.

## Navázat a měření obvodů
Navázat maže Zs, Riso, Rpe a hodnoty chrániče, stanice se chová stejně. **Nemaže** ale U, f, Z a Ik na svorkách rozváděče, zemní odpor ani výsledky zkoušek a) až i). Bylo to tak už dřív a neměnil jsem to.

## Co v zadání nesedělo nebo co jsem doplnil
1. **Stejný obvod u AC a DC karty.** Stanice s AC i DC výstupem má podle zadání dvě karty, takže by upozornění na stejný obvod svítilo vždy. U dvojice AC a DC proto dodá, že u jedné stanice je to v pořádku.
2. **Síť TT nebyla v nabídce u žádného podtypu.** Přidal jsem TT a TN-S jen k podtypu Nabíjecí stanice. U domu, bytu a dalších se TT vybrat nedá, takže upozornění na TT se tam neukáže.
3. **Stanice DC** nenabízí ani „vlastní chránič každého AC místa“ a „ochranu při stejnosměrné poruše“. Obojí jsem vzal jako body jen pro AC.
4. **Sled fází** se skryje jen tehdy, když je z jističe nebo kabelu poznat jednofázový obvod. Jinak zůstane.
5. **Platnost ČSN EN IEC 61851-1 ed. 3** v zadání nebyla, u normy zatím datum není.
6. **Kopírovat zprávu** vynechá i výrobní číslo stanice, protože jde o jiný objekt. Navázat ho nechá. Poznámka se přenáší v obou případech.
7. **Kapitola v PDF** je podkapitola za rozváděči (např. 5.2), čísla dalších kapitol se tím neposunou.
8. **Vybavovací časy zkratu CP–PE a diody** se zapisují v sekundách, přerušený PE v milisekundách. Jde napsat i jednotka.
9. Tisk měření samostatně a Excel měřicího listu mají stanici také.

## Rozhodněte, prosím
- Od kdy platí ČSN EN IEC 61851-1 ed. 3?
- Má být síť TT v nabídce i u domu, bytu, průmyslu a společných prostor? Bez vašeho pokynu ji tam nepřidám.

## PDF
- [AC, chránič v rozváděči](pdf/pdf-1-ac-chranic-v-rozvadeci.pdf)
- [AC, chránič ve stanici](pdf/pdf-2-ac-chranic-ve-stanici.pdf)
- [DC](pdf/pdf-3-dc.pdf)
- [Dům se stanicí](pdf/pdf-4-dum-se-stanici.pdf)

## Snímky
Výběr typu
![](snimky/s1-vyber-typu.png)
AC, řešení 1
![](snimky/s2-ac-reseni-1.png)
AC, řešení 2
![](snimky/s3-ac-reseni-2.png)
AC, řešení 3
![](snimky/s4-ac-reseni-3.png)
DC
![](snimky/s5-dc.png)
Upozornění
![](snimky/s6-upozorneni.png)
Telefon 320 px
![](snimky/s7-telefon-320.png)
Tmavý režim
![](snimky/s8-tmavy-rezim.png)
Měřicí list
![](snimky/s9-merici-list-1.png)
![](snimky/s9-merici-list-2.png)
![](snimky/s9-merici-list-3.png)
