/* DaZ: neu – E2E-Test der Werkstatt W10 Sprechen im Alltag: node tests/e2e_w10.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (S1–S4) und N2 (S1–S6)
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; SITUATION/HOEFLICH); Gespräch ordnen mit Zurück; Lücke wird gefüllt, Gespräch vorgelesen;
   Rollenspiel zu zweit (Stern einmal je Gespräch); Aufnahme nur mit Einstellung; Nichtleser mit / ohne Stimme; Layout in vier Formaten; Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w10_sprechen.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(SITUATION|HOEFLICH)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
const css = s => s.replace(/(["\\])/g, '\\$1');
async function answer(page, t, right) {
  if (t.kind === 'ordnen') {
    const frei = await page.locator('.entry .w10-ordnen .w10-karte:not([disabled])').evaluateAll(bs => bs.map(b => +b.dataset.i));
    const folge = frei.slice().sort((a, b) => a - b);
    if (!right) folge.reverse();
    for (const i of folge) await page.locator('.entry .w10-karte[data-i="' + i + '"]').click();
    return;
  }
  const c = right ? t.solution : await page.locator('.entry .w10-kartenzeile:visible .w10-karte:not([data-wahl="' + css(t.solution) + '"])').first().getAttribute('data-wahl');
  return page.locator('.entry .w10-karte[data-wahl="' + css(c) + '"]').click();
}
async function waehle(page, modeId, level) {
  const titel0 = await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId);
  await page.locator('.mode-tile').filter({ has: page.locator('.mode-title', { hasText: new RegExp('^' + titel0.replace(/[+()/,?]/g, '\\$&') + '$') }) }).click();
  const titel = await page.evaluate(l => LA.data.manifest.levels.find(x => x.id === l).title, level);
  if (await page.locator('.level-more').count()) await page.locator('.level-more').click();
  if (await page.locator('.level-btn').count()) await page.locator('.level-btn').filter({ has: page.locator('span', { hasText: new RegExp('^' + titel.replace(/[+()/,?]/g, '\\$&') + '$') }) }).click();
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
  ok(/^(Richtig! |Super! )/.test(await bubble(page)), label + ': Lob');
  await weiter(page);
  t = await task(page);
  await answer(page, t, false);
  ok(!(await page.locator('.stage.has-hint').count()), label + ': nach dem 1. Fehler noch keine Hilfe');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, label + ': 2. Fehler → Hilfe 1');
  if (full) await shotAll(page, label + '_hilfe1');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2');
  eq(await bubble(page), t.hints[1].text, label + ': Hilfe 2 nennt die Lösung');
  if (full) await shotAll(page, label + '_hilfe2');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(e.err.length, 3, label + ': drei Fehler protokolliert (' + e.err.join(',') + ')');
  ok(e.err.every(c => CODES.test(c)), label + ': Fehlercodes aus Anhang 1 (' + e.err.join(',') + ')');
  await rundeFertig(page);
}
const zurStart = async (page, name) => { await page.goto(URL0); await page.locator('.profile-tile', { hasText: name }).click(); };
const levelsOf = (page, modeId, lp) => page.evaluate(([m, l]) => LA.engine.levels(LA.data.manifest, m, l).map(x => x.id), [modeId, lp]);
const amStart = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click(); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click(); };
async function suche(page, f, n) {
  for (let i = 0; i < (n || 60); i++) { const t = await task(page); if (t && f(t)) return t; await page.evaluate(() => LA.shell.nextTask()); }
  return null;
}
const fehler = page => page.evaluate(() => LA.shell.round.st.err.slice());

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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Was sagst du?', 'Gespräch ordnen', 'Lücke im Gespräch', 'Ich verstehe nicht', 'Rollenspiel (zu zweit)'], 'N1: fünf Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 6, 'N2: sechs Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(l => LA.data.manifest.modes.filter(m => !m.free && m.profiles.includes(l)).map(m => m.id), lp)) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full && (level === 1 || level === 2 || (lp === 'S' && level >= 5)), lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Was sagst du?: Satz kommt in die Sprechblase; N2 unhöflich → HOEFLICH');
  await amStart(page, '?profil=n2&modus=sagen&stufe=1');
  t = await suche(page, x => !!x.data.grob, 40);
  await page.locator('.entry .w10-karte[data-wahl="' + css(t.data.grob) + '"]').click();
  eq(await fehler(page), ['HOEFLICH'], 'unhöfliche Variante → HOEFLICH');
  await answer(page, t, true);
  eq(await page.locator('.w10-gespraech .dl-zeile').last().locator('.dl-blase').innerText(), t.solution, 'Satz steht in der Sprechblase des Kindes');
  ok(await page.locator('.w10-gespraech .dl-zeile.is-ok').count() === 1, 'Sprechblase grün');
  eq(await page.locator('.rec-btn').count(), 0, 'ohne Einstellung kein Aufnahme-Knopf');

  section('Gespräch ordnen: Zurück nimmt den letzten Satz; Hilfe 1 legt den ersten Satz fest');
  await amStart(page, '?profil=n1&modus=ordnen&stufe=1');
  t = await task(page);
  await page.locator('.entry .w10-karte[data-i="0"]').click();
  await page.locator('.entry .w10-karte[data-i="1"]').click();
  eq(await page.locator('.w10-gespraech .dl-zeile').count(), 2, 'zwei Sätze im Gespräch');
  await page.locator('.w10-zurueck').click();
  eq(await page.locator('.w10-gespraech .dl-zeile').count(), 1, 'Zurück: ein Satz');
  ok(await page.locator('.entry .w10-karte[data-i="1"]').isEnabled(), 'Karte wieder frei');
  await page.locator('.w10-zurueck').click();
  await answer(page, t, false); await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, 'Hilfe 1');
  eq(await page.locator('.w10-gespraech .dl-zeile').count(), 1, 'erster Satz liegt');
  ok(await page.locator('.w10-zurueck').isDisabled(), 'erster Satz bleibt liegen');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'richtig geordnet');
  if (full) await shotAll(page, 'ordnen_fertig');

  section('Lücke im Gespräch: Gespräch vorlesen überspringt die Lücke');
  await amStart(page, '?profil=n2&modus=luecke&stufe=4');
  t = await task(page);
  await page.evaluate(() => { window.spoken = []; });
  await page.locator('.w10-vorlesen').click();
  await page.waitForTimeout(200);
  const gelesen = await page.evaluate(() => window.spoken.slice());
  ok(gelesen.length >= 2 && !gelesen.includes(t.solution), 'Gespräch ohne Lücke vorgelesen (' + gelesen.length + ' Zeilen)');
  await answer(page, t, true);
  eq(await page.locator('.w10-gespraech .dl-zeile').nth(t.data.luecke).locator('.dl-blase').innerText(), t.solution, 'Lücke gefüllt');

  section('Ich verstehe nicht: leise → Sprechblase „? ? ?“, nicht vorgelesen');
  await amStart(page, '?profil=n1&modus=nachfragen&stufe=2');
  t = await suche(page, x => x.data.art === 'leise', 40);
  eq(await page.locator('.w10-gespraech .dl-zeile').first().locator('.dl-blase').innerText(), '? ? ?', 'leise: nichts zu verstehen');
  eq(await page.locator('.w10-vorlesen').count(), 0, 'kein Hör-Knopf');
  if (full) await shotAll(page, 'nachfragen_leise');
  t = await suche(page, x => x.data.art === 'wort', 40);
  eq(await page.locator('.w10-gespraech .dl-zeile').first().locator('.dl-blase').innerText(), t.data.sagt, 'Wort: Satz steht da');

  section('Rollenspiel (zu zweit): bis zum Ende, Stern einmal je Gespräch, Rollen tauschen');
  await zurStart(page, 'Ben');
  await waehle(page, 'rollenspiel', 1);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w10-rs-thema').count(), 8, 'acht Gespräche zur Wahl');
  if (full) await shotAll(page, 'rollenspiel_wahl');
  await page.locator('.w10-rs-thema').first().click();
  ok((await page.locator('.w10-wer-jetzt').innerText()).startsWith('Kind A spricht'), 'Kind A beginnt');
  ok(await page.locator('.dl-zeile').first().evaluate(e => e.classList.contains('is-aktiv')), 'erste Zeile hervorgehoben');
  if (full) await shotAll(page, 'rollenspiel');
  const sterne0 = await page.evaluate(() => LA.shell.session.pdata.stars);
  for (let i = 0; i < 6 && await page.locator('.w10-rs-weiter').count(); i++) await page.locator('.w10-rs-weiter').click();
  eq(await page.locator('.w10-wer-jetzt').innerText(), 'Super! Ihr habt das Gespräch gespielt.', 'Gespräch fertig');
  eq(await page.evaluate(() => LA.shell.session.pdata.stars), sterne0 + 1, 'ein Stern');
  await page.locator('.w10-rs-tauschen').click();
  ok((await page.locator('.w10-wer-jetzt').innerText()).startsWith('Kind B spricht'), 'getauscht: Kind B spricht die erste Zeile (Du)');
  for (let i = 0; i < 6 && await page.locator('.w10-rs-weiter').count(); i++) await page.locator('.w10-rs-weiter').click();
  eq(await page.evaluate(() => LA.shell.session.pdata.stars), sterne0 + 1, 'kein zweiter Stern für dasselbe Gespräch');
  await page.locator('.w10-rs-anderes').click();
  eq(await page.locator('.w10-rs-thema').count(), 8, 'zurück zur Auswahl');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Review: Gegenüber sichtbar bei „Was sagst du?“ und „Höflich oder nicht?“');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?profil=n2&modus=sagen&stufe=1');
  t = await task(page);
  eq(await page.locator('.w10-situation .w10-partner').getAttribute('aria-label'), await page.evaluate(p => 'Du sprichst mit: ' + LA.w10.FIGUREN[p].name, t.data.partner), 'Gegenüber mit Bild und Namen');
  await amStart(page, '?profil=n2&modus=hoeflich&stufe=2');
  eq(await page.locator('.w10-situation .w10-partner').count(), 1, 'auch bei Höflich oder nicht?');
  await ctx.close();

  section('Review: Vorlesen hört auf, wenn die Aufgabe wechselt oder das Rollenspiel verlassen wird (cancel() löst onend aus)');
  ctx = await newContext(browser);
  await ctx.addInitScript(() => {
    window.spoken = []; let offen = [];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    window.endeSprechen = () => { const u = offen.shift(); if (u && u.onend) u.onend(); };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }],
      speak: u => { window.spoken.push(u.text); offen.push(u); }, cancel() { const l = offen; offen = []; for (const u of l) if (u.onend) u.onend(); }, addEventListener() {} } });
  });
  page = await newPage(ctx);
  await amStart(page, '?profil=n2&modus=luecke&stufe=4');
  t = await task(page);
  const alt = await page.evaluate(id => LA.w10.situation(id).gespraech.map(z => z.text), t.data.id);
  await page.locator('.w10-vorlesen').click();
  await page.evaluate(() => { window.spoken = []; LA.shell.nextTask(); window.speechSynthesis.cancel(); window.spoken = window.spoken.filter(x => x !== LA.shell.task.spoken && x !== LA.shell.task.prompt); });
  await page.waitForTimeout(100);
  const danach = await page.evaluate(() => window.spoken.slice());
  ok(!danach.some(x => alt.includes(x)), 'altes Gespräch wird nach dem Aufgabenwechsel nicht weiter vorgelesen (' + danach.join(' | ') + ')');
  await page.goto(URL0 + '?profil=n2');
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
  await waehle(page, 'rollenspiel', 1);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  await page.locator('.w10-rs-thema').first().click();
  await page.locator('.w10-rs-modus input').check();
  const n0 = await page.evaluate(() => window.spoken.length);
  await page.locator('.w10-rs-hoer').click();
  await page.evaluate(() => window.endeSprechen());
  eq(await page.locator('.dl-zeile.is-aktiv').evaluate(e => e.dataset.i), '1', 'Vorlesen-Knopf während des Vorlesens überspringt keine Zeile');
  await page.evaluate(() => { window.spoken = []; LA.shell.showHome(); window.speechSynthesis.cancel(); });
  await page.waitForTimeout(100);
  eq(await page.evaluate(() => window.spoken.filter(x => x !== LA.t('rs.fertig')).length), 0, 'nach dem Verlassen wird nicht weiter vorgelesen');
  void n0;
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Aufnahme nur mit Einstellung');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?profil=n1&modus=sagen&stufe=1');
  await page.evaluate(() => { LA.profiles.settings.app = Object.assign({}, LA.profiles.settings.app, { aufnahme: true }); });
  t = await task(page);
  await answer(page, t, true);
  const geht = await page.evaluate(() => !!(LA.recorder && LA.recorder.supported));
  eq(await page.locator('.w10-aufnahme .rec-btn').count(), geht ? 1 : 0, 'Aufnahme-Knopf nach richtiger Antwort (' + (geht ? 'Mikrofon möglich' : 'ohne Mikrofon') + ')');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Was sagst du? mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['sagen'], 'mit Stimme: Was sagst du?');
  await amStart(page, '?nichtleser=1&profil=n1&modus=sagen&stufe=1');
  t = await task(page);
  eq(await page.locator('.w10-situation .w10-satz').count(), 0, 'Nichtleser: Situation nur gesprochen');
  ok((await page.evaluate(() => window.spoken)).some(s => s.includes(t.say)), 'Situation wird vorgelesen');
  eq(await page.locator('.entry .w10-kartenzeile .w10-hoer').count(), t.data.choices.length, 'jeder Satz mit Vorlese-Knopf');
  await page.locator('.entry .w10-kartenzeile .w10-hoer').first().click();
  ok(t.data.choices.includes(await page.evaluate(() => window.spoken.slice(-1)[0])), 'Satz wird vorgelesen');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'richtig');
  if (full) await shotAll(page, 'nichtleser_sagen');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung');
  await amStart(page, '?profil=n1&modus=sagen&stufe=1');
  t = await task(page);
  eq(await page.locator('.w10-situation .w10-satz').innerText(), t.say, 'Leser ohne Stimme: Situation steht da');
  eq(await page.locator('.entry .w10-hoer').count(), 0, 'ohne Stimme keine Vorlese-Knöpfe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w10_sprechen.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w10_sprechen', run);
