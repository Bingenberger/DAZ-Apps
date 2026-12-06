/* DaZ: neu – Lese-Werkstatt W8 (DAZ-LERNAPPS.md B3 W8).
   Übungen: Wort und Bild (S1, N2 Blitzlesen), Satz und Bild (S2–S3: Menge, Ding, Ort), Stimmt das? (S2–S3), Lies und mach (S3, Szene),
   Text und Fragen (S4–S6, Runde = Fragen eines Texts), Wo steht das? (Satz antippen, Prüfung über die Satz-Kennung), Bildergeschichte ordnen,
   Lesetheater für zwei (frei, ohne Prüfung). Daten und Prüfungen in data.js (LA.w8). Aufgaben-Schlüssel w8|<Übung>|… */
(function (g) {
  'use strict';
  const LA = g.LA;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W8 = LA.w8;
  const W = id => LA.data.woerter[id];
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const sprich = text => { if (stimme()) LA.speech.speak(text); };
  const KOMPETENZ = {};
  for (const c of LA.data.manifest.competences || []) for (const m of c.modes) if (!KOMPETENZ[m]) KOMPETENZ[m] = c.id;
  const ALLE_TEXTE = () => W8.texte.N1.concat(W8.texte.N2);
  const textVon = id => ALLE_TEXTE().find(x => x.id === id);
  let cur = {};

  /* ---------- Vorrat ---------- */
  const bildWoerter = () => LA.woerter.ids().filter(id => W(id).bild);
  /** Texte einer Stufe: S4 kurze Texte (N1), S5/S6 Texte der N2-Liste. */
  const texteFuer = level => (level <= 4 ? W8.texte.N1 : W8.texte.N2.filter(x => x.stufe === level));
  const geschichtenFuer = level => W8.geschichten.filter(x => x.schritte.length <= (level === 4 ? 4 : level === 5 ? 5 : 6));
  /* Je Runde (eigener Zufallsgenerator) ein Stapel ohne Wiederholung; leer → neu gemischt. */
  const stapel = new WeakMap();
  function naechster(sig, liste, rng) {
    let s = stapel.get(rng);
    if (!s) { s = {}; stapel.set(rng, s); }
    if (!s[sig] || !s[sig].length) s[sig] = rng.shuffle(liste.slice());
    return s[sig].shift();
  }

  function aufgabe(kind, level, o) {
    return Object.assign({ kind, answerType: 'component', level, wide: true, meta: { competence: KOMPETENZ[kind] } }, o);
  }
  const satzHilfe = satz => ({ stage: 2, text: t('h2.satz', { satz }), spoken: satz, action: 'h2' });

  /* ---------- Aufgaben ---------- */
  const textFolge = new WeakMap();
  let naechsterText = null;                                // in roundSize gewählt, damit die Rundenlänge zur Fragenzahl passt
  const textQueue = {};
  function waehleText(level) {
    const liste = texteFuer(level);
    if (!textQueue[level] || !textQueue[level].length) textQueue[level] = liste.map(x => x.id).sort(() => Math.random() - 0.5);
    return textVon(textQueue[level].shift());
  }
  // DaZ: Ordne-Frage – Hilfe 2 legt die Karten richtig; die Sprechblase wiederholt die Reihenfolge nicht (sonst bleibt dem Text zu wenig Höhe), vorgelesen wird sie
  function textFrage(tx, i, level, rng) {
    const f = tx.fragen[i], data = { text: tx.id, frage: i, sub: f.art };
    let solution;
    if (f.art === 'bild') { solution = f.richtig; data.choices = rng.shuffle(f.antworten.slice()); }
    else if (f.art === 'auswahl') { solution = f.richtig; data.choices = rng.shuffle(f.antworten.map((a, k) => k)); }
    else if (f.art === 'rf') solution = f.richtig ? 'ja' : 'nein';
    else { solution = f.antworten.map((a, k) => k); data.seed = Math.floor(rng.next() * 1e6); }
    const loesung = f.art === 'bild' ? W(f.richtig).wort : f.art === 'auswahl' ? f.antworten[f.richtig] : f.art === 'rf' ? t(f.richtig ? 'btn.richtig' : 'btn.falsch') : f.antworten.join(' – ');
    return aufgabe('text', level, { key: 'w8|text|' + tx.id + '|' + i, prompt: f.frage, say: f.frage, solution, data,
      hints: [{ stage: 1, text: t('h1.text'), action: 'h1' }, { stage: 2, text: f.art === 'reihe' ? t('h2.reihe') : t('h2.text', { loesung }), spoken: loesung, action: 'h2' }], praise: t('ok.text') });
  }
  function wostehtAufgabe(tx, i, level) {
    const f = tx.fragen[i], satz = tx.saetze[f.stelle[0]], wort = W(f.richtig).wort;
    return aufgabe('wosteht', level, { key: 'w8|wosteht|' + tx.id + '|' + i, prompt: t('p.wosteht', { frage: f.frage }), say: f.frage, solution: f.stelle[0],
      data: { text: tx.id, frage: i, saetze: tx.saetze.length, frageText: f.frage },
      hints: [{ stage: 1, text: t('h1.wosteht', { wort }), action: 'h1' }, satzHilfe(satz)], praise: t('ok.wosteht', { satz }) });
  }

  const MAKE = {
    wort(level, lp, rng) {
      const pool = bildWoerter(), id = naechster('wort', pool, rng), e = W(id), n = lp === 'F' ? 3 : 4;
      const choices = rng.shuffle([id].concat(LA.woerter.ablenker(id, n - 1, rng, { pool })));
      return aufgabe('wort', level, { key: 'w8|wort|' + id, w: id, prompt: t(lp === 'F' ? 'p.wort' : 'p.wort.blitz'), say: e.wort, solution: id,
        data: { id, choices, silben: lp === 'F', blitz: lp === 'S' },
        hints: [{ stage: 1, text: t('h1.wort'), action: 'h1' }, { stage: 2, text: t('h2.wort', { wort: e.wort }), spoken: e.wort, action: 'h2' }], praise: t('ok.wort', { wort: e.wort }) });
    },
    satzbild(level, lp, rng) {
      const a = W8.satzbild(level, rng), choices = a.bilder.map((b, k) => k);
      return aufgabe('satzbild', level, { key: 'w8|satzbild|' + a.satz, prompt: t('p.satzbild'), say: a.satz, solution: a.richtig,
        data: { satz: a.satz, art: a.art, bilder: a.bilder, choices },
        hints: [{ stage: 1, text: t('h1.satzbild.' + a.art), action: 'h1' }, satzHilfe(a.satz)], praise: t('ok.satz', { satz: a.satz }) });
    },
    stimmt(level, lp, rng) {
      const a = W8.satzbild(level, rng), bild = rng.next() < 0.5 ? a.bilder[a.richtig] : rng.pick(a.bilder.filter((b, k) => k !== a.richtig));
      const ja = W8.passt(a.satz, bild);
      return aufgabe('stimmt', level, { key: 'w8|stimmt|' + a.satz + '|' + JSON.stringify(bild), prompt: t('p.stimmt'), say: a.satz, solution: ja ? 'ja' : 'nein',
        data: { satz: a.satz, art: a.art, bild },
        hints: [{ stage: 1, text: t('h1.satzbild.' + a.art), action: 'h1' }, { stage: 2, text: t(ja ? 'h2.stimmt.ja' : 'h2.stimmt.nein', { satz: a.satz }), action: 'h2' }],
        praise: t('ok.satz', { satz: a.satz }) });
    },
    liesmach(level, lp, rng) {
      const a = W8.liesmach(rng);
      return aufgabe('liesmach', level, { key: 'w8|liesmach|' + a.satz, prompt: t('p.liesmach'), say: a.satz, solution: { ding: a.ding, ort: a.ort },
        data: { satz: a.satz, dinge: a.dinge },
        hints: [{ stage: 1, text: t('h1.liesmach'), action: 'h1' }, satzHilfe(a.satz)], praise: t('ok.liesmach') });
    },
    text(level, lp, rng) {
      let st = textFolge.get(rng);
      if (!st || !texteFuer(level).includes(st.tx)) {
        let tx = naechsterText && texteFuer(level).includes(naechsterText) ? naechsterText : rng.pick(texteFuer(level));
        naechsterText = null;
        st = { tx, i: 0 }; textFolge.set(rng, st);
      }
      const i = st.i % st.tx.fragen.length;
      st.i++;
      return textFrage(st.tx, i, level, rng);
    },
    wosteht(level, lp, rng) {
      const kandidaten = texteFuer(level).flatMap(tx => W8.wostehtFragen(tx).map(i => [tx.id, i]));
      const [id, i] = naechster('wosteht' + level, kandidaten, rng);
      return wostehtAufgabe(textVon(id), i, level);
    },
    geschichte(level, lp, rng) {
      const gs = naechster('geschichte' + level, geschichtenFuer(level), rng), richtig = gs.schritte.map((s, k) => k);
      let ord;
      do ord = rng.shuffle(richtig.slice()); while (ord.every((x, k) => x === k));
      const karten = ord.map(k => gs.schritte[k]);
      return aufgabe('geschichte', level, { key: 'w8|geschichte|' + gs.id, prompt: t('p.geschichte', { titel: gs.titel }), say: gs.titel, solution: richtig.map(k => ord.indexOf(k)),
        data: { geschichte: gs.id, titel: gs.titel, karten },
        hints: [{ stage: 1, text: t('h1.geschichte'), action: 'h1' }, { stage: 2, text: t('h2.geschichte', { satz: gs.schritte.map(s => s.satz).join(' ') }), action: 'h2' }],
        praise: t('ok.geschichte') });
    }
  };

  /* ---------- Prüfung ---------- */
  const frageVon = task => textVon(task.data.text).fragen[task.data.frage];
  function check(task, a) {
    const ok = { ok: true }, wh = task.kind === 'text' || task.kind === 'wosteht' ? { wortHilfen: task.wortHilfen || 0 } : null;
    const mit = r => (wh ? Object.assign(r, { data: wh }) : r);
    switch (task.kind) {
      case 'wort': return a === task.solution ? ok : { ok: false, errorCode: 'LV_WORT' };
      case 'satzbild': return String(a) === String(task.solution) ? ok : { ok: false, errorCode: 'LV_LOKAL' };
      case 'stimmt': return a === task.solution ? ok : { ok: false, errorCode: 'LV_LOKAL' };
      case 'liesmach': return a && a.ding === task.solution.ding && a.ort === task.solution.ort ? ok : { ok: false, errorCode: 'LV_LOKAL' };
      case 'text': {
        if (String(a) === String(task.solution)) return mit({ ok: true });
        const f = frageVon(task);
        return mit({ ok: false, errorCode: f.art === 'reihe' ? 'LV_REIHE' : W8.LV[f.ebene] });
      }
      case 'wosteht': return mit(Number(a) === task.solution ? { ok: true } : { ok: false, errorCode: frageVon(task).ebene === 'wort' ? 'LV_WORT' : 'LV_LOKAL' });
      case 'geschichte': return Array.isArray(a) && a.join() === task.solution.join() ? ok : { ok: false, errorCode: 'LV_REIHE' };
    }
    return { ok: false };
  }
  function brief(a, task) {
    if (task.kind === 'wort' || (task.kind === 'text' && task.data.sub === 'bild')) return W(a) ? W(a).wort : String(a);
    if (task.kind === 'liesmach') return a ? a.ding + '→' + (a.ort || '?') : '';
    if (task.kind === 'geschichte' && Array.isArray(a)) return a.map(k => k + 1).join('-');
    if (task.kind === 'wosteht') return 'Satz ' + (Number(a) + 1);
    return Array.isArray(a) ? a.join('-') : String(a);
  }

  /* ---------- Bilder ---------- */
  const sym = id => LA.symbol(W(id).bild, '') || h('span', { text: W(id).wort });
  /** Satz-Bild: Dinge in ihrer Anzahl; mit Ort: großes Möbel, Ding auf / unter / neben. */
  function szenenBild(b) {
    if (b.ort) {
      return h('div', { class: 'w8-ortbild lage-' + b.lage, 'data-lage': b.lage, 'data-ort': b.ort },
        h('span', { class: 'w8-boden', 'aria-hidden': 'true' }), h('span', { class: 'w8-ort' }, sym(b.ort)), h('span', { class: 'w8-ding' }, sym(b.dinge[0].id)));
    }
    return h('div', { class: 'w8-mengen' }, b.dinge.map(d => h('div', { class: 'w8-menge n' + d.n }, Array.from({ length: d.n }, () => h('span', { class: 'w8-stueck' }, sym(d.id))))));
  }
  const bildLabel = b => (b.ort ? W(b.dinge[0].id).wort + ' ' + b.lage + ' ' + W(b.ort).wort : b.dinge.map(d => d.n + ' ' + W(d.id).wort).join(', '));

  /* ---------- Darstellung ---------- */
  function render(stage, task, ctx) {
    cur = { task };
    const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; }
    const d = task.data;
    switch (task.kind) {
      case 'wort': {
        const e = W(d.id), wort = h('div', { class: 'w8-wort' + (d.blitz ? ' is-blitz' : '') }, d.silben && e.silben ? LA.Silben.render(e.silben, 'boegen') : e.wort);
        cur.wort = wort;
        stage.append(wort);
        if (d.blitz) {                                                   // N2 Blitzlesen: Wort nach 2 Sekunden verdecken
          const id = setTimeout(() => wort.classList.add('is-weg'), 2000);
          if (ctx && ctx.onLeave) ctx.onLeave(() => clearTimeout(id));
        }
        break;
      }
      case 'satzbild': case 'liesmach': stage.append(h('p', { class: 'w8-satz', text: d.satz })); break;
      case 'stimmt': stage.append(h('div', { class: 'w8-stimmt' }, h('p', { class: 'w8-satz', text: d.satz }), h('div', { class: 'w8-bild', 'aria-label': bildLabel(d.bild) }, szenenBild(d.bild)))); break;
      case 'text': case 'wosteht': {
        const tx = textVon(d.text);
        cur.rd = new LA.Reader(stage, { saetze: tx.saetze, neu: task.kind === 'wosteht' ? {} : W8.neuFuer(tx.saetze),      /* Wo steht das?: Tipp in den Satz wählt ihn – keine Wort-Hilfe */ silben: ctx && ctx.lp === 'F' ? 'boegen' : null,
          onWortHilfe: () => { task.wortHilfen = (task.wortHilfen || 0) + 1; } });
        cur.rd.el.classList.add('w8-reader');
        if (task.kind === 'wosteht') {      /* DaZ Final: nur ein Tipp wählt den Satz – „Text vorlesen“ (onSatz je Satz) darf nicht antworten */
          cur.rd.el.classList.add('is-antippen');
          cur.rd.saetze.forEach((el, i) => {
            el.addEventListener('click', () => { if (cur.submit) cur.submit(i); });
            el.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && cur.submit) cur.submit(i); });
          });
        }
        const leiste = cur.rd.el.querySelector('.rd-leiste'), titel = h('h2', { class: 'w8-titel', text: tx.titel });      // Titel in der Vorlese-Leiste: spart eine Zeile
        if (leiste) leiste.prepend(titel); else stage.prepend(titel);
        if (ctx && ctx.onLeave) ctx.onLeave(() => cur.rd && cur.rd.destroy());
        break;
      }
      /* geschichte: Titel steht in der Anweisung – der Platz gehört den Bildkarten (Hilfe 2 mit langer Sprechblase) */
    }
  }
  function bildKnoepfe(entry, werte, submit, inhalt, aria) {
    const grid = h('div', { class: 'w8-wahl n' + werte.length });
    cur.picks = werte.map(v => h('button', { type: 'button', class: 'pick w8-pick', 'data-id': String(v), 'aria-label': aria(v), onclick: () => submit(v) }, inhalt(v)));
    grid.append(...cur.picks); entry.append(grid);
    return {
      solution: tk => cur.picks.forEach(b => { b.hidden = false; b.classList.toggle('is-solution', b.dataset.id === String(tk.solution)); }),
      lock: () => cur.picks.forEach(b => { b.disabled = true; })
    };
  }
  const jaNein = (entry, submit, ja, nein) => bildKnoepfe(entry, ['ja', 'nein'], submit,
    v => h('span', { class: 'jn-knopf jn-' + v }, h('span', { class: 'jn-sym', 'aria-hidden': 'true', text: v === 'ja' ? '✓' : '✗' }), v === 'ja' ? ja : nein), v => (v === 'ja' ? ja : nein));
  function input(entry, task, submit) {
    const d = task.data;
    switch (task.kind) {
      case 'wort': return bildKnoepfe(entry, d.choices, submit, sym, id => W(id).wort);
      case 'satzbild': return bildKnoepfe(entry, d.choices, k => submit(k), k => szenenBild(d.bilder[k]), k => bildLabel(d.bilder[k]));
      case 'stimmt': return jaNein(entry, submit, t('btn.ja'), t('btn.nein'));
      case 'liesmach': {
        const orte = W8.SZENE.orte.map(o => Object.assign({}, o, { bild: W(o.id).bild, label: W(o.id).wort }));
        const dinge = d.dinge.map(id => ({ id, bild: W(id).bild, label: W(id).wort }));
        let vorher = {};
        cur.sz = new LA.Scene(entry, { orte, dinge, onChange: v => {
          const ding = Object.keys(v).find(x => v[x] && v[x] !== vorher[x]);
          vorher = v;
          if (ding) submit({ ding, ort: v[ding] });
        } });
        return {
          retry: () => { vorher = {}; cur.sz.setValue({}); },
          solution: tk => { cur.sz.setValue({ [tk.solution.ding]: tk.solution.ort }); cur.sz.highlight(tk.solution.ort); },
          lock: () => cur.sz.lock()
        };
      }
      case 'text': {
        const f = frageVon(task);
        if (d.sub === 'bild') return bildKnoepfe(entry, d.choices, submit, sym, id => W(id).wort);
        if (d.sub === 'auswahl') return bildKnoepfe(entry, d.choices, k => submit(Number(k)), k => h('span', { class: 'w8-antwort', text: f.antworten[k] }), k => f.antworten[k]);
        if (d.sub === 'rf') return jaNein(entry, submit, t('btn.richtig'), t('btn.falsch'));
        cur.ss = new LA.SentenceStrip(entry, { karten: f.antworten.map(x => ({ text: x, rolle: 'satz' })), platz2: false, seed: d.seed, onChange: order => { if (order) submit(order); } });
        cur.ss.el.classList.add('ss-reihe-text');
        return { retry: () => cur.ss.setValue([]), solution: tk => cur.ss.setValue(tk.solution), lock: () => cur.ss.lock() };
      }
      case 'wosteht': {
        cur.submit = submit;
        entry.append(h('p', { class: 'w8-frage', text: d.frageText }));
        return {
          solution: tk => { if (cur.rd) cur.rd.markStelle([tk.solution]); },
          lock: () => { cur.submit = null; }
        };
      }
      case 'geschichte': {
        const folge = [];
        const nummer = b => { const k = Number(b.dataset.k), p = folge.indexOf(k); b.querySelector('.w8-nr').textContent = p < 0 ? '' : String(p + 1); b.classList.toggle('is-gewaehlt', p >= 0); };
        cur.karten = d.karten.map((s, k) => h('button', { type: 'button', class: 'pick w8-karte', 'data-k': String(k), 'aria-label': s.satz,
          onclick: e => {
            const p = folge.indexOf(k);
            if (p >= 0) folge.splice(p, 1); else folge.push(k);
            cur.karten.forEach(nummer);
            if (folge.length === d.karten.length) submit(folge.slice());
          } }, h('span', { class: 'w8-nr', 'aria-hidden': 'true' }), h('span', { class: 'w8-kbild' }, sym(s.bild)), h('span', { class: 'w8-ksatz', text: s.satz })));
        entry.append(h('div', { class: 'w8-karten n' + d.karten.length }, cur.karten));
        cur.folge = folge;
        return {
          retry: () => { folge.length = 0; cur.karten.forEach(nummer); },
          solution: tk => { folge.length = 0; folge.push(...tk.solution); cur.karten.forEach(nummer); cur.karten.forEach(b => b.classList.add('is-solution')); },
          lock: () => cur.karten.forEach(b => { b.disabled = true; })
        };
      }
    }
    return {};
  }
  /** Zwei Wahlmöglichkeiten übrig lassen (Lösung + eine andere). */
  function aufZwei(task) {
    if (!cur.picks) return;
    const sol = String(task.solution), keep = cur.picks.find(b => b.dataset.id !== sol);
    cur.picks.forEach(b => { if (b.dataset.id !== sol && b !== keep) b.hidden = true; });
  }
  function applyHint(hint, task) {
    if (hint.action === 'h2') { if (hint.spoken) sprich(hint.spoken); return; }
    if (hint.action !== 'h1') return;
    switch (task.kind) {
      case 'wort': if (cur.wort) cur.wort.classList.remove('is-weg'); aufZwei(task); break;   // Blitz: Wort wieder zeigen
      case 'satzbild': aufZwei(task); break;
      case 'liesmach': if (cur.sz) cur.sz.highlight(task.solution.ding); break;
      case 'text': if (cur.rd) cur.rd.markStelle(frageVon(task).stelle); if (task.data.sub === 'bild' || task.data.sub === 'auswahl') aufZwei(task); break;
      case 'geschichte': if (cur.karten && cur.folge && !cur.folge.length) cur.karten[task.solution[0]].click(); break;   // erstes Bild an Platz 1
    }
  }

  /* ---------- Lesetheater (frei, zu zweit) ---------- */
  function theater(box) {
    let i = Math.floor(Math.random() * W8.theater.length);
    const buehne = h('div', { class: 'w8-buehne' });
    function zeige() {
      const th = W8.theater[i];
      buehne.replaceChildren(h('h2', { class: 'w8-titel', text: th.titel }),
        h('div', { class: 'w8-rollen' }, th.rollen.map((r, k) => h('span', { class: 'w8-rolle rolle-' + k, text: t('theater.rolle', { nr: k + 1, name: r }) }))),
        h('ol', { class: 'w8-zeilen' }, th.zeilen.map(([r, s]) => h('li', { class: 'w8-zeile rolle-' + r },
          h('span', { class: 'w8-wer', text: th.rollen[r] + ':' }), ' ', h('span', { class: 'w8-was', text: s }),
          stimme() ? LA.iconBtn('speaker', t('theater.vorlesen'), () => sprich(s), 'speak w8-zvor') : null))));
    }
    const weiter = h('button', { type: 'button', class: 'btn btn-primary w8-weiter', text: t('theater.anderer'), onclick: () => { i = (i + 1) % W8.theater.length; zeige(); } });
    box.classList.add('w8-theater');
    box.append(h('p', { class: 'free-hint', text: t('theater.hinweis') }), buehne, weiter);
    zeige();
  }

  /* ---------- Rahmen ---------- */
  function modus(m) {
    const gen = (level, lp, rng) => MAKE[m](level, lp, rng);
    const mo = {
      make: gen, generate: gen, check, render, input, applyHint, brief, praise: task => task.praise,
      variant: (task, rng, lp) => (task.kind === 'text' ? textFrage(textVon(task.data.text), task.data.frage, task.level, rng)
        : task.kind === 'wosteht' ? wostehtAufgabe(textVon(task.data.text), task.data.frage, task.level) : gen(task.level, lp, rng)),
      example: (level, lp, rng) => (m === 'text'      /* DaZ Final: Beispiel aus einem anderen Text, ohne Rundenzustand (sonst fehlt der Runde eine Frage) */
        ? textFrage(texteFuer(level).find(x => x !== naechsterText) || texteFuer(level)[0], 0, level, LA.rng.mulberry32(level)) : gen(level, lp, rng)),
      label: task => task.say,
      resultText: sum => t('res.' + sum.stars)
    };
    if (m === 'text') mo.roundSize = level => { naechsterText = waehleText(level); return naechsterText.fragen.length; };
    return mo;
  }
  const modes = {};
  for (const m of Object.keys(MAKE)) modes[m] = modus(m);
  modes.theater = { free: theater };

  LA.app = { modes, szenenBild };
})(typeof globalThis !== 'undefined' ? globalThis : this);
