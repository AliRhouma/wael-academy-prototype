"""
Fill src/data/seed/chapters.json with the chapters of the official Tunisian programme,
for every year and matière of the town (7ème → Bac).

  python3 -I scripts/seed-programme-chapters.py          # report only
  python3 -I scripts/seed-programme-chapters.py --write  # apply + write docs/programme-chapitres.md

Source: ~/Projects/Doc project/programme-tunisie/parts/03 … 13 (ministry programmes, CNP manuals,
Bac 2025 papers). Only what those documents state; what they lack is listed in GAPS.

One block = the years that share the list, the tower, the chapters in programme order.
  "@id"          an existing chapter, kept with its name (lessons, exams… point at its id)
  "@id = Nom"    an existing chapter, renamed to the programme's title
A chapter gets `tower` only where one subject feeds two towers of the town
(sciences physiques → physique / chimie, histoire-géographie → histoire / geographie).
Running it again changes nothing.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SEED = os.path.join(HERE, "..", "src", "data", "seed")
load = lambda n: json.load(open(os.path.join(SEED, n), encoding="utf-8"))
programme, subjects, chapters, years = load("programme.json"), load("subjects.json"), load("chapters.json"), load("years.json")
WRITE = "--write" in sys.argv

# matière (without its « Bac X - » prefix) → the towers it feeds
TOWERS = {
    "رياضيات": ["maths"], "Maths": ["maths"],
    "علوم فيزيائية": ["physique", "chimie", "sciphys"], "Physique": ["physique", "chimie", "sciphys"],
    "علوم الحياة والأرض": ["svt"], "SVT": ["svt"],
    "عربية": ["arabe"], "Arabe": ["arabe"], "فرنسية": ["francais"], "Français": ["francais"], "أنڤليزية": ["anglais"], "Anglais": ["anglais"],
    "فلسفة": ["philo"], "تاريخ وجغرافيا": ["histoire", "geographie"], "تاريخ": ["histoire"], "جغرافيا": ["geographie"],
    "تربية إسلامية": ["islamique"], "تفكير إسلامي": ["islamique"], "تفكير اسلامي": ["islamique"], "تربية مدنية": ["civique"],
    "إعلامية": ["informatique"], "Informatique": ["informatique"], "Algorithmique": ["algo"], "Programmation": ["programmation"],
    "تكنولوجيا": ["technologie"], "ميكانيك": ["mecanique"], "Mécanique": ["mecanique"], "كهرباء": ["electrique"], "Electrique": ["electrique"],
    "STI": ["sti"], "أنظمة وتكنولوجيات المعلومات": ["sti"], "اقتصاد": ["economie"], "Économie": ["economie"], "تصرّف": ["gestion"], "Gestion": ["gestion"],
    "علوم بيولوجية": ["biologie"], "اختصاص رياضي": ["sport"],
}

COLLEGE = ["7", "8", "9"]
BAC_NL = ["bac-sci", "bac-math", "bac-tech", "bac-info", "bac-eco"]  # toutes sections sauf Lettres
SEC3_NL = ["3-math", "3-sci", "3-tech", "3-info", "3-eco"]
SEC2 = ["2-sci", "2-info", "2-lettres", "2-eco"]

B = []


def block(ys, tower, text, key=None):
    B.append((ys if isinstance(ys, list) else [ys], tower, [l.strip() for l in text.strip().split("\n") if l.strip()], key))


# =============================== Collège (partie 3) ===============================
block("7", "maths", """
الأعداد الصحيحة الطبيعية
@ch-7-fractions = الأعداد العشرية – الأعداد الكسرية
@ch-7-proportionnalite = التناسب
أنشطة في الجبر
الإحصاء والاحتمالات
التعامد والتوازي
الزوايا
التناظر المحوري
المثلثات
رباعيات الأضلاع
الموشور القائم – الأسطوانة الدائرية القائمة
""")
block("8", "maths", """
أنشطة في الحساب، قابلية القسمة على 8
مجموعة الأعداد الصحيحة النسبية
الجمع والطرح والضرب في ℤ
@ch-8-rationnels = الأعداد الكسرية
الجمع والطرح في مجموعة الأعداد الكسرية
الضرب والقسمة في مجموعة الأعداد الكسرية
القوى في مجموعة الأعداد الكسرية
معادلات من الدرجة الأولى ذات مجهول واحد
التناسب
أنشطة حول الإحصاء والاحتمالات
التناظر المركزي
الزوايا الحاصلة عن تقاطع مستقيم مع مستقيمين متوازيين
المثلثات المتقايسة
رباعيات الأضلاع
الهرم والمخروط والكرة
التوازي في الفضاء
@ch-8-pythagore = مبرهنة بيتاغور
""")
block("9", "maths", """
التعداد والحساب
مجموعة الأعداد الحقيقية ℝ
العمليات في مجموعة الأعداد الحقيقية
القوى في مجموعة الأعداد الحقيقية
الترتيب والمقاربة
الجذاءات المعتبرة والعبارات الجبرية
@ch-9-equations = المعادلات والمتراجحات من الدرجة الأولى
الإحصاء والاحتمالات
التعيين في المستوي
@ch-9-thales = مبرهنة طالس وتطبيقاتها
@ch-9-trigonometrie = العلاقات القياسية في المثلث القائم
أنشطة حول الرباعيات
التعامد في الفضاء
""")
block("7", "sciphys", """
المادة في المحيط
الماء في الطبيعة
الغلاف الجوي للأرض
الهواء ومكوناته
تلوث الهواء
طبقة الأوزون
الحجم – الكتلة
الحالات الفيزيائية للمادة
دورة الماء في الطبيعة
المغانط
التيار الكهربائي
""")
block("8", "sciphys", """
تراص المادة
محاليل الماء
بنية المادة
الطقس
دور الهواء في الاحتراق
توزيع التيار الكهربائي في دارة متفرعة: قانون العقد
التوتر الكهربائي
الملاءمة بين ثنائي قطب مولد وثنائي قطب متقبل
مفهوم الرؤية
الخاصيات البصرية للأوساط
الانتشار المستقيمي للضوء
""")
block("9", "sciphys", """
التيار الكهربائي المتغير
الكهرباء المنزلية
الكهرباء الساكنة
الذرة والاحتراق
الرموز الكيميائية
المحاليل الشاردية
المحاليل الحامضية
المحاليل القلوية
المحاليل المتعادلة
انعكاس الضوء
انكسار الضوء
الأضواء المرئية والضوء الأبيض
""")
block("7", "svt", """
دراسة وسط بيئي محلي
تنوع الأوساط البيئية
الصخور
التربة وعلاقاتها بالكائنات الحية
تنوع الفقريات وتصنيفها
تنوع اللافقريات وتصنيفها
تنوع النباتات الزهرية وتصنيفها
تنوع الكائنات الدقيقة
الخلية: الوحدة التركيبية للكائنات الحية
دور الإنسان في المحافظة على التنوع البيولوجي
""")
block("8", "svt", """
التغذية المعدنية عند النبات الأخضر
التغذية الكربونية عند النبات الأخضر
التكاثر والنمو عند النبات الأخضر
الفلاحة البيولوجية
التغذية عند الحيوانات: تنوع الأنظمة الغذائية
التكاثر عند الحيوانات: مثال الطيور
النمو المتواصل عند حيوان ثديي
العلاقات الغذائية بين الكائنات الحية
التوازن البيئي
""")
block("9", "svt", """
مفهوم وظيفة الاتصال
دراسة حركة انعكاسية
دراسة إحساس شعوري: الإبصار
الحاجيات الغذائية للإنسان
الهضم
الدم والدوران
التنفس
الإخراج
التكاثر والصحة الإنجابية
""")
block("7", "arabe", """
الأسرة
المدرسة
الحي
تونس الجميلة
الأطفال في العالم
حكايات وأساطير
@ch-7-ar-mutalaa
@ch-7-ar-qawaid
@ch-7-ar-intaj
""")
block("8", "arabe", """
المدينة والريف
الطبيعة
الثقافة والترفيه
أعلام ومشاهير
أحلام ومطامح
قواعد اللغة
الإنتاج الكتابي
""")
block("9", "arabe", """
العمل
المرأة في المجتمعات المعاصرة
من شواغل عالمنا المعاصر
الفنون
الترسل
قواعد اللغة
الإنتاج الكتابي
""")
block("7", "francais", """
En famille
Les secrets de la nature
Histoires réelles, histoires imaginaires
Vivre en ville, vivre à la campagne
Nos amis les animaux
""")
block("8", "francais", """
Les années collège
Voyages et découvertes
Lectures inoubliables
Allons voir un spectacle
Les amis de la nature
""")
block("9", "francais", """
Portraits et comportements
Exploits et performances
Musiques pour tous les goûts
Métiers d'hier, métiers d'aujourd'hui
Enfants de tous les pays
""")
block(["7", "8"], "anglais", """
Family life
Free time and entertainment
Relations with peers
Civility
Health
Education
Environmental issues
Services
""", "college-anglais")
block("9", "anglais", """
Family Life
Education
Health and Environment
Services
Entertainment
Civility
""")
block("7", "histoire", """
الحضارات القديمة في الشرق وفي بلاد الإغريق
البلاد التونسية في العهدين البوني والروماني
نشأة الحضارة العربية الإسلامية وتطورها
""")
block("7", "geographie", """
خرائط من العالم
مشاهد حضرية ومشاهد ريفية
""")
block("8", "histoire", """
العالم العربي الإسلامي من القرن 12 م إلى القرن 16 م
أوروبا الغربية من عصر النهضة إلى الثورة الصناعية
البلاد التونسية من الحكم العثماني إلى انتصاب الحماية الفرنسية
""")
block("8", "geographie", """
خريطة التفاوت في التقدم في العالم
نماذج من العالم المتقدم
نماذج من العالم النامي
""")
block("9", "histoire", """
تونس والعالم من الحرب العالمية الأولى إلى الحرب العالمية الثانية
العالم بعد الحرب العالمية الثانية
استقلال بلدان المغرب العربي
""")
block("9", "geographie", """
المغرب العربي
البلاد التونسية
""")
block(COLLEGE, "islamique", """
قل آمنت بالله ثم استقم
بل الله فاعبد وكن من الشاكرين
وأحسن كما أحسن الله إليك
ولا تبغ الفساد في الأرض
""", "college-islamique")
block("7", "civique", """
العيش في العائلة
العيش في المدرسة
العيش في المجتمع
""")
block("8", "civique", """
الطفل مشاركا في الحياة العامة
المشاركة بالانخراط في التنظيمات
المشاركة من خلال الانتخابات
""")
block("9", "civique", """
الإطار العام للمواطنة
الحرية والمسؤولية
الحق والواجب
المساواة والتسامح
""")
block(["7", "8"], "informatique", """
الحاسوب ونظام التشغيل
استغلال البرمجيات
الإنترنت
مشروع
""", "college-informatique")
block("9", "informatique", """
الحاسوب ونظام التشغيل
المجدول
الإنترنت
مشروع
""")
block("7", "technologie", """
المحيط التكنولوجي
دورة حياة المنتج
التعبير عن الحاجة والتعبير الوظيفي
المواد المستعملة
التحكم في جهاز تقني
التغذية الكهربائية في جهاز تقني
الحماية في جهاز تقني
التقبل في جهاز تقني
التواصل: الرسوم المقننة
الرسم البياني لدارة كهربائية
""")
block("8", "technologie", """
التعبير الوظيفي
المواد المستعملة: اللدائن
التحكم عن بعد
الحماية في جهاز تقني
التقبل في جهاز تقني
التواصل: التعبير البياني
الدارة المطبوعة
""")
block("9", "technologie", """
التعبير الوظيفي
التحكم في التوقيت لجهاز تقني
طرق المحافظة على المحيط
التواصل: التعبير البياني
الروابط الميكانيكية
التواصل: الإشارة الكهربائية
التواصل: الإشهار
تقنيات الإنجاز
""")

# =============================== 1ère secondaire (partie 4) ===============================
block("1", "maths", """
Les angles
Théorème de Thalès et sa réciproque
Rapports trigonométriques ; relations métriques dans le triangle rectangle
Vecteurs et translations
Somme de deux vecteurs ; vecteurs colinéaires
Activités dans un repère
Quart de tour
Sections planes d'un solide
Activités numériques I
Activités numériques II
Activités algébriques
Fonctions linéaires
Équations et inéquations du premier degré à une inconnue
Fonctions affines
Systèmes de deux équations à deux inconnues
Exploitation de l'information (statistiques)
""")
block("1", "sciphys", """
Électricité
Propriétés de la matière
Forces, mouvements, pression
Énergie et contrôle
Optique
La Terre et l'Univers
Constitution et structure de la matière
Les solutions
Réaction chimique
Chimie organique : les hydrocarbures
""")
block("1", "svt", """
Nutrition minérale des végétaux
Nutrition carbonée des végétaux
Multiplication végétative
Diversité du monde microbien
Défense de l'organisme
Étude d'un paysage géologique local
Exploitation d'une roche locale
""")
block("1", "technologie", """
Fonctionnement d'un système technique
Définition graphique d'un produit
Sollicitations simples
Fonctions électroniques
Fonctions logiques de base
Dessin d'ensemble et liaisons
""")
block("1", "informatique", """
Création des objets 3D
Initiation à la programmation Python
Initiation à la robotique : la carte ESP32
""")
block("1", "arabe", """
شعر الغزل في القرن الأول الهجري
من أشكال القص القديم: الحكاية المثلية
الشعر العربي المعاصر: الشعر الوطني
من أشكال القص العربي المعاصر: الأقصوصة
""")
block("1", "francais", """
Module 1 : Rencontres
Module 2 : Scènes de la vie en France
Module 3 : Jeunesse(s) sans frontières
Module 4 : La société de consommation
Module 5 : Sauvons la planète Terre
Module 6 : Progrès et bonheur
""")
block("1", "anglais", """
Family life and relationships
Science and technology
Social problems
Communicating with others
Social life
Education
Professional life
Attitudes and values
Rights and duties
Ecology
Media and arts
""")
block("1", "histoire", """
قرطاج قطب حضاري في المتوسط
القيروان وتونس مركزا إشعاع للحضارة العربية الإسلامية
البلاد التونسية من الإصلاح إلى التحديث
""")
block("1", "geographie", """
الإنسان يعمر الأرض
الإنسان يستثمر الموارد الطبيعية
الإنسان والأوساط الطبيعية
""")
block("1", "islamique", """
أركان العقيدة الإسلامية
التوحيد
النبوة
الاجتهاد
الأسرة
الحوار والتكامل بين الأجيال
العمل
""")

# =============================== 2ème secondaire (parties 5, 6, 13) ===============================
block(["2-sci", "2-info"], "maths", """
Calcul dans ℝ
Problèmes du 1er degré et du second degré
Notion de polynômes
Arithmétique
Calcul vectoriel
Barycentre
Translations
Homothéties
Rotations
Suites arithmétiques
Suites géométriques
Généralités sur les fonctions
Fonctions de référence
Trigonométrie et mesure des grandeurs
Géométrie analytique
Droites et plans de l'espace
Parallélisme dans l'espace
Orthogonalité dans l'espace
Statistiques
""", "2-maths")
block("2-lettres", "maths", """
Pourcentages
Suites arithmétiques – Suites géométriques
Équations et inéquations. Systèmes d'équations
Fonctions
Statistiques
""")
block("2-eco", "maths", """
Les pourcentages
Proportion
Suites arithmétiques – Suites géométriques
Statistiques et dénombrement
Problèmes du premier degré à une inconnue
Problèmes du premier degré à deux ou trois inconnues
Problèmes du second degré
Exemples de fonctions de référence
""")
block("2-sci", "physique", """
Puissance et énergie électrique
Conductibilité électrique
Récepteurs passifs (1)
Récepteurs passifs (2)
Récepteurs actifs
Le dipôle générateur
Adaptation — loi de Pouillet
Le courant alternatif
Systèmes et interactions mécaniques
Équilibre d'un solide soumis à trois forces
Équilibre d'un solide autour d'un axe fixe
Mouvement du point matériel
Pression en un point d'un liquide
Poussée d'Archimède
Énergie cinétique
Énergie potentielle
Énergie thermique
Travail et puissance
Réflexion de la lumière
Réfraction de la lumière
Gravitation universelle
Pression atmosphérique
""")
block("2-sci", "chimie", """
Un modèle de l'atome
L'élément chimique
Répartition des électrons d'un atome
De l'atome aux édifices chimiques
Classification périodique des éléments chimiques
Les électrolytes
Dissolution et précipitation des électrolytes
Tests d'identification de quelques ions
Solutions aqueuses d'acide
Solutions aqueuses de base
Ionisation propre de l'eau pure
Notion de pH
Acides et bases, forts et faibles
Réaction d'un acide fort avec une base forte
Structure et nomenclature des hydrocarbures aliphatiques
Réactions des hydrocarbures aliphatiques
Polymères synthétiques et polymères naturels
Matières plastiques et environnement
""")
block("2-info", "physique", """
Puissance et énergie électriques
Conductibilité électrique
Caractéristiques des dipôles passifs et actifs
La diode
Le transistor
Courant alternatif
Forces et équilibre
Mouvements d'un point matériel
Pression
Énergies cinétique, potentielle et thermique
Travail et puissance
Réflexion de la lumière
Réfraction de la lumière
""")
block("2-info", "chimie", """
Un modèle de description de l'atome
L'élément chimique
Un modèle du cortège électronique
Des atomes aux molécules
Classification périodique des éléments
Le pH des solutions aqueuses
Réactions des solutions acides et basiques
Généralités sur les matières plastiques
Les déchets plastiques
""")
block("2-sci", "svt", """
La carte topographique
Notions de stratigraphie et de tectonique
La carte géologique
Les ressources en eau et leur exploitation
Une roche à intérêt économique : les phosphates
Une roche à intérêt économique : le pétrole
Notion d'écosystème
Adaptation des êtres vivants aux facteurs climatiques
La répartition des végétaux en Tunisie
Relations trophiques et cycle de la matière
Notion de développement durable
La cellule, unité de structure des êtres vivants
Espèce, lignée, caractère héréditaire
La reproduction conforme et son mécanisme cellulaire
L'information génétique
""")
block("2-lettres", "svt", """
L'hygiène alimentaire et les risques liés à la pollution
Les risques liés au parasitisme et aux intoxications
Le milieu intérieur
La régulation de la glycémie
""")
block("2-sci", "technologie", """
Analyse fonctionnelle d'un système technique
Définition graphique d'un produit
Comportement des matériaux
Fonctions logiques universelles
Étude des solutions constructives
Fonctions électroniques
""")
block("2-info", "technologie", """
Analyse fonctionnelle d'un système technique
Systèmes de numération et codes
Définition graphique d'un produit
Fonctions logiques universelles
Systèmes combinatoires
Éléments de transmission de mouvement
Fonction commutation par transistor
""")
block("2-sci", "informatique", """
Pensée computationnelle et programmation
Systèmes et technologies Internet
""")
block("2-info", "informatique", """
Les phases de résolution d'un problème
Décomposer un problème en modules
Exploiter des concepts algorithmiques
Implémenter en Python
Tester une solution
Robotique et objets programmables
Structure d'un document HTML5
Vocabulaire et syntaxe HTML5
Mise en forme d'une page web
""")
block("2-eco", "informatique", """
Culture informatique
Architecture d'un ordinateur
Système d'exploitation et réseaux
Internet
Traitement de texte
Tableur
Éléments de présentation
Étude et réalisation d'un projet
""")
block("2-eco", "economie", """
Les besoins
Les biens
Les revenus
La consommation
L'épargne
La production
La combinaison des facteurs de production
La mesure de la production
L'État
Les banques
L'extérieur
Le circuit économique
""")
block("2-eco", "gestion", """
Introduction à la gestion
L'entreprise, centre de décisions
Les décisions d'achat
Les décisions de production
Les décisions liées au personnel
Les décisions de ventes
Les décisions d'investissement et de financement
""")
block(["2-sci", "2-info", "2-eco"], "arabe", """
الشعر الجاهلي
التجديد في الشعر العربي في القرن الثاني للهجرة
من أشكال القص القديم: فن النادرة
الرومنطيقية في الشعر العربي المعاصر
النص المسرحي
""", "2-arabe")
block("2-lettres", "arabe", """
الشعر الجاهلي
التجديد في الشعر العربي في القرن الثاني للهجرة
من أشكال القص القديم: النادرة
الرومنطيقية في الأدب العربي المعاصر
من أشكال القص العربي المعاصر: الرواية
""")
block(SEC2, "francais", """
Module 1 : Pages d'amour
Module 2 : Toi, mon semblable
Module 3 : Femme et société
Module 4 : Travail et bien-être
Module 5 : Images d'ici, images d'ailleurs
""", "2-francais")
ANGLAIS_2 = """
Family life and relationships
Science and technology
Entertainment
Social problems
Relating to others
Education
Professional life
Attitudes and values
Ecology
Media and arts
"""
block(SEC2, "anglais", ANGLAIS_2, "2-anglais")
block("2-eco", "anglais", "Economics", "2-eco-anglais-plus")
block("2-lettres", "anglais", "Arts", "2-lettres-anglais-plus")
block(SEC2, "islamique", """
مقومات بناء الشخصية
الأمل والتوكل
الإنسان وعصره
الوحي والتاريخ
الاستخلاف والتقدم
التفكير عبادة
الإصلاح
التربية والتعليم
""", "2-islamique")
block(SEC2, "civique", """
الدولة الديمقراطية الحديثة
دولة القانون
المجتمع المدني
""", "2-civique")
block(["2-lettres", "2-eco"], "histoire", """
الحضارات القديمة في الشرق والعالم المتوسطي
التطور الحضاري في المشرق والغرب الإسلامي في العصر الوسيط
العلاقة بين العالم الإسلامي والغرب المسيحي
""", "2-histoire")
block(["2-lettres", "2-eco"], "geographie", """
المدن تنظم المجال
تنظيم المجالات الريفية
شبكات النقل والاتصال ودورها في تنظيم المجال
التهيئة الترابية
""", "2-geographie")

# =============================== 3ème secondaire (parties 7, 8, 9, 13) ===============================
block("3-math", "maths", """
Généralités sur les fonctions
Continuité
Limites et continuité
Limites et comportements asymptotiques
Nombre dérivé
Fonction dérivée
Exemples d'étude de fonctions
Fonctions trigonométriques
Suites réelles
Limites de suites réelles
Statistiques
Probabilités
Produit scalaire dans le plan
Angles orientés
Trigonométrie
Rotations
Nombres complexes
Dénombrement
Divisibilité dans ℕ
Les nombres premiers
Vecteurs de l'espace
Produit scalaire et produit vectoriel dans l'espace
Équations de droites, de plans et d'une sphère
""")
block("3-sci", "maths", """
Généralités sur les fonctions
Continuité
Limites et continuité
Limites et comportements asymptotiques
Nombre dérivé
Fonction dérivée
Exemples d'étude de fonctions
Fonctions trigonométriques
Suites réelles
Limites de suites réelles
Produit scalaire dans le plan
Angles orientés
Trigonométrie
Nombres complexes
Vecteurs de l'espace
Produit scalaire dans l'espace
Équations de droites et de plans
Dénombrement
Statistiques
Probabilités
""")
block("3-tech", "maths", """
Généralités sur les fonctions
Angles orientés
Limites
Formules trigonométriques
Continuité
Équations et inéquations trigonométriques
Dérivabilité
Produit scalaire dans le plan
Étude de fonctions
Les nombres complexes
Vecteurs de l'espace
Les suites
Droites et plans de l'espace
Dénombrement
Probabilités
Produit scalaire dans l'espace
Statistiques
Produit vectoriel et produit mixte
""")
block("3-info", "maths", """
Les suites
Trigonométrie
Produit scalaire dans le plan
Généralités sur les fonctions
Limites et continuité
Systèmes d'équations linéaires
Branches infinies
Dérivabilité
Fonction dérivée et applications
Arithmétique
Systèmes de numération
Étude de fonctions
Dénombrement
Probabilité
""")
block("3-lettres", "maths", """
Problèmes du second degré
Dérivation et applications
Exemples de fonctions polynômes
Exemples de fonctions homographiques
Suites réelles
Statistiques
Probabilités
""")
block("3-eco", "maths", """
Statistiques
Suites réelles
Dénombrement
Probabilités
Initiation aux graphes
Système d'équations linéaires
Généralités sur les fonctions
Limite finie en un point et continuité
Extension de la notion de limite et branches infinies
Dérivation
Exemples d'études de fonctions
Fonctions trigonométriques
""")
block("3-sport", "maths", """
Généralités sur les fonctions
Continuité et limites
Limites et comportement asymptotique
Dérivation et applications
Exemples d'étude de fonctions
Suites réelles
Dénombrement
Probabilités
""")
block("3-math", "physique", """
Interaction électrique
Interaction magnétique
Force de Laplace
Interaction gravitationnelle
Interaction forte
Solide en translation : étude cinématique
Solide en translation : étude dynamique
Solide en rotation autour d'un axe fixe
Énergie cinétique
Mouvements dans les champs
Lentilles et images
""")
block("3-math", "chimie", """
Oxydoréduction
Acides et bases de Brönsted
Analyse des composés organiques
Les alcools aliphatiques saturés
Les acides carboxyliques aliphatiques saturés
Mesure d'une quantité de matière
""")
block("3-sci", "physique", """
Interaction électrique
Interaction magnétique
Force de Laplace
Interaction gravitationnelle
Interaction forte
Mouvements de translation : étude cinématique
Mouvements de translation : étude dynamique
Énergie cinétique
Mouvements dans les champs
Lentilles et images
""")
block("3-sci", "chimie", """
Oxydoréduction
Acides et bases de Brönsted
Analyse des composés organiques
Les alcools aliphatiques saturés
Les acides carboxyliques et leurs dérivés
Les amines aliphatiques
Acides aminés aliphatiques et protéines
Notion de fonction organique
Mesure d'une quantité de matière
Avancement d'une réaction chimique
""")
block("3-tech", "physique", """
Interaction électrique
Interaction magnétique
Force de Laplace
Solide en translation : étude cinématique
Solide en translation : étude dynamique
Solide en rotation autour d'un axe fixe
Énergie cinétique
Mouvements dans les champs
Amplificateur opérationnel
Systèmes optiques et images
""")
block("3-tech", "chimie", """
Les solutions (acides et bases)
Oxydoréduction
Acides et bases de Brönsted
Mesure d'une quantité de matière
Chimie organique
""")
block("3-info", "physique", """
Interaction électrique
Interaction magnétique
Mouvements : étude cinématique
Mouvements : étude dynamique
Mouvement dans un champ uniforme
Dipôles électrocinétiques
Amplificateur opérationnel
Les portes logiques
Optique
""")
block("3-info", "chimie", """
Les électrolytes
Acides et bases de Brönsted ; pH
Réaction d'un acide fort avec une base forte
Oxydoréduction
Chimie organique
""")
block("3-sport", "sciphys", """
Mouvement de translation d'un solide
Solide en rotation autour d'un axe fixe
Oxydoréduction
Acides et bases de Brönsted
Chimie organique
""")
block("3-math", "svt", """
La malnutrition
Les besoins nutritionnels
La ration alimentaire équilibrée
L'alimentation et le développement durable
Régulation de la glycémie
Caractère héréditaire, phénotype et génotype
Origine de la diversité génétique
Du génotype au phénotype
Transmission d'un couple d'allèles
""")
block("3-sci", "svt", """
La malnutrition
Les besoins nutritionnels de l'Homme
Des aliments aux nutriments
Dégradation des nutriments et production d'énergie
Contamination chimique et biologique des aliments
Les micro-organismes dans l'industrie alimentaire
Le milieu intérieur et ses caractéristiques
L'excrétion urinaire
La régulation de la glycémie
Caractère héréditaire, phénotype et génotype
L'expression de l'information génétique
Techniques du génie génétique
Origine de la diversité génétique
Transmission d'un couple d'allèles
La structure du globe terrestre
La dérive des continents
L'expansion océanique
Les plaques lithosphériques
Les mouvements des plaques
Formation des chaînes de montagnes
Les êtres vivants au cours des temps géologiques
Environnement géologique et évolution des êtres vivants
""")
block("3-lettres", "svt", """
Les êtres vivants : unité d'organisation, reproduction conforme
L'information génétique et la diversité biologique
Génétique humaine
""")
block("3-sport", "biologie", """
Le milieu intérieur et ses caractéristiques
Le néphron et l'équilibre hydrominéral
La régulation de la glycémie
La prévention du diabète
Hygiène du milieu intérieur
Le soi et le non-soi
Les organes et les cellules de l'immunité
La réponse immunitaire spécifique
Dysfonctionnements du système immunitaire
Caractère héréditaire, phénotype et génotype
Nature et structure de l'information génétique
Origine de la diversité : mutation, méiose, fécondation
Du génotype au phénotype
Transmission d'un couple d'allèles
""")
block("3-tech", "mecanique", """
Analyse fonctionnelle externe d'un produit
Définition des éléments d'un produit
Les liaisons mécaniques
Transmission de mouvement
Comportement statique du solide indéformable
Comportement du solide déformable
Obtention des pièces
""")
block("3-tech", "electrique", """
Systèmes de numération et codes
Logique combinatoire
Logique séquentielle
Microcontrôleurs
Moteur pas à pas
Les amplificateurs linéaires intégrés (ALI)
""")
block("3-tech", "informatique", """
Rappel du programme de 2ème année
Tableaux à une dimension
Structures de contrôle avancées
Décomposition modulaire
Programmation en Python
Robotique et objets connectés (ESP32)
""")
block(["3-math", "3-sci"], "informatique", """
Structures algorithmiques
Solutions modulaires
Implémentation en Python
Robotique
Piloter un objet connecté
""", "3-informatique")
block("3-info", "informatique", """
Rappels : structures de base et sous-programmes
Les méthodes de tri
Les méthodes de recherche
Les tableaux à deux dimensions
Les enregistrements
Problèmes arithmétiques
Problèmes d'optimisation
Problèmes d'approximation
Interface graphique (QtDesigner + PyQt5)
""", "3-info-algo")
block("3-info", "sti", """
Objets communicants (robotique ESP32)
Systèmes d'exploitation
Réseaux
Site web interactif — HTML5
Styles CSS3
JavaScript
Hébergement et référencement d'un site web
Bases de données relationnelles
""")
block("3-lettres", "informatique", """
Nouvelles technologies et Internet
Pensée logique
Production et publication de médias
""")
block("3-eco", "informatique", """
Analyse de données
Internet et nouvelles technologies
""")
block("3-sport", "informatique", """
Analyse de données
Production et publication de médias
Nouvelles technologies et Internet
""")
block("3-eco", "economie", """
La production et sa mesure
Le facteur travail
Le facteur capital
La répartition primaire
La redistribution des revenus
Le marché et ses composantes
Exemples de structures du marché
""")
block("3-eco", "gestion", """
Module évaluation-consolidation
La fonction approvisionnement
La fonction production
La fonction commerciale
La fonction « Ressources humaines »
La fonction financière
""")
block(SEC3_NL, "arabe", """
الهزل والظرف في الأدب العربي القديم
صور ونصوص
شواغل المرأة بقلم المرأة
العدل والإنصاف
حرية التعبير
الإنسان والمكان
""", "3-arabe")
block("3-lettres", "arabe", """
الشعر العربي في الأندلس
من أشكال القص العربي القديم: المقامة
الشعر العربي الحديث: من مظاهر الحداثة
المسرحية
فن السيرة الذاتية
""")
block(SEC3_NL + ["3-sport"], "francais", """
Module 1 : Invitation au voyage
Module 2 : Le mythe aujourd'hui
Module 3 : Le droit à la différence
Module 4 : Scènes comiques
Module 5 : Le pouvoir de l'image
Lecture : « Celui qui n'avait jamais vu la mer »
""", "3-francais")
block("3-lettres", "francais", """
Module 1 : Récits de voyage
Module 2 : Droit à la différence
Module 3 : Mythes d'hier, mythes d'aujourd'hui
Module 4 : Portraits comiques
Module 5 : Écrits autobiographiques
Lecture : « Candide » de Voltaire
""")
block(SEC3_NL + ["3-lettres", "3-sport"], "anglais", """
Module 1 : In time of test, family is best
Module 2 : We learn to give, share and care
Module 3 : A change is as good as a rest
Module 4 : Science and technology: a blessing or a curse?
Module 5 : Education is not filling a bucket but lighting a fire
Module 6 : Nature: any future without it?
""", "3-anglais")
block(SEC3_NL + ["3-sport"], "philo", """
اليومي
في الوعي بالمغالطات
إجرائيات التفكير
تجربة الالتزام: شخصيات فكرية
""", "3-philo")
block("3-lettres", "philo", """
اليومي
في الوعي بالمغالطات
إجرائيات التفكير
إيتيقا التفكير
تجربة الالتزام: شخصيات فكرية
دراسة مسترسلة لأثر فلسفي
""")
block(["3-math", "3-sci"], "islamique", """
التوحيد والعلم
العلم والقيم
الإعجاز القرآني
أسس التشريع الإسلامي
مناهج البحث عند المسلمين
إسهامات العلماء المسلمين في تطوير العلوم
""", "3-islamique")
block("3-lettres", "islamique", """
المسألة الاجتماعية
المسألة السياسية
أسس التفكير في الإسلام
التسخير والمسؤولية
التفسير والتأويل
الإعجاز القرآني
مدخل إلى التشريع
""")
block("3-lettres", "civique", """
المجتمع الدولي
المواطن صاحب حقوق على المستوى الدولي
المواطن أمام التحديات الدولية الراهنة
""")
block("3-sport", "civique", """
الشباب ومكانته في المجتمع
الشباب وثقافة المواطنة وطنيا وعالميا
""")
block("3-lettres", "histoire", """
أوروبا والعالم المتوسطي في القرن السادس عشر
تحولات العالم الغربي في القرنين السابع عشر والثامن عشر
الإمبراطورية العثمانية والمغرب العربي في القرن الثامن عشر
الثورة الصناعية وتركيز الاقتصاد الرأسمالي
النهضة العربية الحديثة وتطور الإيالة التونسية
""")
block("3-eco", "histoire", """
أوروبا والعالم المتوسطي في القرن السادس عشر
تحولات العالم الغربي في القرنين السابع عشر والثامن عشر
المغرب العربي في القرن الثامن عشر
الثورة الصناعية وتركيز الاقتصاد الرأسمالي
تطور الإيالة التونسية في القرن التاسع عشر
""")
block(["3-lettres", "3-eco"], "geographie", """
المجال والتنمية في العالم العربي
البلاد التونسية: دراسة عامة
أقاليم البلاد التونسية
""", "3-geographie")
block("3-sport", "histoire", """
العالم المعاصر من 1914 إلى 1945
تونس من 1920 إلى 1956
""")
block("3-sport", "geographie", """
مجال عالمي مترابط ومتفاوت
الولايات المتحدة الأمريكية: قوة عالمية عظمى
الصين: قوة صاعدة
""")

# =============================== Bac (parties 10, 11, 12, 13) ===============================
block("bac-math", "maths", """
Continuité et limites
Suites réelles
Dérivabilité
Fonctions réciproques
Primitives
Intégrales
Fonction logarithme népérien
Fonction exponentielle
Équations différentielles
Nombres complexes
Isométries du plan
Déplacements – Antidéplacements
Similitudes
Coniques
Géométrie dans l'espace
Divisibilité dans ℤ
Identité de Bézout
Probabilités
Statistiques
""")
block("bac-tech", "maths", """
Continuité et limites
Suites réelles
Dérivabilité
Fonctions réciproques
Primitives
Calcul intégral
Fonction logarithme népérien
Fonction exponentielle
Équations différentielles
Nombres complexes
Géométrie dans l'espace
Probabilités
Variables aléatoires et loi binomiale
Statistiques à deux variables
""")
block("bac-info", "maths", """
Continuité et limites
Suites réelles
Dérivabilité et étude de fonctions
Fonction logarithme népérien
Fonction exponentielle
Primitives et calcul intégral
Nombres complexes
Arithmétique
Matrices
""")
block("bac-sport", "maths", """
Fonctions exponentielle et logarithme
Continuité et théorème des valeurs intermédiaires
Suites géométriques
Primitives et calcul d'aire
Dénombrement et probabilités
""")
block("bac-sci", "maths", "\n".join(f"@ch-bac-sci-maths-{i}" for i in range(1, 18)))
block("bac-eco", "maths", "\n".join(f"@ch-bac-eco-maths-{i}" for i in range(1, 10)))


def elec(s, extra):
    return "\n".join(f"@ch-{s}-phys-{i}" for i in range(1, 7)) + "\n" + extra


block("bac-math", "physique", elec("bac-math", """
Oscillations électriques forcées en régime sinusoïdal
Oscillations libres d'un pendule élastique
Oscillations forcées d'un pendule élastique
Ondes mécaniques progressives
Interactions onde-matière
Spectre atomique
Le noyau atomique
Réactions nucléaires
"""))
block("bac-sci", "physique", elec("bac-sci", """
Oscillations électriques forcées en régime sinusoïdal
Oscillations libres d'un pendule élastique
Oscillations forcées d'un pendule élastique
Ondes mécaniques progressives
Nature ondulatoire de la lumière
Spectre atomique
Le noyau atomique
Réactions nucléaires
"""))
block("bac-tech", "physique", elec("bac-tech", """
Oscillations électriques forcées en régime sinusoïdal
Filtres électriques
Ondes mécaniques progressives ; ondes sonores
"""))
block("bac-info", "physique", elec("bac-info", """
@ch-bac-info-phys-8
Oscillations électriques forcées
Filtres électriques
Modulation d'amplitude
Induction électromagnétique
Nature ondulatoire de la lumière
"""))
CHIMIE_BAC = """
Notion d'avancement d'une réaction
@ch-{s}-phys-7
Notion d'équilibre chimique
Loi d'action de masse
Déplacement des équilibres chimiques ; loi de modération
Réactions acide-base
pH des solutions aqueuses
Variation du pH au cours d'une réaction acide-base
"""
block("bac-math", "chimie", CHIMIE_BAC.format(s="bac-math") + """
Piles du type pile Daniell
Potentiel standard d'un couple redox
Piles alcalines
""")
block("bac-sci", "chimie", CHIMIE_BAC.format(s="bac-sci") + """
Les amides
Passage entre les dérivés d'acides carboxyliques
Étude de la pile Daniell
Potentiel standard d'un couple redox
""")
block("bac-tech", "chimie", """
Réactions acide-base
Piles électrochimiques
Électrolyse
@ch-bac-tech-phys-7
Équilibre chimique
""")
block("bac-info", "chimie", """
Chimie organique
Piles électrochimiques
""")
block("bac-sport", "sciphys", """
Les alcools
Les amines
Travail et énergie mécanique
Physique nucléaire : la radioactivité
""")
block("bac-sci", "svt", """
@ch-bac-sci-svt-1
@ch-bac-sci-svt-2
@ch-bac-sci-svt-3
@ch-bac-sci-svt-4
Évolution biologique
Neurophysiologie
Immunité : maintien de l'intégrité de l'organisme
""")
block("bac-math", "svt", """
Neurophysiologie et hygiène du système nerveux
@ch-bac-math-svt-1
@ch-bac-math-svt-2
@ch-bac-math-svt-3
@ch-bac-math-svt-4
""")
block("bac-lettres", "svt", """
Reproduction humaine
Neurophysiologie
Évolution
""")
block("bac-sport", "biologie", """
Physiologie cardio-vasculaire et musculaire
Reproduction humaine
Neurophysiologie
Génétique humaine
""")
block("bac-tech", "mecanique", """
@ch-bac-tech-meca-1
@ch-bac-tech-meca-2
@ch-bac-tech-meca-3
Les liaisons mécaniques
Transmission de puissance
Comportement du solide déformable
Obtention des pièces
""")
block("bac-tech", "electrique", """
Systèmes logiques et arithmétique binaire
@ch-bac-tech-elec-2
@ch-bac-tech-elec-3
Automatismes : GRAFCET et API
@ch-bac-tech-elec-1
Amplificateur linéaire intégré (ALI)
Machines électriques
""")
block(["bac-math", "bac-sci", "bac-tech"], "informatique", """
Structures algorithmiques
Solutions modulaires
Implémentation en Python
Interface graphique
""", "bac-informatique")
block("bac-info", "algo", """
Les enregistrements et les fichiers
La récursivité
Les algorithmes de tri
Les algorithmes récurrents
Les algorithmes d'arithmétique
Les algorithmes d'approximation
Algorithmes avancés
""")
block("bac-info", "programmation", "Interfaces graphiques en Python")
block("bac-info", "sti", """
Introduction aux bases de données
Structure et création d'une base de données relationnelle
Manipulation d'une base de données
Sites web statiques : langage web côté client
Sites web dynamiques : langage web côté serveur
""")
block("bac-lettres", "informatique", """
Formulaires en ligne
Tableur
Traitement de texte
Culture numérique
""")
block("bac-eco", "informatique", """
Bases de données relationnelles
Requêtes (grille QBE)
Analyse de données avec Python (pandas)
""")
block("bac-eco", "economie", """
@ch-bac-eco-eco-1
@ch-bac-eco-eco-2
La croissance économique
Le développement durable
L'inflation
Le chômage
""")
block("bac-eco", "gestion", """
Module évaluation-consolidation
Gestion de l'approvisionnement
Gestion de la production
Gestion commerciale
Gestion des ressources humaines
Gestion financière
""")
# the programme's single محور (« الحجاج والتفسير ») has four parts; the two in the seed are its first two
for s in BAC_NL:
    block(s, "arabe", f"@ch-{s}-ar-1\n@ch-{s}-ar-2")
block(BAC_NL, "arabe", """
محور 3 في حوار الحضارات
محور 4 في الفكر والفن
""", "bac-arabe-plus")
block("bac-lettres", "arabe", """
@ch-bac-lettres-ar-1
@ch-bac-lettres-ar-2
من أشكال القص في الأدب العربي القديم: رسالة الغفران
المسرحية
الرواية العربية
""")
for s in BAC_NL:
    block(s, "francais", f"@ch-{s}-fr-1\n@ch-{s}-fr-2")
block(BAC_NL, "francais", """
Module 3 : « Liberté, j'écris ton nom… »
Module 4 : Guerre et paix
Module 5 : L'Homme et la Science
Lecture : « Le Silence de la mer »
Lecture : « La Cantatrice chauve »
""", "bac-francais-plus")
block("bac-sport", "francais", """
Module 1 : Souvenirs et nostalgie
Module 2 : Histoires d'amour
Module 3 : « Liberté, j'écris ton nom… »
Module 4 : Guerre et paix
Module 5 : L'Homme et la Science
Lecture : « Le Silence de la mer »
Lecture : « La Cantatrice chauve »
""")
block("bac-lettres", "francais", """
Module 1 : Partage
Module 2 : L'engagement en littérature
Module 3 : L'appel de la modernité
Module 4 : À la lumière de la raison
Module 5 : Poésies
Lecture : « Antigone » de Jean Anouilh
Lecture : « Carmen » de Prosper Mérimée
""")
block(BAC_NL + ["bac-lettres", "bac-sport"], "anglais", """
Unit 1 : Art Shows and Holidaying
Unit 2 : Education Matters
Unit 3 : Creative Inventive Minds
Unit 4 : Life Issues
""", "bac-anglais")
PHILO = """
الخصوصية والكونية
أبعاد النمذجة
النمذجة ومطلب الحقيقة
الدولة: السيادة والمواطنة
الأخلاق: الخير والسعادة
"""
for s in BAC_NL:
    block(s, "philo", f"@ch-{s}-philo-1")
block(BAC_NL, "philo", PHILO, "bac-philo-plus")
block("bac-sport", "philo", "الإنية والغيرية\n" + PHILO)
block("bac-lettres", "philo", """
@ch-bac-lettres-philo-1
التواصل والأنظمة الرمزية
الخصوصية والكونية
أبعاد النمذجة
النمذجة ومطلب الحقيقة
العمل: النجاعة والعدالة
الدولة: السيادة والمواطنة
الأخلاق: الخير والسعادة
الفن: الجمال والحقيقة
دراسة مسترسلة لأثر فلسفي
""")
block("bac-lettres", "islamique", """
التوحيد والمجتمع
تسخير الكون ومسؤولية الإنسان
النص والتاريخ
""")
block("bac-lettres", "histoire", """
الحرب العالمية الأولى
الثورة البلشفية ونشأة الاتحاد السوفياتي إلى 1939
أزمة الثلاثينات الاقتصادية
الحرب العالمية الثانية
تونس في العشرينات
تونس في الثلاثينات
تونس أثناء الحرب العالمية الثانية
العلاقات الدولية من الحرب الباردة إلى انهيار الاتحاد السوفياتي
استقلال المستعمرات
استقلال الجزائر
القضية الفلسطينية
تونس من 1945 إلى 1956: المسيرة نحو الاستقلال
بناء الدولة الوطنية وتحديث المجتمع
""")
block("bac-eco", "histoire", """
الحرب العالمية الأولى
الحرب العالمية الثانية
تونس من نهاية الحرب العالمية الأولى إلى نهاية الثانية
العلاقات الدولية من الحرب الباردة إلى انهيار الاتحاد السوفياتي
استقلال المستعمرات
تونس من 1945 إلى 1956: المسيرة نحو الاستقلال
بناء الدولة الوطنية وتحديث المجتمع
""")
block(["bac-lettres", "bac-eco"], "geographie", """
الأدفاق التجارية
الأدفاق المالية
المجال العالمي: التفاوت في التقدم والتركيبة
الولايات المتحدة الأمريكية: قوة عالمية عظمى
الاتحاد الأوروبي: تكتل اقتصادي قوي
البرازيل: بلد صناعي جديد
""", "bac-geographie")

# what the documents do not give: these halls stay empty, on purpose
GAPS = {
    ("1", "civique"): "programme officiel illisible (copie tronquée)",
    **{(y, t): "programme des sections scientifiques introuvable" for y in ["2-sci", "2-info", "3-math", "3-sci", "3-tech", "3-info"] for t in ["histoire", "geographie"]},
    ("3-sport", "arabe"): "manuel propre à la section (201381), sommaire introuvable",
    ("bac-sport", "arabe"): "manuel propre à la section (201481), sommaire introuvable",
    ("3-sport", "sport"): "aucun programme officiel trouvé",
    ("bac-sport", "sport"): "aucun programme officiel trouvé",
}

# ---------------------------------------------------------------- subjects the towers need
log = []
COLLEGE_SUBJECTS = {"civique": ("civique", "تربية مدنية", 1), "technologie": ("technologie", "تكنولوجيا", 1), "informatique": ("informatique", "إعلامية", 1),
                    "islamique": ("education-islamique", "تربية إسلامية", 1), "histoire": ("histoire-geographie", "تاريخ وجغرافيا", 2)}
bare = lambda n: n.split(" - ", 1)[1] if n.startswith("Bac ") and " - " in n else n
for y in COLLEGE:
    for tower, (slug, name, coef) in COLLEGE_SUBJECTS.items():
        mine = [s for s in subjects if s["yearId"] == f"y-{y}"]
        if not any(tower in TOWERS.get(bare(s["name"]), []) for s in mine):
            subjects.append({"id": f"subj-{y}-{slug}", "yearId": f"y-{y}", "name": name, "order": max(s["order"] for s in mine) + 1, "category": "secondaire", "coef": coef})
            log.append(f"+ matière y-{y} : {name}")


def subject_of(y, tower):
    hits = [s for s in subjects if s["yearId"] == f"y-{y}" and tower in TOWERS.get(bare(s["name"]), [])]
    if len(hits) != 1:
        sys.exit(f"{y}/{tower}: {len(hits)} subjects")
    return hits[0]


# ---------------------------------------------------------------- build
by_id = {c["id"]: c for c in chapters}
rank, listing, used = {}, {}, set()
for ys, tower, lines, key in B:
    subs = [subject_of(y, tower) for y in ys]
    base = key or f"{ys[0]}-{tower}"
    for i, line in enumerate(lines, 1):
        cid, name = None, line
        if line.startswith("@"):
            cid, _, name = line[1:].partition(" = ")
            c = by_id.get(cid) or sys.exit(f"unknown chapter {cid}")
            if name and c["name"] != name:
                log.append(f"~ {cid} : « {c['name']} » → « {name} »")
                c["name"] = name
        else:
            cid = f"ch-prog-{base}-{i}"
            c = by_id.get(cid)
            if not c:
                c = by_id[cid] = {"id": cid}
                chapters.append(c)
                log.append(f"+ {cid} : {name}")
            c.update(name=name, subjectIds=[s["id"] for s in subs], yearIds=[f"y-{y}" for y in ys])
        # one subject, two towers in this year → say which
        two = [t for t, *_ in programme["years"][f"y-{ys[0]}"] if t in TOWERS[bare(subs[0]["name"])]]
        if len(two) > 1:
            c["tower"] = tower
        used.add(cid)
        for y in ys:
            rows = listing.setdefault((y, "algo" if tower == "programmation" else tower), [])
            rows.append(cid)
            rank[cid] = max(rank.get(cid, 0), len(rows) - 1)

# one `order` per chapter: its place in the list (chimie after physique, géographie after histoire)
for cid, r in rank.items():
    c = by_id[cid]
    c["order"] = r + (100 if c.get("tower") in ("chimie", "geographie") else 0)
left = [c["id"] for c in chapters if c["id"] not in used]
if left:
    print("not in any block:", left)

# ---------------------------------------------------------------- check every tower of every year
empty = [(y[2:], t) for y, rows in programme["years"].items() for t, *_ in rows
         if (y[2:], t) not in listing and not (y == "y-3-info" and t == "algo")]
if set(empty) != set(GAPS):
    sys.exit(f"towers without chapters, not declared in GAPS: {sorted(set(empty) ^ set(GAPS))}")
for k, ids in listing.items():
    orders = [by_id[i]["order"] for i in ids]
    if orders != sorted(orders) or len(set(orders)) != len(orders):
        sys.exit(f"order clash in {k}: {orders}")

print("\n".join(log if "-v" in sys.argv else [l for l in log if l[0] != "+" or "matière" in l]))
print(f"{len(log)} changes · {len(chapters)} chapters · {len(listing)} halls filled · {len(empty)} without a source")

if WRITE:
    for n, d in (("chapters.json", chapters), ("subjects.json", subjects)):
        with open(os.path.join(SEED, n), "w", encoding="utf-8") as f:
            f.write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    out = ["# Les chapitres du programme tunisien, par niveau et par matière", "",
           "Généré par `scripts/seed-programme-chapters.py` depuis `Doc project/programme-tunisie` — ne pas modifier à la main. Une ligne = une porte dans la salle de la tour, dans l'ordre.", ""]
    for yr in sorted(years, key=lambda y: y.get("order", 0)):
        rows = programme["years"].get(yr["id"])
        if not rows:
            continue
        y = yr["id"][2:]
        out += [f"## {yr['name']}", ""]
        for t, *_ in rows:
            ids = listing.get((y, t)) or (listing.get((y, "informatique")) if t == "algo" else None)
            out += [f"### {programme['towers'][t]['fr']}" + (f" ({len(ids)})" if ids else ""), ""]
            out += [f"{i}. {re.sub(r'^(Chapitre|Module|Unit) [0-9]+ : |^محور [0-9]+ ', '', by_id[c]['name'])}" for i, c in enumerate(ids, 1)] if ids else [f"_Pas de source : {GAPS[(y, t)]}._"]
            out += [""]
    open(os.path.join(HERE, "..", "docs", "programme-chapitres.md"), "w", encoding="utf-8").write("\n".join(out))
    print("written")
