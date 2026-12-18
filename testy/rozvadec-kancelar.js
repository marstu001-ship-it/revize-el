// Vymyšlený kancelářský rozvaděč 3/N/PE 400 V pro testy oteplení (2026-12-18): hlavní vypínač 3P 40 A,
// předjištění 3×32 A, dva chrániče 4P 40 A / 30 mA, 17 vývodů (1P B10 / B16 a RCBO), dva stykače 40 A 4Z,
// které spínají 4 a 5 vývodů, skříň s Penc 30 W. Pv přístrojů vymyšlené (žádná data výrobců).
// Spouští se v prohlížeči (page.evaluate) s otevřeným editorem rozvaděče; vrací uid podle označení.
module.exports = function rozvKancelar() {
  const dk = (s, v) => { const e = dokForm().querySelector(s); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  dk('[data-dk="oznaceni"]', 'RK1'); dk('[data-dk="stavba"]', 'Vymyšlená kancelář, 2. NP');
  dk('[data-dk="soustava"]', '3NPE ~400/230 V TN-S'); dk('[data-dk="privodJistic"]', '3×32 A');
  rozvSkrinNastavit(rozvKnihPolozka('v-sk-4x24-ocel'));
  const V = (kid, r, o) => Object.assign(rozvVlozit(kid, r, __rz.rady[r].prvky.length), o || {});
  const F = ['L1', 'L2', 'L3'];
  V('v-qm-3-40', 0);
  const fi1 = V('v-fi-4-40-30-A', 0, { faze: '3f' });
  const a = [];
  ['Zásuvky kancelář 1', 'Zásuvky kancelář 2', 'Zásuvky kancelář 3', 'Zásuvky zasedačka', 'Osvětlení kanceláře 1', 'Osvětlení kanceláře 2', 'Osvětlení chodba', 'Kuchyňka – zásuvky']
    .forEach((n, i) => a.push(V(/Osvětlení/.test(n) ? 'v-fa-1-B10' : 'v-fa-1-B16', 0, { vyvod: n, faze: F[i % 3], kabel: 'CYKY-J', prurez: /Osvětlení/.test(n) ? '3×1,5' : '3×2,5' })));
  const fi2 = V('v-fi-4-40-30-A', 1, { faze: '3f' });
  const b = [];
  ['Zásuvky kancelář 4', 'Zásuvky kancelář 5', 'Zásuvky kancelář 6', 'Osvětlení kanceláře 3', 'Osvětlení kanceláře 4', 'Venkovní osvětlení']
    .forEach((n, i) => b.push(V(/Osvětlení|osvětlení/.test(n) ? 'v-fa-1-B10' : 'v-fa-1-B16', 1, { vyvod: n, faze: F[i % 3], kabel: 'CYKY-J', prurez: /světlení/.test(n) ? '3×1,5' : '3×2,5' })));
  const c = [];
  ['Server', 'Kopírka', 'Klimatizace'].forEach((n, i) => c.push(V('v-fifa-1N-B16', 2, { vyvod: n, faze: F[i % 3], kabel: 'CYKY-J', prurez: '3×2,5' })));
  const km1 = V('v-km-40-4', 2, { vyvod: '' }), km2 = V('v-km-40-4', 2, { vyvod: '' });
  rozvZmena('kancelář', () => {
    c.forEach(x => { x.nadr = ''; });
    a.slice(4, 8).forEach(x => { x.spina = km1.uid; });   // stykač 1 spíná 4 vývody
    b.slice(1, 6).forEach(x => { x.spina = km2.uid; });   // stykač 2 spíná 5 vývodů
    __rz.rady.forEach(r => r.prvky.forEach(x => {
      const k = x.p.kat;
      x.p.pv = k === 'QM' ? 1.4 : k === 'FI' ? 1.1 : k === 'KM' ? 1.6 : k === 'FIFA' ? 2.6 : +x.p.In === 10 ? 1.7 : k === 'FA' ? 2.3 : x.p.pv;
    }));
    __rz.skrin.penc = 30;
  });
  rozvPrecislovat(); __rz.vyber = null; rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena();
  const U = {}; __rz.rady.forEach(r => r.prvky.forEach(x => { if (x.ozn) U[x.ozn] = x.uid; }));
  return U;
};
