/* DaZ: neu – Silbendarstellung (DAZ-LERNAPPS.md D3, T4): Bögen unter jeder Silbe, Farben im Wechsel oder ohne Hilfe.
   LA.Silben.render(['Ba','na','ne'], 'boegen'|'farben'|'aus') → <span class="silben"> mit je einem <span class="silbe"> */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  const NS = 'http://www.w3.org/2000/svg';
  function bogen() {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'silbe-bogen'); svg.setAttribute('viewBox', '0 0 100 20'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M4 4 Q50 26 96 4'); p.setAttribute('fill', 'none'); p.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(p);
    return svg;
  }
  LA.Silben = {
    render(silben, modus) {
      modus = modus || 'boegen';
      const wrap = LA.h('span', { class: 'silben silben-' + modus });
      (silben || []).forEach((s, i) => {
        const el = LA.h('span', { class: 'silbe s' + (i % 2 + 1) }, LA.h('span', { class: 'silbe-text', text: s }));
        if (modus === 'boegen') el.append(bogen());
        wrap.append(el);
      });
      return wrap;
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
