/* DaZ: Prüfung eines Wortlisten-Eintrags (DAZ-LERNAPPS.md B4, T13.1) – genutzt von tests/woerter.test.js und build.py (über node).
   pruefeEintrag(id, e, bildManifest[, alle]) → Liste von Fehlermeldungen (leer = gültig). */
'use strict';
const path = require('path');
globalThis.LA_DATA = globalThis.LA_DATA || { manifest: {}, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
require(path.join(__dirname, '..', 'core', 'base.js'));
require(path.join(__dirname, '..', 'core', 'grammatik.js'));
const G = globalThis.LA.grammatik;

const WORTARTEN = ['nomen', 'verb', 'adjektiv', 'funktion'];
const MUSTER = ['e', 'en', 'n', 'er', 's', '0', '¨e', '¨er', '¨0', 'x'];
const MERKMALE = ['belebt', 'essbar', 'trinkbar', 'tragbar', 'kleidung', 'koerper', 'ort', 'moebel', 'fahrzeug', 'schulsache', 'person'];
const PFLICHT = { nomen: ['genus', 'silben'], verb: ['praesens', 'partizip', 'hilfsverb', 'silben'], adjektiv: ['silben'], funktion: ['silben'] };

/** alle (optional): ganze Wortliste – prüft dann die Teile von Komposita (DaZ W1: Artikel vom letzten Wort). */
function pruefeEintrag(id, e, bm, alle) {
  const f = [];
  if (!e || typeof e !== 'object') return ['kein Objekt'];
  if (!e.wort) f.push('wort fehlt');
  if (!WORTARTEN.includes(e.wortart)) return f.concat('wortart unbekannt');
  for (const k of PFLICHT[e.wortart]) if (e[k] == null && !(k === 'genus' && e.nurMehrzahl)) f.push(k + ' fehlt');
  if (![1, 2].includes(e.niveau)) f.push('niveau muss 1 oder 2 sein');
  if (!Array.isArray(e.kisten) || !e.kisten.length) f.push('kisten fehlt');
  if (Array.isArray(e.silben) && e.silben.join('') !== e.wort) f.push('silben ≠ wort');
  if (e.wortart === 'nomen') {
    if (!['m', 'f', 'n'].includes(e.genus) && !e.nurMehrzahl) f.push('genus unbekannt');
    if (!e.nurEinzahl) {
      if (!MUSTER.includes(e.plMuster)) f.push('plMuster unbekannt');
      else if (e.plMuster !== 'x' && e.plural !== G.bildePlural(e.wort, e.plMuster)) f.push('plural ≠ Muster ' + e.plMuster);
      if (!e.plural) f.push('plural fehlt');
      if (!Array.isArray(e.plSilben) || e.plSilben.join('') !== e.plural) f.push('plSilben ≠ plural');
    }
  }
  if (e.wortart === 'verb') {
    if (!Array.isArray(e.praesens) || e.praesens.length !== 6 || e.praesens.some(x => !x)) f.push('praesens braucht 6 Formen');
    if (!['haben', 'sein'].includes(e.hilfsverb)) f.push('hilfsverb muss haben oder sein sein');
    if (e.trennbar !== false && typeof e.trennbar !== 'string') f.push('trennbar muss false oder Präfix sein');
  }
  if (e.teile && alle) {
    const [, letzt] = e.teile;
    for (const t of e.teile) if (!alle[t]) f.push('teile: unbekanntes Wort ' + t);
    if (alle[letzt] && e.genus !== alle[letzt].genus) f.push('teile: Genus ≠ letztes Wort');
    if (alle[letzt] && !e.wort.toLowerCase().endsWith(alle[letzt].wort.toLowerCase())) f.push('teile: Wort endet nicht auf letztes Wort');
  }
  if (e.imperativ != null) {
    const teile = String(e.imperativ).split(' ');
    if (e.wortart !== 'verb') f.push('imperativ nur bei Verben');
    else if (e.trennbar && teile[1] !== e.trennbar) f.push('imperativ: Präfix fehlt');
    else if (!e.trennbar && teile.length > 1) f.push('imperativ: zu viele Wörter');
  }
  for (const m of e.merkmale || []) if (!MERKMALE.includes(m)) f.push('merkmal unbekannt: ' + m);
  if (e.bild !== null && e.bild !== undefined) {
    if (!bm[e.bild]) f.push('Bild fehlt im Manifest: ' + e.bild);
  } else if (e.bild === undefined) f.push('bild fehlt (null, wenn kein Bild)');
  return f;
}
module.exports = { pruefeEintrag, WORTARTEN, MUSTER, MERKMALE };

/* Aufruf aus build.py: node tests/lib/woerter_pruefen.js <woerter.json> <id,id,…> → JSON {id: [Fehler]} nur für fehlerhafte Einträge.
   Bilder prüft der Build selbst (fehlende/nicht freigegebene Bilder sind kein Abbruchgrund). */
if (require.main === module) {
  const fs = require('fs');
  const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const ids = (process.argv[3] || '').split(',').filter(Boolean);
  const out = {};
  for (const id of ids) {
    const e = Object.assign({}, W[id]); if (e.bild) e.bild = null;
    const f = pruefeEintrag(id, e, {});
    if (f.length) out[id] = f;
  }
  process.stdout.write(JSON.stringify(out));
}
