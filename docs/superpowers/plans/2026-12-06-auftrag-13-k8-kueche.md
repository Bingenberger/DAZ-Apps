# Auftrag 13 – Themenkiste K8 Küche und Mahlzeiten Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k8_kueche.html` – Küche und Mahlzeiten (*Ich brauche einen Löffel.* → *Zuerst schneide ich die Äpfel.*) mit der gemeinsamen Kisten-Logik; erster Auftrag der Stufe 2.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder sind seit 9a4d089/1b20ff6 da (freigegeben 2026-12-06). Keine Szene (`ohneModes: ["liesmach"]`) wie K4/K7. Trennbares Verb *einschenken* als Satzklammer (verb2 „ein“).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 (Satzbau N1 3 / N2 4–6 Karten), B2 Zeile K8 (Lesetexte „Den Tisch decken“ / „Ein Rezept (Pfannkuchen)“), T12, T13, Anhang 1. Kern: `main` @ 1d783be.

## Global Constraints

- Datei `k8_kueche.html`, Kennung `k8`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz: Wörter mit Kiste k8 (22 neu + schneiden, kochen, Tisch); Mehl/Zucker nur Einzahl; Frühstück/Mittagessen/Abendessen ohne Mehrzahlübung; Pfannkuchen-Bild zeigt mehrere.
- Satzmuster N1 *Das ist der Teller. Ich brauche einen Löffel. Ich esse mit der Gabel. Ich trinke aus dem Glas.* → N2 *Zuerst schneide ich die Äpfel. Dann koche ich die Nudeln. Ich schenke Milch ein. Der Topf steht auf dem Herd. Die Milch ist im Kühlschrank. Für Pfannkuchen brauche ich Mehl.*
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.

## Review Focus

1. Sinnvolle Kombinationen: trinken nur aus Tasse/Becher/Glas, essen nur mit Gabel/Löffel(/Messer nicht allein), auf dem Herd nur Topf/Pfanne, im Kühlschrank nur Kühlbares, einschenken nur Getränke – Test Task 1.
2. Stoffnamen (Mehl, Zucker, Milch, Butter) nie mit ein/eine oder Mehrzahl – Test Task 1.
3. Ähnliche Bilder (Tasse/Becher/Glas, Teller/Schüssel, Topf/Schüssel/Pfanne, Herd/Kühlschrank/Küche, Frühstück/Mittagessen/Abendessen, Mehl/Zucker) nie Ablenker füreinander – Test Task 1.
4. Satzklammer *Ich schenke Milch ein.*: „ein“ am Ende, Umstellung *Milch schenke ich ein.* richtig – E2E Task 2.
5. Lesetexte: genau eine belegte Antwort je Frage, Ablenker nicht auch wahr – Lektüre.

---

### Task 1: Inhalt K8 und App
**Files:** `daten/kisten/k8.json`, `apps/k8_kueche/manifest.json`, `tests/kisten.test.js`.
- [ ] Test `k8: sinnvolle Kombinationen, Stoffnamen, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k8_kueche`, Build, Sätze gelesen. Commit `feat: Themenkiste K8 Küche (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k8.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k8_kueche --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K8 Küche`.
