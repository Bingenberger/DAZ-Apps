/* DaZ: neu – E2E-Test der Themenkiste K10 Tiere: node tests/e2e_k10.js [--shots] [--webkit]
   Geprüft: file://, keine Netzzugriffe, nachgebildete Sprachausgabe; Bildkarten von Nomen und Verben; je Rundenübung eine Runde N2 und N1
   (richtig / falsch / Hilfe 1 / Hilfe 2, Rest richtig), kein „Lies und mach“; Modalverb-Klammer „Das Pferd kann gut schwimmen.“ (Umstellung richtig) und „Ich habe einen Hund.“ (N1, 3 Karten);
   Lückensatz mit einen/eine ohne schwache Nomen, Nominativ am Satzanfang; Lesetexte Am Bauernhof / Der Igel; Nichtleser; Info-Seite; Layout in vier Formaten (mit --shots); Dateigröße < 1 MB. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, addChild, shotAll, main } = require('./e2e_lib.js');

const FILE = path.join(ROOT, 'dist', 'k10_tiere.html');
const URL0 = 'file://' + FILE;
const MOCK = () => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};
const RUNDEN = ['hoeren', 'lesen', 'einsviele', 'stimmt', 'wasistdas', 'artikel', 'silben', 'merkwort', 'blitz', 'luecke', 'saetze', 'liesmach', 'text', 'passtnicht'];

/* ---------- Bedien-Helfer ---------- */
const LA_WA = x => x.wortart;
const task = page => page.evaluate(() => { const t = LA.shell.round && !LA.shell.round.finished && LA.shell.round.task; return t && { kind: t.kind, sub: t.data.sub || null, id: t.data.id, solution: t.solution, rep: !!t.rep, wh: t.wh || 0, data: t.data, key: t.key, wortart: (LA.data.woerter[t.data.id] || {}).wortart }; });
const bubble = page => page.locator('.bubble-text').textContent();
async function weiter(page) {
  try { await page.locator('.confirm-box .btn-go').click({ timeout: 8000 }); }
  catch (e) { await page.screenshot({ path: path.join(__dirname, 'screenshots', 'k10_haengt.png') }); console.log('  HÄNGT:', await page.evaluate(() => JSON.stringify({ t: LA.shell.round && LA.shell.round.task && LA.shell.round.task.key, b: document.querySelector('.bubble-text') && document.querySelector('.bubble-text').textContent }))); throw e; }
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
  if (k === 'blatt') {                                     // Mini-Aufgaben: Werkzeug wählen, Ziel antippen (verbinden: Wort, dann Bild)
    const s = t.solution, aktion = right ? s.aktion : t.data.werkzeuge.find(a => a !== s.aktion);
    await page.locator('.blatt-wz[data-aktion="' + aktion + '"]').click();
    if (aktion === 'verbinden') { await page.locator('.blatt-zeile[data-id="' + s.ziel + '"]').click(); return page.locator('.blatt-bild[data-id="' + s.ziel + '"]').click(); }
    return page.locator((aktion === 'unterstreichen' || aktion === 'ankreuzen' ? '.blatt-zeile' : '.blatt-bild') + '[data-id="' + s.ziel + '"]').click();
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
    if (k === 'luecke' && t.data.verb) { /* Verb: nur tippen */ } else if (k === 'luecke') {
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

/** Nächste Aufgabe der laufenden Runde, bis f(task) passt (Aufgaben werden übersprungen, nicht beantwortet). */
async function suche(page, f, n) {
  for (let i = 0; i < (n || 80); i++) { const t = await task(page); if (t && f(t)) return t; await page.evaluate(() => LA.shell.nextTask()); }
  return null;
}
const amStart = async (page, q) => { await page.goto(URL0 + q); if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click(); if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click(); };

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
  await page.locator('.profile-tile', { hasText: 'Ben' }).click();
  let k = await kacheln(page);
  ok(!k.some(x => x.t === 'Lies und mach'), 'N2: keine Kachel „Lies und mach“ (K10 hat keine Szene)');
  ok(!k.some(x => x.t === 'Mini-Aufgaben'), 'keine Kachel „Mini-Aufgaben“ (nur K0)');
  if (full) await shotAll(page, 'start');
  await page.evaluate(() => { LA.profiles.settings.app.phasenFrei = true; LA.profiles.settings.app.passtnichtN1 = true; LA.profiles.settings.roundS = 5; LA.profiles.settings.roundF = 4; LA.profiles.save(); });

  section('Bildkarten: Nomen und Verb');
  await zurStart(page, 'Ben');
  await startMode(page, 'entdecken');
  const arten = new Set();
  for (let i = 0; i < 20; i++) {
    const label = await page.locator('.ent-karte .wordcard').getAttribute('aria-label');
    const wa = await page.evaluate(l => { const id = Object.keys(LA.data.woerter).find(x => LA.woerter.label(x) === l || LA.data.woerter[x].wort === l); return id && LA.data.woerter[id].wortart; }, label);
    if (wa && !arten.has(wa)) { arten.add(wa); if (full) await shotAll(page, 'entdecken_' + wa); }
    await page.locator('.ent-nav').last().click();
  }
  eq([...arten].sort(), ['nomen', 'verb'], 'Stufe 1: Bildkarten von Nomen und Verb');
  eq(page.errors, [], 'Bildkarten: keine Fehler im Browser');
  await page.locator('.top-btn[aria-label="Zurück"]').first().click();

  await zurStart(page, 'Mia');

  for (const [kind, lp] of [['Ben', 'S'], ['Mia', 'F']]) {
    section((lp === 'S' ? 'N2' : 'N1') + ': je Übung eine Runde');
    for (const id of RUNDEN) {
      await zurStart(page, kind);
      const sichtbar = await page.evaluate(m => LA.shell.modes().some(x => x.id === m), id);
      if (!sichtbar) { ok(id === 'liesmach' || (lp === 'F' ? id === 'blitz' : id === 'silben'), lp + ': ' + id + (id === 'liesmach' ? ' gibt es in K10 nicht' : ' nur im anderen Lernweg')); continue; }
      await startMode(page, id);
      await fullRound(page, full && (lp === 'S' || ['luecke', 'saetze', 'stimmt', 'text'].includes(id)), id + '_' + lp);
    }
  }

  let t;
  section('Sätze bauen: Das Pferd kann gut schwimmen. (Modalverb-Klammer)');
  await amStart(page, '?profil=n2&modus=saetze');
  t = await suche(page, x => x.data.vorlage === 'kann_schwimmen');
  ok(!!t, 'Satzklammer-Satz gefunden: ' + (t && t.data.satz));
  eq(t.data.karten.map(x => x.rolle), ['subj', 'verb', 'adv', 'verb2'], 'Karten: der …, kann, gut, schwimmen');
  ok(/^(Der Hund|Das Pferd|Der Elefant) kann gut schwimmen\.$/.test(t.data.satz), 'Nominativ: ' + t.data.satz);
  await legeReihe(page, [0, 1, 3, 2]);
  eq((await page.evaluate(() => LA.shell.round.st.err.slice())).length, 1, '„… kann schwimmen gut“ ist falsch');
  for (let i = 0; i < 10 && await page.locator('.entry .ss-platz .ss-karte').count(); i++) { await page.locator('.entry .ss-platz .ss-karte').first().click(); await page.locator('.entry .ss-pool').click({ position: { x: 24, y: 24 } }); }
  await legeReihe(page, [2, 1, 0, 3]);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', '„Gut kann der … schwimmen.“ ist auch richtig');
  if (full) await shotAll(page, 'saetze_schwimmen');
  await amStart(page, '?profil=n1&modus=saetze');
  t = await suche(page, x => x.data.vorlage === 'ich_habe_ein');      // Stufe 1 = Paket Haustiere
  ok(!!t, 'N1-Satz „Ich habe …“ gefunden: ' + (t && t.data.satz));
  eq(t.data.karten.length, 3, 'N1: 3 Karten');
  ok(/^Ich habe (einen Hund|eine Katze|eine Maus|einen Fisch|einen Vogel)\.$/.test(t.data.satz), 'Akkusativ: ' + t.data.satz);

  section('Lückensatz: einen/eine (Haustiere), Nominativ am Satzanfang');
  await amStart(page, '?profil=n1&modus=luecke');
  t = await suche(page, x => x.data.vorlage === 'ich_habe_ein', 200);
  ok(!!t, 'Lücke „Ich habe ___.“ gefunden: ' + (t && t.data.satz));
  if (t) {
    ok(/^(einen|eine) /i.test(t.solution), 'Lösung mit einen/eine: ' + t.solution);
    if (t.data.choices) ok(t.data.choices.filter(c => c.toLowerCase() === t.solution.toLowerCase()).length === 1, 'genau eine richtige Karte: ' + t.data.choices.join(' / '));
    ok(!(t.data.choices || []).some(c => /Hase$|Löwe$|Affe$|Elefant$/.test(c)), 'keine schwachen Nomen im Akkusativ: ' + (t.data.choices || []).join(' / '));
    await answer(page, t, true);
    eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Lücke richtig eingesetzt');
    if (full) await shotAll(page, 'luecke_habe');
  }
  await amStart(page, '?profil=n2&modus=luecke');
  t = await suche(page, x => x.data.vorlage === 'im_zoo' || x.data.vorlage === 'im_wald', 300);
  ok(!!t, 'Lücke „___ lebt … im Wald/Zoo.“ gefunden');
  if (t) { ok(/^(der|die|das) /i.test(t.solution), 'Nominativ am Satzanfang: ' + t.solution); await answer(page, t, true); eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Lücke am Satzanfang lösbar'); }

  section('Lesetexte: Am Bauernhof / Der Igel');
  await amStart(page, '?profil=n1&modus=text');
  ok((await page.locator('.rd-text').innerText()).replace(/\n/g, '').includes('Bauernhof'), 'Lesetext N1 „Am Bauernhof“');
  await amStart(page, '?profil=n2&modus=text');
  ok((await page.locator('.rd-text').innerText()).replace(/\n/g, '').includes('Igel'), 'Lesetext N2 „Der Igel“');
  if (full) await shotAll(page, 'text_igel');

  section('Info-Seite');
  await zurStart(page, 'Ben');
  await page.locator('.info-btn').click();
  ok((await page.locator('.credits').innerText()).includes('symbole.urff.app (CC BY 4.0)'), 'Info-Seite nennt symbole.urff.app (CC BY 4.0)');
  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Nichtleser');
  ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  page = await newPage(ctx);
  await amStart(page, '?nichtleser=1&profil=n1&modus=hoeren');
  t = await task(page);
  await answer(page, t, true);
  eq(await page.locator('.bubble').getAttribute('data-kind'), 'ok', 'Nichtleser: Hör genau lösbar');
  ok(!(await page.evaluate(() => LA.shell.modes().some(m => m.id === 'luecke'))), 'Nichtleser: kein Lückensatz');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();

  section('Dateigröße');
  const kb = fs.statSync(FILE).size / 1024;
  ok(kb < 1024, 'k10_tiere.html < 1 MB (' + Math.round(kb) + ' KB, Ziel 700 KB)');
}

main('k10_tiere', run);
