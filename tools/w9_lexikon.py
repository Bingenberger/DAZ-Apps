#!/usr/bin/env python3
"""DaZ: neu – erzeugt den Wortschatz-Block der Schreib-Werkstatt W9 (apps/w9_schreiben/data.js) aus daten/woerter.json.

Der Block steht zwischen /* LEXIKON-BEGINN */ und /* LEXIKON-ENDE */ und enthält alle Wortformen (Grundform, Mehrzahl, Präsens,
Partizip, Komparativ, Adjektivendungen) und häufige Funktionswörter. W9 markiert damit in freien Texten Wörter, die einem
Wortschatz-Wort ähneln, als Frage „Meinst du …?“ (nie als Fehler).

  python3 tools/w9_lexikon.py          # Block in data.js schreiben
  python3 tools/w9_lexikon.py --check  # Exit 1, wenn der Block veraltet ist
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "apps" / "w9_schreiben" / "data.js"
BEGIN, END = "/* LEXIKON-BEGINN */", "/* LEXIKON-ENDE */"

FUNKTION = """der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner mein meine meinen meinem meiner
dein deine deinen sein seine seinen ihr ihre ihren unser unsere euer eure ich du er sie es wir ihr mich dich mir dir uns euch ihn ihm ihnen man
bin bist ist sind seid war waren hat habe hast haben hatte kann kannst können will willst wollen mag magst mögen muss musst müssen darf
und oder aber denn dann danach zuerst später am ende im in ins an auf aus bei mit nach von vor zu zum zur über unter neben hinter zwischen durch für ohne um
nicht auch sehr gern gerne heute morgen gestern jetzt immer oft nie da hier dort was wer wie wo wann warum ja nein noch schon nur viel viele alle alles
toll schön lecker lieb liebe lieber lustig super gut prima klein groß neu alt so mehr etwas nichts
hallo tschüss danke bitte ab mit los raus rein herum zusammen ganz wieder Ende Mama Papa Oma Opa Lieblingstier Lieblingsfarbe Schultasche Winter Sommer
beide beiden Hause Kino Garten Wetter Zoo Park Wald Stadt Dorf Ferien Freundin Freunde Brötchen Fußball Schwimmbad Bauernhof sonnig windig
liebsten meisten raus draußen eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf rennen renne rennst rennt wohne wohnst wohnt fahre fährst fährt""".split()


def formen(e: dict) -> list[str]:
    out = [e.get("wort")]
    out.append(e.get("plural"))
    out += e.get("praesens") or []
    out.append(e.get("partizip"))
    out += [x for x in (e.get("imperativ") or []) if isinstance(x, str)] if isinstance(e.get("imperativ"), list) else []
    if e.get("wortart") == "adjektiv":
        for basis in [e.get("wort"), e.get("komparativ")]:
            if basis:
                out += [basis] + [basis + end for end in ("e", "en", "er", "es", "em")]
    if e.get("wortart") == "nomen" and e.get("plural") and not e["plural"].endswith(("n", "s")):
        out.append(e["plural"] + "n")                          # Dativ Mehrzahl: mit den Hunden
    return out


def lexikon() -> list[str]:
    w = json.loads((ROOT / "daten" / "woerter.json").read_text(encoding="utf-8"))
    alle = set(FUNKTION)
    for e in w.values():
        for f in formen(e):
            if isinstance(f, str):
                for teil in f.split():
                    if re.fullmatch(r"[A-Za-zÄÖÜäöüß]+", teil):
                        alle.add(teil)
    return sorted(alle)


def block() -> str:
    return BEGIN + "\n  const LEXIKON = '" + " ".join(lexikon()) + "';\n  " + END


def main() -> int:
    src = DATA.read_text(encoding="utf-8")
    m = re.search(re.escape(BEGIN) + r".*?" + re.escape(END), src, re.S)
    if not m:
        print("data.js: Marken LEXIKON-BEGINN/-ENDE fehlen", file=sys.stderr)
        return 1
    neu = src[:m.start()] + block() + src[m.end():]
    if "--check" in sys.argv:
        if neu != src:
            print("data.js: Lexikon veraltet – python3 tools/w9_lexikon.py", file=sys.stderr)
            return 1
        print("Lexikon aktuell (" + str(len(lexikon())) + " Formen)")
        return 0
    DATA.write_text(neu, encoding="utf-8")
    print("Lexikon geschrieben (" + str(len(lexikon())) + " Formen)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
