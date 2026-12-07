/* DaZ: neu – E2E-Test der Fälle-Werkstatt W6: node tests/e2e_w6.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; N1 ohne Übungen (nur N2); je Übung und Stufe eine Runde N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Hilfe 1 zeigt die Artikel-Drehscheibe; Wer macht was?;
   Fall-Detektiv (falsches Wort antippen, Lösungssatz); Regel-Tabelle (Profi); Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w6_faelle.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(KASUS_AKK|KASUS_DAT|KASUS_NOM_UEBER|DAT_AKK)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function answer(page, t, right) {
  const c = right ? t.solution : await page.locator('.round [data-wahl]:visible:not([data-wahl="' + t.solution + '"])').first().getAttribute('data-wahl');
  return page.locator('.round [data-wahl="' + c + '"]').click();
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

  section('Start, Kinder anlegen: nur N2');
  await page.goto(URL0);
  await openTeacher(page);
  await addChild(page, 'Mia', 'F'); await addChild(page, 'Ben', 'S');
  await closeTeacher(page);
  await page.locator('.profile-tile', { hasText: 'Mia' }).click();
  eq(await page.locator('.mode-tile').count(), 0, 'N1: keine Übung (Werkstatt nur N2)');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Wer macht was?', 'Wen siehst du?', 'Wem gibt sie es?', 'mit, bei, zu, von', 'Fall-Detektiv', 'Regel-Tabelle (Profi)'], 'N2: sechs Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const modeId of await page.evaluate(() => LA.data.manifest.modes.filter(m => !m.free).map(m => m.id))) {
    for (const level of await levelsOf(page, modeId, 'S')) {
      section('N2: ' + modeId + ' Stufe ' + level);
      await zurStart(page, 'Ben');
      await startMode(page, modeId, level);
      await fullRound(page, full && level !== 5, 'S_' + modeId + level);
    }
  }

  let t;
  section('Wen siehst du?: Ich sehe ___ Ball. – der → KASUS_NOM_UEBER, dem → DAT_AKK, Drehscheibe');
  await amStart(page, '?profil=n2&modus=wen&stufe=1');
  t = await suche(page, x => x.data.v === 'sehen', 80);
  ok(!!t, 'Satz mit sehen: ' + (t && t.say));
  eq(await page.locator('.w6-bildbox .w6-satz').innerText(), t.data.luecke, 'Lückensatz steht da');
  eq((await page.locator('.entry .w6-pick').allTextContents()).sort(), ['dem', 'den', 'der'], 'Karten der/den/dem');
  await page.locator('.entry .w6-pick[data-wahl="der"]').click();
  await page.locator('.entry .w6-pick[data-wahl="dem"]').click();
  eq(await fehler(page), ['KASUS_NOM_UEBER', 'DAT_AKK'], 'Fehlercodes');
  eq(await page.locator('.stage .w6-scheibe').count(), 1, 'Hilfe 1: Artikel-Drehscheibe');
  eq(await page.locator('.w6-scheibe td.is-ziel').innerText(), 'den', 'Drehscheibe markiert den');
  eq(await page.locator('.w6-scheibe tr').first().locator('th').allTextContents(), ['', '●', '▲', '■'], 'Kopfzeile: Genus-Zeichen (keine doppelte Wer?-Zeile)');
  if (full) await shotAll(page, 'wen_scheibe');
  await page.locator('.entry .w6-pick[data-wahl="den"]').click();
  eq(await page.locator('.w6-bildbox .w6-satz').innerText(), t.say, 'Satz mit eingesetztem Artikel');

  section('Wer macht was?: Satz lesen, Bild der Person im Nominativ');
  await amStart(page, '?profil=n2&modus=wer&stufe=1');
  t = await suche(page, x => x.data.satz.startsWith('Den '), 120);
  ok(!!t, 'Satz mit „Den …“ am Anfang: ' + (t && t.say));
  eq(await page.locator('.w6-satzbox .w6-satz').innerText(), t.data.satz, 'Satz steht da');
  eq(await page.locator('.entry .w6-pick').count(), 2, 'zwei Bilder');
  await page.locator('.entry .w6-pick[data-wahl="' + t.data.wen + '"]').click();
  eq(await fehler(page), ['KASUS_AKK'], 'Person im Akkusativ gewählt → KASUS_AKK');
  await page.locator('.entry .w6-pick[data-wahl="' + t.data.wer + '"]').click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Person im Nominativ → richtig');

  section('Fall-Detektiv: falsches Wort antippen');
  await amStart(page, '?profil=n2&modus=detektiv&stufe=5');
  t = await task(page);
  eq(await page.locator('.stage .w6-wort').allTextContents(), t.data.worte, 'Wörter des Satzes als Knöpfe auf der Bühne');
  await page.locator('.stage .w6-wort[data-wahl="0"]').click();
  eq(await fehler(page), [t.data.code], 'richtiges Wort angetippt → Code des versteckten Fehlers');
  await page.locator('.stage .w6-wort[data-wahl="' + t.solution + '"]').click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'falsches Wort gefunden');
  { const b = await bubble(page); ok(b.includes(t.data.satz.text), 'Lob nennt den richtigen Satz (' + b + ')'); }
  if (full) await shotAll(page, 'detektiv');

  section('mit, bei, zu, von: zum/zur');
  await amStart(page, '?profil=n2&modus=praep&stufe=4');
  t = await suche(page, x => x.data.v === 'zu', 120);
  ok(!!t, 'Satz mit zu: ' + (t && t.say));
  eq((await page.locator('.entry .w6-pick').allTextContents()).sort(), ['zu den', 'zum', 'zur'], 'Karten zum/zur/zu den');
  await page.locator('.entry .w6-pick[data-wahl="zu den"]').click();
  eq(await fehler(page), ['DAT_AKK'], 'zu den → DAT_AKK');

  section('Regel-Tabelle (Profi)');
  await zurStart(page, 'Ben');
  await waehle(page, 'profi', 6);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w6-zelle').count(), 9, 'neun Felder (Wer?/Wen?/Wem? × der/die/das)');
  const RICHTIG = { nom: { m: 'der', f: 'die', n: 'das' }, akk: { m: 'den', f: 'die', n: 'das' }, dat: { m: 'dem', f: 'der', n: 'dem' } };
  for (const k of ['nom', 'akk', 'dat']) for (const g of ['m', 'f', 'n']) {
    const w = k === 'akk' && g === 'm' ? 'der' : RICHTIG[k][g];
    await page.locator('.w6-pr-karte[data-wahl="' + w + '"]').click();
    await page.locator('.w6-zelle[data-zelle="' + k + '|' + g + '"]').click();
  }
  await page.locator('.w6-pr-pruefen').click();
  eq(await page.locator('.w6-ruf').innerText(), '1 Feld stimmt noch nicht. Schau noch einmal.', 'ein Feld falsch (Einzahl)');
  eq(await page.locator('.w6-zelle.is-falsch').getAttribute('data-zelle'), 'akk|m', 'Wen? der markiert');
  if (full) await shotAll(page, 'profi_fehler');
  await page.locator('.w6-pr-karte[data-wahl="den"]').click();
  await page.locator('.w6-zelle[data-zelle="akk|m"]').click();
  await page.locator('.w6-pr-pruefen').click();
  eq(await page.locator('.w6-ruf').innerText(), 'Super! Die Tabelle stimmt.', 'Tabelle stimmt');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: keine Übung (alle Übungen mit Lesen)');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n2');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'Nichtleser: keine Übung');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 700, 'w6_faelle.html < 700 KB (' + Math.round(kb) + ' KB)');
}

main('w6_faelle', run);
