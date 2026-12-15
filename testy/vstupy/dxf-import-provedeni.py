# Vymyšlené výkresy k opravám importu DXF (2026-12-15):
#  1) dxf-provedeni-blok.dxf — tabulka rozvaděče jako BLOK s TEXTy (název vlevo, hodnota vpravo na stejném Y),
#     „Provedení" | „Nástěnná oceloplechová"; u přístrojů popisky vývodů („Větrání", „Záložní", „Zás.230V",
#     dvouřádkové „Osvětlení" / „chodba", „Topení") vedle katalogových čísel (LTN 16B/1, NSYCCOTHO, DR-120-12,
#     A9F74116) a kabel u přístroje (CYKY-J 3x2,5); FA7 jen s popisem, FA8 popis PŘED katalogovým číslem.
#  2) dxf-provedeni-bunky.dxf — tabulka v ODDĚLENÝCH buňkách (TEXT vlevo, MTEXT na středu buňky vpravo),
#     „Provedení" | „volně stojící, plechové".
#  3) dxf-provedeni-nejasne.dxf — tytéž buňky, „Provedení" | „dle dohody s investorem" (nejde přiřadit).
# Kódování windows-1250 jako výkresy Schémat CAD. Všechna data jsou vymyšlená.
# Spuštění: python3 testy/vstupy/dxf-import-provedeni.py
import os, ezdxf

DIR = os.path.dirname(os.path.abspath(__file__))


def zaklad():
    doc = ezdxf.new('R2004')
    doc.encoding = 'cp1250'
    doc.header['$INSUNITS'] = 4
    msp = doc.modelspace()
    W, H = 420, 297
    msp.add_lwpolyline([(0, 0), (W, 0), (W, H), (0, H)], close=True)
    msp.add_lwpolyline([(10, 5), (W - 5, 5), (W - 5, H - 5), (10, H - 5)], close=True)
    return doc, msp


def pristroj(doc, msp, nazev, x, y, texty):
    b = doc.blocks.new(name=nazev)
    b.add_line((0, 0), (0, 4)); b.add_line((0, 12), (0, 16))
    for i, t in enumerate(texty):
        b.add_text(t, height=2).set_placement((2, 14 - i * 4))
    msp.add_blockref(nazev, (x, y))


def pristroje(doc, msp):
    pristroj(doc, msp, 'JST1P1 (1)', 40, 200, ['FA1', 'LTN 16B/1', 'Větrání'])
    pristroj(doc, msp, 'JST1P1 (2)', 70, 200, ['FA2', 'LTN 10B/1', 'Záložní', 'Hager'])
    pristroj(doc, msp, 'JST1P1 (3)', 100, 200, ['FA3', 'LTN 16B/1', 'Zás.230V', 'CYKY-J 3x2,5'])
    pristroj(doc, msp, 'JST1P1 (4)', 130, 200, ['FA4', 'LTN 10B/1', 'Osvětlení', 'chodba'])
    pristroj(doc, msp, 'JST1P1 (5)', 160, 200, ['FA5', 'A9F74116', 'Schneider', 'Topení'])
    pristroj(doc, msp, 'TERM (1)', 190, 200, ['TH1', 'NSYCCOTHO'])
    pristroj(doc, msp, 'ZDROJ (1)', 220, 200, ['G1', 'DR-120-12', 'Mean Well', 'Záložní'])
    pristroj(doc, msp, 'JST1P1 (7)', 250, 200, ['FA7', 'ABB', 'Zás.230V'])
    pristroj(doc, msp, 'JST1P1 (8)', 280, 200, ['FA8', 'Větrání', 'A9F74110'])


# 1) tabulka jako blok
doc, msp = zaklad()
pristroje(doc, msp)
tab = doc.blocks.new(name='TABULKA_ROZV')
y = 0
for nz, hod in [('Rozvaděč', 'RS-T1'), ('Provedení', 'Nástěnná oceloplechová'), ('Přívod / vývody', 'shora'),
                ('Soustava', '3 NPE AC 50 Hz 230/400V / TN-C-S'), ('Krytí', 'IP54/20')]:
    tab.add_text(nz, height=2.3).set_placement((3.8, y))
    tab.add_text(hod, height=2.3).set_placement((58.1, y))
    y -= 7.4
msp.add_blockref('TABULKA_ROZV', (250, 150))
doc.saveas(os.path.join(DIR, 'dxf-provedeni-blok.dxf'))


# 2) a 3) tabulka v oddělených buňkách
def bunky(radky, soubor):
    doc, msp = zaklad()
    pristroje(doc, msp)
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
    doc.saveas(os.path.join(DIR, soubor))


bunky([('Provedení', 'volně stojící, plechové'), ('Krytí', 'IP54/00'), ('Přívod', 'zdola')], 'dxf-provedeni-bunky.dxf')
bunky([('Provedení', 'dle dohody s investorem'), ('Krytí', 'IP54/00'), ('Přívod', 'zdola')], 'dxf-provedeni-nejasne.dxf')
print('zapsáno do', DIR)
