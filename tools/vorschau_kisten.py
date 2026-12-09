#!/usr/bin/env python3
# DaZ: neu (Auftrag 33) – Vorschaugrafiken der Themenkisten für die Übersicht (dist/index.html):
#   python3 tools/vorschau_kisten.py [--kontaktbogen DATEI]
# Je Kiste eine Collage aus sechs freigegebenen BildWort-Bildern (3 × 2 weiße Karten auf Pastellgrund), 512 × 384 JPEG,
# nach assets/vorschau/<stem>.jpg (stem = Dateiname der App). build.py kopiert sie nach dist/vorschau/.
# Bildauswahl: AUSWAHL (von Hand, am 2026-12-09 mit dem Kontaktbogen freigegeben), sonst die ersten sechs Wörter mit Bild
# aus den Paketen N1, dann N2. Neue Auswahl → Kontaktbogen zur Freigabe vorlegen.
import colorsys
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BILDER = ROOT / "assets" / "bildwort"
ZIEL = ROOT / "assets" / "vorschau"
W, H, RAND, ABSTAND = 512, 384, 18, 12
AUSWAHL = {
    "k2": ["stift", "buch", "schulranzen", "lineal", "radiergummi", "pinsel"],
    "k13": ["zahnbuerste", "seife", "pflaster", "duschen", "arzt", "handtuch"],
    "k14": ["aufstehen", "uhr", "mittag", "abend", "schlafen", "nacht"],
    "k16": ["auto", "bus", "zug", "ampel", "fahrrad", "zebrastreifen"],
    "k17": ["geld", "euro", "kasse", "einkaufszettel", "tuete", "markt"],
    "k18": ["baum", "blume", "pilz", "wald", "kastanie", "fluss"],
    "k19": ["geburtstag", "geschenk", "kerze", "kuchen", "feuerwehrmann", "baecker"],
}


def kisten() -> list[dict]:
    """Inhalte der Kisten (daten/kisten/k*.json) in der Reihenfolge K0 … K19, mit Dateistamm der App."""
    stems = {}
    for m in (ROOT / "apps").glob("k*/manifest.json"):
        man = json.loads(m.read_text(encoding="utf-8"))
        stems[man["id"]] = Path(man["file"]).stem
    out = []
    for f in sorted((ROOT / "daten" / "kisten").glob("k*.json"), key=lambda p: int(p.stem[1:])):
        k = json.loads(f.read_text(encoding="utf-8"))
        if k["id"] in stems:
            out.append(dict(k, stem=stems[k["id"]]))
    return out


def woerter(k: dict) -> list[str]:
    if k["id"] in AUSWAHL:
        return AUSWAHL[k["id"]]
    p, seen = k.get("pakete", {}), []
    for paket in (p.get("N1") or []) + (p.get("N2") or []):
        for w in paket:
            if w not in seen and (BILDER / f"{w}.webp").exists():
                seen.append(w)
    return seen[:6]


def collage(k: dict, i: int, n: int) -> Image.Image:
    r, g, b = colorsys.hls_to_rgb((i / n * 0.9 + 0.08) % 1, 0.90, 0.55)
    im = Image.new("RGB", (W, H), (int(r * 255), int(g * 255), int(b * 255)))
    d = ImageDraw.Draw(im)
    kw, kh = (W - 2 * RAND - 2 * ABSTAND) // 3, (H - 2 * RAND - ABSTAND) // 2
    for j, w in enumerate(woerter(k)):
        x, y = RAND + (j % 3) * (kw + ABSTAND), RAND + (j // 3) * (kh + ABSTAND)
        d.rounded_rectangle([x, y, x + kw, y + kh], radius=16, fill=(255, 255, 255))
        s = min(kw, kh) - 16
        pic = Image.open(BILDER / f"{w}.webp").convert("RGBA").resize((s, s), Image.LANCZOS)
        im.paste(pic, (x + (kw - s) // 2, y + (kh - s) // 2), pic)
    return im


def kontaktbogen(ks: list[dict], datei: Path) -> None:
    sp, bw, bh, zeile = 4, 384, 288, 34
    zeilen = (len(ks) + sp - 1) // sp
    bogen = Image.new("RGB", (sp * (bw + 16) + 16, zeilen * (bh + zeile + 16) + 16), (250, 250, 250))
    d = ImageDraw.Draw(bogen)
    try:
        schrift = ImageFont.truetype("DejaVuSans.ttf", 22)
    except OSError:
        schrift = ImageFont.load_default()
    for i, k in enumerate(ks):
        x, y = 16 + (i % sp) * (bw + 16), 16 + (i // sp) * (bh + zeile + 16)
        bogen.paste(Image.open(ZIEL / f"{k['stem']}.jpg").resize((bw, bh), Image.LANCZOS), (x, y))
        d.text((x, y + bh + 6), f"{k['id'].upper()} {k['titel']}", fill=(30, 30, 30), font=schrift)
    bogen.save(datei, quality=85)


def main(argv: list[str]) -> int:
    ks = kisten()
    ZIEL.mkdir(parents=True, exist_ok=True)
    for i, k in enumerate(ks):
        collage(k, i, len(ks)).save(ZIEL / f"{k['stem']}.jpg", quality=82, optimize=True, progressive=True)
    if "--kontaktbogen" in argv:
        kontaktbogen(ks, Path(argv[argv.index("--kontaktbogen") + 1]))
    print(f"{len(ks)} Vorschaugrafiken in {ZIEL.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
