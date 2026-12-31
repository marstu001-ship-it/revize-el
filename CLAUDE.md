# CLAUDE.md — pravidla pro tento repozitář

Revize EL je single-page PWA (HTML + JS + service worker). Obsah se cachuje
v prohlížeči přes `sw.js`, takže uživatel nevidí změny, dokud se neinvalidně
cache.

**Aktuální verze: v9.185 · 2026-12-31**

## Povinné při každé změně kódu před commitem

**Pokud v commitu měníte `index.html`, `sw.js`, `manifest.json` nebo cokoliv
jiného, co prohlížeč cachuje, vždy taky:**

1. **Bumpněte `CACHE_NAME` v `sw.js`** na nový řetězec ve formátu
   `revize-el-vMAJOR.MINOR-YYYYMMDD` (datum = dnešní datum; minor bumpni
   o 1 oproti předchozí, major jen když je to velká změna).
2. **Bumpněte verzi v topbaru v `index.html`** na stejné MAJOR.MINOR a datum:
   `<span class="ver">vMAJOR.MINOR · YYYY-MM-DD</span>` — ať uživatel pozná
   vizuálně, že běží nová verze.

Obě změny dělejte v jednom commitu společně se změnou kódu. Uživatel se
tím nemusí zabývat — dělejte to automaticky, pokaždé.

**Bez bumpu cache uživatel neuvidí vaše úpravy** a bude si myslet, že
jste nic neudělali.

3. **Nová uživatelská funkce = karta v Novinkách** (`#screen-novinky`,
   nová karta nahoru). **Datum ber ze systémového data session**
   (`currentDate` v kontextu), NE odhadem podle předchozích karet —
   dřív se tím do Novinek dostalo chybné datum. Karta MUSÍ mít datum:
   `<div class="scard" data-nov-datum="YYYY-MM-DD">` a v titulku
   `<span class="nov-datum">D. M. YYYY</span>`. Z max. `data-nov-datum`
   se automaticky odvozuje pulsování tlačítka 📰 Novinky (localStorage
   `revize_el_novinky_seen`) — bez data se uživatelé o novince nedozví.

   **⚠️ NA NOVINKY SE VŮBEC NEPTEJ — kartu dělej JEN, když si o ni
   uživatel SÁM řekne** (pokyn uživatele 2026-09-24: „neptej se mě na
   novinku, dokud si o ni neřeknu"). Nahrazuje to dřívější pravidlo
   z 2026-08-11 („vždy se nejdřív zeptej"). Kartu nikdy nedávej
   automaticky a ani ji nenabízej na konci odpovědi. Když si o ni řekne,
   předlož text ke schválení.

   **Do Novinek patří JEN nové funkce, ne opravy chyb.** Kdo chybu
   nahlásil, ví o opravě; komu program fungoval, je informace o ní
   k ničemu (rozhodnutí uživatele 2026-08-11 — bugfixové karty se
   z Novinek smazaly). Pozor: „chybí popisek / ukazuje se špatný
   text / špatně se to zalomilo" je **oprava chyby**, i když se to
   týká něčeho, co uživatel vidí. Tedy:
   - **ANO:** nové pole, nové tlačítko, nový typ revize, nová nápověda,
     nová volba v nastavení, změna chování, kterou musí uživatel znát,
     aby program ovládal jinak než dřív.
   - **NE:** „už se neořezává PDF", „vrácený smazaný seznam příloh se
     už nevrací", „nadpis nezůstane viset na konci stránky", opravené
     překlepy, opravená gramatika v generovaném textu, opravené
     stránkování a podobné věci, které uživatel nijak neovládá.
   - Míchá-li commit funkci i opravu, do karty napiš **jen tu funkci**.
   - Oprava chyby sama o sobě = žádná karta (verzi v topbaru a
     `CACHE_NAME` bumpni normálně).
   - **Ani POHODLNOST, která nemění ovládání, kartu nedostane**
     (rozhodnutí uživatele 2026-09-18 u našeptávání místa: „zásadně to
     neovlivňuje funkcionalitu, je to jen příjemné překvapení"). Zkouška:
     *musí se uživatel kvůli tomu naučit něco nového, aby program ovládal?*
     Když ne — žádná karta, i když je to milé a pracné.

4. **Každá nová funkce se musí zkontrolovat i v šířce 375 px — spustit
   `testy/test-mobil.js`** (pokyn uživatele 2026-10-15). Nová obrazovka,
   záložka nebo dialog = přidat stav do `vsechnyStavy()` v testu. Úprava
   pro telefon patří **jen do bloku MOBIL** (oddíl „Mobil" níž), verze
   pro PC se jí nesmí změnit.

## 📨 Předávání zpráv uživateli — větev `cc-zpravy-v9.174` (trvalé pravidlo, pokyn uživatele 2026-12-25)

**Každá zpráva ke kontrole nebo schválení se zároveň uloží do větve `cc-zpravy-v9.174`** (orphan, bez historie programu).
**Je to jedna větev pro všechny další verze** — nové větve se nezakládají. Nikdy ji neslučovat do `main` a nezakládat z ní PR.

- Zprávy k v9.174 jsou v kořeni větve. **Od v9.175 má každá verze svoji složku** (`v9.175/`, `v9.176/`…) a v ní `zprava-01.md`,
  `zprava-02.md`… (**starší nepřepisovat**) a `snimky/` s obrázky, na které zpráva odkazuje.
- **Snímky ukládat zmenšené, nejvýš 1600 px na šířku.**
- Nahoře ve zprávě: datum a čas, verze, pracovní větev, hash commitu, číslo PR (pokud existuje) a stav
  **ČEKÁ NA SCHVÁLENÍ / REGRESE BĚŽÍ / HOTOVO / POTŘEBUJI ROZHODNOUT**.
- Pak celý text zprávy, stejný jako uživateli; u regrese souhrn výsledků a seznam testů, které selhaly.
- **Pracovní větev pushnout zároveň se zprávou**, aby šel kód zkontrolovat před schválením. Do `main` nic bez schválení.
- Repozitář je veřejný: ve zprávách ani na snímcích žádná data zákazníků, skutečné výkresy, texty norem ani klíče,
  jen vymyšlená data. Žádný force push.
- Postup: `git worktree add <scratchpad>/cc-zpravy cc-zpravy-v9.174`, soubory, commit, push.

**Úklid (sám, bez ptaní):** zprávy a snímky starší než dvě verze odstranit novým commitem v téže větvi, bez force push.
**Větve se nemažou a mazání se po uživateli nechce**: když větev nejde smazat (403), nechat ji být a do zpráv o tom nic nepsat.
Větev `cc-zpravy` zůstává, jak je. Co má zůstat natrvalo (co se změnilo a proč), patří do popisu PR, ne jen do zprávy.

## 🛑 PDF smí tvrdit provedenou zkoušku nebo splnění jen podle vyplněného výsledku (v9.185, prefixy kov, pdt, mnv, lpc)

Zadání uživatele 2026-12-31. Do Novinek nejde. **Pravidlo platí pro každý nový text v PDF:** věta „byla provedena", „ověřeno", „vyhovuje" se skládá
z výsledku, který technik vyplnil. Nevyplněno = „—", prázdno nebo odkaz. Hodnota „neprovedena", „neobsahuje", „nelze" nebo pomlčka není výsledek (`pdtHodnota`).

- **Kusové ověření rozvaděče** (`kovStav(d)` = { nevyh, chybi, pozn }, DBO, PSC i ZS; dokumentace beze změny nic): řádek v Dokumentech (`rozvDokChybiVykreslit`,
  položky s třetím prvkem 'ko') a okno před vydáním. **Všechny cesty vydání vedou přes `ovydVydat()`** (náhled z Dokumentů, z lišty i ze seznamu → Uložit PDF, Tisk
  přímo, Ctrl+P, sdílení na telefonu). Nová cesta, která z náhledu dělá soubor nebo tisk, musí jít taky přes ni. Štítek, návod a výkres prohlášení ani protokol
  nenesou, neptají se. Okno je `#modal-ovyd` i pro oteplení; chyba kontroly vydání nezastaví. „Opravit" otevře Dokumenty na prvním poli.
- **Poznámka protokolu** jen přes `kovPozn(d, odv, k)`: předvyplněná, která tvrdí činnost (`KOV_CINNOST`: 11.4, 11.6, 11.10), jen s „vyhovuje"; s „__" nikdy;
  vlastní text technika vždy. V poli zůstává (šedě, `kov-netisk`). Nová předvyplněná poznámka o činnosti = i do `KOV_CINNOST`.
- **Kapitola 1:** elektro `pdtZkousky(D)`, názvy `PDT_ZKOUSKY` jsou i pro tabulku zkoušek; stroje `pdtStroje(seznam, kapitola)` podle čísla 18.2 až 18.6 v členicím
  nadpisu („Zkouška 1", „pomocná měření" skupinu nemění, jiný nadpis bez čísla ji ukončí). U 18.2 je v závorce jen vyplněné (`PDT_182`, řádek se pozná
  podle textu). Elektro bez jediné provedené: „Žádná zkouška nebyla provedena." (všechny „Neprovedeno"), jinak „Výsledky zkoušek nejsou vyplněné." **U starších zpráv elektro a strojů se tenhle seznam změnit smí**, nic jiného
  (`bezSeznamuZkousek` v `testy/predvyplneno.js`).
- **Další věty podle výsledku (i u starších zpráv):** stroje pod tabulkou `pdtStrojeMezni` (izolační odpor jen s hodnotou 18.3, spojitost jen se svou
  hodnotou), elektro s chrániči pospojování jen s provedenou a) i f), poznámka 11.10 s tlačítkem T jen s chráničem v návrhu.
- **Porovnání PDF se starší verzí nesmí záviset na zlomu stran:** `spojStrany` v `testy/predvyplneno.js` (obsah stran za sebou, znak po znaku).
- **Spotřebiče** jen řádky s `bezV`: měření v protokolu kusu, „Vše vyhovuje" i kontrola před PDF podle `pdtSpotr` (rpe, riso, imA, bmn).
- **LPS P.č.** (`lpcCislo`): po řádcích, `tr.dataset.lpc` = pořadí při posledním číslování. Jiný text v buňce napsal technik a nepřepíše se. Obnova řádků `addLpsMereni(true)`.
- **Text z dat jako HTML jen přes `richHtml`, `richHtmlZTextu`, `mnvVlastni` nebo `esc()`.** `mnvText()` mění „<", které nezačíná povolenou značku, na znak; volá se na
  text z dat, ne na innerHTML editoru. HTML se rozebírá v `<template>` (`mnvRozebrat`), **nikdy v prvku živé stránky** — `<img onerror>` se tam spustí hned při zápisu.
  Zdroj obrázku i identifikátor v atributu taky přes `esc()`. Hlídá `test-bezpecny-text.js`: nová obrazovka nebo seznam s údaji ze souboru = přidat krok.

Testy: `test-pdf-tvrzeni.js` (`JEN=a|b|c|d|s`, stará strana port 8925 = v9.184 napevno), `test-bezpecny-text.js` (`JEN=<typ zprávy | dokumentu | zaloha>`),
stav v `test-mobil.js`. Test, který vydává PDF rozvaděče a zkouší něco jiného, si ověření vyplní přes `KOV_VYPLNIT`.

## Výsledky bez předvyplnění, závady z minulé revize, body prohlídky (v9.184, prefixy vyb, zmr, pbo)

Zadání uživatele 2026-12-31. Do Novinek nejde.

- **🛑 Chybějící klíč × hodnota "" (platí pro každé pole s výsledkem):** klíč v datech **chybí** = starší zpráva, chová se jako dřív („Vyhovuje" / „schopno",
  `vybChybejici`). Klíč **je a má ""** = technik zatím nevybral. Kód, který výsledek čte, musí "" ošetřit zvlášť (`=== ''`), nikdy `x || 'Vyhovuje'`
  ani `x === 'schopno' ? … : 'není schopno'`. Vrátit pole na „nevybráno" = zapsat "", **ne smazat klíč**.
- Pole: `prohlídka`, `zkouseni`, `zkousky.a–i`, `celkovy_vysledek`. Uložená zpráva se otevřením nemění a její PDF je stejné.
- **Kde se výsledky čtou:** posudek na titulce a závěr (`VYB_BEZ_VYSLEDKU`), řádky „Výsledek prohlídky / zkoušení" (`vybRadekPdf`, "" = „—"), tabulka zkoušek,
  věty o impedanci smyčky podle e) a chráničích podle f) (splnění tvrdí jen „Vyhovuje" nebo chybějící klíč; „Neprovedeno" = jen „Zkouška nebyla provedena."), hůlka závěru, e-mail, archiv (`vybVysledekArchivu`), kontrola před PDF.
- **Jedno pole, víc míst:** `#vyb-prohl` a `#vyb-zkous` se u LPS a strojů stěhují na záložku prohlídky / kontrol / měření (`vybUmistit`, obousměrně).
- **Spotřebiče:** jejich řádky měly prázdné klíče vždycky, proto nový řádek nese `bezV: '1'` (v DOM `tr.dataset.bezv`). Jen s ním znamená prázdné hodnocení
  „nevybráno" (`spotrStav` = null); starší řádek se čte postaru. Výsledek do archivu se počítá z řádků.
- **Vše vyhovuje** vyplní jen prázdná pole, hláška se ZPĚT (`vybVyplnit`). Hodnocení V nedostane spotřebič s nevyhovujícím chodem nebo zapsanou závadou.
- **Klávesnice** = `nstKlavesa` z karty stanice: prvek s třídou `vyb-nav` je v pořadí záložky (`vybPole`), výsledek navíc `vyb-pole` (V, N, X, Delete).
- **Závady z minulé revize:** `D.zavady_minule` = { uid předchozí zprávy: { klíč: { s: 'odstraneno' | 'trva', o } } }, vznikne první volbou. Klíč = otisk kódu, popisu
  a normy (stejné #2, #3), ne pořadí. Vložená závada nese `zMin` = „uid|klíč" → nevloží se dvakrát; `o` = otisk po vložení, podle něj se pozná úprava.
  Smazaná vložená závada = zase nerozhodnuto. Uložení přes verzi z druhého okna volby sloučí (`zmrSloucit`, třícestně proti `__zmrZaklad`). Navázat ani Kopírovat je nepřenesou.
- **Závada do formuláře a zpět** jen přes `zavadaVlozit` / `zavadaCti`.
- **Body prohlídky:** `D.prohlidka_pdf` = true jen zapnuté (Navázat přenese, Kopírovat ne), zaškrtnutí při obojím začínají prázdná. Příloha `pboPdfHtml` na konci PDF,
  nadpis `.pbo-nadpis` hlídá `jeNadpis`. List do terénu = volba `teren-body` ve stávajícím okně, listy na výšku; neukládá se do `STORE.teren`. Jediný seznam je `CL`.
- Skrytý prázdný řádek spotřebiče se u jiných typů zpráv už nezakládá (otevření ho dřív přidalo do dat formuláře).

Testy: `test-vysledky-prazdne.js`, `test-zavady-minule.js`, `test-body-prohlidky.js` (stará strana port 8924 = v9.183 napevno), stavy v `test-mobil.js`.

## Navázat bez starých hodnot, klávesnice, prohlídka u nabíječky, řádky ze dvou oken (v9.183, prefixy nst a okr)

Zadání uživatele 2026-12-31. Do Novinek nejde.

- **`vycistitNamerene(D, kopie)`** (Navázat i Kopírovat) = výsledky jako v nově založené zprávě. Maže naměřené hodnoty, zemní odpor, závady i poznámku
  k nim, přerušení, důvod mimořádné revize a příští termín. Prohlídku, zkoušení, zkoušky a schopno / neschopno nastaví na "" (od v9.184), závěr, vlastní posudek
  a prohlídku LPS z dat **odstraní**, takže `nacistData()` nechá stav nové zprávy (i vlastní texty typu). Spotřebiče: sloupce s `vysl` v `SPOTR_SLOUPCE` podle `SPOTR_NOVY`.
  Doporučená lhůta zůstane, jen když v ní není datum ani rok (`lhutaMaDatum`, čísla předpisů a norem se nepočítají). `kopie` navíc maže, kdo přebírá a kdo byl
  přítomen. „Jiný řádek" zůstává. LPS do v9.156 dostane nový tvar (`jim`), jinak by prohlídku předvyplnil „Odpovídá". Hláška je jedna: `VYCISTENO_TEXT`.
  **Nové pole zprávy:** `test-navazat-cisto.js` vyplní všechna pole a každé přenesené, které není v `PRENESE`, hlásí jako chybu.
- **Klávesnice** (`nstKlavesa`, `nstSkoc`, `nstSvisle`, `nstOdkryj`): karta stanice a pole rozváděče nad tabulkou. Enter / Shift+Enter po viditelných polích,
  šipky do řádku nad a pod, **žádná klávesa ani kolečko nesmí změnit hodnotu zavřeného výběru** (kromě V, N, X, Delete a Ctrl+D u výsledků). Otevřenou nabídku
  pozná `:open`. Tabulka obvodů má dál vlastní klávesy (`tabulkaNavFocus`). Nové pole karty = `data-nst`, do pořadí se zařadí samo.
- **Rychlé zadávání:** `nstRychlePolozky`; položka s `volby` = [[hodnota, text]] se jen vybírá, hodnota je v `#rz-pole` jako `dataset.h`.
  U výsledků platí 1, 2, 3 i V, N, X (stroje `STROJE_VYSL_KL`), tlačítka ukazují obojí.
- **Prohlídka** (záložka `checklist`) je u podtypu `nabijeni` schovaná (`style.display` tlačítka, nastavuje `novaZprava`; `updateTabNav` schované
  přeskočí). Zaškrtnutí v panelu zůstávají a ukládají se. Místo ní první čtyři řádky `NST_PROV` (`pMech`, `pZas`, `pOzn`, `pTest`) bez článku.
- **Vzor popisu:** `nstVzorVPopisu()` pozná nezměněný vzor porovnáním s `nstPopisText` — **změna textu vzoru = starý vzor ve zprávách už nepozná**.
- **Řádek seznamu podle totožnosti** (`okrKlice`, `okrIndex`, `okrUprav`): přístroje v Nastavení, vlastní normy, technici a přívlastky plánu. Klíč = uid / id,
  bez něj `#otisk` obsahu, **stejný jako v `ulzBunky()`**; do dat se zapíše až při úpravě. Zmizelý řádek = `OKR_NENI`. Přístroje se slučují po položkách
  (už ne `ULZ_CELE`). Editor norem pracuje s kopií `__normyE`, ukládá jen skutečné změny
  a po uložení vrátí ruční zaškrtnutí norem (nová norma nezaškrtnutá).

Testy: `test-navazat-cisto.js`, `test-stanice-ovladani.js` (port 8923 = v9.182 napevno), `test-dve-okna-seznamy.js`, stavy v `test-mobil.js`.

## Nabíjecí stanice elektromobilů (v9.182, prefix nst)

Zadání uživatele 2026-12-31. Do Novinek nejde. Podtyp elektro `nabijeni` (dlaždice), karta stanice v E. Měření u všech podtypů elektro.

- **Data:** `D.nabijeci_stanice = [{…}]` (klíče a pořadí `NST_KLICE`), jen vyplněné, bez stanice pole není a zpráva je bajtově jako dřív. Držitelem hodnot jsou
  pole karty (`data-nst`), vše ostatní se skládá z tabulek `NST_PROV`, `NST_MER`, `NST_ZK`, `NST_DC` — formulář, meze, PDF, měřicí list i Excel.
- **Vazba na obvod** = `s.obvod` ↔ `mereni[].nstUid`; v DOM vlastnost `tr.__nstUid`, **ne dataset** (kopie řádku ani rozváděče ji nepřevezme, vyjmutí a vložení ano).
  Ukládá se jen u obvodu, na který karta ukazuje. Zmizelý obvod karta napíše (`obvRozv`, `obvC`, `obvN`), nic nemaže.
- **Starší verze** (do v9.181) neznámé pole při uložení zahodí, `tisk` vrátí celé → kopie karet v `D.tisk.nst` (`nstZachranaDo` / `nstZachranaZ`), čte se jen,
  když `nabijeci_stanice` chybí; uložená zpráva se nemění. **Kopie patří jedné zprávě:** nese `z` (uid), `c`, `d` (číslo, datum) a `m` (byly naměřené
  hodnoty); nesedí-li, karty se nevrátí (Navázat a Kopírovat ve v9.181 ji přenesou do jiné zprávy). Kde je znám záznam archivu, volat `nstZachranaZ(D, uid)`.
  Do výchozího nastavení tisku nesmí (`tiskNastaveni` ji maže, při startu se uklidí ze `STORE.tisk`). První dvě soustavy `NAPETOVE.nabijeni` musí být stejné jako u `dum` (zaškrtnutí se ukládá podle pořadí).
- `NST_NAMERENE` = co nepřevezme kopie karty, Navázat ani Kopírovat zprávu. Upozornění (`nstUpozorneni`) jen na kartě, do kontroly před PDF nejdou.
- **Vzorový popis** `nstPopis('AC' | 'DC')`: vybírá druh první karty, bez druhu AC; při řešení 5 AC bez chrániče 30 mA. Neuvádí jako hotové nic, co se zapisuje na kartě.
  Vložený text se sám nemění. Síť TT a TN-S jen u podtypu `nabijeni` (rozhodnutí uživatele).
- PDF: podkapitoly za rozváděči, dva bloky `[data-rozv]` na stanici, které stránkovač drží pohromadě a dlouhé dělí po řádcích.

Test: `testy/test-nabijeci-stanice.js` (stará strana 8922 = v9.181 napevno), stavy v `test-mobil.js`, podtyp v `test-typy-krizem.js`.

## Dvě a víc otevřených oken: nedopsané změny, knihovna výrobců, pořadí zprávy (v9.181, prefixy okz, kns, zpi)

Zadání uživatele 2026-12-30. Do Novinek nejde. Formát zálohy ani dat se nemění, v9.180 nové klíče nezná a nevadí jí.

- **Nedopsané změny okna** (`okz…`): každé uložení dá do localStorage i malý balíček `revize_el_ceka_<store|dok>_<okno>_<n>` = jen změněné položky + deník
  (`ulzRozdilZ`) proti verzi databáze, ze které vychází. **Každé okno má svůj klíč** — společnou kopii si okna přepisují a mezi procesy prohlížeče ji navzájem
  hned nevidí. Zmizí po potvrzeném zápisu (`okzDopsano`, `okzUklid`). `<jm>_rada` v databázi = [[okno, n, značka]…], čí zápisy v ní jsou (nejvýš `OKZ_RADA`).
- **Co v řadě není, se sloučí** (`ulzSlouc`): při prvním otevření (`ulzNacti`, `ulzVyber`), při uložení v běžícím okně (`okzPrevezmi` → databáze v transakci
  řekne, jestli to chybí → `okzDodej`) a po pozdním otevření databáze (`ulzPozde`). Okno, jehož změny mezitím dopsal někdo jiný, je podle řady nepřidá podruhé
  (`okzDenik`, `u.mapy`, `u.prevzato`). Nový zápis do databáze mimo `ulzUloz` / `ulzZapisSlouc` musí řadu doplnit taky.
- Celá kopie nese `_vychazi` (okno, n, verze databáze, deník). Kopie bez ní (v9.180 a starší) se čte podle značek jako dřív.
- **Knihovna** (`kns…`): `dok_rozvKnihovna_zn` = značka poslední podoby. Zápis promítne moje změny (porovnání odkazů proti `__kns.m`) do toho, co je v databázi,
  v jedné transakci; položky se proto **nikdy nemění na místě**, vždy se nahradí celé. Stejná položka upravená v obou oknech = obě verze a hláška. Beze změny
  značky se knihovna znovu nečte. **Po zprávě z jiného okna jen `knihPrekreslit()`**, nikdy `rozvKnihovnaZmenena()` (zapisuje a hlásí → okna si psala dokola).
  ZPĚT vrací jen to, co akce změnila, ne celý seznam.
- **Zpráva se pamatuje podle totožnosti** (`zpiKlic` = uid, bez něj otisk obsahu; `zpiIndex`), nikdy podle pořadí: atribut `zpiAtr(z, i)`, klepnutí přes
  `zpiProved(el, fn)`. Archiv se může vyměnit mezi vykreslením a klepnutím i při otevřeném okně. Zmizelá zpráva = `ZPI_NENI`, nic se nezmění.
- **`test-verze.js`**: verze a datum v horní liště, `CACHE_NAME` a tady musí být stejné.

Testy: `testy/test-okna-zbytek.js` (`PORT=8902`, `JEN=<část>`), `testy/test-verze.js` (`VERZE=<commit>`). **Upraveno:** `test-knihovna-uloziste.js` (hlídá zápisy
přímo v IndexedDB), `test-uloziste-pojistky.js` (`_vychazi` není v porovnání kopie).

## Uložení ve chvíli, kdy se data v paměti vyměňují (v9.180)

Zadání uživatele 2026-12-30. Uložení mezi otevřením pomalé databáze a překreslením přepsalo databázi starým seznamem. Do Novinek nejde.

- **`archiv` a `odberatele` nejsou proměnné, ale přístup ke `STORE.archiv` / `STORE.odberatele`** (`defineProperty`). Rozejít se nemůžou; nezavádět jejich kopii.
- **`ulzPozde`:** výměna dat i `storePrekreslit()` v jednom kroku bez `await`, pak už jen `dokKnihovnaDoDok()` (knihovna; DOK se znovu nenahrazuje).
- **Zápis hlídá verzi databáze:** `u.videl` = { značka, otisky } verze, ze které paměť vychází, `u.bezi` = běžící zápisy (jen v paměti). Je-li v databázi
  jiná značka, transakce se zruší a `ulzZapisSlouc` v jedné transakci přečte, sloučí (`ulzSlouc`) a zapíše: smazané zůstane smazané, střet = obě verze a hláška.
- **Starý snímek se nezapíše:** `u.vymen` roste s každou výměnou celých dat (`ulzPrevzit`, `ulzNacti`), `ulzUloz` si ho pamatuje; jiný v transakci = jako cizí
  verze, sloučí se dnešní paměť. Vlastní rozběhnutý zápis se pozná jen podle STARŠÍ značky (`ulzZname(u, zn, t)`) — dvě okna můžou mít tutéž milisekundu.
- **`ulzNacti(u, prevzit)`** dává data do paměti sám, ve stejném kroku s poslední kontrolou, `u.videl` a `u.vymen`. Čeká na rozběhnutá uložení i se sloučením
  (`u.dopsano`); co se uložilo během čtení → čte se znovu. Kopie v localStorage má za běhu přednost, jen když ji psalo toto okno (`u.mojeLs`).
- **Otevřená rozepsaná zpráva, v databázi novější** (`__openZpravaObe`): uložení nechá obě verze, bez dotazu. Změna v jiném okně se ptá jako dřív.
- **Knihovna** změněná během čtení: platí paměť (`__knihPoradi`). **ZPĚT po načtení zpráv / dokumentů** vrací jen to, co načtení změnilo, ne celý seznam.

Test: `testy/test-ulozeni-soubeh.js` (`PORT=8902` proti předchozí verzi, `JEN=<část>`; `rychle` = 10 běhů dvou oken bez čekání na uložení); databázi i dočtení pouští test pokynem.

## Výpis materiálu k objednání u rozvaděče (v9.179, prefix vym)

Zadání uživatele 2026-12-29. Do Novinek nejde.

- Dokumenty → „🛒 Výpis materiálu" (DBO, PSC, ZS), dokumentace beze změny „📋 Soupis použitého materiálu". Excel, PDF (na šířku), Kopírovat. `vymPolozky(d, {cely, skrin})`
  = záznam za každou věc → `vymSecti` → `vymVypis`. Počítá se vždy znovu; ukládá se jen zapnuté `dokVyber.vymat` (do souhrnného PDF). Volby rekonstrukce jen v paměti (`VYM_VOLBA`).
- **Sčítání:** výrobce + `obj`, bez čísla výrobce + typ + všechny údaje `VYM_UDAJE` (nový rozlišující parametr knihovny = i sem). Totéž číslo s rozdílným údajem se nesčítá a upozorní;
  chybějící údaj nevadí. Bez výrobce, nebo bez typu i čísla = „Doplnit před objednáním". Číslo ani typ se nehádá.
- **Číslo z poznámky:** skutečná knihovna (CSV) nemá `obj`, číslo je v `pozn` („… | obj. č. 41636 | …"). `vymCisloZPozn` ho čte jen při sestavení výpisu (část začíná „obj. č." / „kat. č."
  a celá vyhoví `VYM_CISLO`; dvě různá = žádné), `obj` má přednost, do dat nic. Z poznámky jsou i upozornění „dopočítané z řady" a „už se nevyrábí" (`upoz`, i v kopii). Bez čísla je v kopii vždy „typ …".
- **Počty hřebenů, krytek a vodičů: `rzhMaterialPolozky` / `rzvMaterialPolozky` — z nich se skládá i text v PDF** (`rzhMaterial`, `rzvMaterial`). Vložky FU = jedna na pól; obecná svorkovnice
  = n svorek, přípojnice a svorkovnice výrobce = 1 ks. Ventilátor, termostat, mřížka a vidlice (v návrhu jen text) se párují s knihovnou jen při jediné přesné shodě.
- **Rekonstrukce:** `puvod` 'novy' ano, 'puvodni' ne, chybí = zařadit s „ověřit, zda objednat". Skříň příznak nemá: ve výpisu není, program to napíše a nabídne přidat. Hřebeny a vodiče zvlášť.
- **Víc rozvaděčů:** odkaz na seznamu → `#modal-vym` → jeden Excel (součet + listy); dokumentace beze změny do součtu nejde.
- **`xlsxBunka({ text })`** = buňka vždy jako text (úvodní nuly); sešity bez ní vycházejí bajtově jako dřív.

Test: `testy/test-vypis-materialu.js` (`SNIMKY=<složka>`), dva stavy v `test-mobil.js`. **Upraveno:** `test-rozvadec-dokumenty`, `-schema`, `-psc` (nová sekce a zaškrtávátko).

## Ochrana dat při načítání, obnově a zálohování (v9.178, prefix ozd)

Zadání uživatele 2026-12-26. Do Novinek nejde (jen opravená věta o mazání záloh v kartě ze 13. 7.).

- **Načtení jedné zprávy přes rozepsanou** (`ozdDriv`, okno `#modal-ozd-nacist`): uložit a načíst / zrušit. Uložení selže = nic se nenačte. Každá nová cesta, která
  přepisuje formulář souborem, jde přes `ozdDriv`.
- **Soubor se rozpozná** (`ozdDruh`) **a celý zkontroluje** (`ozdChybaZalohy`, `ozdChybaZpravy`, `ozdChybaPlanu`) před první změnou dat; nová část zálohy = i řádek
  v `OZD_CASTI` a v `ozdPorovnat`. Co není záloha, odmítne okno (`ozdOdmitnout`), zpráva a balík jdou do běžného načtení. `_format` měly zálohy od začátku (4/2026).
- **`obnovZeZalohy(data, nazev)` jen otevře přehled** „teď máte / v záloze je"; obnoví až `TD_AKCE.tdObnPotvrdit` (v testech zavolat). Část, která v záloze chybí, zůstane,
  přítomný prázdný seznam se obnoví jako prázdný. Fotky ze zálohy se jen doplňují.
- **ZPĚT po obnově a po načtení plánu** (`ozdZpetNabidnout`, jen v paměti): snímek před + otisk po změně. `ozdZpetHlidat` po každém zápisu: jiný otisk = ZPĚT zmizí. U plánu se sleduje
  jen plán. Starší tlačítka ZPĚT obnova zruší (`ozdStareZpetPryc`).
- **Otevřená zpráva se po obnově zavře** (`ozdFormZavrit`): `window.__ozdFormPryc` → `saveToArchiv()` vrací false až do `novaZprava()`; ostatní okna přes `storeOhlasitOknum(true)`.
- **Automatická záloha** (`ozdNechat`): posledních 20 + poslední z každého dne za 30 dnů + z každého měsíce za 12 měsíců, maže jen `ozdJeZaloha`. Prázdný program (`ozdPrazdny`) ani nenačtená
  data (`ozdNacteno`) se nezapisují a nic nemažou. První záloha po obnově jde do nového souboru.
- **Rozvaděč od kolegy** (`ozdMojeInterni`): při přepsání zůstane moje `interni` a `puvod` podle uid.
- **Fotky** (`ozdFotky` jen čte): upozornění u automatické zálohy a u souboru pro kolegu, předvyplněné „Přiložit i fotky" s odhadem velikosti (volba technika platí do zavření).

Test: `testy/test-ochrana-nacitani.js` (95 kontrol, `CAST=a|b|c|d|e|f|k`, i proti staré verzi `PORT=8902`), stavy v `test-mobil.js`. **Upraveno:** `test-ochrana-dat`, `test-dokumentace`,
`test-rozvadec-stara-data`, `test-uloziste`, `test-zavady-odstraneni` (potvrzení v přehledu místo dotazu), `test-autozaloha` (vyplněný profil, prázdný program se nezálohuje).

## Plán revizí: víc termínů v roce, zákazníci, měsíce, překonané termíny; jednotky z Excelu (v9.177, prefixy pzk, pvt, vlj)

Zadání uživatele 2026-12-26. Do Novinek nejde.

- **Položka roku = druh + měsíc** (`planZapisDoRoku`, `pvtNajit`): jeden druh smí mít v roce víc položek (i uložených v `terminy[].polozky`). Nikdy nehledat
  položku jen podle druhu. `zpr` = hotové zprávy, `zdroje` = termíny ze zpráv, `doDne` = přesné datum. „✓" u hotových jen tam, kde se druh v roce opakuje.
  Lhůta zůstává v letech, kotvy se řadí podle roku i měsíce.
- **Ruční rok × zprávy** (`pvtRucniRok`): hotová revize ze zprávy splní ruční termín v témže měsíci, před ní, nebo do 2 měsíců po ní. Termín ze zprávy v jiném
  měsíci je vidět vedle ručního; když ho technik v okně přesune nebo odškrtne, zapíše se `terminy[].bezZprav = [{druh, mesic}]`. Prázdný rok zůstává prázdný.
- **Zákazníci** (`pzkRozdelit`, jen čte): zprávy místa (stroje) se dělí podle odběratele → IČO (i z knihovny a z řádku „IČ:") → 1. řádku provozovatele. Jeden zákazník =
  klíč jako dřív. Víc = klíč `místo¦i:IČO | o:odberatel_id | n:název | ?` v `o.klic`, `P.skryte`, `P.skryteInfo`, id `a:…`; rozebírá ho jen `pzkRozeber`.
  Uložený záznam bez zákazníka patří provozovateli složky, jinak nejnovější zprávě (skrytý: nejnovější ke dni skrytí). **Zapíše se až tlačítkem v okně
  `#modal-pzk`** nebo úpravou objektu (`pzkUkotvit`), otevření plánu nic nemění.
- **Po termínu** (`planStavPolozky`, jediné místo): den po přesném datu, se známým měsícem od dalšího měsíce, bez měsíce po konci roku; přes `dtmDnes()`.
- **Překonaný termín** (`pvtPrekonany`): skryje se, jen když novější revize navazuje (`predchudce_uid`, i přes víc zpráv) nebo má shodný předmět je / není a
  rozvaděče nejsou úplně jiné; u řádku stroje je předmětem stroj, u spotřebičů předmět nerozhoduje (pole ve formuláři není). Jinak zůstane s nápovědou (`pvtNapoveda`).
- **Vložení plánu z Excelu** (prefix pvx; `pvxPolozky` = jediné místo, kde se páruje): jeden druh a víc měsíců = víc termínů; stejný počet = podle pořadí v buňce
  („H+S" + „leden+září" = LPS leden, EL září); jeden měsíc = všechny druhy; jiný poměr nebo nečitelná část = nic se nevloží, v náhledu oranžově a text jde do `o.poznamka`
  (prázdný rok se nezakládá, znamenal by „nic se nedělá"). Opakované vložení (`pvxDoRoku`) přidá jen chybějící; termín přesunutý v plánu se počítá za jeden z Excelu.
- **Vybavovací proud** s „>" a „<" přes `mezRozsah`.
- **Jednotka v hlavičce** (`vljNadpis`, `VLJ_SL`): převod jen hodnot bez vlastní jednotky, vypnutí `v.vljVyp`; IΔn se předává v A zvlášť (`vljRadek().idnA`). Jednotka mimo
  tabulku sloupce (mΩ u Riso) se nepřevádí a upozorní.

Testy: `testy/test-plan-terminy-zakaznici.js` (72, i proti staré verzi `PORT=8902`), `testy/test-plan-excel-mesice.js` (38), `testy/test-vlozit-jednotky.js` (17), tři stavy v `test-mobil.js`.

## Průvodce sestavením rozvaděče a watty u zdroje (v9.176, prefixy prs a zdw)

Zadání uživatele 2026-12-26. Do Novinek nejde. Jen DBO, nepovinný („🧭 Sestavit s průvodcem" na seznamu a u prázdného rozvaděče).

- Tři cesty (`PRS_KROKY`): nový / rekonstrukce / dokumentace beze změny. Stav `__prs` + localStorage `revize_el_prs`; do rozvaděče se zapíše až „Vložit" (`tdPrsVlozit`,
  jedno ZPĚT, průvodce se pak vrátí). Výpočty jen stávajícími funkcemi nad dočasným `__rz` (`prsSRz`).
- **Klíče jen při použití:** `druh` ('rekonstrukce' | 'dokumentace'), `interni` (NIKDY do PDF, štítku, DXF ani souboru pro kolegu — `prsProExport`), `puvStitek`, přístroj `puvod`
  ('puvodni' | 'novy', jen na obrazovce). Fotky štítku v IDB `dok_prsFoto`, do zálohy jen na vyžádání. Meze 7 a 20 % v `STORE.technik.prs_max_vyvodu` / `prs_volno`.
- „Podle podobného" kopíruje jen vyjmenované klíče (`PRS_BASE`, `PRS_OTEPL`). Rekonstrukce původní přístroje nepřesouvá, nepřečísluje ani nepřefázuje.
- Dokumentace beze změny: výrobce, typ, číslo a rok z původního štítku (`prsEff`), bez prohlášení a kusového ověření, doplňkový štítek.
- **Zdroj s účinností** (`zdwStav`): do součtů jde I = P / (η · U · cos φ), třífázově / √3; bez údaje nic a hláška. Dříve zadané watty zůstávají v `otepleni.inc`,
  nově zadané v `otepleni.zatezW`, účiník `p.cosfi`.
- **Překreslení kroku po odchodu z textového pole čeká na puštění myši** (`prsKresliPotom`), jinak se klepnutí do dalšího pole ztratí.
- **Rezerva (kat REZ) je volné místo:** `prsUmistit` / `prsPolozit` — v téže řadě nejdřív prázdné, pak rezerva, potom stejně ostatní řady; rezerva se zmenší, při nule
  zmizí, ostatní přístroje se nepohnou. Volné místo i s rezervou `prsVolnoText`.
- **Přípojnice** (`prsPripNavrh`): jedna PE, N pro každý chránič a společná N, svorky podle `rzsNP`; počítají se do zabraného místa i výběru skříně (`prsZabere`), svorkovnice
  od výroby se použijí. U rekonstrukce jen tlačítka v kroku „Co zůstává".
- **Fotky (prefix fot, `FOT`) — předlohy i původní štítky jen přes `fotNacist` / `fotZapsat(co, [{u, k, v}])`**: zapisují se změny v jedné transakci načti–uprav–zapiš, chyba čtení
  = `null`, nikdy prázdný seznam. Smazání rozvaděče `fotSmazatDokument` (ZPĚT vrací). Do PDF jen `dokVyber.puvFoto` u dokumentace beze změny.
- Rozdělaný průvodce = okno `#modal-prs-ceka` (Pokračovat / Začít znovu / Zavřít), nikdy `confirm`. „Podle podobného" a revizní zpráva nenabízejí ZS ani PSC.

Test: `testy/test-pruvodce-sestaveni.js` (79 kontrol, `CAST=a|b|c` = třetina), stavy v `test-mobil.js`. **Upraveno:** `test-rozvadec-z-revize.js` (tlačítko průvodce na seznamu),
`test-rozvadec.js` a `test-mobil.js` (úložiště předloh `FOT.rzp.vse`).

## Oteplení: omezení na InA, ztráty vodičů podle přílohy H, nápověda u strojů (v9.175, prefixy rina a rvod)

Zadání uživatele 2026-12-25. Do Novinek nejde.

- **`otepleni.omezInA`** (čl. 10.10.4.1): `novy()` (DBO, PSC, ZS, import) zapíše `true`, **chybějící klíč = vypnuto** a výpočet, PDF i data jsou
  bajtově jako dřív. Každá fáze zvlášť (`rinaPodily`): vývody podle ztráty na ampér od nejvyšší, dokud součet nedosáhne InA, poslední lineárně;
  3f vývod má v každé fázi třetinu ztráty; vývod bez fáze vždy celý a proud nečerpá; `ROT_KONST` (trafo, zdroj, UPS, ostatní) vždy celé.
- Chránič, stykač, hlavní vypínač: součet vývodů za nimi, nejvýš In a InA, bez ohledu na výběr. **0,8 In se hodnotí z plného Ing.** Neznámé InA =
  nepoužije se (`rinaBezInA`). Řádek: `podil`, `pvPlne`, `pvInc` = započtená ztráta (klíče jen se zapnutým omezením).
- Starý rozvaděč s Nevyhovuje: `rinaNabidkaHtml` s náhledem součtu, zapne jen tlačítko (ZPĚT).
- **`prirazka: 'H'`** (`rvodVypocet`): `vodDelka`, `vodPrurez` (pro všechny), `vodPr` {uid: mm²}, `hlVodDelka` (0 = nejsou), `hlVodPrurez`, `vodRezerva`
  (% ze ztrát vodičů) — ukládají se jen vyplněné. Průřez: u vývodu → pro všechny → z kabelu (`rvodZKabelu`). R20 `RVOD_R20` jen z tabulky, jiný
  průřez = Neúplné. Vývod 1f 2 vodiče, 3f 3; hlavní proudem InA (`rzsFaze` 1f = 2). S omezením se krátí stejným podílem jako přístroj.
- **Stroje:** `STROJ_TIP_SPOJ` (čl. 18.2.2); uložené zprávy se nemění, vlastní uložená sada se starým zněním dostane v NOVÉ zprávě nový text.
- **Porovnávací testy** zakládají „starý“ rozvaděč smazáním `omezInA` po `dokNovy`.

Test: `testy/test-otepleni-omezeni.js` (48 — i kontrolní hodnoty ze zadání), stav v `test-mobil.js`.

## Úložiště na iPhonu a pomalá databáze, riziko LPS, čísla v měření, netištěná pole (v9.174, prefixy ulz, ccs, pci, tpn)

Zadání uživatele 2026-12-25 (oprava chyb z kontroly nad v9.173). Do Novinek nejde.

- **Úložiště — jedna vrstva pro zprávy i dokumenty** (blok „ÚLOŽIŠTĚ ZPRÁV A DOKUMENTŮ", `ULZ_STORE`, `ULZ_DOK`). Hlavní je IndexedDB
  **i na iOS**, localStorage je nouzová kopie. Zápis nese značku `_zapsano` (LS) / `store_zapsano`, `dok_zapsano` (IDB), vždy větší než předchozí;
  načte se novější (`ulzVyber`). Data bez značky: platí IDB, **jen na iOS ne** (viz níž). `<klíč>_zapis` v LS = poslední pokus; liší-li se, kopie je stará.
- **iOS se starou databází** (`ulzStaraIos`): v5.0 psala do IndexedDB i na iPhonu, v5.2 to vypnula. Databáze bez značky tam proto nikdy nemá
  přednost před localStorage: odloží se celá pod `store_ios_puvodni` / `dok_ios_puvodni` (nemaže se) a proběhne ověřený převod z localStorage
  (i po pomalém otevření v `ulzPozde`). Přerušený převod = příště zase localStorage. Prázdné localStorage (`ulzJePrazdna`) → platí databáze.
  Co podle uid ani čísla v dnešních datech není, nabídne okno `#modal-ulz-ios` ke stažení (dokud ho technik nezavře), samo se nic nedoplní.
  **Převod vždy zapíše značku**, i když ji localStorage nemá — jinak by se databáze příště brala za starou. Mimo iOS beze změny.
- **Bez databáze** (`ULZ.stav` = `ceka` / `bezdb`) se píše jen do LS i s deníkem `_nouze` = { buňka: otisk výchozí podoby }. Po otevření
  (`ulzPozde`, nebo při příštím startu) `ulzSlouc` sloučí změny po položkách podle uid; střet = obě verze vedle sebe a hláška. **Databáze
  se nikdy nepřepíše starší podobou.** Nový klíč STORE se slučuje sám; seznam, kde záleží na pořadí, patří do `ULZ_CELE`.
- **`saveStore()` a `dokZapsat()` vrací slib s výsledkem** (true = aspoň jedno úložiště). Hláška o uložení: `showToast` a `ulzAlert` na potvrzení
  čekají samy, jiný kód přes `ulzPo(fn)`. Neuloženo = červený pruh `#ulz-pruh`, dotaz při zavření, opakování po 20 s, data zůstanou v paměti.
  **Nikdy nepsat „uloženo" bez téhle cesty a nečíst úložiště mimo `ulzNacti`.**
- **Převod z LS do IDB** (`ulzPrevod`): zapsat → přečíst → porovnat → teprve pak platí (`store_prevod`). Kopie v LS se nemaže.
- **Riziko LPS:** koordinované SPD snižují PC jen s vnějším LPS nebo s `psLps` = ano (čl. B.5, pozn. 1); jinak `r.spdNezap` a věta u výsledku i v PDF.
  „Lepší než LPL I" jen pro PM a PZ, pro PC a PW `RL_PSPD_S13` = 0,01. Nečitelné číslo zastaví výpočet (`rlNecitelne`). Dříve uložený výpočet
  (bez `vypocet: 174`) s jiným výsledkem ukáže `rlOpravaHtml`; starý výpočet = `rlVypocetPuvodni`, slouží jen k tomu.
- **Vlastní číslo obvodu** (`ccs…`): uložená čísla se po načtení nemění; cokoli jiného než pořadí přepne rozváděč na vlastní číslování (ZPĚT).
- **Měření:** `mezCislo(text, veličina)` převádí jednotky (`MEZ_JEDN`), neznámá = nebarvit. Typ S (`mezTypS`; samostatné S a [S] jen v poli Značka, slova „selektivní“ / „selective“ i v názvu obvodu): čas při IΔn 130–500 ms, 5×IΔn se nebarví.
- **`rozvPiCislo` = `pciCti`**: násobek („3x0,5" = 1,5), W a kW, mezery v tisících; nečitelné = 0, červené pole a řádek `#pci-popis`.
- **Nově se tisknou** poznámka k závadám, hlavní jistič rozváděče, u stroje ochrana a poznámka. U dokončené zprávy to předem vyjmenuje
  `tpnNalezy` (`poleTisk` v položce archivu = už potvrzeno nebo upravováno od v9.174), u hromadného tisku dotaz.
- **Spotřebiče:** otevření termín nedoplní; dopočet jen nová zpráva, změna lhůty nebo zahájení. **Oteplení:** „nechat prázdné" u teploty okolí
  = `rpncBez(d, 'okoli')` → výpočet neúplný.

Testy: `testy/test-uloziste.js`, `testy/test-riziko-opravy.js`, `testy/test-opravy-174.js` (všechny jdou pustit i proti předchozí verzi: `PORT=8902`).

## Termíny v místním čase, zámek zprávy × rozvaděče, vydané PDF oteplení (v9.173, prefixy dtm a ovyd)

Zadání uživatele 2026-12-25. Do Novinek nejde.

- **Datum nikdy z `toISOString()`** (je v UTC: po půlnoci včerejšek, termín přes změnu času o den dřív). Dnešek = `dtmDnes()`, `Date` → text =
  `dtmIso(d)`, **datum + lhůta = `dtmPlus(iso, měsíců)`** (čistě kalendář; chybějící den = poslední den měsíce), den uloženého razítka =
  `dtmZRazitka(t)`. `toISOString()` jen pro celá razítka (`timestamp`, `upraveno`…). Hlídá `test-terminy-datum.js`. Uložené termíny se
  nepřepisují — `restoreSpotrebiceData` maže `dataset.spocitano` zbylé po jiné zprávě.
- **`window.__formReadOnly` patří jen revizní zprávě** (`#screen-form`). V kódu rozvaděčů, zásuvkových skříní a oteplení se netestuje.
- **„Nechat prázdné" u Penc a ΔT** (`d.bezOdv['otepleni.penc' | 'otepleni.dt']`, `rpncBez`): výpočet hodnotu skříně nepoužije (`r.pencBez`).
  Předvyplněné Penc a ΔT se ukazují s čárkou, uložené číslo se nemění.
- **Vydané PDF** `d.otepleniVydano = {datum, verze, celkem, penc, dt, pencVyp, stav}` — zapíše ho jen dokončené Uložit PDF / Tisk celé dokumentace
  s přílohou oteplení (`ovydZaznam`, `ovydZapsat`), ne náhled ani zrušené uložení. Jiný výsledek dnes = `ovydHtml` nad výsledkem (ne do PDF).
  Kopie ani převod DBO ↔ PSC ho nenese; soubor pro kolegu ano (týž dokument).
- **Příloha vypadla jen kvůli výsledku** a zaškrtnutí se neměnilo → okno `#modal-ovyd` před vydáním (`ovydChybi`; „Neúplné" jen u rozdělaného
  oteplení). „Přiložit i tak" = `dokVyber.otepleni = true` uložené k rozvaděči.
- **Vodiče 125 %**: `OVYD_V125` hned u výsledku a v PDF; v „Co nejvíc přispívá" už není. Blok PDF s `mezera` (mm) má odstup, který se radši
  zúží (a podpisové pole 30 → 24 mm), než by přidal stránku.
- **Testy:** `regrese.sh` běží v `TZ=Europe/Prague`; `test-rozvadec-3d.js` porovnává rychlost s předchozí verzí (≥ 80 % a ≥ 10 snímků/s, STARA_PORT);
  `test-titulka-orez.js` 150 dpi a pojistka uříznutého okénka.

Testy: `testy/test-terminy-datum.js`, `testy/test-otepleni-vydani.js`, dva stavy v `test-mobil.js`. **Upraveno:** `test-otepleni-penc.js`,
`test-otepleni-pi.js`, `test-form-archiv.js`, `test-rozvadec-stara-data.js`, `bez-rpnc.js`.

## Oteplení: Penc skříně – chybějící ΔT, přepočet na dovolené oteplení, porovnání s knihovnou (v9.172, prefix rpnc)

Zadání uživatele 2026-12-24. Do Novinek nejde.

- **Přepočet jen v `rpncPri(penc, dt, dovolene)`**: Penc × (dovolené / ΔT)^1,24, jen zmenšuje; dovolené ≤ 0 K → 0. `r.penc` = údaj výrobce,
  **`r.pencVyp` = hodnota, se kterou se porovnává všude** (výsledek, rezerva, 80 %, ukazatel, knihovna skříní, 0,8 In, bilance ventilátoru, PDF).
  Dovolené oteplení ≤ 0 K = vždy „Nevyhovuje" (dřív s plným Penc „Vyhovuje").
- **Chybějící ΔT** (`r.dtChybi`): oranžové upozornění pod výsledkem a věta v PDF, výsledek se nemění.
- **Které ΔT platí** (`rpncDt`): `otepleni.dt` → u ručního `otepleni.penc` neuvedené → `skrin.pencDt` → u `pencZdroj` bez `pencDt` neuvedené →
  poznámka skříně. `pencDt` (i `''` = převzato bez ΔT) zapisuje jen převzetí z knihovny; převod DBO ↔ PSC ho nese (`rpncPrenest`).
- **Hláška ke knihovně** (`#rpnc-knih`, `rpncRozdil`, `tdRpncPrevzit`): přesná jednoznačná shoda výrobce + typ (nebo `pencZdroj`), rejstřík
  `rpncRejstrik` se staví jednou po změně knihovny. „Převzít" zapíše jen `penc` a `pencDt`, ZPĚT; při ručním Penc / ΔT bez tlačítka.
- **PSC**: jedno pole jako DBO; víc polí nebo nad 630 A = přehled „Penc polí" (`rpncPoleHtml`), výsledek se nevydává.
- Uložený rozvaděč se otevřením nemění, výsledek na obrazovce a v PDF ano (záměr).

Test: `testy/test-otepleni-penc.js`, pomocník `testy/bez-rpnc.js` (porovnání se starší verzí), stav v `test-mobil.js`. **Upraveno:**
`test-otepleni-vetrani.js` (exponent 1,24 místo lineárního přepočtu), porovnání se starou verzí v `-civky`, `otz-protokol`, `-mezery`,
`-napajeni`, `-psc`, `-vetrani-zdroje`.

## Oteplení: příkon cívek stykačů, relé a kontrolek (v9.171, prefix rotc / rot-civ, blok „Cívky a kontrolky v oteplení")

Zadání uživatele 2026-12-24, snímky schválené. Do Novinek nejde.

- **Pole `prikon` (W)** u KM, KA, KT („Příkon cívky přídržný"), HL („Příkon"; `rotcPopisek`) — okno knihovny i vlastnosti přístroje
  (`rotcZapsat`, do kopie `x.p.prikon`, prázdné = klíč se smaže). **0 W je platný údaj** (impulzní relé). CSV `prikon_W`.
- **Přepínač `otepleni.civkyAuto`**: `novy()` (DBO, PSC, ZS, import, zakreslení) zapíše `true`; **chybějící klíč = vypnuto** — starý
  rozvaděč má stejný výsledek, PDF i data. Vypnutí klíč smaže. Samotný klíč neznamená „vyplněná data oteplení" (tip bez Pv).
- **Součet** (`rotcSeznam`): všechny řady + `vnejsi` s `dvere`; mimo rozvaděč ne. `r.civky` existuje jen se zapnutým přepínačem a aspoň
  jednou cívkou; do `r.celkem` bez přirážky. Chybějící příkon výsledek neblokuje — oranžový řádek, upozornění, v PDF jmenovitě.
- Vypnuto a součet > 0 → nápověda „Zapněte jejich započtení…"; upozornění „Pevné ztráty jsou 0 W…" jen při vypnutém přepínači.
- **„Doplnit příkon z knihovny"** (`tdRotcDoplnit`, `rotcZKnihovny`): shoda výrobce + typ, jen prázdná pole, ZPĚT; různý příkon u téhož typu
  rozhodne obj. č., jinak nic.
- Typ se láme jen na mezerách (`rotcSlova`), na obrazovce i v tabulce PDF u cívek.

Test: `testy/test-otepleni-civky.js` (34), stav v `test-mobil.js`. **Upraveno:** `test-otepleni-pi.js` (upozornění 0 W s vypnutým
přepínačem), `test-rozvadec-faze-otepleni.js` (starý rozvaděč bez klíče `civkyAuto`).

## Hlídání odstranění revizních závad (v9.170, prefix zod, blok „HLÍDÁNÍ ODSTRANĚNÍ ZÁVAD")

Zadání uživatele 2026-12-22, snímky schválené. Pro správce, který přijímá zprávy od externích techniků. **Karta v Novinkách
ano** (o ni si řekl), k ní i zpětná karta k průvodci stykačem z v9.169 (datum 21. 12. 2026).

- **Přepínač** Nastavení → 🔧 Hlídání odstranění závad (`STORE.zodNast.zap`, výchozí vypnuto pro všechny). Vypnuto = nikde nic
  (tlačítka, řádek nad archivem, volba filtru, řádky protokolů). Vypnutím se nic nemaže, protokoly jdou do zálohy vždy.
- **Klasifikace (ověřeno v kódu):** elektro, LPS a stroje mají `D.zavady = [{kod: 'C1'|'C2'|'C3', popis, …}]` (výchozí C3,
  LPS zemní odpor C2), příznak `TYPY_ZPRAV[typ].zavadyC`. Spotřebiče mají jen volný text a V/N — nehlídají se. Hlídají se
  jen C1 a C2; číslo závady = pořadí ve zprávě (jako v PDF zprávy, včetně C3).
- **Data:** `STORE.zodProtokoly = [{uid, zprava: uid zprávy, vytvoreno, zmeneno, radky: {index závady: {oprava, datum, kdo,
  neresit, pozn}}}]` — mimo zprávy, zpráva se nemění (jen starý záznam bez `uid` ho při založení dostane do položky archivu).
  `STORE.zodNast = {zap, logo, paticka}`. Oba klíče ve čtyřech místech; do zálohy jen neprázdné → záloha bez protokolů
  bajtově jako v9.169. Uloženo jen vyplněné.
- **Uzavřená závada** (`zodUzavreno`) = datum opravy, nebo „neřešit" s vyplněným důvodem. „Neřešit" bez důvodu = neodstraněná
  (formulář „⚠ chybí důvod", v PDF prázdný popis opravy i datum, bez „Neřeší se:"). Popis opravy nebo „Závadu odstranil" bez
  data = oranžově „⚠ chybí datum opravy" (`zodChybiDatum`), dál neodstraněná.
- **Souhrn** `zodSouhrnText` (PDF, nadpis formuláře, řádek v archivu): „Uzavřeno 2 ze 4 závad (odstraněno 1, neřeší se 1).
  Zbývá: č. 2, 3." / bez neřešených „Odstraněno 2 ze 4 závad." Tlačítko v archivu „X ze N zbývá" beze změny.
- **Archiv:** v buňce Místo dva sloupečky pevné šířky (`zodMistoObal`: `.zod-sl1` „► N starší" vždy, `.zod-sl2` stav závad
  jen se zapnutým hlídáním) — lícují i bez tlačítka. Stavy: „► 🔧 N závady" (založí a otevře protokol), „▼ 🔧 X ze N zbývá"
  (rozbalí řádek protokolu `tr.zod-radek` — výchozí rozbalený), „► ✓ protokol" (sbalený). Řádek nad archivem `#zod-souhrn`,
  filtr Stav `zod` (ukáže i starší revize z řetězu). **Telefon:** sloupečky pod názvem místa pod sebou (10rem), řádek protokolu
  má dvě podoby — po sloupcích (`td.zod-d`, PC) a jedna buňka přes řádek (`td.zod-m`, telefon) se `sticky` obsahem šířky
  viditelného archivu (`--zod-cw`, `zodSirkaArchivu`).
- **Formulář** `#screen-zod`: hlavička ze zprávy (místo, provedena, číslo, technik ze zprávy), karta za závadu; „📏 Přeměřeno
  přístrojem" vloží „Po opravě přeměřeno přístrojem {název}, výr. č. {číslo} – vyhovuje." (víc přístrojů = výběr). Ukládá se
  samo (400 ms), otevření nic nezapíše.
- **PDF** `#screen-zod-pdf` (`zodPdfVykreslit`, dělení tabulky po řádcích se záhlavím jako `dokPdfVykreslit`): bez podpisů
  a doporučení, volitelně logo a patička z Nastavení.
  Sloupce Č. · Klas. (C1/C2) · Popis závady · Zjištěno · Popis opravy · Datum opravy · Závadu odstranil.
- **„Stav ke dni"** (PDF pod tabulkou, datum v řádku protokolu v archivu) = poslední úprava protokolu (`p.zmeneno`, zapisuje
  `zodZmena` při každé změně), bez něj `vytvoreno`, bez obojího dnešek — místní datum (`zodStavKeDni`), ne nejnovější datum opravy.
- **Mazání zprávy** (jedné i hromadně) se ptá na navázaný protokol i s vypnutým hlídáním; ZPĚT vrátí obojí. Obnova zálohy:
  protokol bez zprávy zůstane, v archivu není, dotaz i hláška ho počítají (`zodSirotci`).

Test: `testy/test-zavady-odstraneni.js` (70, fixtura `testy/zavady-odstraneni-data.js`, záloha proti v9.169 na STARA_PORT).
V `test-mobil.js` stavy „archiv – hlídání…", „protokol o odstranění revizních závad (formulář / náhled PDF)" a kontrola, že tlačítka
a řádek protokolu jsou ve viditelné šířce. **Upraveno:** `test-archiv-stroj.js` (velikosti písma bez obalů `zod-`).

## Předjištění umístěno v; bez přívodu N do chráničů; průvodce „Nastavit ovládání stykače" (v9.169)

Zadání uživatele 2026-12-21, snímky schválené s úpravami. Do Novinek nejde.

- **Předjištění umístěno v** (`privodJisticMisto`, hlavička vedle pole „Předřazený jistič" — dřív „…v elektroměrovém
  rozvaděči", klíč `privodJistic` beze změny; nabídka `#rz-predj-misto`): text čárkovaného rámečku s předřazeným jističem
  ve schématu a DXF (`rsPredjMistoText`). **Prázdné = „Elektroměrový rozvaděč" jako dřív, klíč se ukládá jen vyplněný.**
  Písmo vždy 1,8; nevejde-li se na řádek, dva řádky nad rámečkem, „…" až za druhým řádkem. Vyplněné místo i v návodu
  k obsluze („předřazený jistič … (umístěn: …)") a u skutečného jističe v soudobosti.
- **Vstup N do chrániče a jističochrániče se nekreslí** (schéma i DXF, `rsNVstup` zrušen). Výstupy N (N-FI1, „N-FI/FA1")
  a odbočky z N-FI1 s tečkou zůstaly; popisek N-FI1 vlevo nad začátkem sběrnice skupiny (jako do v9.166), svorka „2"
  zpátky na xx − 1,4. Sběrnice N-skupiny končí u posledního sloupce, který z ní N bere (`rsNKonecSk`) — pod
  jističochráničem nekončí ani nepokračuje. Mění výkres všech rozvaděčů s chráničem / RCBO (data ne).
- **Průvodce „Nastavit ovládání stykače"** (`#modal-rz-pruv`, `rzwOtevrit`, `rzwProvest` — prefix rzw, rzp patří předloze z fotky a režimu Zapojení, blok „ROZVADĚČ — PRŮVODCE"),
  pro KM a KA s cívkou (`rzwJeStykac`): 1. čím se ovládá (vypínač 0/1, tlačítka ZAP/VYP s přídržným, HDO ± přepínač
  0/1/AUTO, termostat, časový spínač, trvale sepnuto), 2. kde (v rozvaděči za stykač / na dveřích / mimo s „Kde" /
  existující ovladač — jeden ovladač pro víc stykačů, kontakty se zvýší `rzwKontaktyDoplnit`), 3. napájení (nahoře jističe,
  které už napájejí ovládání nebo mají „Ovládání" v názvu; „＋ přidat jistič" = nový B6 „Ovládání -KMx", `rzoOvlJistic`
  s `o.novy`), 4. co vypíná (zaškrtávátka, „dnes spíná -KMy" = přesun, upozornění na počet silových kontaktů — neblokuje),
  dole textový náhled obvodu. **Datový model beze změny** (`ovl`, `spina`, `vnejsi`), celá akce = jedna `rozvZmena`.
  Předvyplní se ze stávajícího řetězu (`rzwRozpoznat`); složitý ruční → „Upravit ručně" / „Nahradit" (uklidí jako
  `rozvOvlUklid`). Tlačítka ZAP/VYP: chybí-li volný kontakt pro přídržný, doplní pomocný kontakt.
  Termostat a časový spínač mimo rozvaděč = obecný prvek mimo rozvaděč (vestavěná položka pro ně není); termostat
  nejde „v rozvaděči", HDO je vždy mimo.
- **Vypínač / přepínač = -SA**: nová vestavěná `v-vn-vyp` (VNEJSI, `prislTyp: 'vypinac'`, 1Z, značka přepínače na listu
  ovládání); přepínač v řadě vložený průvodcem dostane do kopie `p.prislTyp = 'vypinac'` → `rozvPredpona` -SA.
  Tlačítka a ostatní SF dál -SB, starší dokumenty se nepřečíslují.
- **Vstupy:** panel stykače „⚡ Nastavit ovládání…" (hlavní), „Šablony…" a „ručně" (malé); „Co ještě chybí" — „-KMx má
  cívku bez zapojeného ovládání" a „-KMx nic nespíná" s tlačítkem do průvodce (ne u PSC; relé použité jako kontakt
  jinde se za „nic nespíná" nehlásí); vývod „Spínáno stykačem / relé" → „＋ nový stykač s ovládáním…" (`rzwNovyStykac`).
- **Šablony „Stykač přes HDO" / „s ručním ovládáním" nad vybraným stykačem** ho použijí, nový nevkládají (spínané
  vývody beze změny, starý řetěz uklidí). Nad jističem vývodu jako dřív.
- **List Ovládací obvody:** text u prvku mimo rozvaděč zůstává v čárkovaném rámečku — kód kontaktu a popis polohy na
  dva řádky, tučné označení se podle potřeby zmenší (i u prvků z dřívějších šablon, např. -HDO1).

Testy: `testy/test-ovladani-pruvodce.js` (37), `testy/test-predjisteni-misto.js` (11), `testy/test-rcbo-n.js` (upravený —
bez vstupu N, DXF má stejně čárkovaných čar jako schéma). V `test-mobil.js` stav „rozvaděč – průvodce Nastavit ovládání
stykače (okno)". Fixtura `testy/rozvadec-stykac.js` (vymyšlená kancelář).

## Oteplení: podmínka čl. 10.10.4.1 e ve výsledku, potvrzení na vlastní odpovědnost (v9.168)

Zadání uživatele 2026-12-21 (snímky schválené). Do Novinek nejde.

- **Stav `podminka`** (`rozvOteplVypocet`): ΣPv ≤ Penc, ale `nad08` neprázdné (součtové přístroje vždy, vývody s ručním Inc nad 0,8 In)
  → oranžový nadpis „⚠ Ztráty se vejdou, ale podmínka čl. 10.10.4.1 e není splněna – výpočet nelze použít", vysvětlení (80 %),
  seznam „-FI1 33,6 A > 0,8 In (32 A)" (klepnutí = `tdROtPrispiva`, označí přístroj), „Co s tím" 1–5 (`ROT_PODM_MOZNOSTI` + vlastní
  odpovědnost) a tlačítko „Vydat jako vyhovující na vlastní odpovědnost…" (`rotPodminkaHtml`). ΣPv > Penc s nesplněnou podmínkou zůstává
  červené „Nevyhovuje" + `podminkaTaky` = „Druhý důvod…" s možnostmi 1–4 bez tlačítka. ΣPv a Penc se nemění.
- **Potvrzení** = okno `#modal-rot-potvrzeni` (zdůvodnění ≥ 10 znaků + „Rozumím a přebírám odpovědnost", „Potvrdit" do té doby šedé,
  `not-allowed`) → `otepleni.potvrzeni08 = {potvrzeno, duvod, datum, jmeno (profil), pristroje:[{uid, ozn, inc}]}`. Vzniká JEN tímto
  oknem (`rotPotNastavit`, ZPĚT / Ctrl+Z), `rozvOteplCistNavic` ho jinak nesahá — otevření a uložení bajtově beze změny (test).
  Platí (`rotPotvrzeniPlati`), dokud je množina přístrojů nad 0,8 In stejná a žádné Inc nevzrostlo; jinak oranžový stav s „Potvrzení na
  vlastní odpovědnost neplatí – změnily se přístroje nebo proudy" (záznam zůstává). Podmínka splněna + záznam = `potvrzeniNepotreba`,
  běžný zelený výsledek a „Smazat nepotřebné potvrzení".
- **Kde se projeví:** editor zelený „✓ Vyhovuje – podmínka … potvrzena na vlastní odpovědnost" + šedě zdůvodnění, datum, jméno a „Zrušit
  potvrzení"; PDF Výsledek obyčejné „VYHOVUJE — …" bez zmínky o potvrzení (řádek „Zatížení nad 0,8 × In" v předpokladech zůstává);
  ukazatel v liště zelený, jinak u `podminka` oranžový; „Co ještě chybí" tip „Oteplení: podmínka čl. 10.10.4.1 e potvrzena na vlastní
  odpovědnost", bez potvrzení upozornění `{otepleni:true}` (klepnutí otevře oddíl Oteplení). Upozornění v „Co nejvíc přispívá" zůstává.
- **PDF bez potvrzení:** „PODMÍNKA NESPLNĚNA – ΣPv … ≤ Penc …, ale nesplněna podmínka čl. 10.10.4.1 e (-FI1 33,6 A > 32 A); ověření
  výpočtem nelze použít." a pod tabulkou výsledku vysvětlení s možnostmi 1–4 (`.rot-pdf-podm`).
- `testy/servery.sh`: v9.110 (port 8920) plným hashem — krátký `96fe576` v mělkém klonu nejde dotáhnout a `test-karta-stroje.js` pak padal.

Testy: `testy/test-otepleni-pi.js` oddíl 14 (případy 1–7 ze zadání). **Upraveno:** kontrola „ztráty se vejdou … upozornění se ukazují
i tak" (stav `podminka` místo `vyhovuje` — záměr).

## Jističochránič s průchozím N; Oteplení — Inc = deklarovaný jmenovitý proud obvodu (v9.167)

Zadání uživatele 2026-12-18 (snímky schválené). Do Novinek nejde.

- **RCBO (FIFA) má průchozí pól N jako chránič — schéma i DXF** (`rsNVstup`, `RS_TOR_Y`, `rsNPopis`, `rsNKonec`): vstup N čárkovaně
  z přípojnice N (u RCBO pod chráničem z jeho N-skupiny) s tečkou zleva do součtového transformátoru, výstup N čárkovaně zprava
  z transformátoru — u RCBO rovnou do vývodu přes sběrnice bez tečky, popisek „N-FI/FA1" vedle výstupu. **Chránič kreslený stejně**
  (vstup N z přípojnice, výstup na N-FI1), popisek „N-FI1" je teď pod přípojnicí skupiny (vlevo od ní vede vstup N). Sběrnice N-skupiny
  končí u vstupu N posledního RCBO, ne na jeho výstupu. Svorka „2" u chrániče / RCBO posunutá vlevo. Mění výkres všech rozvaděčů
  s chráničem nebo RCBO (data ne); `bez-n.js` čárkované čáry, tečky a popisky „N-…" v porovnání vynechává.
- **Zapojení (čelní pohled):** modrá šipka ven u spodní svorky N jističochrániče (`.rz-n-vyst`); N se dál nenatahuje.
- **Svorkový plán:** `rzsFiPredek` bere i FIFA (jistič za RCBO patří do N-skupiny „N-FI/FA1"); vývody za RCBO mají řádek
  „bez svorky – z -FI/FA1:N" (`rzsNP().rcbo`, `rcboN`), do hlavní N ani N-skupiny chrániče se nepočítají.
- **Zásuvková skříň — starší natažené vodiče** (`celo.vodice`): N zásuvky za RCBO z přípojnice → upozornění v „Co ještě chybí"
  s tlačítkem „Přepojit N na výstup jističochrániče" (`zsNNaRcbo`, zdroj `{ t:'J', u, k:'N' }`, ZPĚT). Samo se nic nepřepojuje.
- **Hláška „Zásuvky ≤ 32 A pro laiky vyžadují chránič 30 mA"** (`zsUpozorneni`, `zsChraniceCesty`): jen za zásuvky, na jejichž
  cestě (jistič a nadřazené) není přístroj s IΔn ≤ 30 mA — zásuvka za RCBO 30 mA je chráněná i pod chráničem 100 mA.
- **Oteplení — oprava metody (chyba v9.166):** Inc vývodu = **ručně deklarovaný jmenovitý proud obvodu, jinak 0,8 In**, obojí × RDF.
  **Pi ani Ib Inc neurčují** (`rotPiProudy` zrušeno; Pi jen soudobost a hlavní jistič, Ib jen symetrie fází). Protokol oteplovací
  zkoušky totéž (`otzObvody`). Ručně pod 0,8 In = `pod08`, poznámka `ROT_POD08` v tabulce i PDF, upozornění s počtem v „Co nejvíc
  přispívá". Stykač: součet Inc spínaných vývodů po RDF (nejvíc zatížená fáze), nejvýš In; chránič, jističochránič s přístroji za sebou
  a hlavní vypínač: součet vývodů za nimi, nejvýš In, hlavní vypínač i InA a předjištění (`rotPredjisteni` — poslední číslo
  v `privodJistic`); zdroj „… · omezeno In / InA / předjištění" (`radek.omez`). **„> 0,8 In" u součtových přístrojů vždy**
  (`radek.soucet`), upozornění „Podmínka čl. 10.10.4.1 e není splněna: -FI1 33,6 A > 0,8 In (32 A)." pro každý; výsledek Penc beze změny.
  Tip u vývodů „Inc = 0,8 In · RDF – nižší Inc jen jako deklarovaný jmenovitý proud obvodu (ručně)". „🏢 Vyplnit podle druhu
  objektu…" je v panelu Soudobost a hlavní jistič (`ROZV_PIP_BTN`).
- **PDF oteplení:** tabulka přístrojů `delit: true` (začíná pod hlavičkou, dělí se po řádcích se záhlavím); v protokolu oteplovací
  zkoušky i tabulky přístrojů a vnitřních zařízení.
- Data se otevřením nemění. Výsledek oteplení se změnil u rozvaděčů, kde Inc šlo z Pi nebo Ib (oprava chyby).

Testy: `testy/test-rcbo-n.js` (31), `testy/test-otepleni-pi.js` (přepsaný, i vymyšlený kancelářský rozvaděč `testy/rozvadec-kancelar.js`
— vyplnění Pi výsledek nezlepší, dlouhá tabulka v PDF). **Upraveno:** `test-otepleni-pv.js`, `test-rozvadec-faze-otepleni.js`,
`test-rozvadec.js` (Inc 0,8 In místo Ib), `test-otepleni-vetrani.js`, `test-otz-protokol.js`, `test-normy-61439.js` (Inc ručně místo Ib),
`bez-otepl-pi.js`, `test-rozvadec-napajeni.js` (nové klíče výpočtu).

## Oteplení: Inc z Pi a β, stykač, „Co nejvíc přispívá", rozvržení; výběr přístroje; zalamování nálezů (v9.166)

Zadání uživatele 2026-12-17. Do Novinek nejde.

- **Inc vývodu** (`rozvOteplVypocet`): ručně → Ib → **Pi × β skupiny soudobosti** (`rotPiProudy` nad `rozvSoudVypocet().podil`,
  1f P / (230 · cos φ), 3f P / (√3 · 400 · cos φ), cos φ z výpočtu soudobosti, nejvýš In) → 0,8 In. **Inc z Pi se nenásobí RDF**
  (β už soudobost obsahuje — jinak by se započetla dvakrát); ostatní zdroje × RDF jako dřív. Řádek má `zdrojInc`
  ('rucne' | 'ib' | 'pi' | 'spina' | 'soucet' | '08') a `kx`; text `rotZdrojIncText` šedě v tabulce (`data-rot="zdroj"`) i v PDF.
- **Stykač / relé (KM)**: ručně → Ib → **součet efektivních Inc vývodů s `x.spina` = jeho uid** (vícepólový: nejvíc zatížená fáze) → 0,8 In; nejvýš In.
  Chránič a hlavní vypínač sčítají vývody jako dřív (už s Inc z Pi). Rozvaděč bez Pi a bez spínaných vývodů = výsledek beze změny (test proti STARA).
- **Rozvržení Oteplení**: jeden sloupec, skupiny `.rot-skup[data-skup]` Podmínky provozu (EV/FV, vodiče 125 %, RDF) · Skříň (Penc, ΔT, větrání,
  dokument) · Teploty · Přirážky a pevné ztráty · Výsledek („Oteplení ověřeno", výsledek, blok „Co nejvíc přispívá"). Klíče `data-dk` beze změny;
  **pořadí klíčů `otepleni` při uložení drží `rotSeraditKlice`** (stejné jako dřív). `.rot-form [hidden]` je opravdu skryté (dřív `.f{display:flex}` přebíjel `hidden`).
  Zaškrtávátko EV/FV: **nezaškrtnuté = vývody EV/FV činitel 1 (RDF se na ně nepoužije), zaškrtnuté = s RDF** (výpočet se nemění).
- **„Co nejvíc přispívá"** (`rotPrispivaHtml`, `#rot-prispiva`, do PDF ne): nad 80 % Penc pět řádků s největším Pv při Inc (W, %, zdroj Inc, tip
  `rotPrispivaTip`), klepnutí = `tdROtPrispiva` (Návrh + výběr přístroje). Upozornění vždy, když platí: EV/FV bez řízení zátěže s RDF tabulkou,
  nepotvrzené vodiče 125 %, N vývodů s 0,8 In, pevné ztráty 0 W se stykači / relé, chybí max. teplota přístrojů.
- **„🏢 Vyplnit podle druhu objektu…"** (`#modal-rz-piprofil`, `rzPip…`): profily kancelář / byt / dílna, provoz / vlastní **bez výchozích čísel
  programu** — hodnoty zadá technik (localStorage `revize_el_rz_pi_profily`, jen prohlížeč); zásuvky a světla = ks na obvod × kW/ks z Nastavení
  konfigurátoru, ostatní typy kW na obvod. Jen vývody bez Pi, náhled před potvrzením, ZPĚT (`rozvZmena` s `poZpet`). Vývod dostane `pi`, `piOdhad`,
  `piProfil` (PDF oteplení „odhad podle profilu …"); ruční přepsání Pi i jednotlivý odhad `piProfil` smažou.
- **Výběr přístroje** (`__rzDolu`, `rozvKlikZPole`): `click` po stisku v poli / panelu vlastností / knihovně / liště (tah při označování textu
  skončí jinde → click na společného předka) výběr neruší; obyčejný klik do prázdna dál ano.
- **„Co ještě chybí"**: řádek nálezu `.rzs-n` = ikona + `.rzs-n-obsah` (text a tlačítko akce), `flex-wrap:nowrap`, `align-items:flex-start` —
  ikona a první řádek textu na jedné výšce, zalomený text odsazený pod textem.

- **Křížek ✕ / ↺ u odvozených polí** (`rzPole` → `.rz-odv-f`) je vždy uvnitř pole, i s nápovědou pod polem (mřížka: pole a tlačítko
  v jedné buňce) — platí ve všech Dokumentech. V Oteplení je mezi poli uvnitř skupiny jednotné odsazení (`.rot-form .f{margin-top:.75rem}`).
- **Hodnoty profilů „Vyplnit podle druhu objektu"** jsou jen v prohlížeči, stejně jako Nastavení konfigurátoru (`revize_el_rz_pi`) —
  do zálohy ani souboru nejdou.
- **„📐 Stáhnout pro CAD (DXF)" i v editoru rozvaděče** (lišta vedle Náhled PDF, `#dok-btn-dxf`, jen DBO / PSC / ZS) **a na záložce
  Dokumenty** (`.rz-dok-dxf-btn`): `TD_AKCE.tdRDxfStahnout` = `rozvDxfVytvor(dokAktualni().data, {}, uid)` + `rozvDxfNazev` — soubor
  bajtově shodný s náhledem PDF; soubor se skládá hned, dokument se pak uloží jako u tisku (`dokUlozitProTisk`, beze změny nic).
  (`tdRDxf` je import na seznamu — jiná akce.)

- **„🌡 Tisk protokolu zkoušky" a „⚠ Tisk štítku UPS" v Dokumentech jen za svých podmínek** (`otzNabidnout`, `otzUps`):
  tlačítka měla atribut `hidden`, ale `.rz-dok-tisk2{display:inline-flex}` ho přebíjel a byla vidět vždy (stará chyba).
  Oprava `.rz-dok-tisk2[hidden]{display:none!important}`. **Pravidlo: prvek, který se schovává atributem `hidden`, nesmí mít
  v CSS vlastní `display` bez pravidla pro `[hidden]`** (stejná past jako `.rot-form [hidden]`).

Testy: `testy/test-otepleni-pi.js`, `testy/test-rozvadec-vyber-pole.js` (na v9.165 padá), `testy/test-chybi-zalom.js` (na v9.165 padá),
`testy/test-dok-tlacitka-podminky.js` (9, na v9.165 padá), `testy/test-rozvadec-dxf-editor.js` (29 — editor, Dokumenty a náhled PDF bajtově shodné u DBO, PSC, ZS; zpětné načtení).
Pomocník `testy/bez-otepl-pi.js` (porovnání se starší verzí bez zdroje Inc a nového rozvržení) — **upraveno:** `test-otepleni-vetrani.js`,
`test-otz-protokol.js`, `test-rozvadec-psc.js`, `test-rozvadec-stara-data.js` (rozvaděč s ručním Pi: oteplení bez čísel).

## Krytí přístrojů v obalu v „Co ještě chybí" (v9.165, blok „KRYTÍ PŘÍSTROJŮ V OBALU")

Zadání uživatele 2026-12-16. `rzsKrytiKontrola(add)` v `rzsKontrola` (všechny rozvaděče, i ZS): upozornění
„Krytí přístroje -XZ3 je IP44, rozvaděč deklaruje IP54 (dveře zavřené) – snižte deklarované krytí nebo vyměňte
přístroj.", když je krytí přístroje v obalu nižší než `krytiZavreno` (čte se z pole hlavičky, `rzsKrytiDeklarovane`).
- Kontrolují se jen **zásuvky na čele ZS** (`celo.zasuvky[].p.ip`, nález `{ zas }`) a **prvky „na dveřích"**
  (`vnejsi[].dvere === true`, `p.ip`, nález `{ vn }` → `tdRChybiKlik` vybere řádek v „Prvky mimo rozvaděč").
  Vidlice, prvky mimo rozvaděč a přístroje na lištách ne.
- `rzsIpKody` bere kódy `IP` + dvě číslice (písmena navíc se ignorují, „IP2XC" = 2 a X), `rzsIpNejvyssi` u víc hodnot
  nejvyšší, `rzsIpNizsi` porovná číslice zvlášť, `X` se neporovnává. Chybějící / nečitelné krytí = nic.
- Jen počítá, nic neukládá (test: otevření a uložení bajtově stejné). Do Novinek nejde.
- **Neřeší se (čeká na rozhodnutí uživatele):** ventilátor a výstupní mřížka (Oteplení → Větrání, `otepleni.ventilatorIp`)
  jsou taky součást obalu. Formulář vlastní položky VNEJSI pole IP nemá (`p.ip` jen z importu knihovny).

Test: `testy/test-ip-kryti.js` (29 kontrol).

## Hledání v knihovně řadí podle relevance (v9.165, blok „Řazení výsledků podle relevance")

Zadání uživatele 2026-12-17: „lpn" našlo i 233 jističů LSN (v poznámce „nástupce LPN → LTN") a ty byly v knihovně
před LPN. **Filtrování (`rozvHledShoda`) se nemění, ze seznamu nic nemizí — mění se jen pořadí** (`rozvHledUroven`,
`rozvHledSeradit`, stabilní): 1 typ nebo obj. č. přesně (po `rozvNorm` i kompaktně), 2 typ / obj. č. začíná dotazem
nebo jeho prvním slovem, 3 všechna slova v typu / řadě / obj. č., 4 všechna slova mimo poznámku, 5 jen přes poznámku.
Uvnitř úrovně dosavadní pořadí (v editoru oblíbené nahoru, pak knihovna). Prázdný dotaz = pořadí beze změny.
- Použito ve všech třech místech `rozvHledShoda`: `rozvFiltrovat` (editor), `rozvSpravaFiltrovat` (správa knihovny),
  `zsVymKandidati` (výměna zásuvky — úroveň jde až ZA oddíl „Stejný druh a In", ten zůstává nahoře).
- Pomocná pole `_hTyp`, `_hObj`, `_hTro`, `_hHlavni` (+ kompaktní `…C`) počítá jednou `rozvKnihovnaVse()`
  (`rozvHledPomocne`); `rozvKopieZKnihovny` maže vše s podtržítkem, takže do dat nejdou (test).
- Výkon (15 000 položek, headless): filtrace + řazení nejvýš ~11 ms na dotaz (dřív ~5 ms), příprava mezipaměti
  ~160 ms jednou po změně knihovny (dřív ~105 ms). Do Novinek nejde.

Test: `testy/test-knih-razeni.js` (19 kontrol, vymyšlená knihovna; počty i sady výsledků proti staré verzi na 8902).

## 🛑 Dlouhá tabulka na stránce na výšku se při zalomení rozpadla (v9.162)

Hlášení uživatele 2026-12-15 (revize LPS se 47 svody): `rozbalPrilisVysokyBlok()` rozbalovala i `<table>` na holé
`<thead>`/`<tr>` přímo v `.a4-content` — druhá strana bez záhlaví, každý řádek s vlastními šířkami sloupců
a „Uložit měření PDF" pokračovací stranu vynechalo.

- **Tabulka se nikdy nerozbaluje** (`TAB_TAGY`). Nevejde-li se, dělí ji `rozdelTabulkuNaKonci()` po řádcích:
  na straně zůstane, co se vejde (aspoň jeden řádek — nikdy jen záhlaví, jinak jde celá), zbytek do `kopieTabulky()`
  = tentýž element bez obsahu (`cloneNode(false)`) + colgroup + `<thead>`. Díly mají `data-tab-id`, pokračování
  `data-pokracovani`. Platí pro všechny tabulky na stránkách na výšku (LPS, stroje, závady…).
- **Slučování kapitol (LPS, stroje)** dotahuje řádky rozdělené tabulky na předchozí stranu (`pritahniRadky`) —
  jen tabulky s `data-tab-id`, ostatní zprávy se nemění.
- **`stahnoutMereniPDF()`** u LPS a strojů přidá stranu, která začíná tabulkou hned za stranou měření (u strojů
  pokračovací strany chyběly už dřív).
- Zprávy s tabulkou na jednu stranu pixelově beze změny (`porovnani2.js`, snímky elektro, LPS 10/30, stroj).

Test: `testy/test-tabulka-zlom.js` (LPS 47 a 120 svodů, stroj 120 měření, spotřebiče 120). Do Novinek nejde.

**v9.163 (pokyn uživatele 2026-12-15, záměrná změna vzhledu všech zpráv LPS):** tabulka měření zemních odporů
(`.pdf-lps-mereni-tab`) má `width:calc(100% - 4mm)` jako tabulka prohlídky LPS — lícuje s odsazením textu kapitoly,
dřív přečnívala o 2 mm přes rámečky nadpisů (platí i pro pokračovací díly, jsou to klony). Poznámka pod ní
(62305 i 1390) má `margin-bottom:4mm` — nelepí se na rámeček další kapitoly. Text PDF se nemění (`porovnani2.js`
shodný, záznam v komentáři u `OPRAVY_TEXTU`); elektro a stroje pixelově beze změny.

## Ochrana před ztrátou dat — prázdný program, záloha knihovny do složky (v9.159, blok „OCHRANA PŘED ZTRÁTOU DAT")

Zadání uživatele 2026-12-14 (snímky schválené týž den): prohlížeč umí data webu smazat (zavření s mazáním dat,
čisticí program, firemní politika) — zmizí i uložený přístup ke složce záloh. Do Novinek nejde.

- **Okno „Program je prázdný"** (`#modal-obnova`, `prazdnyStartNabidnout()` na konci `init()`): jen na úvodu, když
  `prazdnyJeUloziste()` (žádné revize, dokumenty, knihovna, objekty rozvaděčů, odběratelé, přístroje, texty, objekty
  plánu, koncept, prázdný profil technika) a není `STORE.zacit_novy`. **„Obnovit ze zálohy"** = výběr SLOŽKY
  (`showDirectoryPicker`): `obnCtiSlozku` najde nejnovější `revize-el-zaloha-*.json` (podle názvu) a
  `revize-el-knihovna.json`, náhled ukáže soubor, datum, počty revizí / dokumentů / odběratelů / objektů plánu,
  profil a knihovnu; **bez „✓ Obnovit data" se nic nepřepíše**. Po potvrzení `obnovZeZalohyProvest` (obnova bez
  dotazu, vytažená z `obnovZeZalohy`), knihovna ze složky (`knihObnovit`), složka se nastaví pro automatické zálohy
  a **hned proběhne `autoZaloha(true)`**. Bez výběru složky (iOS, Firefox) výběr souboru zálohy; odkaz „Vybrat soubor
  zálohy" i v Chrome. **„Začít nový"** = `STORE.zacit_novy = true`, okno se už neukáže.
- **Nové klíče STORE** `zacit_novy`, `knih_zaloha_at`, `knih_zaloha_sig`, `knih_zaloha_pocet` — v `STORE_KEYS`
  a `STORE_VYCHOZI`, **do zálohy NEjdou** (patří zařízení).
- **Záloha knihovny výrobců** `revize-el-knihovna.json` (`{_format:'revize-el-knihovna-zaloha', datum, pocet,
  polozky}` = jen importované položky, přepisuje se): `knihZalohaZapsat()` z `rozvKnihovnaZmenena()` (1,5 s)
  a na konci úspěšné `autoZaloha()`. Zapíše se, **jen když se otisk importované části (`knihSigZ`, FNV nad JSON)
  liší od `STORE.knih_zaloha_sig`**; **prázdnou knihovnou se soubor nikdy nepřepíše**. Nová složka
  (`vybratSlozkuZaloh`) otisk smaže → zapíše se i do ní. Rotace záloh soubor nemaže (jiný název).
- **Nabídka knihovny po obnově** (`knihNabidnoutPoObnove`, i z dnešního „Obnovit ze zálohy"): když po obnově
  v programu není žádná importovaná položka — ze složky automaticky, jinak výběr složky / souboru
  (`revize-el-knihovna.json` → náhled a potvrzení; CSV nebo export knihovny → dnešní náhled importu `rozvImportSoubor`).
- **Tvorba dokumentace**: bez importované knihovny `knihChybiHtml()` nad knihovnou v editoru i ve správě —
  „Knihovna výrobců není načtená" + Obnovit ze zálohy / Nahrát CSV; po načtení zmizí (`knihChybiPrekreslit`).
- **Nastavení → Automatické zálohy**: `zalohyPrehledVykreslit()` — Trvalé úložiště ano/ne (u „ne" tlačítko
  „Požádat o trvalé úložiště" → `navigator.storage.persist()` na klepnutí, výsledek hned; odmítnutí = „prohlížeč
  nepovolil – zapněte automatické zálohy, jsou jediná ochrana"), poslední automatická záloha, záloha knihovny.
  Bez složky (a s podporou) výrazná výzva `#zal-vyzva` s tlačítkem; dosavadní „Vybrat složku" se pak schová,
  se složkou je to „Změnit složku". Řádek `#nast-uloziste` beze změny.
- **Testy:** obě okna potlačí příznak `revize_el_test_bez_oken = '1'` v localStorage — nastavuje ho `testy/pw.js`
  každé stránce (obal `newContext` / `newPage`). Test oken si před `require('./pw')` nastaví `OKNA_OBNOVY=1`.

Test: `testy/test-ochrana-dat.js` (50 kontrol — složka v paměti: náhled nejnovější zálohy, bez potvrzení nic,
obnova revizí + dokumentů + knihovny, autozáloha po obnově, Začít nový, uživatel s daty / profilem okno nevidí,
příznak, záloha knihovny jen při změně a nikdy prázdná, nabídka knihovny ze složky i ze souboru, upozornění
v knihovně, výzva a trvalé úložiště ano / nepovoleno, bez výběru složky). V `test-mobil.js` stavy
„dialog modal-obnova (…)".

## LPS – parametry jímací soustavy, svodů a zemniče, bez předvyplnění (v9.157, blok „LPS: parametry jímací soustavy…")

Zadání uživatele 2026-12-10. Karta „Parametry LPS" (`#scard-lps-parametry`, tab Objekt & LPS):

- **Jímací soustava = zaškrtávací seznam** (`LPS_JIM_PRVKY`, id `lpsj_<klíč>`, parametry `lpsj_<klíč>_<param>`):
  jímací vedení · mřížová (velikost ok 5×5 … 20×20 / vlastní) · tyče (ks, výška od–do) · závěsná lana ·
  oddálená · náhodné součásti (text) · jiné (text); materiál `lps_jim_mat`. Parametry se ukazují jen u zaškrtnuté
  volby (`updateLpsMrizka`). „kombinace" zmizela (= víc zaškrtnutých).
- **Svody** (`lps_svody_*`: počet, materiál, provedení, zkušební svorky ano/ne/částečně) a **druhy zemniče**
  (`LPS_ZEM_DRUHY`, id `lpsz_…`: tyčový, páskový/drátový, obvodový, základový, deskový, náhodný, jiné). U ČSN 34 1390
  se skrývá jen Typ A/B a karta LPZ/SPD; přepnutí normy nic nemaže (skryté se netiskne, v datech zůstává).
- **Data:** `lps.jim = {prvky:{…}, mat}` (nová revize vždy, i `{}` = značka nového tvaru), `lps.svody`, `lps.zem =
  {druhy:{…}}` — jen vyplněné. **Text do PDF skládá JEDNA trojice `lpsJimText` / `lpsSvodyText` / `lpsUzemText`**
  (titulní strana, kap. 2, příloha Parametry LPS) — vrací `null` u starých dat a místo tisku pak použije dřívější podobu.
- **Stará data (bez `jim`)**: `jimaci` / `mrizka` / `vyska_jimace` se jen zobrazí (`lpsJimZeStarych`:
  mřížové → mřížová + oko, tyče, lana, kombinace → mřížová + tyče, výška → tyče, jiný text → jiné) a `getData()` je
  uloží beze změny, dokud se zobrazený stav neliší (`window.__lpsStare.konv`). Chybějící / neznámé hodnoty selectů
  dostanou dřívější výchozí (`LPS_STARE_VYCHOZI`, třída III / Hromosvod obyčejný podle sady `lps_trida.dataset.mode`).
- **Ostatní typy zpráv** nesou LPS blok skrytě v datech — `lpsStareVychozi()` v `novaZprava()` ho drží přesně jako dřív.
- **Bez předvyplnění u nové LPS revize:** třída (i sada ČSN 34 1390), typ A/B, zemina, stav, potenciál, jímací
  soustava, oko = „— vyberte —" / nic. Kontrola před PDF `lps-parametry` (upozornění): jímací soustava, oko u mřížové,
  typ A/B a potenciál (jen 62305), zemina, stav, **oko větší než třída** (I 5, II 10, III 15, IV 20 m; jen 62305).
- **Prohlídka LPS (oddíl 4):** nová revize začíná „— vyberte —" (dřív „Odpovídá"), nová volba „netýká se";
  kontrola před PDF „Prohlídka LPS: N položek nemá výsledek"; v PDF se nevyplněná položka tiskne „—" (dřív by
  vyšla „Odpovídá"). **Závislé položky** (`z` v `LPS_PROHLIDKA_*`, `LPS_PROHL_ZAVISI`, `lpsProhlZavislosti`):
  Mřížová soustava ← mřížová; Ochranný úhel ← tyče nebo lana; Zkušební svorka / svorky (i 1390) ← svorky ≠ ne;
  Délka zemničů dle třídy ← typ A. U nové revize program nastaví „netýká se" až podle VYPLNĚNÉHO parametru
  (nic nezaškrtnuto / svorky ani typ nevybrané = beze změny, `f()` vrací null), a mění jen položky prázdné nebo
  nastavené jím samým (`dataset.auto`) — ruční výběr technika nikdy; zpátky na „— vyberte —" jen svoje. Starší
  revize a otevření zprávy nic nepřepíšou — u položky jen nabídka „nastavit „netýká se"" (`lpsProhlNetyka`).
- **Použité přístroje na titulní straně** (elektro, LPS, stroje — jedna funkce): prázdný řádek přístroje se netiskne,
  bez přístroje „—" (dřív „| | kal.: | platnost:") — **mění PDF i starých zpráv** s prázdným řádkem (`porovnani2.js`
  `OPRAVY_TEXTU`). Spotřebiče prázdné filtrovaly už dřív.
- Rámeček titulní strany „Jímací soustava, svody a střecha:" jen u nového tvaru, starší revize „Jímací soustava a střecha:".
- Upozornění „velikost ok vs. třída" má odkaz ČSN EN 62305-3 ed.2, tab. 2 (`ref` u nálezu místo NV § 10).
- **Opravená stará chyba:** `restoreLpsData` nastaví normu PŘED třídou — u ČSN 34 1390 se uložená kategorie
  (zesílený, zvláštní) po otevření přepisovala na „obyčejný".
- **Inventura čtení:** PDF titulní strana, kap. 2, příloha LPS (`lpsTxt` v `generujPDF`), kontrola před PDF
  (`mereni-lps`, `lps-parametry`), převzetí do výpočtu rizika (`trida`, `zemina`, `material_strechy` — beze změny),
  `vycistitNamerene` (jen měření). Do Novinek nejde.

Test: `testy/test-lps-parametry.js` (staré revize všech hodnot proti v9.156 — data i PDF, nová revize,
upozornění, oko vs. třída, svody, zemnič tyčový + deskový, tři místa PDF, přepínání 62305 ↔ 1390, elektro beze změny).
**Upraveno:** `test-kontrola-pdf.js` (čistá LPS zpráva parametry vyplní), `test-normy-lps.js` („starší zprávu" vyrábí předchozí verze, ne nová), `porovnani2.js` (LPS v nové verzi přes `lpsStareVychozi()` = tatáž zpráva se staršími předvyplněnými hodnotami).

**🛑 `test-lps-parametry.js` porovnává NAPEVNO s v9.156, ne s „předchozí verzí" (zjištěno 2026-12-14
při přenosu z revize-el-lab, opraveno v PR v9.159).** Test ověřuje převod starých LPS revizí z doby PŘED
v9.157: starou revizi vyrábí na staré straně přes starý výběr jímací soustavy
(`document.getElementById('lps_jimaci')`, mřížka, výška jímače). Ten zmizel právě s v9.157 (`a4455f6`,
nahradila ho zaškrtávátka `lpsj_<klíč>`), takže proti v9.157 a jakékoli pozdější verzi (včetně `HEAD`)
by test spadl hned na startu („Cannot set properties of null"), aniž by v programu byla chyba — v regresi
se společným `STARA` to dělalo trvalé „známé" ❌. Proto:
- **Stará strana = port 8921**, který `testy/servery.sh` staví z commitu **`89c558f` (v9.156)** do
  `testy/_beh/lps156` (v mělkém klonu commit dotáhne). `STARA` / `STARA_PORT` test záměrně nečte.
- Test na začátku ověří, že na 8921 opravdu běží v9.156 (`.ver`), jinak skončí ❌ s radou spustit `servery.sh`.
- Nová strana je pracovní kopie (8901); `NOVA_PORT` dovolí pustit ho proti jinému vydání
  (`STARA=<vydání> testy/servery.sh` a `NOVA_PORT=8902 node testy/test-lps-parametry.js`).
- **Commit `89c558f` neměnit** — test hlídá převod dat z doby před v9.157, ne rozdíl proti minulému vydání.

## Import z Metrel ES Manageru (.padfx) do zprávy elektro (v9.154, blok „IMPORT Z METREL ES MANAGER")

Zadání uživatele 2026-12-03, snímky schválené 2026-12-04. **Jen čtení** souboru
MESM (MI 3155) → rozvaděče, obvody a naměřené hodnoty v tabulce měření.
Tlačítko **„📥 Načíst z Metrel ES Manageru (.padfx)"** v záložce Měření
(`mtlVybratSoubor`) nebo **přetažení** `.padfx` do okna (jen otevřená zpráva
elektro, ne dokončená). Do Novinek nejde.

- **Formát** (`padfx_format.md` od uživatele, odvozený z vlastního souboru, ne
  z dokumentace Metrelu): ZIP s `DataSource.padf` (XML s BOM), `<Data>` = plochý
  seznam `<SO>`, strom přes `PID`. Rozbaluje existující `zipCti()`
  (DecompressionStream), žádná knihovna. **Měření bývá zabalené v automatickém
  testu** (`<Ms><AT>…<Steps><Step><Commands><Command><Ms><M>`) — bere se každé
  `<M>` s vlastním `<MID>`; měření bez jediné hodnoty výsledku se nepočítá.
- **Vzor dat = budova C1 v souboru uživatele** (skutečný soubor zákazníka —
  **do repozitáře nikdy**, jen scratchpad). Pole: rozvaděč (OID 2) 71 název,
  73 umístění (+ 72 popis za pomlčkou), 3/14/15 síť, napětí, kmitočet
  (→ konec pole Přívod), 27/28/430/34 hlavní jistič (→ pole Hlavní jistič a jiný
  řádek „Hlavní jistič …"); obvod (OID 9) / obvod s chráničem (OID 10)
  **95 číslo obvodu** (FA1, FI7; „02" + název „FA02 - …" → FA02), 96/119 název,
  **97 popis pojistky** (→ Značka; u OID 10 pole 120), 108 + 110 jištění,
  625 / **99** typ kabelu + 106 žil + 102 průřez → „CYKY-j 3×2,5",
  **113 = typ chrániče**, když je A/AC/B/F, jinak značka; 114 IΔn, 115 In chrániče.
- **Úpravy v9.155 (pokyn uživatele 2026-12-04):**
  - **Isc = výdržný zkratový proud přístroje (kA)**, ne Ipsc z měření: `MTL_ICN`
    — značka OEZ OLI / OEZ LTN → 10, jinak prázdné.
  - **Sloupec A = póly × proud** (`mtlAPoly`): chránič / jističochránič 3 žíly
    → 2x, 5 žil → 4x; jistič 4–5 žil → 3x, 2–3 → 1x; bez 106 jen proud
    (chránič bez 106 = největší počet žil obvodů pod ním, `mtlZilPod`).
  - **Rpe jen z MID 94**; R 200 mA (MID 7) se nepřevádí ani nehlásí (prázdná mapa).
  - **Jističochránič (OID 10 bez 115) = hlavička chrániče** Ch. „B/A" (108 + typ)
    s kabelem a řádky A+ / A− (dřív jeden řádek s horší hodnotou). Ch. mimo
    nabídku → typ chrániče + poznámka.
  - **Hlavní jistič jen s charakteristikou (430).** Bez ní je to vypínač (OEZ ASN):
    pole Hlavní jistič prázdné (strom pak nehlásí falešný nesoulad), jiný řádek
    „Hlavní vypínač …" — a ten se nevytvoří, je-li vypínač v souboru zapsaný
    jako obvod (95 začíná Q nebo „vypínač" v názvu; tak to má uživatel u RSprakt).
- **Převod OID 10:** s obvody pod sebou = **hlavička chrániče** (A+ / A−) a pod ní
  jeho obvody; test chrániče měřený přes ty obvody patří hlavičce. Bez podřízených
  obvodů a s 115 = hlavička + obvod; bez 115 = **RCBO** jeden řádek Ch. „B/A".
- **Měření → sloupce** (`MTL_MAPA`): MID 4 Riso (R 9), 7 **R 200 mA** (R 21 → Rpe),
  13 **RCD I** (R 124/125 IΔ +/−, 114 Uc), 14 RCD Auto (+ časy 116/117, 120/121),
  16 Zs rcd (205, 34), 94 Rpe (253), 111 AUTO TN (261, 271, 253),
  183 Z auto (261 Zs, 271 Ipsc LPE), 20 zemní odpor (43 → pole „Naměřený zemní
  odpor", jen když je prázdné). MID 7 a 13 odvozené z C1 (uživatel je v popisu
  formátu neměl). Jednotky se převedou (MΩ, kA, mA, ms), „>" / „<" zůstává.
- **Víc měření téhož = ČASOVĚ POSLEDNÍ** (pokyn uživatele 2026-12-04:
  nepoužívaná zásuvka napoprvé vyjde hůř, po druhém zasunutí se kontakty
  očistí). Různé druhy téže veličiny (Riso L/PE a N/PE podle MP 11) = u každého
  poslední, do sloupce horší. Obvod bez měření = prázdné buňky.
- Zásuvky / osvětlení pod obvodem (OID 46, 50, 52) nesou měření obvodu;
  přípojnice, zemnič, svorkovnice, hromosvod (13, 14, 19, 44, 59) = jiný řádek
  s hodnotami. Neznámý druh měření nebo objektu = **„nezařazeno" s cestou**
  v okně (do zprávy nic). Měření na rozvaděči s fází (MP 257 L1–L3) → Z a Ik fáze.
- **Navazující rozvaděč** (OID 2 pod obvodem): obvod napájí jeho uid (strom
  rozvaděčů se zapne), Přívod = kabel a jištění obvodu nadřazeného rozvaděče
  „CYKY-j 5×10 z RH100 (FA02, B 25 A); TN-C-S, 230/400 V, 50 Hz".
- **Okno** `#modal-metrel` (`mtlVykreslit`): strom libovolné hloubky (rozbalený
  kořen, do 10 rozvaděčů celý), u uzlu počet rozvaděčů a měření, u rozvaděče
  obvody, měření a datum posledního měření; třístavové zaškrtávátko (uzel vybere
  zobrazené rozvaděče pod sebou, rozvaděč jen sám sebe), hledání (rozbalí cestu,
  `<mark>`), filtry „jen s měřením" a „měřeno od", souhrn, sbalené „Nezařazeno".
- **Rozvaděč se stejným názvem už ve zprávě** → krok s volbou **přidat jako jiný
  (výchozí) / přepsat** (přepsat drží uid = vazby zůstanou). Prázdný výchozí
  rozvaděč čerstvé zprávy import nahradí (`mtlPrazdnyRozv`).
- **Převádí se přes data**: `mtlPrevod()` skládá pole ve formátu
  `getData().rozvadece` a kreslí ho **`rozvadeceObnovit(list, o)`** — vytažená
  z `nacistData()` beze změny chování (`o.drzetSkupiny` jen pro import / ZPĚT:
  skupiny `rcd-N` si drží jméno). **Import = jedno ZPĚT / Ctrl+Z**, zpráva po
  vrácení bajtově stejná (mimo `timestamp`).

Test: `testy/test-metrel-import.js` (52 kontrol — ukázka uživatele, vlastní
`.padf` v testu s automatickým testem a časově posledním měřením, areál 100
rozvaděčů `testy/vstupy/metrel-areal.padfx` ze skriptu `metrel-areal.py`:
okno pod 1 s, strom, hledání, filtry, výběr patra, propojení, přepsat / jiný,
ZPĚT bajtově, dokončená zpráva, přetažení, cizí soubor). V `test-mobil.js`
stavy „modal-metrel (strom, hledání)" a „… (rozvaděč už ve zprávě)".

## Barvy v tabulce měření (v9.155, blok „BARVY MĚŘENÍ")

Pokyn uživatele 2026-12-04, meze schválené týž den. Jen formulář (třídy `mz-ok` /
`mz-chyba` na buňce + bublina s mezí), **do dat ani PDF nic**. Přepočet jede s Zs mezí
(`mezPrepocet()` na konci `zsLimPrepocet()`), takže stačí stávající posluchače.

- **Riso** ≥ 1 MΩ (ČSN 33 2000-6 ed.2, tab. 6.1), **Ut** ≤ 50 V, **Rpe** — norma
  mez nemá, **výchozí nebarví**; všechny tři jdou nastavit v Nastavení → „🎨 Barvy
  v tabulce měření" (`STORE.technik.mez`, ukládá se jen změněné — žádný nový klíč STORE).
- **Vybavovací proud podle typu chrániče** (Ch. za lomítkem, u podřádku z hlavičky):
  AC 0,5–1 × IΔn, A a F (zkouška pulzním proudem A+ / A−) 0,35–1,4 × IΔn,
  B a neznámý typ nebarví. Časy: při IΔn ≤ 300 ms, při 5 × IΔn ≤ 40 ms
  (ČSN 33 2000-6 ed.2, příloha NA). Typ S se nerozlišuje (Ch. ho nemá).
- Hodnota „>999", „<0,1", s jednotkou se vyhodnotí, jen když jde rozhodnout; text nic.

Test: `testy/test-barvy-mereni.js` (17). Do Novinek nejde.

## Kontrola zprávy před PDF (v9.153, blok „KONTROLA ZPRÁVY PŘED PDF")

Nápad kolegy, schválil uživatel 2026-12-03. Rozšiřuje dřívější `pdfChybejiciPole()`
(ta zůstala v kódu, nic ji už nevolá) — **žádné nové tlačítko, žádná kontrola
u „✓ Dokončit"**. `generujPDFAsk()` zavolá `kontrolaZpravy()`; bez nálezů jde
PDF rovnou jako dřív, s nálezy okno `#modal-pdf-options` (obsah `#pdf-warnings`,
`kzVykreslit`): skupiny **⛔ Chyby / ⚠ Upozornění**, každá položka (`.kz-polozka`)
klikací → `kzSkok`: zavře okno, přepne záložku, otevře `<details>`, odroluje,
zaměří pole (u rich polí editor), zvýrazní ho (`.kz-zvyrazni`) a zopakuje text
v hlášce. **„✎ Opravit"** (`kzOpravit`) = skok na první chybu, **„Přesto
vygenerovat PDF"** (`#kz-presto`, `generujPDFPotvrzeno` → `__kzPokracuj`).
S chybou je hlavní akcí Opravit, se samými upozorněními „Vygenerovat PDF".
Spotřebiče jdou přes kontrolu taky (dřív ne) a pokračují do `spotrebiceNahled`.

- **POJISTKA — tisk se nesmí nikdy zablokovat:** každé pravidlo ve vlastním
  try/catch (spadlé jen do konzole, ostatní běží), celá `kontrolaZpravy()`
  i `kzVykreslit()` v try/catch → při výjimce se PDF vygeneruje jako dřív.
- **Nic se nemění a neukládá** — kontrola jen čte (`getData()` a DOM).
- **Pravidla = tabulka `KZ_PRAVIDLA`** `{ id, u: 'chyba'|'upoz', typy, nv, test(K) }`;
  test vrací `[{ t, el }]`. Nové pravidlo = jeden řádek. `nv` = písmeno
  NV 190/2022 Sb. § 10 odst. 1 (v okně jen paragraf a písmeno, nic se neopisuje).
- **Nález, jehož pole technik v tomto typu zprávy nevidí** (záložka jiného typu,
  schovaná karta), se zahodí (`kzDosazitelne`) — pravidla se nehlídají typ po typu.
  `vzdy: true` výjimku obchází (technik ze spotřebičů, přístroje v okně).
- **Typy:** elektro a LPS celá kontrola; stroje a spotřebiče jen chyby (data,
  povinné, výsledek), IČO a platnost kalibrace (`KZ_VSE` vs. `KZ_REVIZE`).
- **Chyby:** povinné (ev. č., místo, zahájení, ukončení — spotřebiče ho nemají —,
  technik); `datum-nesmysl` = `validity.badInput` (den, který neexistuje)
  nebo rok mimo rozsah (zahájení/přerušení/ukončení/vypracování/předání
  2000 až letos + 1, ostatní data 1950–2099); příští ≤ datum revize; zahájení
  po ukončení; přerušení do před od (rozhodnutí 2026-12-03); chybí výsledek
  nebo závěr; „neschopno" bez jediné závady; spotřebič bez celkového hodnocení.
- **Upozornění:** provozovatel bez názvu / adresy (a), IČO se špatným
  kontrolním součtem (`kzIcoPlatne`, mod 11), rozsah (c), osvědčení (d),
  druh a důvod mimořádné (e), vypracování / předání před ukončením (f), žádný
  přístroj (g), **platnost** kalibrace před zahájením (datum kalibrace se
  nehodnotí), dokumentace jen elektro (h), ochrana, soustava, měření (j:
  rozvaděč/obvod bez názvu, prázdné řádky, nečitelné, záporné, Riso 0, Zs bez C1
  přes `__zsLimCervene`/`zsLimC1Pokryto`, zemnič bez zemního odporu; LPS svody
  bez zemního odporu a třída), závady bez popisu / klasifikace / článku (k),
  pravidelná bez data předchozí revize (m), příští revize dál než
  `KZ_LHUTA_MAX_LET` = 5 let (nejdelší lhůta Výpočtu termínu) (n), převzetí (o).
- **Nečitelné číslo** (`kzCislo`): `>20`, `<0,1`, `≥`, jednotka za číslem, `∞`,
  pomlčka, „nelze", „OK" se NEhlásí (rozhodnutí 2026-12-03).
- Pravopis se neřeší (hlídá prohlížeč). Do Novinek nejde.

Test: `testy/test-kontrola-pdf.js` (62 kontrol — každé pravidlo zvlášť z čisté
zprávy bez nálezů, povolené zápisy, neexistující den z klávesnice, LPS, stroje
a spotřebiče jen základ, okno a skok skutečnou myší, Opravit, Přesto, tři
pojistky, stará zpráva v archivu beze změny dat). V `test-mobil.js` stav
„dialog modal-pdf-options" se skutečnými nálezy.

## Svorky z knihovny výrobců: funkce a počet svorek z CSV (v9.152)

Dva nepovinné sloupce CSV na konci šablony (před `poznamka`, šablona 68 sloupců), jen pro kategorii X:
- **`funkce_svorky`** = L / N / PE / PEN; **`pocet_svorek`** = celé číslo ≥ 1. Jiný text = chyba řádku.
- `pocet_svorek > 1` → položka je svorkovnice jako vestavěná (`svorky: true`, `pocet`), s N/PE navíc
  `prip` (přípojnice — svorkový plán „N · i" / „PE · i", kontrola počtu svorek N/PE). Jedna svorka
  s N/PE → `p.funkce`, kterou `rozvSvorkaFunkce` čte hned po funkci zvolené u přístroje (před názvem).
  L = žádný klíč. **PEN = PE** a do poznámky „PEN".
- `rozvPolozkaNorm` klíče `svorky / prip / pocet / funkce` u kat X drží **jen vyplněné** (dřív je
  zahazoval, takže i JSON export vlastní svorkovnice ztratil počet) — položky bez nich bajtově stejné.
- Prázdné sloupce = dnešní chování. Test: `testy/test-svorky-import.js` (20). Do Novinek nejde.

## 🛑 Pomocná pole hledání knihovny (`_h`, `_hc`) se kopírovala do dat rozvaděče (v9.151)

`rozvKnihovnaVse()` si na KAŽDÉ položce knihovny (vestavěné i vlastní) mezipaměť
otiskne `_h` (vyhledávací text bez háčků) a `_hc` (bez teček a mezer — hledání
podle objednacího čísla, 2026-11-27). Místa, která při vkládání z knihovny
dělala `dokKopie(it)` (celou položku knihovny), si tyhle dvě pomocné pole
vzala s sebou do `x.p`, `d.skrin`, `h.p` i `x.vlozkaP` — do dat rozvaděče,
kde nepatří (nejsou to vlastnosti přístroje).

- **`rozvKopieZKnihovny(it)`** = `dokKopie(it)` bez klíčů začínajících `_`.
  Nahrazuje `dokKopie(it)` na všech šesti místech, kde se položka knihovny
  kopíruje do návrhu: `rozvSkrinKopie` (skříň), `rozvNovyPrvek` (přístroj do
  řady — přes něj jedou i zakreslení z revize a import DXF), `rozvVlozkaKnihNastavit`
  (pojistková vložka), `rzhKnihNastavit` a `rzhZKnihovny` (hřeben z knihovny),
  `tdRaVymenaPouzit` (Vyměnit za…). `id` se dál maže zvlášť, jak už to dělá
  každé místo dnes.
- **„Doplnit Pv z knihovny…" a Penc ze skříně/pole nejsou zasažené** — ty
  odjakživa zapisují jen `p.pv`/`p.pvZdroj` a `skrin.penc`/`skrin.pencZdroj`
  (skalární pole), ne celou kopii položky.
- **Staré zprávy se nemění** — přístroj uložený před touhle opravou si `_h`/
  `_hc` ve svém `x.p` nese dál (žádná migrace), ale **otevření a znovuuložení
  beze zásahu je bajtově stejné**: `__rz.rady = dokKopie(d.rady)` je čistá
  kopie bez přepočtu, takže se stará data nepřepisují. Mění se jen VLOŽENÍ
  NOVÉ položky z knihovny od teď dál.

Test: `testy/test-rozvadec.js` (nově vložený přístroj z knihovny nemá `_h`
ani `_hc`), `test-rozvadec-pripojnice.js`, `test-rozvadec-svorky.js`,
`test-zasuvkova-skrin.js`, `test-rozvadec-stara-data.js`. Do Novinek nejde —
oprava chyby.

## 🛑 Zaškrtnutá „Ochrana před úrazem el. proudem" se nikdy netiskla (v9.148)

Nahlásil uživatel 2026-11-26 jako akutní problém v ostré verzi — zaškrtnutá
ochranná opatření (karta `scard-ochrana-char`, tab „A. Popis instalace",
ČSN 33 2000-4-41 ed.3 / ČSN EN 61140 ed.3) nikde v PDF nejsou, kolonka
„Ochrana před úrazem" na titulce zůstává prázdná.

**Příčina:** zaškrtnutí se ukládala a obnovovala (`ochrana_checks`, přes
`collectCheckboxIds('och-')` / `restoreChecklistGroup`), ale **nikde se
nečetla pro tisk** — žádná funkce ani netvořila z checkboxů text, žádné
místo v `generujPDF()` je nepoužívalo. Kolonka „Ochrana před úrazem" vždy
tiskla jen `D.ochrana` = samostatné volné textové pole `f_ochrana`
(s datalistem, na titulní straně, karta VTEZ) — to je ÚPLNĚ JINÉ pole než
checklist v tabu „A. Popis instalace" a technik ho nevyplnil, protože
vyplnil checklist. **Bug byl ve zprávě od vzniku checklistu**, nejde o
regresi z poslední sady změn (git historie jde jen k jednomu squashi).

- **`getOchranaVybrane()`** (vzor `getNapetoveSoustavy()`) čte zaškrtnuté
  `#ochrana-checkboxy .char-row input[type=checkbox]` a vrací pole popisků.
  Do `getData()` jde jako **`ochrana_vybrane`** — **jen když je něco
  zaškrtnuté** (`v.length ? v : undefined`), jinak by každá zpráva dostala
  nový prázdný klíč navíc (`porovnani2.js`).
- **`ochranaPdfText(D)`** spojí volný text `D.ochrana` s krátkými popisky
  zaškrtnutých položek (bez citace článku normy za pomlčkou — ta je na
  krátkou kolonku dlouhá). Nahrazuje `esc(D.ochrana)` na všech třech
  místech, kde se „Ochrana před úrazem" tiskne: titulní strana (pbox)
  a kapitola 2 „Charakteristika zařízení" (elektro i stroje — karta se
  zobrazuje u obou typů, u LPS se vůbec nenabízí a nic se netiskne).
- **Čerstvá zpráva bez jediného zaškrtnutí vychází bajt po bajtu stejně
  jako dřív** (`porovnani2.js`) — mění se jen PDF zpráv, kde je něco
  zaškrtnuté, a to je právě ten případ, který byl dřív tiše ignorovaný.
- **Checklist „Příloha – Prohlídka VEZ"** (tab „Prohlídka", `CL` pole,
  stejné `chk-` id jako `collectCheckboxIds('chk-')` → `prohlidka_checks`)
  má **stejnou chybu** — zaškrtnutí se taky jen ukládají a obnovují, nikam
  se netisknou. **Neopraveno** — uživatel o to nežádal, tahle oprava řeší
  jen nahlášenou „Ochranu před úrazem". Až si o to řekne, postup je stejný
  (čtecí funkce + zapojení do PDF na místě, kde dnes stojí
  `D.prohlídka`/výsledek prohlídky).

Test: `testy/test-ochrana-pred-urazem.js` (10 kontrol — prázdno beze
zaškrtnutí, zaškrtnutí na titulce i v kap. 2, citace se nezkracuje do PDF,
nezaškrtnutá položka se netiskne, volný text + zaškrtnutí dohromady,
přežití uložení do archivu a znovuotevření, stroje, LPS bez kolonky vůbec).
Do Novinek nejde — oprava chyby.

## 🧭 Přívětivost obrazovek — platí pro KAŽDOU novou obrazovku (pokyn uživatele 2026-10-16)

Skutečný uživatel na seznamu protokolů nenašel, kde se protokol zakládá —
klikal na vzory a na „Jako vlastní". Proto u každé nové obrazovky (a při
úpravě stávající):

- **Na obrazovce je JEDNA hlavní akce, vidět na první pohled** — plné
  barevné tlačítko se slovesem („Vytvořit…", „Uložit…", „Vygenerovat PDF"),
  nahoře, na telefonu přes celou šířku. Nesmí vypadat jako položka seznamu.
- **Nastavení a málo používané věci jsou schované** — sbalené (`<details>`)
  nebo na samostatné obrazovce přes malý odkaz. Upozornění, která nic
  nevyžadují, jsou jeden nenápadný řádek, ne barevný rámeček.
- **Tlačítka mají popisky, které říkají, co se stane**, ne zkratky ani
  samotné symboly („🗑 Smazat", ne „✕").
- **Před vydáním projít obrazovku očima staršího revizního technika**, který
  ji vidí poprvé a nečte návody. V odpovědi napsat, **jestli ví, kam
  kliknout** — a když ne, opravit to ještě před vydáním.

## 🧪 Testy jsou v repozitáři — `testy/` (2026-10-07)

Do 2026-10-07 žily testy jen ve scratchpadu session a s každou novou session
se ztrácely. Teď jsou v **`testy/`** (návod `testy/README.md`):
`testy/regrese.sh` = celá regrese, `testy/regrese.sh test-x.js` = vybrané.
Servery (8901 program, 8902 HEAD pro `porovnani2.js`, 8903 falešná CDN,
8904 program pro ZIP, 8920 v9.110, 8921 v9.156 pro `test-lps-parametry.js`, 8922 v9.181, 8923 v9.182, 8924 v9.183, 8925 v9.184) staví a spouští `testy/servery.sh`
do `testy/_beh/` (mimo git) — **sám při startu session** (SessionStart hook
v `.claude/settings.json`) a na začátku regrese.

- **Repozitář je veřejný: v testech jen VYMYŠLENÁ data.** Při přesunu se
  anonymizovaly údaje kolegy (telefon, e-mail, IČO), adresa uživatele
  a jméno zákazníka ve fixtuře stromu. Snímky cizích zpráv, převody cizích
  PDF a ladicí skripty (`dbg-*`) zůstávají ve scratchpadu.
- **Nový test patří rovnou do `testy/`** a do stejného commitu jako změna.
  Výstupy (snímky, sešity) jen do `testy/_beh/`.
- `testy/` se nasazuje na Pages s celým repem; program ani `sw.js` na ni
  neodkazují, takže to nevadí.

## Mobil — telefon na výšku i na šířku (blok `MOBIL` na konci stylu)

Zadání uživatele 2026-10-15: program musí jít ovládat na
telefonu a **„verze pro PC se nesmí změnit ani o pixel"**. Logika, uložená
data (JSON) ani PDF se nemění.

- **Jen CSS, jen v bloku `/* ═══ MOBIL ═══ … ═══ /MOBIL ═══ */` na konci
  `<style>`** — na konci schválně, při stejné specificitě vyhrává pozdější
  pravidlo. JavaScript se neměnil vůbec.
- **Podmínka `@media (max-width:600px), (pointer:coarse) and (max-height:500px)`**
  = telefon na výšku a telefon na šířku (dotyk + výška ≤ 500 px). Samotné
  `max-width:600px` by telefon na šířku (844 px) nechytilo. Na PC s myší
  neplatí nikdy — test to hlídá přes `matchMedia`. Výjimky: ⓘ u Zs má pruh
  44 px jen na dotyku, a v zobrazení Mobil na úzkém okně.
- **Nové pravidlo pro telefon = jen dovnitř bloku a té podmínky.** Pravidla
  mimo blok se kvůli telefonu nemění.
- Co blok dělá:
  - **písmo ve vstupních polích 16 px** — iPhone jinak při klepnutí do pole
    přiblíží stránku,
  - **ovládací prvky aspoň 44 × 44 px**; text tlačítka se smí zalomit,
    záložky a tlačítka v hlášce mají `flex-shrink:0` (jinak by min-width
    zrušila „nejmenší šířku podle obsahu" a text by přetekl přes souseda),
  - **vlastní zaškrtávátko a přepínač** (`appearance:none`, vidět je čtverec
    22 px, průhledný rámeček 11 px kolem = 44 px na klepnutí). Je to jediná
    věc, která nahrazuje vzhled prvku — na PC se proto ověřilo zvlášť
    (styly, poloha, klik myší, mezerník, klik na popisek, uložená data
    shodné před a po),
  - lišta nahoře není přilepená (zabírala třetinu displeje), lišta záložek
    se lepí k hornímu kraji,
  - postranní archiv přes celou obrazovku, úchyt šířky schovaný,
  - **tabulka měření** má pevnou šířku 1260 px a posouvá se ve svém rámečku;
    ukotvené Č. + Název obvodu jsou užší (44 + 100 px), `scroll-padding-left`
    drží buňku po Tab mimo ukotvený sloupec, ⓘ u Zsm je pruh 44 px vpravo
    v buňce (sloupec Zsm 104 px), hlavička 11 px,
  - malé tabulky (`.data-table`) se posouvají ve svém rámečku, rozbalovátka
    v nich mají aspoň 8,5 rem,
  - spotřebiče: list se nezmenšuje (`transform:none`), posouvá se v rámečku,
  - náhledy PDF: lišta nepřilepená a zalomená, stránka A4 se posouvá v rámečku
    od levého kraje,
  - dialogy na celou šířku, nejvýš `100dvh − 16px` s vlastním posunem,
    tlačítka se zalamují; okno termínu a okno objektu v plánu skládají
    tabulku lhůt pod sebe (`:has()`).

Test: `testy/test-mobil.js` (375 kontrol, běží ~4,5 min) — 70 stavů (všechny obrazovky,
záložky každého typu zprávy, dialogy, nabídky, bubliny) × 5 šířek (360 / 375
/ 390 / 414 na výšku, 844 × 390 na šířku). Hledá posun celé stránky, přesah,
oříznutý text, nedosažitelné a zakryté prvky, velké pevné prvky, dialog mimo
displej, písmo < 16 px, prvky < 40 px a nalepené prvky. Navíc ukotvení
Č. + Název při posunu tabulky, vyplnění buňky klepnutím (hodnota v
`getData()`) a na PC 1366 / 1920, že se mobilní pravidla neuplatní
a zaškrtávátka mají nativní vzhled. Obsah v rámečku s vlastním posunem
(tabulka, A4) je povolený, jen se vypíše.

- `REZIM=soupis` = snímky 375 px + JSON do `testy/_beh/mobil`,
  `REZIM=pc` = snímky celé stránky 1366 / 1920, **`REZIM=pcstyly`** = otisk
  spočítaných stylů a polohy každého prvku ve všech stavech na PC.
- **PC se porovnává přes `REZIM=pcstyly`, snímky jsou jen doplněk.** Snímky
  celé stránky se mezi verzemi liší o pár pixelů i bez jediné změny stylu:
  Chrome vykreslí text o 1 px jinak podle velikosti souboru (ověřeno —
  samotný komentář `/*kkk…*/` o 1 000 znacích dal v postranním archivu
  přesně tentýž rozdíl 643 px jako mobilní blok).
- Výsledek: **před 1846 problémů v 70 stavech, po 0**. PC: otisky stylů a polohy shodné ve všech
  stavech (liší se jen prvky zachycené uprostřed animace — hláška, přechod). PDF všech čtyř typů vygenerované na telefonu (375 px, na šířku)
  i na PC je bajtově shodné s verzí před úpravou.
- **Co emulace neověří** (zkusit na skutečném telefonu): přiblížení iOS při
  klepnutí do pole, `100dvh` s vysunutou klávesnicí, nativní výběr
  v rozbalovátku, vzhled vlastního zaškrtávátka v Safari, dlouhý stisk prstem
  (kontextové menu), PDF z html2canvas na slabém telefonu, výřez displeje.

## Nová verze se jen nabídne, po načtení stránky zpět, kde byl uživatel (v9.126)

Hlášení uživatele: „program sám skočí na úvod, když jsem chvíli neaktivní."
**Příčiny byly dvě:**

1. **Automatické obnovení po nové verzi.** `sw.js` při instalaci volá
   `skipWaiting()` a při aktivaci `clients.claim()`, takže nový worker hned
   převezme otevřenou stránku a ta dostane `controllerchange`. Na něj
   stránka volala **`location.reload()`** — výjimkou byla jen rozepsaná
   zpráva (`__formDirty`), dokument z Tvorby dokumentace, plán ani
   nastavení výjimku neměly. Prohlížeč přitom aktualizaci hledá sám, typicky
   po návratu k oknu — proto to vypadalo jako „po chvíli nečinnosti".
2. **Uspaná karta.** Chrome (šetřič paměti) i telefon kartu na pozadí
   zahodí a po návratu ji načtou znovu.

Po každém načtení program začínal na úvodu (`init()` nikam jinam nevedl).

**Kompromis (pokyn uživatele 2026-10-19, po vyzkoušení pruhu):** nová verze
se **načte sama, jen když technik nic nedělá** (`novaVerzeMuzeSama()`):
obrazovka je v `NOVA_VERZE_KLIDNE` (úvod s archivem, nastavení, novinky,
výběr podtypu, dlaždice a seznam dokumentů, plán) — tedy **není otevřená
zpráva, dokument ani rozvaděč v editoru** — není otevřený dialog
(`.modal-overlay.open`) ani kontextové menu, neběží hromadný tisk, **a navíc**
je okno schované, nebo technik nepíše do pole a 1,5 s se ničeho nedotkl
(`pointerdown`/`keydown`/`wheel`/`touchstart`). Jinak jen pruh „Načíst".
Čekající verze (`__novaVerzeCeka`) se zkouší při `controllerchange`, při
schování okna a každé 2 s — takže **po zavření zprávy a návratu na úvod se
načte sama**. Před načtením se do `sessionStorage` zapíše
`revize_el_aktualizovano` a po startu ukáže **jedna hláška „Program se
aktualizoval na novou verzi."** (`novaVerzeHlaska()` na konci `init()`).
Otevřený dialog se nezahodí ani při schovaném okně (mohl by v něm být
rozepsaný odběratel).

**Při té příležitosti opraveno:** `saveToArchiv()` mazal koncept, ale
nerušil **čekající zápis konceptu** (`autoSaveTimer`, 1,5 s po psaní) —
psaní těsně před uložením tak koncept za chvíli zapsalo znovu a příští start
nabízel „Našla se neuložená rozepsaná zpráva", i když byla uložená.

**Oprava (blok „NOVÁ VERZE A NÁVRAT NA OBRAZOVKU" před registrací workeru):**

- **Na `controllerchange` se stránka sama neobnoví, pokud technik pracuje** (viz kompromis výš) — ukáže se nenápadný pruh
  dole **„Je k dispozici nová verze programu. [Načíst]"** (`#nova-verze`,
  `novaVerzePruh()`), obnoví se až po kliknutí (`novaVerzeNacist()`: dopíše
  koncept zprávy i dokument, zapíše polohu, pak `reload`). **První návštěva
  (stránku ještě žádný worker neřídil) pruh neukáže** — převzetí čerstvě
  nainstalovaným workerem není nová verze (`swMelKontrolu`). `sw.js` se
  neměnil (skipWaiting/claim zůstávají, jen stránka se už sama neobnoví).
- **Poloha se pamatuje v `sessionStorage` `revize_el_obnova`** (`obnovaStav`:
  obrazovka, u zprávy `uid` + záložka, u tvorby dokumentace typ a otevřený
  dokument, posun stránky). Zapisuje se při `pagehide` a skrytí okna
  (`visibilitychange`) — tím se chytí obnovení, nová verze i uspaná karta.
  **sessionStorage patří jednomu oknu** — v novém okně se nic neobnovuje.
- **`obnovaObrazovky()` na konci `init()`**: zpráva z archivu (`otevritZpravu`
  → formulář, záložka přes `formArchivObnovitTab`, dokončená zůstane jen pro
  čtení), náhled PDF zprávy → formulář, dokument (`dokOtevrit`; neuložený
  nový → jeho seznam), seznam a dlaždice dokumentů, plán (i z náhledu
  plánu), nastavení, novinky, výběr podtypu. Ostatní náhledy PDF → úvod.
- **Rozepsané se neztratí:** koncept zprávy se ukládá 1,5 s po psaní —
  **`autoSaveHned()`** ho při odchodu dopíše hned. Byla-li zpráva otevřená
  v témže okně, vrátí se z konceptu **bez dotazu** (`tichaObnova` v
  `init()`) a zůstane „neuloženo"; v novém okně se na koncept ptá jako dřív.
  Dokument tvorby dokumentace dopisuje při odchodu jen svůj koncept (`dokKonceptHned`, od 2026-12-07).

Test: `testy/test-obnova.js` (21 kontrol — zpráva i záložka, psaní těsně
před obnovením, pruh místo obnovení a „Načíst", dokončená zpráva, plán,
nastavení s posunem, protokol, seznam dokumentů, rozvaděč s čerstvě
vloženými přístroji — jen když program má `DOK_TYPY.rozv`, jinak se
tytéž kontroly dělají s protokolem vnějších vlivů —, náhled PDF dokumentu; samočinné načtení: na úvodu ano,
s otevřeným rozvaděčem / zprávou jen pruh i po schování okna, po zavření
ano s hláškou, dialog a kurzor v poli ho odloží, rozepsaný text zůstane;
nové okno, první návštěva).

## Zpráva od kolegy: technik a přístroje zůstanou jeho (v9.126)

Pokyn uživatele: „historicky má jít vidět, že zprávu dělal někdo jiný."
**Zjištění (ověřeno v kódu):** `nacistData()` při KAŽDÉM otevření volal
`propsatTechnika()` a `propsatPristroje()` („Vždy přepsat pole revizního
technika z vlastního profilu") — zpráva od kolegy po otevření ukazovala mě
jako technika a moje přístroje, a po uložení to tak i zapsala. `getData()`
navíc doplňoval prázdná pole technika z profilu (`|| t.ico`), takže kolegovo
prázdné IČO dostalo moje. PDF bralo razítko a podpis vždy z profilu.

- **Otevření existující zprávy** (archiv, soubor, balík, postranní archiv,
  koncept, hromadný tisk — všechno jde přes `nacistData()`) **technika
  (`f_rt_*`) ani přístroje nepřepisuje** — ukáže, co je ve zprávě.
- **Z profilu se vyplní jen moje NOVÁ zpráva:** `novaZprava()`,
  „🔗 Navázat" a „⧉ Kopírovat" (`technikAPristrojeZProfilu()` hned po
  `nacistData()`).
- **Výjimka pro staré vlastní zprávy:** zpráva bez jména I ev. čísla
  osvědčení technika (`bezTechnika` v `nacistData`) dostane technika
  i přístroje z profilu jako dřív. Takové zprávy existovat můžou —
  `getData()` ukládal `gv('f_rt_jmeno') || t.jmeno`, tedy prázdno, když byl
  prázdný i profil (a zprávy ze starších verzí / cizí soubory klíče nemají).
- **`getData()` doplní z profilu jen úplně prázdného technika**
  (`rtPrazdny` = prázdné jméno i osvědčení) — jinak by do zprávy kolegy
  dopsal moje IČO, oprávnění nebo adresu.
- **Štítek `#rt-badge`** ukazuje technika ZE ZPRÁVY (z polí formuláře,
  překresluje se při psaní — `rtBadgeVykreslit()`); liší-li se od profilu
  (`technikZpravyJeMuj`: shoda ev. č. osvědčení, nebo jména — nové
  osvědčení po obnově má jiné číslo), pod ním jeden nenápadný řádek
  „Zprávu zpracoval jiný technik než je ve vašem profilu."
- **„↻ Vyplnit z mého profilu"** ve štítku technika a u přístrojů
  (`technikZProfilu`, `pristrojeZProfilu` — nové osvědčení, nová
  kalibrace). Jsou v `.tab-panel`, takže je u dokončené zprávy CSS schová;
  funkce to navíc hlídají přes `__formReadOnly`. Tlačítko u přístrojů jde
  s kartou i do okna přístrojů u spotřebičů.
- **Razítko a podpis jen u vlastní zprávy** (`technikZpravyJeMuj(D)`) —
  hlavní PDF, seznam i protokol jednoho spotřebiče. Panel tisku u cizí
  zprávy razítko/podpis nenabídne a řekne „(zprávu zpracoval jiný technik
  — vaše se nevloží)".
- **Tisk existující zprávy bere technika ze zprávy:** `technikProTisk(D)` =
  jméno, osvědčení, IČO, oprávnění ze zprávy; telefon, e-mail, DIČ, firma,
  město, razítko a podpis z profilu **jen u vlastní zprávy** (cizí je nemá
  a vymýšlet se nesmí). Používá ho schéma rozváděčů (`schemaHlavicka`),
  hlavička, podpis i protokol jednoho spotřebiče (`spotrHlavickaHtml`,
  `spotrPodpisHtml`, `spotrJedenHtml`, kolonka „Dodavatel" tím u cizí
  zprávy zůstane prázdná, je-li prázdné IČO). Měřicí list a tisk měření
  braly `D.rt_jmeno` už dřív. **E-mail s přílohou** (podpis odesílatele)
  zůstává z profilu — posílám ho já.
- **Data se pouhým otevřením nemění** a zpráva od kolegy po otevření
  a uložení má `rt_*` i `pristroje` přesně jako v souboru; profil se nemění.
- Štítek 📥 a body 4–7 návrhu „Převzaté zprávy od kolegů" se NEDĚLALY.

Test: `testy/test-technik-zpravy.js` (25 kontrol, vymyšlení technici —
soubor, balík, archiv, postranní archiv, nová / Navázat / Kopírovat, stará
zpráva bez technika, tlačítka a dokončená zpráva, razítko u cizí ne
a u vlastní ano, spotřebiče seznam i jeden protokol, data a profil beze
změny). Na kódu před úpravou spadne. Karta v Novinkách se nedělala.

**Záměrně změněné chování:** `test-jeden-spotrebic.js` měnil IČO jen
v profilu a čekal ho v už založené zprávě (kolonka „Dodavatel"). Teď si
zpráva drží svého technika, takže test změnu přenese tlačítkem
„Vyplnit z mého profilu" (`technikZProfilu()`) — upraveno ve stejném commitu.

## Zs mez — vyhodnocení impedance poruchové smyčky (blok `zsLim…`)

Zadání uživatele 2026-10-15: program dosud mez Zs nikde
nepočítal a vadu C1 „Impedance poruchové smyčky Zsm přesahuje (2/3) × U0/Ia"
technik přidával ručně z katalogu.

- **Mez:** Zs,lim = 2/3 × U0 / Ia, U0 = 230 V, **Ia = 5 / 10 / 20 × In pro
  jistič B / C / D**. Charakteristika z `m.ch` tolerantně („b", „char. B",
  „B16", „B/A" u RCBO — bere se část před lomítkem), In z `m.a` („16",
  „16 A", „3x16A", desetinná čárka); když `m.a` chybí a Ch. je „B16", vezme
  se In odtud.
- **Hlavička chrániče bez lomítka** („A", „AC", „B", „F") je TYP CHRÁNIČE,
  ne charakteristika — nevyhodnocuje se (jinak by RCD typu B vypadal jako
  jistič B). RCBO („B/A") se vyhodnotí. Podřádky chrániče nikdy.
- **Pojistky (gG/gL/aM) a cokoli nečitelného se NEVYHODNOCUJE** — buňka
  zůstane neutrální, žádná chyba. Tabulku Ia pro pojistky dodá uživatel
  **ověřenou**; místo je připravené (`ZS_LIM_POJISTKY`, větev `p.pojistka`
  v `zsLimVypocet`). **Nevymýšlet ani nepřebírat z internetu.**
- **Jen síť TN** (text zaškrtnuté napěťové soustavy obsahuje „TN"). TT, IT nic.
- **Jen formulář, PDF se nemění.** Buňka Zsm: šedá nápověda „≤ 1,92 Ω",
  zelená (vyhovuje) / červená (nevyhovuje) / **oranžová** (nevyhovuje jistič,
  ale v řádku je vyplněné IΔn — „posuďte"), bublina s výpočtem krok za krokem
  a normou (bere se z položky C1 katalogu `TYPICKE_ZAVADY`).
- Naměřená hodnota „1,1" = „1.1"; „<X" vyhovuje jen když X ≤ mez, „>X"
  nevyhovuje jen když X ≥ mez, jinak (a u textu) bez barvy.
- **Porovnává se s PŘESNOU mezí, ukazuje se zaokrouhlená DOLŮ na setiny**
  (pokyn uživatele 2026-10-15: C16 = 0,9583 → „≤ 0,95 Ω", B16 → 1,91,
  D10 → 0,76) — co podle nápovědy vyhovuje, vyhoví i přesně. Bublina ukáže
  obojí: „Zs,lim = 2/3 × 230 / 160 = 0,9583 Ω (≤ 0,95 Ω)". Vada C1 píše
  zaokrouhlenou mez (`zsLimMezText`).
- **Bublina jde otevřít i na dotyku** (`title` tam nefunguje): ikonka **ⓘ**
  v rohu vyhodnocené buňky — **jen na dotykovém zařízení (`pointer: coarse`)
  a v zobrazení Mobil** (pokyn uživatele 2026-10-15; na PC ji CSS schová,
  bublina po najetí myší tam zůstává; ověřeno snímky 1366/1920 px, že se jinak
  nic nezměnilo) (klepnutí/klik otevře a zavře; `<span>`, ne
  `<button>` — u dokončené zprávy se tlačítka schovávají, výpočet se má dát
  přečíst) a na dotykovém zařízení / v zobrazení Mobil **klepnutí do buňky**
  Zsm (bublina se při psaní přepočítává, odchodem z buňky zmizí). Bublina
  `.zs-lim-bublina` leží v `<body>`, zavře ji klepnutí jinam a Esc. Klepnutí
  na ⓘ buňce nebere fokus (`pointerdown` s `preventDefault`) — na telefonu
  by jinak vyjela klávesnice.
- **Vada C1 se NIKDY nepřidá sama.** Při červeném obvodu se pod tabulkami
  měření i nad „+ Přidat závadu" ukáže odkaz **„Přidat vadu C1 (obvody: RH 2,
  RH 6)"**; klik přidá položku C1 z katalogu a do popisu dopíše rozváděč,
  číslo, název, naměřenou hodnotu a mez. Oranžové obvody se nepočítají.
  Odkaz zmizí, když už nějaká vada C1 všechny červené obvody jmenuje; nový
  červený obvod ho vrátí. Má ZPĚT. U dokončené zprávy je schovaný.
- **Žádná nová data v JSON** — počítá se za běhu, staré zprávy beze změny.
  Na buňce zůstávají jen pomocné `data-zs-ph` (původní nápověda) a třídy.
- **Přepočet:** vlastní posluchače `input`/`change` (buňky, napěťová
  soustava, závady) + `MutationObserver` na `#rozvadece-container`,
  `#napetova-checkboxy`, `#zavady-list` (nový / smazaný / zkopírovaný řádek,
  vložení z Excelu a `.xlsx`). Do zbytku programu sahají jen tři řádky:
  `zsLimNaplanovat()` v `autoSave()` (táhlo hodnoty nevolá události)
  a v `renumberRows()` (ZPĚT vložení vrací hodnoty bez událostí),
  `zsLimPrepocet()` na konci `nacistData()`.

Test: `testy/test-zs-mez.js` (72 kontrol, včetně telefonu 390 px s dotykem
a zobrazením Mobil — klepnutí se tam dělá `touchscreen.tap` na souřadnice,
`locator.tap()` se o posouvanou stránku zasekne). Karta v Novinkách se
nedělala (pokyn uživatele).

**Ověřeno, že se data nemění:** uložený JSON téže zprávy (vyplněné v UI
i otevřené z archivu a znovu uložené; zmrazený čas a náhoda) je ve verzi
před funkcí a po ní **bajtově shodný** (archiv i `getData()`, sha256).

## Normy – stav ověření citací (kontrola 2026-11-04 a 2026-11-05, v9.141)

Citace a hodnoty se kontrolovaly proti plnému znění norem, které má uživatel.
Podrobnosti po dávkách jsou v oddílech níž. **Do repozitáře jdou jen čísla
článků, hodnoty a citace — nikdy opsaný text norem.**

- **Ověřeno:** ČSN 33 2000-6 ed.2 (+Z1, Z2), 4-41 ed.3, 5-51 ed.3+Z1+Z2
  (+ TNI 33 2000-5-51), 5-52 ed.2, 5-54 ed.3, 4-443 ed.3, ČSN 33 1500
  (tab. 1 a 1a), 7-701 ed.2 a **ed.3** (06/2025, dávka 4), ČSN EN 61140 ed.3;
  **ČSN 33 1600 ed.2 + Z1 + Z2 (+ Z2/Opr. 2)** (dávka 4); ČSN 34 1390; ČSN 33 2130 ed.4
  (přílohy A, B, čl. 8.1.3, 8.7.3); ČSN EN 60204-1 ed.3; ČSN EN IEC 62305-3
  ed.3, -2 ed.3, ČSN EN 62305-1 ed.2, -4 ed.2; ČSN EN IEC 61439-1 ed.3
  a 61439-2 ed.3; **ČSN EN IEC 61439-3 ed.2** (08/2025, EN IEC 61439-3:2024;
  ed.1 z 10/2012 platí souběžně do 30. 11. 2027 — kap. 1, 5.4 + tab. 101, 6.1 h,
  6.3, 7.1.2, 8.2.1, 8.2.2, 8.5.3, 8.8, 11.9, příl. CC; dávka 4); ČSN EN 50110-1 ed.4.
- **Dál čeká na ověření** (štítek „čeká na ověření v ČSN" / `overit` zůstává):
  - **dvě citace přílohy E ČSN EN 62305-3 ed.2** (čl. E.5.6.2.2 a E.7 —
    ed.2 uživatel nemá, ověřeno jen přes obsah ed.3) a číslo kap. 8 v ed.2.
  - Štítek `rozvCeka` v programu zůstává jen u údajů, které rešerše uváděla
    z paměti a které dávky nepotvrdily: rozměry DBO, u PSC umístění, vnější
    provedení, F / D / W, EMC, znečištění a kategorie přepětí.
- **Zásada: uložené zprávy a rozvaděče se nepřepisují.** Opravy mění katalog,
  popisky, výchozí hodnoty pro NOVÉ zprávy a texty skládané za běhu. Vady
  zapsané ve zprávě, starší klíče (`stupen: 'A'|'B'|'C'`, `okoli55: true`,
  starší volby LPS) se otevřou a uloží bajtově stejně; jinak se jen
  zobrazí v nové podobě. Citace skládané za běhu (tabulka zkoušek a–i,
  patičky měření) se v PDF starých zpráv změní — to je záměr a `porovnani2.js`
  je vypíše (`OPRAVY_TEXTU`).

## Normy – opravy citací, dávka 1: revize (2026-11-04)

Uživatel nechal citace zkontrolovat proti plnému znění ČSN 33 2000-6 ed.2
(+Z1, Z2), 4-41 ed.3, 5-51 ed.3+Z1+Z2, 5-52 ed.2, 5-54 ed.3, 33 1500,
7-701 ed.2, ČSN EN 61140 ed.3 a 4-443 ed.3. **Opravují se jen nahlášená
místa; data (uložené zprávy, vady ve zprávách) se nemění** — mění se katalog,
popisky a texty skládané za běhu.

- **Tabulka zkoušek a–i** (formulář i `zkCsn` v PDF): d) `ČSN 33 2000-6 ed.2`
  (ed.3 neexistuje), g) `čl. 6.4.3.6`, ch) `čl. 6.4.3.10`. Mění se i PDF
  starých zpráv (citace se skládá za běhu) — záměr. `porovnani2.js` má
  seznam `OPRAVY_TEXTU` a záměrně změněné řetězce vypíše.
- **Katalog `TYPICKE_ZAVADY`:** Zs → `411.4.4; 6 ed.2 D.6.4.3.7.3` (bublina
  meze Zs ji bere z katalogu), čas RCD → `6 ed.2, příloha NA` (popis s typem S),
  N+PE → `5-54 543.4.3; 4-41 411.4.5`, koupelna rozdělena na dvě vady
  (`701.415.1`, `701.512.4`; od dávky 4 s oběma vydáními — viz níž),
  chybějící dokumentace skutečného provedení **C1** (Z2 příloha E), přepážky
  `5-52 ed.2, 527.2`, SPD `4-443 ed.3, 443.4` / `443.4, 443.5`, tlačítko TEST
  `návod výrobce; 6.4.3.10`.
- **Lhůty v dialogu „Výpočet termínu"** (ČSN 33 1500 tab. 1 a 1a):
  staveniště 0,5 roku = **+6 měsíců** (`revizeTerminZ`, čl. 3.9 se nepoužije,
  31. 8. → 28. 2.), pojízdné a převozné 1 rok, přejmenované shromažďovací
  prostory a zděné budovy, skupiny „Podle prostředí (tab. 1a)" a „Hořlavé
  stavby", poznámka „Platí nejkratší ze lhůt (čl. 3.8)". Celé roky se počítají
  **jako dřív** (datum + N let, na konec roku program nezaokrouhluje).
  Průmysl 4 roky a stroje 2 roky zůstaly — ověří se s NV 190/2022.
- **Protokol vnějších vlivů:** kde citoval jen „ČSN 33 2000-5-51 ed.3",
  je `ČSN 33 2000-5-51 ed.3+Z1+Z2 a TNI 33 2000-5-51` (národní přílohy jsou
  od 07/2022 v TNI) — dlaždice, popis, titul PDF, věta u skupin, výchozí
  podklady a upozornění katalogu.

Test: `testy/test-normy.js` (34 kontrol — formulář i PDF, katalog, bublina Zs,
lhůty, starší zpráva bajtově proti předchozí verzi). **Upraveno:**
`test-dokumentace.js` (dlaždice a věta s TNI).

## Normy – ČSN 33 2000-7-701 ed. 3 a ČSN 33 1600 ed. 2 + Z1 + Z2, dávka 4 (2026-11-05)

Plné znění dodal uživatel: **ČSN 33 2000-7-701 ed. 3** (06/2025; ed. 2 ze 09/2007
platí souběžně do 6. 12. 2027) a **ČSN 33 1600 ed. 2** se Z1 (04/2021), Z2 (09/2021)
a Z2/Opr. 2 (02/2022). Data se nemění — jen katalog, seznam norem a předvyplňovaný
text nových protokolů.

- **Seznam norem:** `csn2000701` (ed.3) `od 07/2025`; nová `csn2000701e2` (ed.2,
  souběžně do 6. 12. 2027, nezaškrtnutá) pro instalace zřízené podle ed.2.
  Předvolby `dum` / `byt` beze změny. Do PDF jdou názvy norem, takže se PDF nemění.
- **Katalog:** RCD 30 mA → `ČSN 33 2000-7-701 ed.2, čl. 701.415.1; ed.3, čl.
  701.415.101` (ed.3 platí i pro obvody procházející zónou 1 nebo 2); zásuvka
  v zóně → popis „(v zóně 0 žádná, v zónách 1 a 2 jen obvody SELV nebo PELV)",
  `ed.2, čl. 701.512.4; ed.3, čl. 701.512.2.4.101` (701.512.4 v ed.3 není).
- **Protokol vnějších vlivů** (`DOK_VV_ZONY_701`): „obrázek 701 A-f" (v žádném
  vydání není) → „čl. 701.30 (ed.2: obrázky 701.1 a 701.2; ed.3: čl. 701.30.102
  až 701.30.104, obrázky 1 až 11)". Určení AD4 / AD2 je zpracovatele, beze změny.
  Uložené protokoly mají text uložený a nemění se (test).
- **ČSN 33 1600 ed.2 + Z1 + Z2** — ověřeno bez změny kódu: skupiny A–E (kap. 4),
  tab. 1 podle Z2, pozn. 6 k tab. 1 (prodlužovací a odpojitelné přívody s ochranným
  vodičem → lhůty třídy I) a vysvětlivky ve vzoru protokolu. Volba lhůt 6/12/24
  měsíců je ze vzoru technika a schválil ji uživatel.

Test: `testy/test-normy.js` (38 kontrol — seznam norem, obě vady, zóny, starý
protokol se „701 A-f" a stará zpráva s `csn2000701` bajtově beze změny).
**Upraveno:** `test-dokumentace.js` (text zón vzoru koupelny).

## Normy – ČSN 34 1390, dávka 2 (2026-11-04)

Citace u starších hromosvodů se kontrolovaly proti plnému znění ČSN 34 1390.
Čísla článků v `TYPICKE_ZAVADY_LPS_1390`, `LPS_PROHLIDKA_1390`, nápovědách
měření, patičce měření v PDF a vzorových popisech teď odpovídají obsahu
(16–19 jímače, 32 počet svodů, 35 vzdálenost od krytiny, 38 b) úhelník do asi
1,7 m, 41–45 spoje a zkušební svorka asi 2 m, 51 uzemnění, 53 zemniče,
54 koroze, 55 b) **20 Ω na svod**, 55 c) skupina **< 15 Ω**, 61–66 pospojování,
201 revize). Vada „zemní odpor svodu > 20 Ω" má kód z konstanty
`LPS1390_ZEMNI_KOD` (C2 — norma říká „nemá být"). Mez přechodového odporu
0,2 Ω ČSN 34 1390 neuvádí — cituje se „podle ČSN EN 62305-3". **Naměřené
zemní odpory program nebarví** (nic se nevyhodnocuje). Uložené zprávy
a vady v nich se nemění.

Test: `testy/test-normy-1390.js` (39 kontrol).

## Normy – ČSN EN 60204-1 ed. 3, dávka 2 (2026-11-04)

Katalog vad strojů: nouzové zastavení `čl. 9.2.3.4.2, 10.7` (9.2.5.4 bylo
číslování ed. 2), výstražné značení `čl. 16.2`, přívodní kabel `kap. 12
(vodiče a kabely), čl. 13.5`; měření poklesu napětí `(12.5)` (úbytek ≤ 5 % Un).
Výchozí sada měření se mění jen pro nové zprávy a pro technika bez vlastní
uložené sady. Test: `testy/test-normy-60204.js` (6 kontrol).

## Normy – revize LPS podle ČSN EN 62305 (2026-11-04)

Kontrola proti plnému znění ČSN EN IEC 62305-3 ed. 3, -2 ed. 3, 62305-1 ed. 2
a 62305-4 ed. 2. **62305-3 ed. 2 uživatel nemá** — citace ed. 2 se ověřovaly
přes obsah ed. 3 (stejná struktura kap. 5 a 6). Co se ověřit nedalo, má
v katalogu `overit` („ověřit v ed. 2", u kap. 8 „ověřit číslo v ed. 2") —
**ukazuje se jen v nabídce typických vad** (`· [ověřit v ed. 2]`, ne u volby
ed. 3), do vady ani PDF nejde.

- **Katalog `TYPICKE_ZAVADY_LPS`:** zemní odpor > 10 Ω je **doporučená**
  hodnota, kód z konstanty `LPS_ZEMNI_KOD` (C2); SPD T1 `62305-3 6.2;
  62305-4 kap. 7`; koroze `E.5.6.2.2, E.7`; zkušební svorky `5.3.6`;
  vada „do 1,8 m" nahrazena vadou dotykového napětí (do 3 m, `kap. 8`) a C3
  „Doporučujeme mechanickou ochranu svodu v dosahu osob" bez článku; přechod
  materiálů a antikoroze `E.5.6.2.2` (+ 5-54 542.2.5); výpočet rizika
  `ČSN EN IEC 62305-2 ed.3`; SPD T2 `62305-4 kap. 7`.
- **Prohlídka:** délka zemničů `5.4.2.2, E.5.4.2.2`, uzemnění `62305-4 5.2`,
  impedance pospojování `62305-4 5.3`, SPD do zón `62305-4 kap. 7`.
- **Nápovědy a patička PDF:** odpor uzemnění „doporučuje se nižší než 10 Ω,
  je-li to možné (5.4.1), nejúčinnější je pospojování"; 0,2 Ω „doporučení
  z praxe, u výztuže ŽB požadavek normy (5.3.5)".

**Volba „ed. 3" (`62305e3`) cituje s čísly článků** (dřív se vypouštěla):
`citaceNormy` převádí díl 3 přes ověřenou mapu `CITACE_ED3_CL` / `CITACE_ED3_TAB`
(5.3.3 tab. 4 → tab. 5, 6.2.2 tab. 8, 9 → tab. 9, 10, kap. 8 → 8.1, příloha
E → D); co v mapě není, vypíše se bez čísel jako dřív. Díly 1 a 2 → `ČSN EN
IEC 62305-N ed.3`, **díl 4 zůstává `ČSN EN 62305-4 ed.2` s čísly** (EN IEC
62305-4:2025 v ČR zatím zavedena není). 1. vydání beze změny (bez čísel).
Popisky výběru normy uvádějí dobu platnosti, výchozí volba ed. 2 se nemění.

Test: `testy/test-normy-lps.js` (32 kontrol).

## Normy – konfigurátor rozvaděčů podle ČSN EN IEC 61439-1/-2 ed. 3, dávka 3 (2026-11-04)

Údaje se štítkem „čeká na ověření v ČSN", které jsou teď ověřené v plném znění
61439-1 ed. 3 a 61439-2 ed. 3, štítek ztratily a mají citaci. Ponechaly ho
údaje dílu 3 (DBO) — ty ověřila až dávka 4 (oddíl níž): RDF DBO, meze, umístění
a znečištění štítek ztratily, rozměry DBO ho mají dál; u PSC vnější provedení,
připojení F / D / W, EMC, znečištění a kategorie přepětí (`pscTechHtml`).

- **Kusové ověření:** 11.4 bez štítku, nepovinná pole `ko.pe.i` (A) a `ko.pe.r`
  (Ω) — zkouška podle 10.5.2, jen porovnání ≥ 10 A, ≤ 0,1 Ω (`rozvPeStav`);
  odvozená poznámka „prohlídkou; šroubové spoje – namátková kontrola utažení".
  11.5 „Vestavění vestavných součástí". 11.9 A: **`ko.ui`** (Ui rozvaděče,
  odvozené 400 V / 1f 250 V) → **zkušební napětí z tab. 8** (`ROZV_TAB8`,
  `rozvTab8`; odvozené, ukládá se prázdné; při psaní Ui se přepočítá, jen když
  ho technik nepřepsal). Citace 11.9 u doby, vybavovacího proudu a metody B.
- **Štítek:** Un a fn jsou na štítku vždy (čl. 6.1 e, f — i bez rozšířené
  části); IP a IK v technických údajích mají poznámku „na štítku nepovinné
  (čl. 6.1)". Značka třídy II podle čl. 8.4.4 a) — výchozí podle třídy ochrany
  (`rozvTridaIIZnak`, zaškrtávátko s `data-odv`, ukládá se jen odchylka);
  třída II s krytím horším než IP2XC → upozornění (`rozvIp2xc`, čl. 8.4.4 c).
  RoHS a kvalifikace (NV 194/2022) bez štítku.
- **Oteplení:** podmínky s citací 10.10.4.1 (35 °C — 7.1.1, 80 % In — e),
  125 % vodiče — f, ruční potvrzení `otepleni.vodice125`, výsledek neblokuje).
  Místo „přístroje pro 55 °C" pole **`otepleni.tmax`** (nejnižší maximální
  provozní teplota vzduchu přístrojů) a `otepleni.okoli` (výchozí 35 °C):
  dovolené oteplení = tmax − okolí (10.10.4.2.1). Starší `okoli55: true` =
  55 °C potvrzeno (data se nepřepisují); bez hodnoty výchozí 55 °C „ověřte
  u výrobce" a výsledek zůstává neúplný jako dřív. Nové klíče se ukládají jen
  vyplněné. PSC: činitel předpokládaného zatížení (tab. 101, čl. 5.4 dílu 2),
  motorové vývody (typ obvodu motor, MS) 0,8 / nad 100 kW 1,0 a do počtu
  hlavních obvodů se nepočítají.
- **Příloha D:** úplná tab. D.1 (`PSC_OV_D1`, 12 skupin, 24 řádků se způsoby
  Z / S / H); dřívější klíče (`ko11_x`, `otepleni`, `zkrat`) zůstaly.

**Drobnosti (commit „drobnosti"):** `ČSN EN 50110-1 ed. 4 — Obsluha a práce
na elektrických instalacích` (od 08/2025; ed. 3 zrušena 29. 5. 2026) v seznamu
norem a v textu převzetí zprávy o kontrole stroje (uložené zprávy beze změny);
příklad normy v editoru „ČSN EN 50549-1" (vydání 2 v ČR není).

Test: `testy/test-normy-61439.js` (19 kontrol). **Upraveno:**
`test-rozvadec-dokumenty.js` (11.5, odvozené zkušební napětí, štítky jen
u dílu 3), `test-rozvadec-faze-otepleni.js` (podmínky s citací, pole teploty).

**Při přenosu do ostrého programu (v9.140) opraveno:** návštěva záložky
Dokumenty a uložení zapisovaly uloženému rozvaděči prázdné nové klíče
`ko.ui`, `ko.pe` a u PSC prázdné řádky tab. D.1 (`ov.z.*`, `ov.p.*`)
a starší `stitek.tridaII: false` přepisovaly pravidlem `data-odv` na `''`.
`DOK_TYPY.rozv.cist` je teď ukládá jen vyplněné a uloženou hodnotu
`tridaII` nechá, dokud technik zaškrtnutí nezmění. Jediný rozdíl proti
v9.139 zůstává u rozvaděče, jehož Dokumenty nikdo neotevřel: klíč `tridaII`
zapsaný poprvé je `''` (odvozená hodnota) místo dřívějšího `false` — význam
stejný. Hlídá `test-rozvadec-stara-data.js` (rozvaděč uložený v9.139 se
`stupen: 'B'`, `okoli55: true`, PSC hala, zpráva LPS se staršími citacemi).

## Normy – rozvaděč DBO podle ČSN EN IEC 61439-3 ed. 2, dávka 4 (2026-11-05)

Ověřeno v plném znění ČSN EN IEC 61439-3 ed. 2 (08/2025; ed. 1 platí souběžně
do 30. 11. 2027). **Jen upozornění na obrazovce** (`rozvDboUpoz`, box
`#rz-dbo-upoz` v Technických údajích, překresluje se s řádkem „Chybí"), do PDF
nic jako požadavek normy — kromě štítku a metody 11.9 C. Data se nemění, nové
klíče (`otepleni.evRizeni`, `ko.metoda: 'C'`) jen když je technik nastaví.

- **Bez štítku „čeká na ověření":** RDF DBO 0,8 / 0,7 / 0,6 / 0,5 (čl. 5.4, tab. 101
  — `ROT_RDF`, popisek a text v `rotRdf` s citací), hranice DBO (kap. 1),
  umístění vnitřní / venkovní (kap. 1, 8.2.1; u PSC štítek zůstává).
- **RDF a EV / FV** (tab. 101, poslední řádek): v režimu `tabulka` u DBO se vývody
  nabíjení EV (`rzsSk(x) === 'ev'`) a FV (`ROT_FV_RE` v názvu vývodu) nepočítají do n
  a násobí se 1; zaškrtávátko „Řízení zátěže EV/FV je v zařízení nebo v DBO"
  (`otepleni.evRizeni`, ukládá se jen zaškrtnuté) je počítá jako ostatní.
  Text RDF: „RDF 0,7 podle počtu vývodů (5); vývody nabíjení EV / FV (1) činitel 1
  — ČSN EN IEC 61439-3 ed. 2, tab. 101". **Mění se tím text RDF v oddílu
  a na stránce oteplení v PDF** u rozvaděčů s RDF podle tabulky.
- **Upozornění:** znečištění < 2 (čl. 7.1.2, placeholder „nejméně 2 …"), krytí
  pod IP2XC — kontroluje se `krytiOtevreno`, jinak zavřené (čl. 8.2.2, každý DBO;
  kontrola třídy II 61439-1 8.4.4 c zůstává), IK pod IK05 vnitřní / IK07
  venkovní (8.2.1, placeholder podle umístění), vstupní přístroj QF nebo NH
  (`rozvDboVstup`, 8.5.3), FV vývod → informace přílohy CC (InA ≥ In hlavního
  přístroje + In jističů FV).
- **Štítek (čl. 6.1 h):** krytí vyšší než IP2XC (`rozvIpNad2xc`) je i na základním
  štítku bez rozšířené části (tabulka i jednoduché rozvržení) — **mění PDF štítku**
  takových rozvaděčů.
- **Kusové ověření:** nápovědy 11.7 (čl. 8.8) a 11.10 (čl. 6.3) jen ve formuláři
  (`napDbo`); 11.9 třetí volba **C – nevyžaduje se** (`ROZV_KO_METODA_C`, jen DBO),
  v PDF věta „Zkouška se nevyžaduje: …".

Test: `test-rozvadec.js` (+13). **Upraveno:** `test-rozvadec-dokumenty.js`
(IP40 na základním štítku, metody A/B/C, štítky jen u rozměrů),
`test-rozvadec-faze-otepleni.js` (štítek jen u 55 °C), `test-rozvadec-psc.js`
(porovnání Dokumentů DBO bez doplňků dávky 4).

## Tvorba dokumentace — Protokol o určení vnějších vlivů (blok `TVORBA DOKUMENTACE`)

Zadání uživatele 2026-10-16: čtvrtá karta na úvodu
**„Tvorba dokumentace"** (na PC v řádku s Elektro, LPS a Plánem revizí,
na telefonu pod nimi) → **dlaždice typů dokumentů** `#screen-dokumentace`
(vzhled karet z úvodu: název, krátký popis `dlazdice`, počet uložených;
vlevo nahoře „← Úvod") →
klik na dlaždici → **seznam dokumentů toho typu** `#screen-dok-seznam`
(cesta zpět „← Tvorba dokumentace").

**Seznam má jednu hlavní akci** (pokyn uživatele 2026-10-16 — skutečný
uživatel nenašel, kde se protokol zakládá, a klikal na vzory): nahoře velké
plné zelené tlačítko **„＋ Vytvořit nový protokol"** (`.dok-hlavni-akce`,
text z `DOK_TYPY[typ].vytvorit`, na telefonu přes celou šířku), pod ním
číslo, které dokument dostane. Pod tím seznam — **klik kamkoli na řádek
dokument otevře** (`data-action` je na celém `.dok-polozka`; tlačítka
📄 PDF / ⧉ Kopie / 🗑 Smazat mají vlastní akci). Prázdný seznam: „Zatím tu nic
není. Začněte tlačítkem Vytvořit nový protokol." a hledání se schová.
Upozornění na katalog je jeden nenápadný řádek s odkazem „zobrazit katalog
kódů". **Vzory jsou úplně dole ve sbalené části „⚙ Správa vzorů"**
(`<details id="dok-vzory-karta">`, výchozí zavřená) — vybírají se v protokolu,
tady se jen upravují.
První typ: **Protokol o určení vnějších vlivů** dle ČSN 33 2000-5-51 ed.3.
Další typy přibudou — **nový typ = nový záznam v `DOK_TYPY`** (`nazev`,
`dlazdice`, `tvary`, `prefix`, `vzory`, `novy()`, `form(d)`, `cist(koren)`,
`pdf(d)` → bloky); dlaždice se z něj kreslí sama, prázdné „připravuje se"
dlaždice se nedělají.

**ZÁSADA Č. 1: ÚPLNĚ ODDĚLENO OD REVIZÍ.**
- **Vlastní úložiště** `DOK` — localStorage `revize_el_dok`, v IndexedDB klíče
  `dok_dokumenty`, `dok_vzory`, `dok_vzorySkryte`, `dok_osoby`, `dok_zapsano`
  (a pro rozvaděče `dok_rozvKnihovna`, `dok_rozvOblibene`, `dok_rozvObjekty`).
  **NENÍ ve STORE ani ve STORE_KEYS** — saveStore/loadStore na něj nesahají,
  takže revize se s dokumenty nemůžou smíchat. Pravidlo „čtyři místa"
  pro klíče STORE se tu neuplatní; místo něj platí: nový klíč = `DOK_IDB`.
- Vlastní seznam, číslování **`POUVV-0001`…** (`dokDalsiCislo`, max + 1,
  jde přepsat, ⟳ přidělí volné, duplicitu stavový řádek ohlásí), vlastní
  texty, vlastní PDF. V archivu, naposledy otevřených, plánu, katalogu vad,
  hledání ani filtrech archivu se dokumenty **neobjeví** (nic z toho DOK nečte).
- **Záloha:** `buildZalohaBlob()` nese samostatnou část
  **`dokumentace`** (`_format: 'revize-el-dokumentace'`), `obnovZeZalohy()`
  ji vrátí (a v potvrzení ukáže počet); starší záloha bez ní dokumenty
  nechá být. Uložení dokumentu naplánuje automatickou zálohu.
- **Víc oken:** kanál `revize-el-dok`; uložení je „načti – uprav – zapiš"
  (`dokUlozitOtevreny`), jiné okno si seznam / neupravený formulář překreslí.
- Akce tlačítek: `data-action="td…"` → `TD_AKCE` (vlastní posluchač; hlavní
  přepínač akcí je nezná). Do `init()` vede jediný řádek `dokNacist()`.

**Protokol** (`#screen-dok-form`, obsah kreslí `DOK_TYPY.pouvv.form`):
hlavička (číslo, investor a zpracovatel s **ARES** přes `lookupIcoFromAres`,
autorizovaný projektant, stavba), **komise** (předseda přepínačem, osoby si
program pamatuje v `DOK.osoby` a nabízí je i s funkcí), vypracoval / místo /
datum, **A. Podklady** (tři normy, ↺ výchozí), **B. Popis** (tři pole
s nabídkou textů ze vzorů), **C. Rozhodnutí a zdůvodnění** (obecný text
+ **skupiny prostorů**: prostory — i vložení z Excelu / textu nebo Ctrl+V
(`dokRozborProstoru`), vzor, kódy a) b) c) po jedné třídě, souhrn, poznámka).
- **Ukládá se jen tlačítkem 💾 Uložit / Ctrl+S** (od 2026-12-07, oddíl
  „Tvorba dokumentace se ukládá jako revize" níž; dřív samo 800 ms po změně).
  **Nový prázdný dokument se do seznamu neuloží.**
- **Vzor** (`dokVzorPouzit`) přepíše kódy skupiny, doplní PRÁZDNOU poznámku
  a PRÁZDNÁ pole B — se ZPĚT. Kód jde pak ručně změnit.
- **Vlastní vzory** (`DOK.vzory`): uložit ze skupiny (kódy, poznámka,
  texty B), upravit, smazat se ZPĚT, „⧉ Jako vlastní" z vestavěného.
  **Vestavěné nejdou smazat, jen skrýt** (`DOK.vzorySkryte`).
  **Stejné jméno** (bez ohledu na velikost písmen a mezery) = okno
  `#modal-dok-vzor-jmeno` „Přepsat existující vzor, nebo uložit jako nový?"
  — přepsat jde jen vlastní (jméno zůstane), nový dostane číslo
  („Kotelna (vlastní) 2", `dokVzorVolneJmeno`); u vestavěného jen nový.

**Katalog kódů je NÁVRH, který musí uživatel ověřit s normou** —
`DOK_VV_KATALOG` (jeden datový blok, přesně podle podkladu 2026-10-16),
`op` = krytí / opatření jen tam, kde ho uživatel uvedl. **Nic nedoplňovat
z internetu ani z hlavy.** Dokud `DOK_VV_KATALOG_OVERENO = false`, ukazuje
se „⚠ katalog čeká na kontrolu s normou". AM a BB v katalogu nejsou.
**Vestavěné vzory (`DOK_VV_VZORY_VESTAVENE`) schválil uživatel 16. 10. 2026**
— 20 vzorů ve skupinách (`DOK_VV_VZORY_SKUPINY`): Bydlení, Bytový dům,
Technické prostory, Administrativa a výroba, Venkovní; vlastní vzory jdou
jako poslední skupina. Pět vychází ze skutečných protokolů, ostatní jsou
**schválené výchozí hodnoty, ne opis z protokolů** — technik je v protokolu
vždy upraví. Kódy, poznámky, texty B i upozornění jsou doslova podle
schváleného zadání; **nic nedoplňovat z hlavy**. Každý vzor má `pozn`
(jde do PDF) a **`upozorneni`** — nápověda, kterou formulář ukáže pod
výběrem vzoru (`.dk-upozorneni`, `vyrazne` = oranžově u prostředí
s nebezpečím výbuchu); **do PDF ani do dat protokolu nejde nikdy** (bere se
za běhu z vybraného vzoru). Skupinové nadpisy a pořadí platí i v nabídce
„Vložit text ze vzoru…" a ve správě vzorů (`dokVzorySkupiny`).
**`id` vzoru se nemění** ani při přejmenování („Sprcha / umývárna" →
„Koupelna, sprcha, umývárna" je pořád `vest-sprcha`) — protokoly ho mají
uložený ve skupině a staré se načtou beze změny (test).

**PDF** (`#screen-dok-pdf`, vlastní stránkování, NE přes `generujPDF`):
záhlaví s číslem na každé straně, „Strana i / N", titul, identifikace,
komise, A–C, u skupiny seznam prostorů + věta „Podle ČSN 33 2000-5-51 ed.3
jsou stanoveny…" + řádky a) / b) / c) **jen s kódy — vysvětlivky do PDF
nejdou**, podpisové řádky předsedy, členů komise a vypracovatele. Písmo
DM Sans (`.a4.a4-dok`), žádné prvky revizní zprávy.

Telefon: obrazovky a dialogy jsou v `test-mobil.js` (stavy „dokumentace – …",
`modal-dok-*`); pro telefon jen blok „Mobil: tvorba dokumentace" (lišta
formuláře se nelepí).

Test: `testy/test-dokumentace.js` (115 kontrol — karta, dlaždice, hlavní akce a sbalená
správa vzorů na seznamu (i na telefonu), klik na řádek, dvě skupiny, vzory
(každý vestavěný proti zadání, upozornění mimo PDF, starý protokol se Sprchou,
dotaz při stejném jménu),
ruční kód, restart, číslování, kopie, vlastní vzor, PDF bez vysvětlivek,
záloha a obnova, dvě okna, rozbor seznamu prostorů a **oddělení**: protokol
není v archivu, naposledy otevřených, plánu ani hledání a data revizí jsou
po práci s protokoly **bajtově stejná**). Karta v Novinkách se nedělala.

### Smazáním posledního dokumentu objekt nezmizí (oprava 2026-11-16, po vyzkoušení uživatelem)

Uživatel smazal výpočet rizika LPS, který s žádným objektem neměl nic
společného, a zmizel mu i úplně jiný — prázdný, dřív založený objekt.
**V `DOK.rozvObjekty` zůstal celou dobu netknutý** — zmizel jen z OBRAZOVKY.
Příčina byla v `dokSeznamPolozky()`: typ se `t0.objekty` ukazuje po objektech
jen uvnitř bloku `if (!vse.length) { … „Zatím tu nic není" … }` — a ten se
vrátí hned, **jakmile v seznamu nezbyl ani jeden dokument TOHOTO TYPU**,
bez ohledu na to, kolik objektů (i prázdných) v `DOK.rozvObjekty` je.
Smazání posledního rozvaděče nebo posledního výpočtu rizika tak smazalo
viditelnost všech objektů daného typu, nikdy ne data.

- **Oprava:** `t0.objekty && dokObjekty().length` se zkontroluje PŘED
  „Zatím tu nic není" — má-li typ objekty, jde seznam po objektech vykreslit
  vždycky (`dokObjSeznamHtml` zvládne i prázdný `seznam`, jen se u každého
  objektu ukáže „Prázdný objekt…").
- **Platí pro všechny typy s `objekty: true`** (rozvaděč DBO, PSC, výpočet
  rizika LPS) — jedna oprava na jednom místě, žádný typ ji nemusí řešit
  zvlášť.
- ZPĚT po smazání dokumentu (`dokSmazat`) se objektů nedotýká — vracelo
  a vrací jen ten jeden dokument.

Test: `testy/test-rozvadec-objekty.js` a `testy/test-riziko-lps.js` (po
smazání VŠECH dokumentů daného typu objekt v datech zůstane a je dál vidět
v seznamu, ne „Zatím tu nic není"). Na kódu před opravou spadne.

## Tvorba dokumentace se ukládá jako revize (2026-12-07, blok „Otevřený dokument, ukládání")

Zadání uživatele 2026-12-07: dokumenty (protokol, DBO, PSC, ZS, výpočet rizika) se už neukládají samy
800 ms po změně, ale **jako revize**:

- **Jen 💾 Uložit / Ctrl+S** (`dokUlozitRucne` → `dokUlozitOtevreny`, „načti – uprav – zapiš"). Disketka
  `#dok-btn-ulozit` zlatá „💾 Uložit •" při neuložených změnách, po uložení krátce zelená „💾 Uloženo";
  stav „● neuložené změny" / „✓ Uloženo 7:35" / „Nový dokument — uložte tlačítkem 💾 Uložit".
- **Neuloženo = `__dokGen !== __dokUlozenoGen`**; `o.zaklad` = otisk `{typ, data: cist(form)}` po otevření /
  uložení — změna vrácená na původní hodnotu se za 700 ms pozná jako čistá (`dokKonceptPrubezne`).
- **Beze změny se nic nezapisuje** — ani 💾 Uložit, ani tisk (návštěva záložek doplní do formuláře výchozí
  hodnoty, ty se bez změny technika neuloží). Otevření dokumentu data ani disketku nemění.
- **Odchod s neuloženými změnami = tentýž modal jako u revizí** (`#modal-leave-form`, `dokOdejit`,
  `window.__leaveKontext = 'dok'`): Zůstat / Zahodit změny (nový: Zahodit dokument) / Uložit a odejít —
  ← Seznam dokumentů, ← Úvod, logo, Nastavení, Novinky, cokoli přes `showScreen` (strážce na začátku).
- **Koncept pro pád** (localStorage `revize_el_dok_koncept` = mapa uid → `{_t, uid, typ, vytvoreno,
  upraveno, ulozen, data}`), zapisuje se 700 ms po změně a při `pagehide` / schování okna
  (`dokKonceptHned` — NIKDY dokument). Smaže ho uložení i zahození. Start (`dokKonceptNabidnout` v `init()`
  po konceptu zprávy): v témže okně (sessionStorage `obnova` s tímtéž dokumentem) obnoví bez dotazu,
  jinak se zeptá „Našel se neuložený rozepsaný dokument … Obnovit?". Obnovený je neuložený.
- **Tisk a náhled PDF dokument ULOŽÍ** (`dokUlozitProTisk`, jako revize — vytištěné musí odpovídat uložené
  verzi): náhled PDF, štítek, popisky, schéma, štítky čela ZS, návod, předání a poučení. 📤 Soubor pro
  kolegu uloží a stáhne bez dotazu. Převod DBO ↔ PSC jen označí změnu.
- **Revize:** odchod z rozepsané zprávy do Nastavení, Novinek a kamkoli jinam (strážce v `showScreen`,
  kromě obrazovek `…pdf`) jde přes `attemptLeaveForm` — tentýž modal a texty. Po rozhodnutí
  `__leaveObejit` zabrání druhému dotazu. Nic jiného se v revizích nezměnilo.
- Druhé okno: neupravený dokument se načte znovu, rozepsaný ne (hláška, uložení ho přepíše).
- Pro testy `dokUlozitZmeny()` = uložit, jen má-li dokument změny.

Test: `testy/test-dok-ukladani.js` (40 kontrol — změna se sama neuloží, koncept, modal všemi třemi volbami
u nového i uloženého, Nastavení / Novinky, všech pět tisků rozvaděče a dva u ZS dokument uloží, náhled beze
změny nic nezapíše, otevření + záložky bajtově beze změny, pád → nabídka obnovy, F5 bez dotazu, dvě okna,
revize: modal u Nastavení a Novinek se všemi volbami, náhled PDF bez modalu). **Přepsané testy** (spoléhaly
na samoukládání): všude před `dokNovy` / `dokOtevrit` výslovné `dokUlozitZmeny()`; `test-dokumentace.js`
(uloží se jen tlačítkem; řada zkušebních protokolů se zahodí), `test-obnova.js` (obnovení z konceptu
+ uložení), `test-knihovna-uloziste.js` (výslovné uložení před kontrolou dat), `test-otepleni-pv.js`
(uložení beze změny), `test-otepleni-vetrani.js` (porovnání bez klíče `vetrani` na obou stranách),
`test-rozvadec-napajeni.js` a `test-rozvadec-stara-data.js` (uložení beze změny = data bajtově jako
uložená; výslovné uložení se změnou = bajtově totéž, co zapsala stará verze — `test-rozvadec-stara-data.js` porovnává
co se uloží, ne kdy, a projde proti HEAD i proti verzi s autoukládáním bez proměnné STARA), `test-rozvadec-objekty.js`,
`test-rozvadec-psc.js` (převod DBO → PSC a ZPĚT se uloží tlačítkem), `test-rozvadec.js` (text stavu nového
dokumentu), `test-rozvadec-z-revize.js`, `test-riziko-lps.js` (uložení před odchodem na seznam),
`test-mobil.js` (úklid stavu uloží změny před odchodem). Kontroly ukládaných dat zůstaly všechny.
Do Novinek nejde.

## Tvorba dokumentace: „📤 Soubor pro kolegu" (v9.134)

Pokyn uživatele 2026-10-25: „ve tvorbě dokumentace vedle tlačítek uložit
i tlačítko soubor pro kolegu, jako máme i u revizí." V liště editoru
dokumentu (`#screen-dok-form .dok-lista-akce`) hned za 💾 Uložit —
platí pro všechny typy (protokol vnějších vlivů, DBO, PSC).

- **Formát `revize-el-dokumenty`** (`DOK_SOUBOR_FORMAT`, `jeSouborDokumentu`):
  `{ _format, verze: 1, vytvoreno, odesilatel, dokumenty: [celá položka DOK],
  objekty: [objekt rozvaděče, je-li v nějakém] }`. Název `POUVV-0001_RRRR-MM-DD.json`.
- **Soubor se skládá HNED z formuláře** (`cist(dokForm())`), uložení běží
  vedle — čekání na IndexedDB před stažením by sebralo klepnutí uživatele.
  (Pozor v testech: `ulozitSoubor` má pojistku 1,5 s proti dvojímu stažení.)
- **Načtení** (`dokSouborNacist`) poznají všechny cesty importu: přetažení
  (i víc souborů naráz — `importSouboryZprav`), hlavní 📂 Načíst
  (`zpracovatZpravuData`) i obnova zálohy (`importDatabaze`). Jde **do DOK,
  nikdy do archivu revizí** (test: data revizí bajtově stejná).
- Identita = `uid`: nový se přidá, tentýž se zeptá **přepsat × nechat svůj**;
  **dokument otevřený v editoru na obrazovce** se nepřepíše; chybějící objekt
  se založí, existující se nemění; **ZPĚT / Ctrl+Z** vrátí dokumenty i objekty.
  Po načtení se otevře seznam typu — **z rozepsané zprávy nebo dokumentu se
  neodchází**, jen hláška.
- Do Novinek se nedělalo.

Test: `testy/test-dok-soubor.js` (23 kontrol — dva prohlížeče, protokol
i rozvaděč s objektem, přetažení i Načíst, přepsat / nechat, ZPĚT,
otevřený dokument, rozepsaná zpráva, dva soubory naráz, data revizí).

## Tvorba dokumentace: Výpočet rizika LPS (ČSN EN IEC 62305-2 ed. 3, blok „RIZIKO LPS")

Zadání uživatele 2026-11-04, návrh schválen týž den. Čtvrtá dlaždice
**„Výpočet rizika LPS"** (`DOK_TYPY.rlps`, číslo **`RLPS-0001`**, fialová
`#6a3d9a` / tmavý `#c9a6ee`, objekty sdílené s rozvaděči). Výsledek: je
ochrana potřeba a jaká (LPS, SPD), protokol PDF, porovnání s revizí LPS.
Uživatel to počítá i v **OEZ Prozik (ed. 2)** — odstrašující příklad (prázdná
pole, Td = 5, výsledek ×100 při jednom nevyplněném poli). Proto **každé pole
má platnou hodnotu**; povinné jsou jen rozměry budovy a Td (bez výchozí
hodnoty), chybějící výpočet zastaví srozumitelnou hláškou s odkazem do pole.

**Autorská práva:** norma je placená — v kódu jen čísla koeficientů a vzorce
s odkazem („tab. B.6", „rov. A.5"), popisky vlastními slovy. Žádné opsané
odstavce, poznámky ani obrázky.

**Ed. 3 proti ed. 2** (proč se liší od Proziku): jedno riziko R = RL1 + RL2
proti **RT = 10⁻⁵**, ztráta služeb jako **četnost škod F** proti FT = 1 (0,1
u kritických systémů), **NSG = k·NG, k = 2** (bez LLS), **bez koeficientu
paniky hz** (ztráty z kategorie objektu, tab. C.2), **rM = 350/Uw**,
rI = 2000/Uw^1,8 (ed. 2 měla pevných 500 m). TWS: PTWS = 1 (jen v Pokročilých).

### Datový model (vše volitelné; výsledek se NEUKLÁDÁ, `rlVypocet(d)` vždy znovu)
`d.typ` (RL_TYPY: rd, bd, zem, kanc, skola, hotel, obchod, kostel, muzeum,
nemocnice, prumysl, datac, sklad, vybus), `d.v` = **jen co technik zadal**
(klíč → text), `d.prevz[klíč] = { v, z: odkud, ok: potvrzeno }`,
`d.prevzato = { lps, el, vv }` (uid a číslo zdroje, u LPS i třída a zemina),
`d.vedeni = [{ uid, druh: 'nn'|'tel', sekce: [{ uid, vn }] }]`,
`d.zony = [{ uid, druh: 'vnitrni'|'venku'|'strecha', nazev }]` + hlavička
(`cislo, objekt, nazev, misto, investor.nazev, zpracovatel, datum`).
Klíče: globální (`L`, `cd`, `lps`, `kat`, `hodnotitF`…), vedení
`v.<uid>.peb`, sekce `s.<uid>.ll`, zóna `z.<uid>.rt` (popisy v `RL_PAR`).
**Platná hodnota (`rlHod`) = zadáno → převzato → typ objektu → kategorie
ztrát → výchozí podle normy**; u každého pole je štítek zdroje
(`rlChip`: „zadáno ↺ výchozí", oranžové „revize LPS RE-… ✓ Potvrdit",
„z typu objektu", „výchozí – …") a v bublině odkaz na tabulku normy.
Typ objektu předvyplní kategorii ztrát, riziko požáru, PS, povrch, tz
a F / FT — **rozhodnutí programu, ne údaj normy**, vše přepsatelné.

### Výpočet (`rlVypocet`, tabulky `RL_CD … RL_ZTRATY`)
Rovnice A.1–A.12, B.2–B.15, tab. 3 a 4 podle zadání (ověřeno přepočtem
příkladu F.2). Rozhodnutí, která norma (podle zadání) neřeší výslovně:
- **R se hodnotí po zónách** (R každé zóny ≤ RT), vnitřní zóna má všechny
  složky kromě RAD, „venku do 3 m" jen RAT, „na střeše" jen RAD (PO
  výchozí 1 — upřesnit).
- Víc vedení: RU, RV, RW, RZ se sčítají; **PC a PM = 1 − Π(1 − Pi)**.
- PLD (tab. B.11) jen u stínění spojeného s přípojnicí, Uw mezi sloupci →
  nižší sloupec (opatrnější). NDJ bere CT poslední sekce vedení.
- **AL = 0,6·√ρ·LL jen u podzemního vedení se zaškrtnutým ρ > 400 Ωm a
  zadaným ρ** (doslova podle zadání; vychází menší než 40·LL do ρ ≈ 4 400 Ωm —
  ověřit v pozn. 3 k A.10). Zemina z revize LPS je jen připomínka.
- rp = 1 vynuceně u výbuchu (rf v0–v2) a Li-ion; LO u normální a nízké
  kategorie jen se zaškrtnutím „porucha vnitřních systémů ohrožuje život".
- **F se zobrazí vždy, o potřebě ochrany rozhoduje jen se zaškrtnutím
  „hodnotit četnost škod"** — výchozí ano u nemocnice, průmyslu / řídicího
  provozu, datového centra (FT 0,1) a výbušného prostředí (FT 1); muzeum ne.

### Obrazovky
Nový výpočet → **14 dlaždic typu objektu** (a „Převzít údaje…"). Editor:
vlevo karty Objekt · Budova (CD jako 4 dlaždice s náčrtem) · Bouřková
činnost (Td povinné, nápověda 15–40, přepočet NG = 0,1·Td „orientačně",
poslední Td v localStorage `revize_el_rlps_td` → nový výpočet ho nabídne
jako převzatou hodnotu) · Vedení (karty, výchozí NN 1000 m, „＋ telekom.",
„＋ VN část s transformátorem", CE jako dlaždice, sbalené Rs / KS3 /
sousední budova) · Ochrana (LPS) · Zóny · sbalené Ztráty a Pokročilé.
Vpravo (na telefonu nahoře) **výsledek**: „✓ Ochrana vyhovuje" / „⚠ Ochrana
je potřeba", R po zónách, F, sloupcový graf složek RA…RZ s čarou RT,
**hlavní akce „🛡 Navrhnout ochranu"**, „🔄 Spočítat" (přepočet je průběžný).
Strukturní změny jdou přes `rlZmena` (ZPĚT i Ctrl+Z).

**Navrhnout ochranu** (`rlNavrh`): kombinace SPD na vstupu (PEB, stejná na
všech vedeních) × koordinované SPD × rp × LPS, jen zvýšení oproti
současnému stavu; cena = SPD na vstupu → koordinované SPD → ruční (50) /
automatická (70) protipožární opatření → LPS IV…I (100+). **Varianta s LPS
má vždy SPD na vstupu aspoň odpovídající třídy** (ČSN EN 62305-3, rozhodnutí
uživatele). Dominované varianty se vynechají, ukážou se nejvýš 3; rp jen
s upozorněním „započtěte jen, když opatření opravdu jsou". „Použít" zapíše
hodnoty jako zadané (ZPĚT).

**Převzetí (jen čtení — data revizí bajtově stejná, test)** `rlPrevzit`:
okno s revizemi LPS, elektro (archiv) a protokoly vnějších vlivů (DOK),
předvybraná shoda s názvem / místem / objektem. LPS: třída → PLPS, SPD /
LPZ 1 → PEB podle třídy („odhad"), zemina → připomínka. Elektro: přívod
CYKY / AYKY / kabel → podzemní, AES / AlFe / venkovní → nadzemní, řádek
SPD / svodič v hlavním rozvaděči → PEB III–IV („ověřte typ 1"). Protokol:
BE3 → kategorie velmi vysoká + rf zóna 1, BE2 → požár vysoký, BD3 / BD4 /
BA3 → kategorie vysoká. Převzetí nahradí i ručně zadanou hodnotu (ZPĚT ji
vrátí). **Porovnání s revizí LPS**: nejnižší třída LPS, se kterou výpočet
vyhoví (`rlLpsPotreba`, SPD doplněné podle třídy) proti třídě v revizi.

**PDF** (`rlPdfBloky`, 2026-11-04 — **protokol není výkres**, pokyn
uživatele): textový dokument **A4 na výšku** ve stylu protokolu o vnějších
vlivech přes společný stránkovač `dokPdfVykreslit` (záhlaví „Výpočet rizika
LPS · č. RLPS-…", patička s názvem objektu a „Strana i / N", tabulky
`delit` se dělí po řádcích se záhlavím): titul, identifikace, výsledek
(rámeček, tabulka zón, graf složek jako jednoduché SVG), ochranná opatření,
navržená opatření, porovnání s revizí, závěr; vstupní údaje se **zdrojem
a odkazem na normu**; sběrné oblasti, N, P, složky rizika a F po zónách;
věta „Výpočet podle ČSN EN IEC 62305-2 ed. 3; hodnoty ztrát a koeficientů
zvolil zpracovatel."; na konci „Vypracoval … V … dne …" a podpisová
tabulka. **Výkresový rám a razítko (`rsRam`, `rsRazitko`) zůstávají jen
výkresům** (schéma, čelní pohled, list soudobosti).
`dokPdfVykreslit(x, cil, trida)` umí kreslit i do jiného viditelného
kontejneru (příloha k revizi) — stránky se číslují zvlášť.

**Panel výsledku pod lištou** (2026-11-04): na PC `.rl-vys` drží
`position:sticky` s `top` = změřená spodní hrana přilepených lišt
(`rlPanelOdsazeni` → `--rl-top`, při vykreslení i změně okna) a výškou
nejvýš okno minus lišty (`overflow:auto`). Do 1050 px se nelepí a je pod
formulářem. Test 1366 × 768 a 1920 × 1080.

**Příloha k revizi LPS** (`rlPrilohaPanelHtml`, `rlPrilohaRevize`,
`rlPrilohaPripojit`): v panelu tisku **jen u revize LPS a jen když existuje
výpočet rizika** skupina „Přílohy" s volbou „Přiložit výpočet rizika"
(výpočty seřazené podle shody s místem revize). **Bez volby se nic nemění —
PDF revize je znak po znaku stejné a data zprávy taky (test proti verzi bez
přílohy na STARA_PORT, při přenosu pustit se `STARA=<předchozí vydání>`).**
Se zvolenou přílohou se uid uloží jen v nastavení tisku zprávy
(`D.tisk.rlpsPriloha`, do výchozích nastavení tisku nejde), listy výpočtu se
připojí na konec PDF (strany protokolu na výšku se svým číslováním, nepočítají se do „Počet listů") a do
seznamu příloh **v PDF** přibude řádek — pole Seznam příloh se nemění.

Test: `testy/test-riziko-lps.js` (116 kontrol — každá tabulka koeficientů,
F.2 nechráněný i chráněný na 1 %, druhý příklad spočtený v testu vlastními
vzorci, povinné Td, Navrhnout ochranu (nejlevnější = SPD LPL IV na obou
vedeních) a Ctrl+Z, F/FT podle typu, převzetí z vymyšlené revize LPS,
elektro a protokolu, zdroje v PDF, otevření uloženého a staršího dokumentu
beze změny dat, data revizí bajtově stejná, telefon). V `test-mobil.js`
stavy „riziko LPS – …". **Upraveno:** `test-rozvadec-psc.js` (dlaždice
protokol, DBO, PSC a za nimi výpočet rizika). Novinky se nedělaly.

### Bouřkové dny Td podle okresu (2026-11-04, blok „Bouřkové dny podle okresu")

Zadání uživatele: technik nevěděl, odkud Td vzít. **Výchozí volba „Bouřková
činnost zadaná jako" = „Td podle místa stavby (okres)"**; NG / NSG z LLS
zůstávají s vysvětlivkou „jen když máte naměřenou hustotu pro lokalitu
(EUCLID / ČHMÚ)".

- **Data v kódu** (161 kB celkem, test hlídá < 250 kB):
  - `RL_OKRESY_CSV` — 77 okresů: kraj, okres, kód, **Td_navrh**, převažující
    pásmo a podíly pásem 15–20 … 35–40. Odečetl uživatel s Claude strojově
    z **izokeraunické mapy ČHMÚ (Atlas podnebí Česka 2007)**; Td_navrh =
    horní mez nejvyššího pásma, které pokrývá aspoň 10 % okresu (bezpečná
    strana). **Obrázek mapy ČHMÚ v programu není** (autorská práva).
  - `RL_OKRESY_GEO` — hranice okresů **© ČÚZK, CC BY 4.0** (INSPIRE ÚSJ přes
    github.com/siwekm/czech-geojson, okresy.json). Zjednodušené vlastním
    skriptem (scratchpad `geokod/topo.py`): topologie se staví na
    **přesných** souřadnicích (sdílené hranice mají v datech shodné body),
    každý sdílený úsek se zjednoduší jednou (Douglas–Peucker 0,002°) → bez
    děr a překryvů; pak ×10⁴ a delta-kódování (`arcs` = úseky „;", `o[kód]`
    = kruhy jako odkazy na úseky, záporné = obráceně). **Kvantovat až po
    zjednodušení** — zaokrouhlení předem rozdrobilo hranice na tisíce úseků.
  - `RL_OBCE` — jména obcí po okresech (tentýž zdroj, obce.json, bez geometrie).
- `rlOkresy()` (líně dekóduje), `rlOkresBod(lon, lat)` (sudý–lichý počet
  průsečíků), `rlOkresZAdresy(text)` — „okres X", nebo jméno obce **jen
  z poslední části adresy a z částí s PSČ** (ulice „Ulice 5" by našla obec
  Ulice), i části jména se spojovníkem (Mistřín ze „Svatobořice-Mistřín");
  víc okresů (Kyjov) = kandidáti, **nic se nevyplní**.
- **Formulář:** „🗺 Vybrat na mapě" (okno `#modal-rl-mapa`: SVG okresů
  v 5 pásmech modré, legenda, ＋/− a přiblížení dvěma prsty, klik vybere
  okres; vedle **Kraj → Okres**; „📍 Moje poloha" jen na vyžádání, poloha se
  nikam neposílá ani neukládá; patička „Hranice okresů © ČÚZK, CC BY 4.0"),
  „📍 Moje poloha" i přímo ve formuláři, řádek okresu s krajem a podíly pásem
  a **návrh z adresy** objektu (místo, převzatá revize): „Okres Uherské
  Hradiště → Td 30 – použít?" / kandidáti / „nepoznám — vyberte na mapě".
- **Data:** `d.tdOkres` = kód okresu (volitelné). `rlHod('td')`: zadáno →
  **okres** (štítek „podle okresu X (mapa ČHMÚ)", `z: 'okres'`) → převzato.
  Ruční Td přepíše okres (zadáno), ↺ vrátí okres. Starý dokument s ručním Td
  beze změny (test).
- **NG = 0,1·Td** — zdroj **ČSN 33 2000-4-443 ed. 3, pozn. 2 k čl. 443.5**
  (odkaz na IEC 62305-2:2010, čl. A.1), ověřeno v normě uživatelem; přesněji
  z LLS. Vzorec NG = 0,04·Td^1,25 (ed. 2, Prozik) se nepoužívá.
- **PDF:** „Td = 30 dní/rok – okres Uherské Hradiště, odečteno
  z izokeraunické mapy ČHMÚ (Atlas podnebí Česka 2007), horní mez
  převažujícího pásma." (`rlTdText`).

Test: `test-riziko-lps.js` (+18: 77 okresů s Td a polygonem, bod
v Uherském Hradišti, adresy Mistřín / Uherské Hradiště / ulice, velikost
dat, výchozí volba, návrh z adresy bez vyplnění, klik na okres v mapě,
kraj → okres, ruční přepsání, PDF se zdrojem Td i NG, starý dokument).
V `test-mobil.js` stavy „riziko LPS – mapa okresů…" a „…Td podle okresu,
návrh z adresy".

### Zpracovatel nemusí být technik z profilu (oprava 2026-11-16, po vyzkoušení uživatelem)

Technik program používá i pro zakázky jiných firem. Pole **Zpracovatel**
(string, předvyplněné při založení z `t.jmeno` — `novy()` se neměnil) se dřív
v PDF (hlavička, „Vypracoval", podpisová tabulka — `rlPdfBloky`) při
prázdné hodnotě vracelo k profilu (`d.zpracovatel || tech.jmeno`) — prázdné
pole tak v PDF vždycky vytisklo technika z profilu, i když měl zpracovatel
zůstat prázdný nebo být jiný.

- **Co je v poli, to platí** — prázdné zůstane v PDF jako „……", jiné jméno
  se nikdy nenahradí profilem. Žádný jiný dokument tvorby dokumentace tuhle
  chybu neměl: protokol o vnějších vlivech (`d.vypracoval`) i rozvaděč
  (prohlášení, kusové ověření, schéma, soudobost přes `rozvProfil(d)`) berou
  profil jen jako výchozí hodnotu při založení, pole samotné je pak
  rozhodující — ten vzor platí teď i tady.
- **Firma zpracovatele** (volitelné, `d.zpracovatelFirma = {ico, nazev,
  adresa}`) — ARES přes `tdRlZprAres` (totéž volání jako `tdAres`, ale zapisuje
  přímo do `__rl.d`, ne přes `data-dk`, protože `DOK_TYPY.rlps.cist` jen
  kopíruje `__rl.d`, nečte formulář jako rozvaděč). V PDF řádek „Firma
  zpracovatele", jen když je vyplněná.
- **Razítko a podpis z profilu jen tehdy, když je zpracovatel totožný
  s technikem** (`rlZpracovatelJeProfil` — shoda jména, bez rozlišení
  velikosti písmen). Jinak se nevloží; ve formuláři pod polem Zpracovatel
  nenápadný řádek „zpracovatel není technik z profilu – razítko a podpis se
  nevloží" (stejná informace, jakou revize dávají u cizí zprávy).
- **Místa, kde jiné dokumenty tvorby dokumentace doplňují technika z profilu**
  (zkontrolováno, beze změny — zůstávají na dalším rozhodnutí): protokol
  o vnějších vlivech `pd.vypracoval || t.jmeno` jen při založení, pak pole;
  rozvaděč schéma/soudobost/prohlášení/kusové ověření/štítek přes
  `rozvProfil(d)`, která už sama vrací `{}` při `d.bezProfilu === true`.
  Žádné z nich nemá živý fallback na profil jako měl výpočet rizika.

Test: `test-riziko-lps.js` (+: prázdné pole → tečky v PDF, přepsané jméno →
to jméno a žádné razítko ani podpis z profilu, zpracovatel = profil →
razítko a podpis jako dřív, starý výpočet beze změny dat i PDF).

## Rozvaděč DBO — návrh a dokumentace (v9.127; konfigurátor, `DOK_TYPY.rozv`, blok `ROZVADĚČ DBO`)

Zadání uživatele 2026-10-18: technik poskládá rozvaděč
z knihovny skříní a přístrojů v čelním pohledu (jako elektro-konstrukt.cz)
a program z toho později udělá štítek, EU prohlášení o shodě, protokol
o kusovém ověření a schéma. **Etapy:** 1) knihovna a skládání (tohle),
2) dokumenty z návrhu, 3) schéma zapojení, 4) symetrie fází a oteplení,
5) výkonové rozvaděče PSC / 3D. Druhý typ v Tvorbě dokumentace — dlaždice
„Rozvaděč DBO – návrh a dokumentace" (ČSN EN IEC 61439-3), číslování
**`ROZ-0001`** (třetí typ, výkonový rozvaděč PSC, viz „etapa 5a" níž), platí všechny zásady oddílu výš (vlastní úložiště, oddělení
od revizí, záloha jako část `dokumentace`).

- **Seznam:** hlavní akce „＋ Navrhnout nový rozvaděč", pod seznamem sbalená
  **„⚙ Knihovna přístrojů a skříní"** (`#dok-knihovna-karta`, ukazuje se
  podle `DOK_TYPY[typ].knihovna`). Řádek seznamu skládá `DOK_TYPY.rozv.polozka`
  (označení – zakázka; odběratel, místo, skříň), hledání `DOK_TYPY.rozv.hledat`
  („3x12" najde „3×12").
- **Editor** (`#screen-dok-form[data-typ="rozv"]`, širší `.dok-wrap`):
  nahoře **sbalená hlavička** (souhrn v záhlaví), pod ní tři sloupce:
  **knihovna** (karty Přístroje / Skříně, rychlé přidání, hledání, sbalené
  filtry) · **čelní pohled** · **vlastnosti**. Na užším okně vlastnosti pod
  ostatním, na telefonu všechno pod sebou. Bez skříně je knihovna na kartě
  Skříně a pohled vyzve „Nejdřív vyberte skříň".
- **Filtry knihovny jsou jen v paměti** (`__rzF`) a psaní do nich NENÍ
  změna dokumentu — panel má `data-dk-mimo`, obecné posluchače formuláře ho
  přeskočí (nový prázdný rozvaděč se tak neuloží jen kvůli hledání).
- **Filtry jsou VIDĚT, ne sbalené** (pokyn uživatele 2026-10-19 — sbalené
  filtry technik nenašel a s importem výrobců jsou stovky položek). Karta
  Přístroje: pod hledáním **kategorie jako řada tlačítek**
  (`ROZV_KAT_SKUPINY`: Vše · Jističe · Chrániče · RCBO · AFDD · SPD ·
  Hl. vypínače · Pojistky · Trafa a zdroje = TR, ZD · Ostatní = KM, KT, KA,
  PJ, HL, SF, X, XS, JINE, REZ)
  a vždy **výrobce, póly, In, charakteristika**; sbalené „Další filtry" jen
  IΔn, typ chrániče, jen ověřené, jen oblíbené. Karta Skříně vždy: **typ
  skříně jako řada tlačítek** (Vše · Domovní · Průmyslové · Historické,
  `__rzF.typSkrine`, `tdRTypSkrine`), výrobce, počet řad, modulů v řadě,
  provedení, materiál (jen ověřené sbalené) a tlačítko **„📐 Vlastní
  velikost skříně"** (viz Zakreslení — tentýž formulář v okně
  `#modal-rz-velikost`, „Použít" = `rozvSkrinNastavit`).
  **Volby rozbalovátek se berou z dat** (`rozvVolbyZDat` — i importovaní
  výrobci; „obecný" = vestavěné), zvolená hodnota v nabídce zůstane.
  Přepnutí karty filtry vynuluje (hledaný text zůstane) — výrobce bez skříní
  by jinak seznam skříní tiše vyprázdnil; změna kategorie vynuluje póly, In,
  charakteristiku a IΔn.
- **Seznam se kreslí po `ROZV_STRANKA` = 50 řádcích** — počítadlo
  „Zobrazeno 50 z 340 (v knihovně 600)" + „Zrušit filtry" a dole
  „▼ Zobrazit dalších 50 (zbývá …)" (`rozvPocetText`, `rozvViceHtml`).
  Stovky řádků naráz by stránku zpomalily; s ~670 položkami trvá vykreslení
  i filtr pod 30 ms.
- **Správa knihovny na seznamu** (sbalená „⚙ Knihovna…") má filtr
  **výrobce + kategorie (i Skříně)** (`__rzSF`, jen v paměti), stránkování
  a při zapnutém filtru **„🗑 Smazat všech N nalezených"**
  (`tdRPolSmazatNalezene` — ptá se, jmenuje výrobce; ZPĚT vrátí smazané)
  — tak jde zkontrolovat a smazat import jednoho výrobce.
- Hlavička: `cislo`, `oznaceni`, `stavba` (zakázka/název), `investor`
  (odběratel, ARES přes `dkFirma`), `misto`, `soustava` (`ROZV_SOUSTAVY`),
  `privodIn`, `privodSmer` (shora/zespodu), `privodKabel`, `privodPrurez`,
  `krytiZavreno`, `krytiOtevreno`, `icc` (nepovinné), `vyrobce` (předvyplněný
  z profilu technika: firma, adresa, IČO), `datum`.

### Datový model — navržený tak, aby etapy 2–4 nic nepřestavovaly

`data.skrin` = **KOPIE** skříně z knihovny (`knih` = id v knihovně),
`data.rady = [{ prvky: [...] }]`, přístroj
`{ uid, knih, p, ozn, vyvod, faze, kabel, prurez, nadr, nadrRucne, ib, pozn, mezera }`,
kde **`p` je KOPIE parametrů z knihovny** — pozdější úprava knihovny hotový
rozvaděč nezmění. Řada je **zleva doprava**, pořadí = poloha; volné místo
je buď přístroj kategorie Rezerva, nebo (od v9.130) **mezera před
přístrojem `mezera`** v modulech (viz „Mezery mezi přístroji" níž). Z toho jde: strom pro schéma
(přívod → QM → SPD → chrániče přes `nadr` → vývody), In / Ib po fázích
(`faze` L1/L2/L3/3f), oteplení Σ `p.pv` × (`ib` / `p.In`)², štítek
a prohlášení (hlavička + `skrin` + `p`). `data.model = 1`.

### Knihovna

- **Kategorie `ROZV_KAT`** (`k`, `nazev`, `ozn` = předpona označení, `barva`,
  `etim`, `pole` = parametry, které u ní dávají smysl): QM -QM, FA -FA,
  FI -FI, FIFA -FI/FA (RCBO), AFDD (-FA, sdílí řadu s jističi), SPD (bez
  pomlčky „SPD1"), FU -FU, KM -KM, KT -KT, KA -KA, PJ -PJ, HL -HL, SF -SF,
  X -X, REZ (bez označení); od 2026-10-22 TR -T (transformátor), ZD -G
  (napájecí zdroj), XS -XS (zásuvka na lištu), JINE „Ostatní přístroj"
  s vlastní předponou (viz oddíl „Transformátory, zdroje…" níž).
- **ETIM 10:** u kategorií jen známé třídy — MCB EC000042, RCD EC000003,
  RCBO EC000905, SPD EC000941, skříň EC000214 (`ROZV_SKRIN_ETIM`). U polí
  (`ROZV_POLE`) je v komentáři název vlastnosti ETIM; **kódy vlastností (EF…)
  se nevymýšlejí**, doplní se z ověřené tabulky při importu dat výrobců.
- Parametry přístroje: `kat, nazev, vyrobce, rada, typ, poly (1, 1+N, 2, 3,
  3+N, 4), In, char (B/C/D/K/Z), icn (kA, ČSN EN 60898), icu, ics (kA,
  ČSN EN 60947-2), idn (mA), rcdTyp (AC/A/F/B), spdTrida, up (kV), sirka
  (moduly, DESETINNÉ), pv (W/pól při In), ue, pozn, zdroj, overeno`.
  Skříň: `vyrobce, rada, typ, typSkrine, provedeni, material, rady, modulu,
  ip, ik, ina, penc, rozmery, trida, pozn, zdroj, overeno`. Prázdné =
  neuvedeno; `rozvPolozkaNorm()` srovná tvar a čísla (desetinná čárka).
  **`typSkrine`** (2026-10-20) = `domovni` (výchozí — **i všechny dosavadní
  skříně bez klíče**, doplní ho `rozvPolozkaNorm`), `prumyslova`,
  `historicka` (staré rozvaděče z ČSSR). Provedení `nástěnná`, `zapuštěná`,
  `polozapuštěná` (staré plechové chodbové rozvaděče, 2026-10-20 — v CSV
  projde i „polozapustena"), `dutá stěna`, `stojanová` (`ROZV_PROVEDENI`).
- **Vestavěné jen OBECNÉ položky** (`rozvVestavene()`, id `v-…`, výrobce
  „obecný", `overeno = false`): jističe 1P/1+N/3P/3+N × B/C × 6–63 A,
  chrániče 2P/4P 25/40/63 A 30 mA A/AC (+ 4P 40/63 A 300 mA), RCBO 1+N,
  AFDD, SPD T1+T2 / T2, hlavní vypínače, pojistkové odpínače 10×38, stykače,
  relé, hodiny, elektroměry, signálky, ovladače, transformátory, zdroje,
  zásuvka na lištu (2026-10-22), svorka ½ modulu, rezervy
  ½–3 moduly; skříně plast 1–4×12 a 2–4×18 nástěnné i zapuštěné, oceloplech
  3–4×24 (domovní), **oceloplech nástěnné 5–8×24 a stojanové 10×24, 12×24
  (průmyslové)**. Historické vestavěné nejsou — data pošle uživatel. **Pv, Icn, Icu, Ics, InA a Penc jsou prázdné — nic se nevymýšlí;
  šířky jsou běžné modulové a neověřené.** Žádná data výrobců (repozitář je
  veřejný).
- **Položky uživatele** v `DOK.rozvKnihovna`, oblíbené (hvězdička) v
  `DOK.rozvOblibene`. Oblíbené jdou v seznamu nahoru a do rychlého
  přidání; **rychlé přidání** = `ROZV_NEJCASTEJSI` (B10 1P, B16 1P,
  C16 1P, B25 3P, chránič 40 A/30 mA 4P, hlavní vypínač 3P, rezerva 1 M).
- **Knihovna má VLASTNÍ úložiště, mimo balík dokumentů** (OPRAVA,
  2026-11-13 — do té doby součást `DOK_IDB`/`revize_el_dok`; s importem
  v řádu tisíců položek to při KAŽDÉM uložení dokumentu, automaticky
  800 ms po změně, převádělo na JSON a zapisovalo znovu celé — u
  localStorage, limit v Chromiu 5 MB, hrozilo tiché přetečení
  `QuotaExceededError` a tím ztráta poslední úpravy při zavření okna,
  protože ta jde do localStorage SYNCHRONNĚ na `pagehide` a IndexedDB to
  nemusí stihnout). `dok_rozvKnihovna` v IndexedDB (stejný klíč, nic se
  nestěhuje), bez IndexedDB (iOS) `revize_el_rz_knihovna` v localStorage.
  Zapisuje **jen** `dokKnihovnaZapsat()`, volaná z `rozvKnihovnaZmenena()`
  — tedy jen při SKUTEČNÉ změně knihovny (import, vlastní položka,
  úprava, smazání, ZPĚT), nikdy z `dokZapsat()`. **Každé místo, které
  `DOK.rozvKnihovna` mění, musí po změně zavolat `rozvKnihovnaZmenena()`**
  — jinak se změna nezapíše (a mezipaměť `rozvKnihovnaVse()` níž zůstane
  stará). `rozvKnihovnaVse()` má mezipaměť (zneplatní ji právě
  `rozvKnihovnaZmenena()`) a předpočítává vyhledávací text bez háčků
  (`_h`), ať se filtr nepočítá znovu při každém znaku. Přechod ze staré
  podoby je v `dokNacist()`, jednorázově. Ruční záloha nese knihovnu
  celou, automatická (do složky) jen vlastní položky (`dokZalohaData`,
  `rozvKnihovnaBezImportu: true`) — import lze zopakovat kdykoli; obnova
  takové zálohy importovanou knihovnu nikdy nesmaže, vlastní položky
  sloučí podle id (`rozvKnihovnaSloucitVlastni`). Test:
  `testy/test-knihovna-uloziste.js` (syntetická knihovna 15 000 položek).
- **Pojistky úložiště (2026-11-27):** bez IndexedDB (soukromé okno, iOS,
  zakázané úložiště) se knihovna větší než **~4 MB JSON** (`KNIH_LS_MAX`)
  do localStorage **nezapisuje naslepo** — `rozvKnihovnaVejdeSe()`. Import
  (`tdRImportUlozit`) si výsledek složí stranou, a když se nevejde, zastaví
  se s hláškou `KNIH_NEJDE_ULOZIT` („Knihovnu nejde v tomto okně uložit
  (prohlížeč nepovoluje úložiště) – otevřete program v běžném okně"); DOK ani
  uložená knihovna se nezmění. Totéž hlídá `dokKnihovnaZapsat()` (obnova
  zálohy) — vrátí `false` a nic nepřepíše. Import páruje id přes mapu, ne
  `findIndex` (30 000 položek by jinak bylo kvadratické). **iOS (2026-11-27):**
  revize, dokumenty a ostatní data dál jen v localStorage (`IS_IOS` v `openIdb`
  beze změny), ale **knihovna výrobců má vlastní spojení s IndexedDB**
  (`openIdbKnihovna` → `idbKnih`, `knihDb()`; mimo iOS = `idb`), jen klíč
  `dok_rozvKnihovna`, se stejnou pojistkou (časový limit 3 s, selhání →
  localStorage / hláška); knihovna z dřívějška v localStorage se při načtení
  přestěhuje do IndexedDB. **Výběr výrobců v náhledu importu** (`rozvImportVyrobci`,
  `__rzImport.vyrVyp` = odškrtnutí, výchozí vše; zaškrtávátka s počtem položek
  a odhadem velikosti = délka JSON): sbalené „Importovat jen vybrané výrobce",
  a když se knihovna nevejde (bez IndexedDB nad ~4 MB), okno zůstane otevřené
  s rozbaleným výběrem a hláškou „Celá knihovna se do tohoto zařízení nevejde –
  vyberte jen výrobce, které používáte (odhad: OEZ 1,1 MB, …)". Výběr jde
  doplnit dalším importem (sloučení podle id/totožnosti, `rozvImportSlouceni`).
  `KNIH_NEJDE_ULOZIT` (přímý zápis, obnova zálohy) = „Knihovna výrobců se do
  tohoto zařízení nevejde – naimportujte jen výrobce, které používáte".
  **Trvalé úložiště:** `requestPersistentStorage()` při
  startu jednou `navigator.storage.persist()` (bez dotazu), v Nastavení pod
  automatickými zálohami řádek `#nast-uloziste` „Úložiště: trvalé / může ho
  prohlížeč smazat · obsazeno X MB" (`ulozisteRadek`, `estimate()`); bez API
  se neukazuje. Test: `testy/test-uloziste-pojistky.js` (bez IndexedDB malý
  import projde, velký nabídne výběr výrobců a 2 výrobci projdou, doplnění
  dalším importem, přímý zápis; iOS (UA iPhone): knihovna 15 000 do IndexedDB,
  v IndexedDB jen ona a revize v localStorage bajtově jako stará verze; iOS bez
  IndexedDB: hláška s výběrem a import 3 výrobců; iPad s desktopovým UA beze
  změny; persist jednou, tři podoby řádku, 30 000 položek < 100 ms). V
  `test-mobil.js` stav „rozvaděč – import knihovny, výběr výrobců (okno)".
  **Upraveno:** `test-knihovna-uloziste.js` (iOS bez IndexedDB: velký import
  se zastaví; IndexedDB se v tom oddílu simuluje jako nedostupná).
- **Informační pruh nahoře v knihovně** (pokyn uživatele 2026-10-19,
  `ROZV_INFO_KNIHOVNA`, `rozvInfoKnihovnaHtml`) — v editoru nad kartami
  Přístroje/Skříně i ve správě knihovny na seznamu, text doslova:
  „Knihovna obsahuje jen obecné přístroje. Skříně a přístroje konkrétních
  výrobců (OEZ, ABB, Eaton, Hager…) vám pošle Martin – stačí mu napsat.
  Z licenčních důvodů nejsou součástí programu. Soubor pak stačí přetáhnout
  sem." **Zavřít nejde** (záměr), ale **jde sbalit** (2026-10-20): ▴ v rohu
  ho sbalí na jeden řádek „ℹ Data výrobců – přetáhněte soubor sem ▾", ▾
  rozbalí (`tdRInfoPrepni`, `rozvInfoPrekreslit`). **Sám se sbalí, když
  knihovna obsahuje importované položky** (`zdroj === 'import'`), a text je
  pak „V knihovně máte data výrobců (N položek). Nová data přetáhněte sem."
  Stav jen v localStorage `revize_el_rz_info` (`sbaleno` / `rozbaleno`, bez
  klíče = podle importu; try/catch); po uloženém importu se klíč smaže, ať
  se pruh sbalí sám. Pruh (i sbalený) je zároveň plocha pro přetažení
  souboru (`.rz-drop-cil`, tytéž posluchače jako `#rz-drop`) a v editoru má
  „📂 Vybrat soubor…" (sbalený jen ikonu 📂; na telefonu přetáhnout nejde).
  Klidná modrá (`#e8f1fb`, levý pruh `--accent2`), na telefonu celý.
- **Skříň** se vybírá „Použít" na kartě Skříně (`rozvSkrinNastavit`);
  výměna se ptá a přístroje z řad navíc přesune na konec poslední řady.
- **Každá změna skříně a přístrojů jde přes `rozvZmena(popis, fn)`** —
  snímek pro ZPĚT (zapíše se do společného zásobníku `zpetZapsat`, takže
  funguje **Ctrl+Z**), přepočet nadřazených chráničů, překreslení, uložení.
  Otevření rozvaděče zásobník vyprázdní.

### Transformátory, zdroje, zásuvka na lištu a ostatní přístroje (v9.131, 2026-10-22)

Hlášení uživatele: do rozvaděče nešel přidat transformátor ani napájecí zdroj
(zvonek, LED pásky, domácí telefon) — v knihovně ta kategorie nebyla a
**„＋ Vlastní přístroj" nabízel jen pevné kategorie** (`ROZV_KAT`), mezi
kterými nic takového nebylo. To byla celá příčina; další překážka se
našla jen jedna — kontrola čísel neznala jednotku „VA" (`16 VA` hlásilo
„není číslo"). In povinné nebylo u žádné kategorie. Platí pro DBO i PSC.

- **Nové kategorie** (`ROZV_KAT`): **TR** Transformátor (zvonkový,
  bezpečnostní, ovládací) **-T**, **ZD** Napájecí zdroj (spínaný – LED,
  elektronika) **-G**, **XS** Zásuvka na DIN lištu **-XS**, **JINE** Ostatní
  přístroj — **předponu si nese v přístroji (`p.ozn`, výchozí -A)**,
  `rozvPredpona(p)`; `rozvDalsiOzn` i přečíslování ji respektují. Žádná
  předpona nekoliduje (regex `^-T(\d+)$` nechytí -TA1, `^-X(\d+)$` -XS1).
- **Parametry** (`ROZV_POLE`, vše volitelné kromě šířky): `vykon` (VA, u zdroje
  W — `ROZV_KAT[].vykonW`), `uVstup`, `uVystup` (text: „230", „8/12",
  „24 DC"), `iVystup` (A), u JINE `ozn`; In a póly u zásuvky a ostatních.
  **Ukládají se jen vyplněné** (`ROZV_PRISTROJ_NAVIC`, jako PSC klíče) —
  staré položky a rozvaděče zůstávají bajt po bajtu stejné. JINE: název
  povinný, předpona bez mezery a nesmí končit číslicí.
- **Vestavěné obecné** (neověřené, Pv prázdné, šířky běžné modulové):
  zvonkový transformátor 8/12 V 8 a 16 VA (2 M), bezpečnostní 230/24 V 25
  a 63 VA (3 M), zdroj 24 V DC 30 W (2 M) a 60 W (3 M), 12 V DC 15 W (1 M),
  zásuvka na lištu 16 A 1+N (3 M). Knihovna: tlačítko **„Trafa a zdroje"**
  (TR, ZD), XS a JINE jsou v „Ostatní".
- **Hodnota na čele** (`rozvCelo`): TR „230/8/12 V · 16 VA", ZD „24 V · 60 W",
  XS „zás. 16 A", JINE zkrácený název; popisky pod přístroje „12 V 16 VA",
  „24 V 60 W"; v seznamu PDF napětí a výkon pod názvem, když v něm nejsou
  (`rozvTrZdText`, `rozvNapeti`).
- **Schéma**: `RS_VYSTUPNI` = TR, ZD, XS, JINE mají vlastní sloupec
  (`RS_SLOUPCE`), značky `trafo` (dvě kružnice), `zdroj` (obdélník s ~ a =),
  `zasuvka`, `ostatni` (obdélník s názvem). TR a ZD: napájení z fáze
  (`z L1`), výstup jako vývod s napětím dole, bez N a PE (malé napětí);
  zásuvka sloupec končí. Pod chráničem jako jeho vývody — **nadřazený
  chránič automaticky** (`ROZV_NADR_AUTO`). Chybějící fáze se hlásí,
  chybějící kabel jen u jističů/pojistek.
- **Symetrie fází**: jsou to vývody (`rfVyvod` = `RS_SLOUPCE`); **bez In
  i bez Ib se proud nevymýšlí** — do součtu nejdou a panel řekne „bez In:
  N přístrojů – zatížení zadejte jako Ib"; vyplněné Ib se počítá.
- **Oteplení**: XS jako ostatní (Pv/pól × (Inc/In)²), **TR, ZD, JINE Pv
  celkem za přístroj, nepřepočítává se** (`ROT_KONST`, řádek „celkem");
  chybí-li Pv, „doplňte Pv" a výsledek neúplný.
- **Zakreslení z revizní zprávy**: obvod (jistič, RCBO, AFDD, pojistka)
  s názvem „trafo", „transformátor", „zvon…", „zdroj" nebo „LED" dostane
  v kroku 2 **nezaškrtnutý návrh** „💡 Obvod „Zvonek": přidat za jistič
  transformátor" (`rzzNavrh`, `rzzNavrhyHtml`, `__rzZR.navrhy`). Jen po
  potvrzení se za jistič přidá obecný transformátor / zdroj s upozorněním
  „ověřte typ, napětí a výkon"; jistič zůstane jističem.
- Novinky se nedělaly.

Testy: `test-rozvadec.js` (+16: kategorie, vestavěné, tlačítko knihovny,
čelo, popisky, PDF, vlastní „Ostatní" s předponou, přečíslování, import CSV
s novými sloupci i bez, šablona, návrh při zakreslení),
`test-rozvadec-schema.js` (+5: značky, výstup s napětím, „L?", skupina pod
chráničem), `test-rozvadec-faze-otepleni.js` (+4: bez In se nesčítá, Ib,
Pv celkem). **Upraveno:** `test-rozvadec.js` (seznam skupin, „Ostatní",
18 kategorií), `test-rozvadec-psc.js` (šablona 43 sloupců, editor DBO se
porovnává bez knihovny).

### Objekty (složky) v seznamu rozvaděčů (2026-10-19)

Pokyn uživatele: rozvaděče jedné stavby pohromadě — jako složky v Plánu
revizí a v Průzkumníku. `DOK_TYPY.rozv.objekty = true` zapne v obecném
`dokSeznamPolozky()` vykreslení po skupinách (`dokObjSeznamHtml`); protokol
o vnějších vlivech má seznam dál plochý.

- **Data:** `DOK.rozvObjekty = [{ id, nazev, vytvoreno }]` (IDB `dok_rozvObjekty`,
  v `DOK_IDB`, v záloze v části `dokumentace` — `dokZalohaData`; řádek
  potvrzení obnovy je vypíše), rozvaděč má `data.objekt` = id (`''` / neexistující
  id = „Bez objektu"). Číslování ROZ se nemění.
- **Seznam:** 🏠 objekty podle jména, pod nimi rozvaděče **podle stromu napájení**
  (`dokObjStrom` přes `data.napajenZ.uid` — hlavní nahoře, podružné odsazené
  `dok-p-podN` se „└" a „napájen z RH1 (-FA3)", `dokNapajenText`), sourozenci
  podle označení (`cisloPorovnat`). Na konci 📦 „Bez objektu" — prázdná se
  neukazuje. Prázdný objekt má jednořádkovou nápovědu.
- **Pořadí se pod rukama nemění** (pravidlo v9.116): `__dokObjZamek` = pořadí
  z posledního vykreslení, `dokZamekSerad` vrací už viděné položky na jejich
  místo, nové jdou na přirozené. Znovu se seřadí otevřením seznamu
  (`dokOtevritSeznam` zámek zruší).
- **Hlavní akce zůstává „＋ Navrhnout nový rozvaděč"**; objekt zakládá malý
  odkaz „＋ Nový objekt" — vznikne „Nový objekt" a jméno se hned píše přímo
  v řádku (jako nová složka v Průzkumníku, `dokObjPrejmenovatStart`).
- **Do objektu:** tažením řádku myší na objekt (HTML5 drag, vlastní typ
  `text/x-revize-dok` — obecný import souborů reaguje jen na `Files`), pravým
  klikem na řádek („Přesunout do objektu: …", „do „Bez objektu"", „do nového
  objektu…") a polem **„Objekt"** v hlavičce rozvaděče (`rozvObjektVolby`,
  volba „＋ Nový objekt…" se zeptá na jméno). Přesun má ZPĚT i Ctrl+Z.
- **Objekt:** klik / Enter sbalí a rozbalí (bez překreslení — dvojklik na
  název by jinak netrefil), **F2 nebo dvojklik = přejmenovat** (Enter uloží,
  Esc zruší), **Delete nebo 🗑 Smazat objekt** = objekt zmizí, **rozvaděče se
  nikdy nemažou** — přejdou do „Bez objektu"; obojí se ZPĚT i Ctrl+Z. Pravý klik
  na objekt: Sbalit, Přejmenovat, Smazat, Nový objekt. Delete na řádku
  rozvaděče = smazat rozvaděč (s dotazem a ZPĚT). Sbalení jen v paměti.
- **Hledání** najde i název objektu (`DOK_TYPY.rozv.hledat`); při hledání je
  všechno rozbalené a skupiny bez nálezu se schovají.
- `DOK_TYPY.rozv.cist` **začíná kopií otevřených dat** — co formulář nemá
  (`napajenZ`, `zdrojRevize`), se uložením neztratí.

Test: `testy/test-rozvadec-objekty.js` (28 kontrol — tažení, menu, pole
v hlavičce i nový objekt z něj, strom napájení, zámek pořadí, sbalení, hledání,
F2 / dvojklik / Esc, Delete se ZPĚT a Ctrl+Z, záloha a obnova, data revizí
bajtově stejná, telefon). V `test-mobil.js` stav „rozvaděč – seznam s objekty".

### Zakreslení z revizní zprávy (2026-10-19)

Pokyn uživatele: rozvaděče, které už jsou popsané v revizní zprávě, se nemají
skládat znovu ručně. Na seznamu vedle hlavní akce **obrysové tlačítko
„📋 Zakreslit z revizní zprávy"** (`DOK_TYPY.rozv.zRevize`, `.dok-druha-akce`,
na telefonu pod hlavní akcí přes celou šířku) → okno `#modal-rz-zrevize`.

- **Krok 1 — zpráva:** jen zprávy **elektro** z archivu (`rzzZpravy`; LPS,
  stroje ani spotřebiče ne), od nejnovější, hledání (ev. číslo, místo, adresa,
  provozovatel, **názvy rozvaděčů**), filtr roku. Zpráva bez rozvaděčů je šedá.
- **Krok 2 — rozvaděče:** zaškrtávátka (název, umístění, počet obvodů,
  „napájen z …", navržená skříň), „Označit vše", **„Zařadit do objektu"**
  (nový objekt předvyplněný místem revize, nebo existující — objekt téhož
  jména se předvybere, nebo bez objektu), poznámka ke skříni, **výběr řady
  výrobce** (jen když data výrobce nabízejí víc řad — předvolená je řada
  napsaná ve značce „OEZ LTN", jinak ta s nejvíc shodami), **souhrn**
  („11 přístrojů: 5 podle dat …, 2 obecných …, 4 bez značky · ⚠ 3 k doplnění")
  a „✓ Zakreslit vybrané (N)".
- **Po zakreslení** seznam s rozbaleným objektem a hláška se **ZPĚT / Ctrl+Z**
  (smaže zakreslené rozvaděče i nově založený objekt).
- **Archiv se JEN ČTE** (`dokKopie(z.data)`) — data revizí po zakreslení
  bajtově stejná (test).

**Převod (`rzzPrevod`, nic se nevymýšlí):**
- Hlavička: `oznaceni` = název rozvaděče, `stavba` = místo revize,
  `investor` = provozovatel (1. řádek název, další adresa, řádek „IČ: …" →
  IČO, jinak `provozovatel_ico`), `misto` = umístění + adresa zprávy,
  `privodKabel` = text Přívod, `privodIn` jen když jde z hlavního jističe
  přečíst číslo, `soustava` jen při **jednoznačné** shodě s `ROZV_SOUSTAVY`
  (`rzzSoustava`; víc soustav a rozvaděč má 3pólový přístroj → ta 3f, IT nic),
  `pozn` = **jiné řádky** zprávy (nepřevádějí se na přístroje), `zdrojRevize =
  { uid, ev_cislo, rozvUid, datum, zakresleno }` → v hlavičce nenápadně
  „📋 Zakresleno ze zprávy RE-26-0012 (19. 10. 2026)".
- Řádky (`rzzRadekPozadavek`): obvod → **jistič** (In z `a`: „16", „16 A",
  „3x16A", „1×20"; charakteristika z `ch`), `ch` gG/gL/aM → **pojistkový
  odpínač** (vložka do poznámky přístroje), `ch` „B/A" s IΔn → **RCBO**,
  hlavička chrániče → **chránič** (IΔn „0,03" A → 30 mA, typ AC/A/F/B) nebo
  RCBO („B/A"). Podřádky chrániče a prázdné řádky se přeskočí. Vývod = název
  obvodu, kabel ze sloupce Kabel (typ + průřez), fáze L1–L3 u 1pólových,
  označení automaticky v pořadí tabulky.
- **Póly jen z dat** (`rzzPoly`: „3x16", „1×", „4P", „1+N"); jinak
  nejčastější provedení kategorie (`RZZ_POLY_VYCHOZI`) a upozornění
  „doplňte póly". Chybí In → „doplňte jmenovitý proud".
- **Značka = výrobce** (`rzzVyrobce`: bez háčků a velikosti písmen, známí
  výrobci z knihovny i `RZZ_ZNAMI`, aliasy `RZZ_ALIAS`, zbytek = řada).
  Knihovna (`rzzShoda`: kategorie + póly + In + charakteristika, u chráničů
  IΔn + typ): shoda u výrobce → **kopie jeho dat** (ve zvolené řadě);
  výrobce bez dat → **obecná vestavěná položka** s výrobcem ze značky
  a upozorněním „doplňte typ – data výrobce nejsou v knihovně" (výrobce
  s daty, ale bez shody → „…shodný přístroj není"); prázdná značka →
  obecná bez výrobce; bez jakékoli shody → položka **z údajů zprávy**
  (1 modul na pól, neověřená, `knih` prázdné).
- **Upozornění** = `prvek.upoz` (pole textů): oranžové „!" v čelním pohledu
  (ne v PDF), ve vlastnostech pruh s „✓ Hotovo" (`tdRUpozHotovo`).
- **Skříň — návrh** (`rzzSkrin`): nejmenší **vestavěná nástěnná nebo
  stojanová** (domovní plast → oceloplech → průmyslové, `rzzSkrineNavrhu`;
  historické a vlastní se jen nabízejí), do které se přístroje vejdou
  s rezervou ~20 % (`RZZ_REZERVA`) a skupiny chrániče zůstanou celé
  (`rzzVejdeSe` → `rzzSkladat().cele`). **Když se nevejde nic** → vlastní
  velikost (`rzzVlastniVelikost`: 24 modulů v řadě, řad tolik, aby zbyla
  rezerva; přes 20 řad 36/48/72 modulů). Nadřazené chrániče přes
  `rozvNadrazeneAuto`.
- **Skládání do řad** (`rzzSkladat`, připomínka 2026-10-20 — budova s 86
  obvody přeplnila poslední řadu): skupina chránič + obvody jde do řady
  **celá**, když se vejde do zbytku řady; jinak celá do další řady; delší
  než celá řada se **rozdělí** (chránič první, obvody pokračují v další
  řadě). Nejdou-li skupiny poskládat celé a celkem se přístroje vejdou,
  poskládají se jednotlivě — **dokud je jinde volno, nic se nepřeplní**.
  Přeplní se (poslední řada) jen to, co se do skříně celkem nevejde.
- **Výběr skříně v kroku 2** (2026-10-20): u každého vybraného rozvaděče
  rozbalovátko „🗄 Skříň" (`data-rzz-skrin`) s předvybraným návrhem
  („(návrh)") a stavem „✓ vejde se · obsazeno 8 z 12 M" / „⚠ nevejde se…";
  volby ve skupinách (`RZZ_SKUPINY_SKRINI`) **Domovní plastové ·
  Oceloplechové · Průmyslové · Historické (ČSSR) · Moje vlastní** (prázdná
  skupina „(zatím žádné)") a na konci **„＋ Vlastní velikost…"**. Nad
  seznamem věta „…Skříň můžete kdykoli změnit v editoru rozvaděče
  (Vyměnit skříň)." Pod seznamem nenápadně **„Použít pro všechny:
  [skříň]"** (`#rzz-skrin-vse`). Volby v `__rzZR.volba[uid]` (nic = návrh,
  id knihovny, `@vlastni` + `__rzZR.vlastni[uid]`), do převodu jdou jako
  `volby.skrine` (`rzzVolbySkrini` → `rzzSkrinZvolena`). Když se nevejde
  nic, je předvybraná vlastní velikost **oranžově** (`.rzz-skrin-vlastni`)
  s formulářem a dopočtenými hodnotami.
- **Vlastní velikost** (`rozvVelikostHtml` / `rozvVelikostCist` /
  `rozvVelikostSkrin`, totéž v kroku 2 pod rozvaděčem i v okně editoru):
  **řady × moduly**, nebo u starých rozvaděčů bez modulů **počet DIN lišt
  × délka lišty v mm** → moduly = ⌊mm / 17,5⌋ (do poznámky skříně „DIN
  lišty 3 × 420 mm"); materiál, provedení, typ skříně, název (prázdný =
  „Vlastní velikost R×M modulů"), **„Uložit do mé knihovny"** (zdroj
  `vlastni`, příště pod „Moje vlastní"). Kontrola přes `rozvValidovat`.
  Psaní do formuláře v kroku 2 jen přepočítá stav (`rzzStavAktualizovat`),
  formulář se nepřekresluje (kurzor zůstane). Neplatná vlastní velikost
  zakreslení zastaví s hláškou.
- **Soustava:** není-li ze zprávy jednoznačná, rozvaděč dostane
  `data.upoz = ['doplňte soustavu']` — krok 2 i hláška to spočítají,
  v editoru je hlavička otevřená s oranžovým pruhem (`.rz-hl-upoz`, „✓ Hotovo"
  = `tdRHlUpozHotovo`) a oranžovým polem Soustava, souhrn hlavičky začíná ⚠.
  Výběr soustavy upozornění schová a `cist` ho z dat smaže.
- **Napájení:** přístroj, který ve zprávě napájí jiný rozvaděč, dostane
  `napaji = [uid dokumentu]` (vlastnosti „→ napájí: RS1"), napájený rozvaděč
  `napajenZ = { uid, ozn, nazev }` (hlavička „⚡ Napájen z RH (-FA2)",
  seznam strom napájení). Nezakreslený rodič zůstane jen jménem.

Test: `testy/test-rozvadec-z-revize.js` (67 kontrol, vymyšlená revize:
RH → RS1, RS2; chránič s obvody; RCBO; 3x16A; pojistka gG; jiný řádek;
obvod bez čitelného In; zpráva LPS a stroje se v nabídce neobjeví; vymyšlený
„Výrobce A" s řadami R1/R2 v knihovně testu; skládání (chránič +
15 obvodů ve 4×18, skupiny celé, přeplnění jen co se nevejde), nabídka
skříní, „Použít pro všechny", vlastní velikost z DIN lišt s uložením do
knihovny, soustava, vymyšlená administrativní budova se 72 a 300 obvody,
okno vlastní velikosti v editoru). V `test-mobil.js` stavy „rozvaděč –
zakreslit z revizní zprávy, krok 1 / 2", „…krok 2 s vlastní velikostí
skříně", „vlastní velikost skříně (okno v editoru)" a „editor, sbalený
informační pruh, karta Skříně".

### Vlastní položky a import (část 2)

- **„＋ Vlastní přístroj / skříň"** (v editoru pod knihovnou, na seznamu ve
  sbalené knihovně) → okno `#modal-rz-polozka`; parametry podle kategorie
  (`ROZV_KAT[].pole`), šířka a u skříně řady + moduly povinné, zaškrtávátko
  „Údaje jsou ověřené…". Kontrola je **jedna funkce pro formulář i import:
  `rozvValidovat(raw)`** → `{ polozka, chyby }`. Úprava a smazání (se ZPĚT)
  ve správě knihovny; **navržené rozvaděče se nezmění** (mají kopii).
- **Import:** soubor přetažený na vyznačenou plochu `#rz-drop` (posluchače
  zastaví obecný import zálohy/zprávy) nebo „Vybrat soubor…". **Vždy se
  nejdřív ukáže náhled** (`#modal-rz-import`: kolik položek, nových /
  aktualizovaných, chyby PO ŘÁDCÍCH, neznámé sloupce, ukázka) a uloží se až
  po „✓ Uložit do knihovny (N)" — chybné řádky se přeskočí, uložení jde
  vzít ZPĚT. **Totožnost** = druh + kategorie + výrobce + typ (bez typu
  název) → shoda položku aktualizuje, nic se nezdvojí. Importované mají
  zdroj `import`. Data jen v prohlížeči, **nikdy v repozitáři**.
- **Formát CSV** (šablona „⬇ Prázdná šablona CSV" = jen hlavička, UTF-8
  s BOM, středníky): sloupce `druh;kategorie;nazev;vyrobce;rada;typ;poly;in;
  charakteristika;icn;icu;ics;icw;idn;typ_chranice;trida_spd;up;sirka_moduly;
  sirka_mm;vyska_mm;hloubka_mm;uzitna_sirka_mm;uzitna_vyska_mm;pv;ue;vykon;
  u_vstup;u_vystup;i_vystup;nastaveni;
  provedeni;material;typ_skrine;rady;moduly_v_rade;ip;ik;ina;penc;rozmery;
  trida_ochrany;overeno;poznamka;uc;kontakty;ie_ac1;pe_ac3_kw;rozsah_nastaveni;
  prislusenstvi_k;montaz;typ_prislusenstvi` — **šablona 51 sloupců** (sloupce
  `icw`, `*_mm` a `nastaveni` přibyly s PSC v etapě 5a, `vykon;u_vstup;
  u_vystup;i_vystup` 2026-10-22, osm sloupců ovládacích obvodů od `uc` po
  `typ_prislusenstvi` 2026-10-29 — **staré CSV se 43 i 50 sloupci se načte
  beze změny**). Pořadí ani všechny sloupce nejsou
  povinné, hlavička se porovnává bez háčků a velikosti písmen (`ROZV_CSV`).
  Oddělovač `;`, `,` nebo tabulátor se pozná sám, uvozovky podle CSV,
  kódování UTF-8, jinak windows-1250 (CSV z českého Excelu).
  - `druh` = `pristroj` / `skrin` (prázdné: skříň, když má řady a nemá
    kategorii), `kategorie` = kód (QM, FA, FI, FI/FA nebo RCBO, AFDD, SPD,
    FU, KM, KT, KA, PJ, HL, SF (i SB — tlačítko), MS, PRISL, VNEJSI, X, REZ,
    TR, ZD, XS, JINE; i s pomlčkou; neznámá kategorie řádek přeskočí) nebo
    české slovo (jistič, chránič, svodič přepětí, stykač, transformátor,
    trafo, zdroj, napájecí zdroj, zásuvka, ostatní…), `poly` = 1, 1+N, 2, 3, 3+N,
    4 (projde i „1P", „3P+N"), `in` A, `icn/icu/ics` kA, `idn` mA, `up` kV,
    `pv` W/pól při In (u TR, ZD, JINE celkem za přístroj), `ue` V,
    `vykon` VA u transformátoru / W u zdroje, `u_vstup` a `u_vystup` text
    („230", „8/12", „24 DC"), `i_vystup` A — **čísla s čárkou i tečkou,
    jednotka za číslem se toleruje** („16 A", „16 VA"), `charakteristika` B/C/D/K/Z,
    `typ_chranice` AC/A/F/B, `trida_spd` T1, T2, T3 nebo kombinace (T1+T2),
    `sirka_moduly` povinná u přístroje (desetinná), u skříně povinné `rady`
    a `moduly_v_rade`, `provedeni` nástěnná/zapuštěná/polozapuštěná/dutá
    stěna/stojanová,
    `material` plast/oceloplech, **`typ_skrine` domovni / prumyslova /
    historicka** (i s háčky a velkým písmenem; prázdné nebo soubor bez
    sloupce = domovní, jiný text = chyba řádku), `trida_ochrany` I/II,
    `overeno` ano/ne, `uc` napětí cívky (text), `kontakty` („2Z", „1Z1V",
    „1P"), `ie_ac1` A, `pe_ac3_kw` kW, `rozsah_nastaveni` text,
    `prislusenstvi_k` řady, ke kterým se příslušenství hodí (prázdné =
    univerzální), **`montaz`** = `lista` / `bok vlevo` / `bok vpravo` /
    `dvere` / `mimo` (projde i „din", „levý bok", „na dveře", „mimo
    rozvaděč"; jiný text = „výrobce neuvádí"), **`typ_prislusenstvi`** —
    u PRISL `nap` (napěťová spoušť), `podp` (podpěťová), `pom` (pomocný
    kontakt), `sig` (signalizační), `pohon` (motorový pohon); u VNEJSI
    `hrib` (vyrážecí tlačítko), `tlacitko`, `hdo`, `termostat`, `cidlo`,
    `vystup`, `jine` — kód i celé české jméno; prázdné = odvodí se z názvu.
  - **Data výrobců (`knihovna_vyrobcu`) do repozitáře nikdy** — jde
    o interní soubor, který se importuje přetažením; v testech jen vymyšlení
    „Výrobce A / B“.
- **Konvence značení** (uživatel 2026-10-27 a 2026-10-29): **-QH** hlavní
  vypínač (víc → -QH1, -QH2…), **-Q** ostatní vypínače a odpínače, **-QM**
  motorový spouštěč (MS), **-KM** stykač, **-KT** časové relé / hodiny,
  **-KA** relé, **-SB** tlačítko / ovladač / přepínač i vyrážecí tlačítko
  mimo rozvaděč, **-HL** kontrolka, **-X** svorky; jističe -FA, chrániče -FI,
  RCBO -FI/FA, pojistky -FU. Starší rozvaděč s -QM u vypínače se sám
  nepřeznačí (viz „Vypínače: -QH hlavní, -Q ostatní“).
- **Formát JSON** = export „⬇ Export mé knihovny (JSON)":
  `{ "_format": "revize-el-knihovna-rozvadecu", "_version": 1,
  "pristroje": [ … ], "skrine": [ … ] }`, položky s vnitřními klíči (výš).
  Import bere i holý seznam položek. `TYPY_SOUBORU` zná `text/csv`.

### Dokumenty z návrhu — etapa 2 (2026-10-20, blok „DOKUMENTY Z NÁVRHU")

Zadání uživatele: z navrženého rozvaděče výrobní štítek, EU prohlášení
o shodě, protokol o kusovém ověření a technické údaje. **Texty jsou
z rešerše norem, kterou dodal uživatel** (ČSN EN IEC 61439-1 ed. 3, -3 ed. 2,
NV 118/2016 Sb.) — **nic se nedoplňuje z hlavy, normy samotné nikdo
nečetl.** Co rešerše uvádí jen z paměti, má ve formuláři štítek
**„čeká na ověření v ČSN"** (`rozvCeka()`, do PDF nejde): RoHS (NV 481/2012,
ČSN EN IEC 63000), značka třídy II, krytí IP, IK, umístění, stupeň
znečištění, rozměry, 11.4 (způsob ověření celistvosti PE), 11.9 zkušební
napětí (tab. 8), kvalifikace podle NV 194/2022 Sb. **Naměřené hodnoty
a výsledky zkoušek program nikdy nevymýšlí.**

- **Editor má nahoře přepínač „🧩 Návrh | 📄 Dokumenty"** (`.rz-zal`,
  `rozvZalozkaNastavit`, `__rz.zalozka` — jen v paměti; nové otevření
  začíná na Návrhu, překreslení téhož otevřeného rozvaděče záložku drží).
  Na záložce Dokumenty klávesy návrhu neplatí (`rozvEditorAktivni`).
  Obsah záložky se kreslí při každém přepnutí z aktuálního `cist()`
  (`rozvDokHtml`), takže vidí i neuložené změny návrhu.
- **Záložka Dokumenty:** jedna hlavní akce **„📄 Vygenerovat dokumentaci
  (PDF)"**, pod ní zaškrtávátka co do PDF patří (`dokVyber`: čelní pohled
  a seznam · technické údaje · prohlášení · protokol; chybí = vše),
  **„🏷 Tisk štítku"** zvlášť (od v9.128 spolu s „🏷 Tisk popisků přístrojů"
  jako obrysová zelená tlačítka `.rz-dok-tisk2` — drobná čárkovaná technik
  přehlédl; menší než hlavní akce, na telefonu přes celou šířku), řádek **„Chybí: …"** s odkazy na pole
  (`rozvDokChybi`: výrobce, adresa, výrobní číslo, typ, datum výroby, InA,
  Un). Oddíly sbalitelné: Výroba a značení · Technické údaje · Prohlášení ·
  Kusové ověření. Lištové „📄 Náhled PDF" dělá totéž co hlavní akce.
- **Data (vše VOLITELNÉ, starý rozvaděč se načte beze změny — test):**
  `rezim` ('DBO'; PSC v etapě 5), `rohs`, `dokVyber`, `vyroba {cislo, typ,
  datum}`, `tech {un, fn, sit, ina, ik, trida, umisteni, znec, rdf, rozmery,
  hmotnost}`, `stitek {vel, kusu, rozsirena, tridaII}`, `prohl {cislo,
  overeni, otepleni, misto, datum, jmeno, funkce, razitko}`, `ko {cislo,
  v {k11_2…}, p {k11_2…}, metoda, a {u, t, i, v}, b {u, l1, l2, l3, n},
  pomocne, pristroje [], zapojil, zkousel}`. Vše v dokumentu rozvaděče
  (úložiště tvorby dokumentace) — **žádný nový klíč úložiště**.
- **Odvozené hodnoty se ukládají PRÁZDNÉ** (`rozvDokOdvozene`, pole mají
  `data-odv`, `cist` uloží '' když se hodnota rovná odvozené) — mění se
  s návrhem (přejmenování → typ, soustava → Un / druh sítě, skříň → IK,
  třída, rozměry, výrobní číslo → PS-… / KO-…, profil → jméno a místo,
  přístroje → poznámky protokolu). Přepsaná hodnota se uloží a platí.
  Tiskne se `rozvDokEff(d)`.
- **Icc, krytí a výrobce jsou v hlavičce** — v Dokumentech jsou zrcadlová
  pole (`data-zrc`), která píšou do téhož pole hlavičky (žádná druhá hodnota).
- **Výrobní číslo** = vlastní řada rozvaděčů `RRRR-NNNN` (`rozvVyrDalsi`,
  max + 1 v letošním roce, s čísly zpráv nesouvisí), předvyplní se při
  otevření Dokumentů a uloží s první změnou, ⟳ přidělí volné, jde přepsat,
  duplicitu ohlásí řádek pod polem.
- **Štítek** (jako tabulka, viz oddíl níž; `rozvStitekVykreslit`, vlastní náhled v `#screen-dok-pdf`,
  `__dokPdf.nazev`): skutečná velikost v mm na A4 (90 × 45 výchozí, 70 × 35,
  100 × 60), počet kusů, ořezové značky, pokyn „Tiskněte ve skutečné
  velikosti (100 %)" s kontrolní úsečkou 50 mm. Povinné: výrobce + kontaktní
  adresa, typ, výr. č., rok/měsíc, „ČSN EN IEC 61439-3 (IEC 61439-3)", CE,
  InA (u DBO vždy). Rozšířená část (výchozí zapnutá): druh sítě s Un a fn,
  Icc, IP, třída; značka třídy II jen při zaškrtnutí a třídě II. **CE kreslí
  `rozvCeSvg`** podle konstrukční mřížky **přílohy II nařízení (ES)
  č. 765/2008** (opraveno 2026-11-03 podle nákresu od uživatele; jednotka =
  R/10): každé písmeno mezikruží R 10 / r 7, svislý řez 1 vpravo od středu,
  středy C a E 17 od sebe, příčka E tloušťky 3 od vnitřní kružnice po 1
  vlevo od středu, šířka = 1,4 × výška, výška ≥ 5 mm; žádný obrázek. Dřív
  byl řez 5 za středem, písmena 20,8 od sebe a příčka přes střed — hlídá
  test (body uvnitř/vně tvarů). Písmo se zmenší, dokud se obsah nevejde.
- **Prohlášení** (`rozvPdfProhlaseni`): vzor přílohy č. 4 NV 118/2016 —
  7 bodů a „Podepsáno za a jménem:" **doslova**; bod 5 NV 118/2016 a 117/2016
  (+ 481/2012 jen s RoHS), bod 6 normy ed. 3 / ed. 2 (+ ČSN EN IEC 63000 jen
  s RoHS) — u norem se „harmonizovaná" nepíše, jen nadpis bodu; bod 7
  ověření návrhu, oteplení (obojí prázdné, nic se nevymýšlí; od etapy 4 navíc odkaz na výpočet oteplení, když vyhovuje) a odkaz na
  protokol kusového ověření. Razítko a podpis z profilu, když jsou nahrané
  a zaškrtnuté.
- **Protokol o kusovém ověření** (`ROZV_KO_POLOZKY`, `rozvPdfProtokol`):
  9 položek čl. 11.2–11.10 se způsobem S / S/P / P, výsledky prázdné,
  poznámky z návrhu. „✓ Všechny prohlídky (S) vyhovují" vyplní jen prázdné
  položky se způsobem S (11.2, 11.5, 11.7), se ZPĚT. 11.9: metoda A (napětí
  NEpředvyplněné — tab. 8 jen z paměti, doba 1 s, vybavovací proud ≥ 3,5 mA)
  nebo B — **nabídne se jen při přívodním přístroji (-QM, jinak přívod)
  do 630 A a Un do 500 V** (`rozvKoMetodaB`); izolační odpory se jen porovnají
  s ≥ 1 MΩ a obarví (`rozvIsoStav`). Pomocné obvody, měřicí přístroje
  (kopie z profilu), podpisy „Zapojení provedl" a „Zkoušku provedl".
- **Technické údaje** (`rozvPdfTech`): jen vyplněné řádky.
- **PDF:** `dokPdfVykreslit` umí blok `strana: 'sirka' | 'vyska'` (+ `zahlavi`)
  = nová strana s orientací a záhlavím — čelní pohled a seznam na šířku,
  technické údaje, prohlášení a protokol každý od nové strany na výšku se
  záhlavím „výrobce · Výrobní číslo". Prázdná první strana se jen přestaví.

### Štítek jako tabulka, popisky pod přístroje, mix výrobců (v9.127)

Uživatel porovnal štítek s elektro-konstrukt.cz: obsahově úplný, ale „sedm
řádků textu s prázdnou spodní polovinou".

- **Štítek = tabulka s popsanými políčky** (`rozvStitekTabulkaHtml`, výchozí;
  `d.stitek.styl` = `'jednoduche'` vrátí původní řádky textu
  `rozvStitekJednoducheHtml` — volba „Rozvržení štítku"; chybí = tabulka).
  Tenká mřížka, v každém políčku drobný šedý popisek (česky, plnými slovy)
  a tučná hodnota. Řádky: **Výrobce** (název, pod ním adresa · IČO) + **CE**
  (a logo) · Typové označení + **Označení rozvaděče** (nové, `d.oznaceni`) ·
  Výrobní číslo + Datum výroby (RRRR/MM) · Jmenovité napětí a kmitočet +
  Soustava · Jmenovitý proud InA + Zkratová odolnost Icc · Krytí IP +
  Třída ochrany · spodní pás „ČSN EN IEC 61439-3 (IEC 61439-3)" beze změny.
  **Obsah je přesně ten, co štítek tiskl dřív** — nové je jen označení
  rozvaděče a logo. Prázdné nepovinné políčko se nekreslí a soused se
  roztáhne (Icc, IP, třída, soustava, označení); prázdné povinné = tečky.
- **Velikosti** (`ROZV_STITKY[].tab`): 90 × 45 CE 8 mm, 100 × 60 CE 11 mm,
  **70 × 35** CE 5,5 mm a úspornější řádky — soustava + napětí + kmitočet
  v jednom políčku, InA · Icc · Krytí IP · Třída v jednom řádku (jinak by
  písmo kleslo pod 5 pt). Řádky se roztahují do výšky štítku (`flex:auto`).
- **Písmo se zmenšuje, dokud se KAŽDÉ políčko nevejde** (`rozvStitekVejde`:
  výška i šířka políčka, popisek na jednom řádku), **nikdy pod 5 pt**
  (`ROZV_ST_MIN`). U 70 × 35 se pak zkusí vynechat adresu výrobce; nevejde-li
  se ani tak → hláška „Pro tolik údajů zvolte větší štítek" (i v liště
  náhledu). Políčka mají `justify-content:safe center` — při obyčejném
  `center` přetéká obsah i nahoru a `scrollHeight` to nepozná.
- **Logo výrobce** (nepovinné): v oddílu Výroba a značení „📂 Nahrát logo…",
  PNG/JPG, zmenší se na nejvýš 400 px (`rozvLogoZmensit`, PNG zůstane PNG),
  uloží se do **`STORE.technik.logo`** (klíč v technikovi, ne nový klíč
  STORE — jde se zálohou, `ulozitTechnika()` ho nepřepíše). Na štítku
  vlevo od CE, nejvýš tak vysoké jako CE; zaškrtávátko `stitek.logo`
  (chybí = tisknout), „🗑 Odebrat logo" se ZPĚT. Řádek s nahráním má
  `data-dk-mimo` (výběr souboru není změna dokumentu).
- **Popisky pod přístroje** („🏷 Tisk popisků přístrojů" vedle Tisku štítku,
  `rozvPopiskyVykreslit`, a zaškrtávátko `dokVyber.popisky` = i do PDF
  dokumentace za ostatní strany přes obecný háček `DOK_TYPY[typ].pdfNavic`;
  výchozí vypnuté). Pro každou řadu s přístroji **jeden pásek přesně
  široký jako řada** (moduly × 17,5 mm, `rozvPopiskyRady`), výška
  `d.popisky.vyska` 9 / 12 / 15 mm (výchozí 12). Políčko přístroje má jeho
  šířku: označení, název vývodu, hodnota (`rozvPopiskaHodnota`: B16,
  40A/30mA, B16/30mA u RCBO, 40 A u QM a pojistek). Rezerva a volné místo
  = prázdná políčka (volno po modulech, čárkovaně). Text se zalomí,
  zmenší (nejvýš na 72 %) a pak zkrátí „…" — **nikdy nepřeteče**. Listy na
  šířku (`a4-landscape rz-popisky-list`), ořezové značky, pokyn a úsečka
  50 mm. **Pásek delší než list** (nad 259 mm, tedy 18 a 24 M) se rozdělí
  po políčkách s **překryvem jednoho políčka** (`rz-pp-prekryv`, šrafované)
  a značkou „pokračuje ▶" (`rozvPopiskyCasti`).
- **Přístroje různých výrobců** (`rozvVyrobciMix`): v souhrnu rozvaděče
  (vlastnosti bez výběru) jeden nenápadný řádek „Přístroje 3 výrobců: OEZ
  (12), ABB (2), Hager (1)"; klepnutí na výrobce jeho přístroje v pohledu
  vybere (výběr víc přístrojů, viz níž). Obecné vestavěné („obecný") a rezervy se
  nepočítají. Jen informace — nic neblokuje a do PDF nejde.
- Data (vše volitelné): `stitek.styl`, `stitek.logo`, `popisky.vyska`,
  `dokVyber.popisky`. Rozvaděč uložený bez těchto údajů (starší podoba dat z vývoje) se načte beze změny (test).

Test: `testy/test-rozvadec-dokumenty.js` (71 kontrol — k tomu: tabulka
s popsanými políčky a hodnotami, popisky 5–7,2 pt, CE ≥ 8 mm, všechny tři
velikosti bez přetečení po políčkách, 70 × 35 s 12 kusy a třídou II,
Icc prázdné = políčko chybí, bez rozšířené části, jednoduché rozvržení,
přeplněný štítek → hláška a nikdy pod 5 pt, logo 900 → 400 px do profilu
a zálohy a na štítku ≤ CE, popisky byt 3+1 (3 × 210 mm, šířky políček,
hodnoty, rezerva, dlouhý název, 9 mm), 6 × 24 rozdělené s překryvem,
popisky v PDF dokumentace, mix výrobců, rozvaděč ve starší podobě dat). V
`test-mobil.js` stavy „…popisky pod přístroje", „…výrobní štítek,
jednoduché rozvržení" a „…vlastnosti s přístroji různých výrobců".

Test etapy 2: `testy/test-rozvadec-dokumenty.js` (50 kontrol, byt 3+1 —
záložky, předvyplnění a prázdné odvozené hodnoty, zrcadlo, výrobní číslo,
štítek v mm s CE, 70 × 35 s 12 kusy a třídou II, prohlášení doslova a RoHS,
protokol, metoda B do 630 A, technické údaje, celé PDF, starý rozvaděč beze
změny, polozapuštěná, data revizí beze změny, telefon). V `test-mobil.js`
stavy „rozvaděč – záložka Dokumenty…", „…kusové ověření, měření izolačního
odporu" a „…výrobní štítek". **`test-rozvadec.js` upraven:** PDF etapy 1
kontroluje jen čelní pohled a seznam (`dokVyber`).

### Schéma zapojení — etapa 3 (v9.127, blok „SCHÉMA ZAPOJENÍ")

Zadání uživatele: výkres jako od projektanta (vzor ELMER, rozvaděč RS),
generovaný z návrhu. **Editor má tři záložky „🧩 Návrh | ⚡ Schéma |
📄 Dokumenty"** (`rozvZalozkaNastavit('sch')`; klávesy návrhu platí jen na
Návrhu — `rozvEditorAktivni`). **Nic se nevymýšlí** — hodnoty jen z návrhu,
co chybí, je prázdné, „L?" nebo „–".

- **Kreslí JEDNA funkce `rozvSchemaListy(d)` pro náhled i PDF** → `[{ g, svg }]`,
  každý list samostatné SVG **v mm** (A4 297 × 210, A3 420 × 297, `d.schema.format`).
  **Jen jednoduché prvky** (line, rect, path, circle, ellipse, text s výslovným
  stroke/fill — pomocníci `rsCara`, `rsObd`, `rsKruh`, `rsCesta`, `rsText`),
  **žádné třídy, style, filtry, masky, foreignObject, image** (test to hlídá),
  písmo `RozvSchema`, svislé texty `rotate(-90)`. `data-puid` (klik),
  `data-znacka`, `data-ram`, `data-razitko` jsou jen atributy pro náhled a test.
- **Rám se zónami** (`rsRam`: 1–8 nahoře i dole, A–F vlevo i vpravo) a **rohové
  razítko** (`rsRazitko`, 128 × 36 mm vpravo dole): Vypracoval (profil), Datum,
  Akce (= stavba), Investor (= odběratel), Název výkresu, Projekt, Zakázka,
  Soubor (název PDF), Listů N, Výkres i — na **každém** listu.
- **List 1** (`rsListOsazeni`): vlevo osazení = **`rozvSvg(rz, { osazeni: true })`**
  (žádný nový kreslič — černobílý režim bez obalu `<svg>`, svislé označení,
  rezerva i volné místo v řadě přeškrtnuté úhlopříčkou), nad ním
  „Rozvodnice R×M modulů, IP…, třída …, rozměry …"; vpravo **tabulka 12 řádků**:
  Rozvaděč, Rozvodná soustava, Ochrana před nebezpečným dotykem (odvozená
  `rsOchranaOdv`: „automatickým odpojením od zdroje" + „; doplňková ochrana
  proudovým chráničem 30 mA", když je v návrhu chránič ≤ 30 mA — **bez čísla
  normy**), Typ, Provedení, Přívod / vývody, Rozměr, Krytí, Vnější vlivy,
  Pi, Pm, Hmotnost. Prázdné řádky zůstanou prázdné.
- **Listy 2…N — jednopólové schéma** (`rsListSchema`, geometrie `rsGeom`):
  čárkovaný obrys „Rozvaděč RH1" (přívod i vývody ho kříží), fázová sběrnice
  nahoře se značkami /// a textem soustavy, N a PE sběrnice dole přes celou
  šířku. **Přívod** (první list) vlevo: kabel `privodKabel privodPrurez`,
  „z RH1 (-FA3)" u napájeného rozvaděče, **čárkovaný „Elektroměrový rozvaděč"
  s předřazeným jističem jen při vyplněném `privodJistic`** (hlavička,
  + `privodIn`), **první hlavní vypínač (QM) na přívodu**. **Chránič** visí
  z L, má vlastní sběrnici skupiny a vlastní N můstek s popiskem **„N-FI1"**;
  přístroje bez chrániče visí přímo z L. **Jističochránič (RCBO) má vlastní
  průchozí N** — N vývodu vede čárkovaně z jeho výstupu (popisek „N-FI/FA1"),
  ne ze společné sběrnice; přes ni přechází bez tečky (připomínka uživatele
  2026-11-09 podle výkresu kolegy: N ze sběrnice by šel mimo součtový
  transformátor a RCBO by vybavil). Prázdná soustava v hlavičce = upozornění
  v řádku „Ve schématu chybí" (na sběrnici by zůstalo jen „50 Hz"). Každý vývod = jeden sloupec 11 mm: značka se svorkami 1/2,
  označení nad ní, svisle hodnota (B16 6 kA, 40 A 30 mA typ A…) a typ, L plnou
  čarou ven, **N a PE čárkovanými odbočkami**, lomítka podle počtu vodičů,
  svisle „L1 · CYKY-J 3×2,5" a název vývodu, dole **značka spotřebiče**
  (zásuvka / světlo / motor / jiné) nebo u `napaji` šipka a „RS1". Pod tím
  tabulka **OBVOD č.** (`x.obvod`) a **Pi /kW/** (`x.pi`, prázdné = „–").
  **1f bez fáze → červené „L?"**, 3f → „L1 L2 L3". **MET** vpravo jen při
  `schema.metKreslit` (řádky `schema.met`, uzemnění). Stykače, relé, hodiny,
  elektroměry, signálky, ovladače (`RS_RIDICI`) se **nekreslí** — první list má
  poznámku „Ovládací obvody nejsou na výkresu zakresleny…" s jejich značkami.
  Pořadí sloupců = pořadí čelního pohledu; obvody chrániče (`nadr`) jdou za
  svým chráničem (`rsModel`).
- **Zlom listu jen na hranici skupiny chrániče** (`rsRozlozit`); skupina delší
  než celý list se rozdělí a obě části mají odkaz **„-FI1 pokračuje na /3.1"**
  a **„-FI1 (pokračování z /2.8)"** (`/list.sloupec zóny`), sběrnice „L, N, PE
  pokračují na /3.1" / „L, N, PE z /2.8". A3 = víc sloupců na list (26 proti 15),
  **ne menší písmo**; spotřebiče na A3 nejvýš 50 mm pod rozvaděčem.
- **Značky** `RS_ZNACKY` (vlastní šablony ve stylu IEC 60617, svisle, horní
  bod 0;0, dolní 0;h, mm): jistič, chránič, RCBO, AFDD, SPD s uzemněním,
  pojistka, hlavní vypínač, stykač, relé, elektroměr, hodiny, signálka, svorka,
  zásuvka, svítidlo, motor (3~ u 3f), jiné, uzemnění. **Z QElectroTech nic
  (CC-BY).**
- **Záložka Schéma** (`rozvSchHtml`, `rozvSchKreslit` — kreslí se z aktuálního
  `cist()`, i s neuloženými změnami): hlavní akce **„🖨 Tisk schématu (PDF)"**
  (`tdRSchPdf` → `rozvSchemaVykreslit`, náhled v obrazovce PDF tvorby
  dokumentace), ◀ ▶ listy, − ＋ zoom, formát A4 / A3, řádek **„Ve schématu
  chybí: 3× fáze (…), 2× kabel (…)"** s odkazy, které přístroj vyberou
  (`rsChybi`), náhled se nedá upravovat — **klik na přístroj → Návrh s ním
  vybraným** (`rozvSchVybrat`). Sbalené „🏷 Razítko, tabulka údajů a MET":
  název výkresu, projekt, zakázka, ochrana, vnější vlivy, Pi, Pm, Kreslit MET
  + řádky. **Vlastnosti přístroje** (jen FA, AFDD, FI/FA, FU — `RS_OBVODOVE`):
  „Spotřebič ve schématu" (`podle názvu (zásuvka)` = předpověď
  `rsSpotrPredikce`: „zás…"/„zásuv…" → zásuvka, „svět"/„osvět" → světlo, jinak
  jiné; **předpověď se neukládá**, jen ruční volba), Obvod č., v „Dalších
  údajích" Pi.
- **Dokumenty:** zaškrtávátko **„schéma zapojení"** (`dokVyber.schema`, chybí =
  zapnuto) — v souhrnném PDF za čelním pohledem a seznamem jako celé listy
  (blok `{ cela: html }` v `dokPdfVykreslit`, bez záhlaví a patičky).
- **Data (vše VOLITELNÉ, starý rozvaděč se načte beze změny — test):**
  `d.schema = { format, nazev, projekt, zakazka, metKreslit, met: [řádky] }`,
  `tech.pi`, `tech.pm`, `tech.vlivy`, `tech.ochrana`, `privodJistic`, prvek
  `spotr`, `obvod`, `pi`. Odvozené (název „Rozvaděč RH1", projekt = stavba,
  zakázka = číslo, ochrana) se ukládají prázdné (`rozvSchOdvozene`, `data-odv`).
  **Zakreslení z revizní zprávy** vyplní `obvod` číslem řádku (sloupec Č.).

**PDF — vektorově** (ověřeno 2026-10-21): **svg2pdf.js 2.8.1 (MIT)** má peer
závislost jspdf ^2.0.0 a s programovým **jsPDF 2.5.1 funguje** beze změny
jsPDF. **Na cdnjs svg2pdf.js NENÍ** (v `cdnjs/packages` chybí), proto leží
s písmem **v repozitáři ve složce `vektor/`** (README tam: zdroj, licence):
`svg2pdf.umd.min.js` (z npm `svg2pdf.js@2.8.1/dist`, bez řádku sourceMappingURL)
a **Roboto Condensed** Regular + Bold (OFL 1.1) zmenšené `pyftsubset` na
latinku s háčky (33 kB každé). **Knihovna má přesto kontrolní otisk SRI**
(`VEKTOR_OTISK`, pokyn uživatele při přenosu do v9.127): `vektorNacist()` ho
nastaví skriptu jen přes http(s) — **z disku (`file://`, offline varianta ze
ZIPu) se otisk nenastaví**, kontrolu by tam prohlížeč neprošel. Soubor je
ověřený bajt po bajtu proti `svg2pdf.js@2.8.1` z registry.npmjs.org (otisk
balíčku sedí s registrem). **Při výměně souboru otisk přepočítat**
(`openssl dgst -sha384 -binary vektor/svg2pdf.umd.min.js | openssl base64 -A`),
jinak se schéma do PDF dá jen jako obrázek. Hlídá `test-sri.js` (otisk sedí,
o bit jiný soubor se nenačte, `file://` bez otisku) a `test-zip-kodu.js`
(`vektor/` v ZIPu bajtově shodné). Soubory jsou
**v `sw.js` URLS_TO_CACHE** (offline) a **v `ZIP_VLASTNI`** (záloha programu;
`testy/servery.sh` je kopíruje i do 8904). Na obrazovce totéž písmo přes
`@font-face RozvSchema`.
- `vektorNacist()` načte knihovnu a písma **až při prvním PDF se schématem**;
  `renderPagesToPDF` u stránek s `data-vektor` volá `vektorStrana()` — list
  na šířku se **otočí o 90° doleva na stránku na výšku** (jako ostatní listy na
  šířku), A3 (`.rz-sch-a3`) jde na stránku A3. jsPDF založený před načtením
  svg2pdf metodu `svg` v instanci nemá — bere se z `jsPDF.API.svg`.
  `window.__pdfVektor` = šlo to vektorově. **Když svg2pdf nejde načíst, list jde
  jako obrázek 300 dpi.** Výsledek: byt 3+1 na A3 = 35 kB, 60 vývodů = 63 kB,
  písmo vložené (CID TrueType), háčky jsou text (`pdftotext`).

Test: `testy/test-rozvadec-schema.js` (53 kontrol — záložky, hlavní akce,
list 1 s osazením a tabulkou, razítko a zóny, byt 3+1 (QM na přívodu, SPD,
sporák 3f, dva chrániče, RCBO, AFDD), spotřebič z názvu i ručně, 1f bez fáze,
napájení RS1, Pi a obvod, nic nepřetéká rám ani razítko, jen jednoduché prvky,
◀ ▶ a zoom, klik na přístroj i odkaz „chybí", vlastnosti, MET, předřazený
jistič, A3, vektorové PDF přes pdfinfo / pdffonts / pdftotext, souhrnné PDF,
skříň 6×24 se 60 vývody přes 4 listy s rozdělenou skupinou a odkazy oběma
směry, starý rozvaděč beze změny, data revizí, telefon). V `test-mobil.js`
stavy „…záložka Schéma, list 1", „…jednopólový list a údaje výkresu"
a „…náhled schématu (PDF)". **Upraveno ve stejném commitu:**
`test-rozvadec-dokumenty.js` (tři záložky, zaškrtávátko schématu, `pdfJen`
ho vypíná), `test-rozvadec.js` (PDF etapy 1 bez schématu),
`test-rozvadec-z-revize.js` (číslo obvodu).

### Symetrie fází a ověření oteplení — etapa 4 (v9.127, bloky „SYMETRIE FÁZÍ" a „OVĚŘENÍ OTEPLENÍ VÝPOČTEM")

Zadání uživatele. **Normu nikdo nečetl** — podklad je rešerše sekundárních
zdrojů (BEAMA, Hager CZ, Electrosuisse, IET, Schneider). Co z ní není ověřené
v ČSN, má ve formuláři `rozvCeka()` a v PDF se **neuvádí jako požadavek
normy**. **Pv přístrojů a Penc skříně se nevymýšlejí** — jen `p.pv` (W/pól při
In, kopie v rozvaděči), `skrin.penc`, nebo co technik zadá.

**Fáze** (`rozvFazeSouhrn(rady, mapa)`):
- Počítají se **jen vývody** (`rfVyvod` = `RS_OBVODOVE`: jistič, AFDD, RCBO,
  pojistka) — ne QM, SPD, chrániče, rezervy, svorky. 3f (`rsTrif`) na všech
  třech fázích. Zatížení = Ib, chybí-li, In (`rfProud`); ΣIn zvlášť.
- **Nesymetrie = (max − min) / průměr × 100 %**, vzorec s čísly v bublině
  (`rfNesVzorec`). **Mez z normy se nevymýšlí** — práh upozornění si technik
  zadá (`d.faze = { prah }`, ve vlastnostech „Nastavení"); nad prahem je
  ukazatel oranžový (`rz-faze-nad`).
- **Ukazatel v liště** nad čelním pohledem `#rz-faze-ukaz`:
  „L1 83 A · L2 93 A · L3 89 A · 11,3 %" (`rozvFazeUkazatel`, volá ho
  `rozvPohledVykreslit` i `rozvSvgPrekreslit`).
- **Panel „⚖ Fáze"** ve vlastnostech bez výběru (`rozvFazePanelHtml`): sloupce
  grafu, „Ib nevyplněno u N přístrojů – počítá se In", „bez fáze: N vývodů,
  X A — ukázat v pohledu" (`tdRFazeBez` je vybere), „⚖ Přefázovat…",
  „Barvy fází" (pruh dole na přístroji L1 hnědá / L2 černá / L3 šedá, jen
  v paměti `__rzFazeBarvy`, **do PDF ne** — `rozvSvg` jen bez `o.tisk`).
- **Přefázovat** (`rozvPrefazovatNavrh`): hladově největší zátěž na nejméně
  zatíženou fázi, pak doladění přesunem a výměnou dvojic. **Pod dvoupólovým
  chráničem jde celá skupina (i chránič) na jednu fázi**, pod 4pólovým se
  vývody rozkládají jednotlivě, RCBO/AFDD 1+N jsou samostatné. **3f a zamčené
  (`prvek.fazeZamek`, „🔒 Zamknout fázi" ve vlastnostech) se nemění.**
  Nepomůže-li návrh, nenavrhne nic. **Vždy nejdřív náhled** `#modal-rz-faze`
  (před → po, změny zvýrazněné, nesymetrie před/po) → Použít přes `rozvZmena`
  (ZPĚT, Ctrl+Z) / Zrušit nic nezmění. S výběrem víc = „⚖ Přefázovat vybrané…"
  (ostatní pevně).

**Oteplení — čl. 10.10.4.2** (`rozvOteplVypocet(d)`, oddíl Dokumentů mezi
Technickými údaji a Prohlášením):
- **Jen DBO a InA ≤ 630 A** (`rotInA`: tech.ina → privodIn → QM), jinak
  stav `nelze` a řádek „platí jen pro jeden prostor do 630 A – ověřte jinak".
- Řádky `ROT_KAT` (QM, FA, FI, FIFA, AFDD, FU, KM): Inc = ručně → Ib →
  **0,8 In** (čl. 10.10.4.1 e — oprava 2026-11-09, dřív plné In: všechny vývody
  hlásily „> 0,8 In" a Pv vycházelo o 56 % vyšší; náznak v poli „0,8 In = 12,8",
  `rotIncPh`) (vývody × RDF); u chrániče a QM součet vývodů za ním (nejzatíženější fáze
  u 3/4pólových), nejvýš In. **Pv při Inc = Pv/pól × póly × (Inc / In)²**.
  „> 0,8 In" jen u Inc zadaného ručně nebo z Ib (u chrániče / QM jen když
  součet obsahuje ruční Inc nebo Ib vývodu). Mění výsledek a PDF oteplení jen
  u rozvaděčů bez Inc a Ib; data se nemění. Chybí Pv → oranžový řádek „doplňte Pv", výsledek
  neúplné. **Pv psané v tabulce jde do kopie přístroje (`x.p.pv`), ne do
  knihovny.**
- Pevné ztráty (W), přirážka **50 % (odhad BEAMA) / 30 % (Schneider – jen
  spoje) / vlastní**, RDF **bez** (výchozí) / tabulka 2–3 0,8 · 4–5 0,7 ·
  6–9 0,6 · 10+ 0,5 (ČSN EN IEC 61439-3 ed.2, tab. 101; EV / FV × 1, dávka 4) / výrobce — RDF jde jako odvozená hodnota
  do `tech.rdf`. Penc ze skříně (přepsatelné), ΔT z poznámky skříně
  („ΔT = 30 K") nebo ručně. **Bez zaškrtnutí „Přístroje jsou určeny pro
  teplotu okolí 55 °C" je výsledek neúplný.**
- Výsledek: vyhovuje při ΣPv ≤ Penc s rezervou W a %, jinak „Překročeno
  o X W – větší skříň, nižší Inc, nebo ověřit zkouškou." **Výsledek se
  neukládá, vždy se počítá.**
- **PDF:** stránka „Ověření oteplení výpočtem" (`rozvPdfOtepleni`, na výšku)
  přes zaškrtávátko `dokVyber.otepleni` — výchozí (odvozené, ukládá se
  prázdné) = přiložit jen při „vyhovuje" (`rozvOteplPriloha`). **Odkaz
  v prohlášení (bod 7) a „Přílohy" v protokolu kusového ověření jen když
  vyhovuje A stránka jde do PDF** (`rozvOteplOdkaz`).
- **Data (vše volitelné, starý rozvaděč beze změny — test):** `d.faze { prah }`,
  `prvek.fazeZamek`, `d.otepleni { inc: { uid: A }, pevne, prirazka,
  prirazkaVlastni, rdfRezim, rdfVyrobce, penc, dt, okoli55 }` (odvozené
  prázdné, `vysledek` se neukládá).

Test: `testy/test-rozvadec-faze-otepleni.js` (40 kontrol — byt 3+1 přesně
po fázích, 3f, Ib, bez fáze, práh, barvy jen na obrazovce; přefázování
s 2P skupinou, zámkem, 3f, náhled + Zrušit, Použít + Ctrl+Z, jen vybrané;
oteplení na W přesně, (Inc/In)², přirážka 30 %, RDF tabulka, ruční Inc,
chybějící Pv / Penc / 55 °C, Pv do kopie, nevyhovuje, nad 630 A, PDF stránka
a odkazy jen při vyhovuje, uložená data, starý rozvaděč, data revizí, telefon).

**Doplnit Pv z knihovny výrobců** (2026-11-09, blok „Doplnit Pv z knihovny
výrobců" za `rozvOteplObnovit`): obecné položky Pv nemají a vypisovat ho
u 40 jističů ručně nikdo nechce. Nad tabulkou oteplení **„📚 Doplnit Pv
z knihovny…"** — vidět jen s načtenou knihovnou výrobců (položky mimo
vestavěné s Pv) a aspoň jedním řádkem bez Pv (`rozvPvKnihSkupiny`; jen
`ROT_KAT`, TR / ZD / JINE ne). Okno `#modal-rz-pvknih`: skupiny podle
kategorie a pólů („Jistič 1P – 40 ks", „RCBO 1+N", „Hlavní vypínač 4P"),
u každé výběr **řady výrobce, která má Pv u té kategorie** (`rozvPvKnihRady`,
klíč výrobce|řada). Předvolba (`rozvPvKnihPredvolba`): řada, kterou v rozvaděči
už má přístroj téže kategorie (FI1 = OEZ LFN), jinak řada výrobce, jehož přístroj
v rozvaděči je, jinak „— nedoplňovat —". Shoda (`rozvPvKnihShoda`): kategorie,
póly, In, charakteristika, u FI / FIFA i IΔn a typ; zapíše se **jen `p.pv`
a `p.pvZdroj` = „výrobce typ"** (v tabulce šedá poznámka „z OEZ LSN 16B/1",
ruční přepsání Pv ji smaže). Co v řadě není, okno vypíše „-FA7 B16 1P: v řadě
OEZ LTN není – doplňte ručně" a zůstane bez Pv. Celé doplnění vrátí jedno
ZPĚT / Ctrl+Z. **Žádné „typické" Pv bez výrobce.**

**Větrání skříně** (2026-12-07, blok „Větrání skříně" u `rozvOteplVypocet`; DBO, ZS, PSC s jedním polem):
volba `otepleni.vetrani` — **chybí = bez větrání, výpočet i PDF beze změny** (test proti předchozí verzi).
- **Mřížky** (`mrizky`): výpočet dle čl. 10.10.4.2 jen se zatržením `otepleni.pencVetrani` („Penc udává
  výrobce pro skříň s těmito větracími otvory"); bez něj stav `nelze` (`nelzeVetrani`, text `ROT_MRIZKY_NELZE`)
  a stejná pole jako u PSC — **„Oteplení ověřeno" + „Dokument výrobce systému / protokol zkoušky"**
  (`otepleni.overeno`, `.dokument`), propsání do prohlášení bod 7 přes `pscOteplOvereno`. Příloha do PDF nejde.
- **Ventilátor** (`ventilator`, druhé kolo 2026-12-07): **výpočet dle normy nejde** — stav `nelze`
  (`nelzeVetrani`, `nelzeVentilator`) s textem `ROT_VENT_NELZE` („S nuceným větráním nelze oteplení ověřit výpočtem
  – ověřte oteplovací zkouškou (čl. 10.10.2), případně odvozením od výrobce systému (čl. 10.10.3).") a pole
  „Oteplení ověřeno" (zkouškou / odvozením) + dokument. **Tepelná bilance jen šedá pomůcka bez verdiktu**
  (`r.pomucka` = `rotBilance`, `rotPomuckaHtml` / `rotPomuckaText`: potřebný průtok V = 3,1 × Q / ΔT, Penc_ΔT = Penc ×
  ΔT / ΔT_Penc jen zmenšuje, bez ΔT k Penc / bez Penc se neodečítá; poznámka `ROT_BILANCE_POZN`), do PDF jen jako
  informace v protokolu oteplovací zkoušky. Volba „posouzeno tepelnou bilancí" zrušená — nabízí se jen, dokud ji
  rozvaděč má uloženou (data se otevřením nemění), do prohlášení nic (`pscOteplOvereno`). Příloha výpočtu do PDF nejde.
- Klíče se ukládají jen vyplněné a jen pro zvolený režim (`rozvOteplCistNavic`). Popisek pevných ztrát:
  „UPS, IT zařízení… — údaj výrobce nebo změřený příkon". Test: `testy/test-otepleni-vetrani.js` (46).

**Protokol oteplovací zkoušky** (2026-12-07, blok „ROZVADĚČ — PROTOKOL OTEPLOVACÍ ZKOUŠKY", DBO, PSC, ZS).
Nabízí se (`otzNabidnout`), když výpočet nelze, technik zvolí „ověřeno zkouškou", nebo už protokol data má:
oddíl „🌡 Protokol oteplovací zkoušky" v Dokumentech, zaškrtávátko `dokVyber.otZk` (jen zaškrtnuté) a „🌡 Tisk
protokolu zkoušky" (`tdROtzTisk`, `__otzSam`). **Meze zadává technik** (číslo, K nebo °C, zdroj meze) — z norem nic.
- Data `d.otZk` jen vyplněné (`otzCist`): cislo / misto / zkousel / vyrobce **odvozené** (`data-odv`: OZ-výr. č.,
  místo rozvaděče, zpracovatel nebo jméno z profilu, výrobce z hlavičky nebo profilu — u `bezProfilu` prázdné),
  datum, pristroje [{nazev, vyrCislo, kalibrace, platnost}] (z profilu i ručně), dvere, poloha, doba, ustaleni,
  obvody {uid: {i, pozn}}, zarizeni {uid: pozn}, okoli [°C], maxOkoli, mista [{u, druh, popis, t, mezTyp, mez, zdroj,
  prubeh}], prubeh [{cas, h: {u: °C}}], zaver.
- Obvody (`otzObvody`): vyhlášené Inc (ručně / Ib / 0,8 In jako oteplení), RDF; náznak zkušebního proudu = Inc × RDF.
  Vnitřní zařízení se ztrátami (`otzZarizeni`): TR, ZD, JINE a UPS v názvu / typu. Větrání se převezme z Oteplení.
- Výpočty (`otzMistoVyp`): průměr okolí; oteplení = T − průměr; při max. okolí = oteplení + nejvyšší okolní teplota
  (`maxOkoli`, prázdné = teplota okolí z Oteplení, výchozí 35 °C, nápověda k mezím UPS); mez v K s oteplením, mez v °C
  s naměřenou i přepočtenou teplotou. Závěr = návrh programu (`otzVysledek`) + text technika.
- Vyplněný protokol (`otzVyplneny`: okolní teplota a aspoň jedno naměřené místo) a prázdné „Oteplení ověřeno" i dokument →
  v Oteplení nabídka `#otz-nabidka` „Použít: oteplení ověřeno zkouškou + protokol" (jen nabídka, ZPĚT; ručně zadané nepřepíše).
- PDF (`otzBloky`) jako samostatná příloha na konci dokumentace, jen zaškrtnutý a vyplněný.
- **Záložní zdroj (UPS)**: `d.zalozniZdroj` = 'ano' / 'ne' (chybí = automaticky podle „UPS" / „záložní zdroj" v názvu,
  typu, vývodu nebo poznámce přístroje, `otzUps`). Pak „⚠ Tisk štítku UPS" (arch 10 × 90 × 45 mm „POZOR – napájeno
  i ze záložního zdroje (UPS)") a poznámka o odpojení přívodu i UPS za technickými údaji v PDF (`rozvPdfTech`,
  `pscPdfTech`). „ne" potlačí obojí. Data se nemění; poznámka v PDF se objeví i u dřívějšího rozvaděče s UPS v názvu.
Test: `testy/test-otz-protokol.js` (41 — starý rozvaděč data i celé PDF proti předchozí verzi, ventilátor, výpočty,
✓/✗, Inc × RDF, profil, nabídka, PDF, tisk, UPS auto/ano/ne, PSC 1 a 2 pole, ZS). V `test-mobil.js` stavy
„rozvaděč – oteplení s ventilátorem a protokol oteplovací zkoušky" a „…náhled tisku protokolu oteplovací zkoušky".

**Penc skříně z knihovny** (2026-11-09, týž dialog): řádek **„Skříň – Penc"**
(u PSC „Pole – Penc") jen když skříň / první pole nemá Penc a technik ho
nezadal ručně (`rozvPencPotreba`) a knihovna má skříně (u PSC pole) s Penc.
Nabídka seřazená podle shody (`rozvPencKandidati`: řady × moduly, u pole šířka
× výška, provedení, materiál), filtr výrobce, výchozí „— nedoplňovat —".
Zapíše se **jen `skrin.penc` a `skrin.pencZdroj`** = „výrobce typ" (rozměry,
řady ani přístroje se nemění); u pole Penc šedá poznámka „z OEZ RZG-N-4S56".
Ctrl+Z vrátí Pv i Penc najednou.

Test: `testy/test-otepleni-pv.js` (výchozí Inc 0,8 In, ruční Inc a Ib nad
0,8 In, náznak, poznámka; vymyšlené řady „Test LSN / LFN / ASN", tlačítko jen
s knihovnou, skupiny, předvolba, C16 a RCBO bez shody, zápis jen pv + zdroj,
Ctrl+Z, ruční přepsání, uložení, starý rozvaděč bajtově). V `test-mobil.js`
stav „rozvaděč – doplnit Pv z knihovny výrobců (okno)". **Upraveno:**
`test-rozvadec-faze-otepleni.js` (ΣPv 7,42 W — jistič a zásuvka při 0,8 In).
V `test-mobil.js` stavy „rozvaděč – panel fází…", „…přefázovat, náhled změn"
a „…oteplení výpočtem (Dokumenty)".

### Výkonový rozvaděč PSC — etapa 5a (v9.131; pole, montážní deska, sběrnice; blok „ROZVADĚČ PSC")

Zadání uživatele 2026-10-21. **Třetí dlaždice** v Tvorbě dokumentace
„Rozvaděč PSC – návrh a dokumentace" (ČSN EN IEC 61439-2), číslování
**`PSC-0001`**. **Žádný druhý editor** — `DOK_TYPY.psc = Object.create(DOK_TYPY.rozv)`
(dědí `form`, `cist`, `pdf`…), liší se jen prefixem, barvou, `novy()` a
`data.rezim = 'PSC'`. Kde kód dřív kontroloval `typ === 'rozv'`, ptá se teď
`rozvTyp(typ)` (= `DOK_TYPY[typ].rozvadec`) — výrobní čísla, editor, klávesy.

**🛑 DBO se nesmí změnit ani o pixel.** Každá větev PSC je za
`__rz.rezim === 'PSC'` / `pscJe(rz)`, nové klíče knihovny se ukládají jen
neprázdné a výstraha nad 250 A se do DOM vkládá jen, když je důvod.
`test-rozvadec-psc.js` porovnává **s předchozí verzí (8902 = poslední commit)**
editor DBO (innerHTML bez knihovny — ta se 2026-10-22 záměrně rozšířila
o transformátory a zdroje), čelní pohled na obrazovce i v tisku, PDF návrhu
a data po otevření a uložení — **znak po znaku**. Nový kód PSC tedy musí
projít i touhle kontrolou.

- **Barvy dlaždic** (`DOK_TYPY[].barva` → třída `dok-b-<barva>`, i `data-barva`
  na obrazovce seznamu a editoru — nadpis seznamu, spodní čára a titul lišty):
  protokol `modra` #2B579A, DBO `zelena` #0f7b5f, PSC `oranzova` **#a85400**
  (#b85c00 měl na dlaždici kontrast jen 4,4 : 1); tmavý režim #8fb0e3 /
  #7fcfae / #f0a35e. Kontrast ≥ 4,5 : 1 v obou režimech hlídá test.
- **Texty dlaždic** (doslova podle zadání): DBO „Rozvodnice pro obsluhu laiky
  (byty, domy, kanceláře) – do 250 A, vývody do 125 A. ČSN EN IEC 61439-3",
  PSC „Výkonové rozvaděče – nad 250 A nebo s obsluhou jen poučenou osobou.
  ČSN EN IEC 61439-2".
- **Meze 250 A / 125 A** (InA do 250 A, vývody do 125 A, napětí proti zemi do
  300 V AC) — ověřeno v ČSN EN IEC 61439-3 ed. 2, kap. 1 (dávka 4 norem).
- **Výstraha u DBO** (`rozvPscDuvody`: InA / přívod přes `rotInA` > 250 A nebo
  vývod `rfVyvod` s In > 125 A): jeden oranžový řádek nad hlavičkou
  `.rz-psc-upoz` „⚠ Nad 250 A / 125 A jde o PSC – převést na PSC?
  [⚡ Převést na PSC]" s důvodem (`rozvPscUpozObnovit`, volá se z `rozvZmena`,
  po vykreslení a při psaní do Jmenovitého proudu přívodu). Jinak v DOM nic.
- **Převod** (`rozvPrevest(cil)`): **stejný dokument (uid)**, nové číslo řady
  cíle (`dokDalsiCislo`), uloží se hned, hláška se ZPĚT (vrátí typ, data
  i číslo). DBO → PSC: skříň → jedno pole s DIN segmentem (`pscZDbo`, řady
  i přístroje zůstanou). PSC → DBO (tlačítko „Převést na DBO…" v hlavičce PSC)
  **jen když návrh nemá nic, co DBO neumí** (`pscDoDboDuvody`: víc polí, jiné
  díly než DIN, různé moduly v DIN segmentech, přístroje jen pro PSC, nad
  250 A / 125 A) — jinak `alert` s výčtem důvodů a nic se nezmění.
- **Zakreslení z revizní zprávy:** rozvaděč s přívodem > 250 A má v kroku 2
  zaškrtnuté „⚡ vytvořit jako výkonový rozvaděč PSC" (`rzzPscVychozi`, `data-rzz-psc`) —
  dostane typ `psc`, číslo PSC a skříň převedenou `pscZDbo`.
- **Hlavička PSC navíc** (`pscHlavickaHtml`): forma vnitřního oddělení
  (1, 2a, 2b, 3a, 3b, 4a, 4b), Icw (kA) + doba (s), Ipk (kA), provedení
  (nástěnné / volně stojící / zapuštěné). Icw a Ipk zadá technik, nic se
  nepočítá.

**Datový model** (vše volitelné, starý DBO beze změny):
`data.rezim = 'PSC'`, `data.skrin = { pole: [ … ] }`, pole = **kopie** z
knihovny `{ uid, knih, nazev, vyrobce, …, sirka, vyska, hloubka, uzitnaSirka,
uzitnaVyska, ip, ik, ina, penc, icw, dily: [ … ] }`, díl `{ uid, druh, vyska }`
+ podle druhu: `din` (`rady`, `modulu`), `deska`, `sbernice` (`faze`
3 / 3+N / 3+N+PE, `pas` text, `In`, `icw`, `spojka`), `kabely`, `zaslepka`.
**`data.rady` zůstává plochý seznam** v pořadí pole → díl (DIN segment = tolik
řad, kolik má `rady`; montážní deska = jedna „řada") — proto výběr, schránka,
fáze, seznam přístrojů i označení fungují beze změny. Přístroj na desce má
navíc **`pos { x, y }` v mm** od levého horního rohu desky; v řadě DIN `pos`
nemá. Přístroj ve sběrnicovém poli může mít `sbernice` = uid sběrnice.
- `pscGeo(rz)` = geometrie (pole vedle sebe, díly shora dolů, užitný prostor
  vystředěný), `pscUklid()` po každé `rozvZmena` (z řady DIN `pos` smaže,
  přístroj bez modulů / s kategorií `mm` přesune na desku, na desce bez
  polohy dá první volné místo), `pscSrovnat()` při otevření,
  `pscRozlozit()` / `pscSlozit(R)` pro strukturní změny (přidání / odebrání /
  přeskládání polí a dílů — řady se nesmí rozjet s díly).
- **Knihovna:** `druh: 'pole'` (vestavěná pole 400 / 600 / 800 × 2000 mm
  volně stojící, nástěnná 600 × 800 a 800 × 1000 — `pscVestavene()`, obecná,
  neověřená). Kategorie jen pro PSC (`psc: true`, v DBO se nenabízejí): **QF**
  -QF výkonový jistič (MCCB), **QS** -QS odpínač (obě `mm: true` = rozměry
  v mm povinné), **TA** -TA, **PM** -PM, **XN** / **XPE** přípojnice;
  pojistkové odpínače NH jsou kategorie FU. Pole přístroje navíc `icw`,
  `nastaveni` (spouště, text), `sirkaMm`, `vyskaMm`, `hloubkaMm`; u QF je `pv`
  **celkem za přístroj** (`pvCelkem`). Vestavěné QF / QS / NH / TA / PM / XN /
  XPE jsou obecné, **Pv, Icu, Icw prázdné** — rozměry jsou zástupné.
- **Vlastní položka** (`rozvPolozkaDialog`): druh Pole s rozměry a užitným
  prostorem; přístroj s rozměry v mm (u QF/QS povinné, šířka v modulech
  pak nepovinná). Kontrola zůstává jedna `rozvValidovat` (i pro import).

**Editor PSC** (knihovna vlevo s kartou „🗄 Pole a skříně", pohled, vlastnosti):
- **Pole** se přidávají „＋ Přidat pole" v knihovně (`pscPolePridat` — nové pole
  dostane DIN segment a pod ním montážní desku, když zbývá ≥ 300 mm). Panel
  vlastností bez výběru = **záložky Pole 1…N** a vlastnosti pole (rozměry,
  užitné rozměry, **díly shora dolů** s výškou, řadami, moduly, údaji sběrnice
  a spojkou do dalšího pole, ▲ ▼ 🗑 u dílu, „＋ DIN segment / Montážní deska /
  Sběrnice / Kabelový prostor / Záslepka", ◀ ▶ ⧉ 🗑 u pole). Obsazení
  „Obsazeno X / Y mm"; **díly vyšší než užitná výška = červeně** (panel,
  pohled, hlášení přeplnění). Klepnutí na pole v pohledu ho vybere.
- **DIN segment = řada DBO** — skládání zleva bez mezer, šířka v modulech,
  nadřazený chránič, přeplnění, **mezery po ½ modulu (v9.130)** — vše jako
  u DBO, týmž kódem (etapa 5b, viz níž). Volné položení předává volající jako `poz` (moduly, DBO), místo na desce
  jako `pos` ({x, y} mm, PSC) — `rozvVlozit / rozvPresunout /
  rozvPresunBlok(…, idx, poz, pos)`.
- **Montážní deska — volné umístění:** tažení myší (tentýž `rozvTahZacit`…,
  duch ve stejném měřítku), **přichycení na mřížku 5 mm a k okrajům sousedů
  do 4 mm** (`pscPrichytit`, `PSC_MRIZKA`, `PSC_PRICHYT`) se žlutým vodítkem
  (`#rz-zd-vx` / `-vy`), šipky posouvají o 5 mm (`pscPostrcit`), **překryv
  nebo přesah z desky = červený obrys** (`pscKolize`, `.rz-kolize`) a hlášení.
  Výběr víc, Ctrl+C / Ctrl+V (`pscKopieNaDesku` — kopie na volné místo),
  kontextové menu („Přesunout do pole 2 – montážní deska"), ZPĚT a Ctrl+Z
  jako u DBO. Na telefonu klepnout na přístroj v knihovně a pak na desku
  (banner „klepněte na montážní desku").
- **Sběrnice:** díl `sbernice` se **spojkou** do dílu sběrnice v dalším poli
  tvoří jednu sběrnici (`pscSbernice` → řetězy); údaje (vodiče, pas, In, Icw)
  platí pro celý řetěz. Přístroj má ve vlastnostech „Napájen ze sběrnice"
  (pro schéma v další etapě).
- **Čelní pohled v mm** (`pscSvg`, volá ho `rozvSvg` — obrazovka i PDF;
  hodnota na čele přístroje z `rozvCelo`: QF „630 A" + „Icu … kA", QS, TA,
  PM, N, PE — nové větve, kategorie DBO beze změny),
  **kóty** šířky a výšky polí (📏 Kóty v liště, výchozí zapnuto), široký
  rozvaděč se posouvá ve svém rámečku (měřítko 0,9–3 px/mm).
- **PDF:** titul „výkonový rozvaděč (PSC) podle ČSN EN IEC 61439-2", řádek
  Pole (počet a rozměry) a forma / Icw / Ipk, čelní pohled, v seznamu
  přístrojů navíc **Umístění** („pole 2 / deska", „pole 1 / řada 1")
  a **Rozměry**. Dokumenty, schéma, fáze a oteplení — etapa 5b níž.
- **Objekty:** PSC i DBO sdílejí `DOK.rozvObjekty`; seznam jednoho typu u
  objektu, který má jen rozvaděče druhého typu, napíše nenápadně, kolik jich
  tam je.

Test: `testy/test-rozvadec-psc.js` (51 kontrol — tři dlaždice, texty, barvy
a kontrast ve světlém i tmavém režimu; výstraha DBO nad 250 A i vývod nad
125 A, převod na PSC a ZPĚT; PSC-0001, forma; tři pole, DIN segment jako DBO,
přeplnění řady i pole a Ctrl+Z; MCCB na desku, **tažení skutečnou myší
s přichycením k okraji souseda**, šipky, kolize a Ctrl+Z, Ctrl+C/V; sběrnice
přes dvě pole, napájení ze sběrnice; kopie, přesun a ZPĚT pole; kóty; PDF;
CSV s rozměry, povinné mm u MCCB, staré CSV; PSC → DBO odmítnutý i povolený;
data revizí; **DBO znak po znaku jako předchozí verze**; telefon). V
`test-mobil.js` stavy „rozvaděč – výstraha DBO nad 250 A" a „rozvaděč PSC –
…" (seznam, editor se třemi poli, hlavička, karta Pole a skříně, MCCB na
desce, vložení klepnutím, náhled PDF, okno vlastního pole).
**Upraveno ve stejném commitu:** `test-rozvadec.js` (tři dlaždice a text
„ČSN EN IEC 61439-3").

### Výkonový rozvaděč PSC — etapa 5b (v9.132; dokumenty, schéma, oteplení, mezery; bloky „ROZVADĚČ PSC — etapa 5b")

Zadání uživatele 2026-10-22. **Všechno přes existující kód DBO** (Dokumenty
etapy 2, štítek jako tabulka v9.127, schéma etapy 3, fáze a oteplení etapy 4) — PSC má teď
tytéž záložky **„🧩 Návrh | ⚡ Schéma | 📄 Dokumenty"** a liší se jen tím, co
je tady. **DBO se nezměnil** — `test-rozvadec-psc.js` porovnává s v9.131
(8902 = předchozí verze) záložku Dokumenty, štítek, všechny listy schématu, výpočet
oteplení, fáze a celé PDF znak po znaku. Normu nikdo nečetl, podklad je
rešerše: [ověřit] = `rozvCeka()` ve formuláři, do PDF ne jako požadavek normy.

- **Přívodní přístroj** (`prvek.privod`, `pscPrivodni(d)`): první vložený
  QF / QS do PSC bez QM se označí sám, ve vlastnostech QM / QF / QS / FU
  zaškrtávátko „⚡ Přívodní přístroj (napájí sběrnici)" (jen jeden). Bez
  označení platí první QM (jako u DBO). **QF a QS kromě přívodního jsou
  vývody** (`rfVyvod`, `RS_PSC_VYVODY`) — fáze (3f na všechny fáze), RDF,
  Inc, schéma, „chybí kabel". `rotInA` a metoda B kusového ověření berou
  přívodní přístroj jako hlavní vypínač.
- **Dokumenty PSC** (`rozvDokHtml` s větvemi `psc`, funkce `psc…` v bloku
  „ROZVADĚČ PSC — etapa 5b: dokumenty"): nadpis ČSN EN IEC 61439-2 (PSC),
  bez popisků pod přístroje, navíc zaškrtávátko „ověření návrhu".
  **Technické údaje (čl. 6.2.1, `pscTechHtml`):** Un, fn, druh sítě, InA,
  **Icw + doba, Ipk, forma, způsob montáže = zrcadla hlavičky** (`data-zrc`,
  i výběr — `rzZrcadloVolba`), Icc + typ a In předřazeného přístroje
  (`tech.iccTyp`, `tech.iccIn`), RDF, třída, krytí, IK, umístění, vnější
  provedení (skříňový / pultový / otevřený) [ověřit], druh připojení
  funkčních jednotek F / D / W [ověřit], EMC A / B [ověřit], znečištění
  [ověřit], kategorie přepětí [ověřit], rozměry (odvozené: max výška ×
  součet šířek × max hloubka), hmotnost a pod tím řádek **„Jmenovité proudy
  vývodů Inc"** ze seznamu (`pscIncText`). Odvozený typ „RH1 PSC 3 pole".
- **Štítek PSC** (`pscStitekTabulkaHtml`, totéž vykreslení): výchozí
  **100 × 60 mm**, norma „ČSN EN IEC 61439-2 (IEC 61439-2)", InA, **Icw / doba,
  nebo Icc** (co je vyplněné), Ipk, forma, IP zavřeno / otevřeno, třída,
  hmotnost. 70 × 35 úsporně (bez označení rozvaděče a hmotnosti).
- **Prohlášení:** bod 4 „Výkonový rozvaděč (PSC) dle ČSN EN IEC 61439-2"
  + údaje (`pscPredmet`), bod 6 ČSN EN IEC 61439-1 ed. 3 (EN IEC 61439-1:2021)
  a **ČSN EN IEC 61439-2 ed. 3 (EN IEC 61439-2:2021)**, RoHS jako u DBO;
  bod 7 odkaz na přílohu „Ověření návrhu" a oteplení ověřené zkouškou /
  odvozením (`pscOteplOvereno`).
- **Ověření návrhu** (oddíl jen u PSC, `pscOvereniHtml`, stránka PDF
  `pscPdfOvereni`): systém (výrobce, řada — odvozený z polí), dokumentace
  ověření návrhu výrobce (název, číslo, datum) a tabulka charakteristik se
  způsobem ověření (dokumentace výrobce systému / zkouška / výpočet /
  odvození, **výchozí prázdné**). Charakteristiky jen ty, které program zná
  (`pscOvPolozky`: položky 11.2–11.9 protokolu + oteplení + zkratová
  odolnost) — seznam podle přílohy D má rešerše jen z paměti, další přidá
  technik volným řádkem (`ov.volne`, „＋ Přidat charakteristiku").
- **Kusové ověření:** jako DBO; metoda B jen při přívodním přístroji
  ≤ 630 A a Un ≤ 500 V, hláška u PSC dodá „bývá přívod nad 630 A".
- **Oteplení:** jedno pole a InA ≤ 630 A → výpočet 10.10.4.2 (Penc z pole,
  **Pv MCCB celkem za přístroj** `pvCelkem`, přirážka, RDF). Víc polí nebo
  nad 630 A → výpočet ne, „Výpočet podle IEC TR 60890 (čl. 10.10.4.3)
  program zatím neumí" + volba **„ověřeno zkouškou / odvozením od ověřeného
  referenčního návrhu výrobce systému"** a dokument (`otepleni.overeno`,
  `otepleni.dokument`). **RDF PSC** [ověřit, Schneider nepřímo]
  `ROT_RDF_PSC`: 2–3 0,9 · 4–5 0,8 · 6–9 0,7 · 10+ 0,6.
- **Schéma PSC** (`pscSchModel` → tentýž `rsModel` / `rsRozlozit` /
  `rsListSchema`): list 1 = osazení polí (`pscOsazeniSvg` — černobíle,
  jen jednoduché prvky, písmo přepočtené na měřítko ~7 %; měřítko se u PSC
  nezaokrouhluje na setiny, jinak by přetékalo) + tabulka údajů PSC (forma,
  InA / Icw / Ipk…). Jednopólové listy: přívodní přístroj na přívodu se
  svou značkou, **TA a měřidlo PM na přívodu**, sběrnice jako **zesílené
  přípojnice L1 L2 L3** (+ N, PE silněji) s popisem „Sběrnice Cu 3× 40×10,
  In 630 A, Icw 25 kA" (jen co zadal technik, `pscSchSbText`), -XN / -XPE
  u sběrnic N a PE, vývody z desky (značky **`mccb`** — jistič se spouští,
  **`odpinac`**, **`pojOdp`** — lištový NH; hodnoty In, `nastaveni` Ir/Isd,
  Icu; NH velikost a vložka), DIN segment jako dosud. **Hranice polí**
  čárkovaně s „Pole N" v záhlaví sloupců (`pscSchPole`), zlom listu
  přednostně na hranici pole (`rsRozlozit`, `model.psc`), odkazy
  /list.sloupec jako dosud.
- **Mezery po ½ modulu v DIN segmentech PSC** (v9.130) — sdílený kód:
  `rozvCilPoz` (volné místo pod ukazatelem, vytažené z `rozvCilZBodu`) volá
  DBO i `pscCilZBodu`; `rozvPosun` / `rozvMezeraPosun` berou moduly řady
  `rozvModR`; `pscUklid` mezeru v DIN segmentu nemaže (na desce ano);
  `pscSvg` a `pscPrvkyGeom` kreslí podle `rozvPozice`; obrys
  `#rz-znacka-misto` má i PSC. Na montážní desce mezery nejsou (tam je mm).
- **Data (vše volitelné):** `prvek.privod`, `tech { vnejsi, pripojeni, emc,
  kp, iccTyp, iccIn }`, `ov { system, dokNazev, dokCislo, dokDatum, z, p,
  volne }`, `otepleni { overeno, dokument }`, `dokVyber.overeni`.

Test: `testy/test-rozvadec-psc.js` (+33 kontrol, vymyšlená hala
`testy/rozvadec-psc-hala.js`: 3 pole, přívodní MCCB 400 A s TA a PM, sběrnice
přes tři pole, deska s MCCB 250 / 160 A, NH00, odpínačem, DIN segment s
chráničem a mezerou). V `test-mobil.js` stavy „rozvaděč PSC – záložka
Dokumenty…", „…záložka Schéma, jednopólový list" a „…výrobní štítek".
**`test-rozvadec-mezery.js` upraven:** uložený rozvaděč zapisuje až po načtení
stránky (přes `localStorage` programu) a stránku znovu načte; součet fází
porovnává bez prázdného `bezIn` u obou verzí.

### Pohled 3D — etapa 5c (v9.132; DBO i PSC; blok „ROZVADĚČ — 3D NÁHLED")

**Od 2026-11-26 schované** (`ROZV_3D_SKRYTO`, oddíl „3D schované u DBO i PSC" níž) — kód beze změny.

Zadání uživatele 2026-10-22. Editor má čtyři záložky **„🧩 Návrh | ⚡ Schéma |
🧊 3D | 📄 Dokumenty"** (u DBO i PSC). **V 3D se nic needituje**; kreslí se
z aktuálního `cist()` při každém přepnutí (`rozvZalozkaNastavit('3d')` →
`rozv3dHtml` + `rozv3dKreslit`). **Žádná knihovna, žádné CDN** (offline, bez
otisku SRI).

- **Jeden zdroj: `rozv3dScena(d)`** = seznam kvádrů v mm (`x, y, z, w, h, d`,
  x doprava, y dolů, z k divákovi, z = 0 zadní stěna) + skříně / pole
  (`sc.kab`, každé s dveřmi). Na obrazovce **CSS 3D** (`transform-style:
  preserve-3d`, stěny `r3StenaHtml`, kamera `r3Kamera` = jediný `transform`
  na `#r3-svet`), do PDF **tatáž scéna vlastní pravoúhlou projekcí do SVG**
  (`rozv3dSvg` — html2canvas CSS 3D nevykreslí; jen `polygon` a kresba čela
  přes `matrix()`, malíř: vnitřní stěny skříně → obsah podle hloubky →
  vnější stěny → otevřené dveře).
- **Rozměry:** DBO — vodorovně přesně jako čelní pohled (`RZG.okraj` + moduly
  × 17,5 mm), řady po **125 mm** (`R3.roztec`), skříň = větší z rozvržení
  a `skrin.rozmery` („v × š × h"); chybí-li hloubka, **100 mm**. PSC — pole
  z `pscGeo` (skutečné mm), hloubka `pl.hloubka`, chybí-li, **400 mm**.
  Bez hloubky se v pruhu nad pohledem i pod obrázkem v PDF píše „hloubka
  neuvedena – kreslí se … mm".
- **Výchozí hodnoty jen pro vzhled** (`R3`): modulový přístroj **výška 90 mm,
  hloubka 70 mm** na liště TS35 (35 × 7,5 mm); na montážní desce přístroj
  ve svých mm (`pscRozmer`), hloubka `p.hloubkaMm`, jinak 120 mm u QF / QS
  a 70 mm u ostatních. **Nikde se netvrdí, že jsou to údaje výrobce.**
- **Čelo přístroje = táž kresba jako čelní pohled** (`rozvPrvekSvg`, barva,
  označení, hodnota, páčka) vložená do přední stěny; rezerva = záslepka.
  Barva skříně: plast **#f3f3ef**, oceloplech **RAL 7035 (#cbd0cc)**.
  Montážní deska, **sběrnice jako měděné pasy** (i spojky do dalšího pole),
  kabelový prostor průhledně, záslepka, mezery po ½ modulu (podle
  `rozvPozice`), u PSC pole vedle sebe se svislým spojem.
- **Dveře** na pantu vlevo, otevřené **pootočené o 100°**; „🚪 Zavřít /
  Otevřít dveře" je hlavní akce záložky. **U PSC s víc poli se otevřené dveře
  kreslí průhledně** — při 100° by zakryly sousední pole. Ukládá se jen po
  přepnutí jako **`d.pohled3d = { dvere: 'otevrene' | 'zavrene' }`**
  (`__rz.p3dDvere`, obal `DOK_TYPY.rozv.cist`) — starý rozvaděč beze změny.
- **Ovládání:** tažení = otáčení (sklon ±80°), kolečko / − ＋ = přiblížení,
  pravé tlačítko nebo Shift + tažení = posun, dvojklik = výchozí pohled;
  tlačítka **Zepředu · Zboku · Zhora · Šikmo**, ↺ Výchozí; dotyk: jeden prst
  otáčí, dva přibližují. **Klepnutí na přístroj = Návrh s ním vybraným**
  (`rozvSchVybrat`, jako ve schématu). Kamera jen v paměti (`__r3`).
  Výchozí měřítko spočítá promítnuté rohy skříně i otevřených dveří, ať je
  celý rozvaděč vidět i na telefonu.
- **Výkon** (cíl ≥ 30 snímků/s u PSC se 150 přístroji): modulové přístroje
  těsně vedle sebe mají **společné tělo** (boky, horní a dolní plocha jednou
  za skupinu, `r3Telo`), přístroj má vlastní čelo; 3D páčka se nekreslí
  (je v kresbě čela); za zavřenými dveřmi jen čela; stěny mají tenký okraj
  místo stínu. PSC se 150 přístroji = ~340 stěn; v headless Chromiu bez
  GPU 25–36 snímků/s (test bere nejlepší z pěti měření).
- **PDF:** zaškrtávátko **„pohled 3D (ilustrační)"** v Dokumentech
  (`dokVyber.pohled3d`, výchozí vypnuto, `rozvVyber().pohled3d`) → strana na
  šířku „Pohled 3D (ilustrační)" hned za čelním pohledem a seznamem
  (`rozvPdf3d`, šikmý pohled se stavem dveří, vejde se 265 × 150 mm).
- DBO se kromě záložky 3D, zaškrtávátka a CSS záložek na telefonu
  (4 záložky, blok MOBIL) nezměnil — `test-rozvadec-psc.js` porovnává
  s v9.131 bez těchto dvou prvků.

Test: `testy/test-rozvadec-3d.js` (40 kontrol — byt 3+1 a hala PSC: kvádrů
= přístroje + skříň / pole + lišty, šířky a polohy čel zepředu úměrné
čelnímu pohledu (bez perspektivy), otáčení skutečnou myší, sklon ±80°,
pohledy, posun, kolečko, dvojklik, dveře (uložení, jen čela za zavřenými),
klik na přístroj, PDF strana a html2canvas, starý rozvaděč bajtově, sběrnice
a desky PSC, výkon 150 přístrojů, telefon 390 px — prst, dva prsty, klepnutí).
V `test-mobil.js` stavy „rozvaděč – záložka 3D…" a „rozvaděč PSC – záložka 3D".
**Upraveno:** `test-rozvadec-psc.js` (záložky PSC, DBO porovnání bez 3D
záložky a zaškrtávátka), `test-rozvadec-dokumenty.js` a
`test-rozvadec-schema.js` (seznam záložek a zaškrtávátek v Dokumentech).

### Čelní pohled a skládání (část 3)

- **SVG v milimetrech, modul 17,5 mm** (`RZG`: okraj 14, výška přístroje 50,
  mezera mezi řadami 20). Kreslí **jedna funkce `rozvSvg(rz, o)` pro
  obrazovku i PDF** (`o.tisk` = rozměry v mm, bez výběru a značky).
  Skříň, DIN lišty, číslo řady vlevo, pod řadou „volno X / Y M" nebo
  červeně „přeplněno o …"; přístroj = obdélník barvy kategorie
  (`ROZV_KAT[].barva`), nahoře označení, pod ním hodnota (`rozvCelo`:
  B16, 40A/30mA A, T1+T2…), páčka, dole vývod (svisle, u širokých
  vodorovně), vpravo fáze; co přetéká skříň, je šrafované červeně.
  `<title>` u přístroje = celý popis.
- **Měřítko na obrazovce** `rozvMeritko()`: výchozí **„⇔ Na šířku okna"**
  (`rozvMeritkoNaSirku`, 2,3–4 px/mm, `RZ_K_MIN` / `RZ_K_MAX` — pod 2,3 není
  čitelný pruh výrobce ani In; PSC 0,9–3), přepočítá se při změně okna. − / ＋
  nastaví **ruční měřítko** `__rz.kRucni` (px/mm), které se drží i po změně
  okna, dokud technik znovu nestiskne „Na šířku okna" (jen v paměti, nové
  otevření začíná na šířku). Editor rozvaděče nemá pevnou šířku (`.dok-wrap`
  `max-width:none`, jen záložka Dokumenty 1560 px), takže na 1920 px je
  čelní pohled 3×12 i 4×24 bez posuvníku. Širší skříň se posouvá **ve svém
  rámečku** (`.rz-svg-ram`). Rámeček je na PC
  nejvýš `max(380px, 100vh − 150px)` vysoký a posouvá se **v obou směrech**
  (vodorovný posuvník byl u vysoké skříně až pod koncem stránky);
  na telefonu `max-height:none` (blok MOBIL), posouvá se stránka.
- **Měřítko „Na šířku okna" se při výběru přístroje NEMĚNÍ** (oprava 2026-11-06,
  „skákající zoom"): dřív se počítalo z vnitřní šířky rámečku, která závisí na
  jeho svislém posuvníku — a ten na měřítku, takže při výšce okna na hraně každé
  klepnutí (překreslení) přepnulo posuvník i měřítko tam a zpět. Teď
  `rozvMeritkoNaSirku` bere šířku plochy `#rz-pohled` (−16 px), posuvník rámečku
  odečte jen když ho obsah při tom měřítku potřebuje (`rozvSirkaPosuvniku`,
  `rozvSvgVyska`) a výsledek drží v `__rz.__kSir` s klíčem okno × režim × skříň
  (přepočet jen při změně okna, režimu Napájení / PSC nebo skříně, „⇔ Na šířku
  okna" ho vynutí). Test: `test-rozvadec-napajeni.js` se skutečnými posuvníky
  (`ignoreDefaultArgs: ['--hide-scrollbars']`), 1920 × 910 / 905, 1366, 360 px.
- **Poloha posuvníku se překreslením NIKDY nemění** (chyba „klik vedle
  přístroje odroluje rámeček"): `rozvPohledVykreslit()` staví rámeček znovu
  přes `innerHTML`, takže si **před přepsáním zapamatuje `scrollLeft/Top`
  a vrátí je**; u zoomu zůstane na místě **střed rámečku** (`ram.__k` =
  měřítko posledního kreslení). Vrácení polohy vyvolá `scroll` — ten nesmí
  zavřít právě otevřené menu (`ram.__tichyPosun`, hlídá posluchač `scroll`
  menu). Kde stačí překreslit jen kresbu, je **`rozvSvgPrekreslit()`**
  (rámeček zůstane). Klávesy (šipky, Ctrl+D, Ctrl+V) a rychlé přidání
  posunou rámeček jen o tolik, aby byl vybraný přístroj vidět
  (`rozvVyberUkazat`); myš rámečkem nehýbe nikdy.
- **Myš:** tažení z knihovny (řádek i rychlá tlačítka) a přesun přístroje
  v pohledu — vlastní pointer events (žádná knihovna), žlutá svislá značka
  místa (`rozvCilZBodu` → řada + pořadí podle středu přístrojů,
  `rozvZnacka`; cíl jen ve **viditelné** části rámečku). Po tažení se
  potlačí následný `click` (zachytávací posluchač), aby rychlé tlačítko
  nevložilo přístroj podruhé.
  - **Duch** = přístroj nebo celý blok nakreslený **stejnou funkcí
    `rozvPrvekSvg` ve stejném měřítku** (`rozvDuchSvg`, `.rz-duch`,
    poloprůhledný, u bloku štítek „5 ks", mimo skříň šedý); u přesunu je
    kurzor na stejném místě přístroje, jako kde se chytil. **Původní místo
    zešedne** (`__rz.tazene`, třída `rz-tazeny`). **Esc během tažení** ho
    zruší (`rozvTahZrusit`, tažení dojede do puštění myši se značkou
    `zruseno`) — nic se nezmění.
  - **Automatický posun** (`rozvAutoKrok`, requestAnimationFrame — při
    stojící myši `pointermove` nechodí): ukazatel ve 56 px u okraje rámečku
    (nebo do 36 px za ním) posouvá rámeček vodorovně i svisle, tím rychleji,
    čím blíž okraji (2–26 px za snímek); **stránka se posouvá až u horního /
    dolního kraje okna a jen když rámeček svisle už nemůže**. Po posunu se
    znovu spočítá cíl pod kurzorem.
  - **Označený text na stránce** (třeba po Shift+klik) Chrome při stisku
    myši začal táhnout jako text a tažení přístroje **zrušil `pointercancel`**
    — tažení pak tiše nedělalo nic (našla prohlídka). Shift/Ctrl
    v pohledu proto text neoznačuje (`mousedown` → `preventDefault`), začátek
    tažení označení zruší a `dragstart` se během tažení potlačí.
- **Výběr víc přístrojů** (jako v Průzkumníku): **Ctrl+klik** přidá /
  ubere, **Shift+klik** úsek od posledního kliknutého (`__rz.kotva`) přes
  řady zleva doprava a shora dolů (`rozvPoradi`), **obdélník** tažením
  z prázdného místa pohledu (Ctrl + obdélník přidá; `__rz.obdelnik` kreslí
  `rozvSvg`, začátek je v mm skříně, takže roste i s automatickým posunem),
  **Ctrl+A** vše, Esc / klik do prázdna zruší. Model: `__rz.vyber` = hlavní
  přístroj, `__rz.vic` = celý výběr — **platí jen, když v něm hlavní je**
  (`rozvVic()`), takže kód, který vybere jeden přístroj, výběr víc zruší
  sám. `rozvVybrane()` = výběr v pořadí ve skříni.
  - **Tažení kteréhokoli vybraného přesune celý výběr** jako souvislý blok
    v původním pořadí na místo značky (`rozvPresunBlok`). Co se do cílové
    řady nevejde, **pokračuje na začátku další řady**, pak na konci řad nad
    ní (`rozvRozmistit` — stejné pravidlo jako zakreslení: nepřeplnit, dokud
    je jinde volno). Přeplní se jen cílová řada, když se blok do skříně
    nevejde vůbec (u přesunu nenastane — uvolní si místo; u kopií ano),
    a hláška to řekne. Hláška: „Přesunuto: 5 přístrojů — 4 do řady 2,
    pokračuje 1 v řadě 3…" se ZPĚT.
  - Klávesy nad výběrem: Delete, Ctrl+C / Ctrl+V (`__rzSchranka` je teď
    **pole** kopií), Ctrl+D (kopie za výběr, `rozvKopiePrvku` — nové uid
    a označení, **bez `napaji`**), šipky (blok o místo, ↑ ↓ do sousední
    řady). Pravý klik nad výběrem: Duplikovat, Kopírovat, Vložit za ně,
    Přesunout do řady N, Smazat vybrané (N) (`rozvKontextVic`).
  - **Vlastnosti výběru** (`rozvVlastnostiVicHtml`): „Vybráno 5 přístrojů",
    označení, **fáze všem** (i „postupně L1, L2, L3" u jednopólových),
    nadřazený chránič, ◀ ▶ ▲ ▼, ✥ Přesunout jinam, ⧉ Duplikovat, 🗑 Smazat
    vybrané (N), Zrušit výběr. Všechno přes `rozvZmena` = jedno ZPĚT / Ctrl+Z.
  - **Dotyk:** dlouhý stisk přístroje (`window.__ktDotykem` z časovače
    dlouhého stisku) zapne **výběr více** (`__rz.rezimVyberu`, modrý pruh
    „☑ Výběr více přístrojů — Vybráno: N · ✥ Přesunout jinam · ⋯ Další akce
    · ✓ Hotovo"), klepnutí pak přidává a ubírá; další dlouhý stisk otevře
    menu. Puštění prstu po dlouhém stisku se nebere jako klepnutí
    (`__rz.dlouhyStisk`). „☑ Vybrat víc" je i ve vlastnostech přístroje.
- **Dotyk (pravidlo 375 px):** žádné tažení — **klepnout na přístroj
  v knihovně → banner „klepněte do řady" → klepnout na místo v řadě**;
  „＋ Vložit" a rychlá tlačítka dají přístroj na konec vybrané řady (je-li
  plná, do první řady s místem — `rozvRadaProVlozeni`); přesun přes
  vlastnosti „✥ Přesunout jinam" a klepnutí do řady, nebo ◀ ▶ ▲ ▼.
  Na úzkém okně se po výběru posune na pohled / vlastnosti.
- **Klávesy** (když se nepíše do pole): Delete smaže (hláška se ZPĚT),
  Ctrl+Z vrací (společný zásobník), ← → posun v řadě, ↑ ↓ do sousední
  řady na podobné místo, Ctrl+D duplikát vedle, Ctrl+A vše, Esc zruší
  tažení / výběr / vkládání.
- **Označení** automaticky `předpona + (max + 1)` podle kategorie
  (`rozvDalsiOzn`; -FI/FA má vlastní řadu, AFDD sdílí -FA); jde přepsat
  ve vlastnostech; **„🔢 Přečíslovat označení"** = podle pořadí v řadách
  zleva doprava, každá předpona od 1 (se ZPĚT). Tlačítko je **natrvalo
  v liště nad čelním pohledem vedle − / ＋** (i s vybraným přístrojem)
  a v kontextovém menu přístroje pod čarou před Smazat — ve vlastnostech
  bez výběru ho starší technik nenašel (pokyn uživatele 2026-10-19).
- **Nadřazený chránič** (`rozvNadrazeneAuto`, běží v každé `rozvZmena`):
  jistič a AFDD (`ROZV_NADR_AUTO`) automaticky pod nejbližším **FI vlevo ve
  stejné řadě**; ve vlastnostech jde zvolit ručně (`nadrRucne`) i „žádný
  (přímo z přívodu)"; smazaný ručně zvolený chránič → zpátky automaticky.
  U QM, SPD, FI, RCBO, rezervy a svorek se nevolí (`ROZV_NADR_BEZ`).
- **Vlastnosti** (`#rz-vlastnosti`): označení, název vývodu (nabídka názvů
  obvodů), fáze (— / L1 / L2 / L3 / 3f; 3pólové dostanou 3f), vývodový
  kabel typ + průřez, nadřazený chránič, sbalené „Další údaje" (Ib pro
  oteplení, poznámka), souhrn parametrů z kopie, ◀ ▶ ▲ ▼, ⧉ Duplikovat,
  🗑 Smazat, Hotovo. Psaní překreslí jen pohled (kurzor zůstane v poli).
  Bez výběru: souhrn rozvaděče, Přečíslovat, Vyměnit skříň.
- **Pravý klik na přístroj = kontextové menu** (2026-10-19) — **totéž menu
  programu jako v tabulce měření** (`ktOtevrit`, stejný vzhled, Esc, šipky,
  Shift + pravý klik = nabídka prohlížeče, na dotyku dlouhý stisk 550 ms).
  `ktZkusit` se nejdřív zeptá `rozvKontextZkusit()`; pravý klik přístroj
  i vybere. Položky (`rozvKontextPolozky`): Vlastnosti (skočí do pole
  Název vývodu), Duplikovat · Ctrl+D, Kopírovat · Ctrl+C, Vložit za něj ·
  Ctrl+V (bez schránky šedá — `ktOtevrit` nově umí `vypnuto` a `klavesa`),
  Vložit rezervu vedle (1 M), Přesunout do řady N (každá jiná řada, na
  konec), 🔢 Přečíslovat označení, Smazat · Delete. **Schránka `__rzSchranka` je v paměti** (kopie
  přístroje), takže jde vložit i do jiného rozvaděče; Ctrl+V s vybraným
  přístrojem vkládá za něj, bez výběru na konec vybrané řady; vložená kopie
  dostane nové `uid` a další volné označení. Klávesy platí, jen když se
  nepíše do pole (tam Ctrl+C/V patří prohlížeči).
- Vymyšlený **byt 3+1** pro testy: `testy/rozvadec-byt.js` (skříň 3×12:
  QM, SPD, sporák B25 3P; dva chrániče 4P 40/30 s jističi; RCBO balkon).

**Oprava — výběr musí být vidět a jít zrušit klikem mimo přístroj (2026-11-16,
po vyzkoušení uživatelem):** rámeček vybraného přístroje dostal silnější obrys
a slabé modré podbarvení (dřív jen tenký obrys 1,3 px, na šedé liště přehlédnutelný).
Navíc **pruh „Vybráno: …" nad čelním pohledem** (`rozvVybranoPruhHtml`,
`.rz-vybrano`) s tlačítkem „✕ Zrušit výběr" — jmenuje vybraný přístroj, nebo
u víc vybraných jejich počet. **Klik kamkoli mimo přístroj výběr zruší** —
dřív to platilo jen na místě, které šlo vyhodnotit jako cíl vložení (`cil`
z `rozvCilZBodu`); teď i v prázdné části skříně bez cíle, mimo skříň v rámečku
pohledu i mimo samotné `<svg>` (šedý okraj `#rz-svg-ram`, volná plocha editoru
mezi knihovnou a vlastnostmi — druhý posluchač `click` mimo `.rz-svg`).
Výjimky: knihovna, panel vlastností, lišta (`.rz-lista`), lišta akcí u výběru
(`#rz-akce`) a tlačítka/pole uvnitř — tam klik na výběr nesahá. Výběr
obdélníkem, dlouhý stisk (výběr víc na dotyku) a Esc fungují beze změny.

### Mezery mezi přístroji (v9.130)

Pokyn uživatele 2026-10-22: „přidaný přístroj se automaticky řadí doleva,
jenomže v praxi se tam někdy dělají mezery … nebo něco je vlevo a něco
vpravo. Chtělo by to mít volnost kam to položit — po půlmodulové délce."

- **Data:** přístroj má volitelné `x.mezera` = volné místo PŘED ním
  v modulech (po ½). **Bez klíče = žádná mezera** — rozvaděč uložený dřív
  se otevře i uloží bajtově stejně (test proti verzi z gitu: data, čelní
  pohled, schéma, popisky, fáze, oteplení, PDF znak po znaku). Klíč se
  zapisuje jen při skutečné mezeře (`rozvZPozic` ho při 0 maže).
- **Mezera není přístroj.** Schéma, fáze, oteplení, seznam do PDF,
  zakreslení i strom chodí po `prvky`, takže ji nevidí — **nic z nich se
  neměnilo**. Ukazují ji jen věci, které kreslí polohu: čelní pohled
  (prázdná DIN lišta), **osazení na listu 1 schématu** (přeškrtnutá jako
  volné místo) a **popisky pod přístroje** (prázdné políčko přesně v šířce
  mezery, `rz-pp-mezera`).
- **Poloha** = součet šířek a mezer před přístrojem: `rozvPozice(rada)` →
  `rozvZPozic(rada, poz)` (co by se překrylo, odsune se doprava). Plnost
  řady = **konec posledního přístroje** `rozvKonec` (vkládání, přeplnění,
  šířka SVG); „volno" v řadě = šířka skříně − součet šířek (mezery jsou
  volné místo).
- **Pravidla (WYSIWYG — hýbe se jen to, s čím technik hýbe):**
  - **Puštění do volného místa** (mezi přístroji nebo za poslední; myš,
    klepnutí z knihovny / ✥, ▲ ▼) = přístroj padne přesně tam, kam ukazuje
    žlutý **obrys** během tažení (`#rz-znacka-misto`), po ½ modulu
    (`rozvCilZBodu(cx, cy, o)` → `poz`, `rozvVolneMisto`, `rozvPolozitNa`).
    **Ostatní přístroje se nehnou** — po přesunutém zůstane volné místo.
    U klepnutí padne přístroj středem na místo klepnutí.
  - **Na levou půlku přístroje s mezerou před ním** = těsně před něj (do
    mezery), když se tam vejde — jinak jako dřív.
  - **Na přístroj** = vložení do pořadí jako dřív (`rozvVlozitNa`): přisedne
    k předchozímu, další se odsunou jen o tolik, kolik je potřeba
    (mezeru za sebou spotřebují). „＋ Vložit", rychlé přidání, Duplikovat,
    Ctrl+V a zakreslení dál skládají těsně.
  - **Smazání** (`rozvOdebrat`): přístroje těsně za smazaným se přisunou
    (jako dřív), přístroj za mezerou zůstane na místě.
  - **◀ ▶** (i šipky): o ½ modulu, když je na té straně volno, jinak
    výměna se sousedem jako dřív (`rozvPosun` → `rozvMezeraPosun`).
  - **Vlastnosti přístroje: „↔ Mezera vlevo − ½ / + ½"** (`tdRMezera`);
    + ½ odsune i přístroje těsně za ním, za kraj skříně ne (hláška).
  - Všechno přes `rozvZmena` = ZPĚT i Ctrl+Z; `rozvRadyOtisk` počítá
    i mezery (přesun o ½ není „na stejném místě").
  - Výběr víc přístrojů se šipkami posouvá postaru (blok v pořadí).
- Do Novinek se nedělalo (o kartu si uživatel neřekl).

Test: `testy/test-rozvadec-mezery.js` (41 kontrol — starý rozvaděč z verze
v gitu (STARA_PORT 8902) beze změny ve všem, tažení skutečnou myší do volna
s obrysem, ½ modulu, na přístroj postaru, na levou půlku přístroje s mezerou,
Ctrl+Z, ◀ ▶ po ½ a výměna, Mezera vlevo, ▼ na totéž místo, smazání ve
skupině vpravo, vložení do pořadí i do volna, + ½ u kraje skříně, klepnutí
z knihovny, byt 3+1 ve 3×18 s mezerami: schéma bez prázdného sloupce
(jednopólové listy shodné s bytem bez mezer), osazení s přeškrtnutou
mezerou, popisky 8,75 / 35 / 35 / 70 mm, fáze, oteplení a seznam beze
změny, telefon 375 px).

### Orientace při překreslování podle fotky — pruh výrobce a čísla pozic (2026-10-26)

Hlášení uživatele: skládá v čelním pohledu existující rozvaděč podle fotky
a ztrácí se — přístroje vypadají všechny stejně a musí počítat místa od kraje.

- **Pruh se značkou a řadou výrobce** nahoře na každém přístroji
  (`rozvVyrZnacka(p)`, kreslí `rozvPrvekSvg` — tedy obrazovka, PDF, duch při
  tažení, PSC i čela ve 3D): „hager MY", „OEZ LSN", „Eaton PLS6". **Barva podle
  výrobce** (`ROZV_ZNACKY`, pevná tabulka, tmavé tóny s bílým textem —
  kontrast ≥ 4,5 : 1 hlídá test; kategorii dál rozlišuje barva těla a hodnota).
  Výrobce se hledá po slovech bez háčků (`moeller` = Eaton, `schneider
  electric` = Schneider). **Neznámý výrobce = šedá se jménem, obecný
  (vestavěné položky) = šedý pruh bez textu**, rezerva pruh nemá. Text se
  **zkracuje, písmo se nezmenšuje** (`rozvZnackaText`: celé → zkratka značky +
  řada, „SE iC60N", „SIE 5SL6" → značka → „…"); celý název v bublině.
  Označení, hodnota a páčka jsou o pruh níž, svislý vývod má nejvýš 12 znaků.
  V PDF pruh zůstává (je to užitečný údaj) — černobíle je to tmavý pruh
  s bílým textem. „DŘÍVE VYRÁBĚNÝ" v pohledu nic navíc nemá.
- **Čísla pozic nad řadou** (`rozvCislaPozicSvg`) — drobná šedá čísla modulů
  jako vylisovaná na skříni. **Jen obrazovka**: kreslí se jen bez `o.tisk`,
  osazení ve schématu je samostatná větev, takže do PDF, tisku, schématu ani
  3D nejdou; data rozvaděče ani označení nemění; `pointer-events="none"` —
  klik na číslo je klik do prázdna. Volba v panelu Vlastnosti (bez výběru)
  **„⚙ Nastavení čelního pohledu"**: průběžně přes řady (výchozí, 2. řada
  13–24 u 12 modulů) / každá řada od 1 / nečíslovat — jen v prohlížeči,
  localStorage `revize_el_rz_cisla`. Písmo aspoň 9 px na obrazovce; když se
  čísla do modulu nevejdou (oddálení), jen každé druhé. Čísla jsou na mřížce
  modulů, ne přístrojů (i u šířky 1,5 M). Jen DBO (PSC má pole v mm).

Test: `test-rozvadec.js` (pruh u 1modulového přístroje čitelný a podle
výrobce, kontrast, neznámý / obecný, 36 čísel průběžně, přepínač od 1,
data beze změny, každé druhé při oddálení, **klik na číslo skutečnou myší
nezmění výběr ani scrollLeft**). Novinky se nedělaly.

#### Předloha z fotky nad řadou (POKUSNÁ funkce, 2026-10-26, blok „PŘEDLOHA Z FOTKY")

Cíl: technik nepřebíhá očima mezi fotkou a programem — fotka řady je přímo
v řadě ve stejném měřítku a přístroje jen „obkresluje".

- **„📷 Předloha z fotky"** v liště nad čelním pohledem (DBO) → okno
  `#modal-rz-predloha`: řada (předvolená vybraná), „📂 Vybrat nebo vyfotit
  fotku…" (`accept="image/*"` — telefon nabídne fotoaparát) nebo přetažení.
  **Ořez a zarovnání jsou jedno a totéž:** obdélník s rohy (myš i prst),
  **levá hrana = „◀ začátek řady", pravá = „konec řady ▶"**, uvnitř žluté
  čárky po modulech (podle skříně) — mají sedět na hrany přístrojů na fotce.
  ⟲ Otočit o 90°, posuvník „Narovnat" ±10° po ½°. Zdroj se nejdřív zmenší
  na 2400 px (otáčení), výřez se uloží jako **JPEG 0,7, nejvýš 1600 px**.
- Výřez se kreslí `<image>` **přes** řadu (`rzpObrazekSvg`, roztažený na
  `modulu × 17,5 mm` a výšku řady, `preserveAspectRatio="none"`, výchozí
  průhlednost 50 %, `pointer-events="none"` — přístroje jdou dál táhnout
  a vybírat). Odkaz `blob:` místo `data:` (SVG se při tažení překresluje).
  Pod lištou řádek na každou předlohu: posuvník **Průhlednost**, 🙈 Skrýt /
  👁 Ukázat, ✂ Upravit (znovu ořez z uloženého pruhu), 🗑 Smazat (ZPĚT).
- **Úložiště — mimo data rozvaděče:** jeden klíč IndexedDB
  **`dok_rzPredlohy`** v téže databázi (`revize-el-db`),
  tvar `{ uidRozvaděče: { indexŘady: { src, w, h, op, skryto, t } } }`.
  **NENÍ v `DOK_IDB`** → nejde do localStorage kopie DOK, do souboru dokumentu
  ani do automatické zálohy. Bez IndexedDB (iOS) localStorage
  `revize_el_rz_predlohy`. Načítá se poprvé při kreslení editoru
  (`rzpNacist`), předlohy smazaných rozvaděčů se přitom uklidí.
  **Nevejde-li se** (`rzpZapsat` vrátí false — tx.onabort / výjimka / plný
  localStorage): hláška „Fotka se do úložiště prohlížeče nevešla…",
  předloha se nepřidá, nic nespadne.
- **Nikdy do PDF, tisku, schématu ani 3D** (jen bez `o.tisk` v `rozvSvg`).
  **Do ruční zálohy jen na vyžádání:** zaškrtávátko v Nastavení u „Stáhnout
  zálohu" — „Přiložit i fotky předloh rozvaděčů (soubor bude větší)", výchozí
  ne; záloha pak nese `rzPredlohy` (`buildZalohaBlob(navic)`), obnova je
  vrátí (`rzpObnovitZeZalohy`). Na GitHub nic.

Test: `test-rozvadec.js` (nahrání souboru, tažení rohů myší, mřížka,
narovnání, použití — šířka řady, IndexedDB, ne v datech ani localStorage,
výběr přístroje přes fotku, průhlednost a skrýt, PDF bez fotky, záloha bez
fotek a se zaškrtnutím s nimi, obnova po načtení stránky, plné úložiště,
smazání). V `test-mobil.js` stavy „rozvaděč – předloha z fotky, ořez (okno)"
a „…předloha nad řadou, nastavení čelního pohledu". Posuvníky průhlednosti a narovnání mají na telefonu 44 px
(blok MOBIL).

#### Pole s nabídkou v editoru rozvaděče jdou přepsat (2026-10-26)

- **Pole s nabídkou jdou přepsat** (připomínka uživatele
  2026-10-26 se snímkem „Vývodový kabel / Průřez" — „musím vybrat jen něco ze
  seznamu, chci tam napsat, že není vývod, jen rezerva"). Obecný trik
  s datalistem (`focusin` pole s hodnotou z nabídky vyprázdní, ať je vidět celá
  nabídka) dělal z pole na pohled výběr ze seznamu. V `#screen-dok-form`
  rozvaděče (DBO i PSC) se pole **nevyprazdňuje, jen se označí** — psaní
  hodnotu přepíše. Pod kabelem řádek „Do polí jde napsat i vlastní text
  (např. „rezerva")…", v nabídce kabelu volba „bez kabelu – rezerva".

Test: `test-rozvadec.js` (klepnutí do kabelu „CYKY-J" hodnotu nechá a označí, „rezerva" se zapíše).

### Připomínky z praxe 27. 10. (2026-10-27)

#### Barvy pruhu: výrobce | ampéráž

Přepínač **„Barvy: výrobce | ampéráž"** v liště nad čelním pohledem vedle
„Přečíslovat označení" (`rozvBarvyPrepinacHtml`, `tdRBarvy`) — jen
v prohlížeči, localStorage `revize_el_rz_barvy` (`vyrobce` výchozí / `proud`).
V režimu ampéráž má pruh nahoře na přístroji (ne celý přístroj) barvu podle In
(`rozvAmpBarva`, tabulka `ROZV_AMP_BARVY` doslova podle zadání: kód páček
jističů OEZ LSN, katalog 3081-Z01-06 str. 6 pro 0,2–63 A, 80–125 A podle
terčíků pojistek; 0,2–1,6 A černá). **In je v pruhu vždy textem** („16 A"),
barva textu podle jasu pozadí, bílá má rámeček. Jiný proud (3 A, 160 A) =
šedý pruh s textem, přístroj bez In (SPD, zdroje) = šedý bez textu. Legenda
v „ⓘ" vedle přepínače (na telefonu pod ním). Do PDF jde právě zapnutý režim
(`rozvSvg` čte tutéž volbu). Data rozvaděče se nemění.

Test: `test-rozvadec.js` (všech 14 barev, 13 A písková, 3 A a SPD šedé,
bílá s rámečkem, legenda, PDF v obou režimech).

#### Vypínače: -QH hlavní, -Q ostatní

Konvence uživatele (2026-10-27): **-QH** = hlavní vypínač (víc hlavních →
-QH1, -QH2…), **-Q** = ostatní vypínače a odpínače. Kategorie `QM` zůstává
(teď „Vypínač / odpínač", skupina knihovny „Vypínače"); předpona se bere
podle role (`rozvPredponaPrvku`, `rozvHlavniVypinace`): hlavní = výslovně
zaškrtnuté **„Hlavní vypínač"** ve vlastnostech (`x.hlavni = true`), jinak
první vypínač v pořadí řad (na přívodu), který nemá `x.hlavni = false`.
Zaškrtnutí dalšího ponechá i dosavadní hlavní (QH1 + QH2); automatické
označení -QH/-Q se při změně role přejmenuje samo, ručně napsané ne. Kopie
hlavní není. **-QM (motorový spouštěč, kategorie `MS`) patří ke zvláštnímu
zadání ovládacích obvodů — tady se nedělal.**

**Starý rozvaděč s -QM1 se při otevření nepřeznačí** (data se otevřením
nemění); nad pohledem jeden nenápadný řádek „Rozvaděč používá starší značení
vypínačů (QM). Přečíslovat na QH/Q?" (`rozvQmUpozHtml`) — „🔢 Přečíslovat
vypínače" (jen vypínače, se ZPĚT) nebo „Nechat" (localStorage
`revize_el_rz_qm_nechat`, seznam uid). Schéma, seznam, popisky a dokumenty
berou `x.ozn`, takže se nové značení promítne samo.

**Upraveno ve stejném commitu:** `test-rozvadec.js`, `-dokumenty`,
`-faze-otepleni`, `-schema` čekaly -QM1 u nově vloženého vypínače (teď -QH1)
a skupinu „Hl. vypínače".

#### Typ obvodu a značka zásuvky ve schématu

Pole **„Typ obvodu"** ve vlastnostech vývodu (dřív „Spotřebič ve schématu";
klíč dat zůstal `x.spotr`, `RS_SPOTR`): zásuvky / světla / spotřebič / motor /
jiný, první volba „podle názvu (…)" = odhad z názvu vývodu
(`rsSpotrPredikce`: „zás…", „zásuv…" → zásuvky, „světl…", „osvětl…" →
světla) — **odhad se neukládá**, do dat jde jen ruční volba. Schéma:
zásuvky → značka zásuvky ČSN EN 60617-11 (`RS_ZNACKY.zasuvka`, stopka do
vrcholu oblouku otevřeného dolů, bez příčky — podle značky, kterou uživatel
zná z výkresů, 2026-10-28), trojfázová navíc text **„3/N/PE"** pod značkou (počet vodičů dál
lomítky na vývodu), světla → svítidlo ⊗, spotřebič a jiný → obdélník,
motor → M. Vektorové PDF beze změny cesty. Typ obvodu použije i odhad Pi
(níž).

**Upraveno:** `test-rozvadec-schema.js` (popisek a volby pole).

#### Průběžný odhad oteplení v liště

Nad čelním pohledem (DBO i PSC) ukazatel **„Oteplení ≈ 38 / 47 W (81 %)"**
(`#rz-otepl-ukaz`, `rozvOteplUkazatelHned`) — **táž funkce
`rozvOteplVypocet` jako list „Výpočet oteplení"**, žádný druhý výpočet.
Semafor: pod 80 % zelená, 80–100 % oranžová, nad 100 % červená. Bez Penc
šedě „Oteplení: skříň nemá Penc – doplnit", přístroje bez Pv se dopíšou
„(3 přístroje bez Pv)" — Pv se nevymýšlí. Bublina „Předběžný odhad podle
čl. 10.10.4.2 – závazný je list Výpočet oteplení."; klepnutí přepne na
Dokumenty, otevře oddíl oteplení a skočí do Penc. Výpočet nelze (víc polí PSC,
nad 630 A, prázdný rozvaděč) = ukazatel schovaný. Do PDF nejde. Při plném
překreslení pohledu se počítá hned (jinak by se lišta posunula až po
vykreslení a rolování), při tažení se zpožděním 80 ms. V knihovně skříní
(DBO) má skříň s Penc štítek **„≈ 72 %"** = dosavadní ztráty návrhu proti
jejímu Penc (`rozvOteplKnihHtml`).

Test: `test-rozvadec.js` (tři barvy, bez Penc, bez Pv, klepnutí, PDF bez
ukazatele, štítek v knihovně).

#### Instalovaný příkon Pi — rychlý odhad

Pole **Pi (kW)** je ve vlastnostech vývodu hned pod Typem obvodu (dřív ve
sbalených „Další údaje") s tlačítkem **„🧮 Odhadnout…"** → okno
`#modal-rz-pi` (`rozvPiDialogHtml`, typ předvybraný z Typu obvodu, v okně jde
změnit jen pro výpočet): zásuvky a světla počet × příkon, spotřebič rychlé
volby `ROZV_PI_SPOTR` (bojler 2, sporák 9, varná deska 7,4, trouba 3,5, myčka
2,2, pračka 2,2, sušička 2,5, klimatizace 1,5, nabíječka EV 11 kW; tepelné
čerpadlo a jiný = zadat), motor Pn ze štítku, jiný příkon. Výchozí zásuvka
0,2 kW/ks, svítidlo LED 0,03 kW/ks — **volba technika, ne údaj z normy**;
všechny jdou změnit v **„⚙ Nastavení konfigurátoru"** (v okně i v panelu
Vlastnosti bez výběru), jen v prohlížeči: localStorage `revize_el_rz_pi`
(jen odchylky, „↺ Výchozí hodnoty" klíč smaže), do rozvaděče se neukládají.

- „Použít odhad" zapíše `x.pi` a **`x.piOdhad`** = popis výpočtu („8 zásuvek
  × 0,2 kW") → u pole štítek **„odhad"** s bublinou. **Ruční přepsání Pi
  `piOdhad` smaže.** Je-li v Pi ručně zadaná hodnota, odhad ji **nikdy
  nepřepíše** (tlačítko vypnuté, okno to řekne).
- Schéma: odhadnuté Pi v tabulce pod schématem s **„≈"** („≈1,6") a pod
  tabulkou „≈ = odhad instalovaného příkonu" (jen když na listu nějaký je).
- Součty v tabulce listu 1 (tech.pi, Pm) se nemění; Pi vývodů používá
  výpočet soudobosti (oddíl níž). Rozvaděč bez odhadu beze změny (klíč
  vzniká jen použitím odhadu).

Test: `test-rozvadec.js` (8 × 0,2 = 1,6 kW, štítek, ≈ ve schématu, ruční
přepsání, nepřepíše ruční, spotřebič a motor, nastavení jen v prohlížeči).
V `test-mobil.js` stavy „…barvy podle ampéráže s legendou, ukazatel
oteplení", „…odhad instalovaného příkonu Pi (okno)", „…vývod s odhadem Pi".

### Soudobý příkon Pp a návrh hlavního jističe (2026-10-29, blok „ROZVADĚČ — SOUDOBOST")

Zadání uživatele: z Pi vývodů spočítat soudobý příkon Pp, výpočtový proud Ip
a navrhnout hlavní jistič před elektroměrem. **Jen podle ČSN 33 2130 ed. 4**
(12/2024, příloha A výpočtové zatížení, příloha B byty). Výchozí β jsou
v **⚙ Nastavení konfigurátoru** (jen v prohlížeči, localStorage
`revize_el_rz_soud`, jen odchylky, „↺ Výchozí β") a jdou **přepsat
u rozvaděče**. U každé β se ukazuje zdroj. Tabulky distributorů se nepoužívají.

**Dávka 2 norem (2026-11-04) — přílohy A a B ověřeny v plném znění:**
- **Charakter odběru bytu T1–T6** (čl. 8.1.3) místo stupně elektrizace;
  Pb (A.1): T1, T2 = 7 kW, T3 = 11 kW, T4–T6 zadat. Ukládá se `'T1'`…`'T6'`;
  starší `stupen: 'A' | 'B' | 'C'` se **nepřepisuje**, jen se zobrazí jako
  T1 / T3 / zadat (`rzsTypBytu`). Nastavení `pb.T1…T3` (starší `pb.A`, `pb.B`
  platí dál).
- **β(n) = tab. B.1** (`RZS_BYTY_TAB`: n = 1–28, 30, 40, 50, 60, 80, 100),
  jinak Ruscův vzorec βn = β∞ + (1 − β∞)/√n, β∞ = 0,20 zaokrouhleno na
  setiny; β∞ v Nastavení (`byty.inf`), jiné než 0,20 = vzorec pro všechna n.
  Limit „nad 34 zadat ručně" zrušen.
- **cos φ výchozí 0,9** (čl. A.2, bytový odběr) — v listu PDF se uvádí zdroj.
- **β skupin spotřebičů norma neuvádí** — kuchyně „zpracovatel (praxe)",
  EV „zpracovatel; … ověřit v ČSN 33 2000-7-722 ed. 3". Štítek „ověřit v ČSN
  33 2130 ed. 4" už nikde není.
- Tabulka zkoušek i) cituje `ČSN 33 2130 ed.4, čl. 8.7.3, tab. 7`, výchozí
  podklady protokolu vnějších vlivů `ČSN 33 2130 ed. 4` (jen nové protokoly).

Test: `testy/test-normy-soudobost.js` (17 kontrol).

**Co v programu bylo (2026-10-29):** soudobost tu nebyla. „Součinitel
soudobosti RDF" (oddíl Oteplení, `rotRdf`, `tech.rdf`) je jmenovitý
součinitel rozvaděče podle ČSN EN IEC 61439 pro oteplení — **jiný pojem,
nesahá se na něj**; pole Pi / Pm v tabulce listu 1 schématu (`tech.pi`,
`tech.pm`) zůstávají ruční. Výpočet stojí na poli Pi vývodu a odhadu Pi
(viz „Instalovaný příkon Pi — rychlý odhad“); Ib ani fáze Pi nepoužívají a nezměnily se.

- **Skupiny** `RZS_SKUPINY` (klíč, název, výchozí β, zdroj, ověřit):
  kuchyně 0,4 (ČSN 33 2130, rozsah 0,35–0,5, ověřit), nabíjení EV 1,0
  (ČSN 33 2130 – bez dynamického řízení, ověřit), osvětlení, zásuvky, ohřev
  vody, TČ / vytápění, klimatizace, pračka a sušička, motory 1,0 **bez
  zdroje** (šedý štítek „β nezadáno" → odkaz do Nastavení), ostatní 1,0.
  Pp skupiny = Σ Pi × β.
- **Pole vývodu „Skupina soudobosti"** (`x.soudSk`; jen u vývodů s polem Pi,
  `rzsMaPole`): první volba „podle typu (…)" = odhad `rzsPredikce` z Typu
  obvodu (zásuvky / světla / motor), druhu spotřebiče z odhadu Pi (popis
  `piOdhad` začíná názvem z `ROZV_PI_SPOTR`) a z názvu vývodu — **odhad se
  neukládá**, do dat jde jen ruční volba.
- **EV:** „dynamické řízení výkonu" (`evDyn`) → β, nebo **limit nabíjení
  [kW]** (`evLimit`) = Pp skupiny EV (nejvýš Σ Pi).
- **„Nepracuje současně s"** (`x.soudBlok` = uid vývodů nebo `sk:skupina`;
  sbalené pod skupinou, nabízí jen vývody s Pi a skupiny v rozvaděči).
  Jednotka = vývod, nebo celá odkazovaná skupina; spojené jednotky se počítají
  jen **největší** (po β), ostatní „bojler 2 kW nezapočten – nepracuje
  současně s …". Odškrtnutí zruší vztah z obou stran. Jde přes `rozvZmena`
  (ZPĚT, Ctrl+Z).
- **Více bytů** (`byty: { zap, n, stupen, pb, beta, pbZ }`): Pp = n × Pb ×
  β(n); Pb podle stupně A 7 / B 11 kW (Nastavení), C zadat nebo **převzít
  z výpočtu jiného rozvaděče** (výběr z rozvaděčů s Pp). β(n)
  `RZS_BYTY_BETA` 1–34 (ed. 3 podle podkladů ČVUT, „ověřit v příloze B
  ed. 4"), nad 34 hláška „zadejte β ručně". Skupiny vývodů se přičtou jako
  společné spotřeby domu.
- **Výpočet** `rozvSoudVypocet(d)` (čistá funkce — panel, lišta i PDF):
  Ip = Pp·1000 / (√3·400·cos φ) u 3f, Pp·1000 / (230·cos φ) u 1f; cos φ
  výchozí 0,95 (`cos`); přívod podle soustavy (1… = 1f, 3… = 3f), jde
  přepnout (`faze`). Navržený jistič = nejbližší vyšší z `RZS_RADA`
  (10–125 A). **Skutečný** = předřazený jistič z hlavičky (`privodJistic`) →
  hlavní vypínač -QH / přívodní přístroj → jmenovitý proud přívodu;
  ✓ vyhovuje / ✗ menší než Ip. **Nic se samo nemění** — jen „✓ Použít
  navržený" (zapíše „3×25 A" do Předřazeného jističe, ZPĚT), když rozvaděč
  žádný hlavní jistič nemá. Upozornění: vývody bez Pi (nezapočteny),
  selektivita (hlavní ≤ největší jistič vývodu), β nezadáno.
- **Panel „⚡ Soudobost a hlavní jistič"** ve vlastnostech rozvaděče (bez
  výběru, DBO i PSC): skupiny pod sebou (Pi × β [pole] = Pp, zdroj),
  blokování, Pp, Ip, návrh, skutečný, upozornění, sbalené „Další nastavení
  výpočtu" (cos φ, přívod, byty). Psaní přepočítá panel a kurzor zůstane
  v poli. **Bez Pi** jen sbalený řádek s nápovědou a volbou „Napájí více
  bytů". Data rozvaděče `d.soudobost` (`__rz.soud`, `cist`) — **jen co
  technik zadal**, při otevření se nic nezapisuje.
- **Souhrn v liště** nad čelním pohledem vedle oteplení: **„Pp ≈ 14,2 kW →
  25 A"** (`#rz-soud-ukaz`, červeně s ✗ když skutečný jistič nestačí; bez Pi
  schovaný); klik otevře panel.
- **List „Výpočet soudobého příkonu"** (`rozvSoudListSvg` — A4 na šířku,
  vektorově, rám se zónami a razítko jako schéma, jen jednoduché prvky):
  tabulka skupin (vývody s Pi, „(odhad)" u odhadnutého, Pi, β, **zdroj β**,
  Pp), byty, blokování, Pp, cos φ, Ip, navržený a skutečný jistič,
  upozornění a „Výpočet podle ČSN 33 2130 ed. 4; koeficienty β zadal
  zpracovatel." Písmo PDF nemá √ ✓ ✗ — v listu „1,732" a VYHOVUJE /
  NEVYHOVUJE. V Dokumentech zaškrtávátko **„výpočet soudobého příkonu"**
  (`dokVyber.soudobost`, výchozí zapnuto) **jen když má rozvaděč Pi** (nebo
  byty) — jinak se nenabízí a PDF je beze změny; v PDF za schématem.
  **Ukládá se jen vypnuté** (`cist` zahodí `soudobost: true`, v9.135) —
  starý rozvaděč s ručním Pi by jinak pouhým otevřením Dokumentů dostal
  nový klíč. Hlídá `test-rozvadec-stara-data.js` (rozvaděč, zpráva, záloha
  a import CSV 43 / 50 / 51 sloupců proti staré verzi na 8902 — při přenosu
  pustit se `STARA=<předchozí vydání>`).

Test: `test-rozvadec.js` (+17: kuchyně 13,1 × 0,4 = 5,24, souhrn v liště,
β z Nastavení a přepsané u rozvaděče, EV s limitem 3,7, bojler × TČ, skupina
podle typu se neukládá, byty 10 × 11 × 0,45 = 49,5 a n = 40, Ip 21,6 A →
25 A a 1f 65 A → 80 A, vývod bez Pi, Použít navržený, ✗ menší jistič,
list se zdroji β, bez Pi bez listu, starý rozvaděč beze změny, vektorové PDF
přes pdftotext). V `test-mobil.js` stavy „…panel Soudobost a souhrn Pp
v liště", „…vývod: skupina soudobosti a „Nepracuje současně s"" a
„…soudobost: více bytů a Nastavení konfigurátoru β".
**Upraveno:** `test-rozvadec-psc.js` (DBO porovnání bez souhrnu, sbaleného
panelu a nastavení soudobosti). Novinky se nedělaly.

### Ovládací obvody — stykače, relé, spouště, tlačítka (2026-10-29, bloky „ROZVADĚČ — OVLÁDACÍ OBVODY")

Zadání uživatele 2026-10-29 (návrh schválen týž den: SF = tlačítko -SB,
CENTRAL STOP z jističe před hlavním vypínačem, svorky i do čelního pohledu,
příslušenství s označením přístroje, sloupec `typ_prislusenstvi`).

- **Knihovna:** nové kategorie **MS** motorový spouštěč (-QM; kategorie QM
  dál = vypínač, -QM u MS nehlásí „starší značení"), **PRISL** příslušenství
  (napěťová / podpěťová spoušť, pomocný a signalizační kontakt, motorový
  pohon) a **VNEJSI** prvek mimo rozvaděč (vyrážecí tlačítko, HDO, termostat,
  čidlo, výstup na svorky). **SF = „Tlačítko / ovladač / přepínač", nová
  předpona -SB** (kód SF v datech zůstává; starý přístroj bez kontaktů má na
  čele dál „SF"). KA = „Relé (instalační, impulzní, monitorovací)", HL =
  „Kontrolka". Skupina knihovny **„Ovládání"** (KM, KA, KT, SF, HL, MS, PRISL,
  VNEJSI), „Ostatní" už jen PJ, X, XS, JINE, REZ.
- **Nová pole (nepovinná, ukládají se jen vyplněná — `ROZV_PRISTROJ_NAVIC`):**
  `uc`, `kontakty` („2Z", „1Z1V", „1P"), `ieAc1` (A), `peAc3` (kW), `rozsah`,
  `prislK` (řady, ke kterým se příslušenství hodí; prázdné = univerzální),
  `montaz` (`lista` / `bok vlevo` / `bok vpravo` / `dvere` / `mimo`; neznámý text =
  „výrobce neuvádí"), `prislTyp` (druh — ze sloupce, jinak z názvu,
  `rozvPrislTyp`). **CSV:** `uc;kontakty;ie_ac1;pe_ac3_kw;rozsah_nastaveni;
  prislusenstvi_k;montaz;typ_prislusenstvi` (šablona 51 sloupců); starý soubor
  beze změny, neznámá kategorie řádek přeskočí, neznámý sloupec se ohlásí.
- **Vestavěné obecné:** stykače s kontakty a Uc 230 V AC (km-20-2, km-25-2,
  km-25-4, km-40-4), relé 1P, impulzní relé, schodišťový automat, tlačítko
  ZAP/VYP 1Z1V, přepínač 0/1/AUTO, motorový spouštěč 3P 6,3–10 A, napěťová
  a podpěťová spoušť 230 V AC, pomocný kontakt 1Z1V, vyrážecí tlačítko,
  tlačítko a kontakt HDO (mimo rozvaděč). Montáž příslušenství prázdná.

**Příslušenství** je v řadě samostatný přístroj s `x.prislNa` (uid přístroje)
a `x.strana`. **`rozvPrislUklid()` v každé `rozvZmena`** ho přisune těsně
k přístroji (vlevo → přístroj → vpravo) a dá mu jeho označení — posouvá
se, kopíruje (`rozvKopieSkupiny`) a maže s ním, mezi ně nejde nic vložit,
tažení / ◀ ▶ / ✥ berou celou skupinu (`rozvSkupinaPrvku`, `rozvSRozsirenim`).
Čelní pohled, seznam, popisky ani 3D se kvůli tomu neměnily. „＋ Příslušenství"
ve vlastnostech (okno `#modal-rz-prisl`) nabídne jen kompatibilní
(`rozvPrislKompat`: spouště ne ke stykači a relé, `prislK` × řada přístroje);
prázdná montáž = dotaz na stranu. Zatím jen na DIN liště.
Pozn.: v návrhu bylo `x.prisl = [...]` uvnitř přístroje; samostatný přístroj
v řadě je jednodušší (kreslení a seznam beze změny), data jsou stejně volitelná.

**Prvky mimo rozvaděč** `d.vnejsi = [{ uid, knih, p, ozn, misto, dvere }]` —
vlastní seznam „🚪 Prvky mimo rozvaděč" pod pohledem, panel vlastností
(`__rz.vyberVn`), předpona podle druhu (`ROZV_VNEJSI_OZN`: -SB, -HDO, -BT, -B,
-A). Do čelního pohledu nejdou; tlačítko s montáží „dveře" taky sem (bez svorek).

**Ovládání** `x.ovl = { z: uid zdroje, retez: [{ u, k: 'Z'|'V', c?, t? } |
{ par: [[…], …] }] }` u cívky stykače / relé, spouště, pohonu, kontrolky
a výstupu (`rozvMaCivku`). Vývod `x.spina = uid stykače`, jistič
ovládacích obvodů `x.predHlavnim = true`. Panel ⚡ Ovládání: Napájení z
(jistič, transformátor, zdroj), řetěz s ▲ ▼ 🗑, zapínací / rozpínací, popis
polohy, paralelní větve (jedna úroveň). **Čísla kontaktů přiděluje
`rozvOvlPridel(d)` při kreslení** (nikam se neukládají): silové stykače 1-2,
3-4…, pomocné n3-n4 / n1-n2, přepínací n1-n2-n4; ruční `c` má přednost.
**Ovládací svorky** spočítá `rozvOvlSvorky` (2 na každý úsek mimo
rozvaděč), v řadě jsou to svorky ½ M `svorkaOvl` s označením `-X1:n`
(Přečíslovat je nemění), „＋ Doplnit svorky do řady".

**Schéma:** za jednopólovými listy **listy „Ovládací obvody"** (`rsoModel`,
`rsoList`, `rsoCesta` — jen když je něco zapojené): dráhy číslované, L/N
(u zdroje DC +/−) po zdrojích, kontakty se značkou ovládacího členu
(tlačítko, hříbek, přepínač, termostat), svorky `X1:n` na hranici,
prvky mimo rozvaděč v čárkovaném rámečku s místem, cívka (A1–A2, C1–C2,
D1–D2, kontrolka X1–X2) a pod ní **tabulka kontaktů s odkazy** (`/list.dráha`
v ovládacích listech, `/list.zóna` v jednopólovém). U kontaktu odkaz na
cívku, u spouště čárkovaná mechanická vazba nad popisem cívky s odkazem „-QH1 /2.2". V jednopólovém
listu: silový kontakt stykače ve spínaném vývodu („-KM1 1-2 /3.2"), jistič
ovládání odbočený před hlavním vypínačem a s šipkou „ovládání /3.1" místo
spotřebiče (`rozvJenOvladaci` — nechce kabel), u -QH1 „spoušť C1–C2 /3.1",
motorový spouštěč jako vývod (`RS_OBVODOVE` + MS, značka `spoustec`).
Poznámka „Ovládací obvody nejsou zakresleny" zůstává jen pro nezapojené.
**Kontroly** `rozvOvlKontrola(d)` (řádek „⚠ Ovládání" v záložce Schéma
a upozornění ve vlastnostech): cívka bez napájení, kontakt bez cívky,
nekompatibilní příslušenství, napětí cívky × napájení (230/400 V AC
z jističe, transformátor AC, zdroj DC; rozsah „24–240 V AC/DC" projde),
chybějící kontakty a svorky. Rozvaděč bez ovládání nehlásí nic.

**Šablony** „⚡ Ovládání" v liště nad čelním pohledem (jen DBO), ve
vlastnostech cívky a na záložce Schéma (`RZO_SABLONY`, okno `#modal-rz-ovl`,
`rozvOvlSablona`): CENTRAL STOP (napěťová / podpěťová), stykač přes HDO
(i s přepínačem 0/1/AUTO), stykač s tlačítky ZAP/VYP (přídržný kontakt,
u 3+N pomocný kontakt) nebo přepínačem 0/1, schodišťový automat,
signalizace (pomocný kontakt → kontrolka / výstup na svorky), motor
(spouštěč + stykač + ZAP/VYP). Vloží, propojí, doplní svorky, vybere
cívku; jedno ZPĚT. Šablony s vývodem vyžadují vybraný jistič.

**Mazání a opakované šablony (2026-11-03, hlášení uživatele: „vkládal jsem
ovládání, pak odebíral, ale tlačítka tam zůstávají"):**
- **Spoušť / pohon nejvýš jedna od každého druhu na přístroji**
  (`rozvSpoustDruhy`): nabídka příslušenství druhou stejnou nenabídne,
  `rozvPrislPripojit` ji odmítne s hláškou, kontrola ohlásí dvě stejné ve
  starších datech. Napěťová + podpěťová na jednom přístroji projde (výrobci to
  podle řady dovolují, nebo ne — to hlídá `prislK`).
- **CENTRAL STOP podruhé** = žádná druhá spoušť ani druhý jistič ovládání:
  další vyrážecí tlačítko jde do obvodu existující spouště (napěťová —
  zapínací kontakty paralelně, podpěťová — rozpínací v sérii) a jistič
  ovládání před hlavním vypínačem se použije stávající; hláška to řekne.
- **Smazání přístroje / spouště / prvku mimo rozvaděč** (`rozvOvlUklid`,
  uvnitř `rozvZmena`, takže jedno ZPĚT): ze zbylých řetězů zmizí kroky na
  smazané prvky (prázdná větev zmizí, jediná se rozbalí — `rozvOvlBez`),
  `spina` na smazaný stykač se zruší a **co sloužilo jen smazaným cívkám**
  (prvek mimo rozvaděč z jejich řetězu, jistič ovládacích obvodů, který je
  napájel) se smaže taky, když ho nic jiného nepoužívá; přebytečné ovládací
  svorky od konce. Hláška vyjmenuje, co zmizelo. Ručně přidaný a nezapojený
  prvek mimo rozvaděč se nemaže.
- **Tlačítko bez spouště zůstává možné** (nejdřív vložit, pak zapojit), ale
  v seznamu má štítek **„nezapojeno"** a kontrola ho ohlásí.

Test: `test-rozvadec.js` (+4: CENTRAL STOP 3× a podpěťová, druhá stejná
spoušť nejde, mazání spouště s tlačítky, jističem a svorkami a ZPĚT,
„nezapojeno", smazané tlačítko zmizí z obvodu).

**Tlačítko na dveřích rozvaděče a ovládací svorky (2026-11-03, hlášení
uživatele: druhé tlačítko přepnuté „na dveřích" nechalo v řadě svorky navíc,
svorka ve vlastnostech nic neříkala, ve schématu nebylo jasné, k čemu patří
popisek):**
- **Svorky -X1 se srovnávají samy** (`rozvSvorkySrovnat`, uvnitř `rozvZmena`
  — jedno ZPĚT): přepnutí „Na dveřích rozvaděče" chybějící doplní, přebytečné
  od konce odebere a hláška to řekne. Přebytek z jiných důvodů nabídne
  „🗑 Odebrat svorky navíc (N)" (dřív „svorky navíc jsou rezerva").
- **Ovládací svorka ve vlastnostech** (`rozvSvorkaPanelHtml`) místo názvu
  vývodu, fáze a kabelu ukáže, co na ní je: „z -FA1 → X1:1 → -SB1:13 (u vstupu
  do objektu)", „-SB1:14 → X1:2 → -QH1:C1" (`rozvSvorkyMapa` — tytéž dráhy
  ve stejném pořadí jako list ovládání, takže číslo sedí). Nezapojená svorka
  to řekne a nabídne odebrání.
- **Prvek na dveřích** nemá pole „Kde je" (je v rozvaděči, vodiče vedou
  ohebným svazkem bez svorek); prvek mimo rozvaděč má „Kde je (mimo rozvaděč)"
  s nápovědou „např. …" (dřív šedý text vypadal jako vyplněná hodnota).
- **Schéma:** čárkovaný rámeček „mimo rozvaděč" začíná a končí **na osách
  svorek** (svorka = hranice rozvaděče; dřív dolní svorku obsahoval), místo je
  svisle vně podél levé strany rámečku (bez místa „mimo rozvaděč"), čísla
  svorek vpravo od svorky uvnitř rámečku (nekříží sběrnici L ani spoje
  paralelních větví), rámeček je o 0,8 mm širší (vejde se „-HDO1"). Prvek na
  dveřích je uvnitř rozvaděče s poznámkou „na dveřích". Mechanická vazba
  spouště vede nad popisem cívky (dřív škrtala „230 V AC").

Test: `test-rozvadec.js` (+3: svorky po přepnutí dveří a zpět, vlastnosti
svorky, rámeček na osách svorek s místem a poznámka u dveří). Kontrola
překryvů textů (skript ve scratchpadu) i se scénářem dveří: 0.

**Popisky se nesmí překrývat (2026-11-02, hlášení uživatele: hlavní vypínač
+ CENTRAL STOP):** u přívodu jde hodnota vypínače svisle od spodku značky
nahoru; se spouští jen pod mechanickou vazbu (typ se vynechá, když se nevejde)
a popisek spouště je ve dvou svislých řádcích („spoušť" / „C1–C2 /3.1") celý
nad popiskem sběrnice „L1, L2, L3". Text soustavy na sběrnici se zarovná
vpravo jen, když se vejde celý; jinak začne za lomítky a jističem ovládání
a smí přesáhnout konec sběrnice (dřív přejel přes „L1, L2, L3" nebo se
uřízl). Dlouhá hodnota vývodu (MCCB se spouštěmi, NH s vložkou) posune
označení přístroje výš. Hodnota chrániče a RCBO je o 0,7 mm dál od kroužku
součtového transformátoru. U PSC začínají texty přívodu nad popiskem
sběrnice. Kontrola: skript ve scratchpadu porovnal obdélníky všech textů
ve všech listech (QH + CENTRAL STOP, podpěťová s vývody, byt 3+1 se
šablonami, hala PSC) — 0 překryvů.

**Starý rozvaděč beze změny:** bez `vnejsi`, `ovl`, `spina`, `prislNa`,
`predHlavnim`, `svorkaOvl` se data, čelní pohled i schéma nemění (test).

Test: `test-rozvadec.js` (+15: import v7 se 44 vymyšlenými položkami „Výrobce
A/B" a starý soubor, kompatibilita a dotaz na stranu, tažení skutečnou myší
i s příslušenstvím a Ctrl+Z, ▶ a smazání jako celek, šablony, dráha CENTRAL
STOP odshora dolů s mechanickou vazbou, kontakty -KM1 ve vývodu bojleru
a tabulka pod cívkou, varování napětí cívky a cívky bez napájení, vektorové
PDF listu, rozvaděč bez ovládání). V `test-mobil.js` stavy „rozvaděč – šablony
ovládání (okno)", „…příslušenství, dotaz na stranu", „…cívka stykače
s ovládáním…", „…prvek mimo rozvaděč…" a „…list ovládacích obvodů".
**Upraveno:** `test-rozvadec.js` (21 kategorií, skupina „Ovládání"),
`test-rozvadec-psc.js` (šablona 51 sloupců, DBO porovnání bez tlačítka
⚡ Ovládání). Novinky se nedělaly.

### Napájení — kdo koho napájí (2026-11-05, blok „ROZVADĚČ — REŽIM NAPÁJENÍ")

Připomínka uživatele: skutečný rozvaděč RS2 (škola) nešel v programu
zreprodukovat — pojistkový odpojovač před svodičem, jističe přímo z hlavního
vypínače, chránič se dvaceti jističi. Dřív smělo `x.nadr` ukazovat jen na
chránič.

- **Data se nemění, jen rozšiřuje význam `x.nadr` / `x.nadrRucne`:** `nadr` =
  uid **kteréhokoli napájecího přístroje** (`ROZV_NAPAJECI`: QM, QS, QF, FA, FU,
  FI, FIFA, AFDD, MS), `''` = přímo z hlavního vypínače. Hlavní vypínač
  (`rozvKoren` = první QM / výslovně hlavní) `nadr` nemá; podřízený QM ano.
  Starý rozvaděč má `nadr` ∈ chránič ∪ '' — chová se, kreslí a počítá **beze
  změny** (test proti předchozí verzi: data, schéma, oteplení, fáze,
  soudobost, PDF, DXF).
- **Automatika se nemění** (`rozvNadrazeneAuto`: jistič pod chráničem vlevo
  v řadě). Ruční volba má přednost, dokud nadřazený existuje, je napájecí a
  nevznikl by kruh; smazaný nadřazený → děti zpátky na automatiku.
- Pomocníci na jednom místě: `rozvDeti`, `rozvPotomci`, `rozvNadrazeny`,
  `rozvLzeNapajet` (ne sebe, ne potomka, ne REZ / PRISL / VNEJSI / X — kromě
  přípojnice N `p.prip === 'N'`), `rozvRodice` (kdo napájí jiné, bez svorek),
  `rozvNapajeniUpoz` (In podřazeného > nadřazeného mimo SPD, 3f pod 1f, SPD nad
  „max. předjištění N A" z poznámky knihovny — jen upozornění v panelu).
- **Panel:** volba **„Napájen z"** (dřív „Nadřazený chránič") u všeho kromě
  kořenového QM, REZ, PRISL, VNEJSI a X: automaticky / přímo z hlavního
  vypínače / napájecí přístroje v pořadí čelního pohledu bez sebe a potomků
  (`rozvNapajeciPopis`: „-FU1 Pojistkový odpojovač 50 A 3P"). U nadřazeného
  řádek **„→ napájí: -SPD1, -FA25…FA44"** (`rozvOznRada`). Totéž ve výběru víc.
  Změna jde přes `rozvZmena` (ZPĚT, Ctrl+Z) — `rozvNapajeniNastavit`.
- **Režim 🔌 Zapojení** (nejdřív „🔗 Napájení" se šipkami; teď vodiče po
  pólech podle schváleného vzoru — oddíl „Zapojení podle vzoru" níž). Přesouvání
  tažením je v režimu vypnuté. Do PDF nic.
- **Fáze, oteplení, soudobost:** napájecí přístroj větve se nepočítá, počítají
  se jeho koncové vývody (`rozvRodice`) — u starých dat žádný takový není.
  Oteplení: Inc nadřazeného = jeho potomci (u chrániče jako dřív).
- **Schéma** (`rsModel` = strom): chránič a jeho jističe **přesně jako dřív**;
  skupina pod jiným přístrojem (`model.hlavy`, `rsHlavaHtml` — značka na úrovni
  chrániče, sběrnice skupiny, N můstek jen u RCD); **řetěz** (přístroj, který
  není chránič, s jediným dítětem bez dětí, např. FU → SPD) v jednom sloupci
  (`model.retez`); **podskupina** ve skupině s vlastní sběrnicí a přechodem
  (`model.pod`, `vPod`); hlubší úroveň **zploštěle** s poznámkou „z -FAx · název"
  (`model.zplost`). Přívodní svorky (`x.privodni`) na přívodu před hlavním
  vypínačem (`rozvSvorkyRozsah`: „-X1…X3"). Pojistka: volitelné **`x.vlozka`**
  („40 gG", „Vložka (A, char.)" v Dalších údajích) → „vložka 40 gG" ve schématu,
  **„40 A gG" v čelním pohledu, v seznamu přístrojů (sloupec In) a na popiscích**
  (`rozvVlozkaText`); bez vložky In jako dřív. Vložka větší než In odpojovače →
  upozornění v panelu „Vložka 40 A je větší než jmenovitý proud odpojovače
  32 A." (`rozvVlozkaUpoz`). Kontroly In podřazeného (i max. předjištění SPD)
  berou u pojistky vložku (`rozvInEff`). Data se nemění.

**Svorková lišta, přípojnice, obecné položky (commit 2):**
- Řada jako **svorková lišta** (`rady[i].svorky = true`, zaškrtávátka „Svorkové
  lišty" ve vlastnostech bez výběru): nepočítá se do volného místa ani
  přeplnění (`rozvVolnoCelkem`, `rozvPreplnene`), do fází ani oteplení (`rfVse`)
  ani soudobosti (`rzsVyvody`); v pohledu šedý podklad a „svorková lišta".
  **Poloviční výšku nemá** — výšku řady počítá `rozvRadaY` napříč pohledem,
  tažením, 3D i PDF; měnit ji by sáhlo do všech starých rozvaděčů.
- Obecné položky (kategorie X, neověřené): **Svorkovnice – řadové svorky
  (počet)**, **Přípojnice N / PE (počet svorek)** — `p.svorky`, `p.pocet`
  (výchozí 10), `p.prurez`, `p.prip` ('N' / 'PE'); šířka = počet × 6 mm
  v modulech (`rozvSvorkySirka`). Označení s rozsahem `-X4…X46` (pohled,
  osazení, seznam — jedna řádka s „43 ks · průřez"); `rozvDalsiOzn` a
  přečíslování počítají celý rozsah. Přípojnice N má volbu „Napájen z" (N1 za
  chráničem). Svorkovnice: **„Přívodní svorky (před hlavním vypínačem)"**
  (`x.privodni`) → schéma. Pojistkové odpojovače 14×51 50 A 3P (4,5 M) a 1P
  (1,5 M), **Svodič přepětí T2 3+1**.
- Kusové ověření 11.7 (DBO): bez přípojnice / svorek PE nenápadná poznámka
  „V návrhu chybí přípojnice / svorky PE – aspoň 2 svorky pro ochranné
  pospojování (čl. 8.8)." (`rozvMaPe`, jen formulář).
- Knihovna výrobců `knihovna_vyrobcu_v9.csv` (OEZ ASN, Hager LR603, Saltek SLP)
  se do repozitáře **nedává** — test importuje syntetické CSV se stejnými
  sloupci (i SPD s prázdnými póly).

**„Nechat prázdné" a dokumentace pro jiného výrobce (commit 3):**
- Odvozená hodnota (`data-odv`) šla dřív jen přepsat, ne smazat (prázdné =
  „použij odvozenou"). U pole s odvozenou hodnotou je teď **✕ „nechat
  prázdné"** → `d.bezOdv[cesta] = true`, pole prázdné s náznakem „(prázdné –
  vyplní se ručně)", v PDF prázdná kolonka; **↺ „doplnit automaticky"** klíč
  smaže (`TD_AKCE.tdRBezOdv`). Napsaný text platí a `bezOdv` pro pole zmizí
  (`cist`).
- **„Dokumentace pro jiného výrobce – nepřebírat údaje z mého profilu"**
  (zaškrtávátko v hlavičce Dokumentů, `d.bezProfilu = true`, ukládá se jen
  zaškrtnuté): z profilu se nebere jméno a místo v prohlášení, jméno
  zkoušejícího (`ROZV_Z_PROFILU`), razítko, podpis, logo ani „Vypracoval"
  ve výkresech (`rozvProfil(d)`). Ručně vyplněné platí dál.
- Obojí na jednom místě: `rozvDokOdvozene` (odvozená hodnota → '') a
  `rozvDokEff`, takže obrazovka i PDF ukazují totéž. Údaje výrobce
  předvyplněné při založení jsou uložená data — nemění se.

**Napájení z přívodu, přes svorky a před hlavním vypínačem (2026-11-06):**
zásada uživatele „bez takových možností, jaké jsou v reálu, to
nejsem schopný udělat" — napájení jde zadat u každého prvku včetně hlavního
vypínače, svorek a SPD (kromě REZ, PRISL, VNEJSI).
- **Data (jen co uživatel nastaví):** `x.nadr = '@privod'` = přímo z přívodu
  před hlavním vypínačem (přívodní svorky, SPD T1, elektroměr, jistič
  ovládání); starší `predHlavnim: true` a `privodni: true` (blok svorkovnice)
  se čtou stejně (`rozvZPrivodu`, `rozvPredHlavnim`) a nepřepisují se.
  Hlavní vypínač (kořen) bez `nadr` = z přívodu jako dřív; nově `nadr` = uid
  svorky, nebo **sada svorek `nadrSvorky = [uid…]`** (`nadr` = první,
  `rozvNadrSeznam`, `rozvKorenSvorky` — svorky bez vlastního napájení se při
  tom připojí k přívodu). Hlavní vypínač smí být napájen jen ze svorky nebo
  z přístroje před ním (`rozvPredKorenem`); kruh hlídá `rozvLzeNapajet`,
  neplatné napájení kořene vrátí `rozvKorenNadrPlatne` na „z přívodu".
- **Svorky (kategorie X) jsou průchozí prvek** — `ROZV_NAPAJECI` obsahuje X,
  napájet i být napájeny smí řadová svorka, svorkovnice i přípojnice N
  (`rozvSvorkaNap`; ne PE ani ovládací svorky). Zaškrtávátko „Přívodní svorky
  (před hlavním vypínačem)" je u každé svorky (i `x-rad`) a zapisuje
  `nadr: '@privod'` (přes `rozvZmena`, ZPĚT).
- **Kořen stromu je přívod:** `rozvDeti('@privod')` = prvky před hlavním
  vypínačem (+ hlavní vypínač, když není ze svorek).
- **Panel:** „Napájen z" i u hlavního vypínače (z přívodu / svorka / přístroj
  před ním; sada svorek jako jedna volba), u ostatních navíc „z přívodu (před
  hlavním vypínačem)"; „→ napájí: -QH1 (L1)" u svorky s fází.
- **Režim Zapojení:** nad skříní (u spodního přívodu pod ní) pás s kabelovou
  vývodkou (`rozvNapPas`, `rozvVyvodkaGeom`, popis z hlavičky — kabel, průřez,
  soustava; jen obrazovka, jen DBO). Ovládání viz „Zapojení podle
  vzoru" níž; sada svorek hlavního vypínače vzniká natažením vodičů z X1…X3.
- **Schéma (`rsPrivod`):** přívod → přívodní svorky (z `'@privod'`,
  `nadrSvorky`, `privodni`) s označením „-X1…X3" a fázemi → hlavní vypínač;
  prvky z přívodu, které nejsou svorky, odbočí před hlavním vypínačem stejně
  jako jistič ovládání (`rsPredHl`, i řetěz FU → SPD přes `rsHlavaHtml`).
  Rozvaděč jen se starým blokem `privodni` a `predHlavnim` beze změny.
  **Přívodní svorky leží UVNITŘ čárkovaného rámu** (oprava 2026-11-06,
  `rsSvorkyNove`, `rsRamLevy`): s nimi rám na prvním listu začíná na x 36
  (s předřazeným jističem 41), svorky od rámu + 3,5 mm, lomítka a popis kabelu
  vně rámu (kabel do rozvaděče vstupuje zvenku). Bez nových přívodních svorek
  (i se samotným starším blokem `privodni`) je rám přesně jako dřív — test
  kontroluje geometricky, že obdélník každé svorky leží v rámu.
- **Kontroly (upozornění):** hlavní vypínač 3P z méně než tří fázových svorek,
  svorka z přívodu, která nic nenapájí; **informace** u SPD před hlavním
  vypínačem (`rozvNapajeniInfo`).

Test: `test-rozvadec-napajeni.js` oddíl 10 (RS2 s `x-rad` -X1…X3, sada svorek,
Ctrl+Z, kruh, SPD z přívodu ve schématu, kontroly) a starý rozvaděč proti
předchozí verzi.

**Zapojení podle vzoru (2026-11-06, blok „ROZVADĚČ — REŽIM ZAPOJENÍ").**
Tři kola se slovním zadáním nevyšla, uživatel si ovládání odladil
na samostatném vzoru (`vzor-zapojeni.html`, schválen: „takhle jsem si to
představoval"). **Vzor je závazný** — pravidla, chování myši i texty bublin;
kód vzoru (`vodic`, `autoWires`, `spocti`, `predpoved`) je přenesený jako
`rzpVodic`, `rzpAuto`, `rzpSpocti`, `rzpPredpoved`.

- **Model:** každý pól má svorku nahoře i dole (uzel `uid:t:k` / `uid:b:k`),
  pól k je uvnitř přístroje propojený shora dolů (kromě SPD). Kabel ve vývodce
  má jen **L1, L2, L3** (`@privod:o:0..2`); **N a PE se zapojují automaticky**,
  pól N (4. u 3P+N, 2. u 1+N, přípojnice N) je modrý s „N" a nedá se uchopit.
- **Vodiče** `r.vodice = [{ uid, a, b, n }]`, konec `{ uid | '@privod', strana:
  't' | 'b' | 'o', pol }`, uložené **ve směru proudu** (a = zdroj), `n` = svazek
  (póly a.pol + k ↔ b.pol + k). Pole vznikne s prvním vodičem a s posledním
  zmizí (`cist`), takže starý rozvaděč se otevře i uloží bajtově stejně.
  Svazek: mezi vícepólovými min(fáze A, fáze B), z kabelu na vícepólový celý
  3f, svorka X (1 pól) na vícepólový na pól podle své fáze, jinak jeden vodič.
- **Napětí** `rzpSpocti` = prohledání do šířky od kabelu po pólech; **vstup =
  strana, kam napětí přišlo vodičem jako první** (nikdy se nezadává), fáze se
  nesou od kabelu. Rodič: z výstupní svorky A → z A; ze vstupní svorky A →
  paralelně na vstup A; z kabelu → přívod; přes SPD (nenapájí) se jde zpátky
  ke skutečnému zdroji. `rzpStav` přidá automatická spojení a ustálí strany
  (5 průchodů).
- **Automatika** (`rzpAuto`, čárkovaně): přístroj, do kterého nevede natažený
  vodič, se napájí **přesně podle `nadr`** (`rozvZdrojEff` — i ruční „Napájen z",
  `nadrSvorky`, `pres`). Vstup automatiky: strana v téže mezeře jako výstup
  zdroje (jinak shora) — jinak by sběrnice objížděla řadu.
- **Synchronizace** (`rzpSync` v `rozvZmena` přes `rzpPoZmene`): u přístrojů,
  **kam vede natažený vodič** a jsou pod napětím, se zapíše `nadr`,
  `nadrRucne: true`, `nadrSvorky` (hlavní vypínač ze svorek — `rozvKorenSvorky`),
  `pres` (paralelně na vstup) a fáze 1P přístroje (ne u svorek X — jejich `faze`
  je štítek pólu). Schéma, fáze, soudobost, oteplení i DXF dál čtou `nadr`.
  Přístroj, který přišel o poslední natažený vodič, jde zpátky na automatiku
  (`rzpReset`); ruční volba „Napájen z" v panelu vodiče do přístroje odpojí
  (`rzpOdebratPrichozi`). Smazaný přístroj → jeho vodiče zmizí. ZPĚT / Ctrl+Z
  vrací i `vodice`.
- **Ovládání** (jako vzor): najetí na svorku ji zvětší, kurzor ruka, bublina
  „táhni = nový vodič" / „táhni na svorku = další vodič · pusť do prázdna =
  odpojit" / u vybraného vodiče „táhni = přepojit vybraný vodič · pusť do
  prázdna = odpojit". Tah ze svorky na svorku (i na tělo — bližší polovina,
  nejbližší pól), trasa pravoúhle už během tahu, **bublina předem ukáže
  výsledek** (`rzpPredpoved`: „-FA91 z -FI1 · vstup shora · L2", „SPD1
  paralelně na vstup -QH1 (před -QH1) · vstup shora · L1,L2,L3 · svazek 3f",
  „spojit (zatím bez napětí)"), nepovolený cíl červeně („tento pól už je pod
  napětím na obou koncích – nejdřív jeden vodič odpoj", „stejná strana
  přístroje", „stejný přístroj") a nic se neuloží. Tah z obsazené svorky do
  prázdna odpojí její vodič („pusť sem = odpojit vodič -FU1 → SPD1", lišta
  „Odpojen vodič … · ZPĚT"). Klik na vodič ho vybere, jeho koncové svorky
  pulzují, tah za ně přepojí, Delete odpojí, pravý klik „Odpojit vodič".
  Dosah svorky 13 px, prstem 18 px (po podržení 300 ms).
- **Kreslení** (`rozvNapSvg`, `rzpTrasovac`): každý pól svazku vlastní čarou
  v barvě skutečné fáze (L1 hnědá, L2 černá, L3 šedá), bez napětí čárkovaně,
  popis „3f". Trasa: svisle do mezery na straně svorky, vodorovně; cíl v jiné
  mezeře po levém okraji skříně (automatické sběrnice po pravém); z kabelu
  svisle do mezery cíle. Pruhy se rozdělí až nakonec (uprostřed mezery, 1,1 mm,
  při nedostatku místa hustěji), žlab vlevo mimo svislé vodiče kabelu; svazek
  drží pořadí pólů, aby se nekřížil. Svorky: bez napětí bílé s šedým okrajem,
  pod napětím zelený okraj, vstupní strana plná zelená; šipka ↓/↑ a fáze 1P.
- **Panel** v režimu (bez vybraného přístroje): vybraný vodič (Z → Na, Odpojit),
  strom **„Kdo koho napájí"** (souvislé stejné jističe „-FA1…FA22 B10
  [L1,L2,L3]", „∥ paralelně na vstup", „(zespodu)", „z -X1…X3") a seznam
  přístrojů s výsledkem („-QH1 z -X1…X3, vstup shora, L1,L2,L3", oranžově
  „bez napětí" a „– chybí fáze") — `rzpPanelHtml`.
- **Pole z mezikroků vývoje (2026-11-05 a 06):** `x.vstup` se už nečte a zahodí se při první
  změně zapojení přístroje; `pres` zůstává jako odvozené pole (automatika ho
  kreslí od vstupních svorek vzoru); ruční „šipky" (`nadrRucne` + `nadr`) se
  kreslí jako automatické spojení. Nastavení „Přístroje napájím shora /
  zespodu", klik a klik, „Napájet z…", „Napájí…", úchyty konců a vodiče
  odvozené z `nadr` zmizely.

Test: `test-rozvadec-napajeni.js` oddíl 3 (skutečnou myší scénáře ze vzoru:
kabel → X1…X3 → QH1 s bublinami, SPD1 paralelně na vstup QH1 a odbočka ve
schématu, nový jistič z horní svorky na FI1 pól 2 bez ztráty automatiky FI1,
napájení zespodu, svazek QH1 → FU1 ve 3 barvách, odpojení do prázdna a ZPĚT,
přepojení pulzujícím koncem, Ctrl+Z, Delete, dva póly pod napětím, N
neuchopitelné, přehozené fáze, geometrie bez šikmých čar, přes přístroj ani
překryvu), oddíl 6 (telefon), starý rozvaděč z ostrého programu v9.140
(`STARA=upstream/main testy/servery.sh`) bajtově beze změny. V `test-mobil.js`
stavy „rozvaděč – režim Zapojení, panel Kdo koho napájí" a „…vybraný vodič
v panelu".

Karta v Novinkách **„🔗 Rozvaděč – kdo koho napájí"** (5. 11. 2026) — o ni si
řeklo zadání.

Test: `testy/test-rozvadec-napajeni.js` (vzorek RS2 `testy/rozvadec-rs2.js`;
model, panel, režim Napájení skutečnou myší, klik a klik, rámeček, Ctrl+Z,
kontextové menu, telefon 360 px, schéma, fáze, svorková lišta, import CSV,
nechat prázdné, jiný výrobce, starý rozvaděč proti `STARA_PORT` — při přenosu
pustit se `STARA=<předchozí vydání>`). **Upraveno:** `test-rozvadec.js`
(volba „Napájen z", hledání bez výsledku jiným slovem — „svodič" teď najde
svodič 3+1), `test-rozvadec-psc.js` (porovnání DBO bez 🔌 Zapojení,
svorkových lišt, poznámky 11.7 a „nechat prázdné"), `test-spotrebice-lhuty.js`
(karta Novinek se nepinuje na první místo), `test-mobil.js` (stavy režimu
Napájení, svorkovnice, Dokumenty s ✕).

### Čelní pohled „jako v dílně" — ZÁSADY přestavby (pokyn uživatele 2026-11-08, platí i pro další fáze)

Uživatel je revizní technik a výrobce rozvaděčů: „Chci přemýšlet tak, jak se
rozvaděč vyzbrojuje v praxi. „Pěkné kolo, na kole jezdit umím – ale jak se jezdí
na tomhle?" – takhle to být nesmí." Každá další fáze čelního pohledu se řídí:

1. **Vypadá to jako skutečnost.** Každý druh prvku má vlastní kresbu ve stylu
   čistého technického výkresu (ne fotky). Elektrikář pozná přístroj na první pohled.
2. **Ovládá se to, jak se rozvaděč skutečně vyzbrojuje:** DIN lišta → přístroje →
   hřebeny → propojky a vodiče → svorky. Napájení („kdo koho napájí") **vzniká samo**
   z hřebenů a propojek. Šipky a volba „Napájen z" zůstávají jako kontrolní pohled
   a ruční oprava.
3. **Žádné pojmy programu tam, kde stačí pojem z dílny.** Popisky, tlačítka
   a nápovědy: hřeben, propojka, svorka, přípojnice, krytka, vývodka.
4. **Data se nesmí změnit.** Starý rozvaděč se otevře a uloží bajtově beze změny,
   jeho PDF, schéma i DXF se nemění, dokud uživatel nepřidá hřeben nebo propojku.
   Nová kresba přístrojů smí změnit **jen vzhled čelního pohledu** (obrazovka i PDF).
   Testy, které porovnávají rozvaděč se starou verzí znak po znaku, porovnávají čelní
   pohled přes `testy/bez-kresby.js` (skupina `<g class="rz-pr">` → značka s
   `data-puid`, vývodka pryč); vše ostatní dál znak po znaku.

#### Fáze 1a — věrné kresby prvků (2026-11-08, blok „ČELNÍ POHLED „JAKO V DÍLNĚ"")

- **`rozvPrvekDinSvg(d, x, y, o)`** kreslí modulový přístroj na DIN liště (obrazovka,
  PDF, duch při tažení, čela ve 3D); tělo podle druhu dělá **`cpKresba`** (vrací SVG
  a rozvržení textů). Přístroj na montážní desce PSC (`o.h`) má dřívější kresbu.
  Barvy `CP`: šedé tělo, světlé čelo, bílý štítek; barevné jen to, co je barevné ve
  skutečnosti. Rozvržení `CP_R` (šrouby 7,3 / 45,6 mm, označení, štítek, páčka).
- Druhy: jistič / QF páčka; **chránič a RCBO páčka + tlačítko T** (`.cp-tl-T`);
  vypínač širší červená páčka (jako dřív); **SPD výměnné moduly se zeleným okénkem**
  (`.cp-spd-okno`); **pojistkový odpojovač víčka s okénkem vložky** (`.cp-viko`,
  `.cp-vlozka`); stykač / relé A1 / A2; hodiny, elektroměr (displej), kontrolka,
  tlačítko, zásuvka, trafo / zdroj (štěrbiny); **rezerva = krytka s rýhou**.
- **Řadová svorka** (`X` bez `svorky`): úzká, **barva podle funkce** — šedá fáze, **modrá
  N, zelenožlutá PE** (`CP_SVORKA`). Volba ve vlastnostech **„Svorka je pro"**
  (`x.funkce` = `'L' | 'N' | 'PE'`, ukládá se jen zadaná); bez ní `rozvSvorkaFunkce`
  podle přípojnice, označení / názvu („PE", „N"). Šroub nahoře a dole, bílý štítek
  s označením svisle, bez pruhu výrobce.
- **Svorkovnice** (blok): řada úzkých svorek (`p.pocet`) se zarážkami a koncovou deskou,
  rozsah `-X4…X46` nahoře, počet dole. Šířka bloku zůstává `pocet × 6 mm` (svorka +
  podíl zarážek a desek) — staré rozvaděče se nemění. **Přípojnice N / PE**: mosazná
  lišta se šrouby, izolátory na koncích, štítek N (modrý) / PE (zelenožlutý).
- **Svorky ve skutečné šířce** (nové vestavěné položky): `v-x-rad-25` 2,5 mm² 5,2 mm,
  `v-x-rad-4` 4 mm² 6,2 mm, `v-x-rad-10` 10 mm² 8,2 mm (`sirka` v modulech ≈ mm / 17,5,
  `sirkaMm` pro popis). Starší `v-x-rad` (½ modulu) zůstává.
- **Hustota detailu podle měřítka:** na obrazovce pod 1,8 px/mm (a ve 3D, `o.lod`)
  se šrouby a drobnosti vynechají. Do PDF vždy plná kresba.
- Pruh výrobce / ampéráže, označení, hodnota (`rozvCelo`), vývod, fáze, výběr, kolize
  a upozornění zůstávají; texty se jen posunuly pod pruh a šrouby.

Test: `testy/test-rozvadec-dilna.js` (oddíl 1). **Upraveno:** `test-rozvadec-psc.js`,
`test-rozvadec-mezery.js`, `test-rozvadec-napajeni.js`, `test-rozvadec.js` (CAD) —
porovnání se starou verzí přes `bez-kresby.js`.

#### Fáze 1b — propojovací hřebeny (2026-11-08, blok „ROZVADĚČ — PROPOJOVACÍ HŘEBENY")

- **Data:** `d.hrebeny = [{ uid, rada, od, do, poly, strana, prurez, krytky, In? }]`
  (`od`/`do` = pozice v řadě v modulech, `poly` `'1' | '3' | '1+N' | '3+N'`, `strana`
  `'nahore' | 'dole'`, `krytky` = indexy zubů, `In` jen z položky knihovny výrobce).
  Pole vznikne s prvním hřebenem (`cist`), v `rozvZmena` je ve snímku pro ZPĚT, úklid
  `rzhUklid` (neexistující řada, konec za skříní). **Jen DBO** (`rzhVse` u PSC prázdné).
- **Hřeben je součást zapojení po pólech** (model zapojenÃ­ podle vzoru): sběrnice podle fází jako uzly
  `<uid>:h:k`; každý zub (`rzhZuby`) spojí svorku přístroje na straně hřebenu (nahoře
  `t`, dole `b`) se sběrnicí své fáze — 1P všechny L, **3P L1, L2, L3, L1…**, 1P+N / 3P+N
  N zub se nezapojuje (`rzhHrany` → `rzpSpocti`). Krytka nebo volné místo = zub nic
  nespojí. **Vodič na hřeben** má konec `{ uid: <hřeben>, strana: 'h', pol }`
  (`rzpFazi`, `rzpBod`, trasovač). Hřeben **bez vodiče** se napájí automaticky ze
  společného zdroje přístrojů pod ním (`rzhAuto`, čárkovaně). Přístroj na hřebenu
  ztratí automatiku jako po vodiči (`rzpMset`), `rzpSync` mu zapíše `nadr` / `nadrRucne`
  a **fázi 1P podle zubu** (zamčenou fázi `fazeZamek` ne). Zkrácený / smazaný hřeben →
  odkryté přístroje zpátky na automatiku (`rzpReset`). Přes sběrnici hřebenu se
  `rodic` vrací k přístroji, který hřeben napájí; panel „Kdo koho napájí" je pod ním.
- **Ovládání:** tlačítko **🪮 Hřeben** v liště (nástroj: tah myší přes přístroje v řadě,
  náhled během tahu; samé 1P → 1P, přes trojfázový přístroj → 3P). **Kraj hřebenu
  = úchyt s kurzorem ↔** (`.rz-hr-kraj`, `ew-resize`), tažení roztáhne / zkrátí po
  pólech, bublina „21 pólů · 40 A"; **tělo = posun** po ½ modulu; klepnutí vybere,
  u vybraného **klepnutí na zub = krytka / zub**. Delete smaže, **S** přepne stranu,
  pravý klik: Přepnout nahoru/dolů, 1P ↔ 3P, Průřez, Smazat. Dotyk: větší úchyty.
  Výběr víc přístrojů → **„🪮 Propojit hřebenem"**. Položka knihovny „Propojovací
  hřeben" (PRISL, `typ_prislusenstvi` **`hreben`**) dá hřeben přes vybrané přístroje,
  jinak zapne nástroj; jako příslušenství přístroje se nenabízí.
- **Strana:** nastavení **„Hřebeny osazuji: shora / zespodu"** v liště nástroje,
  pamatuje si ho profil (`STORE.technik.rz_hreben_strana`, jde se zálohou); první hřeben
  bez nastavení nabídne v hlášce druhou stranu. Hřeben zespodu se kreslí pod přístroji.
- **Navrhnout hřebeny…** (lišta nástroje, pravý klik na řadu nebo přístroj) `rzhNavrhy`:
  souvislé jističe (FA, FIFA, AFDD) se stejným `rozvZdrojEff` v řadě, aspoň dva → hřeben
  (3P, když je zdroj trojfázový) **s napájecím vodičem** z výstupní svorky zdroje. Okno
  `#modal-rz-hrebeny`, nic se nedělá bez potvrzení, jedno ZPĚT. RS2: 3 hřebeny
  (FA1…14 a FA15…24 z -QH1, FA25…44 z -FI1 — chránič sám na hřebenu není, vodič vede
  z jeho výstupu).
- **Zátěž a průřez** (`rzhZatez`): In napájejícího přístroje, nebo menší proud větve ze
  soudobosti (Pi × β vývodů pod hřebenem, cos φ z výpočtu soudobosti). Řada **10 mm²
  63 A, 16 mm² 80 A, 25 mm² 100 A** (`RZH_RADA`, „ověřte podle výrobce hřebenu") —
  nový hřeben dostane nejmenší vyhovující; při změně jen upozornění „Hřeben 10 mm²
  nestačí pro zátěž 80 A – navrhuji 16 mm²" + Použít.
- **Kontroly** (`rzhKontroly`, panel): zatížitelnost, hřeben přes chránič / vypínač
  s jističi („hřeben pro chránič + jističe"), trojfázový přístroj na 1P hřebenu, fázový
  zub na pólu N, přístroj s hřebenem i nataženým vodičem.
- **PDF:** hřebeny v čelním pohledu, tabulka **„Propojovací materiál"** za seznamem
  přístrojů (`rzhMaterial`: „Propojovací hřeben 3P 16 mm², 21 pólů (zkrátit z 57), 1 ks
  + krytky 3 ks"). Do schématu se hřeben nekreslí (schéma čte `nadr`).

Test: `testy/test-rozvadec-dilna.js` (oddíly 2–6, 8, 9: RS2, myš, vodič na hřeben,
průřez, kontroly, knihovna, výkon 150 přístrojů + 10 hřebenů < 200 ms). V `test-mobil.js`
stavy „rozvaděč – nástroj Hřeben a vybraný hřeben v panelu" a „…navrhnout hřebeny
(okno)". **Upraveno:** `test-rozvadec.js` (kontextová nabídka má „🪮 Navrhnout
hřebeny…" a „🪮 Propojit hřebenem").

#### Fáze 1c — průřez a barva vodičů, vývodka (2026-11-08)

- U vybraného vodiče (režim 🔌 Zapojení) **Průřez** a **Barva** (`vodice[i].prurez`,
  `vodice[i].barva`, jen po zadání; přepojení je drží). Výchozí průřez je jen návrh
  podle In zdroje (`rzvNavrhPrurez`: do 25 A 2,5 mm², 32 A 4, 40 A 6, 63 A 10, 80 A 16),
  barva podle fáze (hnědá, černá, šedá; zadaná barva platí pro celý svazek i v kresbě).
- Vodiče se zadaným průřezem jdou do **„Propojovací materiál"** (`rzvMaterial`: „Vodič
  H07V-K 10 mm² hnědý – propojky 3 ks", po pólech a barvách).
- **Kabelová vývodka** se kreslí na okraji skříně (`rozvVyvodkaSvg`, obrazovka i PDF,
  mimo režim Zapojení — ten má vlastní vývodku v pásu) podle pole hlavičky **„Přívod
  do skříně"** (`privodSmer`, dřív popisek „Přívod"), výchozí shora.
- Karta v Novinkách **„🛠 Čelní pohled jako v dílně"** (8. 11. 2026) se třemi obrázky
  postupu (vložit přístroje, protáhnout hřeben, propojka z hlavního vypínače) — o ni
  si řeklo zadání.

Test: `testy/test-rozvadec-dilna.js` (oddíly 1 vývodka a 7). V `test-mobil.js` stav
„rozvaděč – režim Zapojení, vodič s průřezem a barvou".

### Čelní pohled „jako v dílně" — fáze 2: ovládání (2026-11-11)

Fáze 2 zrychluje **skládání** (zadání uživatele: RS2 nanejvýš na 25 akcí; akce = příkaz, klik na
tlačítko nebo tah myší — počítá `test-rozvadec-ovladani.js`). **Data se nemění** — vkládají se tytéž
položky knihovny jako tažením, výpočty se nedotkly; starý rozvaděč se otevře a uloží bajtově stejně
a má stejné PDF, schéma i DXF (test proti předchozí verzi). Jen DBO.

#### Vkládání příkazem (blok „ROZVADĚČ — VKLÁDÁNÍ PŘÍKAZEM")

- Pole **„Napiš, co vložit… (např. 22x B10)"** nad čelním pohledem (`#rzc-pole`, `rzcBoxHtml`, v `#rz-pohled`
  hned pod lištou; překreslení pohledu vrací hodnotu, kurzor i fokus — `rzcStav` / `rzcObnov`). Klávesa
  **/** do něj skočí (když se nepíše do pole).
- **Rozbor `rzcRozbor(text)`** — bez háčků a velikosti písmen, `x` i `×` = počet, čárka = tečka; co po
  rozboru zbude, je chyba („Nerozumím „B10x“ – zkuste např. 22x B10"). Zápisy: `22x B10`, `22 B10`,
  `B16 3P`, `2x B25 3f` (3f = 3P), `B10 1+N`, `fi 40/30 4p` / `chránič 40 30mA 4P` / `FI 40A 30mA typ A`
  (výchozí 4P, 30 mA, typ A), `rcbo b16 30` / `fi/fa b16 30mA`, `hl 63 3p` / `vypínač 63A 3P` (proud povinný),
  `spd t2`, `spd t1+t2 3+1` (třída povinná; „3+1" u T2 = položka Svodič T2 3+1), `pojistky 3p 14x51`,
  `fu 3p 40gG` (vložka → `x.vlozka`, nad 32 A odpojovač 14×51), `rezerva 2`, `2 M volno`, `svorky 20`
  (2,5 mm²), `20x svorka 4`, `afdd b16`. Počet 1–200.
- **Položka `rzcPolozka(q)`**: obecná vestavěná podle parametrů (`rzcShoda`); je-li v Nastavení
  konfigurátoru zvolená **Výchozí řada** pro kategorii (`rzcNastaveniHtml`, výběr z řad v knihovně —
  jističe, chrániče, RCBO, AFDD, vypínače, SPD, pojistky; localStorage `revize_el_rz_rada`, jen
  v prohlížeči) a má shodný přístroj, vloží se ten (i s Pv). Co knihovna nemá, se nevloží a řekne to.
- **Kam `rzcPlan`**: za vybraný přístroj (i s jeho příslušenstvím), jinak na konec vybrané řady, jinak
  do první řady s místem (`rozvRadaProVlozeni`). Co se nevejde, pokračuje v další řadě (`rozvRozmistit`,
  stejné pravidlo jako přesun bloku). Když se nevejde všechno, vloží se **jen kolik se vejde** (řady se
  nepřeplní) a náhled to říká předem.
- **Náhled pod polem** (`#rzc-nahled`, při psaní): „22× Jistič 1P B10 · OEZ LSN 10B/1 → řada 4 za -FA22 ·
  zabere 22 M, zbude 2 M", u přetečení „14 do řady 4, 8 do řady 5", „⚠ Vejde se jen 44 z 50 — Enter
  vloží 44", u plné skříně chyba. Prázdné pole ukazuje příklady.
- **Enter** vloží jednou `rozvZmena` (jedno ZPĚT), označení plynule (`rozvDalsiOzn`), vložené přístroje
  jsou vybrané (další příkaz jde za ně) a pole zůstane připravené. **Esc** pole vyprázdní a opustí,
  **↑ ↓** historie příkazů (jen v paměti), **Ctrl+Z v prázdném poli** vrátí poslední změnu (v poli
  s textem vrací psaní prohlížeč).
- Hřebeny v řadě, které leží od místa vložení vpravo, se posunou s přístroji (`rzhPosunout`).

Test: `testy/test-rozvadec-ovladani.js` (oddíl 1). **Upraveno:** `test-rozvadec-psc.js` (porovnání DBO
bez pole příkazu a nastavení výchozí řady).

#### Lišta akcí u výběru (blok „ROZVADĚČ — LIŠTA AKCÍ U VÝBĚRU")

- Malá plovoucí lišta `#rz-akce` (v `#rz-pohled`, `position:absolute`; `rzaObnovit` na konci
  `rozvPohledVykreslit` a `rozvSvgPrekreslit`, `rzaUmistit` i při posunu rámečku a změně okna): **nad
  první řadou výběru**, když tam není místo (první řada skříně), **pod výběrem** (`data-kde`); výběr
  nezakrývá. **Telefon: dole na obrazovce** (`position:fixed`, jedna řada, posouvá se do strany — blok
  MOBIL; tlačítko diktování a hlášky se posunou nad ni — `--rza-h`). Při tažení přístroje, vodiče i rámečku se schová (CSS `body.rz-tahne / rz-oznacuje`), v režimu
  🔌 Zapojení, s nástrojem Hřeben a při vkládání / přesunu klepnutím se neukazuje. Esc zruší výběr i lištu.
  **Lišta je vždy jedna řada** (`flex-wrap:nowrap`, na úzkém rámečku se posouvá do strany) — dvouřadá by
  z mezery mezi řadami přesáhla na sousední přístroje. **Se stisknutým Ctrl / Shift se schová**
  (`rzaMod`, `body.rz-mod`): tehdy se výběr upravuje klikem nebo rámečkem taženým právě z mezery, kde lišta
  leží (našla regrese — `test-rozvadec.js` „Ctrl + obdélník přidá k výběru").
- **⧉ Duplikovat ×n** — klik = 1 kopie hned vedle; počet do políčka `#rza-n` + Enter (kopie bloku,
  `rozvVlozitBlok`, pokračování do další řady).
- **🪮 Hřeben** (≥ 2 sousední přístroje v jedné řadě, jinak hláška a nic) — `rzhPridat` z fáze 1
  (strana z profilu, průřez podle zátěže; **póly jako u „Navrhnout hřebeny“**: společný trojfázový
  zdroj → 3P a fáze L1, L2, L3… ze zubů, jinak podle přístrojů); výběr přístrojů zůstane.
- **🛡 Chránič nad** (jen jističe FA / AFDD v jedné řadě) — lišta se změní na malý formulář s návrhem
  (`rzaFiNavrh`): **40 A, nebo 63 A když je mezi vybranými jistič nad 40 A**, 30 mA, typ A, 4P (2P
  u soustavy 1f nebo jističů na jedné fázi); ukáže položku knihovny (i z výchozí řady), součet In
  jističů jako informaci („In chrániče ověřte podle předřazeného jištění") a jde změnit. **„✓ Vložit
  chránič"** ho vloží vlevo před první vybraný jistič; jističe jdou pod něj automatikou (chránič
  vlevo v řadě), nebo — s volbou **„Při vkládání chrániče natáhnout hřeben"** (Nastavení
  konfigurátoru, localStorage `revize_el_rz_fi_hreben`) — hřebenem s vodičem z výstupu chrániče
  (jako „Navrhnout hřebeny"). Není-li v řadě místo, tlačítko je vypnuté a řekne proč.
- **⚖ Rozdělit fáze** (≥ 2 jednopólové) — L1, L2, L3, L1…; zamčené fáze vynechá, přístroje na hřebenu
  nebo vodiči nemění (fáze plyne ze zapojení) a hláška to spočítá.
- **🔁 Vyměnit za…** (stejné přístroje: kategorie, póly, In, charakteristika, IΔn, typ) — okno
  `#modal-rz-vymena` s položkami knihovny se stejnými parametry (`rzaVymenaKandidati`); výběr nahradí
  `x.p` a `x.knih` u všech vybraných, označení, pozice, vývod, kabel i fáze zůstanou.
- **🗑 Smazat** = `tdRSmazat`. Všechno přes `rozvZmena` (jedno ZPĚT / Ctrl+Z).

Test: `testy/test-rozvadec-ovladani.js` (oddíl 2, i geometrie lišty a telefon 360 px).

#### Průvodce prvním rozvaděčem (blok „ROZVADĚČ — PRŮVODCE PRVNÍM ROZVADĚČEM")

- Čtyři bubliny (`RZV_KROKY`, `#rz-pruvodce`), každá **zvýrazní skutečný prvek** (`.rz-pruv-cil`) a stojí
  u něj: 1. pole příkazu „Napiš, co vložit – třeba 22x B10", 2. lišta akcí (není-li výběr, čelní pohled)
  „Vyber jističe a dej Hřeben nebo Chránič nad", 3. tlačítko 🔌 Zapojení „Zapojení: natáhni vodič
  z kabelu na hlavní vypínač", 4. záložka Dokumenty „Hotovo – dokumentaci najdeš v záložce Dokumenty".
  Další → / Přeskočit / ✓ Hotovo. **Nic nevkládá.**
- **Bublina nebere klepnutí** (`pointer-events:none`, jen její tlačítka) — pod ní jde dál pracovat.
- **Jednou na uživatele:** spustí se po výběru skříně **z obrazovky** (`rzvPoSkrini` v `tdRSkrinPouzit`
  a v klepnutí na skříň v knihovně) u rozvaděče, který skříň neměl; localStorage `revize_el_rz_pruvodce`
  (try/catch — bez úložiště se sám neukáže a program běží dál). Programové `rozvSkrinNastavit` (testy,
  zakreslení z revize, CAD) ho nespouští.
- **Znovu:** odkaz **„❓ Ukázat průvodce"** v nápovědě pod čelním pohledem (`tdRPruvodce`).
- Odchod z editoru průvodce zavře (`rzvObnovit` každých 400 ms a při posunu / změně okna).

**RS2 na 21 akcí** (`test-rozvadec-ovladani.js` oddíl 4): skříň, `3x svorka 10`, `hl 63 3p`,
`pojistky 3p 14x51`, `spd t2 3+1`, klepnutí do řady 2, `22x B10`, Hřeben, `2x B40 3P`, klepnutí do
řady 4, `fi 40/30 4p`, `20x B16`, Hřeben, 🔌 Zapojení, 3 tahy kabel → X1…X3, 3 tahy X → -QH1, tah
-FU1 (výstup nahoře) → SPD1. **Past v testu:** u levého kraje rámečku se pohled při tažení sám
posouvá — cíl tahu se musí dorovnat (jako očima), jinak myš pustí vodič vedle.

Karta v Novinkách „🛠 Čelní pohled jako v dílně" doplněna o tři odrážky (příkaz, lišta, průvodce);
datum karty se nezměnilo. V `test-mobil.js` stavy „rozvaděč – pole příkazu s náhledem (22x B10)",
„…lišta akcí u výběru (dole na obrazovce)", „…lišta akcí: chránič nad (návrh parametrů)",
„…vyměnit za… (okno)" a „…průvodce prvním rozvaděčem (krok 1)".

Test: `testy/test-rozvadec-ovladani.js` (65 kontrol — oddíly 3 až 5: průvodce, RS2, starý rozvaděč
proti `STARA_PORT`; při přenosu pustit se `STARA=<předchozí vydání>`).

### Čelní pohled „jako v dílně" — fáze 3: svorky, vodiče, kontrola zapojení (2026-11-12)

Platí zásady „jako v dílně" výš. **Data se nemění** — starý rozvaděč se otevře a uloží bajtově stejně a má
stejné PDF, schéma i DXF; nová pole vznikají jen po zásahu technika. Jen DBO i PSC (svorky sdílí).

#### Svorkový plán (blok „ROZVADĚČ — SVORKY, …")

Elektrikář potřebuje vědět, na kterou svorku jde který vývod a kabel. Všechno se počítá z `rady`
(`rzsModel(rady, d)` — obrazovka i PDF), nic se neukládá navíc.

- **Zásobník svorek** (`rzsZasobniky`) = každý prvek kategorie X, který není přívodní (`rozvZPrivodu`) ani
  ovládací (`svorkaOvl`): svorkovnice (`p.svorky`, počet `p.pocet`) = n svorek, řadová svorka = 1; funkce
  podle `rozvSvorkaFunkce` (L / N / PE; přípojnice podle `p.prip`). Pro vývody jsou to svorky **L**; označení
  svorky svorkovnice -X4 je -X4, -X5… (`rzsSvorkaOzn`).
- **Vývod** (`rzsJeVyvod`) = koncový jistič, AFDD, RCBO, pojistka, spouštěč (`rfVyvod`), který nenapájí jiné
  přístroje než svorky a není jen ovládací. Potřebuje tolik svorek, kolik má fázových pólů (1P 1, 3P 3).
- **Data:** `x.svorky = [{ u: uid svorkovnice, i: číslo svorky od 1 }]`, jedna na fázový pól, **jen po zásahu**
  („Přiřadit svorky", výběr v tabulce, vodič ze jističe na svorku). Neplatný odkaz (smazaná svorkovnice,
  svorka mimo počet) se při čtení ignoruje, nic se nepřepisuje.
- **Sekce „🔌 Svorky — svorkový plán"** v Dokumentech (před Oteplením; `rzsOddilHtml`): hlavní akce
  **„🔌 Přiřadit svorky"** (jen vývody bez svorky, volné svorky v pořadí svorkovnic a čelního pohledu, nic nepřepíše),
  malé „Přiřadit znovu" (po potvrzení smaže a rozdělí znovu), stav „Chybí 8 svorek pro 8 vývodů" s tlačítkem
  **„Prodloužit svorkovnici o n svorek"** (poslední vývodová svorkovnice; není-li žádná, „＋ Přidat svorkovnici"),
  tabulka svorka | potenciál | z přístroje | vývod | kabel | průřez; svorku vývodu jde v tabulce vybrat
  (volné svorky + vlastní). Všechno přes `rozvZmena` (ZPĚT, Ctrl+Z).
- **Režim 🔌 Zapojení:** vodič ze jističe na svorku X (`rzpTahKonec` → `rzsVodicNaSvorku`) zapíše totéž co výběr
  v tabulce (první volná svorka té svorkovnice). Vodič sám zůstává jen vodičem; záznam je `x.svorky`.
- **PDF:** zaškrtávátko **„Svorkový plán do dokumentace"** (`d.svorkovyPlanPdf`, ukládá se jen zapnuté, `data-dk`
  v oddílu Svorky) → samostatná strana na výšku za seznamem přístrojů (`rzsPdf`, obal `DOK_TYPY.rozv.pdf`).
  Bez zaškrtnutí je PDF beze změny. Do DXF svorkový plán nejde (svorky mají označení jako dosud).

#### N a PE podle vývodů (jen DBO)

N a PE se nekreslí vodiči (rozhodnutí ze vzoru zapojení), ale musí sedět počty a přiřazení. Nic se neukládá —
`rzsNP(rady, d)` odvozuje za běhu.

- **Skupina N:** vývod, který potřebuje N (`rzsPotrebaN`: ne RCBO — má vlastní N z výstupu, ne motorový spouštěč /
  Typ obvodu „motor", 3P jen když kabel nemá 4 žíly), patří na N přípojnici **svého chrániče** (nejbližší FI
  nad ním v napájení, `rzsFiPredek`; jmenuje se `N-FI1`, `N-FI2` jako ve schématu), jinak na společnou `N`.
  Přípojnici (X s `p.prip = 'N'`), řadovou svorku N i svorkovnici s funkcí N přiřadí ke skupině totéž pravidlo
  (přípojnice N „Napájen z" chrániče = jeho skupina).
- **Potřeba svorek:** N = vývody s N + 1 na přívod N; PE = všechny vývody + 1 na přívod + 2 pro ochranné
  pospojování (ČSN EN IEC 61439-3, čl. 8.8). Svorka v plánu se odvozuje z pořadí (první = přívod, pak vývody
  v pořadí čelního pohledu, na konci PE dvě pospojování): `N-FI1 · 3`, `PE · 26`. Vývod bez místa na přípojnici
  má „—".
- **Nálezy** (`rzsNPNaleza`, i v kontrole „Co ještě chybí"): přípojnice chybí → **„Přidat přípojnici N-FI1
  (21 svorek)"** (vloží obecnou přípojnici se správným počtem svorek, N-FI1 s „Napájen z" chrániče, do řady
  chrániče, když se vejde); má málo svorek → „N-FI1 má 12 svorek, potřeba 21" a **„Upravit počet"**.
  Obojí jedno ZPĚT. U PSC se N a PE neodvozují (má vlastní přípojnice XN / XPE).

#### Kontrola „Co ještě chybí" (`rzsKontrola`)

Seznam nálezů o zapojení a doplnění; **nikam se neukládá**, počítá se pokaždé znovu. Úroveň: **chyba** (červená,
brání ověření) / **upozornění** (oranžová) / **tip** (šedá); řazeno chyba → upozornění → tip. Prázdný seznam:
„✓ Všechno zapojené a doplněné".

- **Kde:** rozbalovací pruh `#rz-chybi` nad čelním pohledem (`rzsChybiPruhHtml`; sbalený, souhrn „⛔ Co ještě
  chybí: 4 chyby · 9 upozornění · 1 tip", otevření se pamatuje v `__rz.chybiOtevr`) a oddíl „✅ Co ještě chybí"
  hned pod hlavní kartou v Dokumentech. Pruh se po překreslení **přepočítá se zpožděním 150 ms**
  (`rzsChybiNaplanovat`; při tažení se nepočítá) a mezitím ukazuje poslední výsledek — stovky přístrojů se tím
  nezpomalí. Klepnutí na nález vybere přístroj / přístroje / hřeben v čelním pohledu (`tdRChybiKlik`); nález
  může mít tlačítko akce („Přidat přípojnici …", „Přiřadit svorky", „📚 Doplnit Pv z knihovny…").
- **Chyba:** přístroj bez napětí (nikam nezapojený, ani automaticky; svorky X se nehlásí), vícepólový přístroj
  s chybějící fází, přetížený hřeben, vložka pojistky větší než odpojovač, méně než 2 svorky PE pro ochranné
  pospojování (DBO, čl. 8.8).
- **Upozornění:** vývody bez názvu / bez kabelu / bez svorky (jen když rozvaděč svorky má; seskupené do jedné
  řádky „44 vývodů bez svorky: -FA1…FA3 a 41 dalších"), chybí přípojnice N / N-FI1 / PE nebo má málo svorek,
  SPD bez předjištění (napájený přímo z přívodu / hlavního vypínače), přívodní svorka, která nic nenapájí,
  ostatní upozornění k napájení (`rozvNapajeniUpoz`), ostatní kontroly hřebenu (`rzhKontroly`).
- **Tip:** obecné přístroje bez Pv, **je-li oteplení výpočtem zapnuté** (`dokVyber.otepleni === true` nebo
  vyplněná data oteplení) — odkaz na „Doplnit Pv z knihovny…".

#### Vstup a výstup přístroje, čísla vodičů (režim 🔌 Zapojení)

- **Vstup / výstup** (`rozvNapSvg`): svorky přístroje pod napětím mají na **vstupní** straně plnou výplň (jako dřív),
  na **výstupní** straně malou šipku ven (`.rz-vyst`: ▼ dole, ▲ nahoře; `data-vyst` = strana) a titulek „vstup" /
  „výstup" u svorky. SPD šipky nemá (nic dál nepouští). Při **tažení vodiče** se výstupní šipky přístroje, ze kterého
  se táhne, zvětší a obarví (`.rz-vyst-akt`, `rzpTahPohyb`). Jen obrazovka — do PDF čelního pohledu nejdou.
- **Čísla vodičů** (volitelná, výchozí **vypnuto**): tlačítko „Číslovat vodiče" nahoře v panelu Zapojení
  (`tdRCislVod`, stav `__rz.cislVod`, součást snímku ZPĚT v `rozvZmena`). Čísla se přidělují **podle potenciálu**
  (`rzsCislaDoplnit`): spojí se uzly všech natažených vodičů po pólech i zuby hřebenů, každý uzel má jedno číslo
  (vodiče na témž uzlu, např. kabel L1 → -QH1 a kabel L1 → -X1, mají stejné); nové uzly dostanou další číslo,
  existující se drží. Volá se z `rzpPoZmene`, takže každá změna zapojení doplní čísla. „Přečíslovat" (po potvrzení)
  přidělí znovu od 1.
- **Data:** `d.cislovatVodice = true` a `vodice[i].cislo` (číslo; u svazku pole čísel po pólech) **jen po zapnutí**;
  vypnutí čísla smaže (jde ZPĚT), rozvaděč bez zapnutí je beze změny.
- **Kde se ukážou:** u svorek v čelním pohledu v režimu Zapojení (`rzsCislaSvg`), v **materiálu propojek**
  (`rzvMaterial`: „vodič 1, H07V-K 10 mm² hnědý – 2 ks") a ve sloupci „Vodič č." svorkového plánu (vodič mezi
  vývodem a svorkou).

Test: `testy/test-rozvadec-svorky.js` (42 kontrol — RS2 se třemi přívodními svorkami -X1…X3 a svorkovnicí -X4,
pojistky napájené zespodu, čísla vodičů; starý rozvaděč proti `STARA_PORT` — při přenosu pustit se
`STARA=<předchozí vydání>`). **Upraveno ve stejném vydání:** testy, které porovnávají rozvaděč se starou verzí
(`test-rozvadec-psc.js` aj.), nově přeskakují pruh „Co ještě chybí" a oddíly Svorky / Co ještě chybí v Dokumentech.

### Schéma: tečky vodivých spojů (2026-11-12, oprava; `rsTecky`, blok „SCHÉMA ZAPOJENÍ")

Hlášení uživatele: na schématu byly odbočky z přívodního vodiče (-FA1, -FA4) bez tečky a tečky na sběrnicích
N a PE téměř neviditelné (r 0,45 mm při čáře 0,7). **Záměrná oprava — PDF i DXF schématu všech rozvaděčů
se mění jen v tečkách** (`porovnani2.js` rozvaděče nekreslí; záznam je tu jako soupis změn).

- **Pravidlo:** každé místo, kde se potkají aspoň **tři čáry a aspoň jedna tam končí** (odbočka T, uzel),
  má plnou černou tečku bez obrysu; **křížení bez spojení** (dvě čáry přes sebe) a **roh / konec čáry na
  svorce přístroje** tečku nemají. Platí pro sběrnice L / N / PE, podružné sběrnice chráničů (N-FI…),
  odbočky propojek a přívodní svorky.
- **Nekreslí se při psaní čar, ale na konci listu:** `rsListSchema` zapne sběrač `RS_BODY`, `rsBod()` jen
  zapomene místo (rozhoduje autodetekce), `rsTecky(h, vynucene)` projde čáry a cesty `M/L` listu
  (kromě čar v `<g transform>` = značky přístrojů, čar s `data-nb` a rámu / razítka / tabulky pod schématem)
  a vykreslí tečky **nad** všemi čarami. `rsBodSym()` vynutí tečku tam, kde se čára větví před značkou
  přístroje (odbočka z přívodu před hlavním vypínačem — značka tam není mezi čarami).
- **Jedna velikost tečky pro celé schéma: průměr 1 mm** (`RS_TECKA_R` = 0,5; ≈ 4× tenký vodič), nezávisle na tloušťce
  sběrnice (pokyn uživatele 2026-11-12 — první verze s velikostí podle sběrnice dávala na N / PE obří tečky).
  Střed je v průsečíku os čar. Tečka má atribut `data-spoj="1"`.
- **Jednoduché prvky:** jen `<circle>` s výplní, žádné třídy ani styly — stejné SVG jde do PDF i DXF.
- **Zalomení N u RCBO** (šikmá čárkovaná odbočka k vodiči) má `data-nb="1"` a do spojů se nepočítá.
- **DXF:** tečka = `INSERT` bloku **`SPOJ`** (jednotkový poloměr, měřítko 0,5 = jedna velikost) na vrstvě SILOVA;
  na ovládacích listech zůstává tečka s pevným poloměrem 0,8 mm (`RS_TECKA_R`) a v DXF jako plný kroužek.
- Čelní pohled žádné „uzly vodičů" nekreslí — nic se tam nemění.

Test: `testy/test-schema-tecky.js` (vymyšlený vzorek: přívod L1 → FA1, L2 → FA4, L3 → FA5, FA1 → FA2 → FA3):
tečka právě tam, kde se potkají ≥ 3 čáry, odbočky k FA1 a FA4 z přívodního vodiče mají tečku, poslední
odbočka (roh) a vodiče -FA4 / -FA5 přes sběrnici L ne, jedna velikost 1 mm a střed v průsečíku (0,2 mm), DXF blok SPOJ (ezdxf audit bez chyb).
**Upraveno:** `bez-n.js` a `bez-kresby.js` (tečky se z porovnání se starou verzí vypouštějí),
`test-rozvadec-napajeni.js` (odbočka SPD se hledá mezi `circle[data-spoj]`), `test-rozvadec-ovladani.js`
a `test-rozvadec-svorky.js` (porovnání přes `bez-n`).

### Přípojnice N/PE kolmo na DIN lištu (2026-11-12, blok „ČELNÍ POHLED „JAKO V DÍLNĚ"")

Zadání uživatele: v praxi se přípojnice N a PE osazují i kolmo na lištu (svislá mosazná lišta přes DIN lištu,
svorky nad sebou). Jen DBO (PSC má vlastní přípojnice XN / XPE); obecné i z knihovny (`kat X`, `p.svorky`, `p.prip`).

- **Data (volitelná):** `x.orientace = 'kolmo'`; **podél lišty = klíč chybí**, takže starý rozvaděč se otevře
  i uloží bajtově stejně a jeho čelní pohled se nemění (test proti `STARA_PORT`). Při přepnutí na kolmo si
  `p.sirkaPodel` pamatuje původní šířku (`rozvSvorkySirka(počet)`) a **`p.sirka` je skutečná šířka v řadě**
  (1 modul, nebo `p.sirkaKolmo` z knihovny) — proto pohled, volné místo, přeplnění, popisky, tažení i 3D
  nepotřebovaly žádnou úpravu. Počet svorek se mění přes `rozvPripPocetNastavit` (kolmo zůstává 1 M).
- **Přepnutí** `rozvPripOrientace(uidy, kolmo)` = jedna `rozvZmena` (ZPĚT, Ctrl+Z): uvolněné místo zavřou jen
  přístroje těsně za přípojnicí (za mezerou zůstanou), při zvětšení (zpět podél) se přístroje vpravo posunou jen
  tolik, kolik je potřeba (`rozvZPozic`). Šest svorek podél lišty = 2,5 M, kolmo 1 M.
- **Kde se přepíná:** vlastnosti přípojnice (volba **Osazení: podél lišty / kolmo na lištu**), **lišta akcí u
  výběru** (`↕ Kolmo na lištu` / `↔ Podél lišty`, i pro víc přípojnic naráz) a **pravý klik** (`tdRaPrip`).
- **Nastavení konfigurátoru „Přípojnice N/PE osazuji: podél / kolmo"** (v rozbalovátku „Vkládání příkazem a lišta
  akcí"; localStorage `revize_el_rz_pripojnice`, jen v prohlížeči, výchozí podél) platí **jen pro nově vložené**
  přípojnice (`rozvNovyPrvek`); do dat jde klíč jen u kolmých.
- **Kresba (`cpKresba`):** svislá mosazná lišta (`.cp-pripojnice-kolmo`), šrouby po 6 mm nad sebou, izolátory na
  obou koncích, štítek N (modrý) / PE (zelenožlutý) nahoře, označení `-X1…X6` ve štítku, počet svorek pod lištou.
  Celek (štítek 5,4 + 2 × 3,2 izolátor + n × 6 mm) se vystředí na výšku řady (`rozvPripKolmoDelka`).
- **Přesah:** je-li celek vyšší než řada (`rozvPripPresah`, nad ~6 svorek při řadě 50 mm), kreslí se přes mezeru
  k sousední řadě a program napíše **„Přípojnice přesahuje řadu – ověřte místo ve skříni"** (vlastnosti přípojnice,
  hláška po přepnutí a nález „Co ještě chybí"). Nic se neblokuje.
- **Beze změny:** svorková lišta (řada `svorky`) se do volného místa nepočítá ani s kolmou přípojnicí; svorkový plán
  a kontrola počtu svorek (fáze 3) berou počet svorek z `x.pocet || p.pocet`, takže fungují stejně; do PDF
  (seznam přístrojů, popisky) jde jen skutečná šířka.

- **Otočení přímo myší (doplnění 2026-11-12):** v pravém dolním rohu přípojnice je úchyt **↻** (`.rz-rot`, jen na
  obrazovce — do PDF, tisku ani ducha při tažení nejde). Po najetí myší se ukáže, kurzor nad ním je vlastní (otočení);
  **klik** přepne podél ↔ kolmo (`rozvPripOrientace`, jedno ZPĚT / Ctrl+Z), totéž **klávesa R** u vybrané přípojnice
  (i víc naráz). Úchyt se netáhne (`pointerdown` ho přeskočí), **tažení přípojnice** jinam jde jako u jiných přístrojů
  a natočení se drží (je v datech přístroje). Na telefonu (blok MOBIL) je úchyt **stále vidět a větší** (poloměr
  5,2 px) a otočení jde i z lišty akcí u výběru.

Test: `testy/test-rozvadec-pripojnice.js` (kresba svisle, 6 šroubů, štítek nahoře, 2,5 → 1 M a přisunutí přístroje,
ZPĚT, lišta akcí, kontext, vlastnosti, PE štítek, přesah 30 svorek, nastavení kolmo pro nově vložené, svorková lišta,
starý rozvaděč beze změny; úchyt ↻: najetí, klik tam a zpět, klávesa R, Ctrl+Z, tažení do jiné řady zachová
natočení, telefon 390 px). Novinky se nedělaly.

### Rozvaděč — návod k obsluze a údržbě (ČSN EN IEC 61439-1 ed. 3, čl. 6.2.2) (2026-11-13, blok „ROZVADĚČ — NÁVOD K OBSLUZE A ÚDRŽBĚ")

Výrobce rozvaděče předává odběrateli pokyny pro manipulaci, instalaci, obsluhu
a údržbu (čl. 6.2.2). Návod se skládá z návrhu rozvaděče (DBO i PSC), technik
ho jen doplní nebo upraví. **Texty jsou vlastními slovy, z norem jen čísla
článků; co program nezná (utahovací momenty, intervaly mimo tabulku
výrobců), se nevymýšlí** — zůstává „podle návodu výrobce".

- **Oddíly** (`NAVOD_ODDILY`): Identifikace rozvaděče (tabulka z profilu
  a návrhu, bez textu), Kdo smí rozvaděč obsluhovat (laik u DBO v rozsahu
  dílu 3 — přístroje přístupné bez nástroje; jen poučená/znalá osoba u PSC),
  Přehled přístrojů a obvodů (text + tabulka ze `rozvDokPrvky`), Běžná
  obsluha (vybavení jističe/chrániče, pojistky — jen vložka stejné velikosti,
  SPD indikace, RCBO/AFDD), Instalace a připojení (pro elektrikáře — umístění,
  krytí, teplota okolí, skříň, přívod), Manipulace a doprava, Údržba a revize,
  Likvidace. Každý oddíl jde **vypnout** nebo **přepsat** (↺ výchozí vrátí
  text z návrhu), oddíl bez obsahu (např. žádná obsluha) se nekreslí.
  **Vlastní oddíly navíc** (nadpis + text, ▲ ▼ 🗑, se ZPĚT).
- **Interval zkoušky chrániče tlačítkem TEST podle výrobce**
  (`NAVOD_RCD_INTERVAL` — tabulka uživatele 2026-11-13, shoda jen podle
  výrobce + začátku řady/typu, **nic se neodvozuje z podobnosti ani
  nedoplňuje z hlavy**): stejný interval u všech chráničů → jedna věta;
  různé → seznam po přístrojích + „nejjednodušší je zkoušet všechny jednou
  za nejkratší interval"; chránič mimo tabulku → „podle návodu výrobce
  chrániče". **Ruční pole „Zkouška chráničů tlačítkem TEST" (`navod.rcdInterval`)
  přepíše vše** (jedna věta s tím, co technik napsal).
- **Data (vše volitelné, starý rozvaděč beze změny):** `d.navod = { vyp:
  {oddíl: true}, text: {oddíl: '…'}, vlastni: [{nadpis, text}], rcdInterval,
  revizeLhuta, kontakt }` — ukládá se jen vypnuté oddíly, přepsaný text
  a vyplněná pole; `dokVyber.navod` jen při zaškrtnutí. Prázdné klíče se
  při čtení formuláře uklidí (`DOK_TYPY.rozv.cist`), návštěva záložky bez
  zásahu nic nezapíše.
- **V Dokumentech:** zaškrtávátko „návod k obsluze" vedle ostatních (do
  souhrnného PDF, výchozí vypnuté), sbalený oddíl **„📘 Návod k obsluze"**
  s textovými poli a vlastními oddíly, a samostatné tlačítko **„📘 Tisk
  návodu"** (A4 na výšku, vlastní číslování stran, nezávislé na ostatním
  PDF dokumentace).
- **„Co ještě chybí":** nezaškrtnutý návod dostane šedý **tip** (ne
  upozornění) — nebrání zelenému „✓ Všechno zapojené a doplněné"; samé tipy
  se ukazují **pod** zeleným ✓ jako oddíl „Tipy:" (`rzsJenTipy`, oprava
  z 2026-11-13 — dřív by jediný tip (třeba zrovna tenhle) zbarvil celý pruh
  oranžově a skryl zelenou hlášku).
- **Beze změny:** PDF rozvaděče bez zaškrtnutého návodu je znak po znaku
  stejné jako dřív (`v.navod` je jen další podmínka v existujících
  výhybkách `rozvVyber`, 3D a svorkový plán ho respektují).

Test: `testy/test-rozvadec-navod.js`. **Upraveno:** `test-rozvadec-dokumenty.js`,
`test-rozvadec-psc.js`, `test-rozvadec-svorky.js`, `test-rozvadec-schema.js`
(seznam zaškrtávátek v Dokumentech má navíc „návod k obsluze"), `test-mobil.js`
(stavy „rozvaděč – návod k obsluze…" a „…náhled tisku návodu k obsluze (PDF)").
Karta v Novinkách se nedělala.

### Rozvaděč — víc přívodů (2026-11-13, blok „ROZVADĚČ — VÍC PŘÍVODŮ")

Zadání uživatele: rozvaděč se dvěma (i víc) přívody — dva elektroměry (normální
sazba + HDO), záložní zdroj, nebo napájení ze dvou nadřazených rozvaděčů. Dosud
šel zadat jen jeden přívod (pole v hlavičce, uzel `'@privod'`). Jen DBO i PSC.

- **Přívod 1 zůstává beze změny** (pole v hlavičce, uzel `'@privod'`). Id dalšího
  přívodu je **`'@privod~' + uid`** (vlnovka, ne dvojtečka — dvojtečka by se
  rozpadla na `uid:strana:pol` v režimu Zapojení, odchylka od znění zadání
  zdůvodněná technicky). Jeden predikát na obou místech: **`rozvJePrivod(uid)`**
  (`uid === '@privod'` nebo začíná `'@privod~'`) — desítky míst v kódu (BFS
  zapojení `rzpSpocti`/`rzpSync`/`rzpAuto`, `rozvDeti`/`rozvZdrojEff`/
  `rozvNadrazeneAuto`, čelní pohled `rozvNapSvg`/`rzpTrasovac`, hřebeny, soudobost,
  kontroly) se nezeptala natvrdo na `'@privod'`, ale na tenhle predikát — tím je
  přívod 1 i další přívody jedna a tatáž logika.
- **Data (jen po přidání dalšího přívodu):** `d.privody = [{ uid, ozn, kabel,
  prurez, in, smer: 'shora'|'zespodu', zdrojText, nSpolecne }]`. Klíč zmizí,
  když se odeberou všechny extra přívody (`DOK_TYPY.rozv.cist`). Starý
  jednopřívodový rozvaděč se otevře a uloží bajtově stejně — žádný nový klíč,
  dokud technik nepřidá další přívod.
- **Hlavička:** pod polem přívodu 1 **„＋ Další přívod"** (`rozvPrivodyHtml`,
  `rozvPrivodKartaHtml`); karta má stejná pole jako přívod 1 (kabel, průřez, In,
  shora/zespodu) + **„Napájen z"** jako volný popisný text (ne výběr rozváděče —
  zjednodušení proti zadání: druhý elektroměr nebo záložní zdroj nejsou
  rozváděč, který by šlo vybrat ze stromu), **„N sdílené s ostatními přívody"**
  (výchozí zapnuto) a ▲ ▼ / 🗑 **Odebrat přívod**. Odebrání s napojenými
  přístroji nebo vodiči se ptá, odpojí vodiče a vrátí napojené přístroje na
  automatické napájení (přívod 1) — se ZPĚT i Ctrl+Z (`rozvZmena`).
- **„Napájen z" u přístroje nabízí každý přívod** (`rozvNapajenZHtml`), BFS
  zapojení (`rzpSpocti`) sije napětí z L1–L3 **každého** přívodu
  (`rozvPrivodySeznam`), takže přístroj dostane `nadr` na konkrétní přívod podle
  toho, odkud k němu vede natažený vodič nebo hřeben (`rzpSync`).
- **Souhrn v liště „Přívod 1: N přístrojů · Přívod 2: M přístrojů"**
  (`#rz-privod-ukaz`, `rozvPrivodUkazatel`) jen s víc přívody; klik na přívod
  vybere všechny jím napájené přístroje v pohledu. **Dosah přívodu
  (`rozvPrivodDosahy` → `rzsPrivodDosah`) je JEDNA funkce pro lištu i pro
  kontrolu propojení níž** — vlastní BFS z uzlu toho přívodu po natažených
  i automatických vodičích (`rzpStav().manual.concat(.auto)`), ne strom podle
  `nadr` (ten by přístroj bez výslovného `nadr`, tedy na automatice, nezapočetl
  vůbec).
- **Kontroly (`rzsKontrola`):** **chyba**, když je přístroj dosažitelný ze dvou
  přívodů najednou (přívody propojené — program ještě neumí přepínače 1-0-2/ATS,
  nic kolem toho neobcházet), **upozornění** pro přívod, který nenapájí nic, a
  **tip** (bez čísla článku normy) „označte rozvaděč výstražným štítkem … a před
  prací vypínejte všechny" u každého vícepřívodového rozvaděče.
- **Odchylky od zadání (zjednodušení, aby se funkce dala v rozumném rozsahu
  domyslet a ověřit — vrátit se k nim, až si o to uživatel řekne):**
  - **Schéma a DXF se nezměnily** — druhý přívod nemá vlastní úsek na výkresu
    (čárkovaný oddíl, vlastní sběrnici L, pokračování „pokračuje na /…"). Listy
    schématu dál kreslí jen přívod 1; druhý přívod ve schématu chybí.
  - **N1/N2 — opravdu oddělené sběrnice N podle `nSpolecne` nejsou.** Pole je
    uloženo a ukazuje se v kartě, ale živý model zapojení (BFS, kresba, čelní
    pohled) ho zatím nerozlišuje — N se chová jako dosud (společné).
  - Svorkový plán, štítek a technické údaje (řádek „Přívody: 2"), fáze (panel
    ⚖ a Přefázovat), oteplení (vynechání automatického InA s hintem), návod
    k obsluze (věta o vypnutí všech přívodů) a strom napájení seznamu rozvaděčů
    (dok Obj Strom, „napájen také z RS2") se **nezměnily** — druhý přívod se
    tam neprojeví.
  - 3D pohled druhý přívod nijak neodlišuje.

Test: `testy/test-rozvadec-privody.js` (15 kontrol — byt 3+1 bez druhého
přívodu beze změny dat a ukazatele, karta a uložení pole, pořadí ▲ ▼, souhrn
v liště podle skutečného dosahu (ne podle `nadr`), klik vybere napájené
přístroje, propojení dvou přívodů = chyba a zmizí po odpojení vodiče, odebrání
s dotazem a ZPĚT/Ctrl+Z, zmizení klíče `privody` po odebrání posledního extra
přívodu, data revizí bajtově stejná). Karta v Novinkách se nedělala (uživatel
si o ni řekne sám).

**Opravy po vyzkoušení uživatelem (2026-11-16):**

- **„＋ Další přívod" i přímo v liště nad čelním pohledem** (`rozvPrivodyHtml`
  v hlavičce zůstává) — jediné tlačítko bylo schované uvnitř sbalené „🗄
  Hlavička rozvaděče" (`<details>`), technik ho musel nejdřív jít hledat.
  Klik ho rovnou přepne do režimu 🔌 Zapojení (jen při PRVNÍM přívodu, další
  nechávají technika tam, kde je), kabel se tím hned vykreslí — nic dalšího
  se už klikat nemusí. Nový kabel 2 s dvoupulzuje (`.rz-vyvodka-pulse`,
  třída na `<g data-priv-cable>`) a stavový řádek řekne „Přívod N přidán –
  natáhni z něj vodiče…".
- **Pravý klik na kabel přívodu** (`<g data-priv-cable>` i jeho svorky L1–L3,
  `rozvPrivodKontext`): u přívodu 1 „＋ Přidat další přívod", u dalších navíc
  „Přejmenovat přívod" a „Odebrat přívod" — sdílí stejné funkce
  (`rozvPrivodOdebratUid`, `rozvPrivodPrejmenovatUid`) jako karta v hlavičce.
- **Popisky kabelů se už nesmí překrývat.** Odhad šířky textu v `rozvNapSvg`
  dostal větší rezervu a navíc po vykreslení doladí **skutečnou** šířku
  (`rozvNapLabelySrovnat`, `getBBox`) — font se v prohlížeči může vykreslit
  jinak, než odhad počítá. **Druhá, horší příčina** (nahlásil uživatel na
  živém náhledu): `rozvVyvodkaGeomMapa` kladla pilíře dalších přívodů **pevně
  po 10 mm** bez ohledu na délku štítku toho předchozího — u „Přívod" (6 znaků)
  to ještě vyšlo, ale delší štítek (kabel + vlastní jméno) přejel přes pilíř
  dalšího kabelu (přímo přes jeho svislou čáru a svorky L1–L3), ne jen přes
  jeho text. Teď počítá **běžící kurzor** `dalsi[strana]` stejným odhadem
  šířky jako `rozvNapSvg` — pilíř dalšího přívodu začne až za štítkem toho
  před ním. Pro `'@privod'` samotný (bez dalších přívodů) vrací úplně stejnou
  geometrii jako dřív (`rozvVyvodkaGeom(rz)` beze změny) — starý rozvaděč
  s jedním přívodem se nemění.
- **Řádek „Přívod 1: N · Přívod 2: M…" je čitelný přepínač** — klik zvýrazní
  (`.rz-priv-uk-btn.akt`) a vybere přístroje napájené tím přívodem i jeho
  kabel, druhý klik na totéž tlačítko zvýraznění zruší (`__rz.privodUkazAkt`).
- **Strom „Kdo koho napájí" má jednotné názvy** — „Přívod 1 · CYKY-J 5×10"
  místo „Kabel …", u dalších přívodů jejich název z karty.

### Zpracovatel dokumentace nemusí být technik z profilu (2026-11-16)

Dosud se jméno technika z profilu dosazovalo živě při KAŽDÉM tisku na šesti
nezávislých místech: `rozvPdfProtokol` („Zkoušku provedl"), `rozvPdfProhlaseni`
(podpis), `rozvPdfOtepleni` a `pscPdfOvereni` (obě natvrdo
`e.pJmeno || (d.bezProfilu===true?'':t.jmeno)`), razítko `rozvSchemaListy`
a `rozvSoudListSvg` (`t.jmeno` přes `rozvProfil(d)` — ty dvě `bezProfilu` už
respektovaly, jen neměly žádné pole k přepsání). Kdo dokumentoval rozvaděč pro
jinou firmu, musel přepisovat jméno na šesti místech zvlášť a u schématu
a soudobosti to vůbec nešlo.

- **Jedno pole „Zpracovatel dokumentace"** v hlavičce Dokumentů (hned pod
  „Dokumentace pro jiného výrobce"), `d.zpracovatel = { jmeno, firma, ico }`
  (firma/IČO nepovinné, IČO s tlačítkem 🔍 ARES). **Jméno je odvozená hodnota
  jako ostatní** (`rozvDokOdvozene` → `odv['zpracovatel.jmeno'] = t.jmeno`,
  v `ROZV_Z_PROFILU` — `bezProfilu` ho nepředvyplní mým jménem) — nový
  rozvaděč ho ukáže předvyplněné z profilu, ale **ukládá se jen když ho
  technik změní** (`rzPole`, `data-odv`), přesně jako `prohl.jmeno`.
- **`rozvZpracovatelJmeno(d)`** čte uloženou hodnotu přímo (`d.zpracovatel.jmeno`,
  nezávisle na `bezProfilu` — ten řídí jen VÝCHOZÍ hodnotu pole, ne co technik
  skutečně napsal). Když je vyplněné, `rozvDokOdvozene` jím přepíše odvozené
  `prohl.jmeno` i `ko.zkousel.jmeno` (**po** wipu kvůli `bezProfilu`, takže
  explicitní zpracovatel platí i u dokumentace „pro jiného výrobce" — a **před**
  wipem kvůli „nechat prázdné", to zůstává nejsilnější) — tím se to samo
  propsalo do prohlášení (`e.pJmeno`) a protokolu (`e.zkJmeno`), beze změny
  těch dvou PDF funkcí. **Stávající samostatná pole** (`prohl.jmeno` ve
  formuláři, `ko.zkousel.jmeno`), když je technik vyplní ručně, **mají
  přednost** jako dřív (`rozvDokHodnota` čte uloženou hodnotu dřív než odvozenou).
- **Schéma a soudobost** (`rozvSchemaListy`, `rozvSoudListSvg`): razítko
  `vypracoval: rozvZpracovatelJmeno(d) || t.jmeno || ''` — poprvé mají
  přepsatelnou hodnotu; bez zpracovatele beze změny (`t.jmeno` přes
  `rozvProfil(d)`, který `bezProfilu` respektoval už dřív).
- **`rozvPdfOtepleni` a `pscPdfOvereni`**: zbytečný ternární fallback
  `(d.bezProfilu===true?'':t.jmeno)` odstraněn — byl mrtvý kód (`e.pJmeno`
  už sám dává týž výsledek, protože `bezProfilu` i zpracovatel řeší
  `rozvDokOdvozene`), zůstalo `e.pJmeno || '……………'` jako u prohlášení.
- **Razítko a podpis z profilu jen když je zpracovatel totožný s technikem**
  (`rozvZpracovatelJeProfil(d)`, shoda jména bez rozlišení velikosti písmen —
  nevyplněné pole = platí jako dřív). Jinak se v prohlášení nevloží a místo
  zaškrtávátka „vložit razítko a podpis z profilu" je řádek „zpracovatel není
  technik z profilu – razítko a podpis se nevloží" (stejná informace, jakou
  u cizí zprávy dávají revize a u riziko LPS `rlZpracovatelJeProfil`).
- **„Zapojení provedl" beze změny** — je to ruční pole, žádný fallback na
  profil nemělo ani dřív.
- **Starý rozvaděč bez `d.zpracovatel`: chování přesně jako dřív** — ověřeno
  `testy/test-rozvadec-stara-data.js` proti STARA_PORT (data i PDF prohlášení,
  protokolu, oteplení, schématu a soudobosti bajtově stejné).

Test: `testy/test-rozvadec-dokumenty.js` (+11 — předvyplnění a data-odv,
jiné jméno ve všech šesti listech, žádné razítko/podpis, upozornění,
`bezProfilu` s prázdným zpracovatelem → „……" i na razítku schématu
a soudobosti, starý rozvaděč beze změny proti STARA_PORT). **Upraveno:**
`testy/test-rozvadec-psc.js` (porovnání DBO proti předchozí verzi vynechává
novou kartu „Zpracovatel dokumentace" v Dokumentech).

### Víc přívodů — hlavní vypínač KAŽDÉHO přívodu, přepínač zdrojů PZ (2026-11-18)

Uživatel při zkoušení přišel na chybu: rozvaděč se dvěma přívody (QH1 40 A
z přívodu 2 → FA1, FA2; Q1 63 A z přívodu 1 → FI1 a jističe pod ním) ukazoval
oba hlavní vypínače, jako by patřily přívodu 1 — a program neuměl přepínač
zdrojů 1-0-2 / ATS, takže propojení dvou přívodů přes něj vždy hlásil jako
chybu.

**Příčina:** `rozvKoren(rady)` = `rozvHlavniVypinace(rady)[0]` vrací JEN JEDEN
kořen pro celý rozvaděč (výslovně zaškrtnuté „Hlavní vypínač" má přednost před
pořadím). U dvou přívodů to je kořen jen toho jednoho — druhý hlavní vypínač
(ten druhý byl v tomhle případě i `rozvHlavniVypinace`'s jediný **kandidát**,
protože zaškrtnutí jednoho QM vyřadí všechny nezaškrtnuté) se chová jako
BĚŽNÝ přístroj a jeho `rozvZdrojEff`/`rozvDeti` (kořenová větev, `x.uid ===
kor`) vracely natvrdo `'@privod'`, i když měl `nadr` výslovně na jiný přívod.

- **`rozvKorenPrivodu(rady, privodUid)`** (nová funkce) hledá mezi VŠEMI
  spínacími přístroji (`ROZV_SPINACI` = QM/QS/QF) toho, kdo je na DANÝ přívod
  výslovně napojený (`nadr` přímo na přívod, nebo přes svorky z něj) — ne jen
  mezi kandidáty `rozvHlavniVypinace`. U přívodu 1 bez jakéhokoli výslovného
  napojení platí dosavadní pravidlo (`rozvKoren`). **`rozvKoren` se neměnil**
  — `rozvKorenPrivodu(rady, '@privod')` bez dalšího přívodu vrací přesně to,
  co by vrátil on.
- **Opraveny kořenové větve `rozvZdrojEff` a `rozvParHodnota`** — když má kořen
  `nadr` výslovně na (jakýkoli) přívod, vrátí ho; jinak beze změny (fallback
  na svorky / `'@privod'`).
- **`rozvDeti('@privod', rady)`** — kořenová větev teď nejdřív zkontroluje
  `rozvJePrivod(y.nadr)`: patří-li kořen jinému přívodu, nepřičte se přívodu 1.
- **`rsModel`**: `model.qm` (hlavní vypínač kreslený zvlášť pod kabelem
  přívodu 1 — do té doby prostě „první QM v pořadí") se s víc přívody (`d.privody.length`)
  počítá přes `rozvKorenPrivodu(d.rady, '@privod')`, ne podle pořadí v řadách —
  jinak by se mu mohl plést s hlavním vypínačem jiného přívodu. Bez dalšího
  přívodu beze změny.
- **Provizorní upozornění z v9.145** (`rozvPrivod2VeSchematu` — „přívod N:
  … je ve schématu zakresleno jako z přívodu 1") touhle opravou ZŮSTÁVÁ
  (nekreslí se samostatná sběrnice druhého přívodu, jen se opravilo, KTERÝ
  přístroj je čí kořen) — a teď je konečně i přesné, protože `rozvDeti` pro
  druhý přívod už vrací správný seznam.

**Přepínač zdrojů — nová kategorie PZ** (`ROZV_KAT`, pole `ovladani` [ruční
1-0-2 / automatický ATS], `In`, `ue`, `uc`, `pv`; předpona **-Q** jako ostatní
vypínače). PZ má DVA vstupy:

- **Vstup I = `x.nadr`** (běžný mechanismus „Napájen z", funguje beze změny).
  **Vstup II = nový `x.nadr2`**, nastavuje se druhým výběrem „Napájen z
  (vstup II)" v panelu vlastností (`rozvNapajenZ2Html`, zapisuje
  `rozvNapajeni2Nastavit` → `data-rp2="nadr2"`). **Žádné tažení myší v režimu
  Zapojení** — druhý vstup nemá vlastní svorku k uchopení, je to vědomé
  zjednodušení (dolů viz).
- **`rzpAuto`**: vstup I jde přes běžnou smyčku (nic se neměnilo), vstup II
  dostane vlastní automatický vodič na stranu **„i2"** — nová, dosud
  nepoužitá hodnota `strana` v modelu zapojení.
- **Průchod přístrojem v `rzpSpocti` i `rzsPrivodDosah`**: PZ nepropouští
  `t↔i2` (oba vstupy mezi sebou) ani `b→t`/`b→i2` (zpátky z výstupu) — jen
  `t→b` a `i2→b`, jako u obyčejného přístroje, jen navíc.
- **`rzsKontrola`**: propojení DVOU přívodů PŘES PZ není chyba (k tomu PZ
  je) — `rzsPrivodDosah(…, bezPZ=true)` (PZ se v ní chová jako zeď) najde
  jen propojení JINUDY, a to zůstává chyba s radou „propojte je přes
  přepínač zdrojů" (nahrazuje dřívější „Programu ještě chybí přepínače…").
  PZ samo o sobě je dosažitelné z obou přívodů VŽDY (to je jeho smysl) —
  nepočítá se. Místo toho upozornění „-Q2: oba vstupy jsou napájené (…)".
- **Ukazatel v liště** dostal navíc štítek „přes -Q1: N" (počet přístrojů
  dosažitelných přes PZ z obou vstupů najednou).
- **CSV**: nový sloupec `ovladani` na KONCI šablony (52. sloupec, před
  `poznamka`) — pořadí ani přítomnost nejsou povinné (hlavička se párová
  podle jména), takže starší CSV (43 / 50 / 51 sloupců) se načte beze změny.
  Nový klíč `ovladani` je i v `ROZV_PRISTROJ_NAVIC`/`_TEXT` (jinak by ho
  `rozvPolozkaNorm` zahodila jako neznámý).

**Odchylky od zadání (vědomé zjednodušení, aby to šlo v rozumném rozsahu
ověřit — vrátit se k nim, až si o to uživatel řekne):**
- ~~Schéma se nekreslí jako dvě samostatné sběrnice vedle sebe… PZ se
  kreslí jako obyčejný vypínač.~~ **Dořešeno 2026-11-19** — viz oddíl
  „Výkres se dvěma přívody…" níž: skutečná dvojsběrnice po úsecích, nová
  dvouvstupová značka PZ.
- ~~Vstup II nejde natáhnout myší v režimu 🔌 Zapojení.~~ **Dořešeno
  2026-11-19** — PZ má vlastní svorky na straně `i2`, jde na ně natáhnout
  vodič stejně jako na kterýkoli jiný vstup (`rzpRodicOdStrany` v `rzpSync`
  zapisuje `nadr`/`nadr2` nezávisle podle toho, co vede na kterou stranu).
  Panelové „Napájen z (vstup II)" funguje dál beze změny.
- **`rzhZdroj`/`rzhZatez`/`rzvMaterial` věc s `rozvKoren` NEBYLA pravda** —
  ověřeno 2026-11-19 testem (hřeben zavěšený na hlavním vypínači DRUHÉHO
  přívodu): `rzhZdroj` jede po živém grafu zapojení (`S.E`/`S.vys`
  z `rzpStav`), ne po `rozvKoren`, takže správně najde QH1 a `rzhZatez`
  správně napíše „zátěž 40 A (vypínač -QH1 40 A)" — žádná změna nebyla
  potřeba. `rzvMaterial` zdroj vůbec netrasuje (jen sčítá vodiče podle
  průřezu a barvy).
- **Technické údaje / štítek „Přívody: N"** dořešeno 2026-11-19 (viz níž).
- **Návod k obsluze** věta o vypnutí všech přívodů **čeká na schválení
  textu uživatelem** — navrženo, nevloženo (viz níž).
- **3D pohled** druhý přívod nijak neodlišuje — nedělalo se.

Test: `testy/test-rozvadec-privody.js` (+9 — přesně případ uživatele: Q1 a
QH1 jsou každý kořen svého přívodu, žádný pod tím druhým ve `rsModel.jedn`;
kategorie PZ se validuje; panel se dvěma vstupy; PZ nehlásí chybu, propojení
jinudy ano; CSV sloupec `ovladani`). **Upraveno:** `testy/test-rozvadec-stara-data.js`
a `testy/test-rozvadec-psc.js` (šablona CSV má teď 52 sloupců — čísla se
tam počítají z `ROZV_CSV.length`, ne napevno, ať příští sloupec test znovu
nerozbije). Karta v Novinkách se nedělala.

### Výkres se dvěma přívody — sběrnice po úsecích, přepínač zdrojů ve výkresu (2026-11-19)

Dořešení předchozího oddílu: tenkrát bylo hotové jen „kdo je čí kořen"
(data), ne výkres. Nahlášená chyba uživatele byla přesně tahle: „druhý
kabel má do rozvaděče vstupovat zvlášť na svůj hlavní vypínač." Zapíná se
jen při `d.privody` (jen DBO) — bez nich schéma beze změny
(`porovnani2.js`, `test-rozvadec-schema.js`, `test-rozvadec-psc.js` DBO
byte-identity — vše čisté).

- **Každý přívod = vlastní úsek** zleva doprava (`rsUseky`, `rsRozlozitVice`,
  `rsListSchemaVice` — paralelní sada funkcí k jednopřívodovému
  `rsModel`/`rsRozlozit`/`rsListSchema`, který se NEMĚNIL): vlastní kabel,
  vlastní hlavní vypínač (`rsPrivodUsekSvg`), vlastní fázová sběrnice, nikdy
  se nekříží s jiným úsekem. Hranice úseků = čárkovaná svislice přes
  sběrnice. N sdílené podle `nSpolecne` (`rsNSkupiny` — `nSpolecne: false`
  začíná novou skupinu N2, N3…), PE vždy JEDNA sběrnice přes všechny úseky.
  Zlom listu přednostně na hranici úseku (nikdy uprostřed kabel+vypínač),
  cross-list odkazy „pokračuje na /list.sloupec" fungují jako dřív.
- **List 1 (osazení):** řádek „Přívod / vývody" vypisuje všechny přívody
  (`rozvPrivodySeznam`). Provizorní upozornění „zakresleno jako z přívodu 1"
  (`rozvPrivod2VeSchematu`, `rzsKontrola`, `rozvSchChybiHtml`) **smazáno** —
  nahrazeno skutečným výkresem.
- **PZ — dvě podoby podle toho, odkud je napájený** (odpověď uživatele na
  otázku A/B/C, 2026-11-19):
  1. **PZ přímo z OBOU přívodů, bez vypínače mezi** (`nadr` i `nadr2` jsou
     přímo `'@privod'` / `'@privod~…'`) — nejčastější případ (síť/generátor,
     PZ je zároveň hlavní vypínač). **Žádné dva úseky** — `rozvKorenPrivodu`
     teď vrací PZ pro OBA přívody najednou (nová větev v
     `rozvKorenPrivodu`: PZ s oběma vstupy přímo z přívodů má přednost před
     hledáním mezi `ROZV_SPINACI`), `rsUseky` je podle toho SLOUČÍ do
     jednoho bloku s PZ jako společným `qm` (`U.most`, `U.zaznam`/`zaznam2`
     = který přívod jde na vstup I / vstup II). Kreslí **`rsPrivodMostSvg`**
     (nová funkce vedle `rsPrivodUsekSvg`): kabel `nadr` na vstup I ve výšce
     dosavadního jediného přívodu, kabel `nadr2` o řádek níž, svislá odbočka
     nahoru přesně do bodu vstupu III; z výstupu PZ JEDNA sběrnice pro
     všechny vývody (beze změny stávajícího kódu pro kreslení skupiny — PZ
     jako `qm` funguje identicky jako běžný hlavní vypínač). N vstupu II
     s `nSpolecne: false` dostane jen ilustrační odbočenou dashed čáru u
     kabelu (PZ nemá údaj o počtu pólů pro skutečné přepínání N — drobná
     odchylka, zadání o „4pólový PZ" nemá v datovém modelu oporu).
  2. **PZ ZA hlavním vypínačem jednoho z přívodů** (`nadr` nebo `nadr2` je
     sběrnice / přístroj úseku přívodu) — úseky jako dřív, PZ je BĚŽNÝ
     přístroj uvnitř úseku přívodu, kterému patří podle `nadr`
     (`rsPrivodZX`/`rozvZdrojEff` ho tam zařadí samy, beze změny). **Vstup
     II = jen odkaz, ŽÁDNÁ čára přes hranici úseků** — stejná konvence jako
     „pokračuje na /3.1": u PZ krátký pahýl + text „ze sběrnice Přívod 2
     (/list.sloupec)" (`rsPzVstupIIHtml`, volá se z `rsHlavaHtml` i
     `rsSloupecHtml`), na sběrnici úseku `nadr2` v místě odbočky
     protiodkaz „na -Q2 vstup II (/list.sloupec)" (v `rsListSchemaVice0`,
     `rozsahy.forEach`). Obojí počítá **`rsPz2Predpocet`** JEDNOU pro celý
     výkres (po `rsRozlozitVice`, dřív než se kreslí první list) —
     `privodStarty` (kde začíná sběrnice KTERÉHOKOLI úseku) a `itemPozice`
     (kde stojí KTERÝKOLI přístroj), aby odkaz fungoval i na jiný list
     (dřívější i pozdější). Text soustavy na úseku bez vlastních přístrojů
     (jen kabel vedoucí do vstupu II vzdáleného PZ) jde na POSLEDNÍ
     neprázdný úsek listu, ne nutně poslední úsek vůbec — jinak by se
     srazil s krátkou sběrnicí „L1, L2, L3" takového úseku.
- **Značka `RS_ZNACKY.prepinac`** přepracována na skutečný dvouvstupový
  přepínač: dva body nahoře vedle sebe (rozteč 4,4 mm, svorky **1** a **3**),
  šikmé vodiče k pivotu, krátký šikmý „blade" MEZI nimi (poloha 0 — nedotýká
  se ani jednoho vstupu), výstup dole (svorka **2**). Vstup I je na ose 0,
  takže na něj sedí obyčejná svislá přívodní čára stejně jako u každé jiné
  značky (`RS_ZNACKA_KAT.PZ = 'prepinac'`). Svislý text hodnoty/typu (In,
  „1-0-2"/„ATS") posunutý o `+4,4 mm` (`rsHlavaHtml`/`rsSloupecHtml`, nová
  větev `nz === 'prepinac'`), ať nekříží tělo značky ani svorku 3.
- **Kolize popisků hlídá test** (`testy/test-rozvadec-privody.js`,
  `getBoundingClientRect` na `<text>` prvky v okolí PZ, oba případy) —
  ladilo se iterativně podle skutečného vykreslení (viz starší past
  v oddílu „Zdrojem pravdy je VŽDY skutečné vykreslení" výš v tomhle
  souboru — platí i tady).
- **Technické údaje a štítek:** nový řádek **„Přívody: N (Přívod 1, Přívod
  2…)"** (`rozvPrivodyInfoText`), jen informace (nic se nezadává), jen
  s víc než jedním přívodem — DBO i PSC, tabulkový i jednoduchý štítek,
  i v PDF (`rozvPdfTech`/`pscPdfTech`).
- **Oteplení — `rotInA` smí automaticky sáhnout JEN na hlavní vypínač
  přívodu 1** (`rozvKorenPrivodu(d.rady, '@privod')`), s víc přívody už ne
  na „první QM v pořadí" (to by mohlo vzít hlavní vypínač JINÉHO přívodu —
  výpočet oteplení umí jen jedno pole). Bez automaticky nalezeného InA
  u vícepřívodového rozvaděče řádek „chybí": **„jmenovitý proud rozvaděče
  InA — víc přívodů, zadejte ručně (automaticky se bere jen z přívodu 1)"**.
- **Návod k obsluze — schválená věta VLOŽENA (2026-11-20).** Uživatel
  schválil přesné znění, doplňuje se do `T.kdo` (`navodVychozi`, oddíl
  „Kdo smí rozvaděč obsluhovat") — jen má-li rozvaděč `d.privody`
  (`rozvPrivody(d).length`), platí pro DBO i PSC stejně: „Rozvaděč je
  napájen z více přívodů (Přívod 1, Přívod 2…). Před prací uvnitř
  rozvaděče vypněte hlavní vypínače VŠECH přívodů, zajistěte je proti
  opětovnému zapnutí a ověřte beznapěťový stav. Vypnutím jednoho hlavního
  vypínače nemusí být rozvaděč bez napětí." Je-li v rozvaděči přepínač
  zdrojů (kat. `PZ`), za ni se pro KAŽDÝ přidá další věta se skutečným
  označením: „Poloha 0 přepínače zdrojů -Q… odpojí jen obvody za ním,
  přívodní svorky a přístroje před ním zůstávají pod napětím." Je to jen
  **výchozí text** (`navodVychozi`) — pole v Dokumentech ho technik může
  přepsat nebo oddíl vypnout; uložený rozvaděč s vlastním textem se
  otevřením nepřepíše. Test: `testy/test-rozvadec-privody.js` (+3 —
  s víc přívody, bez `d.privody` věta chybí, s přepínačem zdrojů obě věty
  i se skutečným označením).

Test: `testy/test-rozvadec-privody.js` (+12 — oba případy PZ ve výkresu:
dva kabely na vstupy I/III a jedna sběrnice u případu 1, dva úseky a
odkaz+protiodkaz na stejný list u případu 2, kolize popisků getBBox,
vektorové PDF `pdftotext` najde „Přívod 2"/„vstup II"/„ze sběrnice"). Beze
změny (byte-identity): `test-rozvadec-schema.js` (60/60), `test-rozvadec-psc.js`
(90/90 vč. DBO schématu znak po znaku), `porovnani2.js`. V `test-mobil.js`
stav „rozvaděč – schéma se dvěma přívody". Karta v Novinkách se nedělala.

### Schéma víc přívodů bralo topologii JEN z `x.nadr`, panel z vodičů (2026-11-20)

Hlášení uživatele na rozvaděči **ROZ-0001**: QH1 (přívod 2) je k přívodnímu
kabelu zapojen **jen nataženým vodičem** v režimu 🔌 Zapojení — pole „Napájen
z" nikdy nevyplnil — a jističe FA1, FA2, FA3 jsou na jeho výstup napojené
taky jen vodičem, paralelně (vstup na vstup). Panel „Kdo koho napájí"
(`rzpStav`, který čte natažené vodiče a dopočítává automatiku) je zobrazoval
správně pod přívodem 2. **Schéma je kreslilo pod přívodem 1** — `rsModel`
a `rsUseky` tehdy uměly jen statický strom podle `x.nadr`/`rozvZdrojEff`,
který o vodiči nic neví.

- **Oprava: schéma bere topologii ZE STEJNÉHO VÝPOČTU jako panel.**
  `rzsTopologie(d)` zavolá `rzpStav(d)` (dočasně prohodí `__rz`, protože
  `rzpStav` čte přístroje přes globál, ne přes parametr — PDF/export běží
  mimo otevřený editor). `rzsPrivodKorene(S, uid)` prochází `S.vys[uid].rodic`
  nahoru, dokud nenarazí na `typ: 'privod'`. `rsUseky` (dřív jen `x.nadr`)
  teď u KAŽDÉHO přístroje nejdřív zkusí `rzsPrivodKorene`, na statický
  `rsPrivodZX` spadne jen tam, kde `rzpStav` o přístroji vůbec neví (PRISL /
  REZ / ovládací přístroje, nebo nic bez napětí). `rzsKorenPrivodu` (hlavní
  vypínač přívodu) má stejný fallback.
- **Paralelní napájení „vstup na vstup" (QH1→FA1→FA2→FA3) se kreslí PLOCHO**
  — `rsModel`'s `rodic()` dostal volitelné `o.S`: když je `S.vys[x].rodic.typ
  === 'par'`, projde řetězem `par` odkazů až na skutečný zdroj (`typ: 'z'`)
  a vrátí TEN, takže FA1/FA2/FA3 jsou ve `model.jedn` tři samostatné
  jednosloupcové záznamy (sourozenci), ne vnořený řetězec FA1→FA2→FA3.
- **Vzhled upraven podle skutečných výkresů kolegy** (uživatel poslal
  `RSpra1.pdf`, `RM702.pdf`, `PP-RS01.1.pdf` k porovnání), postupně:
  - titulek listu u víceprivodového schématu je **nad** čárkovaným rámečkem
    rozvaděče (`rsListSchemaVice0`), ne uvnitř — kolidoval s popiskem
    „Přívod 2"; jednopřívodové schéma (`rsListSchema`) beze změny;
  - **lomítka na vrcholu přívodního kabelu = POČET FÁZÍ** (`rsLomitkaVodorovne`,
    `tri ? 3 : 1`, dřív `tri ? 5 : 3` — počítalo L+N+PE dohromady, což
    vypadalo jako víc fází, než kolik jich doopravdy je) a kreslí se **přes**
    čáru kabelu, ne vedle ní;
  - **lomítka počtu vodičů NA VÝVODU zrušena úplně** (`rsLomitka`, dřív 3/5
    čárek za jističem, 2 za výstupem transformátoru/zdroje) — mohla se
    zaměnit za počet fází a v referenčních výkresech kolegy nejsou;
  - **koncový RCBO** (žádný další přístroj za ním nevisí) se připojuje na
    společnou sběrnici N **plným spojem jako kterýkoli jiný přístroj** —
    žádný vlastní popisek „N-FI/FAx" (ten zůstává jen u RCBO, které samo
    dál něco napájí — „hlava" skupiny, `model.hlavy`);
  - **N a PE sběrnice mají jen textový popisek** („N" / „PE"), **žádnou
    značku původu** — vyzkoušely se a zase zavrhly dvě podoby (kolečko
    s lomítkem jako přívodní svorka, pak šikmá čárka s tečkou) a uživatel
    je nakonec nechtěl vůbec.
- **Postup schválení** (pokyn uživatele, platí jako vzor pro podobné větší
  vizuální změny příště): dokreslování se pushovalo na vedlejší větev
  `wip-privody-vodice` (bez bumpu verze), po každé úpravě šel screenshot
  listu schématu a krátký popis, co je kde — teprve po slovech „výkres
  schválen" se napsaly testy a sloučilo do `main` s bumpem verze.

Test: `testy/test-rozvadec-privody.js` (+5 — **skutečná fixtura uživatele**
`testy/rozvadec-roz0001.json`: panel i schéma řadí QH1+FA1+FA2+FA3 pod
přívod 2 STEJNĚ, jsou to plochí sourozenci, list obsahuje oba přívody,
otevření a uložení beze změny dat). `test-rozvadec-schema.js`: upravena
kontrola pro koncový RCBO (žádný popisek „N-…"). `testy/bez-n.js` rozšířen
o obě zrušená/zúžená lomítka (geometrie čárky je rozlišuje od ostatních
čar ve schématu) — byte-identity testy (`test-rozvadec-psc.js`,
`test-rozvadec-stara-data.js`, `test-rozvadec.js`, `test-rozvadec-mezery.js`,
`test-rozvadec-napajeni.js`, `test-rozvadec-svorky.js`, `test-rozvadec-ovladani.js`
aj.) tím zase vycházejí bajtově stejně — mění se jen vzhled, ne data.
Karta v Novinkách se nedělala (je to oprava chyby, ne nová funkce).

### Propojovací hřeben jako položka knihovny (2026-11-18)

Zadání uživatele: hřeben (dosud jen obecný, `d.hrebeny[]`, viz fáze 1b „jako
v dílně") má v praxi svého výrobce, typ, počet pólů a rozteč — stejně jako
jističe nebo skříně. **Nový `druh: 'hreben'`** v knihovně, vedle `pristroj`,
`skrin` a `pole`. **Hřeben jako takový se do řady NIKDY nevkládá** (nemá
šířku v modulech) — je to jen zdroj údajů pro existující `d.hrebeny[]`.

- **Pole** (`ROZV_HREBEN_KLICE`): `vyrobce, rada, typ, nazev`; `poly` (1, 1+N,
  3, 3+N — jiné hodnoty odmítne `rozvValidovat`); `prurez` (mm², povinný),
  `In` (A, dovolený proud hřebenu, nepovinný — bez něj se kapacita dál
  odvozuje z `prurez` přes `RZH_RADA` jako u obecného hřebenu); `polu`
  (počet zubů/modulů, povinný, celé číslo ≥ 2), `roztecMm` (17,5 / 18;
  prázdné = 17,5 — `rzhKnihDelka`); `prislK` (existující sloupec jako
  u příslušenství — řady, ke kterým se hodí, stejná syntaxe i stejná
  funkce párování); `krytky` (text), `pozn`, `zdroj`, `overeno`.
- **CSV** — nové sloupce `prurez;polu;roztec_mm;krytky` **na konci šablony**
  (po `ovladani`, před `poznamka`) — **šablona má teď 56 sloupců**. Staré
  CSV (39 / 43 / 50 / 51 / 52 sloupců) se načte beze změny.
- **Instance hřebenu** (`h` v `d.hrebeny[]`) dostane **volitelné** `h.knih`
  (id knihovny) + `h.p` (kopie položky, `dokKopie`) — stejný vzor jako
  `knih`/`p` u přístroje v řadě. **`h.prurez` a `h.In` zůstávají stejná pole
  jako dřív** — `rzhKapacita`/`rzhZatez` je čtou beze změny, takže se
  nemusely upravovat. Bez `knih` je hřeben úplně obecný jako dřív
  (`test-rozvadec-hreben-knihovna.js`: obecný hřeben beze změny textu
  materiálu „…, 1 ks").
- **Panel hřebenu** (`rzhPanelHtml`) má navíc **„Hřeben z knihovny"**
  (`rzhKnihVolby(h)`): nabízí jen položky se stejnými póly jako hřeben,
  **předvolená řada** podle výrobce/řady přístrojů POD hřebenem (`prislK`
  shoda > shoda výrobce > ostatní, `rzhKnihVolby` řadí sestupně). Výběr
  (`rzhKnihNastavit`) zapíše `knih`+`p` a přepíše `prurez`/`In` z katalogu;
  **„— obecný (zadat ručně) —"** je smaže a `prurez`/`In` zůstanou, jak byly
  (technik je může dál upravit ručně). **Ruční přepsání Průřezu** (existující
  rozbalovátko) hřeben vždy vrátí na obecný (smaže `knih`/`p`) — jinak by
  popisek ukazoval výrobce k jinému průřezu, než je skutečně nastavený.
- **Délka z knihovny jen zkracuje, nikdy neprodlužuje:** `rzhKnihDelka`
  (`polu × roztecMm`) proti skutečné délce hřebenu (`rzhPolu(h) ×
  ROZV_MODUL_MM`). Je-li hřeben delší, než kolik knihovní položka pokrývá,
  `rzhKnihKontrola` vrátí upozornění **„potřeba N kusy za sebou"**
  (zobrazuje ho `rzhKontroly` v panelu i `rzhMaterial` v seznamu
  propojovacího materiálu — číslo kusů je stejné na obou místech, počítá se
  jen jednou). Kratší hřeben (zkrácení z delšího kusu) nic nehlásí.
- **`rzhMaterial`** (seznam do PDF dokumentace) ukáže u hřebenu z knihovny
  navíc `(výrobce typ)` a správný počet kusů; bez knihovny je řádek přesně
  jako dřív (`, 1 ks`, „zkrátit z 57").
- **Správa knihovny** (⚙ na seznamu rozvaděčů): filtr kategorie dostal
  položku **„Propojovací hřebeny"** (`__rzSF.skup === 'hreben'`), takže
  importované hřebeny jde najít a hromadně smazat stejně jako u přístrojů
  a skříní.

**Odchylky od zadání (zjednodušení):**
- **Hřeben z knihovny se nedá vybrat táhnutím z karty „Přístroje" ani
  „Skříně"** — knihovna má dva taby (přístroje / skříně) a `druh: 'hreben'`
  do žádného z nich nepatří (`rozvKnihVidet` ho proto správně v obou tabech
  skryje). Výběr je jen přes rozbalovátko v panelu konkrétního hřebenu —
  hřeben se napřed vytvoří obvyklou cestou (nástroj 🪮, „Navrhnout hřebeny…",
  obecná knihovní položka PRISL/hreben), pak se mu v panelu přiřadí
  konkrétní výrobce.
- **„Navrhnout hřebeny…" (`rzhNavrhy`) dál vytváří jen obecný hřeben** —
  nehledá automaticky odpovídající knihovní položku. Výběr výrobce se dodělá
  v panelu po vytvoření.
- **„＋ Vlastní…" dialog nemá volbu „hřeben"** — nová knihovní položka
  tohoto druhu jde jen z CSV importu (jako u ostatních výrobců).

Test: `testy/test-rozvadec-hreben-knihovna.js` (13 kontrol — rozvValidovat
s chybami i bez, CSV sloupce a import, panel s nabídkou a předvolbou podle
výrobce, zápis knih/p/prurez/In, délková kontrola i v materiálu, návrat na
obecný, obecný hřeben beze změny). Karta v Novinkách se nedělala.

### Připomínky ze skládání zásuvkové skříně — délka hřebenu, hledání podle obj. č., víčka (2026-11-27)

Snímky schválil uživatel („to schvaluji").

- **Hřeben se zkracuje na délku přesně přes přístroje, které propojuje.** Dřív se délka zaokrouhlovala po ½ modulu
  podle místa, kde začal tah myší — zuby pak seděly o ½ modulu vedle (chytil se jen kus FA1) a hřeben přejel i přes
  svorky (chytil se na ně a automatika napájení se rozpadla). **`rzhPrichytit(rada, a, b, kotva)`** vrátí
  `{od, do}` = začátek prvního a konec posledního přístroje, jehož STŘED leží v [a, b], jen souvislý úsek přístrojů
  `rzhNaHreben` (ne svorky X, rezervy, příslušenství; mezera úsek ukončí); `kotva` vybere úsek, kde tah začal.
  Používá ho natažení myší (i náhled během tahu), tah za kraj, „Navrhnout hřebeny", „Hřeben přes vybrané"
  (samé svorky = žádný hřeben a hláška) a hřeben z knihovny; posun přichytí začátek na nejbližší přístroj
  do ½ modulu. Uložené hřebeny se otevřením nemění.
- Hřeben z knihovny přes vybrané přístroje nese položku výrobce (`knih` + `p`, ne u obecných vestavěných) — delší kus
  = v materiálu „zkrátit na N pólů – kus z délky M", kratší = upozornění „potřeba K kusy za sebou" (beze změny).
- **Hledání v knihovně podle typu a objednacího čísla** (`rozvHledText`, `rozvHledShoda`): název, výrobce, řada,
  typ, **`obj`**, poznámka, kategorie; číslo se najde i bez teček, mezer a pomlček (`rozvHledKompakt` — „6725616"
  = „672.5616"). Editor (Přístroje i Skříně, placeholder „Hledat – název, typ, obj. č.") a **nové pole Hledat ve
  správě knihovny** (`__rzSF.q`, „Smazat všech N nalezených" bere i hledání). Řádky knihovny ukazují „obj. č. …"
  (u skříní s názvem i typ).
- **Objednací číslo = samostatné pole `obj`** (jen vyplněné; `rozvPolozkaNorm`, `rozvValidovat`). Dřív alias
  `objednaci_cislo` mířil do `typ`, takže CSV s oběma sloupci jedno přepsalo druhým. CSV sloupec
  **`objednaci_cislo`** (aliasy obj_cislo, obj, obj_c, katalogove_cislo, kat_cislo, objednaci_kod) jde do `obj`, **jen
  když soubor má i sloupec typ** — starší CSV jen s objednacím číslem se načte jako dřív (do typu). Knihovnu
  importovanou dřív je potřeba naimportovat znovu.
- **Víčka zásuvek kolmo k čelu** — viz „Kolize" v oddílu editoru čela zásuvkové skříně.

Test: `testy/test-rozvadec-hreben-delka.js` (15 kontrol — skutečná myš: natažení přes svorky, kraj přes svorky a na
FA11, Ctrl+Z, přichycení s mezerou, Navrhnout, přes vybrané, knihovna delší / kratší, panel Kdo koho napájí),
`testy/test-knihovna-hledani.js` (12 — import obou sloupců i starého CSV, editor obě karty, správa).
**Upraveno:** `test-zs-celo.js` (víčko kolmo / naplocho), `test-rozvadec-psc.js` (šablona 66 sloupců).

### Propojovací hřebeny 2P a 4P (2026-11-27)

Zadání uživatele: knihovna výrobců má hřebeny OEZ S2L a S4L a import je odmítal (program znal
jen 1, 1+N, 3, 3+N). Snímky schváleny („výkres schválen", výchozí L + N).

- **Póly hřebenu** `'2'` a `'4'` v `RZH_POLY` (popisky 2P / 4P), `rozvValidovat` (druh hreben)
  přijme 1, 1+N, 2, 3, 3+N, 4 — chyba „(1, 1+N, 2, 3, 3+N nebo 4)". Vestavěné obecné
  `v-hreben-2-16` a `v-hreben-4-16` (PRISL, 57 pólů jako ostatní obecné).
- **4P** = přípojnice L1 L2 L3 N, zuby po řadě L1 L2 L3 N — chová se přesně jako 3+N
  (`rzhZubFaze`, `rzhZubProFazi`), jen označení 4P. Nabídka z knihovny bere 4 a 3+N jako totéž.
- **2P** = dvě přípojnice, zuby střídavě. **Zapojení `h.zapojeni`**: chybí = **L + N (výchozí)**
  — program bere každý 2pólový přístroj jako L + N (`rozvPoly`: `[faze || 'L', 'N']`) a 2P hřeben
  se v DBO dává hlavně na 2P chrániče, jističe 1+N a RCBO; `'2L'` = **dvě fáze** (`rzh2L`,
  `rzhFazi` 2) — jen přes jednopólové přístroje (na přístroji L + N vznikne fázový zub na pólu N
  a kontrola poradí „přepněte zapojení hřebenu na L + N"). **Fáze pro automatické napájení
  `h.faze`**: u L + N `'L1' | 'L2' | 'L3'` (jinak podle prvního přístroje jako u 1P), u dvou fází
  `'L1L2'` (výchozí) / `'L2L3'` / `'L1L3'` (`RZH_FAZE_2L`; L1 + L3 nejsou po sobě jdoucí póly,
  `rzhAuto` dá dva jednopólové automatické vodiče). Natažený vodič má přednost — fáze pak určuje
  on (panel to říká). Ukládá se jen nastavené; změna zapojení `faze` smaže, změna pólů obojí.
- **Panel** (`rzh2PanelHtml`): u 2P volby Zapojení a Fáze; póly 1P / 3P / 1P+N / 3P+N / 2P / 4P;
  kontextová nabídka 2P ↔ 4P. Čelní pohled u 2P a 4P píše nad zuby fáze i N (`nove` v `rzhSvg`);
  starší hřebeny kreslí přesně jako dřív.
- **Navrhnout hřebeny / lišta akcí**: `rzhPolyPristroju` — samé 2pólové přístroje se šířkou
  2 moduly (pól na modul) → 2P, samé 4pólové se šířkou 4 → 4P; jinak jako dřív (1P / 3P).
- Fáze, napětí, nadřazený (`rzpSpocti`, `rzpSync`), schéma (čte `nadr`), svorkový plán
  a materiál („Propojovací hřeben 2P …") berou 2P/4P bez dalších úprav. Pv ani In se nedopočítávají.

Test: `testy/test-rozvadec-hreben-2p4p.js` (30 kontrol — import a validace, L + N na jističích
1+N i s fází L2, panel a uložení zapojení, dvě fáze L1+L2 / L2+L3 / L1+L3, 4P na 3+N, Navrhnout
hřebeny, nabídka z knihovny, **starý rozvaděč s hřebeny 1/3/1+N/3+N bajtově stejně a čelní pohled
v tisku znak po znaku jako stará verze**). V `test-mobil.js` stav „rozvaděč – hřeben 2P v panelu…".
**Upraveno:** `test-rozvadec-hreben-knihovna.js` (neplatné póly už 5, ne 2), `test-rozvadec-dilna.js`
(10 vestavěných hřebenů).

### Pojistková vložka jako položka knihovny (2026-11-18)

Zadání uživatele: stejně jako hřeben výš, pojistková vložka má svého
výrobce, velikost (10×38, 14×51…) a charakteristiku, přestože se do řady
nikdy nevkládá (jen uvnitř pojistkového odpínače, kat FU). **Nový
`druh: 'vlozka'`**, stejný vzor jako `hreben`.

- **Pole** (`ROZV_VLOZKA_KLICE`): `vyrobce, rada, typ, nazev`; **`velikost`**
  (10×38, 14×51, 22×58, NH000, NH00, NH1, NH2, D01, D02, DII, DIII —
  `rozvVelikostZTextu`, povinná, jinak chyba řádku); `In` (povinné), `char`
  (gG, aM, gR, gS, gPV, aR — jiný text je chyba řádku), `ue`, `icu`
  (vypínací schopnost, kA), `pv` (W při In, **celkem za jednu vložku**).
- **FU dostal nová volitelná pole** `velikost` (stejný výčet, stejná funkce
  `rozvVelikostZTextu` — sdílí se s katalogem vložek) a **`pv_max_vlozky`**
  (W, max. zátěž vložky, kterou odpínač snese — jen když to výrobce uvádí).
- **CSV** — nové sloupce `velikost;pv_max_vlozky` **na konci šablony** (po
  `krytky`, před `poznamka`) — **šablona má teď 58 sloupců**. Sloupec
  `velikost` slouží oběma druhům (FU i vlozka) jedním společným názvem.
- **Data (vše volitelné, starý rozvaděč beze změny):** `x.vlozka` (text,
  **beze změny formátu** — „40 gG", čte ho `rozvVlozkaA`/`rozvVlozkaText`
  jako dřív) + **nové `x.vlozkaP`** = kopie vybrané položky z knihovny, jen
  pro přesný Pv a zobrazení výrobce. Bez `vlozkaP` je FU úplně stejné jako
  dřív — `test-otepleni-pv.js` beze změny.
- **Panel odpínače** (`rozvVlozkyHtml`, v „Další údaje" u FU): nad polem
  „Vložka (A, char.)" je **„Vložka z knihovny"** — nabízí jen vložky se
  stejnou `velikost` jako odpínač (`rozvVlozkyVolby`, bez velikosti u
  odpínače nabídne všechny). Výběr (`rozvVlozkaKnihNastavit`) zapíše
  `x.vlozkaP` + přepíše `x.vlozka` na text „N A char" — **stará pole se
  nerozcházejí od polí z knihovny**, dál platí přesně totéž `rozvVlozkaA`.
  **Ruční přepis textového pole „Vložka" `x.vlozkaP` smaže** — jinak by
  popisek lhal o výrobci k jiné vložce, než je skutečně napsaná.
- **Oteplení** (`rozvOteplVypocet`): u FU se k dosavadnímu Pv odpínače
  (nezměněný výpočet) **přičte Pv vložky** `Pv_vložky × (Inc/In_vložky)² ×
  počet pólů`, jen když je `x.vlozkaP` vyplněná a má svůj Pv a In. **Klíč
  `pvVlozka` se do řádku zapíše JEN s vybranou vložkou** — starý rozvaděč
  (bez `vlozkaP`) nemá v datech oteplení ani nový prázdný klíč, `pvInc`
  počítá přesně jako dřív (`test-rozvadec-psc.js`: DBO výpočet oteplení
  znak po znaku stejný). **Obě složky se zobrazí zvlášť** (`rotPvIncText`):
  „39 W (z toho vložka 39 W)" v tabulce na obrazovce i v PDF — bez vložky
  z knihovny beze změny.
- **Překročení `pv_max_vlozky`** hlásí stávající `rozvVlozkaUpoz` (rozšířená
  o druhou větev) stejným panelovým upozornění jako „vložka větší než
  odpínač" — žádné druhé místo pro totéž.
- **Správa knihovny**: filtr kategorie dostal „Pojistkové vložky".

**Odchylky od zadání (zjednodušení):**
- **„📚 Doplnit Pv z knihovny…" dialog vložky NEDOPLŇUJE.** Dialog řeší
  jednu řadu výrobce pro celou skupinu stejných přístrojů (shoda In +
  charakteristika + póly) — u vložek by se musela řešit zvlášť shoda
  velikosti ODPÍNAČE a zvlášť In/char VLOŽKY, které spolu přímo nesouvisí
  (dvě různé knihovní položky). Rozšíření by potřebovalo druhou, nezávislou
  skupinovací logiku uvnitř téhož dialogu — necháno na později, až bude
  jasné, jak si to uživatel v praxi představuje. Výběr v panelu konkrétního
  odpínače funguje a stačí na běžné použití.
- **Rychlé zadávání příkazem** („3× FU 10x38 25 gG") **vložku z knihovny
  nehledá** — vloží se obecný odpínač s textem vložky jako dřív
  (`rzcRozbor`/`rzcPolozka` se neměnily). Vazbu na knihovnu jde doplnit
  v panelu po vložení.

Test: `testy/test-rozvadec-vlozky.js` (16 kontrol — rozvValidovat, nové
pole FU, CSV sloupce a import, panel s nabídkou podle velikosti, zápis
vlozka+vlozkaP, výpočet Pv vložky podle vzorce, zobrazení obou složek,
upozornění při překročení `pv_max_vlozky`, ruční přepis textu odpojí
knihovnu). **Upraveno:** `test-rozvadec-psc.js` a `test-rozvadec-stara-data.js`
(CSV šablona má teď 58 sloupců). Karta v Novinkách se nedělala.

### Knihovna výrobců — větrání a zdroje (2026-12-08, blok „VĚTRÁNÍ A ZDROJE")

Zadání uživatele 2026-12-08. Nové kategorie knihovny: **VE** ventilátor s filtrem, **MR** výstupní
mřížka s filtrem, **TH** termostat/hygrostat (všechny tři `vybaveni: true` — nikdy se nevkládají do
řady, vybírají se jen v Oteplení → Větrání), **UP** záložní zdroj (UPS) — ten naopak **je běžný
přístroj v řadě** jako TR/ZD/JINE (`ROT_KONST`), se šířkou v modulech. Nové sloupce CSV na konci
šablony, za `ucinnost_pct` a `montazni_deska_mm` před `poznamka`.

- **`kontakt` (singulár) má dvojí význam podle kategorie** (`rozvValidovat`): u **TH** je to kontakt
  termostatu (NO/NC/přepínací → `kontaktTh`), u **ostatních kategorií** (stykač, relé…) zůstává
  dřívějším aliasem pole `kontakty` (např. „2Z", „1Z1V") — **staré vlastní CSV se nerozbije**, raw
  CSV sloupec jde do vlastního klíče `kontaktRaw`, dispatch až ve validaci.
- **Ventilátor (VE):** `prutok_m3h` (s filtrem), `prutok_vystup_m3h` (s výstupní mřížkou, je-li
  udán), `prikon_W`. V Oteplení → Větrání „Vyplnit z knihovny…" dá **typ + průtok** (s výstupní
  mřížkou má přednost, jinak s filtrem + šedá poznámka „volný průtok – skutečný bude nižší";
  ruční zápis do průtoku poznámku smaže) a do skrytých polí `otepleni.ventilatorPrikon` /
  `ventilatorIp` (jen co knihovna má u ventilátoru — příkon, IP). Ruční přepsání typu/průtoku
  jde dál; výstraha je jen pomůcka (V = 3,1 × Q / ΔT), ne výpočet.
- **Termostat (TH):** `rozsah_C` (text), knihovna vyplní jen **typ** (`otepleni.termostat`) —
  nastavení °C je **samostatné pole `otepleni.termostatC`**, dopíše technik.
- **Výstupní mřížka (MR):** jen typ, čistě informace do PDF, na výpočet nemá vliv.
- **Vybavení skříně v PDF** (seznam přístrojů rozvaděče, `rozvVybaveniSkrine`) — ventilátor + typ
  z VE/MR/TH **nejdou na DIN lištu ani do seznamu přístrojů**, mají vlastní sekci „Vybavení skříně"
  za propojovacím materiálem: Ventilátor „typ · průtok … m³/h · příkon … W · IP …" (jen co je
  vyplněné), Termostat „typ · nastavení … °C" (jen s `termostatC`), Výstupní mřížka jen typ.
  Jejich příkon se **nikdy automaticky nepřičítá** do pevných ztrát oteplení — jen se ukazuje.
- **Zdroj (ZD) s `ucinnost_pct` a bez Pv:** Pv = Pout × (100/η − 1), Pout = zatížení (pole Inc,
  výchozí jmenovitý výkon), popisek „z účinnosti výrobce". **Zadané Pv výrobcem má vždy přednost.**
  Beze změny z dřívější session.
- **UP (záložní zdroj, UPS):** předpona -G jako ZD (IEC 81346, číslují se jednou řadou G1, G2…); `vykon` (VA/W — jednotka se neurčuje polem, je-li potřeba upřesnit,
  napíše se do `poznamka`), `ucinnost_pct`, `pv` **jen od výrobce — NIKDY z účinnosti** (na rozdíl
  od ZD; kód pro odvození z účinnosti testuje výslovně `kat === 'ZD'`, takže se UP nikdy netkne),
  `ue`. Patří do `ROT_KONST` (Pv celkem za přístroj v oteplení) a do `otzZarizeni()` (vnitřní
  zařízení se ztrátami v protokolu oteplovací zkoušky — `otzUpsKatPrvky`). **Samotná přítomnost
  kategorie UP v rozvaděči zapne `otzUps()` (štítek „UPS", upozornění v protokolu a PDF) bez
  jediného slova v názvu** — a **bez zápisu do `d.zalozniZdroj`**: je to živé auto-rozpoznání jako
  dosavadní hledání „ups"/„záložní zdroj" v textu, ne persistovaná hodnota; ruční „ne" ho přebije.
- **Skříň s montážní deskou** (`montazni_deska_mm`, „š × v" v mm, např. „554x730", poslední nový
  sloupec před `poznamka`): s vyplněnou deskou **rady/modulu nejsou povinné** (`rozvMontazniDeskaZTextu`,
  `r.deska = {sirkaMm, vyskaMm}`). **V PSC** se nabízí v knihovně „Pole a skříně" jako pole s jedinou
  montážní deskou (`rozvKnihVidet` ji tam propustí i s `druh:'skrin'`) — „Použít"/`pscPoleZeSkrinky`
  vytvoří pole, jehož **užitná plocha je přesně rozměr desky z knihovny** (vnější rozměr pole jen
  s malou rezervou). **V DBO** jde skříň vybrat (`rozvSkrinNastavit` ji bez modulu neodmítne), ale
  nemá DIN lišty — nenásilné upozornění `rozvSkrinBezDinObnovit()` nad hlavičkou to řekne a nic
  neblokuje (čelní pohled se vykreslí i s `modulu = 0`).
- **Pořadí nových sloupců CSV** (za `pocet_svorek`, před `poznamka`): `prutok_m3h`,
  `prutok_vystup_m3h`, `prikon_W`, `rozsah_C`, `kontakt`, `ucinnost_pct`, `montazni_deska_mm`.

Test: `testy/test-rozvadec-vetrani-zdroje.js` (43 kontrol — rozvValidovat pro VE/TH/UP, CSV import
s novými sloupci i staré CSV bez nich (kontakt jako alias kontakty u KM), šablona CSV, výběr
ventilátoru/termostatu/mřížky z knihovny v Oteplení včetně skrytých polí příkonu a IP, PDF
„Vybavení skříně", Pv ZD z účinnosti i se zadaným Pv, UP nikdy z účinnosti, `otzZarizeni`/`otzUps`
pro UP bez zápisu do dat, skříň s deskou v PSC i DBO (bez alertu, banner, SVG bez pádu), starý
rozvaděč bajtově stejný proti předchozí verzi). Do Novinek nejde.

### Opravy z praxe — RD5–RD10, PSC s montážní deskou, import DXF (2026-12-11)

Zadání uživatele 2026-12-11, snímky schválené týž den. Data se pouhým otevřením nemění (test proti `STARA_PORT`, DBO i PSC).

- **Výměna jediného pole PSC** (`pscPoleVychozi`, `pscVymenaDotaz`, `pscPoleVymenit`): jediné pole **bez položky knihovny** (pole, které
  technik sám vybral z knihovny, se nevyměňuje) — s jedním DIN segmentem (výchozí z importu DXF / převodu z DBO), nebo bez přístrojů → „Použít" skříň / pole z knihovny otevře okno
  `#modal-psc-vymena`: **Vyměnit skříň (přístroje se přesunou)** (výchozí, fokus) / Přidat jako další pole / Zrušit. Výměna = jedno ZPĚT,
  řady DIN i přístroje zůstanou (řad DIN tolik, kolik jich bylo), přístroje z desky jdou na desku nové skříně.
- **DIN segment k montážní desce** (`pscDinDoPole`, `pscDinDoplnit`, `pscDilyVejit`): modulový přístroj (`pscModulovy` — šířka v modulech,
  kategorie bez `mm`) do pole bez DIN segmentu → pole dostane nahoře DIN segment (1 řada, moduly z užitné šířky), deska se zkrátí, když by
  se díly nevešly; v `rozvVlozit` uvnitř téže `rozvZmena`. Výkonové přístroje (QF, QS) jdou na desku jako dřív.
- **Přívod zespodu** (`dxfSmerZTextu`, `rozvSmerNorm`): co přívod přepisovalo — import DXF bral „shora", kdykoli bylo v textu (řádek
  „Přívod / vývody: zdola / shora"); teď rozhoduje slovo, které je v textu první, text jen o vývodech přívod neurčuje. Hodnotu „zdola"
  ze souboru výběr v hlavičce neznal (ukázal shora a uložení ji tak zapsalo) — `rozvSmerNorm` ji čte jako zespodu (výběr, vývodka,
  čelo ZS); data se otevřením nemění.
- **Protokol oteplovací zkoušky — Zatížení obvodů** (`otzJeVyvod`): řádek = jisticí přístroj (`OTZ_OCHRANA`: FA, AFDD, FIFA, FU, MS, FI,
  QF/QS mimo přívod), jehož přímí odběratelé (přes svorky X se prochází) nejsou další jisticí přístroj; za zásuvkou, zdrojem nebo UPS
  začíná nový obvod (FA2 → zásuvka → UPS → FA3 = řádky FA2 i FA3). Pojistka jen před svodičem řádek není. Zdroje a UPS zůstávají
  ve „vnitřní zařízení se ztrátami". Uložené zkušební proudy u přístrojů, které nejsou řádky, `otzCist` z dat nemaže.
- **Import DXF:** popisek „VENT" / „VEN" / „VENTILÁTOR" (`DXF_VENT_TEXT`) s typem = ventilátor do Větrání (bez označení M, klíč
  `ventCislo`); typ, který se od položky knihovny liší o 1–2 znaky (`dxfMozna`, Levenshtein, typ i obj. č., od 5 znaků) → pod výběrem
  „možná: NSYCCOTHO" (`tdRDxfMozna`), **nikdy se nevybere sám**; text, který není typ (`dxfNeniTyp`: číslo, napětí, proud, výkon) se
  jako typ nebere.
- **Ověřeno technikem na místě (štítek)** (`rozvOverenoMistoHtml`): u neověřeného přístroje (`x.overenoMisto`), skříně DBO
  (`skrin.overenoMisto`) a pole PSC (`pole[i].overenoMisto`) — jen v rozvaděči, knihovna se nemění, ukládá se jen zaškrtnuté.
  PDF: bez hvězdičky, u přístroje „údaje ověřeny na místě", u skříně / pole v popisu.
- **Nápovědy PSC** (`PSC_NAPOVEDY`, `pscNapovedy` — šedý řádek pod polem v hlavičce PSC a technických údajích): forma, Ipk / Icw, Icc
  a předřazený přístroj, EMC, znečištění, kategorie přepětí, připojení F / D / W. Vlastními slovy, žádný opis normy.
- **Prohlášení bod 7:** s vlastním textem ověření návrhu (`prohl.overeni`) a bez dokumentace systému výrobce (`ov.dokNazev` /
  `ov.dokCislo`) jen ten jeden text — „ověření návrhu (systém výrobce) – příloha" se nepřidává.
- **Ověření návrhu:** nahoře nápověda „Stavíte-li bez ověřeného systému výrobce, jste výrobce návrhu – tabulku vyplňujete sami
  (Z zkouška, S srovnání/odvození, H posouzení)."; ve Způsobu ověření volba **„netýká se"** (`netyka`) s povinnou poznámkou proč
  (v PDF „netýká se – kovová skříň"). Řádky jen se zkouškou (`pscOvJenZ`: Z bez zkoušky / dokumentace / netýká se) a „netýká se" bez
  poznámky (`pscOvNetykaBez`) = řádek `#rz-ov-jenz` a dotaz před PDF s prohlášením o shodě (`tdRDokPdf`).
- **Záložky knihovny** (`data-tab` + `tdRTab`) chytal i obecný přepínač záložek zprávy (`switchTab` → `scrollTo(0, 0)`); v editoru
  dokumentu se už nevolá — poloha stránky se přepnutím nemění.

Test: `testy/test-rozvadec-opravy-praxe.js` (41 kontrol, vymyšlený výkres `testy/vstupy/dxf-opravy-praxe.dxf` ze skriptu
`dxf-opravy-praxe.py`). **Upraveno:** `test-rozvadec-psc.js` (porovnání DBO bez zatržítka „ověřeno na místě"; šablona CSV doplněná
o sloupce větrání a zdrojů z 2026-12-08, test zůstal pozadu), `test-otz-protokol.js` (text „průtok 20 m³/h" podle knihovny větrání
z 2026-12-08). Do Novinek nejde.

### Import DXF — provedení, popisy vývodů, DIN lišta na montážní desce (v9.161, 2026-12-15)

Zadání uživatele 2026-12-15 (tři opravy, do Novinek nejde).

- **Provedení z tabulky** (`dxfProvedeniZTextu` → `{provedeni, material}`, jen jednoznačná shoda; tvary „nástěnný",
  „na stěnu", „stojanový", „volně stojící", „polozapuštěná", „do duté stěny"; materiál oceloplech / plast / nerez).
  **PSC**: hlavička `d.provedeni` (`DXF_PROV_PSC`: nástěnné / zapuštěné / volně stojící; polozapuštěná a dutá stěna
  = „— vyberte —"). **DBO** hlavičku s provedením nemá — provedení je u skříně: při návrhu má přednost vestavěná skříň
  téhož provedení a materiálu (`kandPV`, `rzzSkrin(jednotky, kandidati)`), prázdné `skrin.provedeni` / `material`
  se doplní, skříň z knihovny s jiným údajem se nepřepisuje. Materiál u PSC (hlavička ho nemá) jen v náhledu.
  Náhled (`rozvDxfProvText`): „Nástěnná oceloplechová → skříň: nástěnná, oceloplech" / „→ hlavička: nástěnné · materiál:
  oceloplech (v hlavičce není, jen informace)" / „dle dohody s investorem (nepřiřazeno – …)". Aktualizace z vlastního exportu provedení nemění.
- **Popisy vývodů u přístroje** (`dxfJePopisVyvodu`): mezera, diakritika, slovo z `DXF_POPIS_SLOVA` nebo slovo s malými
  písmeny bez číslice = popis vývodu (`q.popisVyvodu`, víc textů spojených v pořadí ve výkresu), ne typ. Katalogová
  čísla (velká písmena / číslice bez mezer: NSYCCOTHO, LTN-16B-1, A9F74116) zůstávají typem. Kabel u přístroje
  (`DXF_KABEL_TEXT`) jde do sloupce Kabel. Samostatný název výrobce (`dxfVyrobceZTextu`: výrobci z knihovny,
  `RZZ_ZNAMI`, `RZZ_ALIAS`, `DXF_VYROBCI_NAVIC` = Mean Well) = výrobce přístroje, jen když ho ještě nemá (jinak se ignoruje),
  do popisu nejde. Náhled: pod typem „→ popis vývodu: …", popis v poli Popis vývodu
  (tabulka obvodů má přednost).
- **DIN lišta na montážní desce** (díl `din` s `naDesce: true`, `y` = mm od horního kraje první desky pole):
  `pscDinDoPole` ji u pole s deskou dá NA desku (deska se nezkracuje) do prvního svislého pruhu bez přístrojů, jinak
  nahoru. `pscGeo` ji nepočítá do výšky dílů, desce dá `prekazky` → `pscKolize`, `pscVolneMisto`, `pscPrichytit`,
  `pscPreplnene` („… (i s DIN lištou na desce)", „DIN lišta přesahuje montážní desku"). Kreslí se po desce
  (`pscDilyKresba`, čárkovaně, „DIN lišta na desce"), cíl tažení v její ploše = řada DIN. Panel pole: zaškrtávátko
  „na montážní desce" a pole „od horního kraje desky mm". **Pole bez desky a uložené rozvaděče beze změny** (test).

Test: `testy/test-rozvadec-dxf-provedeni.js` (21 kontrol, vymyšlené výkresy `testy/vstupy/dxf-import-provedeni.py`
— tabulka v bloku i v buňkách, cp1250; na v9.160 padá: `PORT=8902`). **Upraveno:** `test-rozvadec-opravy-praxe.js`
(deska se nezkracuje). V `test-mobil.js` stavy „…náhled importu z CAD s provedením a popisy vývodů" a „rozvaděč PSC –
DIN lišta na montážní desce (panel pole)".

### Import DXF — tabulka v oddělených buňkách, přívod bez tichého „shora" (2026-12-11)

- **Buňky jednoho řádku tabulky se spojí** (`dxfRozpoznat`, `hodnotaK`): ke štítku (Přívod, Krytí, Soustava,
  Provedení, Rozměr…) se bere nejbližší text vpravo na témže řádku (svislý **střed** textu `yc` podle zarovnání
  TEXT 72/73 a MTEXT 71, tolerance podle výšky písma, do 250 mm); je-li hned vpravo další štítek, zkusí se
  hodnota pod ním. Texty tabulky = volné + z bloků, které nejsou přístroje, + u rámu (vynechají se jen čísla
  a písmena zón). Typ se nečte (nemá kam).
- **Přívod nezjištěn** → `privodSmer: ''`, náhled „Přívod: směr nezjištěn – vyberete v hlavičce", hlavička
  „— vyberte —" (volba jen u prázdné hodnoty), „Co ještě chybí" upozornění a dotaz před PDF
  (`RZ_SMER_CHYBI` „Není vybraný směr přívodu"). Ručně založený nový (`shora`) a starší bez klíče beze změny.

- **Tabulka jako blok s TEXTy** (název vlevo, hodnota vpravo na témže Y; zjištěno ze skutečného výkresu): zbytek
  textu za štítkem, který není hodnota (`neniHodnota`: jen jednotky „š x v x h [mm]", „[kg]"), se zahodí a hodnota
  se bere z buňky vpravo; tolerance řádku podle výšky písma (hodnota ochrany o půl řádku níž projde); „-" = prázdné;
  „Přívod" bere jen text se směrem (`platna` — „Přívod WL 08" jinde ho nepřebije). Směr i s „sdola", „ze spodu",
  „spodem", „zhora", „vrchem" (`dxfSmerZTextu`, `rozvSmerNorm`). Krytí „IP65/00" / „IP54 / IP20" → krytí zavřeno
  a otevřeno (`dxfKryti`), Rozměr podle pořadí v popisku → `tech.rozmery` v × š × h (`dxfRozmery`), „Vnější vlivy"
  → `tech.vlivy`, ochrana → `tech.ochrana`, hmotnost jen s číslicí.

Test: `testy/test-rozvadec-dxf-tabulka.js` (18, vymyšlené výkresy `testy/vstupy/dxf-tabulka-bunky.dxf`
a `dxf-tabulka-bez-privodu.dxf` ze skriptu `dxf-tabulka-bunky.py`, `dxf-tabulka-blok.dxf` ze skriptu
`dxf-tabulka-blok.py`). Do Novinek nejde.

### Zásuvková skříň — návrh a dokumentace (2026-11-25, bloky „ZÁSUVKOVÁ SKŘÍŇ")

Zadání uživatele 2026-11-25 (podklad: výkres přenosného zásuvkového adaptéru zákazníka —
**cizí výkres, do repozitáře nepatří**, testy mají vymyšlenou skříň ZS1 podobné stavby).
Makety a výkres schválil uživatel („výkres schválen" s úpravou svorkovnic od výroby).

- **Typ `zs`** = `Object.create(DOK_TYPY.rozv)` jako PSC — žádný druhý editor. Číslo **ZS-0001**,
  barva **tyrkysová #00727a** (tmavý #5cc8cf), `data.rezim = 'ZS'`, `zsJe(d)` (i `__rz.zs`).
  **Bez 3D** (záložka ani zaškrtávátko; od 2026-11-26 schované i u DBO a PSC). Dlaždice ve dvou řádcích (`dokDlazdiceVykreslit`:
  pořadí DBO · PSC · zásuvkové skříně / riziko LPS · vnější vlivy, na PC 3 sloupce).
- **Čelo skříně** (`d.celo.zasuvky = [{ uid, knih, ozn, napajen, pos {x, y}, p }]`, `pos` v mm
  od levého horního rohu skříně): editor pod čelním pohledem (`zsCeloEditorHtml`) kreslí
  **tatáž funkce jako list 1** (`zsCeloVykres`, `o.edit`, `o.tf` = větší písmo). Tažení myší /
  prstem, mřížka 5 mm, přichycení k ose sousední zásuvky (4 mm), šipky 5 mm, Delete, Esc,
  kolize červeně (`zsKolize`: jiná zásuvka, okno s DIN lištou, mimo skříň), vše přes
  `rozvZmena` (snímek obsahuje `celo`, ZPĚT i Ctrl+Z). Vlastnosti zásuvky (`zsZasPanelHtml`:
  označení, **Napájí ji** = jistič, druh, póly, In, Un, IP, typ, poloha), u jističe řádek
  „→ napájí zásuvku: -XZ2…". Wrappery `rozvPohledVykreslit` / `rozvVlastnostiVykreslit`.
- **Kategorie `XZ`** (zásuvka na čele, **-XZ**; do 2026-11-26 kód `XS2` — `rozvKat`, CSV i knihovna
  ho čtou jako XZ, uložená data se nepřepisují) a **`XP`** (vidlice přívodu, -XP), `zs: true`
  — nabízí se jen v zásuvkové skříni (`rozvKnihZs`, skupina „Zásuvky a vidlice"). Pole
  `druhZas` (cee / dom), `polyZ` (2P+E = „3P", 3P+E = „4P", 3P+N+E = „5P", dom), `ip` —
  ukládají se jen vyplněná. Vestavěné jen **obecné, neověřené, bez krytí**. `rozvVlozit`
  zásuvku dá na čelo (`zsZKnihovny`, napájí ji vybraný jistič, jinak první volný), vidlici
  do polí přívodu. Bez šířky v modulech (validace ji u nich nevyžaduje).
- **Svorkovnice od výroby** (`skrin.svorkovnice` = text „N pod, PE pod 8", funkce N / PE / PEN,
  místo pod / nad / bok, volitelně počet) a **`skrin.rukojet`** = 'ano' — nepovinné, u skříně
  v knihovně, vlastní velikosti i v CSV; ukládají se jen vyplněné (staré skříně beze změny).
  **Nezabírají moduly DIN** (kreslí se v okně jako pás se šrouby, `zsGeo` přidá místo),
  ve schématu jsou to sběrnice N a PE jako dosud. Doplní chybějící svorky N/PE (`rzsNP`)
  a splní 11.7 (`rozvMaPe`) — **od 2026-11-26 i u DBO** (oddíl níž). N na DIN liště
  zůstává jako možnost (zabírá moduly jako dřív).
- **Přívod**: v hlavičce „Pohyblivý přívod a vidlice" (`privodOzn` -WL1, `privodDelka`,
  `vidlice.{ozn, In, poly, ue, ip, typ}`). Ve schématu kabel dolů k vidlici (`rsPrivod`,
  větev `zsV`). **InA odvozené** = menší z In hlavního přístroje (QM, jinak první chránič)
  a vidlice (`zsInaOdv`); ruční vyšší → upozornění pod polem i v „Co ještě chybí".
  **Bez hlavního vypínače** se první přístroje u ZS napájí automaticky z přívodu
  (wrapper `rozvNadrazeneAuto`, `x.zsAuto`).
- **Schéma**: vývod se zásuvkou má lomítka podle fází (1 / 3), soustavu vývodu („1/N/PE",
  „3/N/PE", „3/PE"), „L1 · H07V-K 3×4", značku zásuvky z DBO a pod ní -XZ, In Un póly, IP.
  Hodnoty přístrojů `zsHodnoty` („C32/3 10 kA" + typ, chránič „40 A 4P 100 mA" / „typ A" / typ
  zalomené). List 1 = **jeden výkresový čelní pohled** (`zsCeloVykres`: obrys s kótami,
  rukojeť, okno s DIN a ČB čely přístrojů, svorkovnice od výroby, zásuvky CEE / domovní,
  vývodka), provedení „přenosná na stojanu" (`ROZV_PROVEDENI_ZS`), ochrana podle třídy skříně
  (třída II → „dvojitou nebo zesílenou izolací a automatickým odpojením od zdroje").
- **Norma** `d.norma` = '2' (výchozí, ČSN EN IEC 61439-2 — obsluha poučenou osobou) nebo '3';
  `e.n2` v `rozvDokEff` řídí normy v prohlášení, protokolu, štítku a tech. údajích.
  ČSN EN IEC 61439-4 (staveniště) a ČSN EN IEC 60309 jen jako „[ověřit]". Technické údaje
  a prohlášení: „přenosné zařízení, pohyblivý přívod".
- **Předání a poučení obsluhy** (`d.pouceni`, NV 194/2022 Sb. § 4): zaškrtávátko
  `dokVyber.pouceni` + oddíl v Dokumentech + „🤝 Tisk předání a poučení" (`zsPouceniBloky`,
  `__zsPouSam`). Předávající z profilu (odvozené, ukládá se prázdné), přebírající v řádcích
  osob, rozsah a pokyny výchozí z návrhu (vlastními slovy, ukládají se jen změněné), obsah
  poučení (chybí = vše zaškrtnuto), ověření znalostí, věta o výjimce z 30 mA s odkazem na
  ČSN 33 2000-4-41 ed.3 čl. 411.3.3 (jen číslo článku), podpisy a 8 řádků poučených osob.
- **Upozornění 30 mA**: chránič > 30 mA a zásuvka ≤ 32 A bez zaškrtnutého poučení
  s přebírajícím → nenápadný řádek nad pohledem a nález v „Co ještě chybí" (`zsUpozorneni`).

**Připomínky 2026-11-26 (po vyzkoušení uživatelem):**

- **Šířka okna:** editor ZS má `.dok-wrap` bez `max-width` jako DBO/PSC (CSS `data-typ="zs"`).
  Od šířky plochy pohledu **`ZS_VEDLE` = 1300 px** (na 2560 px) je čelo **vedle** čelního pohledu
  (`#rz-pohled.zs-vedle` = mřížka 3 : 2, `rozvMeritkoNaSirku` pak počítá měřítko z 60 % plochy),
  užší okno = čelo pod pohledem.
- **Tažení zásuvky (XZ) z knihovny jde jen na ČELO:** duch = kresba zásuvky ve stejném měřítku
  jako editor čela (`zsDuchHtml` → `zsZasKresba`, tatáž funkce kreslí čelo i list 1), cíl jen
  plocha skříně v editoru čela (`zsCilZBodu`, mm po 5 mm), čelo se při tažení čárkovaně vyznačí
  (`.zs-cil`), puštění → `zsVlozitNaCelo` → `zsZKnihovny(it, pos)`. Do DIN řady ji pustit ani
  klepnout nejde (hláška). Klepnutí na zásuvku v knihovně: pruh „klepněte na čelo skříně, kam
  zásuvku dát", klepnutí na čelo ji položí. **Vidlice (XP) se netáhne** — klepnutí ji dá rovnou
  do přívodu.
- **Přívod shora / zespodu** (a kabel, průřez): změna v hlavičce hned překreslí čelní pohled,
  čelo i otevřené schéma (posluchač `change` na `privodSmer|privodKabel|privodPrurez`, zruší
  `__rz.__kSir`). Platí pro DBO, PSC i ZS; PSC vývodku v čelním pohledu nekreslí vůbec.

### 3D schované u DBO i PSC (2026-11-26, `ROZV_3D_SKRYTO`)

Pokyn uživatele: záložku 🧊 3D a zaškrtávátko „pohled 3D (ilustrační)" v Dokumentech
nezobrazovat, **kód nemazat**. `ROZV_3D_SKRYTO = true` (u `ROZV_KAT_ZS`) schová záložku
i zaškrtávátko a `rozvVyber().pohled3d` je vždy false — 3D strana nejde do PDF, ani když ji
rozvaděč má uloženou. **Uložené `d.pohled3d` a `dokVyber.pohled3d` se nemažou** (`cist`
začíná kopií otevřených dat) — otevřený a uložený rozvaděč je bajtově stejný (test).
`test-rozvadec-3d.js` si 3D pro svůj běh zapne (`ROZV_3D_SKRYTO = false`) a navíc hlídá, že je
ve výchozím stavu schované. **Upraveno:** `test-rozvadec-psc.js`, `test-rozvadec-dokumenty.js`,
`test-rozvadec-schema.js`, `test-zasuvkova-skrin.js` (záložky bez 3D, zaškrtávátka bez 3D).

### Svorkovnice od výroby i u DBO (2026-11-26)

Totéž pravidlo jako u zásuvkové skříně, i u DBO (pokyn uživatele): skříň s vyplněným
`skrin.svorkovnice` (N / PE / PEN, pod / nad lištou, na boku).

- **PE (PEN) od výroby splní kontrolu svorek PE i 11.7** (`rozvMaPe` bez podmínky ZS) a „Co
  ještě chybí" PE přípojnici na liště nevyžaduje (`rzsNP` doplní chybějící sloty „PE (od
  výroby) · n").
- **N od výroby pokryje JEDNU skupinu N** — společné N, nebo jedinou skupinu, které svorky
  chybí (v ZS1 je to N-FI1). Víc skupin za různými chrániči (N-FI1, N-FI2) jedna svorkovnice
  nepokryje a dál se hlásí „Chybí přípojnice N-FI…".
- **Kreslí se** (`rozvTovSvorkySvg`, volá ji `rozvSvg` — obrazovka, tisk i větev osazení listu 1)
  do okraje skříně: pod lištou pod poslední řadou, nad lištou nad první řadou (vlevo místo pro
  vývodku), na boku v pravém okraji. Mosazný pás se šrouby, štítek N (modře) / PE (zeleně),
  „od výroby"; na listu osazení černobíle a jen jednoduché prvky. **Geometrie skříně se nemění**
  a skříň bez svorkovnic dostane prázdný řetězec — ostatní DBO znak po znaku jako dřív
  (`test-rozvadec-psc.js` proti předchozí verzi).
- Popis skříně na listu osazení: „…, svorkovnice od výroby: N pod lištou, PE pod lištou".
- Svorkový plán: sloty „N (od výroby) · 1", „PE (od výroby) · 1"… Popisky pod přístroje se
  nemění (svorkovnice od výroby není přístroj v řadě).

Test: `testy/test-rozvadec-tovarni-svorky.js` (17 kontrol — PE 11/11 (s párováním vodičů), N jen pro jednu
skupinu, víc lišt N, volno beze změny, kresba na obrazovce, v tisku i na osazení, svorkový plán, popis skříně,
nad lištou / na boku, skříň bez svorkovnic beze změny, 3D schované u DBO i PSC s bajtově
stejnými daty, přívod zespodu ↔ shora).

### Víc lišt N od výroby (2026-11-26)

Dělená N lišta / dvě lišty N: text `skrin.svorkovnice` smí mít víc položek N (i PEN), např.
„N pod, N pod, PE pod". **Přiřazení ke skupině** = `skrin.svN` (pole podle pořadí lišt N v textu:
`''` společné N, uid chrániče = N-FIx, `null` = automaticky), ukládá se jen když ho technik nastaví
(jen v kopii skříně v rozvaděči).
- `rzsNP`: přiřazená lišta doplní svou skupinu (`dopl`), nepřiřazené: **jedna lišta = dosavadní pravidlo**
  (společné N, nebo jediná skupina, které svorky chybí — ZS1 beze změny), víc lišt se rozdělí po pořadí
  na skupiny, kterým svorky chybí (společné N, pak chrániče zleva). `np.listyN` = jméno skupiny každé lišty.
- Kresba (`rozvTovSvorkySvg`): štítek lišty „N-FI1"… jen když jsou lišty N dvě a víc nebo je některá
  přiřazená — jinak beze změny.
- Panel **„🔩 Svorkovnice od výroby"** ve vlastnostech rozvaděče bez výběru (DBO, ZS; `rozvTovPanelHtml`):
  u lišty N / PE / PEN, místo, počet svorek, u N „pro skupinu", 🗑 Smazat, ＋ Lišta N / ＋ Lišta PE
  (`rozvTovUpravit` přes `rozvZmena` — ZPĚT, přiřazení putuje s lištou).

### List osazení DBO — ČB čárová kresba přístrojů (2026-11-26)

List 1 schématu (`rozvSvg` s `o.osazeni`, u PSC DIN segmenty v `pscOsazeniSvg`) kreslí přístroje
**stejnou funkcí jako čelo zásuvkové skříně** — `rsCeloPrvek(x, px, py, pw, ph, F, zT, o)`: obrys,
páčka, svorky podle pólů, T u chrániče, přípojnice se šrouby a štítkem N/PE, označení a hodnota nad
přístrojem (úzké přístroje svisle uvnitř); rezervy a mezery přeškrtnuté jako dřív. **Kóty skříně**
(šířka dole, výška vpravo) když jsou vyplněné `skrin.rozmery`. Jen jednoduché SVG prvky (vektorové PDF).
U PSC při zmenšení pod ~2 mm na papíře jen obrys. **Mění se list 1 všech DBO** (záměr); editor, data,
ostatní listy a PDF beze změny — testy porovnávající se starou verzí vynechávají list osazení
(`testy/bez-n.js`, konec funkce).

### Dva vodiče pod jedním šroubem (2026-11-26)

Svorka N / PE (od výroby i přípojnice na DIN) i řadová svorka L smí vzít **dva vodiče stejného průřezu**.
- N a PE: `rzsParovat(vyv)` páruje vývody téže skupiny se stejným průřezem (`rzsPrurezVodice`) v pořadí
  čelního pohledu; skupina má `jednotky`, `potreba = jednotky + 1` (PE + 2 pospojování). Přívod
  a pospojování se nepárují. Řádek plánu „N-FI1 · 2 · 2 vodiče │ -FA2, -FA3 │ 2× 1,5" (`rzsRadekJednotky`).
- Ruční zrušení: **„✂ Rozdělit"** u řádku = `x.svorkaSama = <uid prvního vývodu>` u obou vývodů (klíč dvojice,
  vlastní svorky), **„⇄ Párovat"** u kteréhokoli z nich jedním klepnutím smaže klíč u celé dvojice
  (jedno ZPĚT; starší `svorkaSama: true` platí jen pro vývod sám). Klíč se ukládá jen po zásahu.
- L svorky (`rzsModel`): druhý vývod na témž slotu = `s.dalsi`; jiný průřez → `s.ruzne` = **upozornění**
  „různé průřezy v jedné svorce – použijte samostatné svorky", třetí vodič = **chyba** (v plánu
  i v „Co ještě chybí"). Výběr svorky v tabulce nabízí i svorku s jedním vývodem („druhý vodič k -FA1").
- Data rozvaděče se nemění — mění se jen počty svorek a nálezy (starý rozvaděč otevřený a uložený bajtově stejně).

Test: `testy/test-rozvadec-svorky.js` (oddíl 2b — počty s párováním, řádek plánu, Rozdělit / Párovat,
jiný průřez, L svorka se dvěma / různými / třemi vodiči; oddíl 2 počítá bez párování přes `svorkaSama`).

Test: `testy/test-zasuvkova-skrin.js` (54 kontrol, vymyšlená skříň `testy/zasuvkova-skrin.js`; od 2026-11-26
i kód XZ, tažení zásuvky skutečnou myší na čelo a do řady, klepnutí, vidlice, šířka 1920 / 2560 px, směr přívodu).
V `test-mobil.js` stavy „zásuvková skříň – …". **Upraveno:** `test-rozvadec-psc.js` (pořadí
dlaždic, šablona CSV 62 sloupců), `test-rozvadec.js` (pořadí dlaždic, 23 kategorií, zásuvka
a vidlice bez šířky v modulech). Novinky se nedělaly.

### Výměna zásuvky a vidlice za jiný typ z knihovny (v9.164, blok „VÝMĚNA ZÁSUVKY A VIDLICE")

Zadání uživatele 2026-12-16: technik při montáži použil jiný typ zásuvky. Smazat a vložit znovu by
změnilo označení, jistič, polohu, vodiče i ruční údaje výroby. Do Novinek nejde, dokud si neřekne.

- **Vstup:** „🔁 Vyměnit za…" v panelu zásuvky (`zsZasPanelHtml`), „🔁 Vyměnit vybrané za…" ve výběru
  víc zásuvek **jen stejného typu** (`zsStejnyTyp`: stejné `knih`, jinak druh, póly, In, Un, typ, výrobce),
  pravý klik na zásuvku; u vidlice „🔁 Vyměnit vidlici za…" v hlavičce (Pohyblivý přívod a vidlice)
  a pravým klikem na přívod.
- **Okno `#modal-zs-vymena`** (`zsVymenaOtevrit`, `zsVymenaVykreslit`, stav `__zsVym` jen v paměti):
  krok 1 = seznam knihovny XZ (u vidlice XP), nahoře „Stejný druh a In", pod tím ostatní, u položky výrobce,
  typ, obj. č., póly, In, Un, IP, ověřeno / neověřeno, hledání (`rozvHledShoda`, i obj. č. bez teček).
  Krok 2 = „Co se mění" (`zsVymZmeny`): póly a soustava ve schématu, přibude / odpojí se svorka
  (natažený vodič N se odstraní, L ↔ L1 se přepojí — `zsVymMapaSvorek`), In s napájecím jističem,
  Un s barvou, jistič 1pólový × trojfázová a naopak, u vidlice zásuvky s větším In. Nic se nesmaže bez
  upozornění, po výměně to ukáže „Co ještě chybí" (nově i „chybí vodič L2/L3" u ručně zapojených).
- **Výměna** (`zsVymenaProvest`, jedna `rozvZmena` = ZPĚT, Ctrl+Z): `z.p` = `rozvKopieZKnihovny(it)`
  bez `id` (+ `kat`, `druhZas`, `polyZ`), `z.knih`; uid, ozn, napajen, pos, prurez a natažené vodiče
  zůstanou. **Výřez, rozteč šroubů, víčko** (`ZS_VYM_VYROBA`): má-li je nová položka, nabídne je
  zaškrtávátkem (předzaškrtnuté jen, když ruční údaj chybí), jinak zůstanou původní s „ověřte … pro nový typ".
  Druh zásuvky se čte `zsVymDruh` (u položky knihovny je `druh: 'pristroj'`, `zsDruh` by ho vzal).
- **Vidlice** (`zsVidliceVymenit`) je v polích hlavičky, ne v `__rz`: přepíše In, Un, póly, IP, typ
  (výrobce + typ), označení zůstane; ZPĚT přes hlášku (registruje i Ctrl+Z), jako „Odebrat vidlici".
- **Rámeček výběru zásuvky v editoru čela** (`zsVyberRamSvg`) obepíná i označení nad zásuvkou a text pod ní
  (v pohledu Zapojení štítek jističe) a kreslí se POD zásuvkou — nic nezakryje (dřív zasahoval do „-XZ1").
- Uložená data jiných zásuvek se nemění; otevření skříně data nemění.

Test: `testy/test-zs-vymena.js` (36 kontrol — skutečná myš, skupiny a hledání, stejný typ jiný výrobce,
ZPĚT bajtově, 5P → 4P s nataženými vodiči a schéma, 4P → 5P „chybí vodič N", 2P+E → 5P na 1P jističi,
svorkový plán, víc vybraných, různé typy bez tlačítka, výkres čela a vrtací plán, vidlice a ZPĚT,
uložení a otevření beze změny). V `test-mobil.js` stavy „zásuvková skříň – vyměnit zásuvku za… (…)".

### Editor čela zásuvkové skříně „jako profesionální program" (2026-11-26, bloky „ZÁSUVKOVÁ SKŘÍŇ — editor čela")

Zadání uživatele 2026-11-26 (snímky a GIF schváleny: „Výkres schválen"). Ovládání čela sjednocené s DIN lištou.
**DBO a PSC beze změny; ČB kresba `zsCeloVykres` zůstává pro PDF (list 1), editor má vlastní `zsCeloEditorSvg`.**

- **Výběr společný s DIN** (`__rz.vyberZas`, `__rz.vicZas`, jen v paměti): klik, Ctrl+klik, Shift+klik, obdélník
  z prázdného místa (`__zsObd`), Ctrl+A na čele, Esc a klik do prázdna zruší; klik na DIN výběr zásuvek zruší
  a naopak. **Vybraný přístroj na DIN nikdy neblokuje vložení** — zásuvka jde na čelo a napájí ji ten jistič.
- **„＋ Zásuvka s jističem"** (`zsZasSJisticem`): zásuvka na čelo + jistič do DIN, propojené, jedno ZPĚT; jistič
  `zsJisticPro` (In zásuvky, 3P u 400 V, CEE char. C, domovní B) obecný nebo z výchozí řady výrobce (`rzcPolozka`).
  Volné místo `zsVolneMisto` (po 5 mm, s víčkem, pod oknem, pak kdekoli; není-li, nejmenší kolize + hláška).
- **Nabídka (pravý klik / dlouhý stisk, `zsKontextZkusit`)**: zásuvka — Vlastnosti, Napájí ji ▸, Duplikovat,
  Kopírovat, Vložit, (u výběru) Zarovnat ▸, Rozmístit ▸, Vycentrovat, Přečíslovat (i s jističi), Smazat / Smazat
  i s jističem; prázdné čelo — Vložit zásuvku sem ▸ (oblíbené / poslední), s jističem, Vložit, Vybrat vše,
  Přečíslovat; vodič, přívod a vidlice vlastní.
- **Pohyb**: tažení myší i prstem, duch v měřítku, mřížka 5 mm (Shift 1 mm), přichycení k hranám a středům zásuvek
  i čela se žlutým vodítkem (`zsPrichytit`, `.zs-vodx` / `.zs-vody`), blok se táhne celý, tažení = jedno ZPĚT;
  šipky 5 mm / Shift 1 mm. **Při stisku se překresluje jen čelo na místě (`zsPrekreslitCelo`, `zsCeloPrekreslit`
  ponechá tentýž prvek `<svg>`)** — nahrazený prvek by ztratil prst (setPointerCapture) a dlouhý stisk.
- **Kolize (jen nález, neblokuje)** `zsKolizeDuvody`: mimo čelo, okno DIN, jiná zásuvka (obrys příruby), **víčko
  jen u zásuvky „naplocho"** (narazí na okno, zásuvku, rukojeť). **Od 2026-11-27 se víčko ve výchozím stavu
  odklápí KOLMO k čelu** (v praxi se při zapojení zvedne dopředu) — `zsVicko` vrátí `mm: 0`, žádný čárkovaný
  prostor, žádná kolize víčka. Jen s vyplněným `p.vicko` (vicko_mm z knihovny, nebo zaškrtávátko „Víčko se
  odklápí naplocho nahoru" ve vlastnostech zásuvky, které vyplní návrh `zsVickoNavrh`: CEE 16 A 60 · 32 A 70 ·
  63 A 90 · domovní 35 mm — ověřte u výrobce) se prostor kreslí a hlídá.
- **Kontroly** (`zsKontroly` v `rzsKontrola`, klikatelné): jistič In > zásuvka In, 1P na 4P/5P, 3P na 230 V,
  Un ≠ napětí vývodu (chyby), zásuvka bez napájení (upozornění), jistič bez vývodu i zásuvky, součet In proti
  vidlici (tipy). Jistič, který napájí zásuvku, se nehlásí jako vývod bez názvu / kabelu.
- **Přečíslování podle polohy** (shora zleva, volitelně i jističe), **štítky na čelo** („-XZ2 · 230 V 32 A · -FA2",
  50 × 12 mm, ořezové značky, úsečka 50 mm, `tdZsStitky`).
- **Vrtací plán** (`dokVyber.vrtani`, `d.vrtani = { meritko, koty, sablona }`, ukládá se jen zvolené): list s kótami
  v měřítku, které se vejde (1:1 / 1:2 / 1:2,5 / 1:5 na A4 / A3, titulek měřítka), kóty řetězově / od základny,
  tabulka otvorů; výřez a rozteč šroubů z knihovny (`p.vyrez`, `p.roztecSroubu`), jinak „výřez – doplňte".
  **Šablona 1:1 (víc listů A4)** `zsSablonaListy`: čelo ve skutečné velikosti na listy A4 na výšku (plocha
  190 × 277 mm, přesah 10 mm vyznačený „přesah – přiložte list N"), ořezové značky, „list i / N (sloupec, řada)",
  schéma skládání (2 × 3), středy otvorů křížkem, obrys výřezu, úsečka 50 mm, pokyn 100 %. Jen jednoduché prvky —
  co přesahuje plochu, zakryjí bílé okraje (bez clipPath). **Vektorové PDF list na výšku neotáčí** (`vektorStrana`).
- **Čelo „jako v dílně"** (jen editor): CEE barvou podle napětí **[ověřit v ČSN EN IEC 60309-2]**, přepínač
  **Zvenku / Zapojení**. Zapojení viz oddíl níž (od 2026-11-30 bez kreslených vodičů).
- Nové volitelné klíče knihovny / CSV: `vicko_mm`, `vyrez_mm`, `roztec_sroubu_mm` (šablona 65 sloupců; od 2026-11-27 66 — `objednaci_cislo`).
- **Nabídka otevřená dlouhým stiskem** (obecně, `ktOtevrit`): zvednutí prstu nad položkou ji nespustí — platí až
  další klepnutí (dřív se tak na telefonu spustila položka pod prstem).

Test: `testy/test-zs-celo.js` (skutečná myš: vložení s vybraným jističem, výběr, nabídky, zarovnání, tažení
s vodítkem a ZPĚT, šipky, kolize víčka, Zásuvka s jističem, kontroly a klik na nález, přečíslování, štítky,
vrtací plán a šablona 1:1, Zapojení a vodiče, svorkový plán a kusovník; telefon 375 px: dlouhý stisk, tah prstem,
dva prsty; data beze změny po otevření). V `test-mobil.js` stavy „zásuvková skříň – čelo…", „…vrtací plán
a šablona 1:1", „…náhled štítků". **Upraveno:** `test-zasuvkova-skrin.js` (nový editor: popisky, přichycení,
kolize s víčkem, text přívodu). Novinky se nedělaly.

### Zapojení zásuvek tažením zásuvka ↔ jistič (2026-11-30, blok „Zapojení: zásuvka ↔ jistič tažením")

Pokyn uživatele (snímek se změtí vodičů k N můstku): „kliknout na zásuvku a natáhnout šňůru na jistič, šňůra
hned zmizí, a když namířím na jistič nebo zásuvku, rozsvítí se spojený pár." Kreslené vodiče, svorky zásuvek
a **⚡ Zapojit automaticky** z pohledu Zapojení zmizely.

- **Tah** (`zsParKonec`, `zsSpojit`): ze zásuvky na jistič v okně čela nebo obráceně (myš i prst) — během tahu
  žlutá šňůra (`.zs-guma`, nad nesprávným cílem červená) a rozsvícený cíl; puštění zapíše jen **`z.napajen`**
  (totéž co „Napájí ji", přes `rozvZmena` = ZPĚT / Ctrl+Z). Zásuvka na zásuvku nic. Klik bez tahu vybere.
  Dlouhý stisk prstem dál otevře nabídku.
- **Pod zásuvkou** jen „← -FA2 C32/1 10 kA" (modře), bez napájení červeně „nepřipojeno – táhněte na jistič".
  **Najetí** na zásuvku / jistič rozsvítí pár (`zsParZvyraznit`, třída `.zs-par`, obnoví se i po překreslení
  čela a DIN). U jističe ve vlastnostech „→ napájí zásuvku: -XZ2 … -XZ3".
- **Vodiče se odvozují za běhu** (`zsVodiceRadky`, do dat nic): L z jističe (3P → L1 L2 L3, 1f = fáze jističe,
  takže přefázování změní barvu samo), **N podle skupiny** (`rzsNP` — pod chráničem N-FI1…, mimo chránič
  společné N, **jističochránič vlastní N** „-FA4:N (vlastní N jističochrániče)"), PE. **Každá zásuvka má vlastní
  šroub N i PE** — i víc zásuvek na jednom jističi (`rzsParovat(vyv, sami)`: jistič zásuvek se nepáruje
  a dostane jednotku za každou zásuvku; `zsNPSloty` klíčuje podle uid zásuvky). Jdou do svorkového plánu
  (sloupec průřezu „(návrh)") i kusovníku.
- **Průřez = návrh programu podle jističe** (`rzvNavrhPrurez`), ne údaj normy; pole „Průřez vodičů k zásuvce"
  ve vlastnostech zásuvky, **`z.prurez` se ukládá jen přepsaný**. Přepsaný slabší než návrh = upozornění.
- Kontroly beze změny (In jističe proti každé zásuvce, 1P na 4P/5P, 3P na 230 V, Un). Smazání jističe =
  zásuvka „nepřipojeno" (ZPĚT vrátí obojí), duplikace a kopie zásuvky nepřipojené, přečíslování vazby nemění (uid).
- **Staré rozvaděče s nataženými vodiči** (`celo.vodice`): data se otevřením ani uložením nemění, vodiče se
  nekreslí, ale platí v plánu (zásuvka s ručními vodiči se neodvozuje). Nad čelem „🗑 Odebrat natažené
  vodiče" (`tdZsVodiceOdebrat`, ZPĚT) — pak se N a PE zapojují samy.

Test: `testy/test-zs-celo.js` oddíl 11–12 (tah myší oběma směry, rozsvícení, víc zásuvek na jistič s vlastními
šrouby a kontrolou In, 3P/1P, fáze, N podle skupiny i RCBO, průřez, smazání a ZPĚT, duplikace, přečíslování,
staré vodiče bajtově, telefon: tah prstem oběma směry, dlouhý stisk). V `test-mobil.js` stav „…čelo v pohledu
Zapojení (spojení zásuvka ↔ jistič)". Novinky se nedělaly.

### Výměna výkresů s CAD — export a import DXF (2026-11-02, bloky „ROZVADĚČ — VÝMĚNA S CAD")

Zadání uživatele: technici kreslí ve Schématech CAD (Elmer), který ukládá
`.sch`, exportuje DXF/DWG/DGN/PDF/SVG a DXF otevře. Stávající tlačítka
(„Soubor pro kolegu", „Uložit", tisk přes náhled PDF) se neměnila a vedle
nich nic nepřibylo.

#### Export — „📐 Stáhnout pro CAD (DXF)" v náhledu PDF

- **V liště náhledu PDF hned za „💾 Uložit PDF"**, méně výrazné (`.pbtn`
  bez výplně, `#dok-pdf-dxf`), bublina „Výkres pro Schémata CAD, AutoCAD
  a jiné CAD programy – čáry a texty půjdou upravit." Logika pro technika:
  výkres si stáhne tam, kde ho vidí. **Jen u rozvaděče** — `dokPdfDxfRezim()`
  podle toho, co náhled ukazuje: souhrnná dokumentace (`dok`, schéma jen když
  je zaškrtnuté) nebo jen schéma (`schema`); štítek ani popisky ne. Viditelnost
  hlídá `MutationObserver` na `#dok-pdf-pages`, kreslící funkce se neměnily.
- **Exportují se listy schématu** (`rozvDxfListy` = `rozvSchemaListy`: list 1
  osazení s čelním pohledem a tabulkou, jednopólové listy, ovládací obvody),
  1 : 1 v mm vedle sebe s mezerou 20 mm (`DXF_MEZERA`) — i z náhledu
  dokumentace, kde schéma není zaškrtnuté. **Samostatný list čelního pohledu
  se nepřidává** (uživatel 2026-11-02 po otevření v Elmeru: jen opakoval
  list 1). Textové dokumenty (prohlášení, výpočty, soudobost) do DXF nejdou.
- **Nic se nekreslí podruhé:** `dxfZeSvg()` převede TÝŽ SVG, ze kterého jde
  vektorové PDF (line → LINE, rect / path / ellipse → LWPOLYLINE s vyboulením
  oblouků, circle → CIRCLE, plná tečka → LWPOLYLINE se šířkou, plný trojúhelník
  → SOLID, text → TEXT; transformace `translate/rotate/scale` se skládají,
  osa Y se obrací). Výška textu = font-size × 0,72, tloušťky čar na nejbližší
  lineweight DXF, čárkování = vlastní typy čar `RS_CARKY1…`.
- **Formát podle exportu Elmeru:** AC1018, `$DWGCODEPAGE = ANSI_1250`, texty ve
  windows-1250 (`dxfDoBajtu`, co v ní není → `\U+XXXX`), `$INSUNITS = 4`,
  sekce HEADER, CLASSES, TABLES (VPORT, LTYPE, LAYER, STYLE, VIEW, UCS, APPID,
  DIMSTYLE, BLOCK_RECORD), BLOCKS, ENTITIES, OBJECTS. Vlastní generátor
  (`DxfPisar`), žádná knihovna — **DWG ne** (uzavřený, jediná otevřená
  knihovna je GPL), `.sch` je neveřejný.
- **Vrstvy:** `RAM` (rám i razítko), `SILOVA`, `OVLADANI`, `POPISY` (texty),
  `CELNI_POHLED`, `SVORKY`.
- **Přístroj = blok + INSERT** (skupina `data-puid` na listech schématu
  a ovládání): název čitelný bez diakritiky `FA1_JISTIC_3P` (`DXF_KAT_BLOK`,
  na ovládacích listech `_OVL`), uvnitř texty jako ve schématu (označení,
  hodnoty, typ) a **skryté ATTRIB** se stejnými hodnotami: OZNACENI, TYP, IN,
  IDN, ICN, VYVOD, KABEL, PI + pro zpětné načtení REVIZE_EL_ID (uid přístroje),
  REVIZE_EL_ROZV (uid rozvaděče), REVIZE_EL_KAT, _POLY, _CHAR, _KNIH.
- Název souboru `<rozvaděč>_<objekt nebo stavba>.dxf` (`rozvDxfNazev`), typ
  `application/dxf` v `TYPY_SOUBORU`. Data rozvaděče, PDF, „Soubor pro kolegu"
  ani „Uložit" se nezměnily.

Test: `test-rozvadec.js` (export: tlačítko a bublina, název souboru, **ezdxf
audit bez chyb a oprav**, AC1018 / ANSI_1250 / mm, vrstvy, počet bloků = počet
přístrojů ve schématu se skrytým REVIZE_EL_ID, název bloku, „Zásuvky – kuchyňka,
ř. 1" se přes ezdxf vrátí beze změny, rám na každém listu, tlačítko ve schématu
a ne ve štítku, **stránky náhledu PDF dokumentace i schématu znak po znaku proti
předchozí verzi na 8902**). Pomocník `testy/dxf-kontrola.py` (ezdxf, jen v testu:
`pip install ezdxf`). V `test-mobil.js` stav „rozvaděč – náhled PDF s tlačítkem
Stáhnout pro CAD (DXF)".

#### Import — „📐 Načíst výkres z CAD (DXF)" na seznamu rozvaděčů

- **Na seznamu vedle „📋 Zakreslit z revizní zprávy"** (`.dok-druha-akce`,
  `DOK_TYPY.rozv.zCad`, i PSC), soubor jde i **přetáhnout na seznam** (obecný
  import souborů pošle `.dxf` / `.dwg` do `rozvDxfPretazeni`; jinde poradí,
  kam ho dát). Vše jen čtení v prohlížeči, nic se neposílá ven.
- **Čtení** `dxfNacist`: DWG (`AC10…`) → „DWG neumím — v CAD ho uložte jako DXF",
  binární DXF, prázdný soubor, cizí soubor → hláška, nic nespadne. Kódování
  z `$DWGCODEPAGE` (ANSI_1250 → windows-1250), AC1021+ UTF-8, `\U+XXXX`, `%%c`…
  i formátování MTEXT. `dxfRozvinout` rozvine bloky (i vnořené) do souřadnic modelu.
- **Výkres Elmeru** (rozbor vzorku uživatele; skutečný soubor v repozitáři není,
  test má vymyšlený `testy/vstupy/elmer-ordinace.dxf` ze skriptu `dxf-elmer.py`):
  jedna vrstva, žádné atributy, přístroje = bloky s vlastními názvy kreslíře
  („JST1P1 (4) (2)", „Fíčko 1f (3)") a obyčejnými texty. **Rozhodují texty,
  ne názvy bloků** (`dxfPristrojZTextu`): označení `DXF_OZN` (QH, Q, QM, FA, FI,
  FI/FA, FU, KM, KA, KT, SB, HL, SPD, X…), typ `dxfTypRozbor` („LTN 16B/1",
  „OLI 10B/2/030/A", „LFN 40/4/030/A", „ASN 32/3" → In, charakteristika, póly,
  IΔn, typ chrániče), `In=…`, `Idn=…mA`, `…kA`. Hlavní vypínač volným textem
  (QH · ASN 32/3 · In=32A) = shluk volných textů do 20 × 14 mm.
- **Řady OEZ** (`DXF_RADY_OEZ`: LTN, LTE, OLI, OLE, LFN, OFI, ASN…) se poznají
  podle předpony — jen výrobce a druh, data se nevymýšlejí; nemá-li knihovna
  data OEZ, náhled to napíše.
- **Listy** = nejvnější velké uzavřené obdélníky (rámy), jinak shluky podle
  mezer v X; texty do 7 mm od rámu (čísla zón) se ignorují. List bez přístrojů
  v blocích s ≥ 2 označeními (nebo s „Osazení / Čelní pohled") = **čelní pohled**:
  označení po řadách (stejné Y ± 4 mm), v řadě podle X.
- **Tabulka obvodů:** řada čísel (01, 02…, stejné Y) pod přístroji; ve sloupci
  ± polovina rozteče Pi (číslo), kabel (`CYKY-J 3x1,5`) a popis (víc řádků se
  spojí shora dolů). Přístroj patří k obvodu podle X. Typ obvodu z popisu
  („Zás." → zásuvky, „Osv." → světla, „Rezerva"), blok pod vývodem (ZASU…,
  svítidlo) jen doplňkem.
- **Nadřazený chránič:** vodorovná přípojnice pod chráničem (čára v rozsahu
  jeho X) → jističe pod ní (níž v Y a v jejím rozsahu X) dostanou `nadr` ručně;
  bez čáry do dalšího přístroje na úrovni chrániče.
- **Razítko a tabulka rozvaděče** (`STITKY`: rozvaděč, akce, investor, soustava,
  krytí, rozměry, provedení, přívod, způsob ochrany, název výkresu → hodnota
  vpravo, jinak pod štítkem) a podle tvaru textu (soustava „3 NPE AC 50 Hz
  230/400V / TN-C-S" → `dxfSoustava`, „automatickým odpojením", „shora",
  „C1 RH100.2" = napájen z, „FA02 B25/3" = předřazený jistič). Popis skříně
  („Rozvodnice od výrobce ABB 3x12modulů… IP40, třída II, rozměry 300x545x90")
  → `dxfSkrinNavrh` (skříň z knihovny se stejnými řadami × moduly a výrobcem,
  jinak vlastní velikost s výrobcem).
- **Náhled ke kontrole (povinný)** `#modal-rz-dxf`: nahoře údaje rozvaděče
  a návrh skříně, souhrn barev, pak tabulka řádek = přístroj (stav, označení,
  text ve výkresu, **položka z knihovny — výběr jde změnit**, In, obvod, popis,
  kabel, Pi, typ obvodu, nadřazený, řada / pozice). **Zelená** = typ shodný
  s položkou knihovny (`dxfTypNorm`: mezery, `/`, `-` a velikost písmen
  nehrají roli), **oranžová** = odhad (obecná vestavěná položka nebo položka
  z údajů výkresu: `pozn` „z DXF – nenalezeno v knihovně" + upozornění
  „doplňte typ"), **červená** = nerozpoznáno (bez druhu, nebo bez In) →
  výchozí „— vynechat —", jde vybrat položka. Jedna hlavní akce „✓ Založit
  rozvaděč".
- **Založení** `rozvDxfZalozit`: řady podle čelního pohledu (co v něm chybí,
  do řady s místem), bez něj chránič + jeho jističe jako celek přes
  `rzzSkladat` / `rzzSkrin` (táž logika jako zakreslení z revize). Vývody mají
  popis, kabel + průřez, Pi, číslo obvodu, typ obvodu; QH je hlavní vypínač.
  Hlavička z razítka, `zdrojCad`, poznámka „Načteno z výkresu CAD: …", bez
  jednoznačné soustavy `upoz` „doplňte soustavu". Rozvaděč se otevře v editoru
  a dál běží všechno jako u ručně složeného (schéma, oteplení, soudobost,
  štítek, dokumenty). Hláška se ZPĚT. Na seznamu PSC vznikne PSC (`pscZDbo`).
- **Zpětné načtení vlastního exportu** (`rozvDxfNajitExistujici`): DXF
  s REVIZE_EL_ID a rozvaděč existuje → okno „Výkres vznikl v tomto programu…",
  přehled změn (typ, In, popis vývodu, kabel, Pi — z atributů) a hlavní akce
  „✓ Aktualizovat existující rozvaděč" (převezme jen změny, ZPĚT), vedle
  „Založit jako nový rozvaděč". **Překreslená geometrie se nepřebírá** a okno
  to říká. Jako nový (jiný počítač) se díky REVIZE_EL_KNIH / _KAT naváže na
  tutéž položku knihovny (zelená).

Test: `test-rozvadec.js` (import vymyšleného elmerovského výkresu přes výběr
souboru: 5× RCBO OLI, 6× LTN, chránič LFN, QH volným textem, FA14 nerozpoznaný;
barvy 4 / 9 / 1 s vymyšlenou položkou knihovny „LTN-16B-1"; údaje razítka;
řady čelního pohledu; obvody podle X a dvouřádkový popis; nadřazený chránič;
obecná položka s poznámkou; přetažení na seznam; vlastní export se změněným
In a popisem přes ezdxf → aktualizace jen změn; DWG, binární, prázdný, SVG
a výkres bez přístrojů → hláška). V `test-mobil.js` stavy „rozvaděč – seznam
s Načíst výkres z CAD (DXF)" a „…náhled importu výkresu z CAD (okno)".

**Karta v Novinkách** „📐 Výměna výkresů s CAD (Schémata CAD, AutoCAD)"
(2. 11. 2026) — výjimečně ano, uživatel o ni požádal a určil obsah: kde je
Stáhnout / Načíst, co jde v CAD upravit a co ne, Uložit jako → DXF – AutoCAD,
kontrola barev v náhledu, DWG a SVG ne. Hlídá ji `test-rozvadec.js` (i že
tlačítka, na která odkazuje, v programu jsou).

#### Import DXF — rozpoznání podle knihovny větrání a zdrojů (2026-12-09)

Zadání uživatele (v21): výkresy mají i zdroje, UPS, zásuvky, termostaty a ventilátory.

- **Označení navíc** (`DXF_OZN`, `DXF_OZN_KAT`): **G, GU → ZD**, **UPS, GB → UP**, **Z → XS** (české
  výkresy), **TH, BT → TH**, **M, MV, EV → VE**.
- **Rozbor typu jako jistič (řada + In + charakteristika, póly, IΔn, výrobce OEZ) jen u `DXF_KAT_JISTIC`**
  = FA, FI, FIFA, AFDD, QM, QF, QS, a u přístroje bez kategorie (volný text „ASN 32/3" se pozná jako dřív).
  U ZD, UP, XS, TH, VE je text typu katalogové číslo — **„DR-120-12" nedá In 120 A**.
- **Typ, který jako jistič nevypadá** („NSYCCOTHO"), se v bloku uloží jako text typu (dřív se zahodil).
- **Neznámé označení** (tvar `T5`, není v `DXF_OZN`) s typem **přesně v knihovně** → kategorie z položky
  knihovny (`dxfRadek`, In a ostatní z rozboru jističe se smažou). Bez přesné shody se blok neukáže (jako dřív).
- **TH a VE se do řady nevkládají** (`dxfJeVetrani`): v náhledu řádek `rzd-vetrani` se „→ Oteplení · Větrání";
  když ho technik nevynechá, `rozvDxfZalozit` vyplní `otepleni.vetrani = 'ventilator'`, ventilátor (popis,
  průtok s výstupní mřížkou, jinak s filtrem, příkon, IP) a termostat z vybrané položky — totéž jako výběr
  z knihovny v Oteplení. Nastavení termostatu (°C) zůstane na technikovi.
- **UPS z výkresu** je přístroj kategorie UP v řadě → `otzUps()` ho pozná sám (`zalozniZdroj` se nezapisuje).
- Staré výkresy (FA, QF, X, RCBO OLI…) beze změny — hlídají dosavadní kontroly importu v `test-rozvadec.js`.

Test: `test-rozvadec.js` (+9, vymyšlený výkres `testy/vstupy/dxf-vetrani-zdroje.dxf` ze skriptu
`dxf-vetrani-zdroje.py`: GU1/DR-120-12, T5/DR-120-12, W9 bez shody, UPS1, Z1, TH1/NSYCCOTHO,
M1/NSYCVF38M230PF, FA1 LTN 16B/1). Do Novinek nejde.

**Úprava náhledu (2026-12-09, schválil uživatel):**
- Hláška „Tento výkres neobsahuje rozpoznatelné přístroje" (`DXF_NIC`) jen když po vyřazení neznámých bloků
  opravdu nic nezbude; otevření náhledu **smaže starší ⚠ hlášku** o nepovedeném souboru (visela 10 s nad
  náhledem s přístroji — tak vznikl snímek se „7 rozpoznanými" a hláškou zároveň).
- TH a VE mají místo „jisté" modrý štítek **„do Větrání"** (`rozvDxfStavTrida`, `.rzd-st.vetrani`), v souhrnu
  „N do Větrání", ve sloupci Stav nic dalšího; Popis vývodu, Kabel, Pi a Nadřazený prázdné; pod tabulkou jednou
  „Termostat a ventilátor se nevkládají do řady – vyplní se v Oteplení › Větrání."
- Tabulka má pevné šířky sloupců (`table-layout:fixed`, `<colgroup>`), Popis vývodu je `<textarea>` a zalomí se —
  **na 1366 px bez vodorovného posunu**. Na telefonu (blok MOBIL) zůstává široká a posouvá se v rámečku.
- **Nabídky knihovny u větrání a zdrojů** (`rotVybaveniVolbaText`, `rotVybaveniRadit`): obj. č. (jinak typ) + hlavní
  údaj — „NSYCVF38M230PF · 38 m³/h (s mřížkou 25) · 230 V", „NSYCCOTHO · 0–60 °C · NO", zdroj výkon a výstupní napětí;
  řazeno podle průtoku. Platí v Oteplení › Větrání (VE, TH, MR) i ve sloupci „Položka z knihovny" náhledu
  importu (VE, TH, MR, ZD, UP — `DXF_VOLBA_POPIS`).
- **Do políčka ventilátoru, termostatu a mřížky** (výběr v Oteplení › Větrání i založení z importu DXF) se zapisuje
  **„výrobce + obj. č."** (bez obj. č. typ, bez obou název) — `rotVybaveniPopis`, např. „Schneider Electric NSYCVF38M230PF";
  tím i v PDF „Vybavení skříně". Dřív uložené texty se nemění (zapisuje se jen při novém výběru).

### PDF (část 4)

- `DOK_TYPY.rozv.pdf(d)` → bloky pro společné stránkování tvorby
  dokumentace; **`naSirku: true`** = stránky `a4 a4-landscape a4-dok`
  (`dokPdfStranka`, limit výšky 210 mm — obecné, platí pro každý typ
  s `naSirku`). Obsah: titul (Rozvaděč RH1, DBO dle ČSN EN 61439-3,
  číslo), hlavička ve 4 sloupcích, **„Čelní pohled"** (`rozvSvg` s
  `o.tisk`, rozměry v mm, zmenšený nejvýš na 265 × 140 mm, popisek
  „Zmenšeno na N %" / „Skutečná velikost 1 : 1", varování u přeplněné
  řady) a **„Seznam přístrojů"** bez rezerv, dělený podle výšky (záhlaví se
  opakuje): označení, popis vývodu, typ, In, charakteristika, póly, IΔn,
  fáze, kabel. **Neověřené přístroje mají `*`** a pod seznamem vysvětlivku.
  **Seznam se dělí podle SKUTEČNÉ VÝŠKY, ne po pevném počtu řádků** (v9.129,
  hlášení uživatele 2026-10-22 se snímkem: „řádek 33 a 34 zmizel"). Do v9.128
  šel po 18 řádcích; s dvouřádkovým typem (výrobce pod ním) a zalomeným
  popisem vývodu bylo 18 řádků vyšší než list a konec se v PDF uřízl.
  Teď je to jedna tabulka s příznakem bloku **`delit: true`** a obecný
  stránkovač `dokPdfVykreslit` z ní na konci strany odebírá řádky, dokud se
  strana vejde, a zbytek dá na další stranu do kopie tabulky se záhlavím
  (`colgroup` + první řádek). Nevejde-li se ani jeden řádek, jde celá tabulka
  i s nadpisem (`drz`) dál. `delit` může mít kterákoli tabulka tvorby
  dokumentace. Test: `test-rozvadec.js` — 42 přístrojů s dvouřádkovým typem,
  žádný list vyšší než 210 mm (na v9.128 spadne: list 995 px místo 794).
  Štítek, prohlášení, kusové ověření a technické údaje viz etapa 2 výš, schéma zapojení etapa 3 výš.
- **Čelní pohled vektorově přes svg2pdf.js NEJDE** (ověřeno 2026-10-18; listy
  **schématu** od etapy 3 vektorově jdou — viz výš, s vloženým písmem): svg2pdf 2.x
  by s jsPDF 2.5.1 technicky šel, ale (1) text kreslí písmy jsPDF, které
  nemají české háčky — popisky vývodů by se rozbily, šlo by to jen
  s vloženým TTF písmem (stovky kB navíc a offline cache), a (2) celý
  program skládá PDF z obrázků stránek (html2canvas → `renderPagesToPDF`),
  vektorový obrázek by potřeboval vlastní cestu skládání. Čelní pohled jde
  proto **jako obrázek se stránkou** (html2canvas umí vložené SVG);
  „🖨️ Tisk přímo" ho kreslí ve vyšší kvalitě. Žádná knihovna třetí strany
  se nepřidala (ani pro tažení — vlastní pointer events).

Test: `testy/test-rozvadec.js` (vymyšlená data; velká knihovna = ~670
vymyšlených položek „Výrobce A" / „Výrobce B" generovaných v testu, do
repozitáře nejdou žádná data výrobců; 166 kontrol — i typ skříně,
nové vestavěné skříně, filtr typu, CSV s `typ_skrine` i bez, sbalení
a samočinné sbalení pruhu; skříň 6×24 **skutečnou myší**: Ctrl / Shift
/ obdélník, tažení 5 přístrojů s pokračováním do další řady, duch ve
stejném měřítku a zašedlé místo, Esc, automatický posun rámečku doleva,
doprava i dolů (i z knihovny), poloha posuvníku po kliku vedle přístroje,
vložení, smazání, Ctrl+Z a zoomu, Shift+klik neoznačí text, klávesy, menu
a vlastnosti výběru, přeplnění kopiemi; telefon: dlouhý stisk → výběr více
a přesun dvou přístrojů klepnutím). **Dlouhý stisk** dřív rovnou otevřel
menu — test upraven ve stejném commitu (první stisk = výběr, další = menu).
**Test „telefon" klepe, až se stránka přestane hýbat** (`__T.klid()`, 2026-10-22):
program po klepnutí na přístroj / „✥ Přesunout jinam" plynule roluje k vlastnostem
a k pohledu (`scrollIntoView smooth`). Pod zátěží celé regrese animace trvala déle
než pevné čekání a test klepl během ní vedle — 4 ❌ (přesun klepnutím, menu, výběr
více, přesun bloku) jen občas, i na čisté v9.131. Program je v pořádku (technik
klepne na tlačítko, které vidí stát); zastaralé bylo čekání v testu.
V `test-mobil.js` stavy
„rozvaděč – …" a v přípravě rozvaděč RH1 (byt 3+1, skříň 3×12).
**`test-dokumentace.js` upraven ve stejném commitu:** dlaždic je víc
a „správa vzorů úplně dole" se počítá z viditelných prvků.

## Plán revizí: lhůta se bere ze ZPRÁVY (v9.122)

Hlášení uživatele 2026-10-13 (stroj od kolegy, kontrola 10/2026, příští
10/2028, v plánu zařazený pod objekt): „plán nachystá příští kontrolu správně
za dva roky a teď, že je splněno, ale v kartě objektu není nastavená lhůta —
proč to tak je?" A „už jsme to řešili asi třikrát" — **je to odpověď na
otázku z v9.107** („odkud by se 2 roky měly brát"): **z data revize a termínu
příští revize v téže zprávě.** Lhůta v okně objektu se do v9.121 nikdy
nepřebírala, plán ze zprávy znal jen ty dva roky, 2030 a 2032 chyběly.

- **`planLhutaZeZprav(r, druh)`** = rozdíl `datum` → `data.pristi`
  NEJNOVĚJŠÍ zprávy daného druhu, **celé roky ±2 měsíce**, jinak nic
  (půlroční spotřebiče se do ročních sloupců nevejdou). Není to odhad z textu
  doporučené lhůty — ten se dál nepoužívá (rozhodnutí 2026-08-20); oba údaje
  zadal technik do polí zprávy.
- **V `planRadky()` platí, když objekt nemá vlastní lhůtu** (`o.cyklus[d]`
  má přednost) — i pro objekty jen z archivu. Řada jde kotvami jako u ruční
  lhůty (v9.118), takže od poslední hotové revize přes termín ze zprávy dál.
- **Okno objektu ji ukáže v poli modře** (`.plan-lhuta-zprava`) s větou
  „Lhůta ze zprávy: T 2 roky podle zprávy RS-… (datum → příští datum)".
  **Uložení beze změny ji jako ruční NEULOŽÍ** (`dataset.zeZpravy`) —
  příští zpráva s jinou lhůtou by jinak narazila na „ruční" lhůtu, kterou
  nikdo nezadal. Přepsané číslo se uloží a má přednost.

Test: `testy/test-plan-lhuta-zprava.js` (12 kontrol). **Na v9.121 spadne
6 z 12.** Do Novinek nejde (plán).

**Záměrně změněné chování:** `test-plan-stroje.js` čekal u stroje s kontrolou
2026 → příští 2027 jen ty dva roky; teď jde řada po roce dál. Dvě kontroly
upraveny ve stejném commitu (dřív platný začátek řady se hlídá dál).

## Plán revizí: nabídka sloučit ruční objekt se zprávami v archivu (v9.120)

Přání uživatele 2026-10-12: „našlo se v archivu zprávu, která je stejná jako
ručně doplněná revize — a otázka, jestli to sloučit." Typicky ruční „U3"
(fialový řádek) a zpráva z programu na „Budova U 3" = dva řádky jedné budovy.
A hned k tomu: „dvě budovy vedle sebe mají každá svoji revizi elektro, ale
LPS mají společné, tak mám objekt U1+U2, kde je jen LPS — tam chci mít
duplikaci." Proto **nic se neslučuje samo**, jen se nabídne:

- **Při otevření plánu** (`otevritPlan` → `planShodyNabidnout`) okno
  `#modal-plan-shody` se seznamem dvojic: **🔗 Sloučit** · **Nechat zvlášť**
  (pamatuje se natrvalo v `P.neslucovat` = `idRučního|klíčZpráv`, jde se
  zálohou plánu) · **Rozhodnout později** (zeptá se při dalším otevření).
  Obojí s ZPĚT a Ctrl+Z.
- **Shoda = stejný název po očištění** (`planShodaNazev`: bez háčků, mezer,
  interpunkce a slov budova/objekt), **ne podobnost** — „U1" × „U1+U2" shodu
  nedá. Ruční řádek bez zpráv ↔ řádek se zprávami, **jen jednoznačné dvojice**
  (dva ruční „U3" k jedné budově = neptá se). Co se nenabídne, jde sloučit
  ručně lištou.
- **Sloučení = spárování** (`planSparovat`): ruční objekt dostane `o.klic`
  zpráv, zůstane jeho název, složka, technik, lhůty i ručně dopsané roky
  a ukazují se v něm zprávy — **i ty uložené až příště**. Měl-li řádek ze
  zpráv vlastní záznam, vlije se do ručního (ruční údaje mají přednost).
- **(v9.121) Při sloučení mají přednost ZPRÁVY Z PROGRAMU** (pokyn
  uživatele: „když bylo něco dopsáno ručně a potom se na to udělá revize
  v programu, chceme, aby se data načítala z revize z programu").
  `planUkliditRucniZaZpravami()` v ručních zápisech pro každý druh se
  zprávami smaže **plán od roku první zprávy dál**, **cokoli v roce, kde
  zpráva má revizi nebo příští termín**, **prázdný rok** v takovém roce
  (jinak by zakryl termín ze zprávy — přesně případ U3 2030) a „Poslední
  revizi" z okna objektu, která není novější než zprávy. **Ruční historie
  před první zprávou zůstává.** Jen při sloučení, ne trvale v `planRadky()`
  — ruční úprava udělaná AŽ nad zprávami je vědomé rozhodnutí (v9.117)
  a zápisy z řádku zpráv se proto vlévají bez úklidu.
- **Opraveno i ruční „🔗 Sloučit" v liště:** ruční objekt bez zpráv jako cíl
  se teď taky spáruje. Dřív se zprávy zkopírovaly jako ruční roky a jejich
  klíč se **skryl** — revize uložená v programu příště se v plánu už
  neukázala vůbec.

**Ve stejném vydání: šedý pruh složky přes celý řádek** (přání uživatele
k témuž dni: „ve vygenerovaném PDF to je, ale při prohlížení v programu ne —
šedivé políčko budovy je protáhnuté a vizuálně odděluje objekty"). Pozadí
složky měla jen buňka s názvem, teď i `td.plan-bunka-slozka` ve sloupcích let
(světlý i tmavý režim). Najetí myší a výběr ho dál přebarví.

Test: `testy/test-plan-shody.js` (26 kontrol). Na v9.119 spadne (okno
neexistuje), na v9.120 tři kontroly přednosti zpráv. Do Novinek nejde (plán).

## Plán revizí: prohlídka slepých uliček (v9.118)

Po v9.117 si uživatel řekl o slíbenou prohlídku („co ty další blbé chyby
a funkcionality, co jsi mi slíbil, že se podíváš, jak to je v plánu
revizí?"). Sonda `testy/_beh/sonda-plan.js` (mimo git) prošla úpravy termínů
a lhůt jako technik a našla pět věcí:

1. **Změna měsíce u budoucího termínu smazala dopočítané termíny před ním.**
   Řada z lhůty se počítala od POSLEDNÍHO termínu vůbec — ruční „2029/květen"
   tak vymazal odhady 2027 a 2028. Teď se počítá od **poslední hotové revize**
   (bez ní od prvního známého termínu, + „Poslední revize" z okna objektu)
   a **každý pozdější známý termín ji přeladí** (kotvy v `planRadky()`).
   Zrušený rok kotvou není, rytmus řady drží.
2. **„🗑 Vymazat termín" u termínu z lhůty / ze zprávy neudělal nic** a neřekl
   proč (ruší jen ruční zápis). Nabízí se teď **jen u ručního termínu**;
   prázdný rok se dělá odškrtnutím všeho (v9.117).
3. **Šedé „5" a „4" ve lhůtách vypadaly jako nastavená lhůta** (viz v9.107).
   Náznak je teď **„nenastaveno"**, číslo jen v bublině.
4. **Hromadně nešla lhůta zrušit** — prázdné pole i 0 se ignorovaly. Teď
   prázdné = beze změny, **0 = zrušit**, okno to říká.
5. **Úpravy termínů a objektů nešly vzít ZPĚT** (jinde v programu jdou).
   Uložení termínu, vymazání termínu i uložení okna objektu nabídnou
   **ZPĚT i Ctrl+Z** — `planSnimek()` / `planNabidnoutZpet()` (snímek celého
   `STORE.plan`). **Novou úpravu v plánu dělat stejně.**

6. **(v9.119) Ruční termín přebil skutečnou revizi ze zprávy.** Technik si
   rok 2027 naplánoval ručně, pak revizi opravdu udělal a uložil v programu
   — buňka dál hlásila „naplánováno". Ruční rok teď převezme **hotové
   položky ze zpráv v archivu** (`stav hotovo` s `uidy`) téhož druhu.
   Našlo se, když se uživatel zeptal „předpokládám, že jsi vše našel" —
   **nebylo všechno**, prohlídka v9.118 šla po úpravách termínů, ne po
   souhře ručních termínů se zprávami.

Test: `testy/test-plan-audit.js` (19 kontrol). **Na v9.117 spadne 13 z 18.**
Do Novinek nejde (plán).

## Plán revizí: rok jde nastavit na „nic se tu nedělá" (v9.117)

Nahlásil uživatel 2026-10-12 (objekt U3 vedený jen v plánu, v roce 2030 se tam
plánovalo LPS, přestože hromosvod už hlídá zpráva z programu): „když kliknu
do okénka, abych to smazal, program vyžaduje, že tam musí být něco
zakliknuto, ale v tom roce tam nic nemá být." A dodal: „už mě to pěkně štve,
jak pořád narážím na takové hloupé chyby v plánu revizí."

**Dvě slepé uličky:** `planTerminUlozit()` s ničím zaškrtnutým vyhodila
„Zaškrtněte aspoň jednu revizi", a „🗑 Vymazat termín" jen zruší ruční zápis
— termín z lhůty objektu nebo ze zprávy (`odhad`) se pak objevil znovu.
Odstranit naplánovaný termín tedy nešlo vůbec.

- **Nic nezaškrtnuto + Uložit = prázdný ruční rok** (`terminy: [{rok,
  polozky: []}]`). V `planRadky()` potlačí naplánované i odhadnuté položky
  (a lhůta do něj nic nepřidá — `planZapisDoRoku` ruční rok nepřepisuje),
  **ale hotová revize ze zprávy v archivu zůstane** (`stav hotovo` s `uidy`)
  — ta se opravdu stala.
- „🗑 Vymazat termín" dál vrací buňku k odvozenému (bublina to teď říká),
  hláška po uložení prázdného roku na to upozorní.
- **Prázdný rok se nesmí vyrobit omylem:** „Dopočítat řadu" ho nezaplní
  a sloučení objektů ho do cíle nepřenese (tam by znamenal „nic").

Test: `testy/test-plan-prazdny-rok.js` (15 kontrol). **Na v9.116 spadne**
hned na hlášeném kroku (okno nejde uložit). Do Novinek nejde (plán).

**Testy:** Playwright se v různých prostředích hledá jinde
(`/opt/node-tools/…` × `/opt/node22/…`) — všechny testy ho berou přes
**`testy/pw.js`**. Nový test: `require('./pw')`, ne absolutní cesta.

## Plán revizí: pořadí se při úpravě NEMĚNÍ (v9.116)

Nahlásil uživatel 2026-10-09: „strašně mě plete, že když opravím například
termín revize u objektu ručně vloženého, tak se to pořadí změní." Objekty ve
složce se řadí podle nejbližšího termínu (`planSeraditPodleTerminu`), takže
změna termínu řádek odhodila jinam — přesně „nic se nesmí hýbat pod rukama"
(v9.64).

Teď je to jako v Excelu (seřazená tabulka se po úpravě sama nepřerovná)
a v Outlooku (přečtená pošta zůstane na místě, dokud složku neopustíte):

- **`__planZamek`** = pořadí z posledního vykreslení (`typ:id` → index,
  jen v paměti). `planSeraditUzly(seznam, zamek)` nejdřív seřadí podle
  termínu a pak uzly, které už byly vidět, vrátí do jejich dřívějšího
  pořadí — **jen mezi uzly téhož druhu**, takže složky zůstanou nad objekty.
  Nový objekt se zařadí podle termínu, ostatní se nepohnou.
- **Znovu se seřadí:** při otevření plánu (`otevritPlan`), při tisku
  (`planExport` — na papír jde vždy pořadí podle termínů) a tlačítkem
  **„↕ Seřadit znovu"**, které se ukáže, jen když se ukotvené pořadí od
  řazení podle termínů liší (`planSerazenoZnovu`).
- Hledání a filtr pořadí nemíchají.

Test: `testy/test-plan-poradi.js` (15 kontrol). **Na v9.115 spadne 5 z 15.**
Do Novinek nejde (plán).

### Lhůta u objektu nedala nic u ručně dopsaných revizí (v9.116)

Nahlásil uživatel 2026-10-09 se snímkem (objekt bez zprávy v archivu, EL
2021–2026 dopsané v plánu, lhůta EL 1 rok, „poslední revize září 2026"):
„nastavím si lhůtu na jeden rok a do plánu mi to nejde … u ručně dopsané
revize do plánu."

**Příčina:** `planRadky()` dopočítával řadu z `o.cyklus` **PŘED** tím, než do
řádku vložil ruční termíny (`o.terminy`). U objektu se zprávami v archivu to
nevadilo (poslední revize byla ze zprávy), u objektu vedeného jen v plánu
výpočet neviděl žádnou revizi a nedal nic. Ignoroval i „Poslední revizi"
z okna objektu (`o.posledni`), kterou okno přitom předvyplní z tabulky.

- Řada se teď počítá **AŽ PO ručních termínech** a za základ bere nejpozdější
  revizi daného druhu z řádku (bez zrušených) i `o.posledni[druh]`.
- **Ruční termín má dál přednost** — do roku s ručním termínem se nic
  nepřidává (`planZapisDoRoku` ruční rok nepřepisuje) a řada pokračuje od něj.

Test: `testy/test-plan-lhuta-rucni.js` (9 kontrol). **Na v9.115 spadne 4 z 9.**

## 🛑 POVINNÉ PŘED KAŽDÝM VYDÁNÍM: `test-typy-krizem.js` (v9.104)

Pokyn uživatele 2026-09-29 po chybě z v9.103: **„takové hrozné chyby se
nemohou dít!"** Tři vydání po sobě (v9.75, v9.81, v9.103) ukázala na obrazovce
něco z JINÉHO typu zprávy. Pokaždé stejná třída chyby a pokaždé ji testy
nechytily, protože zkoušely každý typ **jen jako čerstvě založený** — nikdy
otevřený z archivu, přes Navázat nebo kopií, a nikdy **po jiném typu**.

**`test-typy-krizem.js`** to zkouší plošně: každý typ (elektro dům, elektro
průmysl, LPS, stroje, spotřebiče) **po každém jiném typu, každou cestou**
(nová, z archivu, Navázat, ⧉ kopie) = **80 kombinací** + otevření v téže
stránce. U každé porovná, **co je vidět na každé záložce** (nadpisy karet
v pořadí, lišta, blok stroje na titulce), se vzorem — čerstvou zprávou téhož
typu v čisté stránce. Nic se nevyjmenovává ručně, takže to chytí i kartu,
na kterou nikdo nepomyslel.

- **Musí projít před KAŽDÝM commitem, který mění `index.html`** — ne jen při
  změně typů zpráv. Tyhle chyby vznikaly z nenápadných míst (obnova dat,
  ukládání), ne z kódu „o typech".
- **Na v9.102 hlásí 60 chyb** (blok stroje i pořadí karet), na v9.104 nulu.
  Ověřeno, že opravdu chytá to, co má.
- **Nová cesta, jak otevřít zprávu** (import, šablona, cokoli) = přidat ji do
  `cesty` v testu. **Nový typ zprávy** = přidat do `TYPY`.
- Každá zpráva v testu má **vlastní ev. číslo** — elektro a LPS jinak obě
  dostanou RE-26-0001 a uložení se zeptá na přepsání (to byla past, na kterou
  test napoprvé spadl — není to chyba programu, dialog je záměr).

**Co test při prvním spuštění našel navíc:** na elektro záložce „A. Popis
instalace" se po otevření zprávy jiného typu **přeházelo pořadí karet** —
karty `scard-rozsah-popis` / `scard-ochrana-char` / `scard-dokumentace` se
vracely na KONEC tabu, ne na své místo. Opraveno kotvami (`kotva-<id>`,
skrytý `<span>` na původním místě karty, vznikne při prvním stěhování).

### Regrese se čte podle ❌, NE podle návratového kódu

Při zavádění křížového testu vyšlo najevo, že **`test-symboly.js` selhával
už od v9.99** (čekal starou sadu znaků a žádný proužek pod elektro tabulkou —
obojí se ve v9.99 záměrně změnilo). Nikdo si toho nevšiml, protože **polovina
starších testů při ❌ končí návratovým kódem 0** a smyčka, která regresi
spouštěla, hlídala jen ten kód. Program byl v pořádku, test byl zastaralý —
ale regrese tvrdila „vše prošlo" a nebyla to pravda.

- **Regrese se spouští `testy/regrese.sh`**: hlásí každé ❌,
  „SELHALO", pád i test bez jediného ✅, ať skončí s jakýmkoli kódem, a na
  konci `CELKEM ŠPATNĚ: N`. **Vydává se jen při N = 0.**
- Nové testy končí `process.exit(res.some(r => r.startsWith('❌')) ? 1 : 0)`.
- **Když se záměrně změní chování, najdi a oprav i testy, které staré chování
  hlídaly** — ve stejném commitu. Zastaralý test, který se tiše ignoruje, je
  horší než žádný.

**Záchranná síť** (jako u protokolu spotřebičů ve v9.82): `switchTab()` při
každém přepnutí záložky vrátí blok stroje do jeho tabu, když otevřená zpráva
není o strojích. Chyba by se tak sama spravila jedním klepnutím, kdyby se
blok na titulku dostal jakoukoli budoucí cestou.

## 🛑 Táž zpráva ve dvou oknech — starší formulář přepsal novější (v9.114)

Nahlásil uživatel 2026-10-07 (paketovací lis, potřetí): ve zprávě je termín
příští kontroly **05.10.2028 vidět**, plán přesto svítí „⚠ CHYBÍ TERMÍN".
Domněnka uživatele („u stroje se to bere z jiného okénka") **neplatila** —
pole je `f_pristi` u všech typů a čerstvá zpráva o stroji prochází.

**Skutečná příčina (zopakováno testem):** zpráva byla otevřená ve formuláři
**ve dvou oknech** (Chrome + stažená aplikace). V okně A se doplnil termín
a uložil. Okno B si od v9.108 načte nový ARCHIV, ale **formulář drží
starou verzi** — a první náhled PDF (`generujPDFAsk()` volá
`saveToArchiv()`) nebo Ctrl+S ji **uložil znovu bez termínu**. V okně A pak
formulář termín dál ukazuje (je jen v paměti), archiv i plán ho nemají.
v9.108 tohle vědomě nechala („vyhraje poslední uložení") — jenže tady
okno B nic neupravovalo, jen tisklo.

Oprava:

- **`window.__openZpravaVerze`** = `timestamp` uložené verze, ze které
  formulář vychází. Nastavuje se v `otevritZpravu()`, po každém
  `saveToArchiv()`, nová zpráva má `undefined` (žádná kontrola —
  totéž obnova konceptu, Navázat, ⧉ kopie, které dostávají nové uid).
- **Při změně dat z jiného okna** (`storeZJinehoOkna` →
  `otevrenaZpravaZJinehoOkna`): je-li otevřená zpráva v archivu novější
  a formulář **neupravený**, **načte se znovu** (`formNacistZArchivu` —
  zůstane záložka, místo na stránce i „jen pro čtení") + hláška. Je-li
  **rozepsaný**, nic se nezahodí, jen hláška „Než ji tady uložíte, zeptám
  se, kterou verzi ponechat".
- **Pojistka přímo v `saveToArchiv()`** (kdyby ohlášení propadlo):
  starší verze + neupravený formulář = **nic se nepřepíše**, formulář se
  načte znovu. Rozepsaný = dotaz **OK = přepsat / Zrušit = ponechat verzi
  z druhého okna** (formulář ji pak ukáže).
- **Data, která už se takhle ztratila, se nevrátí** — uživatel musí termín
  doplnit znovu (po načtení v9.114 se formulář ukáže tak, jak je v archivu).

Test: `test-dve-okna-zprava.js` (14 kontrol — znovunačtení na téže záložce,
náhled PDF nic nesmaže, plán nehlásí chybějící termín, pojistka v uložení,
rozepsané změny se nezahodí a program upozorní, dotaz s oběma volbami,
jedno okno se na nic neptá, dokončená zůstane jen pro čtení).
**Na v9.113 se chyba zopakuje** (`dbg-okna-formular.js`). Do Novinek nejde.

## 🛑 Automatická záloha vynechávala změny (v9.113)

Nahlásil uživatel 2026-10-06: „když nahraju soubor od kolegy, tak se program
do zálohy neuloží, a když jsem si tu zprávu upravil a přiřadil v plánu
revizí a dal uložit, tak se mi po restartu prohlížeče v poslední záloze
nezobrazuje — obrovská chyba."

**Dvě příčiny, obě ověřené testem na v9.112:**

1. **10min „throttle" změny ZAHAZOVAL.** `autoZaloha(false)` při uložení
   zprávy i plánu skončila, když od poslední zálohy neuplynulo deset minut —
   a nic se nenaplánovalo na později. Další záloha přišla až při startu
   **v nový den**. Záloha při startu dne + práce během deseti minut = nic.
2. **Načtení zpráv od kolegy (`zpravyImportDavka`) zálohu nespouštělo vůbec.**

**Oprava — záloha se veze na `saveStore()`, ne na jednotlivé akce:**

- **Každý `saveStore()` naplánuje zálohu za 4 s** (`autoZalohaNaplanovat`,
  odklad slučuje série změn). Tím se pokryje import, plán, odběratelé,
  nastavení — cokoli, co data mění, i budoucí funkce. **Nemusí se hlídat
  na deseti místech** (stejný princip jako `renderArchiv()` u postranního
  archivu).
- **Během deseti minut se PŘEPISUJE TENTÝŽ soubor** (`STORE.auto_zaloha_soubor`
  + `auto_zaloha_soubor_od`, okno se počítá od VZNIKU souboru, ne od
  posledního zápisu). Nový soubor až po deseti minutách → složka se
  nezaplaví, historie je dál jeden soubor na deset minut práce, a ten
  poslední drží **vždy nejnovější stav**. `force` (start dne, výběr složky,
  ruční export) dělá nový soubor hned.
- **Vlastní zápis údajů o záloze nesmí plánovat další** — `autoZaloha()` volá
  `saveStore()` pod příznakem `window.__autoZalohaVlastni`. Změna dat
  BĚHEM zápisu (`__autoZalohaBezi`) se nezahodí: `__autoZalohaZnovu` →
  po dopsání se naplánuje další.
- **Odchod z okna** (`visibilitychange` hidden, `pagehide`) čekající zálohu
  dopíše hned.
- **Bez povolení přístupu ke složce program upozorní** (`autoZalohaNepovoleno`,
  jednou za běh, jen při stavu `prompt`): Chrome po restartu chce přístup
  potvrdit znovu a bez kliknutí se zeptat nesmí — dřív to tiše selhalo.
  Hláška má tlačítko „Povolit" (klik = smí se zeptat).
- Nové klíče `auto_zaloha_soubor*` jsou v `STORE_KEYS` a `STORE_VYCHOZI`,
  **do zálohy nejdou** (patří zařízení, jako `auto_zaloha_at`).
- Text v Nastavení i karta v Novinkách (datum nezměněno) opraveny.

Test: `test-autozaloha.js` (9 kontrol, složka napodobená v paměti — start
dne, import od kolegy, úprava do 10 minut, plán, jeden soubor v okně, žádné
zálohování dokola, nový soubor po 10 minutách, upozornění bez povolení).
**Na v9.112 spadne 4 z 8.** Do Novinek nejde (oprava chyby).

## Karta stroje k zápisu v terénu (v9.111)

Pokyn uživatele 2026-10-06 (snímek karty stroje v tabu 2. Stroj): „jak máme
u strojů měřicí list do terénu, tak bych potřeboval i tisknutelný list pro
zapsání stroje. Tisk každého stroje na jeden list papíru, na šířku."

Ve stejném dialogu **📋 Měřicí list do terénu** (u strojů) přibyla volba
**„karta stroje k zápisu údajů"** a pole **„prázdných karet navíc"** (na
stroje, které se najdou až na místě).

- **Rozvržení karty je na JEDNOM místě — `STROJ_KARTA`** (řádky po 3 / 2
  polích). Staví z něj `addStroj()` formulář i `terenKartaHtml()` tištěnou
  kartu, takže **přidané pole se objeví na obou**. Test hlídá, že formulář
  vychází HTML znak po znaku stejně jako ve v9.110 a že karta má všechna
  pole ze `STROJ_POLE_MAPA`.
- **Vyplněné se předtiskne, zbytek je prázdné okénko.** Nápovědy
  (`placeholder`) se netisknou — na papíře by vypadaly jako hodnota.
- **Každá karta = vlastní list `a4-landscape`** (`.teren-karta`), měření
  a kontroly toho stroje začnou na novém listu na výšku hned za ní.
  `renderPagesToPDF` orientaci bere po stranách, takže to jde v jednom PDF.
- Volba karty se pamatuje v `STORE.teren.karta` (výchozí **vypnuto** — list
  bez ní vypadá přesně jako dřív), počet prázdných karet ne.
- Popisky na papíře **bez VELKÝCH PÍSMEN** — `text-transform` dělal
  z „kW" „KW".
- **Karta jde i do `.xlsx` (v9.112)** — uživatel uviděl v náhledu „Do Excelu"
  („já tady ale do excelu vidím") a sešit kartu neměl, takže neodpovídal
  tomu, co je vidět. `terenExcelKarta()` dá na list stroje blok „Karta
  stroje — údaj | Hodnota" (táž pole ze `STROJ_KARTA`) PŘED měření; každá
  prázdná karta navíc má vlastní list „Prázdná karta N". Bez volby karty
  se sešit nemění (test).
- Info v liště náhledu je nově česky skloňované („2 stroje · 2 strany").

Test: `test-karta-stroje.js` (19 kontrol, sešit se otevírá přes openpyxl).
**Port 8920** = předchozí vydání pro porovnání formuláře; **NE 8905–8907**,
ty si za běhu berou `test-zip-kodu.js` a `test-sri.js` (obsazení jim
shodilo regresi). Servery spouští `testy/servery.sh`.

## Plán revizí: „🗑 Zapomenout natrvalo" u skrytých bez zprávy (v9.110)

Dotaz uživatele 2026-10-05 nad oknem skrytých: co znamená „v archivu už žádná
zpráva není" (smazaná zpráva, přepsané místo / název stroje → jiný klíč,
ručně přidaný objekt). Na „udělej to" přibylo tlačítko **🗑 Zapomenout
natrvalo (N)** v okně skrytých (`planSkryteZapomenout`).

- **Jen objekty BEZ zprávy v archivu** (`data-sirotek` na zaškrtávátku,
  při akci se archiv kontroluje znovu). Objekt se zprávami zapomenout nejde —
  zmizel by ze skrytých a plán by ho z archivu hned odvodil zpátky.
  Smíšený výběr: zapomenou se jen sirotci, dotaz to řekne.
- Dotaz jmenuje objekty a varuje, že se zapomene i vyplněná složka /
  technik / lhůty (`skryteInfo.objekt`). **ZPĚT** (i Ctrl+Z) vrátí `skryte`
  i `skryteInfo`.
- `planSkryteZapsat()` nově ukládá i **`nazev` a `popis`** — klíč je
  normalizovaný (malá písmena), takže skrytý objekt bez zprávy by se
  v seznamu jinak ukázal jako „sklad b".

Test: `test-plan-zapomenout.js` (11 kontrol). Do Novinek nejde (plán).

## Plán revizí: skryté objekty jde prohlédnout a vrátit jednotlivě (v9.109)

Pokyn uživatele 2026-10-05: „když mám nějaké objekty skryté, tak když za
měsíc zapomenu, co jsem skryl, tak nemám možnost nahlédnout, co je skryté,
jen je můžu vrátit zpět, což nechci, a ještě všechny najednou."

Tlačítko **🚫 Skryté (N)** teď otevře okno se seznamem (jako „Obnovit
odstraněné položky" v Outlooku / „Zobrazit skryté listy" v Excelu):
název, umístění, počet zpráv v archivu, poslední revize a druh, **kdy a proč
se skryl** („skryto 5. 10. 2026" / „sloučeno do „Sklad B""). Zaškrtnout
jednotlivě nebo „Označit vše" → **↩ Vrátit do plánu (N)**. Okno zůstane
otevřené se zbytkem; vrácení jde vzít **ZPĚT** (i Ctrl+Z).

- **`P.skryteInfo[klic]`** (uvnitř `STORE.plan`, takže žádný nový klíč STORE)
  = `{kdy, duvod: 'odebrano'|'slouceno', do, objekt}`. Zapisuje se
  v `planVybraneSmazat()` i `planVybraneSloucit()` přes `planSkryteZapsat()`.
- **Opravená ztráta dat:** skrytí do v9.108 **mazalo vlastní záznam objektu**
  (složka, technik, lhůty, ruční termíny) a nechalo jen klíč — vrácený objekt
  spadl holý do „Nezařazených". Teď se záznam uschová v `skryteInfo.objekt`
  a při vrácení obnoví (jen když mezitím nevznikl jiný se stejným klíčem).
- **Skrytí ze starších verzí** info nemají — seznam je ukáže podle archivu
  (`planSkrytyPopis`); složku po nich vrátit nejde, byla smazaná dřív.
- Hláška „Z plánu odebráno 2 objektů" → správně skloňovaná.
- Do Novinek nejde — plán je jen pro uživatele a kolegu.

Test: `test-plan-skryte.js` (18 kontrol — seznam místo vrácení všeho,
řazení, umístění a zprávy u stroje, „sloučeno do", datum skrytí, staré
skrytí bez info, vypnuté tlačítko bez výběru, vrácení jen vybraného, okno
zůstane se zbytkem, složka/technik/lhůta zpátky, ZPĚT, označit vše).

## 🛑 Program ve DVOU oknech si přepisoval data (v9.108)

Nahlásil uživatel 2026-10-05 snímkem zprávy o paketovacím lisu: „zpráva ale
datum vyplněný měla" — a plán přesto hlásil „chybí termín". Uživatel používá
program **v Chromu i jako staženou aplikaci** (viz v9.102).

**Každé okno drží CELÁ data v paměti** (`STORE`, `archiv`, `odberatele`)
a **`saveStore()` zapisuje všechno naráz**. Okno otevřené od rána tak při
uložení čehokoli (tady lhůty v plánu) **přepsalo novější archiv z druhého
okna**. Ověřeno pokusem: termín uložený v okně B **po uložení plánu v okně A
z dat zmizel** a po restartu nebyl. Plán v okně A navíc termín neviděl vůbec,
protože měl archiv z doby, kdy se otevřel.

Oprava — okna se sladí, nic se nezakazuje:

- **`saveStore()` po zápisu do IDB ohlásí ostatním oknům změnu**
  (`BroadcastChannel('revize-el-store')`, ve zprávě `__oknoId`, aby se okno
  nenačítalo samo po sobě). Bez BroadcastChannel (starší Safari) poslouží
  událost `storage` na `revize_el_store`.
- **Ostatní okna si data načtou znovu** (`storeZJinehoOkna()` → `loadStore()`,
  přepojí `archiv` a `odberatele`, překreslí archiv, odběratele a otevřený
  plán). Jejich příští uložení už nemá čím novější změny přepsat.
- **Rozepsaná zpráva se nedotkne** — žije ve formuláři (DOM), ne ve `STORE`;
  zůstane i příznak neuloženo.
- Během **hromadného tisku** se nenačítá (půjčuje si zprávy z archivu), odloží
  se to až po něm.
- **Nový globál, který drží data ze STORE** (jako `archiv`), se musí přepojit
  i ve `storeZJinehoOkna()` — jinak by okno dál pracovalo se starou kopií.

Zbývající riziko: dvě okna uloží **v téže desetině sekundy** — prakticky
nenastane. Totéž ZPRÁVA otevřená a upravovaná ve dvou oknech naráz = vyhraje
poslední uložení (jako v každém programu).

Test: `test-dve-okna.js` (11 kontrol — termín z okna B se dostane do okna A
i do jeho otevřeného plánu, uložení v okně A ho po restartu nepřepíše, nová
zpráva a odběratel z různých oken přežijí oba, rozepsaná zpráva zůstane
nedotčená a neuložená, okno se po vlastním uložení nenačítá znovu).
**Na v9.107 spadne 5 z 11.** Do Novinek nejde — oprava chyby.

## Plán revizí: „⚠ CHYBÍ TERMÍN" nezhasl po doplnění termínu v plánu (v9.107)

Nahlásil uživatel 2026-10-05 se snímkem okna objektu (paketovací lis, zpráva
o stroji bez termínu příští kontroly): „svítilo mi, že chybí termín, a když
ho doplním a uložím, tak to svítí pořád."

**Plán sám radil dvě cesty, jak termín doplnit** — lhůtou u objektu (⏱) a
klepnutím do buňky roku — a **ani jedna varování nezhasla**. `bezTerminu`
se počítalo jen ze zprávy (`D.pristi`), takže po zadání lhůty 2 roky se řada
2028, 2030… dopočítala, ale štítek i `?` v buňce svítily dál.

- **`bezTerminu` se na konci `planRadky()` profiltruje**: zpráva bez termínu
  se nehlásí, když objekt má pro TENTÝŽ druh **lhůtu** (`o.cyklus[druh]`),
  nebo **ruční termín** téhož druhu v pozdějším roce (zrušený `zruseno`
  se nepočítá). Příznak `chybiTermin` v letech se přepočítá podle zbytku.
- **Nerozporuje to rozhodnutí z 2026-08-20** („plán si termín nedomýšlí,
  odhad z textu lhůty ve zprávě se nepoužívá") — lhůtu i ruční termín zadal
  technik sám, není to odhad programu.
- Texty štítku, souhrnného varování, legendy a úvodní nápovědy plánu nově
  radí i lhůtu u objektu.
- **Šedé 5 a 4 u EL/LPS v okně objektu byly jen nápověda (`placeholder`),
  ne nastavená lhůta** — od v9.118 je tam „nenastaveno", aby nemátly. U T nápověda
  není. Uživatel hlásil i „nedoplnilo 2 roky do lhůty" — **vyřešeno ve
  v9.122**: lhůta se bere z data a termínu příští revize ve zprávě (ne
  z textu doporučené lhůty), viz oddíl v9.122.

Test: `test-plan-chybi-termin.js` (13 kontrol — lhůta zhasne varování i `?`
a dopočítá řadu, ruční termín zhasne, zrušený termín ne, lhůta jiného druhu
ne, objekt bez doplnění svítí dál, souhrnné varování a filtr „chybí termín"
počítají jen opravdu chybějící, smazaná lhůta varování vrátí).
**Na v9.106 spadne 6 z 13.** Do Novinek nejde — oprava chyby a plán Novinky
nemá.

## Schéma zapojení rozváděčů i v „Tisku měření samostatně" (v9.106)

Pokyn uživatele 2026-10-01: „když si dám v programu tisk měření samostatně,
tak tam není to přehledové schéma zapojení rozváděčů."

`tiskMereni()` skládá vlastní tiskové okno (`window.open` + `document.write`,
stránkuje prohlížeč) a schéma do něj nikdy nedávalo. Teď se za hlavičku
vloží **`stromProPdf(D)`** — **tatáž funkce jako ve zprávě**, takže se obě
podoby nemůžou rozejít. Bez provázaných rozváděčů vrátí prázdno a tisk
vypadá přesně jako dřív.

- Řádky schématu mají v tiskovém okně `break-inside:avoid` — rámeček
  rozváděče se nerozdělí přes stránku. Čáry přes zlom stránky navazují samy,
  protože každý řádek nese průběžné čáry (v9.97/v9.105).
- Test: `test-tisk-mereni-strom.js` (8 kontrol — schéma je v okně tisku, všech
  7 rozváděčů, čáry, stojí před tabulkami, tabulky zůstaly, bez vazeb se
  netiskne). **Na v9.105 spadne 4 z 8.**
- **Past v testu:** snímek celého okna tisku (`fullPage`) schéma neukázal,
  přestože v DOM bylo vidět (`offsetHeight` 375) — kontrolovat přes DOM,
  vizuálně přes `emulateMedia({ media: 'print' })`.

## Schéma „Zapojení rozváděčů" vyšší než list zaseklo stránkování (v9.105)

Našlo se při zkušebním převodu cizí zprávy (viz oddíl níž): **32 provázaných
rozváděčů** dalo schéma na začátku kapitoly Naměřené hodnoty vysoké ~2,5 listu
na šířku. Dvě chyby naráz:

1. **Schéma nešlo rozdělit** — byl to jeden blok `.pdf-strom`, stránkovač
   uměl přesouvat jen celé rozváděče (`[data-rozv]`) a řádky jejich tabulky.
2. **Stránkovač se na nedělitelné straně ZASEKL** — `splitLandscapePage()`
   vrátila `null`, smyčka nastavila `didSplit = true`, začala znovu od první
   strany a točila se na ní až do pojistky 200. **Na další strany už nedošlo**,
   takže 31 rozváděčů skončilo na jedné straně vysoké 29 000 px.

Oprava:

- **`stromProPdf()` obalí každý řádek schématu** (`.pdf-strom-radek`,
  `data-cesta` = předci) a kreslí ho `stromKresba` s `o.od`/`o.do` — geometrie
  z celého stromu jako u samostatného schématu (v9.97), takže **čáry na dalším
  listu navazují**. Text PDF se tím nemění (`porovnani2.js` znak po znaku).
- **Nový krok 0 v `splitLandscapePage()`**: když je schéma samo vyšší než
  list, všechno za ním jde na další list a schéma se dělí po řádcích; nad
  pokračováním je „Zapojení rozváděčů — pokračování (RH › RS1)". **Když se
  schéma vejde, obsah se vrátí zpátky** a dělí se postaru — malé schéma
  vypadá přesně jako dřív (test to hlídá).
- **Strana, kterou rozdělit nejde, dostane `__nedelitelna` a skenování ji
  přeskočí.** Jedna vadná strana už nikdy nezablokuje ostatní.

Test: `test-strom-velky.js` (12 kontrol, 40 vymyšlených rozváděčů — nic
nepřetéká, každý rozváděč ve schématu právě jednou a ve správném pořadí přes
listy, cesta předků, navazující čáry, všech 40 tabulek, malý strom beze
změny). **Na v9.104 spadne 6 z 12** (list vysoký 7 698 px).

## Převod cizí revizní zprávy (PDF) do programu — ZKUŠEBNĚ, bez kódu (2026-09-30)

Dotaz uživatele: „chci nějakou automatizaci nebo agenta, kterému dám pdf
s revizní zprávou v cizím vzoru a agent ji přepíše do vzoru v našem programu."
**V programu se zatím NIC nestaví** — ověřilo se to ručně na dvou skenech
(data zákazníků zůstala jen ve scratchpadu, do repa nepatří):

- **Úhledná zpráva, 13 stran** (tabulka měření, 47 řádků) — převedeno celé,
  program to načetl přes `zpracovatZpravuData()` bez úprav.
- **Psací stroj, 32 stran** (průběžný text, 32 rozváděčů, 638 obvodů,
  soupisy místností) — pět pomocníků po šesti stranách, ~4 minuty, pak
  spojení. Namátkou sedí znak po znaku.

Co z toho plyne pro případného agenta:

1. **Výstup = soubor ve formátu `getData()`** a načtení přes 📂 Načíst.
   „Jiný řádek" má klíče `popis` / `hodnota`, ne `n`.
2. **Dlouhou zprávu číst po úsecích**; při spojení (a) rozváděč přes hranici
   úseku se nesmí rozpadnout na dva, (b) jména téhož rozváděče psaná různě
   („RS 14 R 2.1" × „RS R 2.1") se sjednotí — ale **shoda po sjednocení
   se jen nahlásí**, nic se neslučuje potichu.
3. **Seznam „k ověření" je hlavní výstup**, ne doplněk (u 32 stran 103
   položek — převážně chyby v cizí zprávě, zbytek odhady agenta, např. ke
   kterému rozváděči patří soupis místností).
4. **Rozhodnutí uživatele 2026-09-30: „Nám v programu nic nechybí a když je
   nesoulad jako TN-C, tak to je chyba cizího revizáka, správně to máme my
   … jedeme podle norem, takže vždycky my."** Když cizí zpráva uvádí něco,
   co program nenabízí (síť, norma), **platí program** — agent to jen
   nahlásí, program se kvůli cizí zprávě NEMĚNÍ a nic se nenavrhuje doplnit.
5. Převzatá zpráva nese cizí číslo a cizího technika — patří k tomu body 4–7
   odsouhlaseného návrhu „Převzaté zprávy od kolegů" (štítek 📥, dokončená).

## Blok „Předmět revize – stroj" na titulce ELEKTRO zprávy (v9.103)

Nahlásil uživatel 2026-09-29 se snímkem titulky elektro zprávy: „objeví se
tam předmět revize – stroj. To je katastrofální chyba s dopadem na naše
uživatele."

**Chyba byla od zavedení strojů (v9.30)** — ověřeno spuštěním starých verzí
(v9.42, v9.57, v9.72, v9.87 i v9.102 ji mají). Stačilo **otevřít jakoukoli
elektro nebo LPS zprávu z archivu** (i přes koncept, Navázat, ⧉ kopii):

1. `getData()` ukládal `stroje: collectStrojeData()` **u každé zprávy**, takže
   i elektro zpráva nesla v datech prázdné `stroje`,
2. `nacistData()` ho proto obnovila (`restoreStrojeData`),
3. `restoreStrojeData` → `addStroj` → `strojeAktualizovatRozsah()`, která
   blok **bez ohledu na typ** přestěhovala na titulní stranu
   (`#stroje-titulka-host`).

**Do PDF ani do Plánu revizí se nic nedostalo** — obojí čte `D.stroje` jen
u `D.typ === 'stroje'` (ověřeno v kódu i `porovnani2.js`). Šlo o to, co
technik viděl a do čeho mohl psát. Navíc se **stroj z předchozí zprávy
o stroji ukládal skrytě do dat další elektro zprávy** (nová elektro po
stroji) — netiskl se, ale v datech byl.

Opraveno na třech místech, schválně víc než jedním:

- **`strojeAktualizovatRozsah()`** pošle blok na titulku jen u
  `aktTyp === 'stroje'`, jinak do `tab-stroje-objekt`.
- **`getData()`** ukládá `stroje` jen u zprávy o strojích (jinak `undefined`,
  klíč v JSON vůbec není).
- **`nacistData()`** obnovuje `stroje` jen u zprávy o strojích — **starší
  elektro a LPS zprávy v archivu prázdné `stroje` v datech mají** a měnit je
  za zády uživatele se nesmí (past z v9.39), takže se jen ignorují.

**Poučení (potřetí, po v9.75 a v9.81):** cokoli, co stěhuje prvek podle typu
zprávy, **musí ten typ kontrolovat samo** — nestačí, že ho kontroluje
`novaZprava()`. Do funkce se dá dostat i jinou cestou (tady obnovou dat).

Test: `test-stroj-na-elektro.js` (14 kontrol — nová elektro, elektro z archivu,
stará zpráva s `stroje` v datech, stroj z předchozí zprávy se neuloží do
elektro, Navázat, ⧉ kopie, LPS, a že u strojů blok na titulce dál je, s názvem,
v PDF, a u souboru strojů v tabu). **Na v9.102 spadne 6 z 14.**

## Zaškrtávátka v archivu chyběla v zobrazení Mobil (v9.102)

Nahlásil uživatel 2026-09-24 (fotka notebooku, Chrome i stažená aplikace):
„není v levé části archivu čtverečky pro hromadný výběr."

**Příčina:** CSS z doby před hromadným výběrem schovávalo v zobrazení
**📱 Mobil** (`html.view-mobile`) a na oknech do 640 px **první sloupec**
archivu (`th:first-child, td:first-child`), aby se ušetřilo místo za pořadové
číslo. Od v9.83 je ale prvním sloupcem **zaškrtávátko** — takže mizelo právě
ono. Číslo zůstalo a výběr nešel.

- **Pořadové číslo nese třídu `archiv-poradi`** a schovává se podle ní — v
  archivu (hlavička, řádek, `↳` vnořené revize) i v tabulce odběratelů, která
  sdílí třídu `archiv-table`.
- **Poučení: nikdy neschovávat sloupec podle pozice** (`:first-child`,
  `nth-child`) — přidaný sloupec to potichu rozbije. Stejná past jako
  `tr.children[2]` v testu z v9.83.

Test: `test-archiv-mobil.js` (9 kontrol — PC, zobrazení Mobil, úzké okno,
počet sloupců hlavičky proti řádku, odběratelé). **Na v9.101 spadne 3 z 9.**

## 📰 Karty v Novinkách musí sedět s tím, jak program funguje TEĎ

**Stálé pravidlo (pokyn uživatele 2026-09-24):** kdykoli se mění chování
funkce, **najdi kartu v Novinkách, která ji popisuje** (lupa nebo
`grep` v `#screen-novinky`), a když by po změně lhala, **oprav její text ve
stejném commitu** a v odpovědi to řekni. Karty se píšou, když funkce vzniká,
a nikdo je pak nepřepisuje — s chytrou lupou (v9.100) by technik nacházel
nepravdy.

- **Datum karty se při opravě NEMĚNÍ** — nejde o novou funkci, pulsování 📰
  se nesmí rozsvítit. (Totéž rozhodnutí jako u karty k archivu ve v9.71.)
- Tohle **není** dotaz na novou kartu — na ty se neptat (pravidlo nahoře).
- Karty `ai-feature` jsou schované; uživatel je opravovat nechce, dokud AI
  zůstává vypnutá (v nich je třeba „D. Měření" místo „E. Měření").

**Revize 2026-09-24 (v9.101)** — prošlo se všech 50 karet, opraveny čtyři:
razítko a podpis (nastavují se v panelu u náhledu, program se už neptá),
vlastní číslování obvodů (platí pro jeden rozváděč a ukládá se ve zprávě,
ne napořád v záloze), stroje („kontrola", záložka „2. Stroj a popis",
přepínač „Rozsah kontroly"), důvod mimořádné revize (tab „A. Popis
instalace"). Ostatní karty sedí — některé nejsou úplné, ale nelžou.
Hlídá to `test-novinky-pravda.js` (8 kontrol — i to, že tab a přepínač,
na které karty odkazují, v programu opravdu existují).

## Spotřebiče — lhůty podle ČSN 33 1600 ed.2/Z2, tabulka 1, s vysvětlením (2026-11-05)

Zadání uživatele: dosud jen 6/12/24 měsíců ze vzoru kolegy; tab. 1 ve znění Z2
má u revizí i 48 a 96 měsíců a u zkoušek 3 měsíce. **Data se nemění** — uložené
protokoly (i `lhuta` 6/12/24, bez `druh`) se otevřou a vytisknou bajtově stejně.

- **`SPOTR_TAB1_Z2`** — jediná konstanta s čísly tab. 1 (zkouška / revize ×
  držené v ruce / ostatní, skupiny B–E, A „před vydáním, pak podle skupiny
  užívání"). Text normy se neopisuje; vysvětlení vlastními slovy s číslem poznámky.
- **`SPOTR_LHUTY` = 3, 6, 12, 24, 48, 96** (výchozí 24), `SPOTR_LHUTY_POPIS` = kdy
  která platí. Nadpis karty, PDF i text „1x N měsíců" beze změny.
- **Karta `#sp-lhuta-karta`** nad protokolem (mimo list → do PDF nejde):
  volba **„Spotřebiče na protokolu"** `f_sp_druh` (`ruka` / `ostatni` /
  `smisene`, výchozí nevyplněno; do dat `S.druh` jen po výběru a jen u zprávy
  o spotřebičích), popisek zvolené lhůty, **návrh** `spotrLhutaNavrh(S)` =
  nejkratší lhůta revize ze všech řádků podle skupiny, třídy a druhu:
  PP = držené v ruce a třída I (pozn. 6, 7), OP se nezapočítává (pozn. 7),
  skupina A se nezapočítává (lhůta podle skupiny u nájemce), řádek bez skupiny
  nebo třídy se přeskočí a spočítá („2 spotřebiče bez skupiny – lhůtu nelze
  navrhnout"), bez druhu = sloupec „držené v ruce" s poznámkou, smíšené =
  přísnější sloupec. **„Použít návrh"** jen na klepnutí (lhůta + přepočet
  příští revize přes `spotrLhutaZmena`). Delší než návrh = oranžové upozornění
  s důvodem, kratší = šedá informace (pozn. 4, 11), rovná = nic.
- **„ⓘ Kdy jaká lhůta?"** → `#modal-sp-lhuty` (`spotrLhutyOtevrit`): tab. 1 se
  zvýrazněným řádkem a sloupcem aktuálního návrhu, revize × zkouška
  (ČSN EN 50699, § 6 vyhl. 50/1978 Sb., Z2 příloha E.2), skupiny A–E, držené
  v ruce × ostatní (čl. 3.2.2, 3.2.4, 3.2.5, Z2 pozn. 1 k 3.2.3), zvláštní
  případy (pozn. 1–11), proč je lhůta jedna pro celý protokol. Tlačítko má
  `ro-ok` (jen čte).
- **Karta v Novinkách** „🔌 Spotřebiče – lhůty podle ČSN 33 1600 Z2"
  (5. 11. 2026) — o ni si řekl uživatel v zadání.

Test: `testy/test-spotrebice-lhuty.js` (31 kontrol — návrh pro všechny
kombinace ze zadání, upozornění, Použít návrh, PDF bez karty, překryv i na
360 px, starý protokol bajtově proti předchozí verzi, Novinky). V `test-mobil.js`
stav „dialog modal-sp-lhuty". **Upraveno:** `test-rozvadec.js` (karta CAD
v Novinkách už není nahoře — kontroluje se, že nad ní není nic staršího),
`test-spotrebice.js` (nabídka 3–96 měsíců), `test-novinky.js` (karta
„Revize elektrických spotřebičů" se hledá celým názvem).

## Protokol jen pro JEDEN spotřebič (v9.78)

Nápad uživatele 2026-09-18 podle **ILLKO Studia** (poslal snímek jejich
protokolu): „technik vyplňuje ten seznam spotřebičů, ten se tiskne
a podepisuje, a elektronickou formou je tento protokol… není tam nic navíc
z doplněných hodnot oproti té seznamové verzi, tak mě napadlo, že bychom
mohli přidat tlačítko, které by z toho seznamu vygenerovalo pdf jen pro ten
jeden spotřebič z toho řádku."

**Ověřeno kolonku po kolonce a měl pravdu** — všechny naměřené hodnoty už
v řádku jsou. Tlačítko **📄** u řádku (vedle ⧉ a ✕) vykreslí protokol
**na výšku** do téhož náhledu (`#screen-spotrebice-pdf`); lišta, tisk
i ukládání jsou společné, liší se jen `__spotrRezim` (`'seznam'` /
`'jeden'`) a z něj odvozený název souboru.

### Sedm proudů ILLKA = naše dvojice metoda + I [mA]

`SPOTR_PROUDY` mapuje kód metody na řádek protokolu (V→IdirEq, VR→IdifEq,
D→IdirTouch, DR→IdifTouch, U→IaltEq). **Hodnota se vytiskne JEN na řádek
odpovídající zvolené metodě**, ostatní zůstanou prázdné — přesně jako ve
vzoru. Nic se tím neztrácí a nemusel se přidávat ani jeden sloupec.

### Výsledek se bere z POSLEDNÍHO sloupce

Rozhodnutí uživatele 2026-09-18: „výsledek prohlídky kladně nebo záporně si
vezme z našeho posledního sloupce vyhovuje/nevyhovuje ve zjištěných
závadách." `spotrVyhovuje(r)`:

1. **Výslovné `N` v „Celkovém hodnocení" přebíjí všechno.** Vytisknout
   „vyhovuje" u spotřebiče, který technik označil jako nevyhovující, je to
   nejhorší, co se tu může stát — proto tahle pojistka navíc.
2. jinak se kouká na text posledního sloupce: **prázdný = bez závad**,
   „Vyhovuje" = vyhovuje, **jakýkoli jiný text = NEVYHOVUJE** (technik tam
   popsal závadu).

Test hlídá všechny tři větve včetně kombinace „závady = Vyhovuje,
hodnocení = N".

### Co se dopočítá a co zůstalo prázdné

- **„Připojení"** se skládá ze `sestava` + `un` (`SPOTR_PRIPOJENI`) —
  „Pevně připojeným přívodem, 230 V".
- **„Umístění"** se bere z místa protokolu (`f_misto`) — protokol pokrývá
  jedno místo, takže platí pro každý spotřebič v něm.
- Technik (jméno, ev. číslo, telefon, e-mail, IČO, DIČ, razítko, podpis)
  i přístroj (název, výr. číslo, kalibrace, **platnost do**) jsou z profilu.
  V seznamu se platnost kalibrace netiskne, tady ano.
- **„Druh" (držený v ruce / přenosný / nepřenosný) v programu NENÍ** a nedá
  se odvodit — `sestava` popisuje připojení přívodu, ne způsob držení.
  Na protokolu proto **řádek chybí úplně** (lepší než trvale prázdná
  kolonka). Uživatel na dotaz neodpověděl; **až si řekne, patří to jako
  sloupec do tabulky, nebo do malého okna „podrobnosti" u řádku.**
- Čárový kód vedle ID se **nedělá** — je na štítky, ne na protokol,
  a vyžádal by si knihovnu.

**Rozsah: jen jeden spotřebič z řádku** (rozhodnutí uživatele). ILLKO umí
i všechny naráz do jednoho souboru („Strana 1 z 5"), nabízel jsem to,
uživatel to zatím nechtěl.

Test: `test-jeden-spotrebic.js` (40 kontrol — strana na výšku, údaje z řádku,
proud na správném řádku a ostatní prázdné, údaje z profilu, všechny tři
větve výsledku, prázdný řádek, návrat k seznamu na šířku, název souboru).

## Čtyři konvence z Office naráz (v9.90)

Pokyn uživatele 2026-09-23 k seznamu z oddílu „🧭 PRAVIDLO": **„udělej 2., 6.,
8., 10."** — ukotvená hlavička, klávesové zkratky, najít a nahradit, stavový
řádek.

### Ukotvená hlavička tabulky — `position:sticky` TU NEFUNGUJE

Šestnáctisloupcová tabulka měření se u čtyřiceti obvodů odroluje a technik
nevidí, který sloupec je který. Přirozené řešení (`position:sticky` na
`thead th`) **v téhle tabulce nefunguje a stálo za to to změřit**:

**`.meas-table-wrap` má `overflow-x:auto`, takže se podle specifikace
`overflow-y` dopočítá na `auto`** — wrap se stane vlastním rolovacím rámcem,
jenže se svisle nikdy neroluje, a přilepit se tedy hlavička nemá k čemu.
Pokus: po odrolování stránky o 900 px byl `th` na **−18 px místo 104**.

Kreslí se proto **plovoucí kopie hlavičky** (`plovouciHlavicka()`,
`#plov-hlavicka`), přilepená pod lištu tabů:

- **Hledá se tabulka, kterou právě přejíždí horní hrana** — hlavička už
  vyjela nahoru, ale tělo tabulky ještě pokračuje. Funguje to proto pro
  VŠECHNY tabulky ve formuláři (`.meas-table`, `.spotr-tab`, `.data-table`),
  ne jen pro jednu.
- **Šířky sloupců drží `<colgroup>`**, který se klonuje spolu s hlavičkou —
  při `table-layout:fixed` se z něj šířky odvodí samy a kopie sedí na pixel
  (test to měří, ne odhaduje).
- **Měřítko: kopie se zmenší stejně jako předloha** (`scale`) — list
  spotřebičů je na užším okně zmenšený `transform: scale`, takže se vykreslená
  šířka liší od rozvržené. U běžné tabulky vyjde poměr 1 a nic se neděje.
- **Vodorovné rolování** se chytá **posluchačem v zachytávací fázi**
  (`document.addEventListener('scroll', …, true)`) — rolování uvnitř wrapu
  na `window` nebublá a kopie by nad tabulkou zůstala posunutá.
- `pointer-events:none`, aby kopie nebrala kliknutí.

### Stavový řádek dole

Jako ve Wordu a Excelu: typ a ev. číslo zprávy · počty (rozváděče/obvody,
stroje, spotřebiče, závady) · **stav uložení s časem**. Nahrazuje půlku
toastů — technik se podívá dolů místo aby čekal, jestli něco probliklo.

- **Veze se na `updateUlozitStav()`**, která se volá při každé změně
  rozpracovanosti i při přepnutí obrazovky — nemusí se to hlídat na deseti
  místech. `saveToArchiv()` navíc zapíše čas do `window.__poslednUlozeno`.
- Bydlí **uvnitř `#screen-form`**, takže se s formulářem sám schová; jinde
  by matoucí visel nad archivem i nastavením.
- Postranní archiv ho odsune stejně jako formulář (`--fa-sirka`).

### Najít a nahradit (Ctrl+H)

Prohledá **všechna textová pole zprávy naráz** — popis, závěr, předmět
revize, závady, seznam příloh, poznámky. Technik jinak musí obejít šest
záložek a vzpomenout si, kde ten překlep napsal.

- **Nahrazuje se JEN v textu, ne uvnitř značek formátování**
  (`najitVHodnote()` rozseká hodnotu podle `<...>` a sahá jen na text mezi
  nimi). Jinak by hledané písmeno trefilo název tagu a `<strong>` by se
  rozpadlo. Test to hlídá na hodnotě s `<strong>`.
- **Do pole s formátováním se vkládaný text escapuje** — kdo napíše `<b>`,
  dostane `&lt;b&gt;` jako text, ne značku.
- **Nahrazení jde vzít ZPĚT** (jeden toast vrátí všechna pole).
- U **dokončené zprávy se nenahrazuje** a program to řekne; hledat jde dál.
- Psaní do okna **nesmí označit zprávu jako změněnou** — pole leží mimo
  `#screen-form`, stejný důvod jako u hledání v postranním archivu (v9.57).

### Klávesové zkratky z Office

| zkratka | co dělá |
|---|---|
| **Ctrl+P** | tisk — ve formuláři spustí generování PDF, v náhledu klikne na „Tisk přímo" |
| **Ctrl+F** | skočí do hledání na té obrazovce (ve formuláři otevře postranní archiv) |
| **Ctrl+H** | Najít a nahradit |
| **F2** | přejmenovat — ve formuláři ev. číslo, v Plánu označený objekt |
| Ctrl+S | uložit (už od dřívějška) |

- **Ctrl+P musí prohlížeči vždycky zabrat** — jeho vlastní tisk by vytiskl
  obrazovku programu, ne zprávu.
- **F2 nejdřív přepne na záložku, kde pole bydlí.** Technik stojí na měření,
  ev. číslo je na titulce; bez přepnutí by se nestalo nic. **Panel má id
  `tab-titulni`, ale tlačítko `data-tab="titulni"`** — předpona se musí
  useknout, jinak selektor nic nenajde (na tom to napoprvé spadlo).
- V náhledech se tiskové tlačítko hledá **podle `data-action`**, ne podle
  názvu funkce — každý náhled má svou (`tiskZpravuPrimo`, `planNahledTisk`,
  `schemaNahledTisk`…) a takhle se nemusí vyjmenovávat.

### Past, na kterou to najelo DVAKRÁT: `style.display = ''`

Plovoucí hlavička i stavový řádek mají v CSS `display:none` (než se poprvé
umístí). Zobrazit je přes `el.style.display = ''` **nefunguje** — prázdná
inline hodnota jen odkryje pravidlo ze stylopisu, tedy `none`. Musí to být
výslovné `'block'` / `'flex'`.

**Poučení do testů:** první verze testu kontrolovala jen `el.innerText`
a prvek byl přitom neviditelný. **U čehokoli, co se ukazuje a schovává,
se musí ověřit `offsetHeight` a `getComputedStyle().display`**, ne obsah.

Test: `test-office.js` (28 kontrol — ukotvení pod lištou, shoda popisků
i šířek sloupců na pixel, vodorovné rolování, schování nahoře i mimo
formulář, stavový řádek včetně viditelnosti, počtů a času uložení, všechny
čtyři zkratky, hledání s rozlišováním velikosti, nahrazení s neporušenými
značkami, escapování, ZPĚT a zamčená zpráva).

## Vložení bloku buněk z Excelu do tabulky měření (v9.92)

Pokyn uživatele 2026-09-23 k bodu 1 seznamu z oddílu „🧭 PRAVIDLO": **„jo to
uděláme"**. Technik, který má rozpis obvodů v Excelu (nebo ho dostal od
elektrikáře), ho musel přepisovat po buňkách.

**Rozbor je týž nápad jako `planRozborVlozeni`** (Plán revizí) — schránka nese
tabulku jako text oddělený tabulátory. Nic se nevymýšlelo znovu, jen se z toho
místo objektů plánu staví řádky měření.

### Dvě pravidla, která to drží bezpečné

1. **Jedna buňka se vkládá postaru.** Naše cesta se zapíná, teprve když má
   schránka tabulátor nebo víc neprázdných řádků — jinak by dialog vyskakoval
   i při obyčejném vložení slova do buňky. Hlídá to test.
2. **Napřed se ukáže, co kam padne.** Cizí sešit má sloupce v jiném pořadí
   a tiché vložení do špatného sloupce je chyba, která se najde až na
   vytištěné zprávě.

### Mapování sloupců

- **Hlavička se pozná sama** (`vlozitPodleHlavicky`) — porovnávají se názvy
  z `TEREN_KOLONKY` a `VLOZIT_ALIASY` (co bývá v cizích sešitech: „Obvod",
  „Jištění", „Průřez"…). Stačí **dvě trefy**; u jediného sloupce stačí jedna,
  jinak by zkopírovaný sloupec i s nadpisem dostal nadpis jako první řádek.
- **Bez hlavičky se mapuje podle POŘADÍ od buňky, do které se vkládalo** —
  jako v Excelu.
- **Seznam sloupců je `TEREN_KOLONKY`**, tentýž, ze kterého se skládá měřicí
  list i export `.xlsx`. Přidaný sloupec se tedy objeví i tady.
- Mapování jde přenastavit rukou. **Přemapování NEPŘEKRESLUJE celý náhled** —
  nabídka, ze které se vybíralo, by zmizela pod rukou i s fokusem a odrolovaný
  náhled by skočil nahoru. Přebarví se jen ten jeden sloupec.

**Past, kterou našel až snímek náhledu:** `vlozitKlic()` zahazovala všechno
mimo `a–z0–9`, takže z **„IΔn" vyšlo „in"** — a to je alias jmenovitého proudu
**„In"**. Citlivost chrániče se vlévala do sloupce A. **Delta se proto přepisuje
na „d"** (→ `idn`), ne zahazuje. Test to hlídá zvlášť.

### Co se vloží a co ne

- **Prázdná buňka z Excelu NIC NEPŘEPÍŠE.** Kdo vkládá rozpis obvodů do
  zprávy, kde už něco naměřil, o naměřené hodnoty nepřijde.
- **Prázdné řádky na konci tabulky se použijí místo zakládání nových**
  (`vlozitPrazdnyRadek`) — čerstvá zpráva má dva prázdné obvody a nechat je
  viset nad vloženým rozpisem by byl nepořádek k ručnímu úklidu. Za prázdný
  se nepovažuje číslo řádku (plní ho automatické číslování) ani `Riso` = `>20`
  (předvyplňuje ho program).
- **Přepisuje se jen do řádků, které představují obvod** (`obvod`,
  `rcd-header`). Podřádky chrániče mají sloučené buňky a „jiný řádek" je volný
  text — tam by se rozpis rozsypal nesmyslně.
- Blok delší než tabulka **dopíše zbývající řádky**.
- **Vložení jde vzít ZPĚT** — vrátí hodnoty i smaže nově vzniklé řádky.
- **Sloupec Č. přepíše automatické číslování** a náhled to řekne nahlas;
  kdo si chce čísla z Excelu udržet, přepne u rozváděče číslování na vlastní.
- U **dokončené zprávy** se tlačítko schová (`.tab-panel button`) a Ctrl+V se
  nechytá vůbec.

Vstup je dvojí: **Ctrl+V přímo do buňky** tabulky měření a tlačítko
**„📋 Vložit z Excelu"** u rozváděče (na dotyku a tam, kde Ctrl+V není po ruce).
Rozváděč jde v dialogu přepnout.

Test: `test-vlozit-excel.js` (27 kontrol — hlavička i mapování podle pořadí,
IΔn proti A, jedna buňka propadne prohlížeči, ruční přemapování a „nevkládat",
prázdná buňka nepřepíše naměřené, využití prázdných řádků, delší blok, ZPĚT,
zamčená zpráva, výběr rozváděče, varování u sloupce Č., buňka s odřádkováním
v uvozovkách; od v9.133 chrániče — celkem 56 kontrol).

### Chrániče se vloží jako chrániče (v9.133)

Hlášení kolegy 2026-10-23: tabulka převedená ze schématu (výkres RH01,
Gemini → Excel) se vložila dobře, **jen chrániče skončily jako obyčejné
jističe**. Každý datový řádek teď má **druh** (`vlozitJeChranic(radek, mapa)`
→ `obvod` | `chranic` | `rcbo`, `vlozitDruhy`). Platí i pro načtení `.xlsx`
(v9.93 — táž cesta).

- **Jistič s chráničem (RCBO) se vyhodnocuje JAKO PRVNÍ** a vkládá se jako
  **obvod** (Zs mez ho umí): Ch./Typ s lomítkem (`B/A`, `C16/A`), `B16 A`,
  text „RCBO", „FI/LS", „jistič s chráničem", „s nadproudovou…", nebo
  **charakteristika B/C/D + IΔn v témž řádku**. Pak se do obvodu zapíše
  Ch. „B/A" (je-li typ chrániče v řádku uveden — „typ A", buňka „A"), jinak
  „B", a IΔn převedené (viz níž). Ostatní RCBO se zapíšou beze změny.
- **Chránič:** Ch./Typ je typ chrániče bez čísla a lomítka (`AC`, `A`, `F`,
  `B+`, `A-S`, `typ A`, `A SI` — `VLOZIT_TYP_RCD`; **samotné `B` ne**, to je
  charakteristika jističe), nebo IΔn (sloupec, nebo „30 mA" / „0,03 A" /
  „0,03A" v nenaměřených buňkách) **bez charakteristiky jističe**, nebo slovo
  „chránič", „RCD", „FI" + číslo v řádku (`FI20`, `-FI1`, poznámka CHRÁNIČ)
  bez charakteristiky — **výjimka: „B" + slovo chránič = chránič typu B**.
- **Vloží se jako hlavička chrániče** (`vlozitNovyRadek` → `addRcdRow`, i
  s podřádky): typ do rozbalovátka (`vlozitTypChranice`; když v řádku není,
  zůstane výchozí „A" jako u „+ Přidat chránič"), **IΔn v jednotkách sloupce
  programu, tedy v A** („30 mA" / „30" → „0,03", `vlozitIdnA`) — zadání
  chtělo mA, ale sloupec IΔn, `dl_idn` i ručně přidaný chránič mají „0,03";
  „0,03A" ve sloupci A se vezme jako IΔn (In zůstane prázdné), „FI20" ze
  sloupce Č. jde do názvu, když je prázdný (číslo přepíše auto-číslování).
  Naměřené hodnoty prázdné. Řádky za chráničem jdou pod něj — pořadí
  = příslušnost, nic se nepřeskupuje.
- **Cílový řádek jiného druhu** (prázdný obvod pro chránič a naopak):
  prázdný se nahradí (`vlozitOdebratRadek`), vyplněný zůstane a nový se vloží
  před něj. **ZPĚT vrátí i odebrané prázdné řádky** (test: `getData()` po ZPĚT
  bajtově jako před vložením).
- **Náhled:** první sloupec **„Druh řádku"** s přepínačem
  obvod / 🛡 chránič / obvod – jistič s chráničem (`.vm-druh`,
  `v.druhRucne` — ruční volba přebije rozpoznání, přepnutí náhled
  nepřekresluje, jen přebarví — `vlozitDruhyObnovit`); chránič je tučně
  podbarvený, obvody pod ním odsazené. Nad tabulkou jeden řádek
  `#vm-chranice`: „Poznáno 1 chránič (FI20) se 14 obvody." (`vlozitSObvody`
  skloňuje s/se). Náhled ukazuje všechny řádky (`VLOZIT_NAHLED_MAX` = 300,
  dřív 12) — u každého jde přepnout druh. Mapování sloupce posouvá buňky
  o jedno (`children[i + 1]`).
- **Bez chrániče se vkládá přesně jako dosud** — test vkládá tentýž blok
  (B, B/A, 3x16A, B16 A, gG) do předchozí verze (8902) a porovná `getData()`.

Test: `test-vlozit-excel.js` (+26: RH01 se 14 obvody, souhrn, náhled,
hlavička chrániče a getData, ZPĚT, 11 tvarů Ch./Typ a IΔn, typ v
rozbalovátku, převod IΔn, RCBO „B"/„C/A", přepínač v náhledu, Zs mez
nevyhodnotí chránič a RCBO ano, `.xlsx` s chráničem, bez chrániče jako
v9.132). V `test-mobil.js` stav „modal-vlozit-mereni (chránič)". Novinky
se nedělaly.

## Chytrá lupa v Novinkách (v9.100)

Nápad uživatele 2026-09-24: „dodělal bych chytrou lupu do novinek, když
někdo nebude něco vědět, tak to tam třeba najde podle klíčových slov."
Novinky jsou de facto návod k programu — jako „Řekněte mi, co chcete udělat"
ve Wordu. Pole s lupou je nahoře na obrazovce Novinek (přilepené při
rolování), filtruje už při psaní.

- **Bez háčků a velkých písmen** (`novNorm`), **víc slov = karta musí mít
  všechna**, v libovolném pořadí.
- **Hledá se vždy od ZAČÁTKU slova** (`novRegex`) — „chrán" jinak trefil
  „oCHRANný" (našlo se až na snímku). Slova do 3 znaků (RH, RM, FI, RCD)
  jen celá.
- **Česká koncovka se useká** (`novKmen`: od 5 znaků −1, od 8 znaků −2) —
  „tabulky" najde „tabulka", „rozvaděče" najde „rozvaděč".
- **Slovník souvisejících slov `NOV_SLOVNIK`** — chránič ↔ RCD, hromosvod ↔
  LPS, tisk ↔ PDF, Excel ↔ xlsx… Stačí, když karta obsahuje kterékoli slovo
  ze skupiny. **Rozšiřuje se přidáním řádku.**
- V nalezené kartě se **sbalí odrážky, které se hledání netýkají**; shoduje-li
  se nadpis karty, ukáže se celá. Nalezená místa jsou **zvýrazněná žlutě**
  (`<mark>`, hledá se v textu bez háčků, obaluje se původní — mapa indexů).
- **Nic se nekreslí znovu**: karty zůstávají v HTML, jen se schovávají
  (`nov-skryto`) a obalují. Po zrušení hledání **nesmí zůstat stopa** — ani
  prázdné `class=""` (test porovnává celé HTML Novinek před a po).
- Ctrl+F na Novinkách skočí do pole (obecné `zkratkaHledat` z v9.90 najde
  pole s „hledat" v id), Esc hledání zruší.
- **Karty `ai-feature` se nepočítají** (jsou schované CSS).
- **Lupa najde jen to, co v Novinkách je napsané** — věci bez karty (Ctrl+Z,
  ukotvený sloupec, řazení archivu, znaky pod tabulkou) nenajde. Uživatel
  o tom ví; případný oddíl „Jak na to" jen když si řekne.

**Karta v Novinkách k tomu NENÍ** — o Novinky se neptat (pravidlo nahoře).

Test: `test-nov-lupa.js` (21 kontrol).

## Riso „>20" jen jako nápověda + znaky pod tabulkou rozváděče (v9.99)

Pokyn uživatele 2026-09-24 se snímkem tabulky měření: „dejme tu hodnotu >20
jen šedě jako nápovědu, zároveň nevím jak vložit znaménko větší než, aby
nezavazelo jako výběr."

### Riso se už nepředvyplňuje

Nový obvod (`addMereniRowTo`) i hlavička chrániče (`addRcdRow`) měly v Riso
**hodnotu** `>20` — a ta se tiskla do zprávy i u obvodu, který nikdo
nezměřil. Teď je to jen `placeholder`, jako Zsm `0,23` a ostatní nápovědy.

- **Uložené zprávy se nemění** — co má `>20` v datech, drží si ho (test).
- `porovnani2.js` se proto u čerstvé zprávy LIŠÍ právě o `>20` v Riso — je
  to ten záměr. `porovnani2-riso.js` (Riso ručně vyplněné) vychází znak po
  znaku stejně, jiná změna tedy není.
- Výjimky pro `riso === '>20'` ve vložení z Excelu (v9.92) a v měřicím listu
  (v9.53) zůstaly — týkají se starších zpráv, kde hodnota v datech je.

### Znaky i pod tabulkou měření rozváděče

„Aby nezavazelo" = žádná plovoucí lišta (tu uživatel odmítl 2026-08-31).
Proto **tentýž pevný proužek jako u strojů a spotřebičů (v9.77)**, vedle
tlačítek pod tabulkou rozváděče: `≤ ≥ < > Δ Ω ± °`. **`<` přibyl** (i u strojů
a spotřebičů — `SYMBOLY_MERENI` je jedna tabulka). Bublina u `>` a `<` radí
zkratku na české klávesnici: **pravý Alt + tečka / čárka**.

- `symboleVhodne()` nově zná i `#rozvadece-container .meas-table`, takže
  i tam funguje přepis `<=` → `≤`, `>=` → `≥`, `+-` → `±`.
- Proužek je v `.tab-panel`, u dokončené zprávy ho CSS schová (test).
- Jednou napsané `>20` jde táhlem nebo Ctrl+D rozkopírovat dolů.

Test: `test-riso-znaky.js` (13 kontrol).

**Karta v Novinkách k tomu NENÍ** — uživatel ji 2026-09-24 odmítl.

## Ctrl+Z, ukotvený sloupec, řazení archivu (v9.98)

Pokyn uživatele 2026-09-24 („uděláme 1., 2., 3., 4.") k návrhu z téhož dne.

**Bod 1 (podbarvení hodnot mimo mez normy) ODLOŽEN** — uživatel si ho
promyslí („neptej se, dokud si o něj neřeknu"). Nedělat a nepřipomínat.
Navržené meze (předložené 2026-09-24, NEschválené, z paměti, ne z norem):
Zs ≤ 230/(k·In) s k = 5/10/20 pro B/C/D; Riso ≥ 1 MΩ; vybavovací proud
0,5–1×IΔn; čas při IΔn ≤ 300 ms; při 5×IΔn ≤ 40 ms; Ut ≤ 50 V. Bez kontroly
Zs u gG, Rpe a Isc.

### Ctrl+Z = poslední ZPĚT (Word, Excel)

Tlačítko ZPĚT v hlášce je na zhruba třiceti místech, jenže hláška za pár
vteřin zmizí. **`showToast()` každé tlačítko s popiskem ZPĚT (`ZPET_POPISEK`)
zapíše do zásobníku `__zpetZasobnik`** — nic se nepřidávalo na třiceti
místech, stačilo jedno. Ctrl+Z vezme poslední položku, **i po zmizení hlášky**.

- **Tlačítko i Ctrl+Z jedou přes JEDNU obalovou funkci** (`zpetZapsat`), která
  proběhne nejvýš jednou — klik na ZPĚT a pak Ctrl+Z by jinak vrátil tutéž
  věc dvakrát. Po použití se položka ze zásobníku vyřadí.
- **V psacím poli Ctrl+Z patří prohlížeči** (vrací psaní, jako v Office).
- **Otevření jiné zprávy zásobník vyprázdní** (`zpetVycistit()` na začátku
  `novaZprava()` i `nacistData()`) — vrátit řádek do zprávy, která už není
  na obrazovce, by bylo matoucí.
- Hláška řekne, co se vzalo zpět; když není co, řekne „Není co vzít zpět."
- Strop 30 položek.

Test: `test-ctrlz.js` (12 kontrol — vrácení po zmizení hlášky na původní
místo, dvakrát v obráceném pořadí, ZPĚT + Ctrl+Z nevrací dvakrát, Ctrl+Z
v buňce, jiná zpráva, smazaná zpráva v archivu).

### Ukotvený sloupec Č. + Název obvodu (Excel „Ukotvit příčky")

Na notebooku a tabletu se tabulka měření posouvá do strany a technik neví,
ke kterému obvodu píše. **Tady `position:sticky` funguje** — posun je
vodorovný uvnitř `.meas-table-wrap`, na rozdíl od svislého ukotvení hlavičky
(v9.90), kde nefungoval.

- Záhlaví mají třídy `mr-lep1` / `mr-lep2` (v `getMeasTableHtml`), buňky se
  berou selektorem podle `data-rowtype`: **obvod a hlavička chrániče oba
  sloupce, „jiný řádek" jen Č., podřádky chrániče nic** (sloučené buňky).
- **Druhý sloupec stojí o šířku prvního vpravo** — šířka je v procentech
  (`colgroup`), takže ji `mrUkotveni()` dopočítá do `--mr-c1` při vodorovném
  posunu (zachytávací `scroll` posluchač). Zároveň přepíná `mr-odsunuto`
  = stínek za ukotveným sloupcem.
- **Ukotvené buňky musí mít neprůhledné pozadí** — liché řádky `inherit`
  z `tr`, sudé zebrování natvrdo (světlý i tmavý režim), jinak by pod nimi
  prosvítaly odjeté sloupce.
- **Plovoucí hlavička (v9.90) je kopie mimo posouvaný rámeček** — ukotvená
  záhlaví se v ní posunou `translateX` o `scrollLeft`, jinak by nad
  ukotveným sloupcem stál popisek jiného sloupce.

Test: `test-ukotveni.js` (11 kontrol, okno 760 px).

### Řazení archivu kliknutím na záhlaví (Outlook)

Typ · Ev. číslo · Místo · Datum · Stav. **Klik seřadí, druhý obrátí, třetí
vrátí výchozí pořadí programu** (rozpracované, končící termíny, nejnovější).
Šipka ▲▼ v záhlaví, bublina říká, co udělá další klik.

- Datum se napoprvé řadí od nejnovějšího (jako pošta), ostatní od A.
- Ev. číslo přes `cisloPorovnat` (RE-26-9 před RE-26-10), místo přes
  `localeCompare('cs')` (Č po C), u stroje podle názvu stroje.
- Řazení je stabilní — shodné hodnoty drží výchozí pořadí.
- **Pamatuje se v `localStorage` (`revize_el_archiv_razeni`)**, ne ve STORE —
  zvyk člověka u konkrétního počítače, do zálohy nepatří.
- Hromadný výběr a „označit vše" jedou dál podle pořadí na obrazovce
  (`__archivPoradi`), takže Shift+klik bere úsek v seřazeném seznamu.

Test: `test-razeni-archivu.js` (11 kontrol).

**Do Novinek nic z toho nejde** — zkratky a pohodlnosti, které nic
dosavadního nemění (rozhodnutí uživatele 2026-09-24 u v9.95).

## Schéma rozváděčů na papír — navazuje, vejde se, rámeček přes kabely (v9.97)

Hlášení Jiřího Roubalíka 2026-09-24 (poslal PDF RE-26-10002): „Schéma k tisku
ukazuje dobře první stránku, ta druhá nenavazuje. Možná by bylo lepší to
trochu zmenšit, nebo naležato a dát to vedle sebe. Nebo automaticky na A3."

**Příčina:** `schemaVykreslit()` krájela řádky na stránky (`radky.slice`)
a každý kus kreslila jako samostatný strom. `rodic` ale ukazuje na index
v CELÉM stromu, takže na druhé straně chyběly čáry i odsazení — RS 114.4,
RM-SK1, EME, RS11 stály u levého kraje, jako by byly hlavní rozváděče.

### Geometrie z celého stromu, kreslí se jen úsek

`stromKresba(radky, o)` bere **`o.od` / `o.do`** — geometrie se spočítá
z celého stromu a vykreslí se jen řádky z úseku. Průběžné čáry (`prochazi`)
jsou v každém řádku, takže na nové straně nebo ve sloupci samy pokračují.
Nad pokračujícím úsekem je šedě **„pokračování — RH2 › RS114"** (cesta
předků), ať je z papíru poznat, odkud čáry přicházejí.

### Program sám vybere rozvržení na co nejméně listů

`schemaNavrh()` zkusí **na výšku (1 sloupec)** a **na šířku (2 sloupce vedle
sebe)**, každé v měřítku **100 / 90 / 80 %**, a vybere: **nejméně listů →
největší písmo → na výšku**. Rozvržení, ve kterém by strom přetekl šířku
sloupce, se nebere.

- **Zmenšuje se přepočtem rozměrů, ne `transform`** (`stromMeritko(o, k)`
  násobí čísla i hodnoty v mm/pt uvnitř textů; tloušťky čar nechává).
  Rozměry se proto změří a vykreslí bez triků a html2canvas nemá co pokazit.
- **Měří se skutečné výšky řádků** (`schemaZmer`, skrytý kontejner v obrazovce
  náhledu — skrytá obrazovka má nulové rozměry, stará past), sloupce se plní
  hltavě (`schemaRozlozit`). Po vykreslení se změří skutečná výška listů
  a při přetečení se přidá rezerva a skládá znovu.
- **Rozváděč nezůstane na konci sloupce sám bez svého prvního vývodu** —
  přesune se s ním (jako nadpis na konci stránky).
- **Další hlavní rozváděč se radši přesune do nového sloupce celý**, když se
  tam vejde a stávající sloupec je aspoň z poloviny plný.
- V liště náhledu je **volba rozvržení**: co nejméně listů (výchozí) · na
  výšku · na šířku ve dvou sloupcích. Drží se jen v paměti.
- Info v liště říká počet listů, orientaci i zmenšení („1 list · na šířku,
  zmenšeno na 90 %").
- **A3 se nenabízí** — většina kanceláří tiskne jen na A4. Kdyby o ni byl
  zájem, je to další položka v `SCHEMA_REZIMY` + formát v `renderPagesToPDF`.

Jirkův strom (19 rozváděčů) vyjde na **jeden list na šířku, 90 %**.

### Rámeček je tak široký, aby z něj vycházely všechny kabely

Snímek od uživatele (RS114 se šesti vývody): vějíř kabelů vyčníval vpravo
mimo rámeček. `stromKresba` dává rámečku rozváděče s vývody
**`min-width` = poslední kabel + stejný okraj jako před prvním**
(`g.off` — `stromGeometrie` ho teď vrací, protože se při zúžení mění).
Platí to na všech třech místech (panel, blok ve zprávě, samostatné schéma).

### Dialog „Napájí tento jistič rozváděč?" — rozsypané řádky

Snímek od uživatele: zaškrtávátko uprostřed, název vpravo zalomený po
slabikách („RS / 114.2"), VELKÝMI prostrkanými písmeny. **Past z v9.53:**
`.f label` a `.f input` platí i na vnořené prvky. Řádky mají teď třídu
`teren-radek napaji-radek`: zaškrtávátko vlevo, tučný název hned za ním
a šedě **umístění rozváděče** (u „RS 114.2" / „RS114.2.1" pomůže rozlišit).

Testy: `test-schema-tisk.js` (17 kontrol — kabely z dolní hrany rámečku,
Jirkův strom na jeden list na šířku, nepřetečení, všechny rozváděče,
pokračující sloupec s odsazením, čarami a cestou předků, ruční „na výšku"
s navazující druhou stranou, malý strom na výšku v plné velikosti,
`stromMeritko`) a `test-napaji-dialog.js` (6). Fixtura stromu podle Jirkova
PDF je v `schema-fixt.js`.

## Táhlo pro kopírování hodnot zůstávalo viset v tabulce (v9.96)

Nahlásil uživatel 2026-09-24 se snímkem (čtyři černé čtverečky v tabulce
měření): „zůstávají tam viset čtverečky pro kopírování hodnot."

**Táhlo (`#fill-handle`) sedí přímo v buňce**, takže **každé klonování řádku
ho zkopírovalo s ní** — ⧉ u obvodu (`copyRow`), kopie chrániče
(`copyRcdGroup`), kopie rozváděče (`copyRozvadec`) i nové Ctrl+C / Ctrl+V
(`mrKlon`). Kopie měla totéž id, inline viditelnost a **žádný posluchač**.
`hideFillHandle()` schovával jen to, co vrátil `getElementById` — tedy jediné
— a ostatní visely dál. **Horší byla druhá půlka:** `getElementById` mohl
vrátit mrtvou kopii, takže **skutečné táhlo přestalo kopírovat hodnoty**
(test to na v9.95 zopakoval: osm táhel, tažení nic nevyplnilo). Chyba je
stará jako táhlo samo; Ctrl+C / Ctrl+V z v9.95 ji jen přidalo další cestou.

- **Skutečné táhlo se drží v proměnné `__fillHandle`**, ne přes
  `getElementById`.
- **`fillUklidKlony(koren)`** vyhodí všechny `.fill-handle` kromě skutečného.
  Volá se ve **všech čtyřech klonovacích místech** (na klon) a navíc
  **při každém ukázání i schování táhla** (na celý dokument) — tím se uklidí
  i kopie, které technikovi už visí ve zprávě otevřené ve starší verzi.
- **Poučení pro každé další klonování řádku:** klon s sebou nese všechno,
  co v buňce zrovna bydlí (táhlo, `mr-vybrany`, drag-handle…). Pomocné prvky
  UI patří do `body`, nebo se z klonu musí vyhodit.

Do Novinek **nejde** — oprava chyby.

Test: `test-tahlo.js` (8 kontrol — ⧉, kopie chrániče, kopie rozváděče,
Ctrl+C/V, úklid kopie visící z dřívějška, že táhlo dál kopíruje hodnotu
dolů). **Na v9.95 spadne 6 z 8.**

## Výběr víc řádků + Ctrl+C / Ctrl+X / Ctrl+V / Delete (v9.95)

Pokyn uživatele 2026-09-24 k seznamu z oddílu „🧭 PRAVIDLO": **„3+5 udělej"**
(bod 9 odmítl, u bodu 7 nevěděl, co by se kontrolovalo — vysvětleno, čeká).
Týká se **tabulky měření rozváděčů** (`MR_RADEK`); LPS a stroje ne.

### Ovládání jako v Excelu

| akce | co dělá |
|---|---|
| **Ctrl+klik** | přidá / ubere řádek |
| **Shift+klik** | úsek od **naposledy kliknutého** řádku (jako Excel) |
| obyčejný klik do buňky, **Esc** | výběr zruší |
| **Ctrl+C** | zkopíruje do schránky programu **i do systémové** (TSV pro Excel) |
| **Ctrl+X** | vyjme — **smaže hned**, s ZPĚT |
| **Ctrl+V** | vloží **pod** řádek, na kterém se stojí — i v jiném rozváděči či zprávě |
| **Delete** | smaže vybrané, s ZPĚT |

Pravý klik na výběr nabízí totéž („Kopírovat vybrané (N)", „Vyjmout",
„Smazat vybrané", „Vložit zkopírované pod"). Stavový řádek ukazuje
**„Vybráno: N řádků · Ctrl+C … · Esc zrušit"** — tam se to technik dozví.

### Kde se to od Excelu vědomě liší

1. **Ctrl+V vkládá, nepřepisuje.** Přepsání cílových buněk by tu znamenalo
   tiše přepsat naměřený obvod.
2. **Vyjmout maže hned** (s ZPĚT), ne až při vložení — „mravenčí rámeček"
   přes víc zpráv a na dotyku by byl stav, který nikdo nevidí.
3. **Kopie nepřebírá vazbu „napájí rozváděč"** (`dataset.napaji`) — dva
   jističe na jeden rozváděč hlásí strom jako chybu. **Přesun (Ctrl+X → V)
   ji zachová**, ale jen při prvním vložení; další Ctrl+V už je kopie.

### Jak je to postavené

- **Ctrl/Shift+klik dělá `preventDefault` na `mousedown` a kurzor z buňky
  odejde.** Jinak by Ctrl+C kopírovalo text buňky a Shift+klik označoval
  písmena. Klávesy (Delete, Esc) i `copy`/`cut`/`paste` se chytají **jen
  když fokus NENÍ v editovatelném poli** — Delete v buňce dál maže písmena
  a Ctrl+C v buňce bez výběru kopíruje její text (test hlídá obojí).
- **Schránka se řeší událostmi `copy`/`cut`/`paste`, ne klávesami** — jen
  tak jde zapsat do systémové schránky text pro Excel. Z kontextového menu
  událost není, tam se píše přes `navigator.clipboard.writeText` (když ho
  prohlížeč nedovolí, zůstane aspoň schránka programu).
- **Kopíruje se klonováním řádků** jako u ⧉ (`copyRow`, `copyRcdGroup`).
  Schránka programu drží **odpojené klony**, takže vložení funguje i po
  otevření jiné zprávy. **`cloneNode` nepřenáší výběr `<select>`** (typ
  chrániče) — hodnoty se pamatují zvlášť (`sely`) a dosazují při vložení.
- **Chránič je jeden celek** (`mrHlava`/`mrClenove`): Ctrl+klik na podřádek
  vybere celý, kopie dostane **novou `rcdGroup`** (jinak by ✕ jedné mazal
  obě) a sedne **až za podřádky** cílového chrániče (`ktKotva`). Hlavička
  načtená z archivu má ✕ s posluchačem, který klonování nepřežije —
  dostane `data-action="delRcdGroup"`.
- **Ctrl+V v buňce** chytá handler z v9.92: když je ve schránce **přesně**
  text, který program sám zkopíroval (`mrVlozitZeSchranky`), vloží celé
  řádky; jinak otevře dialog vložení z Excelu. Cizí blok vložený při stání
  na vybraných řádcích (fokus mimo buňku) jde taky do toho dialogu.
- **Vložené řádky zůstanou vybrané** (jako v Excelu) a vložení jde ZPĚT.
- **Dokončená zpráva:** vybrat a **zkopírovat jde** (jen se čte — hodí se na
  převzetí obvodů do nové zprávy), vyjmout, smazat ani vložit ne. Proto se
  u dokončené zprávy **kontextové menu nově otevře** s jedinou položkou
  „Kopírovat do schránky" — `test-kontext.js` upraven.
- Zvýraznění je `box-shadow: inset`, ne pozadí — řádky a buňky mají vlastní
  inline barvy, které by pozadí nepřebilo.

**Past v testu:** buňka „Název obvodu" má datalist a **při fokusu se
dočasně vyprázdní**, když hodnota přesně odpovídá položce nabídky (záměr —
ať se ukáže celá nabídka; po odchodu se vrátí). Test s názvy „Trouba",
„Myčka" proto četl prázdné pole. Nejdřív `blur()`, pak číst.

**Do Novinek NEJDE** — rozhodnutí uživatele 2026-09-24: „není to zásadní
pro používání programu, starší technici tak s počítačem neumí, kdo bude
šikovný a přijde na to, je to jeho bonus, novinky by byly přehlcené."
Zpřesnění pravidla z úvodu: **klávesové a myší zkratky navíc (Ctrl+klik,
Ctrl+C/V nad řádky…), které nic dosavadního nemění, kartu nedostanou** —
kdo je nezná, ovládá program dál postaru. Příště to nenabízet.

Test: `test-vyber-radku.js` (39 kontrol — Ctrl/Shift+klik, Esc, zvýraznění,
stavový řádek, TSV v systémové schránce, vložení pod řádek i s hodnotami,
přečíslování, ZPĚT, jiný rozváděč, jiná zpráva, Ctrl+X přesun, Delete
s ZPĚT, Delete v buňce maže písmena, chránič jako celek s typem B, ✕ kopie
nemaže originál, vazba při kopii × přesunu, cizí blok → dialog, Ctrl+C
v buňce kopíruje text, dokončená zpráva, kontextové menu nad výběrem).

## Karta v Novinkách k Excelu a pravému kliku (v9.94)

Uživatel schválil 2026-09-24 („schvaluji, pravý klik přidej v tomto jako další
řádek"). **Jedna karta pro tři verze:** vložení z Excelu (v9.92), načtení
`.xlsx` zpátky (v9.93) a pravý klik (v9.91) jako poslední odrážka. Text byl
předložen ke schválení **před** vložením. Uživatel si to výslovně vyžádal
(„dej mi text ke schválení").

- **Datum je 2026-09-24, ne 23. 9. ze schváleného návrhu.** Mezi návrhem
  a schválením se změnilo systémové datum session a pravidlo nahoře říká brát
  datum ze session, ne z dřívějšího odhadu.
- Poznámka pod čarou vysvětluje dvě věci, které by technika mohly překvapit:
  **jedna buňka se vkládá postaru** a **minulé hodnoty v závorce se
  nenačítají**.
- Test: 3 kontroly v `test-vlozit-excel.js` (30). Karta se hledá **podle
  titulku** a pořadí se ověřuje nárokem **nad ní nic staršího, pod ní nic
  novějšího**, nikdy indexem (past z v9.58/71/84/88).

## Načtení `.xlsx` zpátky do zprávy — vlastní čtečka (v9.93)

**Nápad uživatele 2026-09-23:** „technik si vygeneruje tabulku měření .xlsx,
po vlastní ose si ji nechá od nějaké inteligence vyplnit přes OCR a nahraje to
zpět do programu." Měřicí list se tím uzavřel do kolečka: **program → papír
nebo sešit → vyplnění kdekoli → zpátky do zprávy.**

**Čte se vlastním kódem, žádná knihovna z CDN** — stejný důvod jako u zápisu
ZIPu ve v9.42: musí to fungovat i offline. `zipCti()` rozebere ZIP ručně
(EOCD → centrální adresář → lokální hlavičky) a rozbaluje vestavěným
**`DecompressionStream('deflate-raw')`**, tedy zrcadlem `CompressionStream`,
kterým se ZIP balí.

### Výsledek jde do TÉŽE cesty jako vložení ze schránky

`xlsxCti()` vrátí listy jako mřížku textu a ta se předá dialogu z v9.92.
**Mapování sloupců, náhled, „prázdná buňka nic nepřepíše" i ZPĚT jsou tím
společné** a nemůžou se rozejít. Kód navíc proti v9.92 skoro nepřibyl.

- **Hlavička se hledá, nebere se první řádek** (`xlsxHlavickaOd`) — náš vlastní
  list má nad tabulkou hlavičku zprávy (Místo, Ev. číslo, Rozváděč, svorky).
  Hledá se stejnou funkcí jako u schránky, takže to vyjde i u cizího sešitu.
- **List se páruje s rozváděčem podle jména** (list `.xlsx` se tak jmenuje,
  protože se z rozváděče vygeneroval) a předvolí se **„přepsat tabulku od
  prvního řádku"** — vrácený list nese tytéž řádky v tomtéž pořadí.
- **Minulé hodnoty v závorkách se NEVRACEJÍ.** Měřicí list je tiskne jako
  vodítko (`(0,45)`); zapsat je zpátky jako naměřené by znamenalo cizí čísla
  ve zprávě.
- **Číslo se převede na desetinnou čárku** — Excel píše `0.45`, program `0,45`.
  Platí to pro `t="n"` i pro buňku bez typu.
- Umí **sdílené řetězce** (`t="s"`, tak to píše Excel) i `inlineStr`
  (tak to píše náš zapisovač a openpyxl).

**Řádek se ukládá na své číslo z atributu `r`, ne na pořadí v dokumentu.**
Excel prázdný řádek do souboru **vůbec nezapíše**, takže by se všechno pod ním
posunulo nahoru — a naměřené hodnoty by sedly u cizích obvodů. Test to hlídá
sešitem, kde jeden řádek uprostřed chybí.

### Past: DVĚ funkce téhož jména v jednom skriptu

Čtečka si pojmenovala převod adresy buňky na index `xlsxSloupec()` — jenže
**tak se jmenuje opačný převod v zapisovači** (index → písmeno). Celý program
je jeden `<script>`, takže **pozdější deklarace tu dřívější tiše přebila**
a čtečka dostávala písmeno místo čísla; `r['A'] = …` pak nechalo pole
prázdné. Zákeřné na tom je, že **zapisovač fungoval dál** (jeho definice
vyhrála), takže `test-xlsx.js` zůstal zelený a rozbitá byla jen ta nová
cesta. Čtečka se jmenuje `xlsxSloupecIndex()`; test obě funkce ověřuje vedle
sebe, aby se to nemohlo opakovat.

Vstup: tlačítko **„📂 Načíst ze souboru .xlsx"** v dialogu vložení (u víc
listů se nabídne, který se má načíst). Rozbitý soubor dá srozumitelnou hlášku
a nic nevloží.

Test: `test-xlsx-zpet.js` (19 kontrol — celé kolečko zpráva → `.xlsx` →
zpátky, hlavička pod hlavičkou zprávy, vyplněné hodnoty u svých obvodů,
nedotčený druhý rozváděč, minulé hodnoty v závorkách, cizí sešit z openpyxl,
sdílené řetězce, díra po prázdném řádku, desetinná čárka, rozbitý soubor,
a že zapisovač i čtečka mají každý svou funkci na sloupce).

## Pravý klik = kontextové menu (v9.91)

Pokyn uživatele 2026-09-23 k bodu 4 seznamu z oddílu „🧭 PRAVIDLO":
**„tak to udělej, ale tyto symboly tam nechej (⧉ ✕ 📄), technici jsou už na
to zvyklí."** Původní návrh sliboval, že se tlačítka z řádků odstraní a ušetří
se tím místo — **uživatel to odmítl a tlačítka zůstávají všechna.** Menu je
druhá cesta, ne náhrada; hlídají to tři kontroly testu (⧉ ✕ v měření,
⧉ ✕ v postranním archivu, ⧉ ✕ 📄 u spotřebiče).

### Nabídka se NESKLÁDÁ ručně — bere se z tlačítek řádku

To je jádro celé věci. `ktPolozky()` projde `button[data-action]` uvnitř
řádku a z každého udělá položku; klepnutí pak **klikne na to skutečné
tlačítko** (`p.el.click()`).

- **Nemůže se to rozejít s tím, co řádek umí** — a nové tlačítko se v menu
  objeví samo, bez zásahu. Přesně princip „co se nevygeneruje z jednoho
  zdroje, to se dřív nebo později zapomene" (oddíl Typy revizních zpráv).
- **Akce jede přesně toutéž cestou jako myší** — včetně `stopPropagation`
  v delegaci, potvrzovacích dotazů, ZPĚT v toastu i kontrol zamčené zprávy.
  Žádná druhá kopie logiky, která by se mohla chovat jinak.
- **Schované tlačítko se nenabízí** (`!offsetParent && !offsetHeight`).
  U dokončené zprávy je CSS schová všechna, takže menu **samo od sebe
  nenabídne nic, co by zapisovalo** — a když nezbude položka, neotevře se
  vůbec a ukáže se nabídka prohlížeče. Nemusí se to nikde hlídat zvlášť.
- Popisky: `KONTEXT_NAZVY[akce]`, jinak text tlačítka a jeho bublina.
  Zapomenout na mapu tedy nic nerozbije, jen bude popisek méně hezký.

Platí to pro **každý řádek, který má vlastní tlačítka** — měření, LPS,
stroje, dokumentace, přístroje, spotřebiče, archiv i postranní archiv. Žádný
seznam selektorů, který by se musel udržovat, neexistuje.

### Chránič je JEDEN celek rozložený do víc řádků

`mkRcdActionTd()` dává ⧉ ✕ až na **poslední podřádek** skupiny, takže pravý
klik na hlavičce chrániče by nenabídl vůbec nic (na tom to napoprvé spadlo).
Má-li řádek `data-rcdGroup`, sbírají se tlačítka **ze všech řádků skupiny**
a duplicity se vyhazují.

### Jediná položka navíc: vložit řádek nad / pod

Tu tlačítko v řádku nemá. **Nic se nekreslí znovu** — `kontextVlozit()`
zavolá tutéž funkci, kterou má „+ Přidat" (`KONTEXT_VLOZIT` podle
`rowtype`), a nově vzniklé řádky jen přestěhuje na místo. Porovnáním
seznamu `tbody.children` před a po se chytí i případ, kdy adder přidá víc
řádků naráz.

- **Vkládá se řádek TÉHOŽ DRUHU** — u „jiného řádku" zase jiný řádek.
  U chrániče se vloží **běžný obvod** (další chránič má vlastní tlačítko)
  a sedne **až za jeho podřádky**, ne mezi ně (`ktKotva()`).
- Po vložení `renumberRows()`, `stromZajistitTlacitka()`, `__formDirty`
  a `updateUlozitStav()`.

### Co zůstává prohlížeči

- **Psací pole s prózou, `<textarea>`, `<select>` a `.rich-edit`** — tam
  technik potřebuje vložit ze schránky a opravit překlep, takže tam naše
  menu nevyskočí. V buňkách tabulky (krátká čísla) je užitečnější naše.
- **Shift + pravý klik** je únikovka kdekoli; patička menu to říká nahlas,
  ať se na to nemusí přijít.
- Řádek bez použitelné položky = `preventDefault` se vůbec nezavolá.

### Ostatní

- **Plán revizí tlačítka v řádku nemá** — akce visí na jménu objektu
  a na buňce roku. Nabídne se proto „Upravit údaje objektu" vždy a „Termín
  v roce N" jen u buňky, na které se stojí.
- **Dotyk: dlouhý stisk 550 ms** = pravý klik. Posun prstu o víc než 10 px
  ho zruší, jinak by menu vyskakovalo při rolování.
- Menu leží v `body` (`overflow` tabulky ani zmenšeného listu spotřebičů ho
  tak nezařízne) a **u pravého dolního rohu se překlopí dovnitř okna**.
- Zavírá se Escapem, klepnutím jinam, rolováním stránky i změnou velikosti
  okna; šipky procházejí položky.

Test: `test-kontext.js` (34 kontrol — viditelnost menu, obsah u všech pěti
míst, že tlačítka ⧉ ✕ 📄 v řádcích zůstala, že akce z menu opravdu proběhne
(kopie řádku, smazání zprávy, otevření zprávy), vložení nad i pod
s přečíslováním, chránič jako celek, zamčená zpráva, Shift i pole s prózou,
dlouhý stisk a jeho zrušení posunem, překlopení u okraje). **Ověřeno, že na
kódu před v9.91 spadne (13/34).**

## 🧭 PRAVIDLO: konvence z Wordu, Excelu a Outlooku (2026-09-23)

**Pokyn uživatele:** „Vymyslel jsem několik nápadů, které mě inspirovaly
v programech jako Outlook, Word, Excel. V podstatě nevymyslel, jen okopíroval.
Proč vymýšlet kolo? Tyhle věci zásadně zpříjemňují používání našeho programu.
**Očekával bych, abys tyto mechanismy navrhoval sám u všech nových věcí, ale
i zpětně se ohlédl.** Je to komplexní záležitost, od různých funkcionalit až
po vizuál."

**Platí to jako STÁLÉ PRAVIDLO u každé nové funkce, ne jako jednorázový úkol.**
Ke každému návrhu proto patří věta „v Excelu/Wordu/Outlooku se tohle dělá
takhle" — a když se má udělat jinak, musí být řečeno proč. Technik zná Office
líp než náš program; co se chová jako Office, nemusí se učit.

**Zkouška u každé nové obrazovky, tabulky nebo dialogu:**

1. **Klávesnice** — dá se to celé odbavit bez myši? Enter / Tab / šipky /
   Esc / Ctrl+S / Ctrl+C/V / F2 / Delete dělají to, co dělají v Office?
2. **Výběr** — jde označit víc položek (Shift úsek, Ctrl jednotlivě)
   a udělat s nimi hromadnou akci?
3. **Zpět** — jde poslední akce vzít zpět? (U nás toast „ZPĚT", ne Ctrl+Z.)
4. **Schránka** — dá se to zkopírovat do Excelu a zpátky?
5. **Kontext** — co by dal pravý klik? (Zatím nemáme nikde, viz níž.)
6. **Vizuál** — ukotvená hlavička, pruhy řádků, kurzor, hover, fokus,
   stavová hláška. Nic se nesmí hýbat pod rukama (past z v9.64).
7. **Pojmenování** — tlačítko se má jmenovat tak, jak to zná z Office
   („Uložit jako…", „Náhled", „Vložit"), ne jak se to jmenuje uvnitř kódu.

### Co už z Office v programu JE (ověřeno v kódu 2026-09-23 — nenabízet znovu)

| odkud | co u nás |
|---|---|
| Excel | **predikce psaní** v tabulce měření (`predikceKandidati`) |
| Excel | **táhlo pro kopírování hodnoty dolů** — fill handle (`showFillHandle`) |
| Excel | **navigace šipkami a Enterem** v měření, přístrojích i zemničích LPS |
| Excel | **Ctrl+D** (převzít hodnotu shora) a Enter/šipky v protokolu spotřebičů |
| Excel | **vložení tabulky ze schránky** — ale JEN v Plánu revizí (`planRozborVlozeni`) |
| Excel | **ukotvená hlavička** — ale JEN v Plánu revizí a v exportu `.xlsx` |
| Excel | **export do .xlsx** (měřicí list) |
| Word | **formátovaný text** (tučné, kurzíva, barva) v polích s prózou |
| Word | **lišta nad textovým polem**, kontrola překlepů (`spellcheck`) |
| Word | **náhled před tiskem** + nastavení tisku v panelu vedle náhledu |
| Outlook | **postranní archiv** jako seznam pošty, roztažitelný myší |
| Outlook | **přetažení přílohy do Outlooku**, hotový `.eml` s přílohou |
| obecné | **Ctrl+S**, **Esc zavře dialog**, **přetažení souboru do okna**, |
| | automatické rolování při tažení, tmavý režim, „naposledy otevřené" |

### Co z Office CHYBÍ — návrh k rozhodnutí

Seřazeno podle **užitku ku práci**; nic z toho se nedělá bez odsouhlasení.

1. ~~**Vložení bloku buněk z Excelu do tabulky měření.**~~ **HOTOVO ve v9.92**
   — Ctrl+V do buňky i tlačítko u rozváděče, mapování sloupců s náhledem.
   **Druhý směr HOTOVÝ ve v9.93** — `.xlsx` jde načíst zpátky do zprávy
   (vlastní čtečka ZIPu a OOXML, funguje i offline).
2. ~~**Ukotvená hlavička tabulky měření a protokolu spotřebičů.**~~ **HOTOVO ve v9.90** U čtyřiceti
   obvodů se odroluje a technik neví, který sloupec je který. V Plánu
   `position:sticky` na `thead th` funguje, jinde chybí.
3. ~~**Výběr víc řádků v tabulce měření**~~ **HOTOVO ve v9.95** (spolu s bodem 5).
4. ~~**Pravý klik = kontextové menu.**~~ **HOTOVO ve v9.91** — u řádku nabízí to,
   co jeho tlačítka, u zprávy v archivu Otevřít / Navázat / Dokončit / Smazat,
   navíc vložit nad a pod. **Tlačítka v řádku ale ZŮSTALA** (⧉ ✕ 📄) —
   uživatel je nechtěl odebrat, technici jsou na ně zvyklí.
5. ~~**Ctrl+C / Ctrl+V nad řádky tabulky**~~ **HOTOVO ve v9.95** — i mezi
   rozváděči a zprávami, do Excelu jde TSV.
6. ~~**Ctrl+P = tisk, Ctrl+F = hledat v archivu, F2 = přejmenovat.**~~ **HOTOVO ve v9.90** Ctrl+S
   máme, zbytek ne.
7. ~~**„Zkontrolovat zprávu" před tiskem**~~ **ODMÍTNUTO** uživatelem
   2026-09-24 („myslím, že program provází dobře") — nenabízet znovu.
8. ~~**Najít a nahradit** v textech zprávy (popis, závěr, závady).~~ **HOTOVO ve v9.90**
9. ~~**Automatický součet**~~ **ODMÍTNUTO** uživatelem 2026-09-24 („nedává
   mi smysl") — nenabízet znovu.
10. ~~**Stavový řádek** dole s tím, co program právě udělal~~ **HOTOVO ve v9.90** (uloženo v 13:42,
    12 obvodů, 3 závady) — Word/Excel to mají a nahrazuje to půlku toastů.

**Uživatel má vlastní seznam nápadů** — až ho pošle, spojit s tímhle
a nedělat dvakrát totéž.

## Stroje se do Plánu revizí nedostaly — objektem je STROJ (v9.89)

Nahlásil uživatel 2026-09-23: „myslím, že stroje se nám nepropisují do plánu."
**Měl pravdu a příčina byla tvrdá:** plán odvozuje objekty z pole **„Místo
provádění revize" (`f_misto`)**, jenže u stroje technik vyplňuje **kartu
stroje** — název a *Umístění*. Když „Místo provádění kontroly" nechal prázdné,
zpráva **neměla klíč a `planRadky()` ji MLČKY přeskočila** — v tabulce
nepřibyl ani řádek. Ověřeno pokusem: skutečná zpráva o stroji s vyplněným
strojem a prázdným místem dala **0 řádků plánu**.

**Zákeřné na tom je, že archiv umístění stroje ukazuje** (`archivMistoBunka`,
v9.47 — „Konvektomat / NS 301 / Budova M4 – kuchyně"), takže zpráva vypadala
vyplněně. Jen to není pole, ze kterého plán čte.

### Objektem plánu je každý stroj, ne místnost

Rozhodnutí uživatele 2026-09-23 („byl by tam název stroje v objektu a ten si
dám do budovy kuchyně"). Sedí to s **NV č. 378/2001 Sb.**: kontrola se dělá
**u každého stroje** nejméně jednou za 12 měsíců, takže termín se musí hlídat
po strojích. Slitý řádek „Budova M4 – kuchyně" se značkou **T** by neřekl,
který ze šesti strojů je na řadě.

- **`planKliceZpravy(z)` vrací SEZNAM objektů**, ne jeden klíč — zpráva
  v režimu „soubor strojů" se rozpadne na **řádek za každý stroj** a všechny
  dostanou datum i termín z té jedné zprávy. `planKlicZpravy()` zůstala jako
  obal vracející první klíč.
- **Klíč stroje má prefix `stroj:`** (`stroj:<název>|<umístění>`). Bez něj by
  stroj „Kuchyně" splynul s místností „Kuchyně" do jednoho řádku. Umístění je
  součástí klíče, takže **dva Konvektomaty v různých halách jsou dva objekty**.
- **Zpráva o stroji bez vyplněného stroje se chová postaru** — podle místa.
  Kdo má v archivu staré zprávy s vyplněným místem a prázdnou kartou stroje,
  nic mu z plánu nezmizí.
- **Umístění se ukazuje vedle názvu** (`r.popis`, šedě, `.plan-popis`) —
  dokud si technik stroj nezařadí do budovy, jinak by dva „Konvektomaty"
  nešlo rozeznat. Jde i **do tisku plánu**: podle papíru se objíždí areál
  a „Konvektomat" bez budovy je na listu k ničemu.
- **Hledání nad plánem umí i umístění**, ne jen název a číslo.
- Zařazení do budovy dělá technik **myší** (`planPresunout`), objekt se tím
  stane vlastním (`planZajistitObjekt`) a **klíč si nese dál**, takže se
  s další kontrolou téhož stroje spáruje.
- **Elektro, LPS i spotřebiče zůstaly na místě provádění** — u nich je objektem
  budova a víc typů zpráv v ní sdílí jeden řádek (test to hlídá zvlášť).

### Třetí volba rozbalení: jen provozovatele

Přání uživatele u téhož zadání: „jde jen vše zabalit a vše rozbalit, chce to
třetí možnost." V liště je teď **⊞ vše · ⊡ jen provozovatele · ⊟ nic**
(`planUroven()`). Sbalená budova ukazuje **souhrn termínů všeho, co je pod
ní**, takže je to ten pohled „vidím areál po budovách" — u stovky strojů je
rozbalený seznam nepoužitelně dlouhý a úplně sbalený zase neřekne nic.
Nezařazené objekty zůstávají otevřené, jinak by po zařazení prvního stroje
vypadal plán prázdně.

**Do Novinek to NEJDE** — plán je podle pravidla z oddílu „Plán revizí"
jen pro uživatele a jednoho kolegu.

Test: `test-plan-stroje.js` (20 kontrol — skutečná zpráva o stroji s prázdným
místem, soubor tří strojů = tři řádky, elektro téhož místa zůstane vlastním
řádkem, dva stejné názvy na různých místech, zpráva bez vyplněného stroje
postaru, prefix klíče, hledání podle umístění, zařazení do budovy, všechny tři
volby rozbalení, a že elektro + LPS + spotřebiče vycházejí beze změny).

## Karta v Novinkách k přenosu zpráv (v9.88)

Uživatel schválil 2026-09-22 („přidej"). Karta k **v9.87** — výběr v archivu,
„📤 Soubor pro kolegu", přetažení přijatého souboru do okna, dotaz na přepsání,
ZPĚT a hromada jednotlivých souborů naráz. Poznámka pod čarou říká, **proč se
převzatá zpráva uloží jako dokončená** a že balík si stav nese vlastní — to je
jediná věc, která technika může překvapit.

**Kontrola „karta k hromadným operacím je úplně nahoře" (`hromIdx === 0`) byla
zastaralá a nebyla to chyba programu** — nová karta ji posunula. Je to **počtvrté
tatáž past** (v9.58, v9.71, v9.84, teď), přestože se pokaždé opravovala jen ta
jedna kontrola, která zrovna spadla. Přepsáno na skutečný nárok (nad kartou nic
staršího, pod ní nic novějšího), takže ji příští karta už nerozbije.

**V Novinkách se nikdy nesmí pinovat pozice ani konkrétní datum — a platí to
i pro kartu, kterou zrovna přidáváte.** Když se přidává nová karta, rovnou se
musí projít kontroly té předchozí.

Test: `test-novinky.js` (44 kontrol — nově datum v atributu i v titulku, časové
pořadí a šest kusů obsahu nové karty).

## Přenos vybraných zpráv do souboru a zpátky (v9.87)

Přání uživatele 2026-09-22 k liště hromadných operací: „vyberu zprávy jaké
chci a přidali bychom tam uložit jako soubor pro přenos na jiné zařízení nebo
kolegovi, co už máme přímo ve zprávě. Využilo by se, když mi kolega pošle jen
dvacet posledních zpráv, **než jen po jedné** — a klidně ať uloží dvacet
jednotlivých souborů."

Tlačítko **„📤 Soubor pro kolegu"** v liště výběru nad archivem (stejný název
i vzhled jako u Plánu revizí, ať se technik neučí dvoje pojmenování).

### Jeden balík místo dvaceti souborů

Uživatel dvacet souborů připustil, ale **smysl celé věci je „ne po jedné"** —
takže se ukládá **jeden soubor** `Zpravy_20_RRRR-MM-DD.json`
(`_format: 'revize-el-zpravy'`). Kolega ho otevře jedním „📂 Načíst"
a má všech dvacet zpráv v archivu. Dvacet příloh v mailu a dvacet otevření
by bylo přesně to, čemu se mělo předejít.

- **V balíku jsou CELÉ POLOŽKY ARCHIVU, ne jen `data`.** Veze se tím stav
  dokončenosti, připnutí, `predchudce_uid` (řetěz revizí) i čas uložení.
  Kdyby se posílalo jen `data` (jako u jedné zprávy z formuláře), musel by
  program stav na druhé straně vymyslet.
- **Exportuje se KOPIE, do archivu se nesahá.** Starší záznamy `uid` nemají
  a přidělit jim ho při exportu by byl zápis do dat za zády uživatele —
  past z v9.39. Kopie v souboru uid dostane, originál zůstane, jak byl.
- Hláška po uložení říká **počet i velikost** souboru (zprávy s fotkami
  závad mají megabajty, ať to není překvapení v mailu).

### Načítání jde ROVNOU DO ARCHIVU, ne přes formulář

`nacistData()` umí jednu zprávu a otevře ji — dvacet zpráv by se přepsalo
jedna přes druhou. `zpravyImportDavka()` proto skládá položky rovnou do
`archiv`, se stejnými pravidly jako hromadné mazání:

- **Ptá se dvakrát, ne jednou.** První dotaz jmenuje počty (nových / už
  v archivu / vynechaných), druhý řeší **přepsat × nechat stávající** —
  dohromady tři možné konce včetně úplného zrušení. Jeden `confirm` by
  nabídl jen dva.
- **Identita je `uid`, ne ev. číslo** (pravidlo z `saveToArchiv`) — kolegova
  čísla se s mými klidně potkají a duplicitní ev. číslo program dovoluje.
- **Právě otevřenou zprávu import vynechá** a řekne to: formulář ji drží
  v paměti a první další uložení by ji vrátilo (totéž jako u ✕ a hromadného
  mazání).
- **Vzít zpět jde celé načtení** — před dávkou se schová kopie pole `archiv`
  a ZPĚT ji vrátí. U dvaceti cizích zpráv je omyl drahý.
- **Pořadí ze souboru zůstane i na čele archivu** — vkládá se odzadu.

### Dvacet jednotlivých souborů taky projde

Kolega může poslat i dvacet samostatných zpráv (tak se ukládaly dosud).
**Přetažení víc souborů naráz** i **výběr víc souborů v „Načíst"**
(`<input multiple>`) je proto sesbírá a pustí **jednou dávkou** touž cestou.

- Rozbitý soubor dávku neshodí — přeskočí se a řekne se, kolik jich bylo.
- **Samostatná zpráva se uloží jako DOKONČENÁ** (`stav: ''`), ne rozpracovaná:
  soubor zprávy je zpráva, která už byla vydaná, a po převzetí dvaceti cizích
  by archiv svítil samá „rozprac.". Kdo ji chce dodělat, vrátí ji mezi
  rozpracované tlačítkem 🔨. **Balík si stav nese vlastní**, takže vlastní
  rozdělaná zpráva přenesená mezi svými zařízeními zůstane rozpracovaná.
- **Jediný přetažený soubor se chová přesně jako dřív** — otevře se ve
  formuláři. Dávková cesta se zapíná až od druhého souboru (hlídá test).

### Balík musí poznat KAŽDÁ cesta importu

Totéž pravidlo jako u `revize-el-plan` (v9.34, bod 4): `zpracovatZpravuData()`
(tlačítko Načíst), drag&drop i výběr víc souborů. Bez toho by balík propadl
do `nacistData()` a program by ho otevřel jako jednu prázdnou zprávu.

**Body 4–7 odsouhlaseného návrhu se tím NEDĚLALY** — štítek 📥 „převzatá",
`puvod: 'import'` a vynechání cizích čísel z vlastní číselné řady čekají dál.
Tohle je jen přenos; kdo chce rozlišovat vlastní a cizí zprávy, řekne si.

Test: `test-prenos-zprav.js` (25 kontrol — obsah balíku, celé položky i se
stavem, načtení do prázdného archivu, pořadí, ZPĚT, opakované načtení
s přepsáním i bez něj, vynechaná otevřená zpráva, dvacet souborů naráz
i s rozbitým mezi nimi, a že jediná zpráva se pořád otevře ve formuláři).

## „Označit vše" označilo jen 25 z 27 a mlčelo o tom (v9.86)

Nahlásil uživatel 2026-09-22 se snímkem vyfiltrovaných strojů: „Pokud dám
filtr třeba pouze stroje, ukáže se pouze 25 záznamů. Když dám vybrat vše, tak
se nevyberou všechny stroje, ale jen ty viditelné — tak nevím, jestli to není
chyba, já jsem se nechal nachytat 🙂. Pokud se zmáčkne zobrazit dalších 2, lze
je potom označit, jen se to nesmí přehlédnout 🙂."

**Chování bylo správně, ale program o něm mlčel.** Archiv ukazuje **prvních
25** zpráv (`__archivLimit`) a zaškrtávátko v hlavičce označí **jen zobrazené
řádky** — to je záměr z v9.83 a zůstává: v archivu můžou být stovky zpráv,
které technik nevidí, a „označit vše" následované 🗑 by bylo neštěstí.
Jenže počítadlo nad seznamem hlásilo **27 z 40**, v tabulce bylo 25 řádků
a lišta pak „25 zpráv označeno" — a nic to nedalo do souvislosti. **Tichý
rozdíl mezi „co filtr našel" a „co je vidět" je ta past**, ne samo omezení.

Řeší to tři věci najednou, schválně víc než jedna:

1. **`__archivSkryte`** — klíče zpráv, které filtru vyhovují, ale nevešly se
   do dávky. Plní se při každém překreslení, hned vedle `__archivPoradi`.
2. **„➕ Vybrat i zbývající N" v liště výběru** (`archivVybratSkryte`) —
   dobere je **A ROVNOU JE UKÁŽE** (zvedne `__archivLimit`). Výběr, na který
   se technik nemůže podívat, by byl horší než ten neúplný: u 🗑 Smazat
   a ✓ Dokončit musí být vidět, čeho se to týká. Tlačítko je v liště, dokud
   něco zbývá — **tohle je ta „nepřehlédnutelnost", kterou si uživatel přál**.
3. **Hláška hned po „označit vše"** s týmž tlačítkem v ní (9 s). Řekne
   **kolik jich filtru vyhovuje**, ne kolik zbývá — číslo z počítadla nad
   seznamem, takže si to technik spojí: „Označeno 25 zpráv ze seznamu —
   filtru jich vyhovuje 27. Zbytek se do seznamu nevešel."
   Skloňování se dělá **přes `pocetZpravSklon()` a holé číslo** — „filtru
   vyhovuje ještě 2 zprávy" je špatně česky a shoda přísudku s číslovkou
   (1 / 2–4 / 5+) by si vyžádala třetí tabulku.
4. Pod tlačítkem „▼ Zobrazit dalších" je navíc věta **„Zobrazeno 25 z 27 —
   zaškrtávátko v hlavičce označí jen zobrazené."** Kdo doroluje na konec,
   dozví se to i bez výběru.

- **Vejde-li se seznam celý, nic z toho se neukáže** a „označit vše" se chová
  přesně jako dřív — žádná hláška, žádné tlačítko navíc (hlídá test).
- Dobírají se **jen zprávy z právě nastaveného filtru**, ne celý archiv.
- Prázdný výsledek filtru `__archivSkryte` vynuluje a zavolá
  `archivListaVyberu()` — jinak by po zúžení filtru zůstalo v liště viset
  tlačítko slibující zprávy, které seznam nemá.

Test: 13 kontrol v `test-hromadne.js` (41) — fixtura 27 strojů + 4 elektro
zprávy stavěná **přímo do archivu**, ne formulářem (27× `novaZprava()` by
test natáhlo o půl minuty).

## „Zdroj el. proudu" a „Ochrana před úrazem" u stroje (v9.85)

Dotaz uživatele 2026-09-23 se snímkem titulky zprávy o stroji, obě kolonky
zakroužkované: „tyhle okénka asi u kontrole stroje nemají být, ne?"

**Měl pravdu a bylo to horší, než jak to vypadalo.** Obě pole (`f_zdroj`,
`f_ochrana`) bydlí v kartě **`scard-vtez`**, kterou `novaZprava()` u strojů
i u LPS **schovává** (`(typ === 'elektro') ? '' : 'none'`). Technik je tedy
neměl kde vyplnit — a titulka je přesto tiskla, takže na zprávě o stroji
zůstávaly **navždy prázdné kolonky**. Program tiskl okénka pro údaje, které
sám nenabízí.

Věcně to sedí taky:

- **Zdroj el. proudu** (ČEZ / EG.D / vlastní trafostanice) je údaj
  o **budově**, ne o stroji. Odkud je stroj napájený, říká „napájeno
  z rozváděče", „předřazené jištění přívodu" a „přívodní kabel" o kus výš
  v Technických specifikacích.
- **Ochrana před úrazem** se u stroje popisuje v **kapitole 3** (technický
  popis — automatické odpojení, pospojování) a je i mezi zaškrtávacími
  volbami v kartě `scard-ochrana-char`, kterou stroje mají. Krátká kolonka
  na titulce k tomu nic nepřidává.

Obojí se proto **netiskne, když `isStrojePdf`**. „Síť", „Použité normy"
a „Datum kontroly" zůstávají; bez kolonky nad sebou nesmí „Síť" začínat
odsazením `margin-top:1mm`, jinak se srovná špatně s levým sloupcem.

**Elektro ani LPS se nedotklo** — `porovnani2.js` znak po znaku, LPS má
vlastní větev.

Test: 5 kontrol v `test-normy-stroje.js` (35) — karta se u stroje vůbec
nenabízí, ani jedna kolonka se netiskne, „Síť"/normy/datum zůstaly, a **že
u elektro revize obě kolonky dál jsou**.

### Fixtura v test-titulka-podpis.js přestala přetékat

Odebráním dvou kolonek se na titulce stroje uvolnilo místo, takže
„přeplněná titulka" z v9.82 **už nepřetekla** a kontrola na zmenšení spadla.
**Nebyla to chyba programu.** Při opravě vyšlo najevo, že fixtura beztak
netestovala, co si myslela: sypala dlouhý text do **`f_zhodnoceni`**, jenže
do titulky jde **`f_posudek_vlastni`** (přepsání posudku z panelu tisku) —
`f_zhodnoceni` si program skládá sám a delší text v něm výšku titulky
nezměnil. Přetékání tedy dělal jen dlouhý seznam norem. Opraveno na
`f_posudek_vlastni`; zmenšování teď opravdu nastane u strojů i u elektro.

## Filtr typu nad archivem se skládá z TYPY_ZPRAV (v9.84)

Pokyn uživatele 2026-09-22 („dodělej filtr typu nad archivem"). Filtr měl
`<option>` **napsané ručně v HTML** — Elektro / LPS / Stroje — a při přidání
čtvrtého typu (spotřebiče, v9.67) se na ně zapomnělo. Technik si je proto
nemohl vyfiltrovat, přestože je archiv normálně ukazuje.

`refreshArchivTypOptions()` je teď generuje **z `TYPY_ZPRAV`**, takže pátý typ
se doplní sám. **Přesně to říká oddíl „Typy revizních zpráv": co se nevygeneruje
z tabulky, to se dřív nebo později zapomene.** Postranní archiv to tak dělá už
od v9.59; hlavní archiv to dohnal až teď.

- **Pořadí se bere z tabulky, ne z archivu** — jinak by se volby přeskládaly
  podle toho, jaké zprávy zrovna existují.
- Zvolený typ **přežije překreslení** (zachová se jako u filtru let).
- Test: 4 kontroly v `test-hromadne.js` (nabídka i pořadí proti `TYPY_ZPRAV`,
  že výběr opravdu zúží seznam, a že se volba překreslením neztratí).

## Karta v Novinkách k hromadným operacím (v9.84)

Uživatel schválil 2026-09-22 („dej do novinek"). Karta k **v9.83** —
zaškrtávátka v archivu, tisk jednostranně/oboustranně s prázdnou zadní stranou,
hromadné dokončení a mazání se ZPĚT, Shift pro úsek. Zmiňuje i doplněný filtr
typu.

**Dvě kontroly v `test-novinky.js` byly zastaralé a nebyla to chyba programu:**
pinovaly kartu ke spotřebičům jako „mezi dnešními" (`index <= 1`) a tvrdily, že
nejnovější datum v Novinkách je 2026-09-17. Nová karta obojí posunula. Přepsáno
na **skutečný nárok**, který přežije i příští kartu:

- nad kartou ke spotřebičům nesmí stát nic staršího a pod ní nic novějšího,
- maximum přes všechny karty musí sedět **s kartou na čele** (z toho maxima se
  odvozuje pulsování 📰, takže je to ta vlastnost, na které záleží).

Je to potřetí tatáž past (v9.58, v9.71, teď): **v Novinkách se nikdy nesmí
pinovat pozice ani konkrétní datum.**

## Hromadné operace v archivu — tisk, dokončení, smazání (v9.83)

Přání uživatele 2026-09-22: „v seznamu by bylo dobré mít zaškrtávací políčko
a po zaškrtnutí více zpráv by byla nahoře možnost na výběr → jednostranný /
oboustranný tisk (při oboustranném se musí předlohy připravit tak, aby nebyly
dvě různé zprávy na jednom listu). Potom hromadné uzavření vybraných zpráv
nebo vymazání s možností vzít smazané zpět."

Vzor je **výběr v Plánu revizí** (`__planVybrane`) — stejná mechanika i stejná
lišta (`.plan-hromadne` a `.archiv-hromadne` sdílejí jedno CSS pravidlo), aby
se technik neučil dvoje ovládání.

### Oboustranně = každá zpráva začíná na NOVÉM LISTU

To je jádro celé věci. Má-li zpráva **lichý počet stran**, doplní se za ni
**prázdná zadní strana** — jinak by na jednom papíře skončil konec jedné
zprávy a začátek druhé, což u revizních zpráv nejde (každá se předává
a podepisuje zvlášť).

- Prázdná strana **přebírá orientaci** poslední strany zprávy (`a4-landscape`
  u seznamu spotřebičů), jinak by se list nespároval.
- **Je na ní napsané „(záměrně prázdná strana)"** — čistě prázdný list vypadá
  jako chyba tisku. Test to hlídá.
- Test nekontroluje počty od oka: rozdělí náhled podle titulních stran
  a ověří, že **každý blok má sudý počet stran**.

### Tisk si zprávy půjčuje DO FORMULÁŘE

Jiná cesta není: `generujPDF()` skládá stránky z `getData()`, tedy z toho, co
je právě ve formuláři. Dávka proto pro každou vybranou zprávu zavolá
`nacistData()`, vykreslí ji a **naklonuje hotové stránky** do vlastní obrazovky
`#screen-hromadny-pdf`. Z toho plynou tři věci:

1. **`saveToArchiv()` se po dobu dávky NESMÍ spustit.** `generujPDF()`
   i `spotrebiceNahled()` na konci ukládají — archiv by se kvůli pouhému tisku
   přeskládal a každá zpráva by dostala nový čas uložení. Řeší to jediný řádek
   **přímo v `saveToArchiv()`** (`if (window.__hromadnyTisk) return true;`), ne
   hlídání na pěti místech. Test to ověřuje počtem i čísly zpráv v archivu.
2. **Stránkování běží až v `requestAnimationFrame`**, takže se na ně musí
   počkat — na konci toho bloku je jednorázové ohlášení `__pdfHotovoCb`. Hádat
   časovačem, za jak dlouho to doběhne, by u dlouhé zprávy selhalo; pojistka
   15 s je jen proti zaseknutí, ne čekání nadarmo.
3. **Jde to přes `attemptLeaveForm()`** — rozpracovaná zpráva musí projít
   dialogem Zůstat / Zahodit / Uložit, protože ji tisk ve formuláři přepíše.

Spotřebiče mají vlastní renderer (`spotrebiceNahled`), takže se v dávce větví
podle `D.typ` — jinak by se nevykreslily vůbec.

### Výběr se drží přes `uid`, ne přes index

Index se mazáním posouvá. Starší záznamy uid nemají, ty mají náhradní klíč
`#pořadí` — **data se kvůli výběru nepřepisují** (uid dostanou až při otevření
zprávy; zápis do archivu za zády uživatele je past z v9.39). Klíč se na záznam
přeloží **až při akci**, ne při zaškrtnutí.

- **Mazání jde OD NEJVYŠŠÍHO INDEXU** — jinak by se po prvním smazání ostatní
  indexy posunuly a zmizelo by něco jiného. Vracení ZPĚT naopak od nejnižšího,
  ať každá sedne na své místo (test porovnává celé pořadí).
- **Otevřenou zprávu hromadné mazání vynechá** a řekne to — formulář ji drží
  v paměti a první další uložení by ji vrátilo (totéž pravidlo jako ✕
  v postranním archivu, v9.66).
- **Zaškrtávátko v hlavičce označí jen PRÁVĚ ZOBRAZENÉ řádky**, ne celý archiv
  — v něm může být stovka zpráv, které technik nevidí.
- Starší revize v rozbaleném řetězu zaškrtávátko nemají (jen prázdná buňka, ať
  sedí sloupce) — vybírá se z hlavního seznamu.
- Výběr **přežije překreslení archivu** (filtr, uložení jiné zprávy) a ruší se
  až po provedené akci.

### Vzít zpět jde i u dokončení

Uživatel chtěl ZPĚT u mazání; dostalo ho **i hromadné dokončení**, protože
vracet dvacet zpráv ručně tlačítkem 🔨 je stejná otrava jako je mazat. Je-li
mezi dokončenými **právě otevřená zpráva**, zamkne se i formulář
(`setFormReadOnly`) — jinak by archiv tvrdil „dokončená" a technik do ní dál psal.

### Sloupec navíc rozbil test, který si buňky počítal

`test-archiv-stroj.js` sahal na `tr.children[2]` a `children[3]` (ev. číslo
a místo). Zaškrtávátko je posunulo o jedna a spadlo 11 kontrol — **nebyla to
chyba programu**, je to táž past jako s kartami v Novinkách hledanými podle
indexu (v9.58). Buňky proto dostaly **`data-archiv-ev` a `data-archiv-misto`**
a test je hledá podle nich. Příští sloupec už nic nerozbije.

Test: `test-hromadne.js` (25 kontrol — zaškrtávátka, lišta, označit vše,
přežití překreslení, obojí tisk včetně sudých bloků a popisu prázdné strany,
že tisk nepřepíše archiv, dokončení i mazání včetně ZPĚT a vynechané otevřené
zprávy).

~~Známý nedodělek: filtr typu nemá volbu Spotřebiče.~~ **Doděláno ve v9.84**
— viz oddíl výš.

## Titulní strana přetékala přes patičku a uřízla PODPISY (v9.82)

Nahlásil Jiří Roubalík 2026-09-21 („chyba zobrazení, první strana"): na
titulce zprávy o stroji byla podpisová okénka uříznutá a popisky
**„podpis provozovatele" / „podpis kontrolního technika" zmizely pod čarou
patičky**.

**Příčina: titulka se jako jediná NIKDY nedělí** (`a4-titulni` — dělit
titulní stranu nemá smysl). Ostatní strany rozdělí stránkovač, ale titulce
dá `.a4-content{flex:1}` **jen zbylé místo** — a je-li obsahu víc (víc
zaškrtnutých norem, delší celkový posudek), prostě přeteče **přes patičku**.
Stránka se nezvětší, protože flexová výška obsahu se nepočítá z jeho
skutečné výšky.

Řeší to **`titulkaVejit()`**: po stránkování změří, kolik místa nad patičkou
zbývá, a když obsah přetečá, **zmenší ho v poměru** (`transform: scale`,
`width` se o tentýž poměr zvětší, takže šířka vyjde zpátky na 100 %) —
stejná technika jako u protokolu spotřebičů (v9.69).

- **Radši o procento menší písmo než chybějící podpis.** Bez podpisu je
  revizní zpráva neplatný papír; zmenšení o pár procent nikdo nepozná.
- **Volá se až na KONCI `requestAnimationFrame` bloku** v `generujPDF()` —
  přečíslování stran mění text v hlavičce i „Počet listů", takže výška
  titulky je známá teprve pak. A musí to být po `showScreen('pdf')`, jinak
  vrátí měření nuly (stará past).
- **Když se obsah vešel, nesahá se na nic** — `transform` se vůbec
  nenastaví, takže běžná zpráva vypadá na chlup stejně jako dřív
  (`porovnani2.js` znak po znaku).
- **Ověřeno, že to projde i přes `html2canvas`** — zmenšený obsah se do PDF
  vykreslí správně (canvas vyexportován a prohlédnut, ne jen změřené DOM).
- Dolní mez zmenšení je **70 %** — pojistka proti nesmyslu, tolik obsahu se
  na titulku nikdy nedostane.

Test: `test-titulka-podpis.js` (10 kontrol — běžná titulka se nezmenšuje,
přeplněná ano, oba popisky zůstanou celé nad patičkou, šířka se nezuží,
u elektro revize totéž). **Ověřeno, že na kódu před opravou spadne.**

### Pole zprávy zmizelá u strojů — STARÁ VERZE, ne nová chyba

Jiří současně hlásil, že po zkopírování stroje nejde editovat ev. číslo,
místo provádění, zahájení ani vypracování. Je to **přesně chyba opravená
ve v9.75** (protokol spotřebičů si půjčil pole a nevrátil je). Ověřeno
pokusem: na commitu v9.74 se symptom **reprodukuje na všech cestách**
(otevření stroje z archivu, ⧉ kopie stroje, ⧉ kopie zprávy, 🔗 navázání),
na aktuálním kódu ani na jedné. **Kolega měl v prohlížeči starší build.**

Proto přibyla **záchranná síť, ne další oprava**: `switchTab()` u každého
přepnutí záložky zavolá `spotrPrenosPoli(false)`, pokud otevřená zpráva
není o spotřebičích. Kdyby se pole do protokolu dostala jakoukoli budoucí
cestou, technik je dostane zpátky **jedním klepnutím**, ne až po načtení
stránky. Hlídá to kontrola v `test-spotrebice.js` (118 kontrol), která si
staré chování nasimuluje násilím.

## Popis zmizel u strojů i u elektro revize (v9.81)

Nahlásil uživatel 2026-09-21 se snímkem kapitoly 3 zprávy o stroji:
„v záložce 2. stroj nelze žádný popis editovat" — přitom PDF tiskne
**„Doplňte v záložce 2. Stroj."**, takže program posílal technika na místo,
kde nic nebylo.

**Karta „A. Rozsah a popis" a „Dokumentace" se schovávaly JEDNOSMĚRNĚ.**
U spotřebičů se do nich napsalo `display:none` (v protokolu dle
ČSN 33 1600 ed.2 nejsou) a **nikdo je už nevracel**. Stačilo tedy jednou
otevřít zprávu o spotřebičích a od té chvíle chyběl popis:

- u **strojů** v záložce 2. Stroj (odtud hlášení),
- a stejně tak **u ELEKTRO revize** v záložce „A. Popis" — tam si toho
  uživatel ještě nevšiml.

Po načtení stránky se to samo spravilo (formulář se staví z HTML znovu),
takže se to chovalo jako záhada. **Data se neztrácela** — pole jen nebylo
vidět; co už bylo napsáno, se dál tisklo.

Ostatní karty (`scard-napetova`, `scard-ochrana-char`, `scard-vtez`,
`scard-d1/d2/d3`) mají **vlastní předpis pro každý typ**, takže se samy
vracely. Ty dvě ne, proto jsou teď ve vlastním cyklu s **oběma větvemi**
(`(typ === 'spotrebice') ? 'none' : ''`).

**Poučení — totéž už bylo ve v9.75:** cokoli, co se u jednoho typu zprávy
schová nebo přestěhuje, **musí mít i cestu zpátky**. „Schovej u X" bez
„ukaž u ostatních" je vždycky chyba, protože formulář je jeden pro všechny
typy a přežije přepnutí.

**Test hlídal jen `scard-napetova` a `scard-vtez`** — tedy právě ty karty,
které svůj předpis měly. `test-spotrebice.js` (116 kontrol) proto nově
kontroluje i popis a dokumentaci, a to **u obou typů** (elektro i stroje)
a včetně toho, že je pole opravdu **editovatelné** (vidí se `.rich-edit`,
ne jen `<textarea>` držící hodnotu). Ověřeno, že test na starém kódu
**spadne** — jinak by to byla jen další kontrola, která nic nehlídá.

### Nápověda v poli zůstávala od elektro revize

Vyšlo najevo při prohlížení opravené karty: v poli „Popis elektrického
zařízení stroje" svítila šedá nápověda **„Přívod pro elektroinstalaci je
proveden kabelem…"**. `richZapniPole()` si `placeholder` **jen jednou opísala**
do `data-placeholder` editoru, takže pozdější změna podle typu zprávy se
do něj nedostala — popisek už byl správně („Popis elektrického zařízení
stroje"), ale nápověda uvnitř ne.

Opraveno **stejně jako u `.value`**: `placeholder` je na té `<textarea>`
odchycený přes `Object.defineProperty` a přepisuje i `data-placeholder`
editoru. Týká se to **všech rich polí naráz** (`data-term-ph`
v `aplikovatPojmy`, nápovědy podle podtypu v `nováZpráva`), takže to není
záplatka na jedno pole.

**Popis u stroje smýsl má** (uživatel se ptal): je to kapitola 3
„Technický popis elektrického zařízení stroje" — hlavní vypínač, ochrana
před úrazem, ovládací obvody, kryty a blokování, motory, značení. Celý
text umí vložit magické tlačítko jedním klepnutím (`POPIS_STROJE`).

## Všechny protokoly do jednoho PDF + tlačítko na kraji řádku (v9.80)

Pokyn uživatele 2026-09-18 (se snímkem se žlutou šipkou): „to generování mi hoď
na kraj, jak jsem znázornil. Kam dáme tlačítko na vygenerování všech do jednoho
pdf?"

### 📄 patří až za ⧉ a ✕

Pořadí v řádku je teď **⧉ ✕ … 📄** — úpravy seznamu vlevo, generování
protokolu až na kraji, oddělené mezerou (`.sp-del .sp-x-pdf{margin-left:.5rem}`,
sloupec `<col>` 68 → 84 px). Je to **jiný druh akce** než úprava řádku, takže
nemá sedět mezi nimi. Test měří skutečné souřadnice (nejpravější tlačítko
+ mezera), ne jen pořadí v HTML.

### Hromadný protokol je TŘETÍ REŽIM téhož náhledu

`__spotrRezim` má nově tři hodnoty: `seznam` (na šířku) · `jeden` · **`vsechny`**
(každý spotřebič jedna strana na výšku, všechny v jednom souboru — vzor ILLKO
Studio „Strana 1 z 5"). Kreslí to **táž `spotrJedenHtml()`**, takže se
jednotlivý a hromadný protokol nemůžou rozejít; lišta, tisk i ukládání jsou
společné a liší se jen název souboru (`Protokoly_spotrebicu_…`).

**Tlačítko je v liště nad náhledem, ne ve formuláři** — tam už jsou 🖨️ a 💾,
které pro hromadný protokol platí beze změny, a je hned vidět, co se vlastně
uloží. **Je to JEDNO tlačítko, ne dvě:** ze seznamu nabízí „📄 Protokoly po
jednom", odkudkoli jinud „📋 Zpět na seznam" (`spotrebiceRezimBtn()`). Tim se
zároveň **spravila cesta zpátky z protokolu jednoho spotřebiče** — dosud se
z něj dalo odejít jen do formuláře.

- **`spotrZpetZapamatovat()`** — `__spotrZpet` se přepíše jen tehdy, když se
  přichází odjinud než z `screen-spotrebice-pdf`. Bez té podmínky by přepnutí
  režimu nastavilo návrat na tentýž náhled a šipka „Zpět do formuláře" by
  přestala fungovat. Test to hlídá po každém přepnutí.
- Patička **„Strana i / N"** je jen u hromadného režimu — u jediného protokolu
  by „Strana 1 / 1" byla šum. Sedí absolutně u spodní hrany (`position:relative`
  na straně), ne v toku textu: obsah protokolu je kratší než strana.

**Do Novinek NEJDE** — uživatel kartu 2026-09-18 odmítl („ne"). Nabídl jsem mu
znění, rozhodl se proti; **příště to už znovu nenabízet.**

Test: `test-jeden-spotrebic.js` (53 kontrol) — nově pořadí i souřadnice tlačítek,
strana na spotřebič, každý proud na svém řádku i v hromadném režimu, číslování
stran, název souboru, přepnutí tam i zpět a že se šipka Zpět nerozbila.

## Kolonka „Dodavatel" v protokolu spotřebiče (v9.79)

Dotaz uživatele 2026-09-18: „tady v okénku dodavatel si nejsem jistý, jestli
tam mám být revízák, jestli to není pro někoho jiného — Jirka to okénko měl
prázdné."

**„Dodavatel" = kdo revizi DODAL, tedy kdo ji fakturuje — ne dodavatel
spotřebiče.** Proto je u něj IČO a DIČ a proto stojí vedle kolonky „Revizi
provedl a protokol vystavil". Kolega ho má prázdný, protože je **zaměstnanec**
a spotřebiče reviduje vlastní firmě — nikdo nikomu nic nedodává.

Do v9.78 se tam psálo `t.firma || t.jmeno`, takže **jméno technika se vypsalo
vždycky** — i tomu, kdo nefakturuje.  `spotrJedenHtml()` se proto ptá na obojí:

1. vyplněná **firma** z profilu („Název firmy, pokud fakturujete přes firmu"),
2. jinak **jméno technika, ale JEN když má v profilu IČO** — OSVČ fakturuje
   na sebe, takže dodavatelem je on sám,
3. jinak **prázdno** — zaměstnanec. Popisky IČO / DIČ zůstanou, aby šlo
   okénko dopsat rukou.

**Prázdná kolonka je lepší než vymyšlený dodavatel** — je to údaj
o obchodním vztahu, ne o technikovi, a ten je v protokolu vedle v kolonce
„Revizi provedl". Týká se to **jen protokolu jednoho spotřebiče**; seznam
ani ostatní typy zpráv tuhle kolonku nemají.

Test: `test-jeden-spotrebic.js` (40 kontrol) — všechny tři větve a k tomu, že
jméno technika zůstává v kolonce „Revizi provedl" i tehdy, když je dodavatel
prázdný.

## Znaky, které se na klávesnici nenapíšou — ≤ ≥ Δ (v9.77)

Pokyn uživatele 2026-09-18: „u strojů a spotřebičů technici nevědí, jak se
píše na klávesnici menší, větší, nebo rovno, delta In." Nápovědy v buňkách
ty znaky ukazují (`≤ IΔn (např. 18)`, `≥ 1`, `>19,9`), ale technik je neumí
napsat.

**Plovoucí lišta `#txt-lista` se na to použít NESMĚLA.** Má Ω µ ° ± ² Δ, ale
uživatel ji 2026-08-31 výslovně odmítl mimo souvislý text („zobrazuje se to
skoro všude a pěkně mě to štve"). Řešení proto nesmí nic překrývat.

Dvě cesty, každá pro jiného člověka:

1. **Pevný proužek POD tabulkou** (`symbolyProuzekHtml()`), u tlačítek, která
   tam už jsou: `≤ ≥ > Δ Ω ± °`. Nikde nepřekáží, nic nepřekrývá a hlavně
   **je vidět** — technik se nemusí ptát, jak se ten znak píše. Je
   u **měření strojů** a u **protokolu spotřebičů**; u kontrol strojů ne,
   tam je výsledek rozbalovátko.
2. **Psaní zkratkou** — `<=` → `≤`, `>=` → `≥`, `+-` → `±`. Kdo nechce sahat
   po myši, prostě píše.
   - **Jen interpunkce, nikdy písmena.** V číselné buňce se `<=` jinak
     vyskytnout nemůže, takže se nedá nic pokazit; kdyby se přepisovalo
     třeba `Idn` → `IΔn`, hrozilo by, že to sežere legitimní text.
   - **Samotné `>` se NEPŘEPISUJE** — `>19,9` je běžný zápis přesahu rozsahu
     měřáku a je i ve vzoru od kolegy. Test to hlídá.
   - Kouká se **jen na dva znaky před kurzorem**, takže se zbytek pole
     nikdy nezmění.

- **Platí to JEN v těch dvou tabulkách** (`symboleVhodne()` = `<input
  type=text>` uvnitř `#stroje-mereni-hosty` nebo `#spotrebice-list`).
  V elektro revizi ani v běžných polích se nic nepřepisuje a proužek tam
  není — test obojí kontroluje.
- **Znak se vkládá NA KURZOR, ne na konec.** Tlačítka proto reagují na
  `mousedown` s `preventDefault` — na `click` by buňka ztratila kurzor dřív,
  než se stihne zjistit, kam znak patří, a vložil by se na začátek. Stejná
  past jako u lišty nad textovým polem (2026-08-20).
- Bez vybrané buňky se nic nestane potichu — program **poradí**
  („Klepněte nejdřív do buňky, kam se má znak vložit.").
- **Funkce na hlášky se jmenuje `showToast()`, ne `toast()`** — první verze
  na tom spadla.

Test: `test-symboly.js` (20 kontrol — obě tabulky, vložení na kurzor
i doprostřed textu, všechny tři zkratky, že `>19,9` přežije, že se mimo
tabulky nic nepřepisuje, že v PDF proužek není).

## Protokol spotřebičů kradl pole jiným zprávám (v9.75)

Nahlásil uživatel 2026-09-18: „jen u rozpracované zprávy elektro mi zmizelo
okénko pro místo revize, zahájení a vypracování zprávy." Na snímku chybělo
i **ev. číslo** a **termín příští revize** — u obou zůstalo jen tlačítko.

**Byla to přesně pole ze `SPOTR_PRENOS`.** Nezničila se — **odstěhoval si je
protokol spotřebičů**, který zůstal viset ve skrytém tabu `#tab-spotrebice`
z dřív otevřené zprávy o spotřebičích. `spotrObnovitOkoli()` na konci volá
`spotrPrenosPoli(true)` a to se ptalo jen na to, jestli přihrádky existují —
ne na to, jestli je otevřená zpráva o spotřebičích. Stačilo pak v elektro
revizi sáhnout na datum: delegovaný `change` zavolal `spotrLhutaZmena()` →
`spotrObnovitOkoli()` → a pole odletěla do skrytého tabu.

**Data se přitom NEZTRATILA** — `gv()` čte pole podle `id`, ať visí kdekoli,
takže uložená zpráva byla pořád v pořádku. Technik je ale neviděl a nemohl
je vyplnit. Po načtení stránky se to samo spravilo, protože se formulář
staví z HTML znovu.

Opraveno na čtyřech místech, schválně víc než jedním:

1. **`spotrPrenosPoli(true)` odmítne stěhovat, když `aktTyp !== 'spotrebice'`.**
   To je ta vlastní invarianta: pole smí v listu bydlet jen po dobu, co je
   otevřená zpráva o spotřebičích.
2. **`spotrObnovitOkoli()` se u jiného typu hned vrátí.**
3. **`spotrListZahodit()`** — při přepnutí na jiný typ se list **vyhodí**,
   takže nemá co krást. Pojistka uvnitř: zbylo-li v něm nějaké pole zprávy,
   list se nezahodí (radši ať visí, než aby se pole zničilo).
4. Delegovaný `change` u `f_sp_lhuta` dostal **stejnou podmínku na typ**,
   jakou už měl `f_zahajeni`.

Test: `test-spotrebice.js` (110 kontrol) — nově celé kolečko spotřebiče →
elektro → práce v elektro zprávě → otevření zprávy z archivu, pokaždé
s kontrolou, **kde pole fyzicky jsou** a že jsou vidět. Volá i
`spotrObnovitOkoli()` a `spotrPrenosPoli(true)` **napřímo**, aby chyba
neprošla jinou cestou, než jakou se na ni přišlo.

**Poučení pro další stěhování prvků:** `#stroje-blok` i protokol spotřebičů
stěhují skutečné prvky mezi místy. Takové stěhování **musí být podmíněné
aktivním typem zprávy na OBOU koncích** — „přihrádka existuje" není důvod
prvek přesunout.

## Našeptávání místa provádění z archivu (v9.74)

Pokyn uživatele 2026-09-18: „u kontroly strojů na titulní straně vyplňujeme
místo provádění kontroly — chtělo by to našeptávání místa z uložených kontrol
z archivu, **celého místa**."

**`f_misto` je `<textarea>`, takže nativní `<datalist>` NEJDE** (ten umí jen
`<input>`) — a jít to ani nemá: místo bývá víceřádkové („Hala 3 – lisovna /
SO 12") a nabídnout se má celé. Proto vlastní nabídka, stejný mechanismus
jako u voleb ve spotřebičích (v9.73), sdílí i CSS `.sp-volby`.

- **Dělá se to pro VŠECHNY typy zpráv, ne jen pro stroje.** Zprávy **téhož
  typu jdou první** (dělám-li kontrolu stroje, chci vidět haly, ne rodinné
  domy), uvnitř od nejnovější; zpráva jiného typu má u sebe štítek typu.
- **U každého místa se ukazuje i adresa** — dvě haly téhož jména v různých
  areálech se jinak nerozeznají. Hledat jde podle obojího.
- **`mistoKlic()` zahazuje diakritiku, mezery, pomlčky i tečky**, takže
  „hala3", „Hala 3" i „HALA-3" jsou totéž. Slouží k hledání **i k vyřazení
  duplicit** — stejné místo se nenabídne dvakrát. (Že „hala3" najde „Hala 3",
  napoprvé NEPLATILO a slíbil to jen komentář — našel to test.)
- **Prázdná adresa se doplní z téže zprávy, vyplněná se NEPŘEPÍŠE.** Patička
  nabídky to říká nahlas, ať to není překvapení.
- **Posluchače jsou DELEGOVANÉ na dokumentu**, ne navázané na pole —
  `f_misto` se u spotřebičů stěhuje do protokolu (`SPOTR_PRENOS`) a přímo
  navázaný posluchač by se s ním rozešel. Test to zkouší i v přestěhovaném
  poli.
- **Výběr jede přes `mousedown`, ne `click`** — než by klik doběhl, pole by
  ztratilo fokus, `blur` by nabídku zavřel a nevybralo by se nic.
- **Enter vybere jen s otevřenou nabídkou.** Bez ní musí v textarea dál dělat
  nový řádek — místo je víceřádkové. Test hlídá obojí.
- Nabídka se neotevře u **dokončené (zamčené) zprávy** ani při prázdném
  archivu.

**Do Novinek NEJDE** — rozhodnutí uživatele 2026-09-18: „zásadně to
neovlivňuje funkcionalitu, je to jen příjemné překvapení." Je to **užitečné
zpřesnění pravidla** z úvodu tohohle souboru: do Novinek nepatří jen opravy
chyb, ale ani **pohodlnosti, které nemění, jak se program ovládá**. Kdo pole
vyplňoval ručně, vyplňuje ho ručně dál; nabídka se sama objeví.

### Rolování kolečkem nabídku zavíralo (v9.76)

Nahlásil uživatel 2026-09-18: „když chci v tom nabídnutém seznamu zaskrolovat
kolečkem, tak zmizne, šipky fungují." Posluchač `scroll` je v **zachytávací
fázi** (`capture: true`), takže mu chodí i rolování z nabídky samé — a ta je
rolovatelná (`max-height:60vh; overflow:auto`). Zavírat se má **jen při
rolování stránky**, kdy by nabídka odjela od pole.

- Řeší to `rolovaniUvnitr(e, selektor)` — u rolování dokumentu je `e.target`
  **`document`, ne prvek**, takže se musí hlídat i existence `closest`.
- **Stejnou chybu měla i nabídka voleb ve spotřebičích** (v9.73) — vznikla
  kopií téhož posluchače. Opraveny obě naráz.
- Test to zkouší **skutečným kolečkem myši** (`mouse.wheel`), ne jen
  vyvolanou událostí, a ověřuje, že se obsah opravdu posunul.

Test: `test-misto-napoveda.js` (36 kontrol), `test-spotrebice.js` (112).

## Nápověda u voleb ve spotřebičích (v9.73)

Pokyn uživatele 2026-09-17: „jsem hlava děravá a potřebuju, aby u rozbalovacího
okénka namířil myší na jednotlivé třídy, aby se tam zobrazila nápověda, jaké
spotřebiče jsou jaká třída, ať vím, co tam dát, stejně tak u skupiny atd."

### Nativní `<option title>` na to NESTAČÍ

Bublinu u položky **rozbaleného** seznamu kreslí operační systém, ne stránka —
Chrome ji na Linuxu ani na Macu nezobrazí. Ověřeno, než se cokoli psalo.
Proto **vlastní nabídka** (`.sp-volby`), která u KAŽDÉ volby rovnou ukáže
vysvětlení: nic se nemusí hledat myší a funguje to i na dotykovém displeji.

- **`<select>` v DOM ZŮSTÁVÁ** a je pořád jediným držitelem hodnoty. Nativní
  popup se jen nepustí ke slovu (`preventDefault` na `mousedown`), takže sběr
  dat, Ctrl+D, procházení klávesnicí i tisk fungují **beze změny**.
- Nabídka bydlí v `document.body`, ne v listu — `overflow:hidden` na
  `.sp-sheet-wrap` (kvůli zmenšení listu) by ji jinak uřízl. Umísťuje se
  podle `getBoundingClientRect()` a **při nedostatku místa se překlopí nad
  buňku**.
- Zavírá se klepnutím jinam, Escapem i rolováním; šipky vybírají, Enter
  potvrdí. **Fokus je na nabídce**, takže se šipky neperou se `spotrKlavesa`
  (ta reaguje jen na `.sp-pole`).
- **`title` na `<select>`** říká, co v buňce je teď — tam nativní bublina
  funguje, protože visí nad prvkem, ne nad položkou popupu.
- Selecty mimo tabulku (lhůta v hlavičce, odběratel v liště) nemají třídu
  `sp-pole`, takže si nativní rozbalovátko drží.

**Past, kterou našel až test:** `spotrNabidkaOtevrit()` zapomněla přiřadit
`__spotrNabidka = box`, takže `spotrNabidkaZavrit()` neměla co zavřít —
nabídka nešla zavřít vůbec a při každém dalším otevření by v `body` přibyla
další. Testy na zavírání jsou proto tři (výběr, Esc, klepnutí jinam).

### Odkud se berou texty

- **Sestava, metoda, zkouška chodu a celkové hodnocení se PARSUJÍ Z LEGENDY
  protokolu** (`spotrLegendaMapa()` nad `SPOTR_VYSVETLIVKY`, položky 4) 5) 6)).
  Jeden zdroj pravdy: kdyby se text legendy upravil, nápověda se veze s ním
  a nemůžou se rozejít. Metoda se skládá **ze dvou položek „6)"** — vzor je
  má dvě, protože legenda pokračuje do dalšího sloupce.
- **Třída ochrany** (`SPOTR_TRIDY`) — I / II / III podle ČSN EN 61140,
  poznámka o prodlužovacích přívodech je z legendy, položka 8).
- **Skupina A–E** (`SPOTR_SKUPINY_VOLBY`) — ČSN 33 1600 ed.2 kap. 4.
  **Ověřeno proti plnému znění ČSN 33 1600 ed.2 + Z1 + Z2 (dávka 4 norem,
  2026-11-05)** — skupiny A–E (kap. 4), tab. 1 podle Z2 a vysvětlivky vzoru.
  Popisy jsou vlastními slovy, text normy se neopisuje.
- **Test hlídá, že žádná nabízená volba nezůstala bez vysvětlení** — přidat
  volbu do `SPOTR_SLOUPCE` a zapomenout na nápovědu tedy neprojde.

Test: `test-spotrebice.js` **103 kontrol**.

## Výrobní číslo přístroje se do protokolu nedostalo (v9.72)

Nahlásil uživatel 2026-09-17: „při vyplňování zprávy na spotřebiče se
nepropisuje výrobní číslo měřáku, který má technik uložený v nastavení."

`spotrPristrojeHtml()` sahala po **`p.vyrobni`**, ale klíč se jmenuje
**`vyrCislo`** (`collectPristroje()`, `STORE.pristroje`). Platilo to od v9.67.
Dvě škody, ne jedna:

1. sloupec „Výrobní číslo" zůstal prázdný, i když měl technik přístroj
   v profilu vyplněný,
2. **stejný překlep byl i ve filtru** `p.nazev || p.vyrobni || p.kalibrace`,
   takže přístroj zapsaný **jen výrobním číslem** se do protokolu nedostal
   vůbec.

Hlídají to čtyři kontroly v `test-spotrebice.js` (číslo na obrazovce, číslo
v PDF, číslo kalibračního listu, a že přístroj jen s výrobním číslem
nezmizí). **Nehlídat to jen na obrazovce** — formulář a PDF kreslí táž
funkce, ale filtr se projeví až na počtu řádků.

## Karta v Novinkách k číslování zpráv (v9.72)

Uživatel schválil 2026-09-17. Karta k **v9.62–v9.68** (předlohy, automatika,
tlačítko ⟳, řada per typ, roční reset, živá ukázka) — dosud žádnou neměla,
přestože je to nová volba v Nastavení, kterou bez upozornění nikdo nenajde.

**Karta výslovně říká „nic dělat nemusíte"** — to je celý smysl výchozí
hodnoty a uživatel na tom trval („defaultně to bude jak to je teď, ať není
nikdo překvapen"). Poznámka pod čarou upozorňuje na jedinou věc, která se
komu s pětimístnými čísly opravdu změnila: **„Navázat" na ně nově naváže.**

## Karty v Novinkách ke spotřebičům a k archivu (v9.71)

Uživatel schválil 2026-09-17 („novinky ano"). Dvě věci:

1. **Nová karta „🔌 Revize elektrických spotřebičů"** (`data-nov-datum`
   **2026-09-17**) — nový typ zprávy, lhůty, ovládání z klávesnice, ⧉ kopie
   řádku, podbarvení, místo vystavení.
2. **Karta k postrannímu archivu (v9.58) se OPRAVILA a doplnila.** Tvrdila
   „seznam začíná rozpracovanými, pak připnuté, naposledy otevřené a nakonec
   zprávy po rocích" — **od v9.64 to tak není** (uživatel oddíly odmítl), takže
   karta lhala. Přibyly k ní filtr typu, roztažení myší, ⧉ kopie a ✕ smazání.
   **Datum se nechalo 2026-09-16** — je to doplnění existující karty, ne nová
   funkce; posouvat ho dopředu by vypadalo, že archiv je nový.

**Dva testy spadly a nebyla to chyba programu** — `test-form-archiv.js`
a `test-ai-sken.js` hlídaly svou kartu **napevno podle indexu** a novější
karta je posunula. Přesně past popsaná u v9.58. Opraveno tak, aby se to
nemohlo opakovat:

- karta se hledá **podle titulku**, ne podle indexu,
- pořadí se ověřuje **skutečným nárokem**: nad kartou nesmí stát nic
  staršího a pod ní nic novějšího (ne „je druhá" — karet se stejným datem
  může být víc),
- **pulsování 📰 se porovnává přes `>=`, ne `===`**. `getNovinkyLatest()`
  vrací **maximum přes všechny karty**, takže rovnost s datem konkrétní
  karty platí jen do první novější.

Test: `test-novinky.js` (21 kontrol — karta nahoře, datum v atributu
i v titulku, čelo seznamu seřazené, karet bez data nepřibylo, obsah obou
karet, rozsvícené tlačítko 📰).

## Spotřebiče — vyplňování jako v Excelu a vzhled podle vzoru (v9.70)

**Zadání uživatele 2026-09-17** (k v9.69): „V tabulce chybí zkopírovat řádek,
chybí funkce z excelu pro snažší vyplňování — například kopírování hodnot pod
sebou, posun šipkami nebo enterem v okénkách. Nemožnost přepsat, že jsem dělal
zprávu někde jinde, třeba u zákazníka, ne podle adresy technika. Naše zpráva
z programu je vizuálně hnusná, vzor od Jirky z Illka je pěknější — to by
z části vyřešila funkce barevného pozadí, co máme jinde."

### Ovládání z klávesnice

`spotrKlavesa()` na **hostiteli listu** (ne na tabulce — ta se překresluje
a posluchač by se s ní ztratil):

| klávesa | co dělá |
|---|---|
| **Enter** / **↓** | stejný sloupec, další řádek |
| **Shift+Enter** / **↑** | o řádek zpět |
| **← →** | vedlejší sloupec — **jen když je kurzor na konci textu** |
| **Ctrl+D** | převezme hodnotu z buňky NAD kurzorem (vyplnění sloupce) |
| **⧉ u řádku** | kopie řádku i s hodnotami hned pod originál |

- **Šipky ← → nesmí přeskakovat buňky bezpodmínečně.** V Excelu ano, ale tady
  jsou to textová pole — jinak by nešlo opravit překlep uprostřed slova.
  Proto se kouká na `selectionStart/End`. U `<select>` se do nich nesahá
  vůbec, tam si je bere prohlížeč na přepínání voleb.
- **Enter na posledním řádku založí další**, aby šlo psát spotřebič za
  spotřebičem bez sahání po myši. **Prázdnota řádku se pozná JEN z psaných
  polí, ne z rozbalovátek** — nový řádek má předvyplněnou sestavu, metodu,
  chod i hodnocení (P/V/V/V), takže „má aspoň jednu hodnotu" je vždycky
  pravda a Enter by zakládal řádky donekonečna. (Našel to test.)
- **Sloupec s tlačítky ⧉ ✕ musí mít vlastní `<col>` v `<colgroup>`** —
  `table-layout:fixed` dá buňce bez něj nulovou šířku a tlačítka se
  poskládají pod sebe. `spotrTabulkaHlavicka(o)` ho přidává jen při `o.edit`.

### Místo vystavení je pole zprávy

V podpisu „v ……… dne: ………" bylo město z **profilu technika**. Revize se ale
dělá u zákazníka. Použije se proto stávající pole **`f_predano_misto`**
(„Předáno v (město)"), které se stěhuje do listu jako ostatní —
`SPOTR_PRENOS`. Prázdné pole spadne zpátky na `STORE.technik.mesto`, takže
komu to dosud vyhovovalo, nic se nemění.

### Vzhled

1. **Písmo je bezpatkové.** `.a4` má `font-family: Courier Prime…` pro
   všechny typy zpráv a vedle sázeného vzoru od kolegy vypadal protokol jako
   výpis z jehličkové tiskárny. Přepisuje to **`.sp-sheet, .a4.a4-spotrebice`**
   → `var(--sans)`. **Dvě třídy schválně:** `.a4` stojí v souboru NÍŽ, takže
   při shodné specificitě vyhrává a PDF by se tisklo psacím strojem, i když
   na obrazovce ne. **Elektro, LPS ani stroje se nezměnily** (`porovnani2.js`
   znak po znaku).
2. **Podbarvení hlaviček a vysvětlivek** ze **stejného nastavení jako
   u ostatních zpráv** (`tiskNastaveni` → `pozadiTisku`), takže nevzniká
   druhé úložiště barev a volba se se zprávou uloží do archivu.
   - **Barva se bere PŘÍMO, ne přes `pboxOdstin()`.** Ten ji míchá na 85 %
     bílé (u ostatních zpráv má být podbarvení jen náznak) — po předlohách
     z `TISK_BARVY`, které jsou samy o sobě světlé, by nezbylo nic.
   - Paleta šesti vzorků je **v liště nad protokolem**, ne ve vyskakovacím
     okně — mění se živě v tom, co se tiskne.
   - **`SPOTR_BARVA_VYCHOZI = '#f2f2f2'`** — nová zpráva o spotřebičích má
     podbarvení rovnou, aby vypadala jako vzor. Je to jen výchozí hodnota:
     kdo klikne na „bílá", tomu u té zprávy bílá zůstane (`pozadiTisku: ''`).
   - Kolonky s údaji zůstávají **bílé**, ať se v nich čte — stejný princip
     jako `pbox-tint` jinde.
3. `--sp-tint` dědí z `--pdf-bg`, které se nastavuje na **kontejneru** stránek
   (podědí ho i strany vzniklé až při stránkování) a na `.sp-sheet`.

Test: `test-spotrebice.js` **78 kontrol** (nově: kopie řádku, všech pět
kláves, past s předvyplněnými rozbalovátky, místo vystavení ve zprávě
i v PDF, že protokol není monospace na obrazovce ani v PDF, podbarvení
shodné na obou místech, zrušení barvy i výběr jiné).

## Spotřebiče — FORMULÁŘ JE PROTOKOL (v9.69)

**Zadání uživatele 2026-09-17** (po kritice v9.67): „v pdf má být podpis…
u ostatních revizí je dobrý, jak člověk vyplňuje po krocích a pak se z toho
poskládá pdf, ale tady u spotřebičů to je zmatečné. Ta výsledná karta je
jednoduchá a chtělo by to, aby vizuál výsledného pdf byl stejný jako to, co
vyplňuju v programu. Navíc to, že si technik musí posouvat sliderem tabulku
v tab 2., je strašný. Udělej to pořádně… nešetři si práci."

Měl pravdu ve všech třech bodech. v9.67 byla jen kopie mechaniky od strojů
(šest tabů → sběr dat → PDF), která k jednolistovému protokolu nesedí.

### Jedna sada stavebníků pro obrazovku i pro papír

`spotrHlavickaHtml` · `spotrTabulkaHlavicka` · `spotrRadekHtml` ·
`spotrPristrojeHtml` · `spotrVysvetlivkyHtml` · `spotrPodpisHtml` berou
volbu **`o.edit`**: `true` → buňky jsou pole a kolonky hlavičky jsou
přihrádky, `false` → text do PDF. **Neexistují dvě verze rozvržení**, takže
se nemůžou rozejít — to je celý smysl.

- **Jediný tab „Protokol"** místo šesti. Přístroje se půjčí do překryvu
  (`#modal-sp-pristroje`), lhůta a data se nastavují přímo v hlavičce listu.
- **`novaZprava()` aktivuje panel PRVNÍHO TLAČÍTKA daného typu**, ne natvrdo
  `tab-titulni`. Spotřebičům by titulka nechala prázdnou obrazovku a protokol
  by měl **nulovou šířku** (a tím i nulové měřítko).

### Pole zprávy se STĚHUJÍ do listu, nekopírují

`SPOTR_PRENOS` = `f_provozovatel`, `f_ev_cislo`, `f_zahajeni`, `f_pristi`,
`f_misto`, `f_sp_lhuta`, `f_vypracovani`. `spotrPrenosPoli(doListu)` je
přestěhuje do přihrádek `.sp-slot` a zpátky; domov si každý prvek pamatuje
v `el.__spotrDomov`. Vzor `#stroje-blok` z v9.30 — ukládání, archiv, zálohy
i načtení z archivu tím fungují beze změny, protože **zdroj pravdy zůstává
jeden**.

**Past, na kterou to najelo dvakrát:** cokoli, co přepíše `innerHTML` nebo
`outerHTML` části listu, **ta přestěhovaná pole zničí** — a program pak
`f_vypracovani` nikde nenajde. Proto `renderSpotrebiceList()` i
`spotrObnovitOkoli()` volají **nejdřív `spotrPrenosPoli(false)`** (pole domů)
a až pak překreslují; `spotrObnovitOkoli()` je na konci vrací zpět.
**Přesun musí zůstat obousměrný** — jinak u elektro revize pole na titulní
straně chybí (test to hlídá při přepnutí typu).

### Šířka: A4 a zmenšení, ne posuvník

`.sp-sheet` je **přesně 281 mm** (297 − 2×8 mm padding), tedy obsah tištěné
strany. Na užší okno se **celý list zmenší** (`spotrPrizpusobit()` →
`transform: scale`), místo aby se posouval vodorovně — vodorovný posuvník je
to, co uživatel odmítl.

- Obal `.sp-sheet-wrap` musí dostat **dopočítanou výšku**
  (`výška × měřítko`), jinak pod zmenšeným listem zůstane díra —
  `transform` rozvržení nemění.
- Výška listu roste s každým spotřebičem → **`ResizeObserver`** na listu.
- **Ve skrytém panelu má list nulové rozměry**, takže `spotrPrizpusobit()`
  se musí volat AŽ po `showScreen`/přepnutí tabu (stejná past jako u všech
  tří náhledů PDF). Volá se z `novaZprava()`, `switchTab()`,
  `formArchivAktualizovat()` a `formArchivSirkaNastav()`.
- **Postranní archiv odsouvá formulář** (`--fa-sirka`), takže přeměření patří
  přímo do `formArchivSirkaNastav()` — ne jen na `pointerup`, ať to platí
  i pro dvojklik a obnovení uložené šířky.
- `#tab-spotrebice` má **vlastní `max-width` 1160 px** (běžný tab má 960) —
  jinak by se list zmenšoval i na velkém monitoru.

### Podpis v PDF (to, co chybělo)

`spotrPodpisHtml()` kreslí **čáru**, nad ní razítko a podpis technika, pod ní
vlevo „Jméno a příjmení revizního technika" + ev. č. osvědčení a vpravo
„podpis". Ve v9.67 podpisové místo **nebylo vůbec** — u revizní zprávy je to
zásadní chyba, ne kosmetika. Datum „v … dne:" je v editaci přihrádka pro
`f_vypracovani`, v PDF text.

### Ostatní

- **`collectPristroje()` je nová funkce** vytažená z `getData()` — protokol
  potřebuje seznam přístrojů za běhu, ne až při skládání PDF.
- Test: `test-spotrebice.js` (nově: jediný tab, pole opravdu
  bydlí v listu a vrací se domů, nikde vodorovný posuvník, list široký
  přesně 281 mm, měřítko na úzkém okně i s roztaženým archivem, karta
  přístrojů se půjčí a vrátí, podpisová čára a oba popisky v PDF).

## Revize elektrických spotřebičů — ČSN 33 1600 ed.2 (v9.67)

**Zadání uživatele 2026-09-17** (poslal čtyři snímky protokolů kolegy Jiřího
Roubalíka): „Vytvoř novou kartu pro revize elektrických spotřebičů. Máme volné
místo vedle nových strojů… Možnost zvolit, každý spotřebič se dělá v jiném
intervalu — 6, 12, 24 měsíců. Nápovědy, šedě předvyplněné hodnoty. Jednoduché
vyplňování. Udělej to kompletně s generováním pdf, tiskem, náhledem."

Je to **čtvrtý typ zprávy** (roadmapa #10). Vstup: **šestá karta na
`screen-podtyp`** vedle Strojů, ne dlaždice na hlavní straně — stejné
rozhodnutí jako u strojů (2026-09-02).

### NETISKNE SE PŘES `generujPDF()`

**To je to hlavní, co tenhle typ odlišuje.** Vzor není zpráva členěná do
číslovaných kapitol, ale **jednolistový protokol**: hlavička s kolonkami,
jedna široká tabulka na šířku papíru, pod ní tabulka měřicího přístroje,
vysvětlivky a podpis. Má proto **vlastní obrazovku `#screen-spotrebice-pdf`**
a vlastní renderer (`spotrebiceVykreslit`) — vzor `#screen-teren-pdf` (v9.53)
a `#screen-schema-pdf` (v9.39). `generujPDFAsk()` na to odbočí hned na
začátku podle `TYPY_ZPRAV.spotrebice.vlastniPdf`.
Elektro, LPS ani stroje se tím vůbec nedotklo (`porovnani2.js` znak po znaku).

### Sloupce a vysvětlivky

- **`SPOTR_SLOUPCE`** — 20 sloupců přesně podle vzoru, každý s klíčem v datech,
  hlavičkou, **šířkou v mm** a buď nápovědou (`ph`), nebo výčtem voleb.
  Součet šířek **musí zůstat pod 281 mm** (297 − 2×8 mm padding).
- **`SPOTR_SKUPINY`** skládá sloučenou hlavičku („Inventární údaje", „údaje
  o spotřebiči", „jmenovité hodnoty", „Podmínky měření", „Izolační stav",
  „Výsledek zkoušek a měření").
- **`SPOTR_VYSVETLIVKY`** = doslovné znění legendy ze vzoru ve čtyřech
  sloupcích. **Texty norem se nemění** — včetně toho, že vzor má dvakrát
  položku „6)" (je to pokračování do dalšího sloupce).
- **Nápověda je POUZE `placeholder`**, nikdy hodnota — do dat ani do PDF se
  nedostane (stejné pravidlo jako u nápověd u strojů, v9.30). Test to hlídá
  tím, že hledá text nápovědy ve vygenerovaném protokolu.
- Prázdná buňka se v PDF tiskne jako **`---`**, jako ve vzoru.

### Tři pasti, na které to najelo

1. **`obsah.querySelector('tbody')` chytal ŠPATNOU tabulku.** Hlavička
   protokolu (`spotrHlavickaHtml`) je taky `<table><tbody>`, takže všechny
   řádky spotřebičů spadly do ní a tabulka se vykreslila prázdná pod nimi.
   Musí to být **`.spotr-tab tbody`**.
2. **Šířky sloupců patří do `<colgroup>`, ne do buněk.** První řádek hlavičky
   má sloučené buňky (colspan) a `table-layout:fixed` z nich šířky
   jednotlivých sloupců neodvodí — druhý řádek hlavičky se pak s daty
   nezarovná.
3. **`.pdf-meas th` má `white-space:nowrap`** a v souboru stojí **ZA** novými
   pravidly, takže při shodné specifičnosti vyhrává. Hlavičky proto přetékaly
   přes sousední sloupce. Řeší to selektor **`table.spotr-tab th`**
   (o jeden typ navíc) + `white-space:normal`.

Navíc: **úzké sloupce mají hlavičku otočenou na výšku** (`th.sv > span`
s `writing-mode:vertical-rl`) — přesně jako vzor. Bez toho se dvacet sloupců
na šířku A4 čitelně nevejde.

### Lhůta je JEDNA pro celý protokol

Uživatel psal „každý spotřebič se dělá v jiném intervalu". Ve vzoru je ale
lhůta **společná pro celý protokol** („Všechny spotřebiče zde uvedené mají
lhůty 1x za N měsíců") a kolega má na každou lhůtu samostatný protokol
(000013 = 24 měsíců, 000009 = 12, 000001 = 6). Je to tedy **volba 6/12/24
na titulní straně**, ne sloupec v tabulce — per-řádek by si odporoval
s větou, která se tiskne pod tabulku.

- **Datum příští revize se dopočítá** z data revize a lhůty. **Ručně zapsaný
  termín se nepřepisuje** — pozná se podle `dataset.spocitano`.

### Ostatní

- `planDruh: 'T'` — v Plánu revizí se spotřebiče počítají jako technologie.
  Čtvrtá značka by si vyžádala migraci celého plánu, na to uživatel nežádal.
- Prefix ev. čísla **`RSP`**. Kolega má v protokolech holé `000013`; kdo to
  chce taky, nastaví si v Nastavení → Číslování zpráv **šablonu jen pro
  spotřebiče** (`{NNNNNN}`) — od v9.68 jde šablona nastavit per typ, takže
  se tím elektro revize nedotkne.
- „+ Přidat prodlužovací přívod" předvyplní třídu II, skupinu C a sestavu PP
  (`SPOTR_PRIVOD`) — ve vzoru mají všechny přívody stejný tvar.
- Test: `test-spotrebice.js` — typ, karta, 20 sloupců, nápověda jako
  placeholder, lhůty a dopočet termínu, kolečko archivem, protokol proti
  vzoru včetně vysvětlivek, stránkování 40 spotřebičů, a že elektro zůstalo
  nedotčené. **Ve v9.69 rozšířeno na 62 kontrol** — viz oddíl výš.

**Pozor při čtení tohohle oddílu:** rozvržení formuláře (šest tabů, tabulka
s vodorovným posuvníkem, karta `#scard-spotrebice-lhuta`) **platilo jen ve
v9.67–v9.68**. Od v9.69 je formulář jeden list; sloupce, vysvětlivky, lhůta
a rozhodnutí kolem nich dál platí beze změny.

## Vlastní číslování zpráv (v9.62, předlohy v9.63, per typ v9.68)

Pokyn uživatele 2026-09-16: „ať si každý technik nastaví vlastní styl
číslování zpráv, **defaultně to bude jak to je teď, ať není nikdo
překvapen**, a ostatní ať si to nastaví — například zaškrtne políčko, každá
nová zpráva bude další poslední číslo." Je to bod 1–3 odsouhlaseného návrhu
z 2026-07-15; **body 4–7 (převzaté zprávy od kolegů) se NEDĚLALY** a čekají
dál.

Karta **🔢 Číslování zpráv** v Nastavení, hned pod profilem technika.

- **Šablona je v `STORE.technik.cislo_format`, ne ve vlastním klíči STORE** —
  veze se tím se zálohou i s obnovou a **pravidlo „nový klíč = čtyři místa"
  se neuplatní**. Totéž `cislo_auto` (zaškrtávátko).
- **Šablona jde nastavit ZVLÁŠŤ PRO KAŽDÝ TYP** (v9.68, pokyn uživatele
  2026-09-17 „můžeš šablonu per typ"). Kolega má u spotřebičů holé `000013`,
  ale u elektro revizí `RE-26-0001`.
  - `cislo_format` = **společná výchozí** šablona, `cislo_format_typ[typ]` =
    **odchylka** konkrétního typu. Pořadí v `cisloSablona(typ)` je
    **odchylka → společná → `CISLO_VYCHOZI`**, takže komu stačila jedna
    šablona pro všechno, nic se nezměnilo.
  - **`cisloSlozit` i `cisloRegex` musí volat `cisloSablona(typ)`, ne
    `cisloSablona()`** — jinak by se číslo sice složilo podle typu, ale
    hledalo by se v archivu podle společné šablony (nebo naopak) a řada by
    se rozešla.
  - V Nastavení je nad předlohami **přepínač rozsahu** (`rt_cislo_rozsah`):
    „Výchozí pro všechny" + jeden za každý typ. **Typ s vlastní šablonou má
    u sebe •**, ať je odchylka vidět bez proklikávání.
  - U konkrétního typu je **první volbou „jako výchozí pro všechny typy"**
    (`cisloPredlohaDedit`) — tím se odchylka zruší. Bez toho by nešlo
    jednou nastavenou odchylku vzít zpět.
  - **Živá ukázka vypisuje řádek za KAŽDÝ typ** (dřív jen elektro + stroje).
    Když může mít každý typ svou šablonu, jinak by nebylo poznat, která kde
    platí; u typu s odchylkou se píše „vlastní šablona".
  - `cislo_auto` (automatické přidělení) zůstává **společné** — na to se
    uživatel neptal.
- Prefix typu pro `{TYP}`: **RE** elektro i LPS, **RS** stroje,
  **RSP** spotřebiče.
- **Výchozí `{TYP}-{RR}-{NNNN}` + automatika vypnutá dává BAJT PO BAJTU to,
  co program dělal do v9.61** — `novaZprava()` nabídne `RE-26-0001`. To je
  celý smysl výchozí hodnoty; hlídají to první tři kontroly testu.
- Značky: `{TYP}` (prefix z `TYPY_ZPRAV` — RE / RS), `{RR}`, `{RRRR}`,
  `{N…}` (kolik N, tolik míst). Kolem nich libovolný text.
- **Styl se vybírá kliknutím z předloh, ne psaním značek** (v9.63, pokyn
  uživatele „to se ale blbě píše"). Pět hotových stylů v `CISLO_PREDLOHY`
  + šestá volba **✏️ Vlastní**, která teprve odkryje pole se šablonou.
  **První předloha MUSÍ být `CISLO_VYCHOZI`** — `cisloPredlohyRender()` ji
  označuje popiskem „jako dosud".
  - **U předlohy se ukazuje PRVNÍ číslo řady, ne příští volné.** Příští
    volné by u archivu s `RE-26-10005` vyšlo u čtyř- i pětimístné předlohy
    stejně (`RE-26-10006`, protože `{NNNN}` chytá i delší čísla) a seznam by
    nabízel dva na pohled shodné řádky. Takhle je vidět TVAR čísla; příští
    volné číslo pro vybraný styl říká ukázka pod seznamem. **Test to hlídá**
    („všech pět předloh je navzájem různých") — na tohle se přišlo až testem.
  - Napíše-li uživatel ve „Vlastní" text shodný s některou předlohou,
    `blur` seznam přerovná a označí ji.
  - **`.teren-radek` CSS muselo dostat i `input[type=radio]`** — pravidlo
    zneškodňující `.f input{width:100%}` znalo jen `checkbox` a přepínač by
    se roztáhl přes celou kartu. Přesně ta past z v9.53.
- **Rok v šabloně = roční reset řady.** `cisloRegex()` dosazuje za rok
  dnešek natvrdo, takže loňská čísla do letošní řady nespadnou. Šablona bez
  roku = řada běží dál. Vyplývá to samo, není to zvláštní větev.
- **`{NNNN}` musí chytat i DELŠÍ čísla (`\d{4,}`, ne `\d{4}`).** Jinak by se
  řada po 9999 zasekla — a hlavně: uživatel má pětimístná čísla
  (`RE-26-10001`), kterým by program svou vlastní řadu vůbec neviděl.
  **Tím se mění, co nabídne „Navázat"** (dřív regex `^RE-rr-(\d{4})$` jeho
  řadu ignoroval a nabízel `RE-26-0001`) — uživatel byl upozorněn.
- **Šablona bez `{N…}` nic nevymýšlí** — `cisloDalsi()` vrátí `null`,
  „Navázat" nechá číslo staré zprávy a ukázka v Nastavení varuje.
- **Živá ukázka (`cisloUkazka()`) je ta pojistka proti překvapení** —
  ukazuje příští číslo obou řad, kolik zpráv v archivu do řady spadá,
  a co dostane nová zpráva. Překresluje se při psaní i při zaškrtnutí.
- **Tlačítko ⟳ u pole Ev. číslo** přidělí další volné číslo na vyžádání,
  i s vypnutou automatikou. **Nemá `ro-ok`** — zapisuje, takže se
  u dokončené zprávy musí schovat; `cisloPridelit()` navíc kontroluje
  `window.__formReadOnly`.
- Elektro a LPS **sdílejí řadu** (obojí má prefix RE), stroje mají vlastní —
  je to tak i dnes a vyplývá to ze `{TYP}`.
- **`pocetZprav(n)`** — skloňování („1 zpráva / 2 zprávy / 5 zpráv") na
  jednom místě pro archiv i ukázku. Dřív to byl inline ternár v `renderArchiv`.
- Test: `test-cislovani.js` (55 kontrol — výchozí chování beze změny,
  automatika, vlastní šablony, roční reset, pětimístná řada, tlačítko ⟳,
  zamčená zpráva, „Navázat", živá ukázka, předlohy, restart).

## U kontroly stroje není „výchozí" ani „výchozí souhrnná" (v9.61)

Uživatel si všiml (2026-09-16): „u strojů nám visí možnost druh kontroly —
výchozí, pravidelná, to by u kontroly asi nemělo být." Měl pravdu.
**„Výchozí" a „Výchozí souhrnná" jsou pojmy ČSN 33 1500 pro REVIZI**
vyhrazeného el. zařízení. Kontrola pracovního stroje jede podle
**NV č. 378/2001 Sb. § 4** (ověřeno ve znění předpisu, ne odhadem):

- **odst. 1** — kontrola bezpečnosti provozu zařízení **před uvedením
  do provozu**, podle průvodní dokumentace výrobce,
- **odst. 2** — **následná** kontrola **nejméně jednou za 12 měsíců**
  v rozsahu dle místního provozního bezpečnostního předpisu.

Nabídka se proto vybírá podle klíče `pojmy` v `TYPY_ZPRAV`, stejně jako
slovník `POJMY` — tabulka **`DRUHY_ZPRAVY`**:

| sada | volby | výchozí |
|---|---|---|
| `revize` (elektro, LPS) | Výchozí · Výchozí souhrnná · Pravidelná · Mimořádná | Pravidelná |
| `kontrola` (stroje) | Pravidelná · Před uvedením do provozu · Mimořádná | Pravidelná |

- **Nabídku přestavuje `aplikovatPojmy()`**, a jen při SKUTEČNÉ změně sady
  (hlídá `data-sada` na `<select>`). Elektro a LPS sdílejí `revize`, takže
  se u nich rozbalovátko nesahá vůbec — `porovnani2.js` vychází znak
  po znaku stejně.
- **`normalizujDruh(typ, druh)` je nutnost, ne kosmetika.** Přiřazení
  hodnoty, kterou `<select>` v nabídce nemá, ho nechá **PRÁZDNÝ**
  (`selectedIndex === -1`) a zpráva by se vytiskla bez druhu v nadpisu
  („ZPRÁVA O KONTROLE…" místo „…O PRAVIDELNÉ KONTROLE…"). Volá se
  ve `nacistData()` u `f_druh` a při přestavbě nabídky.
- **Staré zprávy o strojích s „Výchozí" se překlápějí na „Pravidelná"**
  (rozhodnutí uživatele 2026-09-16 — upozorňoval jsem, že to mění nadpis
  už vydané zprávy, a přesto to tak chtěl). Překlopení se děje **při
  načtení do formuláře**, ne hromadnou migrací archivu: pouhé otevření
  zprávy uložená data nepřepíše, projeví se to až uložením. Elektro a LPS
  si „Výchozí souhrnnou" drží dál.
- **„Před uvedením do provozu" nejde do nadpisu PŘED podstatné jméno.**
  Česky to je „ZPRÁVA O KONTROLE … PRACOVNÍHO STROJE **PŘED UVEDENÍM
  DO PROVOZU**", ne „ZPRÁVA O PŘED UVEDENÍM DO PROVOZU KONTROLE".
  Řeší to tabulka **`DRUH_ZA`** + `druhZaNadpisem()` / `druhZaVeVete()` —
  předsádka (`druhVNadpisu`) pro takový druh vyjde prázdná a text se
  přilepí dozadu. U všech druhů elektro i LPS vracejí prázdno, takže
  se jejich PDF nezměnilo.
- Pole **„důvod mimořádné revize"** se pořád ukazuje jen u „Mimořádná" —
  po přestavbě nabídky se proto volá `updateDuvodMimoradne()`.
- Test: `test-druh-stroje.js` (23 kontrol — obě sady, přepínání typů tam
  a zpět, nadpis i věta o předmětu pro všechny tři druhy, stará zpráva
  s „Výchozí", že elektro zůstalo nedotčené).

**Past v testu:** věta „Předmětem … bylo…" **NENÍ na titulní straně** —
vymezení předmětu je ve vlastní kapitole. Kontrola se musí dívat na celý
`#pdf-pages`, ne na `.a4-titulni`.

## Postranní archiv ve formuláři — jako seznam pošty (v9.57–v9.66)

**Zadání uživatele (2026-09-16, snímek Outlooku):** „píšu zprávu a překliknu
si to na druhou zprávu a zároveň ten archiv mohu schovat, komu by vadil na
noťasu." Tlačítko **📚 Archiv** v drobečkové navigaci formuláře otevře vlevo
sloupec se zprávami; **klik zprávu rovnou otevře** (rozhodnutí uživatele —
nabízel jsem náhled s potvrzením, chtěl chování Outlooku) a **«** panel sbalí.

- **Panel bydlí MIMO `#screen-form`, a to je zásadní.** Delegovaní posluchači
  `input` a `change` na `#screen-form` nastavují `__formDirty` a spouští
  `autoSave()` — psaní do hledacího pole uvnitř by rozepsanou zprávu
  značkovalo jako změněnou a nabízelo ji k uložení. Hledání proto má vlastní
  větev v globálním `input` posluchači (`e.target.id === 'fa-hledat'`).
- **Přepíná se přes `attemptLeaveForm()`** — dialog Zůstat / Zahodit / Uložit.
  Nikdy nesmí vzniknout cesta, která rozepsanou zprávu zahodí potichu.
- **Zůstává se na tomtéž tabu.** `novaZprava()` natvrdo přepíná na
  `tab-titulni`, takže otevření zprávy tě dřív vždycky vyhodilo na titulku.
  `formArchivObnovitTab()` krok vrátí — ale **jen když ho cílová zpráva má**:
  elektro, LPS a stroje mají různé sady tabů, a `tab-popis` u zprávy o stroji
  neexistuje. Nenajde-li se tlačítko ve `aktivniTabBar()`, zůstane se na
  titulce; jinak by visela prázdná obrazovka.
- **Adresuje se přes `uid`, ne přes index do `archivu`** (ten se mění s
  řazením i filtrem). `data-idx` je jen záloha pro staré záznamy bez `uid` —
  ty ho dostanou až v `otevritZpravu()`.
- **Sbalení se pamatuje v `localStorage` (`revize_el_form_archiv`), NE ve
  `STORE`.** Je to vlastnost konkrétního zařízení: na velkém monitoru panel
  nevadí, na notebooku zabírá obrazovku. Přenášet tuhle volbu zálohou na
  druhý počítač by bylo špatně — proto se pravidlo „nový klíč = čtyři místa"
  neuplatňuje.
- **Překreslení se veze na `renderArchiv()`** (první řádek funkce, před
  všemi `return`). Tím se panel sveze s uložením, připnutím, dokončením
  i smazáním a nemusí se to hlídat na deseti místech.
- **Pod 1400 px leží panel PŘES obsah**, nad ním obsah odsune
  (`body.fa-open #screen-form{padding-left:280px}`). Tabulka měření má
  šestnáct sloupců — ukousnout jí 280 px by ji rozsypalo.
- Tlačítko i panel jsou **mimo `.tab-panel`**, takže je pravidlo
  `#screen-form.form-readonly .tab-panel button{display:none}` neschová
  u dokončené zprávy. Třídu `ro-ok` tedy nepotřebují (test to hlídá).
- **`archivHay(z)`** — text, ve kterém se fulltextově hledá, je vytažený
  z `renderArchiv()` do vlastní funkce. Archiv na hlavní straně i panel
  hledají přes ni, aby se dvě kopie nerozešly.
- **Seznam je PLOCHÝ a seřazený podle ev. čísla sestupně — žádné oddíly**
  (v9.64). Do v9.63 tu byly skupiny „Rozpracované / Připnuté / Naposledy
  otevřené / po rocích" a **klik na zprávu ji přesunul mezi naposledy
  otevřené**: zmizela ze svého místa a všechno pod ní poskočilo. Uživatel to
  odmítl (2026-09-16): „extrémně nepřehledné a nepříjemné… ať jsou seřazené
  podle čísel a nemění se, člověk si je vyfiltruje přece sám, a poslední
  otevřené bych z tohoto postranního archivu odebral."
  - **Rozpracovanou zprávu pozná zlatý proužek a štítek 🔨, připnutou 📌** —
    informace zůstala, jen se s ní nehýbe. Špendlík se do řádku musel
    doplnit, když oddíl „Připnuté" zmizel.
  - **`last_opened_at` se pořád zapisuje** — panel „Naposledy otevřené"
    na hlavní straně na něm stojí a ten zůstává.
  - **`cisloPorovnat(a, b)`** řadí „jak by to udělal člověk": číselné úseky
    porovnává jako čísla, takže `RE-26-9` stojí před `RE-26-10`. Zpráva bez
    čísla padá nakonec.
  - **Test hlídá, že se po kliknutí pořadí nezmění** — to je jádro celé
    stížnosti, ne kosmetika.
  Řetězy revizí se v panelu **neschovávají** — vnořenou historii má archiv
  na hlavní straně.
- U zprávy o stroji se ukáže **název a typ stroje** (`archivMistoBunka`
  z v9.47), ne jen umístění.
### ⧉ Kopírovat → nová zpráva (v9.65)

Pokyn uživatele 2026-09-16: „potřebuji, aby v postranním archivu bylo
tlačítko zkopírovat / vytvořit jako novou zprávu — **pro navázání slouží
hlavní archiv**, tady se to rovnou zkopíruje a založí nová zpráva
s číslováním, jak má technik nastaveno."

- **Kopie NENÍ „Navázat".** `navazatZpravu()` dělá NÁSTUPCE: nastaví
  `__predchudceUid` (stará zpráva se vnoří do řetězu revizí objektu),
  zapíše `predchozi` = datum ukončení staré a překlopí výchozí revizi
  na pravidelnou. `formArchivKopirovat()` **žádný řetěz nedělá** — je to
  samostatná zpráva pro JINÝ objekt, která si půjčuje jen rozpis obvodů,
  přístroje a texty. `predchozi` i `pristi` se proto **mažou**.
- **Naměřené hodnoty a závady se vyprazdňují stejně jako u Navázat.**
  Vydat zprávu s hodnotami naměřenými na jiném objektu je to nejhorší, co
  se tu může stát. Dělá to **`vycistitNamerene(D)`** — **jedno místo pro obě
  cesty schválně**; kdyby se rozešly, jedna z nich by cizí měření pustila
  ven. (Vytaženo z `navazatZpravu()`, která ho teď volá taky.)
- **Číslo se bere ze šablony technika** (`cisloDalsi()` → v9.62), takže
  kopie zapadne do jeho řady. Fallback na první číslo řady, kdyby šablona
  neměla `{NNNN}`.
- **Ptá se a ukazuje, co udělá** — dialog jmenuje zdrojovou zprávu, nové
  číslo i to, že hodnoty budou prázdné. Tlačítko sedí těsně vedle řádku,
  na který se kliká kvůli otevření; bez potvrzení by překlep zakládal
  zprávy do archivu.
- **`e.stopPropagation()` v delegaci je nutnost** — bez něj by klik na ⧉
  zprávu zároveň otevřel (řádek má vlastní `data-action`). Test to hlídá.
- Jde i přes `attemptLeaveForm()`, takže rozdělaná zpráva projde dialogem.
- Kopie se rovnou uloží do archivu (jako u Navázat), aby nezmizela při
  návratu na hlavní stranu.
- CSS `.fa-kopie`: v klidu jen slabě naznačené, po najetí na řádek
  zvýrazní. **Neschovává se úplně** — na dotykovém displeji `:hover` není.

### ✕ Smazat zprávu (v9.66)

- **Otevřenou zprávu smazat NEJDE** a tlačítko se u ní ani nenabízí.
  Formulář by ji dál držel v paměti a první další uložení (Ctrl+S,
  generování PDF) by ji do archivu vrátilo — vypadalo by to, že mazání
  nefunguje. `formArchivSmazat()` to navíc odmítne i kdyby se tlačítko
  někde objevilo.
- **`smazatZpravu(i)` je pořád jedna funkce pro obě místa** (hlavní archiv
  i panel) — panel si jen přeloží `uid` na index. Při té příležitosti
  dostala dvě věci, ze kterých těží i hlavní archiv:
  1. **dotaz zprávu JMENUJE** (dřív holé „Smazat zprávu?", u kterého
     člověk nevěděl kterou),
  2. **8 vteřin nabídka ZPĚT** v toastu, která ji vrátí na původní index.
     U vydané revizní zprávy je omyl drahý a ✕ sedí hned vedle řádku,
     na který se kliká.
- `e.stopPropagation()` jako u ⧉.

### Rozvržení řádku — co smí ustoupit (v9.66)

Dvě tlačítka v 280px sloupci ubrala místo a **ev. číslo se začalo ořezávat
(„RE-26-…")** — při řazení PODLE ČÍSLA ta nejhorší věc, co se může uříznout.
První řádek má proto čtyři části a jen jedna z nich se smí smrsknout:

| část | chování |
|---|---|
| štítek typu, `<b>` s ev. číslem | `flex:0 0 auto` — nikdy neustoupí |
| `.fa-datum` | `flex:0 1 auto; overflow:hidden` — **jediné, co se ořízne** |
| `.fa-vysl` (✅/❌) | `flex:0 0 auto` — proto je MIMO `.fa-datum` |
| `.fa-akce` (⧉ ✕) | `flex:0 0 auto; margin-left:auto` |

Test tři z toho měří přímo (`scrollWidth > clientWidth`, pravá hrana
tlačítek proti hraně řádku) — na pohled to vypadá dobře i když se ořezává.

### Roztažení panelu myší (v9.60)

Pokyn uživatele: „aby šla oddělovací čára jako v Outlooku uchopit a roztáhnout
si ho doprava." Úchyt `.fa-resize` na pravé hraně, tažení mění šířku,
**dvojklik vrátí výchozích 280 px**.

- **Šířku drží CSS proměnná `--fa-sirka` na `documentElement`** — sdílí ji
  panel i `padding-left` formuláře, takže se při tažení přepisuje na jednom
  místě a obsah se veze s ním.
- **`setPointerCapture` je nutnost, ne ozdoba.** Bez něj se tažení utrhne,
  jakmile kurzor přejede nad formulář (události pak chytají pole pod ním).
  Test proto myší schválně přejíždí přes formulář.
- **Do `localStorage` se zapisuje až na `pointerup`**, ne na každý pixel
  pohybu.
- **Horní mez se počítá z okna** (`window.innerWidth - 320`, strop 760),
  ne napevno — formuláři musí vždycky zbýt kus obrazovky. Na `resize` okna
  se šířka osekne, ale **uložená hodnota se nepřepíše**: po návratu
  na velký monitor se panel roztáhne zpátky.
- `body.fa-tahne` vypíná označování textu a drží kurzor `col-resize`.
- Zóna úchytu (7 px) **přesahuje přes okraj na obě strany** (`right:-3px`),
  aby se trefila i nepřesnou myší.

### Filtr typu v panelu (v9.59)

Pokyn uživatele: „když mám otevřenou kartu stroje, potřeboval bych filtr,
abych si ukázal jen ty stroje." Řádek tlačítek pod hledáním —
**Vše 7 · Elektro 4 · LPS 2 · Stroje 1**, jeden klik zúží, druhý klik na týž
typ zruší. Kombinuje se s hledáním.

- **Pořadí tlačítek se bere z `TYPY_ZPRAV`, NE z pořadí v archivu** — jinak
  by se přeskládala, kdykoli přibude zpráva jiného typu, a člověk by musel
  pokaždé hledat, kde je které. Test to hlídá **fixturou, kde je stroj
  v archivu první** — se seřazeným archivem by kontrola prošla i u vadného
  kódu.
- **Počty se počítají z CELÉHO archivu, ne z vyfiltrovaného seznamu.** Jinak
  by kliknutím na Stroje ostatní volby zmizely a nebylo by se jak vrátit.
- **Je-li v archivu jediný typ, řádek se vůbec nekreslí** — v úzkém sloupci
  nemá smysl nabízet volbu, která nic nedělá.
- **Filtr se drží jen v paměti (`__faTyp`), NE v localStorage.** Zúžení „jen
  stroje" dává smysl, dokud se na strojích pracuje; uložené natrvalo by po
  týdnu vypadalo, jako by v archivu zprávy chyběly.
- Prázdný výsledek pojmenuje **obojí** („Nic neodpovídá hledání a filtru
  Stroje."), ať je jasné, co seznam vyprázdnilo.

- Test: `test-form-archiv.js` (96 kontrol — hledání neoznačí zprávu jako
  změněnou, zachování tabu, spadnutí na titulku u jiného typu, dialog
  u neuložených změn, panel mimo formulář, sbalení přes restart, zamčená
  zpráva, překryv na úzkém okně, karta v Novinkách).

**Karta v Novinkách** (v9.58, schváleno uživatelem) leží nad kartou
k měřicímu listu a má **stejné datum 2026-09-16** — na pulsování 📰 to nemá
vliv, bere se maximum. Dvě věci, na které při psaní testů narazit:

1. **Karty se v testu nesmí hledat podle indexu.** `test-ai-sken.js` čekal
   měřicí list na `karty[0]` a nová karta ho posunula. Hledá se **podle
   titulku**.
2. **Hlouběji v Novinkách (kolem 05–06/2026) mají dvě staré karty datum mimo
   pořadí.** Je to tak odjakživa a nijak nevadí; kontrola „karty jdou od
   nejnovější" proto kouká **jen na čelo seznamu**. Rovnat cizí staré karty
   při přidávání nové do toho nepatří.

## AI sken štítku psal kabel do špatného sloupce (v9.56)

`addMereniRowFromData()` a `addRcdRowFromData()` počítaly **pořadí `<input>`**
a komentář u toho **vynechával `Isc` a `Rpe`** — kabel proto padal o dva
sloupce vedle, do **„5×IΔn tvyp. ms"**. Latentní chyba: AI funkce jsou
schované přes `.ai-feature` a tlačítka se ukazují jen s API klíčem, takže se
na to nepřišlo. Našlo se to při průzkumu k měřicímu listu.

- Opraveno **stejně jako v9.55** — přes **vizuální sloupec**
  (`vyplnSloupec(tr, sloupec, hodnota)` → `fillCilovyInput`), ne přes pořadí
  polí. Tím je celá třída téhle chyby pryč: řádek obvodu má 16 polí, hlavička
  chrániče 15 (Ch./Typ je `<select>`).
- **Číslo řádku přepíše `renumberRows()`** — značka z AI („FA1") se do sloupce
  Č. neudrží, pokud má rozváděč zapnuté auto-číslování. **Je to správné
  chování**, ne chyba; test to tak i kontroluje.
- Test: `test-ai-sken.js` (19 kontrol — kam padne kabel u obvodu i u hlavičky
  chrániče, že se nic nevlije do měřených sloupců, a karta v Novinkách).

**Karta v Novinkách k měřicímu listu** (v9.56, schváleno uživatelem): dvě
staré karty k AI funkcím `data-nov-datum` **nemají odjakživa** — datum mají
jen v titulku a je nejstarší, takže pulsování 📰 neovlivní. Test proto hlídá,
aby jich nepřibývalo, místo aby vyžadoval nulu.

## Rychlé zadávání hodnot z papíru (v9.55)

Druhá půlka měřicího listu: v terénu se píše tužkou, doma se to musí dostat
do programu. Hledat buňky v sedmnáctisloupcové tabulce je otrava, proto
tlačítko **„⌨️ Rychlé zadávání"** v tabu Měření — projde **jen měřené buňky**
v tomtéž pořadí jako vytištěný list, velké pole, **Enter** skočí na další,
**Shift+Enter** zpět, **Esc** konec. U kontrol stroje **klávesy 1/2/3**.

- **Buňky se adresují přes `fillCilovyInput(tr, vizualniSloupec)`, NIKDY přes
  `querySelectorAll('input')[i]`.** Řádek obvodu má 16 polí, hlavička chrániče
  15 (Ch./Typ je `<select>`, proto ten posun) a řádky `rcd-mereni` a `info`
  mají sloučené buňky. `fillCilovyInput` počítá **vizuální** sloupec, u
  sloučené buňky vrátí `null` a **readonly pole taky přeskočí** — takže se
  procházka sama vyhne „jinému řádku" i sloupci Fáze. Nic se nemuselo
  vymýšlet, jen správně použít.
- **`RZ_JEN_RCD`** — vybavovací proud, časy a dotykové napětí se nabízejí
  **jen u chrániče**. U běžného jističe se chránič neměří a bez tohohle by to
  bylo osm stisků na obvod místo čtyř. (Vyšlo najevo až z testu.)
- Sloupce se dají vypnout stejně jako u listu; předvolba se bere ze
  `STORE.teren.sloupce`, ať papír a zadávání sedí.
- Tlačítko **NEMÁ `ro-ok`** — na rozdíl od měřicího listu zapisuje, takže se
  u dokončené zprávy musí schovat (dělá to CSS pravidlo
  `#screen-form.form-readonly .tab-panel button {display:none}`). Navíc
  `rychleZadaniOtevrit()` na začátku kontroluje `window.__formReadOnly`.
- Zápis jde přes `inp.value` + `dispatchEvent(new Event('input'))`, ať se
  nastaví `__formDirty` a rozjede autosave; u `<select>` i `change`.
- Test: `test-rychle-zadani.js` (20 kontrol — kam hodnoty opravdu spadnou
  u obvodu, u hlavičky chrániče i u podřádku, že „jiný řádek" zůstane
  nedotčený, Shift+Enter, Esc, zamčená zpráva, klávesy u strojů).

**Past v testu:** číslo řádku u „jiného řádku" vyplňuje `renumberRows`, ne
zadávání — kontrola „řádek zůstal nedotčený" se proto nesmí dívat na první
sloupec.

## Měřicí list do Excelu — vlastní zapisovač .xlsx (v9.54)

Kolega chtěl list i „exportovaný v Excelu pro případné úpravy". **`.xlsx` je
ZIP s XML uvnitř**, takže na něj stačí `zipVytvor()` z v9.42 — žádná knihovna
z CDN, funguje to i offline.

- **`zipVytvor(polozky, mime)`** — volitelný druhý parametr. Bez něj Blob dál
  vychází jako `application/zip` (hlídá `test-zip-kodu.js`).
- **`[Content_Types].xml` MUSÍ být první položka** v poli — některé starší
  čtečky soubor jinak odmítnou. `zipVytvor` pořadí zachovává.
- **Řetězce jdou do buněk jako `inlineStr`** → odpadá `sharedStrings.xml`
  a celý sešit je jeden průchod bez tabulky řetězců.
- **Číslo musí do Excelu jít jako ČÍSLO** (`xlsxJeCislo`), jinak u každé buňky
  svítí zelený roh „číslo uložené jako text" a nejde s ním počítat. Česká
  desetinná čárka se přepisuje na tečku.
- **Název listu**: Excel zakazuje `: \ / ? * [ ]`, max 31 znaků a **dva listy
  téhož jména sešit rozbijí** — dva rozváděče „RD" jsou běžná věc, proto
  `xlsxNazevListu()` duplicity přečísluje na `RD~2`.
- **Výplň 0 musí být `none` a výplň 1 `gray125`** — to OOXML vyžaduje, i když
  je nepoužiješ.
- **Řídicí znaky se z textu musí vyhodit** (`XLSX_RIDICI`) — v XML 1.0 jsou
  nepřípustné a Excel by soubor odmítl otevřít.
- `_xlnm.Print_Titles` = hlavička se opakuje na každé tištěné straně,
  `<pane state="frozen">` ji drží při rolování, `fitToWidth` ji vejde na šířku.
- **`TEREN_KOLONKY`** drží sloupce na jednom místě (vizuální index + klíč
  v datech + šířka + zda je měřený). Test hlídá, že sedí s `TEREN_MERENE`.
  V Excelu stačí jednořádková hlavička — sloučené „Jmenovité hodnoty jištění"
  by v tabulce, kde se filtruje a řadí, jen překážely.
- **`ulozitSoubor` — nový typ souboru = NOVÝ ŘÁDEK v `TYPY_SOUBORU`.** Dřív to
  byl ternár, který znal jen JSON a ZIP a **všechno ostatní nabídl jako
  `.pdf`** — Chrome by u sešitu navrhl `mericilist.pdf`.
- Test: `test-xlsx.js` (28 kontrol — soubor se **otevírá přes openpyxl**,
  ne jen rozbaluje: názvy listů, zmrazený panel, šířky, prázdné měřené buňky,
  čísla jako čísla).

**LibreOffice jako druhá čtečka nefunguje** — v kontejneru neotevře ani
referenční soubor vyrobený openpyxl (chybí Java a filtr pro xlsx). Test si to
proto **nejdřív ověří na referenčním souboru** a když LibreOffice selže i tam,
kontrolu přeskočí. Bez té kalibrace by test hlásil vadu našeho sešitu, i když
je v pořádku.

### Název souboru s háčky prohlížeč ZAHODÍ (opraveno u příležitosti v9.54)

Ověřeno v Chromiu 2026-09-16: u odkazu `<a download="Zpráva.pdf">` prohlížeč
**název zahodí celý** a soubor uloží jako `download` — **bez přípony**, takže
ho pak nic neotevře. Týká se to `Plán_revizí….pdf`, `RZ_…_Rodinný_dům_….pdf`
i JSON zprávy — všeho, co má v názvu diakritiku.

- **Projeví se to jen na náhradní cestě** `stahnoutSoubor()` — tedy na
  **telefonu, ve Firefoxu a v Safari**. Systémový dialog „Uložit jako"
  (`showSaveFilePicker`, Chrome/Edge na PC) diakritiku zvládne, tam se hezký
  název nechává.
- Opraveno v `stahnoutSoubor()` přes **`bezpecnyNazevSouboru()`** — jedno
  místo, kterým procházejí všechna stažení. Odháčkuje přes
  `normalize('NFD')` a odstranění diakritických znamének.
- **Nové názvy souborů proto nemusí řešit diakritiku** — ale ani se na to
  nesmí spoléhat u `showSaveFilePicker`, ten dostává původní název.

## Měřicí list do terénu (v9.53)

**Smysl (kolega Jiří Roubalík přes uživatele, 2026-09-15):** technici chodí
měřit s tužkou a papírem a všechny okruhy si vypisují ručně. Program tabulku
vygeneruje za ně — s vyplněnými okruhy a **prázdnými buňkami na naměřené
hodnoty**. „Stačí do programu vepsat nejdřív všechny okruhy a potom si
vygenerovat a vytisknout tabulku a jít do terénu měřit."

- **Nic se nekreslí znovu.** List je **tatáž tabulka, kterou už tiskne
  „🖨️ Tisk měření samostatně"** — `renderTiskRows()` dostala volitelný druhý
  parametr `o`. **Bez `o` musí vracet BAJT PO BAJTU totéž**, jinak se rozbije
  stávající tisk měření; hlídá to první kontrola v `test-teren-list.js`.
- `o.prazdne` = `TEREN_MERENE` (`isc, zsm, riso, rpe, vyp, cas, t5idn, ut`).
  **`faze` mezi nimi NENÍ** — polarity `A+`/`A−` se předtisknou, ať technik ví,
  co má měřit. **Pozor na `riso`:** program ho do v9.98 předvyplňoval
  hodnotou `>20`, takže se na listu MUSÍ vyprázdnit — jinak by technik
  přetiskl falešnou hodnotu jako naměřenou. (Od v9.99 je `>20` jen nápověda,
  ale starší zprávy ho v datech mají.)
- `o.skryte` = vizuální indexy sloupců (0–15) k vynechání. **Colspany u řádků
  `info` (1+11+4) a `rcd-mereni` (10+5+1) se musí dopočítat**, jinak se tabulka
  rozjede. Řeší to `radek()` + `ubrat()` uvnitř funkce; test počítá šířku
  každého řádku a čeká u všech stejné číslo.
- **Nejde přes `generujPDF()`** (ta ukládá do archivu, přepíná obrazovku
  a vysype `#pdf-pages`) — vlastní obrazovka `#screen-teren-pdf` podle vzoru
  schématu rozváděčů. `showScreen('teren-pdf')` **PŘED měřením**, stránky
  s inline `min-height:0`, jinak se nikdy nic nerozdělí.
- **Stránkuje se greedy, ne odhadem počtu řádků**: řádek se přidá, změří se
  výška a když přeteče, založí se nová strana a **hlavička tabulky se
  zopakuje**. U rozváděčů je stránka na šířku (limit 190 mm uvnitř paddingu),
  u strojů na výšku (276 mm).
- U strojů se vybírá, **které stroje jde technik měřit** a jestli měření,
  kontroly, nebo obojí. **U kontrol je prázdný čtvereček ☐** místo výsledku —
  to bylo výslovné přání.
- **Minulé hodnoty** (volba, výchozí vypnuto) se berou z řetězu revizí přes
  `predchudce_uid`. Rozváděč se páruje **přes `uid`**, řádek přes
  `rowtype|název|číslo|fáze`. **Nesejde-li se to, nevytiskne se nic** — radši
  prázdno než cizí číslo.
- **Nový klíč `STORE.teren`** = čtyři místa (`STORE_KEYS`, `STORE_VYCHOZI`,
  `buildZalohaBlob()`, `obnovZeZalohy()`). Pamatuje si volby, ne výběr
  rozváděčů.
- Tlačítka mají třídu **`ro-ok`**, jinak je CSS pravidlo
  `#screen-form.form-readonly .tab-panel button {display:none}` schová
  i u dokončené zprávy.
- Test: `test-teren-list.js` (34 kontrol).

**Dvě pasti v CSS, na které to najelo:**
1. **`.f label` platí i na VNOŘENÉ popisky** (mono, VELKÁ PÍSMENA, prostrkané).
   Zaškrtávací řádky v dialogu proto mají vlastní třídu `.teren-radek`.
2. **`.f input` dává VŠEM polím `width:100%` + padding + rámeček** — ze
   zaškrtávátka se stalo pole přes celý dialog a text vytlačilo mimo. Proto
   `.teren-radek input[type=checkbox]{width:auto!important;…}`.
3. **`display` v `.teren-radek` NESMÍ mít `!important`** — přebilo by inline
   `style.display='none'`, kterým se schovává volba „minulé hodnoty".
   A test na schovanou volbu musí číst `getComputedStyle`, ne `style.display`
   (atribut se nastaví, i když prvek zůstane vidět).

## Datace norem u strojů — ČSN EN 60204-1 má ČTYŘI verze (v9.51)

Uživatel se zeptal (2026-09-15): „U ed.2 je jen od roku 2007 — neměla by tam
být ještě ed.1? Když mám stroj z roku 2004?" Měl pravdu. **Stroj se posuzuje
podle verze normy, která platila, když byl uveden do provozu**, takže
v seznamu musí být i verze před ed.2. České verze ČSN EN 60204-1 (33 2200):

**Datace je z karet norem na `csnonline.agentura-cas.cz` — uživatel je poslal
jako snímky 2026-09-15 (v9.52). Je to primární zdroj, tohle už se nehádá:**

| verze | kat. č. | vydána | zrušena |
|---|---|---|---|
| **ČSN EN 60204-1** (Elektrická zařízení **pracovních** strojů) | 17916 | 01.10.1995 | **01.04.2000** |
| **ČSN EN 60204-1** (Elektrická zařízení strojů) | 57568 | 01.03.2000 | **01.06.2009** |
| **ed.2** | 78751 | 01.06.2007 | **14.09.2021** |
| **ed.3** | 506756 | 01.02.2019 (účinnost 01.03.2019) | platná |

**Verze se PŘEKRÝVAJÍ** — v březnu 2000 vyšla nová, ale ta z roku 1995 platila
až do 1. 4. 2000; ed.2 vyšla 2007, ale verze z roku 2000 dojela až 2009.
Test proto kontroluje jen chronologii, ne že konec jedné = začátek druhé.

Starší dvě verze nemají v označení „ed.", jsou to prostě další vydání téže
ČSN — v seznamu se proto rozlišují textem `(vyd. 03/2000)` / `(vyd. 10/1995)`.

Opravená datace (v9.51 z vyhledávání, v9.52 doladěno podle karet ČSN online):

- **ed.3** `od 06/2019` → **`od 02/2019`** (vydání únor 2019, účinnost 1. 3. 2019)
- **ed.2** `2007 – 06/2019` → **`06/2007 – 09/2021`** (ed.3 ji nahradila až
  14. 9. 2021, do té doby platily souběžně)
- **verze 10/1995** — ve v9.51 zapsaná jako „– 03/2000" podle vydání
  nástupkyně; správně **`– 04/2000`** podle data ukončení platnosti
- **ČSN EN ISO 13849-1 ed.2** `od 10/2023` → **`od 09/2024`** (vydání 09/2024,
  účinnost 10/2024)
- **ČSN EN ISO 13850** — mělo chybně v názvu „ed.2", **žádné ed.2 v ČSN
  neexistuje**; datace `od 02/2016` → **`od 01/2017`** (vydání 05/2016 platilo
  jen do ledna 2017)

Ověřeno a **ponecháno beze změny**: NV 378/2001 (od 01/2003),
ČSN 33 2000-4-41 ed.3 (vydání 01/2018, účinnost 02/2018), ČSN EN ISO 12100
(2011), a celá skupina LPS 62305 ed.2/ed.3 včetně souběžné platnosti
do 31. 10. 2027.

**Neověřeno** (chybí spolehlivý zdroj, datace ponechána): ČSN EN 60529
„od 1993", ČSN EN IEC 60445 ed.6 „od 11/2018", ČSN EN 61140 ed.3 „od 04/2016",
ČSN 33 2000-6 ed.2 „od 06/2017", ČSN 33 1500 „od 1990 · Z4 2007" a drobné
elektro položky. **Nevymýšlet — když se má datum změnit, musí být ověřené.**

- Sandbox Claude Code **na csnonline.agentura-cas.cz ani normy.biz nesmí**
  (egress proxy). `WebSearch` dá dobrý odhad, ale na **datum ukončení
  platnosti** nestačí — to je v kartě normy a rozchází se s vydáním
  nástupkyně. **Když jde o datum do zprávy, vyžádat si snímek karty.**
- **ed.3 má od 3/2026 změnu A1** (kat. č. 523430, platná). V názvu normy
  zatím není — uživatel rozhodne, jestli se má psát „ed.3 +A1".
- Test: `test-normy-datace.js` (42 kontrol — název, datace a příznak
  „neplatná" u devíti norem, návaznost čtyř verzí 60204-1 bez díry,
  a že se zakliknutá starší verze opravdu vytiskne do PDF).

## U kontroly stroje se necitují normy o REVIZÍCH (v9.50)

Uživatel se zeptal (2026-09-15): „Nemáme v kontrole strojů zbytečně normy
o revizích? Například 1500?" Měl pravdu a bylo to nekonzistentní s v9.43:
nadpis říkal *kontrola*, ale program u toho citoval **ČSN 33 1500 — Revize
elektrických zařízení** a **NV 190/2022 Sb. — vyhrazená technická zařízení**,
a celkový posudek dokonce začínal „**Revize** byla provedena…". Podklad
kontroly stroje je **NV č. 378/2001 Sb.** + **ČSN EN 60204-1 ed.3**.

Změněná tři místa (na pokyn uživatele „udělej všechny tři body"):

1. **Celkový posudek** (`magicZaver` **i** `TYPY_TEXTU.f_zhodnoceni` — dvě
   kopie téhož textu, musí se měnit obě): „Kontrola byla provedena v souladu
   s požadavky NV č. 378/2001 Sb. … a ČSN EN 60204-1 ed.3 …", „zprávy
   o kontrole" a **vypuštěná věta** „Slovní zhodnocení bylo provedeno dle
   požadavků NV č. 190/2022 Sb. § 10 písmeno l)" — to je požadavek na revizní
   zprávu vyhrazeného zařízení. **Pozor:** větu „Podpisem převzetí zprávy
   o revizi…" mají i elektro a LPS, tam zůstává; hledat se musí celá věta
   s „elektrického zařízení stroje", ne jen ten začátek.
2. **Výchozí zaškrtnutí norem** — `csn331500str` a `nv190str` mají `c: false`.
   Ze seznamu se **nemažou**, takže si je technik u konkrétní zprávy zaklikne.
   Zaškrtnuté zůstávají NV 378/2001, ČSN EN 60204-1 ed.3 a ČSN 33 2000-4-41 ed.3.
3. **Citace pod nadpisem + odůvodnění lhůty** — „Kontrola provedena v souladu
   s NV č. 378/2001 Sb., ČSN EN 60204-1 ed.3, ČSN 33 2000-4-41 ed.3" a
   u lhůty „(dle NV č. 378/2001 Sb. a ČSN EN 60204-1 ed.3)".

- **Poznámka drobným písmem pod popiskem** („dle ČSN 33 1500 č.3.9 + NV
  190/2022 příloha č.4" u pole Termín příští revize) je **nový mechanismus
  `data-term-pozn`** v `aplikovatPojmy()`. Na rozdíl od `data-term` přepisuje
  **celý obsah** prvku — je to samostatný `<span>`, ne první textový uzel.
- **`POJMY.*.uvodniVeta` zrušeno** — citace norem pod nadpisem se skládá pro
  každý typ zvlášť a klíč už nikdo nečetl.
- **Názvy norem se pořád nesmí měnit** — ČSN 33 1500 se opravdu jmenuje
  „Revize elektrických zařízení". Test si ji proto zaškrtne ručně a ověří,
  že se název nezměnil.
- **Uložené zprávy se nemění** — posudek i seznam norem si nesou v datech,
  program je při načtení nepřepisuje.
- Elektro i LPS beze změny: `porovnani2.js` vychází znak po znaku stejně
  a `test-normy-stroje.js` to kontroluje i zvlášť (citace pod nadpisem,
  poznámka u termínu, posudek).
- Test: `test-normy-stroje.js` (30 kontrol).

## Stroje — měření a kontroly POHROMADĚ, jedna kapitola (v9.49)

Do v9.48 to byly dvě kapitoly (nejdřív měření všech strojů, pak kontroly všech
strojů), takže u souboru strojů se výsledky jednoho stroje rozpadly na dvě
vzdálená místa. Uživatel to odmítl (2026-09-15): „1. stroj = výsledek měření
a za to hned provedená kontrola. 2. stroj = …". Teď je to **jedna kapitola**
`secBase.` „Naměřené hodnoty, zkoušky a provedené kontroly", uvnitř
podkapitoly `secBase.1`, `secBase.2` … a v každé obě tabulky za sebou.

- **Sloučení posouvá číslo kapitoly Závady a Závěru o jedna dolů**, a to by
  rozbilo **zprávy uložené dřív** — jejich závěr odkazuje „v kapitole N".
  Proto je to **příznak uložený ve zprávě `D.stroje.spolu`**: nová zpráva ho
  dostane v `initStroje()`, zpráva z archivu bez něj se tiskne postaru (obě
  větve jsou v kódu vedle sebe). Stejná pojistka jako `D.rozvStrom`.
- **`cisloKapitolyZavady()` a `generujPDF()` musí sedět.** Funkce čte globál
  `__strojeSpolu` (plní ho `initStroje()` a `restoreStrojeData()`), PDF čte
  `D.stroje.spolu`. Rozejdou-li se, závěr odkáže na kapitolu, která
  neexistuje. Hlídá to `test-stroje-spolu.js`.
- **`dveKapitoly` se na číslování NEPOUŽÍVÁ.** Drží slučování stránek na konci
  `generujPDF()` a to pro stroje platí pořád; číslo dává `kapMereni`.
- **Odkaz z kapitoly Prohlídka** („podrobný výčet kontrolovaných bodů … v
  kapitole N") míří u sloučené podoby na `secBase`, u staré na `secBase + 1`.
- **Nadpis stroje + řádek s údaji je JEDEN blok `stroj-hlavicka-pdf`**
  a `jeNadpis()` ho bere jako nadpis. Bez toho zůstalo jméno stroje viset na
  konci stránky a jeho tabulka začala na další — dělič hledal jen `.sec-head`
  a řádek s údaji za nadpisem ho zastavil.
- **Sloučení platí i pro režim „jeden stroj"** — schválně: kdyby záviselo na
  přepínači rozsahu, přehodilo by se číslo kapitoly Závady při každém
  přepnutí. U jednoho stroje jsou to prostě dva popsané bloky pod sebou.
- Test: `test-stroje-spolu.js` (13 kontrol — pořadí stroj → měření →
  kontroly → další stroj, shoda `cisloKapitolyZavady()` s PDF, oba režimy
  rozsahu a **zpráva bez příznaku, která se musí tisknout postaru**).

**Past při testování:** `innerText` respektuje CSS `text-transform`, takže
nadpisy vyjdou VELKÝMI PÍSMENY — porovnávat bez ohledu na velikost. A nadpis
kapitoly sám obsahuje „provedené kontroly", takže výskyty se počítají až od
prvního stroje dál.

## Stroj — jištění a připojení (v9.48)

Sedm kolonek doplněných podle vzoru od kolegy (pokyn uživatele 2026-09-15,
žlutě vyznačené řádky ve snímku): **hlavní jištění stroje** (typ + proudová
hodnota), **předřazené jištění síťového přívodu** (typ + proudová hodnota),
**napětí řídicích obvodů**, **napájeno z rozváděče** a **přívodní kabel**.
Řádek „izolační odpor přívodu" byl ve vzoru **přeškrtnutý — nedělat.**

- **Bydlí to na kartě stroje** (`addStroj`), ne v samostatném bloku titulky.
  Je to údaj o stroji, takže u režimu „soubor strojů" ho má každý stroj svůj,
  a u režimu „jeden stroj" se to na titulní stranu dostane samo — `#stroje-blok`
  se tam stěhuje celý.
- **Nový klíč = i `STROJ_POLE_MAPA`**, jinak se hodnota posbírá do formuláře,
  ale neuloží se do dat (a po načtení z archivu zmizí).
- **Jednotku „A" doplňuje `strojJisteni()` přes `stromProud()`** — z hodnoty
  „25A" nevyjde „25A A". Chybí-li typ nebo proud, vypíše se ta druhá půlka.
- **Prázdná kolonka se do PDF netiskne** (`radek()` vrátí prázdno) — jinak by
  u každé zprávy visely prázdné řádky.
- **PDF je na DVOU místech a musí se měnit obě**: pravý sloupec „Technické
  specifikace" na titulní straně (jeden stroj) a `strojHlavickaHtml()`
  v podkapitole (soubor strojů).
- Nápovědy: `dl_stroj_jisteni` (jistič / pojistka / …) a `dl_stroj_ridici`
  (24 V DC z oddělovacího transformátoru / 230 V ze sítě / …) jsou nové;
  proudové hodnoty jedou přes stávající `dl_proud_A`, rozváděč přes
  `dl_nazev_rozvadec`, kabel přes `dl_kabel`.
- Elektro i LPS se nezměnily (`porovnani2.js` — klíč `stroje` je z porovnání
  dat vyňatý, text PDF vychází znak po znaku stejně).
- Test: `test-stroj-jisteni.js` (15 kontrol — formulář, data, návrat
  z archivu, PDF u jednoho stroje i u souboru, prázdné kolonky, „A A").

## Archiv — u stroje se ukazuje NÁZEV a TYP (v9.47)

Sloupec „Místo" nesl u zprávy o stroji jen umístění, z něhož v areálu
s desítkami strojů nepoznáte, o který stroj jde (pokyn uživatele 2026-09-15,
přeškrtal to ve snímku). Teď jsou v buňce **tři řádky: název stroje (tučně,
největší) → typ → umístění (drobně, šedě)**.

- **Údaje se berou z `z.data.stroje.seznam`, nikam se neukládají znovu.**
  Projeví se to proto samo i u zpráv uložených dřív; `saveToArchiv()` se
  nemusel měnit, takže nehrozí, že by se položka archivu rozešla s daty.
- **Týká se to JEN typu `stroje`** (`strojeHlavicka()` vrátí `null` jinak).
  Elektro i LPS vypadají přesně jako dřív.
- **Nevyplněný stroj = chová se jako dřív** — když není ani název, ani typ,
  vypíše se samotné místo. Prázdné řádky se nekreslí.
- **Režim „soubor strojů"**: první stroj + „+ N dalších".
- Kreslí to `archivMistoBunka(z, maly)` — jedno místo pro **tři** výpisy:
  hlavní řádek archivu, vnořený řádek řetězu starších revizí a kartu
  v „Naposledy otevřené / Připnuté". Dřív to byly tři kopie `z.misto`.
- **Fulltext hledá i podle stroje** — název, typ, výrobce, výrobní číslo,
  ev. číslo stroje a jeho umístění. Bez toho by šlo jméno stroje ve výpisu
  přečíst, ale ne podle něj hledat.
- Hlavní řádek archivu tiskl `z.misto` **bez `esc()`**; nová buňka escapuje
  všechno.
- Test: `test-archiv-stroj.js` (13 kontrol).

## Kontrolní otisky knihoven — SRI (v9.46)

Obě knihovny z cdnjs (`index.html` ř. 14–26) mají `integrity` + `crossorigin`.
Prohlížeč soubor spustí, **jen když sedí bajt po bajtu** — kdyby někdo cdnjs
podvrhl, skript se nenačte. Odpověď na otázku uživatele na bezpečnost
(2026-09-15): repozitář je veřejný a program se sám aktualizuje, takže cesta,
kudy by mohl přijít cizí kód, stojí za utěsnění.

- **PŘI ZMĚNĚ VERZE KNIHOVNY SE MUSÍ PŘEPOČÍTAT OTISK.** Jinak se knihovna
  nenačte a program **přijde o generování PDF** — tedy o svou hlavní funkci.
  Verze jsou v URL připíchnuté napevno, takže se obsah sám od sebe nezmění.
- **Otisk se počítá ze SPRÁVNÉHO zdroje.** cdnjs si soubory tahá sám a
  u každé knihovny odjinud — je to v `cdnjs/packages` na GitHubu
  (`packages/<písmeno>/<název>.json`, klíč `autoupdate`):
  - **jspdf** → `source: git`, repozitář MrRio/jsPDF, složka `dist`, tedy
    `raw.githubusercontent.com/MrRio/jsPDF/v<verze>/dist/jspdf.umd.min.js`,
  - **html2canvas** → `source: npm`, tedy `dist/` z balíčku na
    registry.npmjs.org.

  Výpočet: `openssl dgst -sha384 -binary SOUBOR | openssl base64 -A`.
  (Sandbox Claude Code na cdnjs nesmí, proto ta oklika. Kdo na cdnjs dosáhne,
  ať si stáhne rovnou tu URL, co je v `index.html`.)
- **U písem z `fonts.googleapis.com` otisk NEJDE** — Google vrací každému
  prohlížeči jiné CSS, otisk by nikdy neseděl.
- **Offline varianta v ZIPu otisk NESMÍ mít.** `zipBezOtisku()` ho
  z `index-offline.html` vyhazuje u skriptů mířících do `knihovny/`: otevře-li
  se soubor rovnou z disku (`file://`), prohlížeč kontrolu neprojde a skript
  nespustí — a offline běh je přesně to, kvůli čemu ZIP existuje.
- **Test `test-zip-kodu.js` nesmí porovnávat řádek proti řádku podle pořadí.**
  Odstraněním atributů se tag smrskne a všechno pod ním se posune; kontrola
  jede přes `diff` a ptá se „změnily se JEN odkazy na knihovny?".
- Service worker měl `mode: 'cors'` u `URLS_OPTIONAL` už dřív a neukládá
  odpovědi se `status !== 200`, takže v cache nikdy neleží neprůhledná
  (opaque) odpověď, na které by otisk selhal. **Při zásahu do `sw.js` to
  nechat tak.**
- Test: `test-sri.js` (10 kontrol — se správnými bajty se knihovna načte,
  po změně **jediného bitu** se nenačte, offline varianta otisk nemá).

**Veřejný repozitář:** `index.html` ř. 1745 měl jako náznak skutečnou
Tailscale adresu uživatelova Mac mini. Nahrazeno obecným
`https://muj-pocitac.example/…`. **Do náznaků a příkladů nepatří nic
skutečného** — repozitář je veřejný a `CLAUDE.md` se nasazuje s ním.

## AI funkce — stav

AI funkce (rozpoznávání závad z fotky, skenování štítku rozváděče) jsou
**implementovány ale vizuálně skryty** přes CSS třídu `ai-feature`:

```css
/* AI features hidden — remove next line to re-enable */
.ai-feature{display:none!important}
```

Toto pravidlo je v `index.html` hned za `.scard { ... }` blokem (~řádek 179).

- **Schovat AI:** třída `ai-feature` + výše uvedený CSS řádek
- **Znovu zapnout:** smazat řádek `.ai-feature{display:none!important}`
- Všechen JS kód AI zůstává nedotčen, tlačítka v závadách a rozváděčích
  se stejně zobrazují jen pokud má uživatel nakonfigurovaný API klíč.

## Kde hledat

- `sw.js` řádek 1: `var CACHE_NAME = '...';`
- `index.html`: `<span class="ver">...</span>` v topbaru

## Při změně AI modelu / providera ZKONTROLOVAT

Aplikace volá 3 AI providery (Gemini / Claude / OpenAI) ze 2 míst
(`buildAIPrompt` pro foto závady, `buildAIPromptPanel` pro štítek
rozváděče). Každá změna AI kódu se musí ověřit pro **všechny tři**
providery a **oba** use-casy. Časté pasti:

1. **Deprecated model** — Google/Anthropic/OpenAI občas odpojí starý
   model. Symptom: 404 NOT_FOUND. Aktuální modely (k 2026-04):
   - Gemini: `gemini-2.5-flash` (2.0-flash byl odpojen pro nové uživatele)
   - Claude: `claude-haiku-4-5-20251001`
   - OpenAI: `gpt-4o-mini`

2. **Token limit** — `max_tokens` musí být vysoký dost na dlouhé JSON
   odpovědi (panel scan vrací ~30 obvodů = 3-4k tokenů). Aktuálně 8192
   pro všechny tři. Symptom při nízkém limitu: useknutý JSON, chyba
   parsování. Záchrana je `salvageTruncatedPanelJson()`, ale lepší
   nedostat se tam vůbec.

3. **Gemini thinking mode** — `gemini-2.5-flash` má default zapnuté
   thinking, které sežere většinu token limitu před výstupem. **Vždy**
   nastavit `thinkingConfig: { thinkingBudget: 0 }`.

4. **Browser CORS** — Anthropic API vyžaduje header
   `'anthropic-dangerous-direct-browser-access': 'true'`. Bez něj 403.
   Klíč uživatele se NIKDY neposílá přes náš server (žádný server
   nemáme), jde přímo z prohlížeče k API.

5. **JSON ve markdown bloku** — všechny modely občas obalí výstup
   ` ```json ... ``` `. `parseAIResponse[Panel]` to ostraňuje, ale
   pokud model vrátí jiný formát (volný text, YAML, …), prompt
   to musí zakázat („vrať POUZE čistý JSON").

6. **Rate limiting / 503** — Gemini Flash často vrací 503 „high demand"
   v exponovaných hodinách. `aiFetchWithRetry` to řeší, ale uživateli
   doporučte přepnout na Claude nebo zapnout billing.

**Při bumpu modelu vždy commit + push + nechat uživatele vyzkoušet
panel scan + závada scan u všech 3 providerů, ke kterým má klíč.**

## Struktura projektu

- `index.html` — hlavní SPA (≈4000 řádků, HTML + embedovaný JS)
- `revize_el_v10.html` — starší verze, needitovat
- `sw.js` — service worker (network-first pro HTML, stale-while-revalidate
  pro fonty a CDN)
- `manifest.json` — PWA manifest
- `vektor/` — svg2pdf.js a písmo Roboto Condensed pro vektorové PDF schématu
  rozvaděče (README.txt: zdroj, verze, licence; svg2pdf na cdnjs není)
- `literatura/` — odborné podklady (vzory zpráv Macháček/Dolenský,
  normy ČSN) — read-only reference pro implementaci, neměnit

## 📌 ODSOUHLASENÝ NÁVRH — čeká na "udělej to" od uživatele

**Převzaté zprávy od kolegů.** ⚠️ **Body 1–3 (vlastní číslování) jsou
HOTOVÉ ve v9.62** — viz oddíl „Vlastní číslování zpráv" výš. Zbývají
body 4–7, které řeší import cizí zprávy; uživatel si je nechal na potom.
Původní znění návrhu (schválen 2026-07-15):

1. **Šablona čísla zprávy v profilu technika** (`STORE.technik.cislo_format`):
   značky `{RR}` (rok 2cif.), `{RRRR}` (rok 4cif.), `{NNNN}` (pořadové
   číslo, počet N = šířka s nulami), okolo volný text. Výchozí
   `RE-{RR}-{NNNN}` (dnešní stav). V Nastavení živá ukázka
   „Příští číslo: …".
2. **Nová zpráva dostane číslo automaticky** — scan archivu přes regex
   ze šablony, max+1, doplnit nuly. Obsahuje-li šablona rok → roční
   reset řady. Malé tlačítko ⟳ u pole ev. čísla = přidělit další číslo.
3. **Navázat** používá šablonu místo natvrdo `RE-YY-NNNN`
   (v `navazatZpravu`, regex `^RE-' + rok + '-(\d{4})$`).
4. **Import jedné zprávy (Načíst / drag&drop) se ptá**: „Zpráva od
   kolegy?" → entry.puvod='import', štítek 📥 převzatá, uloží se jako
   dokončená (read-only), číslo se NIKDY nemění (byla vydaná).
   „Moje zpráva?" (přesun mezi zařízeními) → normální vlastní.
5. **Číselná řada ignoruje převzaté zprávy** (entry.puvod === 'import')
   — kolegova čísla ve stejném formátu řadu neposunou.
6. **Navázání na převzatou** → nové číslo z MÉ řady dle MÉ šablony;
   převzatá se vnoří do řetězu (predchudce_uid, už funguje).
7. Štítek 📥 v archivu půjde přepnout (překlik při importu).

## 📌 ZAPAMATOVÁNO NA POZDĚJI — Správa budov (karta objektu)

Návrh z 2026-08-19, uživatel si ho nechal odložit ve prospěch **Plánu revizí**
(ten je hotový, viz níže). Až na to dojde, detail budovy měl obsahovat:

1. **Hlavička** — název, adresa, typ objektu, odběratel z knihovny, foto.
2. **Kontakt na místo** — kdo pouští dovnitř, telefon, kde je hlavní rozvaděč
   (nejcennější a nejlevnější položka celého seznamu).
3. **Revize k budově** — časová osa zpráv + „Nová revize této budovy"
   (použije stávající `navazatZpravu`).
4. **Termíny** — elektro / hromosvod / vnější vlivy + *cizí* termíny, které
   technik nedělá (plyn, komín, hasicí přístroje) jen pro přehled.
5. **Závady, které se táhnou** — neodstraněné závady napříč zprávami budovy.
6. **Technická karta** — síť, hlavní jistič, uzemnění, EAN/EIC, distributor,
   LPS a třída, rok instalace. Smysl: **předvyplnění nové zprávy**.
7. **Rozváděče** — seznam přenositelný do nové zprávy (schůdek k hierarchii
   měřicích míst a NFC štítkům).
8. **Dokumentace** — projekt, schémata, protokoly. Past: kam soubory uložit
   (databáze poroste vs. odkaz na složku nefunguje na mobilu). Řešit nakonec.
9. **Protokoly** — hlavně protokol o určení vnějších vlivů.
10. **Deník budovy** — datované poznámky.

Nedávat: ekonomiku (ceny, faktury, km), mapu (patří na dashboard).

## Strom rozváděčů — provázání podle zapojení (v9.36)

Rozváděče se dají provázat podle skutečného zapojení: u jističe se řekne,
který podružný rozváděč napájí, a z toho se odvodí strom.

- **Vazba bydlí na řádku obvodu** (`tr.dataset.napaji` = uid cílového
  rozváděče, `napajiNazev` pro rozváděč, který ve zprávě ještě není).
  Je to **jediný zdroj pravdy** — pole „Napájen z" na kartě rozváděče píše
  do téhož řádku, jen se zadává z druhé strany.
- **Rozváděč má vlastní `uid`** (`genRozvUid()`), který se ukládá do dat.
  **Nevázat na `data-rozvadec-id`** (`rozv-N` je běžící čítač a při načtení
  z archivu se přiděluje znovu) **ani na název** (přejmenovává se).
- **Strom se nikde neukládá**, počítá se z vazeb (`rozvStromData()` z DOM pro
  obrazovku, `stromZDat(D)` z dat zprávy pro PDF). Obojí má pojistku proti
  zacyklení; nabídka v dialogu cyklus ani nedovolí vytvořit
  (`stromByVzniklCyklus()`).
- **Dvě pojistky, aby se nezměnily staré zprávy** (pokyn uživatele):
  1. zpráva z archivu **bez klíče `D.rozvStrom`** má funkci vypnutou
     (nová zpráva zapnutou),
  2. blok se do PDF tiskne, **jen když existuje aspoň jedna vazba**.
  Ověřeno porovnáním PDF staré verze a nové: u všech čtyř podtypů elektro
  i tří variant LPS vychází text **znak po znaku stejně**; v datech přibyly
  jen klíče `napaji`, `napajiNazev`, `hlavniJistic`, `uid`, `rozvStrom`.
- **PDF**: strom je **úvodní blok kapitoly „Naměřené hodnoty"**, ne vlastní
  číslovaná kapitola — jinak by se posunulo číslování a rozjel odkaz
  „v kapitole N" v závěru.
- **Kontroly** (upozornění, ne chyby): rozváděč bez zaznamenaného napájení
  (varuje se **jen u kořene BEZ potomků** a s prázdným polem Přívod — kdo
  něco napájí, je zjevně hlavní rozváděč), vazba na neexistující rozváděč,
  nesoulad jmenovitých proudů, zacyklení, napájení ze dvou míst.
- **„🔍 Najít napojení"** hledá název rozváděče v názvu obvodu.
  **Název obvodu a označení se prohledávají zvlášť** — po slepení dohromady
  dá „vývod pro RM10" + označení „1" řetězec „…rm101" a pojistka proti
  záměně RM1/RM10 nález zahodí. Zapisují se jen odsouhlasené nálezy.
- **Kopie rozváděče** dostane nové `uid` a **nepřebírá příchozí vazbu**
  (nadřazený jistič napájí pořád jen originál); odchozí vazby v řádcích se
  kopírují.
- **Překreslení po načtení z archivu musí být odložené** (`setTimeout 0`) —
  `addRozvadec()` si strom překresluje průběžně, tehdy ještě bez vyplněných
  názvů, a bez odloženého překreslení zůstane v panelu „(bez názvu)".
- **Vazba je SEZNAM, ne jedna hodnota** (v9.38) — jedno jištění může napájet
  víc podružných rozváděčů paralelně. V `dataset` čárkou oddělené uid,
  v datech pole. Vše prochází přes `napajiSeznam(tr)` / `napajiZapsat(tr, uidy,
  nazvy)` a `naSeznam(x)`. **`naSeznam` musí přijmout i řetězec** — zprávy
  uložené ve v9.36 mají `napaji` jako jedinou hodnotu a jinak by o vazby
  přišly (hlídá `test-v936-compat.js`).
- **Vazbu má i „jiný řádek"** (`rowtype: 'info'`) — v reálné zprávě je
  napájení podružného rozváděče popsané právě jím („Pojistky 3x80A SPH 00",
  „Vývod kabelem CYKY 4Bx6mm2 do rozváděče RMS2"). Popisek ve stromu je jeho
  text z obou sloupců; **jmenovitý proud nemá, takže se u něj kontrola
  nesouladu proudů neprovede** — `stromCislo('')` vrátí `null` a program si
  nic nedomýšlí z textu (rozhodnutí uživatele 2026-09-10).
- **„Najít napojení" nedělá `break` po první shodě** — jeden řádek může vést
  k víc rozváděčům (info řádek „…do rozváděče RMS2 a RMS3" najde oba).
  Prohledávají se čtyři texty zvlášť: název obvodu, označení a oba sloupce
  jiného řádku.
- Varování **„napájen z více míst"** platí jen pro dva RŮZNÉ řádky mířící na
  týž rozváděč. Jeden řádek s víc cíli je legitimní paralelní napájení.
- **`rozvStromData()` NESMÍ zapisovat do DOM** (v9.39). Do v9.38 při kreslení
  překlápěla čekající názvy na uid — a protože odložené překreslení
  v `nacistData` běží až po `setFormReadOnly(true)`, měnila data
  i **dokončené (zamčené) zprávě**, aniž by se to označilo jako neuložené.
  Překlopení dělá `stromDopnoutNazvy()`, které se volá **jen z akcí
  uživatele** (uložení dialogu, „Najít napojení", přidání/smazání rozváděče)
  a hned na začátku má `if (window.__formReadOnly) return;`.
- **Nedohledaný název se nesmí zahodit.** Existuje-li rozváděč toho jména,
  ale je napájený odjinud, zůstane text v řádku a vyleze jako upozornění —
  dialog slibuje „až rozváděč vznikne, program si je sám propojí".
- **Smazaný rozváděč nechává v řádcích své uid** (aby šlo vzetí zpět), ale
  `stromZajistitTlacitka()` počítá **jen živé cíle** — jinak tlačítko lže
  („Napájí 1 rozváděč") a řádek zůstane modrý. Strom hlásí `mrtvy-cil`.
- **`setFormReadOnly` do v9.38 vynechával `<select>`.** `readOnly` na nich
  nefunguje a CSS `pointer-events:none` neblokuje Tab + šipky, takže přes
  rozbalovátka „Napájen z" šlo zamčenou zprávu rozbít z klávesnice (a rovnou
  se to autosavlo). Musí být `disabled` + `data-ro-lock-sel` pro ty, které
  jsou zamčené už z výroby.
- **Tlačítka, která jen čtou** (🖨️ Schéma rozváděčů, sbalit panel), mají
  třídu `ro-ok` — CSS pravidlo `#screen-form.form-readonly .tab-panel button
  {display:none}` je jinak schová i u dokončené zprávy.
- **`rozvNapajenZ` nesmí odpojovat předem.** Výběr rozváděče jen naplní
  nabídku jističů; vazba se přepíše, teprve až je jistič vybraný. Výjimka je
  „— není zadáno —", to je vědomé odpojení.
- **Po smazání řádku a po přetažení mezi rozváděči** se musí zavolat
  i `stromNaplnitNapajenZ()` — jinak selecty ukazují starého rodiče.
  V `deleteRowsWithUndo` to jede přes `jeTabulkaObvodu(tbody)`, aby se to
  netýkalo dokumentace, přístrojů ani strojů.
- **Popisek „hlavní rozváděč" jen když existuje aspoň jedna vazba**
  (`d.pocetVazeb`) — u čerstvé zprávy jinak svítí u každé karty.
- **`stromPrepnout` se volá jen z `change`**, ne i z click delegace — checkbox
  posílá obojí a strom se přepočítával dvakrát na jedno kliknutí.
- Testy: `test-strom-rozvadecu.js` (41 kontrol), `test-strom-model.js` (11),
  `test-v936-compat.js` (6), `test-strom-oprava.js` (33 — opravy v9.39),
  `test-schema-kresba.js` (34 — kresba v9.40 a v9.41).

## Přepsání textů, které program skládá sám (v9.44)

**Smysl (pokyn uživatele 2026-09-11):** „kdyby tam bylo něco špatně jako
třeba ten nadpis zprávy u strojů, ať to uživatel vyřeší sám a nemusí mi psát,
ať opravím kód." Je to **pojistka**, ne kosmetika.

V panelu nastavení tisku (vlevo v náhledu) je skupina **„Texty ve zprávě"**
se třemi poli: **nadpis zprávy**, **citace norem pod ním**, **celkový
posudek**. Náhled se překresluje živě.

- **Panel není třetí úložiště** — píše do POLÍ ZPRÁVY
  (`f_nadpis_vlastni`, `f_podnadpis_vlastni`, `f_posudek_vlastni`, ta dvě
  poslední jsou nová a jsou i v tabu 6). Tím se ukládání, archiv, zálohy
  i načtení z archivu řeší samy a formulář se s panelem nemůže rozejít.
- **Prázdné pole = program si text složí sám.** Co program složil, se ukazuje
  jako **náznak v poli** (`window.__pdfVychoziTexty`, plní ho `generujPDF()`
  ještě PŘED aplikací přepisů), takže je vidět, co se vlastně přepisuje.
- **Text se tiskne PŘESNĚ tak, jak ho uživatel napsal.** Do v9.43 se
  `nadpis_vlastni` převáděl na VELKÁ PÍSMENA — uživatel to odmítl.
- **Psaní se překresluje se zpožděním 500 ms.** `generujPDF()` je drahé
  a volá `saveToArchiv()`, takže překreslovat na každý znak nejde.
  Po překreslení se **vrací focus i pozice kurzoru** (`tiskTextyPrekresli`),
  protože panel se překresluje taky.
- **„📌 Použít i pro příští zprávy — <typ>"** uloží texty do
  `STORE.tisk.textyTyp[typ]` a `novaZprava()` je předvyplní
  (`vlozitTextyTypu`). **Per typ schválně** — špatný nadpis u strojů nemá co
  dělat u elektro revize. Prázdná pole nastavení zruší.
- **Přidat čtvrtý přepisovatelný text** = jeden řádek do `TISK_TEXTY`
  + nové pole zprávy + jeho naplnění do `window.__pdfVychoziTexty`.
- Test: `test-texty-pdf.js` (19 kontrol).

### Podbarvení okének je od v9.44 VYPNUTÉ

`VYCHOZI_TISK.barevneKolonky` je `false` (pokyn uživatele) — zaškrtnutý
zůstává jen **„Místo revize tučně"**. Kdo měl podbarvení uložené jako svoje
výchozí v profilu, dostal by ho dál, takže je tu **jednorázová migrace**
`migraceKolonky()`: smaže ten jeden klíč z `STORE.tisk` a poznamená si to do
`STORE.tisk_migrace_kolonky` (nový klíč → doplněn do `STORE_KEYS`,
`STORE_VYCHOZI`, `buildZalohaBlob()` i `obnovZeZalohy()` podle pravidla výš).
Nastavení uložené u konkrétní zprávy se nemění.

## Stroj se KONTROLUJE, nerevidují se (v9.43)

U pracovního stroje se podle **NV č. 378/2001 Sb.** a **ČSN EN 60204-1 ed.3**
dělá **kontrola**, ne revize — slovo „revize" patří vyhrazeným elektrickým
zařízením (NV 190/2022 Sb.). Uživatel to doložil vzorem od kolegy
(2026-09-11): *ZPRÁVA O PRAVIDELNÉ KONTROLE…*, *Objednatel kontroly*,
*Kontrolní technik*, *Termín další kontroly*. Týká se to **jen typu `stroje`**;
elektro a LPS zůstávají u revize.

- **Je to jedna tabulka `POJMY`, ne šedesát podmínek `aktTyp === 'stroje'`
  po kódu** — přesně ta past, kterou popisuje oddíl „Typy revizních zpráv".
  Sadu vybírá klíč `pojmy` v `TYPY_ZPRAV` (`'revize'` / `'kontrola'`),
  čte ji `pojmy(typ)`.
- **Texty jsou celé, ne skládané z kořenů.** Čeština se neohýbá strojově:
  „revize / revizi / revizí" vs. „kontrola / kontrolu / kontroly". Každý
  popisek je v tabulce napsaný celý pro obě sady.
- **Formulář:** popisky nesou `data-term="klíč"` (placeholder `data-term-ph`)
  a přepisuje je `aplikovatPojmy(typ)`. Mění se **jen první textový uzel**
  prvku — za ním v HTML bývá `<span>` s poznámkou pod čarou, o který se nesmí
  přijít.
- **`aplikovatPojmy()` musí v `novaZprava()` běžet AŽ ZA vyčištěním
  formuláře.** Reset dělá `el.value = el.defaultValue`, takže dřív nastavený
  rozdělovník by se vrátil na elektro znění. Volá se i z `nacistData()`.
- **Rozdělovník je HODNOTA, ne popisek** — přepíše se, jen když v poli stojí
  výchozí text jedné ze sad. Co si uživatel napsal sám, zůstane.
- **PDF:** `generujPDF()` si na začátku vezme `var PJ = pojmy(D.typ)` a všechny
  popisky bere z něj. Elektro i LPS proto vycházejí **znak po znaku stejně**
  (ověřeno `porovnani2.js`).
- **Názvy norem se NEMĚNÍ.** ČSN 33 1500 se opravdu jmenuje „Revize
  elektrických zařízení" — přejmenovat by znamenalo uvést špatný název normy.
  Stejně tak zůstává výchozí text „Předmětem kontroly není: … (součást
  **revize** elektroinstalace objektu)" — tam se o revizi mluví správně.
  Přejmenoval se jen **nadpis skupiny norem** u strojů
  („Revize a ochrana před úrazem" → „Elektrická bezpečnost a ochrana před
  úrazem"), protože to je náš vlastní text, ne název normy.
- **Zprávy uložené před v9.43** mají v datech uložený svůj starý rozdělovník
  („Výtisk č. 2: Revizní technik"). Program ho při načtení **nepřepisuje** —
  uložená data se za zády uživatele nemění. Popisky formuláře i PDF už
  správné jsou.
- Prefix evidenčního čísla zůstal **RS** (kolega má RZMs) — uživatel o změnu
  nežádal.
- Test: `test-pojmy-stroje.js` (43 kontrol — formulář, PDF, přepínání typů
  tam a zpět, zpráva z archivu, neplechu s rozdělovníkem).

## Záloha zdrojového kódu do ZIPu (v9.42)

Tlačítko **úplně dole v Nastavení** („📦 Záloha programu") stáhne celý program
v ZIPu. Uživatel ho chtěl pro případ, že by spadl GitHub, odkud se program
načítá — aby si ho mohl rozjet jinde.

- **ZIP se skládá VLASTNÍM kódem, nikdy knihovnou z CDN.** Je potřeba přesně
  ve chvíli, kdy síť nefunguje, takže stahovat si kvůli němu knihovnu je
  nesmysl. `zipVytvor()` píše hlavičky ručně (local `PK\x03\x04`, central
  `PK\x01\x02`, EOCD `PK\x05\x06`), komprimuje vestavěný
  **`CompressionStream('deflate-raw')`** (metoda 8); když ho prohlížeč nemá
  (starší iOS Safari), uloží se nekomprimovaně (metoda 0) — ZIP je větší,
  ale platný. Vše je pod 4 GB, takže žádné ZIP64.
- **Přes Pages se nasazuje CELÝ repozitář** (`.github/workflows/pages.yml`),
  takže si aplikace umí `fetch()`em stáhnout i `CLAUDE.md`, `pages.yml`
  a `.nojekyll`. Service worker je drží v cache → **záloha jde pořídit
  i offline**, což je celý smysl.
- **Externí zdroje se berou Z DOM**, ne z ručního seznamu: `script[src]`
  a `link[rel=stylesheet][href]` s absolutní URL, a uvnitř staženého CSS
  všechny absolutní `url(...)` (písma). Nikde se nejmenuje konkrétní doména,
  takže výměna knihovny ZIP nerozbije. Do `index-offline.html` se cesty
  přepíšou na `knihovny/`; originální `index.html` zůstává v ZIPu nedotčený.
- **`zipStahni()` MUSÍ mít časový limit** (`AbortController`, 15 s).
  Nedostupná síť (firemní proxy, odpojený tunel) umí `fetch` **zaseknout**
  místo toho, aby vrátila chybu — bez limitu by balení viselo napořád.
  Zjištěno při testech 2026-09-11.
- **Bundlovat jde jen zdroj, který posílá CORS hlavičku.** cdnjs
  i fonts.gstatic.com ji posílají; `<script src>` by se načetl i bez ní,
  ale `fetch()` ne. Při výměně knihovny to ověřit.
- Neúspěch jedné položky ZIP neshodí — vynechá se, zapíše se do
  `JAK-TO-ROZJET.txt` a řekne uživateli. Záloha kódu nesmí padnout kvůli
  jednomu fontu, ale taky se nesmí tvářit jako plně offline, když není.
- **Data v ZIPu nejsou** (rozhodnutí uživatele) — ta má vlastní tlačítko
  „⬇️ Stáhnout zálohu". Návod na to výslovně upozorňuje.
- Testy: `test-zip-kodu.js` (28 kontrol — včetně rozbalení a **reálného
  spuštění programu s odstřiženou sítí**) a `test-ulozit-typy.js` (7).

**Pasti při testování** (stály hodinu, ať je to příště rychlejší):
1. `page.evaluate(() => stahnoutKodZip())` **spadne** — Playwright čeká na
   vrácený slib a stažení mu zabije kontext. Musí být `() => { stahnoutKodZip(); }`.
2. Service worker si po převzetí kontroly stránku sám reloadne (PWA
   auto-update). V testu se musí vypnout jeho **registrace**
   (`navigator.serviceWorker.register = () => new Promise(() => {})` přes
   `addInitScript`), ne stahování `sw.js` — ten musí do ZIPu jít.
3. `showSaveFilePicker` v headless bez uživatelského gesta **nikdy
   nedoresolvuje** → v testu ho smazat, ať se jede cestou stažení.
4. Sandbox nepouští cdnjs. Knihovny se nasimulují lokálním serverem, který
   **posílá `Access-Control-Allow-Origin`** (`corsserver.py`) — obyčejný
   `python3 -m http.server` ne, a fetch by selhal na CORS.

## Kresba stromu — JEDNA ČÁRA = JEDEN KABEL (v9.41)

**Nejdůležitější pravidlo celé kresby.** Ve v9.40 se kreslila **jedna společná
svislice** a potomci z ní odbočovali. Uživatel to odmítl jako elektrotechnickou
chybu: „jsou to dva kabely z RH a nakreslená je jen jedna čára." Společná
svislice je obrázek **sběrnice** — jako by z rozváděče šel jeden kabel, který
se teprve pak rozvětví. Ve skutečnosti jde z každého jističe vlastní kabel,
takže **z dolní hrany rámečku vychází tolik svislic, kolik je vývodů**.

- **Pořadí kabelů je zprava doleva**: potomek 0 dostane nejpravější (nejkratší
  čáru), poslední nejlevější (nejdelší). Jen tak se **žádné dvě čáry
  nezkříží** — kabel pozdějšího sourozence leží vlevo od veškerého obsahu
  těch dřívějších a hlubší úrovně jsou vždycky vpravo od průběžných čar
  mělčích. Obrácené pořadí by vedlo čáru přes rámečky sourozenců.
- **Průchody stromem vrací `rodic` / `poradi` / `deti`**, ne původní booleany
  `cesta`. Jsou to údaje **bez jednotek** — geometrii z nich počítá až
  `stromGeometrie()`, takže obrazovka jede v px a tisk v mm ze stejného
  modelu. V DFS pořadí je rodič vždycky dřív než potomek, takže index stačí.
- Rozteče: **`off`** (levá hrana rámečku → nejlevější kabel), **`rozestup`**
  (mezi rovnoběžnými kabely), **`mezera`** (nejpravější kabel → obsah
  potomka). Pro rodiče s N vývody a `vejir = (N-1)*rozestup`:
  `drop_i = P.lx + off + (vejir - i*rozestup)`, `lx_i = P.lx + off + vejir + mezera`.
- **Pojistka `maxLx`**: rozváděč s deseti vývody by vytlačil rámečky mimo
  stránku, proto `stromGeometrie()` jede dvakrát — napoprvé změří, kam to
  uteče, a když přeleze, zmenší všechny rozteče společným poměrem
  (dolní mez 40 %, ať čáry nesplynou v jednu šmouhu).
- **Odsazení dělá `margin-left` obsahu, ne `padding-left` řádku** — absolutní
  čáry se tak měří od levé hrany řádku a pořád ze stejné nuly.
- **Paralelní napájení z jednoho jističe = dvě čáry** se stejným popiskem
  (rozhodnutí uživatele 2026-09-11). Vyjde to samo: dva potomci napájení
  z téhož řádku jsou ve stromu dva uzly.
- **Značka jističe na čáře se nekreslí** — stačí text (rozhodnutí uživatele).
- **Popisek propoje je jen `kabel · označení (jištění)`** — bez názvu obvodu
  (pokyn uživatele 2026-09-14, přeškrtal ho v snímku). U vývodu do podružného
  rozváděče jen opakuje jméno, které stojí hned pod ním v rámečku
  („FU5 — Rozváděč 31RM3 – vlevo" → rámeček „31-RM3"), a u většího stromu se
  kvůli němu kresba nevejde na šířku A4. Zkrátilo to popisky zhruba o dvě
  třetiny. **Když označení chybí, zaskočí název obvodu** — jinak by u jističe
  nebylo vůbec nic. „Jiný řádek" si dál nese svůj vlastní text.
  Test: `test-popisek-propoje.js` (10 kontrol).

## Kresba stromu — rámečky a popsané propoje (v9.40)

Strom byl do v9.39 odsazený **textový seznam**. Uživatel poslal náčrt tužkou
a chce **blokové schéma**: rozváděč = rámeček, propoj = čára a **u každého
propoje typ kabelu a hodnota jištění** („nakreslil jsem to jen u jednoho jako
ukázku"). Kreslí se tak na **všech třech místech** — panel v programu, blok
v PDF zprávy i samostatné schéma.

- **Kreslí se na JEDNOM místě: `stromKresba(radky, o)`.** Dřív to byly tři
  kopie téhož odsazení (`renderRozvStrom`, `stromProPdf`, `schemaRadekHtml`),
  které se pomalu rozcházely. Rozměry drží tři sady voleb — `STROM_PANEL`
  (px), `STROM_TISK` (mm, blok ve zprávě), `STROM_SCHEMA` (mm, samostatné
  schéma, navíc `umisteni: true`).
- **Strom se kreslí z PLOCHÉHO seznamu**, takže stránkování ve
  `schemaVykreslit()` zůstává netknuté. (Podklad pro čáry se ve v9.41 změnil
  z `cesta` na `rodic`/`poradi`/`deti` — viz oddíl výš.)
- **Vějíř kabelů k potomkům musí být blok POD rámečkem** (ve v9.41 už s N
  absolutními spany uvnitř), ne span umístěný podle rámečku. Ten by musel
  znát jeho výšku (mění se s délkou názvu i s fontem) a čáry by od rámečku
  odskakovaly. Průběžné čáry absolutní spany (`top:0;bottom:0`) být můžou —
  leží vlevo od obsahu řádku, takže rámeček nepřeškrtnou.
- **Kabel se do vazby musel doplnit** — do v9.39 ho žádná cesta nenesla,
  přestože v datech je. Tři místa: `stromRadkyKarty()` (`inp[15]` u obvodu,
  **`inp[14]` u hlavičky chrániče** — Ch. je `<select>`, proto ten posun),
  `vazbaProCil()` v `rozvStromData()` a `stromZDat()` (`m.kabel`).
- **Záloha z „Přívodu"** řeší až kreslení (`stromKabelVazby`), ne data: když
  je sloupec Kabel prázdný, vezme se pole „Přívod" **cílového** rozváděče.
  Text se **nijak nerozebírá** — je to celá věta („CYKY 4B×16 mm² ukončen
  v RMS 1 na svorkách…"), jen se zkrátí. Program si z ní nic nedomýšlí.
- **Jednotka „A" se nepřidává, když si ji uživatel napsal sám**
  (`stromProud()`) — z hodnoty `3x40A` dřív vyšlo „3x40A A".
- **U kořene je propojem jeho „Přívod"** — vypíše se nad rámečkem jako
  „přívod: …". Prázdný přívod = nic (pak se ukáže „hlavní rozváděč").
- **V rámečku je JEN název** (pokyn uživatele — „přesně jak je můj náčrt").
  Umístění je drobným šedým textem **vedle** rámečku, ne pod ním: pod ním
  by leželo u páteře a pletlo by se s popiskem dalšího propoje.
- Zlom stránky uprostřed větve svislou čáru přeruší — ponecháno vědomě,
  alternativa (nedělit větve) by u velkého areálu nechávala půl stránky
  prázdné.

## Samostatný tisk schématu rozváděčů (v9.39)

**Samostatný výtisk NESMÍ jít přes `generujPDF()`.** Ta má tři vedlejší
účinky: zapíše zprávu do archivu, přepne na `screen-pdf` a vysype
`#pdf-pages`. Do v9.38 to tak „🖨️ Tisk schématu" dělal — bez ptaní uložil
soubor a nechal uživatele stát v náhledu celé revize. Navíc je strom vsazený
do kapitoly „Naměřené hodnoty", takže vyfiltrovaná stránka s sebou vždycky
přinesla i tabulku měření prvního rozváděče.

Schéma se proto kreslí samo, do vlastní obrazovky **`#screen-schema-pdf`**
(lišta ← Zpět · 🖨️ Tisk přímo · 💾 Uložit PDF, kontejner
`#schema-pdf-pages`) — přesně podle vzoru náhledu Plánu revizí.

- `stromTisk()` → `schemaVykreslit(D, stromZDat(D))`; kontroluje
  i `stromZapnut()`, ne jen existenci vazeb.
- **`showScreen('schema-pdf')` musí předcházet měření výšky** — ve skryté
  obrazovce mají prvky nulovou velikost a dělení stránek vyjde mimo
  (stejná past jako u plánu).
- Stránka se měří s `min-height:0`, jinak by každá „naměřila" 297 mm a
  nikdy by se nic nerozdělilo. **Po dělení se `min-height` vrací**, ať list
  v náhledu vypadá jako papír. Do PDF stejně `renderPagesToPDF` velikost
  natvrdo přepíše.
- Obsah listu: **hlavička** (místo revize, adresa, ev. číslo, datum revize
  = `ukonceni` nebo `vypracovani`, technik) **+ strom + umístění** u každého
  rozváděče. Popis jističe ve stromu tam patří — je to ta informace, odkud
  rozváděč vede; celá tabulka měření ne.
- **Zpět** vrací tam, odkud se přišlo — `showScreen` žádnou historii nevede,
  takže se aktivní obrazovka zapamatuje do `__schemaZpet` PŘED přepnutím.
- `pdfProgressShow(total, proTisk)` — u tisku overlay hlásí „Připravuji tisk",
  ne „Ukládám PDF" (nic se neukládá).

## Rozváděče — kopie a přesun obvodů mezi nimi (v9.35)

- **`copyRozvadec(el)`** klonuje kartu rozváděče i s obvody a vkládá ji hned
  pod originál. `cloneNode(true)` přenáší hodnoty `<input>` a zaškrtnutí, ale
  **NE výběr `<select>`** — ten se dopisuje ručně podle originálu (stejná past
  jako v `copyRcdGroup`). RCD skupiny v kopii dostanou **nová `data-rcd-group`**,
  jinak by mazání chrániče sáhlo do obou rozváděčů. Posluchače se klonováním
  neberou, takže se po vložení znovu navazuje drag&drop i změna typu chrániče.
- **Tlačítko „✕ Odebrat rozváděč" se generuje vždycky** a schovává ho
  `renumberRozvadece()`, když je rozváděč jediný. Dřív se u prvního rozváděče
  negenerovalo vůbec — jeho kopie by pak nešla smazat.
- **Obvod jde přetáhnout i do jiného rozváděče.** V `initRowDnd()` se cíl
  zjišťuje z `tr.parentNode` **až při události**, ne z closure — jinak by řádek
  po přesunu (nebo po kopii) pouštěl do své původní tabulky. Povolení dropu
  řeší `smiSemPustit()`: stejná tabulka vždy, cizí jen mezi tabulkami obvodů
  (`jeTabulkaObvodu()` = uvnitř `#rozvadece-container`). Dokumentace, přístroje,
  LPS zemniče i seznamy strojů tak zůstávají uzavřené samy do sebe.
  Po přesunu se přečíslují **obě** tabulky, zdrojová i cílová.
- **`rcdTypZmenen(sel)`** je společná obsluha změny typu chrániče — tabulku,
  řádek i skupinu si zjistí z DOM. Dřív to byla closure nad `tbody`/`trMain`,
  takže po přesunu chrániče do jiného rozváděče přibývaly podřádky ve starém.
- Testy: `test-kopie-rozvadec.js` (12) a `test-presun-obvod.js` (15, včetně
  přesunu celé RCD skupiny i s podřádky). **Tažení v testu potřebuje po
  `mouse.down()` nejdřív drobný pohyb**, jinak prohlížeč tažení nezahájí,
  a zdroj i cíl se musí vejít do okna — jinak drop spadne mimo.

## Záloha databáze — zápis a čtení musí sedět (v9.34)

`buildZalohaBlob()` (~ř. 12061) a `obnovZeZalohy()` (~ř. 12292) mají **každá
vlastní ruční výčet klíčů**. Když se přidá nový klíč do STORE, musí se doplnit
do OBOU — jinak se buď neuloží, nebo se tiše zahodí při obnově.

**Co se stalo (nahlášeno 2026-09-09):** `plan` se do zálohy zapisoval od
v9.206 (2026-08-20), ale řádek, který ho čte zpět, **nikdy neexistoval**.
Uživatel přišel o všechno, co v plánu není odvozené z archivu — ručně přidané
objekty, ruční termíny v buňkách roku, složky, techniky, štítky, EX.
Na stejném zařízení se chyba neprojeví (STORE.plan v paměti přežije a obnova
ho jen nepřepíše), udeří přesně ve chvíli, kdy je záloha k něčemu — po ztrátě
dat nebo na jiném počítači.

Pravidla, která z toho plynou:

1. **Nový klíč = tři místa**: `STORE_KEYS`, `STORE_VYCHOZI`, `buildZalohaBlob()`
   **a** `obnovZeZalohy()`. (`STORE_KEYS` sám o sobě do zálohy nestačí —
   dřív to tvrdila i tahle dokumentace a nebyla to pravda.)
2. **Fallback z localStorage v `loadStore()` jede přes `STORE_KEYS`**, ne přes
   ruční výčet — dřív v něm chyběly `strojeMereni`, `strojeKontroly`
   a `auto_zaloha_*`. Na iOS je to jediná cesta načtení (IDB je tam vypnutá),
   takže chybějící klíč se po prvním dalším `saveStore()` z disku ztratil.
3. **Obnova nesmí mlčky přepsat plán**: potvrzovací dialog ukazuje počet
   objektů v záloze i varování, když je současný plán větší. Chybí-li v záloze
   klíč `plan` úplně (zálohy před v9.206), stávající plán se nechá být.
4. **Formát `revize-el-plan` musí poznat každá cesta importu** — drag&drop
   (~ř. 3950), `importDatabaze()` a **taky `zpracovatZpravuData()`** (hlavní
   tlačítko „Načíst"), kde chyběl a soubor plánu propadl do `nacistData()`
   jako by to byla zpráva.
5. **Test `test-zaloha-plan.js`** ve scratchpadu hlídá celé kolečko
   plán → záloha → vyčištěný prohlížeč → obnova → restart.

## Typy revizních zpráv (elektro / LPS / stroje)

Program umí **tři typy zpráv** — `aktTyp` ∈ `elektro` | `lps` | `stroje`.
Typ **nebyl nikde centralizovaný**: byla to zhruba šedesátka binárních testů
`aktTyp === 'lps'` / ternárů `… ? 'LPS' : 'Elektro'`, takže třetí hodnota by se
všude tiše chovala jako elektro. Proto vznikla tabulka **`TYPY_ZPRAV`**
(hned za `var aktTyp`) + `typInfo(t)`:

```js
TYPY_ZPRAV.stroje = { label:'Stroje', badge:'badge-stroje', bar:'tab-bar-stroje',
                      planDruh:'T', prefix:'RS', pdfNadpis:'…', planPopis:'stroje' };
```

**Přidáváte-li čtvrtý typ** (roadmapa #10 jich má ještě osm — spotřebiče,
trafo, osvětlení…), sáhněte na tahle místa:

1. `TYPY_ZPRAV` — nový záznam. Tím se rovnou spraví štítek v archivu,
   filtr, breadcrumb, fulltext, „naposledy otevřené", značka do plánu,
   předmět e-mailu, rozpoznání souboru zprávy, obnova draftu i číselná řada
   v `navazatZpravu` (všechna tahle místa už jedou přes `typInfo()`).
2. `aktivniTabBar()` funguje sama — projde `TYPY_ZPRAV` a najde viditelný bar.
3. HTML: nový `tab-bar-<typ>` + panely `tab-<typ>-*`, karta na `screen-podtyp`
   (pokud typ patří pod elektro) nebo dlaždice na hlavní straně.
4. `novaZprava()` — větev pro inicializaci a skrývání nehodících se karet.
   **Pozor:** podmínky jsou psané jako `(typ === 'elektro') ? '' : 'none'`,
   ne `(typ === 'lps') ? 'none' : ''`, právě aby nový typ nespadl do elektra.
5. `collectXData()` / `restoreXData()` + volání v `getData()` a `nacistData()`.
6. `NORMY.<typ>` + tab v editoru norem (`normy-tab-<typ>`),
   `TYPICKE_ZAVADY_<TYP>` + větev v `getTypickeZavady()`, `magicPopis()`,
   `magicZaver()`, `TYPY_TEXTU` + `TYPY_TEXTU_FILTRY`.
7. **PDF a `cisloKapitolyZavady()` současně** — číslování kapitol je na dvou
   místech a musí sedět, jinak závěr odkazuje „v kapitole N", která neexistuje.
   U LPS i strojů platí `secZavady = secBase + 2` (proměnná `dveKapitoly`).

### Stroje — ČSN EN 60204-1 ed.3 (v9.30)

- Vstup: **pátá karta na `screen-podtyp`** (`pt-stroje`), ne dlaždice na hlavní
  straně — pokyn uživatele 2026-09-02 („aby nám nenabyly dlaždice"). Ev. číslo
  má prefix **RS**.
- Taby: `1. Titulní strana | 2. Stroj | 3. Přístroje | 4. Měření | 5. Kontroly
  | 6. Závěr & Závady`.
- **Přepínač rozsahu** `f_stroje_rozsah`: *jeden stroj* (identifikace je na
  titulce) nebo *soubor strojů* (karty jako rozváděče, každý stroj má vlastní
  seznam měření i kontrol, v PDF podkapitoly `secBase.1`, `secBase.2`…).
- **Měření a Kontroly nejsou mřížka obvodů, ale plochý editovatelný seznam**
  (tak to má i konkurence): řádky `data-rowtype="stroj-nadpis"` (členicí řádek
  s článkem normy) a `stroj-polozka`. Měření = text / hodnota / jednotka,
  Kontroly = text / `<select>` výsledek. Sloupec **poznámky se do PDF netiskne**.
  Řádky jde přidávat, kopírovat, mazat i přetahovat — `mkDelTd()` a
  `initRowDnd()` fungují beze změny. `renumberRows()` se jich záměrně netýká
  (seznam nemá sloupec s číslem).
- **Nápověda k hodnotám**: položka měření může mít `ph` (šedý náznak v poli
  Hodnota — mezní hodnota dle normy) a `tip` (bublina s celým vysvětlením
  a článkem normy). Do dat se ukládají jako `napoveda` / `popis`, aby
  nezmizely po načtení zprávy z archivu. **Nikdy to nejsou hodnoty** —
  placeholder se do PDF nedostane, pole zůstává prázdné.
- **Levý padding textu řádku musí být inline** (`padding:.3rem .4rem .3rem 17px`).
  CSS pravidlo `td.dnd-num-cell input{padding-left:15px}` je slabší než
  inline styl, takže bez toho úchyt ⠿ leze do textu (nahlásil uživatel).
- Výchozí sady `STROJE_MERENI_VYCHOZI` (čl. 18.2–18.6) a
  `STROJE_KONTROLY_VYCHOZI` (16 bodů). Tlačítko **„Uložit jako výchozí pro
  příští zprávy"** je ukládá do `STORE.strojeMereni` / `STORE.strojeKontroly`
  (jsou v `STORE_KEYS`, tedy i v záloze) — ukládá se **jen kostra**, ne
  naměřené hodnoty.
- **Identifikace stroje je u režimu „jeden stroj" na titulní straně**
  (pokyn uživatele 2026-09-02, tak to má konkurence) — `#stroje-blok`
  se přesouvá mezi `#stroje-titulka-host` (titulka) a `#tab-stroje-objekt`
  (soubor strojů). **Přepínač rozsahu do přesouvaného bloku nepatří** —
  změna jeho hodnoty by odstěhovala sám přepínač pryč z obrazovky
  (a Playwright na tom zacyklí „element is not visible").
- U strojů se **neptáme na adresu objektu** (`#f-adresa-wrap` skryté) —
  adresa je v poli Provozovatel.
- Karty `scard-rozsah-popis` (předmět revize je/není, popis),
  `scard-ochrana-char` a `scard-dokumentace` **bydlí v elektro tabu
  `#tab-popis` a přesouvají se podle typu**. Přesun **musí být obousměrný**,
  jinak po otevření zprávy o stroji chybí u elektro revize. Bez toho přesunu
  se pole vytisknou do PDF, ale ve formuláři na ně uživatel nedosáhne —
  přesně tuhle chybu měla v9.30–v9.32.
- Data: `D.stroje = { rozsah, seznam: [{ …hlavička…, mereni: [], kontroly: [] }] }`.
- `POPIS_STROJE` je definovaný **jednou** a používá ho magic tlačítko
  i knihovna typických textů, ať se ty dva texty nemůžou rozejít.
- V **Plánu revizí** se stroje počítají jako značka **T**.
- Lhůta příští revize: volba „Stroje a technologická zařízení (2 roky)"
  v modálu se vybírá přes `option[data-pro="stroje"]`, ne přes `value` —
  hodnotu „2" má i volba pro divadla a kina.

## Už implementované (neřešit jako nový nápad)

- ✅ **Odběratelé (zákaznická knihovna)** — scard na hlavní straně,
  modal pro CRUD (název, adresa, IČO, DIČ, telefon, e-mail, IBAN,
  poznámka), tlačítko 🔍 „Načíst z ARES" v modálu. Ve formuláři zprávy
  dropdown „Vybrat z knihovny odběratelů" + tlačítko „💾 Uložit jako
  odběratele". Počítadlo zpráv v archivu přes `odberatel_id`.
- ✅ **ARES API lookup podle IČO** — u Provozovatele, Objednatele
  i v modálu Odběratele. Volá
  `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/{ico}`,
  vyplní název, adresu, DIČ. Funkce `lookupIcoFromAres` se dá
  znovupoužít (přes `targetCallback` pro rozhoz do více polí).
- ✅ **Záloha/obnovení databáze** — scard „💾 Záloha a obnovení",
  export do JSON souboru (celé STORE), import s potvrzením.
- ✅ **„Nová – kopie označené"** — v archivu tlačítko 🔗 Navázat:
  hluboká kopie staré zprávy, nové ev. číslo, dnešní data, druh
  revize se přehodí na Pravidelná pokud byl Výchozí, vyčistí
  naměřené hodnoty a závady. Funkce `navazatZpravu(i)`.
- ✅ **Datalisty s typickými hodnotami** — Ochrana před úrazem,
  Typ zemniče, Zdroj el. proudu (ČEZ / EG.D / PRE…), Název obvodu,
  Typ kabelu, Proud jističe, Charakteristika, IΔn RCD, Název
  rozváděče. Všechny mají `autocomplete="off"`.
- ✅ **Auto-číslování řádků měření** — `renumberRows(tbody)`.
  Funguje pro obvody, RCD hlavičky (podřádky RCD číslo nemají)
  a LPS-row. Aktualizuje se při copyRow, delRow, addMereniRowTo,
  addRcdRow, copyRcdGroup.
- ✅ **Magic tlačítka pro popis a závěr** — `magicPopis` má 4 varianty
  (dum / byt / prumysl / lps / lps1390); `magicZaver` vybírá dle
  aktTyp + celkový_výsledek + LPS norma.
- ✅ **Typické závady s normou** — `TYPICKE_ZAVADY` (elektro, 20×),
  `TYPICKE_ZAVADY_LPS` (62305, 16×), `TYPICKE_ZAVADY_LPS_1390`
  (ČSN 34 1390, 16×). Dropdown v každé závadě filtrovaný přes
  `getTypickeZavady()`.
- ✅ **LPS kompletní podpora** — vlastní taby (Objekt & LPS,
  Prohlídka LPS, Měření zemničů), sběr do `D.lps`, restore přes
  `restoreLpsData`, vlastní PDF stránka (sekce 5+6), přepínač
  ČSN EN 62305 vs ČSN 34 1390 synchronizovaný mezi titulní
  checkboxem a Prohlídka LPS dropdownem, dynamický label Třída LPS
  (I–IV vs kategorie obyčejný/zesílený/zvláštní), skrytí
  62305-specifických polí (mřížka, Typ A/B, LPZ zóny, SPD)
  pro 1390, dynamický PDF obsah dle volby normy.
- ✅ **Plán revizí — přívlastky, sdílení, vlastní nadpis PDF** (2026-08-20):
  `STORE.plan.stitky` = vlastní kategorie objektů (kotelna, rozvodna nn,
  výbušný prostor), objekt má `stitky: [id]`, filtr má volbu `stitek:<id>`
  a lišta hromadné přidělení. Objekt bez zprávy v archivu = **fialový řádek**
  (`tr.plan-rucni`). U provozovatele se počítají budovy i objekty.
  **Naplánované termíny** se dopočítají z `objekt.cyklus`, když zpráva nemá
  vyplněnou doporučenou lhůtu (dřív u takových objektů nebylo žluté nic).
  Plán jde uložit jako `_format: 'revize-el-plan'` (📤 Soubor pro kolegu)
  a načíst zpátky (📥) — načtení vždy **přepíše** plán a ptá se.
  `buildZalohaBlob()` **nově obsahuje `plan`** — dřív se plán do zálohy
  vůbec nedostal. Ve zprávě přibyla pole `f_nadpis_vlastni`
  a `f_nadpis_doplnek` pro použití zprávy jako přílohy.
  **Pozor na CSS:** program používá `var(--surface)` a `html.dark`,
  ne `var(--card)` / `[data-theme="dark"]` — na tom se první verze stylů
  plánu tiše rozbila.
- ✅ **Plán revizí — hromadné úpravy** (2026-08-20): zaškrtávátko na začátku
  řádku (`__planVybrane`, Shift označí úsek podle `__planPoradi`, checkbox
  u složky označí vše uvnitř). Lišta `#plan-hromadne` umí: do složky, technik,
  EX, lhůty, **sloučit** duplicity (`planVybraneSloucit` — termíny se vlijí
  do prvního objektu) a **odebrat z plánu** (ptá se; objekty odvozené
  z archivu se jen skryjí do `STORE.plan.skryte`, tlačítko 🚫 Skryté je vrátí).
- ✅ **Plán revizí — doplnění historie mimo program** (2026-08-20): tři cesty,
  jak do plánu dostat revize, které nejsou v archivu.
  **📋 Vložit z Excelu** (`planRozborVlozeni` + `planVlozitPotvrdit`) rozebere
  TSV ze schránky: hlavička s roky, značky S/H/T i EL/LPS/T, měsíce z řádku
  pod objektem, dvojice „leden+září" (každý druh svůj měsíc), „zrušeno"
  a pomlčky, oddíly (KOTELNY) volitelně jako budovy, pokračovací řádky názvu,
  zopakované hlavičky se přeskočí. Barvy schránka nepřenáší → EX a technik
  ručně. **Ruční termín** klepnutím na buňku. **🔢 Dopočítat řadu**
  (`planDopocitat`) z poslední revize a lhůty — **vždy se ptá a ukazuje,
  co zapíše** (pokyn uživatele: předchozí technik mohl mít termíny jinak),
  a nikdy nepřepíše už vyplněný rok.
  Buňka roku drží položky po druzích (`polozky: [{druh, mesic, stav}]`), takže
  EL může být v lednu a LPS v září — `planSkupinyBunky` je pro zobrazení spojí.
- ✅ **Plán revizí — značky druhů**: **EL** = elektroinstalace,
  **LPS** = hromosvod, **T** = technologie a zařízení (rozhodnutí uživatele
  2026-08-20; původní S/H se převádí přes `planMigraceZnacek`).
  Plán je **jen pro uživatele a jednoho kolegu — do Novinek nepatří**.
- ✅ **Plán revizí — strom složek** (2026-08-20): uspořádání
  **🏢 provozovatel → 🏠 budova → 📄 objekt** jako v Průzkumníku, tlačítko
  `+`/`−` u složky, přesouvání myší (`planPresunout`, pravidla i pro tažení
  i pro okno objektu), provozovatel se vybírá z knihovny odběratelů.
  Objekty se ve složce řadí **podle data příští revize** (`planPristiRadku`),
  ne podle data provedení. **Sbalená složka shrne termíny všech objektů uvnitř
  do sloupců podle roku** (`planSouhrnSlozky`) — to je ten pohled „vidím celou
  budovu najednou". Do PDF jde přesně to, co je vidět (`planTiskoveRadky`).
  Nezařazené objekty spadnou do složky „📦 Nezařazené objekty".
  Data: `STORE.plan.slozky`, `objekt.rodic`, `STORE.plan.otevrene`.
  Původní ploché „skupiny" se jednorázově převedly na budovy (`planMigraceSkupin`).
- ✅ **Plán revizí** (vstup: třetí karta na hlavní straně) —
  víceletá tabulka objekt × rok podle Excelu, který si uživatel vede jako
  správce areálu (MPBP příloha 7). Objekty se odvozují z archivu podle
  **„Místa provádění revize"** (`planKlicZpravy`), hotové revize se plní
  z data zprávy (elektro → S, LPS → H), příští termín **výhradně** z `D.pristi`
  (pole „Termín příští revize" na titulní straně) — `planPristiTermin`.
  **Odhad z textu doporučené lhůty se úmyslně nepoužívá** (pokyn uživatele
  2026-08-20: v plánu, podle kterého se objíždí areál, vypadá odhad jako
  fakt). Chybí-li datum, řádek dostane červený štítek `⚠ CHYBÍ TERMÍN`,
  buňka roku červený rámeček s otazníkem, nad tabulkou je souhrnné varování
  s tlačítkem „Ukázat jen tyto" a ve filtru je volba `chybi`.
  Řadu dopředu lze dopočítat z `objekt.cyklus` (⏱ Lhůty). Vlastní objekty se přidávají ručně;
  archivní objekt se stane vlastním záznamem, teprve když se u něj něco
  vyplní (`planZajistitObjekt`). Umí: označení **EX** (nutné oprávnění pro
  prostředí s nebezpečím výbuchu), přidělení technika s barvou, skupiny
  (oddíly jako „Kotelny"), ruční termíny, filtry, hledání a **export do PDF
  na šířku**: `planExport` otevře okno s nadpisem dokumentu
  (`STORE.plan.tisk` = nadpis, podnadpis, bezDatumu — kvůli použití plánu
  jako přílohy MPBP), pak se ukáže **náhled** (`screen-plan-pdf`) s tlačítky
  Tisk přímo / Uložit PDF / Nadpis dokumentu. Dělení stránek podle naměřené
  výšky — **obrazovka náhledu se musí ukázat dřív, než se měří**, jinak mají
  prvky nulovou velikost. Data v `STORE.plan` (v STORE_KEYS i v záloze).
- ✅ **Automatické rolování při přetahování** (2026-08-20) — táhne-li se řádek
  měření, rozváděč nebo objekt v plánu k okraji, posouvá se samo: nejdřív
  posouvatelný rámeček pod kurzorem (`.plan-scroll`), a když je na konci,
  celá stránka. Past, na kterou jsme narazili: **`dragover` se během
  skutečného tažení skoro nespouští** (v testu 1× za celé tažení), kdežto
  událost `drag` chodí spolehlivě — polohu proto bereme z obou. rAF během
  nativního tažení běží normálně. Konec tažení hlásí prohlížeč jako (0,0),
  což se musí ignorovat, jinak seznam vystřelí nahoru.
- ✅ **PWA auto-reload po update** — network-first pro HTML,
  listener `controllerchange` → načte se sama jen v klidu, jinak pruh
  „Načíst" (od v9.126, viz oddíl „Nová verze se jen nabídne…").
  Uživatel nemusí hard-reloadovat; cache bump v sw.js stačí.

- ✅ **Knihovna textů — ukládání části a vkládání na kurzor** (2026-08-20):
  `ulozitDoKnihovny` uloží **jen označený úsek** textarey, když v ní nějaký
  je (jinak celé pole); takový snippet má `cast: true` a v seznamu štítek
  ČÁST. `vlozitSnippet` má tři režimy: `append` (na konec), **`kurzor`**
  (na pozici zapamatovanou v `__snipPozice` při otevření knihovny, doplní
  mezery kolem) a `replace`.

- ✅ **Formátovaný text jako ve Wordu** (2026-08-31): pole s prózou
  (`textarea[data-rich]`: popis, závěr, předmět je/není, důvod mimořádné,
  seznam příloh, popis závady) se doplní o `div.rich-edit`
  (`contenteditable`), původní textarea zůstane skrytá jako držitel hodnoty
  — proto ukládání, archiv, zálohy, diktování i AI fungují beze změny.
  Zápis do `.value` je odchycený přes `Object.defineProperty`, takže
  programové nastavení hodnoty se hned projeví v editoru. Ukládá se text
  s povolenými značkami (`<strong> <em> <s> <u> <span style="color">`),
  `richSanitizuj()` nic jiného nepustí, `richHtml()` ho vkládá do PDF.
  Formátování dělá `document.execCommand` (styleWithCSS jen pro barvu).
  **První podoba s textovými značkami (`**tučně**`) byla špatně** —
  uživatel to odmítl („nemůže to fungovat jako ve Wordu?"), převod starých
  značek ale zůstal kvůli zprávám uloženým ve v9.211.
- ✅ **Lišta nad textovým polem — Ω a formátování** (2026-08-20):
  plovoucí `#txt-lista` se ukáže **jen nad poli `.rich-edit`** (souvislý text).
  V tabulce měření, v dialozích, v nastavení ani v jednořádkových polích se
  neukazuje — uživatel to výslovně odmítl (2026-08-31: „zobrazuje se to skoro
  všude a pěkně mě to štve"). Symboly Ω µ ° ± ² Δ + **B / I / S̶ / barva /
  zrušit**; lišta mizí na `focusin` jinam i na `mousedown` mimo pole.
  Formátování se do textu zapisuje **značkami** (`**tučné**`, `__kurzíva__`,
  `~~škrtnuté~~`, `{{#c0392b|barevné}}`) — data zůstávají obyčejný text,
  takže archiv, zálohy i staré zprávy fungují beze změny. Do PDF to
  převádí `richHtml()` (použité v `odstavceHtml`, u předmětu revize,
  důvodu mimořádné, závad a seznamu příloh), `richText()` značky odstraní.
  Tlačítka reagují na `mousedown` s `preventDefault` — na `click` by pole
  ztratilo označený text dřív, než se stihne přečíst.

## Roadmapa — co zbývá udělat (wishlist z DM Revize)

Uživatel má placený program **DM Revize** (https://elektro.dmrevize.cz)
a poslal fotky funkcí, které chce i u nás. **Tento seznam berte jako
wishlist** — nerealizovat automaticky, ale **když se uživatel zeptá
„udělejme funkci X"**, vědět, co X znamená.

Pořadí podle **hodnota/pracnost**. Čísla jsou historická (pro
dohledání v předchozích diskuzích), nepřerovnávám je.

### 🔥 Nejvyšší priorita — velká hodnota, realizovatelné

1. **Knihovna textových bloků** („Rychlé vložení textů" v DM) —
   snippety pro odstavce, aby revizak nepsal opakující se texty
   (poučení provozovatele, typické závěry, popisy). Rozdělit na
   `od autorů` (přednastavené) a `vlastní` (uživatel si přidá).
   Realizace: localStorage + panel s vyhledáváním.

4. **Filtry v archivu + recenty** — podle odběratele / typu /
   stavu (aktivní/ukončená) / roku. Panel „Naposledy otevřené"
   s pin funkcí.

6. **QR kódy na titulní stranu** — vlevo vCard revizního technika,
   vpravo info o zprávě (URL/hash pro ověření). Knihovna:
   `qrcode.js` (~15 kB). Generuje se client-side do PDF.

### ⚙️ Střední priorita

7. **Nastavení tisku** (levý panel v DM Revize):
   - Razítko technika (obrázek nahraný v profilu → render na konec PDF)
   - Malé razítko na každé straně
   - Vodoznak
   - Barevné pozadí titulní strany
   - Závady – každá na vlastní stránku (toggle)
   - Závady – tisknout jen neodstraněné (toggle)
   - Fotek závad na řádek: 0 / 1 / 2 / 3
   - Tisknout přílohy PDF (merge přes `pdf-lib`)

8. **Fotografie u závad** — upload obrázků k jednotlivým závadám,
   render v PDF podle nastavení fotek na řádek.

9. **Rich text editor pro popisy/závěr** — contenteditable +
   toolbar (B / I / U / seznamy / zarovnání / tabulka / obrázek).
   Alt: lightweight knihovna (Quill ~100 kB).

10. **Další typy revize** (DM jich má 11). ✅ **Stroje hotové (v9.30),
    ✅ Spotřebiče hotové (v9.67, přepracované v9.69).** Zbývají: **Trafo, Osvětlení,
    Podlahy, Nouzové osvětlení, VN, Zdroje pro svařování,
    Zdravotní přístroje, Univerzální.** Každý typ = vlastní workflow
    (jiné taby, jiné PDF).

11. **Hierarchie měřicích míst v rozváděči** — teď máme ploché
    obvody pod rozváděčem; DM má **rozváděč → místo měření →
    obvody**. Přidat vrstvu „Místo měření" (např. „kuchyně",
    „koupelna") se seznamem obvodů uvnitř. + tlačítka „Kopírovat
    celé místo" a „Kopírovat obvod".

12. **PDF přílohy merge** — drag & drop PDF souborů ke zprávě,
    mergnout s generovaným PDF. Knihovna: `pdf-lib.js` (~200 kB).

### 💡 Nižší priorita

13. **Tisk faktur s QR platbami** — nepřímo související s revizí,
    ale DM to má. QR kód platebního příkazu (SPAYD formát).
14. **Tisk formulářů pro distributory** — ČEZ / EG.D (D9) /
    E.ON (E1) oznamování revize. Nutná přesná specifikace formátu.
15. **Plán nadcházejících revizí** — kalendář + tisk dopisů
    upozorňujících zákazníky, že se blíží termín pravidelné revize.
16. **Poslat mailem přímo z PDF náhledu** — v PWA jen přes
    `mailto:` nebo `navigator.share()` (Web Share API).
17. **Import měření z multimetru** — CSV/Excel import měření
    z přístrojů typu Metrel/Chauvin Arnoux.
19. **Databáze závad 5000+ vázaných na články ČSN** — DM má 5113
    závad. Máme začátek (20 elektro + 16 LPS 62305 + 16 LPS 1390).
    Postupně rozšiřovat pro jednotlivé obory (svařování, stroje…).
20. **Dark mode** — `prefers-color-scheme` + ruční toggle v topbaru.

### 📝 Drobnosti

21. **Prostředí A/B/C** (běžné / výbušné / hornické) — radio na
    titulce.
22. **Zdroje el. proudu typologie** (vlastní / cizí / jiné + kVA).
23. **Spotřebiče členění v kW** (motory/svářečky, tepelné, svítidla,
    jiné, CELKEM) — table s auto-součtem.
25. **Alternativní nadpis / norma** — pokud zpráva nespadá do
    standardu.
26. **Interní název (netiskne se)** — pracovní label pro sebe.
27. **Tab Poznámky netiskne se** — poznámky do archivu, ne do PDF.
28. **Kontrola checkbox** na titulce (zpráva byla zkontrolovaná
    kolegou).
29. **Stav revize**: aktivní / ukončená + „vrátit mezi aktivní".
30. **Typy pravidelnosti revize** — série (zatřídit zprávu do
    série opakujících se revizí stejného objektu).
31. **spellcheck="true"** na všech textových polích (browser-native
    kontrola překlepů; zdarma).
32. **Magic tlačítka na jednotlivých polích** (ne jen globální
    „Magic popis") — každé pole má svůj 🔮 s kontextově
    relevantními texty.
33. **Přednastavení spotřebičů** — knihovna zařízení (myčka XY +
    výkon + třída ochrany) pro rychlé vložení do tabulky
    spotřebičů.

## 🚀 22. století — futuristické nápady

Odlišné od roadmapy DM Revize — nápady, jak aplikaci posunout
nad rámec konkurence. Většinou vyžadují víc práce nebo externí
služby (API klíče, hardware), ale značně by zvedly „wow" faktor.
Berte jako **inspirační seznam**, ne plán k automatické realizaci.

### 🤖 AI / chytrá automatizace

35. **Foto závady → AI popis + kategorie** *(nejvyšší wow/práce)*
    Vyfotí se závada, obrázek se pošle na Claude API
    (anthropic.com), AI vrátí: popis závady, kategorii C1/C2/C3,
    odkaz na ČSN. Klik „Použít" vloží do závad. Vyžaduje uživatel
    vlastní API klíč (Anthropic Console). Cena ~5 Kč / zpráva.
    Realizace: file input + fetch na API + parser response.

36. **Hlasový diktát do textových polí** *(rychlé, zdarma)*
    Web Speech API (built-in v Chrome/Safari). Tlačítko 🎤 vedle
    každého textarea → uživatel nadiktuje, přepíše se do pole.
    Zlatý důl pro práci na střeše s rukavicemi nebo ve špíně.

37. **OCR z fotky displeje měřidla**
    Tesseract.js (~2 MB, offline OCR). Foto multimetru →
    extrahované číslo se vloží do správné buňky tabulky měření.
    Konec přepisování čísel z displeje.

38. **Anomaly detection v měřeních** — strojové učení nenutné,
    stačí porovnat naměřené hodnoty proti limitům normy a flagnout
    out-of-range (např. RCD vybavovací čas > 0,3 s u typu A).

### 📡 Hardware integrace

39. **Bluetooth import z měřicích přístrojů**
    Web Bluetooth API. Moderní Metrel / Chauvin Arnoux přístroje
    umí přenášet měření přes BT. Pickup hodnoty live → automatický
    zápis do tabulky. Vyžaduje znalost protokolu konkrétního přístroje.

40. **NFC štítky na rozvaděčích** *(2 Kč za štítek)*
    Web NFC API (Android Chrome). Uživatel přiloží telefon
    k NFC tagu na rozvaděči → aplikace načte ID → otevře poslední
    revizi pro tento rozvaděč. Použitelné jen na Androidu, iOS Safari
    Web NFC API neumí.

41. **AR overlay na rozvaděči** *(experimentální)*
    Camera API + WebXR. Telefon ukáže rozvaděč přes kameru, na
    jednotlivých jističích jsou „přilepené" minulé naměřené
    hodnoty. Náročné, ale efektní.

42. **Drone foto hromosvodů** — pro LPS revize mít možnost nahrát
    fotografie z dronu, přidat anotace.

### 📊 Data & vhled

43. **Dashboard s grafy a statistikami**
    Hlavní strana místo seznamu archivu má grafy: počet revizí
    /měsíc, podíl elektro vs LPS, % „neschopno provozu", průměrná
    částka, kategorie závad. Chart.js (~200 kB) zdarma.

44. **Mapa zákazníků**
    Pin za každého odběratele, klik → historie. Plánování trasy,
    geografická diverzifikace zakázek. Leaflet.js + OpenStreetMap
    (zdarma) nebo Mapy.cz API (zdarma do limitu).

45. **Dashboard zákazníka** — public link s heslem, kde si zákazník
    sám stáhne PDF jeho zprávy, vidí historii revizí.

### 🔔 Notifikace

46. **Push notifikace na termín revize**
    PWA Push API (Service Worker + Notification API). 30 dní před
    plánovaným termínem revize push: „Za měsíc končí revize
    u Nováka". Klik → otevře profil zákazníka. iOS Safari
    nepodporuje push v PWA stejně dobře jako Android.

47. **Email reminder pro klienta** — 30 dní před koncem revize
    se odešle (přes vlastní mail klient) e-mail upozornění
    s link na novou objednávku. Wallet pass / kalendář invite.

### ☁️ Cloud sync

48. **Reálná synchronizace mezi zařízeními** *(potřebuje backend)*
    Firebase Firestore nebo Supabase free tier zvládne 1000+ revizí.
    Real-time sync mezi PC, telefonem, tabletem. Konec ručního
    exportu/importu. Náklad: cca 0–500 Kč/měsíc dle objemu.

49. **End-to-end encryption** — data zašifrovat klientskou stranou
    klíčem odvozeným z hesla, server vidí jen šifrované. Pro citlivé
    revize (zdravotnictví, výroba).

### 🔐 Bezpečnost a integrita

50. **Kvalifikovaný el. podpis přes ID kartu (eIDAS)**
    Občanka.cz API → PDF dostane právní platnost. Nutná
    integrace s eIDAS poskytovateli (PostSignum, I.CA). Velký zásah,
    ale plná digitalizace.

51. **Blockchain timestamping** *(buzzword check)*
    OpenTimestamps — hash PDF se zapíše do Bitcoin blockchain,
    nezpochybnitelný důkaz, že existoval k danému datu. Užitečné
    při soudních sporech. Zdarma.

### 🎨 UI / UX

52. **Dark mode** *(už v roadmapě jako #20)* + auto-přepínání
    podle systému / času.

53. **Gesta**: swipe mezi taby, dlouhý stisk → kontextové menu
    na řádku tabulky.

54. **Apple Watch / Wear OS companion** — start/stop měření,
    rychlá fotka závady, push notifikace.

55. **Kolaborace v reálném čase** — víc revizních techniků na
    stejné zprávě (jako Google Docs). Vyžaduje cloud sync.

### Pořadí implementace dle wow/cena

| # | Wow | Cena |
|---|---|---|
| 36 Hlasový diktát | Vysoký | Velmi nízká |
| 35 AI foto závady | Velmi vysoký | Střední |
| 43 Dashboard | Střední | Nízká |
| 40 NFC štítky | Vysoký (jen Android) | Nízká |
| 46 Push notifikace | Střední | Vyšší |
| 39 Bluetooth měřidla | Vysoký | Vysoká (per-device) |
| 48 Cloud sync | Velmi vysoký | Střední (backend) |

## Nastavení tisku — živý panel v náhledu (2026-08-31)

Panel `#pdf-nastaveni` je **stálý** (nesbaluje se) vlevo v `#screen-pdf`,
`position:sticky`; na úzkém okně se přesune nad stránky. Volby: **barva
titulní strany** — paleta šesti vzorků (`TISK_BARVY`) + vlastní barva; ukládá
se jako `--pdf-bg` na `#pdf-pages`, ale používá ji **jen `.a4-titulni
.a4-content`** — tedy blok s obsahem, ne celý papír. (v9.225 barvila všechny
strany od kraje ke kraji, uživatel to po porovnání s konkurencí odmítl:
„vypadá líp, když není ta stránka celá obarvená"). **Vlastní barva překresluje až na `change`** (puštění myši) —
při `input` se tažení ignoruje, jinak náhled poskakuje. Kapátko v systémovém
dialogu uživatele mátlo, proto ta paleta. Podbarvení kolonek je od **v9.44
VYPNUTÉ** ve výchozím stavu (`pbox-tint` na kontejneru, odstín z
`pboxOdstin()` = **85 % bílé** — jen náznak; okénka i podpisové rámečky
`.podp-inner` jsou jinak **bílá**, aby na barevném bloku vynikla jako
u konkurence),
**místo revize tučně** (`.pbox-tucne`, zapnuto ve výchozím stavu — u konkurence
se to jmenuje „Předmět revize tučně"), každá
závada na vlastní stránku (`rozdelZavadyNaStranky()` běží před
`rozdelPortraitStranky()`), fotek na řádek 0–3 (0 = netisknout), razítko
a podpis (přesunuty ze starého modalu).

Dvě úrovně: `STORE.tisk` = výchozí v profilu (v STORE_KEYS i v záloze),
`D.tisk` / `window.__tiskZpravy` = odchylka konkrétní zprávy (ukládá se
s ní do archivu). Slévá je `tiskNastaveni(D)`. Tlačítka „Uložit jako
výchozí" a „Zpět na výchozí".

**Konkurence (DM Revize) vybírá barvu ve vyskakovacím okně — uživatel to
odmítl** („až pak uvidím jak to vypadá je dost divný"), proto živý náhled.
Pozor: `generujPDF()` volá `saveToArchiv()`, takže každé překreslení náhledu
zprávu uloží — testy nesmí předpokládat pořadí v archivu.

## Kvalita PDF — dvě různá nastavení

- **Uložené PDF** (Uložit zprávu PDF, e-mail, plán do souboru):
  `scale: 1.5`, JPEG `0.85` — kvůli velikosti souboru (archiv, přílohy mailů,
  zálohy). Tohle se **nezvyšuje**, bylo to vědomé rozhodnutí uživatele.
- **Tisk přímo** (`tiskZpravuPrimo`, `planNahledTisk` → `opts.kvalita: 'tisk'`):
  `scale: 2.6`, JPEG `0.95`. Soubor se nikam neukládá, jde rovnou do tiskárny,
  takže velikost nevadí a písmo i fotky závad jsou ostřejší (2026-08-31).

## Technické principy pro další Claude session

- **Je to PWA, nikoli web s backendem.** Vše ukládat do
  `localStorage` (STORE.technik, STORE.pristroje, STORE.archiv,
  STORE.odberatele).
- **Jediný soubor `index.html`** (~4000 řádků), `sw.js`,
  `manifest.json`.
- **Datalisty** (rozbalovací nápovědy) preferovat před `<select>`,
  ať uživatel může přepsat vlastním textem. Všechny musí mít
  `autocomplete="off"`, jinak si prohlížeč přidává historii.
- **Nikdy nepředvyplňovat `value`** u polí s datalistem —
  filtrovalo by dropdown. Jen `placeholder`.
- **Po každé změně cachovaných souborů bumpnout `CACHE_NAME`
  v `sw.js` + verzi v topbaru.** Viz pravidlo nahoře.
- **Barevná paleta:** `--accent: #b5291c` (červená), `--accent2:
  #2B579A` (Word modrá). Hlavičky malých tabulek (`.data-table
  th`) používají tmavší `#1F497D` kvůli kontrastu drobného textu.
- **Pro LPS je klíčová funkce `updateLpsMereniTexts()`** —
  centrálně sladí všechny normou-podmíněné texty (Prohlídka,
  Měření zemničů, Třída LPS, Seznam příloh defaults, dropdown
  options).
- **Uživatel bydlí v Kyjově**, pracuje zejména na rodinných
  domech a bytech. Průmyslové revize a LPS dělá méně často.
