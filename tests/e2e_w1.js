/* DaZ: neu – E2E-Test der Artikel-Werkstatt W1: node tests/e2e_w1.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde (N1 Stufen 1–3, N2 1–7)
   mit richtig / falsch / Hilfe 1 (Garage blinkt) / Hilfe 2 (Karte in der richtigen Garage, „Das heißt: …“), Garagen per Tastatur,
   Einstellungen Artikelfarben/Symbole/Kiste, Nichtleser ohne Stimme, Layout in vier Formaten (Bildschirmfotos mit --shots). */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const URL0 = 'file://' + path.join(ROOT, 'dist', 'w1_artikel.html');
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => window.spoken.push(u.text), cancel() {}, addEventListener() {} } });
};
const OHNE_STIMME = () => { Object.defineProperty(window, 'speechSynthesis', { value: undefined }); };

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.task; return t && { kind: t.kind, id: t.data.id, level: t.data.level, solution: t.solution, loesung: t.loesung, rep: !!t.rep, data: t.data }; });
const bubble = page => page.locator('.bubble-text').textContent();
const weiter = page => page.locator('.confirm-box .btn-go').click();
async function answer(page, t, right) {
  if (t.kind === 'garagen' || t.kind === 'komposita' || (t.kind === 'regel' && t.data.sub === 'wort')) {
    const z = right ? t.solution : await page.locator('.garage:visible:not([data-z="' + t.solution + '"])').first().getAttribute('data-z');
    await page.locator('.art-pool .art-chip').click();
    return page.locator('.garage[data-z="' + z + '"]').click();
  }
  if (t.kind === 'paare') {
    const [u, b] = right ? t.solution : [t.solution[0], ['der', 'die', 'das'].find(x => x !== t.solution[1])];
    await page.locator('.lk-art[data-id="' + u + '"]').click();
    return page.locator('.lk-art[data-id="' + b + '"]').click();
  }
  if (t.kind === 'luecke' || t.kind === 'kein' || t.kind === 'regel') {
    const a = right ? t.solution : t.data.wahl.find(x => x !== t.solution);
    return page.locator('.lk-art[data-id="' + a + '"]').click();
  }
  throw new Error('unbekannte Übung ' + t.kind);
}
async function waehle(page, modeId, level) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId) }).click();
  const titel = await page.evaluate(l => LA.data.manifest.levels.find(x => x.id === l).title, level);
  if (await page.locator('.level-more').count()) await page.locator('.level-more').click();
  if (await page.locator('.level-btn').count()) await page.locator('.level-btn').filter({ has: page.locator('span', { hasText: new RegExp('^' + titel.replace(/[+()]/g, '\\$&') + '$') }) }).click();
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
  if (t.kind === 'garagen') {
    eq(await page.locator('.garage.is-blink').getAttribute('data-z'), t.solution, label + ': Hilfe 1 – richtige Garage blinkt');
    { const sp = await page.evaluate(() => window.spoken.slice(-3)); ok(sp.some(x => x.endsWith(t.loesung)), label + ': Hilfe 1 – Wort mit Artikel vorgelesen ' + JSON.stringify(sp)); }
  }
  if (full) await shotAll(page, label + '_hilfe1');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2');
  eq(await bubble(page), 'Das heißt: ' + t.loesung + '.', label + ': Hilfe 2 nennt die Lösung');
  if (t.kind === 'garagen' || t.kind === 'komposita') eq(await page.locator('.garage[data-z="' + t.solution + '"] .art-chip').count(), 1, label + ': Hilfe 2 – Karte in der richtigen Garage');
  if (t.kind === 'komposita') eq(await page.locator('.ko-teil.is-letzt').count(), 1, label + ': Hilfe 1 – letztes Wort markiert');
  if (t.kind === 'regel') ok(await page.locator('.rg-endung.is-hilfe').count() >= 1, label + ': Hilfe 1 – Endung hervorgehoben');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(e.err.length, 3, label + ': drei Fehler protokolliert (' + e.err.join(',') + ')');
  ok(e.err.every(c => /^(ART_|KOMP_)/.test(c)), label + ': Fehlercodes aus Anhang 1');
  await rundeFertig(page);
}
const zurStart = async (page, name) => { await page.goto(URL0); await page.locator('.profile-tile', { hasText: name }).click(); };
const levelsOf = (page, modeId, lp) => page.evaluate(([m, l]) => LA.engine.levels(LA.data.manifest, m, l).map(x => x.id), [modeId, lp]);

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
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Garagen-Spiel', 'Artikel-Memory', 'Welcher Artikel fehlt?'], 'N1: drei Übungen');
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
        eq((await task(page)).level || level, level, 'Stufe ' + level);
        await fullRound(page, full && (level === 1 || level === 3 || level >= 4), lp + '_' + modeId + level);
      }
    }
  }

  section('Artikel-Memory: Paar = gleicher Artikel, zu Ende spielen');
  for (const [kind, level] of [['Mia', 1], ['Ben', 3]]) {
    await zurStart(page, kind);
    await waehle(page, 'memory', level);
    await page.locator('.btn-go').click();
    eq(await page.locator('.mem-karte').count(), 8, kind + ': acht Karten');
    if (full) await shotAll(page, 'memory' + level);
    const keys = await page.$$eval('.mem-karte', bs => bs.map(b => b.dataset.key));
    if (level === 3) eq(keys.filter(k => k === 'pl').length, 2, 'Stufe 3: zwei Mehrzahlkarten');
    // erst ein falsches Paar (wenn möglich), dann alle richtigen
    const i0 = 0, j0 = keys.findIndex(k => k !== keys[0]);
    await page.locator('.mem-karte').nth(i0).click(); await page.locator('.mem-karte').nth(j0).click();
    await page.waitForTimeout(1600);
    eq(await page.locator('.mem-karte.is-offen').count(), 0, 'falsches Paar wird wieder umgedreht');
    const frei = keys.map((k, i) => i);
    while (frei.length) {
      const a = frei.shift(), b = frei.findIndex(i => keys[i] === keys[a]);
      const bi = frei.splice(b, 1)[0];
      await page.locator('.mem-karte').nth(a).click(); await page.locator('.mem-karte').nth(bi).click();
    }
    eq(await page.locator('.mem-karte.is-paar').count(), 8, 'alle Paare gefunden');
    ok(/^Geschafft!/.test(await page.locator('.mem-status').textContent()), 'Ende mit Zügen und Sternen');
    ok(await page.locator('.mem-karte.is-paar .mem-art').first().isVisible(), 'Artikel auf gefundenen Paaren sichtbar');
    if (full && level === 3) await shotAll(page, 'memory_ende');
  }

  section('Garagen per Tastatur');
  await zurStart(page, 'Ben');
  await startMode(page, 'garagen', 2);
  let t = await task(page);
  await page.locator('.art-pool .art-chip').focus();
  await page.keyboard.press('Enter');
  const reihenfolge = ['m', 'f', 'n'];
  for (let i = 0; i <= reihenfolge.indexOf(t.solution); i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Tab, Enter, Pfeiltasten, Enter legt in die richtige Garage');

  section('Einstellung: ohne Artikelfarben bleiben Artikelwort und Symbol');
  await page.evaluate(() => { LA.profiles.settings.app.farben = false; LA.profiles.save(); });
  await zurStart(page, 'Ben');
  await startMode(page, 'garagen', 3);
  const g = await page.evaluate(() => [...document.querySelectorAll('.garage')].map(x => ({ z: x.dataset.z, art: x.querySelector('.garage-art').textContent, sym: getComputedStyle(x.querySelector('.garage-sym')).display !== 'none', farbe: getComputedStyle(x).borderLeftColor })));
  eq(g.map(x => x.art), ['der', 'die', 'das', 'die'], 'Artikelwörter sichtbar');
  ok(g.every(x => x.sym), 'Symbole sichtbar');
  eq(new Set(g.map(x => x.farbe)).size, 1, 'alle Garagen gleich gefärbt');
  if (full) await shotAll(page, 'ohne_farben');
  await page.evaluate(() => { LA.profiles.settings.app.farben = true; LA.profiles.save(); });

  section('Einstellung: ohne Symbole bleibt das Artikelwort');
  await page.evaluate(() => { LA.profiles.settings.app.symbole = false; LA.profiles.save(); });
  await zurStart(page, 'Ben');
  await startMode(page, 'garagen', 2);
  eq(await page.locator('.garage-sym:visible').count(), 0, 'keine Symbole');
  eq(await page.locator('.garage-art').allTextContents(), ['der', 'die', 'das'], 'Artikelwörter bleiben');
  await page.evaluate(() => { LA.profiles.settings.app.symbole = true; LA.profiles.save(); });

  section('Lehrkraftbereich: Einstellungen dieser App');
  await page.goto(URL0);
  await openTeacher(page);
  await tab(page, 'Einstellungen');
  const einst = await page.locator('.t-body').innerText();
  for (const x of ['Nur Wörter aus Kiste', 'Artikelfarben', 'Artikel-Symbole', 'Silben auf der Wortkarte']) ok(einst.includes(x), 'Einstellung „' + x + '“');
  if (full) await shotAll(page, 'lehrkraft_einstellungen');
  await closeTeacher(page);

  section('Bildnachweis, Netz, Fehler');
  await zurStart(page, 'Ben');
  await page.locator('.info-btn').click();
  ok((await page.locator('.credits').innerText()).includes('symbole.urff.app (CC BY 4.0)'), 'Info-Seite nennt symbole.urff.app (CC BY 4.0)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');

  section('Einstellung: nur Wörter aus Kiste K6');
  await page.goto(URL0);
  await page.evaluate(() => { LA.profiles.settings.app.kiste = 'k6'; LA.profiles.save(); });
  await zurStart(page, 'Ben');
  await startMode(page, 'garagen', 2);
  for (let i = 0; i < 8 && !(await page.locator('.result').count()); i++) {
    t = await task(page);
    ok(await page.evaluate(id => LA.woerter.get(id).kisten.includes('k6'), t.id), 'Wort aus K6: ' + t.id);
    await answer(page, t, true); await weiter(page);
  }
  await page.evaluate(() => { LA.profiles.settings.app.kiste = 'alle'; LA.profiles.save(); });

  section('Nichtleser N1 ohne Stimme: Garagen-Spiel lösbar');
  await ctx.close();
  ctx = await newContext(browser);
  await ctx.addInitScript(OHNE_STIMME);
  page = await newPage(ctx);
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile', { hasText: 'Gast' }).count()) await page.locator('.profile-tile', { hasText: 'Gast' }).click();
  await page.locator('.top-btn[aria-label="Zurück"], .btn-back').first().click().catch(() => {});
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile', { hasText: 'Gast' }).count()) await page.locator('.profile-tile', { hasText: 'Gast' }).click();
  await waehle(page, 'memory', 1);
  await page.locator('.btn-go').click();
  await page.locator('.mem-karte').first().click();
  ok((await page.locator('.mem-karte.is-offen .mem-unter').textContent()).split(' ').length === 2, 'Memory ohne Stimme: Wort mit Artikel auf der Karte');
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile', { hasText: 'Gast' }).count()) await page.locator('.profile-tile', { hasText: 'Gast' }).click();
  await startMode(page, 'garagen', 1);
  t = await task(page);
  ok(await page.locator('.w1-karte img').count() >= 1 && (await page.locator('.w1-karte .k-wort').textContent()).length > 1, 'Bild und Wort sichtbar');
  await rundeFertig(page);
  eq(await page.evaluate(() => document.querySelectorAll('.mode-tile').length), 0, 'Ergebnis erreicht');
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile', { hasText: 'Gast' }).count()) await page.locator('.profile-tile', { hasText: 'Gast' }).click();
  eq(await page.locator('.mode-tile .mode-title').allTextContents(), ['Garagen-Spiel', 'Artikel-Memory'], 'Nichtleser: Lückensatz ausgeblendet');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(path.join(ROOT, 'dist', 'w1_artikel.html')).size / 1024;
  ok(kb < 1024, 'w1_artikel.html < 1 MB (' + Math.round(kb) + ' KB, Ziel 700 KB)');
}

main('w1_artikel', run);
