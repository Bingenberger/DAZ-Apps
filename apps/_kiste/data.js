/* DaZ: neu – Inhaltsdatei einer Themenkiste auflösen (DAZ-LERNAPPS.md B1, T2): genutzt von der Kisten-Logik, tools/kiste_pruefen.js und den Tests.
   Satzvorlagen der Inhaltsdatei nennen Wortmengen kurz: "kiste": true = Nomen dieser Kiste, "kiste": "verben" = Verben dieser Kiste, "nur": "klein" | "szene" | "blatt" = Listen der Inhaltsdatei. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const derKiste = (kiste, woerter, wa) => Object.keys(woerter).filter(id => wa.includes(woerter[id].wortart) && (woerter[id].kisten || []).includes(kiste.id));
  const nomenDerKiste = (kiste, woerter) => derKiste(kiste, woerter, ['nomen']);
  /** Wörter der Wortpakete: Wortarten der Kiste (kiste.wortarten, Voreinstellung nur Nomen; K0: Nomen und Verben). */
  const woerterDerKiste = (kiste, woerter) => derKiste(kiste, woerter, kiste.wortarten || ['nomen']);
  const liste = (name, kiste) => (name === 'klein' ? kiste.klein : name === 'szene' ? kiste.szene.dinge : name === 'blatt' ? (kiste.blatt || {}).dinge : null);
  /** Vorlage mit aufgelösten Wortmengen (Kopie; grammatik.belegungen kennt nur wortart/merkmale/nur/ohne/werte). */
  function vorlage(roh, kiste, woerter) {
    const v = JSON.parse(JSON.stringify(roh));
    for (const d of Object.values(v.slots || {})) {
      if (typeof d.nur === 'string') {
        const l = liste(d.nur, kiste);
        if (!l) throw new Error('Vorlage ' + roh.id + ': unbekannte Wortmenge ' + d.nur);
        d.nur = l.slice();
      }
      if (d.kiste) { const k = derKiste(kiste, woerter, [d.kiste === 'verben' ? 'verb' : d.wortart || 'nomen']); d.nur = d.nur ? d.nur.filter(id => k.includes(id)) : k; delete d.kiste; }
    }
    return v;
  }
  LA.kisteInhalt = { nomenDerKiste, woerterDerKiste, vorlage };
  if (typeof module !== 'undefined') module.exports = LA.kisteInhalt;
})(typeof globalThis !== 'undefined' ? globalThis : this);
