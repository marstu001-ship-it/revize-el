# v9.174 – zpráva 03: větev se zprávami založená

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 18:22 (Praha) |
| Verze | v9.174 |
| Pracovní větev | `claude/keen-feynman-34y5qb` |
| Commit | `de1082b070f421b696c89e07354b15b305d96784` |
| PR | zatím není |
| **Stav** | **ČEKÁ NA SCHVÁLENÍ** |

> Větev `cc-zpravy` z této zprávy už neexistuje, její obsah je v této větvi. Původní odkazy na zprávy 01 a 02 proto nefungují: [zprava-01.md](zprava-01.md), [zprava-02.md](zprava-02.md).

---

Větev `cc-zpravy` je založená bez historie programu a poslední zprávy jsou v ní. `main` se nezměnil a PR zatím není.

- **Zprávy ve složce `v9.174/`:**
  - [zprava-01.md](https://github.com/marstu001-ship-it/revize-el/blob/cc-zpravy/v9.174/zprava-01.md) je celá zpráva ke schválení, na konci doplněná o deset snímků.
  - [zprava-02.md](https://github.com/marstu001-ship-it/revize-el/blob/cc-zpravy/v9.174/zprava-02.md) je krátká připomínka, kterou jsem poslal po ní.
- **Hlavička:** obě zprávy mají stav ČEKÁ NA SCHVÁLENÍ. Texty jsou beze změny, takže v nich ještě stojí, že kód není commitnutý. Poznámka nad textem to uvádí na pravou míru.
- **Kód ke kontrole:** je ve větvi `claude/keen-feynman-34y5qb`, commit [`de1082b`](https://github.com/marstu001-ship-it/revize-el/commit/de1082b070f421b696c89e07354b15b305d96784).
- **Pravidlo:** je zapsané v `CLAUDE.md` v témže commitu, takže se do `main` dostane s v9.174.
- **Veřejná data:** ve zprávách ani na snímcích nejsou data zákazníků, jen vymyšlená.

K rozhodnutí zůstává:
1. Má „S“ platit jen v poli Značka, a ne v názvu obvodu? „Hala S“ by se pak nepletla, ale typ S zapsaný jen v názvu by program nepoznal.
2. Chcete seznam zpráv, kde je termín příští revize přesně zahájení + 24 měsíců, abyste je mohl(a) zkontrolovat? Program by nic neměnil.

Schvalujete v9.174, abych nad pracovní větví spustil celou regresi a při výsledku „CELKEM ŠPATNĚ: 0“ založil jeden PR a sloučil ho do `main`?
