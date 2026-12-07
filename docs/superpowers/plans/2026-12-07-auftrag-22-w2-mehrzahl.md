# Auftrag 22 – W2 Mehrzahl-Werkstatt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w2_mehrzahl.html` – Pluralmuster sichtbar machen: Eins oder viele, Mehrzahl hören und wählen, Mehrzahl bauen (Endung + Umlautpunkte), Muster-Häuser, Mehrzahl schreiben, Zählen und sprechen, Muster-Forscher.

**Architecture:** Eigenständige Werkstatt wie W1/W3: `apps/w2_mehrzahl/` mit `data.js` (`LA.w2`: Häuser, Muster eines Worts, Stufen, Bauen/Prüfen, Zählform, Forscher-Regeln), `app.js` (Übungen, Rahmen wie W1 `modus()`), `texts.json`, `app.css`, `manifest.json`, `tasks.test.js`. Die Mehrzahl-Fehlerdiagnose (`pluralFehler`, `fehlformen`) wandert aus `apps/_kiste/app.js` in `core/grammatik.js` (DaZ-Kommentar, `kern_abgleich`), damit Kisten und W2 dieselbe Diagnose nutzen. Bilder: nur freigegebene; Dreifach-Bild = Symbol dreimal.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 W2, T12, T13, Anhang 1. Kern: `main` @ d4d6aa5.

## Global Constraints

- Datei `w2_mehrzahl.html`, Kennung `w2`, Regal „sprache“, Klassen 1–4.
- Stufen: S1 Einzahl/Mehrzahl erkennen · S2 -e/-en/-n · S3 + -er, -s · S4 Umlaut · S5 alle gemischt, schreiben · S6 Muster-Forscher (Profi, nur S). N1 (F): S1–S3, N2 (S): alle.
- Häuser (Endung auf dem Dach): `e` (-e), `n` (-n/-en), `er` (-er), `s` (-s), `0` (keine Endung); Umlaut ist ein Zusatz (Punkte), kein eigenes Haus. Muster `x` (Busse, Freundinnen) nur in Eins oder viele / Hören / Schreiben.
- Übungen: 1 Eins oder viele? (R, 🔇, S1–S5) · 2 Mehrzahl hören und wählen (R, 🔇, S2–S5) · 3 Mehrzahl bauen (P, S2–S5) · 4 Muster-Häuser (P, S2–S5) · 5 Mehrzahl schreiben (P, N2, S5) · 6 Zählen und sprechen (P, S2–S5) · 7 Muster-Forscher (Profi, S6).
- Fehlercodes nur: PL_ENDUNG, PL_UMLAUT, PL_S_UEBER, PL_DOPPELT, PL_ART (Mehrzahl mit der/das); dazu RS_GROSS beim Schreiben.
- Wortvorrat (Manifest): ~100 Nomen mit Bild und Mehrzahl, ausgewogen über die Häuser, ohne nurEinzahl/nurMehrzahl, ohne `bildMehrere`/`ohneMehrzahl` einer Kiste, ohne Komposita-Teilwörter; Dateigröße < 1 MB. N1 nur Niveau 1.
- Hilfen: H1 Einzahl und Haus vorlesen/zeigen („Ball – Haus -e mit Punkten“), Auswahl auf zwei; H2 Lösung wird gezeigt und gesprochen „Das heißt: die Bälle.“

## Review Focus

1. Jede angebotene Fehlform ist wirklich falsch und hat einen PL_*-Code; die richtige Form ist nie doppelt (Knie/Knie, Lehrer/Lehrer: Einzahl = Mehrzahl) – Test über alle Wörter.
2. Bauen: Stamm + Umlaut + Endung ergibt genau `plural`; Umlautpunkte nur, wo ein umlautfähiger Vokal ist; „Kinderen“ → PL_DOPPELT – Test.
3. Häuser je Stufe nur mit Wörtern, deren Haus angeboten wird; jede Stufe füllt eine Runde – Test.
4. Zählen: Zahlwort 2–5 mit Mehrzahl, nie „ein Äpfel“; Ablenker „drei Apfel“ (Einzahl) und eine Fehlform – Test.
5. Forscher: Regel aus den Daten belegt (die + -e → -n; der/das auf -er/-el/-en → keine Endung; Vokal am Ende → -s), Ausnahmen echt – Test.

---

### Task 1: Kern-Diagnose und data.js
**Files:** `core/grammatik.js`, `apps/_kiste/app.js`, `tests/grammatik.test.js`, `apps/w2_mehrzahl/data.js`, `apps/w2_mehrzahl/manifest.json` (Wortliste), `apps/w2_mehrzahl/tasks.test.js`.
- `LA.grammatik.pluralFehler(antwort, e) → code|null`, `LA.grammatik.pluralFehlformen(e, rng) → [2 Formen]` (verhaltensgleich mit der Kisten-Version).
- `LA.w2`: `HAEUSER`, `haus(id)`, `mitUmlaut(id)`, `stufePasst(level, id)`, `bau(id, endung, umlaut) → Form`, `pruefeForm(form, id) → {ok, errorCode}`, `zaehl(n, id)`, `REGELN`, `regelVon(id)`.
- [ ] Tests (Abnahme: jedes Nomen der Wortliste hat genau ein Muster oder nurEinzahl/nurMehrzahl, `plural == bildePlural`; Wortvorrat-Regeln; Häuser; Bauen; Zählform; Regeln) RED → GREEN; `node apps/_kiste/tasks.test.js` für alle Kisten grün. Commit `feat(w2): Mehrzahl-Daten und gemeinsame Mehrzahl-Diagnose`.

### Task 2: App (Übungen, Texte, Gestaltung)
**Files:** `apps/w2_mehrzahl/app.js`, `texts.json`, `app.css`, `manifest.json`, `tasks.test.js`.
- [ ] Generator-Tests je Übung × Stufe × Lernweg (Lösung richtig, Codes aus Anhang 1, Nichtleser nur 🔇-Übungen), RED → GREEN; Build. Commit `feat: Mehrzahl-Werkstatt W2 (Übungen)`.

### Task 3: E2E, README, Abnahme
**Files:** `tests/e2e_w2.js`, `apps/w2_mehrzahl/README.md`, `README.md`.
- [ ] Je Übung und Stufe eine Runde N1/N2 (richtig/falsch/Hilfe 1/Hilfe 2), Häuser per Tastatur, Nichtleser, Layout vier Formate; `./test.sh w2_mehrzahl --shots --webkit`, alle anderen Apps grün. Commit `feat: Mehrzahl-Werkstatt W2`.
