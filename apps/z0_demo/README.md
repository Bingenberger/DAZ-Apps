# z0_demo – „Demo: Schulsachen“ (Demo-App für den DaZ-Kern)

Zeigt den DaZ-Kern an der Themenkiste K2 (Schulsachen): Wortliste, BildWort-Bilder, Wortkarte, Silben, Ziehen und Ablegen,
Bildschirmtastatur, Schreibprüfung und den Leitner-Kasten je Wort. Die Demo dient als Vorlage und Prüfstein für die Kisten und Werkstätten.

- **Übungen** (Formen aus DAZ-LERNAPPS.md B1):
  - `hoeren` „Hör genau“ (2): Wort hören, Bild antippen; N1 3 Bilder, N2 6. Ohne Gerätestimme wird das Wort mit Artikel gezeigt („Lies. Tipp auf das Bild.“).
  - `artikel` „Der, die oder das?“ (7): Wortkarte ohne Artikel, Wort in die richtige Garage ziehen (oder antippen, dann Garage antippen).
  - `merkwort` „Merkwort“ (10): Karte ansehen → „Ich habe es mir gemerkt.“ → Karte wird abgedeckt → Wort schreiben (N1 vorgegebene Buchstaben + 2 Ablenker, N2 ganze Tastatur). Im Nichtleser-Modus ausgeblendet.
- **Stufen** = Wortpakete: 1–3 je 6 Wörter (N1) bzw. 8 (N2), ein kleiner Rest kommt zum letzten Paket; 4 „Alle Wörter“. N1 nutzt nur den Kernwortschatz (niveau 1), Merkwort nur Wörter aus Buchstaben (kein Bindestrich).
- **Runden:** N1 5 Aufgaben (Beispiel zu Beginn, automatisches Vorlesen), N2 8. Kein Wort zweimal in einer Runde.
- **Leitner:** je Wort ein Kärtchen (`pdata.leitner`, Schlüssel = Wort-ID). Ab 6 Karten kommen 60 % der Wörter aus Fach 1–2 (neue Wörter zählen dazu), 40 % aus Fach 3–5. Richtig ohne Hilfe → ein Fach höher, sonst zurück in Fach 1.
- **Hilfen:** Hilfe 1 – Hör genau: nur noch 2 Bilder, Wort langsam in Silben; Artikel: eine falsche Garage verschwindet; Merkwort: Karte 1,5 s aufdecken, Fehlerstellen orange. Hilfe 2 – „So heißt es: die Schere.“, Lösung wird gezeigt und vorgelesen.
- **Fehlercodes:** `WORT_VERWECHSELT`, `ART_GENUS` (mit `data.richtung` „gewählt>richtig“, z. B. `f>m`), `RS_*` aus der Schreibprüfung.
- **Kompetenzen:** `verstehen` (weiter in K2), `artikel` (W1), `schreiben` (W9).
- **Einstellung:** `silben` – Silben auf der Wortkarte als Bögen, Farben oder aus.

Tests: `node apps/z0_demo/tasks.test.js` (je Übung × Stufe × Lernweg 10 000 Aufgaben), `node tests/e2e_z0_demo.js [--shots] [--webkit]`.
