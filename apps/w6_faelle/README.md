# W6 Wer? Wen? Wem? (DAZ-LERNAPPS.md B3 W6)

`dist/w6_faelle.html` – Fälle für Kl. 3–4, **nur N2**: Akkusativ und Dativ über Fragen und Rollen (*Wer gibt wem was?*), die Artikeländerung
als Signal (*der → den → dem*).

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w6`: Personen, Tiere, Dinge (nur Wörter mit Bild), Artikel-Drehscheibe `SCHEIBE`, Satzvorlagen `VORLAGEN`/`passend`/`satz`, Karten `karten`, Prüfung `pruefe`, `werSatz`/`werZufall`, `detektiv` |
| `app.js` | Übungen `wer`, `wen`, `wem`, `praep`, `detektiv`; frei: `profi` (Regel-Tabelle); Drehscheibe als Hilfe 1 |
| `manifest.json` | 43 Wörter (alle mit Bild), 6 Stufen, 6 Übungen, Fehlercodes, Kompetenzen |
| `tasks.test.js`, `app.tests.js` | Daten, Artikel je Fall, Codes, Übungen je Stufe |

## Stufen und Übungen

| Stufe | Inhalt | Übungen |
|---|---|---|
| 1 | Nominativ/Akkusativ maskulin (*der → den*) | Wer macht was?, Wen siehst du? (nur maskuline Nomen) |
| 2 | Akkusativ alle Genera | Wen siehst du? (*sehen, haben, brauchen, suchen*) |
| 3 | Dativ | Wem gibt sie es? (*Ben hilft der Oma. Lea gibt dem Baby Wasser. Mira zeigt dem Opa ihr Bild.*) |
| 4 | Dativ-Präpositionen | mit, bei, zu, von (*Ich esse mit der Gabel. Ich bin bei der Oma. Ich gehe zum Bäcker.*) |
| 5 | gemischt | alle Lückenübungen, Wer macht was?, Fall-Detektiv |
| 6 | Profi | Regel-Tabelle selbst füllen (Wer?/Wen?/Wem? × ●▲■) |

- **Wer macht was?:** zwei Lebewesen, mindestens eines maskulin – nur dann zeigt der Artikel die Rolle (*Den Hund sieht die Katze.* → die Katze). Auch Sätze mit Objekt vorn. Ohne *Kind* (Junge und Mädchen sind auch Kinder), nie Mann/Junge oder Frau/Mädchen zusammen (Bilder zu ähnlich).
- **n-Deklination:** *den/dem Jungen, den/dem Hasen* (eigene Tabelle `N_DEKL`; die Wortliste kennt nur die Grundform).
- **Spec-Material:** statt Szenen mit zwei bis drei Personen zeigt *Wer macht was?* zwei Bilder; *Wer gibt wem was?* kommt als Dativ-Lückensatz (*Lea gibt dem Baby Wasser.*), nicht als eigene Rollen-Aufgabe; Satzstreifen als Lückensatz bzw. Wortknöpfe im Fall-Detektiv.
- **Karten:** richtige Form, Nominativ, Akk/Dat getauscht (fehlt eine wegen gleicher Form, eine andere). *zu* nur verschmolzen (*zum/zur*, Karte *zu den*); *bei/von* nur mit Oma, Ärztin, Lehrerin (nie *beim/vom* nötig; *bei der Freundin* klingt ohne *meiner* falsch).
- **Diagnose:** `KASUS_NOM_UEBER` (Nominativ gewählt), `DAT_AKK` (Akk/Dat vertauscht, *zu den*), `KASUS_AKK` / `KASUS_DAT` (sonst; Wer macht was?: Person im Akkusativ gewählt → `KASUS_AKK`). Fall-Detektiv: richtiges Wort angetippt → Code des versteckten Fehlers.
- **Hilfen:** H1 Artikel-Drehscheibe (Fall und Genus markiert) und eine Karte weniger, bei *zu*: *zu + dem → zum*; H2 Lösung.
- **Nichtleser:** keine Übung (alle Übungen mit Lesen); N1: keine Übung.

## Tests

`node apps/w6_faelle/tasks.test.js`, `./test.sh w6_faelle --shots --webkit`

- [ ] Gegenlesen der Sätze durch eine Lehrkraft.
