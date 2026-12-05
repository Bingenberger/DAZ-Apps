/* DaZ: neu – Szene mit Andockplätzen (DAZ-LERNAPPS.md B1 „Lies und mach“, T4): Dinge auf Orte legen, z. B. „Leg den Stift auf den Tisch.“
   const sz = new LA.Scene(host, { orte: [{id, bild, x, y, w, h, label}], dinge: [{id, bild, label}], onChange(value) });
   Fläche im Seitenverhältnis 4:3, Orte in Prozent der Fläche. Bedienung über LA.DropZones: Ziehen, Antippen → Ort antippen, Tastatur.
   getValue() → {ding: ort|null}; setValue(map); faerben(id, farbe) („Mal das Heft blau.“); highlight(id); lock(); destroy(). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  class Scene {
    constructor(host, opts) {
      this.opts = Object.assign({ orte: [], dinge: [] }, opts);
      this.el = LA.h('div', { class: 'sz' });
      this.flaeche = LA.h('div', { class: 'sz-flaeche', role: 'group', 'aria-label': 'Bild' });
      this.vorrat = LA.h('div', { class: 'sz-vorrat', 'aria-label': 'Dinge' });
      this.orte = this.opts.orte.map(o => {
        const el = LA.h('div', { class: 'sz-ort', 'data-id': o.id, 'aria-label': o.label || o.id,
          style: 'left:' + o.x + '%;top:' + o.y + '%;width:' + o.w + '%;height:' + o.h + '%' },
          o.bild ? LA.h('span', { class: 'sz-ort-bild', 'aria-hidden': 'true' }, LA.symbol(o.bild, '')) : null);
        this.flaeche.append(el);
        return { id: o.id, el };
      });
      this.dinge = this.opts.dinge.map(d => {
        const el = LA.h('div', { class: 'sz-ding', 'data-id': d.id, 'aria-label': d.label || d.id, title: d.label || '' }, d.bild ? LA.symbol(d.bild, '') : LA.h('span', { text: d.label || d.id }));
        this.vorrat.append(el);
        return { id: d.id, el };
      });
      this.el.append(this.flaeche, this.vorrat);
      host.append(this.el);
      this.dz = new LA.DropZones(this.el, {
        items: this.dinge,
        zones: [{ id: '_vorrat', el: this.vorrat }].concat(this.orte),
        onChange: () => { if (this.opts.onChange) this.opts.onChange(this.getValue()); }
      });
    }
    getValue() {
      const st = this.dz.getValue(), out = {};
      for (const d of this.dinge) out[d.id] = st[d.id] && st[d.id] !== '_vorrat' ? st[d.id] : null;
      return out;
    }
    setValue(map) {
      const st = {};
      for (const [id, ort] of Object.entries(map || {})) if (ort) st[id] = ort;
      this.dz.setValue(st);
    }
    faerben(id, farbe) {
      const d = this.dinge.find(x => x.id === id);
      if (!d) return;
      if (farbe) d.el.dataset.farbe = farbe; else delete d.el.dataset.farbe;
    }
    highlight(id) {
      for (const x of this.orte.concat(this.dinge)) x.el.classList.toggle('is-highlight', x.id === id);
    }
    lock() { this.dz.lock(); this.el.classList.add('is-locked'); }
    destroy() { this.dz.destroy(); this.el.remove(); }
  }
  LA.Scene = Scene;
})(typeof globalThis !== 'undefined' ? globalThis : this);
