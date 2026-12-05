/* DaZ: neu – Wortkarte (DAZ-LERNAPPS.md B1, D2, T4).
   const k = new LA.WordCard(host, { id, silben: 'boegen'|'farben'|'aus', rueckseite: true, zeigeWort: true, artikel: true, onTap(id) });
   artikel: false blendet den Artikel aus (Übung „Der, die oder das?“).
   Vorderseite: Bild, Artikel in Artikelfarbe mit Symbol (der ● die ▲ das ■ Mehrzahl ◆), Wort in Silben, Vorlesen und langsam vorlesen.
   Rückseite (nur Nomen mit Mehrzahl): drei Bilder, „die <Mehrzahl>“, Beispielsatz. Ohne Bild: großes Wort statt Bild. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const ART = { m: 'der', f: 'die', n: 'das', pl: 'die' };
  const SYM = { m: '●', f: '▲', n: '■', pl: '◆' };

  class WordCard {
    constructor(host, opts) {
      this.host = host;
      this.opts = Object.assign({ silben: 'boegen', rueckseite: true, zeigeWort: true, artikel: true }, opts);
      this.flipped = false;
      this.el = LA.h('div', { class: 'wordcard', role: 'group', tabindex: this.opts.onTap ? '0' : null });
      this.el.addEventListener('click', e => { if (!e.target.closest('button') && this.opts.onTap) this.opts.onTap(this.id); });
      this.el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === this.el && this.opts.onTap) { e.preventDefault(); this.opts.onTap(this.id); } });
      host.append(this.el);
      this.coverer = LA.Cover ? new LA.Cover(this.el) : null;
      this.setValue(this.opts.id);
    }
    _artikel(e, zahl) {
      const key = zahl === 'pl' || e.nurMehrzahl ? 'pl' : e.genus;
      return LA.h('span', { class: 'wc-art' },
        LA.h('span', { class: 'wc-artikel art-' + key, text: ART[key] }),
        LA.h('span', { class: 'wc-artsym art-' + key, 'aria-hidden': 'true', text: SYM[key] }));
    }
    _bild(e, n) {
      const img = e.bild ? LA.symbol(e.bild, '') : null;
      if (!img) return null;
      const box = LA.h('div', { class: n > 1 ? 'wc-drei' : 'wc-bild' });
      for (let i = 0; i < n; i++) box.append(i ? img.cloneNode() : img);
      return box;
    }
    _render() {
      const e = this.entry, id = this.id, nomen = e.wortart === 'nomen';
      const front = LA.h('div', { class: 'wc-front' });
      const bild = this._bild(e, 1);
      front.append(bild || LA.h('div', { class: 'wc-grosswort', text: e.wort }));
      const zeile = LA.h('div', { class: 'wc-wort' + (this.opts.zeigeWort ? '' : ' is-hidden') });
      if (nomen && this.opts.artikel) zeile.append(this._artikel(e));
      const wort = LA.Silben.render(e.silben, this.opts.silben);
      wort.classList.add('wc-silben');
      zeile.append(wort);
      if (bild || nomen) front.append(zeile);
      const tools = LA.h('div', { class: 'wc-tools' });
      if (LA.speech) {
        tools.append(LA.iconBtn('speaker', 'Vorlesen', () => LA.speech.speak(LA.woerter.label(id)), 'speak wc-speak'));
        tools.append(LA.iconBtn('langsam', 'Langsam vorlesen', () => LA.speech.speakSlow(e.silben), 'speak wc-slow'));
      }
      if (this.hasBack) tools.append(LA.iconBtn('again', 'Karte umdrehen', () => this.flip(), 'wc-flip'));
      front.append(tools);
      this.el.replaceChildren(front);
      if (this.hasBack && !nomen) {                    // DaZ K0: Verb – Rückseite mit der Anweisung (Imperativ)
        const back = LA.h('div', { class: 'wc-back', hidden: true });
        back.append(this._bild(e, 1) || LA.h('div', { class: 'wc-grosswort', text: e.wort }), LA.h('div', { class: 'wc-anweisung', text: this._anweisung() }));
        const bt = LA.h('div', { class: 'wc-tools' });
        if (LA.speech) bt.append(LA.iconBtn('speaker', 'Vorlesen', () => LA.speech.speak(this._anweisung()), 'speak wc-speak'));
        bt.append(LA.iconBtn('back', 'Karte zurückdrehen', () => this.flip(), 'wc-flip'));
        back.append(bt);
        this.el.append(back);
      } else if (this.hasBack) {
        const back = LA.h('div', { class: 'wc-back', hidden: true });
        back.append(this._bild(e, 3) || LA.h('div', { class: 'wc-grosswort', text: e.plural }));
        const pl = LA.h('div', { class: 'wc-plural' }, this._artikel(e, 'pl'), ' ', LA.Silben.render(e.plSilben || [e.plural], this.opts.silben));
        back.append(pl, LA.h('div', { class: 'wc-satz', text: 'Hier sind drei ' + e.plural + '.' }));
        const bt = LA.h('div', { class: 'wc-tools' });
        if (LA.speech) bt.append(LA.iconBtn('speaker', 'Vorlesen', () => LA.speech.speak(LA.woerter.label(id, 'pl')), 'speak wc-speak'));
        bt.append(LA.iconBtn('back', 'Karte zurückdrehen', () => this.flip(), 'wc-flip'));
        back.append(bt);
        this.el.append(back);
      }
      if (this.coverer) this.el.append(this.coverer.el);
      this.el.classList.toggle('no-bild', !bild);
      this.el.setAttribute('aria-label', this.opts.artikel ? LA.woerter.label(id) : e.wort);
    }
    flip() {
      if (!this.hasBack) return this.flipped;
      this.flipped = !this.flipped;
      this.el.querySelector('.wc-front').hidden = this.flipped;
      this.el.querySelector('.wc-back').hidden = !this.flipped;
      this.el.classList.toggle('is-flipped', this.flipped);
      const verb = this.entry.wortart === 'verb';
      this.el.setAttribute('aria-label', verb ? (this.flipped ? 'Anweisung: ' + this._anweisung() : this.entry.wort) : LA.woerter.label(this.id, this.flipped ? 'pl' : undefined));
      return this.flipped;
    }
    /** Anweisung zum Verb: „Kreuze an.“ (DaZ K0) */
    _anweisung() { const a = String(this.entry.imperativ || ''); return a.charAt(0).toUpperCase() + a.slice(1) + '.'; }
    setValue(id) {
      const e = LA.woerter.get(id);
      if (!e) throw new Error('Wort fehlt: ' + id);
      this.id = id; this.entry = e; this.flipped = false;
      this.hasBack = !!(this.opts.rueckseite && (e.wortart === 'nomen' ? e.plural && !e.nurEinzahl && !e.nurMehrzahl : e.wortart === 'verb' && e.imperativ));     // DaZ: Verb mit Anweisung
      this.el.classList.remove('is-flipped');
      this._render();
    }
    getValue() { return this.id; }
    cover(on, opts) { return this.coverer ? this.coverer.set(on, opts) : 0; }
    highlight(teil) {
      this.el.querySelectorAll('.is-hl').forEach(x => x.classList.remove('is-hl'));
      const sel = teil === 'artikel' ? '.wc-artikel' : teil === 'wort' ? '.wc-silben' : null;
      if (sel) this.el.querySelectorAll(sel).forEach(x => x.classList.add('is-hl'));
    }
    destroy() { this.el.remove(); }
  }
  LA.WordCard = WordCard;
})(typeof globalThis !== 'undefined' ? globalThis : this);
