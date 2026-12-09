/* DaZ: neu (Auftrag 35) – Link-Zusatz kiste= für Werkstätten: node tests/e2e_kiste_link.js [--shots] [--webkit]
   Geprüft an W1, W2 und K2 (gebaut in dist/): ?kiste=k4 → Wörter nur aus K4 (Wortvorrat und erste Aufgabe), gespeicherte
   Einstellung bleibt „alle Kisten“ (auch nach Speichern im Lehrkraftbereich), Hinweis im Lehrkraftbereich, ohne Zusatz wieder
   alle Kisten; ungültige oder fremde Kiste wird ignoriert; Link-Dialog schreibt kiste= statt vorgabe=; Themenkiste ohne Wirkung. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, ok, eq, section, newContext, newPage, openTeacher, closeTeacher, tab, shotAll, main } = require('./e2e_lib.js');

const D = f => 'file://' + path.join(ROOT, 'dist', f);
const W1 = D('w1_artikel.html'), W2 = D('w2_mehrzahl.html'), K2 = D('k2_schulsachen.html');
const MOCK = () => {
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak() {}, cancel() {}, addEventListener() {} } });
};
const gespeichert = page => page.evaluate(() => { const k = Object.keys(localStorage).find(x => /w[12]_?\w*.*profiles|profiles/.test(x) && x.includes(LA.data.manifest.id));
  return k ? (JSON.parse(localStorage.getItem(k)).settings || {}).app.kiste : 'ungespeichert'; });
const nurAus = (page, pool, k) => page.evaluate(([pool, k]) => { const p = eval(pool); return { n: p.length, fremd: p.filter(id => !(LA.woerter.get(id).kisten || []).includes(k)) }; }, [pool, k]);
async function gast(page) { if (await page.locator('.profile-tile', { hasText: 'Gast' }).count()) await page.locator('.profile-tile', { hasText: 'Gast' }).click(); }

main('kiste_link', async (browser, name) => {
  for (const f of ['w1_artikel.html', 'w2_mehrzahl.html', 'k2_schulsachen.html']) if (!fs.existsSync(path.join(ROOT, 'dist', f))) { ok(false, 'dist/' + f + ' fehlt – erst bauen'); return; }
  const ctx = await newContext(browser);
  await ctx.addInitScript(MOCK);
  const page = await newPage(ctx);

  section(name + ': W1 ?kiste=k4');
  await page.goto(W1);
  await page.evaluate(() => localStorage.clear());
  await page.goto(W1 + '?kiste=k4');
  eq(await page.evaluate(() => LA.profiles.appSettings().kiste), 'k4', 'Link-Kiste gilt');
  let r = await nurAus(page, "LA.app.W1.pool('S', 2)", 'k4');
  ok(r.n >= 8 && r.fremd.length === 0, 'Garagen N2 Stufe 2: nur Wörter aus K4 (' + r.n + ', fremd: ' + r.fremd.join(',') + ')');
  eq(await page.evaluate(() => LA.profiles.settings.app.kiste), 'alle', 'gespeicherte Einstellung bleibt „alle Kisten“');
  await openTeacher(page);
  await tab(page, 'Einstellungen');
  const note = page.locator('.t-linkkiste');
  ok(await note.isVisible(), 'Lehrkraftbereich: Hinweis auf die Link-Kiste');
  ok(/K4 Familie/.test(await note.textContent()), 'Hinweis nennt „K4 Familie“');
  await page.locator('.t-check', { hasText: 'Töne an' }).locator('input').click();      // irgendeine Einstellung speichern
  eq(await gespeichert(page), 'alle', 'nach Speichern im Lehrkraftbereich: Kiste nicht gespeichert');
  await shotAll(page, 'w1_lehrkraft_linkkiste');
  await closeTeacher(page);
  const adr = await page.evaluate(() => LA.link.address({ modeId: 'garagen', level: 2, settings: LA.link.changed(LA.profiles.appSettings()) }));
  ok(/[?&]kiste=k4(&|$)/.test(adr) && !/vorgabe=/.test(adr), 'Link-Dialog: kiste=k4 statt Vorgabe (' + adr.split('?')[1] + ')');

  section(name + ': W1 erste Aufgabe aus K4');
  await page.goto(W1 + '?kiste=k4&profil=n2&modus=garagen&stufe=2');
  await gast(page);
  if (await page.locator('.btn-go').count()) await page.locator('.btn-go').click();
  if (await page.locator('.stage.is-example').count()) await page.locator('.bubble-actions .btn').first().click();
  await page.waitForFunction(() => LA.shell.task, null, { timeout: 8000 });
  const id = await page.evaluate(() => LA.shell.task.data.id);
  ok(await page.evaluate(id => LA.woerter.get(id).kisten.includes('k4'), id), 'erste Aufgabe: Wort aus K4 (' + id + ')');

  section(name + ': ohne Zusatz und mit ungültigem Wert');
  await page.goto(W1);
  eq(await page.evaluate(() => LA.profiles.appSettings().kiste), 'alle', 'ohne kiste=: wieder alle Kisten');
  for (const q of ['?kiste=k12', '?kiste=k99', '?kiste=abc']) {
    await page.goto(W1 + q);
    eq(await page.evaluate(() => LA.profiles.appSettings().kiste), 'alle', q + ' wird ignoriert');
  }
  await page.goto(W1 + '?kiste=K6');
  eq(await page.evaluate(() => LA.profiles.appSettings().kiste), 'k6', 'Großschreibung K6 → k6');

  section(name + ': W2 ?kiste=k5, K2 ohne Wirkung');
  await page.goto(W2 + '?kiste=k5');
  r = await nurAus(page, "LA.app.W2.pool(1, 'S')", 'k5');
  ok(r.n >= 8 && r.fremd.length === 0, 'W2 Stufe 1: nur Wörter aus K5 (' + r.n + ')');
  await page.goto(K2 + '?kiste=k4');
  eq(await page.evaluate(() => JSON.stringify(LA.profiles.session)), '{}', 'Themenkiste: Zusatz ohne Wirkung');
  ok(await page.locator('.profile-tile, .mode-tile').first().isVisible(), 'K2 startet normal');
  await ctx.close();
});
