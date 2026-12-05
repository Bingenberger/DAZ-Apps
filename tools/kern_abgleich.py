#!/usr/bin/env python3
"""DaZ: neu – schreibt docs/kern_abgleich.md aus den Dateiköpfen.
Übernommene Dateien tragen in Zeile 1 „übernommen aus lernapps@…“, DaZ-Änderungen in Zeile 2 „DaZ: …“; neue Dateien „DaZ: neu – …“.
Aufruf: python3 tools/kern_abgleich.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ["build.py", "handbuch.py", "test.sh"] + [str(p.relative_to(ROOT)) for p in sorted((ROOT / "core").rglob("*")) if p.is_file()] \
    + [str(p.relative_to(ROOT)) for p in sorted((ROOT / "tests").glob("*")) if p.is_file() and p.suffix in (".js", ".py", ".sh")] \
    + [str(p.relative_to(ROOT)) for p in sorted((ROOT / "tools").rglob("*")) if p.is_file() and p.suffix in (".js", ".py")]
KOPF = re.compile(r"^\s*(?:/\*|#|<!--|\"\"\")?\s*(.*?)\s*(?:\*/|-->)?\s*$")
VORLAGEN = {"core/template.html", "core/baukasten/template.html"}   # beginnen mit <!DOCTYPE>, unverändert aus lernapps@d87fb1d


def kopf(path: Path):
    try:
        zeilen = path.read_text(encoding="utf-8").splitlines()[:4]
    except UnicodeDecodeError:
        return None, None
    texte = [KOPF.match(z).group(1) for z in zeilen if z.strip() and not z.startswith("#!")]
    quelle = next((t for t in texte if t.startswith("übernommen aus")), None)
    daz = next((t[4:].strip() for t in texte if t.startswith("DaZ:")), None)
    if daz == "neu":                                   # Zweck steht in der nächsten Kopfzeile („name.js – Zweck“)
        rest = [t for t in texte if not t.startswith(("DaZ:", "übernommen"))]
        daz = "neu – " + (rest[0].split("–", 1)[-1].strip() if rest else "")
    return quelle, daz


def main():
    alt, neu, ohne = [], [], []
    for f in FILES:
        quelle, daz = kopf(ROOT / f)
        if f in VORLAGEN:
            quelle, daz = "übernommen aus lernapps@d87fb1d", "–"
        if quelle:
            alt.append((f, quelle.replace("übernommen aus ", ""), daz or "–"))
        elif daz:
            neu.append((f, daz.split("–", 1)[-1].strip() if daz.startswith("neu") else daz))
        elif (ROOT / f).suffix in (".js", ".py", ".sh", ".css", ".html") and "fixtures" not in f and not f.endswith("env.local.sh"):
            ohne.append(f)
    out = ["# Abgleich mit dem Mathe-Kern (lernapps)", "",
           "Der Kern wurde aus `lernapps@d87fb1d` (2026-12-04) kopiert, nicht verlinkt. Fehlerbehebungen, die beide Projekte betreffen, in beiden eintragen.",
           "Diese Datei wird aus den Dateiköpfen erzeugt: `python3 tools/kern_abgleich.py`.", "",
           "## Übernommene Dateien", "", "| Datei | übernommen aus | DaZ-Änderung |", "|---|---|---|"]
    zelle = lambda x: x.replace("|", "\\|")
    out += [f"| `{f}` | {q} | {zelle(d)} |" for f, q, d in alt]
    out += ["", "## Neue Dateien (nur DaZ)", "", "| Datei | Zweck |", "|---|---|"]
    out += [f"| `{f}` | {zelle(z)} |" for f, z in neu]
    out += ["", "## Für den Mathe-Kern interessant", "",
            "- `core/lvui.js`, `core/baukasten/ui.js`: „Kind wählt“ hing an genau 3 Lernwegen; jetzt an der Zahl der Lernwege (in Mathe ohne Wirkung).",
            "- `core/engine.js`: `check.data` landet als `entry.data` im Protokoll.",
            "- `core/shell.js`: Beispielaufgabe zeigt eigene Eingaben (`mode.input`) gelöst und gesperrt.",
            "- `core/log.js`: „Weiter üben in“ nennt eine noch nicht gebaute App mit ihrem Kürzel statt sie wegzulassen.", ""]
    if ohne:
        out += ["## Ohne Herkunftsangabe", ""] + [f"- `{f}`" for f in ohne] + [""]
    (ROOT / "docs" / "kern_abgleich.md").write_text("\n".join(out), encoding="utf-8")
    print(f"docs/kern_abgleich.md: {len(alt)} übernommen, {len(neu)} neu, {len(ohne)} ohne Angabe")


if __name__ == "__main__":
    main()
