#!/usr/bin/env python3
# DaZ: neu – Einbettung der BildWort-Bilder im Build (DAZ-LERNAPPS.md T1, T3.3): python3 tests/bildwort_test.py
# Baut eine Test-App in einer Kopie des Projekts (temporärer Ordner, ohne Netz).
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def webp(path: Path, color: str) -> None:
    subprocess.run(["convert", "-size", "64x64", f"xc:{color}", "-quality", "60", str(path)], check=True)


class BildWortBuild(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="daz_bw_"))
        for name in ("build.py", "core", "tools", "assets/fonts", "assets/svg"):
            src = ROOT / name
            (shutil.copytree if src.is_dir() else shutil.copy)(src, self.tmp / name)
        (self.tmp / "daten").mkdir()
        bw = self.tmp / "assets" / "bildwort"
        bw.mkdir(parents=True)
        webp(bw / "stift.webp", "#ff0000")
        webp(bw / "heft.webp", "#0000ff")
        self.manifest = {
            "stift": {"id": "stift", "word": "Stift", "file": "stift.webp", "approved": True, "attribution": "symbole.urff.app", "changes": []},
            "heft": {"id": "heft", "word": "Heft", "file": "heft.webp", "approved": False, "attribution": "symbole.urff.app", "changes": []},
        }
        self.woerter = {
            "stift": {"wort": "Stift", "wortart": "nomen", "genus": "m", "plural": "Stifte", "plMuster": "e", "silben": ["Stift"], "plSilben": ["Stif", "te"],
                      "kisten": ["k2"], "niveau": 1, "haeufigkeit": 1, "bild": "stift"},
            "heft": {"wort": "Heft", "wortart": "nomen", "genus": "n", "plural": "Hefte", "plMuster": "e", "silben": ["Heft"], "plSilben": ["Hef", "te"],
                     "kisten": ["k2"], "niveau": 1, "haeufigkeit": 1, "bild": "heft"},
            "buch": {"wort": "Buch", "wortart": "nomen", "genus": "n", "plural": "Bücher", "plMuster": "¨er", "silben": ["Buch"], "plSilben": ["Bü", "cher"],
                     "kisten": ["k3"], "niveau": 1, "haeufigkeit": 1, "bild": "buch"},
        }
        app = self.tmp / "apps" / "t0_test"
        app.mkdir(parents=True)
        (app / "manifest.json").write_text(json.dumps({
            "id": "t0", "file": "t0_test.html", "title": "Test", "klassen": [1], "bereich": "Test", "components": [],
            "modes": [{"id": "m", "title": "M", "phase": 2}], "levels": [{"id": 1, "title": "S1"}], "settings": {}, "errorCodes": {},
            "competences": [{"id": "c", "title": "C", "modes": ["m"]}], "woerter": {"kisten": ["k2"]}}), encoding="utf-8")
        (app / "texts.json").write_text("{}", encoding="utf-8")
        (app / "app.js").write_text("LA.app = { modes: {} };\n", encoding="utf-8")
        self.write()

    def write(self):
        (self.tmp / "assets" / "bildwort" / "manifest.json").write_text(json.dumps(self.manifest), encoding="utf-8")
        (self.tmp / "daten" / "woerter.json").write_text(json.dumps(self.woerter, ensure_ascii=False), encoding="utf-8")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def build(self):
        return subprocess.run(["python3", "build.py", "t0_test"], cwd=self.tmp, capture_output=True, text=True)

    def data(self):
        html = (self.tmp / "dist" / "t0_test.html").read_text(encoding="utf-8")
        m = re.search(r"var LA_DATA = (\{.*?\n\});", html, re.S)
        self.assertIsNotNone(m, "LA_DATA nicht gefunden")
        return html, json.loads(m.group(1).replace("<\\/", "</"))

    def test_nur_freigegebene_bilder(self):
        r = self.build()
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        html, d = self.data()
        self.assertEqual(html.count("data:image/webp;base64"), 1)
        self.assertEqual(sorted(d["woerter"]), ["heft", "stift"])           # nur Kiste k2
        self.assertEqual(d["woerter"]["stift"]["bild"], "stift")
        self.assertIsNone(d["woerter"]["heft"]["bild"])                     # nicht freigegeben → ohne Bild
        self.assertIn("stift", d["symbole"])
        self.assertIn("HINWEIS", r.stdout)

    def test_bild_zu_gross(self):
        (self.tmp / "assets" / "bildwort" / "stift.webp").write_bytes(os.urandom(9 * 1024))
        r = self.build()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("8 KB", r.stdout + r.stderr)

    def test_wortliste_ungueltig_bricht_ab(self):
        self.woerter["stift"]["silben"] = ["Sti"]
        self.write()
        r = self.build()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("silben", r.stdout + r.stderr)


    def test_anlaute_mit_keyboard(self):
        webp(self.tmp / "assets" / "bildwort" / "apfel.webp", "#00ff00")
        self.manifest["apfel"] = {"id": "apfel", "word": "Apfel", "file": "apfel.webp", "approved": True, "attribution": "symbole.urff.app", "changes": []}
        self.write()
        (self.tmp / "daten" / "anlaute.json").write_text(json.dumps({"A": {"wort": "Apfel", "bild": "apfel"}, "H": {"wort": "Heft", "bild": "heft"}}), encoding="utf-8")
        mpath = self.tmp / "apps" / "t0_test" / "manifest.json"
        m = json.loads(mpath.read_text(encoding="utf-8"))
        r = self.build()
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertNotIn("anlaute", self.data()[1])                      # ohne keyboard keine Anlauttabelle
        m["components"] = ["keyboard"]
        mpath.write_text(json.dumps(m), encoding="utf-8")
        r = self.build()
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        d = self.data()[1]
        self.assertEqual(d["anlaute"]["A"], {"wort": "Apfel", "bild": "apfel"})
        self.assertIn("apfel", d["symbole"])
        self.assertIsNone(d["anlaute"]["H"]["bild"])                     # heft ist nicht freigegeben


class BildLeer(unittest.TestCase):
    def test_leeres_bild_wird_erkannt(self):
        import importlib.util, sys
        spec = importlib.util.spec_from_file_location("bildwort_holen", ROOT / "tools" / "bildwort_holen.py")
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        with tempfile.TemporaryDirectory() as td:
            leer, voll = Path(td) / "leer.webp", Path(td) / "voll.webp"
            subprocess.run(["convert", "-size", "128x128", "xc:none", str(leer)], check=True)
            webp(voll, "#ff0000")
            self.assertTrue(mod.leer(leer))
            self.assertFalse(mod.leer(voll))


if __name__ == "__main__":
    unittest.main()
