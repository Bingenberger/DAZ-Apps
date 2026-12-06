# Auftrag 14 – Themenkiste K9 Wohnen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k9_wohnen.html` – Wohnen (*Das ist mein Bett.* → *Mein Ball liegt unter dem Bett.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 6569b7d/4b6094a (freigegeben 2026-12-06). Keine Szene (`ohneModes: ["liesmach"]`) wie K4/K7/K8. Trennbares Verb *aufräumen* als Satzklammer (verb2 „auf“). N1-Verben aus vorhandenen Wörtern: schlafen, sitzen, wohnen (Kiste k9 dazu, keine neuen Bilder).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 (Satzbau N1 3 / N2 4–6 Karten), B2 Zeile K9 (Lesetexte „Mein Zimmer“ / „Wir räumen auf“), Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ 9a21c5c.

## Global Constraints

- Datei `k9_wohnen.html`, Kennung `k9`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz: Wörter mit Kiste k9 (13 neu + Haus, Wohnung, Tür, Fenster, Tisch, Stuhl, Zimmer, Küche, Regal, Treppe, aufräumen, schlafen, sitzen, wohnen).
- Satzmuster N1 *Das ist mein Bett. Mein Ball liegt unter dem Bett. Ich sitze auf dem Stuhl. Ich wohne in einem Haus.* → N2 *Heute räume ich mein Zimmer auf. Jetzt liegt mein Ball unter dem Sofa. Dann lege ich das Kissen auf das Bett. Im Bad hängt ein Spiegel an der Wand. Jetzt wohnen wir in einer Wohnung. Am Abend schlafe ich in meinem Bett.*
- Jede Satzbau-/Lücken-Vorlage setzt mindestens ein Wort der Kiste ein (sonst erscheint sie nie).
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.

## Review Focus

1. Sinnvolle Kombinationen: sitzen nur auf Stuhl/Sofa, wohnen nur in Haus/Wohnung, Ball unter Möbeln, im Bad nur Spiegel, aufräumen nur Zimmer/Schrank/Regal – Test Task 1.
2. Ähnliche Bilder (Bett/Sofa/Schlafzimmer, die Zimmer untereinander, Bad/Badewanne, Schrank/Regal/Tür) nie Ablenker füreinander – Test Task 1.
3. Satzklammer *Heute räume ich mein Zimmer auf.*: „auf“ am Ende, Umstellung richtig, Klammer-Fehler falsch – E2E Task 2.
4. Possessiv in Lücken (*mein/meine/meinen/meinem*) richtig dekliniert, falsche Karte nicht auch richtig – Test Task 1, E2E Task 2.
5. Lesetexte: genau eine belegte Antwort je Frage, Wort-Hilfe für jedes Wort außerhalb der Kiste – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K9 und App
**Files:** `daten/kisten/k9.json`, `daten/woerter.json` (k9 an schlafen/sitzen/wohnen), `apps/k9_wohnen/manifest.json`, `tests/kisten.test.js`.
- [ ] Test `k9: sinnvolle Kombinationen, Possessiv, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k9_wohnen`, Build, Sätze gelesen. Commit `feat: Themenkiste K9 Wohnen (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k9.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k9_wohnen --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K9 Wohnen`.
