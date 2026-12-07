/* DaZ: neu */
/* woerter.js – Zugriff auf die Wortliste (DAZ-LERNAPPS.md B4, T3): eingebettet als LA_DATA.woerter (nur die Einträge der App).
   Wörter ohne freigegebenes Bild haben bild: null (setzt der Build). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  let W = {}, order = [];

  const woerter = {
    init(data) { W = data || {}; order = Object.keys(W); },
    get(id) { return W[id] || null; },
    ids() { return order.slice(); },
    /** „der Stift“ (Nomen mit Artikel), zahl 'pl' → „die Stifte“; andere Wortarten: das Wort selbst */
    label(id, zahl) {
      const e = W[id];
      if (!e) return '';
      if (e.wortart !== 'nomen') return e.wort;
      if (zahl === 'pl' || e.nurMehrzahl) return 'die ' + (e.plural || e.wort);
      if (e.ohneArtikel) return e.wort;      // DaZ K19: Weihnachten, Ostern – nie „das Weihnachten“
      return LA.grammatik.artikel(e.genus, 'nom', 'best') + ' ' + e.wort;
    },
    /** Auswahl: {kisten, niveau (1 = nur N1-Wörter, 2 = alle), wortart, ohneGruppen, mitBild} */
    liste(o) {
      o = o || {};
      return order.filter(id => {
        const e = W[id];
        if (o.kisten && !o.kisten.some(k => (e.kisten || []).includes(k))) return false;
        if (o.niveau === 1 && e.niveau !== 1) return false;
        if (o.wortart && e.wortart !== o.wortart) return false;
        if (o.ohneGruppen && (e.gruppen || []).some(gr => o.ohneGruppen.includes(gr))) return false;
        if (o.mitBild && !e.bild) return false;
        return true;
      });
    },
    /** Wortpakete fester Größe; sortiert nach Häufigkeit (1 = sehr wichtig), bei Gleichstand nach Reihenfolge in ids. */
    pakete(ids, groesse) {
      const sorted = ids.map((id, i) => [id, i]).sort((a, b) => ((W[a[0]].haeufigkeit || 3) - (W[b[0]].haeufigkeit || 3)) || a[1] - b[1]).map(x => x[0]);
      const out = [];
      for (let i = 0; i < sorted.length; i += groesse) out.push(sorted.slice(i, i + groesse));
      return out;
    },
    /** n Ablenker: gleiche Wortart, anderes Bild, nicht verwechselbar (in beide Richtungen), nie die Lösung.
        Hat die Lösung ein Bild, haben auch die Ablenker eines. opts.pool: nur aus diesen IDs. */
    ablenker(id, n, rng, opts) {
      const e = W[id], pool = (opts && opts.pool) || order;
      const cand = pool.filter(x => {
        const f = W[x];
        if (!f || x === id || f.wortart !== e.wortart) return false;
        if (e.bild && (!f.bild || f.bild === e.bild)) return false;
        if ((e.verwechselbar || []).includes(x) || (f.verwechselbar || []).includes(id)) return false;
        return true;
      });
      const bilder = new Set();                                   // DaZ K4: Ablenker untereinander nie mit gleichem Bild (Mama/Mutter, Papa/Vater)
      return rng.shuffle(cand.slice()).filter(x => !W[x].bild || (!bilder.has(W[x].bild) && bilder.add(W[x].bild))).slice(0, n);
    }
  };
  woerter.init(LA.data && LA.data.woerter);
  LA.woerter = woerter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
