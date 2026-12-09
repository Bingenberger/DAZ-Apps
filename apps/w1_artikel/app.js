/* DaZ: neu – Artikel-Werkstatt W1 (DAZ-LERNAPPS.md B3 W1): Garagen der/die/das (+ Mehrzahl-die, ein/eine, kein/keine),
   Artikel-Memory, Lückensätze, bestimmt/unbestimmt, kein/keine, Komposita, Regel-Detektiv.
   Wortvorrat = Wörter des Manifests (Nomen mit Bild); Einstellung „Nur Wörter aus Kiste“ (settings.app.kiste) mit Rückfall auf alle,
   wenn die Kiste keine ganze Runde füllt oder eine Garage der Stufe nie richtig wäre. Auswahl je Runde ohne Wiederholung, gewichtet über den Leitner-Kasten (pdata.leitner). */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = (id, zahl) => LA.woerter.label(id, zahl);
  const SYM = { m: '●', f: '▲', n: '■', pl: '◆' };
  const GARAGEN = { 1: ['m', 'f'], 2: ['m', 'f', 'n'], 3: ['m', 'f', 'n', 'pl'], 4: ['ein', 'eine'], 5: ['kein', 'keine'] };
  const RUNDE = { F: 5, S: 8 };                          // Kisten-Filter nur, wenn die Kiste eine Runde füllt und jede Garage der Stufe braucht

  /* ---------- Einstellungen und Wortvorrat ---------- */
  const einst = () => Object.assign({ kiste: 'alle', farben: true, symbole: true, silben: 'boegen' }, (LA.profiles && LA.profiles.root && LA.profiles.appSettings()) || {});      // A35: mit Link-Zusatz kiste=
  const nomenMitBild = () => LA.woerter.liste({ wortart: 'nomen', mitBild: true }).filter(id => !(LA.data.manifest.teilwoerter || []).includes(id));      // DaZ K10: Teilwörter der Komposita (die Feder hat ein Bild) sind keine Bildwörter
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
  /** Wörter für Lernweg und Stufe; filter (optional) schränkt weiter ein. Kisten-Filter fällt weg, wenn die Kiste keine Runde füllt oder eine Garage nie vorkäme. */
  function pool(lp, level, filter) {
    let p = basis(lp).filter(id => stufePasst(level, id) && (!filter || filter(id)));
    if (!p.length && lp === 'F') p = basis('S').filter(id => stufePasst(level, id) && (!filter || filter(id)));
    const k = einst().kiste;
    if (k && k !== 'alle') {
      const nurKiste = p.filter(id => (W(id).kisten || []).includes(k)), g2 = new Set(nurKiste.map(id => W(id).genus));
      const garagenVoll = level >= 4 ? g2.has('f') && (g2.has('m') || g2.has('n')) : level === 1 ? g2.has('m') && g2.has('f') : level <= 3 ? ['m', 'f', 'n'].every(x => g2.has(x)) : true;
      if (nurKiste.length >= RUNDE[lp] && garagenVoll) return nurKiste;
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

  /* ---------- Form 4: Ein, eine – der, die, das (N2, Stufe 4) ---------- */
  const WAHL_PAARE = ['ein', 'eine', 'der', 'die', 'das'];
  const paare = {
    make(id, level) {
      const e = W(id), un = art(e.genus, 'unbest'), be = art(e.genus, 'best');
      const s1 = 'Das ist ' + un + ' ' + e.wort + '.', s2 = gross(be) + ' ' + e.wort + ' ' + praedikat(id, false), loesung = (s1 + ' ' + s2).slice(0, -1);
      return {
        key: 'paare:' + id, kind: 'paare', answerType: 'component', wide: true, level,
        prompt: t('p.paare'), say: s1 + ' ' + s2, spoken: t('p.paare'), solution: [un, be], loesung, wort: un + ' ' + e.wort + ', ' + be + ' ' + e.wort,
        data: { id, level, zahl: 'sg', wahl: WAHL_PAARE.slice(), nach1: ' ' + e.wort + '.', nach2: ' ' + e.wort + ' ' + praedikat(id, false) }, meta: { competence: 'unbest' },
        hints: [{ stage: 1, text: t('h1.paare'), spoken: t('h1.paare') + ' ' + un + ' ' + e.wort + '. ' + be + ' ' + e.wort + '.', action: 'h1' }, { stage: 2, text: t('h2', { label: loesung }), action: 'h2' }]
      };
    },
    check(task, a) {
      const [x, y] = Array.isArray(a) ? a : [a, ''], [u, b] = task.solution;
      if (x === u && y === b) return { ok: true };
      if (x !== u) return { ok: false, errorCode: 'ART_UNBEST', data: { richtung: x + '>' + u } };
      return { ok: false, errorCode: 'ART_GENUS', data: { richtung: (GENUS_VON[y] || y) + '>' + GENUS_VON[b] } };
    },
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      const e = W(task.data.id);
      cur.luecken = [h('span', { class: 'lk-luecke', 'aria-label': t('luecke') + ' 1' }, ' '), h('span', { class: 'lk-luecke', 'aria-label': t('luecke') + ' 2' }, ' ')];
      stage.append(h('div', { class: 'lk-box' }, h('div', { class: 'lk-bild' }, LA.symbol(e.bild, '')),
        h('p', { class: 'lk-satz' }, 'Das ist ', cur.luecken[0], task.data.nach1), h('p', { class: 'lk-satz' }, cur.luecken[1], task.data.nach2)));
    },
    input(entry, task, submit) {
      let wahl = [];
      const zeige = () => cur.luecken.forEach((l, i) => { const a = wahl[i]; l.textContent = a ? (i ? gross(a) : a) : ' '; l.classList.toggle('is-voll', !!a); l.classList.toggle('is-dran', i === wahl.length); });
      const reihe = h('div', { class: 'lk-wahl' });
      cur.wahl = task.data.wahl.map(a => {
        const b = h('button', { type: 'button', class: 'btn lk-art', 'data-id': a, text: a, onclick: () => {
          b.blur();
          if (wahl.length >= 2) return;
          wahl.push(a); zeige();
          if (wahl.length === 2) submit(wahl.slice());
        } });
        reihe.append(b);
        return b;
      });
      const zurueck = h('button', { type: 'button', class: 'btn btn-small lk-zurueck', text: t('btn.zurueck'), onclick: () => { if (wahl.length && wahl.length < 2) { wahl.pop(); zeige(); } } });
      reihe.append(zurueck);
      entry.append(reihe);
      zeige();
      return {
        mark: () => {},
        retry: () => { wahl = []; zeige(); },
        solution: tk => { wahl = tk.solution.slice(); zeige(); cur.luecken.forEach(l => l.classList.remove('is-dran')); },
        lock: () => { cur.wahl.forEach(b => { b.disabled = true; }); zurueck.disabled = true; }
      };
    },
    applyHint(hint, task) {
      if (hint.action === 'h1' && stimme() && !(LA.shell && LA.shell.autoSpeak && LA.shell.autoSpeak())) LA.speech.speak(task.wort);
    },
    pool: (level, lp) => pool(lp, 4, id => !!praedikat(id, false))
  };

  /* ---------- Form 5: Kein, keine (N2, Stufe 5) – Bild durchgestrichen, Karten ein/eine/kein/keine ---------- */
  const kein = Object.assign({}, luecke, {
    make(id, level, lp, rng) {
      const task = luecke.make(id, 5, lp, rng);
      return Object.assign(task, { key: 'kein:' + id, kind: 'kein', prompt: t('p.kein'), spoken: t('p.kein') + ' Das ist … ' + W(id).wort, meta: { competence: 'unbest' },
        data: Object.assign(task.data, { wahl: ['ein', 'eine', 'kein', 'keine'] }) });
    },
    pool: (level, lp) => pool(lp, 5)
  });

  /* ---------- Form 7: Wörter zusammensetzen (N2, Stufe 6) ---------- */
  const komposita = {
    make(id, level) {
      const e = W(id), [a, b] = e.teile, sol = e.genus;
      return {
        key: 'komposita:' + id, kind: 'komposita', answerType: 'component', wide: true, level,
        prompt: t('p.komposita'), say: e.wort, spoken: t('p.komposita') + ' ' + label(a) + ' und ' + label(b), solution: sol, loesung: label(id),
        data: { id, level, teile: [a, b], gleichung: label(a) + ' + ' + label(b) + ' =' }, meta: { competence: 'komposita' },
        hints: [{ stage: 1, text: t('h1.komposita', { letzt: label(b) }), action: 'h1' }, { stage: 2, text: t('h2', { label: label(id) }), action: 'h2' }]
      };
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (a === W(task.data.teile[0]).genus) return { ok: false, errorCode: 'KOMP_ERSTES' };
      return { ok: false, errorCode: 'ART_GENUS', data: { richtung: a + '>' + task.solution } };
    },
    praise: task => t('ok', { label: task.loesung }),
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      const teil = id => { const e = W(id); return h('span', { class: 'ko-teil art-' + e.genus }, e.bild ? LA.symbol(e.bild, '') : null, h('span', { class: 'ko-np' }, h('span', { class: 'ko-art', text: art(e.genus, 'best') }), ' ' + e.wort)); };
      const [a, b] = task.data.teile, e = W(task.data.id);
      cur.teile = [teil(a), teil(b)];
      stage.append(h('div', { class: 'ko-box' },
        h('div', { class: 'ko-gleichung' }, cur.teile[0], h('span', { class: 'ko-op', text: '+' }), cur.teile[1], h('span', { class: 'ko-op', text: '=' })),
        h('div', { class: 'ko-ganz' }, LA.symbol(e.bild, ''), h('span', { class: 'ko-np' }, h('span', { class: 'lk-luecke', 'aria-label': t('luecke') }, ' '), ' ' + e.wort))));
    },
    input(entry, task, submit) {
      const c = chip(task.data.id), { reihe, els } = garagenReihe(['m', 'f', 'n']);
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
    applyHint(hint) { if (hint.action === 'h1' && cur.teile) cur.teile[1].classList.add('is-letzt'); },
    pool: (level, lp) => pool(lp, 6, id => !!W(id).teile)
  };

  /* ---------- Form 6: Regel-Detektiv (Profi, Stufe 7) ---------- */
  /* Regeln in der Reihenfolge der Prüfung; -in gilt nur für Personen (die Lehrerin), Ausnahme der Cousin. */
  const REGELN = [
    { id: 'chen', genus: 'n', endung: 'chen', gilt: e => /chen$/.test(e.wort) },
    { id: 'ung', genus: 'f', endung: 'ung', gilt: e => /ung$/.test(e.wort) },
    { id: 'in', genus: 'f', endung: 'in', person: true, gilt: e => /in$/.test(e.wort) && (e.merkmale || []).includes('person') },
    { id: 'e', genus: 'f', endung: 'e', meist: true, gilt: e => /e$/.test(e.wort) }
  ];
  function regelVon(id) {
    const e = W(id);
    if (!e || e.wortart !== 'nomen' || !e.genus) return null;
    const r = REGELN.find(x => x.gilt(e));
    return r ? { regel: r.id, ausnahme: e.genus !== r.genus } : null;
  }
  const mitRegel = (rid, aus) => nomenMitBild().filter(id => { const r = regelVon(id); return r && r.regel === rid && r.ausnahme === aus; });
  const ausnahmen = rid => mitRegel(rid, true);
  /** Aufgaben-Keime: jedes Regelwort (wort|id), jede Regel (regel|rid), jede Ausnahme und gleich viele Regelwörter derselben Regel (ausnahme|id). */
  function regelKeime() {
    const out = [];
    for (const r of REGELN) {
      const reg = mitRegel(r.id, false), aus = ausnahmen(r.id);
      reg.forEach(id => out.push('wort|' + id));
      if (reg.length >= 2) out.push('regel|' + r.id);
      aus.forEach((id, i) => { out.push('ausnahme|' + id); if (reg[i]) out.push('ausnahme|' + reg[i]); });
    }
    return out;
  }
  const regelSatz = (r, art2) => t(r.person ? 'regel.satz.person' : r.meist ? 'regel.satz.meist' : 'regel.satz', { endung: r.endung, art: art2 });
  const ARTIKEL = { m: 'der', f: 'die', n: 'das' };
  function geteilt(id) {
    const e = W(id), r = REGELN.find(x => x.gilt(e)), n = r ? r.endung.length : 0;
    return { stamm: e.wort.slice(0, e.wort.length - n), endung: e.wort.slice(e.wort.length - n) };
  }
  const markiert = id => { const g2 = geteilt(id); return h('span', { class: 'rg-wort' }, g2.stamm, h('mark', { class: 'rg-endung', text: g2.endung })); };
  const regel = {
    make(keim, level) {
      const [sub, x] = keim.split('|');
      const base = { kind: 'regel', answerType: 'component', wide: true, level, meta: { competence: 'regeln' } };
      if (sub === 'regel') {
        const r = REGELN.find(y => y.id === x), bsp = mitRegel(x, false).slice(0, 3), sol = ARTIKEL[r.genus];
        const satzOhne = regelSatz(r, '…').replace(/\.$/, ''), satzMit = regelSatz(r, sol);
        return Object.assign(base, { key: 'regel:regel:' + x, prompt: satzOhne, say: satzOhne, spoken: satzOhne, solution: sol, loesung: satzMit.slice(0, -1),
          data: { id: bsp[0], sub, regel: x, level, beispiele: bsp, wahl: ['der', 'die', 'das'] },
          hints: [{ stage: 1, text: t('h1.regel.regel', { bsp: bsp.map(b => label(b)).join(', ') }), action: 'h1' }, { stage: 2, text: t('h2', { label: satzMit.slice(0, -1) }), action: 'h2' }] });
      }
      const e = W(x), rv = regelVon(x), r = REGELN.find(y => y.id === rv.regel), g2 = geteilt(x);
      if (sub === 'wort') {
        return Object.assign(base, { key: 'regel:wort:' + x, prompt: t('p.regel.wort'), say: e.wort, spoken: t('p.regel.wort') + ' ' + e.wort, solution: e.genus, loesung: label(x),
          data: { id: x, sub, regel: r.id, level, stamm: g2.stamm, endung: g2.endung },
          hints: [{ stage: 1, text: t('h1.regel.wort', { endung: r.endung }), action: 'h1' }, { stage: 2, text: t('h2', { label: label(x) }), action: 'h2' }] });
      }
      const frage = regelSatz(r, ARTIKEL[r.genus]).replace(/\.$/, '') + '. ' + t('regel.und', { label: label(x) });
      const sol = rv.ausnahme ? 'ausnahme' : 'regel', antwort = t(rv.ausnahme ? 'regel.ist.ausnahme' : 'regel.ist.regel', { Label: gross(label(x)) });
      return Object.assign(base, { key: 'regel:ausnahme:' + x, prompt: frage, say: frage, spoken: frage, solution: sol, loesung: antwort.slice(0, -1),
        data: { id: x, sub, regel: r.id, level, stamm: g2.stamm, endung: g2.endung, wahl: ['regel', 'ausnahme'] },
        hints: [{ stage: 1, text: t('h1.regel.ausnahme', { label: label(x), art: ARTIKEL[r.genus] }), action: 'h1' }, { stage: 2, text: t('h2', { label: antwort.slice(0, -1) }), action: 'h2' }] });
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (task.data.sub === 'ausnahme') return { ok: false, errorCode: 'ART_GENUS', data: { regel: task.data.regel } };
      const gv = v => GENUS_VON[v] || v;
      return { ok: false, errorCode: 'ART_GENUS', data: { richtung: gv(a) + '>' + gv(task.solution) } };
    },
    praise(task) {
      if (task.data.sub === 'wort') return t('ok', { label: task.loesung });
      return t('ok.satz', { satz: task.loesung });
    },
    render(stage, task, ctx) {
      cur = { task };
      const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
      stil(stage, ctx);
      if (rd) rd.dataset.sub = task.data.sub;
      const d = task.data, karte2 = (id, mitArt) => h('div', { class: 'rg-karte' }, LA.symbol(W(id).bild, ''), h('span', { class: 'rg-zeile' }, mitArt ? art(W(id).genus, 'best') + ' ' : '', markiert(id)));
      if (d.sub === 'regel') stage.append(h('div', { class: 'rg-box' }, h('div', { class: 'rg-reihe' }, d.beispiele.map(b => karte2(b, false)))));
      else stage.append(h('div', { class: 'rg-box' }, karte2(d.id, d.sub === 'ausnahme')));
    },
    input(entry, task, submit) {
      const d = task.data;
      if (d.sub === 'wort') {
        const c = chip(d.id), { reihe, els } = garagenReihe(['m', 'f', 'n']);
        cur.garagen = els;
        entry.append(h('div', { class: 'art-pool' }, c), reihe);
        cur.dz = new LA.DropZones(entry, { items: [{ id: 'w', el: c }], zones: Object.keys(els).map(z => ({ id: z, el: els[z] })), onDrop: (i, z) => { cur.lastZ = z; submit(z); } });
        return {
          mark: k => { if (k === 'ok' && cur.garagen[cur.lastZ]) cur.garagen[cur.lastZ].classList.add('is-ok'); },
          retry: () => cur.dz.setValue({}),
          solution: tk => { cur.dz.setValue({ w: tk.solution }); cur.garagen[tk.solution].classList.add('is-solution'); },
          lock: () => cur.dz.lock()
        };
      }
      const reihe = h('div', { class: 'lk-wahl' });
      cur.wahl = d.wahl.map(a => {
        const b = h('button', { type: 'button', class: 'btn lk-art' + (d.sub === 'ausnahme' ? ' rg-knopf' : ''), 'data-id': a, text: d.sub === 'ausnahme' ? t('btn.' + a) : a, onclick: () => { b.blur(); cur.last = b; submit(a); } });
        reihe.append(b);
        return b;
      });
      entry.append(reihe);
      return {
        mark: k => { if (k === 'ok' && cur.last) cur.last.classList.add('is-ok'); },
        solution: tk => cur.wahl.forEach(b => b.classList.toggle('is-solution', b.dataset.id === tk.solution)),
        lock: () => cur.wahl.forEach(b => { b.disabled = true; })
      };
    },
    applyHint(hint) { if (hint.action === 'h1') document.querySelectorAll('.rg-endung').forEach(m => m.classList.add('is-hilfe')); },
    pool: () => regelKeime()
  };

  /* ---------- Form 2: Artikel-Memory (frei, zu zweit möglich) – Paar = zwei Karten mit gleichem Artikel ---------- */
  /** 8 Karten {id, zahl, key}; key = m|f|n|pl. Stufe 1: 4 der + 4 die; Stufe 2: je 2 der/die/das + 2 von einem davon; Stufe 3: je 2 der/die/das/Mehrzahl. */
  function memoryKarten(level, lp, rng) {
    const alle = basis(lp).filter(id => W(id).genus && !W(id).nurMehrzahl), k = einst().kiste;
    const plan = level === 1 ? { m: 4, f: 4 } : level === 2 ? { m: 2, f: 2, n: 2 } : { m: 2, f: 2, n: 2, pl: 2 };
    if (level === 2) plan[rng.pick(['m', 'f', 'n'])] += 2;
    const passt = (id, key) => (key === 'pl' ? !W(id).nurEinzahl : W(id).genus === key);
    const ziehe = vorrat => {
      const out = [], benutzt = new Set();
      for (const [key, n] of Object.entries(plan)) {
        rng.shuffle(vorrat.filter(id => !benutzt.has(id) && passt(id, key))).slice(0, n).forEach(id => { benutzt.add(id); out.push({ id, zahl: key === 'pl' ? 'pl' : 'sg', key }); });
      }
      return out;
    };
    let karten = k && k !== 'alle' ? ziehe(alle.filter(id => (W(id).kisten || []).includes(k))) : [];
    if (karten.length < 8) karten = ziehe(alle);                // Kiste reicht nicht: alle Wörter
    return rng.shuffle(karten);
  }
  const memoryText = level => t('p.memory') + (level === 3 ? ' ' + t('p.memory.pl') : '');
  function memory(box, ctx) {
    const rng = LA.rng.mulberry32(Date.now() % 100000), mitStimme = stimme();
    let zuZweit = false, dran = 0, punkte = [0, 0], zuege = 0, offen = [], gefunden = 0, sperre = false, karten = [];
    const feld = h('div', { class: 'mem-feld' }), status = h('div', { class: 'mem-status', role: 'status' });
    const zweiKnopf = h('button', { type: 'button', class: 'btn btn-small mem-zwei', onclick: () => { zuZweit = !zuZweit; neu(); } });
    const kLabel = k => label(k.id, k.zahl === 'pl' ? 'pl' : undefined);
    function vorn(k) {
      const e = W(k.id), pl = k.zahl === 'pl';
      const wort = mitStimme ? (ctx.lp === 'S' ? (pl ? e.plural : e.wort) : null) : kLabel(k);
      return h('span', { class: 'mem-vorn' }, h('span', { class: 'mem-bilder' + (pl ? ' is-pl' : '') }, (pl ? [0, 1] : [0]).map(() => LA.symbol(e.bild, ''))),
        wort ? h('span', { class: 'mem-unter', text: wort }) : null,
        h('span', { class: 'mem-art art-' + k.key }, h('span', { text: t('garage.' + k.key) }), h('span', { class: 'garage-sym', 'aria-hidden': 'true', text: ' ' + SYM[k.key] })));
    }
    function zeigeStatus() {
      status.textContent = zuZweit ? t('mem.zwei', { a: punkte[0], b: punkte[1], kind: dran ? 'B' : 'A' }) : t('mem.zuege', { n: zuege });
      zweiKnopf.textContent = zuZweit ? t('mem.allein') : t('mem.zuzweit');
    }
    function neu() {
      karten = memoryKarten(ctx.level, ctx.lp, rng);
      dran = 0; punkte = [0, 0]; zuege = 0; offen = []; gefunden = 0; sperre = false;
      feld.replaceChildren(...karten.map(k => {
        const b = h('button', { type: 'button', class: 'mem-karte', 'data-key': k.key, 'data-id': k.id, 'aria-label': t('mem.verdeckt') },
          h('span', { class: 'mem-rueck', 'aria-hidden': 'true', text: '?' }), vorn(k));
        b.addEventListener('click', () => tippe(b, k));
        return b;
      }));
      box.querySelectorAll('.mem-ende').forEach(x => x.remove());
      zeigeStatus();
    }
    function zu(b) { b.classList.remove('is-offen'); b.setAttribute('aria-label', t('mem.verdeckt')); }
    function tippe(b, k) {
      if (sperre || b.classList.contains('is-offen')) return;
      b.classList.add('is-offen'); b.setAttribute('aria-label', kLabel(k));
      if (mitStimme) ctx.speech.speak(kLabel(k));
      offen.push([b, k]);
      if (offen.length < 2) return;
      zuege++;
      const [[b1, k1], [b2, k2]] = offen; offen = [];
      if (k1.key === k2.key) {
        b1.classList.add('is-paar'); b2.classList.add('is-paar'); gefunden++; punkte[dran]++;
        zeigeStatus();
        if (gefunden === karten.length / 2) ende();
        return;
      }
      sperre = true;
      setTimeout(() => { zu(b1); zu(b2); sperre = false; if (zuZweit) dran = 1 - dran; zeigeStatus(); }, 1400);
      zeigeStatus();
    }
    function ende() {
      const n = karten.length / 2, sterne = zuege <= n * 1.5 ? 3 : zuege <= n * 2.5 ? 2 : 1;
      const s0 = LA.shell && LA.shell.session;
      if (s0 && s0.pdata) { s0.pdata.stars += sterne; LA.shell.save(); }
      status.textContent = zuZweit ? t('mem.ende.zwei', { a: punkte[0], b: punkte[1] }) : t('mem.ende', { n: zuege, sterne: '★'.repeat(sterne) });
      feld.after(h('div', { class: 'mem-ende' }, h('button', { type: 'button', class: 'btn btn-primary', text: t('btn.nochmalspielen'), onclick: () => neu() })));
    }
    box.classList.add('mem-box');
    stil(box, ctx);
    box.append(h('p', { class: 'free-hint', text: memoryText(ctx.level) }), h('div', { class: 'mem-kopf' }, status, zweiKnopf), feld);
    neu();
  }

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

  const FORMEN = { garagen, luecke, paare, kein, komposita, regel };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  if (modes.memory === undefined) modes.memory = { free: memory };

  LA.app = {
    modes,
    W1: { SYM, garagen: level => GARAGEN[level].slice(), memoryKarten, memoryText, pool, satz, REGELN, regelVon, ausnahmen, basis, stufePasst, reihenfolge }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
