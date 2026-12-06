/* DaZ: neu – Prüfung der Inhaltsdatei einer Themenkiste (DAZ-LERNAPPS.md B1, B2, T13.5) – genutzt von tests/kisten.test.js und build.py (über node).
   pruefeKiste(kiste, woerter) → Liste von Fehlermeldungen (leer = gültig). Aufruf: node tools/kiste_pruefen.js daten/woerter.json daten/kisten/k2.json */
'use strict';
const path = require('path');
globalThis.LA = globalThis.LA || {};
require(path.join(__dirname, '..', 'apps', '_kiste', 'data.js'));
const KI = globalThis.LA.kisteInhalt;

/** Namen in Texten (B2): vielfältig, kurz, gut lesbar. */
const NAMEN = ['Ali', 'Lea', 'Mira', 'Jonas', 'Elif', 'Milan', 'Sara', 'Noah', 'Amina', 'Ben', 'Simon'];      // Simon: Spiel „Simon sagt“ (K5)
/** Grundwortschatz (Funktionswörter und häufigste Formen), den Lesetexte ohne Wort-Hilfe benutzen dürfen. */
const GRUNDWORTSCHATZ = ('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner ' +
  'ich du er sie es wir ihr mich dich ihn uns euch mir dir ihm ihnen mein meine meinen meinem meiner dein deine deinen deinem ihre ihren ihrem sein seine seinen ' +
  'in im ins an am ans auf unter über vor hinter neben zwischen mit bei von vom zu zum zur aus nach für ' +
  'und oder aber dann jetzt heute auch nicht noch schon nur sehr hier da dort wo was wer wie warum wohin zuerst danach ja nein oh alle viele weil ' +      // weil: Satzmuster K1 N2
  'bin bist ist sind seid habe hast hat haben habt eins zwei drei vier fünf ' +
  'erste ersten zweite zweiten dritte dritten vierte vierten fünfte fünften ' +
  'tut tun weh zehn als älter jünger gut').split(' ');      // gut: K10 („Seine Nase ist sehr gut.“); Ordnungszahlen: Stundenplan K3 N2; tut/weh/zehn: K5 („Mein Knie tut weh.“, „Ich habe zehn Finger.“); als/älter/jünger: K4 („älter als ich“, ohne Wort-Hilfe – das Bild zu alt ist ein alter Schuh)
const GRUNDKISTEN = ['k0', 'k1'];
/** Aktionen der Mini-Aufgaben (apps/_kiste/app.js FORMEN.blatt). */
const AKTIONEN = ['zeigen', 'ankreuzen', 'einkreisen', 'unterstreichen', 'verbinden', 'ausmalen'];

function formen(e) {
  const f = [e.wort, e.plural, e.partizip, ...(e.praesens || [])].filter(Boolean);
  if (e.plural && !/[ns]$/.test(e.plural)) f.push(e.plural + 'n');
  return f.map(x => x.toLowerCase());
}
/** Wörter eines Lesetexts, die weder aus der Kiste, K0/K1, dem Grundwortschatz noch den Namen stammen und keine Wort-Hilfe haben. */
function woerterImText(text, kiste, woerter) {
  const erlaubt = new Set(GRUNDWORTSCHATZ);
  for (const e of Object.values(woerter)) if ((e.kisten || []).some(k => k === kiste.id || GRUNDKISTEN.includes(k))) formen(e).forEach(x => erlaubt.add(x));
  const neu = new Set(Object.keys(text.neu || {}).map(x => x.toLowerCase()));
  const tokens = text.saetze.join(' ').match(/[A-Za-zÄÖÜäöüß-]+/g) || [];
  const fremd = [...new Set(tokens.filter(w => !NAMEN.includes(w) && !erlaubt.has(w.toLowerCase()) && !neu.has(w.toLowerCase())))];
  return { tokens, fremd };
}

function pruefeKiste(kiste, woerter) {
  kiste = Object.assign({ vorlagen: [], szene: { orte: [], dinge: [] }, texte: {}, passtNicht: [] }, kiste);
  const f = [], wort = id => woerter[id];
  const bekannt = (id, wo) => { if (!wort(id)) f.push(wo + ': unbekanntes Wort ' + id); return !!wort(id); };
  const nomen = KI.woerterDerKiste(kiste, woerter).filter(id => wort(id).bild);     // DaZ K0: auch Verben, wenn kiste.wortarten sie nennt
  for (const [niv, soll] of [['N1', nomen.filter(id => wort(id).niveau === 1)], ['N2', nomen]]) {
    const alle = (kiste.pakete[niv] || []).flat();
    alle.forEach(id => bekannt(id, 'pakete ' + niv));
    for (const id of soll) { const c = alle.filter(x => x === id).length; if (c !== 1) f.push(niv + ': ' + id + (c ? ' steht ' + c + '-mal in den Paketen' : ' fehlt in den Paketen')); }
    for (const id of alle) if (wort(id) && !soll.includes(id)) f.push(niv + ': ' + id + ' gehört nicht in die Pakete (Niveau, Kiste oder Bild)');
  }
  for (const niv of ['N1', 'N2']) for (const p of kiste.pakete[niv] || []) {        // gleiches Bild im selben Paket wäre nicht unterscheidbar (K1: ängstlich / die Angst)
    const b = p.filter(id => wort(id) && wort(id).bild);
    b.forEach((id, i) => { const j = b.findIndex(x => wort(x).bild === wort(id).bild); if (j < i) f.push(niv + ': gleiches Bild: ' + b[j] + ' / ' + id); });
  }
  (kiste.klein || []).forEach(id => bekannt(id, 'klein'));
  (kiste.ohneMehrzahl || []).forEach(id => bekannt(id, 'ohneMehrzahl'));
  (kiste.bildMehrere || []).forEach(id => bekannt(id, 'bildMehrere'));
  (kiste.szene.dinge || []).forEach(id => bekannt(id, 'szene'));
  if (kiste.blatt) {                                                       // Mini-Aufgaben (K0): Dinge mit Bild, Aktionen aus der festen Liste
    (kiste.blatt.dinge || []).forEach(id => { if (bekannt(id, 'blatt') && !wort(id).bild) f.push('blatt: ' + id + ' ohne Bild'); });
    for (const niv of ['N1', 'N2']) for (const vid of kiste.blatt[niv] || []) {
      const v = kiste.vorlagen.find(x => x.id === vid);
      if (!v) continue;
      const n = (v.slots || {}).n || {};
      for (const a of Array.isArray(n.nur) ? n.nur : []) if (!AKTIONEN.includes(a)) f.push('blatt ' + niv + ': ' + vid + ' – keine Mini-Aufgabe für ' + a);
      if (!v.slots || !v.slots.d) f.push('blatt ' + niv + ': ' + vid + ' ohne Slot d');
    }
  }
  kiste.szene.orte.forEach(o => bekannt(o.id, 'szene'));
  const vids = new Set();
  for (const v of kiste.vorlagen) {
    if (vids.has(v.id)) f.push('Vorlage ' + v.id + ' doppelt');
    vids.add(v.id);
    for (const t of v.teile) { if (t.verb) bekannt(t.verb, 'Vorlage ' + v.id); if (t.adj) bekannt(t.adj, 'Vorlage ' + v.id); }      // DaZ K11: festes Adjektiv
    try { for (const d of Object.values(KI.vorlage(v, kiste, woerter).slots)) (Array.isArray(d.nur) ? d.nur : []).forEach(id => bekannt(id, 'Vorlage ' + v.id)); }
    catch (e) { f.push(e.message); }
  }
  for (const feld of ['aussagen', 'luecken', 'satzbau', 'anweisungen', 'blatt'])
    for (const niv of ['N1', 'N2']) for (const id of (kiste[feld] || {})[niv] || []) if (!vids.has(id)) f.push(feld + ' ' + niv + ': unbekannte Vorlage ' + id);
  for (const niv of ['N1', 'N2']) for (const id of (kiste.luecken || {})[niv] || []) {      // DaZ K11: die Lücke kennt nur Artikel + Nomen
    const v = kiste.vorlagen.find(x => x.id === id);
    if (v && v.teile.some(t => t.adj)) f.push('luecken ' + niv + ': ' + id + ' mit Adjektiv in der Nominalgruppe');
  }
  for (const niv of ['N1', 'N2']) for (const t of kiste.texte[niv] || []) {
    for (const id of Object.values(t.neu || {})) bekannt(id, 'Text ' + t.id);
    t.fragen.forEach((q, i) => {
      if (!q.stelle || !q.stelle.length) f.push('Text ' + t.id + ': Frage ' + (i + 1) + ' ohne Antwortstelle');
      if (q.art === 'bild') q.antworten.forEach(id => bekannt(id, 'Text ' + t.id));
    });
  }
  for (const p of kiste.passtNicht || []) {
    if (!p.woerter.every(id => bekannt(id, 'Was passt nicht'))) continue;
    if (!p.woerter.includes(p.aus)) { f.push('Was passt nicht: ' + p.aus + ' fehlt in der Auswahl'); continue; }
    const inKiste = id => (wort(id).kisten || []).includes(kiste.id);
    const kandidaten = p.grund === 'fremd' ? p.woerter.filter(id => !inKiste(id))
      : p.woerter.filter(id => p.woerter.filter(x => wort(x).genus === wort(id).genus).length === 1);
    const person = id => (wort(id).merkmale || []).includes('person');      // K1: sonst zweite Lösung nach Bedeutung („der Name“ unter Personen)
    if (p.grund === 'artikel' && new Set(p.woerter.map(person)).size > 1) f.push('Was passt nicht (' + p.woerter.join(',') + '): Personen und Dinge gemischt');
    if (p.grund === 'artikel' && !p.woerter.every(inKiste)) f.push('Was passt nicht (' + p.woerter.join(',') + '): bei „anderer Artikel“ alle aus der Kiste');
    if (kandidaten.length !== 1 || kandidaten[0] !== p.aus) f.push('Was passt nicht (' + p.woerter.join(',') + '): Lösung nicht eindeutig');
  }
  return f;
}

module.exports = { pruefeKiste, woerterImText, NAMEN, GRUNDWORTSCHATZ };
if (require.main === module) {
  const fs = require('fs');
  const [wf, kf] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(pruefeKiste(JSON.parse(fs.readFileSync(kf, 'utf8')), JSON.parse(fs.readFileSync(wf, 'utf8')))));
}
