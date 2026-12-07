/* DaZ: neu – Daten der Fälle-Werkstatt W6 (DAZ-LERNAPPS.md B3 W6): LA.w6
   Personen, Tiere, Dinge (nur Wörter mit BildWort-Bild), Satzvorlagen für Akkusativ (sehen, haben, brauchen, suchen), Dativ (geben, helfen, zeigen)
   und Dativ-Präpositionen (mit, bei, von, zu – zum/zur), Artikel-Drehscheibe, Karten, Prüfung mit Fehlercodes, „Wer macht was?“, Fall-Detektiv. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const W = id => (LA.data && LA.data.woerter && LA.data.woerter[id]) || {};
  const ART = (gn, k) => LA.grammatik.artikel(gn, k, 'best');

  const PERSONEN = ['mann', 'junge', 'opa', 'arzt', 'baecker', 'frau', 'oma', 'lehrerin', 'aerztin', 'polizistin', 'kind', 'maedchen', 'baby'];
  const TIERE = ['hund', 'vogel', 'hase', 'katze', 'maus', 'pferd', 'schaf'];
  const DINGE = ['ball', 'apfel', 'stift', 'kuchen', 'pullover', 'loeffel', 'banane', 'schere', 'tasse', 'muetze', 'jacke', 'blume', 'gabel', 'buch', 'heft', 'geschenk', 'messer', 'bild'];
  const KASUS = ['nom', 'akk', 'dat'];
  /** Artikel-Drehscheibe: je Genus Wer? / Wen? / Wem? */
  const SCHEIBE = Object.fromEntries(['m', 'f', 'n'].map(gn => [gn, KASUS.map(k => ART(gn, k))]));
  const FRAGE = { nom: 'Wer?', akk: 'Wen?', dat: 'Wem?' };
  /** n-Deklination: den/dem Jungen, den/dem Hasen (die Wortliste kennt nur die Grundform). */
  const N_DEKL = { junge: 'Jungen', hase: 'Hasen' };
  const form = (id, k) => (k !== 'nom' && N_DEKL[id]) || W(id).wort;

  /** Satzvorlagen: vor + Artikel + Nomen + nach. art: 'zu' = verschmolzen (zum/zur). Gruppe: akk | dat | praep. */
  const VORLAGEN = {
    sehen: { vor: 'Ich sehe', kasus: 'akk', gruppe: 'akk', pool: () => DINGE.concat(TIERE) },
    haben: { vor: 'Ich habe', kasus: 'akk', gruppe: 'akk', pool: () => DINGE },
    brauchen: { vor: 'Ich brauche', kasus: 'akk', gruppe: 'akk', pool: () => DINGE.filter(id => id !== 'kuchen' && id !== 'blume') },
    suchen: { vor: 'Ich suche', kasus: 'akk', gruppe: 'akk', pool: () => DINGE.concat(TIERE) },
    helfen: { vor: 'Ben hilft', kasus: 'dat', gruppe: 'dat', pool: () => PERSONEN.concat(TIERE) },
    geben: { vor: 'Lea gibt', nach: ' Wasser', kasus: 'dat', gruppe: 'dat', pool: () => PERSONEN.concat(TIERE) },
    zeigen: { vor: 'Mira zeigt', nach: ' ihr Bild', kasus: 'dat', gruppe: 'dat', pool: () => PERSONEN },
    mit_essen: { vor: 'Ich esse mit', kasus: 'dat', gruppe: 'praep', pool: () => ['loeffel', 'gabel', 'messer'] },
    mit_fahren: { vor: 'Ich fahre mit', kasus: 'dat', gruppe: 'praep', pool: () => ['bus', 'zug', 'auto', 'fahrrad'] },
    bei: { vor: 'Ich bin bei', kasus: 'dat', gruppe: 'praep', pool: () => ['oma', 'aerztin', 'lehrerin'] },      // nur die: „beim“ wäre verschmolzen; nie „bei der Freundin“ (besser: meiner)
    von: { vor: 'Das Geschenk ist von', kasus: 'dat', gruppe: 'praep', pool: () => ['oma', 'aerztin', 'lehrerin'] },
    zu: { vor: 'Ich gehe', kasus: 'dat', gruppe: 'praep', zu: true, pool: () => ['opa', 'arzt', 'baecker', 'oma', 'schule', 'lehrerin'] }
  };
  const passend = v => VORLAGEN[v].pool();
  const ZU = { m: 'zum', n: 'zum', f: 'zur' };
  /** {v, id, kasus, frage, form, text, luecke, genus} – „Ich sehe den Ball.“ / „Ich gehe zur Schule.“ */
  function satz(v, id) {
    const d = VORLAGEN[v], gn = W(id).genus, art = d.zu ? ZU[gn] : ART(gn, d.kasus), nach = d.nach || '';
    return { v, id, genus: gn, kasus: d.kasus, gruppe: d.gruppe, frage: FRAGE[d.kasus], form: art, zu: !!d.zu,
      text: d.vor + ' ' + art + ' ' + form(id, d.kasus) + nach + '.', luecke: d.vor + ' ___ ' + form(id, d.kasus) + nach + '.' };
  }
  /** Drei Karten: richtig, Nominativ, Akk/Dat getauscht – fehlt eine (gleiche Form), dann eine andere Form. */
  function karten(s, rng) {
    if (s.zu) return rng.shuffle(['zum', 'zur', 'zu den']);
    const r = SCHEIBE[s.genus], tausch = s.kasus === 'akk' ? r[2] : r[1], out = [s.form];
    for (const x of [r[0], tausch]) if (!out.includes(x)) out.push(x);
    for (const x of rng.shuffle(['der', 'den', 'dem', 'die', 'das'])) if (out.length < 3 && !out.includes(x)) out.push(x);
    return rng.shuffle(out);
  }
  function pruefe(s, x) {
    if (x === s.form) return { ok: true };
    if (s.zu) return { ok: false, errorCode: x === 'zu den' ? 'DAT_AKK' : 'KASUS_DAT' };
    const r = SCHEIBE[s.genus];
    if (x === r[0]) return { ok: false, errorCode: 'KASUS_NOM_UEBER' };
    if (x === (s.kasus === 'akk' ? r[2] : r[1])) return { ok: false, errorCode: 'DAT_AKK' };
    return { ok: false, errorCode: s.kasus === 'akk' ? 'KASUS_AKK' : 'KASUS_DAT' };
  }

  /* Wer macht was? Zwei Lebewesen, mindestens eines maskulin – nur dann zeigt der Artikel die Rolle. */
  const WER_VERBEN = ['sieht', 'sucht'];
  const gross = s => s.charAt(0).toUpperCase() + s.slice(1);
  const np = (id, k) => ART(W(id).genus, k) + ' ' + form(id, k);
  /** erstes Nomen am Satzanfang; rolle 'subj' | 'obj' = Rolle des ersten Nomens. */
  function werSatz(erstes, zweites, verb, rolle) {
    const [k1, k2] = rolle === 'subj' ? ['nom', 'akk'] : ['akk', 'nom'];
    return { text: gross(np(erstes, k1)) + ' ' + verb + ' ' + np(zweites, k2) + '.', wer: rolle === 'subj' ? erstes : zweites, wen: rolle === 'subj' ? zweites : erstes, verb, erstes, rolle };
  }
  /** Wer macht was?: ohne „Kind“ (Junge und Mädchen sind auch Kinder), nie Mann/Junge oder Frau/Mädchen zusammen (Bilder zu ähnlich). */
  const WER_WESEN = PERSONEN.filter(id => id !== 'kind').concat(TIERE);
  const WER_BANN = ['junge|mann', 'frau|maedchen'];
  const werPaar = (a, b) => a !== b && W(a).bild !== W(b).bild && (W(a).genus === 'm' || W(b).genus === 'm') && !WER_BANN.includes([a, b].sort().join('|'));
  function werZufall(rng) {
    for (;;) {
      const a = rng.pick(WER_WESEN), b = rng.pick(WER_WESEN);
      if (!werPaar(a, b)) continue;
      return werSatz(a, b, rng.pick(WER_VERBEN), rng.pick(['subj', 'obj']));
    }
  }

  /* Fall-Detektiv: Satz aus Akk-, Dat- oder Präpositions-Vorlage (ohne zum/zur), ein Artikel falsch. */
  const DETEKTIV_V = Object.keys(VORLAGEN).filter(v => !VORLAGEN[v].zu);
  function detektiv(rng, gruppen) {
    const vs = DETEKTIV_V.filter(v => !gruppen || gruppen.includes(VORLAGEN[v].gruppe)), v = rng.pick(vs), s = satz(v, rng.pick(passend(v)));
    const falsch = rng.pick(karten(s, rng).filter(x => x !== s.form));
    const richtig = s.text.split(' '), stelle = VORLAGEN[v].vor.split(' ').length, woerter = richtig.slice();
    woerter[stelle] = falsch;
    return { satz: s, woerter, richtig, stelle, falsch, code: pruefe(s, falsch).errorCode };
  }

  LA.w6 = { N_DEKL, form, WER_WESEN, werPaar, PERSONEN, TIERE, DINGE, KASUS, SCHEIBE, FRAGE, VORLAGEN, passend, satz, karten, pruefe, WER_VERBEN, werSatz, werZufall, detektiv };
})(typeof window !== 'undefined' ? window : globalThis);
