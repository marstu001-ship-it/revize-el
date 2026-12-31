- **Datum a čas:** 2026-12-31 12:07 UTC
- **Verze:** v9.183
- **Pracovní větev:** `claude/festive-albattani-eg5mqj` (základ main `0ee9cdb`, v9.182)
- **Commit:** `d0c99fc1dbb693eea61a936c2fe1b94e990a46cf`
- **PR:** není
- **Stav:** POTŘEBUJI ROZHODNOUT

# v9.183 není vydaná: v regresi selhal jeden test

Plná regrese proběhla v jednom celém běhu nad `d0c99fc`, testy jeden po druhém, a skončila **CELKEM ŠPATNĚ: 1**. Podmínka pro vydání tedy splněná není. PR jsem nezaložil, nic nesloučil a nic neopravoval. `main` je pořád `0ee9cdb`.

| | |
|---|---|
| Testy | 151, z toho 150 v pořádku a 1 selhal |
| Kontroly | 6 841 v prošlých testech; v neúspěšném 71 v pořádku a 1 chyba |
| test-navazat-cisto.js | 99 v pořádku |
| test-stanice-ovladani.js | 91 v pořádku |
| test-dve-okna-seznamy.js | 36 v pořádku |
| Porovnání se starou verzí (porovnani2.js) | shodné |

## Co selhalo

`test-plan-terminy-zakaznici.js`, kontrola „B starý plán jednoho zákazníka: data beze změny“.

Test otevře plán bez přívlastků v nové verzi a ve v9.182 a porovná data. Jediný rozdíl: v9.182 při pouhém otevření doplnila do plánu prázdný seznam přívlastků (`"stitky":[]`), v9.183 ho nedoplní.

**Příčina (zjištěno čtením kódu, nic jsem nespouštěl znovu):** je to moje úprava k bodu 7 z commitu `416c31d`. Seznam přívlastků se teď zakládá, až když ho technik mění. O žádná data se nepřichází, obě podoby znamenají „žádné přívlastky“. Test čeká staré chování. Měl jsem ho upravit zároveň s kódem a před regresí jsem ho samostatně nepustil. To je moje chyba.

## Potřebuji rozhodnout

1. **Upravit jen test (doporučuji).** Program se nezmění. Test bude čekat, že otevření plánu přívlastky nedoplní.
2. **Vrátit staré chování.** Změní se program: otevření plánu zase doplní prázdný seznam.

V obou případech vznikne nový commit, takže plná regrese musí proběhnout znovu (naposledy asi 50 minut). Vydání pak potřebuje schválení pro nový commit.

## Co se změnilo od 416c31d

- **Navázat a Kopírovat:** závěr, vlastní posudek, schopno / neschopno, prohlídka LPS a výsledky spotřebičů jsou jako v nové zprávě. Poznámka k závadám, přerušení, důvod mimořádné revize a příští termín jsou prázdné. Kopírovat navíc vyprázdní, kdo přebírá a kdo byl přítomen.
- **Doporučená lhůta** zůstane, jen když v ní není datum ani rok. Čísla předpisů a norem (190/2022 Sb., ČSN 33 2000-6) se za rok nepovažují.
- **Hláška** je stejná pro všechny typy.
- **Okno vlastních norem** nechá ruční zaškrtnutí. Nová norma je nezaškrtnutá, smazaná zmizí.
- **Rychlé zadávání:** u výsledků stanic i strojů platí 1, 2, 3 i V, N, X a tlačítka ukazují obojí.
- **Testy:** tři nové, dva nové stavy v testu telefonu a server s v9.182 pro porovnání.

## Jak se chová to, co zadání přesně neurčilo

- **Spotřebiče, příští termín:** není prázdný. Spočítá se z dnešního data a lhůty, stejně jako v nové zprávě.
- **Prodlužovací přívody:** naměřené hodnoty jsou také prázdné. Tlačítko „Přidat prodlužovací přívod“ je jinak předvyplňuje. Metoda měření zůstává.
- **LPS:** celá prohlídka je na „— vyberte —“, i položky, které program při vyplňování parametrů sám nastaví na „netýká se“. U nich je nabídka to nastavit.
- **LPS zprávy do v9.156** se při Navázat převedou na dnešní podobu údajů. Jinak by prohlídka byla předvyplněná „Odpovídá“.
- **Dál se přenášejí** i údaje, které v tabulce ve zprávě 01 chyběly: vlastní nadpis a citace norem, řádek nad podnadpisem, místo předání, firma, která dělala montáž, poznámka na kartě stanice a u stroje a nastavení tisku.

## Snímky

Po Navázat ze zprávy „neschopno“ se starým závěrem:
![](snimky/s7-navazat-hlaska.png)
Klávesy na tlačítkách:
![](snimky/s8-rychle-zadavani-klavesy.png)
