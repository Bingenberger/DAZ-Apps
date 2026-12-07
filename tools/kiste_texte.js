/* DaZ: neu – Text- und Vorlese-Liste einer Themenkiste (DAZ-LERNAPPS.md T13.6), aufgerufen von build.py.
   node tools/kiste_texte.js daten/woerter.json daten/kisten/k2.json dist/texte k2
   → <ziel>/<id>_textliste.txt: alle Sätze aller Vorlagen und Belegungen, Lesetexte mit Fragen und Antworten, „Was passt nicht?“
   → <ziel>/<id>_vorlesen.txt: jedes Wort mit Artikel und Mehrzahl, jeder Satz (für das Gegenhören der Sprachausgabe)
   Ausgabe auf stdout: JSON { textliste, vorlesen, saetze } (Anzahl der Sätze). */
'use strict';
const fs = require('fs');
const path = require('path');
globalThis.LA = globalThis.LA || {};
require(path.join(__dirname, '..', 'core', 'grammatik.js'));
require(path.join(__dirname, '..', 'apps', '_kiste', 'data.js'));
const G = globalThis.LA.grammatik, KI = globalThis.LA.kisteInhalt;

function label(e, zahl) {
  if (!e) return '';
  if (e.wortart !== 'nomen') return e.wort;
  if (zahl === 'pl' || e.nurMehrzahl) return 'die ' + (e.plural || e.wort);
  if (e.ohneArtikel) return e.wort;      // DaZ K19: Vorleseliste ohne „das Weihnachten“
  return G.artikel(e.genus, 'nom', 'best') + ' ' + e.wort;
}

/** Alle Sätze aller Vorlagen der Kiste mit allen zulässigen Belegungen aus dem ganzen Wortvorrat (N2). */
function alleSaetze(kiste, woerter) {
  const nurListen = (kiste.vorlagen || []).flatMap(v => Object.values(v.slots || {}).flatMap(d => (Array.isArray(d.nur) ? d.nur : [])));
  const ids = [...new Set(kiste.pakete.N2.flat().concat(kiste.pakete.N1.flat(), kiste.klein || [], (kiste.blatt || {}).dinge || [],
    (kiste.szene || {}).dinge || [], ((kiste.szene || {}).orte || []).map(o => o.id), nurListen))].filter(id => woerter[id]);       // DaZ K0: auch Mini-Aufgaben und feste Wortlisten
  const out = [];
  for (const roh of kiste.vorlagen || []) {
    const v = KI.vorlage(roh, kiste, woerter);
    const saetze = G.belegungen(v, ids, woerter).map(b => G.satz(v, b, woerter).text);
    const genutzt = [1, 2].filter(x => ['aussagen', 'luecken', 'satzbau', 'anweisungen', 'blatt'].some(f => ((kiste[f] || {})['N' + x] || []).includes(roh.id)));   // DaZ K0: Niveau aus den Übungslisten
    out.push({ id: roh.id, niveau: roh.niveau || (genutzt.length ? genutzt : [1, 2]), saetze: [...new Set(saetze)] });
  }
  return out;
}

function listen(kiste, woerter, appId) {
  const vorlagen = alleSaetze(kiste, woerter);
  const T = [`Textliste der Themenkiste ${kiste.titel} (${appId}) – bitte gegenlesen: Grammatik, Wortwahl, kurze Sätze.`,
    'Erzeugt beim Bauen aus daten/kisten/' + kiste.id + '.json und daten/woerter.json. Alle Sätze, die eine Übung zeigen kann.', ''];
  let n = 0;
  T.push('Satzvorlagen (alle Belegungen)', '==============================');
  for (const v of vorlagen) {
    T.push('', `[${v.id}]  Niveau ${v.niveau.map(x => 'N' + x).join('/')} · ${v.saetze.length} Sätze`);
    for (const s of v.saetze) T.push('  ' + s);
    n += v.saetze.length;
  }
  T.push('', 'Lesetexte („Kleiner Text“)', '==========================');
  for (const [niv, texte] of Object.entries(kiste.texte || {})) for (const tx of texte) {
    T.push('', `[${niv} · ${tx.id}]  ${tx.titel || ''}`);
    tx.saetze.forEach(s => T.push('  ' + s));
    if (tx.neu && Object.keys(tx.neu).length) T.push('  Wort-Hilfen: ' + Object.entries(tx.neu).map(([w, id]) => w + ' → ' + label(woerter[id])).join(', '));
    for (const f of tx.fragen || []) {
      const ant = (f.antworten || []).map(a => (woerter[a] ? label(woerter[a]) : String(a)) + (a === f.richtig || (typeof f.richtig === 'number' && f.antworten.indexOf(a) === f.richtig) ? ' ✓' : ''));
      T.push('  Frage (' + (f.art || '') + ', ' + (f.ebene || '') + '): ' + f.frage + (ant.length ? '  →  ' + ant.join(' | ') : f.richtig != null ? '  →  ' + f.richtig : ''));
    }
  }
  if ((kiste.passtNicht || []).length) {
    T.push('', 'Was passt nicht?', '================');
    for (const p of kiste.passtNicht) T.push('  ' + p.woerter.map(id => label(woerter[id])).join(' · ') + '  →  ' + label(woerter[p.aus || p.falsch || p.richtig || p.wort]) + ' (' + (p.grund || '') + ')');
  }

  const V = [`Vorlese-Liste der Themenkiste ${kiste.titel} (${appId}) – mit der Sprachausgabe des Geräts gegenhören (Betonung, Aussprache).`, ''];
  const wids = [...new Set(kiste.pakete.N2.flat().concat(kiste.pakete.N1.flat(), kiste.klein || [], Object.values(kiste.texte || {}).flat().flatMap(tx => Object.values(tx.neu || {}))))].filter(id => woerter[id]);
  V.push('Wörter (Einzahl · Mehrzahl · Silben)', '=================================');
  for (const id of wids) {
    const e = woerter[id];
    if (e.imperativ) { const a = e.imperativ.charAt(0).toUpperCase() + e.imperativ.slice(1) + '.'; V.push('  ' + label(e) + ' · ' + a + (e.silben ? '   [' + e.silben.join('·') + ']' : '')); continue; }   // K0: Verb mit Anweisung
    V.push('  ' + label(e) + (e.wortart === 'nomen' && e.plural && !e.nurMehrzahl && !e.nurEinzahl ? ' · ' + label(e, 'pl') : '') + (e.silben ? '   [' + e.silben.join('·') + ']' : ''));
  }
  V.push('', 'Sätze', '=====');
  const alle = new Set();
  for (const v of vorlagen) v.saetze.forEach(s => alle.add(s));
  for (const texte of Object.values(kiste.texte || {})) for (const tx of texte) { tx.saetze.forEach(s => alle.add(s)); (tx.fragen || []).forEach(f => alle.add(f.frage)); }
  for (const s of alle) V.push('  ' + s);
  return { textliste: T.join('\n') + '\n', vorlesen: V.join('\n') + '\n', saetze: n };
}

if (require.main === module) {
  const [wpfad, kpfad, ziel, appId] = process.argv.slice(2);
  const woerter = JSON.parse(fs.readFileSync(wpfad, 'utf8')), kiste = JSON.parse(fs.readFileSync(kpfad, 'utf8'));
  const l = listen(kiste, woerter, appId || kiste.id);
  fs.mkdirSync(ziel, { recursive: true });
  const tp = path.join(ziel, kiste.id + '_textliste.txt'), vp = path.join(ziel, kiste.id + '_vorlesen.txt');
  fs.writeFileSync(tp, l.textliste); fs.writeFileSync(vp, l.vorlesen);
  process.stdout.write(JSON.stringify({ textliste: tp, vorlesen: vp, saetze: l.saetze }));
}
module.exports = { listen, alleSaetze };
