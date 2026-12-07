/* DaZ: neu – Daten der Präpositionen-Werkstatt W4 (DAZ-LERNAPPS.md B3 W4): LA.w4
   Orte (Möbel als BildWort-Bild, Wand als Fläche), Dinge (sitzt/liegt/hängt), Präpositionen je Ort nur, wo die Lage im Bild eindeutig ist.
   Szene: Fläche 4:3 in Prozent, Boden bei y = BODEN; Andockplätze je Ort und Präposition (hinter: z unter dem Möbel, vor: z darüber, tiefer im Bild).
   vor/hinter aus Betrachtersicht. Sätze Wo? (Dativ) / Wohin? (Akkusativ) mit Verschmelzung im/ins/am/ans. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const BODEN = 82, S = 11, TH = S * 4 / 3, Z_MOEBEL = 2;
  /* praep: Reihenfolge = Reihenfolge der Plätze. Kein „im Schrank“ (zu), kein „unter dem Bett/Sofa“ (kein Platz), vor nur ohne unter (gleiche Stelle),
     hinter nur, wo es nicht mit auf zusammenfällt (nicht Stuhl). */
  const ORTE = {
    tisch: { w: 30, h: 28, praep: ['auf', 'unter', 'neben', 'hinter', 'ueber'] },
    stuhl: { w: 18, h: 30, praep: ['auf', 'unter', 'neben'] },
    bett: { w: 36, h: 26, praep: ['auf', 'neben', 'vor', 'hinter', 'ueber'] },
    sofa: { w: 34, h: 24, praep: ['auf', 'neben', 'vor', 'hinter', 'ueber'] },
    schrank: { w: 24, h: 50, praep: ['auf', 'neben', 'vor', 'hinter'] },
    regal: { w: 24, h: 48, praep: ['in', 'neben', 'vor'] },
    tasche: { w: 16, h: 18, praep: ['in', 'neben', 'vor'] },
    wand: { praep: ['an'] }
  };
  const DINGE = { katze: 'sitzt', hund: 'sitzt', teddy: 'sitzt', puppe: 'sitzt', ball: 'liegt', buch: 'liegt', apfel: 'liegt', heft: 'liegt', bild: 'haengt' };
  const PAARE = [['tisch', 'stuhl'], ['stuhl', 'regal'], ['tasche', 'stuhl'], ['tisch', 'tasche'], ['schrank', 'stuhl'], ['regal', 'tasche']];
  const PRAEP = ['auf', 'unter', 'in', 'neben', 'hinter', 'vor', 'zwischen', 'ueber', 'an'];
  const STUFE_PRAEP = { 1: ['auf', 'unter', 'in'], 2: ['auf', 'unter', 'in', 'neben', 'hinter', 'vor'] };
  const praepDer = lv => STUFE_PRAEP[lv] || PRAEP;
  const WORT = { auf: 'auf', unter: 'unter', in: 'in', neben: 'neben', hinter: 'hinter', vor: 'vor', zwischen: 'zwischen', ueber: 'über', an: 'an' };
  const SPIEGEL = { vor: 'hinter', hinter: 'vor', ueber: 'unter', unter: 'ueber' };
  const ART = { nom: { m: 'der', f: 'die', n: 'das' }, dat: { m: 'dem', f: 'der', n: 'dem' }, akk: { m: 'den', f: 'die', n: 'das' } };
  const VERSCHMELZ = { 'in dem': 'im', 'in das': 'ins', 'an dem': 'am', 'an das': 'ans' };
  const VERB = { sitzt: ['sitzt', 'Setz'], liegt: ['liegt', 'Leg'], haengt: ['hängt', 'Häng'] };

  const W = id => (LA.data && LA.data.woerter && LA.data.woerter[id]) || {};
  const gross = x => x.charAt(0).toUpperCase() + x.slice(1);

  /** Alle Aufgaben-Kombinationen einer Stufe: {ding, praep, ort, ort2?}. Bild nur an der Wand / über Bett, Sofa, Tisch; andere Dinge nie an/über. */
  function kombis(lv) {
    const pr = praepDer(lv), out = [];
    for (const ort of Object.keys(ORTE)) for (const p of ORTE[ort].praep) {
      if (!pr.includes(p)) continue;
      for (const ding of Object.keys(DINGE)) {
        const bild = ding === 'bild';
        if (bild !== (p === 'an' || p === 'ueber')) continue;
        out.push({ ding, praep: p, ort });
      }
    }
    if (pr.includes('zwischen')) for (const [a, b] of PAARE) for (const ding of Object.keys(DINGE)) if (ding !== 'bild') out.push({ ding, praep: 'zwischen', ort: a, ort2: b });
    return out;
  }

  /** Szene aus 1–2 Möbeln (und Wand): Möbel stehen auf dem Boden, eins mittig, zwei mit Lücke. */
  function szene(orte) {
    const moebel = orte.filter(o => o !== 'wand'), gap = 16;
    const total = moebel.reduce((s, o) => s + ORTE[o].w, 0) + (moebel.length - 1) * gap;
    let x = 50 - total / 2;
    const liste = moebel.map(o => { const r = { id: o, x, y: BODEN - ORTE[o].h, w: ORTE[o].w, h: ORTE[o].h }; x += ORTE[o].w + gap; return r; });
    return { orte: liste, wand: orte.includes('wand') };
  }

  /** Andockplätze einer Szene: {id, praep, ort, ort2?, x, y, w, h, z} in Prozent der Fläche. */
  function plaetze(sz) {
    const out = [], n = sz.orte.length;
    const add = (praep, ort, x, y, z, ort2) => out.push(Object.assign({ id: praep + ':' + ort + (ort2 ? ':' + ort2 : ''), praep, ort, x, y, w: S, h: TH, z }, ort2 ? { ort2 } : {}));
    sz.orte.forEach((o, i) => {
      const cx = o.x + o.w / 2 - S / 2, hoch = o.h >= 40;
      for (const p of ORTE[o.id].praep) {
        if (p === 'auf') add(p, o.id, cx, o.y - TH * 0.85, 3);
        else if (p === 'unter') add(p, o.id, cx, BODEN - TH, 3);
        else if (p === 'in') o.id === 'tasche' ? add(p, o.id, cx, o.y - TH * 0.4, 1) : add(p, o.id, cx, o.y + o.h * 0.35 - TH / 2, 3);
        else if (p === 'neben') add(p, o.id, n === 2 && i === 0 ? o.x - S - 1 : o.x + o.w + 1, BODEN - TH, 3);
        else if (p === 'vor') add(p, o.id, cx, BODEN + 5 - TH, 3);
        else if (p === 'hinter') hoch ? add(p, o.id, o.x + o.w - S * 0.45, o.y + o.h * 0.25, 1) : add(p, o.id, o.x + o.w - S * 0.9, o.y - TH * 0.45, 1);
        else if (p === 'ueber') add(p, o.id, cx, o.y - TH * 2, 3);
      }
    });
    if (n === 2) { const [a, b] = sz.orte; add('zwischen', a.id, (a.x + a.w + b.x) / 2 - S / 2, BODEN - TH, 3, b.id); }
    if (sz.wand) add('an', 'wand', 4, 6, 3);
    return out;
  }

  /** Ortsangabe: „unter dem Tisch“, „im Regal“, „ins Regal“, „zwischen dem Tisch und dem Stuhl“. fall: 'dat' | 'akk'. */
  function ort(k, fall) {
    const np = id => ART[fall][W(id).genus] + ' ' + W(id).wort;
    if (k.praep === 'zwischen') return 'zwischen ' + np(k.ort) + ' und ' + np(k.ort2);
    const roh = WORT[k.praep] + ' ' + ART[fall][W(k.ort).genus];
    return (VERSCHMELZ[roh] || roh) + ' ' + W(k.ort).wort;
  }
  const dingNp = (id, fall) => ART[fall][W(id).genus] + ' ' + W(id).wort;
  const satzWo = k => gross(dingNp(k.ding, 'nom')) + ' ' + VERB[DINGE[k.ding]][0] + ' ' + ort(k, 'dat') + '.';
  const satzWohin = k => VERB[DINGE[k.ding]][1] + ' ' + dingNp(k.ding, 'akk') + ' ' + ort(k, 'akk') + '.';
  /** Verschmilzt die Präposition mit dem Artikel des Ortes (im/ins/am/ans)? Dann keine Artikel-Lücke. */
  const verschmilzt = (k, fall) => k.praep !== 'zwischen' && !!VERSCHMELZ[WORT[k.praep] + ' ' + ART[fall][W(k.ort).genus]];

  function pruefePraep(gegeben, loesung) {
    if (gegeben === loesung) return { ok: true };
    return { ok: false, errorCode: SPIEGEL[loesung] === gegeben ? 'PRAEP_SPIEGEL' : 'PRAEP_FALSCH' };
  }
  function pruefeArtikel(gegeben, ortId, fall) {
    const ge = W(ortId).genus, anders = fall === 'dat' ? 'akk' : 'dat';
    if (gegeben === ART[fall][ge]) return { ok: true };
    if (gegeben === ART[anders][ge]) return { ok: false, errorCode: 'WO_WOHIN' };
    return { ok: false, errorCode: fall === 'dat' ? 'KASUS_DAT' : 'KASUS_AKK' };
  }

  LA.w4 = { BODEN, S, TH, Z_MOEBEL, ORTE, DINGE, PAARE, PRAEP, WORT, SPIEGEL, ART, praepDer, kombis, szene, plaetze, ort, dingNp, satzWo, satzWohin, verschmilzt, pruefePraep, pruefeArtikel };
})(typeof window !== 'undefined' ? window : globalThis);
