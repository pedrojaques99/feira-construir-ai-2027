"""Embute os SVGs de assets/ em logos.js (o index.html roda via file://, sem fetch).

Uso: python build-logos.py
Para trocar um logo: exporte o componente-mestre do Figma como SVG para assets/ e rode de novo.

O logo é bicolor (como no sistema 2026):
  #F2EAD7 (palavra)          -> {{A}}
  #D4490C (contorno/símbolo) -> {{B}}
A máquina troca {{A}}/{{B}} pelas cores da paleta 2027 na hora de desenhar.
Molduras de componente do Figma (fundo, borda tracejada roxa) são removidas.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
ASSETS = ROOT / "assets"
OUT = ROOT / "logos.js"

WORD = "#F2EAD7"
SHAPE = "#D4490C"


def clean(svg: str) -> dict:
    vb = re.search(r'viewBox="([^"]+)"', svg).group(1)
    inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg, flags=re.S)
    inner = re.sub(r"<defs>.*?</defs>", "", inner, flags=re.S)
    # artefatos do frame de componente
    inner = re.sub(r'<rect width="\d+" height="\d+" fill="#3F3F3F"\s*/>', "", inner)
    inner = re.sub(r'<(rect|path)[^>]*stroke="#8A38F5"[^>]*/>', "", inner)
    inner = re.sub(r'<path[^>]*fill="(#2D2D2D|white)"[^>]*/>', "", inner)
    inner = re.sub(r'<path d="M-[^"]*"[^>]*/>', "", inner)  # contornos gigantes fora da arte
    inner = inner.replace(f'fill="{WORD}"', 'fill="{{A}}"').replace(f'fill="{SHAPE}"', 'fill="{{B}}"')
    inner = re.sub(r'\sid="[^"]*"', "", inner)
    inner = re.sub(r"\s+", " ", inner).strip()
    left = set(re.findall(r'fill="(#[0-9A-Fa-f]{6}|white|url[^"]*)"', inner))
    if left:
        print("  aviso: cores não mapeadas:", left)
    w, h = [float(v) for v in vb.split()[2:]]
    return {"vb": vb, "w": w, "h": h, "inner": inner}


logos = {}
for p in sorted(ASSETS.glob("*.svg")):
    print(p.name)
    logos[p.stem] = clean(p.read_text(encoding="utf-8"))
OUT.write_text("window.LOGOS = " + json.dumps(logos, ensure_ascii=False) + ";\n", encoding="utf-8")
print(f"-> logos.js ({', '.join(logos)})")
