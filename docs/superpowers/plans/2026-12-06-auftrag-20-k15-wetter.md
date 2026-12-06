# Auftrag 20 – Themenkiste K15 Wetter und Jahreszeiten Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k15_wetter.html` – Wetter und Jahreszeiten (*Heute scheint die Sonne.* → *Im Herbst fallen die Blätter von den Bäumen.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 98321e9 (freigegeben 2026-12-06). `wortarten: ["nomen", "adjektiv"]`: regnen/schneien teilen das Bild mit Regen/Schnee, eine Bildkarte prüfte nur das Nomen – die Verben stehen als fester Text in Sätzen und Texten. Unpersönliches *es* als fester Subjekt-Teil. Keine Szene (`ohneModes: ["liesmach"]`).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K15 (Lesetexte „Das Wetter heute“ / „Im Winter“), Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ 928b4d0.

## Global Constraints

- Datei `k15_wetter.html`, Kennung `k15`, Regal „themen“, `ohneModes: ["liesmach"]`.
- Wortschatz N1 Sonne, Regen, Schnee, Wind, Wolke, warm, kalt, Frühling, Sommer, Herbst, Winter; N2 zusätzlich Gewitter, Blitz, Nebel, Eis, Regenschirm, nass, windig, regnen, schneien.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.
- Satzbau-Kartenzahl: N1 3, N2 4; keine Adverb-Karte (sehr/immer/oft) neben einem Adjektiv; Stimmt das? nur `das_ist` (Final K14).

## Review Focus

1. Ähnliche Bilder (Wolkenbilder Regen/Schnee/Gewitter/Wolke, Gewitter/Blitz, Sonne/Sommer, Schirm/Sommer, Schnee/Winter/kalt/Eis, Wind/Herbst, nass/Regen) nie Ablenker füreinander, auch in Lesetext-Fragen – Test Task 1.
2. Unpersönliches *es*: *Heute regnet … / Im Winter schneit es in den Bergen.* – *es* direkt nach dem Verb oder vorn – Referenz Task 1.
3. Artikel: *bei Gewitter*, *zu Eis* ohne Artikel; *im Herbst/im Nebel* nie als Lücke – Referenz Task 1.
4. Jede Vorlage erscheint (Slot-Wort im Paket), Stimmt das? kann „nein“ – Test Task 1.
5. Lesetexte: eine belegte Antwort je Frage, Wort-Hilfe ohne falsches Bild (Blätter ≠ Blatt Papier) – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K15 und App
**Files:** `daten/kisten/k15.json`, `apps/k15_wetter/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1 `das_ist`, `heute_scheint` „Heute scheint die Sonne.“, `heute_weht` „Heute weht der Wind.“, `es_ist` „Es ist kalt.“, `ich_sehe` „Ich sehe die Wolke.“, `ich_mag` „Ich mag den Sommer.“, `ist_schoen` „Der Frühling ist schön.“; N2 `fruehling_regnet` „Im Frühling regnet es viel.“, `winter_schneit` „Im Winter schneit es in den Bergen.“, `herbst_fallen` „Im Herbst fallen die Blätter von den Bäumen.“, `sommer_warm` „Im Sommer ist es warm.“, `herbst_windig` „Im Herbst ist es windig.“, `regen_nass` „Nach dem Regen ist die Straße nass.“, `gewitter_bleiben` „Bei Gewitter bleiben wir im Haus.“, `blitz_sehe` „Bei Gewitter sehe ich einen Blitz.“, `nebel_sehe` „Im Nebel sehe ich nicht viel.“, `eis_wird` „Im Winter wird das Wasser zu Eis.“, `schirm_nehme` „Bei Regen nehme ich einen Regenschirm.“
- [ ] Test `k15: unpersönliches es, ohne Artikel, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k15_wetter`, Build. Commit `feat: Themenkiste K15 Wetter und Jahreszeiten (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k15.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Bildkarten Nomen/Adjektiv, Lücke „Ich mag ___.“, Satzbau „Im Winter schneit es in den Bergen.“ (Umstellung), kein Lies und mach, beide Texte. `./test.sh k15_wetter --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K15 Wetter und Jahreszeiten`.
