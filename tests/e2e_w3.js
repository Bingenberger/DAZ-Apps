/* DaZ: neu – E2E-Test der Verben-Werkstatt W3: node tests/e2e_w3.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–2) und N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Ich, du, er mit Personen-Kärtchen, Vokalwechsel → KONJ_VOKAL;
   Verb im Satz getippt (Infinitiv → KONJ_INF); trennbare Verben (TRENN_NICHT, KLAMMER_FALSCH); Perfekt (HILFSV, PART_FORM); Hilfe 1 mit Konjugationstabelle;
   Pantomime zu zweit; Nichtleser mit / ohne Stimme; Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w3_verben.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(KONJ_PERSON|KONJ_INF|KONJ_VOKAL|TRENN_NICHT|KLAMMER_FALSCH|HILFSV|PART_FORM|V2_FEHLT|INVERSION_FEHLT|WORT_VERWECHSELT|RS_\w+)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function leeren(page) {
  for (let i = 0; i < 8 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) {
    await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } });
  }
}
async function legeReihe(page, order) {
  await leeren(page);
  for (const [p, i] of order.entries()) { await page.locator('.entry .ss-karte[data-i="' + i + '"]').click(); await page.locator('.entry .ss-platz').nth(p).click(); }
}
async function tippe(page, text) {      // Umlaute über die Bildschirmtastatur
  for (let i = 0; i < 30; i++) await page.keyboard.press('Backspace');
  for (const c of text) {
    const taste = page.locator('.kb-letter[data-k="' + c.toLowerCase() + '"]');
    if (/[äöüß]/i.test(c) && await taste.count()) { await taste.first().click(); await page.evaluate(() => document.activeElement && document.activeElement.blur()); }
    else await page.keyboard.type(c);
  }
  await page.keyboard.press('Enter');
}
const knopf = (page, cls, w) => page.locator('.entry ' + cls + '[data-w="' + w + '"]').click();
async function answer(page, t, right) {
  const d = t.data, s = t.solution;
  switch (t.kind) {
    case 'wastut': return page.locator('.w3-pick[data-id="' + (right ? s : d.choices.find(x => x !== s)) + '"]').click();
    case 'ichdu':
      if (d.formen) return knopf(page, '.w3-form', right ? s.form : d.formen.find(f => f !== s.form));
      if (d.staemme) await knopf(page, '.w3-stamm', s.stamm);
      return knopf(page, '.w3-endung', right ? s.endung : ['e', 'st', 't', 'en'].find(x => x !== s.endung));
    case 'luecke':
      if (d.choices) return knopf(page, '.w3-form', right ? s : d.choices.find(x => x !== s));
      return tippe(page, right ? s : await page.evaluate(id => LA.w3.infinitiv(LA.data.woerter[id]), d.id) === s ? 'xx' : await page.evaluate(id => LA.w3.infinitiv(LA.data.woerter[id]), d.id));
    case 'trennbar': case 'modal': return legeReihe(page, right ? s : s.slice().reverse());
    case 'perfekt':
      await knopf(page, '.w3-hilfs', right ? s.hilfs : (s.hilfs === 'haben' ? 'sein' : 'haben'));
      return knopf(page, '.w3-endung', s.endung);
    case 'forscher':
      for (const id of (right ? s : s.slice(1))) await page.locator('.w3-fkarte[data-id="' + id + '"]').click();
      return page.locator('.w3-fertig').click();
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
  if (t.kind === 'ichdu' || t.kind === 'luecke') eq(await page.locator('.w3-tabelle td.is-mark').last().innerText(), '___', label + ': Hilfe 1 – Tabelle mit markierter, verdeckter Zeile');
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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Was tut sie?', 'Tu es! (Pantomime)', 'Ich, du, er', 'Verb im Satz'], 'N1: vier Übungen');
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
        await fullRound(page, full && (lp === 'S' || level <= 2), lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Ich, du, er: Personen-Kärtchen, Vokalwechsel fehlt → KONJ_VOKAL');
  await amStart(page, '?profil=n2&modus=ichdu&stufe=4');
  t = await suche(page, x => !!x.data.staemme);
  ok(!!t, 'Aufgabe mit Stammwahl: ' + (t && t.key));
  eq(await page.locator('.w3-person .w3-person-text').innerText(), t.data.ptext, 'Personen-Kärtchen zeigt „' + t.data.ptext + '“');
  ok(await page.locator('.w3-person svg circle').count() >= 1, 'Personen-Kärtchen mit Strichmännchen');
  const alt = t.data.staemme.find(x => x !== t.solution.stamm);
  await knopf(page, '.w3-stamm', alt); await knopf(page, '.w3-endung', t.solution.endung);
  eq(await fehler(page), ['KONJ_VOKAL'], '„' + t.data.ptext + ' ' + alt + t.solution.endung + '“ → KONJ_VOKAL');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'mit Vokalwechsel richtig');
  if (full) await shotAll(page, 'ichdu_vokal');

  section('Verb im Satz getippt: Infinitiv → KONJ_INF');
  await amStart(page, '?profil=n2&modus=luecke&stufe=3');
  t = await suche(page, x => x.data.p !== 3 && x.data.p !== 5);
  await tippe(page, await page.evaluate(id => LA.data.woerter[id].wort, t.data.id));
  eq(await fehler(page), ['KONJ_INF'], 'Infinitiv getippt → KONJ_INF');
  await tippe(page, t.solution);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Form getippt → richtig');
  if (full) await shotAll(page, 'luecke_tippen');

  section('Trennbare Verben: nicht getrennt → TRENN_NICHT, nicht am Ende → KLAMMER_FALSCH, Umstellung richtig');
  await amStart(page, '?profil=n2&modus=trennbar&stufe=5');
  t = await suche(page, x => x.data.satz === 't_aufstehen');
  ok(!!t, 'Satz „Lea steht jetzt auf.“');
  const i = r => t.data.karten.findIndex(k => k.rolle === r);
  await legeReihe(page, [i('subj'), i('verb2'), i('verb'), i('zeit')]);
  eq(await fehler(page), ['TRENN_NICHT'], '„Lea auf steht jetzt.“ → TRENN_NICHT');
  await legeReihe(page, [i('subj'), i('verb'), i('verb2'), i('zeit')]);
  eq(await fehler(page), ['TRENN_NICHT', 'KLAMMER_FALSCH'], '„Lea steht auf jetzt.“ → KLAMMER_FALSCH');
  await legeReihe(page, [i('zeit'), i('verb'), i('subj'), i('verb2')]);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', '„Jetzt steht Lea auf.“ ist richtig');
  if (full) await shotAll(page, 'trennbar_umgestellt');

  section('Perfekt: haben statt sein → HILFSV, gelauft → PART_FORM');
  await amStart(page, '?profil=n2&modus=perfekt&stufe=8');
  t = await suche(page, x => x.solution.hilfs === 'sein' && x.solution.endung === 'en');
  ok(!!t, 'Perfekt mit sein und -en: ' + (t && t.say));
  await knopf(page, '.w3-hilfs', 'haben'); await knopf(page, '.w3-endung', 'en');
  await knopf(page, '.w3-hilfs', 'sein'); await knopf(page, '.w3-endung', 't');
  eq(await fehler(page), ['HILFSV', 'PART_FORM'], 'hat … → HILFSV, ist …-t → PART_FORM');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'richtig: ' + t.say);
  if (full) await shotAll(page, 'perfekt_sein');

  section('Tu es! (Pantomime zu zweit)');
  await zurStart(page, 'Mia');
  await waehle(page, 'pantomime', 1);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  eq(await page.locator('.w3-ruf').innerText(), 'Kind A: Schau das Bild an. Spiel es vor. Kind B schaut nicht hin.', 'Kind A sieht das Bild');
  ok((await page.evaluate(() => window.spoken)).includes('Kind A: Schau das Bild an. Spiel es vor. Kind B schaut nicht hin.'), 'Anweisung für Kind A wird vorgelesen (Nichtleser)');
  const gesucht = await page.locator('.w3-pan-bild img').getAttribute('alt');
  if (full) await shotAll(page, 'pantomime_a');
  await page.locator('.w3-pan-fertig').click();
  eq(await page.locator('.w3-pan .w3-pick').count(), 4, 'Kind B: vier Bilder zur Wahl');
  await page.locator('.w3-pan .w3-pick:not([aria-label="' + gesucht + '"])').first().click();
  eq(await page.locator('.w3-ruf').innerText(), 'Noch nicht. Kind A spielt noch einmal.', 'falsch geraten → nochmal spielen');
  await page.locator('.w3-pan-knopf .btn').click();
  await page.locator('.w3-pan-fertig').click();
  await page.locator('.w3-pan .w3-pick[aria-label="' + gesucht + '"]').click();
  ok((await page.locator('.w3-ruf').innerText()).startsWith('Richtig! Das ist ' + gesucht), 'richtig geraten');
  ok((await page.evaluate(() => window.spoken.slice(-1)[0])).startsWith('Richtig! Das ist ' + gesucht), 'Rückmeldung wird vorgelesen');
  ok(await page.locator('.w3-pan-knopf .btn svg').count() === 1, 'Knopf „Neues Verb“ mit Symbol');
  if (full) await shotAll(page, 'pantomime_b');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Was tut sie? mit Stimme, Pantomime immer');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['wastut', 'pantomime'], 'mit Stimme: Was tut sie? und Pantomime');
  await amStart(page, '?nichtleser=1&profil=n1&modus=wastut');
  t = await task(page);
  ok((await page.evaluate(() => window.spoken)).some(x => x.endsWith(t.say)), 'Satz wird vorgelesen: ' + t.say);
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Nichtleser: lösbar mit Stimme');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['pantomime'], 'ohne Stimme: nur Pantomime');
  await amStart(page, '?profil=n1&modus=wastut');
  t = await task(page);
  eq(await page.locator('.w3-kopf .w3-satz').innerText(), t.say, 'Leser ohne Stimme: Satz steht da statt des stummen Hörknopfs');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w3_verben.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w3_verben', run);
