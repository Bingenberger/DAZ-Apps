/* übernommen aus lernapps@d87fb1d */
/* DaZ: Ziel-App k2_schulsachen (Hör genau, Der/die/das; A36: vorher Demo-App z0), App-Einstellung Silben statt Pflicht-Verfahren, Lernwege N1/N2 */
/* E2E-Test des Kursbaukastens dist/baukasten.html: Auswahl, Sperren, HTML, SCORM (mit nachgebauter Moodle-API), Link, file://.
   Aufruf: node tests/e2e_baukasten.js [--webkit] */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const pw = require(process.env.PW_PATH || 'playwright');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.zip': 'application/zip', '.jpg': 'image/jpeg' };
const serve = () => new Promise(res => { const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); srv.listen(0, '127.0.0.1', () => res(srv)); });
const WEBKIT = process.argv.includes('--webkit');
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('  ✘ ' + msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), msg + ' (erhalten: ' + JSON.stringify(a) + ', erwartet: ' + JSON.stringify(b) + ')');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-e2e-'));
const unzip = f => JSON.parse(execFileSync('python3', ['-I', '-c', 'import sys,zipfile,json;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(json.dumps({n:z.read(n).decode()for n in z.namelist()}))', f], { maxBuffer: 64 << 20 }).toString());

/** Runde lösen: Lösung eintragen, dann den sichtbaren Weiter-/Fertig-Knopf drücken, bis das Ergebnis kommt */
async function playRound(frame) {
  for (let i = 0; i < 80; i++) {
    const st = await frame.evaluate(() => ({ screen: LA.shell.screen, task: !!LA.shell.task }));
    if (st.screen === 'result') return true;
    const sol = await frame.evaluate(() => { const s = LA.shell; return s.task && !s.task.done && !document.querySelector('.stage.is-example') ? s.task.solution : null; });
    if (sol != null && await frame.locator('.pick[data-id="' + sol + '"]:enabled').count()) await frame.locator('.pick[data-id="' + sol + '"]').click();
    await frame.waitForTimeout(150);
    const b = frame.locator('.bubble-actions .btn:visible, .confirm-box .btn:visible').last();
    if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {});
    await frame.waitForTimeout(150);
  }
  return false;
}

(async () => {
  const srv = await serve(), ORIGIN = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = WEBKIT ? await pw.webkit.launch(process.env.WEBKIT_PATH ? { executablePath: process.env.WEBKIT_PATH } : {}) : await pw.chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const network = [], errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, locale: 'de-DE' });
  await ctx.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith(ORIGIN) || u.startsWith('blob:')) return r.continue(); network.push(u); return r.abort(); });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(ORIGIN + 'baukasten.html');

  console.log('• Auswahl und Sperren');
  ok(await page.locator('#apps button').count() >= 1, 'alle Apps in der Liste');
  await page.fill('#q', 'K2');
  await page.locator('#apps button[data-app="k2"]').click();
  ok(await page.locator('#form').isVisible(), 'Formular nach der Wahl sichtbar');
  ok(await page.locator('#b-scorm').isDisabled(), 'ohne Übung gesperrt');
  await page.locator('#modes input[value="hoeren"]').check();
  ok(await page.locator('#b-scorm').isEnabled(), 'mit Übung frei (keine Pflicht-Einstellung)');
  await page.selectOption('#appset select[data-set="silben"]', 'farben');
  eq(await page.$$eval('#stufe option', os => os.map(o => o.value)), ['', '1', '2', '3', '4', '5'], 'Stufen der Übung „Hör genau“');
  await page.selectOption('#stufe', '3');
  await page.selectOption('#profil', 'S');
  await page.fill('#runde', '3'); await page.locator('#runde').dispatchEvent('change');
  const title = await page.inputValue('#titel');
  ok(/^K2 .+ – .+ \(ab Stufe 3\)$/.test(title), 'Titel vorbelegt: ' + title);
  eq(await page.$$eval('#profil option', os => os.map(o => o.value)), ['', 'F', 'S'], 'beide Lernwege und „Kind wählt“');
  await page.locator('#modes input[value="artikel"]').check();
  eq(await page.inputValue('#stufe'), '3', 'Stufe bleibt, wenn beide Übungen sie haben');
  await page.locator('#modes input[value="artikel"]').uncheck();
  await page.selectOption('#profil', 'S');

  console.log('• HTML-Datei');
  let [dl] = await Promise.all([page.waitForEvent('download'), page.click('#b-html')]);
  eq(dl.suggestedFilename(), 'k2_schulsachen_hoeren_s3.html', 'Dateiname HTML');
  const htmlFile = path.join(TMP, 'set.html'); await dl.saveAs(htmlFile);
  const p2 = await ctx.newPage(); p2.on('pageerror', e => errors.push('HTML: ' + e.message));
  await p2.goto('file://' + htmlFile);
  await p2.waitForFunction(() => window.LA && LA.shell && (LA.shell.screen === 'profiles' || LA.shell.screen === 'round'));
  if (await p2.evaluate(() => LA.shell.screen) === 'profiles') await p2.evaluate(() => LA.shell.selectProfile(LA.profiles.guest()));
  await p2.waitForFunction(() => LA.shell.screen === 'round');
  eq(await p2.evaluate(() => [LA.shell.round.modeId, LA.shell.round.level, LA.shell.round.size, LA.shell.lp]), ['hoeren', 3, 3, 'S'], 'Datei startet direkt in Übung, Stufe, Rundenlänge, Lernweg');
  eq(await p2.title(), title, 'Fenstertitel aus der Vorgabe');
  eq(await p2.evaluate(() => LA.profiles.settings.app.silben), 'farben', 'Silbendarstellung aus der Vorgabe');
  eq(await p2.evaluate(() => localStorage.getItem('ggs-daz:v1:k2:profiles')), null, 'normaler Speicherbereich der App unberührt');
  const weiter = await p2.evaluate(() => { const l = LA.shell.levels('hoeren').map(x => x.id).find(id => id > 3); if (l) { LA.shell.session.pdata.cur.hoeren = l; LA.shell.save(); } return l; });
  ok(weiter > 3, 'höhere Stufe verfügbar: ' + weiter);
  await p2.reload();
  await p2.waitForFunction(() => window.LA && LA.shell && (LA.shell.screen === 'profiles' || LA.shell.screen === 'round'));
  if (await p2.evaluate(() => LA.shell.screen) === 'profiles') await p2.evaluate(() => LA.shell.selectProfile(LA.profiles.guest()));
  await p2.waitForFunction(() => LA.shell.screen === 'round');
  eq(await p2.evaluate(() => LA.shell.round.level), weiter, 'Startstufe der Vorgabe gilt nur beim ersten Mal – erreichte Stufe bleibt');
  await p2.goto("about:blank");      /* WebKit hängt beim Schließen einer App-Seite – Seite nur verlassen */

  console.log('• SCORM-Paket mit Moodle-Attrappe');
  await page.fill('#abschluss', '1');
  [dl] = await Promise.all([page.waitForEvent('download'), page.click('#b-scorm')]);
  eq(dl.suggestedFilename(), 'k2_schulsachen_hoeren_s3_scorm.zip', 'Dateiname SCORM');
  const zipFile = path.join(TMP, 'set.zip'); await dl.saveAs(zipFile);
  const z = unzip(zipFile);
  eq(Object.keys(z).sort(), ['imsmanifest.xml', 'index.html'], 'Paket enthält genau zwei Dateien');
  ok(z['imsmanifest.xml'].includes('<title>' + title + '</title>'), 'Titel im imsmanifest.xml');
  ok(/identifier="GGS-LERNAPP-K2-[0-9a-f]{8}"/.test(z['imsmanifest.xml']), 'eigene Kennung je Vorgabe');
  ok(z['index.html'].includes('LA_DATA.build.scorm = true;'), 'SCORM-Schalter gesetzt');
  const HOST = ORIGIN + '__lms/';
  await ctx.route(HOST + '**', r => {
    const u = r.request().url();
    if (u.endsWith('/index.html')) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: z['index.html'] });
    return r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><meta charset="utf-8"><script>window.LOG={};window.API={LMSInitialize:()=>"true",LMSFinish:()=>"true",LMSCommit:()=>"true",LMSGetLastError:()=>"0",LMSGetErrorString:()=>"",LMSGetDiagnostic:()=>"",LMSGetValue:k=>k==="cmi.core.student_name"?"Muster, Mia":k==="cmi.core.student_id"?"42":(window.LOG[k]||""),LMSSetValue:(k,v)=>{window.LOG[k]=String(v);return "true";}};</script><iframe id="sco" src="index.html" style="width:1200px;height:760px;border:0"></iframe>' });
  });
  const p3 = await ctx.newPage(); p3.on('pageerror', e => errors.push('SCORM: ' + e.message));
  await p3.goto(HOST + 'host.html');
  const fr = p3.frameLocator('#sco'); await fr.locator('body').waitFor();
  const frame = p3.frames().find(f => f.url().endsWith('/index.html'));
  await frame.waitForFunction(() => window.LA && LA.shell && LA.shell.screen === 'round');
  eq(await frame.evaluate(() => [LA.scorm.active, LA.shell.session.profile.name, LA.shell.round.modeId, LA.shell.round.level]), [true, 'Mia', 'hoeren', 3], 'SCORM aktiv, Name aus Moodle, Vorgabe wirkt');
  ok(await playRound(frame), 'Runde bis zum Ergebnis gespielt');
  const log = await p3.evaluate(() => window.LOG);
  eq(log['cmi.core.lesson_status'], 'completed', 'Status abgeschlossen');
  ok(Number(log['cmi.core.score.raw']) >= 0 && Number(log['cmi.core.score.raw']) <= 100, 'Punkte übertragen: ' + log['cmi.core.score.raw']);
  ok((log['cmi.suspend_data'] || '').length > 0, 'Lernstand in suspend_data');
  ok(await frame.locator('.result-actions').count() === 1 && !(await frame.locator('.result-actions').textContent()).includes('andere'), 'bei einer Übung kein Weg zu anderen Übungen');
  await p3.goto("about:blank");      /* WebKit hängt beim Schließen einer App-Seite – Seite nur verlassen */

  console.log('• Link und Ausprobieren');
  await page.click('#b-link');
  const link = await page.inputValue('#link');
  ok(link.startsWith(ORIGIN + 'k2_schulsachen.html?vorgabe='), 'Link zeigt auf die App mit Vorgabe');
  const [p4] = await Promise.all([ctx.waitForEvent('page'), page.click('#b-try')]);
  p4.on('pageerror', e => errors.push('Link: ' + e.message));
  await p4.waitForLoadState();
  await p4.waitForFunction(() => window.LA && LA.shell && (LA.shell.screen === 'profiles' || LA.shell.screen === 'round'));
  if (await p4.evaluate(() => LA.shell.screen) === 'profiles') await p4.evaluate(() => LA.shell.selectProfile(LA.profiles.guest()));
  await p4.waitForFunction(() => LA.shell.screen === 'round');
  eq(await p4.evaluate(() => [LA.shell.round.modeId, LA.shell.round.level, document.title]), ['hoeren', 3, title], 'Ausprobieren wirkt wie die Datei');
  await p4.goto("about:blank");      /* WebKit hängt beim Schließen einer App-Seite – Seite nur verlassen */

  console.log('• Mehrere Übungen, Lehrkraftbereich');
  await page.locator('#modes input[value="artikel"]').check();
  await page.selectOption('#stufe', '2'); await page.locator('#stufeFest').check();
  [dl] = await Promise.all([page.waitForEvent('download'), page.click('#b-html')]);
  const multi = path.join(TMP, 'multi.html'); await dl.saveAs(multi);
  const p5 = await ctx.newPage(); p5.on('pageerror', e => errors.push('Multi: ' + e.message));
  await p5.goto('file://' + multi);
  await p5.waitForFunction(() => window.LA && LA.shell && LA.shell.screen);
  await p5.evaluate(() => LA.shell.selectProfile(LA.profiles.guest()));
  await p5.waitForFunction(() => LA.shell.screen === 'home');
  eq((await p5.evaluate(() => LA.shell.modes().map(m => m.id))).sort(), ['artikel', 'hoeren'], 'nur die gewählten Übungen auf dem Startbildschirm');
  eq(await p5.evaluate(() => [LA.shell.levels('artikel').map(l => l.id), LA.shell.levels('hoeren').map(l => l.id)]), [[2], [2]], 'Stufe festgehalten');
  await p5.evaluate(() => { LA.teacher.open ? LA.teacher.open() : null; });
  const fixedInfo = await p5.evaluate(() => { const box = document.createElement('div'); LA.teacher.tab_einstellungen(box); return { note: !!box.querySelector('.t-preset'), modesLocked: [...box.querySelector('.t-modes').querySelectorAll('input')].every(i => i.disabled), verf: !!box.querySelector('.is-fixed select') }; });
  eq(fixedInfo, { note: true, modesLocked: true, verf: true }, 'Lehrkraftbereich zeigt Festgelegtes gesperrt');
  await p5.goto("about:blank");      /* WebKit hängt beim Schließen einer App-Seite – Seite nur verlassen */

  console.log('• Ohne Netz und schmal');
  const p6 = page;      /* Hauptseite wiederverwenden (WebKit: neue Seiten nach App-Seiten sehr langsam) */
  await p6.goto('file://' + path.join(DIST, 'baukasten.html'));
  ok(await p6.locator('#offline').isVisible(), 'Hinweis bei lokal geöffneter Seite');
  await p6.evaluate(() => BK_UI.pick('k2'));
  ok(await p6.locator('#b-html').isDisabled(), 'lokal keine Downloads');

  const p7 = page;      /* Hauptseite wiederverwenden (WebKit: neue Seiten nach App-Seiten sehr langsam) */
  await p7.setViewportSize({ width: 390, height: 844 });
  await p7.goto(ORIGIN + 'baukasten.html?app=k2');
  ok(await p7.locator('#form').isVisible(), '?app= wählt die App direkt');
  eq(await p7.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'kein waagerechtes Scrollen bei 390 px');
  const small = await p7.$$eval('button, select, input[type=checkbox]', els => els.filter(e => e.offsetParent && e.type !== 'checkbox' && e.getBoundingClientRect().height < 44).map(e => e.id || e.textContent.trim()));
  eq(small, [], 'Bedienelemente hoch genug');


  console.log('• Übersicht verlinkt den Baukasten nur für Lehrkräfte');
  const p8 = page;      /* Hauptseite wiederverwenden (WebKit: neue Seiten nach App-Seiten sehr langsam) */
  await p8.goto(ORIGIN + 'index.html#lehrkraft=1');
  ok(await p8.locator('#to-baukasten').isVisible(), 'Knopf in der Lehrkraftansicht');
  await p8.goto(ORIGIN + 'index.html#kinder=2');
  ok(!(await p8.locator('#to-baukasten').isVisible()), 'nicht in der Kinderansicht');


  eq(network, [], 'keine Zugriffe ins Netz');
  eq(errors, [], 'keine Skriptfehler');
  await browser.close(); srv.close();
  if (fails) { console.log(fails + ' von ' + checks + ' Prüfungen fehlgeschlagen (E2E baukasten).'); process.exit(1); }
  console.log(checks + ' Prüfungen bestanden (E2E baukasten).');
})().catch(e => { console.error(e); process.exit(1); });
