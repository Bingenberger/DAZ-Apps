/* DaZ: neu – Inhaltsdatei einer Themenkiste auflösen (DAZ-LERNAPPS.md B1, T2): genutzt von der Kisten-Logik, tools/kiste_pruefen.js und den Tests.
   Satzvorlagen der Inhaltsdatei nennen Wortmengen kurz: "kiste": true = Nomen dieser Kiste, "nur": "klein" | "szene" = Listen der Inhaltsdatei. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const nomenDerKiste = (kiste, woerter) => Object.keys(woerter).filter(id => woerter[id].wortart === 'nomen' && (woerter[id].kisten || []).includes(kiste.id));
  const liste = (name, kiste) => (name === 'klein' ? kiste.klein : name === 'szene' ? kiste.szene.dinge : null);
  /** Vorlage mit aufgelösten Wortmengen (Kopie; grammatik.belegungen kennt nur wortart/merkmale/nur/ohne/werte). */
  function vorlage(roh, kiste, woerter) {
    const v = JSON.parse(JSON.stringify(roh));
    for (const d of Object.values(v.slots || {})) {
      if (typeof d.nur === 'string') {
        const l = liste(d.nur, kiste);
        if (!l) throw new Error('Vorlage ' + roh.id + ': unbekannte Wortmenge ' + d.nur);
        d.nur = l.slice();
      }
      if (d.kiste) { const k = nomenDerKiste(kiste, woerter); d.nur = d.nur ? d.nur.filter(id => k.includes(id)) : k; delete d.kiste; }
    }
    return v;
  }
  LA.kisteInhalt = { nomenDerKiste, vorlage };
  if (typeof module !== 'undefined') module.exports = LA.kisteInhalt;
})(typeof globalThis !== 'undefined' ? globalThis : this);
