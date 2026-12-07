/* DaZ: neu – E2E-Test der Adjektiv-Werkstatt W7: node tests/e2e_w7.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–3) und N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Malen färbt das Bild; Wer ist größer? (Bildgrößen);
   Rätsel für Partner zu zweit; Nichtleser mit / ohne Stimme; Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w7_adjektive.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(ADJ_GEGENSATZ|ADJ_STEIG|ADJ_ENDUNG|ADJ_ART_KONGR|WORT_VERWECHSELT)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function answer(page, t, right) {
  const c = right ? t.solution : await page.locator('.entry .w7-pick:visible:not([data-wahl="' + t.solution + '"])').first().getAttribute('data-wahl');
  return page.locator('.entry .w7-pick[data-wahl="' + c + '"]').click();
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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Lies und male', 'Gegensatz-Paare', 'Wie ist es?'], 'N1: drei Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 7, 'N2: sieben Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(l => LA.data.manifest.modes.filter(m => !m.free && m.profiles.includes(l)).map(m => m.id), lp)) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full && (lp === 'S' ? level >= 3 : true), lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Lies und male: richtige Farbe färbt das Bild, falsche Farbe wird zurückgenommen');
  await amStart(page, '?profil=n1&modus=male&stufe=1');
  t = await task(page);
  await answer(page, t, false);
  eq(await page.locator('.w7-malbox .w7-mal.is-bunt').count(), 0, 'nach falscher Farbe wieder grau');
  await answer(page, t, true);
  eq(await page.locator('.w7-malbox .w7-mal').getAttribute('data-farbe'), t.solution, 'Bild hat die richtige Farbe');
  if (full) await shotAll(page, 'male_bunt');

  section('Wer ist größer?: drei Größen, das größte Bild ist am größten');
  await amStart(page, '?profil=n2&modus=steigern&stufe=4');
  t = await suche(page, x => x.data.sub === 'bild' && x.data.choices.length === 3, 80);
  ok(!!t, 'Bildaufgabe mit drei Größen: ' + (t && t.data.frage));
  const hoehen = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.w7-groesse')].map(x => [x.className.match(/is-(\w)/)[1], x.querySelector('img').getBoundingClientRect().height])));
  ok(hoehen.s < hoehen.m && hoehen.m < hoehen.l, 'Bilder klein < mittel < groß (' + JSON.stringify(hoehen) + ')');
  await page.locator('.entry .w7-pick[data-wahl="m"]').click();
  eq(await fehler(page), ['ADJ_STEIG'], 'mittleres Bild → ADJ_STEIG');
  if (full) await shotAll(page, 'steigern_bild');

  section('Rätsel für Partner (zu zweit)');
  await zurStart(page, 'Ben');
  await waehle(page, 'profi', 7);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  ok((await page.locator('.w7-ruf').innerText()).startsWith('Kind A: '), 'Kind A denkt sich ein Rätsel aus');
  const plan = await page.evaluate(() => {
    const bilder = [...document.querySelectorAll('.w7-pr-bild')].map(b => b.dataset.wahl), W7 = LA.w7;
    for (const g of bilder) for (const a of W7.raetselMerkmale(g, 'S')) for (const b of W7.raetselMerkmale(g, 'S')) if (a < b && bilder.filter(n => W7.sichtbar(n, a) && W7.sichtbar(n, b)).length === 1) return { g, a, b, bilder };
    return null;
  });
  ok(!!plan, 'eindeutiges Rätsel möglich');
  await page.locator('.w7-pr-bild[data-wahl="' + plan.g + '"]').click();
  const falschKarte = await page.evaluate(g => [...document.querySelectorAll('.w7-pr-karte')].map(b => b.dataset.wahl).filter(m => !LA.w7.MERKMALE[g].includes(m)), plan.g);
  if (falschKarte.length >= 2) {
    await page.locator('.w7-pr-karte[data-wahl="' + falschKarte[0] + '"]').click(); await page.locator('.w7-pr-karte[data-wahl="' + falschKarte[1] + '"]').click();
    eq(await page.locator('.w7-ruf').innerText(), 'Das passt nicht zu deinem Bild. Wähl andere Karten.', 'falsche Karten → passt nicht');
    await page.locator('.w7-pr-karte[data-wahl="' + falschKarte[0] + '"]').click(); await page.locator('.w7-pr-karte[data-wahl="' + falschKarte[1] + '"]').click();
  }
  await page.locator('.w7-pr-karte[data-wahl="' + plan.a + '"]').click(); await page.locator('.w7-pr-karte[data-wahl="' + plan.b + '"]').click();
  eq(await page.locator('.w7-ruf').innerText(), 'Gut! Das Rätsel passt.', 'passendes Rätsel');
  if (full) await shotAll(page, 'profi_a');
  await page.locator('.w7-pr-fertig').click();
  ok(/^Es ist \S+ und \S+\. Was ist es\?$/.test(await page.locator('.w7-pr .w7-raetsel').innerText()), 'Kind B liest das Rätsel');
  await page.locator('.w7-pr-rate:not([data-wahl="' + plan.g + '"])').first().click();
  eq(await page.locator('.w7-ruf').innerText(), 'Nein. Lies noch einmal.', 'falsch geraten');
  if (full) await shotAll(page, 'profi_b');
  await page.locator('.w7-pr-rate[data-wahl="' + plan.g + '"]').click();
  ok((await page.locator('.w7-ruf').innerText()).startsWith('Richtig! Es ist '), 'richtig geraten');
  ok((await page.evaluate(() => window.spoken.slice(-1)[0])).startsWith('Richtig! '), 'Antwort wird vorgelesen');
  eq(await page.locator('.w7-pr-rate:not([disabled])').count(), 0, 'nach dem Raten keine Bilder mehr wählbar (keine Sterne sammeln)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Lies und male und Gegensatz-Paare mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['male', 'gegensatz'], 'mit Stimme: Malen und Gegensätze');
  await amStart(page, '?nichtleser=1&profil=n1&modus=gegensatz&stufe=2');
  t = await task(page);
  eq(await page.locator('.w7-satz').count(), 0, 'Nichtleser: kein Wort zu lesen');
  ok((await page.evaluate(() => window.spoken)).some(s => s.includes(t.say)), 'Wort wird vorgelesen');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Gegenteil gewählt → richtig');
  if (full) await shotAll(page, 'nichtleser_gegensatz');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung');
  await amStart(page, '?profil=n1&modus=male&stufe=1');
  t = await task(page);
  eq(await page.locator('.w7-malbox .w7-satz').innerText(), t.say, 'Leser ohne Stimme: Satz steht da');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w7_adjektive.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w7_adjektive', run);
