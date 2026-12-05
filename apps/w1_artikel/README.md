# W1 Artikel-Werkstatt (DAZ-LERNAPPS.md B3 W1)

`dist/w1_artikel.html` – Genus und Artikel üben: der/die/das als Teil des Wortes (Garagen in Artikelfarben **mit Symbol**),
Mehrzahl-*die*, *ein/eine*, *kein/keine*, Komposita und in N2 die verlässlichen Genus-Regeln.

## Dateien

| Datei | Inhalt |
|---|---|
| `manifest.json` | 80 Wörter mit Bild aus K0–K7 und 11 Teilwörter ohne Bild (für Komposita), 7 Stufen, 7 Übungen, Einstellungen, Fehlercodes |
| `app.js` | Wortvorrat mit Kisten-Filter, Leitner-Auswahl, Formen `garagen`, `memory` (frei), `luecke`, `paare`, `kein`, `komposita`, `regel`; `LA.app.W1` für Tests |
| `texts.json`, `app.css` | Texte und Gestaltung |
| `tasks.test.js` | Generator- und Prüffunktionstests (`node apps/w1_artikel/tasks.test.js`) |

Komposita stehen in `daten/woerter.json` mit `teile: [erstes, letztes]`; `tools/woerter_pruefen.js` prüft, dass der Artikel vom letzten Wort kommt.

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | der, die (zwei Garagen) | Garagen-Spiel 🔇, Artikel-Memory 👥🔇, Welcher Artikel fehlt? | ✓ | ✓ |
| 2 | der, die, das | wie Stufe 1 | ✓ | ✓ |
| 3 | + Mehrzahl *die* (gelbe Garage ◆) | wie Stufe 1 | ✓ | ✓ |
| 4 | ein, eine | Garagen-Spiel, Lückensatz, Ein, eine – der, die, das | | ✓ |
| 5 | kein, keine (Bild durchgestrichen) | Garagen-Spiel, Lückensatz, Kein, keine | | ✓ |
| 6 | Wörter zusammensetzen (*das Haus + die Aufgabe = die Hausaufgabe*) | Wörter zusammensetzen | | ✓ |
| 7 | Regel-Detektiv (Profi): -chen → das, -ung → die, Personen mit -in → die, -e → meist die; Ausnahmen | Regel-Detektiv | | ✓ |

**Hilfen:** 1. Hilfe – Wort mit Artikel wird vorgelesen, die richtige Garage blinkt sanft (Komposita: letztes Wort markiert, Regeln: Endung markiert).
2. Hilfe – Karte fährt in die richtige Garage, „Das heißt: der Stift.“

**Fehlercodes:** `ART_GENUS` (mit Richtung gewählt>richtig), `ART_PL`, `ART_UNBEST` (mit Richtung), `KOMP_ERSTES`. `ART_FEHLT` steht im Manifest, wird von keiner Form erzeugt (keine bietet „ohne Artikel“ an).

**Einstellungen** (Lehrkraftbereich → Einstellungen dieser App): Nur Wörter aus Kiste (K0–K7; füllt die Kiste keine Runde oder fehlt ein Artikel der Stufe, kommen alle Wörter),
Artikelfarben, Artikel-Symbole, Silben. Der Regel-Detektiv nutzt immer alle Wörter.

**Wörter ohne Einzahl/Mehrzahl:** *die Eltern* nur in Stufe 3; Wörter nur in der Einzahl (*Wasser, Milch, Kleidung, Deutsch*) nie mit ein/eine oder kein/keine.

## Abnahme (2026-12-05)

B3 W1:
- [x] Garagen per Tastatur bedienbar (Tab, Enter, Pfeiltasten – E2E „Garagen per Tastatur“)
- [x] Farbe nie einzige Information: jede Garage hat Artikelwort und Symbol; ohne Farben bleiben beide, ohne Symbole bleibt das Wort (E2E)
- [x] Komposita-Daten aus der Wortliste korrekt (`tests/woerter.test.js`: Teile bekannt, Artikel vom letzten Wort, Wort endet auf das letzte Wort)

T12:
- [x] Jedes Nomen erscheint mit Artikel (Lob, Hilfe 2, Memory nach dem Paar); im Garagen-Spiel wird nur das Wort ohne Artikel vorgelesen (sonst wäre die Lösung verraten)
- [x] Beide Niveaus spielbar, N1 mit automatischem Vorlesen, gelösten Beispielen, ohne Zeitspiele
- [x] Nichtleser-Modus: Garagen-Spiel und Memory ohne Lesen lösbar, auch ohne Gerätestimme (Wort steht dann mit Bild bzw. mit Artikel auf der Karte); Lückensatz ausgeblendet
- [x] Erzeugte Sätze grammatisch geprüft (Generatortests) – **Gegenlesen der Lückensätze durch eine Lehrkraft steht aus**
- [x] Nur freigegebene BildWort-Bilder, Namensnennung auf der Info-Seite (E2E)
- [x] Ziehen überall auch durch Antippen und Tastatur ersetzbar (DropZones)
- [x] Keine Rotfärbung als Fehlersignal, keine Fehlertöne (Durchstreichung dunkelgrau)
- [x] Anweisungen nach Anhang 2 („Zieh das Wort in die Garage.“, „Richtig! Das ist der Stift.“, „Hör noch einmal.“)
- [x] E2E Chromium + WebKit, Netz blockiert, Layout in vier Formaten ohne Überlappung (`node tests/e2e_w1.js --shots [--webkit]`)
- [x] Datei < 1 MB (rund 660 KB, Ziel 700 KB eingehalten)

Tests: `./test.sh w1_artikel [--shots] [--webkit]`.
