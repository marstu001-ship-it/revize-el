# v9.178 – vydáno

- Datum a čas: 26. 12. 2026 19:56 (Praha)
- Verze: v9.178 · 2026-12-26
- Pracovní větev: `claude/modest-darwin-u2l04n`
- Commit: `fed6fede9d95244a03ed21036253e89e876b0fd0`
- PR: #84, https://github.com/marstu001-ship-it/revize-el/pull/84
- Merge commit: `066638fa25d79eb9e1df46129ce6fc338762ec04`
- Stav: **HOTOVO**

PR #84 je sloučený do main jako merge commit, bez force push.

**Před sloučením:** hlava PR byla `fed6fed`, main byl `f3dedfc`.

**Po sloučení:** strom main je shodný s otestovaným commitem (`1821d2ec88e6f8576f3eb1c354e2ef0beb2baa95`).

**Regrese** nad commitem `fed6fed`, jeden celý běh, testy jeden po druhém (19:07–19:55), porovnání proti v9.177 (`f3dedfc`):

- 143 ze 143 testů, 6323 kontrol
- `porovnani2.js` identicky
- CELKEM ŠPATNĚ: 0, žádný test neselhal (`test-uloziste.js` 97 kontrol, `test-ochrana-nacitani.js` 95, `test-mobil.js` 1185)

**Nasazení:** GitHub Pages i Vercel hlásí v9.178. Soubory `index.html`, `sw.js` a `manifest.json` jsou na obou adresách bajtově shodné s main.

Na skutečném telefonu se nezkoušelo, jen v emulaci. Do Novinek nic nepřibylo, jen je opravená schválená věta ve staré kartě ze 13. 7. 2026.

## Výpis regrese

```
START 2026-12-26 19:07:09 HEAD fed6fede9d95244a03ed21036253e89e876b0fd0
✔ test-ai-sken.js  20
✔ test-archiv-mobil.js  9
✔ test-archiv-stroj.js  13
✔ test-autozaloha.js  9
✔ test-barvy-mereni.js  17
✔ test-chybi-zalom.js  11
✔ test-cislovani.js  55
✔ test-ctrlz.js  12
✔ test-dok-soubor.js  23
✔ test-dok-tlacitka-podminky.js  9
✔ test-dok-ukladani.js  40
✔ test-dokumentace.js  115
✔ test-druh-stroje.js  23
✔ test-dve-okna-zprava.js  14
✔ test-dve-okna.js  11
✔ test-form-archiv.js  96
✔ test-hromadne.js  41
✔ test-ip-kryti.js  29
✔ test-jeden-spotrebic.js  53
✔ test-karta-stroje.js  19
✔ test-knih-razeni.js  19
✔ test-knihovna-hledani.js  11
✔ test-knihovna-uloziste.js  36
✔ test-kontext.js  34
✔ test-kontrola-pdf.js  62
✔ test-lps-parametry.js  81
✔ test-metrel-import.js  52
✔ test-misto-napoveda.js  36
✔ test-mobil.js  1185
✔ test-napaji-dialog.js  6
✔ test-normy-1390.js  39
✔ test-normy-60204.js  6
✔ test-normy-61439.js  19
✔ test-normy-datace.js  43
✔ test-normy-lps.js  32
✔ test-normy-soudobost.js  17
✔ test-normy-stroje.js  35
✔ test-normy.js  38
✔ test-nov-lupa.js  20
✔ test-novinky-pravda.js  8
✔ test-novinky.js  44
✔ test-obnova.js  22
✔ test-ochrana-dat.js  50
✔ test-ochrana-nacitani.js  95
✔ test-ochrana-pred-urazem.js  10
✔ test-office.js  28
✔ test-opravy-174.js  49
✔ test-otepleni-civky.js  34
✔ test-otepleni-omezeni.js  48
✔ test-otepleni-penc.js  45
✔ test-otepleni-pi.js  80
✔ test-otepleni-pv.js  33
✔ test-otepleni-vetrani.js  42
✔ test-otepleni-vydani.js  28
✔ test-otz-protokol.js  41
✔ test-ovladani-pruvodce.js  36
✔ test-plan-audit.js  19
✔ test-plan-chybi-termin.js  13
✔ test-plan-excel-mesice.js  38
✔ test-plan-lhuta-rucni.js  9
✔ test-plan-lhuta-zprava.js  12
✔ test-plan-poradi.js  15
✔ test-plan-prazdny-rok.js  15
✔ test-plan-shody.js  26
✔ test-plan-skryte.js  18
✔ test-plan-stroje.js  20
✔ test-plan-terminy-zakaznici.js  72
✔ test-plan-zapomenout.js  11
✔ test-pojmy-stroje.js  43
✔ test-popisek-propoje.js  10
✔ test-predjisteni-misto.js  11
✔ test-prenos-zprav.js  25
✔ test-pruvodce-sestaveni.js  77
✔ test-razeni-archivu.js  11
✔ test-rcbo-n.js  34
✔ test-riso-znaky.js  13
✔ test-riziko-lps.js  121
✔ test-riziko-opravy.js  25
✔ test-rozvadec-3d.js  41
✔ test-rozvadec-dilna.js  51
✔ test-rozvadec-dokumenty.js  83
✔ test-rozvadec-dxf-editor.js  29
✔ test-rozvadec-dxf-provedeni.js  24
✔ test-rozvadec-dxf-tabulka.js  18
✔ test-rozvadec-faze-otepleni.js  44
✔ test-rozvadec-hreben-2p4p.js  30
✔ test-rozvadec-hreben-delka.js  15
✔ test-rozvadec-hreben-knihovna.js  13
✔ test-rozvadec-mezery.js  41
✔ test-rozvadec-napajeni.js  116
✔ test-rozvadec-navod.js  45
✔ test-rozvadec-objekty.js  30
✔ test-rozvadec-opravy-praxe.js  41
✔ test-rozvadec-ovladani.js  65
✔ test-rozvadec-pripojnice.js  28
✔ test-rozvadec-privody.js  43
✔ test-rozvadec-psc.js  91
✔ test-rozvadec-schema.js  60
✔ test-rozvadec-stara-data.js  30
✔ test-rozvadec-svorky.js  47
✔ test-rozvadec-tovarni-svorky.js  17
✔ test-rozvadec-vetrani-zdroje.js  44
✔ test-rozvadec-vlozky.js  16
✔ test-rozvadec-vyber-pole.js  17
✔ test-rozvadec-z-revize.js  68
✔ test-rozvadec.js  329
✔ test-rychle-zadani.js  20
✔ test-schema-tecky.js  14
✔ test-schema-tisk.js  17
✔ test-spotrebice-lhuty.js  31
✔ test-spotrebice.js  118
✔ test-sri.js  15
✔ test-stroj-jisteni.js  15
✔ test-stroj-na-elektro.js  14
✔ test-stroje-spolu.js  13
✔ test-strom-velky.js  12
✔ test-svorky-import.js  20
✔ test-symboly.js  20
✔ test-tabulka-zlom.js  23
✔ test-tahlo.js  8
✔ test-technik-zpravy.js  25
✔ test-teren-list.js  34
✔ test-terminy-datum.js  18
✔ test-texty-pdf.js  19
✔ test-tisk-mereni-strom.js  8
✔ test-titulka-orez.js  12
✔ test-titulka-podpis.js  10
✔ test-typy-krizem.js  7
✔ test-ukotveni.js  11
✔ test-uloziste-pojistky.js  39
✔ test-uloziste.js  97
✔ test-ulozit-typy.js  7
✔ test-vlozit-excel.js  56
✔ test-vlozit-jednotky.js  17
✔ test-vyber-radku.js  39
✔ test-xlsx-zpet.js  19
✔ test-xlsx.js  28
✔ test-zasuvkova-skrin.js  54
✔ test-zavady-odstraneni.js  70
✔ test-zip-kodu.js  30
✔ test-zs-celo.js  76
✔ test-zs-mez.js  72
✔ test-zs-vymena.js  38
✅ VŠECHNY VARIANTY ELEKTRO I LPS SE CHOVAJÍ IDENTICKY
=== CELKEM ŠPATNĚ: 0 ===
KONEC 2026-12-26 19:55:15 HEAD fed6fede9d95244a03ed21036253e89e876b0fd0 zmeny: 0
```
