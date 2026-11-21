/* ==========================================================================
   kit/generic.js — the gestures every subject reuses.
   Types: mcq · bucket · match-pairs · order-steps · cloze · numeric
   Other kits add items with WaelEx.addItems('<type>', [...]). Item shapes:

   mcq          { options: ['…', …] | [{ text, correct?, feedback? }],
                  answer: 0 | [0, 2] | 'texte exact',      // index(es) or text; omit if options carry `correct`
                  multi?: true,                            // implied when answer is an array
                  shuffle?: true (default) | false,
                  feedback }                               // shown in both cases
                VARIANT vrai/faux en swipe:
                { variant: 'swipe', statement: '…', answer: true | false, feedback }
   bucket       { buckets: [{ id, label }] | ['Label A', 'Label B'],
                  cards: [{ text, bucket (id, label or index), explain? }], feedback }
   match-pairs  { pairs: [['gauche', 'droite'], …], extra?: ['distracteur à droite'], feedback }
   order-steps  { steps: ['1er', '2e', …] (correct order), axis?: { start, end }, feedback }
   cloze        { text: 'Le … [[réponse|variante]] …', mode: 'type' | 'bank',
                  bank?: ['distracteur', …] (bank mode: answers are added automatically), feedback }
                Typed answers are compared without accents / case / extra spaces; numbers
                are compared as numbers (0,5 = 0.5 = 1/2).
   numeric      { answer: 0.23, tolerance?: 0.005 (absolute) | tolRel?: 0.02,
                  unit?: 'A', units?: ['A', 'mA', 'V'], accept?: { mA: 1000 } (other correct units: factor),
                  label?: 'I₃ =', givens?: ['I₁ = 0,35 A', …],
                  misconceptions?: [{ value: 4900, unit?: 'N', feedback: '…' }],
                  solution?: '0,23 A', feedback }
   All text fields accept inline HTML (<sub>, <sup>, <b>).
   ========================================================================== */
(function () {
  'use strict';
  if (!window.WaelEx) { console.warn('[generic] core.js missing'); return; }
  var U = WaelEx.util, h = U.h;

  var L = {
    fr: { t: 'Vrai', f: 'Faux', multi: 'Plusieurs réponses possibles', pool: 'Cartes à ranger', moveUp: 'Monter', moveDown: 'Descendre', start: 'Début', end: 'Fin', unit: 'Unité', answer: 'Ta réponse', bank: 'Banque de mots', tapHint: 'Glisse ou touche une carte, puis touche sa place.' },
    ar: { t: 'صحيح', f: 'خطأ', multi: 'أكثر من إجابة ممكنة', pool: 'البطاقات', moveUp: 'إلى الأعلى', moveDown: 'إلى الأسفل', start: 'البداية', end: 'النهاية', unit: 'الوحدة', answer: 'إجابتك', bank: 'بنك الكلمات', tapHint: 'اسحب بطاقة أو المسها ثم المس مكانها.' },
    en: { t: 'True', f: 'False', multi: 'Several answers possible', pool: 'Cards to sort', moveUp: 'Move up', moveDown: 'Move down', start: 'Start', end: 'End', unit: 'Unit', answer: 'Your answer', bank: 'Word bank', tapHint: 'Drag or tap a card, then tap its place.' }
  };
  function tr(item) { return L[item.lang] || L.fr; }
  function stripTags(s) { var d = document.createElement('div'); d.innerHTML = String(s); return d.textContent || ''; }

  /* ======================================================================
     mcq — single, multi, and the true/false swipe card
     ====================================================================== */
  WaelEx.register({
    type: 'mcq',
    name: 'QCM & vrai/faux',
    family: 'generic',
    inspiredBy: 'Duolingo — tuiles de choix, cartes à balayer',
    blurb: 'Une ou plusieurs bonnes réponses, ou une affirmation à balayer : à droite c’est vrai, à gauche c’est faux.',
    css: [
      '.ex-t-mcq .mc-list{display:flex;flex-direction:column;gap:10px}',
      '.ex-t-mcq .mc-multi .ex-key{border-radius:7px}',
      '.ex-t-mcq .mc-multi .is-selected .ex-key::after{content:"✓";}',
      '.ex-t-mcq .mc-multi .is-selected .ex-key{background:var(--ex-brand);color:#fff;border-color:var(--ex-brand);font-size:15px}',
      '.ex-t-mcq .mc-multi .is-selected .ex-key span{display:none}',
      '.ex-t-mcq .sw{display:flex;flex-direction:column;gap:18px;align-items:center;padding-top:4px}',
      '.ex-t-mcq .sw-zone{position:relative;width:100%;display:grid;place-items:center;min-height:230px}',
      '.ex-t-mcq .sw-hint{position:absolute;top:50%;translate:0 -50%;font-weight:900;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.5}',
      '.ex-t-mcq .sw-hint.l{left:0;color:var(--ex-ko)} .ex-t-mcq .sw-hint.r{right:0;color:var(--ex-ok)}',
      '.ex-t-mcq .sw-card{position:relative;width:min(78%,340px);min-height:210px;padding:34px 20px 22px;border:2px solid var(--ex-line);border-radius:24px;background:#fff;box-shadow:0 4px 0 var(--ex-edge-tile);display:grid;place-items:center;text-align:center;font-weight:700;font-size:19px;line-height:1.4;touch-action:pan-y;cursor:grab;user-select:none;transition:transform 260ms cubic-bezier(.34,1.56,.64,1),border-color 150ms,background-color 150ms}',
      '.ex-t-mcq .sw-card.is-drag{transition:none;cursor:grabbing}',
      '.ex-t-mcq .sw-card.pick-true{border-color:var(--ex-edge-ok)} .ex-t-mcq .sw-card.pick-false{border-color:var(--ex-red)}',
      '.ex-t-mcq .sw-card.is-ok{background:var(--ex-ok-bg);border-color:var(--ex-edge-ok)} .ex-t-mcq .sw-card.is-ko{background:var(--ex-ko-bg);border-color:var(--ex-red)}',
      '.ex-t-mcq .sw-stamp{position:absolute;top:12px;padding:2px 10px;border:3px solid currentColor;border-radius:8px;font-weight:900;font-size:15px;letter-spacing:.06em;text-transform:uppercase;opacity:0;transition:opacity 120ms}',
      '.ex-t-mcq .sw-stamp.t{right:14px;color:var(--ex-ok);rotate:8deg} .ex-t-mcq .sw-stamp.f{left:14px;color:var(--ex-ko);rotate:-8deg}',
      '.ex-t-mcq .sw-btns{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:420px}',
      '.ex-t-mcq .sw-btns .ex-tile{justify-content:center;font-weight:800;font-size:17px}',
      '.ex-t-mcq .sw-btns .sw-f.is-selected{--lip:var(--ex-edge-red);border-color:var(--ex-red);background:var(--ex-ko-bg);color:var(--ex-ko)}',
      '.ex-t-mcq .sw-btns .sw-t.is-selected{--lip:var(--ex-edge-ok);border-color:var(--ex-edge-ok);background:var(--ex-ok-bg);color:var(--ex-ok)}'
    ].join('\n'),
    items: [
      { id: 'mcq-swipe-carre', subject: 'maths', level: '2eme', chapter: 'Calcul dans ℝ', dir: 'ltr', lang: 'fr',
        prompt: 'Vrai ou faux ? Balaye la carte.', variant: 'swipe', statement: 'Pour tout réel a, a² ≥ a.', answer: false,
        feedback: 'Contre-exemple : a = 0,5 donne a² = 0,25 &lt; a. Entre 0 et 1, élever au carré fait diminuer.' },
      { id: 'mcq-swipe-pythagore', subject: 'maths', level: '1ere', chapter: 'Trigonométrie et Pythagore', dir: 'ltr', lang: 'fr',
        prompt: 'Vrai ou faux ? Balaye la carte.', variant: 'swipe', statement: 'Un triangle de côtés 6, 8 et 11 est rectangle.', answer: false,
        feedback: '6² + 8² = 100, alors que 11² = 121. La réciproque de Pythagore ne s’applique pas.' },
      { id: 'mcq-swipe-colineaires', subject: 'maths', level: '1ere', chapter: 'Somme de vecteurs, colinéarité', dir: 'ltr', lang: 'fr',
        prompt: 'Vrai ou faux ? Balaye la carte.', variant: 'swipe', statement: 'Si u⃗ = −2v⃗, alors u⃗ et v⃗ sont colinéaires.', answer: true,
        feedback: 'Deux vecteurs sont colinéaires dès que l’un est un multiple réel de l’autre, quel que soit le signe.' },
      { id: 'mcq-gravitation', subject: 'physique', level: '2eme', chapter: 'Gravitation universelle', dir: 'ltr', lang: 'fr',
        prompt: 'Deux astres s’attirent avec une force F. On <b>double</b> la distance qui les sépare. La force devient :',
        options: ['2F', 'F / 2', 'F / 4', 'F (inchangée)'], answer: 2,
        optionFeedback: { 1: 'F ne varie pas comme 1/d mais comme 1/d².' },
        feedback: 'F = G·m·m′/d² : si d est multipliée par 2, d² l’est par 4, donc F est divisée par 4.' },
      { id: 'mcq-testcross', subject: 'svt', level: '3eme', chapter: 'Génétique — test-cross', dir: 'ltr', lang: 'fr',
        prompt: 'Un test-cross donne 50 % de phénotype dominant et 50 % de phénotype récessif. L’individu testé est :',
        options: ['Homozygote dominant', 'Hétérozygote', 'Homozygote récessif'], answer: 1, shuffle: false,
        feedback: 'Le parent récessif ne donne que des gamètes a : les proportions des descendants reflètent directement les gamètes de l’individu testé (½ A, ½ a).' },
      { id: 'mcq-irrationnels', subject: 'maths', level: '1ere', chapter: 'Activités numériques II', dir: 'ltr', lang: 'fr',
        prompt: 'Coche <b>tous</b> les nombres irrationnels.',
        options: ['√5', '22/7', 'π', '√9', '0,333…'], answer: [0, 2],
        feedback: '√9 = 3 et 0,333… = 1/3 sont rationnels. 22/7 n’est qu’une approximation de π : c’est un rationnel.' }
    ],
    mount: function (host, item, api) {
      return item.variant === 'swipe' ? mountSwipe(host, item, api) : mountChoice(host, item, api);
    }
  });

  function normOptions(item) {
    var ans = item.answer;
    var multi = !!item.multi || Array.isArray(ans);
    var opts = (item.options || []).map(function (o, i) {
      var text = typeof o === 'object' ? (o.text != null ? o.text : o.label) : o;
      var correct;
      if (typeof o === 'object' && o.correct != null) correct = !!o.correct;
      else if (Array.isArray(ans)) correct = ans.some(function (a) { return a === i || (typeof a === 'string' && U.norm(a) === U.norm(stripTags(text))); });
      else if (typeof ans === 'number') correct = ans === i;
      else if (typeof ans === 'string') correct = U.norm(ans) === U.norm(stripTags(text));
      else correct = false;
      var fbk = (typeof o === 'object' && o.feedback) || (item.optionFeedback && item.optionFeedback[i]) || '';
      return { i: i, text: String(text), correct: correct, feedback: fbk };
    });
    if (opts.filter(function (o) { return o.correct; }).length > 1) multi = true;
    return { opts: opts, multi: multi };
  }

  function mountChoice(host, item, api) {
    var t = tr(item);
    var n = normOptions(item);
    var opts = item.shuffle === false ? n.opts : U.shuffle(n.opts);
    var sel = [];
    var list = h('div', { class: 'mc-list' + (n.multi ? ' mc-multi' : ''), role: n.multi ? 'group' : 'radiogroup' });
    var tiles = opts.map(function (o, k) {
      var b = h('button', { class: 'ex-tile', type: 'button', role: n.multi ? 'checkbox' : 'radio', 'aria-checked': 'false' },
        h('span', { class: 'ex-key' }, h('span', { text: String(k + 1) })), h('span', { html: o.text }));
      b.addEventListener('click', function () { toggle(k); });
      list.appendChild(b);
      return b;
    });
    if (n.multi) host.appendChild(h('p', { class: 'ex-hint', style: { margin: '0 0 10px' }, text: t.multi }));
    host.appendChild(list);
    function paint() {
      tiles.forEach(function (b, k) { var on = sel.indexOf(k) >= 0; b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
      api.ready(sel.length > 0);
    }
    function toggle(k) {
      if (n.multi) { var p = sel.indexOf(k); if (p >= 0) sel.splice(p, 1); else sel.push(k); }
      else sel = [k];
      api.sfx('tap');
      paint();
    }
    function onKey(e) {
      if (host.classList.contains('ex-locked')) return;
      // on the all-in-one page many MCQs share the document: only the one holding focus listens
      var scope = host.closest('[data-ex-keyscope]');
      if (scope && !scope.contains(document.activeElement)) return;
      var tg = e.target && e.target.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
      var d = parseInt(e.key, 10);
      if (d >= 1 && d <= tiles.length) { toggle(d - 1); tiles[d - 1].focus(); }
    }
    document.addEventListener('keydown', onKey);
    return {
      check: function () {
        var good = opts.map(function (o, k) { return o.correct ? k : -1; }).filter(function (k) { return k >= 0; });
        var correct = good.length === sel.length && good.every(function (k) { return sel.indexOf(k) >= 0; });
        tiles.forEach(function (b, k) {
          b.classList.remove('is-selected');
          var chosen = sel.indexOf(k) >= 0;
          if (opts[k].correct && (chosen || !correct)) b.classList.add('is-ok');
          else if (chosen) b.classList.add('is-ko');
          else b.classList.add('is-disabled');
        });
        var extra = sel.map(function (k) { return !opts[k].correct && opts[k].feedback ? opts[k].feedback : ''; }).filter(Boolean).join(' ');
        return {
          correct: correct,
          feedback: (correct ? '' : (extra ? extra + ' ' : '')) + (item.feedback || ''),
          solution: good.map(function (k) { return opts[k].text; }).join(' · ')
        };
      },
      destroy: function () { document.removeEventListener('keydown', onKey); }
    };
  }

  function mountSwipe(host, item, api) {
    var t = tr(item);
    var choice = null, dx = 0, start = null;
    var stT = h('span', { class: 'sw-stamp t', text: t.t });
    var stF = h('span', { class: 'sw-stamp f', text: t.f });
    var card = h('div', { class: 'sw-card', tabindex: '0', role: 'group', 'aria-label': stripTags(item.statement) + ' — ' + t.f + ' / ' + t.t },
      stT, stF, h('div', { html: item.statement || '' }));
    var zone = h('div', { class: 'sw-zone', dir: 'ltr' }, h('span', { class: 'sw-hint l', text: '← ' + t.f }), h('span', { class: 'sw-hint r', text: t.t + ' →' }), card);
    var bF = h('button', { class: 'ex-tile sw-f', type: 'button', 'aria-pressed': 'false' }, t.f);
    var bT = h('button', { class: 'ex-tile sw-t', type: 'button', 'aria-pressed': 'false' }, t.t);
    host.appendChild(h('div', { class: 'sw' }, zone, h('div', { class: 'sw-btns', dir: 'ltr' }, bF, bT)));
    function place(x) {
      card.style.transform = 'translateX(' + x + 'px) rotate(' + (x / 18) + 'deg)';
      stT.style.opacity = String(U.clamp(x / 70, 0, 1));
      stF.style.opacity = String(U.clamp(-x / 70, 0, 1));
    }
    function choose(v) {
      choice = v;
      card.classList.toggle('pick-true', v === true); card.classList.toggle('pick-false', v === false);
      bT.classList.toggle('is-selected', v === true); bF.classList.toggle('is-selected', v === false);
      bT.setAttribute('aria-pressed', String(v === true)); bF.setAttribute('aria-pressed', String(v === false));
      place(v ? 64 : -64);
      api.sfx('drop');
      api.ready(true);
    }
    bT.addEventListener('click', function () { choose(true); });
    bF.addEventListener('click', function () { choose(false); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); choose(true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); choose(false); }
    });
    card.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      start = { x: e.clientX, base: choice == null ? 0 : (choice ? 64 : -64), id: e.pointerId };
      card.classList.add('is-drag');
      try { card.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    card.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      dx = start.base + (e.clientX - start.x);
      place(U.clamp(dx, -160, 160));
    });
    function up(e) {
      if (!start || e.pointerId !== start.id) return;
      card.classList.remove('is-drag');
      var moved = Math.abs(e.clientX - start.x);
      start = null;
      if (moved < 6) { place(choice == null ? 0 : (choice ? 64 : -64)); return; }
      if (dx > 60) choose(true);
      else if (dx < -60) choose(false);
      else place(choice == null ? 0 : (choice ? 64 : -64));
    }
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
    return {
      check: function () {
        var correct = choice === !!item.answer;
        card.classList.remove('pick-true', 'pick-false');
        card.classList.add(correct ? 'is-ok' : 'is-ko');
        (correct ? (choice ? bT : bF) : (choice ? bT : bF)).classList.add(correct ? 'is-ok' : 'is-ko');
        if (!correct) (item.answer ? bT : bF).classList.add('is-ok');
        bT.classList.remove('is-selected'); bF.classList.remove('is-selected');
        return { correct: correct, feedback: item.feedback || '', solution: item.answer ? t.t : t.f };
      }
    };
  }

  /* ======================================================================
     bucket — drag cards into 2–4 bins
     ====================================================================== */
  WaelEx.register({
    type: 'bucket',
    name: 'Tri dans des bacs',
    family: 'generic',
    inspiredBy: 'Brilliant — classer pour comprendre',
    blurb: 'Glisse chaque carte dans le bon bac (ou touche la carte puis le bac). Idéal pour les classifications.',
    css: [
      '.ex-t-bucket .bk{display:flex;flex-direction:column;gap:14px}',
      '.ex-t-bucket .bk-pool{min-height:72px;justify-content:center;background:#f7f9fc}',
      '.ex-t-bucket .bk-pool:empty::after{content:"✓";align-self:center;color:var(--ex-ok);font-weight:900;font-size:22px}',
      '.ex-t-bucket .bk-bins{display:grid;gap:10px;grid-template-columns:repeat(var(--n,2),minmax(0,1fr))}',
      '@media (max-width:520px){.ex-t-bucket .bk-bins[data-n="3"]{grid-template-columns:1fr}.ex-t-bucket .bk-bin .ex-drop{min-height:60px}}',
      '.ex-t-bucket .bk-bin{display:flex;flex-direction:column;border:2px solid var(--ex-line);border-radius:18px;background:#fff;overflow:hidden}',
      '.ex-t-bucket .bk-bin h4{margin:0;padding:8px 12px;font-size:14px;font-weight:800;color:var(--ex-brand-ink);background:#eef6f8;border-bottom:2px solid var(--ex-line);line-height:1.3}',
      '.ex-t-bucket .bk-bin .ex-drop{flex:1;border:0;border-radius:0;min-height:96px;background:transparent}',
      '.ex-t-bucket .bk-bin .ex-drop.is-armed{background:rgb(4 145 165 / .06)}',
      '.ex-t-bucket .bk-bin .ex-drop.is-over{background:rgb(4 145 165 / .14);box-shadow:inset 0 0 0 2px var(--ex-brand)}',
      '.ex-t-bucket .ex-chip{max-width:100%}'
    ].join('\n'),
    items: [
      { id: 'bk-melanges', subject: 'physique', level: '1ere', chapter: 'La matière', dir: 'ltr', lang: 'fr',
        prompt: 'Classe chaque échantillon.',
        buckets: [{ id: 'hetero', label: 'Mélange hétérogène' }, { id: 'homo', label: 'Mélange homogène' }, { id: 'pur', label: 'Corps pur' }],
        cards: [
          { text: 'Eau d’oued', bucket: 'hetero', explain: 'On voit des particules en suspension : plusieurs phases.' },
          { text: 'Eau du robinet', bucket: 'homo', explain: 'Elle contient des sels dissous, en une seule phase.' },
          { text: 'Air', bucket: 'homo', explain: 'Mélange de gaz : une seule phase.' },
          { text: 'Bronze', bucket: 'homo', explain: 'Un alliage (cuivre + étain) est un mélange homogène, pas un corps pur.' },
          { text: 'Chlorure de sodium pur', bucket: 'pur' },
          { text: 'Cuivre', bucket: 'pur' }
        ],
        feedback: 'Un alliage comme le bronze (cuivre + étain) est un mélange homogène, pas un corps pur.' },
      { id: 'bk-premiers', subject: 'maths', level: '1ere', chapter: 'Activités numériques I', dir: 'ltr', lang: 'fr',
        prompt: 'Range ces nombres.',
        buckets: [{ id: 'p', label: 'Premiers' }, { id: 'np', label: 'Non premiers' }],
        cards: [
          { text: '2', bucket: 'p' }, { text: '9', bucket: 'np' }, { text: '17', bucket: 'p' }, { text: '21', bucket: 'np' },
          { text: '29', bucket: 'p' }, { text: '51', bucket: 'np', explain: '51 = 3 × 17.' }, { text: '57', bucket: 'np', explain: '57 = 3 × 19.' }, { text: '61', bucket: 'p' }
        ],
        feedback: '51 et 57 sont des pièges fréquents : la somme de leurs chiffres est divisible par 3.' },
      { id: 'bk-alcools', subject: 'physique', level: '3eme', chapter: 'Chimie organique — alcools', dir: 'ltr', lang: 'fr',
        prompt: 'Donne la classe de chaque alcool.',
        buckets: [{ id: 'I', label: 'Primaire' }, { id: 'II', label: 'Secondaire' }, { id: 'III', label: 'Tertiaire' }],
        cards: [
          { text: 'Butan-1-ol', bucket: 'I', explain: 'Le carbone fonctionnel est lié à un seul carbone.' },
          { text: 'Butan-2-ol', bucket: 'II', explain: 'Le carbone fonctionnel est lié à deux carbones.' },
          { text: '2-méthylpropan-2-ol', bucket: 'III', explain: 'Le carbone fonctionnel est lié à trois carbones.' },
          { text: 'Éthanol', bucket: 'I' }
        ],
        feedback: 'La classe dépend du nombre de carbones liés au carbone qui porte –OH.' },
      { id: 'bk-frontieres', subject: 'svt', level: '3eme', chapter: 'Tectonique des plaques', dir: 'ltr', lang: 'fr',
        prompt: 'À quel type de frontière correspond chaque région ?',
        buckets: [{ id: 'div', label: 'Divergence' }, { id: 'sub', label: 'Subduction' }, { id: 'col', label: 'Collision' }],
        cards: [
          { text: 'Dorsale médio-atlantique', bucket: 'div' }, { text: 'Rift est-africain', bucket: 'div' },
          { text: 'Andes', bucket: 'sub', explain: 'La plaque océanique Nazca plonge sous l’Amérique du Sud.' },
          { text: 'Alpes', bucket: 'col' }, { text: 'Chaîne atlasique', bucket: 'col' }
        ],
        feedback: 'Divergence : les plaques s’écartent. Subduction : une plaque océanique plonge. Collision : deux lithosphères continentales se rencontrent.' },
      { id: 'bk-rimh', subject: 'svt', level: 'bac', chapter: 'Immunité', dir: 'ltr', lang: 'fr',
        prompt: 'Range chaque élément dans la bonne réponse immunitaire.',
        buckets: [{ id: 'h', label: 'RIMH (humorale)' }, { id: 'c', label: 'RIMC (cellulaire)' }],
        cards: [
          { text: 'Anticorps', bucket: 'h' }, { text: 'Plasmocyte', bucket: 'h' }, { text: 'Complexe immun', bucket: 'h' },
          { text: 'LTc', bucket: 'c' }, { text: 'Lyse d’une cellule infectée', bucket: 'c' }, { text: 'Perforine', bucket: 'c' }
        ],
        feedback: 'La RIMH passe par les anticorps sécrétés par les plasmocytes ; la RIMC par les LTc qui lysent les cellules infectées (perforine).' }
    ],
    mount: function (host, item, api) {
      var t = tr(item);
      var bins = (item.buckets || []).map(function (b, i) { return typeof b === 'object' ? { id: String(b.id != null ? b.id : i), label: b.label } : { id: String(i), label: b }; });
      function binId(ref) {
        for (var i = 0; i < bins.length; i++) if (bins[i].id === String(ref) || U.norm(bins[i].label) === U.norm(ref)) return bins[i].id;
        if (typeof ref === 'number' && bins[ref]) return bins[ref].id;
        return String(ref);
      }
      var cards = U.shuffle((item.cards || item.items || []).map(function (c, i) {
        var o = typeof c === 'object' ? c : { text: c };
        return { k: i, text: o.text != null ? o.text : o.content, bucket: binId(o.bucket), explain: o.explain || o.feedback || '' };
      }));
      var pool = h('div', { class: 'ex-drop bk-pool', 'data-drop': 'pool', 'aria-label': t.pool });
      cards.forEach(function (c) {
        pool.appendChild(h('div', { class: 'ex-chip', 'data-drag': '', 'data-k': String(c.k), tabindex: '0', role: 'button', 'aria-pressed': 'false', html: c.text }));
      });
      var binsEl = h('div', { class: 'bk-bins', 'data-n': String(bins.length), style: { '--n': String(bins.length > 3 ? 2 : bins.length) } });
      bins.forEach(function (b) {
        binsEl.appendChild(h('div', { class: 'bk-bin' }, h('h4', { html: b.label }),
          h('div', { class: 'ex-drop', 'data-drop': b.id, tabindex: '0', role: 'button', 'aria-label': stripTags(b.label) })));
      });
      var wrap = h('div', { class: 'bk' }, pool, binsEl, h('p', { class: 'ex-hint', text: t.tapHint }));
      host.appendChild(wrap);
      var d = WaelEx.dnd(wrap, { onDrop: function () { api.ready(pool.children.length === 0); } });
      return {
        check: function () {
          var wrong = [];
          wrap.querySelectorAll('.bk-bin [data-drag]').forEach(function (chip) {
            var c = cards.filter(function (x) { return String(x.k) === chip.getAttribute('data-k'); })[0];
            var ok = chip.parentNode.getAttribute('data-drop') === c.bucket;
            chip.classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) wrong.push(c);
          });
          var sol = bins.map(function (b) {
            return '<b style="color:inherit">' + b.label + '</b> : ' + cards.filter(function (c) { return c.bucket === b.id; }).map(function (c) { return c.text; }).join(', ');
          }).join(' · ');
          var why = wrong.filter(function (c) { return c.explain; }).map(function (c) { return c.text + ' — ' + c.explain; }).join(' ');
          return { correct: wrong.length === 0, feedback: (why ? why + ' ' : '') + (wrong.length && why ? '' : (item.feedback || '')), solution: sol };
        },
        destroy: function () { d.destroy(); }
      };
    }
  });

  /* ======================================================================
     match-pairs — tap left then right; pairs share a colour
     ====================================================================== */
  WaelEx.register({
    type: 'match-pairs',
    name: 'Paires à relier',
    family: 'generic',
    inspiredBy: 'Duolingo — « Associe les paires »',
    blurb: 'Touche un élément à gauche puis son partenaire à droite : chaque paire prend sa couleur.',
    css: [
      '.ex-t-match-pairs .mp{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}',
      '.ex-t-match-pairs .mp-col{display:flex;flex-direction:column;gap:10px}',
      '.ex-t-match-pairs .ex-tile{justify-content:center;text-align:center;min-height:56px;padding:10px;font-size:15.5px}',
      '.ex-t-match-pairs .ex-tile.is-paired{--lip:color-mix(in srgb,var(--pc) 70%,#000);border-color:var(--pc);background:color-mix(in srgb,var(--pc) 10%,#fff);color:var(--ex-ink);font-weight:700}',
      '.ex-t-match-pairs .ex-tile .mp-n{position:absolute;top:-8px;inset-inline-end:-6px;width:22px;height:22px;border-radius:50%;background:var(--pc);color:#fff;font-size:12px;font-weight:900;display:none;place-items:center}',
      '.ex-t-match-pairs .ex-tile.is-paired .mp-n{display:grid}',
      '.ex-t-match-pairs .ex-tile.is-ok .mp-n{background:var(--ex-edge-ok)} .ex-t-match-pairs .ex-tile.is-ko .mp-n{background:var(--ex-red)}'
    ].join('\n'),
    items: [
      { id: 'mp-trigo', subject: 'maths', level: '1ere', chapter: 'Trigonométrie et Pythagore', dir: 'ltr', lang: 'fr',
        prompt: 'ABC est rectangle en A. Associe chaque rapport à sa définition.',
        pairs: [['cos B̂', 'AB / BC'], ['sin B̂', 'AC / BC'], ['tan B̂', 'AC / AB']],
        feedback: 'cos = adjacent / hypoténuse, sin = opposé / hypoténuse, tan = opposé / adjacent.' },
      { id: 'mp-radians', subject: 'maths', level: '2eme', chapter: 'Rotations', dir: 'ltr', lang: 'fr',
        prompt: 'Associe chaque angle en degrés à sa mesure en radians.',
        pairs: [['30°', 'π/6'], ['45°', 'π/4'], ['90°', 'π/2'], ['120°', '2π/3'], ['180°', 'π']],
        feedback: 'On multiplie par π/180 : 120° = 120π/180 = 2π/3.' },
      { id: 'mp-ions', subject: 'physique', level: '2eme', chapter: 'Tests d’identification des ions', dir: 'ltr', lang: 'fr',
        prompt: 'Associe chaque test à son résultat.',
        pairs: [['Cu²⁺ + soude', 'Précipité bleu'], ['Fe²⁺ + soude', 'Précipité vert'], ['Fe³⁺ + soude', 'Précipité rouille'], ['Cl⁻ + nitrate d’argent', 'Précipité blanc qui noircit à la lumière'], ['Na⁺ à la flamme', 'Flamme jaune']],
        feedback: 'Ce sont les tests d’identification classiques : la couleur du précipité signe l’ion.' },
      { id: 'mp-analogie', subject: 'physique', level: 'bac', chapter: 'Oscillations — analogie', dir: 'ltr', lang: 'fr',
        prompt: 'Analogie électrique ↔ mécanique : associe chaque grandeur.',
        pairs: [['L', 'm'], ['1/C', 'k'], ['R', 'h (frottement)'], ['q', 'x'], ['i', 'v']], extra: ['g'],
        feedback: 'L’équation L·q̈ + R·q̇ + q/C = 0 a la même forme que m·ẍ + h·ẋ + k·x = 0.' }
    ],
    mount: function (host, item, api) {
      var pairs = (item.pairs || []).map(function (p, i) { return { i: i, l: p[0], r: p[1] }; });
      var lefts = U.shuffle(pairs.map(function (p) { return { side: 'l', i: p.i, text: p.l }; }));
      var rights = U.shuffle(pairs.map(function (p) { return { side: 'r', i: p.i, text: p.r }; }).concat((item.extra || []).map(function (x, j) { return { side: 'r', i: -1 - j, text: x }; })));
      var link = {};          // left index → right element key
      var colorOf = {};       // left index → colour slot
      var selected = null;
      var colL = h('div', { class: 'mp-col' }), colR = h('div', { class: 'mp-col' });
      function tile(o, k) {
        var b = h('button', { class: 'ex-tile', type: 'button', 'aria-pressed': 'false', 'data-side': o.side, 'data-k': String(k) },
          h('span', { html: o.text }), h('span', { class: 'mp-n', 'aria-hidden': 'true' }));
        b.addEventListener('click', function () { tapTile(o, b); });
        o.el = b; o.key = o.side + k;
        return b;
      }
      lefts.forEach(function (o, k) { colL.appendChild(tile(o, k)); });
      rights.forEach(function (o, k) { colR.appendChild(tile(o, k)); });
      host.appendChild(h('div', { class: 'mp' }, colL, colR));
      function find(key) { return lefts.concat(rights).filter(function (o) { return o.key === key; })[0]; }
      function partnerOf(o) {
        if (o.side === 'l') return link[o.key] ? find(link[o.key]) : null;
        for (var lk in link) if (link[lk] === o.key) return find(lk);
        return null;
      }
      function unlink(o) {
        if (o.side === 'l') delete link[o.key];
        else for (var lk in link) if (link[lk] === o.key) delete link[lk];
      }
      function freeSlot() {
        var used = Object.keys(colorOf).filter(function (lk) { return link[lk]; }).map(function (lk) { return colorOf[lk]; });
        for (var s = 1; s <= 6; s++) if (used.indexOf(s) < 0) return s;
        return 1;
      }
      function tapTile(o) {
        if (partnerOf(o)) { unlink(o); selected = o; api.sfx('tap'); return paint(); }
        if (!selected) { selected = o; api.sfx('tap'); return paint(); }
        if (selected === o) { selected = null; api.sfx('tap'); return paint(); }
        if (selected.side === o.side) { selected = o; api.sfx('tap'); return paint(); }
        var l = selected.side === 'l' ? selected : o, r = selected.side === 'r' ? selected : o;
        colorOf[l.key] = freeSlot();
        link[l.key] = r.key;
        selected = null;
        api.sfx('drop');
        paint();
      }
      function paint() {
        lefts.concat(rights).forEach(function (o) {
          var p = partnerOf(o);
          var lk = o.side === 'l' ? o.key : (p ? p.key : null);
          o.el.classList.toggle('is-selected', selected === o);
          o.el.classList.toggle('is-paired', !!p);
          o.el.setAttribute('aria-pressed', selected === o || p ? 'true' : 'false');
          if (p && lk) {
            o.el.style.setProperty('--pc', 'var(--ex-pair-' + colorOf[lk] + ')');
            o.el.querySelector('.mp-n').textContent = String(colorOf[lk]);
          } else { o.el.style.removeProperty('--pc'); }
        });
        api.ready(lefts.every(function (o) { return !!link[o.key]; }));
      }
      return {
        check: function () {
          var bad = 0;
          lefts.forEach(function (o) {
            var r = find(link[o.key]);
            var ok = r && r.i === o.i;
            o.el.classList.add(ok ? 'is-ok' : 'is-ko');
            if (r) r.el.classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) bad++;
          });
          rights.forEach(function (o) { if (!partnerOf(o)) o.el.classList.add('is-disabled'); });
          return {
            correct: bad === 0,
            feedback: item.feedback || '',
            solution: pairs.map(function (p) { return p.l + ' ↔ ' + p.r; }).join(' · ')
          };
        }
      };
    }
  });

  /* ======================================================================
     order-steps — drag to reorder (and ↑ ↓ for keyboard / precision)
     ====================================================================== */
  WaelEx.register({
    type: 'order-steps',
    name: 'Remettre dans l’ordre',
    family: 'generic',
    inspiredBy: 'Brilliant — séquences et protocoles',
    blurb: 'Fais glisser les cartes pour rétablir un processus, une chronologie ou un protocole.',
    css: [
      '.ex-t-order-steps .os{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-order-steps .os-axis{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ex-muted);display:flex;align-items:center;gap:8px}',
      '.ex-t-order-steps .os-axis::after{content:"";flex:1;height:2px;background:var(--ex-track);border-radius:2px}',
      '.ex-t-order-steps .os-list{display:flex;flex-direction:column;gap:10px;list-style:none;margin:0;padding:0}',
      '.ex-t-order-steps .os-card{justify-content:flex-start;gap:10px;padding:8px 6px 8px 10px;min-height:56px;cursor:grab}',
      '.ex-t-order-steps .os-card.is-over{border-color:var(--ex-brand);background:#e6f6f8}',
      '.ex-t-order-steps .os-n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#eef6f8;color:var(--ex-brand-ink);font-weight:900;font-size:13px}',
      '.ex-t-order-steps .os-t{flex:1;min-width:0}',
      '.ex-t-order-steps .os-grip{flex:none;color:rgb(23 46 91 / .35);font-size:18px;line-height:1;letter-spacing:-2px}',
      '.ex-t-order-steps .os-mv{flex:none;display:flex;gap:2px}',
      '.ex-t-order-steps .os-mv button{width:36px;height:40px;border:0;border-radius:10px;background:transparent;color:var(--ex-muted);font-size:16px;font-weight:900}',
      '.ex-t-order-steps .os-mv button:hover{background:#eef2f7;color:var(--ex-ink)}',
      '.ex-t-order-steps .os-mv button:disabled{opacity:.25;cursor:default}',
      '.ex-t-order-steps .os-card.is-ok .os-n{background:var(--ex-edge-ok);color:#fff} .ex-t-order-steps .os-card.is-ko .os-n{background:var(--ex-red);color:#fff}',
      '.ex-t-order-steps .ex-locked .os-mv{visibility:hidden}'
    ].join('\n'),
    items: [
      { id: 'os-mitose', subject: 'svt', level: '2eme', chapter: 'Mitose', dir: 'ltr', lang: 'fr',
        prompt: 'Remets les phases de la mitose dans l’ordre.',
        steps: ['Prophase', 'Métaphase', 'Anaphase', 'Télophase'],
        feedback: 'Prophase (condensation) → métaphase (plaque équatoriale) → anaphase (séparation des chromatides) → télophase.' },
      { id: 'os-synapse', subject: 'svt', level: 'bac', chapter: 'Transmission synaptique', dir: 'ltr', lang: 'fr',
        prompt: 'Remets dans l’ordre la transmission synaptique.',
        steps: ['Arrivée du PA au bouton synaptique', 'Entrée de Ca²⁺', 'Exocytose du neurotransmetteur', 'Fixation sur les récepteurs postsynaptiques', 'Ouverture de canaux ioniques', 'Naissance d’un PPS'],
        feedback: 'Le message électrique devient chimique (neurotransmetteur), puis redevient électrique dans le neurone postsynaptique.' },
      { id: 'os-dosage', subject: 'physique', level: 'bac', chapter: 'Dosage pH-métrique', dir: 'ltr', lang: 'fr',
        prompt: 'Ordonne le protocole du dosage pH-métrique.',
        steps: ['Étalonner le pH-mètre', 'Prélever Va à la pipette jaugée', 'Placer le bécher sur l’agitateur magnétique', 'Remplir la burette de soude et ajuster le zéro', 'Verser mL par mL en relevant le pH', 'Resserrer les ajouts près du saut de pH'],
        feedback: 'On étalonne avant toute mesure, et on resserre les ajouts près de l’équivalence pour bien dessiner le saut.' },
      { id: 'os-notes', subject: 'maths', level: '1ere', chapter: 'Statistiques', dir: 'ltr', lang: 'fr',
        prompt: 'Range les notes dans l’ordre croissant : la médiane sera la 3<sup>e</sup>.',
        steps: ['7', '9', '10', '12', '15'], axis: { start: 'La plus petite', end: 'La plus grande' },
        feedback: 'Série rangée : 7, 9, 10, 12, 15. Avec 5 valeurs, la médiane est la 3<sup>e</sup> : 10.' }
    ],
    mount: function (host, item, api) {
      var t = tr(item);
      var steps = (item.steps || []).map(function (s, i) { return { i: i, text: typeof s === 'object' ? s.text : s }; });
      var arr = U.shuffle(steps);
      var guard = 0;
      while (steps.length > 1 && arr.every(function (s, k) { return s.i === k; }) && guard++ < 10) arr = U.shuffle(steps);
      var list = h('ol', { class: 'os-list' });
      var moved = false;
      arr.forEach(function (s) {
        var up = h('button', { type: 'button', 'data-nodrag': '', 'aria-label': t.moveUp, text: '↑' });
        var dn = h('button', { type: 'button', 'data-nodrag': '', 'aria-label': t.moveDown, text: '↓' });
        var li = h('li', { class: 'ex-tile os-card', 'data-drag': '', 'data-drop': '', 'data-i': String(s.i), tabindex: '0', role: 'button', 'aria-pressed': 'false' },
          h('span', { class: 'os-n' }), h('span', { class: 'os-grip', 'aria-hidden': 'true', text: '⋮⋮' }), h('span', { class: 'os-t', html: s.text }),
          h('span', { class: 'os-mv' }, up, dn));
        up.addEventListener('click', function () { shift(li, -1); });
        dn.addEventListener('click', function () { shift(li, 1); });
        list.appendChild(li);
      });
      var axis = item.axis || { start: t.start, end: t.end };
      var wrap = h('div', { class: 'os' }, h('div', { class: 'os-axis', text: axis.start }), list, h('div', { class: 'os-axis', text: axis.end }));
      host.appendChild(wrap);
      function cards() { return Array.prototype.slice.call(list.children); }
      function paint() {
        cards().forEach(function (c, k, all) {
          c.querySelector('.os-n').textContent = String(k + 1);
          var b = c.querySelectorAll('.os-mv button');
          b[0].disabled = k === 0; b[1].disabled = k === all.length - 1;
        });
        api.ready(moved);
      }
      function shift(li, dir) {
        var sib = dir < 0 ? li.previousElementSibling : li.nextElementSibling;
        if (!sib) return;
        if (dir < 0) list.insertBefore(li, sib); else list.insertBefore(sib, li);
        moved = true; api.sfx('drop'); paint();
        var btn = li.querySelector('.os-mv button:' + (dir < 0 ? 'first-child' : 'last-child'));
        if (btn && !btn.disabled) btn.focus(); else li.focus();
      }
      var d = WaelEx.dnd(list, {
        items: '.os-card', zones: '.os-card', move: false,
        onDrop: function (item2, zone, info) {
          var all = cards();
          var from = all.indexOf(item2), to = all.indexOf(zone);
          var after;
          if (info.via === 'drag' && info.y != null) { var r = zone.getBoundingClientRect(); after = info.y > r.top + r.height / 2; }
          else after = from < to;
          list.insertBefore(item2, after ? zone.nextSibling : zone);
          moved = true; paint();
        }
      });
      paint();
      return {
        check: function () {
          var bad = 0;
          cards().forEach(function (c, k) {
            var ok = String(k) === c.getAttribute('data-i');
            c.classList.remove('is-picked');
            c.classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) bad++;
          });
          return {
            correct: bad === 0,
            feedback: item.feedback || '',
            solution: steps.map(function (s, k) { return (k + 1) + '. ' + s.text; }).join(' → ')
          };
        },
        destroy: function () { d.destroy(); }
      };
    }
  });

  /* ======================================================================
     cloze — blanks with a word bank or typed input
     ====================================================================== */
  WaelEx.register({
    type: 'cloze',
    name: 'Texte à trous',
    family: 'generic',
    inspiredBy: 'Duolingo — banque de mots et saisie',
    blurb: 'Complète les trous avec la banque de mots, ou tape la réponse : accents et majuscules pardonnés.',
    css: [
      '.ex-t-cloze .cz-text{font-size:19px;font-weight:600;line-height:2.4;color:var(--ex-ink)}',
      '.ex-t-cloze .cz-blank{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;min-width:76px;min-height:44px;margin:0 3px;padding:4px 10px;border:0;border-bottom:3px solid rgb(23 46 91 / .3);border-radius:10px 10px 4px 4px;background:#f1f5f9;font-weight:800;font-size:17px;line-height:1.2;color:var(--ex-ink);cursor:pointer;transition:background-color 150ms,border-color 150ms}',
      '.ex-t-cloze .cz-blank.is-active{border-bottom-color:var(--ex-brand);background:#e6f6f8;box-shadow:inset 0 0 0 2px rgb(4 145 165 / .35)}',
      '.ex-t-cloze .cz-blank.is-filled{background:#fff;border:2px solid var(--ex-line);border-bottom-width:4px;border-bottom-color:var(--ex-edge-tile)}',
      '.ex-t-cloze .cz-blank.is-ok{background:var(--ex-ok-bg);border-color:var(--ex-edge-ok);color:var(--ex-ok)}',
      '.ex-t-cloze .cz-blank.is-ko{background:var(--ex-ko-bg);border-color:var(--ex-red);color:var(--ex-ko)}',
      '.ex-t-cloze input.cz-blank{cursor:text;text-align:center;font-family:inherit;outline:none;width:var(--w,90px);max-width:100%}',
      '.ex-t-cloze input.cz-blank:focus{border-bottom-color:var(--ex-brand);background:#fff;box-shadow:0 0 0 3px rgb(4 145 165 / .2)}',
      '.ex-t-cloze .cz-bank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px;padding-top:16px;border-top:2px solid var(--ex-track)}',
      '.ex-t-cloze .cz-bank .ex-chip.is-used{visibility:hidden}'
    ].join('\n'),
    items: [
      { id: 'cz-conjuguee', subject: 'maths', level: '2eme', chapter: 'Calcul dans ℝ', dir: 'ltr', lang: 'fr',
        prompt: 'Complète : rends le dénominateur rationnel.', mode: 'type',
        text: '1 / (√3 − 1) = (√3 + [[1]]) / [[2]]',
        feedback: 'On multiplie par la quantité conjuguée √3 + 1 : (√3 − 1)(√3 + 1) = 3 − 1 = 2.' },
      { id: 'cz-cercle', subject: 'maths', level: '2eme', chapter: 'Géométrie analytique', dir: 'ltr', lang: 'fr',
        prompt: 'Complète les caractéristiques du cercle.', mode: 'type',
        text: 'x² + y² − 4x + 6y − 3 = 0 est le cercle de centre ( [[2]] ; [[−3]] ) et de rayon [[4]].',
        feedback: '(x − 2)² + (y + 3)² = 3 + 4 + 9 = 16 : centre (2 ; −3), rayon √16 = 4.' },
      { id: 'cz-alternes', subject: 'maths', level: '1ere', chapter: 'Les angles', dir: 'ltr', lang: 'fr',
        prompt: 'Complète la définition avec la banque de mots.', mode: 'bank',
        text: 'Deux angles alternes-internes sont de part et d’autre de la [[sécante]] et à l’intérieur des deux [[parallèles]]. Ils sont alors [[égaux]].',
        bank: ['médiatrice', 'perpendiculaires', 'supplémentaires'],
        feedback: '« Alternes » : de part et d’autre de la sécante ; « internes » : entre les deux parallèles. Comme (d) // (d′), ces angles sont égaux.' },
      { id: 'cz-pa', subject: 'svt', level: 'bac', chapter: 'Potentiel d’action', dir: 'ltr', lang: 'fr',
        prompt: 'Complète le mécanisme du potentiel d’action.', mode: 'bank',
        text: 'Au repos, la membrane est à environ [[−70 mV]]. Pendant la dépolarisation, les ions [[Na⁺]] entrent ; pendant la repolarisation, les ions [[K⁺]] sortent.',
        bank: ['+30 mV', 'Ca²⁺', 'Cl⁻'],
        feedback: 'Potentiel de repos ≈ −70 mV, pic ≈ +30 mV. Dépolarisation : entrée de Na⁺. Repolarisation : sortie de K⁺.' }
    ],
    mount: function (host, item, api) {
      var t = tr(item);
      var mode = item.mode || (item.bank ? 'bank' : 'type');
      var blanks = [];
      var textEl = h('div', { class: 'cz-text' });
      var parts = String(item.text || '').split(/(\[\[[^\]]+\]\])/);
      parts.forEach(function (p) {
        var m = p.match(/^\[\[([^\]]+)\]\]$/);
        if (!m) { if (p) textEl.appendChild(h('span', { html: p })); return; }
        var alts = m[1].split('|').map(function (s) { return s.trim(); });
        var b = { alts: alts, value: null };
        if (mode === 'bank') {
          b.el = h('button', { class: 'cz-blank', type: 'button', 'aria-label': 'trou ' + (blanks.length + 1) });
          b.el.addEventListener('click', function () { tapBlank(b); });
        } else {
          var w = Math.max(3, alts[0].length + 1);
          b.el = h('input', { class: 'cz-blank', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'trou ' + (blanks.length + 1), style: { '--w': (w * 0.7 + 2) + 'em' } });
          b.el.addEventListener('input', function () { b.value = b.el.value; api.ready(blanks.every(function (x) { return x.value && x.value.trim(); })); });
        }
        blanks.push(b);
        textEl.appendChild(b.el);
      });
      host.appendChild(textEl);
      var active = null;
      var chips = [];
      if (mode === 'bank') {
        var words = [];
        blanks.forEach(function (b) { words.push(b.alts[0]); });
        (item.bank || []).forEach(function (w) { words.push(w); });
        var bank = h('div', { class: 'cz-bank', role: 'group', 'aria-label': t.bank });
        U.shuffle(words).forEach(function (w) {
          var c = { word: w, used: false };
          c.el = h('button', { class: 'ex-chip', type: 'button', html: w });
          c.el.addEventListener('click', function () { tapChip(c); });
          chips.push(c);
          bank.appendChild(c.el);
        });
        host.appendChild(bank);
        setActive(blanks[0]);
      }
      function setActive(b) {
        active = b;
        blanks.forEach(function (x) { x.el.classList.toggle('is-active', x === b && !x.chip); });
      }
      function tapChip(c) {
        if (c.used) return;
        var target = active && !active.chip ? active : blanks.filter(function (x) { return !x.chip; })[0];
        if (!target) return;
        target.chip = c; target.value = c.word; c.used = true;
        c.el.classList.add('is-used');
        target.el.innerHTML = c.word; target.el.classList.add('is-filled');
        api.sfx('drop');
        setActive(blanks.filter(function (x) { return !x.chip; })[0] || null);
        api.ready(blanks.every(function (x) { return !!x.chip; }));
      }
      function tapBlank(b) {
        if (b.chip) {
          b.chip.used = false; b.chip.el.classList.remove('is-used');
          b.chip = null; b.value = null; b.el.innerHTML = ''; b.el.classList.remove('is-filled');
          api.sfx('tap');
        }
        setActive(b);
        api.ready(false);
      }
      function same(v, alts) {
        var nv = U.norm(v);
        return alts.some(function (a) {
          if (U.norm(a) === nv) return true;
          var x = U.parseNum(v), y = U.parseNum(a);
          return isFinite(x) && isFinite(y) && Math.abs(x - y) < 1e-9;
        });
      }
      return {
        check: function () {
          var bad = 0;
          blanks.forEach(function (b) {
            var ok = same(b.value || '', b.alts);
            b.el.classList.remove('is-active');
            b.el.classList.add(ok ? 'is-ok' : 'is-ko');
            if (b.el.tagName === 'INPUT') b.el.readOnly = true;
            if (!ok) bad++;
          });
          chips.forEach(function (c) { if (!c.used) c.el.classList.add('is-disabled'); });
          return { correct: bad === 0, feedback: item.feedback || '', solution: blanks.map(function (b) { return b.alts[0]; }).join(' · ') };
        }
      };
    }
  });

  /* ======================================================================
     numeric — typed number with tolerance and a unit choice
     ====================================================================== */
  WaelEx.register({
    type: 'numeric',
    name: 'Réponse numérique',
    family: 'generic',
    inspiredBy: 'Brilliant — calcul avec unité et tolérance',
    blurb: 'Tape un nombre (virgule, fraction ou puissance de 10 acceptées) et choisis la bonne unité.',
    css: [
      '.ex-t-numeric .nu{display:flex;flex-direction:column;gap:16px}',
      '.ex-t-numeric .nu-givens{display:flex;flex-wrap:wrap;gap:6px}',
      '.ex-t-numeric .nu-given{padding:6px 12px;border-radius:10px;background:#eef6f8;color:var(--ex-brand-ink);font-weight:700;font-size:14.5px}',
      '.ex-t-numeric .nu-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.ex-t-numeric .nu-label{font-weight:800;font-size:20px;white-space:nowrap}',
      '.ex-t-numeric .nu-input{flex:1;min-width:140px;font-size:24px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}',
      '.ex-t-numeric .nu-unit{font-weight:800;font-size:20px;color:var(--ex-muted)}',
      '.ex-t-numeric .nu-units{display:flex;flex-wrap:wrap;gap:8px}',
      '.ex-t-numeric .nu-units .ex-chip{min-width:56px}',
      '.ex-t-numeric .nu-hint{font-size:13px}'
    ].join('\n'),
    items: [
      { id: 'nu-noeuds', subject: 'physique', level: '1ere', chapter: 'Loi des nœuds', dir: 'ltr', lang: 'fr',
        prompt: 'Au nœud N arrive I₁ = 0,35 A. Repartent I₂ = 0,12 A et I₃. Calcule I₃.',
        label: 'I₃ =', answer: 0.23, unit: 'A', units: ['A', 'mA', 'V'], accept: { mA: 1000 }, tolerance: 0.001,
        solution: '0,23 A',
        feedback: 'La somme des intensités qui arrivent à un nœud est égale à la somme de celles qui en repartent : I₃ = 0,35 − 0,12 = 0,23 A.' },
      { id: 'nu-poids', subject: 'physique', level: '1ere', chapter: 'Poids et masse', dir: 'ltr', lang: 'fr',
        prompt: 'Calcule le poids d’un sac de 500 g.', givens: ['m = 500 g', 'g = 9,8 N/kg'],
        label: 'P =', answer: 4.9, unit: 'N', units: ['N', 'kg', 'g'], tolerance: 0.01,
        misconceptions: [{ value: 4900, feedback: 'Tu as gardé m = 500 g : la masse doit être en kilogrammes.' }],
        solution: '4,9 N',
        feedback: 'P = m·g, avec m en kilogrammes : 0,5 × 9,8 = 4,9 N.' },
      { id: 'nu-thales', subject: 'maths', level: '1ere', chapter: 'Thalès', dir: 'ltr', lang: 'fr',
        prompt: 'Dans ABC, M ∈ [AB] et N ∈ [AC] avec (MN) // (BC). AM = 3, AB = 5 et AC = 10. Calcule AN.',
        label: 'AN =', answer: 6, tolerance: 0.001, solution: '6',
        feedback: 'D’après Thalès, AM/AB = AN/AC, donc AN = 10 × 3/5 = 6.' },
      { id: 'nu-kwh', subject: 'physique', level: '2eme', chapter: 'Puissance et énergie électriques', dir: 'ltr', lang: 'fr',
        prompt: 'Une lampe de 60 W reste allumée 5 h. Quelle énergie consomme-t-elle ?',
        label: 'W =', answer: 0.3, unit: 'kWh', units: ['kWh', 'Wh', 'J', 'W'], accept: { Wh: 1000, J: 3600000 }, tolRel: 0.005,
        solution: '0,3 kWh (= 300 Wh = 1,08·10⁶ J)',
        feedback: 'W = P·Δt = 60 W × 5 h = 300 Wh = 0,3 kWh (soit 1,08·10⁶ J).' },
      { id: 'nu-ph', subject: 'physique', level: 'bac', chapter: 'pH des solutions', dir: 'ltr', lang: 'fr',
        prompt: 'Acide faible : C = 0,1 mol/L, pKa = 4,8. Calcule le pH.',
        label: 'pH =', answer: 2.9, tolerance: 0.05, solution: '2,9',
        feedback: 'pH = ½(pKa − log C) = ½(4,8 + 1) = 2,9 — valable si l’acide est faiblement ionisé.' },
      { id: 'nu-pgcd', subject: 'maths', level: '1ere', chapter: 'Activités numériques I', dir: 'ltr', lang: 'fr',
        prompt: 'Calcule PGCD(84 ; 126).', label: 'PGCD =', answer: 42, tolerance: 0, solution: '42',
        misconceptions: [{ value: 252, feedback: '252 est le PPCM, pas le PGCD.' }, { value: 21, feedback: 'Il manque un facteur 2 commun.' }],
        feedback: '84 = 2²·3·7 et 126 = 2·3²·7. On garde les facteurs communs avec le plus petit exposant : 2·3·7 = 42.' }
    ],
    mount: function (host, item, api) {
      var t = tr(item);
      var unit = null;
      var units = item.units || null;
      var wrap = h('div', { class: 'nu' });
      if (item.givens && item.givens.length) {
        wrap.appendChild(h('div', { class: 'nu-givens ex-ltr' }, item.givens.map(function (g) { return h('span', { class: 'nu-given', html: g }); })));
      }
      var neg = item.answer < 0 || item.allowNegative;
      var input = h('input', { class: 'ex-input nu-input', type: 'text', inputmode: neg ? 'text' : 'decimal', autocomplete: 'off', placeholder: '?', 'aria-label': t.answer });
      var row = h('div', { class: 'nu-row ex-ltr' }, item.label ? h('span', { class: 'nu-label', html: item.label }) : null, input,
        (!units && item.unit) ? h('span', { class: 'nu-unit', html: item.unit }) : null);
      wrap.appendChild(row);
      var unitBtns = [];
      if (units) {
        var ub = h('div', { class: 'nu-units ex-ltr', role: 'radiogroup', 'aria-label': t.unit });
        units.forEach(function (u) {
          var b = h('button', { class: 'ex-chip', type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-pressed': 'false', html: u });
          b.addEventListener('click', function () {
            unit = u; api.sfx('tap');
            unitBtns.forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', String(on)); x.setAttribute('aria-checked', String(on)); });
            sync();
          });
          unitBtns.push(b); ub.appendChild(b);
        });
        wrap.appendChild(h('div', { class: 'ex-stack', style: { gap: '6px' } }, h('span', { class: 'ex-label', text: t.unit }), ub));
      }
      wrap.appendChild(h('p', { class: 'ex-hint nu-hint', text: item.lang === 'ar' ? 'مثال: 0,25 أو 1/4 أو 2×10^3' : (item.lang === 'en' ? 'e.g. 0.25, 1/4 or 2×10^3' : 'Ex. : 0,25 · 1/4 · 2×10^3') }));
      host.appendChild(wrap);
      function sync() { api.ready(isFinite(U.parseNum(input.value)) && (!units || !!unit)); }
      input.addEventListener('input', sync);
      setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 80);
      return {
        check: function () {
          var v = U.parseNum(input.value);
          var u = units ? unit : item.unit;
          var factor = (!item.unit || u === item.unit) ? 1 : (item.accept && item.accept[u] != null ? item.accept[u] : null);
          var target = item.answer * (factor || 1);
          var tol = item.tolerance != null ? item.tolerance * (factor || 1) : Math.abs(target) * (item.tolRel != null ? item.tolRel : 0.005);
          var valueOk = Math.abs(v - target) <= tol + 1e-12;
          var correct = valueOk && factor != null;
          input.readOnly = true;
          input.classList.add(correct ? 'is-ok' : 'is-ko');
          unitBtns.forEach(function (b) {
            var bu = stripTags(b.innerHTML);
            if (bu === u) b.classList.add(factor != null ? 'is-ok' : 'is-ko');
            else if (factor == null && bu === item.unit) b.classList.add('is-ok');
          });
          var extra = '';
          if (!correct) {
            (item.misconceptions || []).forEach(function (m) {
              if (!extra && Math.abs(v - m.value) <= Math.abs(m.value) * 0.005 + 1e-9 && (!m.unit || m.unit === u)) extra = m.feedback;
            });
            if (!extra && factor == null && Math.abs(v - item.answer) <= (item.tolerance != null ? item.tolerance : Math.abs(item.answer) * 0.005) + 1e-12) extra = 'La valeur est juste, mais pas l’unité.';
          }
          return {
            correct: correct,
            feedback: (extra ? extra + ' ' : '') + (item.feedback || ''),
            solution: item.solution || (U.fmt(item.answer, 4) + (item.unit ? ' ' + item.unit : ''))
          };
        }
      };
    }
  });
})();
