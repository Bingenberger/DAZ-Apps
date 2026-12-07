/* DaZ: neu – Präpositionen-Werkstatt W4 „Wo ist die Katze?“ (DAZ-LERNAPPS.md B3 W4): Wo ist die Katze? (hören → Bild), Leg es hin! (ausführen),
   Sag, wo es ist (Karte bzw. Präposition + Artikel), Wo? oder Wohin? (Dativ/Akkusativ), Versteckspiel (zu zweit, frei), Zimmer nach Plan (Profi).
   Szene nur aus BildWort-Bildern (Möbel, Dinge), Andockplätze und Sätze aus data.js (LA.w4). vor/hinter aus Betrachtersicht. */
(function (g) {
  'use strict';
  const LA = g.LA, W4 = LA.w4;
  const h = (...a) => LA.h(...a);
  const t = (k, v) => LA.t(k, v);
  const W = id => LA.woerter.get(id);
  const label = id => LA.woerter.label(id);
  const ARTIKEL = ['dem', 'der', 'den', 'die', 'das'];

  /* ---------- Aufgaben-Keime und Reihenfolge ---------- */
  const keimVon = k => [k.ding, k.praep, k.ort].concat(k.ort2 ? [k.ort2] : []).join('|');
  const ausKeim = s => { const [ding, praep, ort, ort2] = s.split('|'); return Object.assign({ ding, praep, ort }, ort2 ? { ort2 } : {}); };
  const platzId = k => k.praep + ':' + k.ort + (k.ort2 ? ':' + k.ort2 : '');
  const praepVon = pid => String(pid).split(':')[0];
  /** Artikel-Aufgaben: keine Verschmelzung (im/am/ins/ans), kein zwischen (zwei Artikel). */
  const mitArtikel = (k, fall) => k.praep !== 'zwischen' && !W4.verschmilzt(k, fall);
  const stapel = new WeakMap();
  function naechstes(sig, ids, rng) {
    let s = stapel.get(rng);
    if (!s || s.sig !== sig || !s.q.length) { s = { sig, q: rng.shuffle(ids.slice()) }; stapel.set(rng, s); }
    return s.q.shift();
  }
  /** Zwei Lagen, die beide stimmen können (Final W4): die Lücke zwischen zwei Möbeln ist auch neben jedem; über dem Bett ist auch an der Wand. */
  const konflikt = (a, b) => { const x = [a, b].sort().join('|'); return x === 'neben|zwischen' || x === 'an|ueber'; };
  const paareMit = ort => W4.PAARE.filter(p => p.includes(ort));
  /** Bildwahl in Stufe 1/2: zwei Möbel, damit mehrere Lagen mit Präpositionen der Stufe zur Wahl stehen (Final W4: sonst durch Raten lösbar). */
  const paarSzene = (k, level) => level <= 2 && k.ding !== 'bild' && k.praep !== 'zwischen' && paareMit(k.ort).length > 0;
  /** Szene zur Aufgabe: zwischen → beide Möbel; Bild → Möbel + Wand (an der Wand: Bett, Sofa oder Tisch dazu); Wahl in Stufe 1/2 → Paar; sonst das Möbel allein. */
  function szeneFuer(k, rng, level, wahl) {
    if (k.praep === 'zwischen') return [k.ort, k.ort2];
    if (k.ding === 'bild') return [k.ort === 'wand' ? rng.pick(['bett', 'sofa', 'tisch']) : k.ort, 'wand'];
    if (wahl && paarSzene(k, level)) return rng.pick(paareMit(k.ort)).slice();
    return [k.ort];
  }
  /** Platz prüfen: gleicher Platz richtig; gleiche Präposition an anderem Möbel → PRAEP_FALSCH; sonst Spiegel/falsch. */
  function pruefePlatz(gegeben, loesung) {
    if (gegeben === loesung) return { ok: true };
    if (!gegeben || praepVon(gegeben) === praepVon(loesung)) return { ok: false, errorCode: 'PRAEP_FALSCH' };
    return W4.pruefePraep(praepVon(gegeben), praepVon(loesung));
  }
  /** Drei Lagen derselben Szene: die Spiegel-Lage am selben Möbel, wenn es sie gibt; sonst zuerst Präpositionen der Stufe, verschiedene Präpositionen vor
      gleicher Präposition am anderen Möbel; nie eine zweite richtige Lesart (konflikt). */
  function lagen(k, pl, rng, level) {
    const sol = platzId(k), pr = W4.praepDer(level), out = [sol];
    const frei = rng.shuffle(pl.filter(p => p.id !== sol && !konflikt(p.praep, k.praep)));
    const sp = frei.find(p => p.praep === W4.SPIEGEL[k.praep] && p.ort === k.ort);
    if (sp) out.push(sp.id);
    const rang = p => (pr.includes(p.praep) ? 0 : 2) + (out.some(id => praepVon(id) === p.praep) ? 1 : 0);
    while (out.length < 3) {
      const rest = frei.filter(p => !out.includes(p.id));
      if (!rest.length) break;
      out.push(rest.reduce((a, b) => (rang(b) < rang(a) ? b : a)).id);
    }
    return rng.shuffle(out);
  }

  /* ---------- Bausteine ---------- */
  const stimme = () => !!(LA.speech && LA.speech.available && LA.speech.enabled);
  const nichtleser = () => !!(LA.shell && LA.shell.noread);
  const sprich = s => { if (stimme()) LA.speech.speak(s); };
  const pos = p => 'left:' + p.x + '%;top:' + p.y + '%;width:' + p.w + '%;height:' + p.h + '%';
  /** Möbel als Bilder in die Fläche (z unter „vor“, über „hinter“). */
  function moebel(box, sz) {
    for (const o of sz.orte) {
      const img = LA.symbol(W(o.id).bild, ''), [x, y, w, hh] = W4.INHALT[o.id] || [0, 0, 128, 128];
      if (img) img.style.cssText = 'left:' + (-x / w * 100) + '%;top:' + (-y / hh * 100) + '%;width:' + (12800 / w) + '%;height:' + (12800 / hh) + '%';
      box.append(h('span', { class: 'w4-moebel', 'data-ort': o.id, 'aria-hidden': 'true', style: pos(o) + ';z-index:' + W4.Z_MOEBEL }, img));
    }
  }
  /** Unbewegliches Bild der Szene mit Dingen an Plätzen: belegt = {ding: platzId}. */
  function bildSzene(orte, belegt, cls) {
    const sz = W4.szene(orte), pl = W4.plaetze(sz), box = h('div', { class: 'w4-szene' + (cls ? ' ' + cls : '') });
    moebel(box, sz);
    for (const [ding, pid] of Object.entries(belegt || {})) {
      const p = pl.find(x => x.id === pid);
      if (p) box.append(h('span', { class: 'w4-ding', 'data-ding': ding, 'aria-hidden': 'true', style: pos(p) + ';z-index:' + p.z }, LA.symbol(W(ding).bild, '')));
    }
    return box;
  }
  /** Szene zum Ziehen: Plätze als Ablagen (LA.Scene), Möbel als Kulisse. ohne(p): Platz weglassen. */
  function szeneAktiv(host, orte, dinge, onChange, ohne) {
    const sz = W4.szene(orte), pl = W4.plaetze(sz).filter(p => !(ohne && ohne(p)));
    const scene = new LA.Scene(host, { orte: pl.map(p => ({ id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, label: W4.ort(p, 'dat') })),
      dinge: dinge.map(id => ({ id, bild: W(id).bild, label: label(id) })), onChange });
    scene.el.classList.add('w4-sz');
    pl.forEach((p, i) => { scene.orte[i].el.style.zIndex = String(p.z); scene.orte[i].el.dataset.praep = p.praep; });
    moebel(scene.flaeche, sz);
    return scene;
  }
  const hoerKnopf = say => { const b = h('button', { type: 'button', class: 'btn w4-hoer', 'aria-label': t('btn.nochmal'), onclick: () => sprich(say) }); b.innerHTML = LA.icon('speaker'); return b; };
  /** Auswahlknöpfe (Bilder oder Wörter); zwei(): eine falsche Wahl ausblenden. */
  function knoepfe(entry, choices, submit, inhalt, opts) {
    const grid = h('div', { class: 'w4-wahl n' + choices.length + (opts && opts.cls ? ' ' + opts.cls : '') });
    let last = null;
    const bs = choices.map((c, i) => {
      const b = h('button', { type: 'button', class: 'pick w4-pick', 'data-wahl': String(c), 'aria-label': opts && opts.aria ? opts.aria(c, i) : String(c), onclick: () => { last = b; submit(c); } }, inhalt(c, i));
      grid.append(b);
      return b;
    });
    entry.append(grid);
    return {
      mark: k => { if (k === 'ok' && last) last.classList.add('is-ok'); },
      solution: tk => bs.forEach((b, i) => { b.hidden = false; b.classList.toggle('is-solution', choices[i] === tk.solution); }),
      lock: () => bs.forEach(b => { b.disabled = true; }),
      zwei: tk => { const falsch = bs.filter((b, i) => choices[i] !== tk.solution && !b.hidden); if (falsch.length > 1) falsch[0].hidden = true; }
    };
  }
  const hinweise = (h1, loesung, h1spoken) => [{ stage: 1, text: h1, spoken: h1spoken || h1, action: 'h1' }, { stage: 2, text: t('h2', { loesung }), action: 'h2' }];
  let cur = {};
  const rahmen = (stage, task) => { cur = { task }; const rd = stage.closest('.round'); if (rd) { rd.dataset.kind = task.kind; rd.dataset.sub = task.data.sub || ''; } };
  const satzZeile = text => h('p', { class: 'w4-satz', text });

  /* ---------- 1 Wo ist die Katze? (🔇): Satz hören → Bild mit der richtigen Lage ---------- */
  const wo = {
    pool: level => W4.kombis(level).filter(k => level > 2 || paarSzene(k, level) || k.ding === 'bild' || k.praep === 'zwischen').map(keimVon),
    make(keim, level, lp, rng) {
      const k = ausKeim(keim), szene = szeneFuer(k, rng, level, true), pl = W4.plaetze(W4.szene(szene)), say = W4.satzWo(k);
      return { key: 'wo:' + keim, kind: 'wo', answerType: 'component', wide: true, level, prompt: t('p.wo'), say, spoken: t('p.wo') + ' ' + say,
        solution: platzId(k), loesung: say, data: { k, szene, platz: { [k.ding]: platzId(k) }, choices: lagen(k, pl, rng, level) }, meta: { competence: 'verstehen' },
        hints: hinweise(t('h1.wo'), say) };
    },
    check: (task, a) => pruefePlatz(a, task.solution),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const box = h('div', { class: 'w4-hoerbox' }, hoerKnopf(task.say));
      if (!stimme()) box.append(satzZeile(task.say));
      stage.append(box);
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, submit, c => bildSzene(task.data.szene, { [task.data.k.ding]: c }, 'is-klein'), { aria: (c, i) => t('aria.bild', { n: i + 1 }), cls: 'is-bilder' });
      return cur.k;
    },
    applyHint(hint, task) { if (hint.action === 'h1') { cur.k.zwei(task); sprich(task.say); } }
  };

  /* ---------- 2 Leg es hin! (🔇): „Leg den Ball unter den Tisch.“ → Ding an den Platz ziehen ---------- */
  const legen = {
    pool: level => W4.kombis(level).map(keimVon),
    make(keim, level, lp, rng) {
      const k = ausKeim(keim), szene = szeneFuer(k, rng, level), pl = W4.plaetze(W4.szene(szene)).filter(p => !konflikt(p.praep, k.praep)), say = W4.satzWohin(k);
      return { key: 'legen:' + keim, kind: 'legen', answerType: 'component', wide: true, level, prompt: t('p.legen'), say, spoken: t('p.legen') + ' ' + say,
        solution: platzId(k), loesung: W4.satzWo(k), data: { k, szene, platz: { [k.ding]: platzId(k) }, choices: pl.map(p => p.id) }, meta: { competence: 'verstehen' },
        hints: hinweise(t('h1.legen', { praep: W4.WORT[k.praep] }), W4.satzWo(k)) };
    },
    check: (task, a) => pruefePlatz(a, task.solution),
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      const box = h('div', { class: 'w4-hoerbox is-zeile' }, hoerKnopf(task.say));
      if (!stimme() || !nichtleser()) box.append(satzZeile(task.say));
      stage.append(box);
    },
    input(entry, task, submit) {
      const ding = task.data.k.ding;
      cur.sz = szeneAktiv(entry, task.data.szene, [ding], v => { if (v[ding]) submit(v[ding]); }, p => !task.data.choices.includes(p.id));
      return {
        retry: () => cur.sz.setValue({}),
        solution: tk => { cur.sz.setValue({ [ding]: tk.solution }); cur.sz.highlight(tk.solution); },
        lock: () => cur.sz.lock()
      };
    },
    applyHint(hint, task) { if (hint.action === 'h1') { sprich(task.say); cur.sz.highlight(ding0(task)); } }
  };
  const ding0 = task => task.data.k.ding;

  /* ---------- 3 Sag, wo es ist: S1–S3 Karte („unter dem Tisch“), S4/S6 Präposition + Artikel („unter dem Tisch“) ---------- */
  const praepWahl = (k, rng) => {
    const out = [k.praep], sp = W4.SPIEGEL[k.praep];
    if (sp) out.push(sp);
    for (const p of rng.shuffle(['auf', 'unter', 'neben', 'hinter', 'vor', 'in', 'ueber'])) if (out.length < 3 && !out.includes(p)) out.push(p);
    return rng.shuffle(out);
  };
  const sagen = {
    pool: level => W4.kombis(level).filter(k => level <= 3 ? level > 2 || paarSzene(k, level) || k.ding === 'bild' || k.praep === 'zwischen' : mitArtikel(k, 'dat')).map(keimVon),
    make(keim, level, lp, rng) {
      const k = ausKeim(keim), szene = szeneFuer(k, rng, level, level <= 3), pl = W4.plaetze(W4.szene(szene)), satz = W4.satzWo(k);
      const base = { key: 'sagen:' + keim, kind: 'sagen', answerType: 'component', wide: true, level, say: satz, loesung: satz, meta: { competence: 'sagen' } };
      const vorne = satz.slice(0, satz.length - W4.ort(k, 'dat').length - 1).trimEnd();
      if (level <= 3) {
        const choices = lagen(k, pl, rng, level);
        return Object.assign(base, { prompt: t('p.sagen'), spoken: t('p.sagen'), solution: platzId(k), hints: hinweise(t('h1.sagen', { ding: label(k.ding) }), satz),
          data: { k, szene, sub: 'karte', platz: { [k.ding]: platzId(k) }, choices, karten: choices.map(c => W4.ort(pl.find(p => p.id === c), 'dat')), luecke: vorne + ' ___.' } });
      }
      return Object.assign(base, { prompt: t('p.sagen.art'), spoken: t('p.sagen.art'), solution: { praep: k.praep, art: W4.ART.dat[W(k.ort).genus] }, hints: hinweise(t('h1.dat'), satz),
        data: { k, szene, sub: 'artikel', platz: { [k.ding]: platzId(k) }, praeps: praepWahl(k, rng), artikel: ARTIKEL.slice(), luecke: vorne + ' ___ ___ ' + W(k.ort).wort + '.' } });
    },
    check(task, a) {
      if (task.data.sub === 'karte') return pruefePlatz(a, task.solution);
      if (!a || a.praep !== task.solution.praep) return W4.pruefePraep(a && a.praep, task.solution.praep);
      return W4.pruefeArtikel(a.art, task.data.k.ort, 'dat');
    },
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.zeile = satzZeile(task.data.luecke);
      stage.append(h('div', { class: 'w4-bildbox' }, bildSzene(task.data.szene, task.data.platz), cur.zeile));
    },
    input(entry, task, submit) {
      if (task.data.sub === 'karte') {
        cur.k = knoepfe(entry, task.data.choices, submit, (c, i) => h('span', { class: 'w4-karte', text: task.data.karten[i] }), { aria: (c, i) => task.data.karten[i], cls: 'is-karten' });
        return cur.k;
      }
      const wahl = { praep: null, art: null }, d = task.data;
      const zeige = () => { cur.zeile.textContent = d.luecke.replace('___', wahl.praep ? W4.WORT[wahl.praep] : '___').replace(/___(?= \S+\.$)/, wahl.art || '___'); };
      const reihe = (werte, feld, text) => h('div', { class: 'w4-reihe', 'data-feld': feld }, werte.map(w => h('button', { type: 'button', class: 'btn w4-wort', 'data-wert': w, text: text(w),
        onclick: ev => {
          wahl[feld] = w;
          ev.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('is-gewaehlt', b.dataset.wert === w));
          zeige();
          if (wahl.praep && wahl.art) submit({ praep: wahl.praep, art: wahl.art });
        } })));
      cur.reihen = [reihe(d.praeps, 'praep', w => W4.WORT[w]), reihe(d.artikel, 'art', w => w)];
      entry.append(h('div', { class: 'w4-reihen' }, cur.reihen));
      const alle = () => cur.reihen.flatMap(r => [...r.querySelectorAll('button')]);
      return {
        retry: () => { wahl.praep = wahl.art = null; alle().forEach(b => b.classList.remove('is-gewaehlt')); zeige(); },
        solution: tk => { Object.assign(wahl, tk.solution); alle().forEach(b => b.classList.toggle('is-solution', b.dataset.wert === tk.solution[b.parentNode.dataset.feld])); zeige(); },
        lock: () => alle().forEach(b => { b.disabled = true; })
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      if (task.data.sub === 'karte') return cur.k.zwei(task);
      const falsch = [...cur.reihen[1].querySelectorAll('button')].filter(b => b.dataset.wert !== task.solution.art && W4.ART.akk[W(task.data.k.ort).genus] !== b.dataset.wert);
      falsch.slice(0, 2).forEach(b => { b.hidden = true; });
    }
  };

  /* ---------- 4 Wo? oder Wohin? (N2): Artikel nach Wo? (Dativ) oder Wohin? (Akkusativ) ---------- */
  const FALL_STUFE = { 4: ['dat'], 5: ['akk'], 6: ['dat', 'akk'] };
  const wowohin = {
    pool: level => FALL_STUFE[level].flatMap(f => W4.kombis(level).filter(k => mitArtikel(k, f)).map(k => f + '|' + keimVon(k))),
    make(keim, level, lp, rng) {
      const [fall, ...rest] = keim.split('|'), k = ausKeim(rest.join('|')), szene = szeneFuer(k, rng, level), ge = W(k.ort).genus;
      const satz = fall === 'dat' ? W4.satzWo(k) : W4.satzWohin(k), frage = fall === 'dat' ? 'Wo?' : 'Wohin?';
      const luecke = frage + ' ' + satz.replace(W4.ort(k, fall), W4.WORT[k.praep] + ' ___ ' + W(k.ort).wort);
      const sol = W4.ART[fall][ge], anders = W4.ART[fall === 'dat' ? 'akk' : 'dat'][ge], dritt = ['der', 'die', 'das', 'dem', 'den'].find(x => x !== sol && x !== anders);
      return { key: 'wowohin:' + keim, kind: 'wowohin', answerType: 'component', wide: true, level, prompt: t('p.wowohin'), say: satz, spoken: t('p.wowohin') + ' ' + frage,
        solution: sol, loesung: satz, data: { k, fall, szene, sub: fall, platz: { [k.ding]: platzId(k) }, luecke, choices: rng.shuffle([sol, anders, dritt]) }, meta: { competence: 'fall' },
        hints: hinweise(t(fall === 'dat' ? 'h1.wo.fall' : 'h1.wohin.fall'), satz) };
    },
    check(task, a) { return W4.pruefeArtikel(a, task.data.k.ort, task.data.fall); },
    praise: task => t('ok.satz', { satz: task.loesung }),
    render(stage, task) {
      rahmen(stage, task);
      cur.zeile = satzZeile(task.data.luecke);
      stage.append(h('div', { class: 'w4-bildbox' }, bildSzene(task.data.szene, task.data.platz, task.data.fall === 'akk' ? 'is-wohin' : ''), cur.zeile));
    },
    input(entry, task, submit) {
      cur.k = knoepfe(entry, task.data.choices, a => { cur.zeile.textContent = task.data.luecke.replace('___', a); submit(a); }, c => h('span', { class: 'w4-karte', text: c }), { cls: 'is-karten' });
      return Object.assign({}, cur.k, {      // Final W4: falscher Artikel bleibt nicht im Satz stehen
        retry: () => { cur.zeile.textContent = task.data.luecke; },
        solution: tk => { cur.k.solution(tk); cur.zeile.textContent = tk.data.luecke.replace('___', tk.solution); }
      });
    },
    applyHint(hint, task) { if (hint.action === 'h1') cur.k.zwei(task); }
  };

  /* ---------- 6 Zimmer nach Plan (Profi): drei Sätze lesen → drei Dinge hinlegen ---------- */
  const plan = {
    pool: () => W4.PAARE.flatMap((p, i) => [0, 1, 2, 3].map(j => i + '|' + j)),
    make(keim, level, lp, rng) {
      const szene = W4.PAARE[Number(keim.split('|')[0])].concat('wand'), pl = W4.plaetze(W4.szene(szene));
      const dinge = rng.shuffle(Object.keys(W4.DINGE).filter(d => d !== 'bild')).slice(0, 3);
      if (rng.next() < 0.5) dinge[2] = 'bild';
      const frei = pl.slice(), ks = [];
      for (const ding of dinge) {
        const fuer = x => (ding === 'bild') === (x.praep === 'an' || x.praep === 'ueber') && !ks.some(k => konflikt(k.praep, x.praep));
        const passt = frei.filter(p => fuer(p) && !ks.some(k => k.praep === p.praep));
        const p = rng.pick(passt.length ? passt : frei.filter(fuer));
        frei.splice(frei.indexOf(p), 1);
        ks.push(Object.assign({ ding, praep: p.praep, ort: p.ort }, p.ort2 ? { ort2: p.ort2 } : {}));
      }
      const solution = Object.fromEntries(ks.map(k => [k.ding, platzId(k)])), saetze = ks.map(W4.satzWo), ziele = Object.values(solution);
      /* Ablagen: keine zweite richtige Lesart; die Lücke zwischen den Möbeln nur, wenn ein Satz sie braucht (Final W4). */
      const zonen = pl.filter(p => ziele.includes(p.id) || (ks.every(k => !konflikt(p.praep, k.praep)) && p.praep !== 'zwischen')).map(p => p.id);
      return { key: 'plan:' + ks.map(keimVon).join('/'), kind: 'plan', answerType: 'component', wide: true, level, prompt: t('p.plan'), say: saetze.join(' '), spoken: t('p.plan'),
        solution, loesung: saetze.join(' '), data: { ks, szene, saetze, platz: solution, zonen }, meta: { competence: 'plan' },
        hints: [{ stage: 1, text: t('h1.plan'), action: 'h1' }, { stage: 2, text: t('h2.plan'), action: 'h2' }] };      // Lösung zeigt das Bild (drei Sätze wären zu lang für die Sprechblase)
    },
    check(task, a) {
      for (const k of task.data.ks) { const r = pruefePlatz(a && a[k.ding], task.solution[k.ding]); if (!r.ok) return r; }
      return { ok: true };
    },
    praise: () => t('ok.plan'),
    render(stage, task) {
      rahmen(stage, task);
      stage.append(h('ol', { class: 'w4-plan' }, task.data.saetze.map(s => h('li', { text: s }))));
    },
    input(entry, task, submit) {
      const dinge = task.data.ks.map(k => k.ding);
      cur.sz = szeneAktiv(entry, task.data.szene, dinge, v => { if (dinge.every(d => v[d])) submit(v); }, p => !task.data.zonen.includes(p.id));
      return {
        retry: () => { const v = cur.sz.getValue(), keep = {}; for (const d of dinge) if (v[d] === task.solution[d]) keep[d] = v[d]; cur.sz.setValue(keep); },
        solution: tk => cur.sz.setValue(tk.solution),
        lock: () => cur.sz.lock()
      };
    },
    applyHint(hint, task) {
      if (hint.action !== 'h1') return;
      const v = cur.sz.getValue(), k = task.data.ks.find(x => v[x.ding] !== task.solution[x.ding]);
      if (k) cur.sz.highlight(k.ding);
    },
    brief: a => (a && typeof a === 'object' ? Object.entries(a).map(([d, p]) => d + '→' + (p || '?')).join(' ') : String(a))
  };

  /* ---------- 5 Versteckspiel (zu zweit, frei): A versteckt, B fragt mit Karten ---------- */
  const frage = (ding, p) => 'Ist ' + W4.dingNp(ding, 'nom') + ' ' + W4.ort(p, 'dat') + '?';
  /** Verstecke: ohne zwischen (wäre auch „neben“), ohne an/über (nur für das Bild). */
  const vsPlaetze = szene => W4.plaetze(W4.szene(szene)).filter(p => !['zwischen', 'an', 'ueber'].includes(p.praep));
  function verstecken(box) {
    const rng = LA.rng.mulberry32(Date.now() % 100000);
    const ruf = h('p', { class: 'w4-ruf', role: 'status' }), platz = h('div', { class: 'w4-vs-platz' }), knopf = h('div', { class: 'w4-vs-knopf' });
    const sag = text => { ruf.textContent = text; sprich(text); };
    const knopfMit = (icon, cls, text, onclick) => { const b = h('button', { type: 'button', class: 'btn ' + cls, onclick }); b.innerHTML = LA.icon(icon); b.append(h('span', { text })); return b; };
    let szene, ding, versteck;
    const ohne = p => !vsPlaetze(szene).some(x => x.id === p.id);
    function kindA() {
      versteck = null;
      sag(t('vs.a', { ding: W4.dingNp(ding, 'akk') }));
      platz.replaceChildren();
      const sz = szeneAktiv(platz, szene, [ding], v => { versteck = v[ding]; knopf.replaceChildren(versteck ? knopfMit('check', 'btn-primary w4-vs-fertig', t('vs.fertig'), kindB) : ''); }, ohne);
      sz.el.classList.add('is-verstecken');
      knopf.replaceChildren();
    }
    function kindB() {
      sag(t('vs.b'));
      const pl = vsPlaetze(szene);
      platz.replaceChildren(bildSzene(szene, {}, 'is-vs'), h('div', { class: 'w4-fragen' }, pl.map(p => h('button', { type: 'button', class: 'btn w4-frage', 'data-platz': p.id, text: frage(ding, p),
        onclick: ev => {
          const b = ev.currentTarget;
          if (p.id !== versteck) { b.disabled = true; b.classList.add('is-nein'); sag(t('vs.nein')); return; }
          sag(t('vs.ja', { satz: W4.satzWo(Object.assign({ ding }, p)) }));
          platz.replaceChildren(bildSzene(szene, { [ding]: versteck }, 'is-vs'));
          const s0 = LA.shell && LA.shell.session; if (s0 && s0.pdata) { s0.pdata.stars += 1; LA.shell.save(); }
          knopf.replaceChildren(knopfMit('play', 'btn-primary', t('vs.neu'), neu));
        } }))));
      knopf.replaceChildren();
    }
    function neu() { szene = rng.pick(W4.PAARE); ding = rng.pick(Object.keys(W4.DINGE).filter(d => d !== 'bild')); kindA(); }
    box.classList.add('w4-vs');
    box.append(h('p', { class: 'free-hint', text: t('vs.hinweis') }), ruf, platz, knopf);
    neu();
  }

  /* ---------- Rahmen: Modus aus einer Form ---------- */
  function modus(id, f) {
    const gen = (level, lp, rng) => f.make(naechstes(id + '|' + level, f.pool(level, lp), rng), level, lp, rng);
    return {
      make: f.make, check: f.check, render: f.render, input: f.input, applyHint: f.applyHint, praise: f.praise,
      generate: gen,
      variant: (task, rng, lp) => gen(task.level, lp, rng),
      example: (level, lp, rng) => f.make(f.pool(level, lp)[0], level, lp, rng),
      label: task => task.loesung,
      brief: f.brief || (a => (a && typeof a === 'object' ? JSON.stringify(a) : String(a))),
      resultText: sum => t('res.' + sum.stars)
    };
  }

  const FORMEN = { wo, legen, sagen, wowohin, plan };
  const modes = {};
  for (const m of LA.data.manifest.modes || []) if (FORMEN[m.id]) modes[m.id] = modus(m.id, FORMEN[m.id]);
  modes.verstecken = { free: verstecken };

  LA.app = { modes, W4: { FORMEN, frage, vsPlaetze, pruefePlatz, bildSzene } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
