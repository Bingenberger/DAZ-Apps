/* DaZ: neu – E2E-Test der Lese-Werkstatt W8: node tests/e2e_w8.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; je Übung und Stufe eine Runde N1 (Stufen 1–4) und N2 (Stufen 1–6)
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig; LV-Codes aus Anhang 1); Text und Fragen: Runde = Fragen eines Texts, Wort-Hilfe gezählt;
   Wo steht das?: Satz antippen; Satz-Bild mit Ort; Bildergeschichte; Lesetheater zu zweit; Nichtleser; Layout in vier Formaten (mit --shots); Dateigröße. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, addChild, shotAll, layoutIssues, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'w8_lesen.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const CODES = /^LV_(LOKAL|GLOBAL|SCHLUSS|REIHE|WORT)$/;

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
const pick = (page, v) => page.locator('.entry .w8-pick[data-id="' + v + '"]').click();
async function answer(page, t, right) {
  const d = t.data, s = t.solution;
  switch (t.kind) {
    case 'wort': case 'satzbild': return pick(page, right ? s : d.choices.find(x => String(x) !== String(s)));
    case 'stimmt': return pick(page, right ? s : (s === 'ja' ? 'nein' : 'ja'));
    case 'liesmach': {
      await page.locator('.sz-ding[data-id="' + s.ding + '"]').click();
      const ort = right ? s.ort : await page.evaluate(o => LA.w8.SZENE.orte.map(x => x.id).find(x => x !== o), s.ort);
      return page.locator('.sz-ort[data-id="' + ort + '"]').click();
    }
    case 'text':
      if (d.sub === 'rf') return pick(page, right ? s : (s === 'ja' ? 'nein' : 'ja'));
      if (d.sub === 'reihe') return legeReihe(page, right ? s : s.slice().reverse());
      return pick(page, right ? s : d.choices.find(x => String(x) !== String(s)));
    case 'wosteht': return page.locator('.rd-satz').nth(right ? s : (s + 1) % d.saetze).click();
    case 'geschichte':
    {
      const schon = (await page.locator('.w8-karte.is-gewaehlt').evaluateAll(els => els.map(e => Number(e.dataset.k))));      // nach Hilfe 1 liegt das erste Bild schon
      const rest = s.filter(k => !schon.includes(k));
      for (const k of (right ? rest : rest.reverse())) await page.locator('.w8-karte[data-k="' + k + '"]').click();
      return;
    }
  }
}
async function waehle(page, modeId, level) {
  await page.locator('.mode-tile', { hasText: await page.evaluate(m => LA.data.manifest.modes.find(x => x.id === m).title, modeId) }).click();
  const titel = await page.evaluate(l => LA.data.manifest.levels.find(x => x.id === l).title, level);
  if (await page.locator('.level-more').count()) await page.locator('.level-more').click();
  if (await page.locator('.level-btn').count()) await page.locator('.level-btn').filter({ has: page.locator('span', { hasText: new RegExp('^' + titel.replace(/[+()/,–]/g, '\\$&') + '$') }) }).click();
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
  ok(/^Richtig/.test(await bubble(page)), label + ': Lob „Richtig …“');
  await weiter(page);
  t = await task(page);
  await answer(page, t, false);
  ok(!(await page.locator('.stage.has-hint').count()), label + ': nach dem 1. Fehler noch keine Hilfe');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-hint').count() === 1, label + ': 2. Fehler → Hilfe 1');
  if (t.kind === 'text') ok(await page.locator('.rd-satz.is-stelle').count() >= 1, label + ': Hilfe 1 markiert die Stelle im Text');
  if (full) await shotAll(page, label + '_hilfe1');
  await answer(page, t, false);
  ok(await page.locator('.stage.has-solution').count() === 1, label + ': 3. Fehler → Hilfe 2');
  eq(await bubble(page), t.hints[1].text, label + ': Hilfe 2 nennt die Lösung');
  if (full) await shotAll(page, label + '_hilfe2');
  await weiter(page);
  const e = await page.evaluate(() => LA.shell.round.entries[1]);
  ok(e.err.length >= 2, label + ': Fehler protokolliert (' + e.err.join(',') + ')');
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
  eq(await page.locator('.mode-tile').count(), 8, 'N1: acht Übungen');
  if (full) await shotAll(page, 'start_N1');

  for (const [kind, lp] of [['Mia', 'F'], ['Ben', 'S']]) {
    for (const modeId of await page.evaluate(() => LA.data.manifest.modes.filter(m => !m.free).map(m => m.id))) {
      for (const level of await levelsOf(page, modeId, lp)) {
        section(lp + ': ' + modeId + ' Stufe ' + level);
        await zurStart(page, kind);
        await startMode(page, modeId, level);
        await fullRound(page, full, lp + '_' + modeId + level);
      }
    }
  }

  if (full) {
    // DaZ: jeder Text, jede Frage, mit Hilfe 1 und 2 – nicht nur ein zufällig gezogener (Layoutfehler kamen nur bei manchen Texten)
    section('Alle Lesetexte: kein Scrollen bei 1024×768 und 768×1024 (Aufgabe, Hilfe 1, Hilfe 2)');
    const alle = await page.evaluate(() => ['N1', 'N2'].flatMap(n => LA.w8.texte[n].map(x => ({ id: x.id, n, level: n === 'N1' ? 4 : x.stufe, fragen: x.fragen.length }))));
    const fehler = [];
    for (const tx of alle) {
      await amStart(page, '?profil=' + tx.n.toLowerCase() + '&modus=text&stufe=' + tx.level);
      for (let i = 0; i < tx.fragen; i++) {
        await page.evaluate(([id, level, lp, i]) => {
          const T = LA.w8.texte.N1.concat(LA.w8.texte.N2).find(x => x.id === id);
          const rng = { next: () => 0.5, pick: a => (a.includes(T) ? T : a[0]), shuffle: a => a.slice() };
          let tk; for (let k = 0; k <= i; k++) tk = LA.app.modes.text.generate(level, lp, rng);
          const r = LA.shell.round; r._generate = () => tk; r.done = 0; r.size = 99; r.repeats = []; LA.shell.nextTask();
        }, [tx.id, tx.level, tx.n === 'N1' ? 'F' : 'S', i]);
        for (const zustand of ['Aufgabe', 'Hilfe 1', 'Hilfe 2']) {
          if (zustand !== 'Aufgabe') {
            const n = zustand === 'Hilfe 1' ? 2 : 1;
            for (let k = 0; k < n; k++) { await page.waitForFunction(() => !LA.shell.busy); await page.evaluate(() => { const t = LA.shell.task, d = t.data, s = t.solution; LA.shell.onAnswer(d.sub === 'rf' ? (s === 'ja' ? 'nein' : 'ja') : d.sub === 'reihe' ? s.slice().reverse() : d.choices.find(x => String(x) !== String(s))); }); }
            await page.waitForSelector(zustand === 'Hilfe 1' ? '.stage.has-hint' : '.stage.has-solution');
          }
          await page.waitForTimeout(300);
          for (const [w, hh] of [[1024, 768], [768, 1024]]) {
            await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(80);
            const iss = await layoutIssues(page);
            if (iss.length) fehler.push(tx.id + ' Frage ' + (i + 1) + ' ' + zustand + ' ' + w + '×' + hh + ': ' + iss.join('; '));
          }
          await page.setViewportSize({ width: 1024, height: 768 });
        }
      }
    }
    ok(!fehler.length, 'alle ' + alle.length + ' Texte ohne Scrollen: ' + fehler.join(' | '));
  }

  let t;
  section('Text und Fragen: Runde = alle Fragen eines Texts; Wort-Hilfe wird gezählt');
  await amStart(page, '?profil=n2&modus=text&stufe=6');
  t = await task(page);
  const tx = await page.evaluate(id => LA.w8.texte.N2.find(x => x.id === id), t.data.text);
  eq(await page.evaluate(() => LA.shell.round.size), tx.fragen.length, 'Rundenlänge = Fragen des Texts (' + tx.titel + ')');
  eq(await page.locator('.rd-satz').count(), tx.saetze.length, 'Text vollständig angezeigt');
  ok(await page.locator('.rd-neu').count() >= 3, 'Wort-Hilfe für Bildwörter antippbar');
  await page.locator('.rd-neu').first().click();
  ok(await page.locator('.rd-hilfe:not([hidden]) img').count() === 1, 'Wort-Hilfe zeigt das Bild');
  await page.locator('.w8-titel').click();
  await answer(page, t, true);
  eq(await page.evaluate(() => LA.shell.round.entries[0].data), { wortHilfen: 1 }, 'eine Wort-Hilfe im Protokoll');
  await weiter(page);
  const keys = [t.data.text];
  for (let i = 1; i < tx.fragen.length; i++) { t = await task(page); keys.push(t.data.text); await answer(page, t, true); await weiter(page); }
  eq([...new Set(keys)], [tx.id], 'alle Fragen zum selben Text');
  if (full) await shotAll(page, 'text_ende');

  section('Wo steht das?: Satz antippen; falscher Satz → LV_LOKAL/LV_WORT');
  await amStart(page, '?profil=n2&modus=wosteht&stufe=5');
  t = await task(page);
  await page.locator('.rd-alle').click();      // Text vorlesen darf nicht antworten
  await page.waitForTimeout(400);
  eq(await page.evaluate(() => LA.shell.round.st.err.length), 0, '„Text vorlesen“ gibt keine Antwort ab');
  ok(!(await page.locator('.bubble[data-kind="ok"]').count()), '„Text vorlesen“ löst die Aufgabe nicht');
  await page.locator('.rd-satz').nth((t.solution + 1) % t.data.saetze).click();
  ok(CODES.test((await page.evaluate(() => LA.shell.round.st.err))[0] || ''), 'falscher Satz → LV-Code');
  await page.locator('.rd-satz').nth(t.solution).click();
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'richtiger Satz → richtig');
  if (full) await shotAll(page, 'wosteht_ok');

  section('Satz und Bild mit Ort: auf / unter / neben gezeichnet');
  await amStart(page, '?profil=n2&modus=satzbild&stufe=3');
  t = await suche(page, x => x.data.art === 'ort');
  ok(!!t, 'Satz mit Ort: ' + (t && t.say));
  const lagen = await page.locator('.w8-pick .w8-ortbild').evaluateAll(els => els.map(e => e.dataset.lage));
  eq(lagen.length, 3, 'drei Ortsbilder');
  const pos = await page.locator('.w8-pick .w8-ortbild').evaluateAll(els => els.map(e => { const o = e.querySelector('.w8-ort').getBoundingClientRect(), d = e.querySelector('.w8-ding').getBoundingClientRect(); const img = e.querySelector('.w8-ort img').getBoundingClientRect(); return { lage: e.dataset.lage, ueber: d.bottom > img.top + img.height * 0.15 && d.bottom < img.top + img.height * 0.7 && d.top < img.top + img.height * 0.4, rechts: d.left >= o.right - o.width * 0.15, unten: d.bottom >= o.bottom - 4 && d.left < o.right - o.width * 0.15 }; }));
  for (const p of pos) ok(p.lage === 'auf' ? p.ueber : p.lage === 'neben' ? p.rechts : p.unten, 'Ding liegt sichtbar ' + p.lage + ' dem Möbel (auf: auf der Fläche, nicht darüber schwebend)');
  if (full) await shotAll(page, 'satzbild_ort');

  section('Lesetheater zu zweit');
  await zurStart(page, 'Mia');
  await waehle(page, 'theater', 4);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  ok(await page.locator('.w8-zeile').count() >= 6, 'mindestens sechs Zeilen');
  eq(await page.locator('.w8-rolle').count(), 2, 'zwei Rollen');
  const titel1 = await page.locator('.w8-buehne .w8-titel').innerText();
  await page.locator('.w8-zvor').first().click();
  ok((await page.evaluate(() => window.spoken)).length > 0, 'Zeile wird vorgelesen');
  if (full) await shotAll(page, 'theater');
  await page.locator('.w8-weiter').click();
  ok(await page.locator('.w8-buehne .w8-titel').innerText() !== titel1, 'anderer Text');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser: nur Lesetheater mit Stimme');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1');
  eq(await page.evaluate(() => LA.shell.modes().map(m => m.id)), ['theater'], 'mit Stimme: Lesetheater (Zeilen vorlesen)');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'w8_lesen.html < 1 MB (Obergrenze T1; Ziel 700 KB) (' + Math.round(kb) + ' KB)');
}

main('w8_lesen', run);
