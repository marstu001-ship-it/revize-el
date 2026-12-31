- **Datum a čas:** 2026-12-31 17:42 UTC
- **Verze:** v9.184
- **Pracovní větev:** `claude/awesome-einstein-9vcrlz`
- **Otestovaný commit:** `ec5d73ce4513b1e4487eeec8b5fe6352bcb8f227`
- **PR:** [#90](https://github.com/marstu001-ship-it/revize-el/pull/90)
- **Sloučení do main:** `e72a6cb16c1a7c876c3fe8bd41954568af0be1a1`
- **Stav:** HOTOVO

# v9.184 je sloučená a nasazená

**Regrese** v jednom běhu nad otestovaným commitem: 154 testů, 7 154 kontrol, **CELKEM ŠPATNĚ: 0**. Porovnání PDF s v9.183: beze změny.

**Úprava testu:** v `test-normy-61439.js` se před hůlkou závěru vybere „schopno“. Jeden řádek, kontrola je stejná.

**Sloučení:** main se během regrese nezměnil (`b87fc15`). Obsah main po sloučení je shodný s otestovaným commitem. Bez force push.

**Nasazení:** `index.html`, `sw.js` a `manifest.json` jsou bajt po bajtu shodné s main na obou adresách, verze v9.184:

- https://marstu001-ship-it.github.io/revize-el/
- https://revize-el.vercel.app/

Neověřeno: skutečný telefon, tiskárna, Firefox, Safari.
