// Vymyšlený rozvaděč kanceláře se stykačem (průvodce ovládáním, v9.169).
// Spouští se v prohlížeči (page.evaluate) s otevřeným editorem rozvaděče.
// Řada 1: -QH1, -FA1 Světla kancelář, -FA2…-FA4 zásuvky, -FA5 Lednička; řada 2: -KM1 (stykač 25 A, 4Z).
module.exports = function rozvStykac() {
  rozvSkrinNastavit(rozvKnihPolozka('v-sk-3x12-n'));
  const so = dokForm().querySelector('[data-dk="soustava"]'); so.value = '3NPE ~400/230 V TN-S'; so.dispatchEvent(new Event('change', { bubbles: true }));
  const R = [
    [['v-qm-3-40', '', ''], ['v-fa-1-B10', 'Světla kancelář', 'L1', '3×1,5'], ['v-fa-1-B16', 'Zásuvky kancelář – stůl', 'L2', '3×2,5'],
     ['v-fa-1-B16', 'Zásuvky kancelář – okno', 'L3', '3×2,5'], ['v-fa-1-B16', 'Zásuvky kuchyňka', 'L1', '3×2,5'], ['v-fa-1-B16', 'Lednička', 'L2', '3×2,5']],
    [['v-km-25-4', '', '']]
  ];
  R.forEach((rada, r) => rada.forEach(([kid, vyvod, faze, prurez]) => {
    const x = rozvVlozit(kid, r, __rz.rady[r].prvky.length);
    Object.assign(x, { vyvod, faze: faze || x.faze, kabel: vyvod ? 'CYKY-J' : '', prurez: prurez || '' });
  }));
  rozvPrecislovat(); __rz.vyber = null;
  rozvPohledVykreslit(); rozvVlastnostiVykreslit(); dokZmena();
};
