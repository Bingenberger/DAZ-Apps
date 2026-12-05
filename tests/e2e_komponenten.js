/* DaZ: neu – E2E-Tests der DaZ-Komponenten auf der Testseite tests/lib/komponenten.html: node tests/e2e_komponenten.js [--shots] [--webkit]
   Bilder: Dateien aus assets/bildwort (auch nicht freigegebene – Attrappen für den Test). */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, args, ok, eq, section, newContext, newPage, main } = require('./e2e_lib');

const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten', 'woerter.json'), 'utf8'));
const BM = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'bildwort', 'manifest.json'), 'utf8'));
const symbole = {};
for (const [id, e] of Object.entries(BM)) symbole[id] = { word: e.word, src: '../../assets/bildwort/' + e.file };
const icons = {};
for (const f of fs.readdirSync(path.join(ROOT, 'assets', 'svg', 'icons'))) icons[f.replace(/\.svg$/, '')] = fs.readFileSync(path.join(ROOT, 'assets', 'svg', 'icons', f), 'utf8');
const texts = JSON.parse(fs.readFileSync(path.join(ROOT, 'core', 'texts.json'), 'utf8'));
const DATA = { manifest: {}, texts, assets: { mascots: {}, icons }, build: {}, woerter: W, symbole };
const URL = 'file://' + path.join(ROOT, 'tests', 'lib', 'komponenten.html');
const SHOTS = path.join(__dirname, 'screenshots');

async function wortkarte(page) {
  section('Wortkarte');
  await page.evaluate(() => {
    const app = document.getElementById('app');
    window.karten = {};
    for (const id of ['schere', 'stift', 'apfel', 'ich', 'spielen']) {
      const host = LA.h('div', { class: 'k-' + id }); app.append(host);
      window.karten[id] = new LA.WordCard(host, { id });
    }
  });
  const s = page.locator('.k-schere .wordcard');
  eq(await s.getAttribute('aria-label'), 'die Schere', 'aria-label');
  eq(await s.locator('.wc-front .wc-artikel').innerText(), 'die', 'Artikel-Text');
  ok(await s.locator('.wc-front .wc-artikel').evaluate(e => e.classList.contains('art-f')), 'Artikel hat Klasse art-f');
  eq(await s.locator('.wc-front .wc-artsym').innerText(), '▲', 'Artikel-Symbol die');
  eq(await s.locator('.wc-front .silbe').allInnerTexts(), ['Sche', 're'], 'Silben Sche|re');
  eq(await s.locator('.wc-front img').count(), 1, 'Vorderseite: ein Bild');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.k-schere .wc-front .wc-artikel')).color) === 'rgb(199, 54, 47)', 'Artikelfarbe die');
  await page.evaluate(() => window.karten.schere.flip());
  ok(await s.locator('.wc-back').isVisible(), 'Rückseite sichtbar');
  eq((await s.locator('.wc-plural .wc-artikel').innerText()) + ' ' + (await s.locator('.wc-plural .silbe').allInnerTexts()).join(''), 'die Scheren', 'Mehrzahl');
  eq(await s.getAttribute('aria-label'), 'die Scheren', 'aria-label Rückseite');
  eq(await s.locator('.wc-back img').count(), 3, 'Rückseite: drei Bilder');
  ok(/Scheren/.test(await s.locator('.wc-satz').innerText()), 'Beispielsatz');
  await page.evaluate(() => window.karten.schere.flip());
  ok(!(await s.locator('.wc-back').isVisible()), 'zurückgedreht');
  // ohne Bild: großes Wort
  const ich = page.locator('.k-ich .wordcard');
  eq(await ich.locator('img').count(), 0, 'ohne Bild kein img');
  const fs_ = await ich.locator('.wc-grosswort').evaluate(e => parseFloat(getComputedStyle(e).fontSize));
  ok(fs_ >= 36, 'großes Wort ≥ 36 px (' + fs_ + ')');
  eq(await ich.getAttribute('aria-label'), 'ich', 'aria-label Funktionswort');
  // Verb: kein Artikel, keine Rückseite
  const sp = page.locator('.k-spielen .wordcard');
  eq(await sp.locator('.wc-artikel').count(), 0, 'Verb ohne Artikel');
  // setValue / getValue / highlight / cover
  const r = await page.evaluate(() => {
    const k = window.karten.stift; k.setValue('apfel'); const v = k.getValue();
    k.highlight('artikel'); const hl = document.querySelector('.k-stift .wc-front .wc-artikel').classList.contains('is-hl');
    k.cover(true); const cov = document.querySelector('.k-stift .wordcard').classList.contains('is-covered');
    k.cover(false);
    return { v, hl, cov, label: document.querySelector('.k-stift .wordcard').getAttribute('aria-label') };
  });
  eq(r, { v: 'apfel', hl: true, cov: true, label: 'der Apfel' }, 'setValue/highlight/cover');
  // Antippen ruft onTap mit der ID
  const tap = await page.evaluate(() => new Promise(res => { const h = LA.h('div', { class: 'k-tap' }); document.getElementById('app').append(h); new LA.WordCard(h, { id: 'heft', onTap: res }); h.querySelector('.wordcard').click(); }));
  eq(tap, 'heft', 'onTap');
  // Silben-Modi
  const m = await page.evaluate(() => ['boegen', 'farben', 'aus'].map(mo => { const e = LA.Silben.render(['Ba', 'na', 'ne'], mo); document.body.append(e);
    return { n: e.querySelectorAll('.silbe').length, svg: e.querySelectorAll('svg').length, c: [...e.querySelectorAll('.silbe')].map(x => getComputedStyle(x).color) }; }));
  eq(m.map(x => x.n), [3, 3, 3], 'Silben-Anzahl je Modus');
  eq(m[0].svg, 3, 'Bögen je Silbe');
  ok(m[1].c[0] === 'rgb(47, 111, 181)' && m[1].c[1] === 'rgb(199, 54, 47)' && m[1].c[2] === 'rgb(47, 111, 181)', 'Silbenfarben im Wechsel');
  eq(m[2].svg, 0, 'Modus aus ohne Bögen');
  await page.evaluate(() => document.querySelectorAll('body > .silben').forEach(e => e.remove()));
}

main('komponenten', async (browser, name) => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const ctx = await newContext(browser, { viewport: { width: w, height: h } });
    await ctx.addInitScript(d => { window.LA_DATA = d; }, DATA);
    const page = await newPage(ctx);
    await page.goto(URL);
    await wortkarte(page);
    if (args.includes('--shots')) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'komponenten_wortkarte_' + w + 'x' + h + '_' + name + '.png'), fullPage: true }); }
    eq(page.errors, [], 'keine Fehler im Browser');
    await ctx.close();
  }
});
