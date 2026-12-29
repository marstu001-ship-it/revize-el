# v9.179 – zpráva 01: výpis materiálu k objednání u rozvaděče

- Datum a čas: 29. 12. 2026 21:05 (Praha)
- Verze: v9.179 · 2026-12-29
- Pracovní větev: `claude/stoic-galileo-5gc2bb`, commit `34fe5a4ae8f77edc7d0cdc64dd6eed5186d17a8b`
- PR: zatím není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Doplňky A–C jsou hotové. PR není a do `main` nic nešlo.

## Doplněno
- **A** Číslo se čte z části „obj. č." nebo „kat. č." v poznámce přesně podle vašeho pravidla. Pole obj má přednost. Platí i pro skříně, pole, vložky, hřebeny a svorky, do dat se nic nezapisuje.
- **B** „Objednací číslo dopočítané z řady, ověřte" a „už se nevyrábí, vyberte náhradu" je u řádku na obrazovce, v Excelu, PDF i v kopii. Počet nevyráběných je nad výpisem, v Excelu a v PDF.
- **C** Bez objednacího čísla je v kopii vždy „typ …".

## Co zadání neurčuje a jak jsem to vyložil
**Doplňky A–C**
- „Dopočítané z řady" se ukáže, jen když se číslo opravdu přečetlo. Bez čísla by nebylo co ověřovat.
- Zápis „obj. č. 41636 dopočítána z řady" bez závorky a bez „|" pravidlem neprojde, takže zůstane typ.
- Stejné číslo psané jednou s mezerami a jednou bez nich se bere jako jedno.
- Týká-li se upozornění jen části sečtených kusů, je před ním počet („1× už se nevyrábí").
- U dokumentace beze změny je i nad soupisem jen „Už se nevyrábí: 1 řádek", bez výzvy.

**Výpis**
- Výrobce a objednací číslo bez typu se bere jako objednatelné. Do „Doplnit před objednáním" jde položka bez výrobce, nebo bez typu i čísla.
- Přípojnice a svorkovnice výrobce je 1 kus s počtem svorek v názvu. Obecná svorkovnice s 10 svorkami je 10 kusů.
- Pojistkové vložky se počítají jedna na pól. Když v návrhu nejsou, je to u odpínače napsané.
- Ventilátor, termostat, mřížka a vidlice mají v návrhu jen text. Číslo a výrobce dostanou, jen když přesně odpovídají jediné položce knihovny.
- Sběrnice výkonového rozvaděče je ve výpisu jako sada bez délky.

**Rekonstrukce**
- Skříň nemá v datech příznak „nová". Ve výběru „jen nové" proto není, program to napíše a nabídne ji přidat. Volba platí do zavření programu.
- Ve vlastnostech přístroje přibylo „neurčeno – vyberte", když u něj původ není zadaný. Dřív tam bylo „nový přístroj".

**Víc rozvaděčů (bod G)**
- Je hotové. Výběr je v okně přes odkaz „Výpis materiálu z více rozvaděčů" na seznamu. Dokumentace beze změny má vlastní list, do součtu nejde.

## Testy
- Nový `test-vypis-materialu.js`: 61 z 61. Knihovna se nahrává skutečným importem z CSV bez sloupce pro objednací číslo, všechna data jsou vymyšlená.
- Hlavičku skutečné knihovny nemám. V testu jsou sloupce šablony programu bez objednacího čísla. Na skutečném souboru to vyzkoušené není.
- Dotčené testy prošly: dokumenty rozvaděče 83, výkonový rozvaděč 91, stará data 30, průvodce 77, Excel 28, mobil (stavy výpisu a Dokumentů) 25.
- Plná regrese na tomto commitu neběžela. Na předchozím commitu 94c9950 jsem ji zastavil kvůli doplňkům, do té doby prošlo 128 testů a žádný neselhal.

## Snímky
1. Výpis, 35 přístrojů, čísla z poznámky, počítač: ![](snimky/01-vypis-pocitac.png)
2. Totéž na telefonu: ![](snimky/02-vypis-telefon.png)
3. Rekonstrukce, jen nové: ![](snimky/03-rekonstrukce-jen-nove.png)
4. Výběr víc rozvaděčů: ![](snimky/04-vic-rozvadecu.png)
5. PDF: ![](snimky/05-pdf.png)
