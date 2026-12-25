# v9.176 – co se má udělat

Zatím nezačato, čeká na zadání.

## 1. Oteplení: zdroj s účinností a bez Pv, watty se sčítají jako ampéry
- **Odkud:** nalezeno při v9.175, uživatel 25. 12. 2026 rozhodl opravit až ve v9.176.
- **Chyba:** u zdroje (kategorie ZD) s vyplněnou účinností a bez Pv se do pole Inc píše zatížení ve wattech. Hlavní vypínač ho při součtu přičte jako ampéry: 40 W počítá jako 40 A a ztráty vyjdou vyšší. Je to tak i ve v9.174.
- **Pozor:** oprava změní výsledek uložených rozvaděčů, kterých se týká. Jejich data se měnit nesmějí.
