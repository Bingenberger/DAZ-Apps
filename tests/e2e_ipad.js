/* DaZ: neu (Auftrag 31) – iPad-Layout aller Themenkisten: node tests/e2e_ipad.js [--webkit] [kistenfilter]
   Geprüft in den iPad-Formaten (iPad mini hoch/quer, sichtbare Safari-Fläche) und auf dem Tablet 1024×768 / 768×1024:
   1. Hör-Memory auf jeder Stufe in N1 und N2 (4 bis 16 Karten): keine überlappenden Karten, nichts unter der Kopfleiste, kein Scrollen;
      dazu einmal Drehen hoch → quer (WebKit behielt dabei die alten Zeilenhöhen).
   2. Blitz mit dem längsten Wort der Kiste (Seed-Suche): kein Wort ragt aus seinem Knopf.
   Grundlage: layoutIssues aus e2e_lib (u. a. „Text ragt aus Knopf“, „Karten überlappen“). Ohne Bildschirmfotos. */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, SIZES, args, ok, section, newContext, newPage, layoutIssues, main } = require('./e2e_lib.js');

const FORMATE = ['ipad_hoch', 'ipad_quer', 'tablet_quer', 'tablet_hoch'];
const filter = args.find(a => !a.startsWith('--')) || '';
const KISTEN = fs.readdirSync(path.join(ROOT, 'apps')).filter(d => /^k\d+_/.test(d) && d.includes(filter)).map(d => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'apps', d, 'manifest.json'), 'utf8'));
  return { app: d, file: m.file || d + '.html' };
}).sort((a, b) => parseInt(a.app.slice(1), 10) - parseInt(b.app.slice(1), 10));
const MOCK = () => {
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }], speak: u => { if (u.onend) setTimeout(u.onend, 5); }, cancel() {}, addEventListener() {} } });
};

async function pruefeFormate(page, label) {
  for (const f of FORMATE) {
    const [w, h] = SIZES[f];
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(120);
    const iss = await layoutIssues(page);
    ok(!iss.length, 'Layout ' + label + ' ' + w + '×' + h + ': ' + iss.join('; '));
  }
}

main('ipad', async (browser, name) => {
  const ctx = await newContext(browser, { hasTouch: true });
  await ctx.addInitScript(MOCK);
  const page = await newPage(ctx);
  for (const k of KISTEN) {
    const url = 'file://' + path.join(ROOT, 'dist', k.file);
    if (!fs.existsSync(path.join(ROOT, 'dist', k.file))) { ok(false, k.file + ' fehlt – erst bauen'); continue; }
    section(name + ' ' + k.app);
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(url + '?embed=1');
    const M = await page.evaluate(() => {
      const ms = LA.data.manifest.modes, lv = (LA.data.manifest.levels || []).map(l => l.id);
      const m = id => ms.find(x => x.id === id);
      return { lv, memory: m('memory') ? (m('memory').profiles || ['F', 'S']) : [], blitz: m('blitz') ? (m('blitz').profiles || ['F', 'S']) : [] };
    });
    // 1. Hör-Memory, jede Stufe
    for (const lp of M.memory) for (const st of M.lv) {
      const q = '?embed=1&profil=' + (lp === 'F' ? 'n1' : 'n2') + '&modus=memory&stufe=' + st;
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(url + q);
      await page.waitForSelector('.mem-karte');
      const n = await page.locator('.mem-karte').count();
      await pruefeFormate(page, k.app + ' Memory ' + (lp === 'F' ? 'N1' : 'N2') + ' Stufe ' + st + ' (' + n + ' Karten)');
      // Drehen: hoch laden, dann quer (in WebKit blieben dabei die Zeilenhöhen des Hochformats stehen)
      await page.setViewportSize({ width: SIZES.ipad_hoch[0], height: SIZES.ipad_hoch[1] });
      await page.goto(url + q);
      await page.waitForSelector('.mem-karte');
      await page.setViewportSize({ width: SIZES.ipad_quer[0], height: SIZES.ipad_quer[1] });
      await page.waitForTimeout(150);
      const iss = await layoutIssues(page);
      ok(!iss.length, 'Layout ' + k.app + ' Memory ' + (lp === 'F' ? 'N1' : 'N2') + ' Stufe ' + st + ' nach Drehen hoch → quer: ' + iss.join('; '));
    }
    // 2. Blitz mit dem längsten Wort (N2, letzte Stufe; Seed-Suche)
    if (M.blitz.includes('S')) {
      const st = M.lv[M.lv.length - 1];
      let best = null;
      for (let seed = 1; seed <= 40; seed++) {
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.goto(url + '?embed=1&profil=n2&modus=blitz&stufe=' + st + '&seed=' + seed);
        await page.waitForSelector('.entry .pick');
        const len = await page.evaluate(() => { const t = LA.shell.round && LA.shell.round.task; return t ? Math.max(...(t.data.choices || []).map(id => Math.max(...String((LA.data.woerter[id] || {}).wort || '').split(/\s+/).map(x => x.length)))) : 0; });
        if (!best || len > best.len) best = { seed, len };
      }
      await page.goto(url + '?embed=1&profil=n2&modus=blitz&stufe=' + st + '&seed=' + best.seed);
      await page.waitForSelector('.entry .pick');
      const woerter = await page.evaluate(() => [...document.querySelectorAll('.entry .pick-wort')].map(e => e.textContent).join(', '));
      await pruefeFormate(page, k.app + ' Blitz N2 (' + woerter + ')');
    }
  }
  await ctx.close();
});
