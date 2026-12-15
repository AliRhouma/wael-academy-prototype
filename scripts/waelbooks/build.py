"""
Build the Wael books list for the town's Shop (`src/features/map/books/waelBooks.json`) from the
waeldocuments.com catalogue (WooCommerce Store API, the « nos-livres » category).

    curl -sL "https://waeldocuments.com/wp-json/wc/store/v1/products?per_page=100&page=N" -o pN.json   (N = 1..3)
    python -I scripts/waelbooks/build.py p1.json p2.json p3.json > src/features/map/books/waelBooks.json

Each book: id, code (« MMy »), title (cleaned), price / old price in dinars, in stock, the shelves it sits on
(the student year ids of `programme.json`, plus « y-6 » and « reo »), its subject (which Scenario book art),
its kind (cours / devoirs / épreuves / trimestre / pack / concours), print (couleurs / noir) and its page
images (paths under wp-content/uploads/, the first one is the cover).
"""
import html
import json
import re
import sys
import urllib.parse as u

books = []
for f in sys.argv[1:]:
    books += json.load(open(f))
books = [b for b in books if any(c["slug"] == "nos-livres" for c in b["categories"])]

SHELF = {
    "6eme-annee": "y-6", "7eme-annee": "y-7", "8eme-annee": "y-8", "9eme-annee": "y-9", "1ere-annee": "y-1",
    "2eme-annee-eco": "y-2-eco", "2eme-annee-informatique": "y-2-info", "2eme-annee-lettres": "y-2-lettres",
    "2eme-annee-science": "y-2-sci",
    "3eme-annee-eco": "y-3-eco", "3eme-annee-informatique": "y-3-info", "3eme-annee-lettres": "y-3-lettres",
    "3eme-annee-math": "y-3-math", "3eme-annee-science": "y-3-sci", "3eme-annee-technique": "y-3-tech",
    "reorientation": "reo",
}
BAC = {
    "bac-sciences-experimentales": "y-bac-sci", "bac-mathematique": "y-bac-math", "bac-technique": "y-bac-tech",
    "bac-informatique": "y-bac-info", "bac-economie-et-gestion": "y-bac-eco", "bac-lettres": "y-bac-lettres",
    "bac-sport": "y-bac-sport",
}

# the subject: the title says it first, the categories next (order matters)
SUBJECT_WORDS = [
    ("pack", r"\bpack\b"),
    ("langues", r"allemand|italien|espagnol|chinois"),
    ("dessin", r"التربية التشكيلية|dessin"),
    ("philo", r"فلسفة"),
    ("islam", r"تفكير ?[إا]سلامي"),
    ("histgeo", r"تاريخ|جغرافيا"),
    ("arabe", r"عربي"),
    ("anglais", r"anglais|english"),
    ("francais", r"fran[çc]ais"),
    ("svt", r"\bsvt\b|biologiques"),
    ("tech", r"m[ée]canique|electrique|électrique"),
    ("info", r"informatique|algorithme|\bsti\b"),
    ("physique", r"physique|\bphy\b"),
    ("math", r"maths?\b|math[ée]matique"),
    ("eco", r"[ée]conomie"),
    ("gestion", r"gestion"),
]


def clean(name: str) -> tuple[str, str]:
    name = html.unescape(name).replace(" ", " ")
    m = re.match(r"\s*\[([^\]]+)\]\s*", name)
    code = m.group(1).strip() if m else ""
    title = name[m.end():] if m else name
    title = re.sub(r"^[\s\-–]+", "", title)
    title = re.sub(r"\s*\((noir|couleurs?|coulerus|Couleurs|بالألوان)\)\s*", " ", title, flags=re.I)
    title = re.sub(r"\(noir\)", "", title)
    title = re.sub(r"\s+", " ", title).strip(" -–")
    return code.replace("new", "").replace("NEW", ""), title


out = []
for b in books:
    cats = [u.unquote(c["slug"]) for c in b["categories"]]
    code, title = clean(b["name"])
    low = html.unescape(b["name"]).lower()

    shelves = sorted({SHELF[c] for c in cats if c in SHELF})
    if not shelves or shelves == ["reo"] and False:
        pass
    if not any(s.startswith(("y-1", "y-2", "y-3", "y-6", "y-7", "y-8", "y-9")) for s in shelves):
        shelves = sorted(set(shelves) | {BAC[c] for c in cats if c in BAC})
    # 3L1 / 3L2 also sit in « bac-lettres » by mistake: a 3ème book stays on its 3ème shelf
    if any(s.startswith("y-3") for s in shelves):
        shelves = [s for s in shelves if not s.startswith("y-bac")]

    concours = bool(re.match(r"[69]C\d", code))
    trimestre = not concours and any(c.startswith(("college-", "1ere-annee", "2eme-annee", "3eme-annee")) or c in ("7eme-annee", "8eme-annee", "9eme-annee") for c in cats)
    subject = None
    if concours:
        subject = "concours"
    elif trimestre:
        subject = "trimestre"
    else:
        for s, rx in SUBJECT_WORDS:
            if re.search(rx, low, flags=re.I):
                subject = s
                break
        if subject is None:
            joined = " ".join(cats)
            for s, rx in SUBJECT_WORDS:
                if re.search(rx, joined, flags=re.I):
                    subject = s
                    break
    subject = subject or "trimestre"

    if subject == "pack":
        kind = "pack"
    elif concours:
        kind = "concours"
    elif re.search(r"[ée]preuves|المناظرات|الامتحانات", low):
        kind = "epreuves"
    elif re.search(r"devoirs|فروض", low) and not trimestre:
        kind = "devoirs"
    elif trimestre:
        kind = "trimestre"
    else:
        kind = "cours"

    tri = None
    m = re.search(r"trimestre ?(\d)|(\d)(?:er|e|ème)? trimestre|الثلاثي (الأول|الثاني|الثالث)", title, flags=re.I)
    if m:
        tri = int(m.group(1) or m.group(2) or {"الأول": 1, "الثاني": 2, "الثالث": 3}[m.group(3)])

    color = "noir" if re.search(r"noir", low) else ("couleurs" if re.search(r"couleur|coulerus|بالألوان", low) else None)
    price = int(b["prices"]["price"]) / 1000
    regular = int(b["prices"]["regular_price"]) / 1000
    pages = [i["src"].replace("https://waeldocuments.com/wp-content/uploads/", "") for i in b["images"]]

    row = {
        "id": b["id"],
        "code": code,
        "title": title,
        "price": price,
        "shelves": shelves,
        "subject": subject,
        "kind": kind,
        "pages": pages,
        "url": b["permalink"].replace("https://waeldocuments.com/", ""),
    }
    if regular > price:
        row["was"] = regular
    if not b["is_in_stock"]:
        row["out"] = True
    if color:
        row["print"] = color
    if tri:
        row["tri"] = tri
    out.append(row)

json.dump(out, sys.stdout, ensure_ascii=False, separators=(",", ":"))
