/* DaZ: neu – Verben-Werkstatt W3 (DAZ-LERNAPPS.md B3 W3).
   Übungen: Was tut sie? (Verb hören → Bild), Tu es! (Pantomime zu zweit, frei), Ich, du, er (Person + Stamm + Endung), Verb im Satz (Lückensatz),
   Trennbare Verben und Können/wollen/müssen (Klammer-Schiene: Platz 2 und Ende), Was hast du gemacht? (haben/sein + Partizip-Endung), Verb-Forscher (Vokalwechsel sammeln).
   Daten und Prüfung in data.js (LA.w3). Aufgaben-Schlüssel w3|<Übung>|<Verb>|… */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W3 = LA.w3, G = LA.grammatik;
  const W = id => LA.data.woerter[id];
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const sprich = text => { if (stimme()) LA.speech.speak(text); };
  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const OHNE = ['koennen', 'wollen', 'muessen', 'sein', 'haben'];
  const ZEILEN = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie'];
  let cur = {};

  /* ---------- Wortvorrat ---------- */
  const mitBild = () => W3.verben().filter(id => W(id).bild);
  const einfach = id => !OHNE.includes(id) && !W(id).trennbar;
  const regel = (id, ps) => ps.every(p => { const z = W3.zerlege(W(id), p); return z && !z.vokal; });
  const vokalPersonen = id => [1, 2].filter(p => { const z = W3.zerlege(W(id), p); return z && z.vokal; });
  const POOL = {
    wastut: () => mitBild().filter(id => !OHNE.includes(id) && !W3.NUR_FORSCHER.includes(id)),
    ichdu2: () => mitBild().filter(id => einfach(id) && regel(id, [0, 1, 2])),
    ichdu3: () => mitBild().filter(id => einfach(id) && regel(id, [0, 1, 2, 3, 4, 5])),
    ichdu4: () => mitBild().filter(id => einfach(id) && vokalPersonen(id).length),
    luecke2: () => W3.LUECKE.filter(x => einfach(x.verb) && regel(x.verb, [0, 1, 2])),
    luecke3: () => W3.LUECKE.filter(x => einfach(x.verb) && !W3.hatVokalwechsel(W(x.verb))),
    luecke4: () => W3.LUECKE.filter(x => ['sein', 'haben'].includes(x.verb) || W3.hatVokalwechsel(W(x.verb))),
    perfekt: hv => W3.perfektVerben().filter(id => W(id).hilfsverb === hv),
    forscherJa: () => mitBild().filter(id => einfach(id) && W3.hatVokalwechsel(W(id))),
    forscherNein: () => mitBild().filter(id => einfach(id) && regel(id, [0, 1, 2, 3, 4, 5]))
  };
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechster(sig, liste, rng) {
    let s = stapel.get(rng);
    if (!s) { s = {}; stapel.set(rng, s); }
    if (!s[sig] || !s[sig].length) s[sig] = rng.shuffle(liste.slice());
    return s[sig].shift();
  }
  const personKarte = (p, rng) => (p === 2 ? rng.pick(W3.PERSONEN.filter(x => x.p === 2)) : W3.PERSONEN.find(x => x.p === p));

  /* ---------- Aufgaben ---------- */
  const tabelleHilfe = e => ({ stage: 1, text: t('h1.tabelle', { verb: e.wort }), action: 'h1' });
  const formHilfe = text => ({ stage: 2, text: t('h2.form', { form: text }), spoken: t('h2.form', { form: text }), action: 'h2' });
  function aufgabe(kind, level, o) {
    return Object.assign({ kind, answerType: 'component', level, meta: {}, wide: true }, o);      // breit: Eingabe unter dem Material (Tastatur, Bildkarten)
  }
  const MAKE = {
    wastut(level, lp, rng) {
      const pool = POOL.wastut(), id = naechster('wastut', pool, rng), e = W(id);
      const choices = rng.shuffle([id].concat(LA.woerter.ablenker(id, lp === 'F' ? 2 : 3, rng, { pool })));
      const form = e.praesens[2] + (W3.OBJEKT[id] ? ' ' + W3.OBJEKT[id] : '') + (e.trennbar ? ' ' + e.trennbar : ''), satz = t('say.wastut', { form });      // „Sie zieht die Jacke an.“
      return aufgabe('wastut', level, { key: 'w3|wastut|' + id, prompt: t('p.wastut'), say: satz, spoken: t('p.wastut') + ' ' + satz, solution: id,
        data: { id, choices, satz },
        hints: [{ stage: 1, text: t('h1.wastut', { satz }), spoken: satz, action: 'h1' }, { stage: 2, text: t('h2.wastut', { wort: e.wort }), spoken: t('h2.wastut', { wort: e.wort }), action: 'h2' }],
        praise: t('ok', { satz }) });
    },
    ichdu(level, lp, rng) {
      let id, p, data;
      if (level === 4 && rng.next() < 0.34) {                                  // sein / haben: ganze Formen wählen
        id = rng.pick(['sein', 'haben']); p = Math.floor(rng.next() * 6);
        const e = W(id), formen = rng.shuffle([...new Set(e.praesens.concat(e.wort))]);
        data = { formen };
      } else if (level === 4) {                                                // Vokalwechsel: Stamm wählen + Endung
        id = naechster('ichdu4', POOL.ichdu4(), rng); p = rng.pick(vokalPersonen(id));
        const z = W3.zerlege(W(id), p);
        data = { staemme: rng.shuffle([z.infStamm, z.stamm]) };
      } else {
        id = naechster('ichdu' + level, POOL['ichdu' + level](), rng); p = level === 2 ? Math.floor(rng.next() * 3) : Math.floor(rng.next() * 6);
        data = { stamm: W3.zerlege(W(id), p).stamm };
      }
      const e = W(id), karte = personKarte(p, rng), form = e.praesens[p], text = karte.text + ' ' + form;
      const solution = data.formen ? { form } : { stamm: W3.zerlege(e, p).stamm, endung: W3.ENDUNG[p] };
      return aufgabe('ichdu', level, { key: 'w3|ichdu|' + id + '|' + p, prompt: t(data.formen ? 'p.ichdu.form' : 'p.ichdu'), say: text, solution,
        data: Object.assign({ id, p, person: karte.id, ptext: karte.text }, data), hints: [tabelleHilfe(e), formHilfe(text)], praise: t('ok', { satz: gross1(text) + '.' }) });
    },
    luecke(level, lp, rng) {
      const x = naechster('luecke' + level, POOL['luecke' + level](), rng), e = W(x.verb);
      let auswahl = W3.SUBJ;
      if (level === 2) auswahl = W3.SUBJ.filter(s => s.p <= 2);
      else if (level === 4 && !OHNE.includes(x.verb) && rng.next() < 0.7) auswahl = W3.SUBJ.filter(s => s.p === 1 || s.p === 2);
      const s = rng.pick(auswahl), form = e.praesens[s.p], satz = gross1(s.text) + ' ' + form + ' ' + x.rest + '.';
      const data = { id: x.verb, p: s.p, subj: gross1(s.text), rest: x.rest, satz };
      if (lp === 'F') {
        const andere = rng.shuffle([...new Set(e.praesens)].filter(f => f !== form && f !== e.wort));
        data.choices = rng.shuffle([...new Set([form, e.wort, andere[0]])]);
      } else data.sub = 'tippen';
      return aufgabe('luecke', level, { key: 'w3|luecke|' + x.verb + '|' + s.text, prompt: t(lp === 'F' ? 'p.luecke' : 'p.luecke.tippen'), say: satz, solution: form, data,
        hints: [tabelleHilfe(e), { stage: 2, text: t('h2.satz', { satz }), spoken: t('h2.satz', { satz }), action: 'h2' }], praise: t('ok', { satz }) });
    },
    trennbar(level, lp, rng) { return klammer('trennbar', 5, rng); },
    modal(level, lp, rng) { return klammer('modal', 6, rng); },
    perfekt(level, lp, rng) {
      const hv = level === 8 && rng.next() < 0.6 ? 'sein' : 'haben';
      const id = naechster('perfekt' + hv, POOL.perfekt(hv), rng), e = W(id), s = rng.pick(W3.SUBJ), pt = W3.partizipTeile(e);
      const obj = W3.OBJEKT[id] ? W3.OBJEKT[id] + ' ' : '', satz = gross1(s.text) + ' ' + G.HILFS[e.hilfsverb][s.p] + ' ' + obj + e.partizip + '.';      // „Lea hat die Tür geöffnet.“
      return aufgabe('perfekt', level, { key: 'w3|perfekt|' + id + '|' + s.text, prompt: t('p.perfekt'), say: satz, solution: { hilfs: e.hilfsverb, endung: pt.endung },
        data: { id, p: s.p, subj: gross1(s.text), obj: W3.OBJEKT[id] || '', pt, formen: { haben: G.HILFS.haben[s.p], sein: G.HILFS.sein[s.p] } },
        hints: [{ stage: 1, text: t('h1.perfekt', { liste: POOL.perfekt('sein').map(x => W(x).wort).join(', ') }), action: 'h1' },      /* DaZ Final: alle Verben mit ist nennen (auch aufstehen) */ { stage: 2, text: t('h2.satz', { satz }), spoken: t('h2.satz', { satz }), action: 'h2' }], praise: t('ok', { satz }) });
    },
    forscher(level, lp, rng) {
      const ja = rng.shuffle(POOL.forscherJa().slice()).slice(0, 3), nein = rng.shuffle(POOL.forscherNein().slice()).slice(0, 3);
      const ids = rng.shuffle(ja.concat(nein)), liste = ja.map(id => W(id).wort + ' – er ' + W(id).praesens[2]).join(', ');
      return aufgabe('forscher', level, { key: 'w3|forscher|' + ja.slice().sort().join(','), prompt: t('p.forscher'), say: t('p.forscher'), solution: ja.slice().sort(),
        data: { ids, liste }, hints: [{ stage: 1, text: t('h1.forscher'), action: 'h1' }, { stage: 2, text: t('h2.forscher', { liste }), action: 'h2' }], praise: t('ok.forscher', { liste }) });
    }
  };
  function klammer(kind, stufe, rng) {
    const x = naechster(kind, W3.KLAMMER.filter(y => y.stufe === stufe), rng), satz = W3.text(x);
    return aufgabe(kind, stufe, { key: 'w3|' + kind + '|' + x.id, prompt: t('p.' + kind, { verb: W(x.verb).wort }), say: satz, solution: x.karten.map((_, i) => i),
      data: { satz: x.id, karten: x.karten, bild: x.bild, verb: x.verb, seed: Math.floor(rng.next() * 1e6) },
      hints: [{ stage: 1, text: t('h1.klammer'), action: 'h1' }, { stage: 2, text: t('h2.satz', { satz }), spoken: t('h2.satz', { satz }), action: 'h2' }], praise: t('ok', { satz }) });
  }

  /* ---------- Prüfung ---------- */
  const klammerSatz = task => W3.KLAMMER.find(x => x.id === task.data.satz);
  function check(task, a) {
    const e = W(task.data.id);
    switch (task.kind) {
      case 'wastut': return a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' };
      case 'ichdu': {
        const p = task.data.p;
        if (task.data.formen) return W3.pruefeForm(e, p, a && a.form);
        const stamm = (a && a.stamm) || task.data.stamm, endung = a && a.endung, z = W3.zerlege(e, p);
        if (stamm + endung === e.praesens[p]) return { ok: true };
        if (endung === W3.ENDUNG[p] && stamm !== z.stamm) return { ok: false, errorCode: 'KONJ_VOKAL' };
        if (endung === 'en' && stamm === z.infStamm && p !== 3 && p !== 5) return { ok: false, errorCode: 'KONJ_INF' };
        return { ok: false, errorCode: 'KONJ_PERSON' };
      }
      case 'luecke': return W3.pruefeForm(e, task.data.p, a);
      case 'trennbar': case 'modal': {
        const x = klammerSatz(task);
        if (!Array.isArray(a) || a.length !== x.karten.length) return { ok: false, errorCode: 'KLAMMER_FALSCH' };
        return W3.pruefeKlammer(x, a);
      }
      case 'perfekt': return W3.pruefePerfekt(e, a);
      case 'forscher': return Array.isArray(a) && a.slice().sort().join() === task.solution.join() ? { ok: true } : { ok: false, errorCode: 'KONJ_VOKAL' };
    }
    return { ok: false };
  }
  function brief(a, task) {
    if (task.kind === 'ichdu') return a && a.form ? a.form : ((a && a.stamm) || task.data.stamm) + (a && a.endung ? a.endung : '');
    if (task.kind === 'trennbar' || task.kind === 'modal') return Array.isArray(a) ? a.map(i => task.data.karten[i].text).join(' ') : String(a);
    if (task.kind === 'perfekt') return a ? (task.data.formen[a.hilfs] || '?') + ' ' + task.data.pt.vor + 'ge' + task.data.pt.stamm + (a.endung || '') : '';
    if (task.kind === 'forscher') return (a || []).map(id => W(id).wort).join(', ');
    if (task.kind === 'wastut') return W(a) ? W(a).wort : String(a);
    return String(a);
  }

  /* ---------- Bilder ---------- */
  const bildEl = id => h('div', { class: 'w3-bild' }, LA.symbol(W(id).bild, W(id).wort) || h('span', { text: W(id).wort }));
  /** Personen-Kärtchen: Strichmännchen (eigene SVG). ich/wir mit Stern (das bin ich), du/ihr mit Zeigepfeil. */
  function figur(x, y, s, art) {
    const k = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
    const l = (a, b, c, d) => '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '"/>';
    const kopf = y - 34 * s, hals = y - 26 * s, huefte = y - 10 * s;
    let svg = k(x, kopf, 8 * s) + l(x, hals, x, huefte) + l(x - 10 * s, y - 20 * s, x + 10 * s, y - 20 * s) + l(x, huefte, x - 8 * s, y) + l(x, huefte, x + 8 * s, y);
    if (art === 'sie1') svg += '<path d="M' + (x - 9 * s) + ' ' + (kopf - 2 * s) + ' q0 14 -4 16 M' + (x + 9 * s) + ' ' + (kopf - 2 * s) + ' q0 14 4 16"/><path d="M' + x + ' ' + (y - 18 * s) + ' l-9 ' + (12 * s) + ' h18 z" fill="#f6c0d0"/>';
    if (art === 'er') svg += '<path d="M' + (x - 8 * s) + ' ' + (kopf - 4 * s) + ' l4 -5 l4 4 l4 -5 l4 5"/>';
    return svg;
  }
  function personBild(id) {
    const stern = (x, y) => '<path d="M' + x + ' ' + (y - 7) + ' l2 5 h5 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 h5 z" fill="#f2c94c" stroke="#b8860b"/>';
    const pfeil = (x, y) => '<path d="M' + (x - 22) + ' ' + y + ' h16 m-6 -6 l6 6 l-6 6" stroke="#2f80ed"/>';
    let inhalt = '';
    switch (id) {
      case 'ich': inhalt = figur(50, 70, 1) + stern(50, 14); break;
      case 'du': inhalt = figur(58, 70, 1) + pfeil(36, 44); break;
      case 'er': inhalt = figur(50, 70, 1, 'er'); break;
      case 'sie1': inhalt = figur(50, 70, 1, 'sie1'); break;
      case 'es': inhalt = figur(50, 70, 0.7); break;
      case 'wir': inhalt = figur(34, 70, 1) + figur(66, 70, 1) + stern(34, 14); break;
      case 'ihr': inhalt = figur(46, 70, 0.9) + figur(74, 70, 0.9) + pfeil(28, 44); break;
      case 'sie': inhalt = figur(22, 70, 0.8, 'er') + figur(50, 70, 0.8, 'sie1') + figur(78, 70, 0.8); break;
    }
    return '<svg viewBox="0 0 100 76" aria-hidden="true" fill="none" stroke="#2b2f33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + inhalt + '</svg>';
  }
  const personEl = (id, text) => h('div', { class: 'w3-person', 'data-person': id }, h('span', { class: 'w3-person-bild', html: personBild(id) }), h('span', { class: 'w3-person-text', text }));

  /* ---------- Darstellung ---------- */
  function render(stage, task) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; }      // tippen: Querformat zweispaltig (app.css)
    const d = task.data, kopf = [];
    switch (task.kind) {
      case 'wastut':
        if (stimme()) kopf.push(h('button', { type: 'button', class: 'btn w3-hoeren', 'aria-label': t('hoeren.nochmal'), html: LA.icon('speaker'), onclick: () => sprich(task.say) }));
        else kopf.push(h('p', { class: 'w3-satz', text: task.say }));
        break;
      case 'ichdu': kopf.push(personEl(d.person, d.ptext), h('div', { class: 'w3-verb' }, bildEl(d.id), h('span', { class: 'w3-inf', text: W(d.id).wort }))); break;
      case 'luecke': kopf.push(bildEl(d.id), h('p', { class: 'w3-satz' }, d.subj + ' ', cur.luecke = h('span', { class: 'w3-luecke', text: ' ' }), ' ' + d.rest + '.')); break;
      case 'trennbar': case 'modal': kopf.push(h('div', { class: 'w3-verb' }, bildEl(d.bild), h('span', { class: 'w3-inf', text: W(d.verb).wort }))); break;
      case 'perfekt': kopf.push(bildEl(d.id), h('p', { class: 'w3-satz' }, d.subj + ' ', cur.hv = h('span', { class: 'w3-luecke', text: ' ' }), ' ' + (d.obj ? d.obj + ' ' : '') + d.pt.vor + 'ge' + d.pt.stamm, cur.pe = h('span', { class: 'w3-luecke klein', text: ' ' }), '.')); break;
      case 'forscher': kopf.push(h('span', { class: 'w3-lupe', html: LA.icon('eye') })); break;
    }
    stage.append(h('div', { class: 'w3-kopf' }, kopf));
  }
  /** Knopfgruppe: ein Knopf je Wert; gewählt markiert; gibt { el, reset, zeige(wert), lock }. */
  function gruppe(werte, label, onWahl, cls) {
    const knoepfe = werte.map(w => h('button', { type: 'button', class: 'btn w3-knopf ' + (cls || ''), 'data-w': w, text: label(w),
      onclick: e => { knoepfe.forEach(b => b.classList.toggle('is-gewaehlt', b === e.currentTarget)); onWahl(w); } }));
    return { el: h('div', { class: 'w3-gruppe' }, knoepfe), knoepfe,
      reset: () => knoepfe.forEach(b => b.classList.remove('is-gewaehlt')),
      zeige: w => knoepfe.forEach(b => b.classList.toggle('is-gewaehlt', b.dataset.w === String(w))),
      lock: () => knoepfe.forEach(b => { b.disabled = true; }) };
  }
  function input(entry, task, submit) {
    const d = task.data;
    switch (task.kind) {
      case 'wastut': {
        const grid = h('div', { class: 'w3-bilder n' + d.choices.length });
        cur.picks = d.choices.map(id => h('button', { type: 'button', class: 'pick w3-pick', 'data-id': id, 'aria-label': W(id).wort, onclick: () => submit(id) }, LA.symbol(W(id).bild, '') || W(id).wort));
        grid.append(...cur.picks); entry.append(grid);
        return { solution: tk => cur.picks.forEach(b => { b.hidden = false; b.classList.toggle('is-solution', b.dataset.id === tk.solution); }), lock: () => cur.picks.forEach(b => { b.disabled = true; }) };
      }
      case 'ichdu': {
        const vorschau = h('span', { class: 'w3-vorschau' });
        const wahl = { stamm: d.stamm || null, endung: null, form: null };
        const zeigen = () => { vorschau.textContent = d.ptext + ' ' + (wahl.form || ((wahl.stamm || '…') + '-' + (wahl.endung || '…'))); };
        const fertig = () => { zeigen(); if (d.formen ? wahl.form : wahl.stamm && wahl.endung) submit(d.formen ? { form: wahl.form } : { stamm: wahl.stamm, endung: wahl.endung }); };
        const gr = [];
        if (d.formen) gr.push(cur.gf = gruppe(d.formen, x => x, x => { wahl.form = x; fertig(); }, 'w3-form'));
        else {
          if (d.staemme) gr.push(cur.gs = gruppe(d.staemme, x => x + '-', x => { wahl.stamm = x; fertig(); }, 'w3-stamm'));
          else gr.push({ el: h('div', { class: 'w3-gruppe' }, h('span', { class: 'w3-stamm-fest', text: d.stamm + '-' })), reset() {}, lock() {} });
          gr.push(cur.ge = gruppe(W3.ENDUNG.filter((x, i) => W3.ENDUNG.indexOf(x) === i), x => '-' + x, x => { wahl.endung = x; fertig(); }, 'w3-endung'));
        }
        entry.append(h('div', { class: 'w3-bau' }, vorschau, ...gr.map(x => x.el)));
        zeigen();
        return {
          retry: () => { wahl.endung = null; wahl.form = null; if (d.staemme) wahl.stamm = null; gr.forEach(x => x.reset()); zeigen(); },
          solution: tk => { Object.assign(wahl, tk.solution); if (cur.gf) cur.gf.zeige(tk.solution.form); if (cur.gs) cur.gs.zeige(tk.solution.stamm); if (cur.ge) cur.ge.zeige(tk.solution.endung); vorschau.textContent = tk.say; },
          lock: () => gr.forEach(x => x.lock())
        };
      }
      case 'luecke': {
        const fuellen = x => { if (cur.luecke) cur.luecke.textContent = x || ' '; };
        if (d.choices) {
          const gc = gruppe(d.choices, x => x, x => { fuellen(x); submit(x); }, 'w3-form');
          entry.append(gc.el);
          return { retry: () => { gc.reset(); fuellen(''); }, solution: tk => { gc.zeige(tk.solution); fuellen(tk.solution); }, lock: () => gc.lock() };
        }
        const box = h('div', { class: 'w3-tasten' });
        cur.kb = new LA.Keyboard(box, { layout: 'abc', maxLen: task.solution.length + 6, onOk: tx => { if (tx) { fuellen(tx); submit(tx); } } });
        entry.append(box);
        return {
          mark: k => { cur.kb.mark(k); },
          retry: () => fuellen(''),
          solution: tk => { cur.kb.clear(); cur.kb.type(tk.solution, true); cur.kb.mark(''); fuellen(tk.solution); },
          lock: () => cur.kb.lock()
        };
      }
      case 'trennbar': case 'modal': {
        cur.ss = new LA.SentenceStrip(entry, { karten: d.karten.map(x => ({ text: x.text, rolle: x.rolle })), satzzeichen: '.', platz2: true, ende: true, seed: d.seed, onChange: o => { if (o) submit(o); } });
        return { retry: () => cur.ss.setValue([]), solution: tk => cur.ss.setValue(tk.solution), lock: () => cur.ss.lock() };
      }
      case 'perfekt': {
        const wahl = { hilfs: null, endung: null };
        const fertig = () => {
          if (cur.hv) cur.hv.textContent = wahl.hilfs ? d.formen[wahl.hilfs] : ' ';
          if (cur.pe) cur.pe.textContent = wahl.endung || ' ';
          if (wahl.hilfs && wahl.endung) submit({ hilfs: wahl.hilfs, endung: wahl.endung });
        };
        const gh = gruppe(['haben', 'sein'], x => d.formen[x], x => { wahl.hilfs = x; fertig(); }, 'w3-hilfs');
        const ge = gruppe(['t', 'en'], x => '-' + x, x => { wahl.endung = x; fertig(); }, 'w3-endung');
        entry.append(h('div', { class: 'w3-bau' }, h('span', { class: 'w3-label', text: t('perfekt.hilfs') }), gh.el, h('span', { class: 'w3-label', text: t('perfekt.endung') }), ge.el));
        return {
          retry: () => { wahl.hilfs = null; wahl.endung = null; gh.reset(); ge.reset(); fertig(); },
          solution: tk => { gh.zeige(tk.solution.hilfs); ge.zeige(tk.solution.endung); if (cur.hv) cur.hv.textContent = d.formen[tk.solution.hilfs]; if (cur.pe) cur.pe.textContent = tk.solution.endung; },
          lock: () => { gh.lock(); ge.lock(); }
        };
      }
      case 'forscher': {
        const gewaehlt = new Set();
        cur.karten = d.ids.map(id => h('button', { type: 'button', class: 'pick w3-fkarte', 'data-id': id, 'aria-pressed': 'false',
          onclick: e => { const b = e.currentTarget; if (gewaehlt.has(id)) gewaehlt.delete(id); else gewaehlt.add(id); b.classList.toggle('is-gewaehlt', gewaehlt.has(id)); b.setAttribute('aria-pressed', String(gewaehlt.has(id))); } },
          LA.symbol(W(id).bild, '') || '', h('span', { text: W(id).wort })));
        const fertigBtn = h('button', { type: 'button', class: 'btn btn-primary w3-fertig', text: t('forscher.fertig'), onclick: () => submit([...gewaehlt]) });
        entry.append(h('div', { class: 'w3-forscher' }, h('div', { class: 'w3-fkarten' }, cur.karten), fertigBtn));
        return {
          retry: () => { gewaehlt.clear(); cur.karten.forEach(b => { b.classList.remove('is-gewaehlt'); b.setAttribute('aria-pressed', 'false'); }); },
          solution: tk => cur.karten.forEach(b => { const ja = tk.solution.includes(b.dataset.id); b.classList.toggle('is-gewaehlt', ja); b.classList.toggle('is-solution', ja); }),
          lock: () => { cur.karten.forEach(b => { b.disabled = true; }); fertigBtn.disabled = true; }
        };
      }
    }
    return {};
  }
  function applyHint(hint, task, ctx) {
    if (hint.action === 'h2') { sprich(task.say); return; }
    if (hint.action !== 'h1') return;
    const stage = (ctx && ctx.stage) || document.querySelector('.stage');
    if (task.kind === 'ichdu' || task.kind === 'luecke') {                 // Konjugationstabelle, gesuchte Zeile markiert und verdeckt
      const e = W(task.data.id), alt = stage && stage.querySelector('.w3-tabelle'); if (alt) alt.remove();
      const zelle = p => [h('td', { class: p === task.data.p ? 'is-mark' : '', text: ZEILEN[p] }), h('td', { class: p === task.data.p ? 'is-mark' : '', text: p === task.data.p ? '___' : e.praesens[p] })];
      const tab = h('table', { class: 'w3-tabelle' }, h('tbody', {}, [0, 1, 2].map(p => h('tr', {}, ...zelle(p), ...zelle(p + 3)))));      // zwei Spalten: Einzahl | Mehrzahl
      if (stage) (stage.querySelector('.w3-kopf') || stage).append(tab);
      const bild = task.kind === 'luecke' && stage && stage.querySelector('.w3-kopf > .w3-bild'); if (bild) bild.hidden = true;      // Lückensatz: Tabelle statt Bild (Platz im Hochformat)
      return;
    }
    if (task.kind === 'wastut') {                                          // nochmal hören; Auswahl auf zwei Bilder
      sprich(task.say);
      if (cur.picks) { const keep = cur.picks.find(b => b.dataset.id !== task.solution); cur.picks.forEach(b => { if (b.dataset.id !== task.solution && b !== keep) b.hidden = true; }); }
      return;
    }
    if ((task.kind === 'trennbar' || task.kind === 'modal') && cur.ss) {
      cur.ss.setValue([]);
      cur.ss.highlightPlatz(task.data.karten.length);
      cur.ss.wackeln(task.data.karten.findIndex(k => k.rolle === 'verb2'));
    }
  }

  /* ---------- Tu es! (Pantomime zu zweit, frei) ---------- */
  function pantomime(box) {
    const rng = LA.rng.mulberry32(Date.now() % 100000), pool = POOL.wastut();
    const ruf = h('p', { class: 'w3-ruf', role: 'status' }), platz = h('div', { class: 'w3-pan-platz' }), knopf = h('div', { class: 'w3-pan-knopf' });
    let id;
    /** DaZ Final: Anweisungen und Rückmeldung werden immer vorgelesen (Pantomime ist für Nichtleser) */
    const sag = text => { ruf.textContent = text; if (LA.speech && LA.speech.speak) LA.speech.speak(text); };
    const knopfMit = (icon, cls, text, onclick) => { const b = h('button', { type: 'button', class: 'btn ' + cls, onclick }); b.innerHTML = LA.icon(icon); b.append(h('span', { text })); return b; };
    function kindA() {
      sag(t('pan.a'));
      platz.replaceChildren(h('div', { class: 'w3-pan-bild' }, LA.symbol(W(id).bild, W(id).wort) || W(id).wort));
      knopf.replaceChildren(knopfMit('check', 'btn-primary w3-pan-fertig', t('pan.gespielt'), kindB));
    }
    function kindB() {
      sag(t('pan.b'));
      const wahl = rng.shuffle([id].concat(LA.woerter.ablenker(id, 3, rng, { pool })));
      knopf.replaceChildren();
      platz.replaceChildren(h('div', { class: 'w3-bilder n4' }, wahl.map(x => h('button', { type: 'button', class: 'pick w3-pick', 'data-id': x, 'aria-label': W(x).wort,
        onclick: () => {
          if (x !== id) { sag(t('pan.falsch')); knopf.replaceChildren(knopfMit('again', '', t('pan.nochmal'), kindA)); return; }
          sag(t('pan.richtig', { wort: W(id).wort }));
          const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
          knopf.replaceChildren(knopfMit('play', 'btn-primary', t('pan.neu'), neu));
        } }, LA.symbol(W(x).bild, '') || W(x).wort))));
    }
    function neu() { id = rng.pick(pool); kindA(); }
    box.classList.add('w3-pan');
    box.append(h('p', { class: 'free-hint', text: t('pan.hinweis') }), ruf, platz, knopf);
    neu();
  }

  /* ---------- Rahmen ---------- */
  function modus(m) {
    const gen = (level, lp, rng) => MAKE[m](level, lp, rng);
    return {
      make: gen, check, render, input, applyHint, brief, praise: task => task.praise,
      generate: gen,
      variant: (task, rng, lp) => gen(LA.shell && LA.shell.round ? LA.shell.round.level : task.level, lp, rng),
      example: (level, lp, rng) => gen(level, lp, rng),
      label: task => task.say,
      resultText: sum => t('res.' + sum.stars)
    };
  }
  const modes = {};
  for (const m of Object.keys(MAKE)) modes[m] = modus(m);
  modes.pantomime = { free: pantomime };

  LA.app = { modes, POOL, personBild };
})(typeof globalThis !== 'undefined' ? globalThis : this);
