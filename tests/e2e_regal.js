/* DaZ: neu – E2E-Test des DaZ-Regals (dist/index.html): Niveauwahl N1/N2, Bereiche Themen/Sprache, ausgegraute Apps, Lehrkraft-Tabelle ohne Heftspalte,
   Link-Generator mit profil=n1|n2; A37: Vorlese-Knopf der Kachel neben dem Titel. Baut in einer temporären Kopie des Projekts mit Attrappen-Apps aus tests/fixtures/regal
   (k1 gebaut, k2 und w1 nur als Manifest). Aufruf: node tests/e2e_regal.js [--webkit] [--shots] */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { args, ok, eq, section, newContext, newPage, main } = require('./e2e_lib');
const ROOT = path.join(__dirname, '..');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'daz-regal-'));
for (const name of ['build.py', 'handbuch.py', 'core', 'tools', 'daten', 'assets/fonts', 'assets/svg', 'assets/bildwort']) {      // mit den freigegebenen Bildern
  fs.cpSync(path.join(ROOT, name), path.join(TMP, name), { recursive: true });
}
fs.mkdirSync(path.join(TMP, 'assets', 'vorschau'), { recursive: true });      // DaZ A33: Vorschaugrafik für die gebaute Attrappe
fs.copyFileSync(path.join(ROOT, 'assets', 'vorschau', 'k1_ich_und_du.jpg'), path.join(TMP, 'assets', 'vorschau', 'k1_attrappe.jpg'));
for (const a of ['k1', 'k2', 'w1']) fs.cpSync(path.join(__dirname, 'fixtures', 'regal', a), path.join(TMP, 'apps', a + '_attrappe'), { recursive: true });
execFileSync('python3', ['build.py', 'k1_attrappe'], { cwd: TMP, stdio: 'pipe' });
execFileSync('python3', ['build.py', '--index'], { cwd: TMP, stdio: 'pipe' });
const URL = 'file://' + path.join(TMP, 'dist', 'index.html');
const SHOTS = path.join(__dirname, 'screenshots');
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));

main('regal', async (browser, name) => {
  const ctx = await newContext(browser, { viewport: { width: 1024, height: 768 } });
  const page = await newPage(ctx);
  const shot = async teil => { if (args.includes('--shots')) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'regal_' + teil + '_' + name + '.png') }); } };

  section('Kinderansicht: Niveauwahl');
  await page.goto(URL);
  eq(await page.locator('.k-niveau').count(), 2, 'zwei Niveau-Knöpfe');
  ok(await page.locator('#k-main').isHidden(), 'vor der Wahl keine Kacheln');
  eq(await page.locator('.k-niveau').allInnerTexts(), ['Ich lerne Deutsch neu.', 'Ich kann schon Deutsch.'], 'Texte der Niveau-Knöpfe');
  ok(await page.locator('.k-niveau[data-n="n1"] svg').count() >= 1 && await page.locator('.k-niveau[data-n="n2"] svg').count() >= 1, 'Eulen auf den Knöpfen');
  await shot('niveau');
  await page.locator('.k-niveau[data-n="n1"]').click();
  ok(await page.locator('#k-main').isVisible(), 'nach der Wahl Kacheln sichtbar');
  eq(await page.evaluate(() => REGAL.said.slice(-1)[0]), 'Ich lerne Deutsch neu.', 'Wahl wird vorgelesen');
  const href = await page.locator('.k-tile[data-code="k1"] a.k-open').getAttribute('href');
  ok(/\?profil=n1$/.test(href), 'Link der Kachel endet auf profil=n1 (' + href + ')');
  ok(await page.locator('.k-sec[data-area="themen"] .k-tile[data-code="k2"].is-missing').count() === 1, 'k2 ausgegraut unter Themen');
  ok(await page.locator('.k-sec[data-area="sprache"] .k-tile[data-code="w1"].is-missing').count() === 1, 'w1 ausgegraut unter Sprache');
  eq(await page.locator('.k-sec h2').allInnerTexts(), ['Themen', 'Sprache'], 'zwei Bereiche');
  await page.waitForFunction(() => { const i = document.querySelector('.k-tile[data-code="k1"] .k-pic img'); return i && i.complete; }, null, { timeout: 5000 }).catch(() => {});
  eq(await page.evaluate(() => { const i = document.querySelector('.k-tile[data-code="k1"] .k-pic img'); return i ? i.naturalWidth + '×' + i.naturalHeight : null; }), '512×384', 'Kachel k1 zeigt die Vorschaugrafik');
  ok(await page.locator('.k-tile[data-code="k2"] .k-pic img').count() === 0, 'nicht gebaute Kiste ohne Bild (Kürzel)');
  const lage = code => page.evaluate(c => { const t = document.querySelector('.k-tile[data-code="' + c + '"]'); const r = e => e.getBoundingClientRect();      // DaZ A37
    const p = r(t.querySelector('.k-pic')), b = r(t.querySelector('.k-say')), n = t.querySelector('.k-name'), nr = r(n);
    const rg = document.createRange(); rg.selectNodeContents(n); const zeilen = [...rg.getClientRects()];
    return { ueberBild: b.top < p.bottom - 1, nebenTitel: b.top < nr.bottom && b.bottom > nr.top, frei: zeilen.every(z => z.right <= b.left + 1 || z.top >= b.bottom - 1 || z.bottom <= b.top + 1), inKachel: b.right <= r(t).right && b.bottom <= r(t).bottom }; }, code);
  for (const c of ['k1', 'k2', 'w1']) {
    const l = await lage(c);
    ok(!l.ueberBild && l.nebenTitel && l.frei && l.inKachel, 'Kachel ' + c + ': Vorlese-Knopf neben dem Titel, nicht über dem Bild (' + JSON.stringify(l) + ')');
  }
  await page.setViewportSize({ width: 375, height: 800 });      // DaZ A37: Handy – jedes Wort des Titels passt in die Kachel (kein Umbruch mitten im Wort), zu lange rutschen unter den Knopf
  const zuBreit = await page.evaluate(() => [...document.querySelectorAll('.k-tile .k-name')].flatMap(n => {
    const cs = getComputedStyle(n), platz = n.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return n.textContent.split(/[\s-]+/).filter(Boolean).filter(w => { const m = document.createElement('span'); m.style.font = cs.font; m.style.whiteSpace = 'nowrap'; m.textContent = w + '-'; document.body.append(m); const b = m.getBoundingClientRect().width; m.remove(); return b > platz; });
  }));
  const gebrochen = await page.evaluate(() => [...document.querySelectorAll('.k-tile .k-name')].flatMap(n => {      // DaZ A37: passt ein Wort in die Kachel, steht es in einer Zeile (ohne Silbentrennung gemessen; Trennung mit Strich ist erlaubt)
    n.style.hyphens = 'manual'; const platz = n.clientWidth - parseFloat(getComputedStyle(n).paddingLeft) - parseFloat(getComputedStyle(n).paddingRight);
    const out = [...n.querySelectorAll('.k-w')].filter(w => { const rg = document.createRange(); rg.selectNodeContents(w);
      return new Set([...rg.getClientRects()].map(r => Math.round(r.top))).size > 1 && w.scrollWidth <= platz; }).map(w => w.textContent);
    n.style.hyphens = ''; return out; }));
  ok(gebrochen.length === 0, 'Handy: kein Titelwort mitten im Wort umbrochen (' + (gebrochen.join(', ') || 'keins') + ')');
  ok(zuBreit.length === 0, 'Handy: jedes Titelwort passt in die Kachel (' + (zuBreit.join(', ') || 'alle') + ')');
  for (const c of ['k1', 'k2', 'w1']) { const l = await lage(c); ok(!l.ueberBild && l.frei && l.inKachel, 'Handy: Kachel ' + c + ' – Knopf nicht über Bild oder Text (' + JSON.stringify(l) + ')'); }
  await page.setViewportSize({ width: 1024, height: 768 });
  await shot('kacheln');
  await page.reload();
  ok(await page.locator('#k-main').isVisible() && await page.locator('#k-pick').isHidden(), 'Niveau bleibt auf dem Gerät gemerkt');
  await page.locator('#k-niveau-btn').click();
  ok(await page.locator('#k-pick').isVisible(), 'Niveau wechseln öffnet die Wahl');
  await page.goto(URL + '#kinder=n2');
  ok(/\?profil=n2$/.test(await page.locator('.k-tile[data-code="k1"] a.k-open').getAttribute('href')), '#kinder=n2 öffnet direkt mit profil=n2');

  section('Lehrkraftansicht');
  await page.goto(URL + '#lehrkraft&ansicht=tabelle');
  const heads = await page.locator('#tbl thead th').allInnerTexts();
  ok(!heads.some(t => /Heft/.test(t)), 'keine Heftspalte (' + heads.join(' | ') + ')');
  for (const t of ['Bereich', 'Niveau', 'Wörter']) ok(heads.includes(t), 'Spalte ' + t);
  const row = await page.locator('#tbl-body tr[data-code="k1"] td').allInnerTexts();
  ok(row.includes('Themenkiste') && row.includes('N1 · N2'), 'Zeile k1: Bereich und Niveau (' + row.join(' | ') + ')');
  ok(row.some(t => /^\d+$/.test(t) && +t > 0), 'Zeile k1: Wortanzahl');
  ok(await page.locator('#f-klasse button').count() === 5, 'Klasse als Filter');
  ok(!(await page.locator('#q').getAttribute('placeholder')).includes('K2-15'), 'Suchhinweis ohne Heftnummer');
  await shot('tabelle');

  section('Link-Generator');
  const link = await page.evaluate(() => REGAL.linkFor('k1', { modus: 'hoeren', profil: 'F', nichtleser: true }));
  ok(/profil=n1/.test(link) && /nichtleser=1/.test(link), 'Link mit profil=n1 und nichtleser (' + link + ')');
  eq(await page.evaluate(l => REGAL.validate(l), link), [], 'Link ist gültig');
  eq(await page.evaluate(l => REGAL.validate(l.replace('profil=n1', 'profil=Fuchs')), link), ['Lernweg Fuchs passt nicht zur Übung'], 'Fuchs ungültig');
  await page.locator('#tbl-body tr[data-code="k1"] .link-open').click();
  eq(await page.locator('#lg-lp option').allInnerTexts(), ['Nicht festlegen (Kind wählt)', 'N1 – Ankommen (lila Eule)', 'N2 – Ausbauen (graue Eule)'], 'Lernweg-Auswahl N1/N2');
  ok(await page.locator('#lg-noread').count() === 1, 'Option nichtleser');
  await page.locator('#lg-lp').selectOption('S');
  ok(/profil=n2/.test(await page.locator('#lg-url').inputValue()), 'Link-Feld mit profil=n2');

  eq(ctx.network, [], 'keine Netzzugriffe');
  eq(page.errors, [], 'keine Fehler im Browser');
  await ctx.close();
});
