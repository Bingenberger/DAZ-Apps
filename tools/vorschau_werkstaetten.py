#!/usr/bin/env python3
# DaZ: neu (Auftrag 34) – Vorschaugrafiken der Werkstätten W1–W10 für die Übersicht (dist/index.html):
#   python3 tools/vorschau_werkstaetten.py [--ziel ORDNER] [--kontaktbogen DATEI]
# Wie tools/vorschau_kisten.py (512 × 384 JPEG nach assets/vorschau/<stem>.jpg, Pastellgrund, weiße Karten mit freigegebenen
# BildWort-Bildern), aber jede Karte trägt eine Beschriftung, die das Thema der Werkstatt zeigt (Artikelfarben, Verb gelb,
# Silben blau/rot, Fragewörter). Bildauswahl und Beschriftung: WERKSTAETTEN; neue Auswahl → Kontaktbogen zur Freigabe vorlegen.
import colorsys
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BILDER = ROOT / "assets" / "bildwort"
SCHRIFT = ROOT / "assets" / "fonts" / "andika-700.woff2"
W, H, RAND, ABSTAND = 512, 384, 18, 12

# Farben wie core/core.css (--art-der, --art-die, --art-das; Mehrzahl und Verb dunkler bzw. als Hinterlegung, damit lesbar)
DER, DIE, DAS, PL = (47, 111, 181), (199, 54, 47), (47, 138, 74), (176, 118, 0)
TXT, FRAGE, VERB_BG = (33, 37, 41), (106, 74, 160), (242, 201, 76)
S1, S2 = DER, DIE

# Je Werkstatt: Raster (Spalten, Zeilen) und Karten [Bild(er), Beschriftung]. Beschriftung = Liste von Teilen
# (Text, Farbe) oder (Text, Farbe, "verb") für gelb hinterlegt; eine zweite Zeile beginnt nach "\n".
WERKSTAETTEN = {
    "w1": dict(raster=(3, 2), karten=[
        (["hund"], [("der ", DER), ("Hund", TXT)]),
        (["katze"], [("die ", DIE), ("Katze", TXT)]),
        (["buch"], [("das ", DAS), ("Buch", TXT)]),
        (["ball"], [("der ", DER), ("Ball", TXT)]),
        (["blume"], [("die ", DIE), ("Blume", TXT)]),
        (["haus"], [("das ", DAS), ("Haus", TXT)]),
    ]),
    "w2": dict(raster=(3, 2), karten=[
        (["apfel"] * 3, [("die ", PL), ("Äpfel", TXT)]),
        (["ball"] * 3, [("die ", PL), ("Bälle", TXT)]),
        (["buch"] * 3, [("die ", PL), ("Bücher", TXT)]),
        (["hund"] * 3, [("die ", PL), ("Hunde", TXT)]),
        (["stift"] * 3, [("die ", PL), ("Stifte", TXT)]),
        (["katze"] * 3, [("die ", PL), ("Katzen", TXT)]),
    ]),
    "w3": dict(raster=(3, 2), karten=[
        (["lesen"], [("ich ", TXT), ("lese", TXT, "verb")]),
        (["malen"], [("du ", TXT), ("malst", TXT, "verb")]),
        (["singen"], [("er ", TXT), ("singt", TXT, "verb")]),
        (["laufen"], [("sie ", TXT), ("läuft", TXT, "verb")]),
        (["spielen"], [("wir ", TXT), ("spielen", TXT, "verb")]),
        (["lachen"], [("ihr ", TXT), ("lacht", TXT, "verb")]),
    ]),
    "w4": dict(raster=(3, 2), karten=[
        (["auf"], [("auf", TXT)]),
        (["unter"], [("unter", TXT)]),
        (["in"], [("in", TXT)]),
        (["neben"], [("neben", TXT)]),
        (["vor"], [("vor", TXT)]),
        (["hinter"], [("hinter", TXT)]),
    ]),
    "w5": dict(raster=(1, 3), karten=[
        (["lesen"], [("Ich ", TXT), ("lese", TXT, "verb"), (" ein Buch.", TXT)]),
        (["spielen"], [("Heute ", TXT), ("spiele", TXT, "verb"), (" ich Ball.", TXT)]),
        (["laufen"], [("Der Hund ", TXT), ("läuft", TXT, "verb"), (" schnell.", TXT)]),
    ]),
    "w6": dict(raster=(3, 1), karten=[
        (["mann"], [("Wer?", FRAGE), ("\n", TXT), ("der ", DER), ("Mann", TXT)]),
        (["sehen"], [("Wen?", FRAGE), ("\n", TXT), ("den ", DER), ("Mann", TXT)]),
        (["helfen"], [("Wem?", FRAGE), ("\n", TXT), ("dem ", DER), ("Mann", TXT)]),
    ]),
    "w7": dict(raster=(3, 2), karten=[
        (["gross"], [("groß", TXT)]),
        (["alt"], [("alt", TXT)]),
        (["schnell"], [("schnell", TXT)]),
        (["klein"], [("klein", TXT)]),
        (["jung"], [("jung", TXT)]),
        (["langsam"], [("langsam", TXT)]),
    ]),
    "w8": dict(raster=(3, 2), karten=[
        (["lesen"], [("lesen", TXT)]),
        (["buch"], [("das ", DAS), ("Buch", TXT)]),
        (["seite"], [("die ", DIE), ("Seite", TXT)]),
        (["wort"], [("das ", DAS), ("Wort", TXT)]),
        (["satz"], [("der ", DER), ("Satz", TXT)]),
        (["text"], [("der ", DER), ("Text", TXT)]),
    ]),
    "w9": dict(raster=(3, 2), karten=[
        (["schreiben"], [("schrei", S1), ("ben", S2)]),
        (["bleistift"], [("Blei", S1), ("stift", S2)]),
        (["fueller"], [("Fül", S1), ("ler", S2)]),
        (["heft"], [("Heft", S1)]),
        (["abschreiben"], [("ab", S1), ("schrei", S2), ("ben", S1)]),
        (["tafel"], [("Ta", S1), ("fel", S2)]),
    ]),
    "w10": dict(raster=(3, 2), karten=[
        (["hallo"], [("Hallo!", TXT)]),
        (["bitte"], [("Bitte!", TXT)]),
        (["danke"], [("Danke!", TXT)]),
        (["fragen"], [("Wie bitte?", TXT)]),
        (["ja"], [("Ja, gern!", TXT)]),
        (["tschuess"], [("Tschüss!", TXT)]),
    ]),
}


def werkstaetten() -> list[dict]:
    """Werkstätten W1 … W10 aus den Manifesten (id, titel, stem)."""
    out = []
    for m in (ROOT / "apps").glob("w*/manifest.json"):
        man = json.loads(m.read_text(encoding="utf-8"))
        if man["id"] in WERKSTAETTEN:
            out.append(dict(id=man["id"], titel=man["title"], stem=Path(man["file"]).stem))
    return sorted(out, key=lambda w: int(w["id"][1:]))


def zeilen(teile: list) -> list[list]:
    out = [[]]
    for t in teile:
        if t[0] == "\n":
            out.append([])
        else:
            out[-1].append(t)
    return out


def breite(zeile: list, f: ImageFont.FreeTypeFont) -> int:
    return sum(f.getbbox(t[0])[2] for t in zeile)


def schrift_fuer(teile: list, maxb: int, groesse: int) -> ImageFont.FreeTypeFont:
    while True:
        f = ImageFont.truetype(str(SCHRIFT), groesse)
        if groesse <= 12 or all(breite(z, f) <= maxb for z in zeilen(teile)):
            return f
        groesse -= 1


def beschriften(d: ImageDraw.ImageDraw, teile: list, x: int, y: int, kw: int, f: ImageFont.FreeTypeFont, zh: int) -> None:
    for n, z in enumerate(zeilen(teile)):
        cx = x + (kw - breite(z, f)) // 2
        for t in z:
            tb = f.getbbox(t[0])[2]
            if len(t) > 2:
                d.rounded_rectangle([cx - 4, y + n * zh + 2, cx + tb + 4, y + (n + 1) * zh - 1], radius=6, fill=VERB_BG)
            d.text((cx, y + n * zh), t[0], fill=t[1], font=f)
            cx += tb


def collage(wid: str, i: int, n: int) -> Image.Image:
    r, g, b = colorsys.hls_to_rgb((i / n * 0.9 + 0.13) % 1, 0.90, 0.50)
    im = Image.new("RGB", (W, H), (int(r * 255), int(g * 255), int(b * 255)))
    d = ImageDraw.Draw(im)
    sp, ze = WERKSTAETTEN[wid]["raster"]
    kw, kh = (W - 2 * RAND - (sp - 1) * ABSTAND) // sp, (H - 2 * RAND - (ze - 1) * ABSTAND) // ze
    for j, (bilder, teile) in enumerate(WERKSTAETTEN[wid]["karten"]):
        x, y = RAND + (j % sp) * (kw + ABSTAND), RAND + (j // sp) * (kh + ABSTAND)
        d.rounded_rectangle([x, y, x + kw, y + kh], radius=16, fill=(255, 255, 255))
        nz = len(zeilen(teile))
        if sp == 1:                                   # Satzstreifen: Bild links, Satz rechts
            s = kh - 16
            pic = Image.open(BILDER / f"{bilder[0]}.webp").convert("RGBA").resize((s, s), Image.LANCZOS)
            im.paste(pic, (x + 10, y + 8), pic)
            f = schrift_fuer(teile, kw - s - 36, 30)
            zh = f.getbbox("Ägy")[3] + 6
            beschriften(d, teile, x + s + 18, y + (kh - zh) // 2, kw - s - 26, f, zh)
            continue
        f = schrift_fuer(teile, kw - 14, 26 if nz == 1 else 36)
        zh = f.getbbox("Ägy")[3] + 6
        platz = kh - 12 - nz * zh - 8
        if len(bilder) == 1:
            s = min(kw - 12, platz)
            pic = Image.open(BILDER / f"{bilder[0]}.webp").convert("RGBA").resize((s, s), Image.LANCZOS)
            im.paste(pic, (x + (kw - s) // 2, y + 8 + (platz - s) // 2), pic)
        else:                                         # Mehrzahl: drei kleine, versetzt
            s = min(kw - 16, platz) * 62 // 100
            pic = Image.open(BILDER / f"{bilder[0]}.webp").convert("RGBA").resize((s, s), Image.LANCZOS)
            for px, py in ((0, 0), (1, 0), (0.5, 1)):
                im.paste(pic, (int(x + (kw - 2 * s) // 2 + px * s * 0.95), int(y + 6 + py * (platz - s - 2))), pic)
        beschriften(d, teile, x, y + kh - nz * zh - 10, kw, f, zh)
    return im


def kontaktbogen(ws: list[dict], ziel: Path, datei: Path) -> None:
    sp, bw, bh, zeile = 4, 384, 288, 34
    zeilen_n = (len(ws) + sp - 1) // sp
    bogen = Image.new("RGB", (sp * (bw + 16) + 16, zeilen_n * (bh + zeile + 16) + 16), (250, 250, 250))
    d = ImageDraw.Draw(bogen)
    schrift = ImageFont.truetype(str(SCHRIFT), 22)
    for i, w in enumerate(ws):
        x, y = 16 + (i % sp) * (bw + 16), 16 + (i // sp) * (bh + zeile + 16)
        bogen.paste(Image.open(ziel / f"{w['stem']}.jpg").resize((bw, bh), Image.LANCZOS), (x, y))
        d.text((x, y + bh + 4), f"{w['id'].upper()} {w['titel']}", fill=(30, 30, 30), font=schrift)
    bogen.save(datei, quality=85)


def main(argv: list[str]) -> int:
    ziel = Path(argv[argv.index("--ziel") + 1]) if "--ziel" in argv else ROOT / "assets" / "vorschau"
    ws = werkstaetten()
    ziel.mkdir(parents=True, exist_ok=True)
    for i, w in enumerate(ws):
        collage(w["id"], i, len(ws)).save(ziel / f"{w['stem']}.jpg", quality=82, optimize=True, progressive=True)
    if "--kontaktbogen" in argv:
        kontaktbogen(ws, ziel, Path(argv[argv.index("--kontaktbogen") + 1]))
    print(f"{len(ws)} Vorschaugrafiken in {ziel}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
