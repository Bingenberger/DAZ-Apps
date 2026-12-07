/* DaZ: neu – Bildschirmtastatur (DAZ-LERNAPPS.md D3 Schreiben, T4).
   const kb = new LA.Keyboard(host, { layout: 'anlaut'|'abc'|'vorgabe', buchstaben, ablenker, gross: 'auto'|'immer', ersterGross, maxLen: 20, leertaste, satzzeichen, onInput(text), onOk(text) });
   DaZ W9: leertaste (Taste ␣) und satzzeichen (. ! ? ,) für freie Sätze; ohne diese Optionen tippt auch die physische Tastatur nur Buchstaben; onBackLeer() bei ⌫ ohne Text.
   anlaut: Buchstaben mit kleinem Bild aus LA_DATA.anlaute (dazu Sch, Ch, Ei, Au, Eu); abc: QWERTZ und Zeile ä ö ü ß; vorgabe: nur die Buchstaben
   des Zielworts und `ablenker` weitere, gemischt. ⇧ schaltet für einen Buchstaben auf groß; ersterGross belegt den ersten Buchstaben groß vor.
   Kein input/textarea: auf dem Tablet öffnet sich keine Systemtastatur, nichts wird automatisch korrigiert. Physische Tastatur tippt mit. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const ANLAUT = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    'ä', 'ö', 'ü', 'ß', 'sch', 'ch', 'ei', 'au', 'eu'];
  const ABC = ['qwertzuiop', 'asdfghjkl', 'yxcvbnm', 'äöüß'];
  const ALLE = 'abcdefghijklmnopqrstuvwxyzäöüß';
  const BUCHSTABE = /^[a-zäöüß]$/i;
  const SATZZEICHEN = ['.', '!', '?', ','];      // DaZ W9

  class Keyboard {
    constructor(host, opts) {
      this.host = host;
      this.opts = Object.assign({ layout: 'anlaut', gross: 'auto', maxLen: 20, ablenker: 0 }, opts);
      this.text = '';
      this.shift = false;
      this.locked = false;
      this.stellen = [];
      this.el = LA.h('div', { class: 'kb kb-' + this.opts.layout });
      this.display = LA.h('div', { class: 'kb-display', role: 'textbox', 'aria-readonly': 'true', inputmode: 'none', 'aria-label': 'Dein Wort', 'aria-live': 'polite' });
      this.keys = LA.h('div', { class: 'kb-keys' });
      this.el.append(this.display, this.keys);
      host.append(this.el);
      this._build();
      this._onKey = e => this._physical(e);
      g.document.addEventListener('keydown', this._onKey);
      this._render();
    }
    _letters() {
      const o = this.opts;
      if (o.layout === 'abc') return ABC.map(r => [...r]);
      if (o.layout === 'vorgabe') {
        const rnd = o.rng ? (o.rng.next || o.rng) : Math.random;      // LA.rng-Generator oder Funktion
        const eigen = [...new Set((o.buchstaben || []).map(b => b.toLowerCase()))];
        const rest = [...ALLE].filter(b => !eigen.includes(b));
        const extra = [];
        for (let i = 0; i < o.ablenker && rest.length; i++) extra.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
        const alle = eigen.concat(extra);
        for (let i = alle.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [alle[i], alle[j]] = [alle[j], alle[i]]; }
        return [alle];
      }
      const rows = [];
      for (let i = 0; i < ANLAUT.length; i += 9) rows.push(ANLAUT.slice(i, i + 9));
      return rows;
    }
    _build() {
      const tab = (LA.data && LA.data.anlaute) || {};
      const rows = this._letters();
      rows.forEach(r => {
        const row = LA.h('div', { class: 'kb-row' });
        for (const k of r) {
          const b = LA.h('button', { type: 'button', class: 'kb-key kb-letter', data: { k }, onclick: () => this.type(k) },
            LA.h('span', { class: 'kb-cap' }));
          if (this.opts.layout === 'anlaut') {
            const e = tab[k.length > 1 ? k[0].toUpperCase() + k.slice(1) : k.toUpperCase()];
            const img = e && e.bild ? LA.symbol(e.bild, '') : null;
            if (img) { b.append(img); b.setAttribute('aria-label', k + ' wie ' + e.wort); }
          }
          row.append(b);
        }
        this.keys.append(row);
      });
      const ctl = LA.h('div', { class: 'kb-row kb-ctl' });
      this.shiftBtn = LA.h('button', { type: 'button', class: 'kb-key kb-shift', 'aria-label': 'Großbuchstabe', 'aria-pressed': 'false', text: '⇧', onclick: () => { if (!this.locked) { this.shift = !this.shift; this._render(); } } });
      ctl.append(this.shiftBtn,
        LA.h('button', { type: 'button', class: 'kb-key kb-back', 'aria-label': 'Löschen', text: '⌫', onclick: () => this.back() }),
        LA.h('button', { type: 'button', class: 'kb-key kb-ok', 'aria-label': 'Fertig', text: '✓', onclick: () => this.ok() }));
      if (this.opts.gross === 'immer') this.shiftBtn.hidden = true;
      // DaZ W9: Leertaste und Satzzeichen
      if (this.opts.satzzeichen || this.opts.leertaste) {
        const zr = LA.h('div', { class: 'kb-row kb-zeichen' });
        if (this.opts.leertaste) zr.append(LA.h('button', { type: 'button', class: 'kb-key kb-space', 'aria-label': 'Leerzeichen', text: '␣', onclick: () => this.type(' ', true) }));
        if (this.opts.satzzeichen) for (const z of SATZZEICHEN) zr.append(LA.h('button', { type: 'button', class: 'kb-key kb-punkt', data: { k: z }, 'aria-label': z, text: z, onclick: () => this.type(z, true) }));
        this.keys.append(zr);
      }
      this.keys.append(ctl);
    }
    _upper() { return this.opts.gross === 'immer' || this.shift || (this.opts.ersterGross && this.text === ''); }
    _render() {
      const up = this._upper();
      this.display.replaceChildren(LA.h('span', { class: 'kb-text' }, [...this.text].map((c, i) => LA.h('span', { class: 'kb-ch' + (this.stellen.includes(i) ? ' is-stelle' : '') + (c === ' ' ? ' is-leer' : ''), text: c }))),      // DaZ W9: Leerzeichen sichtbar
        LA.h('span', { class: 'kb-caret', 'aria-hidden': 'true' }));
      for (const b of this.keys.querySelectorAll('.kb-letter')) {
        const k = b.dataset.k;
        b.querySelector('.kb-cap').textContent = up ? (k === 'ß' ? 'ß' : k[0].toUpperCase() + (this.opts.gross === 'immer' ? k.slice(1).toUpperCase() : k.slice(1))) : k;
      }
      this.shiftBtn.classList.toggle('is-on', up);
      this.shiftBtn.setAttribute('aria-pressed', String(up));
    }
    _changed() {
      this.stellen = [];
      this.mark('');
      this._render();
      if (this.opts.onInput) this.opts.onInput(this.text);
    }
    /** Buchstabe oder Buchstabengruppe tippen (Groß/klein nach ⇧, ersterGross, gross: 'immer'). */
    type(k, exact) {
      if (this.locked) return;
      let s = k;
      if (!exact) {
        const up = this._upper();
        s = this.opts.gross === 'immer' ? k.toUpperCase().replace('SS', 'ß') : up && k !== 'ß' ? k[0].toUpperCase() + k.slice(1) : k;
      }
      if ((this.text + s).length > this.opts.maxLen) return;
      this.text += s;
      this.shift = false;
      this._changed();
    }
    back() {
      if (this.locked) return;
      if (!this.text) { if (this.opts.onBackLeer) this.opts.onBackLeer(); return; }      // DaZ W9: ⌫ ohne Text (z. B. zur vorigen Silbe)
      this.text = this.text.slice(0, -1);
      this._changed();
    }
    ok() { if (!this.locked && this.opts.onOk) this.opts.onOk(this.text); }
    clear() { this.text = ''; this.shift = false; this._changed(); }
    mark(state) {
      this.display.classList.toggle('is-ok', state === 'ok');
      this.display.classList.toggle('is-again', state === 'again');
    }
    /** Stellen orange unterstreichen (Hilfe 1 beim Schreiben). */
    markStellen(indices) { this.stellen = (indices || []).slice(); this._render(); }
    lock() { this.locked = true; this.el.classList.add('is-locked'); this.keys.querySelectorAll('button').forEach(b => { b.disabled = true; }); }
    destroy() { g.document.removeEventListener('keydown', this._onKey); this.el.remove(); }
    _physical(e) {
      if (this.locked || !this.el.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select, .dialog')) return;
      if (BUCHSTABE.test(e.key)) { e.preventDefault(); this.type(this.opts.gross === 'immer' ? e.key.toUpperCase() : e.key, true); }
      else if (e.key === ' ' && this.opts.leertaste && !(e.target && e.target.closest && e.target.closest('button') && !this.el.contains(e.target))) { e.preventDefault(); this.type(' ', true); }      // DaZ W9: Leertaste auf einem Knopf außerhalb der Tastatur bedient den Knopf
      else if (SATZZEICHEN.includes(e.key) && this.opts.satzzeichen) { e.preventDefault(); this.type(e.key, true); }
      else if (e.key === 'Backspace') { e.preventDefault(); this.back(); }
      else if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); this.ok(); }
    }
  }
  LA.Keyboard = Keyboard;
})(typeof globalThis !== 'undefined' ? globalThis : this);
