#!/bin/bash
# Připraví testovací zázemí v testy/_beh a spustí servery. Spouští se samo při
# startu session (.claude/settings.json → SessionStart) a na začátku regrese.sh.
#   8901 program z pracovní kopie        8902 stará verze z gitu (STARA, výchozí HEAD)
#   8903 falešná CDN (knihovny, písma)   8904 program s odkazy na 8903 (test ZIPu)
#   8920 v9.110 (test-karta-stroje porovnává formulář stroje)
#   8921 v9.156 (test-lps-parametry — převod LPS revizí z doby před v9.157)
#   8922 v9.181 (test-nabijeci-stanice — zpráva se stanicí ve verzi, která ji nezná)
#   8923 v9.182 (test-stanice-ovladani — klávesy tabulky obvodů, data a PDF beze změny)
#   8924 v9.183 (test-vysledky-prazdne, test-zavady-minule, test-body-prohlidky — starší zprávy a PDF beze změny)
#   8925 v9.184 (test-pdf-tvrzeni — data a PDF starších zpráv a rozvaděčů proti vydání před v9.185)
# 8905–8907 si za běhu berou test-zip-kodu.js a test-sri.js — tady je neobsazovat.
T=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$T"); B=$T/_beh
PRED=96fe5762d8427f64c65e31d66430759800ad3264   # v9.110
LPS156=89c558f51556d1b3f93b982e86c9cc7a209a5830   # v9.156 – poslední vydání před a4455f6 (v9.157, nové LPS)
V181=fece56c12e41f44a53da6dcb7845c236766fd128   # v9.181 – poslední vydání před nabíjecími stanicemi (v9.182)
V182=0ee9cdbc17758a894c94eabde59d6194a05ad3fb   # v9.182 – poslední vydání před ovládáním z klávesnice (v9.183)
V183=b87fc15854019f44d6c3f6ddf1dd290f8648bc56   # v9.183 – poslední vydání s předvyplněnými výsledky
V184=e72a6cb16c1a7c876c3fe8bd41954568af0be1a1   # v9.184 – poslední vydání, které v PDF tvrdilo i nevyplněné zkoušky
# openpyxl potřebují testy sešitů .xlsx — v novém prostředí chybí
python3 -c "import openpyxl" 2>/dev/null || python3 -m pip install -q openpyxl >/dev/null 2>&1 || echo "⚠ openpyxl se nepodařilo nainstalovat"
# ezdxf potřebuje test-rozvadec.js pro kontrolu exportu/importu DXF
python3 -c "import ezdxf" 2>/dev/null || python3 -m pip install -q ezdxf >/dev/null 2>&1 || echo "⚠ ezdxf se nepodařilo nainstalovat"
mkdir -p "$B"/stara "$B"/predchozi "$B"/lps156 "$B"/v181 "$B"/v182 "$B"/v183 "$B"/v184 "$B"/zipapp "$B"/cdn "$B"/out

for p in 8901 8902 8903 8904 8920 8921 8922 8923 8924 8925; do fuser -k -s $p/tcp 2>/dev/null; done

# stará verze pro porovnani2.js = poslední commit (bez neodevzdaných změn)
for f in index.html sw.js manifest.json; do git -C "$R" show "${STARA:-HEAD}:$f" > "$B/stara/$f"; done
# v9.110 — v mělkém klonu se musí dotáhnout
git -C "$R" cat-file -e "$PRED" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$PRED"
git -C "$R" show "$PRED:index.html" > "$B/predchozi/index.html"
# v9.156 pro test-lps-parametry.js — napevno, ne STARA (viz hlavička testu)
git -C "$R" cat-file -e "$LPS156" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$LPS156"
for f in index.html sw.js manifest.json; do git -C "$R" show "$LPS156:$f" > "$B/lps156/$f"; done

# v9.181 pro test-nabijeci-stanice.js — taky napevno
git -C "$R" cat-file -e "$V181^{commit}" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$V181"
for f in index.html sw.js manifest.json; do git -C "$R" show "$V181:$f" > "$B/v181/$f"; done

# v9.182 pro test-stanice-ovladani.js — taky napevno
git -C "$R" cat-file -e "$V182^{commit}" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$V182"
for f in index.html sw.js manifest.json; do git -C "$R" show "$V182:$f" > "$B/v182/$f"; done

# v9.183 pro testy výsledků bez předvyplnění (v9.184) — taky napevno
git -C "$R" cat-file -e "$V183^{commit}" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$V183"
for f in index.html sw.js manifest.json; do git -C "$R" show "$V183:$f" > "$B/v183/$f"; done

# v9.184 pro test-pdf-tvrzeni.js — taky napevno
git -C "$R" cat-file -e "$V184^{commit}" 2>/dev/null || git -C "$R" fetch -q --depth=1 origin "$V184"
for f in index.html sw.js manifest.json; do git -C "$R" show "$V184:$f" > "$B/v184/$f"; done

# falešná CDN: skutečné knihovny (kvůli otiskům SRI) + prázdná písma
cp "$T"/knihovny/*.js "$B/cdn/"
printf '\n' > "$B/cdn/pismo-a.woff2"; printf '\n' > "$B/cdn/pismo-b.woff2"
cat > "$B/cdn/css2" <<'CSS'
@font-face{font-family:'DM Mono';src:url(http://127.0.0.1:8903/pismo-a.woff2) format('woff2');}
@font-face{font-family:'Courier Prime';src:url(http://127.0.0.1:8903/pismo-b.woff2) format('woff2');}
CSS
# program pro test ZIPu: odkazy na CDN přesměrované na 8903
sed -e 's#https://fonts.googleapis.com/css2?[^"]*#http://127.0.0.1:8903/css2#' \
    -e 's#https://cdnjs.cloudflare.com/ajax/libs/[^"]*/\([^/"]*\.js\)#http://127.0.0.1:8903/\1#' \
    "$R/index.html" > "$B/zipapp/index.html"
cp "$R/sw.js" "$R/manifest.json" "$R/CLAUDE.md" "$B/zipapp/"
mkdir -p "$B/zipapp/.github/workflows"; cp "$R/.github/workflows/pages.yml" "$B/zipapp/.github/workflows/"
[ -f "$R/.nojekyll" ] && cp "$R/.nojekyll" "$B/zipapp/"
mkdir -p "$B/zipapp/vektor"; cp "$R"/vektor/* "$B/zipapp/vektor/"

start() { (cd "$1" && exec setsid nohup "${@:2}" </dev/null >/dev/null 2>&1 &) </dev/null >/dev/null 2>&1; }
start "$R"           python3 -m http.server 8901
start "$B/stara"     python3 -m http.server 8902
start "$T"           python3 corsserver.py 8903 "$B/cdn"
start "$T"           python3 corsserver.py 8904 "$B/zipapp"
start "$B/predchozi" python3 -m http.server 8920
start "$B/lps156"   python3 -m http.server 8921
start "$B/v181"     python3 -m http.server 8922
start "$B/v182"     python3 -m http.server 8923
start "$B/v183"     python3 -m http.server 8924
start "$B/v184"     python3 -m http.server 8925
sleep 1
for p in 8901 8902 8903 8904 8920 8921 8922 8923 8924 8925; do
  c=$(curl -s -o /dev/null -w '%{http_code}' --noproxy '*' http://127.0.0.1:$p/)
  [ "$c" = 200 ] || echo "⚠ server $p neodpovídá ($c)"
done
exit 0
