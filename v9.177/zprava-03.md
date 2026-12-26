# v9.177 – vydáno

- Datum a čas: 26. 12. 2026 14:45 (Praha)
- Verze: v9.177 · 2026-12-26
- Pracovní větev: `claude/stoic-brahmagupta-nbf43x`
- Commit: `37d4a1f10c744d687b891176961b31c1a657ebb4`
- PR: #83, https://github.com/marstu001-ship-it/revize-el/pull/83
- Merge commit: `f3dedfc26ab83e033a67f305a07d9087437c47a3`
- Stav: **HOTOVO**

PR #83 je sloučený do main jako merge commit, bez force push.

**Před sloučením:** hlava PR byla `37d4a1f`, main byl `2763a05`.

**Po sloučení:** strom main je shodný s otestovaným commitem (`a1c49cb2c9bef68ff2e80abd9860643862958c59`).

**Regrese** nad commitem `37d4a1f`, jeden celý běh, testy jeden po druhém:

- 142 ze 142 testů, 6213 kontrol
- `porovnani2.js` identicky
- CELKEM ŠPATNĚ: 0, žádný test neselhal

**Nasazení:** GitHub Pages i Vercel hlásí v9.177. Soubory `index.html`, `sw.js` a `manifest.json` jsou na obou adresách bajtově shodné s main.

Na skutečném telefonu se nezkoušelo, jen v emulaci. Do Novinek se nic nepřidalo.
