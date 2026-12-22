// Vymyšlená data pro hlídání odstranění závad (v9.170). Nic skutečného.
// Volá se v prohlížeči: page.evaluate(ZOD_FIXT, { protokoly: true }).
module.exports = function (o) {
  o = o || {};
  var zav = function (kod, popis) { return { kod: kod, popis: popis, dalsi: '', norma: '', fotky: [] }; };
  var mk = function (uid, typ, ev, misto, datum, zavady, navic) {
    var d = Object.assign({ typ: typ, ev_cislo: ev, misto: misto, adresa: '', zahajeni: datum, ukonceni: datum,
      rt_jmeno: 'Petr Externí', rt_osvedceni: '0000/99/R-EZ-E2A', zavady: zavady || [] }, navic || {});
    return { uid: uid, typ: typ, ev_cislo: ev, misto: misto, datum: datum, vysledek: 'schopno', stav: '',
             data: d, timestamp: datum + 'T10:00:00.000Z' };
  };
  STORE.technik = { jmeno: 'Jan Vzorový', osvedceni: '1111/22/R-EZ-E2A' };
  STORE.pristroje = [{ nazev: 'Měřič instalací VZOR 3000', vyrCislo: 'VZ-123456', kalibrace: '2026-03-01' }];
  archiv.length = 0;
  archiv.push(mk('zf-1', 'elektro', 'RE-26-0041', 'Bytový dům Lipová 12', '2026-11-20', [
    zav('C1', 'Chybí ochranný vodič v obvodu zásuvek ve sklepě'),
    zav('C3', 'Doporučujeme doplnit štítek s identifikačními údaji proudového chrániče'),
    zav('C2', 'Chybí schéma zapojení rozváděče RS1')]));
  archiv.push(mk('zf-2', 'elektro', 'RE-26-0038', 'Mateřská škola Sluníčko', '2026-10-05', [
    zav('C1', 'Vybavovací čas proudového chrániče FI2 přesahuje 0,3 s'),
    zav('C2', 'Viditelné poškození izolace kabelu v kotelně'),
    zav('C2', 'Chybí protipožární přepážka v prostupu do půdy'),
    zav('C1', 'Neživé části kovového zábradlí nejsou spojeny s ochranným pospojováním')], { pristi: '2029-10-05' }));
  archiv.push(mk('zf-2a', 'elektro', 'RE-24-0102', 'Mateřská škola Sluníčko', '2024-10-01', []));
  archiv.push(mk('zf-2b', 'elektro', 'RE-22-0077', 'Mateřská škola Sluníčko', '2022-09-28', []));
  archiv[1].predchudce_uid = 'zf-2a'; archiv[2].predchudce_uid = 'zf-2b';
  archiv.push(mk('zf-3', 'stroje', 'RS-26-0007', 'Dílna – lisovna', '2026-09-12', [
    zav('C1', 'Nefunkční tlačítko nouzového zastavení na lisu')],
    { stroje: { rozsah: 'jeden', seznam: [{ nazev: 'Lis VZOR 40', typ: 'LV 40' }] } }));
  archiv.push(mk('zf-4', 'lps', 'RE-26-0050', 'Sklad u nádraží', '2026-08-02', [zav('C3', 'Doporučujeme vést revizní knihu LPS')]));
  archiv.push(mk('zf-5', 'spotrebice', 'RSP-26-0003', 'Kancelář Vzorová 5', '2026-07-01', [zav('C1', 'Nemá se počítat – spotřebiče klasifikaci nemají')]));
  STORE.archiv = archiv;
  STORE.zodProtokoly = [];
  if (o.protokoly) {
    STORE.zodProtokoly = [
      { uid: 'zod-a', zprava: 'zf-2', vytvoreno: '2026-11-02T08:00:00.000Z', zmeneno: '2026-12-15T09:00:00.000Z',
        radky: { '0': { oprava: 'Chránič FI2 vyměněn za nový 40/4/030/A.', datum: '2026-12-15', kdo: 'Elektro Vzor s.r.o.' } } },
      { uid: 'zod-b', zprava: 'zf-3', vytvoreno: '2026-10-01T08:00:00.000Z', zmeneno: '2026-11-30T09:00:00.000Z',
        radky: { '0': { oprava: 'Tlačítko vyměněno, funkce ověřena.', datum: '2026-11-30', kdo: 'Údržba – J. Novák' } } }
    ];
  }
  STORE.zodNast = o.zap ? { zap: true } : {};
  saveStore();
  renderArchiv();
};
