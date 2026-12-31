- **Datum a čas:** 2026-12-31 20:10 UTC
- **Verze:** v9.185
- **Pracovní větev:** `claude/admiring-gauss-0dy11c` (základ main `e72a6cb`, v9.184)
- **Commit:** `3a4271a61e5d88d8e6a0c86b60baeed0ef69cf7e`
- **PR:** zatím není
- **Stav:** ČEKÁ NA SCHVÁLENÍ

# PDF nesmí tvrdit, co technik nezadal, a opravy z kontroly

Všechny body A až D jsou hotové. Celá regrese, PR ani sloučení se nedělaly, čekají na schválení.

## Co se změnilo

**A) Kusové ověření (DBO, PSC, zásuvkové skříně).** V Dokumentech je červeně seznam nevyhovujících bodů a pod ním, co chybí (body, způsob a hodnoty 11.9, datum zkoušky). Klepnutí skočí na pole. Zelená věta se ukáže, až když je vše v pořádku. Před vydáním PDF s prohlášením nebo protokolem se otevře jedno okno s tlačítky „Opravit“ a „Přesto vydat“. Chybí-li i příloha oteplení, je ve stejném okně jako zaškrtávátko. Předvyplněné poznámky 11.4, 11.6 a 11.10 se tisknou jen s „vyhovuje“, poznámka s „__“ nikdy, váš vlastní text vždy. Poznámka, která se nevytiskne, je v poli šedě. Dokumentace beze změny zůstala.

**B) Spotřebiče.** V protokolu kusu je u měření „—“, když není žádná naměřená hodnota. „Vše vyhovuje“ takovým kusům celkové hodnocení nedoplní a hláška řekne kolika. Kontrola před PDF je vyjmenuje, každý název skočí na svůj řádek.

**C) Kapitola 1.** Elektro vypisuje zkoušky z tabulky a) až i) podle výsledků. Názvy bere ze stejného místa jako tabulka v PDF. Stroje vypisují jen skupiny 18.2 až 18.6, kde je hodnota, jinak odkaz na kapitolu s hodnotami. Věta o spojitosti před měřením smyčky se řídí zkouškou a).

**D) Drobné chyby.** Vlastní čísla svorek LPS zůstávají po otevření, přidání, smazání, ZPĚT i přesunu. Znak „<“ už text neusekne. Číslo zprávy v záhlaví PDF je obyčejný text.

## Cesty vydání PDF rozvaděče

| Odkud se otevře náhled | Jak se vydá |
|---|---|
| Dokumenty → Vygenerovat dokumentaci | Uložit PDF, Tisk přímo, Ctrl+P |
| lišta editoru → Náhled PDF | totéž |
| seznam dokumentů → PDF (i pravým klikem) | totéž |

Sdílení na telefonu je součást „Uložit PDF“. Všechny jdou přes jednu kontrolu. Štítek, návod, výkres a výpis materiálu prohlášení ani protokol nenesou, tam se program neptá. Tisk přes nabídku samotného prohlížeče program zachytit neumí.

## Bod D3: kde se text ze souboru dostával do stránky

Do každého textového údaje jsem vložil `<img onerror>`, `<svg onload>` a `<script>` a prošel záložky, seznamy, okna a PDF. Ve v9.184 se něco spustilo na těchto místech, teď nikde:

- pole s formátováním (popis, závěr, závady, předmět) a převod na čistý text
- vlastní nadpis, doplněk, podnadpis a posudek v PDF
- číslo zprávy v archivu, v záhlaví PDF a v názvu okna tisku měření
- fotky závad, razítko, podpis a loga
- **vlastní normy** v seznamu norem. Norma se znakem „<“ v názvu by tam usekla i text
- seznam přístrojů v PDF rozvaděče: In, IΔn, InA a Penc, když v souboru nebylo číslo
- vnitřní označení (pole PSC, vedení a zóny u rizika LPS, složky plánu)

## Prosím rozhodněte

1. **Všechny zkoušky „Neprovedeno“.** Podle zadání se v kapitole 1 napíše „Výsledky zkoušek nejsou vyplněné.“, ale vyplněné jsou. Doporučuji v tom případě „Žádná zkouška nebyla provedena.“ Změnit?
2. **Další věty, které PDF tvrdí vždy.** Zadání je neřeší, nechal jsem je:
   - stroje: pod tabulkou „izolační odpor měřen při 500 V DC“ a „Spojitost ochranného obvodu ověřena“, i když se neměřilo
   - stroje: bod 18.2 vyjmenuje spojitost, smyčku i jistící přístroj, i když je vyplněné jen jedno
   - elektro s chrániči: „Bylo provedeno měření přechodových odporů a kontrola průřezu vodičů pospojování“, kromě f) Neprovedeno
   - rozvaděč bez chrániče: poznámka 11.10 s „vyhovuje“ tvrdí zkoušku chráničů tlačítkem T

   Doporučuji opravit v příští verzi. Změní se tím i PDF starších zpráv.

## Co zadání neurčilo

- „neprovedena“, „neobsahuje“, „nelze“ a pomlčka se nepočítají jako hodnota. Nápověda u zkoušky 18.4 sama radí napsat „neprovedena“ a PDF by pak zkoušku tvrdilo.
- Červeně jsou i hodnoty mimo mez: izolační odpor pod 1 MΩ, spojitost nad 0,1 Ω, proud pod 10 A a výsledek 11.9 „nevyhovuje“.
- U jednofázového rozvaděče se u 11.9 nechtějí L2 a L3.
- Poznámky 11.2 a 11.5 se tisknou jako dřív, popisují návrh, ne provedenou činnost.
- `a<b>c` se dál čte jako tučné písmo, protože `<b>` je povolená značka. S mezerou `a < b` je to znak.
- U starších rozvaděčů s nevyplněným ověřením poznámky z protokolu zmizí, protokol tak může být o stranu kratší.

## Upravené testy

| Test | Úprava a důvod |
|---|---|
| `test-vysledky-prazdne`, `test-body-prohlidky`, `test-nabijeci-stanice`, `test-stanice-ovladani`, `porovnani2` | porovnání se starší verzí vyjme jen seznam zkoušek v kapitole 1 (vaše výjimka C4), zbytek PDF dál znak po znaku |
| `test-vysledky-prazdne` | spotřebiče v části „Vše vyhovuje“ dostaly naměřenou hodnotu, jinak by hodnocení nedoplnilo |
| `bez-n` (společný pomocník testů rozvaděčů), `test-otz-protokol`, `test-rozvadec-vetrani-zdroje`, `test-vypis-materialu` | vyjmou se přesně tři předvyplněné poznámky, a to jen v řádku bez výsledku |
| `test-rozvadec-stara-data`, `test-rozvadec`, `test-pruvodce-sestaveni` | porovnávaný rozvaděč má v obou verzích vyplněné ověření, jinak se posunou strany |
| `test-otepleni-vydani` | ověření je vyplněné, aby se okno ptalo jen na oteplení. Počítají se jen viditelná tlačítka |
| `test-rozvadec-dokumenty` | zelená věta až po vyplnění ověření, přidaná kontrola, že dřív není |
| `test-mobil` | dva nové stavy |

Žádná kontrola se nevypustila.

## Výsledky

- **Nové testy bez chyby:** `test-pdf-tvrzeni` 116 kontrol, `test-bezpecny-text` všechny typy zpráv, dokumentů i záloha. Proti v9.184 oba selžou, takže opravdu hlídají.
- **Dotčené testy:** 69 testů, 3849 kontrol, všechny prošly. `porovnani2` prošel.
- **Data po otevření:** bajt po bajtu stejná u elektro, LPS, strojů, spotřebičů, DBO, PSC i zásuvkové skříně.
- **PDF starších zpráv:** znak po znaku stejné jako v9.184, mimo povolené výjimky.
- **Telefon:** nové stavy v šířkách 360 až 414 px i na šířku.

## Co ověřené není

- Celá regrese a celý `test-mobil`.
- Skutečný telefon, sdílení souboru a tiskárna. V testu se vydání jen napodobuje.

## Snímky

Upozornění u kusového ověření
![](snimky/01-kusove-overeni-upozorneni.png)
![](snimky/02-kusove-overeni-tabulka.png)

Okno před vydáním, samotné a s oteplením
![](snimky/03-okno-pred-vydanim.png)
![](snimky/05-okno-s-oteplenim.png)

Protokol s nevyhovujícím bodem
![](snimky/04-protokol-nevyhovujici-bod.png)

Spotřebiče: Vše vyhovuje, kontrola, protokol bez hodnot
![](snimky/06-spotrebice-vse-vyhovuje.png)
![](snimky/07-spotrebice-kontrola.png)
![](snimky/08-protokol-spotrebice-bez-hodnot.png)

Kapitola 1: elektro a stroje
![](snimky/09-kapitola-1-elektro.png)
![](snimky/10-kapitola-1-stroje.png)

LPS s vlastními čísly
![](snimky/12-lps-vlastni-cisla.png)

Posudek a nadpis se znakem „<“
![](snimky/11-posudek-se-znakem.png)

Telefon
![](snimky/13-telefon-upozorneni.png)
![](snimky/14-telefon-okno.png)
