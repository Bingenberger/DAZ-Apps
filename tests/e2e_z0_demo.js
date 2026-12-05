/* DaZ: neu – E2E-Test der Demo-App z0 (Hör genau, Der/die/das, Merkwort): node tests/e2e_z0_demo.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, je Übung eine Runde mit richtig / falsch / Hilfe 1 / Hilfe 2, N1 liest automatisch vor
   (Sprachausgabe nachgebildet), ohne Stimme und mit nichtleser=1&profil=n1 bleibt „Hör genau“ lösbar und Merkwort ist ausgeblendet,
   Speichern/Neuladen, Lehrkraftbereich (Einstufung, „Weiter üben in“), Export ggs-daz-export, Import mit Lernweg Fuchs → N2,
   Bildnachweis, Layout in vier Formaten (Bildschirmfotos mit --shots). */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const URL0 = 'file://' + path.join(ROOT, 'dist', 'z0_demo.html');
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => window.spoken.push(u.text), cancel() {}, addEventListener() {} } });
};

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.task; return t && { kind: t.kind, id: t.data.id, solution: t.solution, rep: !!t.rep, label: LA.woerter.label(t.data.id), choices: t.data.choices }; });
const bubble = page => page.locator('.bubble-text').textContent();
async function answer(page, t, right) {
  if (t.kind === 'hoeren') {
    if (right) return page.locator('.pick[data-id="' + t.solution + '"]').click();
    return page.locator('.pick:visible:not([data-id="' + t.solution + '"])').first().click();
  }
  if (t.kind === 'artikel') {
    const g = right ? t.solution : (await page.locator('.garage:visible:not([data-genus="' + t.solution + '"])').first().getAttribute('data-genus'));
    await page.locator('.art-chip').click();
    return page.locator('.garage[data-genus="' + g + '"]').click();
  }
  if (await page.locator('.merk-go').count()) await page.locator('.merk-go').click();
  for (let i = 0; i < 30; i++) await page.keyboard.press('Backspace');
  await page.keyboard.type(right ? t.solution : t.solution.slice(0, -1) + 'x');
  return page.keyboard.press('Enter');
}
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function startMode(page, title) {
  await page.locator('.mode-tile', { hasText: title }).click();
  await page.locator('.btn-go').click();
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click();
}
/** Erste Aufgabe: richtig; zweite: falsch, falsch (Hilfe 1), falsch (Hilfe 2); Rest richtig bis zum Ergebnis. */
async function fullRound(page, full, shotName) {
  let t = await task(page);
  await answer(page, t, true);
  eq(await bubble(page), 'Richtig! Das ist ' + t.label + '.', t.kind + ': Lob nennt das Wort mit Artikel');
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', t.kind + ': grüne Rückmeldung');
  if (full) await shotAll(page, shotName + '_richtig');
  await weiter(page);
  t = await task(page);
  await answer(page, t, false);
  eq(await bubble(page), 'Schau noch einmal genau hin.', t.kind + ': 1. Fehler');
  ok(!(await page.locator('.stage.has-hint').count()), t.kind + ': nach dem 1. Fehler noch keine Hilfe');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, t.kind + ': 2. Fehler → Hilfe 1');
  if (t.kind === 'hoeren') eq(await page.locator('.pick:visible').count(), 2, 'Hilfe 1: Auswahl wird kleiner (2 Bilder)');
  if (t.kind === 'artikel') eq(await page.locator('.garage:visible').count(), 2, 'Hilfe 1: nur noch zwei Garagen');
  if (t.kind === 'merkwort') ok(await page.locator('.kb-ch.is-stelle').count() >= 1, 'Merkwort: Fehlerstelle orange markiert');
  if (full) await shotAll(page, shotName + '_hilfe1');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, t.kind + ': 3. Fehler → Hilfe 2');
  eq(await bubble(page), 'So heißt es: ' + t.label + '.', t.kind + ': Lösung wird genannt');
  if (t.kind === 'hoeren') eq(await page.locator('.pick.is-solution').getAttribute('data-id'), t.solution, 'Hilfe 2: richtiges Bild hervorgehoben');
  if (t.kind === 'artikel') ok(await page.locator('.garage[data-genus="' + t.solution + '"] .art-chip').count() === 1, 'Hilfe 2: Wort liegt in der richtigen Garage');
  if (t.kind === 'merkwort') eq(await page.locator('.kb-text').innerText(), t.solution, 'Hilfe 2: Wort steht in der Anzeige');
  if (full) await shotAll(page, shotName + '_hilfe2');
  await weiter(page);
  const errs = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(errs.err.length, 3, t.kind + ': drei Fehler protokolliert');
  if (t.kind === 'artikel') eq(errs.data, { richtung: errs.answer[0] + '>' + t.solution }, 'Artikel: Richtung im Protokoll');
  while (await page.locator('.round').count()) {
    if (await page.locator('.bubble-actions .btn').count() && !(await page.evaluate(() => !!(LA.shell.round && LA.shell.round.task)))) { await page.locator('.bubble-actions .btn').last().click(); continue; }
    await answer(page, await task(page), true); await weiter(page);
  }
  await page.waitForSelector('.result');
}

async function run(browser, name, tmp) {
  const full = name === 'Chromium';
  let ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  let page = await newPage(ctx);

  section('Start, Kinder anlegen');
  await page.goto(URL0);
  await openTeacher(page);
  await addChild(page, 'Mia', 'F'); await addChild(page, 'Ben', 'S');
  await closeTeacher(page);
  eq(await page.locator('.profile-tile span').allTextContents(), ['Mia', 'Ben', 'Gast'], 'Profilkacheln');
  if (full) await shotAll(page, 'profilwahl');

  section('N1: Hör genau – automatisches Vorlesen, Rückmeldestufen');
  await page.locator('.profile-tile', { hasText: 'Mia' }).click();
  eq(await page.locator('.mode-tile').count(), 3, 'drei Übungen');
  if (full) await shotAll(page, 'start_N1');
  await startMode(page, 'Hör genau');
  eq(await page.locator('.progress .dot').count(), 5, 'N1-Runde hat 5 Aufgaben');
  let t = await task(page);
  eq(t.choices.length, 3, 'N1: drei Bilder');
  ok((await page.evaluate(() => window.spoken)).includes('Hör zu. Tipp auf das Bild. ' + t.label), 'N1: Aufgabe und Wort werden automatisch vorgelesen');
  await page.locator('.hoer-btn').click();
  eq(await page.evaluate(() => window.spoken.slice(-1)[0]), t.label, 'Knopf „Hör noch einmal“');
  if (full) await shotAll(page, 'hoeren_N1');
  await fullRound(page, full, 'hoeren');
  if (full) await shotAll(page, 'ergebnis');

  section('N1: Der, die oder das?');
  await page.locator('.result-actions .btn', { hasText: 'Andere Übung' }).click();
  await startMode(page, 'Der, die oder das?');
  t = await task(page);
  ok(await page.locator('.stage .wc-artikel').count() === 0, 'Wortkarte ohne Artikel');
  if (full) await shotAll(page, 'artikel_N1');
  // einmal richtig per Ziehen mit der Maus
  const a = await page.locator('.art-chip').boundingBox(), b = await page.locator('.garage[data-genus="' + t.solution + '"]').boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * i / 8, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * i / 8);
  await page.mouse.up();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Ablegen per Ziehen');
  await weiter(page);
  await page.locator('.result-actions .btn, .top-btn[aria-label="Zurück"]').first().click().catch(() => {});
  await page.goto(URL0);
  await page.locator('.profile-tile', { hasText: 'Mia' }).click();
  await startMode(page, 'Der, die oder das?');
  await fullRound(page, full, 'artikel');

  section('N2: Merkwort und Hör genau mit 6 Bildern');
  await page.goto(URL0);
  await page.locator('.profile-tile', { hasText: 'Ben' }).click();
  await startMode(page, 'Merkwort');
  eq(await page.locator('.progress .dot').count(), 8, 'N2-Runde hat 8 Aufgaben');
  ok(await page.locator('.stage .wordcard .wc-artikel').count() === 1, 'Merkwort: Wortkarte mit Artikel');
  if (full) await shotAll(page, 'merkwort_ansehen');
  await page.locator('.merk-go').click();
  ok(await page.locator('.stage .wordcard.is-covered').count() === 1, 'Wort ist abgedeckt');
  eq(await page.locator('.kb-abc').count(), 1, 'N2: volle Tastatur');
  eq((await page.$$('input, textarea')).length, 0, 'kein Texteingabefeld (keine Systemtastatur)');
  if (full) await shotAll(page, 'merkwort_schreiben');
  await fullRound(page, full, 'merkwort');
  await page.locator('.result-actions .btn', { hasText: 'Andere Übung' }).click();
  for (let r = 0; r < 2; r++) {                        // genug Aufgaben für eine Einstufung
    await startMode(page, 'Hör genau');
    if (!r) { eq((await task(page)).choices.length, 6, 'N2: sechs Bilder'); if (full) await shotAll(page, 'hoeren_N2'); }
    while (await page.locator('.round').count()) { await answer(page, await task(page), true); await weiter(page); }
    await page.locator('.result-actions .btn', { hasText: 'Andere Übung' }).click();
  }

  section('Speichern und Neuladen');
  const benId = await page.evaluate(() => LA.shell.session.profile.id);
  const vorher = await page.evaluate(id => JSON.parse(localStorage.getItem('ggs-daz:v1:z0:' + id)).log.length, benId);
  ok(vorher >= 24, 'Arbeitsstand gespeichert (' + vorher + ' Einträge)');
  ok(await page.evaluate(id => Object.keys(JSON.parse(localStorage.getItem('ggs-daz:v1:z0:' + id)).leitner.cards).length > 0, benId), 'Leitner-Kasten je Wort gespeichert');
  await page.reload();
  eq(await page.locator('.profile-tile span').allTextContents(), ['Mia', 'Ben', 'Gast'], 'Profile nach Neuladen');
  eq(await page.evaluate(id => JSON.parse(localStorage.getItem('ggs-daz:v1:z0:' + id)).log.length, benId), vorher, 'Protokoll nach Neuladen');

  section('Lehrkraftbereich: Einstufung, Weiter üben in, Export, Import');
  await openTeacher(page);
  await tab(page, 'Auswertung');
  await page.locator('.t-body select').first().selectOption({ label: 'Ben' });
  const comp = await page.locator('.t-body').innerText();
  ok(/Weiter üben in: Schulsachen/.test(comp), "„Weiter üben in“ nennt die Kiste K2 mit Titel");
  ok(await page.locator('.t-comp .amp-label').count() >= 1, 'Einstufung vorhanden');
  if (full) await shotAll(page, 'lehrkraft_auswertung');
  await tab(page, 'Daten');
  const jsonPath = path.join(tmp, 'sicherung_' + name + '.json');
  if (name !== 'WebKit') {
    const dl = await Promise.all([page.waitForEvent('download'), page.locator('.t-body .btn', { hasText: 'Alles sichern' }).click()]);
    await dl[0].saveAs(jsonPath);
  } else {
    await page.locator('.t-body .btn', { hasText: 'Alles sichern' }).click();
    fs.writeFileSync(jsonPath, await page.evaluate(() => LA.storage.lastDownload.text));
  }
  const backup = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  eq([backup.type, backup.app, backup.profiles.length], ['ggs-daz-export', 'z0', 2], 'Export-Datei');
  backup.profiles.find(p => p.name === 'Mia').lp = 'Fuchs';
  fs.writeFileSync(jsonPath, JSON.stringify(backup));
  await page.locator('.t-body .btn', { hasText: 'Alles löschen' }).click();
  await page.locator('.dialog .btn-primary').click();
  await tab(page, 'Daten');
  await page.locator('.t-body input[type=file]').setInputFiles(jsonPath);
  await page.waitForFunction(() => /Kinder neu angelegt/.test(document.querySelector('.t-body [role=status]').textContent));
  eq(await page.evaluate(() => LA.profiles.list().find(p => p.name === 'Mia').lp), 'S', 'Import: Lernweg Fuchs wird N2');
  await closeTeacher(page);

  section('Bildnachweis');
  await page.goto(URL0 + '?profil=n2');
  await page.locator('.profile-tile', { hasText: 'Ben' }).click();
  await page.locator('.info-btn').click();
  ok((await page.locator('.credits').innerText()).includes('symbole.urff.app (CC BY 4.0)'), 'Info-Seite nennt symbole.urff.app (CC BY 4.0)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Ohne Stimme, Nichtleser N1');
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
  ok(await page.evaluate(() => document.body.classList.contains('no-speech')), 'ohne deutsche Stimme: Vorlese-Knöpfe aus');
  eq(await page.locator('.mode-tile').count(), 2, 'Nichtleser: Merkwort ausgeblendet');
  ok(!(await page.locator('.mode-tile', { hasText: 'Merkwort' }).count()), 'keine Kachel Merkwort');
  if (full) await shotAll(page, 'nichtleser_start');
  await startMode(page, 'Hör genau');
  t = await task(page);
  ok(await page.locator('.lese-wort').count() === 1, 'ohne Stimme: Wort wird gezeigt statt vorgelesen');
  if (full) await shotAll(page, 'hoeren_ohne_stimme');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Hör genau ohne Stimme lösbar');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
}

main('z0_demo', run);
