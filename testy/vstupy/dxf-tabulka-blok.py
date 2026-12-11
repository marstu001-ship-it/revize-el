# Vymyšlený výkres (2026-12-11): tabulka údajů rozvaděče jako BLOK s TEXT entitami — názvy vlevo (x 3,8),
# hodnoty vpravo (x 58,1) na stejném Y; „Přívod / vývody" | „sdola" (překlep), „Rozměr  š x v x h [mm]" |
# „600x760x355", „Krytí" | „IP65/00", „Vnější vlivy (prostředí)" | „normální", dvouřádkový název ochrany
# s hodnotou o půl řádku níž, „Hmotnost [kg]" | „-". Mimo tabulku text „Přívod WL 08" (kabel, ne směr).
# Všechna data jsou vymyšlená. Spuštění: python3 testy/vstupy/dxf-tabulka-blok.py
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
pristroj('JST1P1 (2)', 70, 200, ['FA2', 'LTN 10B/1'])
msp.add_text('Přívod WL 08', height=2.5).set_placement((150, 80))

tab = doc.blocks.new(name='TABULKA_ROZV')
h = 2.3
radky = [('Ochrana před nebezp. dotykem', None), ('Přívod / vývody', 'sdola'), ('Rozměr  š x v x h [mm]', '600x760x355'),
         ('Krytí', 'IP65/00'), ('Vnější vlivy (prostředí)', 'normální'), ('Hmotnost [kg]', '-')]
y = 0
for nz, hod in radky:
    if hod is None:   # dvouřádkový název, hodnota o půl řádku níž
        tab.add_text(nz, height=h).set_placement((3.8, y))
        tab.add_text('dle ČSN 33 2000-4-41 ed.2', height=h).set_placement((3.8, y - 3.7))
        tab.add_text('samočinným odpojením od zdroje', height=h).set_placement((58.1, y - 1.9))
        y -= 11
        continue
    tab.add_text(nz, height=h).set_placement((3.8, y))
    tab.add_text(hod, height=h).set_placement((58.1, y))
    y -= 7.4
msp.add_blockref('TABULKA_ROZV', (250, 150))

cesta = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dxf-tabulka-blok.dxf')
doc.saveas(cesta)
print('zapsáno', cesta)
