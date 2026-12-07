/* DaZ: neu – Bildergespräch (DAZ-LERNAPPS.md B3 W10, D3.11, T4): zwei Figuren (BildWort) mit Sprechblasen, „du“ links, Gegenüber rechts.
   const dl = new LA.Dialog(host, { figuren: { du: { bild, name }, p: { bild, name } }, zeilen: [{ wer, text }], onZeile(i) });
   text null = Lücke („…“). Blase antippen liest die Zeile vor (onZeile(i)). add({wer, text}) → Index · setText(i, text) · truncate(n)
   · aktiv(i) (Hervorhebung, null = keine) · markiere(i, cls) · vorlesen(von, onend): Zeile für Zeile mit Hervorhebung, Lücken übersprungen
   · stop() · length · destroy(). Die erste Figur (links) ist die erste in `figuren`. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  class Dialog {
    constructor(host, opts) {
      this.opts = Object.assign({ figuren: {}, zeilen: [] }, opts);
      this.links = Object.keys(this.opts.figuren)[0];
      this.el = LA.h('div', { class: 'dl', role: 'list', 'aria-label': 'Gespräch' });
      this.zeilen = [];
      this.lauf = 0;
      host.append(this.el);
      for (const z of this.opts.zeilen) this.add(z);
    }
    get length() { return this.zeilen.length; }
    add(z) {
      const i = this.zeilen.length, fig = this.opts.figuren[z.wer] || {}, seite = z.wer === this.links ? 'is-links' : 'is-rechts';
      const figur = LA.h('span', { class: 'dl-figur', role: 'img', 'aria-label': fig.name || z.wer });
      const img = fig.bild && LA.symbol ? LA.symbol(fig.bild, '') : null;
      if (img) { img.setAttribute('aria-hidden', 'true'); figur.append(img); }
      const blase = LA.h('button', { type: 'button', class: 'dl-blase', onclick: () => this.sprich(i) });
      const row = LA.h('div', { class: 'dl-zeile ' + seite, role: 'listitem', data: { i: String(i), wer: z.wer } }, figur, blase);
      this.el.append(row);
      this.zeilen.push({ wer: z.wer, text: null, row, blase });
      this.setText(i, z.text);
      return i;
    }
    setText(i, text) {
      const z = this.zeilen[i];
      if (!z) return;
      z.text = text == null || text === '' ? null : String(text);
      z.row.classList.toggle('is-luecke', !z.text);
      z.blase.textContent = z.text || '…';
      z.blase.setAttribute('aria-label', (this.opts.figuren[z.wer] || {}).name + ': ' + (z.text || 'Lücke'));
    }
    truncate(n) { while (this.zeilen.length > n) this.zeilen.pop().row.remove(); }
    aktiv(i) { this.zeilen.forEach((z, k) => z.row.classList.toggle('is-aktiv', k === i)); }
    markiere(i, cls) { const z = this.zeilen[i]; if (z) z.row.classList.add(cls); }
    sprich(i) {
      const z = this.zeilen[i];
      if (!z) return;
      this.lauf++; this.aktiv(null);      // DaZ W10: laufendes Vorlesen endet (onend nach cancel() liest nicht weiter)
      if (z.text && LA.speech) LA.speech.speak(z.text);
      if (this.opts.onZeile) this.opts.onZeile(i);
    }
    vorlesen(von, onend) {
      const lauf = ++this.lauf;
      const weiter = i => {
        if (lauf !== this.lauf) return;
        while (i < this.zeilen.length && !this.zeilen[i].text) i++;
        if (i >= this.zeilen.length) { this.aktiv(null); if (onend) onend(); return; }
        this.aktiv(i);
        const ok = LA.speech && LA.speech.speak(this.zeilen[i].text, { onend: () => weiter(i + 1) });
        if (!ok) { this.aktiv(null); if (onend) onend(); }      // ohne Stimme: nichts vorzulesen
      };
      weiter(von || 0);
    }
    stop() { this.lauf++; this.aktiv(null); if (LA.speech && LA.speech.stop) LA.speech.stop(); }
    destroy() { this.lauf++; this.el.remove(); }
  }
  LA.Dialog = Dialog;
})(typeof globalThis !== 'undefined' ? globalThis : this);
