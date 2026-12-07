# Auftrag 30 – Werkstatt W6 Wer? Wen? Wem? (Fälle) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w6_faelle.html` – Akkusativ und Dativ über Fragen und Rollen (*Wer gibt wem was?*), Artikeländerung als Signal (*der → den → dem*); Kl. 3–4, nur N2.

**Architecture:** Eigene Werkstatt nach dem Muster W7 (`data.js` = `LA.w6` Daten und Prüfung, `app.js` = Übungen, `app.tests.js` aus `tasks.test.js`). Nur vorhandene Wörter mit Bild (keine neuen Bilder). Artikel aus `core/grammatik.js` (`artikel(genus, kasus, art)`).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 Zeile W6, B3 W6, Anhang 1 (Fehlercodes). Kern: `main` @ a25a54e.

## Global Constraints

- Datei `w6_faelle.html`, Kennung `w6`, Klassen 3–4, Regal „sprache“, alle Übungen `profiles: ["S"]`.
- Stufen: S1 Nominativ/Akkusativ maskulin (der → den) · S2 Akkusativ alle Genera · S3 Dativ · S4 Dativ-Präpositionen · S5 gemischt · S6 Profi.
- Übungen: Wer macht was? · Wen siehst du? (sehen, haben, brauchen, suchen) · Wem gibt sie es? (geben, helfen, zeigen) · mit, bei, zu, von · Fall-Detektiv · Profi: Regel-Tabelle selbst füllen.
- Diagnose: `KASUS_AKK`, `KASUS_DAT`, `KASUS_NOM_UEBER` (immer Nominativ), `DAT_AKK` (verwechselt).
- Material: Artikel-Drehscheibe (der/den/dem, die/die/der, das/das/dem) als Hilfe 1.

## Review Focus

1. Jede falsche Karte bekommt den passenden Code (Nominativ gewählt → KASUS_NOM_UEBER, Akk/Dat vertauscht → DAT_AKK) – Test je Genus/Fall.
2. Wer macht was? nie mehrdeutig: mindestens ein maskulines Nomen, Fall eindeutig am Artikel – Test.
3. Präpositionen mit Verschmelzung (zum/zur, nie „zu dem“; bei/von nur ohne Verschmelzung) – Test.
4. Fall-Detektiv: genau ein falsches Wort, Korrektur grammatisch – Test.
5. Sätze natürlich (kein „Lea zeigt dem Hund ihr Bild“) – Lektüre, Review.

---

### Task 1: Daten und Prüfung (`data.js`, `tasks.test.js`)
### Task 2: Übungen, Manifest, Texte, CSS (`app.js`, `app.tests.js`), E2E, README
