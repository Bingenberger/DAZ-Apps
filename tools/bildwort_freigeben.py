#!/usr/bin/env python3
"""DaZ: Freigabe der BildWort-Bilder nach Prüfung des Kontaktbogens (DAZ-LERNAPPS.md T3.3).

    python3 tools/bildwort_freigeben.py --alle [--ausser id,id] --datum 2026-12-10
    python3 tools/bildwort_freigeben.py --ablehnen id,id --datum 2026-12-10

--alle setzt alle noch nicht abgelehnten Bilder (außer --ausser) auf approved: true mit "freigabe": "<datum> (Kontaktbogen)".
--ablehnen setzt approved: false und "abgelehnt": "<datum>". Danach den Kontaktbogen neu schreiben: tools/bildwort_holen.py --bogen
"""
import json
import sys
from pathlib import Path

MPATH = Path(__file__).resolve().parent.parent / "assets" / "bildwort" / "manifest.json"


def arg(argv: list[str], name: str) -> list[str]:
    return argv[argv.index(name) + 1].split(",") if name in argv and argv.index(name) + 1 < len(argv) else []


def main(argv: list[str]) -> int:
    datum = (arg(argv, "--datum") or [None])[0]
    if not datum:
        print("Bitte --datum JJJJ-MM-TT angeben.")
        return 2
    m = json.loads(MPATH.read_text(encoding="utf-8"))
    ablehnen, ausser = set(arg(argv, "--ablehnen")), set(arg(argv, "--ausser"))
    unbekannt = sorted((ablehnen | ausser) - set(m))
    if unbekannt:
        print("Unbekannte Bild-IDs: " + ", ".join(unbekannt))
        return 2
    for bid in ablehnen:
        m[bid]["approved"] = False
        m[bid]["abgelehnt"] = datum
        m[bid].pop("freigabe", None)
    n = 0
    if "--alle" in argv:
        for bid, e in m.items():
            if bid in ausser or bid in ablehnen or e.get("abgelehnt") or e.get("approved"):
                continue
            e["approved"] = True
            e["freigabe"] = f"{datum} (Kontaktbogen)"
            n += 1
    MPATH.write_text(json.dumps(m, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"freigegeben: {n}, abgelehnt: {len(ablehnen)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
