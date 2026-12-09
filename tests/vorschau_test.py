#!/usr/bin/env python3
# DaZ: neu (Auftrag 33) – Vorschaugrafiken der Themenkisten: python3 tests/vorschau_test.py
# Jede Kiste hat assets/vorschau/<stem>.jpg (512×384 JPEG, < 80 KB, aus freigegebenen BildWort-Bildern);
# build.py --index kopiert die Bilder nach dist/vorschau/ und trägt sie in die Übersicht ein (Projektkopie, ohne Netz).
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))


def kisten():
    out = []
    for m in sorted((ROOT / "apps").glob("k*/manifest.json")):
        out.append(json.loads(m.read_text(encoding="utf-8")))
    return out


class Vorschau(unittest.TestCase):
    def test_jede_kiste_hat_ein_bild(self):
        ks = kisten()
        self.assertGreaterEqual(len(ks), 20)
        for m in ks:
            f = ROOT / "assets" / "vorschau" / (Path(m["file"]).stem + ".jpg")
            self.assertTrue(f.exists(), f"{m['id']}: {f.name} fehlt")
            with Image.open(f) as im:
                self.assertEqual(im.format, "JPEG", f.name)
                self.assertEqual(im.size, (512, 384), f.name)
            self.assertLess(f.stat().st_size, 80 * 1024, f.name)

    def test_auswahl_nur_mit_vorhandenen_bildern(self):
        import vorschau_kisten as vk
        for k in vk.kisten():
            ws = vk.woerter(k)
            self.assertEqual(len(ws), 6, k["id"])
            for w in ws:
                self.assertTrue((ROOT / "assets" / "bildwort" / f"{w}.webp").exists(), f"{k['id']}: {w}")

    def test_build_kopiert_in_die_uebersicht(self):
        tmp = Path(tempfile.mkdtemp(prefix="daz_vorschau_"))
        try:
            for name in ("build.py", "handbuch.py", "core", "tools", "daten", "assets", "apps"):
                src = ROOT / name
                (shutil.copytree if src.is_dir() else shutil.copy)(src, tmp / name)
            subprocess.run([sys.executable, "build.py", "k2_schulsachen"], cwd=tmp, check=True, capture_output=True)
            subprocess.run([sys.executable, "build.py", "--index"], cwd=tmp, check=True, capture_output=True)
            html = (tmp / "dist" / "index.html").read_text(encoding="utf-8").replace('"shot":"', '"shot": "')
            self.assertIn('"shot": "vorschau/k2_schulsachen.jpg"', html)
            self.assertTrue((tmp / "dist" / "vorschau" / "k2_schulsachen.jpg").exists())
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    r = unittest.main(exit=False, verbosity=0).result
    print(f"{r.testsRun} Tests, {len(r.failures) + len(r.errors)} Fehler (Vorschau)")
    sys.exit(1 if r.failures or r.errors else 0)
