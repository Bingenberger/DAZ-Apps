/* DaZ: neu – Satzstreifen (DAZ-LERNAPPS.md D2 Satzbau nach Grießhaber, T4): Wortkarten in Plätze legen, Platz 2 für das Verb markiert.
   const ss = new LA.SentenceStrip(host, { karten: [{text, rolle}], satzzeichen: '.', platz2: true, ende: false, seed, onChange(order) });
   getValue() → Kartenindizes in gelegter Reihenfolge, nur bei vollständiger Reihe, sonst null. setValue(order) legt Karten (auch teilweise).
   Bedienung über LA.DropZones: Ziehen, Antippen → Platz antippen, Tastatur. Antippen des Vorrats legt eine ausgewählte Karte zurück. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  class SentenceStrip {
    constructor(host, opts) {
      this.opts = Object.assign({ platz2: true, ende: false, satzzeichen: '' }, opts);
      const karten = this.opts.karten || [];
      this.n = karten.length;
      this.el = LA.h('div', { class: 'ss' });
      this.pool = LA.h('div', { class: 'ss-pool', 'aria-label': 'Wortkarten' });
      this.strip = LA.h('div', { class: 'ss-strip', 'aria-label': 'Satz' });
      this.el.append(this.pool, LA.h('div', { class: 'ss-reihe' }, this.strip, this.opts.satzzeichen ? LA.h('span', { class: 'ss-zeichen', text: this.opts.satzzeichen }) : null));
      host.append(this.el);
      this.karten = karten.map((k, i) => LA.h('div', { class: 'ss-karte kt-' + (k.rolle || 'wort'), data: { i: String(i) }, text: k.text }));
      const rnd = LA.rng && LA.rng.mulberry32 ? LA.rng.mulberry32(this.opts.seed != null ? this.opts.seed : Date.now() % 100000).next : Math.random;
      const mix = this.karten.slice();
      for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
      if (mix.length > 1 && mix.every((el, i) => el === this.karten[i])) mix.push(mix.shift());     // nie schon richtig geordnet
      mix.forEach(el => this.pool.append(el));
      this.plaetze = karten.map((k, i) => {
        const cls = ['ss-platz'];
        if (this.opts.platz2 && i === 1) cls.push('platz2');
        if (this.opts.ende && i === this.n - 1 && this.n > 1) cls.push('ende');
        const el = LA.h('div', { class: cls.join(' '), 'aria-label': 'Platz ' + (i + 1) });
        if (cls.includes('platz2')) el.append(LA.h('span', { class: 'ss-ziffer', 'aria-hidden': 'true', text: '2' }));
        if (cls.includes('ende')) el.append(LA.h('span', { class: 'ss-ende', 'aria-hidden': 'true', text: 'Ende' }));
        this.strip.append(el);
        return el;
      });
      this.dz = new LA.DropZones(this.el, {
        items: this.karten.map((el, i) => ({ id: String(i), el })),
        zones: [{ id: 'pool', el: this.pool }].concat(this.plaetze.map((el, i) => ({ id: 'p' + i, el, max: 1 }))),
        onChange: () => { if (this.opts.onChange) this.opts.onChange(this.getValue()); }
      });
    }
    _order() {
      const st = this.dz.getValue(), order = new Array(this.n).fill(null);
      for (const [i, z] of Object.entries(st)) if (z && z[0] === 'p') order[Number(z.slice(1))] = Number(i);
      return order;
    }
    getValue() { const o = this._order(); return o.every(x => x != null) ? o : null; }
    /** order[platz] = Kartenindex; fehlende Einträge bleiben leer. */
    setValue(order) {
      const st = {};
      (order || []).forEach((k, p) => { if (k != null) st[String(k)] = 'p' + p; });
      this.dz.setValue(st);
    }
    highlightPlatz(p) {
      const idx = p === 'ende' ? this.n - 1 : Number(p) - 1;
      this.plaetze.forEach((el, i) => el.classList.toggle('is-highlight', i === idx));
    }
    wackeln(i) {
      const el = this.karten[i];
      if (!el) return;
      el.classList.remove('ss-wackeln'); void el.offsetWidth; el.classList.add('ss-wackeln');
      setTimeout(() => el.classList.remove('ss-wackeln'), 700);
    }
    lock() { this.dz.lock(); this.el.classList.add('is-locked'); }
    destroy() { this.dz.destroy(); this.el.remove(); }
  }
  LA.SentenceStrip = SentenceStrip;
})(typeof globalThis !== 'undefined' ? globalThis : this);
