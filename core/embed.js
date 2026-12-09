/* übernommen aus lernapps@d87fb1d */
/* DaZ: Speicherschlüssel, Export-, Ergebnis- und Datenbanknamen ggs-daz; A35: kiste=k0…k19 für Werkstätten (nur diese Sitzung) */
/* DaZ: profil=n1|n2, kein Fuchs */
/* embed.js – URL-Parameter, Einbettungsmodus, postMessage an das interaktive Heft (T11).
   Beispiel: a1_plaettchenfeld.html?profil=F&modus=blitz&stufe=4&runde=5&embed=1&lock=1 */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  const LPS = { n1: 'F', n2: 'S', f: 'F', s: 'S', standard: 'S' };

  function parse(search) {
    const q = new URLSearchParams(search || '');
    const flag = k => ['1', 'true', 'ja'].includes((q.get(k) || '').toLowerCase());
    const int = (k, min, max) => { const n = parseInt(q.get(k), 10); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
    return {
      profil: LPS[(q.get('profil') || '').toLowerCase()] || null,   // Lernprofil für diese Sitzung
      modus: q.get('modus') || null,
      stufe: int('stufe', 0, 99),
      runde: int('runde', 1, 30),
      embed: flag('embed'),
      lock: flag('lock'),
      seed: q.get('seed') || null,
      werkzeug: flag('werkzeug'),
      nichtleser: flag('nichtleser'),                                 // Q2: Nichtleser-Modus für diese Sitzung (z. B. Einbettung in Heften der Klasse 1)
      klasse: int('klasse', 1, 4),
      kiste: /^k(1?\d)$/.test((q.get('kiste') || '').toLowerCase()) ? q.get('kiste').toLowerCase() : null      // DaZ A35
    };
  }

  const embed = {
    parse,
    params: parse(g.location ? g.location.search : ''),
    get inFrame() { try { return g.parent && g.parent !== g; } catch (e) { return true; } },

    /** Ergebnis am Rundenende an das Elternfenster melden (Zielursprung *, da file://). */
    message(summary) {
      return { type: 'ggs-daz-result', version: 1, app: summary.app, mode: summary.mode, level: summary.level,
        correct: summary.correct, total: summary.total, withHelp: summary.withHelp, errors: summary.errors, durationMs: summary.durationMs };
    },
    post(summary) {
      const msg = embed.message(summary);
      embed.lastMessage = msg;
      if (!embed.inFrame) return false;
      try { g.parent.postMessage(msg, '*'); return true; } catch (e) { return false; }
    }
  };
  LA.embed = embed;
})(typeof globalThis !== 'undefined' ? globalThis : this);
