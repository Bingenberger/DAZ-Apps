# Auftrag 12 – Themenkiste K4 Familie Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k4_familie.html` – Familie (*Das ist meine Mama. Ich habe zwei Brüder.* → *Mein Bruder ist älter als ich.*) mit der gemeinsamen Kisten-Logik; letzter Auftrag der Stufe 1.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Possessiv `mein` (seit K5) und `zahlwort` gibt es schon. Mama/Mutter und Papa/Vater teilen sich ein Bild → verschiedene Pakete. Keine Szene (`ohneModes: ["liesmach"]`).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 (Satzbau N1 3 / N2 4–6 Karten), B2 Zeile K4 und Inhaltliche Regeln („Familie: Wörter für vielfältige Familien (z. B. *zwei Mamas*, *bei der Oma leben*) sind möglich; Texte setzen keine bestimmte Familienform voraus.“), T12, T13, Anhang 1. Kern: `main` @ 606d0c0.

## Global Constraints

- Datei `k4_familie.html`, Kennung `k4`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz: Wörter mit Kiste k4. *alt/jung* nicht in Bildübungen (Bilder: alter Schuh, Pflanze) – nur als feste Satzkarte (*Mein Opa ist alt.*); *älter/jünger* fehlen in der Wortliste → feste Satzkarte *älter als ich*.
- Satzmuster N1 *Das ist die Oma. Das ist meine Mama. Ich habe einen Bruder. Ich habe zwei Mamas. Mein Opa ist alt. Ich besuche meine Oma. Ich wohne in einer Wohnung.* → N2 *Das sind meine Eltern. Mein Bruder ist älter als ich. Heute besuche ich meinen Onkel. Heute hat meine Oma Geburtstag. Ich wohne bei meiner Oma.*
- Lesetexte N1 „Meine Familie“, N2 „Ein Familienfest“; Erzählerfigur spricht über *ihre* Familie, andere Familienformen kommen vor (zwei Mamas / bei der Oma wohnen); keine Aussage, was eine Familie sein muss.
- Keine neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.

## Review Focus

1. *mein* richtig in allen Fällen (meine Mama, meinen Onkel, meiner Oma, meine Eltern) – Referenztest Task 1.
2. Nur-Mehrzahl-Wörter (Eltern, Geschwister, Großeltern) nie mit Einzahl-Artikel oder *ist* – Test Task 1.
3. Ähnliche Bilder (Mädchen-/Jungen-Bilder, Frau/Mann mit Kind, Familie/Eltern/Großeltern, Nachbar/Nachbarin, Feier/Geburtstag/Hochzeit, Cousin/Cousine) nie Ablenker füreinander; gleiches Bild nie im selben Paket – Test Task 1.
4. Vielfalt: mindestens ein Satz/Text mit anderer Familienform, kein Satz der Art „Jede Familie hat …“ – Test Task 1 + Lektüre.
5. *älter/jünger als ich* nur mit Geschwistern/Cousins; *alt* nur mit Oma/Opa – Test Task 1.

---

### Task 1: Inhalt K4 und App
**Files:** `daten/kisten/k4.json`, `daten/woerter.json` (verwechselbar), `apps/k4_familie/manifest.json`, `tests/kisten.test.js`.
- [ ] Test `k4: mein, Nur-Mehrzahl, älter/alt, Vielfalt, ähnliche Bilder` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k4_familie`, Build, Textliste gelesen. Commit `feat: Themenkiste K4 Familie (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k4.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k4_familie --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K4 Familie`.
