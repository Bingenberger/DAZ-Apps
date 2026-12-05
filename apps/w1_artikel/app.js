/* DaZ: neu – Artikel-Werkstatt W1 (DAZ-LERNAPPS.md B3 W1): Garagen der/die/das (+ Mehrzahl-die, ein/eine, kein/keine),
   Artikel-Memory, Lückensätze, bestimmt/unbestimmt, kein/keine, Komposita, Regel-Detektiv.
   Wortvorrat = Wörter des Manifests (Nomen mit Bild); Einstellung „Nur Wörter aus Kiste“ (settings.app.kiste) mit Rückfall auf alle,
   wenn weniger als 4 Wörter übrig bleiben. Auswahl je Runde ohne Wiederholung, gewichtet über den Leitner-Kasten (pdata.leitner). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = (id, zahl) => LA.woerter.label(id, zahl);
  const SYM = { m: '●', f: '▲', n: '■', pl: '◆' };
  const GARAGEN = { 1: ['m', 'f'], 2: ['m', 'f', 'n'], 3: ['m', 'f', 'n', 'pl'], 4: ['ein', 'eine'], 5: ['kein', 'keine'] };
  const MIN_KISTE = 4;

  /* ---------- Einstellungen und Wortvorrat ---------- */
  const einst = () => Object.assign({ kiste: 'alle', farben: true, symbole: true, silben: 'boegen' }, (LA.profiles && LA.profiles.root && LA.profiles.settings.app) || {});
  const nomenMitBild = () => LA.woerter.liste({ wortart: 'nomen', mitBild: true });
  /** Grundvorrat je Lernweg: N1 nur Kernwortschatz (Niveau 1), N2 alle Nomen mit Bild. */
  function basis(lp) {
    const alle = nomenMitBild(), n1 = alle.filter(id => W(id).niveau === 1);
    return lp === 'F' && n1.length >= 8 ? n1 : alle;
  }
  /** Passt das Wort zur Stufe? Stufe 1 nur der/die; Wörter nur in der Mehrzahl (die Eltern) nur in Stufe 3;
      ein/eine, kein/keine nicht bei Wörtern ohne Mehrzahl (Stoff- und Sammelwörter: *ein Wasser). */
  function stufePasst(level, id) {
    const e = W(id);
    if (level === 3) return !!(e.genus || e.nurMehrzahl);
    if (e.nurMehrzahl || !e.genus) return false;
    if (level >= 4 && e.nurEinzahl) return false;
    return level === 1 ? e.genus !== 'n' : true;
  }
  /** Wörter für Lernweg und Stufe; filter (optional) schränkt weiter ein. Kisten-Filter fällt bei < 4 Treffern weg. */
  function pool(lp, level, filter) {
    let p = basis(lp).filter(id => stufePasst(level, id) && (!filter || filter(id)));
    if (!p.length && lp === 'F') p = basis('S').filter(id => stufePasst(level, id) && (!filter || filter(id)));
    const k = einst().kiste;
    if (k && k !== 'alle') {
      const nurKiste = p.filter(id => (W(id).kisten || []).includes(k));
      if (nurKiste.length >= MIN_KISTE) return nurKiste;
    }
    return p;
  }

  /* ---------- Leitner: Reihenfolge der Wörter einer Runde ---------- */
  function kasten() { const s = LA.shell && LA.shell.session; return s && s.pdata ? new LA.engine.Leitner(s.pdata.leitner) : null; }
  function reihenfolge(ids, L, rng) {
    const imKasten = L ? ids.filter(id => L.box(id) > 0).length : 0;
    if (imKasten < 6) return rng.shuffle(ids.slice());
    const lo = rng.shuffle(ids.filter(id => L.box(id) <= 2)), hi = rng.shuffle(ids.filter(id => L.box(id) >= 3)), out = [];
    while (lo.length || hi.length) out.push((lo.length && (!hi.length || rng.next() < 0.6) ? lo : hi).shift());
    return out;
  }
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    sig = sig + '|' + einst().kiste;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: reihenfolge(ids, kasten(), rng) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Artikel-Bausteine ---------- */
  const art = (genus, sorte) => LA.grammatik.artikel(genus, 'nom', sorte);
  /** „ein Stift“, „keine Schere“ */
  const unbestNP = (id, kein) => art(W(id).genus, kein ? 'kein' : 'unbest') + ' ' + W(id).wort;
  const silbenModus = ctx => (ctx && ctx.settings && ctx.settings.silben) || einst().silben;
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);

  /** Garagen-Reihe mit Dach, Artikelwort und Symbol; Farbe nur zusätzlich (Klasse art-…). */
  function garagenReihe(zonen) {
    const els = {};
    const reihe = h('div', { class: 'garagen n' + zonen.length }, zonen.map(z => (els[z] = h('div', {
      class: 'garage art-' + (SYM[z] ? z : 'u'), 'data-z': z, role: 'button', 'aria-label': t(z === 'pl' ? 'garage.pl.lang' : 'garage.' + z)
    }, h('span', { class: 'garage-dach', 'aria-hidden': 'true' }), h('span', { class: 'garage-art', text: t('garage.' + z) }),
    SYM[z] ? h('span', { class: 'garage-sym', 'aria-hidden': 'true', text: SYM[z] }) : null))));
    return { reihe, els };
  }
  /** Wort-Chip zum Ziehen: Bild (bei Mehrzahl zweimal) und Wort. */
  function chip(id, zahl) {
    const e = W(id), pl = zahl === 'pl' || e.nurMehrzahl, wort = pl ? e.plural || e.wort : e.wort;
    const bilder = e.bild ? (pl ? [LA.symbol(e.bild, ''), LA.symbol(e.bild, '')] : [LA.symbol(e.bild, '')]) : [];
    return h('div', { class: 'art-chip' + (pl ? ' is-pl' : ''), 'aria-label': wort }, h('span', { class: 'chip-bilder' }, bilder), h('span', { text: wort }));
  }
  /** Bildkarte ohne Artikel: Bild (Mehrzahl dreimal), Wort in Silben, Knopf „Hör noch einmal“ (nur das Wort, ohne Artikel). */
  function karte(stage, id, zahl, ctx, sagen) {
    const e = W(id), pl = zahl === 'pl' || e.nurMehrzahl;
    const bilder = h('div', { class: pl ? 'k-bilder is-pl' : 'k-bilder' }, e.bild ? (pl ? [0, 1, 2] : [0]).map(() => LA.symbol(e.bild, '')) : h('span', { class: 'k-gross', text: e.wort }));
    const wort = LA.Silben.render(pl ? (e.plSilben || [e.plural || e.wort]) : e.silben, silbenModus(ctx));
    wort.classList.add('k-wort');
    const el = h('div', { class: 'w1-karte' }, bilder, wort);
    if (LA.speech) el.append(LA.iconBtn('speaker', t('btn.nochmal'), () => LA.speech.speak(sagen), 'speak k-speak'));
    stage.append(el);
    return el;
  }
  function stil(stage, ctx) {
    const s = Object.assign(einst(), (ctx && ctx.settings) || {}), rd = stage.closest('.round') || stage;
    rd.classList.toggle('w1-ohnefarben', s.farben === false);
    rd.classList.toggle('w1-ohnesymbol', s.symbole === false);
  }

  let cur = {};

  /* ---------- Form 1: Garagen-Spiel ---------- */
  const garagen = {
    make(id, level, lp, rng, zahl) {
      const e = W(id);
      if (level === 3) zahl = e.nurMehrzahl ? 'pl' : e.nurEinzahl ? 'sg' : zahl || (rng.next() < 0.33 ? 'pl' : 'sg');
      else zahl = 'sg';
      const pl = zahl === 'pl';
      const solution = pl ? 'pl' : level === 4 ? art(e.genus, 'unbest') : level === 5 ? art(e.genus, 'kein') : e.genus;
      const loesung = level >= 4 ? unbestNP(id, level === 5) : label(id, pl ? 'pl' : undefined);
      const say = pl ? e.plural || e.wort : e.wort;
      return {
        key: 'garagen:' + id + (pl ? ':pl' : level >= 4 ? ':' + solution : ''), kind: 'garagen', answerType: 'component', wide: true, level,
        prompt: t('p.garagen'), say, spoken: t('p.garagen') + ' ' + say, solution, loesung,
        data: { id, zahl, level }, meta: { competence: 'genus' },
        hints: [{ stage: 1, text: t('h1'), spoken: t('h1') + ' ' + loesung, action: 'h1' }, { stage: 2, text: t('h2', { label: loesung }), action: 'h2' }]
      };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (task.data.level === 3 && (a === 'pl' || task.solution === 'pl')) return { ok: false, errorCode: 'ART_PL' };
      return { ok: false, errorCode: task.data.level >= 4 ? 'ART_UNBEST' : 'ART_GENUS', data: { richtung: a + '>' + task.solution } };
    },
    praise(task) {
      if (task.data.zahl === 'pl') return t('ok.pl', { label: task.loesung });
      return task.data.level >= 4 ? t('ok.unbest', { np: task.loesung }) : t('ok', { label: task.loesung });
    },
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      karte(stage, task.data.id, task.data.zahl, ctx, task.say);
    },
    input(entry, task, submit) {
      const c = chip(task.data.id, task.data.zahl), { reihe, els } = garagenReihe(GARAGEN[task.data.level]);
      cur.garagen = els;
      entry.append(h('div', { class: 'art-pool' }, c), reihe);
      cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: c }], zones: Object.keys(els).map(z => ({ id: z, el: els[z] })), onDrop: (i, z) => { cur.lastZ = z; submit(z); } });
      return {
        mark: k => { if (k === 'ok' && cur.garagen[cur.lastZ]) cur.garagen[cur.lastZ].classList.add('is-ok'); },
        retry: () => cur.dz.setValue({}),
        solution: tk => { cur.dz.setValue({ w: tk.solution }); cur.garagen[tk.solution].classList.add('is-solution'); },
        lock: () => cur.dz.lock()
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      if (stimme() && !(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak())) LA.speech.speak(task.loesung);   // N1: die Eule spricht „Hör noch einmal. der Stift“
      const gEl = cur.garagen && cur.garagen[task.solution];
      if (gEl) { gEl.classList.remove('is-blink'); void gEl.offsetWidth; gEl.classList.add('is-blink'); }
    },
    pool: (level, lp) => pool(lp, level)
  };

  /* ---------- Form 3: Welcher Artikel fehlt? ---------- */
  /* Prädikat je Merkmal (erstes passendes), Einzahl/Mehrzahl; einzelne Wörter mit eigenem Prädikat; ohne Prädikat kein Satz. */
  const PRAED = [['person', 'lacht.', 'lachen.'], ['belebt', 'schläft.', 'schlafen.'], ['koerper', 'tut weh.', 'tun weh.'], ['essbar', 'ist lecker.', 'sind lecker.'],
    ['trinkbar', 'ist kalt.', 'sind kalt.'], ['kleidung', 'ist neu.', 'sind neu.'], ['tragbar', 'liegt auf dem Tisch.', 'liegen auf dem Tisch.'], ['ort', 'ist groß.', 'sind groß.']];
  const PRAED_WORT = { haar: ['ist lang.', 'sind lang.'], hausaufgabe: ['ist schwer.', 'sind schwer.'], aufgabe: ['ist schwer.', 'sind schwer.'],
    stundenplan: ['hängt an der Wand.', 'hängen an der Wand.'], bild: ['hängt an der Wand.', 'hängen an der Wand.'], name: ['ist schön.', 'sind schön.'],
    pause: ['ist lang.', 'sind lang.'], wort: ['ist lang.', 'sind lang.'], satz: ['ist lang.', 'sind lang.'], fenster: ['ist offen.', 'sind offen.'], kleidung: ['ist neu.', 'sind neu.'] };
  function praedikat(id, pl) {
    const e = W(id), eigen = PRAED_WORT[id], p = eigen ? [null].concat(eigen) : PRAED.find(x => (e.merkmale || []).includes(x[0]));
    return p ? p[pl ? 2 : 1] : null;
  }
  const gross = s => s[0].toUpperCase() + s.slice(1);
  /** Lückensatz als Teile: Lösung (Artikel), Text davor und danach. Stufe 4/5: „Das ist ___ Ball.“ */
  function satzTeile(id, level, zahl) {
    const e = W(id), pl = zahl === 'pl' || e.nurMehrzahl;
    if (level >= 4) return { loes: art(e.genus, level === 5 ? 'kein' : 'unbest'), vor: 'Das ist ', nach: ' ' + e.wort + '.' };
    const p = praedikat(id, pl);
    if (!p) return null;
    return { loes: pl ? 'die' : art(e.genus, 'best'), vor: '', nach: ' ' + (pl ? e.plural || e.wort : e.wort) + ' ' + p };
  }
  function satz(id, level, zahl) {
    const s = satzTeile(id, level, zahl);
    return s && s.vor + (s.vor ? s.loes : gross(s.loes)) + s.nach;
  }
  const WAHL = { 1: ['der', 'die'], 2: ['der', 'die', 'das'], 3: ['der', 'die', 'das'], 4: ['ein', 'eine'], 5: ['kein', 'keine'] };
  const GENUS_VON = { der: 'm', die: 'f', das: 'n' };
  const luecke = {
    make(id, level, lp, rng, zahl) {
      const e = W(id);
      if (level === 3) zahl = e.nurMehrzahl ? 'pl' : e.nurEinzahl ? 'sg' : zahl || (rng.next() < 0.33 ? 'pl' : 'sg');
      else zahl = 'sg';
      const s = satzTeile(id, level, zahl), ganz = satz(id, level, zahl), loesung = ganz.slice(0, -1);
      const wort = level >= 4 ? unbestNP(id, level === 5) : label(id, zahl === 'pl' ? 'pl' : undefined);
      return {
        key: 'luecke:' + id + (zahl === 'pl' ? ':pl' : level >= 4 ? ':' + s.loes : ''), kind: 'luecke', answerType: 'component', wide: true, level,
        prompt: t('p.luecke'), say: ganz, spoken: t('p.luecke') + ' ' + s.vor + ' … ' + s.nach, solution: s.loes, loesung, wort,
        data: { id, zahl, level, vor: s.vor, nach: s.nach, wahl: WAHL[level].slice() }, meta: { competence: 'genus' },
        hints: [{ stage: 1, text: t('h1'), spoken: t('h1') + ' ' + wort, action: 'h1' }, { stage: 2, text: t('h2', { label: loesung }), action: 'h2' }]
      };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (task.data.zahl === 'pl') return { ok: false, errorCode: 'ART_PL' };
      if (task.data.level >= 4) return { ok: false, errorCode: 'ART_UNBEST', data: { richtung: a + '>' + task.solution } };
      return { ok: false, errorCode: 'ART_GENUS', data: { richtung: GENUS_VON[a] + '>' + GENUS_VON[task.solution] } };
    },
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      const e = W(task.data.id), pl = task.data.zahl === 'pl' || e.nurMehrzahl;
      const bild = h('div', { class: 'lk-bild' + (pl ? ' is-pl' : '') + (task.data.level === 5 ? ' is-kein' : '') }, (pl ? [0, 1, 2] : [0]).map(() => LA.symbol(e.bild, '')),
        task.data.level === 5 ? h('span', { class: 'kein-x', 'aria-hidden': 'true' }) : null);
      cur.luecke = h('span', { class: 'lk-luecke', 'aria-label': t('luecke') }, ' ');
      const vor = task.data.vor, nach = task.data.nach;
      stage.append(h('div', { class: 'lk-box' }, bild, h('p', { class: 'lk-satz' }, vor, cur.luecke, nach)));
    },
    input(entry, task, submit) {
      const reihe = h('div', { class: 'lk-wahl' });
      cur.wahl = task.data.wahl.map(a => {
        const b = h('button', { type: 'button', class: 'btn lk-art', 'data-id': a, text: a, onclick: () => { b.blur(); cur.last = b; fuelle(a); submit(a); } });
        reihe.append(b);
        return b;
      });
      const fuelle = a => { cur.luecke.textContent = a ? (task.data.vor ? a : gross(a)) : ' '; cur.luecke.classList.toggle('is-voll', !!a); };
      entry.append(reihe);
      return {
        mark: k => { if (k === 'ok' && cur.last) cur.last.classList.add('is-ok'); },
        retry: () => fuelle(''),
        solution: tk => { fuelle(tk.solution); cur.wahl.forEach(b => b.classList.toggle('is-solution', b.dataset.id === tk.solution)); },
        lock: () => cur.wahl.forEach(b => { b.disabled = true; })
      };
    },
    applyHint(hint, task) {
      if (hint.action === 'h1' && stimme() && !(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak())) LA.speech.speak(task.wort);
    },
    pool: (level, lp) => pool(lp, level, id => !!satzTeile(id, level, 'sg'))
  };

  /* ---------- Rahmen: Modus aus einer Form ---------- */
  function onResult(task, res) {
    if (res.result !== 'ok' && res.result !== 'solution') return;
    const s = LA.shell && LA.shell.session;
    if (!s || !s.pdata) return;
    const L = new LA.engine.Leitner(s.pdata.leitner), st = LA.shell.round && LA.shell.round.st;
    L.answer(task.data.id, res.result === 'ok' && !(st && st.hint > 0), true, LA.engine.Leitner.day());
    s.pdata.leitner = L.toJSON();
    LA.shell.save();
  }
  function modus(id, f) {
    const gen = (level, lp, rng) => f.make(naechstes(id + '|' + level + '|' + lp, f.pool(level, lp), rng), level, lp, rng);
    return {
      make: f.make, check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise, onResult,
      generate: gen,
      variant: (task, rng, lp) => gen(task.level || task.data.level, lp, rng),
      example: (level, lp, rng) => f.make(f.pool(level, lp)[0], level, lp, rng),
      label: task => task.loesung,
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const FORMEN = { garagen, luecke };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);

  LA.app = {
    modes,
    W1: { SYM, garagen: level => GARAGEN[level].slice(), pool, satz, basis, stufePasst, reihenfolge }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
