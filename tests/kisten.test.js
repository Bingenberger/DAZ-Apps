/* DaZ: neu – Tests der Inhaltsdateien der Themenkisten (DAZ-LERNAPPS.md B1, B2, T3.2, T13.5): node tests/kisten.test.js
   Prüfung der Inhaltsdatei (tools/kiste_pruefen.js), Satzvorlagen gegen eine unabhängige Referenzgrammatik (je Vorlage 1 000 Sätze),
   Lesetext-Test (Satzzahl, Wortzahl, Antwortstellen, unbekannte Wörter nur mit Wort-Hilfe). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
globalThis.LA_DATA = { manifest: {}, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js'].forEach(f => require(path.join(ROOT, 'core', f)));
require(path.join(ROOT, 'apps', '_kiste', 'data.js'));
const { pruefeKiste, woerterImText, NAMEN } = require(path.join(ROOT, 'tools', 'kiste_pruefen.js'));
const LA = globalThis.LA, G = LA.grammatik, KI = LA.kisteInhalt;
const woerter = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten', 'woerter.json'), 'utf8'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const KISTEN = fs.readdirSync(path.join(ROOT, 'daten', 'kisten')).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(ROOT, 'daten', 'kisten', f), 'utf8')));

/* Unabhängige Referenz (eigene Tabellen, nicht aus grammatik.js) */
const REF_ART = { nom: { best: { m: 'der', f: 'die', n: 'das', pl: 'die' }, unbest: { m: 'ein', f: 'eine', n: 'ein' }, mein: { m: 'mein', f: 'meine', n: 'mein', pl: 'meine' }, kein: { m: 'kein', f: 'keine', n: 'kein', pl: 'keine' } },
  akk: { best: { m: 'den', f: 'die', n: 'das', pl: 'die' }, unbest: { m: 'einen', f: 'eine', n: 'ein' }, mein: { m: 'meinen', f: 'meine', n: 'mein', pl: 'meine' }, kein: { m: 'keinen', f: 'keine', n: 'kein', pl: 'keine' } },
  dat: { best: { m: 'dem', f: 'der', n: 'dem', pl: 'den' }, unbest: { m: 'einem', f: 'einer', n: 'einem' }, mein: { m: 'meinem', f: 'meiner', n: 'meinem', pl: 'meinen' } } };
const REF_PRAEP = { 'in dem': 'im', 'in das': 'ins', 'zu dem': 'zum', 'zu der': 'zur', 'bei dem': 'beim', 'an dem': 'am', 'an das': 'ans' };      // K18: am Stamm
const REF_ADJ = {      // K11: Adjektivendungen – best schwach, ohne stark, sonst gemischt (Mehrzahl nach mein/kein schwach)
  best: { nom: { m: 'e', f: 'e', n: 'e', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'e', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } },
  ohne: { nom: { m: 'er', f: 'e', n: 'es', pl: 'e' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'e' }, dat: { m: 'em', f: 'er', n: 'em', pl: 'en' } },
  sonst: { nom: { m: 'er', f: 'e', n: 'es', pl: 'en' }, akk: { m: 'en', f: 'e', n: 'es', pl: 'en' }, dat: { m: 'en', f: 'en', n: 'en', pl: 'en' } } };
const refAdj = (t, g) => (t.adj ? woerter[t.adj].wort + REF_ADJ[t.art === 'best' || t.art === 'ohne' ? t.art : 'sonst'][t.kasus || 'nom'][g] + ' ' : '');
function referenz(v, b) {
  const klammer = [];
  const teil = t => {
    if (t.form) {                                     // Verb-Slot (K0): Imperativ-Kopf bzw. 3. Person, Präfix ans Satzende
      const e = woerter[b[t.slot]], pl = (v.teile.find(x => x.slot === t.nach) || {}).zahl === 'pl';
      if (e.trennbar) klammer.push(e.trennbar);
      return t.form === 'imp' ? e.imperativ.split(' ')[0] : t.form === 'ich' ? e.praesens[0] : t.form === 'du' ? e.praesens[1] : t.form === '3pl' ? e.praesens[5] : e.praesens[pl ? 5 : 2];
    }
    if (t.verb) { const e = woerter[t.verb]; const pl = (v.teile.find(x => x.slot === t.nach) || {}).zahl === 'pl'; return pl ? e.praesens[5] : e.praesens[2]; }
    if (!t.slot) return t.text;
    if (v.slots[t.slot].werte) return b[t.slot] + (t.zeichen || '');
    const e = woerter[b[t.slot]], pl = t.zahl === 'pl';
    if (e.wortart !== 'nomen') return e.wort + (t.zeichen || '');
    let nomen = pl ? e.plural : e.wort;
    if (pl && t.kasus === 'dat' && !/[ns]$/.test(nomen)) nomen += 'n';
    const g = pl ? 'pl' : e.genus;
    let s = t.art === 'ohne' ? (t.zahlwort ? t.zahlwort + ' ' : '') + refAdj(t, g) + nomen : REF_ART[t.kasus || 'nom'][t.art || 'best'][g] + ' ' + refAdj(t, g) + nomen;
    if (t.praep) { const [a, ...r] = s.split(' '); s = REF_PRAEP[t.praep + ' ' + a] ? [REF_PRAEP[t.praep + ' ' + a], ...r].join(' ') : t.praep + ' ' + s; }
    return s + (t.zeichen || '');
  };
  const roh = v.teile.map(teil).concat(klammer).join(' ');
  if (v.vor) { const vor = v.vor.replace('{n}', woerter[b.n].wort); return vor[0].toUpperCase() + vor.slice(1) + ' ' + roh + (v.ende || '.'); }
  return roh[0].toUpperCase() + roh.slice(1) + (v.ende || (v.typ === 'w' || v.typ === 'jn' ? '?' : '.'));
}

for (const kiste of KISTEN) {
  test(kiste.id + ': Inhaltsdatei gültig', () => assert.deepStrictEqual(pruefeKiste(kiste, woerter), []));

  test(kiste.id + ': jede Vorlage – 1 000 Sätze gleich der Referenzgrammatik, nie leer', () => {
    const rng = LA.rng.mulberry32(7);
    for (const roh of kiste.vorlagen) {
      const v = KI.vorlage(roh, kiste, woerter);
      const bs = G.belegungen(v, Object.keys(woerter), woerter);
      const fest = Object.values(roh.slots || {}).some(d => Array.isArray(d.nur) && d.nur.length < 3);       // K0: feste Anweisung („Male ein Bild.“)
      assert.ok(bs.length >= (fest ? 1 : 3), roh.id + ': zu wenige Belegungen (' + bs.length + ')');
      for (let i = 0; i < 1000; i++) {
        const b = rng.pick(bs), s = G.satz(v, b, woerter);
        assert.strictEqual(s.text, referenz(v, b), roh.id);
        assert.ok(/^[A-ZÄÖÜ]/.test(s.text) && /[.?!]$/.test(s.text));
        assert.strictEqual(s.karten.length, v.teile.length + v.teile.filter(t => t.form && woerter[b[t.slot]].trennbar).length);
      }
    }
  });

  if (kiste.id === 'k3') test('k3: Präposition passt zum Raum, Fächer ohne Artikel, Lies und mach bringt Personen in Räume', () => {
    const saetze = id => { const roh = kiste.vorlagen.find(x => x.id === id); assert.ok(roh, 'Vorlage ' + id); const v = KI.vorlage(roh, kiste, woerter);
      return G.belegungen(v, Object.keys(woerter), woerter).map(b => ({ b, text: G.satz(v, b, woerter).text })); };
    const AUF = ['toilette', 'schulhof'], IN = ['klasse', 'turnhalle', 'mensa', 'buecherei', 'sekretariat'];
    for (const id of ['ich_gehe_in', 'ich_gehe_auf', 'person_geht_in', 'person_geht_auf', 'pause_gehe', 'jetzt_geht']) for (const { b, text } of saetze(id)) {
      assert.ok((/auf$|pause/.test(id) ? AUF : IN).includes(b.o), text);
      assert.ok(/ (auf die Toilette|auf den Schulhof|in die Klasse|in die Turnhalle|in die Mensa|in die Bücherei|ins Sekretariat)\.$/.test(text), text);
    }
    const FACH = ['deutsch', 'mathe', 'sport', 'musik', 'kunst'];
    for (const id of ['wir_haben', 'heute_haben', 'ich_lerne', 'stunde_1', 'stunde_2']) for (const { b, text } of saetze(id)) {
      assert.ok(FACH.includes(b.n), text);
      assert.ok(!/ (der|die|das|den) (Deutsch|Mathe|Sport|Musik|Kunst)\b/.test(text) && new RegExp(' ' + woerter[b.n].wort + '\\.$').test(text), text);
    }
    assert.ok(saetze('stunde_2').some(x => x.text === 'In der zweiten Stunde haben wir Sport.'));
    assert.ok(saetze('ich_gehe_auf').some(x => x.text === 'Ich gehe auf die Toilette.'));
    const orte = kiste.szene.orte.map(o => o.id);
    assert.deepStrictEqual(kiste.anweisungen.N1, []);
    assert.ok(kiste.anweisungen.N2.length >= 2);
    for (const id of kiste.anweisungen.N2) for (const { b } of saetze(id)) {
      assert.ok(orte.includes(b.o), id + ': Ort ' + b.o + ' in der Szene');
      assert.ok(kiste.szene.dinge.includes(b.n) && (woerter[b.n].merkmale || []).includes('person'), id + ': Person ' + b.n + ' in der Szene');
    }
    for (const niv of ['N1', 'N2']) for (const p of kiste.pakete[niv]) assert.ok(!(p.includes('lehrer') && p.includes('lehrerin')), 'Lehrer/Lehrerin (gleiches Bild) getrennt');
  });

  if (kiste.id === 'k2') test('k2: Bedingungen – nichts Unsinniges im Mäppchen, auf dem Tisch nur Tragbares', () => {
    const v = KI.vorlage(kiste.vorlagen.find(x => x.id === 'liegt_im'), kiste, woerter);
    for (const b of G.belegungen(v, Object.keys(woerter), woerter)) assert.ok(!['tisch', 'stuhl', 'tafel', 'regal', 'heft', 'buch', 'schulranzen'].includes(b.n), b.n);
    const a = KI.vorlage(kiste.vorlagen.find(x => x.id === 'liegt_auf'), kiste, woerter);
    for (const b of G.belegungen(a, Object.keys(woerter), woerter)) assert.ok((woerter[b.n].merkmale || []).includes('tragbar') && b.n !== 'tisch');
  });

  test(kiste.id + ': Lesetexte – Satz- und Wortzahl, Antwortstellen, Wort-Hilfen', () => {
    for (const t of kiste.texte.N1) assert.ok(t.saetze.length >= 3 && t.saetze.length <= 6, t.id + ' N1: 3–6 Sätze');
    for (const t of kiste.texte.N2) {
      const w = t.saetze.join(' ').split(/\s+/).length;
      assert.ok(w >= 40 && w <= 120, t.id + ' N2: 40–120 Wörter, hat ' + w);
    }
    for (const niv of ['N1', 'N2']) for (const t of kiste.texte[niv]) {
      for (const f of t.fragen) {
        assert.ok(f.stelle.length && f.stelle.every(i => i >= 0 && i < t.saetze.length), t.id + ': Antwortstelle');
        const stelle = f.stelle.map(i => t.saetze[i]).join(' ');
        if (f.art === 'bild') {
          const e = woerter[f.richtig];
          const formen = [e.wort, e.plural].concat(e.praesens || []).filter(Boolean);      // K1: „Hallo!“, „Ich lache gern.“
          assert.ok(new RegExp('(^|[^\\wäöüß])(' + formen.join('|') + ')(?![\\wäöüß])', 'i').test(stelle), t.id + ': „' + e.wort + '“ steht an der Antwortstelle');
          assert.ok(f.antworten.includes(f.richtig) && f.antworten.every(a => woerter[a] && woerter[a].bild), t.id + ': Bildantworten mit Bild');
        }
        if (f.art === 'auswahl' && f.ebene === 'lokal') assert.ok(stelle.includes(f.antworten[f.richtig].replace(/[.!?]$/, '')), t.id + ': Antwort steht im Text');
        if (f.art === 'reihe') assert.strictEqual(f.antworten.length, f.stelle.length);
        if (niv === 'N1') assert.strictEqual(f.art, 'bild', t.id + ': N1 nur Bildantworten');
      }
      const fremd = woerterImText(t, kiste, woerter).fremd;
      assert.deepStrictEqual(fremd, [], t.id + ': Wörter ohne Wort-Hilfe');
      for (const id of Object.values(t.neu)) assert.ok(woerter[id], t.id + ': Wort-Hilfe ' + id + ' fehlt in der Wortliste');
      const namen = t.saetze.join(' ').match(/\b[A-ZÄÖÜ][a-zäöüß]+\b/g).filter(x => NAMEN.includes(x));
      assert.ok(namen.every(x => NAMEN.includes(x)));
    }
  });
}

test('pruefeKiste meldet Fehler: Paket unvollständig, unbekanntes Wort, Frage ohne Stelle', () => {
  const k = JSON.parse(JSON.stringify(KISTEN.find(x => x.id === 'k2')));
  k.pakete.N1[0] = k.pakete.N1[0].slice(1);
  k.passtNicht[0].woerter[0] = 'gibtsnicht';
  k.texte.N1[0].fragen[0].stelle = [];
  const f = pruefeKiste(k, woerter).join(' | ');
  assert.ok(/N1: stift fehlt in den Paketen/.test(f), f);
  assert.ok(/unbekanntes Wort gibtsnicht/.test(f), f);
  assert.ok(/ohne Antwortstelle/.test(f), f);
});

test('pruefeKiste: Vorlage mit festem Adjektiv nie im Lückensatz (K11)', () => {
  const k = JSON.parse(JSON.stringify(KISTEN.find(x => x.id === 'k2')));
  const v = JSON.parse(JSON.stringify(k.vorlagen.find(x => x.id === k.luecken.N2[0])));
  v.teile.find(x => x.slot === 'n').adj = 'gross';
  k.vorlagen[k.vorlagen.findIndex(x => x.id === v.id)] = v;
  const f = pruefeKiste(k, woerter).join(' | ');
  assert.ok(new RegExp('luecken N2: ' + v.id + ' mit Adjektiv in der Nominalgruppe').test(f), f);
  k.luecken = { N1: k.luecken.N1.filter(x => x !== v.id), N2: k.luecken.N2.filter(x => x !== v.id) };
  assert.deepStrictEqual(pruefeKiste(k, woerter), []);
});

test('pruefeKiste: Verben in den Paketen nur mit wortarten [nomen, verb]; Verb-Slots über kiste: "verben"', () => {
  const mitBild = (niv) => Object.keys(woerter).filter(id => (woerter[id].kisten || []).includes('k0') && woerter[id].bild && (niv === 2 || woerter[id].niveau === 1) && ['nomen', 'verb'].includes(woerter[id].wortart));
  const k = { id: 'k0', wortarten: ['nomen', 'verb'], pakete: { N1: [mitBild(1)], N2: [mitBild(2).filter(id => id !== 'ausmalen'), ['ausmalen']] } };      // malen/ausmalen: gleiches Bild, getrennte Pakete
  assert.ok(mitBild(1).some(id => woerter[id].wortart === 'verb'));
  assert.deepStrictEqual(pruefeKiste(k, woerter), []);
  const ohne = pruefeKiste(Object.assign({}, k, { wortarten: undefined }), woerter).join(' | ');
  assert.ok(/lesen gehört nicht in die Pakete/.test(ohne), ohne);
  assert.deepStrictEqual(KI.woerterDerKiste(k, woerter).sort(), mitBild(2).concat(Object.keys(woerter).filter(id => (woerter[id].kisten || []).includes('k0') && !woerter[id].bild && ['nomen', 'verb'].includes(woerter[id].wortart))).sort());
  const v = KI.vorlage({ id: 'x', teile: [], slots: { n: { kiste: 'verben' }, o: { kiste: true } } }, k, woerter);
  assert.ok(v.slots.n.nur.includes('ankreuzen') && v.slots.n.nur.every(id => woerter[id].wortart === 'verb'));
  assert.ok(v.slots.o.nur.includes('bild') && v.slots.o.nur.every(id => woerter[id].wortart === 'nomen'));
});

test('K2: Textliste mit mindestens 200 Sätzen, alle Lesetexte vollständig, Vorlese-Liste mit Mehrzahl', () => {
  const { listen } = require('../tools/kiste_texte.js');
  const k = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'daten', 'kisten', 'k2.json'), 'utf8'));
  const l = listen(k, woerter, 'k2_schulsachen');
  assert.ok(l.saetze >= 200, l.saetze + ' Sätze');
  for (const tx of Object.values(k.texte).flat()) for (const s of tx.saetze) assert.ok(l.textliste.includes(s), s);
  assert.ok(l.vorlesen.includes('der Stift · die Stifte'));
  assert.ok(!/undefined|null|NaN/.test(l.textliste + l.vorlesen));
});

test('KI.vorlage: kiste: true nimmt die Wörter der Kiste mit der Wortart des Slots (K1: Adjektive)', () => {
  const k1 = { id: 'k1', wortarten: ['nomen', 'verb', 'adjektiv', 'funktion'], pakete: { N1: [], N2: [] } };
  const v = KI.vorlage({ id: 'x', teile: [], slots: { n: { wortart: 'adjektiv', kiste: true } } }, k1, woerter);
  assert.ok(v.slots.n.nur.includes('froh') && v.slots.n.nur.includes('stolz'), v.slots.n.nur.join(','));
  assert.ok(v.slots.n.nur.every(id => woerter[id].wortart === 'adjektiv' && woerter[id].kisten.includes('k1')));
});

test('Final K1: Kind/Junge/Mädchen, Freund/Junge, Freundin/Mädchen, froh/glücklich sind gegenseitig verwechselbar', () => {
  for (const [x, y] of [['kind', 'junge'], ['kind', 'maedchen'], ['freund', 'junge'], ['freundin', 'maedchen'], ['froh', 'gluecklich']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('Final K1: „Was passt nicht?“ mit Artikel – alle Wörter Personen oder alle keine', () => {
  const k = JSON.parse(JSON.stringify(KISTEN.find(x => x.id === 'k1')));
  k.passtNicht = [{ woerter: ['junge', 'mann', 'name', 'kind'], aus: 'kind', grund: 'artikel', niveau: [1] }];
  assert.ok(/Was passt nicht \(junge,mann,name,kind\): Personen und Dinge gemischt/.test(pruefeKiste(k, woerter).join(' | ')));
});

test('pruefeKiste: zwei Wörter mit demselben Bild nicht im selben Paket', () => {
  const k = JSON.parse(JSON.stringify(KISTEN.find(x => x.id === 'k2')));
  k.wortarten = ['nomen', 'adjektiv'];
  const f = pruefeKiste(Object.assign({}, k, { id: 'k1', pakete: { N1: [['angst', 'aengstlich']], N2: [['angst', 'aengstlich']] } }), woerter).join(' | ');
  assert.ok(/gleiches Bild: angst \/ aengstlich/.test(f), f);
});

test('K0: Textliste mit Anweisungen und Mini-Aufgaben, Vorlese-Liste mit Verben und Anweisung', () => {
  const { listen } = require('../tools/kiste_texte.js');
  const k = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'daten', 'kisten', 'k0.json'), 'utf8'));
  const l = listen(k, woerter, 'k0_arbeitsanweisungen');
  assert.ok(l.saetze >= 200, l.saetze + ' Sätze');
  for (const s of ['Kreuze das Bild an.', 'Unterstreiche alle Nomen.', 'Verbinde das Wort mit dem Bild.', 'Verbinde das Wort Heft mit dem Bild.', 'Das Kind liest.']) assert.ok(l.textliste.includes(s), s);
  for (const tx of Object.values(k.texte).flat()) for (const s of tx.saetze) assert.ok(l.textliste.includes(s), s);
  assert.ok(l.vorlesen.includes('ankreuzen · Kreuze an.'), 'Vorlese-Liste: Verb mit Anweisung');
  assert.ok(l.textliste.includes('[verbind]  Niveau N2 ·') && l.textliste.includes('[kreuz]  Niveau N1/N2 ·'), 'Niveau aus den Übungslisten');
  assert.ok(l.vorlesen.includes('die Aufgabe · die Aufgaben'));
  assert.ok(!/undefined|null|NaN/.test(l.textliste + l.vorlesen));
});

test('K3: Inhaltsdatei vorhanden (Bedingungen oben laufen)', () => assert.ok(KISTEN.some(k => k.id === 'k3')));
test('K3: Ordnungszahlen und Wörter ohne Bild (Stunde, klingeln) in Texten erlaubt, sonst nichts Neues', () => {
  const k3 = { id: 'k3' };
  assert.deepStrictEqual(woerterImText({ saetze: ['In der zweiten Stunde haben wir Sport.', 'In der fünften Stunde hat Lea Kunst.', 'Es klingelt.'] }, k3, woerter).fremd, []);
  assert.deepStrictEqual(woerterImText({ saetze: ['In der zehnten Stunde haben wir Sport.'] }, k3, woerter).fremd, ['zehnten']);
  assert.ok(woerter.klingeln && woerter.klingeln.wortart === 'verb' && !woerter.klingeln.bild && woerter.klingeln.praesens[2] === 'klingelt');
  const f = pruefeKiste({ id: 'k3', wortarten: ['nomen', 'verb'], pakete: { N1: [['klingeln']], N2: [['klingeln']] } }, woerter).join(' | ');
  assert.ok(/klingeln/.test(f), 'klingeln ohne Bild nicht in den Paketen: ' + f);
});
test('K3: ähnliche Bilder gegenseitig verwechselbar (kein Ablenker füreinander)', () => {
  for (const [x, y] of [['schueler', 'melden'], ['lehrer', 'lernen'], ['lehrerin', 'lernen'], ['schulleiterin', 'sekretariat'], ['schule', 'schulhof']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('K5: tut/weh/zehn und sagen (ohne Bild) in Texten erlaubt; ähnliche Körperbilder gegenseitig verwechselbar', () => {
  assert.deepStrictEqual(woerterImText({ saetze: ['Lea sagt: Mein Knie tut weh.', 'Ich habe zehn Finger.'] }, { id: 'k5' }, woerter).fremd, []);
  assert.ok(woerter.sagen && !woerter.sagen.bild && woerter.sagen.praesens[2] === 'sagt');
  for (const [x, y] of [['kopf', 'gesicht'], ['kopf', 'stirn'], ['gesicht', 'stirn'], ['haar', 'kopf'], ['mund', 'lippe'], ['hand', 'finger'], ['hand', 'daumen'], ['hand', 'fuehlen'],
    ['arm', 'ellenbogen'], ['arm', 'haut'], ['bein', 'knie'], ['fuss', 'zeh'], ['auge', 'sehen']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('k5: Zahl passt zum Körperteil, Sinn passt zum Organ, weh am Satzende, mein richtig', () => {
  const k5 = KISTEN.find(k => k.id === 'k5');
  assert.ok(k5, 'daten/kisten/k5.json fehlt');
  const PAARIG = ['auge', 'ohr', 'hand', 'arm', 'bein', 'fuss', 'knie', 'ellenbogen', 'schulter', 'wange', 'lippe'], ZEHN = ['finger', 'zeh'];
  const SINN = { sehe: ['auge'], höre: ['ohr'], rieche: ['nase'], schmecke: ['zunge'], fühle: ['hand', 'haut'] };
  for (const v of k5.vorlagen) {
    for (const t of v.teile) {
      if (!t.slot || !t.zahlwort) continue;
      const nur = v.slots[t.slot].nur;
      assert.ok(Array.isArray(nur), v.id + ': Zahlwort nur mit fester Liste');
      for (const id of nur) assert.ok((t.zahlwort === 'zwei' ? PAARIG : t.zahlwort === 'zehn' ? ZEHN : []).includes(id), v.id + ': ' + t.zahlwort + ' ' + id);
    }
    const verb = (v.teile.find(t => t.rolle === 'verb' && t.text) || {}).text;
    const mit = v.teile.find(t => t.praep === 'mit' && t.slot);
    if (mit) for (const id of v.slots[mit.slot].nur) assert.ok((SINN[verb] || []).includes(id), v.id + ': ' + verb + ' mit ' + id);
    if (v.teile.some(t => t.text === 'weh')) {
      assert.strictEqual(v.teile[v.teile.length - 1].text, 'weh', v.id + ': weh am Ende');
      assert.strictEqual(v.teile[v.teile.length - 1].rolle, 'verb2', v.id + ': weh ist Satzklammer');
    }
  }
  const ref = id => { const v = k5.vorlagen.find(x => x.id === id); return referenz(v, { n: v.slots.n.nur[0] }); };
  assert.strictEqual(ref('tut_weh'), 'Mein Kopf tut weh.');
  assert.strictEqual(ref('heute_tut'), 'Heute tut mein Knie weh.');
  assert.strictEqual(ref('jetzt_wasche'), 'Jetzt wasche ich meine Hände.');
  assert.strictEqual(ref('jetzt_bewege'), 'Jetzt bewege ich meinen Kopf.');
  assert.strictEqual(ref('ich_habe_zwei'), 'Ich habe zwei Augen.');
  assert.strictEqual(ref('mit_augen'), 'Mit den Augen sehe ich die Tafel.');
});

test('K5: weitere ähnliche Körperbilder gegenseitig verwechselbar', () => {
  for (const [x, y] of [['wange', 'gesicht'], ['wange', 'kopf'], ['wange', 'stirn'], ['mund', 'zunge'], ['lippe', 'zunge'], ['finger', 'daumen'], ['ellenbogen', 'haut']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('Final K5: Lesetext-Fragen mit Bildern – keine falsche Antwort mit gleichem oder ähnlichem Bild wie die richtige', () => {
  for (const kiste of KISTEN) for (const lv of Object.keys(kiste.texte || {})) for (const tx of kiste.texte[lv]) for (const f of tx.fragen) {
    if (f.art !== 'bild') continue;
    const r = woerter[f.richtig];
    for (const a of f.antworten) if (a !== f.richtig) assert.ok(woerter[a].bild !== r.bild && !(r.verwechselbar || []).includes(a), kiste.id + ' ' + tx.id + ' „' + f.frage + '“: ' + a + ' ähnelt ' + f.richtig);
  }
});

test('k6: an/aus am Satzende, Mehrzahl-Kleidung nur in der Mehrzahl, anziehen nur mit Kleidung, ähnliche Bilder verwechselbar', () => {
  const k6 = KISTEN.find(k => k.id === 'k6');
  assert.ok(k6, 'daten/kisten/k6.json fehlt');
  const PAARE = ['schuh', 'socke', 'stiefel', 'handschuh', 'sandale', 'turnschuh'], KEINE_KLEIDUNG = ['brille', 'knopf', 'aermel', 'reissverschluss', 'groesse', 'kleidung', 'guertel'];
  for (const v of k6.vorlagen) {
    const ziehe = v.teile.some(t => t.text === 'ziehe');
    if (ziehe) {
      const letzt = v.teile[v.teile.length - 1];
      assert.ok(['an', 'aus'].includes(letzt.text) && letzt.rolle === 'verb2', v.id + ': an/aus als Satzklammer am Ende');
    }
    for (const t of v.teile) {
      if (!t.slot || !v.slots[t.slot].nur) continue;
      for (const id of v.slots[t.slot].nur) {
        if (PAARE.includes(id)) assert.strictEqual(t.zahl, 'pl', v.id + ': ' + id + ' nur in der Mehrzahl');
        if (ziehe || v.teile.some(x => x.text === 'trage')) assert.ok(!KEINE_KLEIDUNG.includes(id), v.id + ': ' + id + ' ist keine Kleidung zum Anziehen');
      }
    }
  }
  const ref = id => { const v = k6.vorlagen.find(x => x.id === id); return referenz(v, { n: v.slots.n.nur[0] }); };
  assert.strictEqual(ref('ich_trage_ein'), 'Ich trage eine Hose.');
  assert.strictEqual(ref('ich_trage_pl'), 'Ich trage Schuhe.');
  assert.strictEqual(ref('ich_ziehe_an'), 'Ich ziehe die Hose an.');
  assert.strictEqual(ref('ich_ziehe_aus'), 'Ich ziehe die Schuhe aus.');
  assert.strictEqual(ref('heute_ziehe'), 'Heute ziehe ich eine Mütze an.');
  const kartenN1 = k6.satzbau.N1.map(id => k6.vorlagen.find(x => x.id === id).teile.length);
  assert.ok(kartenN1.every(n => n === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k6.satzbau.N2.every(id => { const n = k6.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['hose', 'strumpfhose'], ['hose', 'badehose'], ['unterhose', 'badehose'], ['pullover', 't-shirt'], ['pullover', 'hemd'], ['t-shirt', 'hemd'], ['t-shirt', 'kleidung'],
    ['jacke', 'kapuze'], ['regenjacke', 'kapuze'], ['muetze', 'kapuze'], ['kleid', 'rock'], ['kleid', 'badeanzug'], ['schuh', 'stiefel'], ['turnschuh', 'sandale'], ['stiefel', 'sandale'],
    ['anziehen', 'ausziehen'], ['anziehen', 'jacke'], ['ausziehen', 'pullover'], ['socke', 'strumpfhose'], ['passen', 'groesse'], ['pullover', 'aermel'], ['schlafanzug', 'pullover']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('Final K6: Bilder eindeutig (kein Paar-Bild „Sandale“, kein Fast-Doppel „Turnschuh/Schuh“), T-Shirt zwei Silben, „Was passt nicht?“ mit Kleidungs-Nomen', () => {
  const k6 = KISTEN.find(k => k.id === 'k6');
  for (const id of ['sandale', 'turnschuh']) assert.ok(!(woerter[id].kisten || []).includes('k6') && !JSON.stringify(k6).includes('"' + id + '"'), id + ' noch in K6');
  assert.deepStrictEqual(woerter['t-shirt'].silben, ['T-', 'Shirt']);
  for (const p of k6.passtNicht) for (const id of p.woerter) if (id !== p.aus) assert.strictEqual(woerter[id].wortart, 'nomen', 'Was passt nicht: ' + id + ' ist keine Kleidung');
});

test('k7: kein, Stoffnamen ohne Mehrzahl/ein, trinke nur Getränke, sauer/süß passend, Schinken nur in der Gruppe, ähnliche Bilder', () => {
  const k7 = KISTEN.find(k => k.id === 'k7');
  assert.ok(k7, 'daten/kisten/k7.json fehlt');
  const STOFF = ['milch', 'wasser', 'butter', 'reis', 'fleisch', 'kaese', 'muesli', 'hunger', 'durst', 'saft', 'schinken'], GETRAENK = ['milch', 'wasser', 'saft'];
  const SUESS = ['apfel', 'banane', 'birne', 'erdbeere', 'traube', 'orange', 'joghurt', 'muesli'];
  for (const id of STOFF) assert.ok(k7.ohneMehrzahl.includes(id), id + ' ohne Mehrzahl');
  for (const v of k7.vorlagen) {
    const verb = (v.teile.find(t => t.rolle === 'verb' && t.text) || {}).text, adj = (v.teile.find(t => t.rolle === 'adv' && ['süß', 'sauer'].includes(t.text)) || {}).text;
    for (const t of v.teile) {
      if (!t.slot || !(v.slots[t.slot] || {}).nur) continue;
      for (const id of v.slots[t.slot].nur) {
        if (STOFF.includes(id)) assert.ok(t.zahl !== 'pl' && t.art !== 'unbest', v.id + ': ' + id + ' ist ein Stoffname');
        if (verb === 'trinke') assert.ok(GETRAENK.includes(id), v.id + ': trinke ' + id);
        if (verb === 'esse') assert.ok(!GETRAENK.includes(id), v.id + ': esse ' + id);
        if (adj === 'sauer') assert.strictEqual(id, 'zitrone', v.id);
        if (adj === 'süß') assert.ok(SUESS.includes(id), v.id + ': süß ' + id);
      }
    }
  }
  assert.ok(k7.gruppen && k7.gruppen.schwein, 'Wortgruppe schwein');
  const schwein = Object.keys(woerter).filter(id => (woerter[id].gruppen || []).includes('schwein'));
  assert.ok(schwein.includes('schinken'));
  for (const lv of ['N1', 'N2']) for (const tx of k7.texte[lv]) for (const id of schwein) assert.ok(!JSON.stringify(tx).toLowerCase().includes(woerter[id].wort.toLowerCase()), tx.id + ': ' + id + ' im Lesetext');
  for (const v of k7.vorlagen) for (const t of v.teile) if (t.text) for (const id of schwein) assert.ok(!t.text.toLowerCase().includes(woerter[id].wort.toLowerCase()), v.id + ': feste Karte mit ' + id);
  const ref = id => { const v = k7.vorlagen.find(x => x.id === id); return referenz(v, Object.fromEntries(Object.entries(v.slots).map(([k, d]) => [k, d.nur[0]]))); };
  assert.strictEqual(ref('ich_mag_kein'), 'Ich mag keinen Käse.');
  assert.strictEqual(ref('ich_mag_pl'), 'Ich mag Äpfel.');
  assert.strictEqual(ref('ich_trinke'), 'Ich trinke Milch.');
  assert.strictEqual(ref('brot_mit'), 'Ich esse ein Brot mit Käse.');
  assert.strictEqual(ref('ich_esse_gern'), 'Ich esse gern Nudeln.');
  assert.ok(k7.satzbau.N1.every(id => k7.vorlagen.find(x => x.id === id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k7.satzbau.N2.every(id => { const n = k7.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['hunger', 'hungrig'], ['saft', 'orange'], ['orange', 'zitrone'], ['saft', 'zitrone'], ['milch', 'joghurt'], ['wasser', 'durst'], ['trinken', 'durst'],
    ['reis', 'muesli'], ['reis', 'suppe'], ['muesli', 'suppe'], ['apfel', 'tomate'], ['fleisch', 'schinken'], ['essen', 'lecker'], ['satt', 'hungrig'], ['kaese', 'butter'], ['sauer', 'zitrone'], ['kartoffel', 'ei']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('k4: mein richtig, Nur-Mehrzahl nur mit sind/meine, älter nur Geschwister/Cousins, alt nur Oma/Opa, Vielfalt, ähnliche Bilder', () => {
  const k4 = KISTEN.find(k => k.id === 'k4');
  assert.ok(k4, 'daten/kisten/k4.json fehlt');
  const NUR_PL = ['eltern', 'geschwister', 'grosseltern'], VERGLEICH = ['bruder', 'schwester', 'cousin', 'cousine', 'zwilling'];
  for (const v of k4.vorlagen) {
    const verb = (v.teile.find(t => t.rolle === 'verb' && t.text) || {}).text, adv = v.teile.filter(t => t.rolle === 'adv').map(t => t.text).join(' ');
    for (const t of v.teile) {
      if (!t.slot || !(v.slots[t.slot] || {}).nur) continue;
      for (const id of v.slots[t.slot].nur) {
        if (NUR_PL.includes(id)) { assert.strictEqual(t.zahl, 'pl', v.id + ': ' + id + ' nur Mehrzahl'); if (t.rolle === 'subj' || /^(ist|hat)$/.test(verb)) assert.ok(verb !== 'ist' && verb !== 'hat', v.id + ': ' + id + ' mit ' + verb); }
        if (/älter|jünger/.test(adv)) assert.ok(VERGLEICH.includes(id), v.id + ': ' + id + ' älter/jünger als ich');
        if (/^alt$/.test(adv)) assert.ok(['oma', 'opa'].includes(id), v.id + ': ' + id + ' ist alt');
      }
    }
    for (const t of v.teile) if (t.slot && v.slots[t.slot].kiste) for (const id of NUR_PL) assert.ok((v.slots[t.slot].ohne || []).includes(id) || t.zahl === 'pl', v.id + ': kiste-Slot ohne ' + id);
  }
  for (const lv of ['N1', 'N2']) for (const p of k4.pakete[lv]) assert.ok(!p.includes('alt') && !p.includes('jung'), 'alt/jung nicht in Bildübungen');
  const ref = (id, n) => { const v = k4.vorlagen.find(x => x.id === id); return referenz(v, Object.fromEntries(Object.entries(v.slots).map(([k, d]) => [k, n || d.nur[0]]))); };
  assert.strictEqual(ref('das_ist_meine', 'mama'), 'Das ist meine Mama.');
  assert.strictEqual(ref('das_ist_meine', 'opa'), 'Das ist mein Opa.');
  assert.strictEqual(ref('das_sind_meine', 'eltern'), 'Das sind meine Eltern.');
  assert.strictEqual(ref('ich_habe_zwei', 'bruder'), 'Ich habe zwei Brüder.');
  assert.strictEqual(ref('ich_habe_zwei', 'mama'), 'Ich habe zwei Mamas.');
  assert.strictEqual(ref('ist_aelter', 'bruder'), 'Mein Bruder ist älter als ich.');
  assert.strictEqual(ref('heute_besuche', 'onkel'), 'Heute besuche ich meinen Onkel.');
  assert.strictEqual(ref('wohne_bei', 'oma'), 'Ich wohne bei meiner Oma.');
  assert.strictEqual(ref('ich_wohne_in', 'wohnung'), 'Ich wohne in einer Wohnung.');
  assert.ok(k4.satzbau.N1.every(id => k4.vorlagen.find(x => x.id === id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k4.satzbau.N2.every(id => { const n = k4.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  const alleTexte = JSON.stringify(k4.texte);
  assert.ok(/zwei Mamas|zwei Papas|bei (der|meiner|seiner|ihrer) Oma/.test(alleTexte), 'Lesetexte zeigen eine andere Familienform');
  assert.ok(!/(jede|eine richtige) Familie (hat|braucht|ist)/i.test(alleTexte), 'keine Aussage, wie eine Familie sein muss');
  for (const [x, y] of [['schwester', 'tochter'], ['schwester', 'cousine'], ['tochter', 'cousine'], ['schwester', 'zwilling'], ['cousine', 'zwilling'], ['bruder', 'sohn'], ['bruder', 'cousin'], ['sohn', 'cousin'],
    ['cousin', 'cousine'], ['tante', 'mama'], ['tante', 'mutter'], ['tante', 'tochter'], ['mama', 'tochter'], ['mutter', 'tochter'], ['onkel', 'papa'], ['onkel', 'vater'], ['onkel', 'sohn'], ['papa', 'sohn'], ['vater', 'sohn'],
    ['familie', 'eltern'], ['familie', 'grosseltern'], ['eltern', 'grosseltern'], ['grosseltern', 'oma'], ['grosseltern', 'opa'], ['geschwister', 'bruder'], ['geschwister', 'schwester'], ['geschwister', 'zwilling'],
    ['nachbar', 'nachbarin'], ['nachbarin', 'haus'], ['geburtstag', 'feier'], ['hochzeit', 'feier'], ['haustier', 'familie']]) {
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  }
});

test('k8: sinnvolle Kombinationen, Stoffnamen ohne ein/Mehrzahl, ähnliche Bilder, Kartenzahl', () => {
  const k8 = KISTEN.find(k => k.id === 'k8');
  assert.ok(k8, 'daten/kisten/k8.json fehlt');
  const nur = id => k8.vorlagen.find(x => x.id === id).slots.n.nur;
  const teil = id => k8.vorlagen.find(x => x.id === id).teile.find(t => t.slot);
  const ref = (id, n) => { const v = k8.vorlagen.find(x => x.id === id); return referenz(v, { n: n || v.slots.n.nur[0] }); };
  assert.strictEqual(ref('ich_brauche', 'loeffel'), 'Ich brauche einen Löffel.');
  assert.strictEqual(ref('ich_esse_mit', 'gabel'), 'Ich esse mit der Gabel.');
  assert.strictEqual(ref('ich_trinke_aus', 'glas'), 'Ich trinke aus dem Glas.');
  assert.strictEqual(ref('zuerst_schneide', 'messer'), 'Zuerst schneide ich die Äpfel mit dem Messer.');
  assert.strictEqual(ref('zuerst_hole', 'schuessel'), 'Zuerst hole ich eine Schüssel.');
  assert.strictEqual(ref('stelle_auf_herd', 'topf'), 'Dann stelle ich den Topf auf den Herd.');
  assert.strictEqual(ref('schenke_ein', 'glas'), 'Ich schenke Milch ins Glas ein.');
  assert.strictEqual(ref('auf_dem_herd', 'topf'), 'Der Topf steht auf dem Herd.');
  assert.strictEqual(ref('zum_essen', 'abendessen'), 'Zum Abendessen gibt es Pfannkuchen.');
  assert.strictEqual(ref('fuer_pfannkuchen', 'mehl'), 'Für Pfannkuchen brauche ich Mehl.');
  for (const lv of ['N1', 'N2']) for (const id of new Set(k8.satzbau[lv].concat(k8.luecken[lv]))) {
    const v = k8.vorlagen.find(x => x.id === id);
    assert.ok(v.slots.n.kiste || v.slots.n.nur.some(x => woerter[x].kisten.includes('k8')), id + ': setzt nur Wörter anderer Kisten ein – erscheint nie');
  }
  assert.deepStrictEqual(nur('ich_trinke_aus').slice().sort(), ['becher', 'glas', 'tasse']);
  assert.ok(nur('ich_esse_mit').every(id => ['gabel', 'loeffel'].includes(id)), 'essen mit Gabel/Löffel');
  assert.ok(nur('auf_dem_herd').every(id => ['topf', 'pfanne'].includes(id)), 'auf dem Herd nur Topf/Pfanne');
  assert.deepStrictEqual(nur('schenke_ein').slice().sort(), ['becher', 'glas', 'tasse'], 'einschenken in Tasse/Becher/Glas');
  assert.deepStrictEqual(nur('zuerst_schneide'), ['messer'], 'schneiden mit dem Messer');
  assert.deepStrictEqual(nur('zum_essen').slice().sort(), ['abendessen', 'fruehstueck', 'mittagessen']);
  const STOFF = ['mehl', 'zucker', 'milch', 'butter', 'wasser', 'saft'];
  for (const v of k8.vorlagen) for (const t of v.teile) if (t.slot) for (const id of (v.slots[t.slot].nur || []))
    if (STOFF.includes(id)) assert.ok(t.art === 'ohne' || t.art === 'best', v.id + ': ' + id + ' ohne ein/eine'), assert.ok(t.zahl !== 'pl', v.id + ': ' + id + ' ohne Mehrzahl');
  assert.ok(['fruehstueck', 'mittagessen', 'abendessen'].every(id => (k8.ohneMehrzahl || []).includes(id)), 'Mahlzeiten ohne Mehrzahlübung');
  assert.ok((k8.bildMehrere || []).includes('pfannkuchen'), 'Pfannkuchen-Bild zeigt mehrere');
  assert.ok(['mehl', 'zucker'].every(id => (k8.ohneMehrzahl || []).includes(id)), 'Final K8: Mehl/Zucker in ohneMehrzahl (nie ein/eine in der Artikel-Garage)');
  assert.strictEqual(k8.texte.N1[0].neu.deckt, 'decken', 'Final K8: N2-Wort decken im N1-Text mit Wort-Hilfe');
  assert.strictEqual(k8.vorlagen.find(x => x.id === 'schenke_ein').teile.slice(-1)[0].rolle, 'verb2', 'Satzklammer: ein am Ende');
  assert.ok(k8.satzbau.N1.every(id => k8.vorlagen.find(x => x.id === id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k8.satzbau.N2.every(id => { const n = k8.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['tasse', 'becher'], ['tasse', 'glas'], ['becher', 'glas'], ['teller', 'schuessel'], ['topf', 'schuessel'], ['topf', 'pfanne'], ['herd', 'kuehlschrank'], ['herd', 'kueche'], ['kuehlschrank', 'kueche'],
    ['fruehstueck', 'mittagessen'], ['fruehstueck', 'abendessen'], ['mittagessen', 'abendessen'], ['mehl', 'zucker'],
    ['teller', 'fruehstueck'], ['teller', 'mittagessen'], ['teller', 'abendessen'], ['teller', 'pfannkuchen'], ['becher', 'fruehstueck'], ['tasse', 'fruehstueck']])
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k9: sinnvolle Kombinationen, Possessiv, ähnliche Bilder, Kartenzahl', () => {
  const k9 = KISTEN.find(k => k.id === 'k9');
  assert.ok(k9, 'daten/kisten/k9.json fehlt');
  const nur = id => k9.vorlagen.find(x => x.id === id).slots.n.nur;
  const ref = (id, n) => { const v = k9.vorlagen.find(x => x.id === id); return referenz(v, { n: n || v.slots.n.nur[0] }); };
  assert.strictEqual(ref('das_ist_mein', 'bett'), 'Das ist mein Bett.');
  assert.strictEqual(ref('das_ist_mein', 'lampe'), 'Das ist meine Lampe.');
  assert.strictEqual(ref('ball_unter', 'bett'), 'Mein Ball liegt unter dem Bett.');
  assert.strictEqual(ref('ich_sitze_auf', 'stuhl'), 'Ich sitze auf dem Stuhl.');
  assert.strictEqual(ref('ich_wohne_in', 'haus'), 'Ich wohne in einem Haus.');
  assert.strictEqual(ref('raeume_auf', 'zimmer'), 'Heute räume ich mein Zimmer auf.');
  assert.strictEqual(ref('raeume_auf', 'schrank'), 'Heute räume ich meinen Schrank auf.');
  assert.strictEqual(ref('ball_unter_jetzt', 'sofa'), 'Jetzt liegt mein Ball unter dem Sofa.');
  assert.strictEqual(ref('lege_auf_bett', 'kissen'), 'Dann lege ich das Kissen auf das Bett.');
  assert.strictEqual(ref('im_bad', 'spiegel'), 'Im Bad hängt ein Spiegel an der Wand.');
  assert.strictEqual(ref('wir_wohnen', 'wohnung'), 'Jetzt wohnen wir in einer Wohnung.');
  assert.strictEqual(ref('schlafe_in', 'bett'), 'Am Abend schlafe ich in meinem Bett.');
  for (const lv of ['N1', 'N2']) for (const id of new Set(k9.satzbau[lv].concat(k9.luecken[lv]))) {
    const v = k9.vorlagen.find(x => x.id === id);
    assert.ok(v.slots.n.kiste || v.slots.n.nur.some(x => woerter[x].kisten.includes('k9')), id + ': setzt nur Wörter anderer Kisten ein – erscheint nie');
  }
  assert.deepStrictEqual(nur('ich_sitze_auf').slice().sort(), ['sofa', 'stuhl'], 'sitzen auf Stuhl/Sofa');
  assert.deepStrictEqual(nur('ich_wohne_in').slice().sort(), ['haus', 'wohnung'], 'wohnen in Haus/Wohnung');
  assert.deepStrictEqual(nur('wir_wohnen').slice().sort(), ['haus', 'wohnung']);
  assert.ok(nur('ball_unter').concat(nur('ball_unter_jetzt')).every(id => woerter[id].merkmale.includes('moebel') && id !== 'lampe'), 'Ball unter Möbeln');
  assert.deepStrictEqual(nur('im_bad'), ['spiegel'], 'an der Wand im Bad hängt der Spiegel');
  assert.ok(nur('raeume_auf').every(id => ['zimmer', 'kinderzimmer', 'schrank', 'regal'].includes(id)), 'aufräumen: Zimmer/Schrank/Regal');
  assert.ok(nur('lege_auf_bett').every(id => ['kissen', 'ball'].includes(id)), 'aufs Bett legt man Kissen/Ball');
  assert.strictEqual(k9.vorlagen.find(x => x.id === 'raeume_auf').teile.slice(-1)[0].rolle, 'verb2', 'Satzklammer: auf am Ende');
  assert.ok(k9.pakete.N1.flat().some(id => woerter[id].wortart === 'verb'), 'N1 mit Verb');
  assert.ok(k9.satzbau.N1.every(id => k9.vorlagen.find(x => x.id === id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k9.satzbau.N2.every(id => { const n = k9.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['bett', 'sofa'], ['bett', 'schlafzimmer'], ['bett', 'kinderzimmer'], ['sofa', 'wohnzimmer'], ['bad', 'badewanne'], ['schrank', 'regal'], ['schrank', 'tuer'],
    ['kinderzimmer', 'wohnzimmer'], ['kinderzimmer', 'schlafzimmer'], ['wohnzimmer', 'schlafzimmer'], ['zimmer', 'kinderzimmer'], ['zimmer', 'wohnzimmer'], ['zimmer', 'schlafzimmer'],
    ['zimmer', 'fenster'], ['zimmer', 'stuhl'], ['haus', 'tuer'], ['haus', 'fenster'], ['kissen', 'bett']])      // Final K9: Bild zeigt das andere Ding mit
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k10: sinnvolle Kombinationen, schwache Nomen nur im Nominativ, ähnliche Bilder, Kartenzahl', () => {
  const k10 = KISTEN.find(k => k.id === 'k10');
  assert.ok(k10, 'daten/kisten/k10.json fehlt');
  const nur = id => k10.vorlagen.find(x => x.id === id).slots.n.nur;
  const ref = (id, n) => { const v = k10.vorlagen.find(x => x.id === id); return referenz(v, { n: n || v.slots.n.nur[0] }); };
  assert.strictEqual(ref('das_ist', 'hund'), 'Das ist ein Hund.');
  assert.strictEqual(ref('hund_bellt', 'hund'), 'Der Hund bellt laut.');
  assert.strictEqual(ref('ich_habe_ein', 'katze'), 'Ich habe eine Katze.');
  assert.strictEqual(ref('ich_habe_ein', 'hund'), 'Ich habe einen Hund.');
  assert.strictEqual(ref('lebt_bauernhof', 'kuh'), 'Die Kuh lebt auf dem Bauernhof.');
  assert.strictEqual(ref('fisch_schwimmt', 'fisch'), 'Der Fisch schwimmt im Wasser.');
  assert.strictEqual(ref('igel_frisst', 'igel'), 'Der Igel frisst gern Schnecken.');
  assert.strictEqual(ref('vogel_fliegt', 'vogel'), 'Jetzt fliegt der Vogel auf den Baum.');
  assert.strictEqual(ref('im_wald', 'fuchs'), 'Der Fuchs lebt gern im Wald.');
  assert.strictEqual(ref('im_zoo', 'elefant'), 'Der Elefant lebt hier im Zoo.');
  assert.strictEqual(ref('im_winter_fell', 'hase'), 'Im Winter hat der Hase ein dickes Fell.');
  assert.strictEqual(ref('frisst_gras', 'schaf'), 'Das Schaf frisst Gras auf der Wiese.');
  assert.strictEqual(ref('kann_schwimmen', 'pferd'), 'Das Pferd kann gut schwimmen.');
  for (const lv of ['N1', 'N2']) for (const id of new Set(k10.satzbau[lv].concat(k10.luecken[lv]))) {
    const v = k10.vorlagen.find(x => x.id === id);
    assert.ok(v.slots.n.kiste || v.slots.n.nur.some(x => woerter[x].kisten.includes('k10')), id + ': setzt nur Wörter anderer Kisten ein – erscheint nie');
  }
  const SCHWACH = ['hase', 'loewe', 'affe', 'elefant'];      // n-Deklination kennt die Grammatik nicht („einen Hase“)
  for (const v of k10.vorlagen) for (const t of v.teile) if (t.slot) {
    const ids = v.slots[t.slot].nur || Object.keys(woerter).filter(id => woerter[id].kisten.includes('k10') && woerter[id].wortart === 'nomen' && !(v.slots[t.slot].ohne || []).includes(id));
    if ((t.kasus || 'nom') !== 'nom') assert.ok(!ids.some(id => SCHWACH.includes(id)), v.id + ': schwaches Nomen im ' + t.kasus);
  }
  assert.ok(nur('ich_habe_ein').every(id => ['hund', 'katze', 'maus', 'fisch', 'vogel'].includes(id)), 'Haustiere');
  assert.ok(nur('lebt_bauernhof').every(id => ['kuh', 'pferd', 'schwein', 'schaf', 'huhn'].includes(id)), 'Bauernhoftiere');
  assert.ok(nur('frisst_gras').every(id => ['kuh', 'pferd', 'schaf'].includes(id)), 'Gras fressen Kuh/Pferd/Schaf');
  assert.ok(nur('im_wald').every(id => ['igel', 'fuchs', 'eichhoernchen'].includes(id)), 'Waldtiere');
  assert.ok(nur('im_zoo').every(id => ['elefant', 'loewe', 'affe'].includes(id)), 'Zootiere');
  assert.deepStrictEqual(nur('hund_bellt'), ['hund']);
  assert.ok((k10.vorlagen.find(x => x.id === 'das_ist').slots.n.ohne || []).includes('fell'), 'Final K10: nie „Das ist ein Fell.“ zum Bild eines Tiers mit Fell');
  assert.strictEqual(k10.vorlagen.find(x => x.id === 'kann_schwimmen').teile.slice(-1)[0].rolle, 'verb2', 'Satzklammer: schwimmen am Ende');
  assert.ok(k10.pakete.N1.flat().some(id => woerter[id].wortart === 'verb'), 'N1 mit Verb');
  assert.ok(k10.satzbau.N1.every(id => k10.vorlagen.find(x => x.id === id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k10.satzbau.N2.every(id => { const n = k10.vorlagen.find(x => x.id === id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['hund', 'bellen'], ['hund', 'fell'], ['schaf', 'fell'], ['hase', 'fressen'], ['vogel', 'fliegen'], ['vogel', 'feder'], ['fliegen', 'feder'], ['vogel', 'huhn'], ['huhn', 'bauernhof'], ['fisch', 'schwimmen'], ['igel', 'fell']])      // Final K10: Fell-Bild wirkt wie ein Igel
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k11: Farben nur bei Farb-Vorlagen, Gegensätze passend, festes Adjektiv nur im Satzbau, ähnliche Bilder, Kartenzahl', () => {
  const k11 = KISTEN.find(k => k.id === 'k11');
  assert.ok(k11, 'daten/kisten/k11.json fehlt');
  const V = id => k11.vorlagen.find(x => x.id === id), nur = id => V(id).slots.n.nur;
  const ref = (id, n, f) => referenz(V(id), f ? { n, f } : { n });
  assert.strictEqual(ref('das_ist', 'kreis'), 'Das ist ein Kreis.');
  assert.strictEqual(ref('ball_ist', 'rot'), 'Der Ball ist rot.');
  assert.strictEqual(ref('kreis_ist', 'gross'), 'Der Kreis ist groß.');
  assert.strictEqual(ref('ich_male', 'kreis'), 'Ich male einen Kreis.');
  assert.strictEqual(ref('stift_ist', 'lang'), 'Der Stift ist sehr lang.');
  assert.strictEqual(ref('buch_ist', 'dick'), 'Das Buch ist sehr dick.');
  assert.strictEqual(ref('tasche_ist', 'schwer'), 'Die Tasche ist sehr schwer.');
  assert.strictEqual(ref('male_gross', 'kreis'), 'Ich male jetzt einen großen Kreis.');
  assert.strictEqual(ref('male_klein', 'dreieck'), 'Ich male dann ein kleines Dreieck.');
  assert.strictEqual(ref('male_klein', 'kreis'), 'Ich male dann einen kleinen Kreis.');
  assert.strictEqual(ref('ball_klein', 'blau'), 'Der große Ball ist rot, der kleine ist blau.');
  assert.strictEqual(ref('mal_form', 'kreis', 'rot'), 'Mal den Kreis rot.');
  const FARBEN = ['rot', 'blau', 'gelb', 'gruen', 'schwarz', 'weiss', 'braun', 'lila', 'rosa', 'grau'];
  assert.deepStrictEqual(nur('ball_ist').slice().sort(), FARBEN.slice().sort());
  assert.deepStrictEqual(nur('ball_klein').slice().sort(), FARBEN.filter(x => x !== 'rot').sort(), 'nie „rot, der kleine ist rot“');
  for (const [id, erlaubt] of [['kreis_ist', ['gross', 'klein']], ['stift_ist', ['lang', 'kurz']], ['buch_ist', ['dick', 'duenn']], ['tasche_ist', ['schwer', 'leicht']]])
    assert.ok(nur(id).every(x => erlaubt.includes(x)), id + ': passt zum Ding');
  const ok11 = !V('viereck_ist') && !k11.vorlagen.some(v => /^(der Kreis|das Viereck|das Dreieck|das Rechteck)$/.test((v.teile[0] || {}).text || '') && (v.slots.n.nur || []).some(x => ['rund', 'eckig'].includes(x)));
  assert.ok(ok11, 'Final K11: nie „Der Kreis ist ___“ mit rund/eckig – immer wahr, falsche Karte wäre richtig; nie „Das Viereck ist groß“ zum Kreis-Bild');
  for (const id of ['das_ist', 'ich_male', 'male_gross', 'male_klein', 'mal_form']) assert.ok(nur(id).every(x => ['kreis', 'viereck', 'dreieck', 'rechteck'].includes(x)), id + ': nur Formen');
  assert.ok(V('mal_form').slots.f.werte.every(f => ['blau', 'rot', 'gelb', 'grün'].includes(f)), 'Lies und mach kennt vier Farben');
  assert.deepStrictEqual(k11.szene.orte, []);
  for (const lv of ['N1', 'N2']) {
    for (const id of new Set(k11.satzbau[lv].concat(k11.luecken[lv], k11.aussagen[lv], k11.anweisungen[lv]))) {
      const v = V(id), ids = v.slots.n.nur || [];
      assert.ok(ids.some(x => woerter[x].kisten.includes('k11')), id + ': setzt nur Wörter anderer Kisten ein – erscheint nie');
      if (v.teile.some(t => t.adj)) assert.ok(k11.satzbau[lv].includes(id) && !k11.aussagen[lv].includes(id), id + ': festes Adjektiv nur im Satzbau (Bild zeigt die Größe nicht)');
    }
    assert.ok(k11.anweisungen[lv].includes('mal_form'), 'Lesemalblatt: Lies und mach ' + lv);
  }
  for (const lv of ['N1', 'N2']) for (const id of k11.aussagen[lv]) {      // Final K11: Stimmt das? muss auch „nein“ können (groß/klein verwechselbar → immer „ja“)
    const ids = V(id).slots.n.nur;
    assert.ok(ids.some(a => ids.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': Stimmt das? wäre immer „ja“');
  }
  assert.ok(k11.pakete.N1.flat().some(id => woerter[id].wortart === 'adjektiv'), 'N1 mit Adjektiv');
  assert.ok(k11.satzbau.N1.every(id => V(id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k11.satzbau.N2.every(id => { const n = V(id).teile.length; return V(id).vor ? n === 3 : n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten (mit festem Hauptsatz 3)');
  const paare = [['gross', 'klein'], ['lang', 'kurz'], ['dick', 'duenn'], ['lang', 'stift'], ['kurz', 'stift'], ['dick', 'buch'], ['duenn', 'buch'], ['leicht', 'feder'], ['kreis', 'rund'],
    ['viereck', 'rechteck'], ['eckig', 'viereck'], ['rund', 'ball'], ['gelb', 'rund'], ['schwer', 'grau'], ['schwer', 'schwarz'], ['kreis', 'gross'], ['kreis', 'klein'],
    ['rund', 'gross'], ['rund', 'klein'], ['grau', 'kurz'], ['grau', 'lang'], ['weiss', 'leicht']]      // Final K11: Kreis-Bilder sind rund, graue Stifte, fast weiße Feder
    .concat(['kreis', 'viereck', 'eckig', 'gross', 'klein', 'lang', 'kurz', 'dick', 'duenn', 'leicht'].map(x => ['blau', x]));      // Bild entscheidet: blaue Formen, Stifte, Bücher, Feder
  for (const [x, y] of paare) assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k12: sinnvolle Kombinationen, N1 nur N1-Wörter, Szene eine Präposition je Ort, ähnliche Bilder, Kartenzahl', () => {
  const k12 = KISTEN.find(k => k.id === 'k12');
  assert.ok(k12, 'daten/kisten/k12.json fehlt');
  const V = id => k12.vorlagen.find(x => x.id === id);
  const ref = (id, b) => referenz(V(id), b);
  assert.strictEqual(ref('das_ist', { n: 'schaukel' }), 'Das ist eine Schaukel.');
  assert.strictEqual(ref('spiele_mit', { n: 'ball' }), 'Ich spiele mit dem Ball.');
  assert.strictEqual(ref('spiele_mit', { n: 'puppe' }), 'Ich spiele mit der Puppe.');
  assert.strictEqual(ref('ich_habe', { n: 'teddy' }), 'Ich habe einen Teddy.');
  assert.strictEqual(ref('ich_male', { n: 'auto' }), 'Ich male ein Auto.');
  assert.strictEqual(ref('nachmittag_fahre', { n: 'fahrrad' }), 'Am Nachmittag fahre ich Fahrrad.');
  assert.strictEqual(ref('nachmittag_fahre', { n: 'roller' }), 'Am Nachmittag fahre ich Roller.');
  assert.strictEqual(ref('fussball', { n: 'fussball' }), 'Nach der Schule spielen wir Fußball.');
  assert.strictEqual(ref('im_sandkasten', { n: 'sandkasten' }), 'Mira spielt gern im Sandkasten.');
  assert.strictEqual(ref('klettert', { n: 'klettergeruest' }), 'Ben klettert schnell auf das Klettergerüst.');
  assert.strictEqual(ref('verstecke', { n: 'rutsche' }), 'Ich verstecke mich hinter der Rutsche.');
  assert.strictEqual(ref('habe_n2', { n: 'roller' }), 'Ich habe einen Roller.');
  assert.strictEqual(ref('setz_auf', { n: 'teddy', o: 'schaukel' }), 'Setz den Teddy auf die Schaukel.');
  assert.strictEqual(ref('leg_in', { n: 'auto', o: 'sandkasten' }), 'Leg das Auto in den Sandkasten.');
  for (const id of ['nachmittag_fahre', 'fussball']) assert.ok(V(id).teile.some(t => t.slot && t.art === 'ohne'), id + ': ohne Artikel');
  const n1 = id => woerter[id].niveau === 1;      // Slot-Listen kennen kein Niveau: N1-Vorlagen nur mit N1-Wörtern
  for (const feld of ['aussagen', 'luecken', 'satzbau', 'anweisungen']) for (const id of k12[feld].N1)
    for (const d of Object.values(V(id).slots)) if (Array.isArray(d.nur)) assert.ok(d.nur.every(n1), feld + ' N1 ' + id + ': N2-Wort in ' + d.nur);
  const SPIELZEUG = ['ball', 'puppe', 'auto', 'teddy', 'wuerfel'];
  assert.deepStrictEqual(k12.szene.dinge.slice().sort(), SPIELZEUG.slice().sort());
  assert.deepStrictEqual(k12.szene.orte.map(o => o.id).sort(), ['rutsche', 'sandkasten', 'schaukel']);
  const praepVon = {};
  for (const lv of ['N1', 'N2']) for (const id of k12.anweisungen[lv]) {
    const v = V(id), o = v.teile.find(t => t.slot === 'o');
    if (v.slots.n.nur !== 'szene') assert.ok(v.slots.n.nur.every(x => SPIELZEUG.includes(x)), id + ': nur Spielzeug');
    if (!o) continue;
    for (const ort of v.slots.o.nur) { praepVon[ort] = praepVon[ort] || o.praep; assert.strictEqual(praepVon[ort], o.praep, ort + ': zwei Präpositionen (Szene prüft nur den Ort)'); }
  }
  assert.deepStrictEqual(praepVon, { schaukel: 'auf', rutsche: 'auf', sandkasten: 'in' });
  for (const lv of ['N1', 'N2']) for (const id of k12.aussagen[lv]) {      // Stimmt das? muss auch „nein“ können
    const d = V(id).slots.n;
    if (Array.isArray(d.nur)) assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“');
  }
  assert.ok(k12.pakete.N1.flat().some(id => woerter[id].wortart === 'verb'), 'N1 mit Verb');
  for (const lv of ['N1', 'N2']) for (const id of k12.satzbau[lv]) {      // Final K12: freies Mittelfeld nähme „Ich verstecke hinter der Rutsche mich.“ an
    const v = V(id);
    if (v.teile.some(t => /^(mich|dich|sich)$/.test(t.text || ''))) assert.ok(v.teile.length <= 3, id + ': Reflexivpronomen mit weiterem Satzglied im Mittelfeld');
  }
  assert.ok(V('setz_auf').slots.n.nur.every(x => ['puppe', 'teddy'].includes(x)), 'Final K12: setzen nur Puppe/Teddy');
  assert.ok(V('leg_auf') && V('leg_auf').slots.n.nur.every(x => ['ball', 'wuerfel', 'auto'].includes(x)), 'Final K12: legen für Ball, Würfel, Auto');
  assert.ok(k12.anweisungen.N1.includes('leg_auf'), 'leg_auf in N1');
  assert.strictEqual(ref('leg_auf', { n: 'ball', o: 'rutsche' }), 'Leg den Ball auf die Rutsche.');
  assert.ok(k12.satzbau.N1.every(id => V(id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k12.satzbau.N2.every(id => { const n = V(id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  for (const [x, y] of [['schaukel', 'klettergeruest'], ['spielplatz', 'schaukel'], ['spielplatz', 'rutsche'], ['spielplatz', 'sandkasten'], ['ball', 'fussball'], ['spielen', 'ball'], ['spielen', 'fussball'], ['fahrrad', 'roller'], ['spielplatz', 'klettergeruest'], ['rutsche', 'klettergeruest']])      // Final K12: Klettergerüst ist Spielplatzgerät, Rutsche mit gleicher Leiter
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k13: Krankheiten ohne Artikel, Bauchschmerzen nur Mehrzahl, zur Ärztin, ähnliche Bilder, Kartenzahl', () => {
  const k13 = KISTEN.find(k => k.id === 'k13');
  assert.ok(k13, 'daten/kisten/k13.json fehlt');
  const V = id => k13.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'seife'), 'Das ist eine Seife.');
  assert.strictEqual(ref('bin_beim_arzt', 'arzt'), 'Ich bin beim Arzt.');
  assert.strictEqual(ref('bin_beim_arzt', 'aerztin'), 'Ich bin bei der Ärztin.');
  assert.strictEqual(ref('ich_brauche', 'pflaster'), 'Ich brauche ein Pflaster.');
  assert.strictEqual(ref('arzt_hilft', 'aerztin'), 'Die Ärztin hilft mir.');
  assert.strictEqual(ref('ich_wasche', 'waschen'), 'Ich wasche meine Hände.');
  assert.strictEqual(ref('mit_krank', 'fieber'), 'Mit Fieber bleibe ich zu Hause.');
  assert.strictEqual(ref('bauch_bleibe', 'bauchschmerzen'), 'Mit Bauchschmerzen bleibe ich zu Hause.');
  assert.strictEqual(ref('ich_habe_krank', 'husten'), 'Ich habe Husten.');
  assert.strictEqual(ref('zum_arzt', 'aerztin'), 'Heute gehe ich zur Ärztin.');
  assert.strictEqual(ref('zum_arzt', 'arzt'), 'Heute gehe ich zum Arzt.');
  assert.strictEqual(ref('arbeitet', 'aerztin'), 'Die Ärztin arbeitet heute im Krankenhaus.');
  assert.strictEqual(ref('dusche', 'duschen'), 'Jeden Abend dusche ich mit Seife.');
  assert.strictEqual(ref('kaemme', 'kaemmen'), 'Jeden Morgen kämme ich meine Haare.');
  const KRANKHEIT = ['fieber', 'husten', 'schnupfen', 'bauchschmerzen'];
  for (const v of k13.vorlagen) for (const t of v.teile) if (t.slot && v.slots[t.slot].nur && v.slots[t.slot].nur.some(x => KRANKHEIT.includes(x)))
    assert.strictEqual(t.art, 'ohne', v.id + ': Krankheit ohne Artikel');
  assert.ok((V('das_ist').slots.n.ohne || []).filter(x => KRANKHEIT.includes(x)).length >= 3, 'nie „Das ist ein Fieber.“');
  assert.strictEqual(V('bauch_bleibe').teile.find(t => t.slot).zahl, 'pl', 'Bauchschmerzen nur in der Mehrzahl');
  for (const lv of ['N1', 'N2']) {
    assert.ok(!k13.luecken[lv].includes('zum_arzt'), 'zum/zur nie als Lücke');
    for (const id of k13.aussagen[lv]) { const d = V(id).slots.n; if (Array.isArray(d.nur)) assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“'); }
    for (const id of k13.satzbau[lv]) { const v = V(id); if (v.teile.some(t => /^(mich|dich|sich|mir|dir|ihm)$/.test(t.text || ''))) assert.ok(v.teile.length <= 3, id + ': Pronomen mit weiterem Satzglied im Mittelfeld'); }
  }
  for (const lv of ['N1', 'N2']) assert.ok(['nomen', 'verb'].every(wa => k13.pakete[lv][0].some(id => woerter[id].wortart === wa)), lv + ': erstes Paket mit Nomen und Verb (Stufe 1 Bildkarten)');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k13[feld][lv]) {      // Sätze erscheinen nur, wenn ihr Wort im Paket der Stufe steht
    const v = V(id), d = v.slots.n, pool = k13.pakete[lv].flat();
    assert.ok(d.kiste || d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie (Wort nicht in den Paketen)');
  }
  assert.deepStrictEqual(k13.wortarten, ['nomen', 'verb'], 'krank ist das einzige Adjektiv mit Bild – Hör genau hätte nur ein Bild');
  assert.ok(k13.satzbau.N1.every(id => V(id).teile.length === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k13.satzbau.N2.every(id => { const n = V(id).teile.length; return n >= 4 && n <= 6; }), 'Satzbau N2: 4–6 Karten');
  const KRANK = ['krank', 'fieber', 'husten', 'schnupfen', 'bauchschmerzen'];      // Final K13: kranke Kinder sehen sich ähnlich – nie zwei davon in einer Bildfrage
  for (const lv of ['N1', 'N2']) for (const tx of k13.texte[lv]) for (const f of tx.fragen) if (f.art === 'bild') assert.ok(f.antworten.filter(a => KRANK.includes(a)).length <= 1, tx.id + ' „' + f.frage + '“');
  assert.deepStrictEqual(V('mit_krank').slots.n.nur, ['fieber'], 'Final K13: zu Hause bleiben nur mit Fieber (nicht mit Schnupfen/Husten)');
  assert.ok((woerter.fuehlen.verwechselbar || []).includes('waschen') && (woerter.waschen.verwechselbar || []).includes('fuehlen'), 'Final K13: fühlen (Hand auf Wasser) / Hände waschen');
  for (const [x, y] of [['krank', 'fieber'], ['krank', 'husten'], ['krank', 'schnupfen'], ['krank', 'bauchschmerzen'], ['arzt', 'aerztin'], ['waschen', 'hand'], ['waschen', 'seife'], ['waschen', 'duschen']])
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k14: Wochentage ohne Artikel, trennbares Verb, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl', () => {
  const k14 = KISTEN.find(k => k.id === 'k14');
  assert.ok(k14, 'daten/kisten/k14.json fehlt');
  const V = id => k14.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('heute_ist', 'montag'), 'Heute ist Montag.');
  assert.strictEqual(ref('nacht_schlafe', 'nacht'), 'In der Nacht schlafe ich.');
  assert.strictEqual(ref('ich_mag', 'sonntag'), 'Ich mag den Sonntag.');
  assert.strictEqual(ref('ich_mag', 'nacht'), 'Ich mag die Nacht.');
  assert.strictEqual(ref('ist_schoen', 'abend'), 'Der Abend ist schön.');
  assert.strictEqual(ref('um_sieben', 'aufstehen'), 'Um sieben Uhr stehe ich auf.');
  assert.strictEqual(ref('fruehstuecke', 'fruehstuecken'), 'Am Morgen frühstücke ich in der Küche.');
  assert.strictEqual(ref('putze', 'putzen'), 'Am Abend putze ich meine Zähne.');
  assert.strictEqual(ref('woche_tage', 'woche'), 'Eine Woche hat immer sieben Tage.');
  assert.strictEqual(ref('jahr_monate', 'jahr'), 'Ein Jahr hat immer zwölf Monate.');
  assert.strictEqual(ref('frueh_auf', 'spaet'), 'Heute stehe ich spät auf.');
  assert.strictEqual(ref('sehe_uhr', 'uhr'), 'Ich sehe schnell auf die Uhr.');
  assert.strictEqual(ref('minute_brauche', 'minute'), 'Für die Hausaufgabe brauche ich zehn Minuten.');
  assert.strictEqual(ref('das_ist', 'montag'), 'Das ist der Montag.');
  assert.strictEqual(ref('das_ist', 'nacht'), 'Das ist die Nacht.');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k14.aussagen[lv], ['das_ist'], 'Final K14: Stimmt das? nur mit Satz über das Bild (nicht „Heute ist …“ – echter Wochentag; nicht „Ich mag …“)');
  for (const lv of ['N1', 'N2']) for (const id of k14.satzbau[lv]) assert.ok(!V(id).teile.some(t => t.text === 'sehr'), 'Final K14: „sehr“ als eigene Karte – „Eine Minute ist kurz sehr.“ würde gelobt');
  const karten = id => { const v = KI.vorlage(V(id), k14, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k14.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k14.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 6), 'Satzbau N2: 4–6 Karten');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k14[feld][lv]) {
    const d = V(id).slots.n, pool = k14.pakete[lv].flat();
    assert.ok(d.kiste || d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) {
    for (const id of k14.aussagen[lv]) { const d = V(id).slots.n; assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“'); }
    for (const id of k14.luecken[lv]) assert.ok(V(id).teile.every(t => !t.slot || t.art !== 'ohne'), id + ': Lücke ohne Artikel');
    assert.ok(['nomen', 'verb'].every(wa => k14.pakete[lv][0].some(id => woerter[id].wortart === wa)), lv + ': erstes Paket mit Nomen und Verb');
  }
  const TAGE = ['montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonntag'];
  assert.strictEqual(V('heute_ist').teile.find(t => t.slot).art, 'ohne', 'Heute ist Montag. – ohne Artikel');
  assert.ok(V('heute_ist').slots.n.nur.every(x => TAGE.includes(x)), 'Heute ist … nur Wochentage');
  for (const [x, y] of [['morgen', 'abend'], ['morgen', 'frueh'], ['abend', 'frueh'], ['mittag', 'morgen'], ['nacht', 'schlafen'], ['uhr', 'minute'], ['uhr', 'spaet'], ['minute', 'spaet'], ['fruehstuecken', 'fruehstueck']].concat(TAGE.map(t => ['woche', t])))
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k15: unpersönliches es, ohne Artikel, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl', () => {
  const k15 = KISTEN.find(k => k.id === 'k15');
  assert.ok(k15, 'daten/kisten/k15.json fehlt');
  const V = id => k15.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'sonne'), 'Das ist die Sonne.');
  assert.strictEqual(ref('das_ist', 'gewitter'), 'Das ist das Gewitter.');
  assert.strictEqual(ref('heute_scheint', 'sonne'), 'Heute scheint die Sonne.');
  assert.strictEqual(ref('heute_weht', 'wind'), 'Heute weht der Wind.');
  assert.strictEqual(ref('es_ist', 'kalt'), 'Es ist kalt.');
  assert.strictEqual(ref('ich_sehe', 'wolke'), 'Ich sehe die Wolke.');
  assert.strictEqual(ref('ich_mag', 'sommer'), 'Ich mag den Sommer.');
  assert.strictEqual(ref('ich_mag', 'sonne'), 'Ich mag die Sonne.');
  assert.strictEqual(ref('ist_schoen', 'fruehling'), 'Der Frühling ist schön.');
  assert.strictEqual(ref('trage', 'sandale'), 'Ich trage Sandalen.');
  assert.strictEqual(ref('sommer_trage', 'sandale'), 'Im Sommer trage ich Sandalen.');
  assert.ok(k15.bildMehrere.includes('sandale'), 'Sandalen-Bild zeigt ein Paar (Final K6) – keine Mehrzahl-Aufgabe');
  assert.strictEqual(ref('fruehling_regnet', 'fruehling'), 'Im Frühling regnet es viel.');
  assert.strictEqual(ref('winter_schneit', 'winter'), 'Im Winter schneit es in den Bergen.');
  assert.strictEqual(ref('herbst_fallen', 'herbst'), 'Im Herbst fallen die Blätter von den Bäumen.');
  assert.strictEqual(ref('sommer_warm', 'sommer'), 'Im Sommer ist es warm.');
  assert.strictEqual(ref('herbst_windig', 'windig'), 'Im Herbst ist es windig.');
  assert.strictEqual(ref('regen_nass', 'nass'), 'Nach dem Regen ist die Straße nass.');
  assert.strictEqual(ref('gewitter_bleiben', 'gewitter'), 'Bei Gewitter bleiben wir im Haus.');
  assert.strictEqual(ref('blitz_sehe', 'blitz'), 'Bei Gewitter sehe ich einen Blitz.');
  assert.strictEqual(ref('nebel_sehe', 'nebel'), 'Im Nebel sehe ich nicht viel.');
  assert.strictEqual(ref('eis_wird', 'eis'), 'Im Winter wird das Wasser zu Eis.');
  assert.strictEqual(ref('schirm_nehme', 'regenschirm'), 'Bei Regen nehme ich einen Regenschirm.');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k15.aussagen[lv], ['das_ist'], 'Stimmt das? nur über das Bild (Final K14)');
  for (const lv of ['N1', 'N2']) for (const id of k15.satzbau[lv]) assert.ok(!V(id).teile.some(t => ['sehr', 'immer', 'oft', 'schnell'].includes(t.text)), id + ': Adverb-Karte (Final K14)');
  assert.deepStrictEqual(k15.wortarten, ['nomen', 'adjektiv'], 'regnen/schneien teilen das Bild mit Regen/Schnee – keine Verb-Bildkarte');
  const karten = id => { const v = KI.vorlage(V(id), k15, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k15.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k15.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 6), 'Satzbau N2: 4–6 Karten');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k15[feld][lv]) {
    const d = V(id).slots.n, pool = k15.pakete[lv].flat();
    assert.ok(d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) {
    for (const id of k15.aussagen[lv]) { const d = V(id).slots.n; assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“'); }
    for (const id of k15.luecken[lv]) assert.ok(V(id).teile.every(t => !t.slot || (t.art !== 'ohne' && !t.praep)), id + ': Lücke ohne Artikel oder mit Verschmelzung');
    assert.ok(['nomen', 'adjektiv'].every(wa => k15.pakete[lv][0].some(id => woerter[id].wortart === wa)), lv + ': erstes Paket mit Nomen und Adjektiv');
  }
  for (const tx of k15.texte.N1.concat(k15.texte.N2)) assert.ok(!Object.values(tx.neu).includes('blatt'), tx.id + ': Blätter (Baum) ≠ Blatt Papier');
  for (const [x, y] of [['regen', 'wolke'], ['schnee', 'wolke'], ['gewitter', 'wolke'], ['regen', 'schnee'], ['gewitter', 'blitz'], ['sonne', 'sommer'], ['regenschirm', 'sommer'], ['regenschirm', 'regen'], ['schnee', 'winter'], ['schnee', 'eis'], ['winter', 'kalt'], ['eis', 'kalt'], ['wind', 'herbst'], ['windig', 'herbst'], ['nass', 'regen']])
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k16: Verschmelzung, Richtungswort, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl', () => {
  const k16 = KISTEN.find(k => k.id === 'k16');
  assert.ok(k16, 'daten/kisten/k16.json fehlt');
  const V = id => k16.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'bus'), 'Das ist der Bus.');
  assert.strictEqual(ref('das_ist', 'polizei'), 'Das ist die Polizei.');
  assert.strictEqual(ref('ampel_rot', 'ampel'), 'Die Ampel ist rot.');
  assert.strictEqual(ref('ich_sehe', 'zug'), 'Ich sehe den Zug.');
  assert.strictEqual(ref('gehe_zur', 'schule'), 'Ich gehe zur Schule.');
  assert.strictEqual(ref('ist_lang', 'strasse'), 'Die Straße ist lang.');
  assert.strictEqual(ref('ist_gross', 'haus'), 'Das Haus ist groß.');
  assert.strictEqual(ref('ampel_bleibe', 'ampel'), 'An der Ampel bleibe ich stehen.');
  assert.strictEqual(ref('ueber_strasse', 'strasse'), 'Bei Grün gehe ich über die Straße.');
  assert.strictEqual(ref('ueber_strasse', 'zebrastreifen'), 'Bei Grün gehe ich über den Zebrastreifen.');
  assert.strictEqual(ref('gehe_richtung', 'links'), 'An der Ampel gehe ich links.');
  assert.strictEqual(ref('gehe_richtung', 'geradeaus'), 'An der Ampel gehe ich geradeaus.');
  assert.strictEqual(ref('mit_fahre', 'bus'), 'Mit dem Bus fahre ich zur Schule.');
  assert.strictEqual(ref('mit_fahre', 'fahrrad'), 'Mit dem Fahrrad fahre ich zur Schule.');
  assert.strictEqual(ref('haltestelle_warte', 'haltestelle'), 'An der Haltestelle warte ich auf den Bus.');
  assert.strictEqual(ref('kaufe_brot', 'baeckerei'), 'In der Bäckerei kaufe ich Brot.');
  assert.strictEqual(ref('kaufe_brot', 'supermarkt'), 'Im Supermarkt kaufe ich Brot.');
  assert.strictEqual(ref('polizei_hilft', 'polizei'), 'Die Polizei hilft den Kindern auf der Straße.');
  assert.strictEqual(ref('feuer_rufen', 'feuerwehr'), 'Bei Feuer rufen wir die Feuerwehr.');
  assert.strictEqual(ref('zum_spielplatz', 'spielplatz'), 'Nach der Schule gehe ich zum Spielplatz.');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k16.aussagen[lv], ['das_ist'], 'Stimmt das? nur über das Bild (Final K14)');
  for (const lv of ['N1', 'N2']) for (const id of k16.satzbau[lv]) assert.ok(!V(id).teile.some(t => ['sehr', 'immer', 'oft', 'schnell'].includes(t.text)), id + ': Adverb-Karte (Final K14)');
  assert.deepStrictEqual(k16.wortarten, ['nomen', 'funktion'], 'links/rechts/geradeaus als Bildkarten');
  assert.ok(!k16.pakete.N1.flat().some(id => ['fahrrad', 'spielplatz'].includes(id)), 'Fahrrad/Spielplatz erst in N2 (Niveau 2)');
  assert.deepStrictEqual(k16.pakete.N2.flat().filter(id => woerter[id].wortart === 'funktion').sort(), ['geradeaus', 'links', 'rechts'], 'drei Richtungen – Hör genau mit drei Bildern');
  const karten = id => { const v = KI.vorlage(V(id), k16, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k16.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k16.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 6), 'Satzbau N2: 4–6 Karten');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k16[feld][lv]) {
    const d = V(id).slots.n, pool = k16.pakete[lv].flat();
    assert.ok(d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) {
    for (const id of k16.aussagen[lv]) { const d = V(id).slots.n; assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“'); }
    for (const id of k16.luecken[lv]) assert.ok(V(id).teile.every(t => !t.slot || (t.art !== 'ohne' && !t.praep)), id + ': Lücke ohne Artikel oder mit Verschmelzung');
  }
  assert.ok(woerter.polizei.nurEinzahl, 'Polizei nur Einzahl – nie „eine Polizei“');
  const ROTE_BILDER = ['haus', 'auto', 'zug', 'feuerwehr'];      // Final K16: rotes Dach, rote Fahrzeuge
  for (const tx of k16.texte.N1.concat(k16.texte.N2)) for (const f of tx.fragen.filter(f => f.art === 'bild' && /\brot\b/.test(f.frage)))
    assert.ok(!f.antworten.some(x => x !== f.richtig && ROTE_BILDER.includes(x)), tx.id + ': „' + f.frage + '“ – Ablenker mit rotem Bild: ' + f.antworten.join(', '));
  for (const [x, y] of [['bus', 'haltestelle'], ['strasse', 'geradeaus'], ['strasse', 'zebrastreifen'], ['baeckerei', 'haus'], ['baeckerei', 'schule'], ['baeckerei', 'supermarkt'], ['haus', 'schule']])
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
});

test('k17: Ware mit unbestimmtem Artikel, W-Frage, Geld ohne Mehrzahl, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl', () => {
  const k17 = KISTEN.find(k => k.id === 'k17');
  assert.ok(k17, 'daten/kisten/k17.json fehlt');
  const V = id => k17.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'geld'), 'Das ist das Geld.');
  assert.strictEqual(ref('das_ist', 'portemonnaie'), 'Das ist das Portemonnaie.');
  assert.strictEqual(ref('moechte', 'brot'), 'Ich möchte ein Brot.');
  assert.strictEqual(ref('moechte', 'apfel'), 'Ich möchte einen Apfel.');
  assert.strictEqual(ref('moechte', 'tuete'), 'Ich möchte eine Tüte.');
  assert.strictEqual(ref('kostet', 'euro'), 'Das kostet einen Euro.');
  assert.strictEqual(ref('kostet', 'cent'), 'Das kostet einen Cent.');
  assert.strictEqual(ref('ich_verb', 'bezahlen'), 'Ich bezahle das Brot.');
  assert.strictEqual(ref('ich_verb', 'kaufen'), 'Ich kaufe das Brot.');
  assert.strictEqual(ref('nehme', 'korb'), 'Ich nehme den Korb.');
  assert.strictEqual(ref('ist_billig', 'billig'), 'Die Banane ist billig.');
  assert.strictEqual(ref('ist_billig', 'teuer'), 'Die Banane ist teuer.');
  assert.strictEqual(ref('wie_viel', 'banane'), 'Wie viel kostet die Banane im Laden?');
  assert.strictEqual(ref('wie_viel', 'apfel'), 'Wie viel kostet der Apfel im Laden?');
  assert.ok(!V('wie_viel').slots.n.nur.includes('korb'), 'Review: kein „Wie viel kostet der Korb?“');
  assert.strictEqual(ref('kasse_bezahle', 'kasse'), 'An der Kasse bezahle ich das Brot.');
  assert.strictEqual(ref('wechselgeld', 'wechselgeld'), 'An der Kasse bekomme ich das Wechselgeld.');
  assert.strictEqual(ref('kassiererin', 'kassiererin'), 'Die Kassiererin arbeitet heute an der Kasse.');
  assert.strictEqual(ref('angebot', 'angebot'), 'Heute sind die Äpfel im Angebot.');
  assert.strictEqual(ref('apotheke', 'apotheke'), 'In der Apotheke kaufe ich ein Pflaster.');
  assert.strictEqual(ref('markt', 'markt'), 'Auf dem Markt kaufen wir Äpfel.');
  assert.strictEqual(ref('baeckerei', 'baeckerei'), 'In der Bäckerei kaufe ich ein Brot.');
  assert.strictEqual(ref('zettel', 'einkaufszettel'), 'Heute schreibt Mama einen Einkaufszettel.');
  assert.strictEqual(ref('portemonnaie', 'portemonnaie'), 'Ich habe das Geld im Portemonnaie.');
  assert.strictEqual(ref('mit_geld', 'geldschein'), 'An der Kasse bezahle ich mit einem Geldschein.');
  assert.strictEqual(ref('mit_geld', 'muenze'), 'An der Kasse bezahle ich mit einer Münze.');
  assert.strictEqual(V('wie_viel').typ, 'w');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k17.aussagen[lv], ['das_ist'], 'Stimmt das? nur über das Bild (Final K14)');
  for (const lv of ['N1', 'N2']) for (const id of k17.satzbau[lv]) assert.ok(!V(id).teile.some(t => ['sehr', 'immer', 'oft', 'schnell'].includes(t.text)), id + ': Adverb-Karte (Final K14)');
  assert.deepStrictEqual(k17.wortarten, ['nomen', 'verb', 'adjektiv']);
  assert.deepStrictEqual(k17.ohneMehrzahl.slice().sort(), ['cent', 'euro'], 'zwei Euro, nicht die Euros');
  assert.ok(woerter.geld.nurEinzahl && woerter.wechselgeld.nurEinzahl, 'nie ein Geld / ein Wechselgeld');
  assert.ok(!k17.pakete.N1.flat().some(id => woerter[id].niveau !== 1), 'N1 nur Niveau 1');
  const karten = id => { const v = KI.vorlage(V(id), k17, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k17.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k17.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 6), 'Satzbau N2: 4–6 Karten');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k17[feld][lv]) {
    const d = V(id).slots.n, pool = k17.pakete[lv].flat();
    assert.ok(d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) {
    for (const id of k17.aussagen[lv]) { const d = V(id).slots.n; assert.ok(d.nur.some(a => d.nur.some(b => a !== b && !(woerter[a].verwechselbar || []).includes(b))), id + ': immer „ja“'); }
    for (const id of k17.luecken[lv]) {
      assert.ok(V(id).teile.every(t => !t.slot || (t.art !== 'ohne' && !t.praep)), id + ': Lücke ohne Artikel oder mit Verschmelzung');
      assert.ok(!V(id).slots.n.nur.some(x => ['teuer', 'billig'].includes(x)), id + ': teuer/billig passen beide');
    }
  }
  const GRUPPEN = [['geld', 'euro', 'cent', 'muenze', 'geldschein', 'wechselgeld', 'kaufen'], ['preis', 'angebot', 'teuer', 'billig'],
    ['laden', 'markt', 'baeckerei', 'apotheke', 'supermarkt'], ['kasse', 'kassiererin', 'bezahlen'], ['tuete', 'korb', 'portemonnaie', 'kaufen']];
  for (const [x, y] of [['euro', 'wechselgeld'], ['cent', 'wechselgeld'], ['geld', 'portemonnaie'], ['preis', 'geld'], ['preis', 'muenze']])      // Review: Münzen sehen gleich aus
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), 'Review: ' + x + '/' + y);
  const AUSNAHMEN = [['geldschein', 'wechselgeld'], ['geldschein', 'euro'], ['geldschein', 'cent'], ['geldschein', 'kaufen'],
    ['euro', 'kaufen'], ['cent', 'kaufen'], ['korb', 'portemonnaie'], ['korb', 'kaufen'], ['portemonnaie', 'kaufen'],
    ['baeckerei', 'markt'], ['apotheke', 'markt'], ['teuer', 'billig']];
  const aus = (x, y) => AUSNAHMEN.some(([a, b]) => (a === x && b === y) || (a === y && b === x));
  for (const g of GRUPPEN) for (const x of g) for (const y of g) if (x < y && !aus(x, y))
    assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  const n2 = k17.pakete.N2.flat();                                  // Hör genau: drei Bilder auch bei Verben und Adjektiven (kaufen/bezahlen, teuer/billig)
  for (const id of n2) {
    const e = woerter[id], partner = n2.filter(x => x !== id && woerter[x].wortart === e.wortart && woerter[x].bild !== e.bild
      && !(e.verwechselbar || []).includes(x) && !(woerter[x].verwechselbar || []).includes(id));
    assert.ok(partner.length >= 2, id + ': nur ' + partner.length + ' Ablenker');
  }
  assert.strictEqual(ref('ich_verb', 'tragen'), 'Ich trage das Brot.');
  assert.strictEqual(ref('tuete_schwer', 'schwer'), 'Mit den Äpfeln ist die Tüte schwer.');
});

test('k18: Mehrzahl ohne Artikel, Mehrzahl-Subjekt, Verben, jede Vorlage erscheint, ähnliche Bilder, Ablenker, Kartenzahl', () => {
  const k18 = KISTEN.find(k => k.id === 'k18');
  assert.ok(k18, 'daten/kisten/k18.json fehlt');
  const V = id => k18.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'laubblatt'), 'Das ist das Blatt.');
  assert.strictEqual(ref('das_ist', 'wasser'), 'Das ist das Wasser.');
  assert.strictEqual(ref('ist_rot', 'blume'), 'Die Blume ist rot.');      // Review: das Blumenbild ist rot
  assert.ok(k18.texte.N1[0].saetze.includes('Die Blume ist rot.'), 'Review: Text passt zum roten Blumenbild');
  assert.deepStrictEqual(k18.bildMehrere.slice().sort(), ['bohne', 'pilz', 'samen'], 'Review: Bilder mit mehreren Dingen');
  assert.ok(k18.ohneMehrzahl.includes('sonne'), 'Review: nie „die Sonnen“');
  assert.strictEqual(ref('ist_gruen', 'gras'), 'Das Gras ist grün.');
  assert.strictEqual(ref('ist_gruen', 'laubblatt'), 'Das Blatt ist grün.');
  assert.strictEqual(ref('ich_sehe', 'fluss'), 'Ich sehe den Fluss.');
  assert.strictEqual(ref('ich_sehe', 'wiese'), 'Ich sehe die Wiese.');
  assert.strictEqual(ref('rieche', 'riechen'), 'Ich rieche an der Blume.');
  assert.strictEqual(ref('suche', 'stein'), 'Ich suche einen Stein.');
  assert.strictEqual(ref('braucht', 'pflanze'), 'Die Pflanze braucht jeden Tag Wasser und Licht.');
  assert.strictEqual(ref('giesse', 'giessen'), 'Jeden Tag gieße ich die Blume.');
  assert.strictEqual(ref('waechst', 'wachsen'), 'Im Frühling wächst eine Pflanze aus dem Samen.');
  assert.strictEqual(ref('wurzeln', 'wurzel'), 'Die Wurzeln trinken Wasser aus der Erde.');
  assert.strictEqual(ref('ast_vogel', 'ast'), 'Heute sitzt ein Vogel auf dem Ast.');
  assert.strictEqual(ref('stamm_pilz', 'stamm'), 'Im Herbst wächst ein Pilz am Stamm.');
  assert.strictEqual(ref('kastanien', 'kastanie'), 'Im Herbst sammeln wir Kastanien.');
  assert.strictEqual(ref('finden', 'pilz'), 'Im Wald finden wir einen Pilz.');
  assert.strictEqual(ref('pflanzen', 'bohne'), 'In der Schule pflanzen wir eine Bohne.');
  assert.strictEqual(ref('pflanzen', 'samen'), 'In der Schule pflanzen wir einen Samen.');
  assert.strictEqual(ref('blaetter', 'laubblatt'), 'Im Herbst fallen die Blätter vom Baum.');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k18.aussagen[lv], ['das_ist'], 'Stimmt das? nur über das Bild (Final K14)');
  assert.deepStrictEqual(k18.wortarten, ['nomen', 'verb']);
  assert.ok(!k18.pakete.N1.flat().some(id => woerter[id].niveau !== 1), 'N1 nur Niveau 1');
  assert.ok(!k18.pakete.N1.flat().concat(k18.pakete.N2.flat()).includes('blatt'), 'Blatt (Papier, K2) nie in K18');
  const karten = id => { const v = KI.vorlage(V(id), k18, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k18.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k18.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 6), 'Satzbau N2: 4–6 Karten');
  for (const lv of ['N1', 'N2']) for (const id of k18.satzbau[lv]) assert.ok(!V(id).teile.some(t => ['sehr', 'immer', 'oft', 'schnell', 'langsam'].includes(t.text)), id + ': Adverb-Karte (Final K14)');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k18[feld][lv]) {
    const d = V(id).slots.n, pool = k18.pakete[lv].flat();
    assert.ok(d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) for (const id of k18.luecken[lv])
    assert.ok(V(id).teile.every(t => !t.slot || (t.art !== 'ohne' && !t.praep)), id + ': Lücke ohne Artikel oder mit Verschmelzung');
  const PAARE = [['baum', 'wald'], ['baum', 'stamm'], ['wiese', 'gras'], ['wiese', 'fluss'], ['wiese', 'blume'], ['fluss', 'wasser'], ['blume', 'pflanze'],
    ['pflanze', 'wurzel'], ['pflanze', 'wachsen'], ['pflanze', 'giessen'], ['wurzel', 'wachsen'], ['wurzel', 'stamm'], ['ast', 'stamm'], ['ast', 'laubblatt'],
    ['samen', 'bohne'], ['samen', 'kastanie'], ['blume', 'riechen'], ['pflanze', 'baum'], ['pflanze', 'gras'], ['wachsen', 'giessen']];      // Review: Oberbegriff, Keimlinge
  for (const [x, y] of PAARE) assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  const n2 = k18.pakete.N2.flat();
  for (const id of n2) {
    const e = woerter[id], partner = n2.filter(x => x !== id && woerter[x].wortart === e.wortart && woerter[x].bild !== e.bild
      && !(e.verwechselbar || []).includes(x) && !(woerter[x].verwechselbar || []).includes(id));
    assert.ok(partner.length >= 2, id + ': nur ' + partner.length + ' Ablenker');
  }
});

test('k19: Personen und Berufe, Verben, religiöse Feste abwählbar und ohne Artikel, jede Vorlage erscheint, ähnliche Bilder, Ablenker, Kartenzahl', () => {
  const k19 = KISTEN.find(k => k.id === 'k19');
  assert.ok(k19, 'daten/kisten/k19.json fehlt');
  const V = id => k19.vorlagen.find(x => x.id === id);
  const ref = (id, n) => referenz(V(id), { n });
  assert.strictEqual(ref('das_ist', 'polizistin'), 'Das ist die Polizistin.');
  assert.strictEqual(ref('das_ist', 'zuckerfest'), 'Das ist das Zuckerfest.');
  assert.ok(!V('das_ist').slots.n.nur.some(x => ['weihnachten', 'ostern'].includes(x)), 'nie „Das ist das Weihnachten.“');
  assert.strictEqual(ref('bekomme', 'geschenk'), 'Ich bekomme ein Geschenk.');
  assert.strictEqual(ref('bekomme', 'kuchen'), 'Ich bekomme einen Kuchen.');
  assert.strictEqual(ref('hilft', 'arzt'), 'Der Arzt hilft mir.');
  assert.strictEqual(ref('hilft', 'lehrerin'), 'Die Lehrerin hilft mir.');
  assert.strictEqual(ref('backt', 'baecker'), 'Der Bäcker backt Brot.');
  assert.strictEqual(ref('party', 'party'), 'Wir machen eine Party.');
  assert.strictEqual(ref('geburtstag', 'geburtstag'), 'Heute habe ich Geburtstag.');
  assert.strictEqual(ref('einladen', 'einladen'), 'Ich lade Mira ein.');
  assert.strictEqual(ref('gratulieren', 'gratulieren'), 'Alle Kinder gratulieren Ben zum Geburtstag.');
  assert.strictEqual(ref('feiern', 'feiern'), 'Am Samstag feiern die Kinder eine Party.');
  assert.strictEqual(ref('arbeitet', 'arbeiten'), 'Der Verkäufer arbeitet heute im Laden.');
  assert.strictEqual(ref('bauer', 'bauer'), 'Der Bauer arbeitet jeden Tag auf dem Bauernhof.');
  assert.strictEqual(ref('friseurin', 'friseurin'), 'Im Salon schneidet die Friseurin Haare.');
  assert.strictEqual(ref('feuerwehr', 'feuerwehrmann'), 'Mit Wasser löscht der Feuerwehrmann das Feuer.');
  assert.strictEqual(ref('baecker_morgen', 'baecker'), 'Der Bäcker backt am Morgen Brot.');
  assert.strictEqual(ref('schulfest', 'fest'), 'Im Sommer feiert die Schule ein Fest.');
  assert.strictEqual(ref('weihnachten', 'weihnachten'), 'Viele Familien feiern im Winter Weihnachten.');
  assert.strictEqual(ref('ostern', 'ostern'), 'Viele Familien feiern im Frühling Ostern.');
  assert.strictEqual(ref('zuckerfest', 'zuckerfest'), 'Viele Familien feiern nach dem Ramadan das Zuckerfest.');
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'apps', 'k19_feste', 'manifest.json'), 'utf8'));
  assert.deepStrictEqual(m.settings && m.settings.gruppenAus, ['religion'], 'religiöse Feste standardmäßig aus (Inhaltliche Regeln)');
  assert.ok(k19.gruppen.religion, 'Wortgruppe religion');
  const religion = Object.keys(woerter).filter(id => (woerter[id].gruppen || []).includes('religion'));
  assert.deepStrictEqual(religion.sort(), ['ostern', 'weihnachten', 'zuckerfest']);
  for (const lv of ['N1', 'N2']) for (const tx of k19.texte[lv]) for (const id of religion) assert.ok(!JSON.stringify(tx).toLowerCase().includes(woerter[id].wort.toLowerCase()), tx.id + ': ' + id + ' im Lesetext');
  for (const v of k19.vorlagen) for (const t of v.teile) if (t.text) for (const id of religion) assert.ok(!t.text.toLowerCase().includes(woerter[id].wort.toLowerCase()), v.id + ': feste Karte mit ' + id);
  for (const v of k19.vorlagen) for (const t of v.teile) if (t.slot && v.slots[t.slot].nur.some(x => ['weihnachten', 'ostern'].includes(x))) assert.strictEqual(t.art, 'ohne', v.id + ': Weihnachten/Ostern ohne Artikel');
  assert.ok(woerter.weihnachten.ohneArtikel && woerter.ostern.ohneArtikel, 'Weihnachten/Ostern ohne Artikel (nie „das Weihnachten“)');
  assert.ok(k19.ohneMehrzahl.includes('zuckerfest'), 'nie „die Zuckerfeste“');
  const arbeit = k19.texte.N2.find(x => x.id === 'arbeit').saetze.join(' ');
  assert.ok(arbeit.includes('Die Ärztin'), 'Wer arbeitet wo?: Frauen und Männer gemischt (Spec: Verkäuferin)');
  for (const lv of ['N1', 'N2']) assert.deepStrictEqual(k19.aussagen[lv], ['das_ist']);
  assert.deepStrictEqual(k19.wortarten, ['nomen', 'verb']);
  assert.ok(!k19.pakete.N1.flat().some(id => woerter[id].niveau !== 1), 'N1 nur Niveau 1');
  const karten = id => { const v = KI.vorlage(V(id), k19, woerter); return G.satz(v, G.belegungen(v, Object.keys(woerter), woerter)[0], woerter).karten.length; };
  assert.ok(k19.satzbau.N1.every(id => karten(id) === 3), 'Satzbau N1: 3 Karten');
  assert.ok(k19.satzbau.N2.every(id => karten(id) >= 4 && karten(id) <= 5), 'Satzbau N2: 4–5 Karten (Tafel, Lehre K18)');
  for (const lv of ['N1', 'N2']) for (const id of k19.satzbau[lv]) assert.ok(!V(id).teile.some(t => ['sehr', 'immer', 'oft', 'schnell', 'langsam'].includes(t.text)), id + ': Adverb-Karte');
  for (const feld of ['aussagen', 'luecken', 'satzbau']) for (const lv of ['N1', 'N2']) for (const id of k19[feld][lv]) {
    const d = V(id).slots.n, pool = k19.pakete[lv].flat();
    assert.ok(d.nur.some(x => pool.includes(x)), feld + ' ' + lv + ': ' + id + ' erscheint nie');
  }
  for (const lv of ['N1', 'N2']) for (const id of k19.luecken[lv]) {
    assert.ok(V(id).teile.every(t => !t.slot || (t.art !== 'ohne' && !t.praep)), id + ': Lücke ohne Artikel oder mit Verschmelzung');
    assert.ok(!V(id).slots.n.nur.some(x => (woerter[x].gruppen || []).includes('religion')), id + ': Lücke nie mit abwählbarem Wort');
  }
  const PAARE = [['geburtstag', 'kuchen'], ['geburtstag', 'kerze'], ['party', 'feiern'], ['party', 'fest'], ['fest', 'feiern'], ['zuckerfest', 'geschenk'], ['zuckerfest', 'party'],
    ['zuckerfest', 'feiern'], ['polizistin', 'feuerwehrmann'], ['baecker', 'verkaeufer']];
  for (const [x, y] of PAARE) assert.ok((woerter[x].verwechselbar || []).includes(y) && (woerter[y].verwechselbar || []).includes(x), x + '/' + y);
  const n2 = k19.pakete.N2.flat().filter(id => !(woerter[id].gruppen || []).includes('religion'));      // auch ohne die (voreingestellt abgewählten) Feste genug Ablenker
  for (const id of n2) {
    const e = woerter[id], partner = n2.filter(x => x !== id && woerter[x].wortart === e.wortart && woerter[x].bild !== e.bild
      && !(e.verwechselbar || []).includes(x) && !(woerter[x].verwechselbar || []).includes(id));
    assert.ok(partner.length >= 2, id + ': nur ' + partner.length + ' Ablenker');
  }
});

test('Final K4: Wort-Hilfe zeigt nie das Bild von alt/jung (alter Schuh, Pflanze)', () => {
  const k = KISTEN.find(x => x.id === 'k4');
  for (const niv of ['N1', 'N2']) for (const tx of k.texte[niv]) for (const [w, id] of Object.entries(tx.neu)) assert.ok(!['alt', 'jung'].includes(id), tx.id + ': ' + w + ' → ' + id);
});

console.log(n + ' Tests bestanden (Kisten).');
