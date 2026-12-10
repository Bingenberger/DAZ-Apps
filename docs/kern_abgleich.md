# Abgleich mit dem Mathe-Kern (lernapps)

Der Kern wurde aus `lernapps@d87fb1d` (2026-12-04) kopiert, nicht verlinkt. Fehlerbehebungen, die beide Projekte betreffen, in beiden eintragen.
Diese Datei wird aus den Dateiköpfen erzeugt: `python3 tools/kern_abgleich.py`.

## Übernommene Dateien

| Datei | übernommen aus | DaZ-Änderung |
|---|---|---|
| `build.py` | lernapps@d87fb1d | WEB-Adresse (Platzhalter), Größengrenzen 700 KB / 1 MB, Themenkisten aus gemeinsamer Logik (logik/inhalt); A33: Vorschaugrafiken aus assets/vorschau; A36: Demo-App z0 entfernt, Beispiele mit k2_schulsachen; A34: Vorschaugrafiken auch der Werkstätten |
| `handbuch.py` | lernapps@d87fb1d | Grundlagen optional, Start-Links mit profil=n1\|n2 |
| `test.sh` | lernapps@d87fb1d | zusätzlich Wortliste, Grammatik, Schreibcheck, Kursbaukasten-Bibliothek; Themenkisten (Manifest mit logik) mit gemeinsamer Kisten-Logik; A36: Standard-App k2_schulsachen (Demo-App z0 entfernt) |
| `core/base.js` | lernapps@d87fb1d | Lernwege N1/N2 (LP_LIST, LP_LABEL, LP_SHORT) |
| `core/baukasten/baukasten.css` | lernapps@d87fb1d | – |
| `core/baukasten/lib.js` | lernapps@d87fb1d | Lernwege N1/N2 |
| `core/baukasten/template.html` | lernapps@d87fb1d | – |
| `core/baukasten/ui.js` | lernapps@d87fb1d | Lernwege N1/N2, „Kind wählt“ bei allen (2) Lernwegen |
| `core/components/cover.css` | lernapps@d87fb1d | – |
| `core/components/cover.js` | lernapps@d87fb1d | – |
| `core/core.css` | lernapps@d87fb1d | ⓘ der Startseite ohne eigene Zeile (bei vielen Übungen neben der Eule), gesperrte Kacheln (Lernzyklus), viele Übungen: Schilder neben dem Titel |
| `core/embed.js` | lernapps@d87fb1d | Speicherschlüssel, Export-, Ergebnis- und Datenbanknamen ggs-daz; A35: kiste=k0…k19 für Werkstätten (nur diese Sitzung) |
| `core/engine.js` | lernapps@d87fb1d | Zusatzdaten der Prüfung (check.data) im Protokoll, Stufen mit profiles je Lernweg, Lernzyklus (Phasen-Sperre, auch beim Aufstiegsangebot) |
| `core/feedback.js` | lernapps@d87fb1d | nur Eule lila (N1) und grau (N2) |
| `core/index_template.html` | lernapps@d87fb1d | Regal mit Niveauwahl N1/N2, Bereiche Themen/Sprache, Tabelle ohne Heftbezug, profil=n1\|n2; A37: Vorlese-Knopf der Kachel neben dem Titel statt über der Vorschaugrafik |
| `core/inputs.js` | lernapps@d87fb1d | – |
| `core/learningview.js` | lernapps@d87fb1d | Lernwege N1/N2 |
| `core/link.js` | lernapps@d87fb1d | Lernwege N1/N2, Link mit profil=n1\|n2; A35: abweichende Kiste als kiste= statt in der Vorgabe |
| `core/log.js` | lernapps@d87fb1d | Weiter-üben-Verweise statt Heftverweisen, Wortliste je Kind (wortStats) und Zähler im CSV |
| `core/lvui.js` | lernapps@d87fb1d | kein Forscher-Hinweis, „Kind wählt“ bei allen Lernwegen (2 statt 3); A36: Lernweg-Liste ohne gemeinsamen Lernweg der Übungen (sonst Absturz der Einstellungen) |
| `core/numpad.js` | lernapps@d87fb1d | – |
| `core/preset.js` | lernapps@d87fb1d | profil=n1\|n2, kein Fuchs |
| `core/profiles.js` | lernapps@d87fb1d | Speicherschlüssel, Export-, Ergebnis- und Datenbanknamen ggs-daz; A35: Sitzungs-Einstellung aus kiste= (session, appSettings, useLinkKiste), nie gespeichert |
| `core/qr.js` | lernapps@d87fb1d | – |
| `core/recorder.js` | lernapps@d87fb1d | Speicherschlüssel, Export-, Ergebnis- und Datenbanknamen ggs-daz; Beschriftung des Knopfs wählbar (meta.label, z. B. Nachsprechen) |
| `core/rng.js` | lernapps@d87fb1d | – |
| `core/scorm.js` | lernapps@d87fb1d | – |
| `core/shell.js` | lernapps@d87fb1d | Lernwege N1/N2, Vorlesetempo nach Lernweg, Nichtleser blendet Übungen mit nichtleser:false aus, Beispiel zeigt eigene Eingaben gelöst, Modus darf die Runde verkleinern, Lernzyklus sperrt Übungen der nächsten Phase (über 12 Übungen nur das Schloss); A32: Knopf Vorlesen an/aus in der Kopfleiste; A35: Link-Zusatz kiste= (profiles.useLinkKiste), Übungen sehen profiles.appSettings() |
| `core/speech.js` | lernapps@d87fb1d | Vorlesetempo nach Lernweg, Silben langsam vorlesen, Rückruf am Ende der Äußerung (Leseansicht Satz für Satz); |
| `core/storage.js` | lernapps@d87fb1d | Speicherschlüssel, Export-, Ergebnis- und Datenbanknamen ggs-daz |
| `core/teacher.js` | lernapps@d87fb1d | Lernwege N1/N2; A35: Hinweis auf Link-Kiste (kiste=) |
| `core/template.html` | lernapps@d87fb1d | – |
| `tests/baukasten.test.js` | lernapps@d87fb1d | Lernwege N1/N2 (F/S) in der Test-App; Freischalt-Übung nur für N2 |
| `tests/check_dist.py` | lernapps@d87fb1d | Größengrenzen 700 KB / 1 MB, Web-Adresse der DaZ-Apps |
| `tests/core.test.js` | lernapps@d87fb1d | – |
| `tests/e2e_baukasten.js` | lernapps@d87fb1d | Ziel-App k2_schulsachen (Hör genau, Der/die/das; A36: vorher Demo-App z0), App-Einstellung Silben statt Pflicht-Verfahren, Lernwege N1/N2 |
| `tests/e2e_learningview.js` | lernapps@d87fb1d | Ziel-App k2_schulsachen (A36: vorher Demo-App z0), Lernwege N1/N2, Antworten über Bildknöpfe, ohne Pflicht-Einstellung (noch keine DaZ-App mit requiredSettings) |
| `tests/e2e_lib.js` | lernapps@d87fb1d | – |
| `tests/learningview.test.js` | lernapps@d87fb1d | – |
| `tests/preset.test.js` | lernapps@d87fb1d | – |

## Neue Dateien (nur DaZ)

| Datei | Zweck |
|---|---|
| `core/components/dialog.css` | Bildergespräch |
| `core/components/dialog.js` | Bildergespräch (DAZ-LERNAPPS.md B3 W10, D3.11, T4): zwei Figuren (BildWort) mit Sprechblasen, „du“ links, Gegenüber rechts. |
| `core/components/dropzones.css` | Ziehen und Ablegen |
| `core/components/dropzones.js` | Ziehen und Ablegen mit Antippen- und Tastatur-Alternative (DAZ-LERNAPPS.md T4, Grundsatz „Ziehen ist nie die einzige Bedienung“). |
| `core/components/keyboard.css` | Bildschirmtastatur |
| `core/components/keyboard.js` | Bildschirmtastatur (DAZ-LERNAPPS.md D3 Schreiben, T4). |
| `core/components/reader.css` | Leseansicht |
| `core/components/reader.js` | Leseansicht (DAZ-LERNAPPS.md B1 „Kleiner Text“, B2, T4): Text satzweise, Vorlesen ganz oder Satz für Satz mit Hervorhebung, |
| `core/components/scene.css` | Szene mit Andockplätzen |
| `core/components/scene.js` | Szene mit Andockplätzen (DAZ-LERNAPPS.md B1 „Lies und mach“, T4): Dinge auf Orte legen, z. B. „Leg den Stift auf den Tisch.“ |
| `core/components/sentencestrip.css` | Satzstreifen: Verb gelb oval, Fragewort grün, Konjunktion grau, sonst weiß; Platz 2 gelb gerahmt |
| `core/components/sentencestrip.js` | Satzstreifen (DAZ-LERNAPPS.md D2 Satzbau nach Grießhaber, T4): Wortkarten in Plätze legen, Platz 2 für das Verb markiert. |
| `core/components/syllables.css` | Silbendarstellung |
| `core/components/syllables.js` | Silbendarstellung (DAZ-LERNAPPS.md D3, T4): Bögen unter jeder Silbe, Farben im Wechsel oder ohne Hilfe. |
| `core/components/wordcard.css` | Wortkarte |
| `core/components/wordcard.js` | Wortkarte (DAZ-LERNAPPS.md B1, D2, T4). |
| `core/grammatik.js` | Grammatik der DaZ-Apps (DAZ-LERNAPPS.md T3, T3.2): |
| `core/schreibcheck.js` | vergleicht eine Schreibung mit dem Zielwort (DAZ-LERNAPPS.md D3.7, Anhang 1): |
| `core/woerter.js` | Zugriff auf die Wortliste (DAZ-LERNAPPS.md B4, T3): eingebettet als LA_DATA.woerter (nur die Einträge der App). |
| `tests/bildwort_test.py` | Einbettung der BildWort-Bilder im Build (DAZ-LERNAPPS.md T1, T3.3): python3 tests/bildwort_test.py |
| `tests/e2e_ipad.js` | iPad-Layout aller Themenkisten: node tests/e2e_ipad.js [--webkit] [kistenfilter] |
| `tests/e2e_k0.js` | E2E-Test der Themenkiste K0 Arbeitsanweisungen: node tests/e2e_k0.js [--shots] [--webkit] |
| `tests/e2e_k1.js` | E2E-Test der Themenkiste K1 Ich und du: node tests/e2e_k1.js [--shots] [--webkit] |
| `tests/e2e_k10.js` | E2E-Test der Themenkiste K10 Tiere: node tests/e2e_k10.js [--shots] [--webkit] |
| `tests/e2e_k11.js` | E2E-Test der Themenkiste K11 Farben und Formen: node tests/e2e_k11.js [--shots] [--webkit] |
| `tests/e2e_k12.js` | E2E-Test der Themenkiste K12 Spielen und Freizeit: node tests/e2e_k12.js [--shots] [--webkit] |
| `tests/e2e_k13.js` | E2E-Test der Themenkiste K13 Gesundheit und Körperpflege: node tests/e2e_k13.js [--shots] [--webkit] |
| `tests/e2e_k14.js` | E2E-Test der Themenkiste K14 Zeit und Tageslauf: node tests/e2e_k14.js [--shots] [--webkit] |
| `tests/e2e_k15.js` | E2E-Test der Themenkiste K15 Wetter und Jahreszeiten: node tests/e2e_k15.js [--shots] [--webkit] |
| `tests/e2e_k16.js` | E2E-Test der Themenkiste K16 Stadt, Verkehr, Wege: node tests/e2e_k16.js [--shots] [--webkit] |
| `tests/e2e_k17.js` | E2E-Test der Themenkiste K17 Einkaufen und Geld: node tests/e2e_k17.js [--shots] [--webkit] |
| `tests/e2e_k18.js` | E2E-Test der Themenkiste K18 Natur und Pflanzen: node tests/e2e_k18.js [--shots] [--webkit] |
| `tests/e2e_k19.js` | E2E-Test der Themenkiste K19 Feste, Feiern und Berufe: node tests/e2e_k19.js [--shots] [--webkit] |
| `tests/e2e_k2.js` | E2E-Test der Themenkiste K2 Schulsachen: node tests/e2e_k2.js [--shots] [--webkit] |
| `tests/e2e_k3.js` | E2E-Test der Themenkiste K3 Schulhaus und Schultag: node tests/e2e_k3.js [--shots] [--webkit] |
| `tests/e2e_k4.js` | E2E-Test der Themenkiste K4 Familie: node tests/e2e_k4.js [--shots] [--webkit] |
| `tests/e2e_k5.js` | E2E-Test der Themenkiste K5 Mein Körper: node tests/e2e_k5.js [--shots] [--webkit] |
| `tests/e2e_k6.js` | E2E-Test der Themenkiste K6 Kleidung: node tests/e2e_k6.js [--shots] [--webkit] |
| `tests/e2e_k7.js` | E2E-Test der Themenkiste K7 Essen und Trinken: node tests/e2e_k7.js [--shots] [--webkit] |
| `tests/e2e_k8.js` | E2E-Test der Themenkiste K8 Küche und Mahlzeiten: node tests/e2e_k8.js [--shots] [--webkit] |
| `tests/e2e_k9.js` | E2E-Test der Themenkiste K9 Wohnen: node tests/e2e_k9.js [--shots] [--webkit] |
| `tests/e2e_kiste_link.js` | Link-Zusatz kiste= für Werkstätten: node tests/e2e_kiste_link.js [--shots] [--webkit] |
| `tests/e2e_komponenten.js` | E2E-Tests der DaZ-Komponenten auf der Testseite tests/lib/komponenten.html: node tests/e2e_komponenten.js [--shots] [--webkit] |
| `tests/e2e_regal.js` | E2E-Test des DaZ-Regals (dist/index.html): Niveauwahl N1/N2, Bereiche Themen/Sprache, ausgegraute Apps, Lehrkraft-Tabelle ohne Heftspalte, |
| `tests/e2e_vorlesen.js` | Knopf „Vorlesen an/aus“ in der Kopfleiste: node tests/e2e_vorlesen.js [--shots] [--webkit] |
| `tests/e2e_w1.js` | E2E-Test der Artikel-Werkstatt W1: node tests/e2e_w1.js [--shots] [--webkit] |
| `tests/e2e_w10.js` | E2E-Test der Werkstatt W10 Sprechen im Alltag: node tests/e2e_w10.js [--shots] [--webkit] |
| `tests/e2e_w2.js` | E2E-Test der Mehrzahl-Werkstatt W2: node tests/e2e_w2.js [--shots] [--webkit] |
| `tests/e2e_w3.js` | E2E-Test der Verben-Werkstatt W3: node tests/e2e_w3.js [--shots] [--webkit] |
| `tests/e2e_w4.js` | E2E-Test der Präpositionen-Werkstatt W4: node tests/e2e_w4.js [--shots] [--webkit] |
| `tests/e2e_w5.js` | E2E-Test der Satzbau-Werkstatt W5: node tests/e2e_w5.js [--shots] [--webkit] |
| `tests/e2e_w6.js` | E2E-Test der Fälle-Werkstatt W6: node tests/e2e_w6.js [--shots] [--webkit] |
| `tests/e2e_w7.js` | E2E-Test der Adjektiv-Werkstatt W7: node tests/e2e_w7.js [--shots] [--webkit] |
| `tests/e2e_w8.js` | E2E-Test der Lese-Werkstatt W8: node tests/e2e_w8.js [--shots] [--webkit] |
| `tests/e2e_w9.js` | E2E-Test der Schreib-Werkstatt W9: node tests/e2e_w9.js [--shots] [--webkit] |
| `tests/grammatik.test.js` | Tests des Grammatik-Moduls (DAZ-LERNAPPS.md T3.2, T13.2): node tests/grammatik.test.js |
| `tests/kiste_build_test.py` | Build der Themenkisten aus gemeinsamer Logik und Inhaltsdatei (DAZ-LERNAPPS.md T2, B1): python3 tests/kiste_build_test.py |
| `tests/kisten.test.js` | Tests der Inhaltsdateien der Themenkisten (DAZ-LERNAPPS.md B1, B2, T3.2, T13.5): node tests/kisten.test.js |
| `tests/ohne_browser.sh` | alle Tests ohne Browser (GitHub Actions, schneller Gesamtcheck): Kern, Wortliste, Grammatik, Kisten, Übungs-Tests jeder App, |
| `tests/schreibcheck.test.js` | Tests der Schreibprüfung (DAZ-LERNAPPS.md D3.7, T13.3): node tests/schreibcheck.test.js |
| `tests/vorschau_test.py` | Vorschaugrafiken der Themenkisten: python3 tests/vorschau_test.py; A34: auch Werkstätten W1–W10 (tools/vorschau_werkstaetten.py) |
| `tests/woerter.test.js` | Tests der Wortliste und von core/woerter.js (DAZ-LERNAPPS.md B4, T13.1): node tests/woerter.test.js [--echt] |
| `tools/bildwort_freigeben.py` | Freigabe der BildWort-Bilder nach Prüfung des Kontaktbogens (DAZ-LERNAPPS.md T3.3). |
| `tools/bildwort_holen.py` | Bilder aus BildWort (symbole.urff.app, CC BY 4.0) für die Wortliste holen – nur in der Entwicklungsumgebung (DAZ-LERNAPPS.md T3.3). |
| `tools/einmalig/wortliste_stufe1.py` | einmaliger Generator der Wortliste Stufe 1; Quelle ist danach daten/woerter.json (Änderungen dort, nicht hier). |
| `tools/kern_abgleich.py` | schreibt docs/kern_abgleich.md aus den Dateiköpfen. |
| `tools/kiste_pruefen.js` | Prüfung der Inhaltsdatei einer Themenkiste (DAZ-LERNAPPS.md B1, B2, T13.5) – genutzt von tests/kisten.test.js und build.py (über node). |
| `tools/kiste_texte.js` | Text- und Vorlese-Liste einer Themenkiste (DAZ-LERNAPPS.md T13.6), aufgerufen von build.py. |
| `tools/vorschau_kisten.py` | Vorschaugrafiken der Themenkisten für die Übersicht (dist/index.html): |
| `tools/vorschau_werkstaetten.py` | Vorschaugrafiken der Werkstätten W1–W10 für die Übersicht (dist/index.html): |
| `tools/w9_lexikon.py` | erzeugt den Wortschatz-Block der Schreib-Werkstatt W9 (apps/w9_schreiben/data.js) aus daten/woerter.json. |
| `tools/woerter_pruefen.js` | Prüfung eines Wortlisten-Eintrags (DAZ-LERNAPPS.md B4, T13.1) – genutzt von tests/woerter.test.js und build.py (über node). |

## Für den Mathe-Kern interessant

- `core/lvui.js`, `core/baukasten/ui.js`: „Kind wählt“ hing an genau 3 Lernwegen; jetzt an der Zahl der Lernwege (in Mathe ohne Wirkung).
- `core/engine.js`: `check.data` landet als `entry.data` im Protokoll.
- `core/shell.js`: Beispielaufgabe zeigt eigene Eingaben (`mode.input`) gelöst und gesperrt.
- `core/log.js`: „Weiter üben in“ nennt eine noch nicht gebaute App mit ihrem Kürzel statt sie wegzulassen.
