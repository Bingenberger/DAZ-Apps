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
const anlaute = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten', 'anlaute.json'), 'utf8'));
const DATA = { manifest: {}, texts, assets: { mascots: {}, icons }, build: {}, woerter: W, symbole, anlaute };
const URL = 'file://' + path.join(ROOT, 'tests', 'lib', 'komponenten.html');
const SHOTS = path.join(__dirname, 'screenshots');

async function wortkarte(page) {
  section('Wortkarte');
  await page.evaluate(() => {
    const app = document.getElementById('app');
    window.karten = {};
    for (const id of ['schere', 'stift', 'apfel', 'ich', 'spielen', 'ankreuzen']) {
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
  eq(await sp.locator('.wc-flip').count(), 0, 'Verb ohne Anweisung: keine Rückseite');
  // DaZ K0: Verb mit Imperativ – Rückseite „Anweisung: Kreuze an.“, Bild einmal
  const ak = page.locator('.k-ankreuzen .wordcard');
  await page.evaluate(() => window.karten.ankreuzen.flip());
  ok(await ak.locator('.wc-back').isVisible(), 'Verb: Rückseite sichtbar');
  eq(await ak.locator('.wc-back .wc-anweisung').innerText(), 'Kreuze an.', 'Verb: Anweisung');
  eq(await ak.locator('.wc-back img').count(), 1, 'Verb: Rückseite ein Bild');
  eq(await ak.getAttribute('aria-label'), 'Anweisung: Kreuze an.', 'Verb: aria-label Rückseite');
  await page.evaluate(() => window.karten.ankreuzen.flip());
  eq(await ak.getAttribute('aria-label'), 'ankreuzen', 'Verb: aria-label Vorderseite');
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

async function ablage(page) {
  section('Ziehen und Ablegen');
  const setup = () => page.evaluate(() => {
    const app = document.getElementById('app');
    app.replaceChildren();
    const pool = LA.h('div', { class: 'dz-pool' });
    const zonen = LA.h('div', { class: 'dz-reihe' });
    const items = ['stift', 'heft', 'schere'].map(id => ({ id, el: LA.h('div', { class: 'chip i-' + id, text: LA.woerter.get(id).wort }) }));
    items.forEach(i => pool.append(i.el));
    const zones = ['der', 'die', 'das'].map(id => ({ id, el: LA.h('div', { class: 'zone z-' + id, text: id }), max: id === 'das' ? 1 : undefined }));
    zones.forEach(z => zonen.append(z.el));
    app.append(pool, zonen, LA.h('div', { style: 'height:2000px' }));
    window.drops = [];
    window.dz = new LA.DropZones(app, { items, zones, onDrop: (i, z) => window.drops.push([i, z]) });
  });
  const center = async sel => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  // 1. Ziehen mit der Maus
  await setup();
  const y0 = await page.evaluate(() => scrollY);
  const [ax, ay] = await center('.i-stift'), [bx, by] = await center('.z-der');
  await page.mouse.move(ax, ay); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8);
  await page.mouse.up();
  eq(await page.evaluate(() => dz.getValue()), { stift: 'der', heft: null, schere: null }, 'Ziehen: stift → der');
  eq(await page.evaluate(() => scrollY), y0, 'Seite scrollt beim Ziehen nicht');
  ok(await page.locator('.z-der .i-stift').count() === 1, 'Item liegt in der Zone');
  eq(await page.evaluate(() => drops), [['stift', 'der']], 'onDrop');
  // 2. Antippen – Antippen
  await setup();
  await page.locator('.i-stift').click();
  ok(await page.locator('.i-stift').evaluate(e => e.classList.contains('is-selected')), 'Antippen wählt aus');
  await page.locator('.z-der').click();
  eq(await page.evaluate(() => dz.getValue()), { stift: 'der', heft: null, schere: null }, 'Antippen: stift → der');
  // 3. Tastatur
  await setup();
  await page.locator('.i-stift').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  ok(await page.locator('.z-der').evaluate(e => e.classList.contains('is-target')), 'Pfeiltaste markiert Zone');
  await page.keyboard.press('Enter');
  eq(await page.evaluate(() => dz.getValue()), { stift: 'der', heft: null, schere: null }, 'Tastatur: stift → der');
  await page.locator('.i-heft').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape');
  eq(await page.evaluate(() => dz.getValue().heft), null, 'Escape bricht ab');
  ok(await page.locator('.is-target, .is-selected').count() === 0, 'nach Escape keine Markierung');
  // 4. max erreicht → abgelehnt
  await page.evaluate(() => dz.setValue({ heft: 'das' }));
  await page.locator('.i-schere').click(); await page.locator('.z-das').click();
  eq(await page.evaluate(() => dz.getValue()), { stift: null, heft: 'das', schere: null }, 'max 1: zweite Ablage abgelehnt, setValue ersetzt Zustand');
  ok(await page.locator('.dz-pool .i-schere').count() === 1, 'abgelehntes Item zurück im Vorrat');
  // 5. Multitouch: zwei Zeiger gleichzeitig
  await setup();
  const r = await page.evaluate(() => {
    const pt = (el, type, id, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    const c = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const [s1, h1, d1, f1] = ['.i-stift', '.i-heft', '.z-der', '.z-die'].map(c);
    const st = document.querySelector('.i-stift'), he = document.querySelector('.i-heft');
    pt(st, 'pointerdown', 11, ...s1); pt(he, 'pointerdown', 12, ...h1);
    for (let i = 1; i <= 6; i++) { pt(st, 'pointermove', 11, s1[0] + (d1[0] - s1[0]) * i / 6, s1[1] + (d1[1] - s1[1]) * i / 6); pt(he, 'pointermove', 12, h1[0] + (f1[0] - h1[0]) * i / 6, h1[1] + (f1[1] - h1[1]) * i / 6); }
    pt(st, 'pointerup', 11, ...d1); pt(he, 'pointerup', 12, ...f1);
    return dz.getValue();
  });
  eq(r, { stift: 'der', heft: 'die', schere: null }, 'Multitouch: zwei Items gleichzeitig');
  // 6. lock, highlight, animateTo
  const a = await page.evaluate(async () => { dz.highlight('das'); const hl = document.querySelector('.z-das').classList.contains('is-highlight');
    await dz.animateTo('schere', 'das'); dz.lock(); document.querySelector('.i-heft').click(); return { hl, v: dz.getValue(), sel: document.querySelectorAll('.is-selected').length }; });
  eq(a, { hl: true, v: { stift: 'der', heft: 'die', schere: 'das' }, sel: 0 }, 'highlight, animateTo, lock');
  eq(await page.evaluate(() => { dz.highlight(null); return document.querySelectorAll('.is-highlight').length; }), 0, 'highlight(null) hebt Markierung auf');
}

async function tastatur(page) {
  section('Bildschirmtastatur');
  const neu = opts => page.evaluate(o => {
    const app = document.getElementById('app'); app.replaceChildren();
    if (window.kb) window.kb.destroy();
    window.ok_ = []; window.inp = [];
    window.kb = new LA.Keyboard(app, Object.assign(o, { onOk: t => ok_.push(t), onInput: t => inp.push(t) }));
  }, opts);
  await neu({ layout: 'anlaut', ersterGross: true });
  for (const k of ['s', 't', 'i', 'f', 't']) await page.locator('.kb-letter[data-k="' + k + '"]').click();
  eq(await page.locator('.kb-display').innerText(), 'Stift', 'Anzeige Stift (erster Buchstabe groß)');
  await page.locator('.kb-ok').click();
  eq(await page.evaluate(() => ok_), ['Stift'], 'onOk(Stift)');
  await page.locator('.kb-back').click();
  eq(await page.evaluate(() => kb.text), 'Stif', 'Löschtaste löscht');
  eq((await page.evaluate(() => inp)).slice(-1), ['Stif'], 'onInput');
  eq((await page.$$('input, textarea, [contenteditable]')).length, 0, 'kein Texteingabefeld im DOM');
  const disp = await page.locator('.kb-display').evaluate(e => [e.getAttribute('role'), e.getAttribute('aria-readonly'), e.getAttribute('inputmode')]);
  eq(disp, ['textbox', 'true', 'none'], 'Anzeige: role, aria-readonly, inputmode');
  ok(await page.locator('.kb-letter[data-k="a"] img').count() === 1, 'Anlaut-Taste mit Bild');
  ok(await page.locator('.kb-letter[data-k="sch"]').count() === 1, 'Taste Sch');
  await page.evaluate(() => kb.clear());
  await page.locator('.kb-shift').click(); await page.locator('.kb-letter[data-k="h"]').click(); await page.locator('.kb-letter[data-k="u"]').click();
  eq(await page.evaluate(() => kb.text), 'Hu', 'Umschalttaste gilt für einen Buchstaben');
  await neu({ layout: 'abc' });
  await page.keyboard.type('Stiff'); await page.keyboard.press('Backspace'); await page.keyboard.type('t'); await page.keyboard.press('Enter');
  eq(await page.evaluate(() => ok_), ['Stift'], 'physische Tasten');
  for (const k of ['ä', 'ö', 'ü', 'ß', 'q', 'z', 'y']) ok(await page.locator('.kb-letter[data-k="' + k + '"]').count() === 1, 'abc-Taste ' + k);
  ok(await page.locator('.kb-letter img').count() === 0, 'abc ohne Bilder');
  await neu({ layout: 'vorgabe', buchstaben: ['H', 'u', 'n', 'd'], ablenker: 2 });
  eq(await page.locator('.kb-letter').count(), 6, 'vorgabe: 4 + 2 Tasten');
  ok(await page.evaluate(() => ['h', 'u', 'n', 'd'].every(k => document.querySelector('.kb-letter[data-k="' + k + '"]'))), 'vorgabe enthält die Buchstaben des Worts');
  await neu({ layout: 'abc', gross: 'immer', maxLen: 3 });
  for (const k of ['h', 'u', 'n', 'd']) await page.locator('.kb-letter[data-k="' + k + '"]').click();
  eq(await page.evaluate(() => kb.text), 'HUN', 'gross immer und maxLen');
  const m = await page.evaluate(() => { kb.mark('again'); kb.markStellen([1]); const r = { again: document.querySelector('.kb-display').classList.contains('is-again'),
    st: [...document.querySelectorAll('.kb-ch')].map(e => e.classList.contains('is-stelle')) }; kb.lock(); document.querySelector('.kb-letter[data-k="a"]').click(); r.t = kb.text; return r; });
  eq(m, { again: true, st: [false, true, false], t: 'HUN' }, 'mark, markStellen, lock');
  // DaZ W9: Leertaste und Satzzeichen (freie Sätze)
  await neu({ layout: 'abc', leertaste: true, satzzeichen: true, ersterGross: true });
  for (const k of ['i', 'c', 'h']) await page.locator('.kb-letter[data-k="' + k + '"]').click();
  await page.locator('.kb-space').click();
  for (const k of ['b', 'i', 'n']) await page.locator('.kb-letter[data-k="' + k + '"]').click();
  await page.locator('.kb-punkt[data-k="."]').click();
  eq(await page.evaluate(() => kb.text), 'Ich bin.', 'Leertaste und Punkt');
  ok(await page.evaluate(() => ['.', '!', '?', ','].every(k => document.querySelector('.kb-punkt[data-k="' + k + '"]'))), 'Satzzeichen . ! ? ,');
  await page.keyboard.type(' Da!'); 
  eq(await page.evaluate(() => kb.text), 'Ich bin. Da!', 'physische Leertaste und Satzzeichen');
  await page.evaluate(() => { kb.clear(); kb.type('Der Ball', true); });
  eq(await page.locator('.kb-display').innerText(), 'Der Ball', 'Leerzeichen in der Anzeige');
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'aussen'; b.textContent = 'Fertig'; window.geklickt = 0; b.onclick = () => window.geklickt++; document.getElementById('app').append(b); kb.clear(); });
  await page.locator('#aussen').focus(); await page.keyboard.press(' ');
  eq(await page.evaluate(() => [kb.text, window.geklickt]), ['', 1], 'Leertaste auf einem Knopf außerhalb der Tastatur bedient den Knopf');
  await page.evaluate(() => { window.leer = 0; kb.opts.onBackLeer = () => window.leer++; kb.clear(); });
  await page.locator('.kb-back').click();
  eq(await page.evaluate(() => window.leer), 1, 'onBackLeer bei ⌫ ohne Text');
  await neu({ layout: 'abc' });
  eq(await page.locator('.kb-space, .kb-punkt').count(), 0, 'ohne Optionen keine Leertaste, keine Satzzeichen');
  await page.keyboard.type('a b.');
  eq(await page.evaluate(() => kb.text), 'ab', 'ohne Optionen tippt die physische Tastatur nur Buchstaben');
  for (const layout of ['anlaut', 'abc']) {
    await neu({ layout });
    const small = await page.evaluate(() => [...document.querySelectorAll('.kb-key')].map(e => e.getBoundingClientRect()).filter(r => r.width < 47.5 || r.height < 47.5).length);
    eq(small, 0, 'Tasten mindestens 48 px (' + layout + ')');
    ok(!(await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1)), 'Tastatur passt in die Breite (' + layout + ')');
  }
}

async function satzstreifen(page) {
  section('Satzstreifen');
  const neu = opts => page.evaluate(o => {
    if (window.kb) { window.kb.destroy(); window.kb = null; }
    const app = document.getElementById('app'); app.replaceChildren();
    const karten = [{ text: 'Ali', rolle: 'subj' }, { text: 'spielt', rolle: 'verb' }, { text: 'heute', rolle: 'zeit' }, { text: 'Fußball', rolle: 'obj' }];
    window.changes = [];
    window.ss = new LA.SentenceStrip(app, Object.assign({ karten, satzzeichen: '.', onChange: v => changes.push(v) }, o));
  }, opts || {});
  await neu({ ende: true, seed: 3 });
  eq(await page.locator('.ss-platz').count(), 4, 'vier Plätze');
  ok(await page.locator('.ss-platz').nth(1).evaluate(e => e.classList.contains('platz2')), 'Platz 2 hat Klasse platz2');
  eq(await page.locator('.ss-platz.platz2 .ss-ziffer').innerText(), '2', 'Ziffer 2');
  ok(await page.locator('.ss-platz').nth(3).evaluate(e => e.classList.contains('ende')), 'letzter Platz hat Markierung Ende');
  ok(await page.locator('.ss-karte', { hasText: 'spielt' }).evaluate(e => e.classList.contains('kt-verb')), 'Verbkarte kt-verb');
  eq(await page.locator('.ss-zeichen').innerText(), '.', 'Satzzeichen');
  eq(await page.evaluate(() => ss.getValue()), null, 'unvollständig → null');
  const plaetze = page.locator('.ss-platz');
  for (const [i, w] of ['heute', 'spielt', 'Ali', 'Fußball'].entries()) {
    await page.locator('.ss-karte', { hasText: w }).click();
    await plaetze.nth(i).click();
  }
  eq(await page.evaluate(() => ss.getValue()), [2, 1, 0, 3], 'Antippen: heute spielt Ali Fußball');
  eq(await page.evaluate(() => changes.slice(-1)[0]), [2, 1, 0, 3], 'onChange mit Reihenfolge');
  // Karte zurück in den Vorrat
  await page.locator('.ss-karte', { hasText: 'Ali' }).click(); await page.locator('.ss-pool').click();
  eq(await page.evaluate(() => ss.getValue()), null, 'Karte zurück in den Vorrat → unvollständig');
  // setValue, highlightPlatz, wackeln, lock
  const r = await page.evaluate(() => { ss.setValue([0, 1, 2, 3]); const v = ss.getValue(); ss.highlightPlatz(2); const hl = document.querySelectorAll('.ss-platz')[1].classList.contains('is-highlight');
    ss.wackeln(1); const w = [...document.querySelectorAll('.ss-karte')].find(e => e.textContent === 'spielt').classList.contains('ss-wackeln'); ss.lock();
    return { v, hl, w }; });
  eq(r, { v: [0, 1, 2, 3], hl: true, w: true }, 'setValue, highlightPlatz, wackeln');
  // Vorrat gemischt, gleicher Seed → gleiche Reihenfolge
  const a = await page.evaluate(() => [...document.querySelectorAll('.ss-pool .ss-karte')].map(e => e.textContent));
  await neu({ seed: 3 }); const b1 = await page.evaluate(() => [...document.querySelectorAll('.ss-pool .ss-karte')].map(e => e.textContent));
  await neu({ seed: 3 }); const b2 = await page.evaluate(() => [...document.querySelectorAll('.ss-pool .ss-karte')].map(e => e.textContent));
  eq(b1, b2, 'gleicher Seed, gleiche Reihenfolge im Vorrat');
  ok(a.length === 0, 'nach setValue ist der Vorrat leer');
  ok(await page.locator('.ss-platz.ende').count() === 0, 'ohne ende keine Ende-Markierung');
}

async function szene(page) {
  section('Szene');
  const neu = () => page.evaluate(() => {
    const app = document.getElementById('app'); app.replaceChildren();
    const host = LA.h('div', { style: 'width:640px' }); app.append(host);
    const W = id => LA.woerter.get(id);
    const orte = [{ id: 'tisch', x: 4, y: 52, w: 44, h: 40 }, { id: 'stuhl', x: 52, y: 58, w: 20, h: 36 }, { id: 'schulranzen', x: 52, y: 6, w: 20, h: 34 }]
      .map(o => Object.assign(o, { bild: W(o.id).bild, label: LA.woerter.label(o.id) }));
    const dinge = ['stift', 'heft', 'schere'].map(id => ({ id, bild: W(id).bild, label: LA.woerter.label(id) }));
    window.changes = [];
    window.sz = new LA.Scene(host, { orte, dinge, onChange: v => changes.push(v) });
  });
  const center = async sel => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  await neu();
  const box = await page.locator('.sz-flaeche').boundingBox();
  ok(Math.abs(box.width / box.height - 4 / 3) < 0.02, 'Szene 4:3 (' + (box.width / box.height).toFixed(3) + ')');
  eq(await page.locator('.sz-ort').count(), 3, 'drei Orte');
  eq(await page.locator('.sz-ding').count(), 3, 'drei Dinge im Vorrat');
  eq(await page.locator('.sz-ort[data-id="tisch"]').getAttribute('aria-label'), 'der Tisch', 'Ort mit Namen');
  eq(await page.evaluate(() => sz.getValue()), { stift: null, heft: null, schere: null }, 'getValue: alles im Vorrat');
  // Ziehen
  const [ax, ay] = await center('.sz-ding[data-id="stift"]'), [bx, by] = await center('.sz-ort[data-id="tisch"]');
  await page.mouse.move(ax, ay); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8);
  await page.mouse.up();
  eq(await page.evaluate(() => sz.getValue().stift), 'tisch', 'Ziehen: Stift auf den Tisch');
  ok(await page.locator('.sz-ort[data-id="tisch"] .sz-ding[data-id="stift"]').count() === 1, 'Ding liegt auf dem Ort');
  eq(await page.evaluate(() => changes.slice(-1)[0].stift), 'tisch', 'onChange');
  // Antippen
  await page.locator('.sz-ding[data-id="heft"]').click(); await page.locator('.sz-ort[data-id="schulranzen"]').click();
  eq(await page.evaluate(() => sz.getValue().heft), 'schulranzen', 'Antippen: Heft in den Schulranzen');
  // Tastatur
  await page.locator('.sz-ding[data-id="schere"]').focus(); await page.keyboard.press('Enter');
  for (let i = 0; i < 4 && !(await page.locator('.sz-ort[data-id="stuhl"].is-target').count()); i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  eq(await page.evaluate(() => sz.getValue().schere), 'stuhl', 'Tastatur: Schere auf den Stuhl');
  // setValue, faerben, highlight, lock
  const r = await page.evaluate(() => {
    sz.setValue({ stift: null, heft: 'tisch' }); const v = sz.getValue();
    sz.faerben('heft', 'blau'); const f = document.querySelector('.sz-ding[data-id="heft"]').dataset.farbe;
    sz.highlight('stuhl'); const hl = document.querySelector('.sz-ort[data-id="stuhl"]').classList.contains('is-highlight');
    sz.lock(); return { v, f, hl };
  });
  eq(r, { v: { stift: null, heft: 'tisch', schere: null }, f: 'blau', hl: true }, 'setValue, faerben, highlight');
  await page.locator('.sz-ding[data-id="stift"]').click({ force: true }); await page.locator('.sz-ort[data-id="tisch"]').click({ force: true });
  eq(await page.evaluate(() => sz.getValue().stift), null, 'gesperrt: keine Ablage');
  const klein = await page.evaluate(() => [...document.querySelectorAll('.sz-ding, .sz-ort')].map(e => e.getBoundingClientRect()).filter(b => b.width < 47.5 || b.height < 47.5).length);
  eq(klein, 0, 'Dinge und Orte mindestens 48 px');
  await page.evaluate(() => sz.destroy());
  eq(await page.locator('.sz').count(), 0, 'destroy');
}

async function leseansicht(page) {
  section('Leseansicht');
  const neu = o => page.evaluate(o => {
    LA.speech.init();
    const app = document.getElementById('app'); app.replaceChildren();
    window.hilfen = []; window.saetze = [];
    window.rd = new LA.Reader(app, Object.assign({ saetze: ['Mira sucht den Kleber.', 'Der Kleber ist nicht auf dem Tisch.', 'Ali hat den Kleber.'], neu: { sucht: 'suchen' },
      onWortHilfe: id => hilfen.push(id), onSatz: i => saetze.push(i) }, o));
  }, o || {});
  await neu();
  eq(await page.locator('.rd-satz').count(), 3, 'drei Sätze');
  const st = await page.locator('.rd-text').evaluate(e => { const c = getComputedStyle(e); return [parseFloat(c.fontSize), parseFloat(c.lineHeight) / parseFloat(c.fontSize), c.textAlign]; });
  eq([st[0], Math.round(st[1] * 10) / 10, st[2]], [24, 1.6, 'left'], 'Schrift 24 px, Zeilenabstand 1,6, linksbündig');
  // Wort-Hilfe
  eq(await page.locator('.rd-neu').count(), 1, 'ein unbekanntes Wort markiert');
  await page.locator('.rd-neu', { hasText: 'sucht' }).click();
  ok(await page.locator('.rd-hilfe').isVisible(), 'Wort-Hilfe öffnet eine kleine Karte');
  eq(await page.locator('.rd-hilfe .rd-hilfe-wort').innerText(), 'suchen', 'Karte zeigt das Wort');
  ok(await page.locator('.rd-hilfe img').count() === 1, 'Karte mit Bild');
  eq(await page.evaluate(() => hilfen), ['suchen'], 'onWortHilfe(suchen)');
  ok((await page.evaluate(() => window.spoken)).includes('suchen'), 'Wort wird vorgelesen');
  await page.locator('.rd-hilfe .rd-hilfe-zu').click();
  ok(!(await page.locator('.rd-hilfe').isVisible()), 'Karte schließt');
  // Vorlesen Satz für Satz mit Hervorhebung
  await page.evaluate(() => { window.spoken = []; window.speechAuto = false; });
  await page.locator('.rd-alle').click();
  ok(await page.locator('.rd-satz').nth(0).evaluate(e => e.classList.contains('is-lesen')), 'erster Satz hervorgehoben');
  eq(await page.evaluate(() => window.spoken), ['Mira sucht den Kleber.'], 'erster Satz vorgelesen');
  await page.evaluate(() => window.endeSprechen());
  ok(await page.locator('.rd-satz').nth(1).evaluate(e => e.classList.contains('is-lesen')), 'nach dem Ende: zweiter Satz hervorgehoben');
  ok(!(await page.locator('.rd-satz').nth(0).evaluate(e => e.classList.contains('is-lesen'))), 'erster Satz nicht mehr');
  await page.evaluate(() => { window.endeSprechen(); window.endeSprechen(); });
  eq(await page.locator('.rd-satz.is-lesen').count(), 0, 'am Ende keine Hervorhebung');
  eq(await page.evaluate(() => window.spoken.length), 3, 'alle drei Sätze vorgelesen');
  await page.locator('.rd-satz').nth(2).click();
  eq(await page.evaluate(() => [window.spoken.slice(-1)[0], saetze.slice(-1)[0]]), ['Ali hat den Kleber.', 2], 'Satz antippen liest ihn vor, onSatz(2)');
  await page.evaluate(() => rd.markStelle([1]));
  ok(await page.locator('.rd-satz').nth(1).evaluate(e => e.classList.contains('is-stelle')), 'markStelle');
  await neu({ silben: 'boegen' });
  eq(await page.locator('.rd-text').evaluate(e => parseFloat(getComputedStyle(e).fontSize)), 28, 'N1 (Silben): 28 px');
  ok(await page.locator('.rd-text .silbe').count() >= 2, 'bekannte Wörter in Silben (Kleber)');
  await page.evaluate(() => rd.destroy());
  eq(await page.locator('.rd').count(), 0, 'destroy');
}

async function gespraech(page) {
  section('Bildergespräch');
  const neu = o => page.evaluate(o => {
    LA.speech.init(); window.spoken = [];
    const app = document.getElementById('app'); app.replaceChildren();
    window.zeilen = [];
    window.dl = new LA.Dialog(app, Object.assign({ figuren: { du: { bild: 'kind', name: 'Du' }, p: { bild: 'lehrkraft', name: 'Lehrerin' } },
      zeilen: [{ wer: 'du', text: 'Darf ich bitte auf die Toilette gehen?' }, { wer: 'p', text: 'Ja, die Toilette ist im Flur.' }, { wer: 'du', text: null }],
      onZeile: i => zeilen.push(i) }, o));
  }, o || {});
  await neu();
  eq(await page.locator('.dl-zeile').count(), 3, 'drei Sprechblasen');
  eq(await page.locator('.dl-zeile').evaluateAll(z => z.map(e => e.dataset.wer)), ['du', 'p', 'du'], 'Sprecher je Zeile');
  ok(await page.locator('.dl-zeile').nth(0).evaluate(e => e.classList.contains('is-links')) && await page.locator('.dl-zeile').nth(1).evaluate(e => e.classList.contains('is-rechts')), 'du links, Gegenüber rechts');
  eq(await page.locator('.dl-zeile .dl-figur img').count(), 3, 'jede Zeile mit Figurenbild');
  eq(await page.locator('.dl-zeile').nth(0).locator('.dl-figur').getAttribute('aria-label'), 'Du', 'Figur benannt');
  ok(await page.locator('.dl-zeile').nth(2).evaluate(e => e.classList.contains('is-luecke')), 'Zeile ohne Text ist eine Lücke');
  eq((await page.locator('.dl-zeile').nth(2).locator('.dl-blase').innerText()).trim(), '…', 'Lücke zeigt …');
  await page.locator('.dl-zeile').nth(1).locator('.dl-blase').click();
  eq(await page.evaluate(() => [window.spoken.slice(-1)[0], zeilen.slice(-1)[0]]), ['Ja, die Toilette ist im Flur.', 1], 'Blase antippen liest sie vor, onZeile(1)');
  await page.evaluate(() => dl.setText(2, 'Danke!'));
  ok(!(await page.locator('.dl-zeile').nth(2).evaluate(e => e.classList.contains('is-luecke'))), 'setText füllt die Lücke');
  eq(await page.locator('.dl-zeile').nth(2).locator('.dl-blase').innerText(), 'Danke!', 'Text in der Blase');
  // Vorlesen Zeile für Zeile mit Hervorhebung
  await page.evaluate(() => { window.spoken = []; window.fertig = 0; dl.vorlesen(0, () => fertig++); });
  ok(await page.locator('.dl-zeile').nth(0).evaluate(e => e.classList.contains('is-aktiv')), 'erste Zeile hervorgehoben');
  await page.evaluate(() => window.endeSprechen());
  ok(await page.locator('.dl-zeile').nth(1).evaluate(e => e.classList.contains('is-aktiv')), 'dann die zweite');
  await page.evaluate(() => { window.endeSprechen(); window.endeSprechen(); });
  eq(await page.evaluate(() => [window.spoken.length, window.fertig]), [3, 1], 'alle drei Zeilen, dann onend');
  eq(await page.locator('.dl-zeile.is-aktiv').count(), 0, 'am Ende keine Hervorhebung');
  await page.evaluate(() => { dl.setText(2, null); window.spoken = []; dl.vorlesen(0); window.endeSprechen(); window.endeSprechen(); });
  eq(await page.evaluate(() => window.spoken), ['Darf ich bitte auf die Toilette gehen?', 'Ja, die Toilette ist im Flur.'], 'Lücke wird übersprungen');
  await page.evaluate(() => dl.stop());
  // aufbauen (Gespräch ordnen): add, truncate, aktiv
  await neu({ zeilen: [] });
  eq(await page.locator('.dl-zeile').count(), 0, 'leeres Gespräch');
  eq(await page.evaluate(() => [dl.add({ wer: 'p', text: 'Hallo!' }), dl.add({ wer: 'du', text: 'Hallo!' })]), [0, 1], 'add liefert den Index');
  ok(await page.locator('.dl-zeile').nth(0).evaluate(e => e.classList.contains('is-rechts')), 'neue Zeile auf der Seite des Sprechers');
  await page.evaluate(() => dl.aktiv(1));
  eq(await page.locator('.dl-zeile.is-aktiv').evaluate(e => e.dataset.i), '1', 'aktiv(1)');
  await page.evaluate(() => dl.truncate(1));
  eq(await page.locator('.dl-zeile').count(), 1, 'truncate(1)');
  eq(await page.evaluate(() => dl.length), 1, 'length');
  await page.evaluate(() => dl.destroy());
  eq(await page.locator('.dl').count(), 0, 'destroy');
}

main('komponenten', async (browser, name) => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const ctx = await newContext(browser, { viewport: { width: w, height: h } });
    await ctx.addInitScript(d => { window.LA_DATA = d; }, DATA);
    await ctx.addInitScript(() => {                    // nachgebildete Sprachausgabe: merkt Texte, Ende auf Abruf (window.endeSprechen)
      window.spoken = []; let offen = [];
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
      window.endeSprechen = () => { const u = offen.shift(); if (u && u.onend) u.onend(); };
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'de-DE', localService: true, name: 'Deutsch' }],
        speak: u => { window.spoken.push(u.text); offen.push(u); }, cancel() { offen = []; }, addEventListener() {} } });
    });
    const page = await newPage(ctx);
    await page.goto(URL);
    const shot = async teil => { if (args.includes('--shots')) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'komponenten_' + teil + '_' + w + 'x' + h + '_' + name + '.png') }); } };
    await wortkarte(page); await shot('wortkarte');
    await ablage(page); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(250); await shot('ablage');
    await tastatur(page);
    for (const layout of ['anlaut', 'abc']) { await page.evaluate(l => { kb.destroy(); const a = document.getElementById('app'); a.replaceChildren(); window.kb = new LA.Keyboard(a, { layout: l, ersterGross: true, onOk() {} }); }, layout); await shot('tastatur_' + layout); }
    await szene(page); await shot('szene');
    await gespraech(page); await page.evaluate(() => { const a = document.getElementById('app'); a.replaceChildren(); window.dl = new LA.Dialog(a, { figuren: { du: { bild: 'kind', name: 'Du' }, p: { bild: 'lehrkraft', name: 'Lehrerin' } }, zeilen: [{ wer: 'du', text: 'Darf ich bitte auf die Toilette gehen?' }, { wer: 'p', text: 'Ja, die Toilette ist im Flur.' }, { wer: 'du', text: null }] }); dl.aktiv(1); }); await shot('gespraech');
    await leseansicht(page); await page.evaluate(() => { const a = document.getElementById('app'); a.replaceChildren(); window.rd = new LA.Reader(a, { saetze: ['Mira sucht den Kleber.', 'Der Kleber ist nicht auf dem Tisch.'], neu: { sucht: 'suchen' }, silben: 'boegen' }); rd.markStelle([1]); }); await shot('leseansicht');
    await satzstreifen(page); await page.evaluate(() => { ss.destroy(); const a = document.getElementById('app'); a.replaceChildren(); window.ss = new LA.SentenceStrip(a, { karten: [{ text: 'Ali', rolle: 'subj' }, { text: 'spielt', rolle: 'verb' }, { text: 'heute', rolle: 'zeit' }, { text: 'Fußball', rolle: 'obj' }, { text: 'Warum', rolle: 'frage' }, { text: 'weil', rolle: 'konj' }], satzzeichen: '.', ende: true, seed: 1 }); ss.setValue([2, 1, 0]); }); await shot('satzstreifen');
    eq(page.errors, [], 'keine Fehler im Browser');
    await ctx.close();
  }
});
