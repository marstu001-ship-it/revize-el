# Vymyšlený areál pro test importu z Metrel ES Manageru (.padfx):
# 3 objekty × 3 patra × 11 rozvaděčů + 1 navazující = 100 rozvaděčů.
# Data jsou VYMYŠLENÁ (žádný zákazník). Spuštění: python3 metrel-areal.py
import io, os, random, uuid, zipfile
from xml.sax.saxutils import escape
random.seed(7)
def gid(): return 'P' + uuid.UUID(int=random.getrandbits(128)).hex
so = []
def SO(oid, n, pid, ps=(), ms=()):
    i = gid()
    so.append((i, oid, n, pid, ps, ms)); return i
def M(mid, datum, rs, mps=()):
    return (mid, datum, rs, mps)
def obvod(pid, c, nazev, ch, a, pr, typ, datum, rcd=None, zasuvka=False, vice=False, nemer=False):
    ps = [('96' if not rcd else '119', c + ' - ' + nazev), ('109', 'IEC/EN'), ('108', ch), ('110', f'{a} A'),
          ('102', f'{pr} mm2'), ('103', f'{pr} mm2'), ('106', '3'), ('625', typ)]
    ms = []
    if not nemer:
        z = round(random.uniform(0.3, 1.6), 2)
        ms.append(M(4, datum, [('9', '>999MOhm' if random.random() < .6 else f'{random.randint(40,500)}MOhm')], [('11', 'L/PE')]))
        if vice: ms.append(M(4, datum, [('9', f'{random.randint(5,30)}.5MOhm')], [('11', 'N/PE')]))
        ms.append(M(111, datum, [('261', f'{z}Ohm'), ('271', f'{int(230/z)}A'), ('253', f'{round(random.uniform(.05,.6),2)}Ohm')]))
    if rcd:
        ps += [('113', 'Výrobce A'), ('114', '30 mA'), ('115', '40 A')] if rcd == 'fi' else [('113', 'Výrobce B'), ('114', '30 mA')]
        if not nemer:
            ms.append(M(14, datum, [('116', f'{random.uniform(8,25):.1f}ms'), ('117', f'{random.uniform(8,25):.1f}ms'),
                ('120', f'{random.uniform(4,12):.1f}ms'), ('121', f'{random.uniform(4,12):.1f}ms'),
                ('124', f'{random.uniform(18,28):.1f}mA'), ('125', f'{random.uniform(18,28):.1f}mA'), ('114', '0.2V')], [('20', 'A'), ('15', '30 mA')]))
    i = SO(10 if rcd else 9, c + ' - ' + nazev, pid, ps, ms)
    if zasuvka and not nemer:
        SO(46, 'Zásuvka u okna', i, [('295', 'Zásuvka u okna')], [M(16, datum, [('205', '1.92Ohm'), ('34', '120A')])])
    return i
def rozvadec(pid, nazev, umisteni, datum, nemer=False, hl=True):
    ps = [('71', nazev), ('3', 'TN-C-S'), ('14', '230/400 V'), ('15', '50 Hz'), ('73', umisteni)]
    if hl: ps += [('27', 'Výrobce A J40'), ('28', '3'), ('34', '40 A')]
    return SO(2, nazev, pid, ps)
root = SO(0, 'Vymyšlený areál Polní', '-1')
naz = ['Osvětlení chodba', 'Zásuvky kanceláře', 'Zásuvky kuchyňka', 'Klimatizace', 'Osvětlení kanceláře', 'Zásuvky PC']
for bi, b in enumerate('ABC'):
    ob = SO(1, f'Budova {b}', root, [('65', f'Budova {b}'), ('66', 'Vymyšlený areál Polní'), ('67', f'Polní {bi+1}, Kyjov')])
    for p in range(1, 4):
        pat = SO(0, f'{p}. NP', ob)
        for k in range(1, 12):
            nazev = f'RH-{b}' if (p == 1 and k == 1) else f'RS-{b}{p}.{k:02d}'
            umist = '' if k == 5 else f'Chodba {p}. NP, budova {b}'
            mes = 1 + (bi * 3 + p + k) % 11
            datum = f'{1 + k:02d}.{mes:02d}.2026 09:{k:02d}:00' if not (b == 'C' and p == 3) else f'{k:02d}.03.2025 10:00:00'
            nemer = (b == 'B' and p == 2 and k > 8)
            r = rozvadec(pat, nazev, umist, datum, nemer)
            for j, n in enumerate(naz):
                c = f'FA{j+1}'
                if j == 1 and nazev == 'RH-A': c = 'FA02'; n = 'Vývod pro RS-A-prakt'
                i = obvod(r, c, n, 'B', 10 if 'Osv' in n else 16, '1.5' if 'Osv' in n else '2.5', 'CYKY-j', datum,
                          rcd=('fi' if j == 2 else ('rcbo' if j == 5 else None)), zasuvka=(j == 1), vice=(j == 4), nemer=nemer)
                if nazev == 'RH-A' and c == 'FA02':
                    r2 = rozvadec(i, 'RS-A-prakt', 'Praktikum 1. NP', datum)
                    for jj in range(3): obvod(r2, f'FA{jj+1}', naz[jj], 'B', 16, '2.5', 'CYKY-j', datum)
            if nazev == 'RH-A':
                SO(19, 'Hlavní zemnicí vodič', r, [('153', 'Hlavní zemnicí vodič')], [M(20, datum, [('43', '5.28Ohm')])])
                SO(13, 'MPE', r, [('132', 'MPE')], [M(94, datum, [('1', '0.04Ohm')])])
                SO(9, 'FA9 - Neznámé měření', r, [('96', 'FA9 - Neznámé měření'), ('108', 'C'), ('110', '20 A')], [M(77, datum, [('5', '1Ohm')])])
def xml():
    o = ['﻿<?xml version="1.0" encoding="utf-8"?>', '<Database Id="df0c">', '  <Header>', '    <FileCreator>PC</FileCreator>',
         '    <FileOwner>METREL</FileOwner>', '    <LastSavedDate>01.12.2026 10:00:00</LastSavedDate>', '  </Header>', '  <Data>']
    for (i, oid, n, pid, ps, ms) in so:
        o.append(f'    <SO Id="{i}">\n      <OID>{oid}</OID>\n      <N>{escape(n)}</N>\n      <PID>{pid}</PID>')
        o.append('      <Ps>' + ''.join(f'<P Id="{k}"><V>{escape(v)}</V></P>' for k, v in ps) + '</Ps>')
        o.append('      <Ms>')
        for (mid, datum, rs, mps) in ms:
            o.append(f'        <M Id="{gid()}"><MID>{mid}</MID><MPs><MP Id="1"><V>{datum}</V></MP>' +
                     ''.join(f'<MP Id="{k}"><V>{escape(v)}</V></MP>' for k, v in mps) + '</MPs><Rs>' +
                     ''.join(f'<R Id="{k}"><V>{escape(v)}</V><S>1</S></R>' for k, v in rs) + '</Rs><S>1</S></M>')
        o.append('      </Ms>\n    </SO>')
    o += ['  </Data>', '</Database>']
    return '\r\n'.join(o).encode('utf-8')
d = os.path.dirname(os.path.abspath(__file__))
with zipfile.ZipFile(os.path.join(d, 'metrel-areal.padfx'), 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('DataSource.padf', xml())
print(sum(1 for s in so if s[1] == 2), 'rozvaděčů')
