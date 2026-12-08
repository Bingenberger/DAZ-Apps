/* DaZ: neu – E2E-Test der Themenkiste K0 Arbeitsanweisungen: node tests/e2e_k0.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; Lernzyklus-Sperre der Mini-Aufgaben; je Rundenübung eine Runde N2 und N1
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig), „Lies und mach“ fehlt; Mini-Aufgaben mit allen Werkzeugen (Spur auf dem Blatt, Linie beim
   Verbinden, ohne Werkzeug wackelt die Leiste, Hilfe 1 lässt das richtige Werkzeug wackeln); Satzstreifen mit trennbarem Verb (KLAMMER_OFFEN);
   Lückensatz mit Verb (KONJ_INF); Bildkarte eines Verbs mit Anweisung auf der Rückseite; Lehrkraft: keine Einstellung „Lies und mach“;
   Nichtleser mit / ohne Stimme; Info-Seite; Layout in vier Formaten (mit --shots); Dateigröße < 1 MB. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'k0_arbeitsanweisungen.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const RUNDEN = ['hoeren', 'lesen', 'einsviele', 'stimmt', 'wasistdas', 'artikel', 'silben', 'merkwort', 'blitz', 'luecke', 'saetze', 'blatt', 'text', 'passtnicht'];

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.round.task; return t && { kind: t.kind, sub: t.data.sub || null, id: t.data.id, solution: t.solution, rep: !!t.rep, wh: t.wh || 0, data: t.data, key: t.key }; });
const bubble = page => page.locator('.bubble-text').textContent();
async function weiter(page) {
  try { await page.locator('.confirm-box .btn-go').click({ timeout: 8000 }); }
  catch (e) { await page.screenshot({ path: path.join(__dirname, 'screenshots', 'k0_haengt.png') }); console.log('  HÄNGT:', await page.evaluate(() => JSON.stringify({ t: LA.shell.round && LA.shell.round.task && LA.shell.round.task.key, b: document.querySelector('.bubble-text') && document.querySelector('.bubble-text').textContent }))); throw e; }
}
const sichtbarePicks = page => page.locator('.entry .pick:visible:not([disabled])');
async function tippe(page, text) {      // Umlaute über die Bildschirmtastatur (Playwright schickt „ä“ ohne keydown)
  for (let i = 0; i < 30; i++) await page.keyboard.press('Backspace');
  for (const c of text) {
    const taste = page.locator('.kb-letter[data-k="' + c.toLowerCase() + '"]');
    if (/[äöüß]/i.test(c) && await taste.count()) { if (c !== c.toLowerCase()) await page.locator('.kb-shift, .kb-key', { hasText: '⇧' }).first().click(); await taste.first().click(); await page.evaluate(() => document.activeElement && document.activeElement.blur()); }
    else await page.keyboard.type(c);
  }
  await page.keyboard.press('Enter');
}
async function legeReihe(page, order) {
  for (const [p, i] of order.entries()) { await page.locator('.entry .ss-karte[data-i="' + i + '"]').click(); await page.locator('.entry .ss-platz').nth(p).click(); }
}
const falscheReihe = sol => sol.slice(1).concat(sol.slice(0, 1));
/** Eine Antwort geben – richtig oder falsch – über die Bedienelemente der jeweiligen Form. */
async function answer(page, t, right) {
  const k = t.kind, sub = t.sub;
  const keyboard = (k === 'wasistdas' && sub === 'tippen') || (k === 'einsviele' && sub === 'tippen') || k === 'merkwort' || (k === 'luecke' && sub === 'tippen');
  if (k === 'saetze' || (k === 'silben' && sub === 'legen') || (k === 'text' && sub === 'reihe')) {
    for (let i = 0; i < 8 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) {      // gelegte Karten zurück: Karte antippen, dann den Vorrat
      await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } });
    }
    const sol = Array.isArray(t.solution) ? t.solution : [...Array(await page.locator('.entry .ss-karte').count()).keys()];      // Silben legen: Lösung ist das Wort
    return legeReihe(page, right ? sol : falscheReihe(sol));
  }
  if (k === 'artikel') {
    const z = right ? t.solution : await page.locator('.garage:visible:not([data-z="' + t.solution + '"])').first().getAttribute('data-z');
    await page.locator('.art-chip').click();
    return page.locator('.garage[data-z="' + z + '"]').click();
  }
  if (k === 'wasistdas' && sub === 'selbst') {
    if (await page.locator('.selbst-box .btn-primary').count()) await page.locator('.selbst-box .btn-primary').click();
    return page.locator(right ? '.selbst-gut' : '.selbst-nochmal').click();
  }
  if (k === 'blatt') {                                     // Mini-Aufgaben: Werkzeug wählen, Ziel antippen (verbinden: Wort, dann Bild)
    const s = t.solution, aktion = right ? s.aktion : t.data.werkzeuge.find(a => a !== s.aktion);
    await page.locator('.blatt-wz[data-aktion="' + aktion + '"]').click();
    if (aktion === 'verbinden') { await page.locator('.blatt-zeile[data-id="' + s.ziel + '"]').click(); return page.locator('.blatt-bild[data-id="' + s.ziel + '"]').click(); }
    return page.locator((aktion === 'unterstreichen' || aktion === 'ankreuzen' ? '.blatt-zeile' : '.blatt-bild') + '[data-id="' + s.ziel + '"]').click();
  }
  if (k === 'liesmach') {
    const s = t.solution;
    if (s.ort) {
      const ding = right ? s.ding : t.data.dinge.find(d => d !== s.ding);
      await page.locator('.sz-ding[data-id="' + ding + '"]').click();
      return page.locator('.sz-ort[data-id="' + s.ort + '"]').click();
    }
    await page.locator('.sz-ding[data-id="' + s.ding + '"]').click();
    return page.locator('.farb-knopf[data-farbe="' + (right ? s.farbe : ['blau', 'rot', 'gelb', 'grün'].find(f => f !== s.farbe)) + '"]').click();
  }
  if (k === 'passtnicht') {
    if (!right) return page.locator('.entry .pick:not([data-id="' + t.solution.wort + '"])').first().click();
    await page.locator('.entry .pick[data-id="' + t.solution.wort + '"]').click();
    return page.locator('.pn-grund[data-grund="' + t.solution.grund + '"]').click();
  }
  if (keyboard) {
    if (k === 'merkwort' && await page.locator('.merk-go').count()) await page.locator('.merk-go').click();
    let wort = String(t.solution);
    if (k === 'wasistdas') { const [art, ...rest] = wort.split(' '); await page.locator('.art-knopf', { hasText: new RegExp('^' + art + '$') }).click(); wort = rest.join(' '); }
    if (k === 'luecke' && t.data.verb) { /* Verb: nur tippen */ } else if (k === 'luecke') {
      const tl = t.data.teil;
      if (tl.art !== 'ohne') { const [art, ...rest] = wort.split(' '); await page.locator('.art-knopf[data-art="' + art + '"]').click(); wort = rest.join(' '); }
      else if (tl.zahlwort) wort = wort.split(' ').slice(1).join(' ');
    }
    return tippe(page, right ? wort : wort.slice(0, -1) + 'x');
  }
  // Auswahl über Knöpfe (Bilder, Wörter, ja/nein, Zahlen, Buchstaben)
  if (right) return page.locator('.entry .pick[data-id="' + String(t.solution) + '"]').click();
  return page.locator('.entry .pick:visible:not([disabled]):not([data-id="' + String(t.solution) + '"])').first().click();
}
async function startMode(page, id) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, id) }).click();
  await page.locator('.btn-go').click();
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click();
}
async function rundeFertig(page) {
  for (let i = 0; i < 60 && !(await page.locator('.result').count()); i++) {
    if (await page.locator('.bubble-actions .btn').count() && !(await page.evaluate(() => !!(LA.shell.round && LA.shell.round.task)))) { await page.locator('.bubble-actions .btn').last().click(); continue; }
    const t = await task(page);
    if (!t) { await page.waitForTimeout(100); continue; }
    await answer(page, t, true); await weiter(page);
  }
  await page.waitForSelector('.result');
}
/** Erste Aufgabe richtig; zweite falsch, falsch (Hilfe 1), falsch (Hilfe 2); Rest richtig. Gibt die Wiederholung zurück. */
async function fullRound(page, full, label) {
  let t = await task(page);
  if (full) await shotAll(page, label + '_aufgabe');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', label + ': richtig → grüne Rückmeldung');
  await weiter(page);
  t = await task(page);
  const zweite = t;
  await answer(page, t, false);
  ok(!(await page.locator('.stage.has-hint').count()), label + ': nach dem 1. Fehler noch keine Hilfe');
  t = await task(page);
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, label + ': 2. Fehler → Hilfe 1');
  if (full) await shotAll(page, label + '_hilfe1');
  t = await task(page);
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2 (Lösung)');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(e.err.length, 3, label + ': drei Fehler protokolliert (' + e.err.join(',') + ')');
  ok(e.err.every(c => c !== 'SONST'), label + ': Fehlercodes benannt');
  let wdh = null;
  for (let i = 0; i < 60 && !(await page.locator('.result').count()); i++) {
    if (await page.locator('.bubble-actions .btn').count() && !(await page.evaluate(() => !!(LA.shell.round && LA.shell.round.task)))) { await page.locator('.bubble-actions .btn').last().click(); continue; }
    const x = await task(page);
    if (!x) { await page.waitForTimeout(100); continue; }
    if (x.rep && !wdh) wdh = x;
    await answer(page, x, true); await weiter(page);
  }
  await page.waitForSelector('.result');
  return { zweite, wdh };
}
const zurStart = async (page, name) => { await page.goto(URL0); await page.locator('.profile-tile', { hasText: name }).click(); };
const kacheln = page => page.evaluate(() => [...document.querySelectorAll('.mode-tile')].map(b => ({ t: b.querySelector('.mode-title').textContent, zu: b.classList.contains('is-locked') })));
const titel = (page, id) => page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, id);

/** Nächste Aufgabe der laufenden Runde, bis f(task) passt (Aufgaben werden übersprungen, nicht beantwortet). */
async function suche(page, f, n) {
  for (let i = 0; i < (n || 80); i++) { const t = await task(page); if (t && f(t)) return t; await page.evaluate(() => LA.shell.nextTask()); }
  return null;
}
const amStart = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click(); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click(); };

async function run(browser, name, tmp) {
  const full = name === 'Chromium';
  let ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  let page = await newPage(ctx);

  section('Start, Kinder anlegen, Lernzyklus');
  await page.goto(URL0);
  await openTeacher(page);
  await addChild(page, 'Mia', 'F'); await addChild(page, 'Ben', 'S');
  await tab(page, 'Einstellungen');
  ok(!/Lies und mach/.test(await page.locator('.t-body').innerText()), 'Lehrkraft: keine Einstellung zu „Lies und mach“ (Übung fehlt in K0)');
  await closeTeacher(page);
  await page.locator('.profile-tile', { hasText: 'Ben' }).click();
  let k = await kacheln(page);
  ok(k.some(x => x.t === 'Mini-Aufgaben' && x.zu), 'Mini-Aufgaben: Kachel da, im Lernzyklus zuerst gesperrt (Phase 4)');
  ok(!k.some(x => x.t === 'Lies und mach'), 'keine Kachel „Lies und mach“');
  if (full) await shotAll(page, 'start');
  await page.evaluate(() => { LA.profiles.settings.app.phasenFrei = true; LA.profiles.settings.app.passtnichtN1 = true; LA.profiles.settings.roundS = 5; LA.profiles.settings.roundF = 4; LA.profiles.save(); });

  section('Bildkarte eines Verbs: Anweisung auf der Rückseite');
  await zurStart(page, 'Ben');
  await startMode(page, 'entdecken');
  let gefunden = false;
  for (let i = 0; i < 10 && !gefunden; i++) {
    const label = await page.locator('.ent-karte .wordcard').getAttribute('aria-label');
    const verb = await page.evaluate(l => Object.values(LA.data.woerter).some(e => e.wortart === 'verb' && e.imperativ && e.wort === l), label);
    if (verb && await page.locator('.ent-karte .wc-flip').count()) {
      await page.locator('.ent-karte .wc-flip').first().click();
      const a = await page.locator('.ent-karte .wc-anweisung').innerText();
      ok(/^[A-ZÄÖÜ].*\.$/.test(a), 'Rückseite: Anweisung „' + a + '“');
      if (full) await shotAll(page, 'entdecken_anweisung');
      gefunden = true;
    } else await page.locator('.ent-nav').last().click();
  }
  ok(gefunden, 'Verbkarte mit Rückseite gefunden');
  await page.locator('.top-btn[aria-label="Zurück"]').first().click();

  for (const [kind, lp] of [['Ben', 'S'], ['Mia', 'F']]) {
    section((lp === 'S' ? 'N2' : 'N1') + ': je Übung eine Runde');
    for (const id of RUNDEN) {
      await zurStart(page, kind);
      const sichtbar = await page.evaluate(m => LA.shell.modes().some(x => x.id === m), id);
      if (!sichtbar) { ok(lp === 'F' ? id === 'blitz' : id === 'silben', lp + ': ' + id + ' nur im anderen Lernweg'); continue; }
      await startMode(page, id);
      await fullRound(page, full && (lp === 'S' || ['blatt', 'luecke', 'artikel', 'text'].includes(id)), id + '_' + lp);
    }
  }

  section('Mini-Aufgaben: alle Werkzeuge');
  await amStart(page, '?profil=n2&modus=blatt');
  const SPUR = { zeigen: '.is-gezeigt', ankreuzen: '.is-kreuz', einkreisen: '.is-kreis', unterstreichen: '.is-strich', ausmalen: '.is-farbe' };
  let t = await task(page);
  eq(t.data.werkzeuge, ['zeigen', 'ankreuzen', 'einkreisen', 'unterstreichen', 'verbinden', 'ausmalen'], 'N2: sechs Werkzeuge');
  await page.locator('.blatt-bild').first().click();
  ok(await page.locator('.blatt-werkzeuge.is-wackeln').count() === 1, 'ohne Werkzeug: Leiste wackelt, keine Antwort');
  ok(await page.evaluate(() => !LA.shell.round.entries.length), 'ohne Werkzeug: nichts protokolliert');
  for (const a of Object.keys(SPUR).concat(['verbinden'])) {
    await amStart(page, '?profil=n2&modus=blatt');
    t = await suche(page, x => x.solution.aktion === a);
    ok(!!t, a + ': Aufgabe gefunden');
    if (!t) continue;
    ok(stimmeGesprochen(await page.evaluate(() => window.spoken), t.data.satz), a + ': Anweisung wird vorgelesen');
    await answer(page, t, true);
    if (a === 'verbinden') {
      eq(await page.locator('.blatt-linien line').count(), 1, 'verbinden: Linie vom Wort zum Bild');
      const passt = () => page.evaluate(z => { const l = document.querySelector('.blatt-linien line').getBoundingClientRect(), b = document.querySelector('.blatt-bild[data-id="' + z + '"]').getBoundingClientRect();
        return Math.abs(l.right - b.left) < 3; }, t.solution.ziel);
      ok(await passt(), 'verbinden: Linie endet am Bild');
      const vp = page.viewportSize();
      await page.setViewportSize({ width: 768, height: 1024 });
      let gedreht = false; for (let i = 0; i < 15 && !gedreht; i++) { await page.waitForTimeout(100); gedreht = await passt(); }   // A31: bei paralleler Last braucht das Neuzeichnen länger als 200 ms
      ok(gedreht, 'verbinden: nach dem Drehen endet die Linie wieder am Bild');
      await page.setViewportSize(vp); await page.waitForTimeout(200);
    }
    else ok(await page.locator('.blatt-seite ' + SPUR[a]).count() >= 1, a + ': Spur auf dem Blatt (' + SPUR[a] + ')');
    eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', a + ': richtig');
    if (full && (a === 'verbinden' || a === 'einkreisen')) await shotAll(page, 'blatt_' + a);
  }
  await amStart(page, '?profil=n2&modus=blatt');
  t = await task(page);
  await answer(page, t, false);
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['WORT_VERWECHSELT'], 'falsches Werkzeug → WORT_VERWECHSELT');
  await answer(page, await task(page), false);
  ok(await page.locator('.stage.has-hint').count() === 1, 'Hilfe 1 nach dem 2. Fehler');
  ok(await page.locator('.blatt-wz.is-hl[data-aktion="' + t.solution.aktion + '"]').count() === 1, 'Hilfe 1: richtiges Werkzeug hervorgehoben');
  await answer(page, await task(page), false);
  ok(await page.locator('.blatt-wz.is-active[data-aktion="' + t.solution.aktion + '"]').count() === 1, 'Hilfe 2: richtiges Werkzeug aktiv');
  ok(await page.locator('.blatt-seite .is-solution').count() >= 1, 'Hilfe 2: Ziel markiert');
  if (full) await shotAll(page, 'blatt_hilfe2');
  await amStart(page, '?profil=n2&modus=blatt');
  t = await suche(page, x => x.solution.aktion !== 'verbinden');
  await page.locator('.blatt-wz[data-aktion="' + t.solution.aktion + '"]').click();
  await page.locator('.blatt-bild[data-id="' + t.data.dinge.find(d => d !== t.solution.ziel) + '"]').click();
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['LV_WORT'], 'richtiges Werkzeug, falsches Ziel → LV_WORT');
  await amStart(page, '?profil=n1&modus=blatt');
  t = await task(page);
  eq(t.data.werkzeuge, ['zeigen', 'ankreuzen', 'einkreisen'], 'N1: drei Werkzeuge');
  eq(await page.locator('.blatt-bild').count(), 3, 'N1: drei Dinge');
  if (full) await shotAll(page, 'blatt_n1');
  await page.locator('.blatt-wz').first().focus();
  await page.keyboard.press('Enter');
  ok(await page.locator('.blatt-wz.is-active').count() === 1, 'Tastatur: Werkzeug mit Enter wählen');

  section('Sätze bauen: trennbares Verb, Präfix ans Ende');
  await amStart(page, '?profil=n2&modus=saetze');
  t = await suche(page, x => x.data.karten.some(c => c.rolle === 'verb2'));
  ok(!!t, 'Aufgabe mit trennbarem Verb gefunden');
  eq(await page.locator('.round').evaluate(() => LA.shell.promptEl.textContent), 'Leg die Anweisung.', 'Prompt: Leg die Anweisung.');
  const v2 = t.data.karten.findIndex(c => c.rolle === 'verb2');
  const falsch = [0, v2].concat(t.data.karten.map((c, i) => i).filter(i => i !== 0 && i !== v2));
  await legeReihe(page, falsch);
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['KLAMMER_OFFEN'], 'Präfix nicht am Ende → KLAMMER_OFFEN');
  for (let i = 0; i < 8 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) { await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } }); }
  await legeReihe(page, t.solution);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'richtige Reihenfolge');
  if (full) await shotAll(page, 'saetze_trennbar');

  section('Lückensatz mit Verb');
  await amStart(page, '?profil=n2&modus=luecke');
  t = await suche(page, x => x.data.verb);
  ok(!!t, 'Lückensatz mit Verb gefunden');
  await tippe(page, t.data.inf);
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['KONJ_INF'], 'Infinitiv getippt → KONJ_INF');
  await tippe(page, t.solution);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Anweisungsform richtig');
  if (full) await shotAll(page, 'luecke_verb');
  await amStart(page, '?profil=n1&modus=luecke');
  t = await suche(page, x => x.data.verb);
  ok(!!t && t.data.choices.length === 3, 'N1: drei Karten');
  await page.locator('.entry .pick[data-id="' + t.solution + '"]').click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'N1: Karte richtig');
  ok((await page.locator('.satz-luecke').innerText()).trim() === t.solution, 'Lücke zeigt das gewählte Wort');

  section('Info-Seite');
  await zurStart(page, 'Ben');
  await page.locator('.info-btn').click();
  ok((await page.locator('.credits').innerText()).includes('symbole.urff.app (CC BY 4.0)'), 'Info-Seite nennt symbole.urff.app (CC BY 4.0)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Mini-Aufgaben nur mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  ok(await page.evaluate(() => LA.shell.modes().some(m => m.id === 'blatt')), 'mit Stimme: Mini-Aufgaben sichtbar');
  await page.evaluate(() => { LA.profiles.settings.app.phasenFrei = true; LA.profiles.save(); });
  await amStart(page, '?nichtleser=1&profil=n1&modus=blatt');
  t = await task(page);
  ok(stimmeGesprochen(await page.evaluate(() => window.spoken), t.data.satz), 'Nichtleser hört die Anweisung');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Nichtleser: lösbar mit Bild und Stimme');
  if (full) await shotAll(page, 'nichtleser_blatt');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  ok(!(await page.evaluate(() => LA.shell.modes().some(m => m.id === 'blatt'))), 'ohne Stimme: Mini-Aufgaben ausgeblendet');
  ok(await page.evaluate(() => LA.shell.modes().length > 0), 'ohne Stimme: andere Übungen da');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'k0_arbeitsanweisungen.html < 1 MB (' + Math.round(kb) + ' KB, Ziel 700 KB)');
}
const stimmeGesprochen = (spoken, satz) => (spoken || []).slice(-4).includes(satz);

main('k0_arbeitsanweisungen', run);
