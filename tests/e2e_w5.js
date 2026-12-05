/* DaZ: neu – E2E-Test der Satzbau-Werkstatt W5: node tests/e2e_w5.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–3) und N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Fragen mit Satzzeichen (SATZZEICHEN); Umstell-Probe mit fester
   Anfangskarte; Satz-Detektiv finden und reparieren; Satz-Erfinder zu zweit; Nichtleser mit / ohne Stimme (Karte antippen liest vor);
   Lehrkraftbereich mit Satzbau-Stufe und Hinweis; Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w5_satzbau.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(V2_FEHLT|V_ENDE_HS|INVERSION_FEHLT|KLAMMER_OFFEN|NS_VERB|FRAGE_STELLUNG|SATZZEICHEN)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function leeren(page) {
  for (let i = 0; i < 8 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) {      // gelegte Karten zurück: Karte antippen, dann den Vorrat
    await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } });
  }
}
async function legeReihe(page, order) {
  await leeren(page);
  for (const [p, i] of order.entries()) { await page.locator('.entry .ss-karte[data-i="' + i + '"]').click(); await page.locator('.entry .ss-platz').nth(p).click(); }
}
/** Falsche Reihenfolge: typische Lernerstellung des Satzes (in Kartenindizes der Aufgabe). */
const falsch = (page, t) => page.evaluate(tk => {
  const x = LA.w5.SAETZE.find(y => y.id === tk.data.satz), f = LA.w5.fehlstellungen(x);
  if (tk.kind === 'umstellen') return tk.solution.slice().reverse();                       // Subjekt vor dem Verb
  return f.length ? f[0].order : tk.data.karten.map((_, i) => i).reverse();
}, t);
async function answer(page, t, right) {
  if (t.kind === 'detektiv') {
    if (!right) { const i = t.data.saetze.findIndex(s => s.ok); return page.locator('.w5-satzwahl[data-i="' + i + '"]').click(); }
    if (await page.locator('.w5-satzwahl').count()) await page.locator('.w5-satzwahl[data-i="' + t.solution.pick + '"]').click();
    return legeReihe(page, t.solution.order);
  }
  if (t.kind === 'fragen') {
    await legeReihe(page, t.solution.order);
    return page.locator('.w5-zeichen[data-z="' + (right ? '?' : '.') + '"]').click();
  }
  return legeReihe(page, right ? t.solution : await falsch(page, t));
}
async function waehle(page, modeId, level) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId) }).click();
  const titel = await page.evaluate(l => LA.data.manifest.levels.find(x => x.id === l).title, level);
  if (await page.locator('.level-more').count()) await page.locator('.level-more').click();
  if (await page.locator('.level-btn').count()) await page.locator('.level-btn').filter({ has: page.locator('span', { hasText: new RegExp('^' + titel.replace(/[+()/]/g, '\\$&') + '$') }) }).click();
}
async function startMode(page, modeId, level) {
  await waehle(page, modeId, level);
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
/** Erste Aufgabe richtig; zweite falsch, falsch (Hilfe 1), falsch (Hilfe 2); Rest richtig. */
async function fullRound(page, full, label) {
  let t = await task(page);
  if (full) await shotAll(page, label + '_aufgabe');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', label + ': richtig → grüne Rückmeldung');
  ok(/^Richtig! /.test(await bubble(page)), label + ': Lob „Richtig! …“');
  await weiter(page);
  t = await task(page);
  await answer(page, t, false);
  ok(!(await page.locator('.stage.has-hint').count()), label + ': nach dem 1. Fehler noch keine Hilfe');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, label + ': 2. Fehler → Hilfe 1');
  if (t.kind !== 'detektiv') ok(await page.locator('.entry .ss-platz.is-hl, .entry .ss-platz.ss-hl, .entry [class*="hl"]').count() >= 1, label + ': Hilfe 1 – Platz leuchtet');
  if (full) await shotAll(page, label + '_hilfe1');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2');
  ok((await bubble(page)).startsWith('So heißt der Satz: '), label + ': Hilfe 2 nennt den Satz');
  if (t.kind !== 'detektiv') eq(await page.locator('.entry .ss-platz .ss-karte').count(), (t.data.karten || []).length, label + ': Hilfe 2 – Satz liegt im Streifen');
  if (full) await shotAll(page, label + '_hilfe2');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(e.err.length, 3, label + ': drei Fehler protokolliert (' + e.err.join(',') + ')');
  ok(e.err.every(c => CODES.test(c)), label + ': Fehlercodes aus Anhang 1');
  await rundeFertig(page);
}
const zurStart = async (page, name) => { await page.goto(URL0); await page.locator('.profile-tile', { hasText: name }).click(); };
const levelsOf = (page, modeId, lp) => page.evaluate(([m, l]) => LA.engine.levels(LA.data.manifest, m, l).map(x => x.id), [modeId, lp]);
const amStart = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click(); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click(); };
async function suche(page, f, n) {
  for (let i = 0; i < (n || 60); i++) { const t = await task(page); if (t && f(t)) return t; await page.evaluate(() => LA.shell.nextTask()); }
  return null;
}

async function run(browser, name) {
  const full = name === 'Chromium';
  let ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  let page = await newPage(ctx);

  section('Start, Kinder anlegen');
  await page.goto(URL0);
  await openTeacher(page);
  await addChild(page, 'Mia', 'F'); await addChild(page, 'Ben', 'S');
  await closeTeacher(page);
  await page.locator('.profile-tile', { hasText: 'Mia' }).click();
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Satz hören und legen', 'Satz bauen zum Bild', 'Fragen bauen'], 'N1: drei Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 8, 'N2: acht Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(() => LA.data.manifest.modes.filter(m => !m.free).map(m => m.id))) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full && (lp === 'S' ? [1, 4, 5, 6, 7].includes(level) : level === 3), lp + '_' + modeId + level);
      }
    }
  }

  section('Fragen: Punkt statt Fragezeichen → SATZZEICHEN; N1 W-Frage als Chunk');
  await amStart(page, '?profil=n1&modus=fragen&stufe=3');
  let t = await task(page);
  ok(t.data.chunk && /^(wo|was|wie|wer|wann) \S+$/.test(t.data.karten[0].text), 'N1: Fragewort und Verb auf einer Karte („' + t.data.karten[0].text + '“)');
  await answer(page, t, false);
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['SATZZEICHEN'], 'richtige Reihenfolge mit Punkt → SATZZEICHEN');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'mit Fragezeichen richtig');
  if (full) await shotAll(page, 'fragen_chunk');

  section('Umstell-Probe: Anfangskarte fest, Subjekt zuerst → INVERSION_FEHLT');
  await amStart(page, '?profil=n2&modus=umstellen&stufe=5');
  t = await task(page);
  eq(await page.locator('.entry .w5-fest').innerText(), t.data.anfang, 'Anfangskarte „' + t.data.anfang + '“ steht vor den Plätzen');
  eq(await page.locator('.w5-alt').innerText(), t.data.vorlage, 'Ausgangssatz steht über dem Streifen');
  const is = t.data.karten.findIndex(k => k.rolle === 'subj');
  await legeReihe(page, [is].concat(t.solution.filter(i => i !== is)));
  eq(await page.evaluate(() => LA.shell.round.st.err.slice()), ['INVERSION_FEHLT'], '„' + t.data.anfang + ' ' + t.data.karten[is].text + ' …“ → INVERSION_FEHLT');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Verb direkt nach der Anfangskarte → richtig');

  section('Satz-Detektiv: finden, dann reparieren');
  await amStart(page, '?profil=n2&modus=detektiv&stufe=7');
  t = await task(page);
  eq(await page.locator('.w5-satzwahl').count(), 3, 'drei Sätze zur Wahl');
  await page.locator('.w5-satzwahl[data-i="' + t.solution.pick + '"]').click();
  eq(await page.locator('.round').evaluate(() => LA.shell.promptEl.textContent), 'Gut gefunden! Repariere den Satz.', 'nach dem Finden: reparieren');
  eq(await page.locator('.entry .ss-platz .ss-karte').count(), t.data.karten.length, 'falscher Satz liegt im Streifen');
  if (full) await shotAll(page, 'detektiv_reparieren');
  await legeReihe(page, t.data.falschOrder); await legeReihe(page, t.data.falschOrder);      // zweimal falsch → Hilfe 1
  ok(await page.locator('.stage.has-hint').count() === 1, 'Reparieren: 2. Fehler → Hilfe 1');
  eq(await page.locator('.entry .ss-platz .ss-karte').count(), t.data.karten.length, 'Hilfe 1 lässt den falschen Satz zum Reparieren liegen');
  await legeReihe(page, t.solution.order);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'repariert → richtig');

  section('Satz-Erfinder zu zweit');
  await zurStart(page, 'Ben');
  await waehle(page, 'erfinder', 8);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w5-ruf').innerText(), 'Kind A: Leg einen Satz.', 'Kind A ist dran');
  const satz = await page.evaluate(() => { const txt = [...document.querySelectorAll('.entry .ss-karte, .w5-erf .ss-karte')].map(e => e.textContent); return LA.w5.SAETZE.find(x => x.typ === 'aussage' && x.karten.length >= 4 && x.karten.every(k => txt.includes(k.text))); });
  ok(!!satz, 'Karten eines Satzes liegen bereit');
  const lege = async order => { for (const [p, i] of order.entries()) { await page.locator('.w5-erf .ss-karte[data-i="' + i + '"]').click(); await page.locator('.w5-erf .ss-platz').nth(p).click(); } };
  await lege(satz.karten.map((_, i) => i));
  eq(await page.locator('.w5-ruf').innerText(), 'Richtig! Gib das Tablet an Kind B.', 'Kind A: Satz richtig');
  await page.locator('.w5-erf-knopf .btn').click();
  eq(await page.locator('.w5-ruf').innerText(), 'Kind B: Stell den Satz um. Fang anders an.', 'Kind B ist dran');
  await lege(satz.karten.map((_, i) => i));
  eq(await page.locator('.w5-ruf').innerText(), 'Das ist derselbe Satz. Fang mit einer anderen Karte an.', 'derselbe Satz wird nicht gezählt');
  if (full) await shotAll(page, 'erfinder');
  eq(page.errors, [], 'keine Fehler im Browser');

  section('Lehrkraftbereich: Satzbau-Stufe mit Hinweis');
  await page.goto(URL0);
  await openTeacher(page);
  await tab(page, 'Auswertung');
  await page.locator('.t-body select').first().selectOption({ label: 'Ben' });
  const lk = await page.locator('.t-app').innerText();
  ok(/Satzbau-Stufe/.test(lk) && /keine Sprachstandsdiagnose/.test(lk), 'Abschnitt Satzbau-Stufe mit Hinweis');
  ok(/Höchste sicher gebaute Stufe|Noch keine Stufe sicher/.test(lk), 'Stufe oder „noch keine Stufe“ genannt');
  if (full) await shotAll(page, 'lehrkraft');
  await closeTeacher(page);
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Satz hören und legen nur mit Stimme; Karte antippen liest vor');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['hoeren'], 'mit Stimme: nur „Satz hören und legen“');
  await amStart(page, '?nichtleser=1&profil=n1&modus=hoeren');
  t = await task(page);
  ok((await page.evaluate(() => window.spoken)).some(x => x.endsWith(t.say)), 'Satz wird vorgelesen');
  await page.locator('.entry .ss-karte[data-i="0"]').click();
  eq(await page.evaluate(() => window.spoken.slice(-1)[0]), t.data.karten[0].text, 'Karte antippen liest sie vor');
  await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } });      // Auswahl aufheben
  await legeReihe(page, t.solution);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Nichtleser: lösbar mit Stimme');
  await weiter(page);
  t = await task(page);
  const vorher = await page.evaluate(() => window.spoken.length);
  await page.locator('.entry .ss-karte[data-i="0"]').click();
  eq(await page.evaluate(n => window.spoken.slice(n), vorher), [t.data.karten[0].text], '2. Aufgabe: Karte antippen liest sie genau einmal vor');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung (alle brauchen Lesen oder Hören)');
  await amStart(page, '?profil=n1&modus=hoeren');
  eq(await page.locator('.w5-kopf .w5-bild').count(), 1, 'Leser ohne Stimme: Satz hören und legen zeigt das Bild statt des stummen Hörknopfs');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 700, 'w5_satzbau.html < 700 KB (' + Math.round(kb) + ' KB)');
}

main('w5_satzbau', run);
