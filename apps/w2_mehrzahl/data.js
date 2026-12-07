/* DaZ: neu – Daten und Prüfung der Mehrzahl-Werkstatt W2 (DAZ-LERNAPPS.md B3 W2): Pluralmuster-Häuser (Endung auf dem Dach, Umlaut als Zusatz),
   Stufen, Mehrzahl bauen und prüfen (Diagnose aus LA.grammatik.pluralFehler), Zählform, Muster-Regeln für den Forscher. Reine Logik ohne DOM. */
(function (g) {
  'use strict';
  const LA = g.LA;
  const W = id => LA.woerter.get(id);
  const G = () => LA.grammatik;
  /** Häuser: Endung auf dem Dach; „n“ = -n/-en, „0“ = keine Endung. */
  const HAEUSER = ['e', 'n', 'er', 's', '0'];
  /** Häuser je Stufe (Muster-Häuser): S2 -e/-(e)n, S3 + -er/-s, ab S4 + keine Endung. */
  const HAEUSER_STUFE = { 2: ['e', 'n'], 3: ['e', 'n', 'er', 's'], 4: HAEUSER, 5: HAEUSER };
  /** Endungskarten je Stufe (Mehrzahl bauen); „“ = keine Endung. */
  const ENDUNGEN_STUFE = { 2: ['e', 'n', 'en'], 3: ['e', 'n', 'en', 'er', 's'], 4: ['e', 'n', 'en', 'er', 's', ''], 5: ['e', 'n', 'en', 'er', 's', ''] };
  const ZAHL = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf'];

  /** Haus eines Worts (null bei Ausnahme-Muster x: Busse, Freundinnen). */
  function haus(id) {
    const m = W(id).plMuster;
    if (m === 'x') return null;
    const end = m.replace('¨', '');
    return end === 'en' ? 'n' : end;
  }
  const mitUmlaut = id => W(id).plMuster.startsWith('¨');
  /** Endung als Karte: -e, -n, -en, -er, -s oder '' (keine). */
  const endung = id => { const m = W(id).plMuster.replace('¨', ''); return m === '0' ? '' : m; };
  const umlautMoeglich = id => G().umlaut(W(id).wort) !== W(id).wort;
  /** Wort in der Stufe? S1 alle; S2 -e/-(e)n ohne Umlaut; S3 + -er/-s ohne Umlaut; S4 + Umlaut; S5 alle; bauen/sortieren: ohne Muster x. */
  function stufePasst(level, id, mitAusnahme) {
    const hs = haus(id), um = mitUmlaut(id);
    if (level === 1) return true;
    if (hs === null) return !!mitAusnahme && level >= 5;
    if (level === 2) return ['e', 'n'].includes(hs) && !um;
    if (level === 3) return ['e', 'n', 'er', 's'].includes(hs) && !um;
    if (level === 4) return um || ['e', 'n', 'er', 's'].includes(hs);
    return true;
  }
  /** Gebaute Form: Einzahl (mit Umlaut) + Endung. */
  const bau = (id, end, umlaut) => (umlaut ? G().umlaut(W(id).wort) : W(id).wort) + (end || '');
  /** Prüfung einer Mehrzahlform mit Code (PL_ENDUNG, PL_UMLAUT, PL_S_UEBER, PL_DOPPELT, RS_GROSS). */
  function pruefeForm(form, id) {
    const code = G().pluralFehler(String(form || '').trim(), W(id));
    return code ? { ok: false, errorCode: code } : { ok: true };
  }
  /** Zählform: „ein Apfel“, „drei Äpfel“ (n = 1…5). */
  function zaehl(n, id) {
    const e = W(id);
    return n === 1 ? G().artikel(e.genus, 'nom', 'unbest') + ' ' + e.wort : ZAHL[n] + ' ' + e.plural;
  }
  /** Muster-Regeln (Forscher): Bedingung und erwartetes Haus. */
  const REGELN = [
    { id: 'e_die', haus: 'n', passt: e => e.genus === 'f' && /e$/.test(e.wort) },
    { id: 'er_el_en', haus: '0', passt: e => e.genus !== 'f' && /(er|el|en)$/.test(e.wort) && !/i(er|el|en)$/.test(e.wort) },      // Final W2: nicht Tier, Papier, Beispiel
    { id: 'vokal', haus: 's', passt: e => /[aiouy]$/.test(e.wort) && !/(au|ei|eu|ie)$/i.test(e.wort) }      // Final W2: nicht Frau, Bäckerei, Ei (Doppellaut)
  ];
  /** Regel eines Worts: { regel, ausnahme } oder null (keine Regel passt). */
  function regelVon(id) {
    const e = W(id), r = REGELN.find(x => x.passt(e));
    return r ? { regel: r.id, ausnahme: haus(id) !== r.haus } : null;
  }

  LA.w2 = { HAEUSER, HAEUSER_STUFE, ENDUNGEN_STUFE, ZAHL, haus, mitUmlaut, endung, umlautMoeglich, stufePasst, bau, pruefeForm, zaehl, REGELN, regelVon };
})(typeof globalThis !== 'undefined' ? globalThis : this);
