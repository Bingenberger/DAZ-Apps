#!/usr/bin/env python3
# DaZ: neu – einmaliger Generator der Wortliste Stufe 1; Quelle ist danach daten/woerter.json (Änderungen dort, nicht hier).
"""Einmaliger Generator für daten/woerter.json (Stufe 1: K0–K7, Werkstätten W3/W4/W5/W7). Danach ist die JSON-Datei die Quelle.
Bild-IDs werden in BildWort nachgeschlagen (Cache bw_cache.json im selben Ordner)."""
import json, sys, time, urllib.parse, urllib.request, urllib.error
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path(sys.argv[1])
CACHE = HERE / "bw_cache.json"
cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
UA = {"User-Agent": "daz-lernapps-build (einmalige Bildbeschaffung)"}

def api(path):
    try:
        with urllib.request.urlopen(urllib.request.Request("https://symbole.urff.app/api/v1/" + path, headers=UA), timeout=30) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError:
        return None

def asc(w):
    return w.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss").replace(" ", "-")

def bild(wort, kandidat=None):
    key = kandidat or wort
    if key in cache: return cache[key]
    bid = None
    for c in ([kandidat] if kandidat else []) + [asc(wort)]:
        if c and api("symbols/" + urllib.parse.quote(c)): bid = c; break
    if not bid:
        r = api("lookup?q=" + urllib.parse.quote(wort)) or {}
        items = [it for res in r.get("results", []) for it in res.get("items", [])]
        bid = items[0]["id"] if items else None
    cache[key] = bid
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1))
    time.sleep(0.05)
    return bid

UML = {"a": "ä", "o": "ö", "u": "ü", "A": "Ä", "O": "Ö", "U": "Ü"}
def umlaut(w):
    for i in range(len(w) - 1, -1, -1):
        c = w[i]
        if c not in UML: continue
        if c in "uU" and i > 0 and w[i - 1] in "aA": return w[:i - 1] + UML[w[i - 1]] + w[i:]
        return w[:i] + UML[c] + w[i + 1:]
    return w

def plural_silben(sil, muster, plural):
    s = list(sil)
    if muster.startswith("¨"):
        joined = "".join(s); um = umlaut(joined)
        # Umlaut in der passenden Silbe nachziehen
        out, pos = [], 0
        for x in s: out.append(um[pos:pos + len(x)]); pos += len(x)
        s = out
    end = muster.replace("¨", "")
    last = s[-1]
    neue_silbe = end in ("e", "er") or (end == "en" and not last.endswith("e"))
    if end in ("0",): return s
    if end in ("s", "n") or (end == "en" and last.endswith("e")):
        s[-1] = last + end; return s
    if neue_silbe:
        if last[-1] in "aeiouäöü": return s[:-1] + [last, end]     # Frau-en
        for g in ("sch", "ch", "ck"):
            if last.endswith(g) and len(last) > len(g): return s[:-1] + [last[:-len(g)], g + end]
        return s[:-1] + [last[:-1], last[-1] + end]
    return s

def bildeplural(w, m):
    if m == "x": return None
    stamm = umlaut(w) if m.startswith("¨") else w
    e = m.replace("¨", "")
    return stamm + ("" if e == "0" else e)

D = {}
def sil(s): return s.split("-")
def add(id, e):
    if id in D:
        for k in e["kisten"]:
            if k not in D[id]["kisten"]: D[id]["kisten"].append(k)
        return
    D[id] = e

def N(spec, kiste, niv, h, merk=(), plx=None, plsil=None, nur=None, gr=(), verw=(), kand=None, idx=None):
    """spec: 'm Stift e' – Genus, Wort mit Silbenstrichen, Pluralmuster. nur: 'ein' | 'mehr'."""
    g, w, m = spec.split()
    wort = w.replace("-", "")
    e = {"wort": wort, "wortart": "nomen", "genus": g if g != "pl" else None, "silben": sil(w), "anlaut": wort[0]}
    if nur == "ein": e["nurEinzahl"] = True
    elif nur == "mehr": e["nurMehrzahl"] = True; e["plural"] = wort; e["plSilben"] = sil(w); e["plMuster"] = "x"
    else:
        pl = plx or bildeplural(wort, m)
        e.update({"plural": pl, "plMuster": m, "plSilben": plsil or plural_silben(sil(w), m, pl)})
    if e["genus"] is None: e.pop("genus")
    e.update({"kisten": [kiste], "niveau": niv, "haeufigkeit": h, "bild": bild(wort, kand), "sprich": None, "gruppen": list(gr), "merkmale": list(merk), "verwechselbar": list(verw)})
    add(idx or asc(wort), e)

def regular(inf):
    st = inf[:-2] if inf.endswith("en") else inf[:-1]
    ins = st[-1] in "td" or (st[-1] in "mn" and st[-2] not in "aeiouäöühlrmn")
    du = st + ("est" if ins else ("t" if st[-1] in "szßx" else "st"))
    er = st + ("et" if ins else "t")
    return [st + "e", du, er, inf, er, inf]

def V(spec, kiste, niv, h, praes=None, part=None, hv="haben", trenn=False, kand=None):
    """spec: 'ma-len' (Silben). trenn: Präfix bei trennbaren Verben; praes dann ohne Präfix."""
    wort = spec.replace("-", "")
    base = wort[len(trenn):] if trenn else wort
    p = praes or regular(base)
    if not part:
        st = base[:-2] if base.endswith("en") else base[:-1]
        ins = st[-1] in "td" or (st[-1] in "mn" and st[-2] not in "aeiouäöühlrmn")
        ohne_ge = base.startswith(("be", "ver", "er", "ent", "zer", "ge")) or base.endswith("ieren")
        part = ("" if ohne_ge else "ge") + st + ("et" if ins else "t")
        if trenn: part = trenn + part
    e = {"wort": wort, "wortart": "verb", "praesens": p, "partizip": part, "hilfsverb": hv, "trennbar": trenn or False, "silben": sil(spec),
         "kisten": [kiste], "niveau": niv, "haeufigkeit": h, "bild": bild(wort, kand)}
    add(asc(wort), e)

def A(spec, kiste, niv, h, komp=None, kand=None):
    wort = spec.replace("-", "")
    e = {"wort": wort, "wortart": "adjektiv", "steigerbar": bool(komp), "silben": sil(spec), "kisten": [kiste], "niveau": niv, "haeufigkeit": h, "bild": bild(wort, kand)}
    if komp: e["komparativ"] = komp
    add(asc(wort), e)

def F(spec, kiste, niv, h, ohne_bild=False, kand=None):
    wort = spec.replace("-", "")
    add(asc(wort), {"wort": wort, "wortart": "funktion", "silben": sil(spec), "kisten": [kiste], "niveau": niv, "haeufigkeit": h, "bild": None if ohne_bild else bild(wort, kand)})

# ---------- K0 Arbeitsanweisungen ----------
k = "k0"
V("le-sen", k, 1, 1, ["lese", "liest", "liest", "lesen", "lest", "lesen"], "gelesen")
V("schrei-ben", k, 1, 1, part="geschrieben")
V("ma-len", k, 1, 1)
V("schnei-den", k, 1, 1, part="geschnitten")
V("kle-ben", k, 1, 1)
V("zei-gen", k, 1, 1)
V("hö-ren", k, 1, 2); V("an-kreu-zen", k, 1, 2, trenn="an"); V("ein-krei-sen", k, 1, 2, trenn="ein")
V("spre-chen", k, 1, 2, ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"], "gesprochen")
V("zäh-len", k, 1, 2); V("rech-nen", k, 1, 2)
N("n Bild er", k, 1, 2); N("n Wort ¨er", k, 1, 2); N("m Satz ¨e", k, 1, 2); N("f Auf-ga-be n", k, 1, 2)
N("f Sei-te n", k, 1, 2); N("f Zei-le n", k, 1, 2); N("f Fra-ge n", k, 1, 2); N("f Ant-wort en", k, 1, 2)
V("un-ter-strei-chen", k, 2, 3, part="unterstrichen"); V("ver-bin-den", k, 2, 3, part="verbunden"); V("er-gän-zen", k, 2, 3)
V("ord-nen", k, 2, 3); V("ver-glei-chen", k, 2, 3, part="verglichen"); V("er-klä-ren", k, 2, 3)
V("ab-schrei-ben", k, 2, 3, trenn="ab", part="abgeschrieben"); V("aus-ma-len", k, 2, 3, trenn="aus")
V("nach-spre-chen", k, 2, 3, ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"], "nachgesprochen", trenn="nach")
N("f Lü-cke n", k, 2, 3); N("f Ta-bel-le n", k, 2, 3); N("f Rei-hen-fol-ge n", k, 2, 3); N("m Text e", k, 2, 3)
N("n Bei-spiel e", k, 2, 3); N("f Li-nie n", k, 2, 3, plsil=["Li", "ni", "en"])

# ---------- K1 Ich und du ----------
k = "k1"
for w in ("hal-lo", "tschüss", "dan-ke", "bit-te"): F(w, k, 1, 1)
F("ja", k, 1, 2); F("nein", k, 1, 2)
F("ich", k, 1, 1, ohne_bild=True); F("du", k, 1, 2, ohne_bild=True)
N("m Na-me n", k, 1, 1); N("n Kind er", k, 1, 2, merk=["belebt", "person"]); N("m Jun-ge n", k, 1, 2, merk=["belebt", "person"])
N("n Mäd-chen 0", k, 1, 2, merk=["belebt", "person"]); N("f Frau en", k, 1, 2, merk=["belebt", "person"]); N("m Mann ¨er", k, 1, 2, merk=["belebt", "person"])
A("froh", k, 1, 2, "froher"); A("trau-rig", k, 1, 2, "trauriger"); A("wü-tend", k, 1, 2, "wütender")
V("hei-ßen", k, 1, 2, ["heiße", "heißt", "heißt", "heißen", "heißt", "heißen"], "geheißen"); V("woh-nen", k, 1, 2); V("la-chen", k, 1, 2)
A("mü-de", k, 2, 3, "müder"); A("ängst-lich", k, 2, 3, "ängstlicher"); A("auf-ge-regt", k, 2, 3, "aufgeregter"); A("stolz", k, 2, 3, "stolzer")
A("glück-lich", k, 2, 3, "glücklicher")
N("m Freund e", k, 2, 3, merk=["belebt", "person"]); N("f Freun-din x", k, 2, 3, merk=["belebt", "person"], plx="Freundinnen", plsil=["Freun", "din", "nen"])
V("ent-schul-di-gen", k, 2, 3); V("wei-nen", k, 2, 3)
V("strei-ten", k, 2, 3, ["streite", "streitest", "streitet", "streiten", "streitet", "streiten"], "gestritten")
V("hel-fen", k, 2, 3, ["helfe", "hilfst", "hilft", "helfen", "helft", "helfen"], "geholfen")
N("n Ge-fühl e", k, 2, 3); N("f Angst ¨e", k, 2, 3); N("f Spra-che n", k, 2, 3); N("n Land ¨er", k, 2, 3)

# ---------- K2 Schulsachen ----------
k = "k2"; S = ["schulsache", "tragbar"]
N("m Stift e", k, 1, 1, S, verw=["bleistift", "buntstift", "fueller"]); N("n Heft e", k, 1, 1, S); N("n Buch ¨er", k, 1, 1, S)
N("f Sche-re n", k, 1, 1, S, kand="bastelschere"); N("n Li-ne-al e", k, 1, 1, S, plsil=["Li", "ne", "a", "le"]); N("m Kle-ber 0", k, 1, 1, S)
N("m Ra-dier-gum-mi s", k, 1, 2, S); N("m Spit-zer 0", k, 1, 2, S); N("f Ta-fel n", k, 1, 2, ["schulsache"])
N("m Tisch e", k, 1, 2, ["moebel"]); N("m Stuhl ¨e", k, 1, 2, ["moebel"]); N("m Schul-ran-zen 0", k, 1, 2, S, kand="schulranzen")
N("m Blei-stift e", k, 1, 2, S, verw=["stift", "buntstift"]); N("m Bunt-stift e", k, 1, 2, S, verw=["stift", "bleistift"])
N("n Pa-pier e", k, 1, 2, S); N("n Blatt ¨er", k, 1, 2, S); N("f Map-pe n", k, 1, 2, S)
V("brau-chen", k, 1, 2); V("ha-ben", k, 1, 2, ["habe", "hast", "hat", "haben", "habt", "haben"], "gehabt"); V("le-gen", k, 1, 2)
N("n Fe-der-mäpp-chen 0", k, 2, 3, S, kand="federmaeppchen"); N("m Kle-be-stift e", k, 2, 3, S); N("m Fül-ler 0", k, 2, 3, S, verw=["stift"])
N("m Ord-ner 0", k, 2, 3, S); N("n Ar-beits-blatt ¨er", k, 2, 3, S); N("m Mal-kas-ten ¨0", k, 2, 3, S); N("m Pin-sel 0", k, 2, 3, S)
N("n Re-gal e", k, 2, 3, ["moebel"]); N("f Krei-de n", k, 2, 3, S); N("m Schwamm ¨e", k, 2, 3, S); N("m Lo-cher 0", k, 2, 3, S)
N("n Kle-be-band ¨er", k, 2, 3, S); N("f Ta-sche n", k, 2, 3, S); N("m Com-pu-ter 0", k, 2, 3)
V("aus-lei-hen", k, 2, 3, ["leihe", "leihst", "leiht", "leihen", "leiht", "leihen"], "ausgeliehen", trenn="aus")

# ---------- K3 Schulhaus und Schultag ----------
k = "k3"; O = ["ort"]
N("f Schu-le n", k, 1, 1, O); N("f Klas-se n", k, 1, 1, O); N("f Toi-let-te n", k, 1, 1, O); N("f Turn-hal-le n", k, 1, 1, O)
N("m Schul-hof ¨e", k, 1, 1, O); N("f Pau-se n", k, 1, 1)
N("f Leh-re-rin x", k, 1, 2, ["belebt", "person"], plx="Lehrerinnen", plsil=["Leh", "re", "rin", "nen"]); N("m Leh-rer 0", k, 1, 2, ["belebt", "person"])
N("f Tür en", k, 1, 2); N("n Fens-ter 0", k, 1, 2)
N("n Deutsch 0", k, 1, 2, nur="ein"); N("f Ma-the 0", k, 1, 2, nur="ein"); N("m Sport 0", k, 1, 2, nur="ein"); N("f Mu-sik 0", k, 1, 2, nur="ein")
N("f Kunst 0", k, 1, 2, nur="ein")
V("ge-hen", k, 1, 2, ["gehe", "gehst", "geht", "gehen", "geht", "gehen"], "gegangen", hv="sein"); V("ler-nen", k, 1, 2); V("fra-gen", k, 1, 2)
V("sit-zen", k, 1, 2, ["sitze", "sitzt", "sitzt", "sitzen", "sitzt", "sitzen"], "gesessen"); V("ant-wor-ten", k, 1, 2)
N("n Sek-re-ta-ri-at e", k, 2, 3, O); N("m Haus-meis-ter 0", k, 2, 3, ["belebt", "person"]); N("f Men-sa x", k, 2, 3, O, plx="Mensen", plsil=["Men", "sen"])
N("f Bü-che-rei en", k, 2, 3, O); N("m Stun-den-plan ¨e", k, 2, 3); N("f Haus-auf-ga-be n", k, 2, 3); N("m Flur e", k, 2, 3, O)
N("f Trep-pe n", k, 2, 3); N("f Schul-lei-te-rin x", k, 2, 3, ["belebt", "person"], plx="Schulleiterinnen", plsil=["Schul", "lei", "te", "rin", "nen"])
N("m Schü-ler 0", k, 2, 3, ["belebt", "person"]); N("f Schü-le-rin x", k, 2, 3, ["belebt", "person"], plx="Schülerinnen", plsil=["Schü", "le", "rin", "nen"])
N("f Gar-de-ro-be n", k, 2, 3); N("m Aus-flug ¨e", k, 2, 3)
V("auf-pas-sen", k, 2, 3, ["passe", "passt", "passt", "passen", "passt", "passen"], "aufgepasst", trenn="auf"); V("mel-den", k, 2, 3)

# ---------- K4 Familie ----------
k = "k4"; P = ["belebt", "person"]
N("f Ma-ma s", k, 1, 1, P, verw=["mutter"]); N("m Pa-pa s", k, 1, 1, P, verw=["vater"]); N("f Mut-ter ¨0", k, 1, 1, P, verw=["mama"])
N("m Va-ter ¨0", k, 1, 1, P, verw=["papa"]); N("f Schwes-ter n", k, 1, 1, P); N("m Bru-der ¨0", k, 1, 1, P)
N("n Ba-by s", k, 1, 2, P); N("f O-ma s", k, 1, 2, P); N("m O-pa s", k, 1, 2, P); N("f Fa-mi-lie n", k, 1, 2, plsil=["Fa", "mi", "li", "en"])
N("pl El-tern x", k, 1, 2, P, nur="mehr"); N("m Sohn ¨e", k, 1, 2, P); N("n Haus ¨er", k, 1, 2, ["ort"]); N("f Woh-nung en", k, 1, 2, ["ort"]); N("n Zim-mer 0", k, 1, 2, ["ort"]); N("f Toch-ter ¨0", k, 1, 2, P)
V("lie-ben", k, 1, 2); V("be-su-chen", k, 1, 2); A("alt", k, 1, 2, "älter"); A("jung", k, 1, 2, "jünger")
N("f Tan-te n", k, 2, 3, P); N("m On-kel 0", k, 2, 3, P); N("m Cou-sin s", k, 2, 3, P); N("f Cou-si-ne n", k, 2, 3, P)
N("pl Ge-schwis-ter x", k, 2, 3, P, nur="mehr"); N("pl Groß-el-tern x", k, 2, 3, P, nur="mehr"); N("m Zwil-ling e", k, 2, 3, P)
N("m Nach-bar n", k, 2, 3, P); N("f Nach-ba-rin x", k, 2, 3, P, plx="Nachbarinnen", plsil=["Nach", "ba", "rin", "nen"])
N("n Haus-tier e", k, 2, 3, ["belebt"]); V("er-zäh-len", k, 2, 3); N("f Hoch-zeit en", k, 2, 3); N("n Fo-to s", k, 2, 3)
N("m Ge-burts-tag e", k, 2, 3); N("f Fei-er n", k, 2, 3)

# ---------- K5 Mein Körper ----------
k = "k5"; KO = ["koerper"]
N("m Kopf ¨e", k, 1, 1, KO); N("n Au-ge n", k, 1, 1, KO); N("n Ohr en", k, 1, 1, KO); N("f Na-se n", k, 1, 1, KO)
N("m Mund ¨er", k, 1, 1, KO); N("f Hand ¨e", k, 1, 1, KO); N("m Arm e", k, 1, 2, KO); N("n Bein e", k, 1, 2, KO)
N("m Fuß ¨e", k, 1, 2, KO); N("m Bauch ¨e", k, 1, 2, KO); N("n Haar e", k, 1, 2, KO); N("m Zahn ¨e", k, 1, 2, KO)
N("m Fin-ger 0", k, 1, 2, KO); N("m Kör-per 0", k, 1, 2); N("m Hals ¨e", k, 1, 2, KO); V("wa-schen", k, 1, 2, ["wasche", "wäschst", "wäscht", "waschen", "wascht", "waschen"], "gewaschen")
V("se-hen", k, 1, 2, ["sehe", "siehst", "sieht", "sehen", "seht", "sehen"], "gesehen")
V("rie-chen", k, 1, 2, part="gerochen"); V("schme-cken", k, 1, 2); V("füh-len", k, 1, 2)
N("m Zeh en", k, 2, 3, KO); N("n Knie 0", k, 2, 3, KO); N("m El-len-bo-gen 0", k, 2, 3, KO); N("f Schul-ter n", k, 2, 3, KO)
N("m Rü-cken 0", k, 2, 3, KO); N("n Ge-sicht er", k, 2, 3, KO); N("f Lip-pe n", k, 2, 3, KO); N("f Zun-ge n", k, 2, 3, KO)
N("f Stirn en", k, 2, 3, KO); N("f Wan-ge n", k, 2, 3, KO); N("n Herz x", k, 2, 3, KO, plx="Herzen", plsil=["Her", "zen"])
N("f Haut ¨e", k, 2, 3, KO); N("m Dau-men 0", k, 2, 3, KO); N("m Kno-chen 0", k, 2, 3, KO); V("be-we-gen", k, 2, 3)

# ---------- K6 Kleidung ----------
k = "k6"; KL = ["kleidung", "tragbar"]
N("f Ho-se n", k, 1, 1, KL); N("m Pul-lo-ver 0", k, 1, 1, KL); N("n T-Shirt s", k, 1, 1, KL, plsil=["T-Shirts"]); N("f Ja-cke n", k, 1, 1, KL, verw=["regenjacke", "mantel"])
N("f Müt-ze n", k, 1, 1, KL); N("m Schuh e", k, 1, 1, KL, verw=["turnschuh", "sandale", "stiefel"]); N("f So-cke n", k, 1, 2, KL); N("n Kleid er", k, 1, 2, KL)
N("n Hemd en", k, 1, 2, KL); N("f Un-ter-ho-se n", k, 1, 2, KL); N("f Strumpf-ho-se n", k, 1, 2, KL); N("f San-da-le n", k, 1, 2, KL, verw=["schuh"])
N("f Bril-le n", k, 1, 2, ["tragbar"]); N("f Klei-dung 0", k, 1, 2, nur="ein"); N("m Schlaf-an-zug ¨e", k, 1, 2, KL); N("m Turn-schuh e", k, 1, 2, KL, verw=["schuh"]); A("warm", k, 1, 2, "wärmer")
V("an-zie-hen", k, 1, 2, ["ziehe", "ziehst", "zieht", "ziehen", "zieht", "ziehen"], "angezogen", trenn="an")
V("aus-zie-hen", k, 1, 2, ["ziehe", "ziehst", "zieht", "ziehen", "zieht", "ziehen"], "ausgezogen", trenn="aus")
V("tra-gen", k, 1, 2, ["trage", "trägst", "trägt", "tragen", "tragt", "tragen"], "getragen")
N("m Schal s", k, 2, 3, KL, kand="schal-kleidung"); N("m Hand-schuh e", k, 2, 3, KL); N("m Rock ¨e", k, 2, 3, KL); N("m Stie-fel 0", k, 2, 3, KL, verw=["schuh"])
N("m Man-tel ¨0", k, 2, 3, KL, verw=["jacke"]); N("f Re-gen-ja-cke n", k, 2, 3, KL, verw=["jacke"]); N("m Gür-tel 0", k, 2, 3, KL); N("m Knopf ¨e", k, 2, 3)
N("m Reiß-ver-schluss ¨e", k, 2, 3); N("f Grö-ße n", k, 2, 3); N("f Ba-de-ho-se n", k, 2, 3, KL); N("m Ba-de-an-zug ¨e", k, 2, 3, KL)
N("f Ka-pu-ze n", k, 2, 3); N("m Är-mel 0", k, 2, 3); V("pas-sen", k, 2, 3, ["passe", "passt", "passt", "passen", "passt", "passen"], "gepasst")

# ---------- K7 Essen und Trinken ----------
k = "k7"; E = ["essbar"]; T = ["trinkbar"]
N("m Ap-fel ¨0", k, 1, 1, E); N("f Ba-na-ne n", k, 1, 1, E); N("n Brot e", k, 1, 1, E); N("m Kä-se 0", k, 1, 1, E)
N("f Milch 0", k, 1, 1, T, nur="ein"); N("n Was-ser 0", k, 1, 1, T, nur="ein"); N("m Saft ¨e", k, 1, 2, T); N("f To-ma-te n", k, 1, 2, E)
N("f Möh-re n", k, 1, 2, E); N("n Ei er", k, 1, 2, E); N("f Bir-ne n", k, 1, 2, E); N("f O-ran-ge n", k, 1, 2, E)
N("f But-ter 0", k, 1, 2, E, nur="ein"); N("f Erd-bee-re n", k, 1, 2, E); N("f Trau-be n", k, 1, 2, E, kand="trauben")
V("es-sen", k, 1, 2, ["esse", "isst", "isst", "essen", "esst", "essen"], "gegessen")
V("trin-ken", k, 1, 2, part="getrunken"); V("mö-gen", k, 1, 2, ["mag", "magst", "mag", "mögen", "mögt", "mögen"], "gemocht")
A("le-cker", k, 1, 2, "leckerer"); A("süß", k, 1, 2, "süßer")
N("f Kar-tof-fel n", k, 2, 3, E); N("f Gur-ke n", k, 2, 3, E); N("m Jo-ghurt s", k, 2, 3, E); N("f Nu-del n", k, 2, 3, E)
N("m Reis 0", k, 2, 3, E, nur="ein"); N("n Müs-li s", k, 2, 3, E); N("f Zi-tro-ne n", k, 2, 3, E); N("m Sa-lat e", k, 2, 3, E)
N("f Sup-pe n", k, 2, 3, E); N("n Fleisch 0", k, 2, 3, E, nur="ein"); N("m Schin-ken 0", k, 2, 3, E, gr=["schwein"])
A("sau-er", k, 2, 3, "saurer"); A("satt", k, 2, 3, "satter"); A("hung-rig", k, 2, 3, "hungriger")
N("m Hun-ger 0", k, 2, 3, nur="ein"); N("m Durst 0", k, 2, 3, nur="ein")

# ---------- Werkstätten: Verben (W3), Adjektive (W7), Pronomen und Präpositionen (W4/W5) ----------
k = "w3"
V("spie-len", k, 1, 1); V("lau-fen", k, 1, 1, ["laufe", "läufst", "läuft", "laufen", "lauft", "laufen"], "gelaufen", hv="sein")
V("sprin-gen", k, 1, 1, part="gesprungen", hv="sein"); V("schla-fen", k, 1, 1, ["schlafe", "schläfst", "schläft", "schlafen", "schlaft", "schlafen"], "geschlafen")
V("fah-ren", k, 1, 2, ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahren"], "gefahren", hv="sein")
V("ste-hen", k, 1, 2, ["stehe", "stehst", "steht", "stehen", "steht", "stehen"], "gestanden"); V("lie-gen", k, 1, 2, part="gelegen")
V("ko-chen", k, 1, 2); V("wa-schen", k, 1, 2, ["wasche", "wäschst", "wäscht", "waschen", "wascht", "waschen"], "gewaschen")
V("sin-gen", k, 1, 2, part="gesungen"); V("tan-zen", k, 1, 2); V("wer-fen", k, 1, 2, ["werfe", "wirfst", "wirft", "werfen", "werft", "werfen"], "geworfen")
V("schwim-men", k, 1, 2, part="geschwommen", hv="sein"); V("kau-fen", k, 1, 2); V("ma-chen", k, 1, 2); V("su-chen", k, 1, 2)
V("fin-den", k, 1, 2, ["finde", "findest", "findet", "finden", "findet", "finden"], "gefunden")
V("ge-ben", k, 2, 3, ["gebe", "gibst", "gibt", "geben", "gebt", "geben"], "gegeben")
V("neh-men", k, 2, 3, ["nehme", "nimmst", "nimmt", "nehmen", "nehmt", "nehmen"], "genommen")
V("ho-len", k, 2, 3); V("brin-gen", k, 2, 3, part="gebracht"); V("öff-nen", k, 2, 3)
V("auf-ste-hen", k, 2, 3, ["stehe", "stehst", "steht", "stehen", "steht", "stehen"], "aufgestanden", hv="sein", trenn="auf")
V("auf-räu-men", k, 2, 3, trenn="auf")
V("kom-men", k, 1, 2, ["komme", "kommst", "kommt", "kommen", "kommt", "kommen"], "gekommen", hv="sein")
V("sein", k, 1, 1, ["bin", "bist", "ist", "sind", "seid", "sind"], "gewesen", hv="sein")
V("kön-nen", k, 2, 3, ["kann", "kannst", "kann", "können", "könnt", "können"], "gekonnt")
V("wol-len", k, 2, 3, ["will", "willst", "will", "wollen", "wollt", "wollen"], "gewollt")
V("müs-sen", k, 2, 3, ["muss", "musst", "muss", "müssen", "müsst", "müssen"], "gemusst")
k = "w7"
for w in ("rot", "blau", "gelb", "grün", "schwarz", "weiß"): A(w, k, 1, 1)
A("groß", k, 1, 1, "größer"); A("klein", k, 1, 1, "kleiner"); A("neu", k, 1, 2, "neuer"); A("lang", k, 1, 2, "länger"); A("kurz", k, 1, 2, "kürzer")
A("warm", k, 1, 2, "wärmer"); A("kalt", k, 1, 2, "kälter"); A("schnell", k, 2, 3, "schneller"); A("lang-sam", k, 2, 3, "langsamer")
A("laut", k, 2, 3, "lauter"); A("lei-se", k, 2, 3, "leiser")
k = "w5"
for w in ("er", "sie", "es", "wir", "ihr"): F(w, k, 1, 2, ohne_bild=True)
k = "w4"
for w in ("in", "auf", "un-ter", "ne-ben", "hin-ter", "vor", "zwi-schen", "ü-ber", "an"): F(w, k, 1, 2)

D["rechnen"].update(praesens=["rechne","rechnest","rechnet","rechnen","rechnet","rechnen"], partizip="gerechnet")
t = D.pop("tshirt"); t.update(wort="T-Shirt", silben=["T-Shirt"], plural="T-Shirts", plSilben=["T-Shirts"], anlaut="T"); D["t-shirt"] = t
for a, b in (("lehrer", "lehrerin"), ("foto", "bild")): D[a]["verwechselbar"] = [b]; D[b]["verwechselbar"] = [a]
# Funktionswörter ohne passendes Bild: Bild nur übernehmen, wenn die ID genau das Wort ist
for id_, e in D.items():
    if e["wortart"] == "funktion" and e.get("bild") and e["bild"] != asc(e["wort"]): e["bild"] = None

OUT.write_text(json.dumps(D, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
from collections import Counter
print(len(D), "Einträge;", Counter(e["wortart"] for e in D.values()), "ohne Bild:", [i for i, e in D.items() if not e.get("bild") and e["wortart"] != "funktion"])
