# v9.174 – zpráva 05: větev podle verze, starou se nepodařilo smazat

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 18:23 (Praha) |
| Verze | v9.174 |
| Pracovní větev | `claude/keen-feynman-34y5qb` |
| Commit | `49f58b35810d35888994f8def5cb2980e0298e43` |
| PR | zatím není |
| **Stav** | **ČEKÁ NA SCHVÁLENÍ** |

---

Zprávy k v9.174 jsou převedené do nové větve [`cc-zpravy-v9.174`](https://github.com/marstu001-ship-it/revize-el/tree/cc-zpravy-v9.174), ale **starou větev `cc-zpravy` se mi smazat nepodařilo**. Toto prostředí mazání větví na GitHubu nedovoluje (chyba 403, přes git i přes rozhraní GitHubu). `main` se nezměnil a PR zatím není.

**Co je potřeba od vás:** smažte `cc-zpravy` na stránce [Branches](https://github.com/marstu001-ship-it/revize-el/branches) ikonou koše. Nic se tím neztratí, celý její obsah je v nové větvi. Stejné omezení nejspíš potká i úklid po vydání v9.175. Zkusím ho sám, a když to nepůjde, napíšu vám, kterou větev smazat.

- **Obsah nové větve:** `zprava-01.md` je celá zpráva ke schválení, 02 a 03 jsou další dvě zprávy, které jsem vám poslal, a 05 je tato. Snímky jsou ve složce `snimky/`.
- **Zpráva 04 neplatí:** připravil jsem ji předem a tvrdí, že je stará větev smazaná. Neposlal jsem ji, ale do větve se dostala, a protože se starší zprávy nepřepisují, zůstala tam.
- **Pravidlo:** nové znění včetně úklidu je v `CLAUDE.md` a nahradilo předchozí. Do `main` se dostane s v9.174.
- **Kód ke kontrole:** větev `claude/keen-feynman-34y5qb`, commit [`49f58b3`](https://github.com/marstu001-ship-it/revize-el/commit/49f58b35810d35888994f8def5cb2980e0298e43). Od minula se změnilo jen `CLAUDE.md`.

K rozhodnutí zůstává:
1. Má „S“ platit jen v poli Značka, a ne v názvu obvodu? „Hala S“ by se pak nepletla, ale typ S zapsaný jen v názvu by program nepoznal.
2. Chcete seznam zpráv, kde je termín příští revize přesně zahájení + 24 měsíců, abyste je mohl(a) zkontrolovat? Program by nic neměnil.

Schvalujete v9.174, abych nad pracovní větví spustil celou regresi a při výsledku „CELKEM ŠPATNĚ: 0“ založil jeden PR a sloučil ho do `main`?
