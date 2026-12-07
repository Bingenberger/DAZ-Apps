/* DaZ: neu – E2E-Test der Schreib-Werkstatt W9: node tests/e2e_w9.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 und N2 (richtig / falsch / Hilfe 1 /
   Hilfe 2, Rest richtig; RS-Codes) – Schreiben über die Bildschirmtastatur; N1 lautgetreu gewürdigt; Text nach Mustertext mit „Meinst du …?“
   bis in die Mappe; Bildergeschichte mit Satzzeichen-Prüfung; Mappe und Lehrkraftansicht; Mappe nicht in SCORM; Nichtleser; Layout; Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w9_schreiben.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^RS_(GROSS|LAUT_FEHLT|UMLAUT|DEHNUNG|DOPPEL|AUSLAUT|SP_ST|DREHER|LAUTGETREU)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
/** Text über die Bildschirmtastatur tippen (⇧ für Großbuchstaben), vorher leeren; ok: Fertig-Taste. */
async function tippe(page, text, okDruecken, scope) {
  const s = scope || '.entry';
  await page.evaluate(sc => { const b = document.querySelector(sc + ' .kb-back'), d = document.querySelector(sc + ' .kb-display'); for (let i = 0; i < 60 && d.innerText.trim(); i++) b.click(); }, s);
  for (const c of text) {
    if (c === ' ') { await page.locator(s + ' .kb-space').click(); continue; }
    if ('.!?,'.includes(c)) { await page.locator(s + ' .kb-punkt[data-k="' + c + '"]').click(); continue; }
    const k = c.toLowerCase();
    if (c !== k) await page.locator(s + ' .kb-shift').click();
    await page.locator(s + ' .kb-letter[data-k="' + k + '"]').click();
  }
  if (okDruecken !== false) await page.locator(s + ' .kb-ok').click();
}
const falschVon = w => (w.length > 2 ? w.slice(0, 1) + w.slice(2) : w + 'x');
async function answer(page, t, right) {
  if (t.data.choices) {
    const c = right ? t.solution : await page.locator('.entry .w9-pick:visible:not([data-wahl="' + t.solution + '"])').first().getAttribute('data-wahl');
    return page.locator('.entry .w9-pick[data-wahl="' + c + '"]').click();
  }
  if (t.kind === 'merkwort' && await page.locator('.w9-merk-go').count()) await page.locator('.w9-merk-go').click();
  if (t.kind === 'muster') {
    const [id, w] = t.solution.split('|');
    await page.locator('.w9-musterbild[data-wahl="' + id + '"]').click();
    return tippe(page, right ? w : falschVon(w));
  }
  if (t.kind === 'silben') {
    const sil = right ? t.data.silben : [falschVon(t.data.silben.join(''))].concat(t.data.silben.slice(1).map(() => ''));
    for (const s of sil) { if (s) await tippe(page, s); }
    if (!right) for (let i = 1; i < t.data.silben.length; i++) await tippe(page, 'a');
    return;
  }
  return tippe(page, right ? t.solution : falschVon(t.solution));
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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Laute hören', 'Silben schreiben', 'Merkwort', 'Sätze nach Muster', 'Text nach Mustertext', 'Meine Mappe'], 'N1: sechs Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 8, 'N2: acht Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(l => LA.data.manifest.modes.filter(m => !m.free && m.profiles.includes(l)).map(m => m.id), lp)) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full, lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Merkwort N1: lautgetreu richtig wird gewürdigt');
  await amStart(page, '?profil=n1&modus=merkwort&stufe=3');
  t = await suche(page, x => x.data.id === 'hund' || x.data.id === 'kind' || x.data.id === 'mund' || x.data.id === 'hand' || x.data.id === 'bild' || x.data.id === 'wind', 80);
  ok(!!t, 'Wort mit d am Ende: ' + (t && t.solution));
  await page.locator('.w9-merk-go').click();
  await tippe(page, t.solution.slice(0, -1) + 't');
  eq(await page.locator('.w9-lob').innerText(), 'Man hört alles! Schau, so schreibt man es: ' + t.solution, 'Würdigung lautgetreu mit richtiger Schreibung');
  eq(await fehler(page), ['RS_LAUTGETREU'], 'Code RS_LAUTGETREU');
  ok(await page.locator('.kb-ch.is-stelle').count() >= 1, 'Stelle orange markiert');
  if (full) await shotAll(page, 'merkwort_lautgetreu');

  section('Silben schreiben: ⌫ im leeren Kasten holt die vorige Silbe zurück');
  await amStart(page, '?profil=n2&modus=silben&stufe=2');
  t = await task(page);
  await tippe(page, t.data.silben[0] + 'x');
  eq(await page.locator('.w9-silbe').first().innerText(), t.data.silben[0] + 'x', 'erste Silbe (mit Tippfehler) bestätigt');
  await page.locator('.entry .kb-back').click();
  eq(await page.evaluate(() => document.querySelector('.entry .kb-display').innerText.trim()), t.data.silben[0] + 'x', 'vorige Silbe wieder in der Anzeige');
  await page.locator('.entry .kb-back').click();
  await page.locator('.entry .kb-ok').click();
  for (const sl of t.data.silben.slice(1)) await tippe(page, sl);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'korrigiert → richtig');

  section('Sätze nach Muster: Hilfe 2 und Lösung zum gewählten Bild');
  await amStart(page, '?profil=n1&modus=muster&stufe=4');
  t = await task(page);
  const zweites = t.data.bilder[1], wort2 = await page.evaluate(id => LA.woerter.get(id).wort, zweites);
  await page.locator('.w9-musterbild[data-wahl="' + zweites + '"]').click();
  for (let i = 0; i < 3; i++) await tippe(page, falschVon(wort2));
  ok((await bubble(page)).includes(wort2 + '.'), 'Hilfe 2 nennt das gewählte Wort (' + (await bubble(page)) + ')');
  eq(await page.evaluate(() => document.querySelector('.entry .kb-display').innerText.trim()), wort2, 'Lösung zeigt das gewählte Wort');

  section('Text nach Mustertext: lesen, Stellen füllen, „Meinst du …?“, Mappe');
  await zurStart(page, 'Mia');
  await waehle(page, 'mustertext', 6);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w9-thema').count(), 4, 'N1: vier Mustertexte');
  if (full) await shotAll(page, 'mustertext_auswahl');
  await page.locator('.w9-thema[data-id="zimmer"]').click();
  eq(await page.locator('.w9-tausch').allTextContents(), ['ein Bett', 'eine Lampe', 'einen Ball'], 'Mustertext mit farbigen Tauschwörtern');
  ok((await page.evaluate(() => window.spoken)).some(s => s.startsWith('In meinem Zimmer ist ein Bett.')), 'Mustertext wird vorgelesen');
  if (full) await shotAll(page, 'mustertext_lesen');
  await page.locator('.w9-los').click();
  eq(await page.locator('.w9-stelle').count(), 3, 'drei Lücken');
  await page.locator('.w9-stelle[data-i="0"]').click(); await page.locator('.w9-wortkarte').nth(2).click();
  await page.locator('.w9-fertig').click();
  eq(await page.locator('.w9-ruf').innerText(), 'Da fehlt noch etwas. Schreib weiter.', 'leere Lücke → weiterschreiben');
  await page.locator('.w9-stelle[data-i="1"]').click(); await page.locator('.w9-wortkarte').first().click();
  await page.locator('.w9-stelle[data-i="2"]').click(); await tippe(page, 'einen ball', false, '.w9-frei-kb');
  eq(await page.locator('.w9-stelle[data-i="2"]').innerText(), 'einen ball', 'eigenes Wort in der Lücke');
  if (full) await shotAll(page, 'mustertext_schreiben');
  await page.locator('.w9-fertig').click();
  eq(await page.locator('.w9-frage').allTextContents(), ['Meinst du Ball?'], 'Frage „Meinst du Ball?“ (kein Fehler)');
  if (full) await shotAll(page, 'mustertext_frage');
  await page.locator('.w9-frage').click();
  eq(await page.locator('.w9-stelle[data-i="2"]').innerText(), 'einen Ball', 'Vorschlag übernommen');
  await page.locator('.w9-fertig').click();
  eq(await page.locator('.w9-ruf').innerText(), 'Super! Dein Text ist in der Mappe.', 'Text in der Mappe');
  const text1 = await page.locator('.w9-fertigtext').innerText();
  ok(/^In meinem Zimmer ist ein \S+\. Da ist auch eine Lampe\. Ich habe einen Ball\.$/.test(text1) || /^In meinem Zimmer ist .+\. Da ist auch .+\. Ich habe einen Ball\.$/.test(text1), 'fertiger Text: ' + text1);
  if (full) await shotAll(page, 'mustertext_fertig');

  section('Meine Mappe und Lehrkraftansicht; Mappe nicht in SCORM');
  await zurStart(page, 'Mia');
  await waehle(page, 'mappe', 6);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w9-mappe li').count(), 1, 'ein Text in der Mappe');
  ok((await page.locator('.w9-mappe').innerText()).includes(text1), 'Text in der Mappe');
  await page.locator('.w9-mappe .w9-hoer').click();
  eq(await page.evaluate(() => window.spoken.slice(-1)[0]), text1, 'Text wird vorgelesen');
  if (full) await shotAll(page, 'mappe');
  ok(!(await page.evaluate(() => LA.scorm.pack(LA.shell.session.pdata, 'F', LA.data.manifest))).includes('Zimmer'), 'Mappe nicht in SCORM-suspend_data');
  ok(!(await page.evaluate(() => LA.log.toCSV([{ profile: LA.shell.session.profile || { id: 'x', name: 'Mia' }, pdata: LA.shell.session.pdata }], LA.data.manifest))).includes('Zimmer'), 'Mappe nicht im CSV');
  await page.goto(URL0);
  await openTeacher(page);
  await tab(page, 'Auswertung');
  await page.locator('.t-body select').first().selectOption({ label: 'Mia' });
  const lk = await page.locator('.t-app').innerText();
  ok(lk.includes('Mappe') && lk.includes(text1), 'Lehrkraft sieht die Mappe');
  if (full) await shotAll(page, 'lehrkraft');
  await closeTeacher(page);

  section('Bildergeschichte (N2): Satzanfänge, Wortgeländer, Punkt am Ende');
  await zurStart(page, 'Ben');
  await waehle(page, 'geschichte', 7);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  await page.locator('.w9-thema[data-id="basteln"]').click();
  eq(await page.locator('.w9-anfang').allTextContents(), ['Zuerst', 'Dann', 'Am Ende'], 'Satzanfänge');
  for (let i = 0; i < 3; i++) { await page.locator('.w9-stelle[data-i="' + i + '"]').click(); await page.locator('.w9-wortkarte').first().click(); }
  await page.locator('.w9-fertig').click();
  eq(await page.locator('.w9-ruf').innerText(), 'Am Ende vom Satz steht ein Punkt.', 'Punkt fehlt → Hinweis');
  for (let i = 0; i < 3; i++) { await page.locator('.w9-stelle[data-i="' + i + '"]').click(); await page.locator('.w9-frei-kb .kb-punkt[data-k="."]').click(); }
  if (full) await shotAll(page, 'geschichte');
  await page.locator('.w9-fertig').click();
  eq(await page.locator('.w9-fertigtext').innerText(), 'Zuerst schneide ich Papier. Dann klebe ich ein Bild. Am Ende zeige ich das Bild.', 'Geschichte in der Mappe');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: nur Laute hören, ohne Lücke');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['laute'], 'mit Stimme: Laute hören');
  await amStart(page, '?nichtleser=1&profil=n1&modus=laute&stufe=1');
  for (let i = 0; i < 8; i++) { t = await task(page); ok(t.data.sub !== 'luecke', 'keine Lücke für Nichtleser (' + t.key + ')'); await page.evaluate(() => LA.shell.nextTask()); }
  ok((await page.evaluate(() => window.spoken)).length > 0, 'Wörter werden vorgelesen');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w9_schreiben.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w9_schreiben', run);
