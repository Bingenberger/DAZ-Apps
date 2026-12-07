/* DaZ: neu – Fälle-Werkstatt W6 „Wer? Wen? Wem?“ (DAZ-LERNAPPS.md B3 W6, nur N2): Wer macht was? (Rolle am Artikel), Wen siehst du? (Akkusativ),
   Wem gibt sie es? (Dativ), mit/bei/zu/von (Dativ-Präpositionen), Fall-Detektiv, Regel-Tabelle (Profi, frei). Hilfe 1 zeigt die Artikel-Drehscheibe. */
(function (g) {
  'use strict';
  const LA = g.LA, W6 = LA.w6;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const gross = x => x.charAt(0).toUpperCase() + x.slice(1);

  /* ---------- Reihenfolge ---------- */
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: rng.shuffle(ids.slice()) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Bausteine ---------- */
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const sprich = s => { if (stimme()) LA.speech.speak(s); };
  const bild = (id, cls) => h('span', { class: 'w6-bild' + (cls ? ' ' + cls : '') }, LA.symbol(W(id).bild, ''));
  const hoerKnopf = say => { const b = h('button', { type: 'button', class: 'btn w6-hoer', 'aria-label': t('btn.nochmal'), onclick: () => sprich(say) }); b.innerHTML = LA.icon('speaker'); return b; };
  const satzZeile = text => h('p', { class: 'w6-satz', text });
  function knoepfe(entry, choices, submit, inhalt, opts) {
    const grid = h('div', { class: 'w6-wahl n' + choices.length + (opts && opts.cls ? ' ' + opts.cls : '') });
    let last = null;
    const bs = choices.map((c, i) => {
      const b = h('button', { type: 'button', class: 'pick w6-pick', 'data-wahl': String(c), 'aria-label': opts && opts.aria ? opts.aria(c, i) : String(c), onclick: () => { last = b; if (opts && opts.onpick) opts.onpick(c); submit(c); } }, inhalt(c, i));
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
      retry: () => { if (opts && opts.retry) opts.retry(); },
      solution: tk => { bs.forEach((b, i) => { b.hidden = false; b.classList.toggle('is-solution', String(choices[i]) === String(tk.solution)); }); if (opts && opts.solution) opts.solution(tk); },
      lock: () => bs.forEach(b => { b.disabled = true; }),
      zwei: tk => { const falsch = bs.filter((b, i) => String(choices[i]) !== String(tk.solution) && !b.hidden); falsch.slice(0, falsch.length - 1).forEach(b => { b.hidden = true; }); }
    };
  }
  const hinweise = (h1, loesung) => [{ stage: 1, text: h1, spoken: h1, action: 'h1' }, { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task, stage }; const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; } };

  const ZEICHEN = { m: '●', f: '▲', n: '■' };
  /** Artikel-Drehscheibe: Zeilen Wer?/Wen?/Wem?, Spalten der/die/das; markiert Fall und Genus. */
  function scheibe(genus, kasus) {
    const kopf = h('tr', {}, h('th', { text: '' }), ['m', 'f', 'n'].map(gn => h('th', { class: 'art-' + gn + (gn === genus ? ' is-mark' : ''), text: ZEICHEN[gn] })));
    const zeilen = W6.KASUS.map((k, i) => h('tr', { class: k === kasus ? 'is-mark' : '' }, h('th', { text: W6.FRAGE[k] }),
      ['m', 'f', 'n'].map(gn => h('td', { class: 'art-' + gn + (gn === genus && k === kasus ? ' is-ziel' : ''), text: W6.SCHEIBE[gn][i] }))));
    return h('div', { class: 'w6-scheibe', role: 'img', 'aria-label': t('scheibe.titel') }, h('p', { class: 'w6-scheibe-titel', text: t('scheibe.titel') }), h('table', {}, h('tbody', {}, kopf, zeilen)));
  }
  const zeigeScheibe = (genus, kasus) => { if (cur.stage && !cur.stage.querySelector('.w6-scheibe')) cur.stage.append(scheibe(genus, kasus)); };

  /* ---------- 1 Wer macht was? „Den Hund sieht die Katze.“ → Wer sieht? ---------- */
  const WER_POOL = (() => {
    const alle = W6.PERSONEN.concat(W6.TIERE), out = [];
    for (const a of alle) for (const b of alle) for (const v of W6.WER_VERBEN) for (const r of ['subj', 'obj']) out.push([a, b, v, r].join('|'));
    return out;
  })();
  const werGueltig = k => { const [a, b] = k.split('|'); return LA.woerter.get(a) && a !== b && W(a).bild !== W(b).bild && (W(a).genus === 'm' || W(b).genus === 'm'); };
  const wer = {
    pool: () => WER_POOL.filter(werGueltig),
    make(keim, level, lp, rng) {
      const [a, b, v, r] = keim.split('|'), s = W6.werSatz(a, b, v, r), frage = 'Wer ' + v + '?';
      const loesung = frage + ' ' + gross(LA.grammatik.artikel(W(s.wer).genus, 'nom', 'best')) + ' ' + W(s.wer).wort + '.';
      return { key: 'wer:' + keim, kind: 'wer', answerType: 'component', wide: true, level, prompt: t('p.wer', { frage }), say: s.text, spoken: s.text + ' ' + frage, solution: s.wer, loesung,
        data: { satz: s.text, frage, wer: s.wer, wen: s.wen, choices: rng.shuffle([s.wer, s.wen]), woerter: [s.wer, s.wen] }, meta: { competence: 'rollen' }, hints: hinweise(t('h1.wer'), loesung) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'KASUS_AKK' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) { rahmen(stage, task); stage.append(h('div', { class: 'w6-satzbox' }, hoerKnopf(task.say), satzZeile(task.data.satz))); },
    input(entry, task, submit) { cur.k = knoepfe(entry, task.data.choices, submit, c => bild(c), { aria: (c, i) => t('aria.bild', { n: i + 1 }), cls: 'is-bilder' }); return cur.k; },
    applyHint(hint) { if (hint.action === 'h1') zeigeScheibe('m', 'akk'); }
  };

  /* ---------- 2–4 Lückensatz: Wen? (Akkusativ) · Wem? (Dativ) · mit, bei, zu, von ---------- */
  const vorlagen = gruppe => Object.keys(W6.VORLAGEN).filter(v => W6.VORLAGEN[v].gruppe === gruppe);
  function lueckeForm(kind, gruppe, competence, nurM) {
    return {
      pool: level => vorlagen(gruppe).flatMap(v => W6.passend(v).filter(id => !(nurM && level === 1) || W(id).genus === 'm').map(id => v + '|' + id)),
      make(keim, level, lp, rng) {
        const [v, id] = keim.split('|'), s = W6.satz(v, id), h1 = s.zu ? t('h1.zu') : t('h1.scheibe', { frage: s.frage, reihe: W6.SCHEIBE[s.genus].join(' → ') });
        return { key: kind + ':' + keim, kind, answerType: 'component', wide: true, level, prompt: t('p.' + kind), say: s.text, spoken: t('p.' + kind), solution: s.form, loesung: s.text,
          data: { v, id, satz: s, luecke: s.luecke, choices: W6.karten(s, rng), woerter: [id] }, meta: { competence }, hints: hinweise(h1, s.text) };
      },
      check: (task, a) => W6.pruefe(task.data.satz, a),
      praise: task => t('ok.satz', { satz: task.loesung }),
      render(stage, task) { rahmen(stage, task); cur.zeile = satzZeile(task.data.luecke); stage.append(h('div', { class: 'w6-bildbox' }, bild(task.data.id, 'is-gross'), cur.zeile)); },
      input(entry, task, submit) {
        const zeige = a => { cur.zeile.textContent = task.data.luecke.replace('___', a || '___'); };
        cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w6-karte', text: c }), { cls: 'is-karten', onpick: zeige, retry: () => zeige(null), solution: tk => zeige(tk.solution) });
        return cur.k;
      },
      applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); if (!task.data.satz.zu) zeigeScheibe(task.data.satz.genus, task.data.satz.kasus); } }
    };
  }

  /* ---------- 5 Fall-Detektiv: ein Artikel ist falsch → antippen ---------- */
  const detektiv = {
    pool: () => [null],
    make(keim, level, lp, rng) {
      const d = W6.detektiv(rng), s = d.satz;
      return { key: 'detektiv:' + d.woerter.join(' '), kind: 'detektiv', answerType: 'component', wide: true, level, prompt: t('p.detektiv'), say: d.woerter.join(' '), spoken: t('p.detektiv'),
        solution: String(d.stelle), loesung: s.text, data: { worte: d.woerter, richtig: d.richtig, falsch: d.falsch, code: d.code, satz: s, choices: d.woerter.map((w, i) => String(i)), woerter: [s.id] },
        meta: { competence: 'detektiv' }, hints: hinweise(t('h1.detektiv'), s.text) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: task.data.code }),
    praise: task => t('ok.detektiv', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.worte = task.data.worte.map((w, i) => h('button', { type: 'button', class: 'btn w6-wort', 'data-wahl': String(i), text: w, onclick: () => cur.submit && cur.submit(String(i)) }));
      cur.loes = h('p', { class: 'w6-satz w6-richtig', hidden: true });
      stage.append(h('div', { class: 'w6-detektivbox' }, h('div', { class: 'w6-detektiv' }, cur.worte), cur.loes));
    },
    input(entry, task, submit) {
      cur.submit = submit;      // Wörter stehen auf der Bühne (render)
      const bs = cur.worte, loes = cur.loes;
      return {
        mark: k => { if (k === 'ok') bs[Number(task.solution)].classList.add('is-ok'); },
        solution: tk => { bs[Number(tk.solution)].classList.add('is-solution'); loes.hidden = false; loes.textContent = tk.loesung; },
        lock: () => bs.forEach(b => { b.disabled = true; })
      };
    },
    applyHint(hint, task) { if (hint.action === 'h1') zeigeScheibe(task.data.satz.zu ? null : task.data.satz.genus, task.data.satz.kasus); }
  };

  /* ---------- 6 Regel-Tabelle (Profi, frei): Karte antippen, dann Feld ---------- */
  const tabelle = {
    KARTEN: ['der', 'die', 'das', 'den', 'dem'],
    /** falsche Felder als „kasus|genus“ */
    pruefe: voll => W6.KASUS.flatMap((k, i) => ['m', 'f', 'n'].filter(gn => !voll[k] || voll[k][gn] !== W6.SCHEIBE[gn][i]).map(gn => k + '|' + gn))
  };
  function profi(box) {
    const ruf = h('p', { class: 'w6-ruf', role: 'status' }), sag = s => { ruf.textContent = s; sprich(s); };
    let wahl = null, voll = {};
    const karten = h('div', { class: 'w6-reihe' }, tabelle.KARTEN.map(k => h('button', { type: 'button', class: 'btn w6-wort w6-pr-karte', 'data-wahl': k, text: k,
      onclick: ev => { wahl = k; karten.querySelectorAll('button').forEach(b => b.classList.toggle('is-gewaehlt', b === ev.currentTarget)); } })));
    const zelle = (k, gn) => h('td', {}, h('button', { type: 'button', class: 'btn w6-zelle art-' + gn, 'data-zelle': k + '|' + gn, 'aria-label': W6.FRAGE[k] + ' ' + gn, text: '?',
      onclick: ev => { if (!wahl) return; (voll[k] = voll[k] || {})[gn] = wahl; ev.currentTarget.textContent = wahl; ev.currentTarget.classList.remove('is-falsch', 'is-ok'); } }));
    const tab = h('table', { class: 'w6-tabelle' }, h('tbody', {}, h('tr', {}, h('th', { text: '' }), ['m', 'f', 'n'].map(gn => h('th', { class: 'art-' + gn, text: ZEICHEN[gn] }))),
      W6.KASUS.map(k => h('tr', {}, h('th', { text: W6.FRAGE[k] }), ['m', 'f', 'n'].map(gn => zelle(k, gn))))));
    const pruef = h('button', { type: 'button', class: 'btn btn-primary w6-pr-pruefen', text: t('pr.pruefen'), onclick: () => {
      const f = tabelle.pruefe(voll);
      tab.querySelectorAll('.w6-zelle').forEach(b => { b.classList.toggle('is-falsch', f.includes(b.dataset.zelle)); b.classList.toggle('is-ok', !f.includes(b.dataset.zelle)); });
      if (f.length) return sag(f.length === 1 ? t('pr.fehler1') : t('pr.fehler', { n: f.length }));
      sag(t('pr.gut'));
      const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
    } });
    const neu = h('button', { type: 'button', class: 'btn w6-pr-neu', text: t('pr.neu'), onclick: () => { voll = {}; tab.querySelectorAll('.w6-zelle').forEach(b => { b.textContent = '?'; b.classList.remove('is-falsch', 'is-ok'); }); ruf.textContent = ''; } });
    box.classList.add('w6-pr');
    box.append(h('p', { class: 'free-hint', text: t('pr.hinweis') }), karten, tab, h('div', { class: 'w6-reihe' }, pruef, neu), ruf);
  }

  /* ---------- Rahmen ---------- */
  function modus(id, f) {
    const gen = (level, lp, rng) => f.make(naechstes(id + '|' + level, f.pool(level, lp), rng), level, lp, rng);
    return {
      make: f.make, check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise,
      generate: gen,
      variant: (task, rng, lp) => gen(task.level, lp, rng),
      example: (level, lp, rng) => f.make(f.pool(level, lp)[0], level, lp, rng),
      label: task => task.loesung,
      brief: a => String(a),
      resultText: sum => t('res.' + sum.stars)
    };
  }
  const FORMEN = { wer, wen: lueckeForm('wen', 'akk', 'akk', true), wem: lueckeForm('wem', 'dat', 'dat'), praep: lueckeForm('praep', 'praep', 'dat'), detektiv };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  modes.profi = { free: profi };

  LA.app = { modes, W6: { FORMEN, tabelle, scheibe } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
