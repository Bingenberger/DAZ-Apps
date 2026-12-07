/* DaZ: neu – Adjektiv-Werkstatt W7 „Wie ist es?“ (DAZ-LERNAPPS.md B3 W7): Lies und male (Farben), Gegensatz-Paare, Wie ist es? (prädikativ),
   Rätsel, Wer ist größer? (Steigerung), Der rote Ball (Endungen nach der/ein), Rätsel für Partner (Profi, frei zu zweit).
   Keine eigenen Zeichnungen: Malen färbt ein graues BildWort-Bild, „Wer ist größer?“ zeigt dasselbe Bild in drei Größen. */
(function (g) {
  'use strict';
  const LA = g.LA, W7 = LA.w7;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const wort = id => W(id).wort;
  const label = id => LA.woerter.label(id);
  const gross = x => x.charAt(0).toUpperCase() + x.slice(1);
  const ADJ = () => (LA.data.manifest.woerter || []).filter(id => W(id) && W(id).wortart === 'adjektiv');
  const n1 = (lp, id) => lp !== 'F' || W(id).niveau === 1;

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
  const sprich = s => { if (stimme()) LA.speech.speak(s); };
  /** Bild zum Malen: grau; mit Farbe gefärbt (Farbschicht mit dem Bild als Maske). */
  function malBild(nomen, farbe, cls) {
    const box = h('span', { class: 'w7-mal' + (cls ? ' ' + cls : '') }), img = LA.symbol(W(nomen).bild, '');
    if (img) box.append(img);
    const schicht = h('span', { class: 'w7-farbe', 'aria-hidden': 'true' });
    // nur eingebettete Bilder (data:) als Maske – keine Netzzugriffe
    if (img && /^data:/.test(img.src)) { schicht.style.webkitMaskImage = schicht.style.maskImage = 'url("data:' + img.src.slice(5) + '")'; }
    box.append(schicht);
    box.faerbe = f => { box.classList.toggle('is-bunt', !!f); schicht.style.background = f ? W7.FARBE_HEX[f] : ''; if (f) box.dataset.farbe = f; else delete box.dataset.farbe; };
    box.faerbe(farbe);
    return box;
  }
  const bild = (id, cls) => h('span', { class: 'w7-bild' + (cls ? ' ' + cls : '') }, LA.symbol(W(id).bild, ''));
  const hoerKnopf = say => { const b = h('button', { type: 'button', class: 'btn w7-hoer', 'aria-label': t('btn.nochmal'), onclick: () => sprich(say) }); b.innerHTML = LA.icon('speaker'); return b; };
  function knoepfe(entry, choices, submit, inhalt, opts) {
    const grid = h('div', { class: 'w7-wahl n' + choices.length + (opts && opts.cls ? ' ' + opts.cls : '') });
    let last = null;
    const bs = choices.map((c, i) => {
      const b = h('button', { type: 'button', class: 'pick w7-pick', 'data-wahl': String(c), 'aria-label': opts && opts.aria ? opts.aria(c, i) : String(c), onclick: () => { last = b; if (opts && opts.onpick) opts.onpick(c); submit(c); } }, inhalt(c, i));
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
      retry: () => { if (opts && opts.retry) opts.retry(); },
      solution: tk => { bs.forEach((b, i) => { b.hidden = false; b.classList.toggle('is-solution', choices[i] === tk.solution); }); if (opts && opts.solution) opts.solution(tk); },
      lock: () => bs.forEach(b => { b.disabled = true; }),
      zwei: tk => { const falsch = bs.filter((b, i) => choices[i] !== tk.solution && !b.hidden); falsch.slice(0, falsch.length - 1).forEach(b => { b.hidden = true; }); }
    };
  }
  const hinweise = (h1, loesung, h1spoken) => [{ stage: 1, text: h1, spoken: h1spoken || h1, action: 'h1' }, { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task }; const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } };
  const satzZeile = text => h('p', { class: 'w7-satz', text });
  const ist = (nomen, adj) => gross(label(nomen)) + ' ist ' + wort(adj) + '.';
  const farbKnopf = f => h('span', { class: 'w7-farbknopf' }, h('span', { class: 'w7-klecks', style: 'background:' + W7.FARBE_HEX[f] }), h('span', { class: 'w7-farbwort', text: wort(f) }));

  /* ---------- 1 Lies und male (S1 Farben): „Der Ball ist rot.“ → Farbe wählen, das Bild wird bunt ---------- */
  const male = {
    pool: (level, lp) => W7.MAL_NOMEN.filter(n => n1(lp, n)).flatMap(n => (lp === 'F' ? W7.FARBEN_N1 : W7.FARBEN).map(f => n + '|' + f)),
    make(keim, level, lp, rng) {
      const [nomen, farbe] = keim.split('|'), satz = ist(nomen, farbe);
      const andere = rng.shuffle((lp === 'F' ? W7.FARBEN_N1 : W7.FARBEN).filter(f => f !== farbe)).slice(0, lp === 'F' ? 3 : 5);
      const prompt = t(nichtleser() ? 'p.male.nl' : 'p.male');
      return { key: 'male:' + keim, kind: 'male', answerType: 'component', wide: true, level, prompt, say: satz, spoken: prompt + ' ' + satz, solution: farbe, loesung: satz,
        data: { nomen, farbe, choices: rng.shuffle([farbe].concat(andere)), woerter: [nomen, farbe] }, meta: { competence: 'benennen' }, hints: hinweise(t('h1.male'), satz) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.mal = malBild(task.data.nomen, null, 'is-gross');
      const box = h('div', { class: 'w7-malbox' }, cur.mal, h('div', { class: 'w7-satzbox' }, hoerKnopf(task.say), nichtleser() && stimme() ? null : satzZeile(task.say)));
      stage.append(box);
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, farbKnopf, { aria: f => wort(f), cls: 'is-farben', onpick: f => cur.mal.faerbe(f), retry: () => cur.mal.faerbe(null), solution: tk => cur.mal.faerbe(tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(task.say); } }
  };

  /* ---------- 2 Gegensatz-Paare (🔇): Wort hören und Bild sehen → Gegenteil wählen ---------- */
  const gegensatz = {
    pool: (level, lp) => W7.paare(lp).flat(),
    make(adj, level, lp, rng) {
      const geg = W7.gegenteil(adj), n = level >= 3 && lp === 'S' ? 4 : 3;
      const andere = rng.shuffle(W7.paare(lp).flat().filter(x => x !== adj && x !== geg)).slice(0, n - 1);
      const loesung = wort(adj) + ' – ' + wort(geg);
      return { key: 'gegensatz:' + adj, kind: 'gegensatz', answerType: 'component', wide: true, level, prompt: t('p.gegensatz'), say: wort(adj), spoken: t('p.gegensatz') + ' ' + wort(adj),
        solution: geg, loesung, data: { adj, choices: rng.shuffle([geg].concat(andere)), woerter: [adj, geg].concat(andere) }, meta: { competence: 'gegensatz' },
        hints: hinweise(t('h1.gegensatz', { wort: wort(adj) }), loesung) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'ADJ_GEGENSATZ' }),
    praise: task => t('ok.satz', { satz: task.loesung + '.' }),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(h('div', { class: 'w7-gegenbox' }, bild(task.data.adj, 'is-gross'), h('div', { class: 'w7-satzbox' }, hoerKnopf(task.say), nichtleser() && stimme() ? null : satzZeile(task.say))));
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => bild(c), { aria: (c, i) => t('aria.bild', { n: i + 1 }), cls: 'is-bilder' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(task.say); } }
  };

  /* ---------- 3 Wie ist es? (S3, prädikativ): „Der Elefant ist ___.“ ---------- */
  /* Ablenker: das Gegenteil (wenn es sicher nicht zutrifft; „sauer“ nie – Äpfel und Erdbeeren können sauer sein) und Farben, die das Bild nicht hat. */
  const satzAblenker = (nomen, merkmal, lp, rng) => {
    const mm = W7.MERKMALE[nomen], out = [], geg = W7.gegenteil(merkmal);
    if (geg && geg !== 'sauer' && !W7.sichtbar(nomen, geg) && n1(lp, geg)) out.push(geg);
    for (const f of rng.shuffle((lp === 'F' ? W7.FARBEN_N1 : W7.FARBEN).filter(f => !W7.sichtbar(nomen, f)))) if (out.length < 2) out.push(f);
    return out;
  };
  const satz = {
    pool: (level, lp) => Object.keys(W7.MERKMALE).filter(n => n1(lp, n)).flatMap(n => W7.MERKMALE[n].filter(m => n1(lp, m)).map(m => n + '|' + m)),
    make(keim, level, lp, rng) {
      const [nomen, merkmal] = keim.split('|'), s = ist(nomen, merkmal), abl = satzAblenker(nomen, merkmal, lp, rng);
      return { key: 'satz:' + keim, kind: 'satz', answerType: 'component', wide: true, level, prompt: t('p.satz'), say: s, spoken: t('p.satz'), solution: merkmal, loesung: s,
        data: { nomen, merkmal, luecke: gross(label(nomen)) + ' ist ___.', choices: rng.shuffle([merkmal].concat(abl)), woerter: [nomen, merkmal].concat(abl) }, meta: { competence: 'benennen' },
        hints: hinweise(t('h1.satz'), s) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: a === W7.gegenteil(task.solution) ? 'ADJ_GEGENSATZ' : 'WORT_VERWECHSELT' }),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.zeile = satzZeile(task.data.luecke);
      stage.append(h('div', { class: 'w7-bildbox' }, bild(task.data.nomen, 'is-gross'), cur.zeile));
    },
    input(entry, task, submit) {
      const zeige = a => { cur.zeile.textContent = a ? task.data.luecke.replace('___', wort(a)) : task.data.luecke; };
      cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w7-karte', text: wort(c) }), { aria: c => wort(c), cls: 'is-karten', onpick: zeige, retry: () => zeige(null), solution: tk => zeige(tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 4 Rätsel (N2, Lesen): „Es ist rund und rot. Was ist es?“ ---------- */
  const raetselText = mm => 'Es ist ' + wort(mm[0]) + ' und ' + wort(mm[1]) + '.';
  /** Partner-Rätsel: „passt auch zu einem anderen Bild“ prüft auch, was im Bild zu sehen ist. */
  const passt = (nomen, mm) => mm.every(m => W7.MERKMALE[nomen].includes(m));
  const mehrdeutig = (bilder, geheim, mm) => bilder.some(n => n !== geheim && mm.every(m => W7.sichtbar(n, m)));
  const raetsel = {
    pool: (level, lp) => W7.raetselNomen(lp),
    make(nomen, level, lp, rng) {
      const r = W7.raetsel(rng, lp, nomen), text = raetselText(r.merkmale) + ' ' + t('raetsel.frage'), abl = W7.ablenkerNomen(nomen, r.merkmale, 2, rng, lp);
      const loesung = raetselText(r.merkmale) + ' ' + t('raetsel.loesung', { np: label(nomen) });
      return { key: 'raetsel:' + nomen + ':' + r.merkmale.join('+'), kind: 'raetsel', answerType: 'component', wide: true, level, prompt: t('p.raetsel'), say: text, spoken: t('p.raetsel'),
        solution: nomen, loesung, data: { nomen, merkmale: r.merkmale, text, choices: rng.shuffle([nomen].concat(abl)), woerter: [nomen].concat(r.merkmale, abl) }, meta: { competence: 'benennen' },
        hints: hinweise(t('h1.raetsel'), loesung) };
    },
    check: (task, a) => (a === task.solution ? { ok: true } : { ok: false, errorCode: 'WORT_VERWECHSELT' }),
    praise: task => t('ok.raetsel', { np: label(task.solution) }),
    render(stage, task) { rahmen(stage, task); stage.append(h('div', { class: 'w7-raetselbox' }, h('p', { class: 'w7-raetsel', text: task.data.text }))); },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => bild(c), { aria: (c, i) => t('aria.bild', { n: i + 1 }), cls: 'is-bilder' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 5 Wer ist größer? (N2, S4): Bilder in drei Größen; Formen „groß – größer – am größten“ ---------- */
  const STEIG_NOMEN = W7.MAL_NOMEN.concat(['apfel', 'maus', 'schaf']);
  const FRAGEN = { groesste: ['l', 3, 'am größten'], kleinste: ['s', 3, 'am kleinsten'], groesser: ['l', 2, 'größer'], kleiner: ['s', 2, 'kleiner'] };
  const welch = id => ({ m: 'Welcher', f: 'Welche', n: 'Welches' })[W(id).genus];
  const steigern = {
    pool: () => STEIG_NOMEN.flatMap(n => Object.keys(FRAGEN).map(f => 'bild|' + n + '|' + f))
      .concat(W7.STEIGBAR.flatMap(a => ['form|' + a + '|1', 'form|' + a + '|2'])),
    make(keim, level, lp, rng) {
      const [sub, x, y] = keim.split('|'), base = { key: 'steigern:' + keim, kind: 'steigern', answerType: 'component', wide: true, level, meta: { competence: 'vergleichen' } };
      if (sub === 'bild') {
        const [sol, n, wie] = FRAGEN[y], frage = welch(x) + ' ' + wort(x) + ' ist ' + wie + '?';
        const loesung = ({ m: 'Dieser', f: 'Diese', n: 'Dieses' })[W(x).genus] + ' ' + wort(x) + ' ist ' + wie + '.';
        return Object.assign(base, { prompt: frage, say: frage, spoken: frage, solution: sol, loesung,
          data: { sub, nomen: x, frage: frage, choices: rng.shuffle(n === 3 ? ['s', 'm', 'l'] : ['s', 'l']), woerter: [x] }, hints: hinweise(t('h1.steigern.bild'), loesung) });
      }
      const st = Number(y), formen = W7.steigerung(x), sol = formen[st], luecke = formen.map((f, i) => (i === st ? '___' : f)).join(' – ');
      return Object.assign(base, { prompt: t('p.steigern.form'), say: formen.join(' – '), spoken: t('p.steigern.form'), solution: sol, loesung: formen.join(' – '),
        data: { sub, adj: x, st, luecke, choices: rng.shuffle([sol].concat(W7.steigFehler(x, st))), woerter: [x] }, hints: hinweise(t('h1.steigern.form'), formen.join(' – ')) });
    },
    check(task, a) {
      if (a === task.solution) return { ok: true };
      if (task.data.sub === 'bild' && a !== 'm') return { ok: false, errorCode: 'ADJ_GEGENSATZ' };
      return { ok: false, errorCode: 'ADJ_STEIG' };
    },
    praise: task => t('ok.satz', { satz: task.loesung + (task.data.sub === 'form' ? '.' : '') }),      // Bild: „Dieser Ball ist am größten.“ (Bilder gemischt – keine Richtungsangabe)
    render(stage, task) {
      rahmen(stage, task);
      if (task.data.sub === 'form') { cur.zeile = satzZeile(task.data.luecke); stage.append(h('div', { class: 'w7-bildbox' }, bild(task.data.adj, 'is-gross'), cur.zeile)); }
    },
    input(entry, task, submit) {
      if (task.data.sub === 'bild') {
        cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w7-groesse is-' + c }, LA.symbol(W(task.data.nomen).bild, '')), { aria: (c, i) => t('aria.bild', { n: i + 1 }), cls: 'is-groessen' });
        return cur.k;
      }
      const zeige = a => { cur.zeile.textContent = task.data.luecke.replace('___', a || '___'); };
      cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w7-karte', text: c }), { cls: 'is-karten', onpick: zeige, retry: () => zeige(null), solution: tk => zeige(tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 6 Der rote Ball (N2): S5 nach der/die/das, S6 nach ein/eine; Nominativ („Das ist …“) und Akkusativ („Ich male …“) ---------- */
  const endung = {
    pool: (level, lp) => W7.MAL_NOMEN.flatMap(n => W7.END_FARBEN.flatMap(f => ['nom', 'akk'].map(k => n + '|' + f + '|' + k))),
    make(keim, level, lp, rng) {
      const [nomen, farbe, kasus] = keim.split('|'), art = level === 5 ? 'best' : 'unbest', sol = LA.grammatik.adjEndung(W(nomen).genus, kasus, art);
      const vorne = t(kasus === 'nom' ? 'end.nom' : 'end.akk'), np = W7.adjNp(nomen, farbe, kasus, art);
      const luecke = vorne + ' ' + np.replace(wort(farbe) + sol + ' ', wort(farbe) + '___ ') + '.', loesung = vorne + ' ' + np + '.';
      return { key: 'endung:' + keim + ':' + art, kind: 'endung', answerType: 'component', wide: true, level, prompt: t('p.endung'), say: loesung, spoken: t('p.endung'), solution: sol, loesung,
        data: { nomen, farbe, kasus, art, luecke, choices: W7.ENDUNGEN.slice(), woerter: [nomen, farbe] }, meta: { competence: 'endung' },
        hints: hinweise(t(art === 'best' ? 'h1.endung.best' : 'h1.endung.unbest'), loesung) };
    },
    check: (task, a) => W7.pruefeEndung(a, task.data.nomen, task.data.kasus, task.data.art),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.zeile = satzZeile(task.data.luecke);
      stage.append(h('div', { class: 'w7-bildbox' }, malBild(task.data.nomen, task.data.farbe, 'is-gross'), cur.zeile));
    },
    input(entry, task, submit) {
      const zeige = a => { cur.zeile.textContent = task.data.luecke.replace('___', a || '___'); };
      cur.k = knoepfe(entry, task.data.choices, submit, c => h('span', { class: 'w7-karte', text: '-' + c }), { aria: c => '-' + c, cls: 'is-endungen', onpick: zeige, retry: () => zeige(null), solution: tk => zeige(tk.solution) });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 7 Rätsel für Partner (Profi, frei): A wählt ein Bild und zwei Karten, B rät ---------- */
  function profi(box) {
    const rng = LA.rng.mulberry32(Date.now() % 100000);
    const ruf = h('p', { class: 'w7-ruf', role: 'status' }), platz = h('div', { class: 'w7-pr-platz' }), knopf = h('div', { class: 'w7-pr-knopf' });
    const sag = text => { ruf.textContent = text; sprich(text); };
    const knopfMit = (icon, cls, text, onclick) => { const b = h('button', { type: 'button', class: 'btn ' + cls, onclick }); b.innerHTML = LA.icon(icon); b.append(h('span', { text })); return b; };
    let bilder, geheim, karten;
    function kindA() {
      geheim = null; karten = [];
      sag(t('pr.a'));
      const mm = [...new Set(bilder.flatMap(n => W7.raetselMerkmale(n, 'S')))];
      const zeile = h('p', { class: 'w7-satz w7-pr-text', text: '' });
      const bildReihe = h('div', { class: 'w7-wahl n4 is-bilder' }, bilder.map(n => h('button', { type: 'button', class: 'pick w7-pick w7-pr-bild', 'data-wahl': n, 'aria-label': wort(n),
        onclick: ev => { geheim = n; bildReihe.querySelectorAll('button').forEach(b => b.classList.toggle('is-gewaehlt', b === ev.currentTarget)); pruefe(); } }, bild(n))));
      const kartenReihe = h('div', { class: 'w7-reihe' }, rng.shuffle(mm).map(m => h('button', { type: 'button', class: 'btn w7-wort w7-pr-karte', 'data-wahl': m, text: wort(m),
        onclick: ev => {
          const b = ev.currentTarget;
          if (karten.includes(m)) karten = karten.filter(x => x !== m); else if (karten.length < 2) karten.push(m);
          kartenReihe.querySelectorAll('button').forEach(x => x.classList.toggle('is-gewaehlt', karten.includes(x.dataset.wahl)));
          void b; pruefe();
        } })));
      function pruefe() {
        zeile.textContent = karten.length === 2 ? raetselText(karten) : '';
        knopf.replaceChildren();
        if (!geheim || karten.length < 2) return;
        if (!passt(geheim, karten)) return sag(t('pr.passtnicht'));
        if (mehrdeutig(bilder, geheim, karten)) return sag(t('pr.mehr'));
        sag(t('pr.gut'));
        knopf.append(knopfMit('check', 'btn-primary w7-pr-fertig', t('pr.fertig'), kindB));
      }
      platz.replaceChildren(bildReihe, kartenReihe, zeile);
      knopf.replaceChildren();
    }
    function kindB() {
      const text = raetselText(karten);
      sag(t('pr.b') + ' ' + text);
      platz.replaceChildren(h('p', { class: 'w7-raetsel', text: text + ' ' + t('raetsel.frage') }), h('div', { class: 'w7-wahl n4 is-bilder' }, rng.shuffle(bilder.slice()).map(n => h('button', { type: 'button', class: 'pick w7-pick w7-pr-rate', 'data-wahl': n, 'aria-label': wort(n),
        onclick: ev => {
          if (n !== geheim) { ev.currentTarget.disabled = true; sag(t('pr.nein')); return; }
          sag(t('pr.richtig', { np: label(n) }));
          platz.querySelectorAll('.w7-pr-rate').forEach(b => { b.disabled = true; });
          const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
          knopf.replaceChildren(knopfMit('play', 'btn-primary', t('pr.neu'), neu));
        } }, bild(n)))));
      knopf.replaceChildren();
    }
    function neu() { bilder = rng.shuffle(W7.raetselNomen('S')).slice(0, 4); kindA(); }
    box.classList.add('w7-pr');
    box.append(h('p', { class: 'free-hint', text: t('pr.hinweis') }), ruf, platz, knopf);
    neu();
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
  const FORMEN = { male, gegensatz, satz, raetsel, steigern, endung };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  modes.profi = { free: profi };
  void ADJ;

  LA.app = { modes, W7: { FORMEN, raetselText, passt, malBild } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
