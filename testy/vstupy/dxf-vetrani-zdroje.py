# Vymyšlený výkres s označeními podle knihovny „větrání a zdroje" (2026-12-09):
# GU → zdroj (ZD, typ katalogové číslo DR-120-12, NE proudová hodnota), UPS → záložní zdroj (UP),
# Z → zásuvka (XS, české výkresy), TH → termostat (TH, typ NSYCCOTHO), M → ventilátor (VE, typ
# NSYCVF38M230PF). FA1 je obyčejný jistič LTN 16B/1 pro kontrolu, že se jističe rozebírají beze
# změny. Všechna data jsou vymyšlená. Spuštění: python3 testy/vstupy/dxf-vetrani-zdroje.py
import os, ezdxf

doc = ezdxf.new('R2004')
doc.encoding = 'cp1250'
doc.header['$INSUNITS'] = 4
msp = doc.modelspace()
W, H = 420, 297


def ram():
    msp.add_lwpolyline([(0, 0), (W, 0), (W, H), (0, H)], close=True)
    msp.add_lwpolyline([(10, 5), (W - 5, 5), (W - 5, H - 5), (10, H - 5)], close=True)


def pristroj(nazev, x, y, texty):
    b = doc.blocks.new(name=nazev)
    b.add_line((0, 0), (0, 4)); b.add_line((0, 12), (0, 16))
    for i, t in enumerate(texty):
        if i == 0:
            b.add_text(t, height=2.5).set_placement((2, 14))
        elif i == 1:
            b.add_text(t, height=2).set_placement((5, 0), align=ezdxf.enums.TextEntityAlignment.LEFT)
    msp.add_blockref(nazev, (x, y))


ram()
pristroj('JST1P1 (1)', 40, 200, ['FA1', 'LTN 16B/1'])
pristroj('ZDR_GU (1)', 100, 200, ['GU1', 'DR-120-12'])
pristroj('UPS_BL (1)', 160, 200, ['UPS1'])
pristroj('ZAS_Z (1)', 220, 200, ['Z1'])
pristroj('TERM_TH (1)', 280, 200, ['TH1', 'NSYCCOTHO'])
pristroj('VENT_M (1)', 340, 200, ['M1', 'NSYCVF38M230PF'])
# neznámé označení (T5) — kategorie se vezme z knihovny podle PŘESNÉ shody typu; W9 bez shody se neukáže
pristroj('NAPAJ (2)', 380, 200, ['T5', 'DR-120-12'])
pristroj('NEZNAMY (1)', 380, 120, ['W9', 'XYZ-NIC-123'])

cesta = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dxf-vetrani-zdroje.dxf')
doc.saveas(cesta)
print('zapsáno', cesta)
