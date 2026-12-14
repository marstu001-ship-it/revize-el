# Vymyšlený výkres (2026-12-11): tabulka údajů rozvaděče, kde název a hodnota jsou v SAMOSTATNÝCH buňkách
# („Přívod" | „zdola", „Krytí" | „IP54/00"…). Názvy jsou TEXT vlevo dole, hodnoty MTEXT na středu buňky
# daleko vpravo, spodní řádek tabulky leží u rámu listu. Druhý soubor je tentýž výkres bez řádku Přívod.
# Všechna data jsou vymyšlená. Spuštění: python3 testy/vstupy/dxf-tabulka-bunky.py
import os, ezdxf

RADKY = [('Typ', 'Rozvodnice nástěnná'), ('Provedení', 'nástěnné'), ('Rozměr', '300x545x90'),
         ('Krytí', 'IP54/00'), ('Soustava', '1 NPE AC 50 Hz 230 V / TN-C-S'), ('Přívod', 'zdola')]


def vykres(radky, nazev):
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
    pristroj('JST1P1 (2)', 70, 200, ['FA2', 'LTN 10B/1'])
    # tabulka: řádky po 7 mm odspodu od y = 5 (spodní hrana vnitřního rámu), sloupce 200–330–415
    x0, x1, x2, rv = 200, 330, 415, 7
    n = len(radky)
    for i in range(n + 1):
        msp.add_line((x0, 5 + i * rv), (x2, 5 + i * rv))
    for x in (x0, x1, x2):
        msp.add_line((x, 5), (x, 5 + n * rv))
    for i, (nz, hod) in enumerate(reversed(radky)):
        dole = 5 + i * rv
        msp.add_text(nz, height=2.5).set_placement((x0 + 2, dole + 1.5))
        m = msp.add_mtext(hod, dxfattribs={'char_height': 2.5})
        m.set_location(((x1 + x2) / 2, dole + rv / 2), attachment_point=5)
    cesta = os.path.join(os.path.dirname(os.path.abspath(__file__)), nazev)
    doc.saveas(cesta)
    print('zapsáno', cesta)


vykres(RADKY, 'dxf-tabulka-bunky.dxf')
vykres([r for r in RADKY if r[0] != 'Přívod'], 'dxf-tabulka-bez-privodu.dxf')
