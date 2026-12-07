# apps/_kiste – gemeinsame Logik aller Themenkisten (DAZ-LERNAPPS.md B1)

Eine Kiste besteht nur aus einem Manifest (`apps/k<n>_<thema>/manifest.json` mit `logik: "_kiste"`, `inhalt: "kisten/k<n>.json"`)
und ihrer Inhaltsdatei `daten/kisten/k<n>.json` (Wortpakete N1/N2, Satzvorlagen, Szene, Lesetexte, „Was passt nicht?“).
`build.py` legt `manifest.base.json` darunter, prüft den Inhalt (`tools/kiste_pruefen.js`, Abbruch bei Fehlern) und schreibt
`dist/texte/k<n>_textliste.txt` (alle Sätze aller Vorlagen und Belegungen, Lesetexte mit Fragen) und `dist/texte/k<n>_vorlesen.txt`
(jedes Wort mit Artikel und Mehrzahl, jeder Satz) zum Gegenlesen und Gegenhören (`tools/kiste_texte.js`).

## Dateien

| Datei | Inhalt |
|---|---|
| `manifest.base.json` | 17 Übungen mit Phase, Profilen, Freischaltungen; Einstellungen, Fehlercodes, Kompetenzen, Komponenten |
| `app.js` | `K` (Wortvorrat, Pakete, Leitner-Auswahl, Ablenker), `FORMEN` (Rundenübungen: make/check/render/input/hint), `FREI` (entdecken, memory, zeigen), Wiederholung in anderer Form (`ALT`), Lehrkraft-Abschnitte |
| `data.js` | `LA.kisteInhalt.vorlage()` – löst `kiste: true` und benannte Wortmengen in Satzvorlagen auf (App, Build, Werkzeuge) |
| `texts.json`, `app.css` | Texte und Gestaltung aller Formen |
| `tasks.test.js`, `testdaten.js` | Generator- und Prüffunktionstests je Kiste (`node apps/_kiste/tasks.test.js k0_arbeitsanweisungen`); Tests mit festen K2-Wörtern nur für K2 |
| `verben.test.js` | Test-Kiste (K2 mit Verben in den Paketen): Auffüllen der Runden, Lückensatz mit Verb, Aufforderungssätze, Mini-Aufgaben |

## Übungen (Phase · N1/N2)

1 Bildkarten entdecken 🔇 (1) · 2 Hör genau 🔇 (2) · 3 Hör-Memory 👥🔇 (2, frei) · 4 Ich sage – du zeigst 👥🔇 (2, frei) · 5 Lies und zeig (2) ·
6 Was ist das? (3, Nichtleser: Selbsteinschätzung) · 7 Der, die oder das? 🔇 (3, N2 auch ein/eine) · 8 Eins oder viele? (2/3) ·
9 Silben und Laute (3, N2 zuschaltbar) · 10 Merkwort (3) · 11 Stimmt das? (2/4) · 12 Lies und mach (4, N1 zuschaltbar) · 13 Lückensatz (4) ·
14 Sätze bauen (4) · 15 Kleiner Text (4, Wort-Hilfen) · 16 Was passt nicht? (Vernetzen, N1 zuschaltbar) · 17 Wort-Blitz ⏱ (3, nur N2, nur mit Zeitspielen).

**Lernzyklus:** Phase 2 öffnet nach dem Entdecken der Stufe, Phase 3 nach einer Runde einer Phase-2-Übung, Phase 4 nach einer Runde Phase 3.
Gezählt werden nur sichtbare Übungen. Gesperrte Kacheln zeigen ein Schloss (bis 12 Übungen mit „Erst: …“), Antippen lässt die Eule sagen, was zuerst dran ist.
Aufgehoben durch die Einstellung `phasenFrei`, durch Links mit `modus`/`preset` und in LearningView.

**Wortliste je Kind** (Lehrkraftbereich → Auswertung → „Wörter“): erkennt (hören, lesen, Eins oder viele N1, Stimmt das?, Wort-Blitz) ·
ruft ab (Was ist das?, Artikel, Mehrzahl bilden, Lückensatz) · schreibt (Merkwort, Was ist das? N2). ✓ = die letzten zwei Versuche ohne Hilfe richtig.
Memory und „Ich sage – du zeigst“ werden als Beobachtung protokolliert, ohne Einstufung. Das CSV hat bei Kisten die Spalte „Wörter sicher (erkennen/abrufen/schreiben)“.

**Wörter abwählen:** Lehrkraftbereich → Einstellungen → „Wörter dieser Kiste“ (`settings.app.woerterAus`), Wortgruppen (`gruppenAus`).
Abgewählte Wörter erscheinen in keiner Übung, auch nicht als Ablenker oder in Sätzen.

## Kisten mit Verben, eigene Übungen (seit K0)

- **`wortarten`** in der Inhaltsdatei (Voreinstellung `["nomen"]`): K0 hat `["nomen", "verb"]` – Verben mit Bild stehen dann in den Wortpaketen.
  Nomen-Übungen (Was ist das?, Der/die/das, Eins oder viele?) füllen eine Runde mit Nomen anderer Pakete auf, wenn das Paket zu wenige hat (Stufenwörter zuerst).
- **Verb-Slots** in Satzvorlagen: `{ "rolle": "verb", "slot": "n", "form": "imp" | "3" }` – Imperativ (Feld `imperativ` der Wortliste) bzw. 3. Person;
  ein trennbares Präfix wird eine eigene Karte am Satzende („Kreuze das Bild **an**.“). Satztyp `imp`: Verb vorn (sonst `V2_FEHLT`), Präfix am Ende (sonst `KLAMMER_OFFEN`).
  Wortmenge `"kiste": "verben"` = Verben der Kiste.
- **Lückensatz mit Verb:** gesucht ist die Verbkarte („___ das Bild an.“); N1 drei Karten (Lösung, anderes Verb, Infinitiv), N2 tippen; Infinitiv → `KONJ_INF`, anderes Verb → `WORT_VERWECHSELT`.
  Bei Nomen mit Präposition bleibt die Präposition im Satz stehen („Zeige auf ___.“); verschmolzene Formen (ins, im) werden nicht als Lücke gezeigt.
- **Bildkarte eines Verbs:** Rückseite mit der Anweisung („Kreuze an.“).
- **Kisten-Manifest:** `ohneModes` (z. B. `["liesmach"]` ohne Szene; die Freischalt-Einstellung fällt mit weg) und `zusatzModes` (Übungen nur dieser Kiste).
- **18 Mini-Aufgaben** (`blatt`, Phase 4, nur über `zusatzModes`): Anweisung lesen/hören, Werkzeug wählen (zeigen, ankreuzen, einkreisen; N2 auch unterstreichen,
  verbinden, ausmalen), auf dem Mini-Arbeitsblatt ausführen. Inhalt `blatt: { dinge, N1, N2 }`. Falsches Werkzeug → `WORT_VERWECHSELT` (Richtung im Protokoll),
  falsches Ziel → `LV_WORT`. Nichtleser sehen die Übung nur mit Gerätestimme (`nichtleser: "stimme"`).

## Adjektive, Funktionswörter, weil-Sätze (seit K1)

- **`wortarten`** kann auch `adjektiv` und `funktion` enthalten (K1: alle vier). Nomen-Übungen nehmen in einer Stufe ganz ohne Nomen den passenden Vorrat.
  Hinweis: aufgefüllte Wörter können auch aus späteren Paketen kommen.
- **Satzvorlagen:** Slot mit Adjektiv/Funktionswort = das Wort selbst; `"kiste": true` nimmt die Wörter der Kiste mit der Wortart des Slots.
  Verb-Slot `form`: `ich`, `du`, `3`, `3pl`, `imp`. Teil `zeichen` hängt ein Satzzeichen an die Karte („Hallo, Lea!“; im Lückensatz bleibt es nach der Lücke stehen).
  Vorlage `vor`: fester Hauptsatz vor einem Nebensatz (`typ: "ns"`, `{n}` = Wort im Slot n) – der Satzstreifen legt nur den weil-Satz, Verb am Ende (`NS_VERB`).
- **Lückensatz mit Adjektiv/Funktionswort:** N1 drei Karten derselben Wortart (seit K11 zuerst aus der Wortliste des Slots: „Der Ball ist ___.“ nur mit Farben), N2 tippen; anderes Wort → `WORT_VERWECHSELT`.
- **Festes Adjektiv in der Nominalgruppe (seit K11):** Teil `adj: "<wortId>"` an einem Nomen-Slot → Adjektivendung nach Artikel, Genus, Kasus und Zahl („Ich male jetzt einen großen Kreis.“, „ein großes Dreieck“, auch `art: "ohne"`: „rote Bälle“).
  Solche Vorlagen stehen nie im Lückensatz (die Lücke kennt nur Artikel + Nomen; `kiste_pruefen` meldet es). Ein fester Hauptsatz `vor` geht auch mit `typ: "aussage"` („Der große Ball ist rot, der kleine ist ___.“).
- **Lies und mach nur mit Malen (seit K11, Lesemalblatt):** `szene.orte` leer → keine Bildfläche, nur die Dinge und die vier Farbknöpfe.
- **`ohneMehrzahl`** (Kistenfeld): Abstrakta ohne „Eins oder viele?“ und ohne Mehrzahl in „Hör genau“ (K1: das Gefühl, die Angst, die Sprache).
- **Gleiches Bild:** zwei Wörter mit demselben BildWort-Bild (ängstlich / die Angst) dürfen nicht im selben Paket stehen (`kiste_pruefen`);
  das Hör-Memory nimmt je Bild nur ein Wort.

## Schulhaus-Szene, ohne N1-Zuschaltung (seit K3)

- **`ohneFreischalten`** im Kisten-Manifest (K3: `["liesmach"]`): Übung bleibt (N2), aber ohne Zuschaltung für N1; die Einstellung „… auch in N1“ fällt weg.
  Hat ein Lernweg trotzdem keinen Satz (z. B. Link mit `modus=liesmach` in N1), nimmt die Übung die Sätze des anderen Lernwegs statt abzustürzen.
- **„Lies und mach“ mit Personen:** die Szene darf Räume als Orte und Personen als Dinge haben (*Der Hausmeister geht in die Turnhalle.*); „tragbar“ gilt nur für K2.
- **Silben zählen:** vier Zahlen, die die Lösung enthalten (bis 4 Silben 1–4, *Se-kre-ta-ri-at* 2–5).
- **Ordnungszahlen** (erste … fünften) gehören zum Grundwortschatz der Lesetexte; Wörter ohne Bild (*die Stunde*, *klingeln*) stehen nur in Sätzen und Texten.

## Abnahme K3 Schulhaus und Schultag (2026-12-05)

B1-Abnahme:
- [x] Jedes Wort in den Paketen hat ein freigegebenes Bild; Lehrer/Lehrerin (gleiches Bild) in verschiedenen Paketen; ähnliche Bilder (Schüler/melden, Lehrer(in)/lernen, Schulleiterin/Sekretariat, Schule/Schulhof) nie Ablenker füreinander
- [x] Jeder Satz grammatisch geprüft (Referenzgrammatik in `tests/kisten.test.js`, Präposition passt zum Raum, Fächer ohne Artikel, Textliste) – **Gegenlesen durch eine Lehrkraft steht aus**
- [x] Satzbau N1 3 Karten, N2 4 Karten (*In der zweiten Stunde haben wir Sport.*)
- [x] Nichtleser-Modus: 🔇-Übungen ohne Lesen lösbar (E2E)
- [x] Datei < 1 MB (rund 800 KB, Ziel 700 KB verfehlt wie bei K0–K2)

T12: wie K2 (E2E `tests/e2e_k3.js` in Chromium + WebKit, vier Formate), zusätzlich „Lies und mach“ mit Personen und Räumen (falscher Raum → `PRAEP_FALSCH`), Lückensatz mit Fach.

## Abnahme K1 Ich und du (2026-12-05)

B1-Abnahme:
- [x] Jedes Wort in den Paketen hat ein freigegebenes Bild (ich/du ohne Bild bleiben außerhalb); Nomen mit Artikel, Mehrzahl, Silben
- [x] Jeder Satz grammatisch geprüft (Referenzgrammatik in `tests/kisten.test.js`, Textliste) – **Gegenlesen durch eine Lehrkraft steht aus**
- [x] Nichtleser-Modus: 🔇-Übungen ohne Lesen lösbar (E2E)
- [x] Datei < 1 MB (rund 820 KB, Ziel 700 KB verfehlt wie bei K0/K2)

T12: wie K2 (E2E `tests/e2e_k1.js` in Chromium + WebKit, vier Formate), zusätzlich Bildkarten aller vier Wortarten, Satzstreifen mit weil, Lückensatz mit Adjektiv und Gruß.

## Abnahme K0 Arbeitsanweisungen (2026-12-05)

B1-Abnahme:
- [x] Jedes Nomen hat Artikel, Mehrzahl, Silben und ein freigegebenes Bild; jedes Verb hat Imperativ und Bild (nachsprechen ohne Bild bleibt außerhalb der Pakete)
- [x] Jeder Satz grammatisch geprüft (Referenzgrammatik in `tests/kisten.test.js`, Textliste mit über 250 Sätzen) – **Gegenlesen durch eine Lehrkraft steht aus**
- [x] Nichtleser-Modus: 🔇-Übungen ohne Lesen lösbar; Mini-Aufgaben nur mit Stimme (E2E)
- [x] Datei < 1 MB (rund 820 KB, Ziel 700 KB verfehlt wie bei K2)

T12: wie K2 (E2E `tests/e2e_k0.js` in Chromium + WebKit, vier Formate), zusätzlich Mini-Aufgaben mit allen Werkzeugen, Satzstreifen mit trennbarem Verb, Lückensatz mit Verb.

## Abnahme K2 Schulsachen (2026-12-05)

B1-Abnahme:
- [x] Jedes Nomen hat Artikel, Mehrzahl (oder nur Einzahl/Mehrzahl), Silben und ein freigegebenes BildWort-Bild (`tools/kiste_pruefen.js`, `tests/woerter.test.js`)
- [x] Jeder Satz der Inhaltsdatei grammatisch geprüft (Generatortests, Textliste mit 444 Sätzen) – **Gegenlesen durch eine Lehrkraft steht aus**
- [x] Nichtleser-Modus: alle 🔇-Übungen ohne Lesen lösbar (E2E „Nichtleser N1 ohne Stimme“)
- [x] Datei < 1 MB (800 KB; Ziel 700 KB verfehlt: rund 45 Bilder, 17 Übungsformen)

T12:
- [x] Jedes Nomen erscheint mit Artikel (Text, Vorlesen, Bild-Beschriftung)
- [x] Beide Niveaus spielbar, N1 mit automatischem Vorlesen, gelösten Beispielen, ohne Zeitspiele
- [x] Nichtleser-Modus (E2E)
- [x] Lernzyklus-Phasen 1–4 vorhanden und in Reihenfolge freigeschaltet (E2E „Lernzyklus“)
- [x] Abdeck-Prinzip (Was ist das?, Merkwort)
- [x] Erzeugte Sätze grammatisch richtig, Textliste erzeugt
- [x] Nur freigegebene BildWort-Bilder, Namensnennung auf der Info-Seite (E2E)
- [x] Ziehen überall auch durch Antippen und Tastatur ersetzbar (DropZones, Szene, Satzstreifen)
- [x] Keine Rotfärbung als Fehlersignal, keine Fehlertöne, keine Ranglisten
- [x] Anweisungen in den festgelegten Formulierungen (`texts.json`, Kindertexte-Liste)
- [x] E2E Chromium + WebKit, Netz blockiert, Layout in vier Formaten ohne Überlappung (`node tests/e2e_k2.js --shots [--webkit]`)

Tests: `./test.sh k2_schulsachen [--shots] [--webkit]` (baut, Kern-, Kisten- und Build-Tests, `tests/e2e_k2.js`).

## Artikel mein, weh am Satzende (seit K5)

Nominalgruppen kennen `"art": "mein"` (Grammatik `ART.mein`, Mehrzahl *meine*). *weh* ist eine feste Karte mit Rolle `verb2` und steht damit
wie ein trennbares Präfix am Satzende („Heute tut weh mein Knie.“ → KLAMMER_OFFEN). Der Lückensatz bietet bei *mein* die Formen mein/meine/meinen an.
Eine Präposition am Satzanfang bleibt im Satz stehen („Mit ___ schmecke ich die Suppe.“).

## Abnahme K5 Mein Körper (2026-12-05)

- `node tests/kisten.test.js`: Zahl passt zum Körperteil (*zwei* nur bei paarigen, *zehn* bei Fingern/Zehen), Sinn passt zum Organ, *weh* am Ende, *mein* richtig dekliniert; ähnliche Körperbilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k5_koerper`: alle Übungen N1/N2.
- `./test.sh k5_koerper --shots --webkit`: alle Übungen, Satzstreifen mit *weh*, Lückensatz mit *mein* und mit Präposition am Satzanfang, Nichtleser, Layout in vier Formaten.

## Wörter mit Bindestrich (seit K6)

Die Tastatur hat keinen Bindestrich. Wörter wie *T-Shirt* kommen deshalb in Tipp-Übungen nicht als Tippaufgabe: *Was ist das?* und der Lückensatz
zeigen dann Karten, *Mehrzahl* lässt wählen statt tippen, das *Merkwort* lässt sie aus (wie bisher).

## Abnahme K6 Kleidung (2026-12-06)

- `node tests/kisten.test.js`: *an/aus* als Satzklammer am Ende, Mehrzahl-Kleidung (Schuhe, Socken, Stiefel …) nur in der Mehrzahl, *anziehen/tragen* nur mit Kleidung (nicht Brille, Knopf, Ärmel), Satzbau N1 3 / N2 4–6 Karten, ähnliche Kleidungsbilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k6_kleidung`: alle Übungen N1/N2, Tippen nur mit schreibbaren Wörtern.
- `./test.sh k6_kleidung --shots --webkit`: alle Übungen, Satzstreifen „Heute ziehe ich eine Mütze an.“, „Ich trage Schuhe.“ (N1), Lückensatz mit Akkusativ und Mehrzahl, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen von `dist/texte/k6_textliste.txt` durch eine Lehrkraft (Satzmuster *heute* statt *im Winter*: *Winter* kommt erst mit K15).

## Stoffnamen und Bilder mit mehreren Dingen (seit K7)

`ohneMehrzahl` gilt jetzt auch für „Der, die oder das?“: Stoffnamen kommen nie mit *ein/eine* („ein Wasser“). Neu ist `bildMehrere`: Wörter, deren Bild
schon mehrere Dinge zeigt (zwei Tomaten, ein Haufen Nudeln). Sie kommen nicht in *Eins oder viele?*, nicht als Mehrzahl in *Hör genau*/*Stimmt das?*
und werden in *Was ist das?* gewählt statt getippt (sonst wäre auch „die Tomaten“ richtig).

## Abnahme K7 Essen und Trinken (2026-12-06)

- `node tests/kisten.test.js`: *kein* richtig dekliniert (eigene Referenztabelle), Stoffnamen (Milch, Wasser, Saft, Butter, Reis, Käse, Müsli, Fleisch, Schinken, Hunger, Durst) nie in der Mehrzahl oder mit *ein*, *trinke* nur Getränke, *esse* nie Getränke, *sauer* nur Zitrone, *süß* nur Süßes, Schinken nie in Lesetexten oder festen Karten, ähnliche Bilder gegenseitig verwechselbar (Hunger = hungrig in getrennten Paketen).
- `node apps/_kiste/tasks.test.js k7_essen`: alle Übungen N1/N2.
- `./test.sh k7_essen --shots --webkit`: alle Übungen, Satzstreifen „Ich esse ein Brot mit Käse.“, „Ich mag keinen Käse.“ (N1), Lückensatz mit *kein* und nach *mit*, Wortgruppe „Schweinefleisch (Schinken)“ abgewählt → kein Schinken in irgendeiner Übung, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen von `dist/texte/k7_textliste.txt` durch eine Lehrkraft (ohne *Frühstück*/*Obst*: kommen mit K8 bzw. fehlen in der Wortliste).

## Abnahme K4 Familie (2026-12-06)

- `node tests/kisten.test.js`: *mein* in allen Fällen (meine Mama, meinen Onkel, bei meiner Oma, meine Eltern; Referenztabelle jetzt auch mit Dativ *einem/einer*), Nur-Mehrzahl-Wörter (Eltern, Geschwister, Großeltern) nur mit *sind/meine*, *älter/jünger als ich* nur mit Geschwistern und Cousins, *alt* nur mit Oma/Opa, Lesetexte mit anderer Familienform (zwei Mamas, bei Oma und Opa wohnen), ähnliche Bilder gegenseitig verwechselbar.
- *alt/jung* stehen nicht in den Paketen (Bilder: alter Schuh, Pflanze); *als* ist Grundwortschatz der Kisten (Satzmuster *älter als ich*).
- `node apps/_kiste/tasks.test.js k4_familie`: alle Übungen N1/N2.
- `./test.sh k4_familie --shots --webkit`: alle Übungen, Satzstreifen „Mein Bruder ist älter als ich.“, „Ich habe zwei …“ (N1), Lückensatz mit *mein/meine* und nach *bei*, Lesetext mit zwei Mamas, Nichtleser, Layout in vier Formaten.
- Kisten-Logik: Artikelknöpfe brechen um, wenn vier Formen nicht in eine Zeile passen (*meinem, meiner, mein, meine*).
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K8 Küche und Mahlzeiten (2026-12-06)

- Erste Kiste der Stufe 2: 22 neue Wörter, 21 neue Bilder (Kontaktbogen, freigegeben 2026-12-06); *Tasse* nutzt das BildWort-Bild „Teetasse“ (das Bild „Becher“ wäre doppelt).
- `node tests/kisten.test.js`: Satzmuster (*Ich brauche einen Löffel. Ich trinke aus dem Glas. Zuerst schneide ich die Äpfel mit dem Messer. Ich schenke Milch ins Glas ein. Zum Abendessen gibt es Pfannkuchen.*), sinnvolle Kombinationen (auf dem Herd nur Topf/Pfanne, einschenken in Tasse/Becher/Glas), Mehl/Zucker nie mit *ein* oder Mehrzahl, Mahlzeiten ohne Mehrzahlübung, ähnliche Bilder gegenseitig verwechselbar, jede Satz-/Lückenvorlage setzt Wörter der Kiste ein (Vorlagen nur mit fremden Wörtern erscheinen nie).
- `node apps/_kiste/tasks.test.js k8_kueche`: alle Übungen N1/N2.
- `./test.sh k8_kueche --shots --webkit`: alle Übungen, Satzklammer „Ich schenke Milch ins Glas ein.“ (Umstellung richtig), „Ich trinke aus …“ (N1, 3 Karten), Lückensatz mit *einen/eine/ein* und am Satzanfang, Lesetext Pfannkuchen, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K9 Wohnen (2026-12-06)

- 13 neue Wörter, 11 neue Bilder (Kontaktbogen, freigegeben 2026-12-06); N1-Verben aus vorhandenen Wörtern (schlafen, sitzen, wohnen).
- `node tests/kisten.test.js`: Satzmuster (*Das ist mein Bett. Mein Ball liegt unter dem Bett. Heute räume ich meinen Schrank auf. Im Bad hängt ein Spiegel an der Wand. Am Abend schlafe ich in meinem Bett.*), sinnvolle Kombinationen (sitzen auf Stuhl/Sofa, wohnen in Haus/Wohnung, Ball unter Möbeln), Zimmer/Bett/Sofa, Bad/Badewanne, Schrank/Regal/Tür gegenseitig verwechselbar, jede Satz-/Lückenvorlage setzt Wörter der Kiste ein.
- `node apps/_kiste/tasks.test.js k9_wohnen`: alle Übungen N1/N2.
- `./test.sh k9_wohnen --shots --webkit`: alle Übungen, Satzklammer „Heute räume ich mein Zimmer auf.“ (Umstellung richtig), „Mein Ball liegt unter …“ (N1, 3 Karten), Lückensatz mit *mein/meine/meinen*, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K10 Tiere (2026-12-06)

- 23 neue Wörter, 17 neue Bilder (Kontaktbogen, freigegeben 2026-12-06); Feder bekommt ein Bild.
- Die Grammatik kennt keine n-Deklination: Hase, Löwe, Affe, Elefant stehen in Satzvorlagen nur im Nominativ (Test).
- `node tests/kisten.test.js`: Satzmuster (*Der Hund bellt laut. Ich habe eine Katze. Die Kuh lebt auf dem Bauernhof. Der Igel frisst gern Schnecken. Im Winter hat der Hase ein dickes Fell. Das Pferd kann gut schwimmen.*), Haus-/Bauernhof-/Wald-/Zootiere, Gras nur für Pflanzenfresser, ähnliche Bilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k10_tiere`: alle Übungen N1/N2.
- `./test.sh k10_tiere --shots --webkit`: alle Übungen, Modalverb-Klammer „… kann gut schwimmen.“ (Umstellung richtig), „Ich habe …“ (N1, 3 Karten), Lückensatz mit *einen/eine* ohne schwache Nomen, Nominativ am Satzanfang, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft (Sachtext Igel: fachlich).

## Abnahme K11 Farben, Formen und Eigenschaften (2026-12-06)

- 4 neue Nomen, 12 neue Adjektive, 14 neue Bilder (Kontaktbogen, freigegeben 2026-12-06; Lila und Rosa als umgefärbte Kleckse, abgeleitet vom Bild „rot“).
- `wortarten: ["nomen", "adjektiv"]`; lang/kurz stehen schon in N1 (Niveau 1 der Wortliste).
- `node tests/kisten.test.js`: Satzmuster (*Der Ball ist rot. Der Kreis ist groß. Ich male einen Kreis.* → *Der Stift ist sehr lang. Ich male jetzt einen großen Kreis. Der große Ball ist rot, der kleine ist blau. Mal den Kreis rot.*), Farben nur in Farb-Vorlagen, Gegensätze passend zum Ding, festes Adjektiv nur im Satzbau, Bilder mit überwiegend Blau gegenseitig verwechselbar mit „blau“ (ebenso graue Stifte/grau, Feder/weiß, Kreis-Bilder/rund); keine immer wahren Sätze („Der Kreis ist rund.“) und kein „Stimmt das?“, das nur „ja“ sein kann.
- `node apps/_kiste/tasks.test.js k11_farben`: alle Übungen N1/N2.
- `./test.sh k11_farben --shots --webkit`: alle Übungen, Lückensatz mit Farbkarten, Sätze bauen mit Adjektivendung und festem Hauptsatz, Lies und mach als Lesemalblatt (ohne leere Fläche), Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K12 Spielen und Freizeit (2026-12-06)

- 12 neue Nomen, 3 neue Verben, 15 neue Bilder (Kontaktbogen, freigegeben 2026-12-06; der Teddy nutzt das Bild „Kuschelbär“).
- `wortarten: ["nomen", "verb"]`; schwimmen und Turnschuh stehen in N1 (Niveau 1 der Wortliste).
- Lies und mach auf einer Spielplatz-Szene: Orte Schaukel, Rutsche, Sandkasten; Dinge Ball, Puppe, Auto, Teddy, Würfel (*Setz den Teddy auf die Schaukel. Leg den Ball auf die Rutsche. Leg das Auto in den Sandkasten. Mal den Ball rot.*; setzen nur Puppe und Teddy). Die Szene prüft nur den Ort, darum hat jeder Ort genau eine Präposition.
- Querformat: Die Szene lässt Platz für Vorrat und Weiter (vorher rutschte Weiter nach der Antwort in eine zweite Spalte, auch in K2).
- `node tests/kisten.test.js`: Satzmuster (*Ich spiele mit dem Ball. Ich habe einen Teddy. Ich male ein Auto.* → *Am Nachmittag fahre ich Fahrrad. Nach der Schule spielen wir Fußball. Mira spielt gern im Sandkasten. Ben klettert schnell auf das Klettergerüst. Ich verstecke mich hinter der Rutsche.* nur als Lücke – das freie Mittelfeld nähme „… hinter der Rutsche mich“ an), N1-Vorlagen nur mit N1-Wörtern, Szene mit einer Präposition je Ort, ähnliche Bilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k12_spielen`: alle Übungen N1/N2.
- `./test.sh k12_spielen --shots --webkit`: alle Übungen, Lückensatz „Ich spiele mit ___.“ (Dativ), „Am Nachmittag fahre ich Fahrrad.“ (ohne Artikel), Lies und mach (Legen, falscher Ort, Malen), Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K13 Gesundheit und Körperpflege (2026-12-06)

- 15 neue Nomen, Verben und Adjektive, 16 neue Bilder (Kontaktbogen, freigegeben 2026-12-06); waschen hat jetzt das Bild „Hände waschen“ (vorher Karotte unter dem Wasserhahn, auch K5). Ohne Bild für die Texte: gesund, bleiben.
- `wortarten: ["nomen", "verb"]`: krank ist das einzige Adjektiv mit Bild – Hör genau nimmt Ablenker nur derselben Wortart und hätte nur ein Bild. krank steht in den Texten.
- Fieber, Husten, Schnupfen ohne Artikel und nur in der Einzahl („Mit Fieber bleibe ich zu Hause.“, „Ich habe Husten.“), Bauchschmerzen nur in der Mehrzahl (eigene Vorlage mit `zahl: "pl"`); keine Szene.
- `node tests/kisten.test.js`: Satzmuster (*Ich brauche ein Pflaster. Die Ärztin hilft mir. Ich bin beim Arzt. Ich wasche meine Hände.* → *Mit Bauchschmerzen bleibe ich zu Hause. Heute gehe ich zur Ärztin. Die Ärztin arbeitet heute im Krankenhaus. Jeden Abend dusche ich mit Seife. Jeden Morgen kämme ich meine Haare.*), jede Vorlage erscheint (Wort im Paket), kein Pronomen neben weiterem Satzglied im Satzbau, ähnliche Bilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k13_gesundheit`: alle Übungen N1/N2.
- `./test.sh k13_gesundheit --shots --webkit`: alle Übungen, Lückensatz „Ich brauche ___.“, „Mit … bleibe ich zu Hause.“ (Umstellung), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K14 Zeit und Tageslauf (2026-12-06)

- 16 neue Nomen, 2 Verben, 2 Adjektive, 18 neue Bilder (uhr gab es schon; Kontaktbogen, freigegeben 2026-12-06; Wochentage als Wochenleiste mit markiertem Tag). frühstücken nutzt das Bild „Frühstück“ (K8). heute/morgen/gestern ohne Bild nur in Sätzen und Texten.
- `wortarten: ["nomen", "verb", "adjektiv"]` (früh/spät sind sich gegenseitig Ablenker); aufstehen bleibt Niveau 2 (W3) und steht erst in N2; keine Szene.
- `node tests/kisten.test.js`: Satzmuster (*Heute ist Montag. In der Nacht schlafe ich. Ich mag den Sonntag. Der Abend ist schön.* → *Um sieben Uhr stehe ich auf. Am Morgen frühstücke ich in der Küche. Am Abend putze ich meine Zähne. Eine Woche hat immer sieben Tage. Heute stehe ich spät auf. Für die Hausaufgabe brauche ich zehn Minuten.*; Stimmt das? nur „Das ist der Montag.“ – „Heute ist …“ hinge vom echten Wochentag ab), Kartenzahl aus den Karten des Satzes (Präfix eigene Karte), jede Vorlage erscheint, ähnliche Bilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k14_zeit`: alle Übungen N1/N2.
- `./test.sh k14_zeit --shots --webkit`: alle Übungen, Lückensatz „Ich mag ___.“, „Um sieben Uhr stehe ich auf.“ (Präfix am Ende), „Heute ist …“ ohne Artikel, kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K15 Wetter und Jahreszeiten (2026-12-06)

- 13 neue Nomen mit Bild, 2 Adjektive, 2 Verben, 13 neue Bilder (sonne/wolke gab es schon; Kontaktbogen, freigegeben 2026-12-06); Regen hat jetzt ein Bild und Niveau 1, warm/kalt aus K6/W7. Ohne Bild für die Wort-Hilfe: Himmel, wehen, scheinen. Die Sandale (Paar-Bild, seit Final K6 hier) steht in `bildMehrere`: keine Mehrzahl-Aufgabe, im Satz „Ich trage Sandalen.“
- `wortarten: ["nomen", "adjektiv"]`: regnen/schneien teilen das Bild mit Regen/Schnee und stehen nur als fester Text in Sätzen und Texten; unpersönliches *es* als feste Karte; keine Szene.
- `node tests/kisten.test.js`: Satzmuster (*Heute scheint die Sonne. Heute weht der Wind. Es ist kalt. Ich sehe die Wolke. Ich mag den Sommer. Ich trage Sandalen. Der Frühling ist schön.* → *Im Winter schneit es in den Bergen. Im Herbst fallen die Blätter von den Bäumen. Bei Gewitter bleiben wir im Haus. Im Winter wird das Wasser zu Eis. Bei Regen nehme ich einen Regenschirm.* …; Stimmt das? nur „Das ist die Sonne.“), keine Adverb-Karte, jede Vorlage erscheint, ähnliche Bilder gegenseitig verwechselbar, Wort-Hilfe nie „Blatt“ (Papier) für die Blätter am Baum.
- `node apps/_kiste/tasks.test.js k15_wetter`: alle Übungen N1/N2; Der/die/das? fragt bei Wörtern nur in der Einzahl (Schnee, Eis, Jahreszeiten) nie nach ein/eine – gilt für alle Kisten (auch K3 Fächer, K13 Fieber).
- `./test.sh k15_wetter --shots --webkit`: alle Übungen, nur Nomen- und Adjektiv-Bildkarten, Lückensatz „Ich mag ___.“, „Im Winter schneit es in den Bergen.“ (Umstellung), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K16 Stadt, Verkehr, Wege (2026-12-07)

- 10 neue Nomen, 3 Richtungswörter, 13 neue Bilder (links/rechts/geradeaus als Pfeile; Kontaktbogen, freigegeben 2026-12-07); Auto, Haus, Schule, Fahrrad, Spielplatz gab es schon. Fahrrad und Spielplatz kommen erst in N2 (Niveau 2 der Wortliste). Polizei nur in der Einzahl.
- `wortarten: ["nomen", "funktion"]`: links/rechts/geradeaus als Bildkarten, gegenseitig Ablenker – Hör genau/Lies genau mit Richtungswort zeigt die drei Pfeile; keine Szene.
- `node tests/kisten.test.js`: Satzmuster (*Die Ampel ist rot. Ich sehe den Zug. Ich gehe zur Schule. Die Straße ist lang. Das Haus ist groß.* → *An der Ampel bleibe ich stehen. Bei Grün gehe ich über den Zebrastreifen. An der Ampel gehe ich links. Mit dem Bus fahre ich zur Schule. Im Supermarkt kaufe ich Brot. Bei Feuer rufen wir die Feuerwehr. Nach der Schule gehe ich zum Spielplatz.* …; Stimmt das? nur „Das ist der Bus.“), keine Adverb-Karte, jede Vorlage erscheint, ähnliche Bilder gegenseitig verwechselbar.
- `node apps/_kiste/tasks.test.js k16_stadt`: alle Übungen N1/N2.
- `./test.sh k16_stadt --shots --webkit`: alle Übungen, Bildkarten, Hör genau mit drei Pfeilen, Lückensatz „Ich sehe ___.“, „An der Ampel gehe ich links.“ (Umstellung), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K17 Einkaufen und Geld (2026-12-07)

- 17 neue Nomen, bezahlen, teuer, billig, 20 neue Bilder (Kontaktbogen, freigegeben 2026-12-07); Brot, Apfel, Banane (K7), kaufen, tragen (N1) und schwer, leicht (N2, K11) mit vorhandenen Bildern – ohne tragen/schwer/leicht hätte Hör genau bei Verben und Adjektiven nur ein oder zwei Bilder.
- `wortarten: ["nomen", "verb", "adjektiv"]`, keine Szene. Euro und Cent ohne Mehrzahl-Übungen (*zwei Euro*), Geld und Wechselgeld nur in der Einzahl.
- Ähnliche Bilder gegenseitig verwechselbar: Geld/Euro/Cent/Münze/Geldschein/Wechselgeld/kaufen, Preis/Angebot/teuer/billig (außer teuer/billig – Lernziel), Euro/Cent/Preis/Münze ↔ Wechselgeld/Geld, Geld/Portemonnaie, Laden/Markt/Bäckerei/Apotheke/Supermarkt, Kasse/Kassiererin/bezahlen, Tüte/Korb/Portemonnaie/kaufen.
- `node tests/kisten.test.js`: Satzmuster (*Ich möchte ein Brot. Das kostet einen Euro. Ich bezahle das Brot. Ich nehme den Korb. Die Banane ist billig.* → *Wie viel kostet die Banane heute? An der Kasse bekomme ich das Wechselgeld. Heute sind die Äpfel im Angebot. An der Kasse bezahle ich mit einer Münze.* …), kein Lückensatz mit teuer/billig, Lückensatz N1 nur „Ich möchte ___.“ (bei „Das kostet ___.“ fehlten passende falsche Karten), jede Vorlage erscheint, mindestens zwei Ablenker je Wort.
- `node apps/_kiste/tasks.test.js k17_einkaufen`: alle Übungen N1/N2.
- `./test.sh k17_einkaufen --shots --webkit`: alle Übungen, Bildkarten aller drei Wortarten, Hör genau mit drei Bildern (teuer/billig, kaufen/bezahlen), Lückensatz „Ich möchte ___.“, W-Frage (Subjekt nach dem Verb, sonst FRAGE_STELLUNG), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Abnahme K18 Natur und Pflanzen (2026-12-07)

- 16 neue Nomen, wachsen, gießen, 18 neue Bilder (freigegeben 2026-12-07); Sonne, Wasser, riechen, suchen mit vorhandenen Bildern – ohne riechen/suchen hätte Hör genau bei Verben zu wenige Bilder. Die Blüte fehlt (kein Bild). Das Blatt (Baum, `laubblatt`) ist ein eigenes Wort neben dem Blatt Papier (K2).
- `wortarten: ["nomen", "verb"]`, keine Szene. Ähnliche Bilder gegenseitig verwechselbar: Baum/Wald/Stamm/Blatt, Wiese/Gras/Fluss/Blume, Fluss/Wasser, Pflanze/Blume/Wurzel/wachsen/gießen, Ast/Stamm/Blatt, Samen/Bohne/Kastanie, Blume/riechen.
- `node tests/kisten.test.js`: Satzmuster (*Die Blume ist rot. Das Gras ist grün. Ich sehe den Fluss. Ich rieche an der Blume. Ich suche einen Stein.* → *Die Pflanze braucht jeden Tag Wasser und Licht. Jeden Tag gieße ich die Blume. Die Wurzeln trinken Wasser aus der Erde. Im Herbst wächst ein Pilz am Stamm. Im Herbst sammeln wir Kastanien. Im Herbst fallen die Blätter vom Baum.* …), Referenz kennt am/ans, jede Vorlage erscheint, mindestens zwei Ablenker je Wort.
- `./test.sh k18_natur --shots --webkit`: alle Übungen, Bildkarten Nomen/Verben, Hör genau mit Verb-Bildern, Lückensatz „Ich sehe ___.“, „Im Herbst sammeln wir Kastanien.“ (Mehrzahl ohne Artikel, Umstellung), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten (fünf lange Karten brechen auf der Tafel um – N2-Sätze mit höchstens vier langen Karten).
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.

## Voreinstellungen je Kiste, abwählbare Gruppe ab Werk aus (seit K19)

- `settings` im Kisten-Manifest ergänzt die Einstellungen aus `manifest.base.json` (vorher ersetzt): K19 setzt `gruppenAus: ["religion"]`, alles andere bleibt.
- Abgewählte Gruppen fehlen in Paketen, Runden, Ablenkern und Sätzen; die Lehrkraft schaltet sie unter Einstellungen → Wortgruppen zu (Test „Final K19“).

## Abnahme K19 Feste, Feiern und Berufe (2026-12-07)

- 12 neue Nomen, 4 Verben, 17 neue Bilder (freigegeben 2026-12-07); Geburtstag, Arzt, Lehrerin aus der Wortliste. Weihnachten, Ostern, Zuckerfest als Wortgruppe „Religiöse Feste“, voreingestellt aus; nie in Lesetexten, festen Karten oder Lückensätzen; Weihnachten/Ostern im Satz ohne Artikel („Viele Familien feiern im Winter Weihnachten.“).
- Ähnliche Bilder gegenseitig verwechselbar: Geburtstag/Kuchen/Kerze, Party/feiern/Fest, Zuckerfest/Geschenk/Party/feiern, Polizistin/Feuerwehrmann, Bäcker/Verkäufer/Bauer.
- `node tests/kisten.test.js`: Satzmuster (*Ich bekomme ein Geschenk. Der Arzt hilft mir. Der Bäcker backt Brot. Wir machen eine Party.* → *Heute habe ich Geburtstag. Ich lade Mira ein. Alle Kinder gratulieren Ben zum Geburtstag. Mit Wasser löscht der Feuerwehrmann das Feuer. Im Sommer feiert die Schule ein Fest.* …), jede Vorlage erscheint, mindestens zwei Ablenker je Wort auch ohne die Feste.
- `./test.sh k19_feste --shots --webkit`: alle Übungen, Hör genau mit Verb-Bildern, Feste aus und zuschaltbar, Lückensatz „Ich bekomme ___.“, „Ich lade Mira ein.“ (Präfix am Ende), kein Lies und mach, Lesetexte, Nichtleser, Layout in vier Formaten.
- [ ] Gegenlesen der Kindertexte durch eine Lehrkraft.
