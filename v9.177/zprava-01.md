# v9.177 – zpráva 01: plán revizí a dvě drobnosti v měření

- Datum a čas: 26. 12. 2026 12:51
- Verze: v9.177 · 2026-12-26
- Pracovní větev: `claude/stoic-brahmagupta-nbf43x`, commit `4e9ac0ebec843552a0128bc9555e39a7f9ab353c`
- PR: zatím není
- Stav: **ČEKÁ NA SCHVÁLENÍ**

Body A–F jsou hotové. Do `main` nic nešlo a plná regrese zatím neběžela, pustím ji po schválení. Všechny chyby ze zadání jsem nejdřív vyvolal testem na v9.176.

## Co je nové
- **A** Jeden druh má v roce tolik termínů, kolik je potřeba („led ✓ · čvc“). V okně buňky je tlačítko „＋ termín“.
- **B** Každý zákazník má svůj řádek, i u strojů. Pod stejným názvem je napsané jeho jméno. Rozdělení uloženého objektu oznámí okno se seznamem.
- **C** Po termínu je se známým měsícem od prvního dne dalšího měsíce, u přesného data ze zprávy od dalšího dne.
- **D** Překonaný termín zmizí, když novější revize navazuje nebo má shodný předmět. Jinak zůstane a nápověda řekne proč. Číslo zprávy je v nápovědě u každého termínu i hotové revize ze zprávy.
- **E** „>45“ u chrániče 30 mA typ A svítí červeně, stejně „<“ na dolní mezi.
- **F** Jednotka z hlavičky se přečte, převod je vidět v náhledu a jde u sloupce vypnout.
- **Navíc opraveno:** filtr „Jen po termínu“ ukazoval každý objekt, který měl cokoli v minulém roce, i hotové revize.

## Co se u uložených plánů změní na pohled
Data se otevřením nemění, liší se jen zobrazení:
1. V roce přibudou termíny a hotové revize, které dřív zakryl jiný měsíc téhož druhu.
2. Termíny z letoška, kterým už uplynul měsíc, zčervenají. Dřív až po Novém roce.
3. Zmizí termíny překonané novější navazující revizí.
4. **Vedle ručního termínu se může znovu ukázat termín ze zprávy.** Stane se to tam, kde jste ho dřív v buňce přesunul na jiný měsíc nebo odškrtl a v roce něco zůstalo. Ze starých dat nejde poznat, že to bylo schválně. Stačí ho v okně buňky odškrtnout, podruhé se nevrátí.
5. Místa se zprávami více zákazníků se rozdělí. Nové řádky jsou v „Nezařazené objekty“.
6. Filtr „Jen po termínu“ ukáže méně objektů.

## Co zadání neurčuje a jak jsem to vyložil
**Zákazníci**
- Zákazník je provozovatel ze zprávy. Název je první řádek pole. Je-li v něm jednou „Jan Novák“ a jednou „Jan Novák, Dlouhá 1“ a chybí IČO i karta odběratele, vyjdou dva zákazníci.
- Stejné IČO znamená téhož zákazníka i při dvou různých kartách v knihovně. Stejné jméno na dvou kartách bez IČO jsou dva.
- Otevření plánu nesmí nic zapsat, proto se rozdělení uloží až tlačítkem „Rozumím“, případně první úpravou objektu. Do té doby se okno ukáže při každém otevření.
- Okno se ukáže jen u objektů, které máte v plánu uložené nebo skryté. Řádky odvozené jen z archivu se rozdělí bez oznámení, jinak by okno skákalo u každého dalšího „Rodinného domu“.
- Skrytý objekt zůstane skrytý jen původnímu zákazníkovi: podle složky, jinak podle nejnovější zprávy ke dni skrytí.

**Termíny**
- Ruční termín splní revize ze zprávy v témže měsíci, později v roce, nebo nejvýš dva měsíce předem. Vzdálenější ruční termín zůstane naplánovaný.
- Ručně zapsaná hotová revize do dvou měsíců od revize ze zprávy se bere jako tatáž, jinak by se po vložení z Excelu ukazovala dvakrát.
- „Shodný předmět“ znamená stejný text „předmětem je“ i „není“. Mají-li obě zprávy vyplněné rozvaděče a žádný společný, beru je jako jiný rozsah, protože předmět často zůstává předvyplněný.
- U řádku stroje je předmětem ten stroj. U spotřebičů pole Předmět ve formuláři není, rozhoduje jen návaznost.
- Termín před novější revizí v dřívějším roce zůstává červený jako dosud.
- Plán vložený z Excelu bere u jednoho druhu se dvěma měsíci dál jen první z nich.

**Jednotky**
- Jednotka, která ke sloupci nepatří (mΩ u Riso, kV u Zs), se nepřevede a program upozorní.
- Hodnota jako „280/310“ se vloží beze změny a v náhledu je označená.
- U proudu, času a napětí na velikosti písmen nezáleží, u ohmů ano.

## Testy
- `test-plan-terminy-zakaznici.js`: 72 kontrol, bez chyby. Pokrývá celý seznam ze zadání.
- `test-vlozit-jednotky.js`: 17 kontrol, bez chyby.
- Všech 10 starších testů plánu, vložení z Excelu, barvy měření, křížový test typů zpráv a mobilní test pro stavy plánu a vložení: bez chyby. Porovnání zpráv elektro a LPS s v9.176 je shodné.
- 500 zpráv ve 170 objektech: vykreslení 17 ms, dřív 13 ms. Všech 500 na jednom místě: 14 ms, dřív 1 ms.
- Na skutečném telefonu se nezkoušelo.

## Snímky
1. Termín ve stejném roce
![](snimky/01-plan-termin-ve-stejnem-roce.png)
2. Dva zákazníci se stejným místem a oznámení
![](snimky/02a-oznameni-zakaznici.png)
![](snimky/02b-dva-radky-zakaznici.png)
3. Po termínu v aktuálním roce, filtr „Jen po termínu“ (datum na snímku 20. 6. 2026)
![](snimky/03-po-terminu-v-letosnim-roce.png)
4. Nápověda u překonaného termínu. Bublinu prohlížeče snímek nezachytí, proto je nakreslená se stejným textem.
![](snimky/04-napoveda-prekonany-termin.png)
5. Úprava buňky s více termíny
![](snimky/05-uprava-bunky-vic-terminu.png)
6. Tisk plánu
![](snimky/06-tisk-planu.png)
7. Telefon
![](snimky/07a-plan-telefon.png)
![](snimky/07b-plan-telefon-roky.png)
![](snimky/07c-okno-terminu-telefon.png)
8. Vložení z Excelu s převodem jednotek
![](snimky/08-vlozeni-z-excelu-jednotky.png)
