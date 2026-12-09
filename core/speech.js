/* übernommen aus lernapps@d87fb1d */
/* DaZ: Vorlesetempo nach Lernweg, Silben langsam vorlesen, Rückruf am Ende der Äußerung (Leseansicht Satz für Satz);
   A32: beste deutsche Stimme wählen (pickVoice), Vorlesen geräteweit ausschalten (muted, außer im Nichtleser-Modus) */
/* speech.js – Vorlesen (Web Speech API, de-DE) und Zahlwörter.
   Ist keine deutsche Stimme vorhanden, werden die Vorlese-Knöpfe ausgeblendet (body.no-speech). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};

  const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
    'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

  /** 1–99; "ein" statt "eins" in Zusammensetzungen (einundzwanzig, eintausend). */
  function below100(n, compound) {
    if (n < 20) return n === 1 && compound ? 'ein' : ONES[n];
    const e = n % 10, z = TENS[Math.floor(n / 10)];
    return e === 0 ? z : (e === 1 ? 'ein' : ONES[e]) + 'und' + z;
  }
  /** 1–999; lead=true: am Wortanfang "hundert" statt "einhundert". */
  function below1000(n, lead, compound) {
    const h = Math.floor(n / 100), r = n % 100;
    let s = '';
    if (h > 0) s = (h === 1 ? (lead ? '' : 'ein') : ONES[h]) + 'hundert';
    if (r > 0) s += below100(r, compound);
    return s;
  }
  /** Zahlwort für 0 … 1 000 000 (100 → "hundert", 21 → "einundzwanzig", 1000 → "tausend"). */
  function zahlwort(n) {
    n = Math.round(Number(n));
    if (!(n >= 0 && n <= 1000000)) return String(n);
    if (n === 1000000) return 'eine Million';
    if (n === 0) return 'null';
    const t = Math.floor(n / 1000), r = n % 1000;
    let s = '';
    if (t > 0) s = (t === 1 ? '' : below1000(t, true, true)) + 'tausend';
    if (r > 0) s += below1000(r, t === 0, false);
    return s;
  }

  /** Q1: große Zahl in natürlichen Gruppen mit kurzer Pause vorlesen: 743 209 → „siebenhundertdreiundvierzigtausend, zweihundertneun“. */
  function sayNumber(n) {
    n = Math.round(Number(n));
    if (!(n >= 10000 && n < 1000000) || n % 1000 === 0) return zahlwort(n);
    const t = Math.floor(n / 1000), r = n % 1000;
    return below1000(t, true, true) + 'tausend, ' + below1000(r, false, false);
  }

  /** Rechenzeichen und Lücken so umschreiben, dass die Sprachausgabe sie sinnvoll spricht. */
  function sayable(text) {
    return String(text)
      .replace(/(\d)[\u202F\u00A0](?=\d{3}(?!\d))/g, '$1')            // gruppierte Zahlen (40 000) zusammenziehen
      .replace(/(^|[^\d,])(\d{5,7})(?![\d,])/g, (m, a, n) => a + sayNumber(n))   // ab fünf Stellen: Zahlwort in Gruppen
      .replace(/_{2,}/g, ' Lücke ')
      .replace(/\s*[·×]\s*/g, ' mal ')
      .replace(/(\d)\s*:\s*(\d)/g, '$1 geteilt durch $2')
      .replace(/\s*[−–]\s*(?=\d)/g, ' minus ')
      .replace(/(\d)\s*-\s*(\d)/g, '$1 minus $2')
      .replace(/\s*\+\s*/g, ' plus ')
      .replace(/\s*=\s*/g, ' gleich ')
      .replace(/\s*<\s*/g, ' ist kleiner als ')
      .replace(/\s*>\s*/g, ' ist größer als ')
      .replace(/\s+/g, ' ').trim();
  }

  /* DaZ A32: Güte einer Stimme. iPads liefern neben Anna/Helena/Markus auch die blechernen Eloquence-Stimmen (Eddy, Shelley …),
     die je nach Version zuerst in der Liste stehen; Premium- und erweiterte Stimmen klingen deutlich besser. */
  const ELOQUENCE = /eloquence|^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley)\b/i;
  function voiceTier(v) {
    const n = (v.name || '') + ' ' + (v.voiceURI || '');
    if (ELOQUENCE.test(v.name || '') || /eloquence/i.test(v.voiceURI || '')) return -1;
    if (/premium/i.test(n)) return 4;
    if (/enhanced|erweitert|verbessert/i.test(n)) return 3;
    if (/natural|neural/i.test(n)) return 2;
    if (/\b(anna|petra|markus|yannick|helena|martin|viktor|google)\b/i.test(n)) return 1;
    return 0;
  }
  /** DaZ A32: beste deutsche Stimme: de-DE vor anderen de-*, dann Premium/Erweitert/Natural, dann Gerätestimme (localService) vor Netzstimme, dann Güte. */
  function pickVoice(voices) {
    const de = (voices || []).filter(v => /^de([-_]|$)/i.test(v.lang || ''));
    if (!de.length) return null;
    // Premium/Erweitert/Natural zählen vor der Gerätestimme; darunter erst Gerätestimme (Netzstimmen wie „Google Deutsch“ brechen lange Sätze ab), dann Güte
    const key = v => { const t = voiceTier(v); return [/^de[-_]DE/i.test(v.lang) ? 1 : 0, t >= 2 ? t : 0, v.localService ? 1 : 0, t]; };
    return de.map((v, i) => ({ v, k: key(v), i })).sort((a, b) => b.k[0] - a.k[0] || b.k[1] - a.k[1] || b.k[2] - a.k[2] || b.k[3] - a.k[3] || a.i - b.i)[0].v;
  }
  const MUTE_KEY = 'daz.vorlesen';      // DaZ A32: ohne App-Präfix, gilt für alle Apps im selben Browser

  const synth = g.speechSynthesis;
  const speech = {
    zahlwort, sayable, sayNumber, pickVoice,
    supported: !!(synth && g.SpeechSynthesisUtterance),
    available: false,       // true, sobald eine deutsche Stimme gefunden ist
    teacherOn: true,        // Einstellung der Lehrkraft („Vorlesen anbieten“)
    muted: false,           // DaZ A32: vom Kind auf diesem Gerät ausgeschaltet (Knopf in der Kopfleiste)
    /** DaZ A32: Vorlesen wirksam = Lehrkraft erlaubt und auf dem Gerät nicht ausgeschaltet; Nichtleser brauchen die Stimme immer. Setzen = Einstellung der Lehrkraft. */
    get enabled() { return speech.teacherOn && !(speech.muted && !(LA.shell && LA.shell.noread)); },
    set enabled(on) { speech.teacherOn = !!on; },
    voice: null,
    last: '',

    init() {
      speech.loadMuted();
      if (!speech.supported) return speech._apply();
      const find = () => {
        speech.voice = pickVoice(synth.getVoices() || []);      // DaZ A32: beste Stimme statt der ersten Gerätestimme
        speech.available = !!speech.voice;
        speech._apply();
        if (speech.onvoices) speech.onvoices();      // DaZ A32: Stimmen kommen in Chrome erst später – Kopfleiste (Knopf Vorlesen an/aus) neu zeichnen
      };
      find();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', find);
      else synth.onvoiceschanged = find;
    },
    _apply() {
      if (g.document && document.body) document.body.classList.toggle('no-speech', !(speech.available && speech.enabled));
    },
    setEnabled(on) { speech.enabled = !!on; if (!speech.enabled) speech.stop(); speech._apply(); },
    /** DaZ A32: Gerätespeicher lesen/schreiben; ohne localStorage (privater Modus) gilt die Wahl nur für diese Sitzung. */
    loadMuted() { try { speech.muted = !!g.localStorage && g.localStorage.getItem(MUTE_KEY) === 'aus'; } catch (e) { speech.muted = false; } },
    setMuted(on) {
      speech.muted = !!on;
      try { if (on) g.localStorage.setItem(MUTE_KEY, 'aus'); else g.localStorage.removeItem(MUTE_KEY); } catch (e) { /* nur für diese Sitzung */ }
      if (!speech.enabled) speech.stop();
      speech._apply();
    },
    /** DaZ: Vorlesetempo nach Lernweg (N1 langsamer) */
    rate(lp) { return lp === 'F' ? 0.85 : 0.95; },
    /** opts: { lp, rate, onend } – ohne Angabe gilt der Lernweg der laufenden Sitzung (LA.shell.lp), sonst N2; onend nach dem Vorlesen */
    speak(text, opts) {
      if (!(speech.available && speech.enabled) || !text) return false;
      try {
        synth.cancel();
        const u = new g.SpeechSynthesisUtterance(sayable(text));
        u.lang = 'de-DE'; u.voice = speech.voice; u.rate = (opts && opts.rate) || speech.rate((opts && opts.lp) || (LA.shell && LA.shell.lp) || 'S');
        speech.last = u.text;
        if (opts && opts.onend) u.onend = opts.onend;
        synth.speak(u);
        return true;
      } catch (e) { return false; }
    },
    /** DaZ: Silben langsam vorlesen (Knopf 🐢): eine Äußerung mit Komma-Pausen zwischen den Silben, Tempo 0,7 */
    speakSlow(silben) {
      if (!silben || !silben.length) return false;
      return speech.speak(silben.join(', '), { rate: 0.7 });
    },
    stop() { try { if (synth) synth.cancel(); } catch (e) { /* egal */ } },
    /** Vorlese-Knopf; source ist Text oder Funktion, die den aktuellen Text liefert. */
    button(source, label) {
      return LA.iconBtn('speaker', label || 'Vorlesen', () => speech.speak(typeof source === 'function' ? source() : source), 'speak');
    }
  };
  LA.speech = speech;
})(typeof globalThis !== 'undefined' ? globalThis : this);
