/* DaZ: neu – Satzbau-Werkstatt W5 (DAZ-LERNAPPS.md B3 W5): Satzstreifen nach den Grießhaber-Stufen.
   Übungen: Satz hören und legen, Satz bauen zum Bild, Fragen bauen (Satzzeichen wählen; N1 W-Frage als Chunk), Satzklammer, Umstell-Probe
   (Anfangskarte steht fest davor), Weil-Sätze (Hauptsatz steht fest davor), Satz-Detektiv (falschen Satz finden und reparieren), Satz-Erfinder (frei, zu zweit).
   Satzvorrat und Prüfung in data.js (LA.w5). Aufgaben-Schlüssel w5|<Satz>|<Übung> – daraus die Satzbau-Stufe im Lehrkraftbereich. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W5 = LA.w5;
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const sprich = text => { if (stimme()) LA.speech.speak(text); };
  const gross1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const idx = k => k.map((_, i) => i);
  let cur = {};

  /* ---------- Satzauswahl ---------- */
  const PASST = {
    hoeren: () => true,
    bild: x => x.typ === 'aussage',
    umstellen: x => x.start != null,
    fragen: x => x.typ === 'jn' || x.typ === 'w',
    klammer: x => x.karten.some(k => k.rolle === 'verb2'),
    weil: x => x.typ === 'ns',
    detektiv: x => W5.fehlstellungen(x).length > 0
  };
  /** Sätze einer Übung und Stufe; Stufe 7 = gemischt aus den Stufen 2–6. */
  const pool = (m, level) => W5.SAETZE.filter(x => PASST[m](x) && (level === 7 ? x.stufe >= 2 && x.stufe <= 6 : x.stufe === level));
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechster(m, level, rng) {
    const sig = m + '|' + level;
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: rng.shuffle(pool(m, level).slice()) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Aufgaben ---------- */
  const h1Text = (x, m) => t(m === 'klammer' || (x.typ === 'aussage' && x.karten.some(k => k.rolle === 'verb2')) ? 'h1.klammer' : 'h1.' + x.typ);
  function aufgabe(m, x, extra) {
    const satz = W5.text(x);
    return Object.assign({
      key: 'w5|' + x.id + '|' + m, kind: m, answerType: 'component', wide: true, level: x.stufe,
      prompt: t('p.' + m), say: satz, solution: idx(x.karten),
      data: { satz: x.id, stufe: x.stufe, typ: x.typ, karten: x.karten, ende: x.ende, vor: x.vor || null, bild: x.bild, seed: 0 },
      meta: {}, hints: [{ stage: 1, text: h1Text(x, m), action: 'h1' }, { stage: 2, text: t('h2', { satz }), spoken: t('h2', { satz }), action: 'h2' }],
      praise: t('ok', { satz })
    }, extra || {});
  }
  const mitSeed = (task, rng) => { task.data.seed = Math.floor(rng.next() * 1e6); return task; };
  const MAKE = {
    hoeren(x, lp, rng) { const tk = aufgabe('hoeren', x); tk.spoken = t('p.hoeren') + ' ' + tk.say; return mitSeed(tk, rng); },
    bild(x, lp, rng) { return mitSeed(aufgabe('bild', x), rng); },
    klammer(x, lp, rng) { return mitSeed(aufgabe('klammer', x), rng); },
    weil(x, lp, rng) { return mitSeed(aufgabe('weil', x, { prompt: t('p.weil', { konj: x.karten[0].text }) }), rng); },
    fragen(x, lp, rng) {
      const y = lp === 'F' ? W5.chunk(x) : x;                       // N1: „Wo wohnt“ als eine Karte
      const tk = aufgabe('fragen', x);
      tk.data.karten = y.karten; tk.data.chunk = !!y.chunk;
      tk.solution = { order: idx(y.karten), zeichen: x.ende };
      return mitSeed(tk, rng);
    },
    umstellen(x, lp, rng) {
      const anfang = gross1(x.karten[x.start].text), rest = idx(x.karten).filter(i => i !== x.start);
      const ziel = [x.start, 1, 0].concat(rest.filter(i => i > 1)), umgestellt = W5.text(x, ziel);
      const tk = aufgabe('umstellen', x, { prompt: t('p.umstellen', { anfang }), say: umgestellt, praise: t('ok', { satz: umgestellt }) });
      tk.data.anfang = anfang; tk.data.vorlage = W5.text(x); tk.data.rest = rest;
      tk.data.karten = rest.map(i => x.karten[i]);
      tk.solution = ziel.slice(1).map(i => rest.indexOf(i));
      tk.hints = [{ stage: 1, text: t('h1.umstellen', { anfang }), action: 'h1' }, { stage: 2, text: t('h2', { satz: umgestellt }), spoken: t('h2', { satz: umgestellt }), action: 'h2' }];
      return mitSeed(tk, rng);
    },
    detektiv(x, lp, rng) {
      const f = rng.pick(W5.fehlstellungen(x));
      const andere = rng.shuffle(W5.SAETZE.filter(y => y.id !== x.id && y.stufe >= 2 && y.stufe <= 6)).slice(0, 2);
      const saetze = rng.shuffle([{ text: W5.text(x, f.order), ok: false }].concat(andere.map(y => ({ text: W5.text(y), ok: true }))));
      const pick = saetze.findIndex(s => !s.ok);
      const tk = aufgabe('detektiv', x, { solution: { pick, order: idx(x.karten) } });
      Object.assign(tk.data, { saetze, code: f.code, falschOrder: f.order });
      tk.hints[0] = { stage: 1, text: t('h1.detektiv'), action: 'h1' };
      return mitSeed(tk, rng);
    }
  };

  /* ---------- Prüfung ---------- */
  const voll = (order, n) => Array.isArray(order) && order.length === n && new Set(order).size === n;
  const satzVon = task => W5.SAETZE.find(x => x.id === task.data.satz);
  function check(task, a) {
    const x = satzVon(task), m = task.kind;
    if (m === 'detektiv') {
      if (!a || a.pick !== task.solution.pick) return { ok: false, errorCode: task.data.code };     // falschen Satz nicht erkannt: Fehlertyp dieses Satzes
      if (a.order == null) return { ok: false, errorCode: task.data.code };
      return voll(a.order, x.karten.length) ? W5.pruefe(x, a.order) : { ok: false, errorCode: task.data.code };
    }
    if (m === 'fragen') {
      const y = task.data.chunk ? W5.chunk(x) : x;
      if (!a || !voll(a.order, y.karten.length)) return { ok: false, errorCode: 'FRAGE_STELLUNG' };
      return W5.pruefe(y, a.order, a.zeichen);
    }
    if (m === 'umstellen') {
      if (!voll(a, task.data.rest.length)) return { ok: false, errorCode: 'INVERSION_FEHLT' };
      return W5.pruefe(x, [x.start].concat(a.map(i => task.data.rest[i])));
    }
    if (!voll(a, x.karten.length)) return { ok: false, errorCode: x.typ === 'ns' ? 'NS_VERB' : x.typ === 'aussage' ? 'V2_FEHLT' : 'FRAGE_STELLUNG' };
    return W5.pruefe(x, a);
  }
  function brief(a, task) {
    const k = task.data.karten;
    if (Array.isArray(a)) return a.map(i => k[i] ? k[i].text : '?').join(' ');
    if (a && a.order) return a.order.map(i => k[i] ? k[i].text : '?').join(' ') + (a.zeichen || '');
    if (a && a.pick != null) return task.data.saetze[a.pick].text;
    return String(a);
  }

  /* ---------- Darstellung ---------- */
  const bildEl = id => h('div', { class: 'w5-bild' }, LA.symbol(LA.woerter.get(id).bild, ''));
  function render(stage, task, ctx) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind;
    const m = task.kind, kopf = [];
    if (m === 'hoeren' && !stimme()) kopf.push(bildEl(task.data.bild));          // ohne Gerätestimme (nur Leser): Bild statt stummem Hörknopf
    else if (m === 'hoeren') kopf.push(h('button', { type: 'button', class: 'btn w5-hoeren', 'aria-label': t('hoeren.nochmal'), html: LA.icon('speaker'), onclick: () => sprich(task.say) }));
    else if (m === 'detektiv') kopf.push(h('span', { class: 'w5-lupe', html: LA.icon('eye') }));
    else kopf.push(bildEl(task.data.bild));
    if (m === 'umstellen') kopf.push(h('div', { class: 'w5-vorlage' }, h('p', { class: 'w5-alt', text: task.data.vorlage })));
    if (task.data.vor) kopf.push(h('p', { class: 'w5-vor', text: task.data.vor + ' …' }));
    stage.append(h('div', { class: 'w5-kopf' }, kopf));
  }
  /** Satzstreifen; vorn = fester Text vor den Plätzen (Umstell-Probe: „Heute“). */
  function streifen(host, task, opt) {
    const k = opt.karten || task.data.karten, typ = task.data.typ;
    const ohneZeichen = opt.zeichenWahl;
    const ss = new LA.SentenceStrip(host, { karten: k.map(x => ({ text: x.text, rolle: x.rolle })), satzzeichen: ohneZeichen ? '' : task.data.ende,
      platz2: !opt.vorn && (typ === 'aussage' || (typ === 'w' && !task.data.chunk)), ende: k.some(x => x.rolle === 'verb2') || typ === 'ns', seed: task.data.seed, onChange: opt.onChange });
    ss.el.addEventListener('click', e => {                                    // Nichtleser: Karte antippen liest sie vor (am Streifen, nicht am Eingabebereich: der bleibt über die Runde)
      const el = e.target.closest && e.target.closest('.ss-karte');
      if (el && (nichtleser() || task.kind === 'hoeren')) sprich(el.textContent);
    }, true);                                                                   // Capture: die Karten stoppen den Klick (DropZones)
    if (opt.vorn) host.querySelector('.ss-reihe').prepend(h('span', { class: 'w5-fest', text: opt.vorn }));      // Umstell-Probe: Anfangskarte steht fest vor den Plätzen
    return ss;
  }
  function input(entry, task, submit) {
    const m = task.kind;
    if (m === 'detektiv') return detektivInput(entry, task, submit);
    if (m === 'fragen') {
      let order = null, zeichen = null;
      const knoepfe = ['.', '?', '!'].map(z => h('button', { type: 'button', class: 'btn w5-zeichen', 'data-z': z, 'aria-label': t('zeichen.wahl') + ' ' + z, text: z,
        onclick: e => { zeichen = z; knoepfe.forEach(b => b.classList.toggle('is-gewaehlt', b === e.currentTarget)); weiter(); } }));
      const weiter = () => { if (order && zeichen) submit({ order, zeichen }); };
      cur.ss = streifen(entry, task, { zeichenWahl: true, onChange: o => { order = o; weiter(); } });
      entry.querySelector('.ss-reihe').append(h('div', { class: 'w5-zeichenreihe', role: 'group', 'aria-label': t('zeichen.wahl') }, knoepfe));
      cur.zeichen = knoepfe;
      return {
        retry: () => { cur.ss.setValue([]); order = null; zeichen = null; knoepfe.forEach(b => b.classList.remove('is-gewaehlt')); },
        solution: tk => { cur.ss.setValue(tk.solution.order); knoepfe.forEach(b => b.classList.toggle('is-gewaehlt', b.dataset.z === tk.solution.zeichen)); },
        lock: () => { cur.ss.lock(); knoepfe.forEach(b => { b.disabled = true; }); }
      };
    }
    cur.ss = streifen(entry, task, { vorn: m === 'umstellen' ? task.data.anfang : null, onChange: o => { if (o) submit(o); } });
    return { retry: () => cur.ss.setValue([]), solution: tk => cur.ss.setValue(tk.solution), lock: () => cur.ss.lock() };
  }
  function detektivInput(entry, task, submit) {
    const liste = h('div', { class: 'w5-detektiv' });
    const zeige = () => {
      cur.phase = 1;
      liste.replaceChildren(...task.data.saetze.map((s, i) => h('button', { type: 'button', class: 'btn w5-satzwahl', 'data-i': String(i), text: s.text,
        onclick: () => { if (i !== task.solution.pick) return submit({ pick: i }); reparieren(); } })));
    };
    const reparieren = () => {
      cur.phase = 2;
      if (LA.shell && LA.shell.promptEl) LA.shell.promptEl.textContent = t('p.detektiv.reparieren');
      liste.replaceChildren();
      cur.ss = streifen(liste, task, { onChange: o => { if (o) submit({ pick: task.solution.pick, order: o }); } });
      cur.ss.setValue(task.data.falschOrder);
    };
    entry.append(liste);
    zeige();
    return {
      retry: () => { if (cur.phase === 2) cur.ss.setValue(task.data.falschOrder); else zeige(); },
      solution: tk => { if (cur.phase !== 2) reparieren(); cur.ss.setValue(tk.solution.order); },
      lock: () => { if (cur.ss) cur.ss.lock(); liste.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
    };
  }
  function applyHint(hint, task) {
    if (hint.action === 'h2') { sprich(task.say); return; }
    if (hint.action !== 'h1') return;
    if (task.kind === 'detektiv') {
      if (cur.phase !== 2) { const b = document.querySelector('.w5-satzwahl[data-i="' + task.solution.pick + '"]'); if (b) b.classList.add('is-hl'); return; }
    }
    if (!cur.ss) return;
    cur.ss.setValue(task.kind === 'detektiv' ? task.data.falschOrder : []);      // Detektiv: der falsche Satz bleibt zum Reparieren liegen
    const k = task.data.karten, typ = task.data.typ;
    cur.ss.highlightPlatz(task.kind === 'umstellen' || typ === 'jn' ? 1 : typ === 'ns' ? k.length : task.data.chunk ? 1 : 2);
    cur.ss.wackeln(k.findIndex(x => x.rolle === 'verb'));
  }

  /* ---------- Satz-Erfinder (frei, zu zweit) ---------- */
  function erfinder(box, ctx) {
    const rng = LA.rng.mulberry32(Date.now() % 100000);
    const vorrat = W5.SAETZE.filter(x => x.typ === 'aussage' && x.karten.length >= 4);
    const rufe = h('p', { class: 'w5-ruf', role: 'status' }), platz = h('div', { class: 'w5-erf-platz' }), knopf = h('div', { class: 'w5-erf-knopf' });
    let x, ersteOrder;
    function runde(kind) {
      rufe.textContent = t(kind === 'A' ? 'erf.a' : 'erf.b');
      platz.replaceChildren(); knopf.replaceChildren();
      const task = { kind: 'erfinder', data: { karten: x.karten, typ: x.typ, ende: x.ende, seed: Math.floor(rng.next() * 1e6) } };
      const ss = streifen(platz, task, { onChange: o => {
        if (!o) return;
        const r = W5.pruefe(x, o);
        if (!r.ok) { rufe.textContent = t('erf.falsch', { hilfe: t(h1Text(x)) }); return; }
        if (kind === 'B' && o.join() === ersteOrder.join()) { rufe.textContent = t('erf.gleich'); return; }
        ss.lock();
        if (kind === 'A') { ersteOrder = o; rufe.textContent = t('erf.ok.a'); knopf.append(h('button', { type: 'button', class: 'btn btn-primary', text: t('erf.b').split(':')[0], onclick: () => runde('B') })); }
        else {
          rufe.textContent = t('erf.ok.b');
          const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
          knopf.append(h('button', { type: 'button', class: 'btn btn-primary', text: t('erf.neu'), onclick: neu }));
        }
      } });
    }
    function neu() { x = rng.pick(vorrat); ersteOrder = null; runde('A'); }
    box.classList.add('w5-erf');
    box.append(h('p', { class: 'free-hint', text: t('erf.hinweis') }), rufe, platz, knopf);
    neu();
  }

  /* ---------- Lehrkraft: Satzbau-Stufe (D3.12) ---------- */
  const GRIESHABER = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4 };
  /** Je Stufe 1–6 die letzten 20 Aufgaben (Stufe des Satzes, auch aus „gemischt“); sicher = ≥ 10 Aufgaben und ≥ 80 % ohne Hilfe. */
  function satzbauStufe(pd) {
    const je = {};
    for (const e of (pd && pd.log) || []) {
      const m = /^w5\|([^|]+)\|/.exec(e.task || ''), x = m && W5.SAETZE.find(y => y.id === m[1]);
      if (x) (je[x.stufe] = je[x.stufe] || []).push(e);
    }
    const zeilen = [];
    let stufe = null;
    for (let s = 1; s <= 6; s++) {
      const l = (je[s] || []).slice(-LA.log.RECENT);
      if (!l.length) continue;
      const p = Math.round(100 * l.filter(LA.log.noHelp).length / l.length);
      zeilen.push({ stufe: s, n: l.length, p });
      if (l.length >= LA.log.MIN_N && p >= 80) stufe = s;
    }
    return { stufe, grieshaber: stufe ? GRIESHABER[stufe] : null, zeilen };
  }
  function stufeTexte(pd) {
    const r = satzbauStufe(pd), lv = LA.data.manifest.levels;
    const kopf = r.stufe ? t('lk.stufe', { stufe: r.stufe, name: lv.find(l => l.id === r.stufe).title, g: r.grieshaber }) : t('lk.keine');
    return [kopf].concat(r.zeilen.map(z => t('lk.zeile', z)), [t('lk.hinweis')]);
  }
  function teacherView(sec, pd) {
    const tx = stufeTexte(pd);
    sec.append(h('h3', { text: t('lk.titel') }), h('p', { class: 'w5-lk-stufe', text: tx[0] }),
      tx.length > 2 ? h('ul', {}, tx.slice(1, -1).map(z => h('li', { text: z }))) : null, h('p', { class: 't-mute', text: tx[tx.length - 1] }));
  }

  /* ---------- Rahmen ---------- */
  function modus(m) {
    const gen = (level, lp, rng) => MAKE[m](naechster(m, level, rng), lp, rng);
    return {
      make: (x, lp, rng) => MAKE[m](x, lp, rng), check, render, input, applyHint, brief, praise: task => task.praise,
      generate: gen,
      variant: (task, rng, lp) => gen(LA.shell && LA.shell.round ? LA.shell.round.level : task.level, lp, rng),
      example: (level, lp, rng) => MAKE[m](pool(m, level)[0], lp, rng),
      label: task => W5.text(satzVon(task)),
      resultText: sum => t('res.' + sum.stars)
    };
  }
  const modes = {};
  for (const m of Object.keys(MAKE)) modes[m] = modus(m);
  modes.erfinder = { free: erfinder };

  LA.app = { modes, teacherView, satzbauStufe, stufeTexte, W5: { pool, PASST } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
