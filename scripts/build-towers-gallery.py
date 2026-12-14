"""
Build docs/towers.html — every subject tower, level 0 (the old tower) beside
the restored one, with its subject, look and the programmes it appears in.

  python -P scripts/build-towers-gallery.py

Open it through the dev server (images are read from src/assets/town/):
  http://localhost:5174/docs/towers.html
"""
import html
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")
P = lambda *a: os.path.join(ROOT, *a)
prog = json.load(open(P("src", "data", "seed", "programme.json"), encoding="utf-8"))
years = {y["id"]: y["name"] for y in json.load(open(P("src", "data", "seed", "years.json"), encoding="utf-8"))}

LOOK = {
    # niveau 1 simple (2026-12-14) : grandes formes lisses, 2-3 éléments seulement
    "maths": "Un grand signe √ en pierre indigo bordée d’or",
    "physique": "Centre spatial : tour de lancement blanc et marine, radar, fusée",
    "chimie": "Laboratoire : tour sarcelle, grande fiole verte, enseigne « NaOH »",
    "sciphys": "Centre spatial (collège et 1ère : physique-chimie en une tour)",
    "svt": "Hôpital rouge et blanc, grand croissant rouge (الهلال الأحمر), héliport",
    "arabe": "بيت الشعر : la tente bédouine noire en poils, rayures blanches, sadou rouge, calame doré",
    "francais": "Tour inspirée de la tour Eiffel, bronze doré, plume de stylo au sommet",
    "anglais": "Tour-horloge en brique rouge, cabine téléphonique (inchangée)",
    "philo": "Agora : temple rond à colonnes, dôme en terre cuite, chouette",
    "histoire": "Inspirée de l’amphithéâtre d’El Jem, arcades, sablier doré",
    "geographie": "Tour ronde sarcelle portant un grand globe dans un anneau d’or",
    "islamique": "Dar al-Hikma : tour de pierre, arc outrepassé, zellige, toit vert, croissant",
    "civique": "Hôtel de ville à colonnes, dôme rouge, drapeau tunisien",
    "informatique": "Atelier de robots : tour sarcelle coiffée d’une tête de robot",
    "technologie": "Machine-tour : engrenages dorés, piston et bielle rouges, clé géante au sommet",
    "mecanique": "Usine mécanique (Génie mécanique, Bac et 3ème Technique)",
    "electrique": "Bobine Tesla : base transformateur, bobine de cuivre, sphère et arcs électriques, ampoule",
    "algo": "Atelier de robots (même tour que l’informatique)",
    "sti": "Data center marine aux bandes lumineuses bleues, parabole",
    "economie": "Halle du marché, auvent rayé, balance dorée",
    "gestion": "Banque à colonnes, porte de coffre-fort, pièces d’or",
    "biologie": "Centre de médecine du sport, cœur rouge et ligne de pouls",
    "sport": "Centre d’entraînement, piste rouge en spirale, médaille d’or",
}

use = {k: [] for k in prog["towers"]}
for y, items in prog["years"].items():
    for k, c, *e in items:
        use[k].append((y, c, bool(e)))


def fmt(c):
    return str(int(c)) if c == int(c) else str(c)


def img(k, l0):
    name = f"building_tower_{k}{'_l0' if l0 else ''}.webp"
    if not os.path.exists(P("src", "assets", "town", name)):
        return '<div class="missing">pas encore</div>'
    return f'<img src="../src/assets/town/{name}" alt="" loading="lazy">'


cards = []
for i, (k, t) in enumerate(prog["towers"].items(), 1):
    chips = "".join(
        f'<li class="{"big" if c >= 3 else ""}"><span>{html.escape(years.get(y, y))}</span><b>coef {fmt(c)}{"*" if e else ""}</b></li>'
        for y, c, e in use[k]
    )
    n = len(use[k])
    cards.append(f"""<article id="{k}">
<div class="art"><span class="n">{i:02d}</span>
  <figure class="l0">{img(k, True)}<figcaption>Niveau 0 · vieille tour</figcaption></figure>
  <figure class="l1">{img(k, False)}<figcaption>Restaurée</figcaption></figure>
</div>
<div class="meta"><h2><bdi dir="rtl" class="ar">{t["ar"]}</bdi><span class="fr">{t["fr"]}</span></h2>
<p class="look">{LOOK.get(k, "")}</p>
<p class="cnt">{n} filière{"s" if n > 1 else ""} · <code>tour-{k}</code></p>
<details><summary>Dans quels programmes ?</summary><ul class="chips">{chips}</ul></details></div></article>""")

nav = "".join(f'<a href="#{k}">{t["fr"]}</a>' for k, t in prog["towers"].items())
doc = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tours des matières</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;900&family=Rubik:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{{--bg:#f6f3ea;--card:#fff;--ink:#14323d;--muted:#5d7178;--brand:#0f6e74;--navy:#1d2b5c;--line:#e4dfd1}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font-family:Rubik,system-ui,sans-serif}}
header{{background:linear-gradient(135deg,#0d4f57,#0f6e74);color:#fff;padding:40px 16px 32px;text-align:center}}
header h1{{font:900 clamp(28px,5vw,44px)/1.1 Cairo,sans-serif;margin:0 0 8px}}header p{{margin:0 auto;max-width:680px;opacity:.85}}
.stats{{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}}.stats span{{background:#ffffff1f;border-radius:999px;padding:6px 14px;font-weight:500}}
.toggle{{margin-top:16px;display:inline-flex;background:#ffffff1f;border-radius:999px;padding:4px}}
.toggle button{{border:0;background:transparent;color:#fff;font:500 14px Rubik;padding:7px 14px;border-radius:999px;cursor:pointer;min-height:36px}}
.toggle button[aria-pressed=true]{{background:#fff;color:var(--brand)}}
nav{{position:sticky;top:0;z-index:5;background:#f6f3eaee;backdrop-filter:blur(8px);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;gap:6px;overflow-x:auto}}
nav a{{flex:none;text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:14px}}nav a:hover{{border-color:var(--brand);color:var(--brand)}}
main{{max-width:1240px;margin:24px auto 48px;padding:0 16px;display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}}
article{{background:var(--card);border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgb(15 110 116/.10);border:1px solid var(--line);scroll-margin-top:70px}}
.art{{position:relative;display:grid;grid-template-columns:1fr 1fr;background:radial-gradient(80% 70% at 50% 60%,#e9f4ef,#d7e7e4)}}
figure{{margin:0;position:relative;aspect-ratio:3/4;display:flex;flex-direction:column}}
figure.l0{{background:linear-gradient(#0000,#c9b99a33)}}
figure img{{flex:1;min-height:0;width:100%;object-fit:contain;transition:transform .3s}}figure:hover img{{transform:scale(1.05) translateY(-4px)}}
figcaption{{text-align:center;font-size:12px;font-weight:500;color:var(--muted);padding:0 4px 10px}}
figure.l0 figcaption{{color:#8a6a3a}}
.missing{{flex:1;display:grid;place-items:center;color:var(--muted);font-size:13px}}
body.only-l0 .art,body.only-l1 .art{{grid-template-columns:1fr}}body.only-l0 figure.l1,body.only-l1 figure.l0{{display:none}}
.n{{position:absolute;z-index:1;top:12px;inset-inline-start:12px;background:var(--navy);color:#fff;font:700 13px Rubik;border-radius:999px;padding:3px 9px}}
.meta{{padding:14px 16px 16px}}h2{{margin:0;display:flex;flex-direction:column;gap:2px}}
.ar{{font:900 24px/1.3 Cairo,sans-serif;color:var(--brand)}}.fr{{font:700 15px Rubik;color:var(--ink)}}
.look{{color:var(--muted);font-size:14px;margin:8px 0}}.cnt{{font-size:13px;color:var(--muted);margin:0 0 6px}}code{{background:#f0ede4;border-radius:6px;padding:1px 6px}}
summary{{cursor:pointer;font-size:14px;font-weight:500;color:var(--brand);padding:6px 0}}
.chips{{list-style:none;padding:0;margin:6px 0 0;display:flex;flex-direction:column;gap:4px}}
.chips li{{display:flex;justify-content:space-between;gap:8px;font-size:13px;background:#f6f3ea;border-radius:10px;padding:5px 10px}}
.chips li span{{font-family:Cairo,sans-serif;direction:rtl}}.chips li.big{{background:#eaf7d8}}.chips b{{white-space:nowrap}}
footer{{text-align:center;color:var(--muted);font-size:13px;padding:0 16px 40px}}
</style></head><body>
<header><h1>Tours des matières · أبراج المواد</h1>
<p>Une tour par matière d’examen du programme tunisien. Au niveau 0 c’est une vieille tour abîmée ; l’élève la restaure en travaillant la matière.</p>
<div class="stats"><span>{len(prog["towers"])} tours</span><span>{len(prog["years"])} filières</span><span>coef ≥ 3 → tour 2 × 2</span></div>
<div class="toggle" role="group" aria-label="Affichage">
<button data-v="both" aria-pressed="true">Les deux</button><button data-v="l0" aria-pressed="false">Niveau 0</button><button data-v="l1" aria-pressed="false">Restaurées</button></div></header>
<nav>{nav}</nav>
<main>{"".join(cards)}</main>
<footer>Généré par <code>scripts/build-towers-gallery.py</code> · source <code>src/data/seed/programme.json</code> · images <code>src/assets/town/building_tower_*[_l0].webp</code> · * coefficient estimé</footer>
<script>
document.querySelectorAll('.toggle button').forEach(b=>b.onclick=()=>{{
  document.querySelectorAll('.toggle button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  document.body.className=b.dataset.v==='both'?'':'only-'+b.dataset.v;
}});
</script>
</body></html>"""
open(P("docs", "towers.html"), "w", encoding="utf-8").write(doc)
print("docs/towers.html written")
