/* DaZ: neu (Auftrag 32) – Knopf „Vorlesen an/aus“ in der Kopfleiste: node tests/e2e_vorlesen.js [--shots] [--webkit]
   Geprüft an K2 und W1 (gebaut in dist/): Knopf neben dem Ton-Knopf, Ausschalten blendet die Vorlese-Knöpfe aus und gilt
   geräteweit (nach Neuladen und in der anderen App); in der laufenden Runde gesperrt; Nichtleser: kein Knopf, Vorlesen bleibt an;
   Lehrkraft „Vorlesen anbieten“ aus → kein Knopf; ohne deutsche Stimme kein Knopf; Lehrkraftbereich: Stimmen-Hinweis, gewählte
   Stimme, Kästchen zum Wiedereinschalten; beste Stimme (Anna (Erweitert) statt Eddy); Kopfleiste auf dem Handy ohne Überlauf. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, shotAll, main } = require('./e2e_lib.js');

const K2 = 'file://' + path.join(ROOT, 'dist', 'k2_schulsachen.html');
const W1 = 'file://' + path.join(ROOT, 'dist', 'w1_artikel.html');
const MOCK = voices => {
  window.spoken = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => voices, speak: u => { window.spoken.push(u.text); if (u.onend) setTimeout(u.onend, 5); }, cancel() { window.spoken = []; }, addEventListener() {} } });
};
const IPAD = [
  { lang: 'de-DE', localService: true, name: 'Eddy (Deutsch (Deutschland))', voiceURI: 'com.apple.eloquence.de-DE.Eddy' },
  { lang: 'de-DE', localService: true, name: 'Anna', voiceURI: 'com.apple.voice.compact.de-DE.Anna' },
  { lang: 'de-DE', localService: true, name: 'Anna (Erweitert)', voiceURI: 'com.apple.voice.enhanced.de-DE.Anna' }];

const knopf = page => page.locator('.top-btn.vorlesen');
const zustand = page => page.evaluate(() => ({ an: LA.speech.enabled, aus: document.body.classList.contains('no-speech'), ls: localStorage.getItem('daz.vorlesen') }));
async function startProfil(page, url) {
  await page.goto(url);
  if (await page.locator('.profile-tile').count()) await page.locator('.profile-tile').first().click();
}

main('vorlesen', async (browser, name) => {
  const ctx = await newContext(browser);
  await ctx.addInitScript(MOCK, IPAD);
  const page = await newPage(ctx);
  if (!fs.existsSync(path.join(ROOT, 'dist', 'k2_schulsachen.html')) || !fs.existsSync(path.join(ROOT, 'dist', 'w1_artikel.html'))) { ok(false, 'dist fehlt – erst bauen'); return; }

  section(name + ': Knopf und Stimme');
  await page.goto(K2);
  await page.evaluate(() => localStorage.removeItem('daz.vorlesen'));
  await page.reload();
  eq(await page.evaluate(() => LA.speech.voice && LA.speech.voice.name), 'Anna (Erweitert)', 'beste Stimme gewählt');
  ok(await knopf(page).isVisible(), 'Knopf Vorlesen in der Kopfleiste');
  eq(await knopf(page).getAttribute('aria-pressed'), 'true', 'Vorlesen ist an');
  ok(await page.evaluate(() => { const b = document.querySelector('.top-btn.vorlesen'), s = document.querySelector('.top-btn.sound'); return !!(b && s && b.nextElementSibling === s); }), 'Knopf steht direkt vor dem Ton-Knopf');
  ok(/Vorlesen ist an/.test(await knopf(page).getAttribute('aria-label')), 'Beschriftung „Vorlesen ist an …“');

  section(name + ': Ausschalten gilt geräteweit');
  await knopf(page).click();
  eq(await zustand(page), { an: false, aus: true, ls: 'aus' }, 'ausgeschaltet: Vorlese-Knöpfe weg, gespeichert');
  eq(await knopf(page).getAttribute('aria-pressed'), 'false', 'Knopf zeigt „aus“');
  ok(await knopf(page).isVisible(), 'Knopf bleibt sichtbar zum Wiedereinschalten');
  await page.reload();
  eq((await zustand(page)).an, false, 'nach Neuladen weiter aus');
  await startProfil(page, W1);
  eq((await zustand(page)).aus, true, 'in der anderen App (W1) ebenfalls aus');
  eq(await knopf(page).getAttribute('aria-pressed'), 'false', 'W1: Knopf zeigt „aus“');
  ok(await page.locator('.speak:visible').count() === 0, 'W1: keine sichtbaren Vorlese-Knöpfe');
  if (await page.locator('.mode-tile').count()) await shotAll(page, 'w1_start_vorlesen_aus');

  section(name + ': in der Runde gesperrt');
  await page.goto(K2 + '?embed=1&profil=n2&modus=blitz');
  await page.waitForSelector('.round');
  ok(await knopf(page).isDisabled(), 'Runde: Knopf gesperrt');
  await page.goto(K2 + '?embed=1&profil=n2');
  await page.waitForSelector('.mode-tile');
  ok(await knopf(page).isEnabled(), 'Startseite: Knopf frei');
  await knopf(page).click();
  eq(await zustand(page), { an: true, aus: false, ls: null }, 'wieder an');
  await page.waitForTimeout(100);
  ok((await page.evaluate(() => window.spoken)).some(s => /Vorlesen ist an/.test(s)), 'Einschalten wird angesagt (nicht gleich wieder abgebrochen)');
  eq(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('vorlesen')), true, 'Fokus bleibt auf dem Knopf');
  await shotAll(page, 'k2_start_vorlesen_an');

  await page.goto(W1 + '?embed=1&profil=n2&modus=memory');
  await page.waitForTimeout(300);
  eq(await page.evaluate(() => LA.shell.screen), 'free', 'W1 Memory ist eine freie Übung');
  ok(await knopf(page).isDisabled(), 'freie Übung: Knopf gesperrt (Hör-Knöpfe der Übung hängen von der Stimme ab)');

  section(name + ': Nichtleser');
  await page.evaluate(() => localStorage.setItem('daz.vorlesen', 'aus'));
  await startProfil(page, K2 + '?nichtleser=1&profil=n1');
  await page.waitForSelector('.mode-tile');
  eq(await knopf(page).count(), 0, 'Nichtleser: kein Knopf');
  eq((await zustand(page)).an, true, 'Nichtleser: Vorlesen trotz Gerät „aus“ an');
  ok(!(await zustand(page)).aus, 'Nichtleser: Vorlese-Knöpfe sichtbar');
  await page.evaluate(() => localStorage.removeItem('daz.vorlesen'));

  section(name + ': Lehrkraftbereich');
  await page.goto(K2);
  await knopf(page).click();      // Gerät aus
  await openTeacher(page);
  await page.locator('.t-tab', { hasText: 'Einstellungen' }).click();
  const panel = page.locator('.t-panel');
  ok(await panel.getByText('Anna (Erweitert)', { exact: false }).count() > 0, 'Hinweis nennt „Anna (Erweitert)“');
  ok(await panel.getByText('Bedienungshilfen → Gesprochene Inhalte → Stimmen', { exact: false }).count() > 0, 'Hinweis nennt den iPad-Weg');
  ok(await panel.locator('.t-voice-name').textContent().then(t => /Anna \(Erweitert\)/.test(t)), 'gewählte Stimme wird angezeigt');
  const geraet = panel.locator('label.t-check', { hasText: 'Auf diesem Gerät ist das Vorlesen ausgeschaltet' }).locator('input');
  ok(await geraet.isChecked(), 'Kästchen zeigt: Gerät aus');
  await geraet.uncheck();
  eq((await zustand(page)).ls, null, 'Lehrkraft schaltet das Vorlesen auf dem Gerät wieder ein');
  const anbieten = panel.locator('label.t-check', { hasText: 'Vorlesen anbieten' }).locator('input');
  await anbieten.uncheck();
  await closeTeacher(page);
  eq(await knopf(page).count(), 0, 'Lehrkraft „Vorlesen anbieten“ aus: kein Knopf');
  await openTeacher(page);
  await page.locator('.t-tab', { hasText: 'Einstellungen' }).click();
  await page.locator('.t-panel label.t-check', { hasText: 'Vorlesen anbieten' }).locator('input').check();
  await closeTeacher(page);
  ok(await knopf(page).isVisible(), 'wieder angeboten: Knopf da');

  section(name + ': Handy hochkant');
  await page.setViewportSize({ width: 360, height: 740 });
  for (const url of [K2, K2 + '?embed=1&profil=n2', K2 + '?embed=1&profil=n2&modus=blitz']) {
    await page.goto(url);
    await page.waitForTimeout(150);
    ok(await page.evaluate(() => { const t = document.querySelector('header.top'); return t.scrollWidth <= t.clientWidth + 1 && [...t.querySelectorAll('button')].every(b => { const r = b.getBoundingClientRect(); return r.width === 0 || (r.right <= innerWidth + 1 && r.left >= -1); }); }), 'Kopfleiste 360 px ohne Überlauf: ' + (url.split('?')[1] || 'Profile'));
  }
  for (const app of [K2, W1]) {      // Gast mit Stufenwahl und Startseite mit Kinder-Chip: Zurück-Pfeil, Chip und alle Knöpfe ohne Überlappung
    await page.goto(app);
    await page.locator('.profile-tile').first().click();
    for (let i = 0; i < 3 && !(await page.locator('.mode-tile').count()); i++) {
      ok(await page.evaluate(() => { const bs = [...document.querySelectorAll('header.top button, header.top .chip')].filter(b => b.offsetWidth).map(b => b.getBoundingClientRect()); return bs.every((a, i) => bs.every((b, j) => j <= i || a.right <= b.left + 1 || b.right <= a.left + 1)) && document.querySelector('header.top').scrollWidth <= 361; }), 'Kopfleiste 360 px ohne Überlappung: ' + await page.evaluate(() => LA.shell.screen));
      await page.locator('.screen button:visible').first().click();
      await page.waitForTimeout(200);
    }
    ok(await page.evaluate(() => { const bs = [...document.querySelectorAll('header.top button, header.top .chip')].filter(b => b.offsetWidth).map(b => b.getBoundingClientRect()); return bs.length >= 5 && bs.every((a, i) => bs.every((b, j) => j <= i || a.right <= b.left + 1 || b.right <= a.left + 1)) && document.querySelector('header.top').scrollWidth <= 361; }), 'Kopfleiste 360 px ohne Überlappung: Startseite mit Kinder-Chip');
  }
  await page.setViewportSize({ width: 1024, height: 768 });
  ok(!page.errors.length, 'keine Fehler: ' + page.errors.join(' | '));
  await ctx.close();

  section(name + ': ohne deutsche Stimme');
  const ctx2 = await newContext(browser);
  await ctx2.addInitScript(MOCK, [{ lang: 'en-US', localService: true, name: 'Samantha' }]);
  const p2 = await newPage(ctx2);
  await p2.goto(K2);
  eq(await knopf(p2).count(), 0, 'ohne deutsche Stimme: kein Knopf');
  await ctx2.close();
});
