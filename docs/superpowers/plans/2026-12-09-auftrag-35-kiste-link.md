# Auftrag 35: Link-Zusatz `kiste=` für Werkstätten – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** `w1_artikel.html?kiste=k4` startet die Werkstatt mit den Wörtern der Kiste K4, ohne die gespeicherte Einstellung des Geräts zu ändern und ohne getrennten Lernstand.

**Architecture:** `LA.embed.parse` liest `kiste` (k0–k19). `LA.shell.start` übernimmt den Wert als Sitzungs-Einstellung (`LA.profiles.session`), wenn das Manifest eine Einstellung `kiste` mit dieser Option hat und keine Kursbaukasten-Vorgabe die Kiste festlegt. `LA.profiles.appSettings()` = gespeicherte App-Einstellungen + Sitzungs-Einstellung; W1/W2 und der Kontext der Übungen lesen darüber. Der Link-Dialog schreibt eine abweichende Kiste als `kiste=` statt in die Vorgabe.

**Spec:** DAZ-LERNAPPS.md T-Abschnitt URL-Parameter: „zusätzlich `kiste=k2` für Werkstätten“.

## Global Constraints
- Kerndateien („übernommen aus lernapps@d87fb1d“) bekommen `DaZ A35`-Kommentare; danach `python3 tools/kern_abgleich.py`.
- Gespeicherte Einstellungen (`profiles.root.settings.app`) bleiben unverändert; kein eigener Speicherbereich.
- Nur Apps mit `settings.kiste` im Manifest (heute W1, W2); andere Apps ignorieren den Parameter.

## Review Focus
1. Ungültiger Wert (`kiste=k99`, `kiste=abc`, Kiste nicht unter den Optionen der App) → Parameter wird ignoriert, App läuft normal.
2. Lehrkraft speichert im Lehrkraftbereich eine andere Einstellung während `kiste=` aktiv ist → die Link-Kiste wird nicht gespeichert.
3. `?vorgabe=` mit eigener Kiste plus `kiste=` → die Vorgabe gilt (Kursbaukasten ist festgelegt).
4. Großschreibung `kiste=K4` → wie `k4`.
5. Link-Dialog: nur Kiste geändert → Link ohne `vorgabe`, mit `kiste=`; weitere Einstellung geändert → beides.

### Task 1: Kern – Parameter, Sitzungs-Einstellung, Link
**Files:** core/embed.js, core/profiles.js, core/shell.js, core/link.js, core/teacher.js, apps/w1_artikel/app.js, apps/w2_mehrzahl/app.js; Test: tests/core.test.js, tests/e2e_kiste_link.js (neu)
- [ ] core.test: `embed.parse('?kiste=K4').kiste === 'k4'`, `'?kiste=k99'`/`'?kiste=x'` → null; `profiles.appSettings()` = settings.app + session, session nicht in `save()`; `link.address({settings:{kiste:'k4'}})` enthält `kiste=k4` und kein `vorgabe`. RED.
- [ ] Implementieren, GREEN.
- [ ] e2e: W1 `?kiste=k4` → Garagen-Karten nur aus K4; localStorage-Einstellung bleibt `alle`; Lehrkraftbereich zeigt Hinweis „Über den Link …“; `?kiste=k12` (nicht Option von W1) → ignoriert; W2 `?kiste=k10`; K2 `?kiste=k4` ohne Wirkung. Chromium + WebKit.
- [ ] Suite, Review, Merge.
