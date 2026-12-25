# v9.174 – zpráva 06: vydáno

| | |
|---|---|
| Uloženo do větve | 25. 12. 2026 19:36 (Praha) |
| Verze | v9.174 |
| Pracovní větev | `claude/keen-feynman-34y5qb` |
| Commit | `fc1a4dc9c0e8b1b20c8a90f4ad208f54731ecf69` |
| PR | #80, sloučeno jako `73400136ae7e1cfbc23c7ae2632c5f9aa046c044` |
| **Stav** | **HOTOVO** |

---

**v9.174 je vydaná a nasazená.** Obě vaše podmínky platily, takže jsem založil [PR #80](https://github.com/marstu001-ship-it/revize-el/pull/80) a sloučil ho do `main`.

| | |
|---|---|
| Otestovaný commit | `fc1a4dc9c0e8b1b20c8a90f4ad208f54731ecf69` |
| Regrese | jeden celý běh, 137 testů ze 137, 5876 kontrol, **CELKEM ŠPATNĚ: 0**, žádný test neselhal |
| Srovnání zpráv elektro a LPS s v9.173 | všechny varianty shodné |
| Sloučení | `73400136ae7e1cfbc23c7ae2632c5f9aa046c044` |
| Obsah `main` | shodný s otestovaným commitem |
| Nasazení | GitHub Pages i Vercel vracejí přesně soubory z `main` (`index.html`, `sw.js`, v9.174) |

**Co přibylo od minulé zprávy**
- **iPhone a iPad se starou databází:** platí data z localStorage. Stará databáze se odloží stranou a nic se z ní nemaže. Totéž platí pro dokumenty a rozvaděče. Na počítači se nic nemění.
- **Chybějící zprávy nebo dokumenty:** když ve staré databázi jsou nějaké, které v dnešních datech nejsou, ukáže se okno s počtem, seznamem a stažením do souboru (snímek `09-stara-databaze-iphone.png`). Do archivu se samy nedoplní. Okno se vrací při každém spuštění, dokud ho nezavřete tlačítkem „Zavřít a už neukazovat“, aby nezmizelo dřív, než si ho stihnete přečíst.
- **Pomalá databáze na iPhonu:** nový test ukázal, že program čekal dvakrát 3 sekundy, než ukázal archiv. Teď čeká jednou.
- **Typ S:** samostatné „S“ a „[S]“ platí jen v poli Značka, slova „selektivní“ a „selective“ i v názvu obvodu. Nápověda teď odkazuje na pole Značka, dřív chybně na pole Typ.

**Neověřeno:** chování na iPhonu jsem zkoušel jen v napodobeném prostředí, ne na skutečném telefonu. Před prvním otevřením v9.174 na iPhonu si proto raději stáhněte zálohu, pokud to ještě jde ze staré verze.
