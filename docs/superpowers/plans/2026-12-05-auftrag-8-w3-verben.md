# Auftrag 8 – W3 Verben-Werkstatt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w3_verben.html` – Verben erkennen, konjugieren (Person + Stamm + Endung), im Satz einsetzen, trennbare Verben und Modalverben auf der Klammer-Schiene, Perfekt (haben/sein, Partizip), Verb-Forscher.

**Architecture:** Eigenständige Werkstatt wie W5: `apps/w3_verben/` mit `data.js` (`LA.w3`: Personen, Endungen, `zerlege`, `partizipTeile`, Satzvorräte, `pruefe*`), `app.js` (Übungen), `texts.json`, `app.css`, `manifest.json`, `tasks.test.js`. Satzklammer über `LA.SentenceStrip` und `LA.grammatik.pruefeStellung`. Personen-Kärtchen als eigene SVG (Strichmännchen).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 W3, T12, T13, Anhang 1. Kern: `main` @ 47fabc6.

## Global Constraints

- Datei `w3_verben.html`, Kennung `w3`, Regal „sprache“, Klassen 1–4.
- Stufen: S1 Verben erkennen · S2 ich/du/er regelmäßig · S3 alle Personen · S4 sein/haben, unregelmäßig · S5 trennbare Verben · S6 Modalverben · S7 Perfekt mit haben · S8 Perfekt mit sein · S9 Profi. N1: S1–S2 (Tätigkeiten erkennen, ich/du/er-sie-es), N2: alle.
- Übungen: 1 Was tut sie? (R, 🔇) · 2 Tu es! (Pantomime, zu zweit, frei) · 3 Ich, du, er (Person + Stamm + Endung) · 4 Verb im Satz (Lückensatz) · 5 Trennbare Verben (N2) · 6 Können, wollen, müssen (N2) · 7 Was hast du gemacht? (N2) · 8 Verb-Forscher (Profi).
- Fehlercodes nur: KONJ_PERSON, KONJ_INF, KONJ_VOKAL, TRENN_NICHT, KLAMMER_FALSCH, HILFSV, PART_FORM (dazu V2_FEHLT/INVERSION_FEHLT aus der Stellungsprüfung).
- Hilfen: H1 Konjugationstabelle des Verbs mit markierter Zeile; H2 Form wird gebaut und gesprochen.
- Wörter nur aus Wortliste, Grundwortschatz, Namen; Bilder nur freigegebene (K0–K7, W-Listen).

## Review Focus

1. Endung/Stamm: Verben mit e-Einschub (findest, öffnet) und s-Laut (tanzt, heißt) dürfen im Baukasten nicht als „Stamm + -st“ verlangt werden – Test: `zerlege` liefert null, Generator nimmt sie nie.
2. Vokalwechsel nur dort, wo er stimmt (fahren–fährt, geben–gibt, sehen–sieht; nicht bei ich/wir) – Test über alle Verben.
3. Perfekt: Partizip aus Teilen ergibt genau `partizip` der Wortliste, Hilfsverb aus der Wortliste – Test über alle angebotenen Verben.
4. Klammer: „aufräume“-Stellung → TRENN_NICHT, zweiter Teil nicht am Ende → KLAMMER_FALSCH, Umstellungen („Jetzt steht Lea auf.“) richtig – Test.
5. Nichtleser: nur „Was tut sie?“ (mit Stimme) und Pantomime – E2E.

---

### Task 1: data.js und Verbtabelle
- [ ] Tests (Verbtabelle aller Verben vollständig; zerlege; Vokalwechsel; partizipTeile; Satzvorräte mit bekannten Wörtern; Prüffunktionen mit Codes) RED → GREEN. Commit `feat(w3): Verbdaten, Zerlegung und Prüfung`.

### Task 2: App (Übungen, Manifest, Texte, Gestaltung)
- [ ] Generator-Tests je Übung × Stufe × Lernweg (Lösung richtig, Codes aus Anhang 1), RED → GREEN; Build. Commit `feat: Verben-Werkstatt W3 (Übungen)`.

### Task 3: E2E, README, Abnahme
- [ ] `tests/e2e_w3.js`: je Übung und Stufe eine Runde N1/N2 (richtig/falsch/Hilfe 1/Hilfe 2), Pantomime zu zweit, Nichtleser, Layout vier Formate; `./test.sh w3_verben --shots --webkit`, alle anderen Apps grün. Commit `feat: Verben-Werkstatt W3`.
