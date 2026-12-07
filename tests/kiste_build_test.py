#!/usr/bin/env python3
# DaZ: neu – Build der Themenkisten aus gemeinsamer Logik und Inhaltsdatei (DAZ-LERNAPPS.md T2, B1): python3 tests/kiste_build_test.py
# Baut eine Test-Kiste in einer Kopie des Projekts (temporärer Ordner, ohne Netz).
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def webp(path: Path, color: str) -> None:
    subprocess.run(["convert", "-size", "64x64", f"xc:{color}", "-quality", "60", str(path)], check=True)


def nomen(wort, genus, plural, kiste, niveau=1, bild=None):
    return {"wort": wort, "wortart": "nomen", "genus": genus, "plural": plural, "plMuster": "x", "silben": [wort], "plSilben": [plural],
            "kisten": [kiste], "niveau": niveau, "haeufigkeit": 1, "bild": bild}


class KisteBuild(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="daz_kiste_"))
        for name in ("build.py", "handbuch.py", "core", "tools", "assets/fonts", "assets/svg"):
            src = ROOT / name
            (shutil.copytree if src.is_dir() else shutil.copy)(src, self.tmp / name)
        bw = self.tmp / "assets" / "bildwort"
        bw.mkdir(parents=True)
        man = {}
        for i, (bid, col) in enumerate((("stift", "#f00"), ("heft", "#00f"), ("buch", "#0f0"), ("hund", "#ff0"))):
            webp(bw / f"{bid}.webp", col)
            man[bid] = {"id": bid, "word": bid, "file": f"{bid}.webp", "approved": True, "attribution": "symbole.urff.app", "changes": []}
        (bw / "manifest.json").write_text(json.dumps(man), encoding="utf-8")
        (self.tmp / "daten" / "kisten").mkdir(parents=True)
        woerter = {"stift": nomen("Stift", "m", "Stifte", "kx", bild="stift"), "heft": nomen("Heft", "n", "Hefte", "kx", bild="heft"),
                   "buch": nomen("Buch", "n", "Bücher", "kx", 2, bild="buch"), "hund": nomen("Hund", "m", "Hunde", "k10", bild="hund"),
                   "katze": nomen("Katze", "f", "Katzen", "k10")}
        (self.tmp / "daten" / "woerter.json").write_text(json.dumps(woerter, ensure_ascii=False), encoding="utf-8")
        self.inhalt = {"id": "kx", "pakete": {"N1": [["stift"], ["heft"]], "N2": [["stift"], ["buch"], ["heft"]]},
                       "texte": {"N1": [{"id": "t1", "titel": "Der Hund", "saetze": ["Das ist ein Hund."], "fragen": [], "neu": {"Hund": "hund"}}], "N2": []}}
        self.write_inhalt()
        logik = self.tmp / "apps" / "_kiste"
        logik.mkdir(parents=True)
        (logik / "manifest.base.json").write_text(json.dumps({
            "klassen": [1, 2, 3, 4], "bereich": "Sprechen und Zuhören", "components": [], "lernzyklus": True,
            "modes": [{"id": "hoeren", "title": "Hör genau", "phase": 2, "unlock": "hoerenN1"}], "settings": {"silben": "boegen", "hoerenN1": False},
            "settingsInfo": {"hoerenN1": {"label": "Hör genau auch in N1"}}, "errorCodes": {},
            "competences": [{"id": "wortschatz", "title": "Wortschatz", "modes": ["hoeren"]}]}), encoding="utf-8")
        (logik / "texts.json").write_text('{"p.hoeren": "Hör zu. Tipp auf das Bild."}', encoding="utf-8")
        (logik / "app.js").write_text("LA.app = { modes: {} };\n", encoding="utf-8")
        shutil.copy(ROOT / "apps" / "_kiste" / "data.js", logik / "data.js")      # Auflösen der Inhaltsdatei (auch für tools/kiste_pruefen.js)
        (logik / "app.css").write_text(".kiste-test { color: red; }\n", encoding="utf-8")
        kx = self.tmp / "apps" / "kx_test"
        kx.mkdir()
        (kx / "manifest.json").write_text(json.dumps({"id": "kx", "file": "kx_test.html", "title": "Testkiste", "logik": "_kiste",
                                                      "inhalt": "kisten/kx.json", "regal": "themen", "index": True}), encoding="utf-8")

    def write_inhalt(self):
        (self.tmp / "daten" / "kisten" / "kx.json").write_text(json.dumps(self.inhalt, ensure_ascii=False), encoding="utf-8")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def build(self, *args):
        return subprocess.run(["python3", "build.py", *args], cwd=self.tmp, capture_output=True, text=True)

    def data(self, file="kx_test.html"):
        html = (self.tmp / "dist" / file).read_text(encoding="utf-8")
        start = html.index("LA_DATA = ") + len("LA_DATA = ")
        return json.JSONDecoder().raw_decode(html[start:])[0], html

    def test_basis_und_inhalt(self):
        r = self.build("kx_test")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        d, html = self.data()
        self.assertEqual([m["id"] for m in d["manifest"]["modes"]], ["hoeren"])
        self.assertEqual(d["manifest"]["id"], "kx")
        self.assertEqual(d["manifest"]["bereich"], "Sprechen und Zuhören")
        self.assertEqual(d["kiste"]["id"], "kx")
        self.assertEqual(d["texts"]["p.hoeren"], "Hör zu. Tipp auf das Bild.")
        self.assertIn(".kiste-test", html)

    def test_stufen_aus_paketen(self):
        self.assertEqual(self.build("kx_test").returncode, 0)
        lv = self.data()[0]["manifest"]["levels"]
        self.assertEqual([(l["id"], l["title"], l.get("profiles")) for l in lv],
                         [(1, "Wörter 1", ["F", "S"]), (2, "Wörter 2", ["F", "S"]), (3, "Wörter 3", ["S"]), (4, "Alle Wörter", ["F", "S"])])

    def test_woerter_der_kiste_und_des_inhalts(self):
        self.assertEqual(self.build("kx_test").returncode, 0)
        d = self.data()[0]
        self.assertEqual(sorted(d["woerter"]), ["buch", "heft", "hund", "stift"])     # hund nur aus dem Lesetext, katze nicht
        self.assertEqual(sorted(d["symbole"]), ["buch", "heft", "hund", "stift"])

    def test_inhalt_ungueltig(self):
        self.inhalt["pakete"]["N1"] = [["stift"]]
        self.write_inhalt()
        r = self.build("kx_test")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("Inhalt ungültig", r.stdout + r.stderr)
        self.assertIn("heft fehlt in den Paketen", r.stdout + r.stderr)

    def test_inhalt_fehlt(self):
        (self.tmp / "daten" / "kisten" / "kx.json").unlink()
        r = self.build("kx_test")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("Inhalt fehlt: kisten/kx.json", r.stdout + r.stderr)

    def test_text_und_vorleseliste(self):
        self.inhalt["vorlagen"] = [{"id": "das_ist", "teile": [{"rolle": "subj", "text": "das"}, {"rolle": "verb", "text": "ist"},
                                   {"rolle": "obj", "slot": "n", "kasus": "nom", "art": "unbest"}], "slots": {"n": {"wortart": "nomen", "kiste": True}}}]
        self.write_inhalt()
        r = self.build("kx_test")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        tl = (self.tmp / "dist" / "texte" / "kx_textliste.txt").read_text(encoding="utf-8")
        for satz in ("Das ist ein Stift.", "Das ist ein Heft.", "Das ist ein Buch.", "Das ist ein Hund."):      # alle Belegungen, Lesetext vollständig
            self.assertIn(satz, tl)
        vl = (self.tmp / "dist" / "texte" / "kx_vorlesen.txt").read_text(encoding="utf-8")
        self.assertIn("das Buch · die Bücher", vl)
        self.assertIn("der Hund", vl)                                                                       # Wort-Hilfe des Lesetexts
        self.assertIn("Das ist ein Stift.", vl)

    def test_kiste_aendert_einzelne_voreinstellungen(self):      # DaZ K19: religiöse Feste standardmäßig aus, Rest der Basis bleibt
        km = json.loads((self.tmp / "apps" / "kx_test" / "manifest.json").read_text(encoding="utf-8"))
        km["settings"] = {"gruppenAus": ["religion"]}
        (self.tmp / "apps" / "kx_test" / "manifest.json").write_text(json.dumps(km), encoding="utf-8")
        r = self.build("kx_test")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        s = self.data()[0]["manifest"]["settings"]
        self.assertEqual(s["gruppenAus"], ["religion"])
        self.assertEqual(s["silben"], "boegen")
        self.assertIn("hoerenN1", s)

    def test_ohne_und_zusatz_modes(self):
        km = json.loads((self.tmp / "apps" / "kx_test" / "manifest.json").read_text(encoding="utf-8"))
        km["ohneModes"] = ["hoeren"]
        km["zusatzModes"] = [{"id": "blatt", "title": "Mini-Aufgaben", "phase": 4}]
        (self.tmp / "apps" / "kx_test" / "manifest.json").write_text(json.dumps(km), encoding="utf-8")
        r = self.build("kx_test")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        m = self.data()[0]["manifest"]
        self.assertEqual([x["id"] for x in m["modes"]], ["blatt"])
        self.assertEqual(m["competences"][0]["modes"], [])
        self.assertNotIn("hoerenN1", m["settings"])                 # Freischalt-Einstellung der entfernten Übung fällt weg
        self.assertNotIn("hoerenN1", m.get("settingsInfo", {}))
        self.assertIn("silben", m["settings"])
        self.assertNotIn("ohneModes", m)
        self.assertNotIn("zusatzModes", m)

    def test_all_mit_kisten(self):
        r = self.build("--all")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertTrue((self.tmp / "dist" / "kx_test.html").exists())
        self.assertIn("Testkiste", (self.tmp / "dist" / "index.html").read_text(encoding="utf-8"))
        self.assertFalse((self.tmp / "dist" / "_kiste.html").exists())


if __name__ == "__main__":
    unittest.main()
