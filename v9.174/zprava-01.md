# v9.174 – zpráva 01: snímky a souhrn ke schválení

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 18:18 (Praha) |
| Verze | v9.174 |
| Pracovní větev | `claude/keen-feynman-34y5qb` |
| Commit | `de1082b070f421b696c89e07354b15b305d96784` |
| PR | zatím není |
| **Stav** | **ČEKÁ NA SCHVÁLENÍ** |

> Text níže je zpráva tak, jak byla odeslána. Kód tehdy ještě nebyl commitnutý; commit výše obsahuje tytéž změny a navíc pravidlo o této větvi v CLAUDE.md.

---

Všechny body A–D jsou opravené ve v9.174 a snímky 1–8 máte výš. Zatím je to jen rozpracované tady: nic není commitnuté, odeslané ani sloučené.

**⚠ Nález navíc (D2):** prázdný termín příští revize se nedoplňoval jen u spotřebičů. v9.173 ho při otevření doplní **i u elektro, LPS a strojů** (datum zahájení + 24 měsíců). Pokud jste takovou zprávu potom uložili, může v ní být termín, který jste nezadali. Oprava platí pro všechny typy. Uložené zprávy jsem neměnil, protože doplněný termín od zadaného nepoznám.

## Co se změnilo
- **Ukládání na iPhonu:** zprávy i dokumenty jdou do databáze, localStorage je jen nouzová kopie. Stará data se převedou, přečtou zpět a porovnají.
- **Hlášky o uložení:** „Uloženo“ se ukáže až po potvrzeném zápisu. Když se neuloží nikam, objeví se červený pruh a data zůstanou v paměti.
- **Pomalá databáze:** program počká a změny sloučí. Při střetu téže zprávy nechá obě verze.
- **Riziko LPS:** kontrolní příklad vychází R = 2,4·10⁻⁵ (dřív 6,4·10⁻⁶), tedy nevyhovuje. Program navrhne SPD na vstupu LPL III–IV a LPS IV.
- **Měření a čísla:** vlastní čísla obvodů, chrániče typu S, jednotky a Pi („3x0,5“, „500 W“) fungují podle zadání.
- **Ostatní:** tisknou se dosud vynechaná pole, v textu je „více než 200 osob“ a u teploty okolí funguje „nechat prázdné“.

## Co jsem udělal jinak
- **Obnova zálohy** nejde spustit, dokud se databáze otevírá, aby se nesmíchaly dvě podoby dat.
- **Nečitelné číslo** u rizika LPS zastaví celý výpočet. Jinak by vyšel výsledek z jiné hodnoty, než jste napsali.
- **Hláška o opraveném výpočtu** je jen na obrazovce, ne v PDF. Zmizí, když výpočet změníte a uložíte.
- **Upozornění na nově tištěná pole** se u dokončené zprávy ukáže jednou. Po potvrzení si to program pamatuje.

## Co zůstává omezené
- Když je localStorage plné, neuloží se průběžný koncept právě psané zprávy. Uložení tlačítkem funguje.
- Dotaz při zavření okna Safari na iPhonu nemusí ukázat.
- Samotné „S“ v názvu, třeba „Hala S“, se bere jako chránič typu S, protože tak zní zadání.

## Testy
Nové testy na v9.173 selhávají a na nové verzi procházejí. Všechny ostatní testy prošly aspoň jednou, některé až po opravě testu nebo opakovaném spuštění. Osm starších testů jsem upravil, protože čekaly staré chování. Byl to jen předběžný běh po částech, celá regrese proběhne až nad commitem ke sloučení.

## K rozhodnutí
1. Má „S“ platit jen v poli Značka, a ne v názvu obvodu? „Hala S“ by se pak nepletla, ale typ S zapsaný jen v názvu by program nepoznal.
2. Chcete seznam zpráv, kde je termín přesně zahájení + 24 měsíců, abyste je mohl(a) zkontrolovat? Program by nic neměnil.

Schvalujete snímky, abych v9.174 commitnul, odeslal do větve `claude/keen-feynman-34y5qb`, spustil celou regresi a při výsledku „CELKEM ŠPATNĚ: 0“ založil jeden PR a sloučil ho do `main`?

---

## Snímky

1. Červený pruh při neuloženém stavu na iPhonu
   ![](snimky/01-neulozeno-iphone.png)
2. Hláška při pomalé databázi
   ![](snimky/02-pomala-databaze.png)
3. Riziko LPS, kontrolní příklad B1 a návrh opatření
   ![](snimky/03-riziko-navrh.png)
4. Upozornění B4 na změněný výsledek
   ![](snimky/04-riziko-oprava-hlaska.png)
5. Chrániče typu S a jednotky v měření
   ![](snimky/05-typ-s-a-jednotky.png)
6. Vlastní čísla obvodů po znovuotevření
   ![](snimky/06-vlastni-cisla.png)
7. PDF s hlavním jističem, poznámkou k závadám a upozornění před PDF
   ![](snimky/07a-pdf-hlavni-jistic.png)
   ![](snimky/07b-pdf-poznamka-k-zavadam.png)
   ![](snimky/07c-upozorneni-pred-pdf.png)
8. PDF stroje
   ![](snimky/08-pdf-stroj.png)
