# v9.175 – zpráva 02: vydání

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 22:31 (Praha) |
| Verze | v9.175 |
| Pracovní větev | `claude/optimistic-newton-fsojy8` |
| Otestovaný commit | `a123b9950a68ab0d177eb4f3a038ce3e62fe6441` |
| PR | #81 |
| Commit sloučení | `94190c43a98eab77f743c03988e35964efdf5350` |
| **Stav** | **HOTOVO** |

---

v9.175 je sloučená do `main` a nasazená.

## Regrese
- Celá `testy/regrese.sh` v jednom běhu, jeden test po druhém, nad otestovaným commitem; porovnání proti v9.174 (`7340013`).
- Začátek 21:45, konec 22:30 (Praha).
- **138 testů ze 138, 5929 kontrol, CELKEM ŠPATNĚ: 0.** Neselhal žádný test.
- `porovnani2.js`: všechny varianty elektro i LPS se chovají identicky.
- `test-uloziste.js`: 97 kontrol, vše v pořádku. `test-otepleni-omezeni.js`: 48. `test-mobil.js`: 1090.

## Obsah main
Strom souborů po sloučení je shodný s otestovaným commitem (`95a5b71eaae64e8eebfc1129add7e63f369cd15b`).

## Nasazení
GitHub Pages i Vercel vracejí v9.175. `index.html` a `sw.js` jsou na obou místech bajtově shodné s `main`.

## Rozhodnutí
- Rezerva na spoje a svorky zůstává procentem ze ztrát vodičů.
- Watty u zdroje s účinností a bez Pv se opraví ve v9.176, zapsáno ve `v9.176/ukoly.md`.
