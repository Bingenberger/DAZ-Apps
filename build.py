#!/usr/bin/env python3
# übernommen aus lernapps@d87fb1d
# DaZ: WEB-Adresse (Platzhalter), Größengrenzen 700 KB / 1 MB
"""Baut die Lernapps: je App eine eigenständige HTML-Datei (dist/<datei>.html), optional ein SCORM-1.2-Paket.

    python3 build.py z0_demo            # eine App
    python3 build.py z0_demo --scorm    # zusätzlich dist/scorm/<datei>_scorm.zip
    python3 build.py --all [--scorm]    # alle Apps in apps/, dazu die Übersichtsseite dist/index.html
    python3 build.py --index            # nur die Übersichtsseite und die Sammel-ZIPs neu schreiben
    python3 build.py --handbuch         # Lehrerhandbuch (PDF, DOCX) nach dist/handbuch/, dann die Übersichtsseite (siehe handbuch.py)

Nur Python-Standardbibliothek. Die fertige HTML-Datei läuft ohne Build-Umgebung (Doppelklick, offline).
Der Quelltext wird nicht minifiziert (Lesbarkeit für spätere Anpassungen ist wichtiger).
"""
import base64
import json
import re
import subprocess
import sys
import zipfile
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CORE, APPS, ASSETS, DIST = ROOT / "core", ROOT / "apps", ROOT / "assets", ROOT / "dist"
VERSION = "1.0"
WEB = "https://bingenberger.github.io/daz_lernapps/"     # veröffentlichte Fassung: Ziel der Direktlinks und QR-Codes (core/link.js)

# Reihenfolge ist wichtig: base zuerst, shell zuletzt.
CORE_MODULES = ["base", "rng", "grammatik", "woerter", "schreibcheck", "speech", "storage", "profiles", "log", "engine", "feedback",
                "numpad", "inputs", "embed", "preset", "scorm", "learningview", "recorder", "teacher", "lvui", "qr", "link", "shell"]

SIZE_TARGET, SIZE_LIMIT = 700 * 1024, 1024 * 1024

IMSMANIFEST = """<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="{ident}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-{ident}">
    <organization identifier="ORG-{ident}">
      <title>{title}</title>
      <item identifier="ITEM-{ident}" identifierref="RES-{ident}" isvisible="true">
        <title>{title}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-{ident}" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
    </resource>
  </resources>
</manifest>
"""


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def svg_inline(path: Path) -> str:
    """SVG-Datei für das Einbetten vorbereiten (ohne XML-Kopf, einzeilig)."""
    s = re.sub(r"<\?xml.*?\?>", "", read(path)).strip()
    return re.sub(r">\s+<", "><", s)


def js_json(obj) -> str:
    """JSON, das gefahrlos in einem <script>-Block stehen kann."""
    return json.dumps(obj, ensure_ascii=False, indent=1).replace("</", "<\\/")


def check_manifest(app: str, m: dict) -> None:
    need = ["id", "file", "title", "klassen", "bereich", "components", "modes", "levels", "settings", "errorCodes", "competences"]
    missing = [k for k in need if k not in m]
    if missing:
        raise SystemExit(f"{app}/manifest.json: Felder fehlen: {', '.join(missing)}")
    mode_ids = {mo["id"] for mo in m["modes"]}
    for c in m["competences"]:
        for mo in c.get("modes", []):
            if mo not in mode_ids:
                raise SystemExit(f"{app}/manifest.json: Kompetenz {c['id']} nennt unbekannten Modus {mo}")


BILD_MAX, BILDER_MAX = 8 * 1024, 400 * 1024


def woerter_auswahl(manifest: dict, alle: dict) -> list[str]:
    """Manifest „woerter“: Liste von IDs oder {"kisten": [...], "max": n} (Reihenfolge der Wortliste)."""
    sel = manifest.get("woerter")
    if not sel:
        return []
    if isinstance(sel, list):
        fehlt = [w for w in sel if w not in alle]
        if fehlt:
            raise SystemExit(f"manifest.json: Wörter fehlen in daten/woerter.json: {', '.join(fehlt)}")
        return sel
    ids = [i for i, e in alle.items() if set(e.get("kisten", [])) & set(sel.get("kisten", []))]
    return ids[: sel["max"]] if sel.get("max") else ids


def woerter_und_bilder(app: str, manifest: dict) -> tuple[dict, dict]:
    """DaZ (T3.3): Einträge der Wortliste für diese App und nur freigegebene Bilder (WebP, je ≤ 8 KB, zusammen ≤ 400 KB).
    Nicht freigegebene oder fehlende Bilder: HINWEIS, das Wort bekommt bild: null. Ungültige Einträge brechen den Build ab."""
    wpath = ROOT / "daten" / "woerter.json"
    if not manifest.get("woerter"):
        return {}, {}
    alle = json.loads(read(wpath))
    ids = woerter_auswahl(manifest, alle)
    try:
        res = subprocess.run(["node", str(ROOT / "tools" / "woerter_pruefen.js"), str(wpath), ",".join(ids)],
                             capture_output=True, text=True, check=True)
        fehler = json.loads(res.stdout or "{}")
    except FileNotFoundError:
        fehler = {}
        print(f"HINWEIS {app}: node fehlt – Wortliste nicht geprüft")
    if fehler:
        raise SystemExit(f"{app}: Wortliste ungültig: " + "; ".join(f"{k}: {', '.join(v)}" for k, v in fehler.items()))
    woerter, symbole = {}, {}
    bild = bild_einbetter(app, symbole)
    for wid in ids:
        e = dict(alle[wid])
        e["bild"] = bild(e.get("bild"), e["wort"])
        woerter[wid] = e
    return woerter, symbole


def bild_einbetter(app: str, symbole: dict):
    """Liefert bild(bid, wort) → bid oder None: bettet ein freigegebenes Bild in symbole ein (je ≤ 8 KB, zusammen ≤ 400 KB)."""
    bm_path = ASSETS / "bildwort" / "manifest.json"
    bm = json.loads(read(bm_path)) if bm_path.exists() else {}

    def bild(bid, wort):
        if not bid or bid in symbole:
            return bid
        be = bm.get(bid)
        if not be or be.get("approved") is not True:
            print(f"HINWEIS {app}: Bild {bid} ({wort}) {'fehlt' if not be else 'ist nicht freigegeben'} – ohne Bild")
            return None
        raw = (ASSETS / "bildwort" / be["file"]).read_bytes()
        if len(raw) > BILD_MAX:
            raise SystemExit(f"{app}: Bild {bid} ist größer als 8 KB ({len(raw) // 1024} KB)")
        if sum(v["bytes"] for v in symbole.values()) + len(raw) > BILDER_MAX:
            raise SystemExit(f"{app}: Bilder zusammen über 400 KB")
        symbole[bid] = {"word": be.get("word", wort), "src": "data:image/webp;base64," + base64.b64encode(raw).decode(), "bytes": len(raw),
                        "changes": be.get("changes", []), "attribution": be.get("attribution", "symbole.urff.app")}
        return bid
    return bild


def anlaute(app: str, manifest: dict, symbole: dict):
    """DaZ (T4): Anlauttabelle für die Bildschirmtastatur, nur wenn das Manifest die Komponente keyboard nennt."""
    path = ROOT / "daten" / "anlaute.json"
    if "keyboard" not in manifest.get("components", []) or not path.exists():
        return None
    bild = bild_einbetter(app, symbole)
    return {laut: {"wort": e["wort"], "bild": bild(e.get("bild"), e["wort"])} for laut, e in json.loads(read(path)).items()}



def build_html(app: str, scorm: bool) -> tuple[dict, str]:
    adir = APPS / app
    manifest = json.loads(read(adir / "manifest.json"))
    check_manifest(app, manifest)
    texts = json.loads(read(CORE / "texts.json"))
    app_texts = json.loads(read(adir / "texts.json"))
    clash = sorted(k for k in app_texts if k in texts)
    if clash:
        print(f"WARNUNG {app}: App-Texte überschreiben gemeinsame Texte: {', '.join(clash)}")
    texts.update(app_texts)

    mascots = {p.stem: svg_inline(p) for p in sorted((ASSETS / "svg").glob("*.svg"))}
    icons = {p.stem: svg_inline(p) for p in sorted((ASSETS / "svg" / "icons").glob("*.svg"))}
    related = []
    rel_ids = list(dict.fromkeys(manifest.get("related", []) + [w for c in manifest["competences"] for w in c.get("weiter", [])]))   # DaZ: auch „Weiter üben in“
    for rid in rel_ids:                 # Q7: „Mehr dazu“ – Titel der Nachbar-Apps (Dateien im selben Ordner)
        rm = next((json.loads(read(f)) for f in sorted(APPS.glob("*/manifest.json")) if json.loads(read(f))["id"] == rid), None)
        if rm is None:
            if rid in manifest.get("related", []):
                raise SystemExit(f"{app}/manifest.json: related nennt unbekannte App {rid}")
            print(f"HINWEIS {app}: „Weiter üben in“ nennt {rid}, die App gibt es noch nicht")
            continue
        related.append({"id": rm["id"], "file": rm["file"], "title": rm["title"], "subtitle": rm.get("subtitle", "")})
    woerter, symbole = woerter_und_bilder(app, manifest)   # DaZ: Wortliste und freigegebene BildWort-Bilder
    tabelle = anlaute(app, manifest, symbole)
    data = {
        "manifest": manifest,
        "related": related,
        "symbole": symbole,
        "woerter": woerter,
        **({"anlaute": tabelle} if tabelle is not None else {}),
        "texts": texts,
        "assets": {"mascots": mascots, "icons": icons},
        "build": {"version": VERSION, "date": date.today().isoformat(), "scorm": scorm, "web": WEB},
    }

    def module(path: Path) -> str:
        return f"/* ===== {path.relative_to(ROOT)} ===== */\n{read(path).rstrip()}\n"

    core_js = "\n".join(module(CORE / f"{name}.js") for name in CORE_MODULES)
    for comp in manifest.get("components", []):          # nur die im Manifest gelisteten Komponenten
        cpath = CORE / "components" / f"{comp}.js"
        if not cpath.exists():
            raise SystemExit(f"{app}: Komponente {comp} fehlt ({cpath.relative_to(ROOT)})")
        core_js += "\n" + module(cpath)

    css = read(CORE / "core.css")
    for comp in manifest.get("components", []):          # Gestaltung der Komponenten (falls vorhanden)
        ccss = CORE / "components" / f"{comp}.css"
        if ccss.exists():
            css += f"\n/* ===== core/components/{comp}.css ===== */\n" + read(ccss)
    if (adir / "app.css").exists():
        css += f"\n/* ===== apps/{app}/app.css ===== */\n" + read(adir / "app.css")

    parts = {
        "__VERSION__": VERSION,
        "__TITLE__": manifest["title"],
        "__FONT400__": b64(ASSETS / "fonts" / "andika-400.woff2"),
        "__FONT700__": b64(ASSETS / "fonts" / "andika-700.woff2"),
        "__CSS__": css.rstrip(),
        "__DATA__": js_json(data),
        "__CORE_JS__": core_js.rstrip(),
        # optionale Datendatei der App (z. B. Sachsituationen) steht vor der App-Logik
        "__APP_JS__": ((module(adir / "data.js").rstrip() + "\n") if (adir / "data.js").exists() else "") + module(adir / "app.js").rstrip(),
    }
    html = read(CORE / "template.html")
    # In einem Durchgang ersetzen, damit Platzhalter-Namen im eingesetzten Code nicht erneut ersetzt werden.
    html = re.sub("|".join(map(re.escape, parts)), lambda mo: parts[mo.group(0)], html)
    if re.search(r"</script", core_js + parts["__APP_JS__"], re.I):
        raise SystemExit(f"{app}: '</script' im JavaScript gefunden – bitte umschreiben.")
    return manifest, html


def write_texts(app: str) -> Path:
    """Alle Kindertexte als Liste ausgeben, damit eine Lehrkraft sie gegenlesen kann (T13.6)."""
    out = DIST / "texte" / f"{app}_kindertexte.txt"
    out.parent.mkdir(parents=True, exist_ok=True)
    lines = [f"Kindertexte der App {app} – bitte gegenlesen (Rechtschreibung, kurze Sätze, Du-Form, Fachwörter wie in den Heften).",
             "Platzhalter in {Klammern} werden von der App ersetzt.", ""]
    for title, path in (("App-Texte (apps/%s/texts.json)" % app, APPS / app / "texts.json"), ("Gemeinsame Texte aller Apps (core/texts.json)", CORE / "texts.json")):
        lines += [title, "-" * len(title)]
        for key, val in json.loads(read(path)).items():
            spoken = None
            if isinstance(val, dict):                      # Q2: { text, spoken } – Vorlese-Fassung für Nichtleser
                val, spoken = val.get("text"), val.get("spoken")
            for v in (val if isinstance(val, list) else [val]):
                lines.append(f"[{key}]  {v}")
            for v in (spoken if isinstance(spoken, list) else [spoken] if spoken else []):
                lines.append(f"[{key} · vorgelesen]  {v}")
        lines.append("")
    manifest = json.loads(read(APPS / app / "manifest.json"))
    lines += ["Titel im Manifest", "-----------------", f"[title]  {manifest['title']}", f"[subtitle]  {manifest.get('subtitle', '')}"]
    lines += [f"[modus {m['id']}]  {m['title']}" for m in manifest["modes"]]
    lines += [f"[stufe {l['id']}]  {l['title']}" for l in manifest["levels"]]
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return out


def build(app: str, scorm: bool) -> bool:
    manifest, html = build_html(app, scorm=False)
    DIST.mkdir(exist_ok=True)
    out = DIST / manifest["file"]
    out.write_text(html, encoding="utf-8")
    size = out.stat().st_size
    note = "" if size <= SIZE_TARGET else ("  (über dem Ziel von 700 KB)" if size <= SIZE_LIMIT else "  FEHLER: über 1 MB")
    print(f"{out.relative_to(ROOT)}  {size / 1024:.0f} KB{note}")
    print(f"{write_texts(app).relative_to(ROOT)}")
    if scorm:
        _, shtml = build_html(app, scorm=True)
        zdir = DIST / "scorm"
        zdir.mkdir(exist_ok=True)
        zpath = zdir / (Path(manifest["file"]).stem + "_scorm.zip")
        ident = "GGS-LERNAPP-" + re.sub(r"[^A-Za-z0-9]", "", manifest["id"]).upper()
        title = manifest["title"].replace("&", "&amp;").replace("<", "&lt;")
        with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
            for name, content in (("imsmanifest.xml", IMSMANIFEST.format(ident=ident, title=title)), ("index.html", shtml)):
                info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))     # feste Zeit: reproduzierbarer Build
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, content)
        print(f"{zpath.relative_to(ROOT)}  {zpath.stat().st_size / 1024:.0f} KB")
    return size <= SIZE_LIMIT


AREAS = [("zahlen", "Zahlen und Operationen"), ("muster", "Muster und Strukturen"), ("groessen", "Größen und Messen"),
         ("raum", "Raum und Form"), ("daten", "Daten und Zufall")]


def zip_files(zpath: Path, files: list[Path]) -> None:
    """Sammel-ZIP mit fester Zeit (reproduzierbar). Bereits gepackte Dateien werden nur abgelegt."""
    zpath.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zpath, "w") as z:
        for f in files:
            info = zipfile.ZipInfo(f.name, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_STORED if f.suffix == ".zip" else zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, f.read_bytes())


# Lernapp-Regal (Z0): Bereiche der Kinderansicht. Zuordnung nach dem Kürzel, im Manifest überschreibbar ("regal": "geo").
KID_AREAS = [("zahl", "Zahlen"), ("rechnen", "Rechnen"), ("mal", "Mal und Geteilt"), ("geo", "Geometrie"), ("groessen", "Größen"), ("knobeln", "Knobeln")]
KID_AREA_BY_LETTER = {"a": "zahl", "b": "rechnen", "c": "mal", "d": "knobeln", "e": "groessen", "f": "geo", "g": "knobeln"}
LP_ALL = ["F", "S"]


def heft_labels(m: dict, all_hefte: dict) -> list[str]:
    """Alle Heftverweise eines Manifests als Heftnummer mit Titel (wie core/hefte.js, ohne Seitenangabe), F- und Fuchs-Hefte eingeschlossen."""
    out = []
    for c in m.get("competences", []):
        for kind, refs in c.get("hefte", {}).items():
            for r in refs:
                t = all_hefte.get(r.split()[0])
                if not t:
                    continue
                nr = f"Fuchs K{t['klasse']}-{t['heft']}" if t.get("reihe") == "Fuchs" else f"K{t['klasse']}-{t['heft']}" + ("F" if kind == "F" else "")
                lab = f"{nr} „{t['titel']}“"
                if lab not in out:
                    out.append(lab)
    return out


def link_data(m: dict) -> list[dict]:
    """Übungsformen mit Stufen und Lernwegen für den Link-Generator (nur gültige Parameter, wie engine.levels)."""
    levels = m.get("levels", [])
    if any(l.get("order") is not None for l in levels):
        levels = [x[2] for x in sorted(((l["order"] if l.get("order") is not None else i), i, l) for i, l in enumerate(levels))]
    out = []
    for mo in m["modes"]:
        ls = [l for l in levels if l["id"] in mo["levels"]] if "levels" in mo else levels
        out.append({"id": mo["id"], "title": mo["title"], "profiles": mo.get("profiles", LP_ALL), "free": bool(mo.get("free")),
                    "partner": bool(mo.get("partner")), "levels": [{"id": l["id"], "title": l["title"]} for l in ls]})
    return out


def build_index() -> Path:
    """Übersichtsseite dist/index.html: alle gebauten Apps mit Filter, Start und Downloads (HTML, SCORM).
    Vorschaubilder kommen aus dist/vorschau/ (node tests/vorschau.js); ohne Bild zeigt die Karte das Kürzel.
    Die Handbuchtexte (apps/<app>/handbuch.md, handbuch/grundlagen.md) stehen bei jeder Karte zum Aufklappen."""
    import handbuch
    area_id = {title: aid for aid, title in AREAS}
    all_hefte = {}                                          # DaZ: keine Heftverweise (Regal wird in Task 12 umgebaut)
    apps, htmls, zips = [], [], []
    for adir in sorted(p for p in APPS.iterdir() if (p / "manifest.json").exists()):
        m = json.loads(read(adir / "manifest.json"))
        out = DIST / m["file"]
        if m.get("index") is False:                           # Demo-Apps stehen nicht in der Übersicht
            continue
        kid = m.get("regal") or KID_AREA_BY_LETTER.get(m["id"][0])
        if kid not in dict(KID_AREAS):
            raise SystemExit(f"{adir.name}: unbekannter Regal-Bereich {kid!r}")
        if not out.exists():                                  # noch nicht gebaut: im Regal ausgegraut, keine Karte zum Herunterladen
            apps.append({"code": m["id"].upper(), "title": m["title"], "subtitle": m.get("subtitle", ""), "klassen": m["klassen"],
                         "area": area_id.get(m["leitidee"], "zahlen"), "kid": kid, "file": m["file"], "present": False,
                         "hefte": heft_labels(m, all_hefte), "lp": [], "modes": [], "link": []})
            continue
        if m["leitidee"] not in area_id:
            raise SystemExit(f"{adir.name}: unbekannte Leitidee {m['leitidee']!r} (Übersichtsseite)")
        stem = Path(m["file"]).stem
        scorm, shot = DIST / "scorm" / f"{stem}_scorm.zip", DIST / "vorschau" / f"{stem}.jpg"
        modes = []
        for mo in m["modes"]:
            note = [n for n, on in (("Partnerspiel", mo.get("partner")), ("frei", mo.get("free") and not mo.get("partner")),
                                    ("nur Fuchs", mo.get("profiles") == ["Fuchs"])) if on]
            modes.append({"title": mo["title"], "note": ", ".join(note)})
        apps.append({
            "code": m["id"].upper(), "title": m["title"], "subtitle": m.get("subtitle", ""), "klassen": m["klassen"],
            "area": area_id[m["leitidee"]], "kid": kid, "file": m["file"], "present": True, "size": out.stat().st_size,
            "hefte": heft_labels(m, all_hefte), "lp": [p for p in LP_ALL if any(p in mo.get("profiles", LP_ALL) for mo in m["modes"])],
            "link": link_data(m),
            **({"settings": {k: v for k, v in m.get("settings", {}).items() if k in m.get("settingsInfo", {})}, "settingsInfo": m["settingsInfo"],
                "requiredSettings": m.get("requiredSettings", [])} if m.get("settingsInfo") else {}),      # Einstellungen der App für den Link-Generator
            "scorm": f"scorm/{scorm.name}" if scorm.exists() else None, "scormSize": scorm.stat().st_size if scorm.exists() else 0,
            "shot": f"vorschau/{shot.name}" if shot.exists() else None,
            "partner": any(mo.get("partner") for mo in m["modes"]), "modes": modes,
            "hb": handbuch.for_index(adir, m),
        })
        htmls.append(out)
        if scorm.exists():
            zips.append(scorm)
    bulk = []
    for name, label, files in (("mathe_lernapps_html.zip", "Alle Apps als HTML-Dateien", htmls), ("mathe_lernapps_scorm.zip", "Alle SCORM-Pakete", zips)):
        if files:
            zip_files(DIST / "pakete" / name, files)
            bulk.append({"file": f"pakete/{name}", "label": label, "size": (DIST / "pakete" / name).stat().st_size})
    data = {"areas": [{"id": aid, "title": title} for aid, title in AREAS if any(a["area"] == aid for a in apps if a["present"])], "apps": apps, "bulk": bulk,
            "kidAreas": [{"id": aid, "title": title} for aid, title in KID_AREAS], "web": WEB, "handbuch": handbuch.index_extra()}
    parts = {
        "__VERSION__": VERSION,
        "__DATE__": date.today().strftime("%d.%m.%Y"),
        "__FONT400__": b64(ASSETS / "fonts" / "andika-400.woff2"),
        "__FONT700__": b64(ASSETS / "fonts" / "andika-700.woff2"),
        "__OWL__": svg_inline(ASSETS / "svg" / "eule-grau.svg").replace(' role="img" aria-label="Eule"', ""),
        "__DATA__": js_json(data),
        "__QR__": read(CORE / "qr.js"),
        "__GEAR__": svg_inline(ASSETS / "svg" / "icons" / "gear.svg"),
        "__SPEAKER__": svg_inline(ASSETS / "svg" / "icons" / "speaker.svg"),
        "__QRICON__": svg_inline(ASSETS / "svg" / "icons" / "qr.svg"),
    }
    html = re.sub("|".join(map(re.escape, parts)), lambda mo: parts[mo.group(0)], read(CORE / "index_template.html"))
    out = DIST / "index.html"
    out.write_text(html, encoding="utf-8")
    missing = sum(1 for a in apps if a["present"] and not a["shot"])
    absent = [a["code"] for a in apps if not a["present"]]
    print(f"{out.relative_to(ROOT)}  {out.stat().st_size / 1024:.0f} KB  ({len(apps) - len(absent)} Apps" + (f", ausgegraut: {', '.join(absent)}" if absent else "") + (f", {missing} ohne Vorschaubild – node tests/vorschau.js" if missing else "") + ")")
    return out


def build_baukasten() -> Path:
    """Kursbaukasten dist/baukasten.html (nur für Lehrkräfte): Übungen einer App mit fester Vorgabe als HTML, SCORM-Paket oder Link.
    Die Seite holt die fertige App-Datei per fetch von derselben Adresse und setzt die Vorgabe ein (core/baukasten/lib.js)."""
    all_hefte = {}                                          # DaZ: keine Heftverweise (Regal wird in Task 12 umgebaut)
    apps = []
    for adir in sorted(p for p in APPS.iterdir() if (p / "manifest.json").exists()):
        m = json.loads(read(adir / "manifest.json"))
        if m.get("index") is False or not (DIST / m["file"]).exists():
            continue
        modes = link_data(m)
        for mo, src in zip(modes, m["modes"]):
            if src.get("unlock"):
                mo["unlock"] = src["unlock"]
        apps.append({"id": m["id"], "code": m["id"].upper(), "file": m["file"], "title": m["title"], "subtitle": m.get("subtitle", ""),
                     "klassen": m["klassen"], "hefte": heft_labels(m, all_hefte), "modes": modes, "settings": m.get("settings", {}),
                     "settingsInfo": m.get("settingsInfo", {}), "requiredSettings": m.get("requiredSettings", [])})
    bdir = CORE / "baukasten"
    parts = {
        "__VERSION__": VERSION,
        "__FONT400__": b64(ASSETS / "fonts" / "andika-400.woff2"),
        "__FONT700__": b64(ASSETS / "fonts" / "andika-700.woff2"),
        "__OWL__": svg_inline(ASSETS / "svg" / "eule-grau.svg").replace(' role="img" aria-label="Eule"', ""),
        "__CSS__": read(bdir / "baukasten.css").rstrip(),
        "__DATA__": js_json({"apps": apps, "web": WEB}),
        "__LIB__": read(bdir / "lib.js").rstrip(),
        "__UI__": read(bdir / "ui.js").rstrip(),
    }
    if re.search(r"</script", parts["__LIB__"] + parts["__UI__"], re.I):
        raise SystemExit("core/baukasten: '</script' im JavaScript gefunden – als '<\\/script' schreiben.")
    html = re.sub("|".join(map(re.escape, parts)), lambda mo: parts[mo.group(0)], read(bdir / "template.html"))
    out = DIST / "baukasten.html"
    out.write_text(html, encoding="utf-8")
    print(f"{out.relative_to(ROOT)}  {out.stat().st_size / 1024:.0f} KB  (Kursbaukasten, {len(apps)} Apps)")
    return out


def main(argv: list[str]) -> int:
    flags = {a for a in argv if a.startswith("--")}
    names = [a for a in argv if not a.startswith("--")]
    unknown = flags - {"--scorm", "--all", "--index", "--handbuch"}
    if unknown:
        raise SystemExit(f"Unbekannte Option: {', '.join(sorted(unknown))}\n{__doc__}")
    if "--all" in flags:
        names = sorted(p.name for p in APPS.iterdir() if (p / "manifest.json").exists())
    if not names and not flags & {"--index", "--handbuch"}:
        raise SystemExit(__doc__)
    ok = True
    for app in names:
        if not (APPS / app / "manifest.json").exists():
            raise SystemExit(f"App nicht gefunden: apps/{app}/manifest.json")
        ok = build(app, "--scorm" in flags) and ok
    if "--handbuch" in flags:
        import handbuch
        handbuch.build_handbook()
    if flags & {"--all", "--index", "--handbuch"}:
        build_index()
        build_baukasten()
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
