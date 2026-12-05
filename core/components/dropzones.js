/* DaZ: neu – Ziehen und Ablegen mit Antippen- und Tastatur-Alternative (DAZ-LERNAPPS.md T4, Grundsatz „Ziehen ist nie die einzige Bedienung“).
   const dz = new LA.DropZones(host, { items: [{id, el}], zones: [{id, el, max}], onDrop(itemId, zoneId), onChange(state) });
   Ziehen: Zeiger (Maus, Finger, Stift; mehrere Finger gleichzeitig). Antippen: Item antippen (Rahmen), dann Zone antippen.
   Tastatur: Tab auf Item, Enter/Leertaste wählt, Pfeiltasten wechseln die Zone, Enter legt ab, Escape bricht ab.
   Zone voll (max erreicht) → Ablage abgelehnt, Item springt zurück. Abgelegte Items liegen im Element der Zone. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const SCHWELLE = 6;                                    // px Bewegung, ab der aus einem Antippen ein Ziehen wird

  class DropZones {
    constructor(host, opts) {
      this.host = host;
      this.opts = opts || {};
      this.items = new Map();
      this.zones = new Map();
      this.state = {};
      this.locked = false;
      this.sel = null;                                   // ausgewähltes Item (Antippen/Tastatur)
      this.target = null;                                // per Pfeiltaste markierte Zone
      this.drags = new Map();                            // pointerId → Ziehvorgang
      this._off = [];
      for (const it of opts.items || []) this._addItem(it);
      for (const z of opts.zones || []) this._addZone(z);
    }
    _on(el, type, fn, o) { el.addEventListener(type, fn, o); this._off.push(() => el.removeEventListener(type, fn, o)); }
    _addItem(it) {
      const el = it.el;
      const rec = { id: it.id, el, home: el.parentNode, next: el.nextSibling };
      this.items.set(it.id, rec);
      this.state[it.id] = null;
      el.classList.add('dz-item');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-pressed', 'false');
      this._on(el, 'pointerdown', e => this._down(e, rec));
      this._on(el, 'pointermove', e => this._move(e));
      this._on(el, 'pointerup', e => this._up(e));
      this._on(el, 'pointercancel', e => this._cancel(e));
      this._on(el, 'click', e => { if (rec.suppressClick) { rec.suppressClick = false; return; } e.stopPropagation(); this._tapItem(rec); });
      this._on(el, 'keydown', e => this._key(e, rec));
    }
    _addZone(z) {
      const rec = { id: z.id, el: z.el, max: z.max };
      this.zones.set(z.id, rec);
      z.el.classList.add('dz-zone');
      this._on(z.el, 'click', () => { if (this.sel && !this.locked) this._drop(this.sel, rec.id); });
    }
    _count(zoneId) { return Object.values(this.state).filter(z => z === zoneId).length; }
    _free(zoneId, itemId) { const z = this.zones.get(zoneId); return !z.max || this.state[itemId] === zoneId || this._count(zoneId) < z.max; }

    /* ---------- Zustand ---------- */
    _place(rec, zoneId) {
      this.state[rec.id] = zoneId;
      rec.el.style.transform = '';
      if (zoneId == null) { if (rec.next && rec.next.parentNode === rec.home) rec.home.insertBefore(rec.el, rec.next); else rec.home.append(rec.el); }
      else this.zones.get(zoneId).el.append(rec.el);
      rec.el.classList.toggle('is-placed', zoneId != null);
    }
    _drop(rec, zoneId) {
      this._select(null);
      if (!this.zones.has(zoneId) || !this._free(zoneId, rec.id)) {
        this._place(rec, this.state[rec.id]);
        rec.el.classList.add('dz-bounce');
        setTimeout(() => rec.el.classList.remove('dz-bounce'), 400);
        return false;
      }
      this._place(rec, zoneId);
      if (this.opts.onDrop) this.opts.onDrop(rec.id, zoneId);
      if (this.opts.onChange) this.opts.onChange(this.getValue());
      return true;
    }
    getValue() { return Object.assign({}, this.state); }
    setValue(state) {
      this._select(null);
      for (const rec of this.items.values()) this._place(rec, null);
      for (const [id, z] of Object.entries(state || {})) { const rec = this.items.get(id); if (rec && z != null && this.zones.has(z) && this._free(z, id)) this._place(rec, z); }
    }
    lock() {
      this.locked = true;
      this._select(null);
      for (const d of this.drags.values()) this._place(d.rec, this.state[d.rec.id]);
      this.drags.clear();
      for (const rec of this.items.values()) { rec.el.classList.add('is-locked'); rec.el.tabIndex = -1; }
    }
    highlight(zoneId) { for (const z of this.zones.values()) z.el.classList.toggle('is-highlight', z.id === zoneId); }
    animateTo(itemId, zoneId) {
      const rec = this.items.get(itemId), zone = this.zones.get(zoneId);
      if (!rec || !zone) return Promise.resolve(false);
      const a = rec.el.getBoundingClientRect();
      if (!this._drop(rec, zoneId)) return Promise.resolve(false);
      const b = rec.el.getBoundingClientRect();
      if (!rec.el.animate || g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve(true);
      const anim = rec.el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 450, easing: 'ease-in-out' });
      return anim.finished.then(() => true, () => true);
    }
    destroy() {
      this._off.forEach(f => f()); this._off = [];
      for (const rec of this.items.values()) rec.el.classList.remove('dz-item', 'is-selected', 'is-placed', 'is-locked', 'is-dragging');
    }

    /* ---------- Antippen und Tastatur ---------- */
    _select(rec) {
      if (this.sel) { this.sel.el.classList.remove('is-selected'); this.sel.el.setAttribute('aria-pressed', 'false'); }
      this.sel = rec;
      if (rec) { rec.el.classList.add('is-selected'); rec.el.setAttribute('aria-pressed', 'true'); }
      this._target(null);
    }
    _target(zone) {
      if (this.target) this.target.el.classList.remove('is-target');
      this.target = zone;
      if (zone) zone.el.classList.add('is-target');
    }
    _tapItem(rec) {
      if (this.locked) return;
      if (this.sel === rec) { this._select(null); return; }
      this._select(rec);
    }
    _key(e, rec) {
      if (this.locked) return;
      const zs = [...this.zones.values()];
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (this.sel === rec && this.target) { this._drop(rec, this.target.id); rec.el.focus(); }
        else if (this.sel === rec) this._select(null);
        else this._select(rec);
      } else if (this.sel === rec && /^Arrow/.test(e.key)) {
        e.preventDefault();
        const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
        const i = this.target ? zs.indexOf(this.target) : -1;
        this._target(zs[(i + step + zs.length + (i < 0 && step < 0 ? 1 : 0)) % zs.length]);
      } else if (e.key === 'Escape') { e.preventDefault(); this._select(null); }
    }

    /* ---------- Ziehen mit Zeiger ---------- */
    _down(e, rec) {
      if (this.locked || (e.button != null && e.button > 0)) return;
      try { rec.el.setPointerCapture(e.pointerId); } catch (err) { /* synthetische Ereignisse */ }
      this.drags.set(e.pointerId, { rec, x0: e.clientX, y0: e.clientY, moving: false });
      if (e.pointerType !== 'mouse') e.preventDefault();
    }
    _move(e) {
      const d = this.drags.get(e.pointerId);
      if (!d) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moving && Math.hypot(dx, dy) < SCHWELLE) return;
      if (!d.moving) { d.moving = true; d.rec.el.classList.add('is-dragging'); this._select(null); }
      e.preventDefault();
      d.rec.el.style.transform = `translate(${dx}px, ${dy}px)`;
      const z = this._zoneAt(e.clientX, e.clientY);
      for (const zz of this.zones.values()) zz.el.classList.toggle('is-over', zz === z);
    }
    _up(e) {
      const d = this.drags.get(e.pointerId);
      if (!d) return;
      this.drags.delete(e.pointerId);
      d.rec.el.classList.remove('is-dragging');
      for (const zz of this.zones.values()) zz.el.classList.remove('is-over');
      if (!d.moving) return;                             // Antippen: das folgende click-Ereignis wählt aus
      d.rec.suppressClick = true;
      setTimeout(() => { d.rec.suppressClick = false; }, 0);
      const z = this._zoneAt(e.clientX, e.clientY);
      if (z) this._drop(d.rec, z.id); else this._place(d.rec, this.state[d.rec.id]);
    }
    _cancel(e) {
      const d = this.drags.get(e.pointerId);
      if (!d) return;
      this.drags.delete(e.pointerId);
      d.rec.el.classList.remove('is-dragging');
      this._place(d.rec, this.state[d.rec.id]);
    }
    _zoneAt(x, y) {
      for (const z of this.zones.values()) { const r = z.el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return z; }
      return null;
    }
  }
  LA.DropZones = DropZones;
})(typeof globalThis !== 'undefined' ? globalThis : this);
