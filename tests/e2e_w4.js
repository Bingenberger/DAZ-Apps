/* DaZ: neu – E2E-Test der Präpositionen-Werkstatt W4: node tests/e2e_w4.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–3) und N2
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; Codes aus Anhang 1); Leg es hin! per Tastatur; vor/hinter vertauscht → PRAEP_SPIEGEL;
   Versteckspiel zu zweit; Nichtleser mit / ohne Stimme; Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w4_praepositionen.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^(PRAEP_FALSCH|PRAEP_SPIEGEL|WO_WOHIN|KASUS_DAT|KASUS_AKK)$/;

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.task; return t && { kind: t.kind, key: t.key, level: t.level, solution: t.solution, data: t.data, say: t.say, hints: t.hints }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
const sel = v => '"' + String(v).replace(/"/g, '\\"') + '"';
async function lege(page, ding, platz) {
  await page.locator('.sz-ding[data-id="' + ding + '"]').click();
  await page.locator('.sz-ort[data-id=' + sel(platz) + ']').click();
}
async function answer(page, t, right) {
  const d = t.data, s = t.solution;
  if (t.kind === 'legen') return lege(page, d.k.ding, right ? s : d.choices.find(c => c !== s));
  if (t.kind === 'plan') {
    const belegt = Object.values(s), stand = await page.evaluate(() => { const o = {}; document.querySelectorAll('.sz-ort .sz-ding').forEach(x => { o[x.dataset.id] = x.closest('.sz-ort').dataset.id; }); return o; });
    const frei = await page.evaluate(b => [...document.querySelectorAll('.sz-ort')].map(x => x.dataset.id).filter(id => !b.includes(id)), belegt);
    for (const [i, k] of d.ks.entries()) {
      const ziel = !right && i === 0 ? frei[0] : s[k.ding];
      if (stand[k.ding] !== ziel) await lege(page, k.ding, ziel);
    }
    return;
  }
  if (t.kind === 'sagen' && d.sub === 'artikel') {
    const art = right ? s.art : await page.locator('.w4-reihe[data-feld="art"] .w4-wort:visible:not([data-wert="' + s.art + '"])').first().getAttribute('data-wert');
    await page.locator('.w4-reihe[data-feld="praep"] .w4-wort[data-wert="' + s.praep + '"]').click();
    return page.locator('.w4-reihe[data-feld="art"] .w4-wort[data-wert="' + art + '"]').click();
  }
  const c = right ? s : await page.locator('.entry .w4-pick:visible:not([data-wahl=' + sel(s) + '])').first().getAttribute('data-wahl');
  return page.locator('.entry .w4-pick[data-wahl=' + sel(c) + ']').click();
}
async function waehle(page, modeId, level) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId) }).click();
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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Wo ist die Katze?', 'Leg es hin!', 'Sag, wo es ist', 'Versteckspiel'], 'N1: vier Übungen');
  if (full) await shotAll(page, 'start_N1');
  await zurStart(page, 'Ben');
  eq(await page.locator('.mode-tile').count(), 6, 'N2: sechs Übungen');
  if (full) await shotAll(page, 'start_N2');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(() => LA.data.manifest.modes.filter(m => !m.free).map(m => m.id))) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full && (lp === 'S' ? level >= 3 : level === 1), lp + '_' + modeId + level);
      }
    }
  }

  let t;
  section('Leg es hin!: vor statt hinter → PRAEP_SPIEGEL; per Tastatur richtig');
  await amStart(page, '?profil=n2&modus=legen&stufe=2');
  t = await suche(page, x => x.data.k.praep === 'hinter', 120);
  ok(!!t, 'Aufgabe mit hinter: ' + (t && t.say));
  await lege(page, t.data.k.ding, 'vor:' + t.data.k.ort);
  eq(await fehler(page), ['PRAEP_SPIEGEL'], 'vor statt hinter → PRAEP_SPIEGEL');
  await page.locator('.sz-ding[data-id="' + t.data.k.ding + '"]').focus();
  await page.keyboard.press('Enter');
  const ziele = await page.evaluate(() => ['_vorrat'].concat([...document.querySelectorAll('.sz-ort')].map(x => x.dataset.id)));
  for (let i = 0; i <= ziele.indexOf(t.solution); i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Tab, Enter, Pfeiltasten, Enter legt an den richtigen Platz');
  if (full) await shotAll(page, 'legen_hinter');

  section('Wo? oder Wohin?: falscher Artikel bleibt nicht im Satz, Lösung setzt den richtigen ein');
  await amStart(page, '?profil=n2&modus=wowohin&stufe=5');
  t = await task(page);
  await answer(page, t, false);
  eq(await page.locator('.w4-bildbox .w4-satz').innerText(), t.data.luecke, 'nach dem Fehler wieder Lücke');
  await answer(page, t, false); await answer(page, t, false);
  eq(await page.locator('.w4-bildbox .w4-satz').innerText(), t.data.luecke.replace('___', t.solution), 'Lösung im Satz');

  section('Szene: hinter verdeckt, vor überdeckt (Betrachtersicht)');
  await amStart(page, '?profil=n2&modus=wo&stufe=2');
  const z = await page.evaluate(() => {
    const zi = el => Number(getComputedStyle(el).zIndex);
    const m = document.querySelector('.w4-moebel');
    return { moebel: zi(m), dinge: [...document.querySelectorAll('.w4-pick .w4-ding')].map(zi) };
  });
  ok(z.dinge.every(x => x !== z.moebel), 'Dinge liegen vor oder hinter dem Möbel, nie gleichauf (' + JSON.stringify(z) + ')');

  section('Versteckspiel (zu zweit)');
  await zurStart(page, 'Mia');
  await waehle(page, 'verstecken', 1);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  ok((await page.locator('.w4-ruf').innerText()).startsWith('Kind A: Versteck '), 'Kind A versteckt');
  const ding = await page.locator('.w4-vs .sz-ding').getAttribute('data-id');
  const plaetze = await page.locator('.w4-vs .sz-ort').evaluateAll(xs => xs.map(x => x.dataset.id));
  await lege(page, ding, plaetze[1]);
  if (full) await shotAll(page, 'verstecken_a');
  await page.locator('.w4-vs-fertig').click();
  eq(await page.locator('.w4-vs .w4-ding').count(), 0, 'Kind B sieht das Ding nicht');
  eq(await page.locator('.w4-frage').count(), plaetze.length, 'eine Fragekarte je Platz');
  ok(/^Ist (der|die|das) \S+ .+\?$/.test(await page.locator('.w4-frage').first().innerText()), 'Fragekarte „Ist der Ball …?“');
  await page.locator('.w4-frage[data-platz=' + sel(plaetze[0]) + ']').click();
  eq(await page.locator('.w4-ruf').innerText(), 'Nein, da ist es nicht.', 'falscher Platz → Nein');
  if (full) await shotAll(page, 'verstecken_b');
  await page.locator('.w4-frage[data-platz=' + sel(plaetze[1]) + ']').click();
  ok((await page.locator('.w4-ruf').innerText()).startsWith('Ja! '), 'richtiger Platz → Ja!');
  eq(await page.locator('.w4-vs .w4-ding').count(), 1, 'Ding wird gezeigt');
  ok((await page.evaluate(() => window.spoken.slice(-1)[0])).startsWith('Ja! '), 'Antwort wird vorgelesen');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: Wo ist die Katze? und Leg es hin! mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['wo', 'legen'], 'mit Stimme: Wo ist die Katze? und Leg es hin!');
  await amStart(page, '?nichtleser=1&profil=n1&modus=legen&stufe=1');
  t = await task(page);
  eq(await page.locator('.w4-satz').count(), 0, 'Nichtleser: kein Satz zu lesen');
  ok((await page.evaluate(() => window.spoken)).some(s => s.includes(t.say)), 'Satz wird vorgelesen');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Ding hingelegt → richtig');
  if (full) await shotAll(page, 'nichtleser_legen');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().length), 0, 'ohne Stimme: keine Übung');
  await amStart(page, '?profil=n1&modus=wo&stufe=1');
  t = await task(page);
  eq(await page.locator('.w4-hoerbox .w4-satz').innerText(), t.say, 'Leser ohne Stimme: Satz steht da');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w4_praepositionen.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w4_praepositionen', run);
