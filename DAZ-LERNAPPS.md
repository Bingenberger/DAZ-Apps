# DaZ-Lernapps – Anweisungsdatei für Claude Code

**GGS Niederkassel · Klassen 1–4 · Deutsch als Zweitsprache · Themenkisten und Sprach-Werkstätten**
Stand: Dezember 2026 · Version 0.9 (Entwurf zur Freigabe)

---

## 0. So wird diese Datei benutzt

Diese Datei ist die verbindliche Arbeitsgrundlage für die DaZ-Lernapps. Aufbau und Arbeitsweise sind wie bei den Mathe-Lernapps (`../LERNAPPS.md`), die technisch als Vorbild dienen.

| Teil | Inhalt | Für wen |
|---|---|---|
| **A** – Didaktik | Zielgruppen, die zwei Niveaustufen, DaZ-didaktische Leitlinien für **jede** App | Lehrkräfte, Code |
| **B** – App-Katalog | 20 Themenkisten (Wortfelder) und 10 Sprach-Werkstätten (übergreifend), Wortliste | Code (Inhalt), Lehrkräfte (Auswahl) |
| **C** – Technik | Übernahme des Mathe-Kerns, neue Bausteine, Bilder aus BildWort, Build, Tests, Abnahme | Code |

**Arbeitsweise mit Code:** wie in LERNAPPS.md Abschnitt 0: erst Auftrag 0 (Kern und Wortliste, T14), dann eine App pro Auftrag in der Reihenfolge aus B0. Jede App wird gegen T12 **und** ihre App-Karte geprüft.

**Nummerierung:** D1–D4 = Abschnitte in Teil A · B0 = Überblick · **K0–K19 = Themenkisten, W1–W10 = Werkstätten** · T1–T16 = Technik. Die Kürzel sind bewusst andere als bei Mathe (A1…G3), damit Regal, Speicher und SCORM-Kennungen nie kollidieren.

**Verbindlichkeit:** App-Karte (Teil B) > Technik (Teil C) > Didaktik (Teil A). „MUSS“ ist Pflicht, „SOLL“ ist Standard (Abweichung mit Begründung im Code-Kommentar), „KANN“ ist optional. Was in dieser Datei als **(Festlegung Code)** markiert ist, hat Code als sinnvolle Voreinstellung entschieden; die Schule kann es in T16 ändern.

---

# TEIL A – Didaktik (Abschnitte D1–D4)

## D1. Ausgangslage und Zielgruppen

- An der Schule gibt es **kein festes DaZ-Lehrwerk**, nur Arbeitshefte verschiedener Verlage. Die Apps sind deshalb **eigenständig** und brauchen kein Heft; sie folgen einem eigenen, offenen Wortschatz- und Grammatik-Curriculum (B0, B-Wortliste). Heftverweise wie bei Mathe entfallen; an ihre Stelle treten Verweise auf die anderen Apps („Weiter üben in W1 Artikel-Werkstatt“).
- Die Apps richten sich an **zwei Gruppen**, die beide gleich wichtig sind:

| Gruppe | Wer | Sprachstand (Orientierung GER) | Was die Kinder vor allem brauchen |
|---|---|---|---|
| **Ankommen** | Seiteneinsteiger, Kinder ohne oder mit sehr wenig Deutsch; zum Teil noch nicht alphabetisiert oder in einer anderen Schrift alphabetisiert | A0 – A1 | Überlebenswortschatz für Schule und Alltag, Hören und Verstehen ohne Lesen, Artikel von Anfang an mitlernen, feste Redewendungen (Chunks), erste Sätze nach Muster, lateinische Schrift |
| **Ausbauen** | Kinder in der Regelklasse mit Deutsch als Zweitsprache, die sich im Alltag verständigen können | A2 – B1 | Erweiterter und genauer Wortschatz, Genus und Plural sicher, Fälle, Verbformen, Satzbau (Satzklammer, Nebensatz), Leseverständnis auf Text-Ebene, Schreiben eigener Texte, **Bildungssprache** (Arbeitsanweisungen, Fachwörter) |

## D2. Die zwei Niveaustufen

Die beiden Gruppen entsprechen den **zwei Niveaustufen**. Jede App bietet beide an. Technisch sind sie die Lernwege (Profile) des Kerns: **N1** ersetzt das F-Profil (lila Eule), **N2** das Standard-Profil (graue Eule). Ein Fuchs-Profil gibt es nicht; wer N2 sicher kann, bekommt in den Werkstätten die Stufen „Profi“ (D3.9).

| | **N1 – Ankommen** (lila) | **N2 – Ausbauen** (grau) |
|---|---|---|
| Wortschatz je Wortfeld | Kernwortschatz, ca. 20–25 Wörter, überwiegend konkrete Nomen, dazu wenige Verben/Adjektive | + Aufbauwortschatz, ca. 15–25 Wörter, mehr Verben, Adjektive, Oberbegriffe, Komposita, abstraktere Wörter |
| Lesen | Wort-Ebene, kurze Sätze (3–6 Wörter), immer mit Bild | Satz- und Text-Ebene (Texte mit 40–120 Wörtern), Bild nur unterstützend |
| Schreiben | Silben und Buchstaben legen, Merkwörter abschreiben, Lückenwörter | Wörter frei tippen, Lückensätze, Sätze bauen, kurze Texte nach Muster |
| Grammatik | Artikel der/die/das als Teil des Wortes, Einzahl/Mehrzahl erkennen, feste Satzmuster (Verb an 2. Stelle) | Genus-Regeln, Pluralmuster, Akkusativ/Dativ, Verbformen, Satzklammer, Umstellung, Nebensatz |
| Hören | **Alles vorlesbar, automatisches Vorlesen an**, Nichtleser-Modus möglich | Vorlesen auf Abruf |
| Runde | 5 Aufgaben, gelöste Beispiele, keine Zeitspiele | 8 Aufgaben, Zeitspiele möglich (abschaltbar) |

**Nichtleser-Modus** (vorhanden im Kern, `nichtleser`): Für Kinder, die noch nicht lesen können, laufen alle Übungen der Gruppen „Wortschatz“ und „Hören“ ohne Lesen (Aufgabe wird vorgelesen, Antwort über Bilder). Übungen, die Lesen voraussetzen, werden in diesem Modus ausgeblendet. MUSS in allen Themenkisten funktionieren.

## D3. DaZ-didaktische Leitlinien (gelten für jede App)

### D3.1 Bezugsrahmen
- **Lehrplan Deutsch Grundschule NRW (2021)** mit den Bereichen *Sprechen und Zuhören*, *Schreiben*, *Lesen – mit Texten und Medien umgehen*, *Sprache und Sprachgebrauch untersuchen*.
- **KMK-Bildungsstandards Deutsch Primarbereich (2022)**.
- **Gemeinsamer europäischer Referenzrahmen (GER)**, nur zur Orientierung der Niveaus A0–B1 (keine Einstufung von Kindern durch die App).
- **Erwerbsreihenfolgen im Zweitspracherwerb**, besonders die Profilanalyse nach Grießhaber (Satzbau-Stufen) und die Erwerbsfolge der Fälle (Nominativ → Akkusativ → Dativ). Die Grammatik-Progression der Werkstätten folgt diesen Stufen (D3.5).
- Jede App-Karte nennt Lehrplanbereich und Kompetenz. Jede Übungsform ist rezeptiv (R) oder produktiv (P) gekennzeichnet.

### D3.2 Wortschatzarbeit im Lernzyklus (statt Vier-Phasen-Modell)
An die Stelle der vier Phasen bei Mathe tritt der **Wortschatz-Lernzyklus** (nach Kühn; vgl. auch Ulrich: Wortschatzarbeit). Jede Themenkiste MUSS alle vier Phasen als Übungen anbieten und in dieser Reihenfolge freischalten (Lehrkraft kann alles freigeben):

| Phase | Was das Kind tut | Umsetzung |
|---|---|---|
| 1 Entdecken (Bedeutung) | Bild sehen, Wort mit Artikel hören, nachsprechen | Bildkarten, Hör-Memory |
| 2 Erkennen (rezeptiv) | Gehörtes oder gelesenes Wort dem Bild zuordnen | Hör genau, Lies und zeig, Stimmt das? |
| 3 Erinnern (produktiv) | Wort selbst abrufen, ohne dass es dasteht | **Abdeck-Prinzip:** Bild → Wort sagen/wählen/schreiben, erst danach aufdecken (wie „Augen zu“ bei Mathe) |
| 4 Anwenden | Wort im Satz und im Text verwenden | Lückensätze, Sätze bauen, Lesetext, Schreiben nach Muster |

Dazu kommt **Vernetzen** (Oberbegriffe, Gegensätze, Wortfamilien, Was passt nicht?) ab N1 Ende / N2.

### D3.3 Das Nomen immer mit Artikel
- Jedes Nomen wird **immer mit bestimmtem Artikel** gezeigt, vorgelesen und geübt (*der Stift*, nie nur *Stift*). Der Artikel gehört zum Wort.
- **Artikelfarben** (Voreinstellung, T16): der = blau, die = rot, das = grün; Mehrzahl die = gelb/orange. Farbe nie allein: Artikel steht immer als Wort dabei, Wortkarten tragen zusätzlich ein Symbol (●▲■) für Kinder mit Farbsehschwäche.
- Mehrzahl immer mit *die* und Bild mit mehreren Dingen. Da BildWort keine Mehrzahlbilder hat, zeigt die App das Einzelbild **dreimal** in einer Gruppe (einheitliches Zeichen für „viele“).

### D3.4 Sprache in Bausteinen: Chunks und Satzmuster
- In N1 werden **feste Wendungen** als Ganzes gelernt, bevor sie zerlegt werden: *Das ist ein …*, *Ich habe …*, *Ich brauche …*, *Darf ich …?*, *Wo ist …? – Auf dem Tisch.* (vgl. Rösch; Kniffka).
- **Satzmuster** (Scaffolding nach Gibbons/Kniffka) stehen bei jeder produktiven Aufgabe als Hilfe bereit: Satzanfang + Lücke + Wortauswahl. Das Muster ist Hilfestufe 1.
- **Satzstreifen in Satzgliedern:** Sätze werden aus Karten gebaut, eine Karte = ein Satzglied (nicht ein Wort). Das Verb hat eine eigene Form/Farbe (Voreinstellung: gelbes Oval) und steht im Hauptsatz an **Position 2** (sichtbar markierter Platz). Das macht die Verbzweitstellung und die Satzklammer greifbar.

### D3.5 Grammatik folgt den Erwerbsstufen
Die Werkstätten bilden diese Progression ab (Stufen innerhalb der Apps):

| Bereich | N1 | N2 |
|---|---|---|
| Satzbau (Grießhaber) | Stufe 0/1: Ein- und Zweiwortsätze → Subjekt – Verb – Rest (*Ich male ein Haus.*), Ja/Nein-Fragen, W-Fragen als Chunk | Stufe 2: Satzklammer (Modalverb, Perfekt, trennbare Verben) · Stufe 3: Umstellung (*Heute spielt Ali Fußball.*) · Stufe 4: Nebensatz mit Verb am Ende (*weil, wenn, dass*) |
| Nomen | bestimmter Artikel, Einzahl/Mehrzahl erkennen | Genus-Regeln (-chen/-lein → das, -ung/-heit/-keit → die, Komposita: Artikel vom letzten Wort), unbestimmter Artikel, *kein/keine*, Pluralmuster |
| Fälle | Akkusativ nur als Chunk (*Ich habe einen Ball.*) | Akkusativ (*Wen? Was?*), Dativ (*Wem?*, nach *mit, bei, von, zu*), Wechselpräpositionen *Wo?* (Dativ) / *Wohin?* (Akkusativ) |
| Verben | Tätigkeitswörter mit Bild, *ich/du/er-sie-es* im Präsens (regelmäßig), *sein/haben* | alle Personen, unregelmäßige Verben, trennbare Verben, Modalverben, Perfekt mit *haben/sein*, Imperativ |
| Adjektive | Farben, Gegensätze prädikativ (*Der Ball ist rot.*) | Steigerung, attributiv mit Endung (*der rote Ball, ein roter Ball*) |
| Präpositionen | Ortsangaben als Chunk (*auf dem Tisch*) | Wechselpräpositionen mit Fall, Zeitangaben (*am Montag, um 8 Uhr*) |

Grammatik wird **nicht mit Fachbegriffen** eingeführt. Kinder sehen Farben, Formen und Fragen (*Wer? Wen? Wem? Wo? Wohin?*). Fachwörter wie *Nomen, Verb, Artikel, Mehrzahl* kommen nur in N2 und immer mit Symbol.

### D3.6 Leseverständnis hierarchisch
Lesen wird über drei Ebenen aufgebaut (vgl. Rosebrock/Nix: Lesekompetenzmodell; Lesen als Verstehen auf Wort-, Satz- und Text-Ebene):
1. **Wort:** Wort erlesen (Silben farbig oder mit Silbenbögen, abschaltbar) → Bild wählen.
2. **Satz:** Satz → passendes Bild; *Stimmt das?*; **Lies und mach** (Anweisung lesen und an Bildern ausführen, z. B. *Lege den Stift in das Mäppchen.*).
3. **Text:** Kurztext → Fragen zu Einzelinformationen (lokal) und zum Ganzen (global), Reihenfolge ordnen, Bild zum Text, Überschrift wählen. N2 zusätzlich: Fragen, die Schlussfolgern verlangen (*Warum ist Lea traurig?*).

Jeder Text ist vorlesbar (ganz und Satz für Satz). Unbekannte Wörter sind antippbar und zeigen Bild + Artikel (**Wort-Hilfe**, zählt nicht als Hilfe im Protokoll, wird aber gezählt).

### D3.7 Schreiben: vom Laut zur Schrift, vom Muster zum eigenen Text
- **Laut-Buchstaben-Zuordnung:** Anlaut hören, Silben klatschen (zählen), Silben und Buchstaben legen. Bildschirmtastatur als **Anlauttabelle** (jede Taste mit BildWort-Bild, z. B. A – Apfel), umschaltbar auf ABC-Tastatur.
- **Merkwort-Technik** (Abschreiben mit Gedächtnis): Wort ansehen → Silben sprechen → abdecken → schreiben → aufdecken und vergleichen. Das ist das Abdeck-Prinzip für das Schreiben und MUSS in jeder Themenkiste vorhanden sein.
- **Rückmeldung zur Rechtschreibung** markiert die Stelle (orange), nicht das ganze Wort. In N1 wird lautgetreu richtiges Schreiben ausdrücklich gewürdigt (*„Man hört alles. Schau: so schreibt man es.“*), in N2 wird die Rechtschreibung erwartet.
- **Generative Textproduktion** (nach Belke): Kinder lesen einen kurzen Mustertext mit wiederkehrender Struktur und schreiben eine eigene Variante, indem sie Wörter austauschen. Grundlage der Schreib-Werkstatt W9.

### D3.8 Rückmeldung
- Logik **identisch** mit den Mathe-Apps (grün / orange „Schau noch einmal genau hin.“ / Hilfe 1 / Hilfe 2 = Lösung mit Weg, „Verstanden“), damit Kinder ein System kennen.
- **Korrektives Feedback als Vorbild** (implizite Korrektur): Die richtige Form wird gezeigt und vorgelesen, die falsche nicht wiederholt. Beispiel: Kind wählt *der Katze* → Hilfe: *„die Katze“* wird rot (Artikelfarbe) hervorgehoben und vorgelesen.
- Fehler gelten als normale Zwischenschritte (Lernersprache). Keine roten Fehlerfarben, keine Fehlertöne, keine Kreuze (Artikelfarbe Rot ist davon ausgenommen und nie Fehlersignal; Rückmeldefarbe bleibt orange).

### D3.9 Differenzierung
| Profil | In der App |
|---|---|
| **N1** (lila) | Kernwortschatz, Wortpakete à 6 Wörter, gelöste Beispiele, Auswahl statt Tippen, Vorlesen automatisch, Nichtleser-Modus möglich |
| **N2** (grau) | Kern- **und** Aufbauwortschatz, Wortpakete à 8 Wörter, Tippen, Texte, Grammatik mit Fällen |
| **Profi-Stufen** (in N2 freigeschaltet, wenn N2 sicher) | Werkstätten: Regeln selbst entdecken („Was haben alle *das*-Wörter gemeinsam?“), eigene Sätze und Rätsel erfinden für Partner, Fehler finden und begründen (AB II/III) |

Die Lehrkraft stellt das Niveau pro Kind ein; das Kind sieht kein „Level“.

### D3.10 Sprache der Oberfläche
- **Einfache, gleichbleibende Arbeitsanweisungen** mit festem Symbol (Operatoren): 🔊 hören · 👆 zeigen · 📖 lesen · ✏️ schreiben · ✋ ziehen · 🗣 sprechen. Die Symbole sind eigene SVG, nicht Emoji. Dieselbe Anweisung steht immer im selben Wortlaut (*„Hör zu. Tipp auf das Bild.“*).
- Höchstens ein Satz Anweisung in N1, zwei in N2. Du-Form, keine Nebensätze in Anweisungen, keine Ironie, keine Redewendungen, keine Abkürzungen.
- **Arbeitsanweisungen werden selbst geübt** (Themenkiste K0), damit die Kinder sie auch in anderen Heften und Apps verstehen.
- **Mehrsprachigkeit:** Herkunftssprachen werden wertgeschätzt (z. B. Frage im Abschluss: *„Wie heißt das in deiner Sprache?“* – Kind kann es mit Aufnahme sprechen, falls Aufnahmen eingeschaltet). Übersetzte Oberflächen gibt es in Version 1 **nicht** (T16), weil Übersetzungen von Muttersprachlern geprüft werden müssten.

### D3.11 Hören und Sprechen
- **Vorlesen** über die Gerätestimme (Web Speech API, de-DE, Tempo 0,85 in N1, 0,95 in N2). Jedes Wort, jeder Satz, jede Anweisung.
- **Langsam-Knopf** 🐢 liest Wörter in Silben mit Pause vor.
- **Nachsprechen mit Aufnahme** (Kern-Modul `recorder`, nur wenn die Lehrkraft es einschaltet): Wort hören → selbst sprechen → eigene Aufnahme mit Vorbild vergleichen. Keine automatische Bewertung der Aussprache.
- **Partnerformate** 👥 „Ich sage – du zeigst“ (ein Kind wählt verdeckt eine Karte und spricht das Wort, das andere tippt), „Ich sehe was, was du nicht siehst“ (Bilder raten mit Fragen).

### D3.12 Motivation, Sozialformen, Diagnose
- Wie Mathe (L3.10–L3.12): keine Ranglisten, keine Lebenspunkte, Sterne pro Runde, Sammelkarten. Spielformen haben Sprache als Spielmechanismus.
- **Diagnose:** Jede App protokolliert Aufgabe, Antwort, Zeit, Hilfestufe, Wort-Hilfen, Fehlertyp (Anhang 1). Der Lehrkraftbereich zeigt je Kind **sicher / teilweise sicher / Förderbedarf** je Kompetenz und zusätzlich eine **Wortliste**: welche Wörter das Kind erkennt (rezeptiv) und selbst abrufen/schreiben kann (produktiv).
- Die Satzbau-Werkstatt W5 zeigt die **höchste sicher gebaute Satzbau-Stufe** (Grießhaber 0–4). Hinweis im Lehrkraftbereich: Das ist ein Hinweis auf Strukturen, die das Kind mit Karten bauen kann, **keine** Sprachstandsdiagnose (die braucht freie mündliche Sprache).

## D4. Was die Apps nicht sein sollen (Abgrenzung)

- **Kein Ersatz für Sprechen mit Menschen.** Die Apps üben Wortschatz, Strukturen, Lesen und Schreiben; das Gespräch mit Lehrkraft und Mitschülern bleibt der Kern des DaZ-Unterrichts. Partnerformate sollen Gesprächsanlässe schaffen.
- **Kein Test zur Sprachstandsfeststellung** und keine Einstufung nach GER.
- **Keine Alphabetisierung in der Herkunftssprache** und kein vollständiger Erstlese- und Schreiblehrgang (Buchstabeneinführung Buchstabe für Buchstabe). Die Apps stützen Laut-Buchstaben-Zuordnung und Lesen, ersetzen den Lehrgang aber nicht.
- **Keine Übersetzungs-App**, keine Online-Dienste, keine KI im Kinderbereich.
- Keine Bilder außer aus BildWort (Ausnahme: Maskottchen, Oberflächensymbole, Material wie Satzstreifen – eigene, schlichte SVG).

---

# TEIL B – App-Katalog

## B0. Überblick und Ausbaustufen

**Gruppen:** K = Themenkisten (je ein Wortfeld: Wortschatz, Lesen, Schreiben und Grammatik am Thema) · W = Sprach-Werkstätten (übergreifend: Grammatik, Lesen, Schreiben, Sprechen mit Wörtern aus allen Kisten)

| ID | App | Klassen | Stufe |
|---|---|---|---|
| K0 | Arbeitsanweisungen verstehen (lesen, schreiben, ankreuzen, verbinden …) | 1–4 | **1** |
| K1 | Ich und du (Begrüßen, sich vorstellen, Gefühle) | 1–4 | **1** |
| K2 | Schulsachen und Klassenzimmer | 1–4 | **1** |
| K3 | Schulhaus und Schultag (Räume, Personen, Fächer, Pause) | 1–4 | **1** |
| K4 | Familie | 1–4 | **1** |
| K5 | Mein Körper | 1–4 | **1** |
| K6 | Kleidung | 1–4 | **1** |
| K7 | Essen und Trinken (Obst, Gemüse, Lebensmittel, Getränke) | 1–4 | **1** |
| K8 | Küche und Mahlzeiten (Geschirr, Frühstück, kochen) | 1–4 | 2 |
| K9 | Wohnen (Zimmer, Möbel, im Haus) | 1–4 | 2 |
| K10 | Tiere (Haustiere, Bauernhof, Zoo, Wald) | 1–4 | 2 |
| K11 | Farben, Formen und Eigenschaften (groß/klein, Gegensätze) | 1–4 | 2 |
| K12 | Spielen und Freizeit (Spielzeug, Spielplatz, Sport) | 1–4 | 2 |
| K13 | Gesundheit und Körperpflege (krank sein, Arzt, Hygiene) | 1–4 | 2 |
| K14 | Zeit und Tageslauf (Tageszeiten, Wochentage, Monate, Uhr) | 1–4 | 2 |
| K15 | Wetter und Jahreszeiten | 1–4 | 2 |
| K16 | Stadt, Verkehr und Wege (Gebäude, Fahrzeuge, Ampel) | 2–4 | 2 |
| K17 | Einkaufen und Geld | 2–4 | 3 |
| K18 | Natur und Pflanzen | 2–4 | 3 |
| K19 | Feste, Feiern und Berufe | 2–4 | 3 |
| W1 | Artikel-Werkstatt (der, die, das – ein, eine – kein, keine) | 1–4 | **1** |
| W2 | Mehrzahl-Werkstatt (Pluralmuster) | 1–4 | 2 |
| W3 | Verben-Werkstatt (Tätigkeiten, Personalformen, trennbare Verben, Perfekt) | 1–4 | **1** |
| W4 | Wo ist die Katze? (Präpositionen, Wo?/Wohin?) | 1–4 | 2 |
| W5 | Satzbau-Werkstatt (Satzstreifen, Verb an Stelle 2, Satzklammer, Nebensatz) | 1–4 | **1** |
| W6 | Wer? Wen? Wem? (Fälle) | 3–4 | 3 |
| W7 | Wie ist es? (Adjektive, Gegensätze, Steigerung, Endungen) | 1–4 | 2 |
| W8 | Lese-Werkstatt (Sätze und Texte verstehen, Bildergeschichten) | 1–4 | **1** |
| W9 | Schreib-Werkstatt (Wörter, Sätze, Texte nach Muster) | 1–4 | 2 |
| W10 | Sprechen im Alltag (Redemittel, kleine Gespräche) | 1–4 | 2 |

**Stufe 1** (12 Apps) deckt den Überlebens- und Schulwortschatz und die Grundstrukturen ab, die Seiteneinsteiger in den ersten Wochen brauchen, und bietet Kindern in der Regelklasse sofort Grammatik und Lesen. Stufe 2 ergänzt die übrigen Wortfelder und Werkstätten, Stufe 3 Spezialthemen.

## B0.1 Aufbau der Karten

**Themenkisten** haben alle dieselben Übungsformen (eine gemeinsame App-Logik, B1). Ihre Karten (B2) beschreiben nur den Inhalt: Wortschatz N1/N2, Satzmuster, Lesetexte, Besonderheiten.
**Werkstätten** haben eigene Karten (B3) im Aufbau der Mathe-Apps: Datei · Einordnung · Kern · Material und Interaktion · Übungsformen (Phase, R/P, Sozialform) · Stufen · Diagnose · Hilfen · Profi · Einstellungen · Abnahme.

Kennzeichen: 👥 = Partnerspiel an einem Gerät · ⏱ = Spielform mit Zeit (abschaltbar, in N1 aus) · 🔇 = auch im Nichtleser-Modus · R/P = rezeptiv/produktiv

---

## B1. Gemeinsame Logik aller Themenkisten

- **Datei:** `k<n>_<thema>.html` (z. B. `k2_schulsachen.html`), alle aus **einer** gemeinsamen App-Logik `apps/_kiste/` plus Inhaltsdatei `kisten/k<n>.json` (T2).
- **Einordnung:** Lehrplan Deutsch NRW: Sprechen und Zuhören · Lesen · Schreiben · Sprache untersuchen.
- **Didaktischer Kern:** Wortschatz eines Wortfelds im Lernzyklus (D3.2) aufbauen, mit Artikel und Mehrzahl, und im Thema lesen, schreiben und in Satzmustern verwenden.
- **Wortpakete (= Stufen):** Der Wortschatz einer Kiste ist in Pakete zu 6 (N1) bzw. 8 (N2) Wörtern geteilt, sortiert nach Häufigkeit und Wichtigkeit. Stufe 1 = Paket 1, … , letzte Stufe = „alle Wörter gemischt“. Neue Pakete werden vorgeschlagen, wenn das vorige sicher ist (wie Stufenaufstieg T6 der Mathe-Apps). Wörter, die das Kind schon sicher kann, kommen seltener (Leitner, 5 Fächer, je Wort).
- **Material:** **Wortkarte** (Bild oben, darunter Artikel farbig + Wort, Silbenbögen oder Silbenfarben schaltbar; Rückseite: Mehrzahl mit Dreifach-Bild und Beispielsatz), **Satzstreifen** (D3.4), **Anlauttastatur** (D3.7), **Abdecktuch**.

**Übungs- und Spielformen** (in jeder Kiste; Phase nach D3.2):

| Nr | Form | Phase | R/P | N1 | N2 | Beschreibung |
|---|---|---|---|---|---|---|
| 1 | Bildkarten entdecken 🔇 | 1 | R | ● | ● | Karten durchblättern, antippen → Wort mit Artikel hören, umdrehen → Mehrzahl. 🐢 Silben langsam. Optional Nachsprechen mit Aufnahme. Kein Prüfen. |
| 2 | Hör genau 🔇 | 2 | R | ● | ● | Wort wird vorgelesen → richtiges Bild aus 3 (N1) / 6 (N2) wählen. N2 auch Mehrzahl hören (*die Stifte* → Dreifach-Bild). |
| 3 | Hör-Memory 👥🔇 | 2 | R | ● | ● | Paare Bild–Bild finden, beim Aufdecken wird das Wort gesprochen; N2: Paare Bild–Wort. 4–8 Paare. |
| 4 | Ich sage – du zeigst 👥🔇 | 2 | R/P | ● | ● | Kind A sieht verdeckt ein Bild und sagt das Wort, Kind B tippt das Bild unter 4–6; Wechsel. App prüft, ob B richtig getippt hat. |
| 5 | Lies und zeig | 2 | R | ● | ● | Wort lesen (N1 mit Silbenhilfe) → Bild wählen. |
| 6 | Was ist das? (Abdeck-Prinzip) | 3 | P | ● | ● | Bild → Kind sagt das Wort (für sich oder laut), dann wählt es: N1 aus 3 Wortkarten (mit Artikel), N2 tippt es. 🔇-Variante: Kind sagt es, deckt auf, bewertet sich selbst (☺/nochmal). |
| 7 | Der, die oder das? 🔇 | 3 | P | ● | ● | Bild (und Wort) → in die richtige Artikel-Garage ziehen (drei Garagen in Artikelfarben). N2: zusätzlich *ein/eine*. |
| 8 | Eins oder viele? | 2/3 | R/P | ● | ● | N1: Wort hören/lesen → Einzelbild oder Dreifach-Bild wählen. N2: Mehrzahl selbst bilden (wählen bzw. tippen). |
| 9 | Silben und Laute | 3 | P | ● | ○ | Silben klatschen (Silbenzahl tippen), Anlaut hören → Buchstabe wählen, Wort aus Silbenkarten legen. |
| 10 | Merkwort | 3 | P | ● | ● | Wort ansehen und anhören → abdecken → mit Anlauttastatur (N1: Buchstaben des Wortes + 2 Ablenker) bzw. voller Tastatur (N2) schreiben → vergleichen. Fehlerstelle orange. |
| 11 | Stimmt das? | 2/4 | R | ● | ● | Bild + Satz aus dem Satzmuster der Kiste → ja / nein. N2 mit Mengen, Farben, Ort (*Zwei Stifte liegen auf dem Heft.*). |
| 12 | Lies und mach | 4 | R | ○ | ● | Anweisung lesen und an der Szene ausführen (*Lege die Schere in die Box. Male das Heft blau.*). Prüfung des Ergebnisses. |
| 13 | Lückensatz | 4 | P | ● | ● | Satz aus dem Satzmuster mit Lücke → N1 Bildkarte/Wortkarte wählen, N2 Wort mit Artikel/Endung tippen (*Ich brauche ___ Lineal.*). |
| 14 | Sätze bauen | 4 | P | ● | ● | Satzstreifen ordnen (Satzglieder als Karten, Verb gelb an Position 2). N1 3 Karten, N2 4–6 Karten, auch Fragen. |
| 15 | Kleiner Text | 4 | R | ● | ● | Kurztext der Kiste lesen/hören → Fragen (Bildantworten in N1; Auswahl, Reihenfolge, richtig/falsch in N2). |
| 16 | Was passt nicht? | Vernetzen | R | ○ | ● | 4 Wörter, eines passt nicht (anderes Wortfeld, anderer Artikel, Oberbegriff). Begründung wählen (*Das ist kein Obst.*). |
| 17 | Wort-Blitz ⏱ | 3 | R | – | ● | Bild 1 s, dann richtiges Wort aus 4 wählen. Nur nach Freigabe (D3 wie L3.5). |

● = Standard · ○ = von der Lehrkraft zuschaltbar · – = nicht im Niveau

- **Diagnose:** Fehlercodes aus Anhang 1 (Wort: `WORT_VERWECHSELT`, `WORTFELD_FREMD`; Artikel: `ART_GENUS`, `ART_FEHLT`; Mehrzahl: `PL_*`; Schreiben: `RS_*`; Satzbau: `V2_FEHLT` …). Zusätzlich je Wort rezeptiv/produktiv (D3.12).
- **Hilfen:** H1 (nach 2. Fehler): Auswahl wird kleiner (2 statt 3), Wort wird langsam in Silben vorgelesen, Satzmuster erscheint, Anlaut wird gezeigt. H2 (nach 3. Fehler): Lösung wird gezeigt, vorgelesen, Kind tippt „Verstanden“; das Wort kommt am Rundenende in anderer Übung wieder.
- **Einstellungen:** Niveau je Kind, Wortpakete freigeben, einzelne Wörter abwählen (z. B. *Schweinefleisch* bei K7 – Lehrkraft entscheidet), Silbendarstellung (Bögen/Farben/aus), Artikelfarben, Tastatur (Anlaut/ABC, Groß-/Kleinbuchstaben), Vorlesetempo, Aufnahme an/aus, Zeitspiele.
- **Abnahme (für jede Kiste):** jedes Nomen hat Artikel, Mehrzahl (oder „nur Einzahl/nur Mehrzahl“), Silben und ein freigegebenes BildWort-Bild · jeder Satz der Inhaltsdatei grammatisch geprüft (Test, T13) und von einer Lehrkraft gegengelesen (Textliste) · Nichtleser-Modus: alle 🔇-Übungen ohne Lesen lösbar · Datei < 1 MB.

---

## B2. Die Themenkisten (Inhalte)

Wortbeispiele zeigen den Umfang; die **vollständige Wortliste** entsteht in Auftrag 0 (T14) und wird von den Lehrkräften gegengelesen. Alle Beispielwörter wurden am 2026-12-04 in BildWort gefunden (Stichprobe von 59 Wörtern, 59 Treffer).

| ID | Wortschatz N1 (Auswahl) | Aufbau N2 (Auswahl) | Satzmuster N1 → N2 | Lesetexte (N1 / N2) |
|---|---|---|---|---|
| **K0** Arbeitsanweisungen | lesen, schreiben, malen, schneiden, kleben, zeigen, hören, ankreuzen, einkreisen | unterstreichen, verbinden, ergänzen, ordnen, vergleichen, erklären, die Lücke, die Tabelle, die Reihenfolge | *Lies.* *Kreuze an.* → *Unterstreiche alle Nomen.* *Verbinde das Wort mit dem Bild.* | Lies und mach mit echten Mini-Aufgaben (Mathe- und Deutsch-Anweisungen) |
| **K1** Ich und du | Hallo, Tschüss, Danke, Bitte, ja, nein, der Name, das Kind, der Junge, das Mädchen, froh, traurig, wütend | müde, ängstlich, aufgeregt, stolz, der Freund, die Freundin, sich entschuldigen | *Ich heiße …* *Ich bin …* *Wie heißt du?* → *Ich bin traurig, weil …* | Steckbrief eines Kindes / Brief eines neuen Kindes |
| **K2** Schulsachen | der Stift, der Bleistift, das Heft, das Buch, die Schere, der Kleber, das Lineal, der Radiergummi, der Spitzer, die Tafel, der Tisch, der Stuhl, der Ranzen | das Federmäppchen, der Klebestift, der Füller, der Ordner, das Arbeitsblatt, der Wasserfarbkasten, der Pinsel, das Regal | *Das ist ein …* *Ich brauche …* → *Kann ich bitte den Spitzer haben?* *Der Kleber liegt im Mäppchen.* | Was ist im Ranzen? / Ein Morgen in der Klasse |
| **K3** Schulhaus und Schultag | die Klasse, die Toilette, die Turnhalle, der Schulhof, die Pause, die Lehrerin, der Lehrer, Deutsch, Mathe, Sport | das Sekretariat, der Hausmeister, die Mensa, die Bücherei, der Stundenplan, die Hausaufgabe, klingeln | *Ich gehe auf die Toilette.* → *In der zweiten Stunde haben wir Sport.* | Wo ist die Turnhalle? / Leas Stundenplan |
| **K4** Familie | die Mama, der Papa, die Mutter, der Vater, die Schwester, der Bruder, das Baby, die Oma, der Opa | die Tante, der Onkel, der Cousin, die Cousine, die Eltern, die Geschwister, die Großeltern, älter, jünger | *Das ist meine …* *Ich habe zwei Brüder.* → *Mein Bruder ist älter als ich.* | Meine Familie / Ein Familienfest |
| **K5** Mein Körper | der Kopf, das Auge, das Ohr, die Nase, der Mund, die Hand, der Arm, das Bein, der Fuß, der Bauch, die Haare | der Finger, der Zeh, das Knie, der Ellenbogen, die Schulter, der Rücken, der Zahn, das Gesicht | *Das ist die Nase.* *Ich habe zwei Augen.* → *Mein Knie tut weh.* | Simon sagt … (Lies und mach) / Beim Turnen |
| **K6** Kleidung | die Hose, der Pullover, das T-Shirt, die Jacke, die Mütze, der Schuh, die Socke, das Kleid | der Schal, die Handschuhe, der Rock, die Stiefel, der Regenmantel, anziehen, ausziehen, die Größe | *Ich trage eine Hose.* → *Im Winter ziehe ich eine Mütze an.* | Was ziehe ich an? / Der verlorene Handschuh |
| **K7** Essen und Trinken | der Apfel, die Banane, das Brot, der Käse, die Milch, das Wasser, der Saft, die Tomate, die Möhre, das Ei | die Kartoffel, die Gurke, der Joghurt, die Nudeln, der Reis, das Müsli, lecker, süß, sauer, satt, hungrig | *Ich esse gern …* *Ich mag keinen Käse.* → *Zum Frühstück esse ich ein Brot mit Käse.* | Das Pausenbrot / Wir machen Obstsalat |
| **K8** Küche und Mahlzeiten | der Teller, die Tasse, der Becher, die Gabel, das Messer, der Löffel, die Schüssel, der Topf | die Pfanne, der Herd, der Kühlschrank, schneiden, kochen, rühren, einschenken, das Frühstück, das Mittagessen | *Ich brauche einen Löffel.* → *Zuerst schneide ich die Äpfel, dann …* | Den Tisch decken / Ein Rezept (Pfannkuchen) |
| **K9** Wohnen | das Haus, die Wohnung, die Tür, das Fenster, das Bett, der Tisch, das Sofa, die Lampe, das Zimmer | die Küche, das Bad, das Kinderzimmer, der Schrank, das Regal, die Treppe, der Teppich, aufräumen | *Das ist mein Bett.* → *Mein Ball liegt unter dem Bett.* | Mein Zimmer / Wir räumen auf |
| **K10** Tiere | der Hund, die Katze, die Maus, der Vogel, der Fisch, das Pferd, die Kuh, das Schwein, das Schaf, der Hase | der Igel, der Fuchs, das Eichhörnchen, der Elefant, der Löwe, der Affe, das Fell, die Feder, fressen, schwimmen, fliegen | *Das ist ein Hund. Der Hund bellt.* → *Der Igel frisst Schnecken.* | Am Bauernhof / Der Igel (Sachtext) |
| **K11** Farben, Formen, Eigenschaften | rot, blau, gelb, grün, schwarz, weiß, groß, klein, der Kreis, das Viereck, das Dreieck | braun, lila, rosa, grau, lang, kurz, dick, dünn, schwer, leicht, rund, eckig, das Rechteck | *Der Ball ist rot.* → *Der große Ball ist rot, der kleine ist blau.* | Lies und male (Lesemalblatt) / Das Rätselbild |
| **K12** Spielen und Freizeit | der Ball, die Puppe, das Auto, der Teddy, der Würfel, die Schaukel, die Rutsche, spielen, malen | das Fahrrad, der Roller, der Sandkasten, das Klettergerüst, Fußball, schwimmen, verstecken, gewinnen, verlieren | *Ich spiele mit dem Ball.* → *Am Nachmittag fahre ich Fahrrad.* | Auf dem Spielplatz / Das Ballspiel |
| **K13** Gesundheit und Körperpflege | die Zahnbürste, die Seife, das Handtuch, krank, der Arzt, die Ärztin, das Pflaster, Hände waschen | das Fieber, der Husten, der Schnupfen, die Bauchschmerzen, das Medikament, das Krankenhaus, sich kämmen, duschen | *Ich bin krank.* *Ich wasche meine Hände.* → *Ich habe Bauchschmerzen und bleibe zu Hause.* | Beim Arzt / Gesund bleiben |
| **K14** Zeit und Tageslauf | der Morgen, der Mittag, der Abend, die Nacht, heute, morgen, gestern, Montag … Sonntag, aufstehen, schlafen | die Uhr, die Stunde, die Minute, die Woche, der Monat, das Jahr, früh, spät, frühstücken, Zähne putzen | *Heute ist Montag.* → *Um sieben Uhr stehe ich auf.* | Mein Tag / Ein Tag am Wochenende |
| **K15** Wetter und Jahreszeiten | die Sonne, der Regen, der Schnee, der Wind, die Wolke, warm, kalt, der Frühling, der Sommer, der Herbst, der Winter | das Gewitter, der Blitz, der Nebel, das Eis, der Regenschirm, nass, windig, regnen, schneien | *Es regnet.* *Die Sonne scheint.* → *Im Herbst fallen die Blätter von den Bäumen.* | Das Wetter heute / Im Winter |
| **K16** Stadt, Verkehr, Wege | das Auto, der Bus, die Straße, die Ampel, das Haus, die Schule, der Zug, das Fahrrad, der Spielplatz | die Polizei, die Feuerwehr, die Bäckerei, der Supermarkt, die Haltestelle, der Zebrastreifen, links, rechts, geradeaus | *Die Ampel ist rot. Ich bleibe stehen.* → *Geh geradeaus und dann links.* | Mein Schulweg / Wege beschreiben |
| **K17** Einkaufen und Geld | der Laden, das Geld, der Euro, der Cent, kaufen, bezahlen, die Tüte, der Korb, teuer, billig | die Kasse, die Kassiererin, das Wechselgeld, das Angebot, der Preis, die Bäckerei, die Apotheke | *Ich möchte ein Brot.* → *Wie viel kostet die Banane?* | Einkaufen mit Mama / Der Einkaufszettel |
| **K18** Natur und Pflanzen | der Baum, die Blume, das Blatt, das Gras, der Wald, die Wiese, der Stein, der Fluss | die Wurzel, der Stamm, der Ast, die Blüte, der Samen, wachsen, gießen, der Pilz, die Kastanie | *Die Blume ist gelb.* → *Die Pflanze braucht Wasser und Licht.* | Im Wald / Eine Bohne wächst |
| **K19** Feste, Feiern, Berufe | der Geburtstag, der Kuchen, das Geschenk, die Kerze, die Party, der Arzt, die Polizistin, der Bäcker, die Lehrerin | das Fest, feiern, einladen, gratulieren, der Feuerwehrmann, die Verkäuferin, der Bauer, die Friseurin, arbeiten | *Ich habe Geburtstag.* → *Der Bäcker backt Brot.* | Die Einladung / Wer arbeitet wo? |

**Inhaltliche Regeln (MUSS):**
- Feste: kulturell offen (Geburtstag, Schulfest, Jahreszeiten); religiöse Feste nur, wenn die Lehrkraft sie zuschaltet (Wortgruppe `feste_religioes`, Voreinstellung aus, T16).
- Essen: Wörter mit Schwein/Alkohol stehen in eigenen, abwählbaren Wortgruppen.
- Familie: Wörter für vielfältige Familien (z. B. *zwei Mamas*, *bei der Oma leben*) sind möglich; Texte setzen keine bestimmte Familienform voraus.
- Namen in Texten: vielfältig (z. B. Ali, Lea, Mira, Jonas, Elif, Milan, Sara, Noah, Amina, Ben), kurz und gut lesbar.
- Lesetexte schreibt Code selbst (keine fremden Texte), N1: 3–6 Sätze, N2: 40–120 Wörter, nur Wörter aus der Kiste, aus K0/K1 und dem Grundwortschatz (Funktionswörter); jedes Wort außerhalb davon ist in der Inhaltsdatei als „neu“ markiert und hat eine Wort-Hilfe.

---

## B3. Die Sprach-Werkstätten

Die Werkstätten nehmen ihre Wörter aus der gemeinsamen Wortliste. Jede Werkstatt hat eine **eigene Auswahl** von höchstens 80 Wörtern/Bildern aus den Kisten der Stufe 1–2 (Dateigröße, T1), bevorzugt aus K0–K7. Die Lehrkraft kann in jeder Werkstatt auf **„nur Wörter aus Kiste …“** einschränken (passt zum aktuellen Thema).

### W1 Artikel-Werkstatt

- **Datei:** `w1_artikel.html`
- **Einordnung:** Sprache untersuchen · Kl. 1–4 · Genus, Artikel
- **Kern:** Genus ist im Deutschen meist nicht vorhersagbar und in vielen Herkunftssprachen (z. B. Türkisch, Persisch, Russisch ohne Artikel; Arabisch mit anderem System) anders oder nicht vorhanden. Deshalb: Artikel als Teil des Wortes speichern (Farbe, Garage), in N2 die wenigen verlässlichen Regeln entdecken.
- **Material:** Drei **Artikel-Garagen** (der/die/das in Artikelfarben, mit Symbol), Wortkarten mit Bild, Mehrzahl-Garage (*die*, gelb) ab N1 Stufe 3. Ziehen oder Antippen-dann-Garage.

| Nr | Form | R/P | Beschreibung |
|---|---|---|---|
| 1 | Garagen-Spiel 🔇 | P | Bild + Wort hören → in die Garage ziehen |
| 2 | Artikel-Memory 👥🔇 | R | Karten mit Bildern; Paar = gleicher Artikel |
| 3 | Welcher Artikel fehlt? | P | Satz mit Lücke (*___ Hund bellt.*) |
| 4 | Ein, eine – der, die, das | P | *Das ist ein Ball. Der Ball ist rot.* – Paare bestimmt/unbestimmt bilden (N2) |
| 5 | Kein, keine | P | Bild mit Durchstreichung: *Das ist kein Apfel.* (N2) |
| 6 | Regel-Detektiv (Profi) | II/III | Wörter mit -chen, -ung, -e (meist die) sortieren → Regel finden, Ausnahmen begründen |
| 7 | Wörter zusammensetzen | P | *die Haus + die Tür?* → *das Haus + die Tür = die Haustür* (Artikel vom letzten Wort) (N2) |

- **Stufen:** S1 *der/die* (zwei Garagen) · S2 *der/die/das* · S3 + Mehrzahl *die* · S4 *ein/eine* · S5 *kein/keine* · S6 Komposita · S7 Regeln (Profi).
- **Diagnose:** `ART_GENUS` (Genus falsch, getrennt nach Fehlerrichtung, z. B. *die* statt *der*), `ART_FEHLT`, `ART_PL` (Mehrzahl-*die* nicht erkannt), `ART_UNBEST` (*ein/eine* falsch), `KOMP_ERSTES` (Artikel vom ersten Wort des Kompositums).
- **Hilfen:** H1: Wort mit Artikel vorlesen (Hör-Erinnerung), Garage blinkt sanft. H2: Karte fährt in die richtige Garage, Satz *„Das heißt: der Stift.“*
- **Einstellungen:** Artikelfarben, Symbole, Wortauswahl nach Kiste.
- **Abnahme:** Garagen auch per Tastatur bedienbar · Farbe nie einzige Information · Komposita-Daten aus Wortliste korrekt (Test).

### W2 Mehrzahl-Werkstatt

- **Datei:** `w2_mehrzahl.html`
- **Kern:** Pluralbildung ist im Deutschen vielfältig. Statt Einzelfälle zu pauken, werden **Pluralmuster** sichtbar gemacht und geordnet: -e (*Hunde*), -en/-n (*Katzen, Blumen*), -er (*Kinder*), Umlaut + -e/-er (*Bälle, Häuser*), -s (*Autos*), keine Endung (*Lehrer*, ggf. mit Umlaut *Väter*).
- **Material:** Einzelbild ↔ Dreifach-Bild, **Pluralmuster-Häuser** (Haus mit Endung auf dem Dach), Silbenkarten.

| Nr | Form | R/P | Beschreibung |
|---|---|---|---|
| 1 | Eins oder viele? 🔇 | R | Wort hören → Einzel- oder Dreifach-Bild |
| 2 | Mehrzahl hören und wählen 🔇 | R | Bild (viele) → richtige von 3 Formen hören und wählen |
| 3 | Mehrzahl bauen | P | Wortkarte + Endungskarte (+ Umlautpunkte) zusammenschieben |
| 4 | Muster-Häuser | P | Mehrzahlwörter nach Endung sortieren |
| 5 | Mehrzahl schreiben | P | Einzahl gegeben → Mehrzahl tippen (N2) |
| 6 | Zählen und sprechen | P | *ein Apfel, zwei Äpfel* – Zahlwort + Nomen (Brücke zu Mathe) |
| 7 | Muster-Forscher (Profi) | II/III | *Fast alle die-Wörter auf -e bekommen …?* Vermuten, prüfen, Ausnahme finden |

- **Stufen:** S1 Einzahl/Mehrzahl erkennen · S2 -e/-en/-n · S3 + -er, -s · S4 Umlaut · S5 alle gemischt, schreiben.
- **Diagnose:** `PL_ENDUNG` (falsche Endung), `PL_UMLAUT` (Umlaut fehlt/zu viel), `PL_S_UEBER` (-s übergeneralisiert), `PL_DOPPELT` (Endung doppelt, *Kinderen*), `PL_ART` (Mehrzahl mit *der/das*).
- **Abnahme:** Jedes Nomen der Wortliste hat genau ein Pluralmuster oder ist als „nur Einzahl/nur Mehrzahl“ markiert; Test prüft `plural == bilde(wort, muster)`.

### W3 Verben-Werkstatt

- **Datei:** `w3_verben.html`
- **Kern:** Verben sind der Kern des Satzes. N1: Tätigkeiten erkennen (BildWort hat viele Verbbilder) und mit *ich/du/er-sie-es* verwenden. N2: Konjugation, unregelmäßige und trennbare Verben, Modalverben, Perfekt.
- **Material:** Verbkarten (gelbes Oval), **Personen-Kärtchen** (*ich, du, er, sie, es, wir, ihr, sie* – mit Strichmännchen-Symbol, eigene SVG), Endungs-Bausteine (-e, -st, -t, -en), **Satzklammer-Schiene** (zwei gelbe Plätze für *will … spielen*, *hat … gespielt*, *räumt … auf*).

| Nr | Form | R/P | Beschreibung |
|---|---|---|---|
| 1 | Was tut sie? 🔇 | R | Verb hören → Bild wählen (laufen, essen, schlafen …) |
| 2 | Tu es! (Pantomime) 👥🔇 | R/P | Kind A sieht Verbbild und spielt es vor, Kind B wählt das Verb |
| 3 | Ich, du, er | P | Person + Verbstamm + Endung bauen (*du spiel-st*) |
| 4 | Verb im Satz | P | Lückensatz mit Verbform (*Ali ___ Fußball.*) |
| 5 | Trennbare Verben | P | *aufräumen* → *Ich räume das Zimmer auf.* auf die Klammer-Schiene legen (N2) |
| 6 | Können, wollen, müssen | P | Modalverb an Position 2, Verb ans Ende (N2) |
| 7 | Was hast du gemacht? (Perfekt) | P | *haben* oder *sein*? Partizip bilden (*ge-spiel-t, ge-lauf-en*) (N2) |
| 8 | Verb-Forscher (Profi) | II/III | *Welche Verben ändern bei du/er den Vokal?* sammeln und begründen |

- **Stufen:** S1 Verben erkennen · S2 *ich/du/er* regelmäßig · S3 alle Personen · S4 *sein/haben*, unregelmäßig (*fahren – fährt*) · S5 trennbare Verben · S6 Modalverben · S7 Perfekt mit *haben* · S8 Perfekt mit *sein* · S9 Profi.
- **Diagnose:** `KONJ_PERSON` (Endung passt nicht zur Person), `KONJ_INF` (Infinitiv statt Personalform), `KONJ_VOKAL` (Vokalwechsel fehlt), `TRENN_NICHT` (trennbares Verb nicht getrennt), `KLAMMER_FALSCH` (zweiter Verbteil nicht am Ende), `HILFSV` (*haben/sein* verwechselt), `PART_FORM` (Partizip falsch, z. B. *gelauft*).
- **Hilfen:** H1: Konjugationstabelle des Verbs mit markierter Zeile; H2: Form wird gebaut und gesprochen.
- **Abnahme:** Verbtabelle (`core/grammatik.js`) für alle Verben der Wortliste vollständig und getestet (Präsens alle Personen, Partizip, Hilfsverb, trennbar ja/nein).

### W4 Wo ist die Katze? (Präpositionen)

- **Datei:** `w4_praepositionen.html`
- **Kern:** Ortsangaben verstehen und ausführen (Total Physical Response am Bildschirm), N1 als Chunk mit Dativ (*auf dem Tisch*), N2 mit Unterscheidung *Wo?* (Dativ) / *Wohin?* (Akkusativ).
- **Material:** **Szene** mit BildWort-Gegenständen (Tisch, Stuhl, Box/Kiste, Schrank, Bett, Regal) und beweglichen Dingen (Katze, Ball, Buch, Stift …). Dinge lassen sich an festgelegte Plätze ziehen (Andockpunkte für *auf, unter, neben, hinter, vor, in, zwischen, über, an*). Die Szene setzt nur BildWort-Bilder zusammen, keine eigenen Zeichnungen.

| Nr | Form | R/P | Beschreibung |
|---|---|---|---|
| 1 | Wo ist die Katze? 🔇 | R | Satz hören → Bild mit richtiger Lage wählen |
| 2 | Leg es hin! 🔇 | R | *Leg den Ball unter den Tisch.* → ausführen |
| 3 | Sag, wo es ist | P | Szene ansehen → Präposition + Artikel wählen (*Die Katze sitzt ___ ___ Stuhl.*) |
| 4 | Wo? oder Wohin? | P | Dativ/Akkusativ unterscheiden (N2) |
| 5 | Versteckspiel 👥 | P | Kind A versteckt verdeckt einen Gegenstand, Kind B fragt *Ist der Ball unter dem Bett?* (Fragen per Karten) |
| 6 | Zimmer nach Plan (Profi) | II/III | Kurzer Text beschreibt ein Zimmer → Kind richtet es ein; danach eigenen Plan für Partner bauen |

- **Stufen:** S1 *auf, unter, in* · S2 + *neben, hinter, vor* · S3 + *zwischen, über, an* · S4 *Wo?* mit Artikel im Dativ · S5 *Wohin?* Akkusativ · S6 gemischt · S7 Profi.
- **Diagnose:** `PRAEP_FALSCH`, `PRAEP_SPIEGEL` (*vor/hinter* oder *über/unter* vertauscht), `WO_WOHIN` (Fall verwechselt), `KASUS_DAT`, `KASUS_AKK`.
- **Abnahme:** Andockpunkte eindeutig (keine zwei Präpositionen für dieselbe Lage) · *vor/hinter* aus Betrachtersicht, Hinweis im Handbuch.

### W5 Satzbau-Werkstatt

- **Datei:** `w5_satzbau.html`
- **Kern:** Die Verbstellung ist das Gerüst des deutschen Satzes. Die Werkstatt folgt den Stufen der Profilanalyse (Grießhaber): Satzglieder ordnen, Verb an Position 2, Satzklammer, Umstellung, Nebensatz.
- **Material:** **Satzstreifen** mit Satzgliedkarten (Satzglieder neutral, nur **Verb gelb**, Fragewort grün, Konjunktion grau), Positionsleiste mit markiertem Platz 2 und Satzende, Satzzeichen-Karten (. ? !). Karten lassen sich ziehen oder durch Antippen der Reihe nach legen.

| Nr | Form | R/P | Beschreibung |
|---|---|---|---|
| 1 | Satz hören und legen 🔇 | P | Satz wird vorgelesen → Karten in Reihenfolge legen |
| 2 | Satz bauen zum Bild | P | Bild + Karten → sinnvollen Satz legen (mehrere Lösungen möglich, Prüffunktion) |
| 3 | Umstell-Probe | P | *Ali spielt heute Fußball.* → *Heute …* umstellen; Verb bleibt an Platz 2 (N2) |
| 4 | Fragen bauen | P | Ja/Nein-Frage (Verb an Platz 1) und W-Frage (N1 Chunk, N2 frei) |
| 5 | Satzklammer | P | Modalverb/Perfekt/trennbares Verb: zweiter Teil ans Ende (N2) |
| 6 | Weil-Sätze | P | *Ich bleibe zu Hause, weil ich krank bin.* Verb ans Ende (N2) |
| 7 | Satz-Detektiv | R | Fehlerhaften Satz finden und reparieren (N2) |
| 8 | Satz-Erfinder (Profi) 👥 | II/III | Eigene Sätze aus Karten für den Partner legen, Partner prüft und stellt um |

- **Stufen (= Grießhaber-Stufen):** S1 Zwei- und Dreiwortsätze (Subjekt – Verb – Objekt) · S2 vier Satzglieder, Ja/Nein-Fragen · S3 W-Fragen · S4 Satzklammer (Stufe 2) · S5 Umstellung (Stufe 3) · S6 Nebensatz *weil/wenn/dass* (Stufe 4) · S7 gemischt · S8 Profi.
- **Prüfung:** Ein Satz ist richtig, wenn er eine der aus der Satzvorlage **berechneten** zulässigen Stellungen hat (Vorfeld frei besetzbar, Verb an 2, Klammer, Nebensatz-Verb am Ende) – nicht nur die eine vorgelesene Reihenfolge.
- **Diagnose:** `V2_FEHLT` (Verb nicht an Platz 2), `V_ENDE_HS` (Verb im Hauptsatz am Ende), `INVERSION_FEHLT` (*Heute Ali spielt*), `KLAMMER_OFFEN` (zweiter Verbteil nicht am Ende), `NS_VERB` (Verb im Nebensatz nicht am Ende), `FRAGE_STELLUNG`, `SATZZEICHEN`.
- **Hilfen:** H1: Platz 2 leuchtet, gelbe Karte wackelt kurz. H2: Satz legt sich, wird vorgelesen.
- **Diagnose im Lehrkraftbereich:** höchste Stufe mit ≥ 80 % ohne Hilfe (Hinweis D3.12).
- **Abnahme:** Prüffunktion akzeptiert alle zulässigen Stellungen (Tabelle mit ≥ 100 Testsätzen) und lehnt typische Lernerstellungen mit richtigem Code ab.

### W6 Wer? Wen? Wem? (Fälle)

- **Datei:** `w6_faelle.html` · Kl. 3–4 · nur N2
- **Kern:** Akkusativ und Dativ über Fragen und Rollen verstehen: *Wer gibt wem was?* Artikeländerung als Signal (*der → den → dem*).
- **Material:** Szenen mit zwei bis drei Personen/Tieren aus BildWort, Satzstreifen, **Artikel-Drehscheibe** (der/den/dem, die/die/der, das/das/dem).
- **Formen:** Wer macht was? (Nominativ erkennen) · Wen siehst du? (Akkusativ nach *sehen, haben, brauchen, suchen*) · Wem gibt sie es? (Dativ nach *geben, helfen, zeigen*) · mit, bei, zu, von (Dativ-Präpositionen) · Fall-Detektiv (Fehler finden) · Profi: Regel-Tabelle selbst füllen.
- **Stufen:** S1 Nominativ/Akkusativ maskulin (*der → den*) · S2 Akkusativ alle Genera · S3 Dativ · S4 Dativ-Präpositionen · S5 gemischt · S6 Profi.
- **Diagnose:** `KASUS_AKK`, `KASUS_DAT`, `KASUS_NOM_UEBER` (immer Nominativ), `DAT_AKK` (verwechselt).

### W7 Wie ist es? (Adjektive)

- **Datei:** `w7_adjektive.html`
- **Kern:** Eigenschaften benennen, Gegensätze, Vergleichen; N2 Adjektivendungen.
- **Formen:** Gegensatz-Paare (groß – klein) 🔇 · Lies und male (*Der Hund ist braun.*) · Wer ist größer? (*groß – größer – am größten*, N2) · Der rote Ball (attributiv mit Endung, N2) · Rätsel: *Es ist rund und rot. Was ist es?* (N2, Lesen) · Profi: eigene Rätsel für Partner schreiben (Karten).
- **Stufen:** S1 Farben · S2 Gegensätze · S3 prädikativ im Satz · S4 Steigerung · S5 attributiv nach bestimmtem Artikel · S6 nach unbestimmtem Artikel · S7 Profi.
- **Diagnose:** `ADJ_GEGENSATZ`, `ADJ_STEIG`, `ADJ_ENDUNG`, `ADJ_ART_KONGR` (Endung passt nicht zu Artikel/Genus).

### W8 Lese-Werkstatt

- **Datei:** `w8_lesen.html`
- **Kern:** Leseverständnis auf Wort-, Satz- und Text-Ebene (D3.6) mit Texten **quer durch die Themen** (die Kisten haben nur je zwei Texte). Lesestrategien: Bild ansehen, Überschrift lesen, unbekanntes Wort antippen, Satz für Satz anhören, Antwort im Text zeigen.
- **Material:** Lesetext-Ansicht (Satz für Satz hervorhebbar, Wort-Hilfe per Antippen, Vorlesen), **Text zeigen**: Kind markiert die Stelle im Text, an der die Antwort steht (Prüfung über Satz-Kennung).

| Nr | Form | Ebene | Beschreibung |
|---|---|---|---|
| 1 | Wort lesen – Bild wählen | Wort | Silbenhilfe schaltbar, Blitzlesen ⏱ (N2) |
| 2 | Satz – Bild | Satz | Satz lesen → passendes von 3 Bildern (Unterschiede in Detail: Menge, Farbe, Ort) |
| 3 | Lies und mach | Satz | Anweisungen an Szene/Lesemalbild ausführen |
| 4 | Stimmt das? | Satz | Satz und Bild vergleichen |
| 5 | Text und Fragen | Text | 3–6 Fragen: Einzelinformation, Reihenfolge, Hauptaussage, Schlussfolgern (N2) |
| 6 | Wo steht das? | Text | Antwortstelle im Text antippen |
| 7 | Bildergeschichte ordnen | Text | 3–6 Bilder (aus BildWort zusammengesetzt) + Sätze in Reihenfolge |
| 8 | Lesetexte für zwei 👥 | Text | Lesetheater: zwei Rollen, abwechselnd vorlesen (keine Prüfung, Anlass zum Sprechen) |

- **Stufen:** S1 Wörter · S2 kurze Sätze · S3 längere Sätze, Lies und mach · S4 Texte 3–6 Sätze (N1) · S5 Texte 40–80 Wörter · S6 Texte 80–120 Wörter, Schlussfolgern.
- **Texte:** mindestens 40 Texte (20 je Niveau), Sachtexte und Erzähltexte gemischt, Themen der Kisten. Code schreibt sie; Lehrkräfte lesen gegen (T13 Textliste).
- **Diagnose:** `LV_LOKAL` (Einzelinformation nicht gefunden), `LV_GLOBAL` (Hauptaussage), `LV_SCHLUSS` (Schlussfolgern), `LV_REIHE` (Reihenfolge), `LV_WORT` (Wortbedeutung), Zahl der Wort-Hilfen je Text.
- **Abnahme:** Jede Frage hat eine im Text belegte Antwort (Satz-Kennung in den Daten, Test prüft Existenz) · Lesbarkeit: Satzlänge N1 ≤ 8 Wörter, N2 ≤ 14 Wörter (Test).

### W9 Schreib-Werkstatt

- **Datei:** `w9_schreiben.html`
- **Kern:** Vom Wort zum Text: Wörter richtig schreiben (lautgetreu → orthografisch), Sätze nach Muster, kleine Texte nach Mustertext (Generative Textproduktion, D3.7).
- **Material:** Anlauttastatur und ABC-Tastatur, Merkwort-Ablauf, **Wortgeländer** (Satzanfänge + Wortauswahl), Mustertext mit austauschbaren Stellen (farbig hinterlegt), Schreibfläche für den eigenen Text.

| Nr | Form | Beschreibung |
|---|---|---|
| 1 | Laute hören, Buchstaben finden | Anlaut, Inlaut, Endlaut; Lücke im Wort (N1) |
| 2 | Silben schreiben | Wort in Silben hören → Silbe für Silbe schreiben |
| 3 | Merkwort | wie Kiste, mit Wörtern aus allen Kisten |
| 4 | Rechtschreib-Tricks (N2) | Verlängern (*Hund – Hunde*), Großschreibung von Nomen (Artikelprobe), *ie*, *sch/sp/st*, Doppelkonsonant |
| 5 | Sätze nach Muster | Satzmuster + Wortwahl → eigener Satz, getippt |
| 6 | Text nach Mustertext | Mustertext lesen/hören → austauschbare Stellen neu füllen → eigener Text; Prüfung nur auf Vollständigkeit und Wörter aus der Wortliste; Text geht in die Mappe |
| 7 | Bildergeschichte schreiben (N2) | Zu 3–4 Bildern je einen Satz mit Satzanfängen (*Zuerst … Dann … Am Ende …*) |
| 8 | Meine Mappe | Eigene Texte ansehen, vorlesen lassen (Gerätestimme), Lehrkraft sieht sie im Lehrkraftbereich |

- **Stufen:** S1 Laute · S2 Silben · S3 Merkwörter N1 · S4 Sätze nach Muster · S5 Rechtschreib-Tricks · S6 Texte nach Muster · S7 Bildergeschichten.
- **Prüfung freier Texte:** Keine automatische Bewertung von Inhalt oder Stil. Die App prüft nur: alle Lücken gefüllt, Wörter aus der Wortliste richtig geschrieben (unbekannte Wörter orange unterstrichen als Frage *„Meinst du …?“*, nie als Fehler), Satzzeichen am Ende. Texte werden in der Auswertung **nicht** bewertet, nur angezeigt.
- **Diagnose:** `RS_*`-Codes (Anhang 1) aus Formen 1–5.
- **Abnahme:** Freie Texte bleiben lokal (Datenschutz T9), werden nicht über SCORM übertragen (zu groß, personenbezogen); in LearningView nur im gespeicherten Stand des Kindes.

### W10 Sprechen im Alltag (Redemittel)

- **Datei:** `w10_sprechen.html`
- **Kern:** Feste Redemittel für Schule und Alltag als Chunks (D3.4): um Hilfe bitten, etwas ausleihen, nicht verstehen, sich entschuldigen, auf die Toilette gehen, krank sein, jemanden einladen, nach dem Weg fragen.
- **Material:** **Bildergespräche**: zwei Figuren (BildWort *Kind*, *Lehrkraft* …) mit Sprechblasen, Gespräch wird vorgelesen; das Kind wählt die passende Antwort (Karte) oder spricht sie (Aufnahme).
- **Formen:** Was sagst du? (Situation → passender Satz) 🔇 · Gespräch ordnen · Lücke im Gespräch · Höflich oder nicht? (*Gib mir!* vs. *Gibst du mir bitte …?*, N2) · Rollenspiel 👥 (beide Rollen, App liest abwechselnd vor oder Kinder sprechen) · Ich verstehe nicht (Redemittel zum Nachfragen: *Kannst du das bitte wiederholen?*).
- **Stufen:** S1 Grundbedürfnisse (Toilette, Durst, Hilfe, krank) · S2 Schulsachen ausleihen, Fragen im Unterricht · S3 Spielen und Pause · S4 Gefühle und Streit lösen · S5 Einkaufen und Weg (N2) · S6 Telefon und Termine (N2).
- **Diagnose:** `SITUATION` (Redemittel passt nicht zur Situation), `HOEFLICH` (unhöfliche Variante gewählt).

---

## B4. Die gemeinsame Wortliste

Die Wortliste ist das **Herzstück** der Reihe und entsteht in Auftrag 0. Alle Apps lesen aus ihr; Grammatik wird aus ihr **berechnet**, nie in den Aufgaben von Hand geschrieben.

```json
{
  "stift": {
    "wort": "Stift", "wortart": "nomen", "genus": "m", "plural": "Stifte", "plMuster": "e",
    "silben": ["Stift"], "plSilben": ["Stif", "te"], "anlaut": "S",
    "kisten": ["k2"], "niveau": 1, "haeufigkeit": 1,
    "bild": "stift", "sprich": null,
    "gruppen": [], "neu": false,
    "beispiel": "Ich brauche einen Stift."
  },
  "spielen": {
    "wort": "spielen", "wortart": "verb", "trennbar": false, "hilfsverb": "haben",
    "praesens": ["spiele","spielst","spielt","spielen","spielt","spielen"], "partizip": "gespielt",
    "silben": ["spie","len"], "kisten": ["k12"], "niveau": 1, "bild": "spielen"
  },
  "rot": { "wort": "rot", "wortart": "adjektiv", "komparativ": "röter", "steigerbar": false, "kisten": ["k11"], "niveau": 1, "bild": "rot" }
}
```

- **Umfang (Ziel):** ca. 450 Nomen, 120 Verben, 60 Adjektive, 20 Präpositionen und Funktionswörter → ca. 650 Einträge, davon ca. 600 mit Bild.
- **Quellen der Auswahl:** gängige Grundwortschätze für die Grundschule (z. B. Grundwortschatz-Listen der Länder) und DaZ-Basiswortschätze, ergänzt um den Schulalltag. Code stellt zusammen; **Lehrkräfte geben die Liste frei** (Kontaktbogen mit Bild, Artikel, Mehrzahl, Silben, T3.3).
- `sprich`: Schreibweise nur für die Sprachausgabe, falls die Gerätestimme ein Wort falsch ausspricht (wird bei der Freigabe mit Gerätestimme geprüft).
- `gruppen`: abwählbare Wortgruppen (z. B. `schwein`, `feste_religioes`).
- `haeufigkeit`: 1 = sehr wichtig (Paket 1), 3 = Aufbau.

---

# TEIL C – Technische Vorgaben

## T1. Grundprinzipien (MUSS)

Alle Grundprinzipien aus **LERNAPPS.md T1** gelten unverändert (eine HTML-Datei pro App, offline per Doppelklick, keine Netzwerkzugriffe, Zielgeräte iPad/Android/Chromebook/Windows/Tafel, Vanilla JS, Deutsch, keine geschützten Inhalte), mit diesen Abweichungen:

1. **Dateigröße:** Ziel < 700 KB, Obergrenze **1 MB** je App (wegen der Bilder). (Festlegung Code)
2. **Bilder ausschließlich aus BildWort** (symbole.urff.app, CC BY 4.0), geholt nur in der Entwicklungsumgebung (T3.3), eingebettet nur nach Freigabe. Namensnennung in jeder App (Info-Seite) und im Handbuch.
3. **Bildformat:** WebP mit 128 px (längere Seite), Ziel ≤ 4 KB je Bild; SVG nur, wenn kleiner. Eine Kiste mit 50 Bildern bleibt so unter ca. 270 KB Bilddaten (Base64). WebP läuft auf allen Zielgeräten (Safari ab iPadOS 14). (Festlegung Code)

## T2. Projektstruktur und Build

`DAZ-Apps/` ist ein **eigenes Projekt** (eigenes Git-Repository, eigenes `dist/` und eigene GitHub-Pages-Seite). Der Kern wird aus `lernapps/` **übernommen** (Stand Commit `d87fb1d`, 2026-12-04), nicht verlinkt: Änderungen am DaZ-Kern dürfen die Mathe-Apps nie brechen. Übernommene Dateien tragen im Kopf `/* übernommen aus lernapps@d87fb1d */`; Fehlerbehebungen, die beide betreffen, werden in beiden Projekten eingetragen (Liste `docs/kern_abgleich.md`). (Festlegung Code)

```
DAZ-Apps/
├── DAZ-LERNAPPS.md
├── build.py                    # aus lernapps, erweitert: Kisten aus einer App-Logik, Wortliste, WebP-Bilder
├── core/                       # Kern aus lernapps + neue Module (T3)
│   └── components/             # aus lernapps nur: cover; neu: wordcard, dropzones, keyboard, syllables, sentencestrip, scene, reader, dialog
├── daten/
│   ├── woerter.json            # gemeinsame Wortliste (B4)
│   ├── texte/<id>.json         # Lesetexte (Kisten, W8), Satzmuster, Gespräche (W10)
│   └── kisten/k<n>.json        # Inhalt je Themenkiste: Wörter, Pakete, Satzmuster, Texte, Szene
├── apps/
│   ├── _kiste/                 # gemeinsame App-Logik aller Themenkisten (app.js, texts.json, tasks.test.js, handbuch.md)
│   ├── k0_anweisungen/ …       # je Kiste nur manifest.json (+ optional handbuch.md mit Besonderheiten)
│   └── w1_artikel/ …           # Werkstätten wie Mathe-Apps
├── assets/
│   ├── fonts/                  # Andika (Teilmenge inkl. ÄÖÜäöüß und typografischer Anführungszeichen)
│   ├── svg/                    # Eule grau/lila, Operator-Symbole, Personen-Kärtchen
│   └── bildwort/               # <id>.webp, manifest.json (Freigabe), kontaktbogen_<kiste>.html
├── tools/bildwort_holen.py     # aus symbole_holen.py, liest Begriffe aus woerter.json
├── tests/
└── dist/
```

- Manifest einer Kiste: `{"id":"k2","file":"k2_schulsachen.html","logik":"_kiste","inhalt":"kisten/k2.json", …}`. `build.py` bettet die gemeinsame Logik, den Inhalt, die benötigten Einträge der Wortliste und genau die Bilder dieser Kiste ein.
- Werkstätten listen ihre Wörter im Manifest (`"woerter": [...]`) oder als Regel (`"woerter": {"kisten": ["k0","k1",…], "max": 80}`).

## T3. Kernbibliothek

**Übernommen** aus lernapps (unverändert, soweit möglich): base, rng, speech, storage, profiles, log, engine, feedback, inputs, embed, scorm, teacher, shell, preset, link, qr, learningview, lvui, recorder, numpad (nur Lehrkraft-Zugang), Regal (`index_template.html`), Kursbaukasten, Handbuch-Pipeline.

**Anzupassen:**
- `profiles`: Lernwege N1/N2 statt F/S/Fuchs (Farben lila/grau), Nichtleser-Modus je Kind.
- `speech`: Tempo je Niveau, Silbenweise Vorlesen (🐢), Feld `sprich` aus der Wortliste, Satz-für-Satz-Vorlesen mit Hervorhebung.
- `teacher`: zusätzliche Wortliste je Kind (rezeptiv/produktiv), Mappe (W9), Satzbau-Stufe (W5), Auswahl „nur Wörter aus Kiste …“, Wortgruppen abwählen.
- `engine`: Leitner je Wort über alle Übungen einer Kiste (zusätzlich zur Stufenlogik), Freischaltung nach Lernzyklus-Phase.
- Regal: Bereiche **Themen** und **Sprache** statt Mathe-Bereichen, Niveau statt Klasse als erste Wahl der Kinderansicht (Klasse bleibt als Filter für Lehrkräfte), Prefix/Speicherschlüssel `ggs-daz:v1:…` statt `ggs-lernapps:v1:…`.

**Neu:**

| Modul | Aufgabe |
|---|---|
| `core/woerter.js` | Zugriff auf die eingebettete Wortliste, Pakete, Wortgruppen, Zufallsauswahl mit Ablenkern (gleiche Wortart, ähnlicher Anlaut, gleiche Kiste) |
| `core/grammatik.js` | Artikel- und Deklinationstabellen (Nom/Akk/Dat, bestimmt/unbestimmt/kein), Adjektivendungen, Konjugation aus Wortliste, Satzvorlagen mit Platzhaltern (`{subj:nom} {verb:3sg} {obj:akk}`) → fertige Sätze; berechnet zulässige Satzstellungen (W5) |
| `core/schreibcheck.js` | Vergleicht Eingabe und Zielwort, markiert Fehlerstellen, ordnet Fehlercodes `RS_*` zu (Groß/klein, fehlender Laut, Umlaut, Dehnung, Doppelkonsonant, Auslautverhärtung, sp/st, Buchstabendreher), erkennt „lautgetreu richtig“ |
| `components/wordcard` | Wortkarte (Bild, Artikel farbig + Symbol, Silben, Rückseite Mehrzahl mit Dreifach-Bild) |
| `components/dropzones` | Ziehen und Ablegen mit Andockzonen (Garagen, Häuser, Szene), Alternative Antippen → Ziel antippen, Tastatur |
| `components/keyboard` | Bildschirmtastatur: Anlauttabelle mit Bildern / ABC / nur vorgegebene Buchstaben; Umlaute, ß, Großschreibung |
| `components/syllables` | Silbenbögen bzw. Silbenfarben, Silbenkarten, Silben klatschen |
| `components/sentencestrip` | Satzstreifen mit Satzgliedkarten, Positionsleiste (Platz 2, Satzende), Klammer-Schiene |
| `components/scene` | Szene aus BildWort-Bildern mit Andockpunkten für Präpositionen (W4, Lies und mach) |
| `components/reader` | Leseansicht: Satzweise Hervorhebung, Wort-Hilfe, Antwortstelle markieren |
| `components/dialog` | Bildergespräch mit Sprechblasen (W10) |

### T3.1 Komponenten-Schnittstelle
Wie LERNAPPS.md T3.1 (`mount`, `setValue`, `getValue`, `on`, `cover`, `highlight`, `animate`, `destroy`).

### T3.2 Satzerzeugung (MUSS)
- Sätze in Aufgaben entstehen aus **Satzvorlagen** + Wortliste über `core/grammatik.js`. Keine Satzbildung durch Zeichenketten-Verkettung in den Apps.
- Jede Vorlage gibt Wortart, Fall und Bedingungen an (z. B. nur zählbare Nomen, nur Verben mit Akkusativobjekt, nur belebte Subjekte für *essen*). Sinnlose Sätze (*Der Stuhl isst einen Apfel.*) dürfen nicht entstehen; dazu tragen Nomen semantische Merkmale (`belebt`, `essbar`, `ort`, `tragbar` …).
- Ein Test erzeugt je Vorlage 1 000 Sätze und prüft sie gegen eine unabhängige, kleine Referenzgrammatik (Tabellen) auf Artikel, Endung und Verbform; zusätzlich geht eine Stichprobe von 200 Sätzen je App als Textliste an die Lehrkräfte.

### T3.3 Bilder aus BildWort
- `tools/bildwort_holen.py` (aus `lernapps/tools/symbole_holen.py`): liest `bild` aus `woerter.json`, holt über `https://symbole.urff.app/api/v1/symbols/<id>` bzw. `lookup?q=` SVG oder transparentes PNG, wandelt in WebP (128 px), legt `assets/bildwort/<id>.webp` und Manifesteinträge an (id, revision, Lizenz, Quelle, Bildadresse, Änderungen, `approved`).
- **Freigabe:** Kontaktbogen je Kiste/Werkstatt mit Bild, Wort, Artikel, Mehrzahl, Silben und Vorlese-Knopf. Nur `approved: true` wird eingebettet; Build bricht ab, wenn eine App ein nicht freigegebenes Bild braucht (mit Liste). Gleiches Verfahren wie bei den Mathe-Apps (dort 2026-12-02).
- Gibt es zu einem Wort mehrere Bilder, wählt das Werkzeug das „Grundrepertoire“-Bild und zeigt die anderen im Kontaktbogen als Alternative.
- BildWort liefert Synonyme (z. B. *Hunde* → *Hund*), aber **keine** Artikel, Mehrzahl oder Silben – die stehen nur in `woerter.json`.
- Abstrakte Wörter ohne gutes Bild (z. B. *gestern*, *weil*) bekommen kein Bild und kommen nur in Übungen ohne Bildzwang vor (Feld `bild: null`).

## T4. App-Manifest
Wie LERNAPPS.md T4, mit: `profiles: ["N1","N2"]`, je Modus `phase` (Lernzyklus 1–4 oder `vernetzen`), `rp` (R/P), `nichtleser: true/false`, `niveau: [1,2]`; `levels` = Wortpakete (Kisten) bzw. Grammatik-Stufen (Werkstätten); `competences` mit Lehrplanbereich statt Heftverweis; `woerter` (Werkstätten). Kein `hefte`.

## T5. Aufgabenmodell
Wie LERNAPPS.md T5 (Aufgabe, `generate`/`check`, Protokollsatz). Zusätzlich:
- Protokollsatz trägt `w` (Wort-ID) für Wortübungen und `wh` (Zahl der Wort-Hilfen).
- **Constraints MUSS:** nur freigegebene Wörter und Bilder; nur Wörter des Niveaus und der freigegebenen Pakete; Ablenker haben dieselbe Wortart und sind nie Synonyme oder Bild-Doppelgänger der Lösung (Liste `verwechselbar` in der Wortliste, z. B. *Becher/Tasse*); kein Wort zweimal pro Runde als Lösung; abgewählte Wortgruppen erscheinen nirgends.

## T6. Rundenablauf und Adaptivität
Wie LERNAPPS.md T6 (Runde N1 5 / N2 8, gestufte Rückmeldung, Sterne, Stufenvorschlag, Abstieg). Zusätzlich: Wörter mit Hilfe kommen am Rundenende in einer **anderen Übungsform** wieder; Leitner je Wort entscheidet, welche Wörter in die nächste Runde kommen (60 % unsichere, 40 % sichere Wörter).

## T7. Gestaltung
- Farben, Layout, Maskottchen (Eule grau = N2, Eule lila = N1), Animation und Ton wie LERNAPPS.md T7. (Festlegung Code: dieselbe Eule, weil viele Kinder sie aus den Mathe-Apps kennen.)
- Zusätzliche Farben: Artikel `--art-der:#2f6fb5; --art-die:#c7362f; --art-das:#2f8a4a; --art-pl:#e0a21b`, Verb `--verb:#f2c94c`, Silben `--silbe-1:#2f6fb5; --silbe-2:#c7362f` (alle schulintern änderbar, T16). Die Rückmeldefarbe bleibt Orange und ist deutlich vom Artikel-Rot zu unterscheiden (Rahmen statt Fläche).
- Schrift Andika; Wörter auf Wortkarten 36–48 px, Lesetexte 24 px (N1 28 px) mit Zeilenabstand 1,6, linksbündig, kein Blocksatz, keine Silbentrennung am Zeilenende.
- Bilder immer auf weißem Grund in einer Karte mit 8 px Rand, nie gestreckt.

## T8. Bedienung und Barrierefreiheit
Wie LERNAPPS.md T8. Zusätzlich: **Ziehen ist nie die einzige Bedienung** (immer auch Antippen → Ziel antippen und Tastatur); Bildschirmtastatur ersetzt die Gerätetastatur (Gerätetastatur nur in N2 zuschaltbar, keine Autokorrektur: `autocomplete=off autocorrect=off spellcheck=false`); jede Wortkarte hat ein `aria-label` mit Artikel und Wort.

## T9. Speicherung und Datenschutz
Wie LERNAPPS.md T9, Speicherschlüssel `ggs-daz:v1:<appId>:<profilId>`. Zusätzlich: Texte aus W9 und Aufnahmen bleiben auf dem Gerät, gehen nicht in SCORM (Suspend-Data < 4 000 Zeichen); im CSV-Export nur Zähler, keine Texte. Herkunftssprache wird **nicht** gespeichert.

## T10. Lehrkraftbereich
Wie LERNAPPS.md T10. Einstufung je Kompetenz (sicher / teilweise sicher / Förderbedarf), Fehlertypen mit Beispielen, dazu: Wortliste des Kindes (kann es erkennen / abrufen / schreiben), Mappe, Satzbau-Stufe, Empfehlung „Weiter üben in …“ (Verweis auf passende Werkstatt oder Kiste statt Heftseite).

## T11. Einbettung, Verknüpfung, Moodle, LearningView
Unverändert aus lernapps: URL-Parameter (`profil=N1|N2`, `modus`, `stufe`, `runde`, `embed`, `lock`, `seed`, `nichtleser`, zusätzlich `kiste=k2` für Werkstätten), `postMessage`-Ergebnis (`type: "ggs-daz-result"`), SCORM 1.2, Kursbaukasten, LearningView-Anbindung (alle drei Stufen).

## T12. Allgemeine Abnahmekriterien (Definition of Done)

Alle Punkte aus **LERNAPPS.md T12** (Funktion, Gestaltung, Code) gelten, mit Dateigröße nach T1 dieser Datei. Die Didaktik-Punkte werden ersetzt durch:

- [ ] Jedes Nomen erscheint mit Artikel (Text, Vorlesen, Bild-Beschriftung).
- [ ] Beide Niveaus spielbar, N1 mit automatischem Vorlesen, gelösten Beispielen, ohne Zeitspiele.
- [ ] Nichtleser-Modus: alle 🔇-Übungen ohne Lesen lösbar (E2E-Test mit ausgeblendeten Texten).
- [ ] Lernzyklus-Phasen 1–4 vorhanden und in Reihenfolge freigeschaltet (Kisten).
- [ ] Abdeck-Prinzip vorhanden (Was ist das?, Merkwort).
- [ ] Alle erzeugten Sätze grammatisch richtig (T3.2), Textliste zum Gegenlesen erzeugt.
- [ ] Nur freigegebene BildWort-Bilder, Namensnennung auf der Info-Seite.
- [ ] Ziehen überall auch durch Antippen und Tastatur ersetzbar.
- [ ] Keine Rotfärbung als Fehlersignal, keine Fehlertöne, keine Ranglisten.
- [ ] Anweisungen nur in den festgelegten Formulierungen (Liste in `core/texts.json`).

## T13. Tests
Wie LERNAPPS.md T13 (Generator-Tests 10 000 Aufgaben je Modus × Stufe × Niveau, Prüffunktions-Tests mit Fehlercodes, E2E Chromium + WebKit mit blockiertem Netz, Bildschirmfotos in vier Formaten, Größencheck, Textliste). Zusätzlich:
1. **Wortlisten-Test** (`node tests/woerter.test.js`): jedes Nomen hat Genus, Mehrzahl/Muster (und `plural == bilde(wort, muster)` oder Ausnahme markiert), `silben.join("") == wort`, Bild vorhanden und freigegeben oder `null`; jedes Verb hat sechs Präsensformen, Partizip, Hilfsverb.
2. **Grammatik-Test** (`node tests/grammatik.test.js`): Deklination, Konjugation, Satzstellungen gegen Referenztabellen; ≥ 100 Sätze für W5 mit erwarteten Fehlercodes.
3. **Schreibcheck-Test**: Tabelle typischer Lernerschreibungen (*Hunt, fater, Schule → schule, Kinda, Fahrat*) mit erwartetem Code.
4. **Vorlese-Liste**: `dist/texte/<app>_vorlesen.txt` mit allen Wörtern und Sätzen, damit Lehrkräfte die Gerätestimme auf dem iPad prüfen und Fälle für `sprich` melden.
5. **Lesetext-Test**: Satzlänge je Niveau, jede Frage mit belegter Antwortstelle, unbekannte Wörter nur mit Wort-Hilfe.

## T14. Aufträge an Code

**Auftrag 0 – Kern und Wortliste (einmalig):**
1. Projekt `DAZ-Apps/` anlegen (Git), Kern aus `lernapps@d87fb1d` übernehmen und auf N1/N2, Speicherschlüssel `ggs-daz`, DaZ-Regal anpassen; Mathe-spezifische Teile entfernen.
2. `daten/woerter.json` für die Kisten der Stufe 1 (K0–K7) und die Werkstätten W1, W3, W5, W8 erstellen (ca. 300 Einträge), `core/woerter.js`, `core/grammatik.js`, `core/schreibcheck.js` mit Tests.
3. `tools/bildwort_holen.py`, WebP-Umwandlung, Kontaktbögen; **Freigabe durch die Lehrkräfte abwarten**, dann weiter.
4. Komponenten `wordcard`, `dropzones`, `keyboard`, `syllables`, `sentencestrip` und Demo-App `z0_demo` (eine Übung „Hör genau“, eine „Der, die oder das?“, eine „Merkwort“), die Profil N1/N2, Nichtleser-Modus, Rückmeldung, Hilfen, Speichern, Lehrkraftbereich, Export, SCORM, LearningView zeigt. *(Mit Auftrag 36 entfernt; Kursbaukasten- und LearningView-Tests laufen seitdem an K2.)*

**Aufträge 1 ff. – je eine App:**
Reihenfolge Stufe 1: **K2 Schulsachen** (baut `apps/_kiste/` vollständig) → W1 → K0 → K1 → W5 → K3 → K5 → W3 → K6 → K7 → W8 → K4; dann Stufe 2 (K8–K16, W2, W4, W7, W9, W10) und Stufe 3 (K17–K19, W6). Vor jeder neuen Kiste: Wortliste ergänzen → Bilder holen → Kontaktbogen → Freigabe.

## T15. Prompt-Vorlagen für Code

**Neue Themenkiste:**
```
Lies DAZ-LERNAPPS.md. Lege die Themenkiste <ID> <Name> nach B1/B2 an:
1. Wortliste daten/woerter.json ergänzen (Artikel, Mehrzahl, Silben, Merkmale), Tests grün.
2. Bilder mit tools/bildwort_holen.py holen, Kontaktbogen erzeugen, Freigabe melden und abwarten.
3. daten/kisten/<id>.json: Pakete, Satzmuster, zwei Lesetexte je Niveau mit Fragen, Szene.
4. apps/<id>/manifest.json; Build, Generator- und E2E-Tests, Bildschirmfotos ansehen.
5. Abnahme T12 + B1 abhaken, Textliste und Vorlese-Liste erzeugen, berichten.
```

**Neue Werkstatt:** wie LERNAPPS.md T15 „Neue App“, mit DAZ-LERNAPPS.md und Wortauswahl nach B3.

## T16. Schulinterne Festlegungen (vor dem Bau klären, sonst gelten die Voreinstellungen)

| Festlegung | Voreinstellung | Betrifft |
|---|---|---|
| Artikelfarben | der blau · die rot · das grün · Mehrzahl gelb, jeweils mit Symbol | alle |
| Silbendarstellung | Silbenbögen; Silbenfarben blau/rot zuschaltbar | alle |
| Schrift | Druckschrift (Andika), gemischt groß/klein | alle |
| Großbuchstaben-Modus für Alphabetisierung | aus (zuschaltbar je Kind) | Kisten, W9 |
| Tastatur | Anlauttabelle in N1, ABC in N2 | Kisten, W9 |
| Anlauttabelle | eigene Zuordnung mit BildWort-Bildern (Liste zur Freigabe) | Kisten, W9 |
| Übersetzungen der Oberfläche in Herkunftssprachen | keine (Version 1) | alle |
| Religiöse Feste, Schweinefleisch, Alkohol | als abwählbare Wortgruppen, religiöse Feste standardmäßig aus | K7, K19 |
| Aufnahmen (Nachsprechen) | aus, Lehrkraft schaltet ein | Kisten, W10 |
| Vorlesetempo | N1 0,85 · N2 0,95 | alle |
| Zeitspiele | aus in N1, an in N2 | alle |
| SCORM-Pakete | ja, zusätzlich zu HTML | alle |
| Veröffentlichung | eigene GitHub-Pages-Seite für `DAZ-Apps/dist` | alle |

---

# Anhang

## Anhang 1 – Fehlercodes

| Code | Bedeutung |
|---|---|
| `WORT_VERWECHSELT` | anderes Wort derselben Kiste gewählt |
| `WORTFELD_FREMD` | Wort aus anderem Wortfeld |
| `ART_GENUS` | falscher Artikel (Richtung im Protokoll: z. B. `m>f`) |
| `ART_FEHLT` | Artikel weggelassen |
| `ART_PL` | Mehrzahl ohne *die* |
| `ART_UNBEST` | *ein/eine* falsch |
| `KOMP_ERSTES` | Kompositum: Artikel vom ersten Wort |
| `PL_ENDUNG` · `PL_UMLAUT` · `PL_S_UEBER` · `PL_DOPPELT` | Mehrzahl: Endung, Umlaut, -s übergeneralisiert, Endung doppelt |
| `KONJ_PERSON` · `KONJ_INF` · `KONJ_VOKAL` | Verbform: Person, Infinitiv statt Personalform, Vokalwechsel |
| `TRENN_NICHT` · `KLAMMER_FALSCH` · `KLAMMER_OFFEN` | trennbares Verb / Satzklammer |
| `HILFSV` · `PART_FORM` | Perfekt: Hilfsverb, Partizip |
| `V2_FEHLT` · `V_ENDE_HS` · `INVERSION_FEHLT` · `NS_VERB` · `FRAGE_STELLUNG` | Satzbau |
| `KASUS_AKK` · `KASUS_DAT` · `KASUS_NOM_UEBER` · `DAT_AKK` | Fälle |
| `PRAEP_FALSCH` · `PRAEP_SPIEGEL` · `WO_WOHIN` | Präpositionen |
| `ADJ_GEGENSATZ` · `ADJ_STEIG` · `ADJ_ENDUNG` · `ADJ_ART_KONGR` | Adjektive |
| `RS_GROSS` · `RS_LAUT_FEHLT` · `RS_UMLAUT` · `RS_DEHNUNG` · `RS_DOPPEL` · `RS_AUSLAUT` · `RS_SP_ST` · `RS_DREHER` · `RS_LAUTGETREU` | Rechtschreibung (`RS_LAUTGETREU` = lautgetreu richtig, orthografisch falsch) |
| `LV_LOKAL` · `LV_GLOBAL` · `LV_SCHLUSS` · `LV_REIHE` · `LV_WORT` | Leseverständnis |
| `SATZZEICHEN` · `SITUATION` · `HOEFLICH` | Sonstiges |

## Anhang 2 – Feste Arbeitsanweisungen (Auswahl)

*Hör zu. Tipp auf das Bild.* · *Lies. Tipp auf das Bild.* · *Zieh das Wort in die Garage.* · *Schau genau. Merk dir das Wort.* · *Schreib das Wort.* · *Leg den Satz.* · *Stimmt das?* · *Was passt nicht?* · *Lies den Text. Beantworte die Fragen.* · Rückmeldungen: *Richtig! Das ist der Stift.* · *Schau noch einmal genau hin.* · *Hör noch einmal.* · *So heißt es: …*

## Anhang 3 – Didaktische Bezugsquellen

- MSB NRW: Lehrplan Deutsch für die Grundschule (2021); KMK: Bildungsstandards Deutsch Primarbereich (2022).
- Europarat: Gemeinsamer europäischer Referenzrahmen für Sprachen (Begleitband 2020).
- Grießhaber, W.: Profilanalyse – Sprachstandsdiagnose im Deutschen als Zweitsprache (Satzbau-Stufen).
- Rösch, H.: Deutsch als Zweit- und Fremdsprache (Grundlagen, Wortschatz- und Grammatikarbeit); DaZ-Didaktik in der Grundschule.
- Kniffka, G. / Gibbons, P.: Scaffolding – Sprachförderung im Fachunterricht; Gibbons: Unterrichtsgespräche und das Erlernen neuer Register.
- Belke, G.: Mehrsprachigkeit im Deutschunterricht; Generative Textproduktion.
- Kühn, P. / Ulrich, W.: Wortschatzarbeit (Lernzyklus: Bedeutung erschließen, vernetzen, festigen, anwenden).
- Rosebrock, C. & Nix, D.: Grundlagen der Lesedidaktik (Mehrebenenmodell des Lesens).
- Jeuk, S.: Deutsch als Zweitsprache in der Schule (Erwerbsverläufe, Kasus- und Genuserwerb).
- Hattie, J. & Timperley, H.: The Power of Feedback; Lyster/Ranta: korrektives Feedback (Recast).
- BildWort (symbole.urff.app): frei verwendbare Symbole, CC BY 4.0.
