# DaZ-Lernapps (GGS Niederkassel)

Lernapps für Deutsch als Zweitsprache in der Grundschule: Themenkisten (Wortfelder) und Sprach-Werkstätten auf zwei Niveaus (N1 Ankommen, N2 Ausbauen). Bilder aus BildWort (symbole.urff.app, CC BY 4.0).

Arbeitsgrundlage: `DAZ-LERNAPPS.md`. Technisches Vorbild und Herkunft des Kerns: `../lernapps` (Stand `d87fb1d`, siehe `docs/kern_abgleich.md`).

## Bauen und testen

```bash
python3 build.py <app> --scorm      # dist/<datei>.html und SCORM-Paket
python3 build.py --all --scorm      # alle Apps, Regal, Sammel-ZIPs
./test.sh <app> [--shots] [--webkit]
```

Browser-Tests brauchen Playwright; Pfade stehen in `tests/env.local.sh`.

Veröffentlichung: GitHub Pages unter `https://bingenberger.github.io/DAZ-Apps/` (`WEB` in `build.py`, Ziel der Direktlinks und QR-Codes).
Die Action `.github/workflows/pages.yml` baut bei jedem Push auf `main` alle Apps (`python3 build.py --all --scorm`), prüft sie mit
`tests/ohne_browser.sh` (alle Tests ohne Browser) und veröffentlicht `dist/` ohne `dist/texte/`; Pull Requests werden nur gebaut und geprüft.
`dist/` wird nie committet. Vorschaubilder und E2E-Tests (Playwright) laufen nur lokal. Einmalig nötig: Settings → Pages → Source „GitHub Actions“.

## Stand Auftrag 0 (2026-12-05)

Fertig: Kern aus `lernapps@d87fb1d` mit DaZ-Anpassungen (Lernwege N1/N2, Speicherbereich `ggs-daz`, Regal mit Niveauwahl und den Bereichen Themen/Sprache),
Wortliste `daten/woerter.json` (339 Einträge, Kisten K0–K7) mit Anlauttabelle, Grammatik- und Schreibprüfung, BildWort-Pipeline
(350 Bilder geprüft und am 2026-12-05 freigegeben), Komponenten Wortkarte, Silben, Ziehen und Ablegen, Bildschirmtastatur, Satzstreifen,
die Demo-App `z0_demo` wurde mit Auftrag 36 entfernt. Alle Tests einer App: `./test.sh k2_schulsachen --shots --webkit`, dazu `tests/e2e_learningview.js`,
`tests/e2e_baukasten.js`, `tests/e2e_komponenten.js`, `tests/e2e_regal.js` (jeweils mit `--webkit`).

## Stand Auftrag 15 (2026-12-06)

Themenkiste **K10 Tiere** (`dist/k10_tiere.html`, Inhalt `daten/kisten/k10.json`): *Das ist ein Hund. Der Hund bellt laut.* → *Der Igel frisst gern Schnecken.*,
Lesetexte „Am Bauernhof“ und „Der Igel“ (Sachtext). Tests: `./test.sh k10_tiere --shots --webkit`.
Themenkiste **K11 Farben, Formen und Eigenschaften** (`dist/k11_farben.html`, Inhalt `daten/kisten/k11.json`): *Der Ball ist rot.* → *Der große Ball ist rot, der kleine ist blau.*,
Lesetexte „Lies und male“ (mit Lesemalblatt in „Lies und mach“) und „Das Rätselbild“. Tests: `./test.sh k11_farben --shots --webkit`.
Themenkiste **K12 Spielen und Freizeit** (`dist/k12_spielen.html`, Inhalt `daten/kisten/k12.json`): *Ich spiele mit dem Ball.* → *Am Nachmittag fahre ich Fahrrad.*,
Lesetexte „Auf dem Spielplatz“ und „Das Ballspiel“, Lies und mach auf einer Spielplatz-Szene. Tests: `./test.sh k12_spielen --shots --webkit`.
Themenkiste **K13 Gesundheit und Körperpflege** (`dist/k13_gesundheit.html`, Inhalt `daten/kisten/k13.json`): *Ich wasche meine Hände.* → *Mit Bauchschmerzen bleibe ich zu Hause.*,
Lesetexte „Beim Arzt“ und „Gesund bleiben“. Tests: `./test.sh k13_gesundheit --shots --webkit`.
Themenkiste **K14 Zeit und Tageslauf** (`dist/k14_zeit.html`, Inhalt `daten/kisten/k14.json`): *Heute ist Montag.* → *Um sieben Uhr stehe ich auf.*,
Lesetexte „Mein Tag“ und „Ein Tag am Wochenende“. Tests: `./test.sh k14_zeit --shots --webkit`.

Themenkiste **K15 Wetter und Jahreszeiten** (`dist/k15_wetter.html`, Inhalt `daten/kisten/k15.json`): *Heute scheint die Sonne.* → *Im Herbst fallen die Blätter von den Bäumen.*,
Lesetexte „Das Wetter heute“ und „Im Winter“. Tests: `./test.sh k15_wetter --shots --webkit`.

Themenkiste **K16 Stadt, Verkehr, Wege** (`dist/k16_stadt.html`, Inhalt `daten/kisten/k16.json`): *Die Ampel ist rot.* → *An der Ampel gehe ich links.*,
Lesetexte „Mein Schulweg“ und „Wege beschreiben“. Tests: `./test.sh k16_stadt --shots --webkit`.

Themenkiste **K17 Einkaufen und Geld** (`dist/k17_einkaufen.html`, Inhalt `daten/kisten/k17.json`): *Ich möchte ein Brot.* → *Wie viel kostet die Banane im Laden?*,
Lesetexte „Einkaufen mit Mama“ und „Der Einkaufszettel“. Tests: `./test.sh k17_einkaufen --shots --webkit`.

Themenkiste **K18 Natur und Pflanzen** (`dist/k18_natur.html`, Inhalt `daten/kisten/k18.json`): *Die Blume ist rot.* → *Die Pflanze braucht jeden Tag Wasser und Licht.*,
Lesetexte „Im Wald“ und „Eine Bohne wächst“. Tests: `./test.sh k18_natur --shots --webkit`.

Themenkiste **K19 Feste, Feiern und Berufe** (`dist/k19_feste.html`, Inhalt `daten/kisten/k19.json`): *Der Bäcker backt Brot.* → *Heute habe ich Geburtstag. Ich lade Mira ein.*,
Lesetexte „Die Einladung“ und „Wer arbeitet wo?“; religiöse Feste als Wortgruppe, voreingestellt aus. Tests: `./test.sh k19_feste --shots --webkit`.

Werkstatt **W2 Mehrzahl-Werkstatt** (`dist/w2_mehrzahl.html`, siehe `apps/w2_mehrzahl/README.md`): Eins oder viele?, Mehrzahl hören und wählen, Mehrzahl bauen,
Muster-Häuser, Mehrzahl schreiben, Zählen und sprechen, Muster-Forscher. Tests: `./test.sh w2_mehrzahl --shots --webkit`.

Werkstatt **W4 Wo ist die Katze?** (`dist/w4_praepositionen.html`, siehe `apps/w4_praepositionen/README.md`): Wo ist die Katze?, Leg es hin!, Sag, wo es ist,
Wo? oder Wohin?, Versteckspiel (zu zweit), Zimmer nach Plan. Tests: `./test.sh w4_praepositionen --shots --webkit`.

Werkstatt **W7 Wie ist es?** (`dist/w7_adjektive.html`, siehe `apps/w7_adjektive/README.md`): Lies und male, Gegensatz-Paare, Wie ist es?,
Rätsel, Wer ist größer?, Der rote Ball, Rätsel für Partner (zu zweit). Tests: `./test.sh w7_adjektive --shots --webkit`.

Werkstatt **W6 Wer? Wen? Wem?** (`dist/w6_faelle.html`, nur N2, siehe `apps/w6_faelle/README.md`): Wer macht was?, Wen siehst du?, Wem gibt sie es?,
mit/bei/zu/von, Fall-Detektiv, Regel-Tabelle (Profi); Hilfe 1 zeigt die Artikel-Drehscheibe. Tests: `./test.sh w6_faelle --shots --webkit`.

Werkstatt **W9 Schreib-Werkstatt** (`dist/w9_schreiben.html`, siehe `apps/w9_schreiben/README.md`): Laute hören, Silben schreiben, Merkwort,
Sätze nach Muster, Rechtschreib-Tricks, Text nach Mustertext, Bildergeschichte, Meine Mappe. Tests: `./test.sh w9_schreiben --shots --webkit`.

Werkstatt **W10 Sprechen im Alltag** (`dist/w10_sprechen.html`, siehe `apps/w10_sprechen/README.md`): Was sagst du?, Gespräch ordnen,
Lücke im Gespräch, Höflich oder nicht?, Ich verstehe nicht, Rollenspiel zu zweit – Bildergespräche mit der Kern-Komponente `dialog`. Tests: `./test.sh w10_sprechen --shots --webkit`.

## Stand Auftrag 14 (2026-12-06)

Themenkiste **K9 Wohnen** (`dist/k9_wohnen.html`, Inhalt `daten/kisten/k9.json`): *Das ist mein Bett.* → *Heute räume ich mein Zimmer auf.*,
Lesetexte „Mein Zimmer“ und „Wir räumen auf“. Tests: `./test.sh k9_wohnen --shots --webkit`.

## Stand Auftrag 13 (2026-12-06)

Themenkiste **K8 Küche und Mahlzeiten** (`dist/k8_kueche.html`, Inhalt `daten/kisten/k8.json`): *Ich brauche einen Löffel.* → *Ich schenke Milch ins Glas ein.*,
Lesetexte „Den Tisch decken“ und „Ein Rezept: Pfannkuchen“. Erste Kiste der Stufe 2 (neue Bilder per Kontaktbogen freigegeben).
Tests: `./test.sh k8_kueche --shots --webkit`.

## Stand Auftrag 12 (2026-12-06)

Themenkiste **K4 Familie** (`dist/k4_familie.html`, Inhalt `daten/kisten/k4.json`): *Das ist meine Mama. Ich habe zwei Brüder.* → *Mein Bruder ist älter als ich.*,
Lesetexte „Meine Familie“ (Noah mit zwei Mamas) und „Ein Familienfest“; verschiedene Familienformen ohne Vorgabe. Damit ist Stufe 1 vollständig.
Tests: `./test.sh k4_familie --shots --webkit`.

## Stand Auftrag 11 (2026-12-06)

Werkstatt **W8 Lese-Werkstatt** (`dist/w8_lesen.html`, siehe `apps/w8_lesen/README.md`): Wort und Bild (Blitzlesen in N2), Satz und Bild, Stimmt das?,
Lies und mach, Text und Fragen (40 Texte, Antwortstellen geprüft), Wo steht das?, Bildergeschichten ordnen, Lesetheater für zwei.
Tests: `./test.sh w8_lesen --shots --webkit`.

## Stand Auftrag 10 (2026-12-06)

Themenkiste **K7 Essen und Trinken** (`dist/k7_essen.html`, Inhalt `daten/kisten/k7.json`): Obst, Gemüse, Essen, Getränke, *lecker/süß/sauer/satt/hungrig*;
*Ich mag keinen Käse.* → *Ich esse ein Brot mit Käse.*; Lesetexte „Das Pausenbrot“ und „Wir machen Obstsalat“; Wortgruppe „Schweinefleisch (Schinken)“ im Lehrkraftbereich abwählbar.
Tests: `./test.sh k7_essen --shots --webkit`.

## Stand Auftrag 9 (2026-12-06)

Themenkiste **K6 Kleidung** (`dist/k6_kleidung.html`, Inhalt `daten/kisten/k6.json`): Kleidung N1/N2, *Ich trage eine Hose.* → *Heute ziehe ich eine Mütze an.*,
Lesetexte „Was ziehe ich an?“ und „Der verlorene Handschuh“. Kisten-Logik: Wörter mit Bindestrich (*T-Shirt*) werden gewählt statt getippt.
Tests: `./test.sh k6_kleidung --shots --webkit`.

## Stand Auftrag 8 (2026-12-05)

Werkstatt **W3 Verben-Werkstatt** (`dist/w3_verben.html`, siehe `apps/w3_verben/README.md`): Was tut sie?, Tu es! (Pantomime zu zweit), Ich, du, er
(Personen-Kärtchen + Stamm + Endung), Verb im Satz, trennbare Verben, Modalverben, Perfekt (*hat/ist* + Partizip), Verb-Forscher – 9 Stufen, N1: Stufen 1–2.
Tests: `./test.sh w3_verben --shots --webkit`.

## Stand Auftrag 7 (2026-12-05)

Themenkiste **K5 Mein Körper** (`dist/k5_koerper.html`): Körperteile und Sinne (*Das ist die Nase. Ich habe zwei Augen.* → *Heute tut mein Knie weh. Mit den Ohren höre ich die Musik.*).
Neu im Kern: Artikel *mein* (mein/meine/meinen/meinem/meiner); *weh* steht als Satzklammer am Satzende. Kein „Lies und mach“.
Lesetexte: N1 „Simon sagt …“, „Das bin ich“; N2 „Beim Sport“, „Unsere Sinne“. Text- und Vorlese-Liste: `dist/texte/k5_textliste.txt`, `dist/texte/k5_vorlesen.txt` – bitte gegenlesen.
Tests: `./test.sh k5_koerper --shots --webkit`.

## Stand Auftrag 6 (2026-12-05)

Themenkiste **K3 Schulhaus und Schultag** (`dist/k3_schulhaus.html`): Räume, Personen, Fächer, Pause (*Ich gehe auf die Toilette.* → *In der zweiten Stunde haben wir Sport.*).
„Lies und mach“ (nur N2) bringt Personen in Räume der Schule. Lesetexte: N1 „Wo ist die Turnhalle?“, „Die Pause“; N2 „Leas Stundenplan“, „Der Ausflug“.
Text- und Vorlese-Liste: `dist/texte/k3_textliste.txt`, `dist/texte/k3_vorlesen.txt` – bitte gegenlesen. *klingeln* steht ohne Bild nur in den Texten (Bild bräuchte eine Freigabe).
Tests: `./test.sh k3_schulhaus --shots --webkit`.

## Stand Auftrag 5 (2026-12-05)

Werkstatt **W5 Satzbau-Werkstatt** (`dist/w5_satzbau.html`, siehe `apps/w5_satzbau/README.md`): Satz hören und legen, Satz bauen zum Bild,
Fragen bauen (mit Satzzeichen), Satzklammer, Umstell-Probe, Weil-Sätze, Satz-Detektiv, Satz-Erfinder in 8 Stufen nach Grießhaber (N1: Stufen 1–3).
Im Lehrkraftbereich steht je Kind die höchste sicher gebaute Satzbau-Stufe – ein Hinweis, keine Sprachstandsdiagnose.
Tests: `./test.sh w5_satzbau --shots --webkit`.

## Stand Auftrag 4 (2026-12-05)

Themenkiste **K1 Ich und du** (`dist/k1_ich_und_du.html`): begrüßen, sich vorstellen, Gefühle. Erste Kiste mit Adjektiven und Funktionswörtern
in den Wortpaketen (hallo, danke, ja, froh, traurig, müde …); Sätze *Ich heiße Lea. Wie heißt du? Ich bin froh.* → *Ich bin traurig, weil mein Freund nicht kommt.*
(Satzstreifen: Hauptsatz steht fest davor, Verb am Ende). Lesetexte: N1 Steckbriefe (Lea, Noah), N2 Briefe neuer Kinder (Ali, Sara).
„Stimmt das?“ zeigt als falsches Bild jetzt nur Wörter, die in denselben Satz passen (gilt für alle Kisten).
Text- und Vorlese-Liste: `dist/texte/k1_textliste.txt`, `dist/texte/k1_vorlesen.txt` – bitte gegenlesen. Tests: `./test.sh k1_ich_und_du --shots --webkit`.

## Stand Auftrag 3 (2026-12-05)

Themenkiste **K0 Arbeitsanweisungen** (`dist/k0_arbeitsanweisungen.html`): die erste Kiste mit Verben in den Wortpaketen (lesen, ankreuzen, unterstreichen …),
Anweisungen als Satzübungen („Kreuze das Bild an.“, „Unterstreiche alle Nomen.“) und die neue Übung **Mini-Aufgaben** (Anweisung lesen oder hören und auf
einem Mini-Arbeitsblatt ausführen). „Lies und mach“ (Szene) gibt es in K0 nicht. Die Kisten-Logik kann jetzt Verben, Aufforderungssätze und kisteneigene
Übungen (siehe `apps/_kiste/README.md`). Text- und Vorlese-Liste: `dist/texte/k0_textliste.txt`, `dist/texte/k0_vorlesen.txt` – bitte gegenlesen.
Tests: `./test.sh k0_arbeitsanweisungen --shots --webkit`.

## Stand Auftrag 2 (2026-12-05)

Werkstatt **W1 Artikel-Werkstatt** (`dist/w1_artikel.html`, siehe `apps/w1_artikel/README.md`): Garagen-Spiel, Artikel-Memory,
Welcher Artikel fehlt?, Ein/eine – der/die/das, Kein/keine, Wörter zusammensetzen, Regel-Detektiv in 7 Stufen (N1: Stufen 1–3).
Die Wortliste hat jetzt Komposita mit `teile` und 11 Teilwörter ohne Bild. Tests: `./test.sh w1_artikel --shots --webkit`.

## Stand Auftrag 1 (2026-12-05)

Themenkiste **K2 Schulsachen** (`dist/k2_schulsachen.html`) aus der gemeinsamen Kisten-Logik `apps/_kiste/` (siehe `apps/_kiste/README.md`):
17 Übungsformen in den Lernzyklus-Phasen 1–4, Wortpakete N1/N2, Satzvorlagen, Szene, Lesetexte mit Wort-Hilfen, Wortliste je Kind,
Wörter abwählen. Text- und Vorlese-Liste: `dist/texte/k2_textliste.txt`, `dist/texte/k2_vorlesen.txt` – bitte gegenlesen und gegenhören.
Tests: `./test.sh k2_schulsachen --shots --webkit`.

Offen:
- „Weiter üben in“ nennt noch nicht gebaute Apps mit ihrem Kürzel (z. B. W1, W9) – der Build meldet das als HINWEIS.
- Vorschaubilder für das Regal (`tests/vorschau.js` aus lernapps noch nicht übernommen) und `handbuch/grundlagen.md`.
- Die Sprachausgabe hängt an der deutschen Gerätestimme; ohne Stimme zeigen die Apps das Wort geschrieben (Hör-Übungen werden zu Lese-Übungen).
