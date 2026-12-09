# Auftrag 36: Demo-App Z0 entfernen – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Die Demo-App `z0_demo` verschwindet aus Regal, Kursbaukasten, Webseite und Projekt; die Tests, die sie als Ziel-App nutzten, laufen an K2.

**Architecture:** `apps/z0_demo` und `tests/e2e_z0_demo.js` löschen. `tests/e2e_baukasten.js` und `tests/e2e_learningview.js` auf `k2_schulsachen` umstellen (gleiche Übungen „Hör genau“, „Der, die oder das?“, Einstellung Silben; in K2 vorher „Bildkarten entdecken“ wegen Lernzyklus). `test.sh`-Standard und Beispiele in `build.py`, README, DAZ-LERNAPPS.md anpassen.

## Global Constraints
- Kerndateien bekommen `A36`-Notiz in der ersten DaZ-Zeile; `python3 tools/kern_abgleich.py`.
- `dist/` nie committen; lokal die alten z0-Dateien löschen.

## Review Focus
1. Kursbaukasten und LearningView laufen mit einer Themenkiste (Übungen nur N1 bzw. nur N2) ohne Skriptfehler.
2. Regal zählt 30 Apps, kein Verweis auf z0 mehr (Index, Baukasten, Kinderansicht).
3. Kein Test oder Skript ruft noch `z0_demo` auf (test.sh-Standard, CI, suite).

### Task 1: Entfernen und Tests umstellen
- [ ] e2e_baukasten/e2e_learningview auf K2 umstellen, laufen lassen (RED: LearningView-Einstellungen stürzen bei K2 ab).
- [ ] core/lvui.js: Lernweg-Liste ohne gemeinsamen Lernweg → Vereinigung der Lernwege der Übungen. GREEN.
- [ ] z0 löschen, Verweise anpassen, alles bauen, Suite.
