# Auftrag 16 – Themenkiste K11 Farben, Formen und Eigenschaften Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k11_farben.html` – Farben, Formen, Eigenschaften (*Der Ball ist rot.* → *Der große Ball ist rot, der kleine ist blau.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/` mit `wortarten: ["nomen", "adjektiv"]`. Prädikative Adjektive („Der Ball ist rot.“) kann die Logik schon (K1). Neu im Kern: (1) Grammatik – festes attributives Adjektiv an einer Nominalgruppe (`adj: "<wortId>"` am Slot-Teil → „einen großen Kreis“, „ein kleines Dreieck“); (2) Lückensatz mit Adjektiv: falsche Karten zuerst aus der Wortliste des Slots (Farben statt „groß“); (3) `kiste_pruefen`: Vorlagen mit `adj` nie in `luecken` (die Lücke kennt nur Artikel + Nomen); (4) Szene ohne Orte (nur Malen) zeigt keine leere Bildfläche. Lesemalblatt = „Lies und mach“ mit Malen („Mal den Kreis rot.“), Szene nur mit Dingen. Wortliste und Bilder seit 75924a5/34b3715 (freigegeben 2026-12-06; Lila/Rosa als umgefärbte Kleckse).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K11 (Lesetexte „Lies und male (Lesemalblatt)“ / „Das Rätselbild“), Modus 3 „Lies und mach – Anweisungen an Szene/Lesemalbild“, Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ bb022a9.

## Global Constraints

- Datei `k11_farben.html`, Kennung `k11`, Regal „themen“, `wortarten: ["nomen", "adjektiv"]`, Lies und mach aktiv (kein `ohneModes`).
- Wortschatz: N1 rot, blau, gelb, grün, schwarz, weiß, groß, klein, Kreis, Viereck, Dreieck; N2 zusätzlich braun, lila, rosa, grau, lang, kurz, dick, dünn, schwer, leicht, rund, eckig, Rechteck.
- Kernänderungen mit `// DaZ`-Kommentar, danach `python3 tools/kern_abgleich.py`; alle anderen Apps bleiben grün.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1.
- Satzbau-Kartenzahl: N1 3 Karten, N2 4–6 (Ausnahme: Satz mit festem Hauptsatz `vor`, 3 Karten).

## Review Focus

1. Bild entscheidet: kein Ablenker, dessen Bild überwiegend die gesuchte Farbe zeigt (blaue Formen/Stifte/Bücher vs. „blau“, gelbe Kugel vs. „gelb“, Kettlebell vs. grau/schwarz) – Test Task 2.
2. Adjektivendungen nach Genus und Kasus in Vorlagen mit `adj` (ein kleiner Kreis / ein kleines Dreieck / einen großen Kreis) – Referenzgrammatik Task 1/2.
3. Lückensatz „Der Ball ist ___.“: falsche Karten sind Farben, nie „groß“ oder ein Nomen – Test Task 1.
4. Lies und mach ohne Orte: Malen funktioniert, keine leere Fläche, Legen kommt nicht vor – E2E Task 3.
5. Lesetexte: genau eine belegte Antwort je Frage, keine ähnlichen Bildantworten – `kiste_pruefen`, Lektüre.

---

### Task 1: Kern – attributives Adjektiv, Adjektiv-Lücke, Prüfung, Szene ohne Orte
**Files:** `core/grammatik.js`, `tests/grammatik.test.js`, `apps/_kiste/app.js`, `apps/_kiste/verben.test.js`, `tools/kiste_pruefen.js`, `tests/kisten.test.js`, `core/components/scene.css`.
**Produces:** Vorlagen-Teil `{ rolle, slot, kasus, art, adj: "<wortId>" }` → Karte mit Adjektivendung (`G.adjEndung`), auch bei `art: "ohne"`; `pruefeKiste` meldet `luecken <N>: <id> mit Adjektiv in der Nominalgruppe`.
- [ ] Test `grammatik: festes Adjektiv in der Nominalgruppe (K11)` – `ein kleiner Kreis`, `ein kleines Dreieck`, `einen großen Kreis`, `der große Ball`, `rote Bälle` (art ohne, pl) – RED, dann `satz()` reicht `woerter[t.adj].wort` an `np`/`ngruppe` weiter.
- [ ] Referenz in `tests/kisten.test.js` um eigene Adjektivtabellen ergänzen (unabhängig von grammatik.js).
- [ ] Test `pruefeKiste: Vorlage mit festem Adjektiv nie im Lückensatz` RED, Regel in `kiste_pruefen.js`.
- [ ] Test in `verben.test.js` `Lückensatz Adjektiv mit Wortliste: falsche Karten aus der Liste des Slots` (Vorlage `t_fuehl` „Lea ist ___.“, nur froh/traurig/wütend → Karten genau diese drei) RED, `lueckeWort` nimmt für Nicht-Verben zuerst `K.ablenker(n, 6, rng, nur)`, dann die übrigen.
- [ ] `.sz-flaeche:empty` ausgeblendet (`scene.css`), geprüft im E2E Task 3.
- [ ] Alle Kisten- und Grammatiktests grün, `kern_abgleich.py`. Commit `feat(kern): festes Adjektiv in der Nominalgruppe, Adjektiv-Lücke aus der Slot-Liste`.

### Task 2: Inhalt K11 und App
**Files:** `daten/kisten/k11.json`, `daten/woerter.json` (verwechselbar), `apps/k11_farben/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1: `das_ist` (Formen, nom unbest), `ball_ist` „Der Ball ist ___.“ (alle Farben), `kreis_ist` „Der Kreis ist ___.“ (groß, klein, rund), `ich_male` „Ich male einen Kreis.“; N2 zusätzlich `viereck_ist` (eckig, groß, klein), `stift_ist` „Der Stift ist sehr ___.“ (lang, kurz), `buch_ist` (dick, dünn), `tasche_ist` (schwer, leicht), `male_gross` „Ich male jetzt einen großen ___.“ (adj gross), `male_klein` „Ich male dann ein kleines ___“ (adj klein), `ball_klein` vor „der große Ball ist rot,“ + „der kleine ist ___“ (Farben ohne rot), `mal_form` „Mal den Kreis rot.“ (Szene: Formen, vier Farben).
- [ ] Test `k11: Farben nur bei Farb-Vorlagen, Gegensätze passend, festes Adjektiv nur im Satzbau, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k11_farben`, Build. Commit `feat: Themenkiste K11 Farben und Formen (Inhalt)`.

### Task 3: E2E, Abnahme, README
**Files:** `tests/e2e_k11.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Lücke „Der Ball ist ___.“ mit Farbkarten, Satzbau mit festem Adjektiv, Lies und mach Malen ohne leere Fläche, beide Texte. `./test.sh k11_farben --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K11 Farben und Formen`.
