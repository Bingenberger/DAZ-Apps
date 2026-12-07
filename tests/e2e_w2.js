/* DaZ: neu – E2E-Test der Mehrzahl-Werkstatt W2: node tests/e2e_w2.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–3) und N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Mehrzahl bauen mit Umlautpunkten (Ball ohne Punkte → PL_UMLAUT);
   Muster-Häuser per Tastatur; Mehrzahl schreiben (Balls → PL_S_UEBER); Nichtleser mit / ohne Stimme (Hören: erster Tipp spricht, zweiter wählt);
   Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w2_mehrzahl.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(PL_ENDUNG|PL_UMLAUT|PL_S_UEBER|PL_DOPPELT|ART_PL|WORT_VERWECHSELT|RS_\w+)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function tippe(page, text) {
  for (let i = 0; i < 30; i++) await page.keyboard.press('Backspace');
  for (const c of text) {
    const taste = page.locator('.kb-letter[data-k="' + c.toLowerCase() + '"]');
    if (/[äöüß]/i.test(c) && await taste.count()) { await taste.first().click(); await page.evaluate(() => document.activeElement && document.activeElement.blur()); }
    else await page.keyboard.type(c);
  }
  await page.keyboard.press('Enter');
}
/** Index der richtigen bzw. einer sichtbaren falschen Wahl. */
const wahlIndex = (page, t, right) => page.evaluate(([sol, ch, right]) => {
  const j = JSON.stringify(sol);
  if (right) return ch.findIndex(c => JSON.stringify(c) === j);
  return ch.findIndex((c, i) => JSON.stringify(c) !== j && !document.querySelector('.entry .w2-pick[data-i="' + i + '"]').hidden);
}, [t.solution, t.data.choices, right]);
async function answer(page, t, right) {
  const d = t.data, s = t.solution;
  if (d.choices) {
    const b = page.locator('.entry .w2-pick[data-i="' + await wahlIndex(page, t, right) + '"]');
    await b.click();
    if (await page.evaluate(() => LA.shell.noread) && t.kind === 'hoeren') await b.click();
    return;
  }
  switch (t.kind) {
    case 'bauen': {
      const um = right ? s.umlaut : await page.evaluate(() => { const b = document.querySelector('.w2-umlaut'); return !!b && b.getAttribute('aria-pressed') === 'true'; });
      if (await page.locator('.w2-umlaut').count() && (await page.locator('.w2-umlaut').getAttribute('aria-pressed') === 'true') !== um) await page.locator('.w2-umlaut').click();
      const en = right ? s.endung : await page.locator('.w2-endung:visible:not([data-endung="' + s.endung + '"])').first().getAttribute('data-endung');
      return page.locator('.w2-endung[data-endung="' + en + '"]').click();
    }
    case 'haeuser': {
      const z = right ? s : await page.locator('.w2-haus:not([data-z="' + s + '"])').first().getAttribute('data-z');
      await page.locator('.w2-chippool .w2-chip').click();
      return page.locator('.w2-haus[data-z="' + z + '"]').click();
    }
    case 'schreiben': return tippe(page, right ? s : s + 'e');
  }
}
async function waehle(page, modeId, level) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId) }).click();
  const titel = await page.evaluate(l => LA.data.manifest.levels.find(x => x.id === l).title, level);
  if (await page.locator('.level-more').count()) await page.locator('.level-more').click();
  if (await page.locator('.level-btn').count()) await page.locator('.level-btn').filter({ has: page.locator('span', { hasText: new RegExp('^' + titel.replace(/[+()/,]/g, '\\$&') + '$') }) }).click();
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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Eins oder viele?', 'Mehrzahl hören und wählen', 'Mehrzahl bauen', 'Muster-Häuser', 'Zählen und sprechen'], 'N1: fünf Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 7, 'N2: sieben Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(() => LA.data.manifest.modes.filter(m => !m.free).map(m => m.id))) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full && (lp === 'S' ? [4, 5, 6].includes(level) || modeId === 'einsviele' : level === 2), lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Mehrzahl bauen: Ball ohne Punkte → PL_UMLAUT, mit Punkten richtig');
  await amStart(page, '?profil=n2&modus=bauen&stufe=4');
  t = await suche(page, x => x.solution.umlaut && x.solution.endung === 'e', 120);
  ok(!!t, 'Wort mit Umlaut und -e: ' + (t && t.key));
  await page.locator('.w2-endung[data-endung="e"]').click();
  eq(await fehler(page), ['PL_UMLAUT'], 'ohne Punkte → PL_UMLAUT');
  await page.locator('.w2-umlaut').click();
  eq(await page.locator('.w2-vorschau').innerText(), await page.evaluate(id => LA.w2.bau(id, '', true), t.data.id), 'Punkte setzen den Umlaut in die Vorschau');
  await page.locator('.w2-endung[data-endung="e"]').click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'mit Punkten richtig: ' + (await bubble(page)));
  if (full) await shotAll(page, 'bauen_umlaut');

  section('Muster-Häuser per Tastatur');
  await amStart(page, '?profil=n2&modus=haeuser&stufe=3');
  t = await task(page);
  await page.locator('.w2-chippool .w2-chip').focus();
  await page.keyboard.press('Enter');
  for (let i = 0; i <= t.data.haeuser.indexOf(t.solution); i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Tab, Enter, Pfeiltasten, Enter legt ins richtige Haus');
  eq(await page.locator('.w2-haus .w2-dach').allTextContents(), ['-e', '-(e)n', '-er', '-s'], 'Dächer zeigen die Endung');

  section('Mehrzahl schreiben: Balls → PL_S_UEBER');
  await amStart(page, '?profil=n2&modus=schreiben&stufe=5');
  t = await suche(page, x => !/s$/.test(x.solution) && x.solution !== x.data.id, 60);
  await tippe(page, await page.evaluate(id => LA.data.woerter[id].wort + 's', t.data.id));
  eq(await fehler(page), ['PL_S_UEBER'], 'Einzahl + s → PL_S_UEBER');
  await tippe(page, t.solution);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Mehrzahl getippt → richtig');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Eins oder viele und Hören mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['einsviele', 'hoeren'], 'mit Stimme: Eins oder viele und Hören');
  await amStart(page, '?nichtleser=1&profil=n1&modus=hoeren&stufe=2');
  t = await task(page);
  ok(await page.locator('.w2-pick .w2-nl').count() === 3, 'Hören: drei Hörknöpfe ohne Schrift');
  const i0 = t.data.choices.indexOf(t.solution);
  await page.locator('.w2-pick[data-i="' + i0 + '"]').click();
  ok((await page.evaluate(() => window.spoken.slice(-1)[0])) === t.solution, 'erster Tipp spricht die Form');
  ok(!(await page.locator('.bubble[data-kind="ok"]').count()), 'erster Tipp wählt noch nicht');
  await page.locator('.w2-pick[data-i="' + i0 + '"]').click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'zweiter Tipp wählt');
  if (full) await shotAll(page, 'nichtleser_hoeren');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung (alle brauchen Lesen oder Hören)');
  await amStart(page, '?profil=n1&modus=einsviele');
  t = await task(page);
  eq(await page.locator('.w2-hoerbox .w2-satz').innerText(), t.say, 'Leser ohne Stimme: Wort steht da');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w2_mehrzahl.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w2_mehrzahl', run);
