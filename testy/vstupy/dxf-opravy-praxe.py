# Vymyšlený výkres k opravám z praxe (2026-12-11): popisky ventilátoru bez označení M („VENT",
# „VENTILÁTOR", „VEN"), překlep v typu termostatu (NSYCOTHO × knihovna NSYCCOTHO), texty, které
# nejsou typ („6", „+12V", „24V", „230V"), a řádek „Přívod / vývody: zdola / shora" (přívod zdola).
# Všechna data jsou vymyšlená. Spuštění: python3 testy/vstupy/dxf-opravy-praxe.py
import os, ezdxf

doc = ezdxf.new('R2004')
doc.encoding = 'cp1250'
doc.header['$INSUNITS'] = 4
msp = doc.modelspace()
W, H = 420, 297
msp.add_lwpolyline([(0, 0), (W, 0), (W, H), (0, H)], close=True)
msp.add_lwpolyline([(10, 5), (W - 5, 5), (W - 5, H - 5), (10, H - 5)], close=True)


def pristroj(nazev, x, y, texty):
    b = doc.blocks.new(name=nazev)
    b.add_line((0, 0), (0, 4)); b.add_line((0, 12), (0, 16))
    for i, t in enumerate(texty):
        b.add_text(t, height=2).set_placement((2, 14 - i * 4))
    msp.add_blockref(nazev, (x, y))


pristroj('JST1P1 (1)', 40, 200, ['FA1', 'LTN 16B/1'])
pristroj('TERM (1)', 90, 200, ['TH1', 'NSYCOTHO'])
pristroj('VENT_A (1)', 140, 200, ['VENT', 'NSYCVF38M230PF'])
pristroj('VENT_B (1)', 190, 200, ['VENTILÁTOR', 'NSYCVF85M230PF'])
pristroj('VENT_C (1)', 240, 200, ['VEN'])
pristroj('ZDROJ (1)', 290, 200, ['GU1', '+12V', '6'])
pristroj('ZDROJ (2)', 340, 200, ['GU2', '24V', '230V'])
msp.add_text('Přívod / vývody:', height=2.5).set_placement((40, 60))
msp.add_text('zdola / shora', height=2.5).set_placement((90, 60))

cesta = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dxf-opravy-praxe.dxf')
doc.saveas(cesta)
print('zapsáno', cesta)
