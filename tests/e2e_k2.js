/* DaZ: neu – E2E-Test der Themenkiste K2 Schulsachen: node tests/e2e_k2.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; Lernzyklus-Sperre und -Freigabe auf Stufe 1
   (entdecken → hoeren → wasistdas → luecke); je Rundenübung eine Runde N2 und N1 (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig);
   Wiederholung am Rundenende in anderer Form; Hör-Memory zu Ende; Ich sage – du zeigst eine Runde; Lies und mach per Antippen;
   Kleiner Text mit Wort-Hilfe (wh im Protokoll); Lehrkraft: Wortliste des Kindes, Wort abwählen; Export/Import; Info-Seite;
   Nichtleser N1 ohne Stimme; Layout in vier Formaten (mit --shots); Dateigröße < 1 MB. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'k2_schulsachen.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const RUNDEN = ['hoeren', 'lesen', 'einsviele', 'stimmt', 'wasistdas', 'artikel', 'silben', 'merkwort', 'blitz', 'luecke', 'saetze', 'liesmach', 'text', 'passtnicht'];

/* ---------- Bedien-Helfer ---------- */
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.round.task; return t && { kind: t.kind, sub: t.data.sub || null, id: t.data.id, solution: t.solution, rep: !!t.rep, wh: t.wh || 0, data: t.data, key: t.key }; });
const bubble = page => page.locator('.bubble-text').textContent();
async function weiter(page) {
  try { await page.locator('.confirm-box .btn-go').click({ timeout: 8000 }); }
  catch (e) { await page.screenshot({ path: path.join(__dirname, 'screenshots', 'k2_haengt.png') }); console.log('  HÄNGT:', await page.evaluate(() => JSON.stringify({ t: LA.shell.round && LA.shell.round.task && LA.shell.round.task.key, b: document.querySelector('.bubble-text') && document.querySelector('.bubble-text').textContent }))); throw e; }
}
const sichtbarePicks = page => page.locator('.entry .pick:visible:not([disabled])');
async function tippe(page, text) {      // Umlaute über die Bildschirmtastatur (Playwright schickt „ä“ ohne keydown)
  for (let i = 0; i < 30; i++) await page.keyboard.press('Backspace');
  for (const c of text) {
    const taste = page.locator('.kb-letter[data-k="' + c.toLowerCase() + '"]');
    if (/[äöüß]/i.test(c) && await taste.count()) { if (c !== c.toLowerCase()) await page.locator('.kb-shift, .kb-key', { hasText: '⇧' }).first().click(); await taste.first().click(); await page.evaluate(() => document.activeElement && document.activeElement.blur()); }
    else await page.keyboard.type(c);
  }
  await page.keyboard.press('Enter');
}
async function legeReihe(page, order) {
  for (const [p, i] of order.entries()) { await page.locator('.entry .ss-karte[data-i="' + i + '"]').click(); await page.locator('.entry .ss-platz').nth(p).click(); }
}
const falscheReihe = sol => sol.slice(1).concat(sol.slice(0, 1));
/** Eine Antwort geben – richtig oder falsch – über die Bedienelemente der jeweiligen Form. */
async function answer(page, t, right) {
  const k = t.kind, sub = t.sub;
  const keyboard = (k === 'wasistdas' && sub === 'tippen') || (k === 'einsviele' && sub === 'tippen') || k === 'merkwort' || (k === 'luecke' && sub === 'tippen');
  if (k === 'saetze' || (k === 'silben' && sub === 'legen') || (k === 'text' && sub === 'reihe')) {
    for (let i = 0; i < 8 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) {      // gelegte Karten zurück: Karte antippen, dann den Vorrat
      await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } });
    }
    const sol = Array.isArray(t.solution) ? t.solution : [...Array(await page.locator('.entry .ss-karte').count()).keys()];      // Silben legen: Lösung ist das Wort
    return legeReihe(page, right ? sol : falscheReihe(sol));
  }
  if (k === 'artikel') {
    const z = right ? t.solution : await page.locator('.garage:visible:not([data-z="' + t.solution + '"])').first().getAttribute('data-z');
    await page.locator('.art-chip').click();
    return page.locator('.garage[data-z="' + z + '"]').click();
  }
  if (k === 'wasistdas' && sub === 'selbst') {
    if (await page.locator('.selbst-box .btn-primary').count()) await page.locator('.selbst-box .btn-primary').click();
    return page.locator(right ? '.selbst-gut' : '.selbst-nochmal').click();
  }
  if (k === 'liesmach') {
    const s = t.solution;
    if (s.ort) {
      const ding = right ? s.ding : t.data.dinge.find(d => d !== s.ding);
      await page.locator('.sz-ding[data-id="' + ding + '"]').click();
      return page.locator('.sz-ort[data-id="' + s.ort + '"]').click();
    }
    await page.locator('.sz-ding[data-id="' + s.ding + '"]').click();
    return page.locator('.farb-knopf[data-farbe="' + (right ? s.farbe : ['blau', 'rot', 'gelb', 'grün'].find(f => f !== s.farbe)) + '"]').click();
  }
  if (k === 'passtnicht') {
    if (!right) return page.locator('.entry .pick:not([data-id="' + t.solution.wort + '"])').first().click();
    await page.locator('.entry .pick[data-id="' + t.solution.wort + '"]').click();
    return page.locator('.pn-grund[data-grund="' + t.solution.grund + '"]').click();
  }
  if (keyboard) {
    if (k === 'merkwort' && await page.locator('.merk-go').count()) await page.locator('.merk-go').click();
    let wort = String(t.solution);
    if (k === 'wasistdas') { const [art, ...rest] = wort.split(' '); await page.locator('.art-knopf', { hasText: new RegExp('^' + art + '$') }).click(); wort = rest.join(' '); }
    if (k === 'luecke') {
      const tl = t.data.teil;
      if (tl.art !== 'ohne') { const [art, ...rest] = wort.split(' '); await page.locator('.art-knopf[data-art="' + art + '"]').click(); wort = rest.join(' '); }
      else if (tl.zahlwort) wort = wort.split(' ').slice(1).join(' ');
    }
    return tippe(page, right ? wort : wort.slice(0, -1) + 'x');
  }
  // Auswahl über Knöpfe (Bilder, Wörter, ja/nein, Zahlen, Buchstaben)
  if (right) return page.locator('.entry .pick[data-id="' + String(t.solution) + '"]').click();
  return page.locator('.entry .pick:visible:not([disabled]):not([data-id="' + String(t.solution) + '"])').first().click();
}
async function startMode(page, id) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, id) }).click();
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
/** Erste Aufgabe richtig; zweite falsch, falsch (Hilfe 1), falsch (Hilfe 2); Rest richtig. Gibt die Wiederholung zurück. */
async function fullRound(page, full, label) {
  let t = await task(page);
  if (full) await shotAll(page, label + '_aufgabe');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', label + ': richtig → grüne Rückmeldung');
  await weiter(page);
  t = await task(page);
  const zweite = t;
  await answer(page, t, false);
  ok(!(await page.locator('.stage.has-hint').count()), label + ': nach dem 1. Fehler noch keine Hilfe');
  t = await task(page);
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, label + ': 2. Fehler → Hilfe 1');
  if (full) await shotAll(page, label + '_hilfe1');
  t = await task(page);
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2 (Lösung)');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  eq(e.err.length, 3, label + ': drei Fehler protokolliert (' + e.err.join(',') + ')');
  ok(e.err.every(c => c !== 'SONST'), label + ': Fehlercodes benannt');
  let wdh = null;
  for (let i = 0; i < 60 && !(await page.locator('.result').count()); i++) {
    if (await page.locator('.bubble-actions .btn').count() && !(await page.evaluate(() => !!(LA.shell.round && LA.shell.round.task)))) { await page.locator('.bubble-actions .btn').last().click(); continue; }
    const x = await task(page);
    if (!x) { await page.waitForTimeout(100); continue; }
    if (x.rep && !wdh) wdh = x;
    await answer(page, x, true); await weiter(page);
  }
  await page.waitForSelector('.result');
  return { zweite, wdh };
}
const zurStart = async (page, name) => { await page.goto(URL0); await page.locator('.profile-tile', { hasText: name }).click(); };
const kacheln = page => page.evaluate(() => [...document.querySelectorAll('.mode-tile')].map(b => ({ t: b.querySelector('.mode-title').textContent, zu: b.classList.contains('is-locked') })));
const titel = (page, id) => page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, id);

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

  section('Lernzyklus: Sperre und Freigabe auf Stufe 1');
  await page.locator('.profile-tile', { hasText: 'Ben' }).click();
  let k = await kacheln(page);
  const zu = async id => { const tt = await titel(page, id); return (k.find(x => x.t === tt) || {}).zu; };
  ok(!(await zu('entdecken')) && !(await zu('memory')), 'Phase 1 und freie Übungen offen');
  ok(await zu('hoeren') && await zu('wasistdas') && await zu('luecke') && await zu('passtnicht'), 'Phasen 2–4 und Vernetzen gesperrt');
  if (full) await shotAll(page, 'start_gesperrt');
  await page.locator('.mode-tile.is-locked', { hasText: await titel(page, 'hoeren') }).click({ force: true });
  eq(await bubble(page), 'Erst: Entdecken', 'gesperrte Kachel sagt, was zuerst dran ist');
  await startMode(page, 'entdecken');
  ok(await page.locator('.ent-karte .wordcard').count() === 1, 'Bildkarten: Wortkarte');
  await page.locator('.ent-nav').last().click();
  eq(await page.locator('.ent-zahl').textContent(), '2 / 8', 'Bildkarten blättern');
  if (full) await shotAll(page, 'entdecken');
  await page.locator('.top-btn[aria-label="Zurück"]').first().click();
  k = await kacheln(page);
  ok(!(await zu('hoeren')) && await zu('wasistdas'), 'nach dem Entdecken: Phase 2 offen, Phase 3 noch zu');
  await page.evaluate(() => { LA.profiles.settings.roundS = 3; LA.profiles.settings.roundF = 3; LA.profiles.save(); });
  await startMode(page, 'hoeren'); await rundeFertig(page);
  await page.locator('.result-actions .btn', { hasText: 'Andere Übung' }).click();
  k = await kacheln(page);
  ok(!(await zu('wasistdas')) && await zu('luecke'), 'nach einer Runde Hör genau: Phase 3 offen, Phase 4 noch zu');
  await startMode(page, 'wasistdas'); await rundeFertig(page);
  await page.locator('.result-actions .btn', { hasText: 'Andere Übung' }).click();
  k = await kacheln(page);
  ok(!(await zu('luecke')) && !(await zu('saetze')), 'nach einer Runde Was ist das?: Phase 4 offen');
  await page.evaluate(() => { LA.profiles.settings.app.phasenFrei = true; LA.profiles.settings.app.liesmachN1 = true; LA.profiles.settings.app.passtnichtN1 = true; LA.profiles.save(); });

  for (const [kind, lp] of [['Ben', 'S'], ['Mia', 'F']]) {
    section((lp === 'S' ? 'N2' : 'N1') + ': je Übung eine Runde');
    for (const id of RUNDEN) {
      await zurStart(page, kind);
      const sichtbar = await page.evaluate(m => LA.shell.modes().some(x => x.id === m), id);
      if (!sichtbar) { ok(lp === 'F' ? id === 'blitz' : id === 'silben', lp + ': ' + id + ' nur im anderen Lernweg'); continue; }
      await startMode(page, id);
      const { zweite, wdh } = await fullRound(page, full && (lp === 'S' || ['einsviele', 'wasistdas', 'luecke', 'text'].includes(id)), id + '_' + lp);
      if (id === 'hoeren' && lp === 'S') {
        ok(wdh && wdh.id === zweite.id, 'Wiederholung am Rundenende: selbes Wort');
        ok(wdh && ['lesen', 'wasistdas'].includes(wdh.kind), 'Wiederholung in anderer Form (' + (wdh && wdh.kind) + ')');
      }
      if (full && id === 'hoeren' && lp === 'S') await shotAll(page, 'ergebnis');
    }
  }

  section('Sätze bauen: Frage mit Satzklammer (Platz „Ende“) passt');
  await page.goto(URL0 + '?profil=n2&modus=saetze');
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
  let ende = false;
  for (let i = 0; i < 40 && !ende; i++) { ende = await page.locator('.ss-platz.ende').count() > 0; if (!ende) await page.evaluate(() => LA.shell.nextTask()); }
  ok(ende, 'Aufgabe mit Platz „Ende“ gefunden');
  await shotAll(page, 'saetze_ende');

  section('Kleiner Text mit Wort-Hilfe');
  await zurStart(page, 'Ben');
  await startMode(page, 'text');
  await page.locator('.rd-neu').first().click();
  ok(await page.locator('.rd-hilfe').isVisible(), 'Wort-Hilfe öffnet die Karte');
  if (full) await shotAll(page, 'text_worthilfe');
  if (await page.locator('.rd-hilfe').isVisible()) await page.locator('.rd-hilfe-zu').click();
  else ok(true, 'Wort-Hilfe schließt beim Drehen (Fotoserie)');
  await answer(page, await task(page), true); await weiter(page);
  ok(await page.evaluate(() => (LA.shell.round.entries[0].wh || 0) >= 1), 'wh im Protokoll zählt die Wort-Hilfen');

  section('Hör-Memory zu Ende');
  await zurStart(page, 'Mia');
  await startMode(page, 'memory');
  if (full) await shotAll(page, 'memory');
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('.mem-karte')].map(b => b.dataset.id))]);
  eq(ids.length, 4, 'N1: 4 Paare');
  await page.locator('.mem-karte[data-id="' + ids[0] + '"]').first().click();
  await page.locator('.mem-karte[data-id="' + ids[1] + '"]').first().click();
  await page.waitForTimeout(1300);
  eq(await page.locator('.mem-karte.is-offen').count(), 0, 'kein Paar → Karten drehen sich zurück');
  for (const id of ids) { const c = page.locator('.mem-karte[data-id="' + id + '"]'); await c.nth(0).click(); await c.nth(1).click(); }
  ok(await page.locator('.mem-ende').count() === 1, 'Spielende mit „Noch einmal spielen“');
  ok(/Geschafft/.test(await page.locator('.mem-status').textContent()), 'Ende: Züge und Sterne');
  ok(await page.evaluate(() => LA.shell.session.pdata.log.filter(e => e.mode === 'memory').length === 4), 'je gefundenem Paar ein Eintrag');
  if (full) await shotAll(page, 'memory_ende');

  section('Ich sage – du zeigst');
  await zurStart(page, 'Mia');
  await startMode(page, 'zeigen');
  for (let i = 0; i < 12 && await page.locator('.zg-tuch').count(); i++) {
    await page.locator('.zg-tuch').click();
    if (full && !i) await shotAll(page, 'zeigen_kindA');
    const id = await page.evaluate(() => document.querySelector('.zg-bild .kiste-bild img').closest('.zg-bild') && LA.shell.session && [...document.querySelectorAll('.zg-bild img')][0].getAttribute('src'));
    await page.locator('.zg-platz .btn-primary').click();
    const picks = page.locator('.zg-platz .pick');
    const n = await picks.count();
    let hit = false;
    for (let j = 0; j < n && !hit; j++) { if ((await picks.nth(j).locator('img').getAttribute('src')) === id) { await picks.nth(j).click(); hit = true; } }
    ok(hit, 'Kind B findet das Bild');
    await page.locator('.zg-platz .btn-primary').last().click();
  }
  ok(/Fertig! 6 von 6 richtig/.test(await page.locator('.zg-ergebnis').textContent()), 'Runde zu zweit beendet');

  section('Lehrkraft: Wortliste, Wort abwählen');
  await openTeacher(page);
  await tab(page, 'Auswertung');
  await page.locator('.t-body select').first().selectOption({ label: 'Ben' });
  ok(await page.locator('.t-woerter tbody tr').count() === 31, 'Wortliste: alle 31 Wörter (N2)');
  ok(await page.locator('.t-woerter .t-w-sicher').count() >= 1, 'Wortliste: sichere Wörter markiert');
  if (full) await shotAll(page, 'lehrkraft_woerter');
  await tab(page, 'Einstellungen');
  await page.locator('.t-woerter-aus label', { hasText: 'das Heft' }).locator('input').uncheck();
  eq(await page.evaluate(() => LA.profiles.settings.app.woerterAus), ['heft'], 'abgewählt: Heft');
  await closeTeacher(page);
  await zurStart(page, 'Ben');
  await startMode(page, 'hoeren');
  let heft = false;
  for (let i = 0; i < 3; i++) { const t = await task(page); if (t.id === 'heft' || (t.data.choices || []).some(c => String(c).startsWith('heft'))) heft = true; await answer(page, t, true); await weiter(page); }
  ok(!heft, 'abgewähltes Wort erscheint nicht mehr (auch nicht als Ablenker)');

  section('Export, Import');
  await page.goto(URL0);
  await openTeacher(page);
  await tab(page, 'Daten');
  const jsonPath = path.join(tmp, 'k2_sicherung_' + name + '.json');
  if (name !== 'WebKit') {
    const dl = await Promise.all([page.waitForEvent('download'), page.locator('.t-body .btn', { hasText: 'Alles sichern' }).click()]);
    await dl[0].saveAs(jsonPath);
  } else {
    await page.locator('.t-body .btn', { hasText: 'Alles sichern' }).click();
    fs.writeFileSync(jsonPath, await page.evaluate(() => LA.storage.lastDownload.text));
  }
  const backup = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  eq([backup.type, backup.app, backup.profiles.length], ['ggs-daz-export', 'k2', 2], 'Export-Datei');
  await page.locator('.t-body .btn', { hasText: 'Alles löschen' }).click();
  await page.locator('.dialog .btn-primary').click();
  await tab(page, 'Daten');
  await page.locator('.t-body input[type=file]').setInputFiles(jsonPath);
  await page.waitForFunction(() => /Kinder neu angelegt/.test(document.querySelector('.t-body [role=status]').textContent));
  const benLog = await page.evaluate(() => LA.profiles.loadData(LA.profiles.list().find(p => p.name === 'Ben').id));
  ok(benLog.log.some(e => e.w) && benLog.fertig && benLog.entdeckt, 'Import: Protokoll mit Wörtern und Lernzyklus-Stand');
  await closeTeacher(page);

  section('Info-Seite');
  await zurStart(page, 'Ben');
  await page.locator('.info-btn').click();
  ok((await page.locator('.credits').innerText()).includes('symbole.urff.app (CC BY 4.0)'), 'Info-Seite nennt symbole.urff.app (CC BY 4.0)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser N1 ohne Stimme');
  ctx = await newContext(browser);
  page = await newPage(ctx);
  await page.goto(URL0 + '?nichtleser=1&profil=n1');
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
  const sicht = await page.evaluate(() => LA.shell.modes().map(m => m.id));
  const nl = await page.evaluate(() => LA.data.manifest.modes.filter(m => m.nichtleser !== false).map(m => m.id));
  ok(sicht.length > 0 && sicht.every(id => nl.includes(id)), 'nur Übungen ohne Lesen sichtbar (' + sicht.join(', ') + ')');
  if (full) await shotAll(page, 'nichtleser_start');
  await startMode(page, 'entdecken');
  await page.locator('.top-btn[aria-label="Zurück"]').first().click();
  await startMode(page, 'hoeren');
  let t = await task(page);
  ok(await page.locator('.lese-wort').count() === 1, 'ohne Stimme: Wort wird gezeigt');
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Hör genau ohne Stimme lösbar');
  await page.goto(URL0 + '?nichtleser=1&profil=n1&modus=wasistdas');
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click();
  t = await task(page);
  eq(t.sub, 'selbst', 'Nichtleser: Was ist das? als Selbsteinschätzung');
  if (full) await shotAll(page, 'nichtleser_wasistdas');
  await answer(page, t, false);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', '„Ich übe es noch einmal“ ist kein Fehler');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'k2_schulsachen.html < 1 MB (' + Math.round(kb) + ' KB, Ziel 700 KB)');
}

main('k2_schulsachen', run);
