# v9.175 – zpráva 01: snímky a souhrn ke schválení

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 20:58 (Praha) |
| Verze | v9.175 |
| Pracovní větev | `claude/optimistic-newton-fsojy8` |
| Commit | `a123b9950a68ab0d177eb4f3a038ce3e62fe6441` |
| PR | zatím není |
| **Stav** | **ČEKÁ NA SCHVÁLENÍ** |

---

v9.175 je hotová ke schválení: omezení vývodů na InA, ztráty vodičů podle přílohy H i nová nápověda u strojů. **Všech osm kontrolních výsledků vyšlo přesně podle zadání.** Do `main` nic nešlo.

## Co ověřily testy
- **Starý rozvaděč:** data, výsledek i příloha oteplení v PDF jsou stejné jako ve v9.174, dokud omezení nezapnete.
- **Předběžný průchod:** prošlo 137 ze 138 testů. `test-uloziste.js` selhal, když běžely tři testy naráz. Při souběhu stejně kolísá i na v9.174, samostatně prošel dvakrát celý. Úložiště jsem neměnil.
- **Upravené testy:** pět starších testů a jeden pomocný soubor počítaly s tím, že nový rozvaděč omezení na InA nemá.
- Plná regrese v jednom běhu přijde na řadu až po schválení.

## Jak jsem vyložil místa, která zadání neurčuje
- **Vývod bez fáze** se počítá celý a neubírá z InA. Program napíše, kolik takových vývodů je.
- **Transformátory, zdroje, UPS a ostatní přístroje s pevnou ztrátou** se počítají vždy celé a ztráty jejich vodičů se nepočítají.
- **Hlavní vodiče:** prázdná délka znamená Neúplný výsledek. Když žádné nejsou, zadá se 0.
- **Zásuvkové skříně** mají omezení na InA také, protože používají stejný výpočet.
- **Stroje:** kdo má uloženou vlastní sadu měření se starou nápovědou, dostane v nové zprávě nové znění. Uložené zprávy se nemění.

## Starší chyba, kterou jsem neopravoval
U zdroje s účinností a bez zadaného Pv se do pole Inc píše zatížení ve wattech. Hlavní vypínač ho ale přičte jako ampéry, takže 40 W počítá jako 40 A a ztráty vyjdou vyšší. Je to tak i ve v9.174.

## K rozhodnutí
1. Z čeho se má počítat „rezerva na spoje a svorky (%)“? Teď je to procento ze ztrát vodičů. Druhá možnost je procento ze ztrát přístrojů i vodičů, a ta vyjde vyšší.
2. Mám chybu s watty u zdroje opravit? Změnil by se tím výsledek starých rozvaděčů, kterých se týká, proto bych ji nechal na samostatnou verzi.

Schvalujete snímky, abych nad tímto commitem spustil plnou regresi a při výsledku „CELKEM ŠPATNĚ: 0“ založil jeden PR a sloučil v9.175 do `main`?

---

## Snímky

### 1. Oteplení nového rozvaděče s omezením na InA

![](snimky/01-omezeni-na-ina.png)

### 2. Tabulka s nezapočtenými vývody

![](snimky/02-tabulka-nezapoctene.png)

### 3. Výpočet vodičů podle přílohy H a výsledek

![](snimky/03a-vodice-priloha-h.png)
![](snimky/03b-vysledek-s-vodici.png)

### 4. Neúplné zadání vodičů

![](snimky/04a-neuplne-vodice.png)
![](snimky/04b-neuplny-vysledek.png)

### 5. Starý rozvaděč s nabídkou zapnutí

![](snimky/05-stary-nabidka.png)

### 6. Příloha oteplení v PDF

![](snimky/06-pdf-otepleni-1.png)
![](snimky/06-pdf-otepleni-2.png)
![](snimky/06-pdf-otepleni-3.png)

### 7. Nápověda u strojů (bublinu kreslí operační systém, na snímku je její text vykreslený zvlášť)

![](snimky/07-stroje-napoveda.png)

### 8. Oteplení na telefonu (tabulka posunutá doprava)

![](snimky/08a-telefon.png)
![](snimky/08b-telefon-tabulka.png)
