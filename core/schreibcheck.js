/* DaZ: neu */
/* schreibcheck.js – vergleicht eine Schreibung mit dem Zielwort (DAZ-LERNAPPS.md D3.7, Anhang 1):
   markiert abweichende Stellen, ordnet Rechtschreib-Fehlercodes RS_* zu und erkennt „lautgetreu richtig“.
   pruefe(eingabe, ziel) → { ok, codes, stellen, lautgetreu } */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  const norm = s => String(s == null ? '' : s).normalize('NFC').trim();
  const isUpper = c => !!c && c !== c.toLowerCase() && c === c.toUpperCase();

  /** Lautnormalisierung (klein geschrieben): gleiche Lautung → gleiche Zeichenkette. */
  function laut(w) {
    let s = w.toLowerCase();
    s = s.replace(/^st/, 'scht').replace(/^sp/, 'schp');
    s = s.replace(/ph/g, 'f').replace(/v/g, 'f');
    s = s.replace(/äu|eu/g, 'oi').replace(/ä/g, 'e');
    s = s.replace(/ieh|ih|ie/g, 'i');
    s = s.replace(/([aeiouöü])h(?![aeiouäöü])/g, '$1');
    s = s.replace(/ck/g, 'k').replace(/tz/g, 'z').replace(/ß/g, 's').replace(/dt/g, 't');
    s = s.replace(/([^aeiouäöü])\1+/g, '$1');
    s = s.replace(/er$/, 'a');
    s = s.replace(/d$/, 't').replace(/b$/, 'p').replace(/g$/, 'k');
    return s;
  }
  const doubles = s => (s.match(/([bcdfgklmnprstz])\1/g) || []).length;
  const ohneDehnung = s => s.replace(/ieh|ih|ie/g, 'i').replace(/([aeiouäöü])h(?![aeiouäöü])/g, '$1').replace(/([aeo])\1/g, '$1');
  const ohneUmlaut = s => s.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
  function istTeilfolge(kurz, lang) { let j = 0; for (const c of lang) if (c === kurz[j]) j++; return j === kurz.length; }
  function dreher(a, z) {
    if (a.length !== z.length) return false;
    const d = [];
    for (let i = 0; i < a.length; i++) if (a[i] !== z[i]) d.push(i);
    return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === z[d[1]] && a[d[1]] === z[d[0]];
  }
  /** Abweichende Stellen in der Eingabe (Levenshtein-Ausrichtung); fehlende Buchstaben markieren die Stelle, an der sie fehlen. */
  function stellen(a, z) {
    const n = a.length, m = z.length, D = [];
    for (let i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); D[i][0] = i; }
    for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === z[j - 1] ? 0 : 1));
    const out = new Set();
    let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === z[j - 1] ? 0 : 1)) { if (a[i - 1] !== z[j - 1]) out.add(i - 1); i--; j--; }
      else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { out.add(i - 1); i--; }
      else { out.add(Math.min(i, Math.max(n - 1, 0))); j--; }
    }
    return [...out].sort((x, y) => x - y);
  }

  function pruefe(eingabe, ziel) {
    const a = norm(eingabe), z = norm(ziel);
    if (a === z) return { ok: true, codes: [], stellen: [], lautgetreu: true };
    const al = a.toLowerCase(), zl = z.toLowerCase();
    const codes = [];
    const lautgetreu = laut(al) === laut(zl);
    if (isUpper(a[0]) !== isUpper(z[0])) codes.push('RS_GROSS');
    if (al !== zl) {
      const AUSL = { d: 't', b: 'p', g: 'k' };
      if (AUSL[zl.slice(-1)] && al.slice(-1) === AUSL[zl.slice(-1)]) codes.push('RS_AUSLAUT');
      if (doubles(zl) > doubles(al) && lautgetreu) codes.push('RS_DOPPEL');
      if (ohneDehnung(al) === ohneDehnung(zl)) codes.push('RS_DEHNUNG');
      if (/^sch[tp]/.test(al) && /^s[tp]/.test(zl)) codes.push('RS_SP_ST');
      if (ohneUmlaut(al) === ohneUmlaut(zl)) codes.push('RS_UMLAUT');
      if (dreher(al, zl)) codes.push('RS_DREHER');
      if (al.length < zl.length && istTeilfolge(al, zl) && !lautgetreu) codes.push('RS_LAUT_FEHLT');
      if (lautgetreu) codes.push('RS_LAUTGETREU');
    }
    return { ok: false, codes: [...new Set(codes)], stellen: stellen(a, z), lautgetreu };
  }

  LA.schreibcheck = { pruefe, laut };
})(typeof globalThis !== 'undefined' ? globalThis : this);
