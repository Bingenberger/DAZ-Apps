/* DaZ: neu – Testdaten einer Kiste wie im Build (build.py load_manifest): verschmolzenes Manifest, Wörter der Kiste und der Inhaltsdatei.
   Nur für Node-Tests: require('./testdaten.js')('k2_schulsachen'[, { kiste: k => …, manifest: m => …, app: {…} }]) setzt globalThis.LA_DATA und lädt Kern und Kisten-Logik. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const json = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

/** Wie build.py: Kisten-Manifest über das Grundmanifest; ohneModes entfernt Übungen (auch aus den Kompetenzen), zusatzModes fügt Übungen an. */
function verschmelzen(base, km) {
  const m = Object.assign({}, base, km), ohne = new Set(km.ohneModes || []);
  m.modes = base.modes.filter(x => !ohne.has(x.id)).concat(km.zusatzModes || []);
  m.competences = (km.competences || base.competences).map(c => Object.assign({}, c, { modes: c.modes.filter(x => !ohne.has(x)) }));
  const frei = new Set(km.ohneFreischalten || []);                                                    // K3: ohne Zuschaltung für N1
  m.modes = m.modes.map(x => (frei.has(x.id) ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'unlock')) : x));
  const weg = new Set(base.modes.filter(x => (ohne.has(x.id) || frei.has(x.id)) && x.unlock).map(x => x.unlock));      // Freischalt-Einstellungen entfernter Übungen
  for (const f of ['settings', 'settingsInfo']) if (m[f]) m[f] = Object.fromEntries(Object.entries(m[f]).filter(([k]) => !weg.has(k)));
  delete m.ohneModes; delete m.zusatzModes; delete m.ohneFreischalten;
  return m;
}

module.exports = function laden(app, opts) {
  let km = json('apps/' + app + '/manifest.json');
  if (opts && opts.manifest) km = opts.manifest(km);                     // Test-Kiste: Manifest abgewandelt
  const base = json('apps/' + km.logik + '/manifest.base.json');
  let kiste = json('daten/' + km.inhalt);
  if (opts && opts.kiste) kiste = opts.kiste(kiste);                       // Test-Kiste: Inhalt abgewandelt
  const alle = json('daten/woerter.json');
  const n1 = kiste.pakete.N1.length, n2 = kiste.pakete.N2.length, n = Math.max(n1, n2);
  const levels = Array.from({ length: n }, (_, i) => ({ id: i + 1, title: 'Wörter ' + (i + 1), profiles: [['F', n1], ['S', n2]].filter(([, c]) => i + 1 <= c).map(([p]) => p) }))
    .concat([{ id: n + 1, title: 'Alle Wörter', profiles: ['F', 'S'] }]);
  const ids = new Set(Object.keys(alle).filter(id => (alle[id].kisten || []).includes(km.id)));
  (function scan(o) { if (Array.isArray(o)) o.forEach(scan); else if (o && typeof o === 'object') Object.values(o).forEach(scan); else if (typeof o === 'string' && alle[o]) ids.add(o); })(kiste);
  const woerter = {};
  for (const id of ids) woerter[id] = alle[id];
  const texts = Object.assign({}, json('core/texts.json'), json('apps/' + km.logik + '/texts.json'));
  globalThis.LA_DATA = { manifest: Object.assign({}, verschmelzen(base, km), { levels }), woerter, kiste, texts, assets: { mascots: {}, icons: {} }, build: {}, symbole: {} };
  ['base', 'rng', 'grammatik', 'woerter', 'schreibcheck', 'speech', 'storage', 'profiles', 'log', 'engine'].forEach(f => require(path.join(ROOT, 'core', f + '.js')));
  require(path.join(__dirname, 'data.js'));
  require(path.join(__dirname, 'app.js'));
  const LA = globalThis.LA;
  LA.profiles.load();
  if (opts && opts.app) Object.assign(LA.profiles.settings.app, opts.app);
  return LA;
};
