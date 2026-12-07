/* DaZ: neu – Werkstatt W10 „Sprechen im Alltag“ (DAZ-LERNAPPS.md B3 W10): Was sagst du? (🔇), Gespräch ordnen, Lücke im Gespräch,
   Höflich oder nicht? (N2), Ich verstehe nicht (Nachfragen), Rollenspiel (frei, zu zweit). Gespräche mit der Kern-Komponente LA.Dialog.
   Aufnahme (Kern recorder) nur, wenn die Lehrkraft „aufnahme“ einschaltet; Aufnahmen bleiben auf dem Gerät. */
(function (g) {
  'use strict';
  const LA = g.LA, W10 = LA.w10;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const appSet = () => (LA.profiles && LA.profiles.root && LA.profiles.settings.app) || {};

  /* ---------- Reihenfolge ---------- */
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: rng.shuffle(ids.slice()) }; stapel.set(rng, s); }
    return s.q.shift();
  }

  /* ---------- Bausteine ---------- */
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const sprich = (s, opts) => { if (stimme()) LA.speech.speak(s, opts); };
  const bild = (id, cls) => h('span', { class: 'w10-bild' + (cls ? ' ' + cls : '') }, LA.symbol(W(id).bild, ''));
  const hoerKnopf = (say, cls, label) => { const b = h('button', { type: 'button', class: 'btn w10-hoer' + (cls ? ' ' + cls : ''), 'aria-label': label || t('btn.nochmal'), onclick: ev => { ev.stopPropagation(); sprich(typeof say === 'function' ? say() : say); } }); b.innerHTML = LA.icon('speaker'); return b; };
  const figuren = partner => ({ du: { bild: W('kind').bild, name: W10.FIGUREN.du.name }, p: { bild: W(partner).bild, name: W10.FIGUREN[partner].name } });
  const aufnahmeAn = () => !!(appSet().aufnahme && LA.recorder && LA.recorder.supported);
  const aufnahmeKnopf = (task, label) => (aufnahmeAn() ? LA.recorder.button({ mode: task.kind, task: task.key, q: task.loesung, label: label || t('btn.aufnahme') }) : null);

  /** Satzkarten untereinander, je mit Vorlese-Knopf (auch für Kinder, die noch nicht lesen). */
  function karten(entry, choices, submit, opts) {
    const liste = h('div', { class: 'w10-karten' });
    let last = null;
    const zeilen = choices.map(c => {
      const b = h('button', { type: 'button', class: 'pick w10-karte', 'data-wahl': c, onclick: () => { last = b; if (opts && opts.onpick) opts.onpick(c); submit(c); } }, h('span', { text: c }));
      const z = h('div', { class: 'w10-kartenzeile' }, stimme() ? hoerKnopf(c, 'klein', t('btn.vorlesen.satz')) : null, b);
      liste.append(z);
      return { z, b, c };
    });
    entry.append(liste);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); if (opts && opts.mark) opts.mark(k); },
      retry: () => { if (opts && opts.retry) opts.retry(); },
      solution: tk => { zeilen.forEach(x => { x.z.hidden = false; x.b.classList.toggle('is-solution', x.c === tk.solution); }); if (opts && opts.solution) opts.solution(tk); },
      lock: () => zeilen.forEach(x => { x.b.disabled = true; }),
      zwei: tk => { const falsch = zeilen.filter(x => x.c !== tk.solution && !x.z.hidden); falsch.slice(0, falsch.length - 1).forEach(x => { x.z.hidden = true; }); }
    };
  }
  const hinweise = (h1, loesung, extra) => [Object.assign({ stage: 1, text: h1, spoken: h1, action: 'h1' }, extra || {}), { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task, stage }; const rd = stage.closest('.round'); if (rd) rd.dataset.kind = task.kind; };
  /** Situation: Bild, Beschreibung (für Nichtleser nur vorgelesen), Vorlese-Knopf. */
  /** Gegenüber (Bild und Name), damit Anrede (Sie/du) und Person erkennbar sind. */
  const partnerBox = p => { const name = W10.FIGUREN[p].name; return h('span', { class: 'w10-partner', role: 'img', 'aria-label': t('partner', { name }) }, h('span', { class: 'w10-partner-bild', 'aria-hidden': 'true' }, LA.symbol(W(p).bild, '')), h('span', { class: 'w10-partner-name', 'aria-hidden': 'true', text: name })); };
  const situationsBox = (task, text, klein, mitPartner) => h('div', { class: 'w10-situation' + (klein ? ' is-klein' : '') }, bild(task.data.bild, klein ? '' : 'is-gross'), mitPartner ? partnerBox(task.data.partner) : null,
    h('div', { class: 'w10-situation-text' }, stimme() ? hoerKnopf(task.say) : null, nichtleser() && stimme() ? null : h('p', { class: 'w10-satz', text })));
  /** Nach „richtig“: Satz in die Lücke, vorlesen; mit Aufnahme ein Knopf zum Selbersprechen. */
  function richtigGesagt(task, i, text) {
    cur.dl.setText(i, text); cur.dl.markiere(i, 'is-ok');
    const k = aufnahmeKnopf(task); if (k) cur.stage.append(h('div', { class: 'w10-aufnahme' }, k));
  }

  /* ---------- 1 Was sagst du? (🔇): Situation → passender Satz ---------- */
  const sagen = {
    pool: (level, lp) => W10.situationen(level, lp).map(s => s.id),
    make(id, level, lp, rng) {
      const s = W10.situation(id), falsch = W10.ablenker(s, lp === 'F' || !s.grob ? 2 : 1, rng).map(x => x.satz);
      if (lp !== 'F' && s.grob) falsch.push(s.grob);
      const prompt = t(nichtleser() ? 'p.sagen.nl' : 'p.sagen');
      return { key: 'sagen:' + id, kind: 'sagen', answerType: 'component', wide: true, level, prompt, say: s.situation, spoken: prompt + ' ' + s.situation, solution: s.satz, loesung: s.satz,
        data: { id, bild: s.bild, partner: s.partner, grob: lp !== 'F' ? s.grob : null, choices: rng.shuffle([s.satz].concat(falsch)), woerter: [s.bild] }, meta: { competence: 'redemittel' },
        hints: hinweise(t('h1.sagen'), s.satz) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: a === task.data.grob ? 'HOEFLICH' : 'SITUATION' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(situationsBox(task, task.say, false, true));
      const box = h('div', { class: 'w10-gespraech' }); stage.append(box);
      cur.dl = new LA.Dialog(box, { figuren: figuren(task.data.partner), zeilen: [{ wer: 'du', text: null }] });
    },
    input(entry, task, submit) {
      cur.k = karten(entry, task.data.choices, submit, { onpick: c => cur.dl.setText(0, c), retry: () => cur.dl.setText(0, null), mark: k => { if (k === 'ok') richtigGesagt(task, 0, task.solution); }, solution: tk => cur.dl.setText(0, tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(task.say); } }
  };

  /* ---------- 2 Gespräch ordnen: Sätze der Reihe nach antippen ---------- */
  const ordnen = {
    pool: (level, lp) => W10.situationen(level, lp).map(s => s.id),
    make(id, level, lp, rng) {
      const s = W10.situation(id), n = s.gespraech.length, idx = [...Array(n).keys()];
      let mix = rng.shuffle(idx.slice());
      if (mix.every((x, i) => x === i)) mix = mix.slice(1).concat(mix[0]);      // nie schon geordnet
      const loesung = s.gespraech.map(z => z.text).join(' ');
      return { key: 'ordnen:' + id, kind: 'ordnen', answerType: 'component', wide: true, level, prompt: t('p.ordnen'), say: s.situation, spoken: t('p.ordnen') + ' ' + s.situation,
        solution: idx.join(','), loesung, data: { id, bild: s.bild, partner: s.partner, mix, woerter: [s.bild] }, meta: { competence: 'gespraech' },
        hints: [{ stage: 1, text: t('h1.ordnen'), spoken: t('h1.ordnen'), action: 'h1' }, { stage: 2, text: t('h2.ordnen'), action: 'h2' }] };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'SITUATION' }),
    praise: () => t('ok.ordnen'),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(situationsBox(task, task.say, true));
      const box = h('div', { class: 'w10-gespraech' }); stage.append(box);
      cur.dl = new LA.Dialog(box, { figuren: figuren(task.data.partner), zeilen: [] });
    },
    input(entry, task, submit) {
      const s = W10.situation(task.data.id), gelegt = [];
      cur.fest = 0;
      const pool = h('div', { class: 'w10-karten w10-ordnen' });
      const knoepfe = task.data.mix.map(i => {
        const z = s.gespraech[i];
        const b = h('button', { type: 'button', class: 'pick w10-karte w10-zeile-' + z.wer, 'data-i': String(i), onclick: () => lege(i) },
          h('span', { class: 'w10-wer', text: W10.FIGUREN[z.wer === 'du' ? 'du' : s.partner].name + ':' }), h('span', { text: z.text }));
        pool.append(b);
        return b;
      });
      const zurueck = h('button', { type: 'button', class: 'btn w10-zurueck', disabled: true, onclick: () => { if (gelegt.length > cur.fest) { const i = gelegt.pop(); cur.dl.truncate(gelegt.length); knopf(i).disabled = false; zurueck.disabled = gelegt.length <= cur.fest; } } });
      zurueck.innerHTML = LA.icon('back'); zurueck.append(h('span', { text: t('btn.zurueck') }));
      const knopf = i => knoepfe.find(b => b.dataset.i === String(i));
      function lege(i) {
        gelegt.push(i); cur.dl.add(s.gespraech[i]); knopf(i).disabled = true; zurueck.disabled = gelegt.length <= cur.fest;
        if (gelegt.length === knoepfe.length) submit(gelegt.join(','));
      }
      function leeren(fest) { gelegt.length = 0; cur.dl.truncate(0); knoepfe.forEach(b => { b.disabled = false; }); cur.fest = 0; for (let i = 0; i < fest; i++) lege(i); cur.fest = fest; zurueck.disabled = true; }
      cur.leeren = leeren;
      entry.append(pool, h('div', { class: 'w10-leiste' }, zurueck));
      return {
        mark: () => {},
        retry: () => leeren(cur.fest),
        solution: () => { leeren(0); s.gespraech.forEach((z, i) => { cur.dl.add(z); knopf(i).disabled = true; }); },
        lock: () => { knoepfe.forEach(b => { b.disabled = true; }); zurueck.disabled = true; }
      };
    },
    applyHint(hint) { if (hint.action === 'h1') cur.leeren(1); }
  };

  /* ---------- 3 Lücke im Gespräch: die Zeile des Kindes fehlt ---------- */
  const luecke = {
    pool: (level, lp) => W10.situationen(level, lp).map(s => s.id),
    make(id, level, lp, rng) {
      const s = W10.situation(id), falsch = W10.ablenker(s, lp === 'F' || !s.grob ? 2 : 1, rng).map(x => x.satz);
      if (lp !== 'F' && s.grob) falsch.push(s.grob);
      const danach = s.gespraech[s.kern + 1] || s.gespraech[s.kern - 1];
      return { key: 'luecke:' + id, kind: 'luecke', answerType: 'component', wide: true, level, prompt: t('p.luecke'), say: s.gespraech.map(z => z.text || '').join(' '), spoken: t('p.luecke'),
        solution: s.satz, loesung: s.satz, data: { id, bild: s.bild, partner: s.partner, luecke: s.kern, grob: lp !== 'F' ? s.grob : null, choices: rng.shuffle([s.satz].concat(falsch)), woerter: [s.bild] },
        meta: { competence: 'redemittel' }, hints: hinweise(t(s.gespraech[s.kern + 1] ? 'h1.luecke' : 'h1.luecke.davor', { satz: danach.text }), s.satz) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: a === task.data.grob ? 'HOEFLICH' : 'SITUATION' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const s = W10.situation(task.data.id), box = h('div', { class: 'w10-gespraech' });
      const leiste = h('div', { class: 'w10-leiste' });
      if (stimme()) { const b = h('button', { type: 'button', class: 'btn w10-vorlesen', onclick: () => cur.dl.vorlesen(0) }); b.innerHTML = LA.icon('speaker'); b.append(h('span', { text: t('btn.gespraech') })); leiste.append(b); }
      stage.append(h('div', { class: 'w10-kopf' }, bild(task.data.bild, 'is-mini'), leiste), box);
      cur.dl = new LA.Dialog(box, { figuren: figuren(task.data.partner), zeilen: s.gespraech.map((z, i) => (i === task.data.luecke ? { wer: z.wer, text: null } : z)) });
    },
    input(entry, task, submit, ctx) {
      if (ctx && ctx.onLeave) { const dl = cur.dl; ctx.onLeave(() => dl.stop()); }      // Gespräch nicht über die nächste Aufgabe weiterlesen
      const i = task.data.luecke;
      cur.k = karten(entry, task.data.choices, submit, { onpick: c => cur.dl.setText(i, c), retry: () => cur.dl.setText(i, null), mark: k => { if (k === 'ok') richtigGesagt(task, i, task.solution); }, solution: tk => cur.dl.setText(i, tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 4 Höflich oder nicht? (N2) ---------- */
  const hoeflich = {
    pool: level => W10.hoeflichPool(level).map(s => s.id),
    make(id, level, lp, rng) {
      const s = W10.situation(id);
      return { key: 'hoeflich:' + id, kind: 'hoeflich', answerType: 'component', wide: true, level, prompt: t('p.hoeflich'), say: s.situation, spoken: t('p.hoeflich') + ' ' + s.situation,
        solution: s.satz, loesung: s.satz, data: { id, bild: s.bild, partner: s.partner, choices: rng.shuffle([s.satz, s.grob]), woerter: [s.bild] }, meta: { competence: 'hoeflich' },
        hints: hinweise(t('h1.hoeflich'), s.satz) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'HOEFLICH' }),
    praise: task => t('ok.hoeflich', { satz: task.loesung }),
    render: sagen.render,
    input: sagen.input,
    applyHint() {}
  };

  /* ---------- 5 Ich verstehe nicht: passend nachfragen ---------- */
  const nachfragen = {
    pool: () => W10.NACHFRAGEN.map(x => x.id),
    make(id, level, lp, rng) {
      const x = W10.NACHFRAGEN.find(n => n.id === id), fremd = rng.shuffle(W10.FREMD.slice())[0];
      const hoerbar = x.art !== 'leise' && x.art !== 'gehoert';
      return { key: 'nachfragen:' + id, kind: 'nachfragen', answerType: 'component', wide: true, level, prompt: t('p.nachfragen'), say: x.problem, spoken: t('p.nachfragen') + ' ' + x.problem,
        solution: x.richtig, loesung: x.richtig, data: { id, art: x.art, bild: x.bild, partner: x.partner, sagt: x.sagt, hoerbar, choices: rng.shuffle([x.richtig, x.falsch, fremd]), woerter: [x.bild] },
        meta: { competence: 'nachfragen' }, hints: hinweise(t('h1.nachfragen.' + x.art), x.richtig) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'SITUATION' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const d = task.data, box = h('div', { class: 'w10-gespraech' });
      const leiste = h('div', { class: 'w10-leiste' });
      if (stimme() && d.hoerbar) { const b = h('button', { type: 'button', class: 'btn w10-vorlesen', onclick: () => sprich(d.sagt, d.art === 'schnell' ? { rate: 1.7 } : undefined) }); b.innerHTML = LA.icon('speaker'); b.append(h('span', { text: t('btn.hoer') })); leiste.append(b); }
      stage.append(situationsBox(task, task.say, true), leiste, box);
      const gesagt = d.hoerbar ? d.sagt : '? ? ?';
      cur.dl = new LA.Dialog(box, { figuren: figuren(d.partner), zeilen: [{ wer: 'p', text: gesagt }, { wer: 'du', text: null }] });
      if (!d.hoerbar) cur.dl.markiere(0, 'is-unklar');
      if (d.art === 'schnell') cur.dl.markiere(0, 'is-schnell');
    },
    input(entry, task, submit) {
      cur.k = karten(entry, task.data.choices, submit, { onpick: c => cur.dl.setText(1, c), retry: () => cur.dl.setText(1, null), mark: k => { if (k === 'ok') richtigGesagt(task, 1, task.solution); }, solution: tk => cur.dl.setText(1, tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 6 Rollenspiel (frei, zu zweit): Kind A spricht „Du“, Kind B das Gegenüber; die App liest vor oder die Kinder sprechen ---------- */
  const gespielt = new Set();      // Stern einmal je Gespräch und Sitzung
  function rollenspiel(box, ctx) {
    const level = ctx.level || 1, lp = ctx.lp || 'S';
    const liste = W10.situationen(level, lp).length ? W10.situationen(level, lp) : W10.situationen(1, lp);
    const ruf = h('p', { class: 'w10-ruf', role: 'status' }), platz = h('div', { class: 'w10-rs-platz' });
    let laufend = () => {};
    if (ctx.onLeave) ctx.onLeave(() => laufend());      // beim Verlassen nicht weiter vorlesen
    box.classList.add('w10-rs');
    box.append(h('p', { class: 'free-hint', text: t('rs.hinweis') }), ruf, platz);
    const knopfMit = (icon, cls, text, onclick) => { const b = h('button', { type: 'button', class: 'btn ' + cls, onclick }); b.innerHTML = LA.icon(icon); b.append(h('span', { text })); return b; };

    function auswahl() {
      ruf.textContent = t('rs.wahl');
      platz.replaceChildren(h('div', { class: 'w10-rs-wahl' }, liste.map(s => h('button', { type: 'button', class: 'pick w10-rs-thema', 'data-wahl': s.id, 'aria-label': s.situation, onclick: () => spiel(s, false) },
        bild(s.bild), h('span', { class: 'w10-rs-titel', text: s.situation })))));
    }
    function spiel(s, getauscht) {
      const rolle = wer => (wer === 'du') !== getauscht ? 'A' : 'B';
      const name = wer => W10.FIGUREN[wer === 'du' ? 'du' : s.partner].name;
      let i = 0, appLiest = false, lauf = 0;
      laufend = () => { appLiest = false; lauf++; };
      const box2 = h('div', { class: 'w10-gespraech' });
      const dl = new LA.Dialog(box2, { figuren: figuren(s.partner), zeilen: s.gespraech });
      const rollen = h('p', { class: 'w10-rollen', text: t('rs.rollen', { a: name(getauscht ? 'p' : 'du'), b: name(getauscht ? 'du' : 'p') }) });
      const wer = h('p', { class: 'w10-wer-jetzt', role: 'status' });
      const modus = h('label', { class: 'w10-rs-modus' }, h('input', { type: 'checkbox', onchange: ev => { appLiest = ev.target.checked; if (appLiest) lies(); else lauf++; } }), h('span', { text: t('rs.applies') }));
      const lies = () => { const mein = ++lauf; sprich(s.gespraech[i].text, { onend: () => { if (mein !== lauf || !appLiest) return; if (i < s.gespraech.length - 1) { i++; zeige(); lies(); } else ende(); } }); };
      const weiter = knopfMit('play', 'btn-primary w10-rs-weiter', t('rs.weiter'), () => { lauf++; if (i < s.gespraech.length - 1) { i++; zeige(); if (appLiest) lies(); } else ende(); });
      const hoer = knopfMit('speaker', 'w10-rs-hoer', t('rs.hoer'), () => { if (appLiest) lies(); else { lauf++; sprich(s.gespraech[i].text); } });
      const leiste = h('div', { class: 'w10-leiste' }, stimme() ? hoer : null, weiter);
      const auf = aufnahmeAn() ? LA.recorder.button({ mode: 'rollenspiel', task: 'rollenspiel:' + s.id, q: s.situation, label: t('btn.aufnahme.rs') }) : null;
      function zeige() {
        dl.aktiv(i);
        const z = s.gespraech[i];
        wer.textContent = t('rs.jetzt', { kind: rolle(z.wer), name: name(z.wer) });
      }
      function ende() {
        lauf++;
        dl.aktiv(null);
        if (LA.speech && LA.speech.stop) LA.speech.stop();
        appLiest = false;
        const neuerStern = !gespielt.has(s.id);
        gespielt.add(s.id);
        const s0 = LA.shell && LA.shell.session; if (neuerStern && s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
        wer.textContent = t('rs.fertig');
        sprich(t('rs.fertig'));
        leiste.replaceChildren(knopfMit('again', 'btn-primary w10-rs-tauschen', t('rs.tauschen'), () => spiel(s, !getauscht)), knopfMit('back', 'w10-rs-anderes', t('rs.anderes'), auswahl));
      }
      ruf.textContent = s.situation;
      platz.replaceChildren(rollen, h('div', { class: 'w10-leiste' }, stimme() ? modus : null, auf), box2, wer, leiste);
      zeige();
    }
    auswahl();
  }

  /* ---------- Rahmen ---------- */
  function modus(id, f) {
    const gen = (level, lp, rng) => f.make(naechstes(id + '|' + level + '|' + lp, f.pool(level, lp), rng), level, lp, rng);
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
  const FORMEN = { sagen, ordnen, luecke, hoeflich, nachfragen };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  modes.rollenspiel = { free: rollenspiel };

  LA.app = { modes, W10: { FORMEN } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
