"""
Bring src/data/seed/subjects.json + years.json in line with the official exam
programme (src/data/seed/programme.json).

  python -P scripts/sync-programme-seed.py          # report only
  python -P scripts/sync-programme-seed.py --write  # apply

- adds the years the seed lacked (3ème and Bac Sport);
- for every year, adds the exam subjects the seed lacked (new ids
  `subj-<year>-<tower>`), sets `coef` on every exam subject, keeps every
  existing id (chapters, sessions, homeworks… point at them);
- fixes two known errors: 2ème Lettres has no philosophy (it starts in 3ème),
  and Bac Lettres maths/SVT are options;
- never deletes anything else — subjects outside the programme are reported.
"""
import json
import os
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..", "src", "data", "seed")
P = lambda n: os.path.join(ROOT, n)
prog = json.load(open(P("programme.json"), encoding="utf-8"))
years = json.load(open(P("years.json"), encoding="utf-8"))
subjects = json.load(open(P("subjects.json"), encoding="utf-8"))
WRITE = "--write" in sys.argv

# ---- seed name → tower key(s) -------------------------------------------------
NAME_TO_TOWERS = {
    "رياضيات": ["maths"], "Maths": ["maths"],
    "علوم فيزيائية": ["physique"], "Physique": ["physique"],
    "علوم الحياة والأرض": ["svt"], "SVT": ["svt"],
    "عربية": ["arabe"], "Arabe": ["arabe"],
    "فرنسية": ["francais"], "Français": ["francais"],
    "أنڤليزية": ["anglais"], "Anglais": ["anglais"],
    "فلسفة": ["philo"],
    "تاريخ": ["histoire"], "جغرافيا": ["geographie"], "تاريخ وجغرافيا": ["histoire", "geographie"],
    "تربية إسلامية": ["islamique"], "تفكير إسلامي": ["islamique"], "تفكير اسلامي": ["islamique"],
    "تربية مدنية": ["civique"],
    "إعلامية": ["informatique"], "Informatique": ["informatique"],
    "تكنولوجيا": ["technologie"], "ميكانيك": ["technologie"], "كهرباء": ["technologie"], "Mécanique": ["technologie"], "Electrique": ["technologie"],
    "Programmation": ["algo"], "Algorithmique": ["algo"], "خوارزميات وبرمجة": ["algo"],
    "STI": ["sti"], "أنظمة وتكنولوجيات المعلومات": ["sti"],
    "اقتصاد": ["economie"], "Économie": ["economie"],
    "تصرّف": ["gestion"], "Gestion": ["gestion"],
    "علوم بيولوجية": ["biologie"], "اختصاص رياضي": ["sport"],
}


def bare(name):
    i = name.find(" - ")
    return name[i + 3 :] if i > 0 else name


def prefix(year_id):
    for s in subjects:
        if s["yearId"] == year_id and " - " in s["name"]:
            return s["name"][: s["name"].find(" - ")]
    return None


log = []

# ---- 1. years -----------------------------------------------------------------
NEW_YEARS = [
    {"id": "y-3-sport", "name": "ثالثة ثانوي — رياضة", "cycle": "secondaire", "level": "ثالثة ثانوي", "section": "رياضة", "order": 1206},
    {"id": "y-bac-sport", "name": "باك — رياضة", "cycle": "bac", "level": "باك", "section": "رياضة", "order": 2006},
]
have = {y["id"] for y in years}
years_changed = False
# keep the existing naming style of the seed
sample = next((y for y in years if y["id"] == "y-3-math"), None)
for y in NEW_YEARS:
    if y["id"] not in have:
        if sample and "—" not in sample["name"]:
            y["name"] = y["name"].replace(" — ", " ")
        years.append(y)
        years_changed = True
        log.append(f"+ year {y['id']} ({y['name']})")

# ---- 2. fixes -----------------------------------------------------------------
before = len(subjects)
subjects = [s for s in subjects if s["id"] != "subj-2-lettres-philosophie"]
if len(subjects) < before:
    log.append("- subj-2-lettres-philosophie (no philosophy in 2ème)")
for s in subjects:
    if s["id"] == "subj-bac-lettres-sciences-de-la-vie-et-de-la-terre" and s["category"] != "optionnelle":
        s["category"] = "optionnelle"
        log.append("~ Bac Lettres SVT → optionnelle")

# ---- 3. subjects per year -----------------------------------------------------
BAC_PREFIX = {"y-bac-sport": "Bac Sport"}
for year_id, items in prog["years"].items():
    coef = {k: c for k, c, *_ in items}
    ys = [s for s in subjects if s["yearId"] == year_id]
    covered = set()
    for s in ys:
        if s.get("category") == "optionnelle":
            continue
        towers = NAME_TO_TOWERS.get(bare(s["name"]))
        if not towers:
            if "مع وائل" not in s["name"]:
                log.append(f"? {year_id}: '{s['name']}' is not an exam subject of the programme (kept)")
            continue
        # 3ème Sciences de l'informatique: the seed's « إعلامية » is the section's Algorithmique & programmation
        if towers == ["informatique"] and "informatique" not in coef and "algo" in coef:
            towers = ["algo"]
        exam = [t for t in towers if t in coef]
        if exam:
            s["coef"] = round(sum(coef[t] for t in exam), 2)
            covered.update(exam)
    order = max([s.get("order", 0) for s in ys] + [0]) + 1
    pre = BAC_PREFIX.get(year_id) or (prefix(year_id) if year_id.startswith("y-bac") else None)
    missing = [k for k, *_ in items if k not in covered]
    # histoire + géographie missing together → one « تاريخ وجغرافيا » subject, like the seed
    if "histoire" in missing and "geographie" in missing:
        missing = [k for k in missing if k not in ("histoire", "geographie")] + ["hg"]
    for k in missing:
        if k == "hg":
            ar, c, slug = "تاريخ وجغرافيا", coef["histoire"] + coef["geographie"], "histoire-geographie"
        else:
            ar, c, slug = prog["towers"][k]["ar"], coef[k], k
        name = f"{pre} - {ar}" if pre else ar
        subj = {"id": f"subj-{year_id[2:]}-{slug}", "yearId": year_id, "name": name, "order": order, "category": "principale" if c >= 3 else "secondaire", "coef": round(c, 2)}
        order += 1
        subjects.append(subj)
        log.append(f"+ {year_id}: {name} (coef {subj['coef']})")

print("\n".join(log))
print(f"\n{len(log)} changes; subjects {before} → {len(subjects)}")
if WRITE:
    if years_changed:  # the years file is hand-formatted: rewrite it only when a year was added
        json.dump(years, open(P("years.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    json.dump(subjects, open(P("subjects.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("written")
