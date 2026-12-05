#!/usr/bin/env python3
"""DaZ: Bilder aus BildWort (symbole.urff.app, CC BY 4.0) für die Wortliste holen – nur in der Entwicklungsumgebung (DAZ-LERNAPPS.md T3.3).

    python3 tools/bildwort_holen.py              # fehlende Bilder holen, Manifest und Kontaktbogen schreiben
    python3 tools/bildwort_holen.py --neu        # alle Bilder neu holen
    python3 tools/bildwort_holen.py --nur a,b    # nur diese Bild-IDs
    python3 tools/bildwort_holen.py --bogen      # nur den Kontaktbogen neu schreiben

Liest die Bild-IDs aus daten/woerter.json (Feld „bild“) und daten/anlaute.json, holt je ID die Symbolbeschreibung
(https://symbole.urff.app/api/v1/symbols/<id>), nimmt das transparente PNG, sonst SVG, sonst das Bild, und wandelt es mit
ImageMagick in WebP (128 px, Qualität 80; über 8 KB erneut mit 60). Ablage assets/bildwort/<id>.webp und manifest.json.
Neue Bilder sind nicht freigegeben (approved: false); freigeben mit tools/bildwort_freigeben.py.
"""
import html
import json
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "bildwort"
API = "https://symbole.urff.app/api/v1/"
UA = {"User-Agent": "daz-lernapps-build (einmalige Bildbeschaffung)"}
MAX = 8 * 1024
ART = {"m": "der", "f": "die", "n": "das"}


def get(url: str, binary: bool = False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        data = r.read()
    return data if binary else json.loads(data.decode("utf-8"))


def to_webp(raw: bytes, suffix: str, dest: Path) -> bool:
    with tempfile.TemporaryDirectory() as td:
        src = Path(td) / ("in" + suffix)
        src.write_bytes(raw)
        for q in (80, 60):
            subprocess.run(["convert", "-background", "none", "-density", "192", str(src), "-resize", "128x128", "-strip",
                            "-quality", str(q), str(dest)], check=True, capture_output=True)
            if dest.stat().st_size <= MAX:
                return True
    dest.unlink(missing_ok=True)
    return False


def leer(path: Path) -> bool:
    """Fast leeres Bild (unter 2 % deckende Fläche) – z. B. wenn ImageMagick Clip-Pfade eines SVG nicht zeichnet."""
    r = subprocess.run(["convert", str(path), "-alpha", "extract", "-format", "%[fx:mean]", "info:"], capture_output=True, text=True)
    try:
        return float(r.stdout.strip()) < 0.02
    except ValueError:
        return True


def bild_ids() -> dict:
    """Bild-ID → Wort (für Meldungen und die Suche nach Alternativen)."""
    out = {}
    for e in json.loads((ROOT / "daten" / "woerter.json").read_text(encoding="utf-8")).values():
        if e.get("bild"):
            out.setdefault(e["bild"], e["wort"])
    an = ROOT / "daten" / "anlaute.json"
    if an.exists():
        for e in json.loads(an.read_text(encoding="utf-8")).values():     # {"A": {"wort": "Apfel", "bild": "apfel"}, …}
            out.setdefault(e["bild"], e["wort"])
    return out


def hole(bid: str, wort: str, manifest: dict) -> None:
    try:
        s = get(API + "symbols/" + urllib.parse.quote(bid))
    except urllib.error.HTTPError:
        tips = []
        try:
            res = get(API + "lookup?q=" + urllib.parse.quote(wort))
            tips = [it["id"] for r in res.get("results", []) for it in r.get("items", [])][:3]
        except Exception:
            pass
        print(f"nicht gefunden: {bid} ({wort})" + (f" – Vorschläge: {', '.join(tips)}" if tips else ""))
        return
    quellen = [(s[k], sfx) for k, sfx in (("transparentPngUrl", ".png"), ("svgUrl", ".svg"), ("imageUrl", ".png")) if s.get(k)]
    if not quellen:
        print(f"kein Bild: {bid}")
        return
    dest = OUT / f"{bid}.webp"
    url = None
    for u, suffix in quellen:                       # nächste Quelle, wenn das Ergebnis zu groß oder leer ist
        if to_webp(get(u, binary=True), suffix, dest) and not leer(dest):
            url = u
            break
        dest.unlink(missing_ok=True)
    if not url:
        print(f"nicht übernommen (über 8 KB auch mit Qualität 60 oder leer): {bid}")
        return
    old = manifest.get(bid, {})
    manifest[bid] = {"id": bid, "revision": s.get("revision"), "word": wort, "label": s.get("label"), "license": s.get("license", "CC-BY-4.0"),
                     "licenseUrl": s.get("licenseUrl", "https://creativecommons.org/licenses/by/4.0/"), "attribution": s.get("attribution", "symbole.urff.app"),
                     "source": "https://symbole.urff.app", "imageUrl": url, "file": dest.name, "changes": ["in WebP 128 px umgewandelt"],
                     "approved": old.get("approved", False) if old.get("revision") == s.get("revision") else False}
    for k in ("freigabe", "abgelehnt"):
        if k in old and manifest[bid]["approved"] == old.get("approved"):
            manifest[bid][k] = old[k]
    print(f"geholt: {bid}  {dest.stat().st_size / 1024:.1f} KB")


def kontaktbogen(manifest: dict) -> Path:
    """Prüfbogen je Kiste: Bild, Artikel + Wort, Mehrzahl, Silben, Vorlesen, ID, Status."""
    W = json.loads((ROOT / "daten" / "woerter.json").read_text(encoding="utf-8"))
    kisten = {}
    for wid, e in W.items():
        for k in e.get("kisten", ["ohne"]):
            kisten.setdefault(k, []).append((wid, e))
    rows = []
    for k in sorted(kisten, key=lambda x: (x[0], int(x[1:]) if x[1:].isdigit() else 0)):
        rows.append(f"<h2>{html.escape(k.upper())}</h2><table><tr><th>Bild</th><th>Wort</th><th>Mehrzahl</th><th>Silben</th><th></th><th>Bild-ID</th><th>Status</th></tr>")
        for wid, e in kisten[k]:
            b = manifest.get(e.get("bild") or "")
            img = f'<img src="{html.escape(b["file"])}" alt="">' if b else "–"
            art = ART.get(e.get("genus"), "") if e["wortart"] == "nomen" else ""
            wort = f'<span class="a-{e.get("genus", "")}">{art}</span> {html.escape(e["wort"])}' if art else html.escape(e["wort"])
            pl = ("die " + e["plural"]) if e["wortart"] == "nomen" and e.get("plural") else ""
            sil = "·".join(e.get("silben", []))
            say = html.escape(((art + " ") if art else "") + (e.get("sprich") or e["wort"]), quote=True)
            st = "kein Bild" if not e.get("bild") else ("fehlt" if not b else ("freigegeben" if b.get("approved") else ("abgelehnt" if b.get("abgelehnt") else "offen")))
            rows.append(f'<tr><td>{img}</td><td>{wort} <small>N{e["niveau"]}</small></td><td>{html.escape(pl)}</td><td>{html.escape(sil)}</td>'
                        f'<td><button onclick="say(\'{say}\')">🔊</button></td><td><code>{html.escape(e.get("bild") or "")}</code></td><td class="s-{st.replace(" ", "")}">{st}</td></tr>')
        rows.append("</table>")
    an = ROOT / "daten" / "anlaute.json"
    if an.exists():
        rows.append("<h2>Anlauttabelle</h2><table><tr><th>Bild</th><th>Laut</th><th>Wort</th><th></th><th>Bild-ID</th></tr>")
        for laut, e in json.loads(an.read_text(encoding="utf-8")).items():
            b = manifest.get(e["bild"])
            img = f'<img src="{html.escape(b["file"])}" alt="">' if b else "–"
            hinweis = " <small>(Laut im Wort, nicht eindeutig am Anfang)</small>" if laut in ("X", "Y") else ""
            rows.append(f'<tr><td>{img}</td><td><b>{html.escape(laut)}</b></td><td>{html.escape(e["wort"])}{hinweis}</td>'
                        f'<td><button onclick="say(\'{html.escape(e["wort"], quote=True)}\')">🔊</button></td><td><code>{html.escape(e["bild"])}</code></td></tr>')
        rows.append("</table>")
    page = f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Kontaktbogen BildWort – DaZ-Lernapps</title>
<style>body{{font-family:sans-serif;margin:1.5rem;color:#2f3437}} table{{border-collapse:collapse;margin-bottom:1.5rem}} td,th{{border:1px solid #d9dde0;padding:.3rem .6rem;text-align:left}}
img{{width:64px;height:64px;object-fit:contain}} .a-m{{color:#2f6fb5;font-weight:bold}} .a-f{{color:#c7362f;font-weight:bold}} .a-n{{color:#2f8a4a;font-weight:bold}}
.s-offen{{background:#fdf0e2}} .s-freigegeben{{background:#e6f5ea}} .s-abgelehnt,.s-fehlt{{background:#eee}} small{{color:#6b7378}}</style></head><body>
<h1>Kontaktbogen: Bilder und Wortliste</h1>
<p>Bitte prüfen und melden: <b>abgelehnte Bild-IDs</b>, falsche Artikel, Mehrzahl oder Silben, und Wörter, die die Gerätestimme falsch ausspricht (🔊).
Bilder: <a href="https://symbole.urff.app">symbole.urff.app</a> (BildWort), Lizenz CC BY 4.0.</p>
{''.join(rows)}
<script>function say(t){{try{{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=0.9;speechSynthesis.speak(u);}}catch(e){{}}}}</script>
</body></html>"""
    out = OUT / "kontaktbogen.html"
    out.write_text(page, encoding="utf-8")
    return out


def main(argv: list[str]) -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    mpath = OUT / "manifest.json"
    manifest = json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else {}
    if "--bogen" not in argv:
        ids = bild_ids()
        nur = next((a.split(",") for a in argv[argv.index("--nur") + 1:argv.index("--nur") + 2]), None) if "--nur" in argv else None
        for bid, wort in ids.items():
            if nur and bid not in nur:
                continue
            if bid in manifest and (OUT / manifest[bid]["file"]).exists() and "--neu" not in argv and not nur:
                continue
            hole(bid, wort, manifest)
        mpath.write_text(json.dumps(dict(sorted(manifest.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Kontaktbogen: {kontaktbogen(manifest).relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
