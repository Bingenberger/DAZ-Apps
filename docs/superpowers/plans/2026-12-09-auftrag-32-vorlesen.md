# Auftrag 32 – Knopf „Vorlesen an/aus“ in der Kinderansicht, bessere Gerätestimme, Stimmen-Hinweis

> Ausführung inline (wie Auftrag 1–31). Auslöser: Rückmeldung der Lehrkraft (Sprachausgabe auf manchen iPads „furchtbar“), Auftrag vom 2026-12-08: „Ja, baue bitte den Knopf zum Ausschalten ein.“

**Goal:** Kinder (bzw. die Lehrkraft am Kindergerät) können das Vorlesen mit einem Knopf in der Kopfleiste ausschalten; die App wählt von sich aus die beste deutsche Stimme; der Lehrkraftbereich erklärt, wie man bessere iPad-Stimmen lädt.

**Spec:** DAZ-LERNAPPS.md T1 (Zielgeräte iPad), Q2 (Nichtleser brauchen die Stimme); Auftrag 32 im Gespräch.

## Global Constraints
- Kernänderungen mit `DaZ`-Kommentar, danach `python3 tools/kern_abgleich.py` und `docs/kern_abgleich.md` committen.
- Tippflächen ≥ 48 px, Kopfleiste darf auf dem Handy (≤ 32rem) nicht überlaufen.
- Gilt geräteweit (alle Apps auf demselben Gerät/Browser), nicht je Kind und nicht je App.

## Entscheidungen
- Speicher: `localStorage['daz.vorlesen'] = 'aus'` (ohne App-Präfix, damit geräteweit); Fehler beim Zugriff → Vorlesen bleibt an.
- `LA.speech.enabled` wird ein Getter: Einstellung der Lehrkraft (`teacherOn`) UND nicht vom Kind ausgeschaltet. Der Setter setzt weiter die Einstellung der Lehrkraft. Damit verhalten sich alle `stimme()`-Prüfungen der Apps (Hörübungen) ohne Änderung richtig.
- Im Nichtleser-Modus zählt das Ausschalten nicht und der Knopf fehlt (Q2: Nichtleser brauchen die Stimme).
- Knopf fehlt, wenn keine deutsche Stimme da ist oder die Lehrkraft „Vorlesen anbieten“ abgeschaltet hat; in einer laufenden Runde ist er gesperrt (die Aufgabenauswahl hängt von der Stimme ab).
- Stimmenwahl `LA.speech.pickVoice(voices)`: de-DE vor anderen de-*, dann Güte (Premium 4 > Erweitert/Enhanced 3 > Natural/Neural 2 > bekannte gute Namen Anna, Petra, Markus, Yannick, Helena, Martin, Google 1 > Rest 0 > Eloquence-Stimmen von Apple (Eddy, Flo, Grandma, Grandpa, Reed, Rocko, Sandy, Shelley; voiceURI „eloquence“) −1), dann localService.

## Review Focus
- Gerät mit ausgeschaltetem Vorlesen, dann Nichtleser-Kind: Vorlesen muss funktionieren.
- Umschalten auf der Startseite: Hörübungen erscheinen/verschwinden sofort.
- Kopfleiste Handy hochkant (360 px): kein Überlauf durch den zusätzlichen Knopf.
- Lehrkraft schaltet „Vorlesen anbieten“ aus und wieder ein, während das Gerät „aus“ hat.
- LearningView/SCORM (eingebettet): Knopf vorhanden, localStorage-Fehler bricht nichts.

### Task 1: Stimmenwahl und Gerätespeicher (core/speech.js) – Unit-Tests zuerst
- `tests/core.test.js`: `pickVoice` (Premium vor Erweitert vor Eloquence; de-DE vor de-AT; localService bei Gleichstand; leere Liste → null); `setMuted/muted` mit Fake-localStorage; `enabled` = teacherOn && !muted; Nichtleser ignoriert muted.
### Task 2: Knopf in der Kopfleiste (core/shell.js, texts.json, Symbole) – E2E zuerst
- `tests/e2e_vorlesen.js` (k2 und w1): Knopf sichtbar, aria-pressed; Ausschalten blendet Vorlese-Knöpfe aus (`body.no-speech`) und bleibt nach Neuladen und in der anderen App aus; in der Runde gesperrt; Nichtleser: Knopf fehlt, Vorlesen geht; Lehrkraft „Vorlesen anbieten“ aus: Knopf fehlt; Layout Handy 360×740.
### Task 3: Lehrkraftbereich (core/teacher.js)
- Hinweis „Klingt die Stimme blechern?“ mit iPad-Weg (Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch → z. B. „Anna (Erweitert)“ laden), gewählte Stimme anzeigen; Kästchen „Auf diesem Gerät ist das Vorlesen ausgeschaltet“ zum Zurücksetzen. E2E prüft Text und Kästchen.
### Task 4: Kernabgleich, alle E2E mit --shots --webkit, Suite, Review, Merge, Push.
