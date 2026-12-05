/* DaZ: neu – Leseansicht (DAZ-LERNAPPS.md B1 „Kleiner Text“, B2, T4): Text satzweise, Vorlesen ganz oder Satz für Satz mit Hervorhebung,
   unbekannte Wörter antippbar (kleine Wortkarte mit Bild und Artikel).
   const rd = new LA.Reader(host, { saetze: ['…'], neu: { 'Wort im Text': 'wort-id' }, silben: 'boegen'|'farben'|'aus'|null, onWortHilfe(id), onSatz(i) });
   silben gesetzt (N1): Schrift 28 px, bekannte Wörter der Wortliste in Silben. Sonst 24 px. Zeilenabstand 1,6, linksbündig.
   markStelle([i]) hebt die Antwortstelle hervor; vorlesen() liest den ganzen Text Satz für Satz; destroy(). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  let SILBEN = null;                                        // Wortform → Silben (Einzahl und Mehrzahl der Nomen, Grundform)
  function silbenVon(wort) {
    if (!SILBEN) {
      SILBEN = {};
      for (const id of LA.woerter.ids()) {
        const e = LA.woerter.get(id);
        if (e.silben) SILBEN[e.wort] = e.silben;
        if (e.plural && e.plSilben) SILBEN[e.plural] = e.plSilben;
      }
    }
    return SILBEN[wort] || null;
  }
  class Reader {
    constructor(host, opts) {
      this.opts = Object.assign({ saetze: [], neu: {} }, opts);
      const n1 = !!this.opts.silben && this.opts.silben !== 'aus';
      this.el = LA.h('div', { class: 'rd' + (n1 ? ' is-n1' : '') });
      const leiste = LA.h('div', { class: 'rd-leiste' });
      if (LA.speech) leiste.append(LA.iconBtn('speaker', 'Text vorlesen', () => this.vorlesen(), 'speak rd-alle'));
      this.text = LA.h('div', { class: 'rd-text' });
      this.saetze = this.opts.saetze.map((s, i) => {
        const el = LA.h('span', { class: 'rd-satz', role: 'button', tabindex: '0', 'aria-label': 'Satz ' + (i + 1) + ' vorlesen' });
        for (const teil of s.split(/([A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*)/)) {
          if (!teil) continue;
          const id = this.opts.neu[teil];
          if (id && LA.woerter.get(id)) {
            el.append(LA.h('button', { type: 'button', class: 'rd-neu', 'data-id': id, text: teil, 'aria-label': teil + ': Wort-Hilfe',
              onclick: ev => { ev.stopPropagation(); this.hilfe(id, ev.currentTarget); } }));
          } else if (n1 && /^[A-Za-zÄÖÜäöüß]/.test(teil) && silbenVon(teil) && silbenVon(teil).length > 1) {
            el.append(LA.Silben.render(silbenVon(teil), this.opts.silben));
          } else el.append(document.createTextNode(teil));
        }
        el.addEventListener('click', () => this.satz(i));
        el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.satz(i); } });
        this.text.append(el, document.createTextNode(' '));
        return el;
      });
      this.karte = LA.h('div', { class: 'rd-hilfe', hidden: true, role: 'dialog', 'aria-label': 'Wort-Hilfe' });
      this._zu = () => { this.karte.hidden = true; };          // Drehen / Fenstergröße: Anker verschiebt sich → Karte schließen
      g.addEventListener && g.addEventListener('resize', this._zu);
      this.el.append(leiste, this.text, this.karte);
      host.append(this.el);
      this.lauf = 0;
    }
    _hl(i) { this.saetze.forEach((el, k) => el.classList.toggle('is-lesen', k === i)); }
    /** Einen Satz vorlesen und hervorheben; weiter: danach den nächsten. */
    satz(i, weiter) {
      const lauf = ++this.lauf;
      this._hl(i);
      if (this.opts.onSatz) this.opts.onSatz(i);
      const ende = () => {
        if (lauf !== this.lauf) return;                       // inzwischen neu gestartet
        if (weiter && i + 1 < this.saetze.length) this.satz(i + 1, true);
        else this._hl(-1);
      };
      if (!(LA.speech && LA.speech.speak(this.opts.saetze[i], { onend: ende }))) this._hl(-1);
    }
    vorlesen() { this.satz(0, true); }
    hilfe(id, anker) {
      const e = LA.woerter.get(id), k = this.karte;
      k.replaceChildren(
        e.bild ? LA.symbol(e.bild, '') : null,
        LA.h('span', { class: 'rd-hilfe-wort', text: LA.woerter.label(id) }),
        LA.iconBtn('close', 'Schließen', () => { k.hidden = true; }, 'rd-hilfe-zu'));
      k.hidden = false;
      const a = anker.getBoundingClientRect(), r = this.el.getBoundingClientRect();
      k.style.left = Math.max(0, Math.min(a.left - r.left, r.width - 220)) + 'px';
      k.style.top = (a.bottom - r.top + 6) + 'px';
      if (LA.speech) LA.speech.speak(LA.woerter.label(id));
      if (this.opts.onWortHilfe) this.opts.onWortHilfe(id);
    }
    markStelle(idx) { this.saetze.forEach((el, k) => el.classList.toggle('is-stelle', (idx || []).includes(k))); }
    destroy() { if (g.removeEventListener) g.removeEventListener('resize', this._zu); this.lauf++; if (LA.speech) LA.speech.stop(); this.el.remove(); }
  }
  LA.Reader = Reader;
})(typeof globalThis !== 'undefined' ? globalThis : this);
