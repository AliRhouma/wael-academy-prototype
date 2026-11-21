/* ==========================================================================
   Wael Academy — Atelier d'exercices — kit « langues-humanites »
   Types : tiles · highlight · i3rab · root · transform · argmap · timeline ·
           map-hotspot · chat · errorhunt
   + items fed to the shell's generic types (mcq, bucket, match-pairs,
     order-steps, cloze, numeric).
   Content: docs/exercises/research/languages.md + humanities.md (answers and
   feedback kept from the research; a few items marked « written for the
   exercise » fill gaps the research leaves).
   Plain ES5-ish vanilla JS, no modules, works from file://.
   ========================================================================== */
(function () {
  'use strict';

  var W = window.WaelEx;
  if (!W || typeof W.register !== 'function') return;

  var FAMILY = 'langues-humanites';

  var ICONS = {
    'tiles': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="6" height="5" rx="1.5"/><rect x="10.5" y="4" width="5" height="5" rx="1.5"/><rect x="17" y="4" width="4.5" height="5" rx="1.5"/><path d="M3 15h18M3 19.5h11"/></svg>',
    'highlight': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 11h5M15 11h5M4 16h9"/><rect x="9" y="8.5" width="6" height="5" rx="1.2"/><path d="m14 19 2.5 2.5L21 17"/></svg>',
    'i3rab': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16"/><rect x="7" y="12" width="10" height="4.5" rx="2.2"/><path d="M12 8v4M9 20h6"/></svg>',
    'root': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="14" width="5" height="6" rx="1.4"/><rect x="9.5" y="14" width="5" height="6" rx="1.4"/><rect x="16" y="14" width="5" height="6" rx="1.4"/><path d="M5.5 10V4h13v6M12 4v6"/></svg>',
    'transform': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h12M4 10h8"/><path d="m15 13 3 3-3 3"/><path d="M4 16h14M4 20h7"/></svg>',
    'argmap': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2.5" width="8" height="4.5" rx="1.4"/><rect x="2.5" y="12" width="7" height="4" rx="1.4"/><rect x="14.5" y="12" width="7" height="4" rx="1.4"/><path d="M12 7v2.5M6 12V9.5h12V12M6 16v2.5h12V16M12 18.5v3"/></svg>',
    'timeline': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/><path d="M6 9.5V5M12 14.5V19M18 9.5V5"/></svg>',
    'map-hotspot': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 3.5V18M15 6v14.5"/><circle cx="12" cy="11" r="2"/></svg>',
    'chat': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5.5h11a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H9l-3.5 3v-3h-2a2 2 0 0 1-2-2V7.5"/><path d="M19.5 10.5h1a1 1 0 0 1 1 1V18l-2.5-2h-6"/></svg>',
    'errorhunt': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 8.5l5 4M13 8.5l-5 4"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    if (props) {
      for (var k in props) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
        var v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'html') n.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    if (kids != null) {
      (Array.isArray(kids) ? kids : [kids]).forEach(function (c) {
        if (c == null || c === false) return;
        n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return n;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  }
  function sfx(api, k) { try { if (api && typeof api.sfx === 'function') api.sfx(k); } catch (e) { /* silent */ } }
  function ready(api, b) { try { if (api && typeof api.ready === 'function') api.ready(!!b); } catch (e) { /* silent */ } }
  function isRtl(item, api) { return item.dir ? item.dir === 'rtl' : !!(api && api.rtl); }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // shuffle so that the result is not the original order (when possible)
  function shuffleAway(arr) {
    if (arr.length < 2) return arr.slice();
    var a, tries = 0;
    do { a = shuffle(arr); tries++; } while (tries < 12 && a.every(function (x, i) { return x === arr[i]; }));
    return a;
  }
  function uniq(a) { var s = []; a.forEach(function (x) { if (s.indexOf(x) < 0) s.push(x); }); return s; }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) < 0) return false;
    return true;
  }

  /* ---- normalisation of typed answers ------------------------------------ */
  var AR_DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g; // harakat, tanwin, shadda, sukun, dagger alef, tatweel
  function normAr(s) {
    return String(s)
      .replace(AR_DIACRITICS, '')
      .replace(/[آأإٱ]/g, 'ا')   // آ أ إ ٱ → ا
      .replace(/ة/g, 'ه')                         // ة → ه
      .replace(/ى/g, 'ي')                         // ى → ي
      .replace(/ؤ/g, 'و')                         // ؤ → و
      .replace(/ئ/g, 'ي');                        // ئ → ي
  }
  function stripAccents(s) {
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }
  function normText(s, lang, opts) {
    opts = opts || {};
    var t = String(s || '');
    t = t.replace(/[’‘`´]/g, "'");
    if (lang === 'ar') t = normAr(t);
    t = t.toLowerCase();
    if (lang === 'en') {
      t = t.replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not')
           .replace(/n't\b/g, ' not').replace(/\bgotten\b/g, 'got');
    }
    if (opts.noAccents) t = stripAccents(t);
    // punctuation (latin + arabic) → space ; keep apostrophes inside words
    t = t.replace(/[.,;:!?¿¡"«»“”()\[\]{}…—–\-\/،؛؟٫٬]/g, ' ');
    t = t.replace(/\s*'\s*/g, "'");
    return t.replace(/\s+/g, ' ').trim();
  }

  /* ---- microcopy (content language, not UI) ------------------------------ */
  var L = {
    fr: { placed: 'bien placées', of: 'sur', missing: 'Il manque', extra: 'En trop', accents: 'Attention aux accents.', bank: 'Banque de mots', yourAnswer: 'Ta réponse', answerHere: 'Touche les mots pour construire ta phrase', write: 'Écris la phrase transformée…', role: 'Fonction', mark: 'Marque', fix: 'Corrige :', tapToFix: 'Touche le mot fautif.', you: 'Toi', expected: 'Attendu' },
    en: { placed: 'in the right place', of: 'of', missing: 'Missing', extra: 'Extra', accents: 'Watch the spelling.', bank: 'Word bank', yourAnswer: 'Your answer', answerHere: 'Tap the words to build your sentence', write: 'Type the new sentence…', role: 'Role', mark: 'Mark', fix: 'Fix:', tapToFix: 'Tap the wrong word.', you: 'You', expected: 'Expected' },
    ar: { placed: 'في مكانها', of: 'من', missing: 'ينقص', extra: 'زائد', accents: 'انتبه إلى الرسم.', bank: 'بنك الكلمات', yourAnswer: 'جوابك', answerHere: 'المس البطاقات لتركيب الجملة', write: 'اكتب الجملة بعد التحويل…', role: 'الوظيفة', mark: 'علامة الإعراب', fix: 'صحّح :', tapToFix: 'المس الكلمة الخاطئة.', you: 'أنت', expected: 'المطلوب' }
  };
  function tx(item) { return L[item.lang] || L.fr; }

  /* ------------------------------------------------------------------------
     Drag & drop — [data-drag] items, [data-drop] zones, tap-to-pick /
     tap-to-place fallback. Uses the shell's WaelEx.dnd when it exists,
     otherwise a local implementation with the same classes
     (.is-picked / .is-dragging / .is-armed / .is-over / .ex-ghost).
     onDrop(dragId, zoneId) receives the data-drag / data-drop values.
     ------------------------------------------------------------------------ */
  function attrOf(x, name) {
    if (x == null) return null;
    if (typeof x === 'string') return x;
    if (x.getAttribute) return x.getAttribute(name);
    if (x.el && x.el.getAttribute) return x.el.getAttribute(name);
    if (x.id != null) return String(x.id);
    return null;
  }
  function dragDrop(root, api, onDrop, isLocked) {
    if (typeof W.dnd === 'function') {
      try {
        // move:false — we re-render from state; the shell plays pick / drop itself (quiet = true)
        var handle = W.dnd(root, {
          items: '[data-drag]', zones: '[data-drop]', move: false,
          accept: function () { return !isLocked(); },
          onDrop: function (a, b) {
            if (isLocked()) return;
            var dragId = attrOf(a, 'data-drag'), zoneId = attrOf(b, 'data-drop');
            if (dragId != null && zoneId != null) onDrop(dragId, zoneId, true);
          }
        });
        return { destroy: function () { if (handle && typeof handle.destroy === 'function') handle.destroy(); } };
      } catch (e) { /* fall back to the local one */ }
    }
    return localDnd(root, api, onDrop, isLocked);
  }
  function localDnd(root, api, onDrop, isLocked) {
    var picked = null, suppress = false, start = null, ghost = null, src = null, over = null;
    function zones() { return root.querySelectorAll('[data-drop]'); }
    function arm(on) { Array.prototype.forEach.call(zones(), function (z) { z.classList.toggle('is-armed', on); }); }
    function clearPick() { if (picked) picked.classList.remove('is-picked'); picked = null; arm(false); }
    function pick(d) { clearPick(); picked = d; d.classList.add('is-picked'); arm(true); sfx(api, 'pick'); }
    function onClick(e) {
      if (suppress) { suppress = false; return; }
      if (isLocked()) return;
      var d = e.target.closest('[data-drag]'), z = e.target.closest('[data-drop]');
      if (d && !root.contains(d)) d = null;
      if (z && !root.contains(z)) z = null;
      if (d) {
        if (picked === d) { clearPick(); return; }
        if (picked && z && !z.contains(picked)) { var p0 = picked; clearPick(); onDrop(p0.getAttribute('data-drag'), z.getAttribute('data-drop')); return; }
        pick(d); return;
      }
      if (z && picked) { var p = picked; clearPick(); onDrop(p.getAttribute('data-drag'), z.getAttribute('data-drop')); }
    }
    function onDown(e) {
      if (isLocked() || (e.button != null && e.button > 0)) return;
      var d = e.target.closest('[data-drag]');
      if (!d || !root.contains(d)) return;
      src = d; start = { x: e.clientX, y: e.clientY };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onCancel);
    }
    function zoneAt(x, y) {
      var hit = document.elementFromPoint(x, y);
      var z = hit && hit.closest ? hit.closest('[data-drop]') : null;
      return z && root.contains(z) ? z : null;
    }
    function onMove(e) {
      if (!start) return;
      if (!ghost) {
        if (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) < 7) return;
        var r = src.getBoundingClientRect();
        ghost = src.cloneNode(true);
        ghost.classList.add('ex-ghost');
        ghost.classList.remove('is-picked');
        ghost.style.width = r.width + 'px';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.removeAttribute('data-drag');
        (root.closest('[dir]') || root).appendChild(ghost);
        start.dx = start.x - r.left; start.dy = start.y - r.top;
        src.classList.add('is-dragging');
        clearPick(); arm(true);
        sfx(api, 'pick');
      }
      ghost.style.transform = 'translate(' + (e.clientX - start.dx) + 'px,' + (e.clientY - start.dy) + 'px)';
      var z = zoneAt(e.clientX, e.clientY);
      if (z !== over) { if (over) over.classList.remove('is-over'); over = z; if (over) over.classList.add('is-over'); }
      e.preventDefault();
    }
    function end() {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      if (src) src.classList.remove('is-dragging');
      if (over) over.classList.remove('is-over');
      arm(false);
    }
    function onUp() {
      var wasDrag = !!ghost, z = over, s = src;
      end();
      if (wasDrag) {
        suppress = true; setTimeout(function () { suppress = false; }, 0);
        if (z && s) onDrop(s.getAttribute('data-drag'), z.getAttribute('data-drop'));
      }
      ghost = null; src = null; start = null; over = null;
    }
    function onCancel() { end(); ghost = null; src = null; start = null; over = null; }
    root.addEventListener('click', onClick);
    root.addEventListener('pointerdown', onDown);
    return {
      clear: clearPick,
      destroy: function () {
        root.removeEventListener('click', onClick);
        root.removeEventListener('pointerdown', onDown);
        onCancel();
      }
    };
  }

  /* ------------------------------------------------------------------------
     Shared CSS (scoped to this kit's type classes) — injected once.
     ------------------------------------------------------------------------ */
  var TYPES = ['tiles', 'highlight', 'i3rab', 'root', 'transform', 'argmap', 'timeline', 'map-hotspot', 'chat', 'errorhunt'];
  var S = ':is(' + TYPES.map(function (t) { return '.ex-t-' + t; }).join(',') + ')';
  var BASE_CSS = [
    S + ' .lh { display:flex; flex-direction:column; gap:16px; color:var(--ex-ink); font-family:var(--ex-font); }',
    S + ' .lh[dir="rtl"] { font-family:var(--ex-font-ar); }',
    S + ' .lh[dir="rtl"] *, ' + S + ' .lh [dir="rtl"] { letter-spacing:0; font-style:normal; }',
    S + ' .lh-ltr { direction:ltr; unicode-bidi:isolate; font-family:var(--ex-font); }',
    S + ' .lh-rtl { direction:rtl; unicode-bidi:isolate; font-family:var(--ex-font-ar); }',
    S + ' .lh-label { font-size:12px; font-weight:800; letter-spacing:.06em; text-transform:uppercase; color:var(--ex-muted); }',
    S + ' .lh[dir="rtl"] .lh-label { letter-spacing:0; text-transform:none; font-size:13px; }',
    S + ' .lh-card { background:var(--ex-card); border:2px solid var(--ex-line); border-radius:20px; padding:16px; }',
    S + ' .lh-quote { position:relative; padding:14px 16px; border-radius:16px; background:var(--ex-card); border:2px solid var(--ex-line); font-size:18px; font-weight:600; line-height:1.6; }',
    S + ' .lh-quote::before { content:""; position:absolute; inset-block:12px; inset-inline-start:-2px; width:4px; border-radius:4px; background:var(--ex-gold); }',
    S + ' .lh-bank { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }',
    S + ' .lh-done .ex-chip, ' + S + ' .lh-done .ex-tile, ' + S + ' .lh-done [data-drag] { cursor:default; }',
    S + ' .lh-pop { animation: lh-pop 220ms cubic-bezier(.34,1.56,.64,1) both; }',
    S + ' .lh-shake { animation: lh-shake 320ms; }',
    '@keyframes lh-pop { 0% { transform:scale(.7); opacity:.3 } 100% { transform:scale(1); opacity:1 } }',
    '@keyframes lh-shake { 0%,100% { translate:0 } 25% { translate:-4px 0 } 75% { translate:4px 0 } }',
    '@media (prefers-reduced-motion: reduce) { ' + S + ' .lh-pop, ' + S + ' .lh-shake { animation:none; } }'
  ].join('\n');
  (function injectBase() {
    if (document.getElementById('lh-kit-base')) return;
    var st = document.createElement('style');
    st.id = 'lh-kit-base';
    st.textContent = BASE_CSS;
    (document.head || document.documentElement).appendChild(st);
  })();

  function frame(host, item, type, api) {
    var rtl = isRtl(item, api);
    var wrap = el('div', { class: 'ex-t-' + type });
    var root = el('div', { class: 'lh lh-' + type, dir: rtl ? 'rtl' : 'ltr', lang: item.lang || (rtl ? 'ar' : 'fr') });
    wrap.appendChild(root);
    host.appendChild(wrap);
    return { wrap: wrap, root: root, rtl: rtl };
  }
  function unmount(host, wrap) { if (wrap && wrap.parentNode === host) host.removeChild(wrap); }

  function feedbackOf(item, extra) {
    var f = item.feedback || '';
    return extra ? (extra + (f ? ' ' + f : '')) : f;
  }

  /* ========================================================================
     1. tiles — Duolingo sentence builder (FR / EN / AR, translate)
     item: { source?:{text,lang,dir}, tiles:[...], answers:[[...]], end?:'.', solution? }
     ======================================================================== */
  W.register({
    type: 'tiles',
    icon: ICONS['tiles'],
    name: 'Construire la phrase',
    family: FAMILY,
    inspiredBy: 'Duolingo — sentence builder',
    blurb: 'Touche les tuiles dans l’ordre pour bâtir la phrase ; une tuile piège ne sert à rien. Marche en français, en anglais et en arabe (التعريب).',
    css: [
      '.ex-t-tiles .lh-tl-src { display:flex; gap:12px; align-items:flex-start; }',
      '.ex-t-tiles .lh-tl-bubble { position:relative; flex:1; padding:12px 16px; border:2px solid var(--ex-line); border-radius:18px; background:var(--ex-card); font-size:18px; font-weight:700; }',
      '.ex-t-tiles .lh-tl-line { min-height:64px; display:flex; flex-wrap:wrap; gap:8px; align-content:flex-start; padding:8px 2px 12px;',
      '  background-image:repeating-linear-gradient(to bottom, transparent 0 58px, var(--ex-line) 58px 60px); }',
      '.ex-t-tiles .lh-tl-line:empty::before { content:attr(data-empty); color:var(--ex-muted); font-weight:500; font-size:14px; padding:12px 4px; }',
      '.ex-t-tiles .lh-tl-bank { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; padding-top:4px; }',
      '.ex-t-tiles .lh-tl-slot { display:inline-flex; border-radius:12px; background:var(--ex-track); }',
      '.ex-t-tiles .lh-tl-slot > .ex-chip { visibility:visible; }',
      '.ex-t-tiles .lh-tl-slot.is-used > .ex-chip { visibility:hidden; }',
      '.ex-t-tiles .lh[dir="rtl"] .ex-chip, .ex-t-tiles .lh-rtl .ex-chip { font-size:18px; }'
    ].join('\n'),
    items: [
      { id: 'lh-tiles-en-1', subject: 'anglais', level: '1ere', chapter: 'Grammar 10 — present perfect', dir: 'ltr', lang: 'en',
        prompt: 'Build the sentence.',
        tiles: ['has', 'She', 'just', 'finished', 'her', 'homework', 'yet'],
        answers: [['She', 'has', 'just', 'finished', 'her', 'homework']], end: '.',
        feedback: "'Just' goes between 'has' and the past participle; 'yet' is used in questions and negatives." },
      { id: 'lh-tiles-en-2', subject: 'anglais', level: '2eme', chapter: 'Arts — fables', dir: 'ltr', lang: 'en',
        prompt: 'Build the moral of the fable.',
        tiles: ['trust', 'Never', 'flatterer', 'a', 'always'],
        answers: [['Never', 'trust', 'a', 'flatterer']], end: '.',
        feedback: 'Fables end with a moral — here, beware of flatterers.' },
      { id: 'lh-tiles-en-3', subject: 'anglais', level: '3eme', chapter: 'M3 — relative clauses', dir: 'ltr', lang: 'en',
        prompt: 'Build the sentence with a relative clause.',
        tiles: ['Djerba', 'is', 'island', 'an', 'which', 'attracts', 'many tourists', 'who'],
        answers: [['Djerba', 'is', 'an', 'island', 'which', 'attracts', 'many tourists']], end: '.',
        feedback: "'Which' for things and places, 'who' for people." },
      { id: 'lh-tiles-fr-1', subject: 'francais', level: '1ere', chapter: 'Oral — interrogation indirecte', dir: 'ltr', lang: 'fr',
        prompt: 'Rapporte la question « Où vas-tu ? » : construis la phrase.',
        tiles: ['demande', 'Il', 'me', 'où', 'je', 'vais', 'vas-tu', '?'],
        answers: [['Il', 'me', 'demande', 'où', 'je', 'vais']], end: '.',
        feedback: 'Pas d’inversion ni de point d’interrogation dans l’interrogation indirecte.' },
      { id: 'lh-tiles-ar-1', subject: 'arabe', level: '2eme', chapter: 'التعريب (شعبة الآداب)', dir: 'rtl', lang: 'ar',
        prompt: 'ركّب الترجمة من البطاقات.',
        source: { text: 'La liberté est un droit.', lang: 'fr', dir: 'ltr' },
        tiles: ['الحرّيةُ', 'حقٌّ', 'هي', 'من', 'الحقوق'],
        answers: [['الحرّيةُ', 'حقٌّ']], end: '.',
        feedback: '« لا نترجم "est" : الجملة الاسمية العربية لا تحتاج فعل كينونة في الحاضر. »' },
      { id: 'lh-tiles-philo-1', subject: 'philo', level: '3eme', chapter: 'الأثر — كانط (شعبة الآداب)', dir: 'rtl', lang: 'ar',
        prompt: 'ركّب شعار الأنوار عند كانط.',
        tiles: ['تجرّأ', 'على', 'استعمال', 'عقلك', 'بنفسك', 'الآخرين'],
        answers: [['تجرّأ', 'على', 'استعمال', 'عقلك', 'بنفسك']], end: '!',
        feedback: '« الأنوار عند كانط خروج الإنسان من القصور الذي هو مسؤول عنه. »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'tiles', api), root = f.root, t = tx(item), locked = false;
      var tiles = item.tiles.map(function (s, i) { return { i: i, text: s }; });
      var order = shuffleAway(tiles);
      var line = [];   // indexes in answer order

      if (item.source) {
        var srcDir = item.source.dir || 'ltr';
        root.appendChild(el('div', { class: 'lh-tl-src' }, [
          el('div', { class: 'lh-tl-bubble ' + (srcDir === 'rtl' ? 'lh-rtl' : 'lh-ltr'), dir: srcDir, lang: item.source.lang || null, text: item.source.text })
        ]));
      }
      var lineEl = el('div', { class: 'lh-tl-line', 'data-empty': t.answerHere, role: 'list', 'aria-label': t.yourAnswer });
      var bankEl = el('div', { class: 'lh-tl-bank', role: 'list', 'aria-label': t.bank });
      root.appendChild(lineEl);
      root.appendChild(bankEl);

      var bankBtns = {};
      order.forEach(function (tile) {
        var b = el('button', { type: 'button', class: 'ex-chip', text: tile.text, onclick: function () { if (!locked) put(tile.i); } });
        var slot = el('span', { class: 'lh-tl-slot', role: 'listitem' }, b);
        bankBtns[tile.i] = slot;
        bankEl.appendChild(slot);
      });

      function render() {
        lineEl.innerHTML = '';
        line.forEach(function (i, pos) {
          var b = el('button', { type: 'button', class: 'ex-chip lh-pop', role: 'listitem', text: tiles[i].text,
            onclick: function () { if (!locked) take(pos); } });
          lineEl.appendChild(b);
        });
        Object.keys(bankBtns).forEach(function (k) { bankBtns[k].classList.toggle('is-used', line.indexOf(+k) >= 0); });
        ready(api, line.length > 0);
      }
      function put(i) { if (line.indexOf(i) >= 0) return; line.push(i); sfx(api, 'tap'); render(); }
      function take(pos) { line.splice(pos, 1); sfx(api, 'tap'); render(); }
      render();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var said = normText(line.map(function (i) { return tiles[i].text; }).join(' '), item.lang);
          var ok = item.answers.some(function (a) { return normText(a.join(' '), item.lang) === said; });
          Array.prototype.forEach.call(lineEl.children, function (c) { c.classList.add(ok ? 'is-ok' : 'is-ko'); });
          var sol = item.solution || (item.answers[0].join(' ') + (item.end || ''));
          return { correct: ok, feedback: feedbackOf(item), solution: sol };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     2. highlight — tap the words / the sentence (figure, thèse, verbe…)
     item: { text: '… [[target]] …', unit?: 'word' | 'sentence' }
     Arabic: highlight with background on inline spans, no padding, so the
     contextual letter forms never break.
     ======================================================================== */
  function parseMarked(text) {
    // → [{ text, target, group }]
    var out = [], re = /\[\[([\s\S]+?)\]\]/g, last = 0, m, g = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ text: text.slice(last, m.index), target: false });
      out.push({ text: m[1], target: true, group: g++ });
      last = re.lastIndex;
    }
    if (last < text.length) out.push({ text: text.slice(last), target: false });
    return out;
  }
  var PUNCT_ONLY = /^[\s.,;:!?¿¡"'«»“”()\[\]{}…—–\-\/،؛؟]+$/;
  var LEAD = /^([«"“(\[]+)/, TRAIL = /([.,;:!?»"”)\]…،؛؟]+)$/;

  W.register({
    type: 'highlight',
    icon: ICONS['highlight'],
    name: 'Surligner dans le texte',
    family: FAMILY,
    inspiredBy: 'Brilliant — tap-to-select in a text',
    blurb: 'Touche les mots qui répondent : la figure, le connecteur, les mots d’un champ lexical… ou toute la phrase qui porte la thèse.',
    css: [
      '.ex-t-highlight .lh-hl-text { font-size:20px; font-weight:600; line-height:2.15; text-align:start; padding:16px; border:2px solid var(--ex-line); border-radius:20px; background:var(--ex-card); }',
      '.ex-t-highlight .lh[dir="rtl"] .lh-hl-text { font-size:23px; line-height:2.3; }',
      '.ex-t-highlight .lh-w { cursor:pointer; border-radius:6px; -webkit-box-decoration-break:clone; box-decoration-break:clone; transition:background-color 150ms, color 150ms, box-shadow 150ms; -webkit-tap-highlight-color:transparent; }',
      '.ex-t-highlight .lh[dir="ltr"] .lh-w { padding:2px 3px; margin:0 -1px; }',
      '@media (hover:hover) { .ex-t-highlight .lh-w:hover { background:rgb(4 145 165 / .10); } }',
      '.ex-t-highlight .lh-w.is-on { background:var(--ex-lime); color:var(--ex-navy); box-shadow:0 2px 0 var(--ex-edge-lime, #5bcd3f); }',
      '.ex-t-highlight .lh-w.is-ok { background:var(--ex-ok-bg); color:var(--ex-ok); box-shadow:0 2px 0 var(--ex-ok); }',
      '.ex-t-highlight .lh-w.is-ko { background:var(--ex-ko-bg); color:var(--ex-ko); box-shadow:0 2px 0 var(--ex-ko); text-decoration:line-through; text-decoration-thickness:2px; }',
      '.ex-t-highlight .lh-w.is-missed { box-shadow:inset 0 -3px 0 var(--ex-ok); color:var(--ex-ok); }',
      '.ex-t-highlight .lh-w:focus-visible { outline:3px solid var(--ex-brand); outline-offset:1px; }',
      '.ex-t-highlight .lh-sent { display:inline; }',
      '.ex-t-highlight .lh-hl-count { font-size:13px; font-weight:700; color:var(--ex-muted); }'
    ].join('\n'),
    items: [
      { id: 'lh-hl-ar-1', subject: 'arabe', level: '1ere', chapter: 'المحور 1 : شعر الغزل', dir: 'rtl', lang: 'ar',
        prompt: 'المسِ الكلمة التي يقلب بها الشاعر معنى "الجهاد".',
        text: 'يقولونَ جاهِدْ يا جميلُ بغزوةٍ ... وأيَّ جهادٍ [[غيرَهُنَّ]] أُريدُ',
        solution: 'غيرَهُنَّ',
        feedback: '« يحوّل جميل الجهاد من القتال إلى الحبّ : لا جهاد له إلّا في النساء. هذه صورة المحبّ المتفاني في الغزل العذري. »' },
      { id: 'lh-hl-ar-2', subject: 'arabe', level: '1ere', chapter: 'اللغة : رتبة الجملة', dir: 'rtl', lang: 'ar',
        prompt: 'المسِ كلمات الجملة الاعتراضية.',
        text: 'قالَ الراوي — [[والحقُّ يُقالُ]] — إنَّ البحرَ كانَ هادئًا.',
        solution: 'والحقُّ يُقالُ',
        feedback: '« الجملة الاعتراضية تقع بين متلازمين (القول ومقوله) ويمكن حذفها دون أن يختلّ المعنى ؛ لا محلّ لها من الإعراب. »' },
      { id: 'lh-hl-ar-3', subject: 'arabe', level: '2eme', chapter: 'محور 4 : الرومنطيقية', dir: 'rtl', lang: 'ar',
        prompt: 'المسِ الكلمات التي تجعل الطبيعة شخصًا يحسّ.',
        text: '[[بكى]] الغابُ لمّا [[رآني]] وحيدًا، و[[همسَ]] الجدولُ بأسراري.',
        solution: 'بكى · رآني · همسَ',
        feedback: '« التشخيص أداة رومنطيقية أساسية : الطبيعة تشارك الشاعر حزنه. »' },
      { id: 'lh-hl-fr-1', subject: 'francais', level: '1ere', chapter: 'Module 2 — décrire un lieu', dir: 'ltr', lang: 'fr',
        prompt: 'Touche toutes les expansions du nom « rue ».',
        text: 'Une [[petite]] rue [[pavée]], [[bordée de cafés aux terrasses bruyantes]], descend vers la Seine.',
        solution: 'petite · pavée · bordée de cafés aux terrasses bruyantes',
        feedback: 'Adjectif épithète, participe, groupe participial : trois façons d’enrichir le GN pour décrire un lieu.' },
      { id: 'lh-hl-fr-2', subject: 'francais', level: 'bac', chapter: 'Module 2 — l’écrivain engagé (Lettres)', dir: 'ltr', lang: 'fr', unit: 'sentence',
        prompt: 'Touche la phrase qui exprime la thèse.',
        text: '[[L’écrivain ne peut se taire devant l’injustice.]] Son silence serait une complicité. Écrire, c’est agir.',
        solution: 'L’écrivain ne peut se taire devant l’injustice.',
        feedback: 'Les deux phrases suivantes justifient (argument) et résument (formule).' },
      { id: 'lh-hl-en-1', subject: 'anglais', level: 'bac', chapter: 'U3 — The Daffodils (Wordsworth)', dir: 'ltr', lang: 'en',
        prompt: 'Tap the simile.',
        text: 'I wandered [[lonely as a cloud]] / That floats on high o’er vales and hills',
        solution: 'lonely as a cloud',
        feedback: 'The poet compares himself to a cloud: solitary, drifting, above the world.' },
      { id: 'lh-hl-philo-1', subject: 'philo', level: 'bac', chapter: 'الإنّية والغيرية', dir: 'rtl', lang: 'ar', unit: 'sentence',
        prompt: 'المسِ الجملة التي تحمل الأطروحة.',
        text: 'يظنّ البعض أنّ الوعي يكفي لمعرفة الذات. غير أنّ الذات تتشكّل في التاريخ وعبر الجسد. [[فلا إنّية دون غيرية.]]',
        solution: 'فلا إنّية دون غيرية.',
        feedback: '« الأطروحة هنا في الخلاصة، والجملة الأولى أطروحة مستبعدة يدلّ عليها "يظنّ البعض". »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'highlight', api), root = f.root, locked = false;
      var box = el('div', { class: 'lh-hl-text' });
      root.appendChild(box);
      var units = [];  // { el, target, group }
      var pieces = parseMarked(item.text);

      function addUnit(text, target, group) {
        var u = el('span', { class: 'lh-w', role: 'button', tabindex: '0', 'aria-pressed': 'false', text: text });
        var rec = { el: u, target: target, group: group, on: false };
        u.addEventListener('click', function () { toggle(rec); });
        u.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(rec); } });
        units.push(rec);
        box.appendChild(u);
      }
      function addText(s) {
        var parts = s.split('\n');
        parts.forEach(function (p, i) { if (i) box.appendChild(el('br')); if (p) box.appendChild(document.createTextNode(p)); });
      }

      if (item.unit === 'sentence') {
        pieces.forEach(function (p) {
          if (p.target) { addUnit(p.text.trim(), true, p.group); var sp = p.text.match(/\s+$/); if (sp) addText(sp[0]); return; }
          var re = /[^.!?؟…]+[.!?؟…]*\s*/g, m;
          while ((m = re.exec(p.text))) {
            var s = m[0], core = s.trim();
            if (!core) { addText(s); continue; }
            var lead = s.match(/^\s+/);
            if (lead) addText(lead[0]);
            if (PUNCT_ONLY.test(core)) addText(core); else addUnit(core, false, null);
            var tr = s.match(/\s+$/); if (tr) addText(tr[0]);
          }
        });
      } else {
        pieces.forEach(function (p) {
          p.text.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { addText(w); return; }
            if (PUNCT_ONLY.test(w)) { addText(w); return; }
            var lead = (w.match(LEAD) || [''])[0], rest = w.slice(lead.length);
            var trail = (rest.match(TRAIL) || [''])[0], core = rest.slice(0, rest.length - trail.length);
            if (lead) addText(lead);
            if (core) addUnit(core, p.target, p.target ? p.group : null);
            if (trail) addText(trail);
          });
        });
      }

      function toggle(rec) {
        if (locked) return;
        rec.on = !rec.on;
        rec.el.classList.toggle('is-on', rec.on);
        rec.el.setAttribute('aria-pressed', rec.on ? 'true' : 'false');
        sfx(api, rec.on ? 'pick' : 'tap');
        ready(api, units.some(function (u) { return u.on; }));
      }
      ready(api, false);

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var hits = 0, extra = 0, missed = 0, total = 0;
          units.forEach(function (u) {
            if (u.target) total++;
            if (u.on && u.target) { hits++; u.el.classList.add('is-ok'); }
            else if (u.on && !u.target) { extra++; u.el.classList.add('is-ko'); }
            else if (!u.on && u.target) { missed++; u.el.classList.add('is-missed'); }
            u.el.classList.remove('is-on');
            u.el.setAttribute('tabindex', '-1');
          });
          var ok = extra === 0 && missed === 0;
          var t = tx(item), detail = '';
          if (!ok) {
            var bits = [];
            if (missed) bits.push(t.missing + ' ' + missed);
            if (extra) bits.push(t.extra + ' ' + extra);
            detail = bits.join(' · ') + '.';
          }
          return { correct: ok, feedback: feedbackOf(item, detail), solution: item.solution };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     3. i3rab — tag each marked Arabic word (function, then case mark)
     item: { lines:[ 'رأيتُ رجلًا {كريمًا|نعت|الفتحة} …' ], roleBank:[], markBank?:[] }
     a role may list alternatives with « / » : {أبوهُ|فاعل للصفة المشبّهة/فاعل|الواو}
     labels sit UNDER the word (harakat live above).
     ======================================================================== */
  function parseI3rab(line) {
    var out = [], re = /\{([^}|]+)\|([^}|]+)(?:\|([^}]+))?\}/g, last = 0, m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push({ text: line.slice(last, m.index) });
      out.push({ text: m[1], roles: m[2].split('/').map(function (s) { return s.trim(); }), mark: m[3] ? m[3].trim() : null });
      last = re.lastIndex;
    }
    if (last < line.length) out.push({ text: line.slice(last) });
    return out;
  }
  W.register({
    type: 'i3rab',
    icon: ICONS['i3rab'],
    name: 'الإعراب — étiqueter les mots',
    family: FAMILY,
    inspiredBy: 'Brilliant — label the parts',
    blurb: 'Choisis un mot coloré, puis sa fonction (et sa علامة الإعراب). Harakat gardés : la fin du mot porte la réponse. Sert aussi pour أركان التشبيه et البديع.',
    css: [
      '.ex-t-i3rab .lh-ir-text { display:flex; flex-direction:column; gap:14px; padding:16px; border:2px solid var(--ex-line); border-radius:20px; background:var(--ex-card); }',
      '.ex-t-i3rab .lh-ir-line { font-size:24px; font-weight:600; line-height:2; }',
      '.ex-t-i3rab .lh-ir-t { display:inline-flex; flex-direction:column; align-items:center; vertical-align:top; gap:4px; margin:0 2px; }',
      '.ex-t-i3rab .lh-ir-word { font:inherit; font-weight:800; font-size:24px; line-height:1.9; padding:0 10px; min-height:48px; border:2px solid var(--ex-brand); border-radius:12px; background:#e6f6f8; color:var(--ex-brand-ink); box-shadow:0 3px 0 var(--ex-brand-ink); cursor:pointer;',
      '  transition:transform 180ms cubic-bezier(.34,1.56,.64,1), box-shadow 180ms; }',
      '.ex-t-i3rab .lh-ir-word:active { transform:translateY(3px); box-shadow:0 0 0 var(--ex-brand-ink); transition-duration:80ms; }',
      '.ex-t-i3rab .lh-ir-t.is-active .lh-ir-word { background:var(--ex-lime); border-color:var(--ex-lime); color:var(--ex-navy); box-shadow:0 3px 0 #5bcd3f; }',
      '.ex-t-i3rab .lh-ir-tag { min-width:64px; padding:2px 8px; border-radius:999px; border:2px dashed var(--ex-line); font-size:13px; font-weight:800; line-height:1.5; color:var(--ex-muted); text-align:center; }',
      '.ex-t-i3rab .lh-ir-tag.is-set { border-style:solid; border-color:var(--ex-brand); color:var(--ex-brand-ink); background:var(--ex-card); }',
      '.ex-t-i3rab .lh-ir-tag.is-ok { border-style:solid; border-color:var(--ex-ok); color:var(--ex-ok); background:var(--ex-ok-bg); }',
      '.ex-t-i3rab .lh-ir-tag.is-ko { border-style:solid; border-color:var(--ex-ko); color:var(--ex-ko); background:var(--ex-ko-bg); }',
      '.ex-t-i3rab .lh-ir-panel { display:flex; flex-direction:column; gap:10px; }',
      '.ex-t-i3rab .lh-ir-row { display:flex; flex-wrap:wrap; gap:8px; }',
      '.ex-t-i3rab .lh-ir-panel .ex-chip { font-size:16px; }'
    ].join('\n'),
    items: [
      { id: 'lh-ir-ar-1', subject: 'arabe', level: '1ere', chapter: 'اللغة : المركّب شبه الإسنادي', dir: 'rtl', lang: 'ar',
        prompt: 'أعرب الكلمتين الملوّنتين : الوظيفة ثمّ علامة الإعراب.',
        lines: ['رأيتُ رجلًا {كريمًا|نعت|الفتحة} {أبوهُ|فاعل للصفة المشبّهة/فاعل|الواو}.'],
        roleBank: ['فاعل للصفة المشبّهة', 'نعت', 'مفعول به', 'حال', 'تمييز'],
        markBank: ['الضمّة', 'الفتحة', 'الكسرة', 'الواو', 'الألف', 'الياء'],
        solution: 'كريمًا : نعت منصوب وعلامة نصبه الفتحة ؛ أبوه : فاعل للصفة المشبّهة مرفوع وعلامة رفعه الواو لأنّه من الأسماء الخمسة.',
        feedback: '« الصفة المشبّهة تعمل عمل الفعل : "كريمًا أبوه" مركّب شبه إسنادي يشبه "كَرُمَ أبوه". »' },
      { id: 'lh-ir-ar-2', subject: 'arabe', level: '1ere', chapter: 'البلاغة : أركان التشبيه', dir: 'rtl', lang: 'ar',
        prompt: 'ضع على كلّ جزء اسمه : مشبّه / أداة / مشبّه به / وجه شبه.',
        lines: ['{العلمُ|مشبّه} {كَـ|أداة التشبيه}{النورِ|مشبّه به} {في هدايةِ الناسِ|وجه الشبه}.'],
        roleBank: ['مشبّه', 'أداة التشبيه', 'مشبّه به', 'وجه الشبه'],
        solution: 'العلم = مشبّه ؛ الكاف = أداة ؛ النور = مشبّه به ؛ في هداية الناس = وجه الشبه.',
        feedback: '« كلّما حذفنا ركنًا قوي التشبيه : التامّ ← المؤكّد ← المجمل ← البليغ. » « العلمُ نورٌ » تشبيه بليغ.' },
      { id: 'lh-ir-ar-3', subject: 'arabe', level: '2eme', chapter: 'اللغة : الجملة الشرطية', dir: 'rtl', lang: 'ar',
        prompt: 'أعرب الفعلين.',
        lines: ['إنْ {تجتهدْ|فعل الشرط|السكون} {تنجحْ|جواب الشرط|السكون}.'],
        roleBank: ['فعل الشرط', 'جواب الشرط', 'خبر', 'فاعل'],
        markBank: ['الضمّة', 'الفتحة', 'السكون', 'حذف النون'],
        solution: 'تجتهدْ : فعل الشرط مضارع مجزوم وعلامة جزمه السكون ؛ تنجحْ : جواب الشرط مضارع مجزوم وعلامة جزمه السكون.',
        feedback: '« "إنْ" تجزم فعلين : فعل الشرط وجوابه. قارن بـ"لو" (امتناع لامتناع) و"إذا" (ظرفية شرطية غير جازمة). »' },
      { id: 'lh-ir-ar-4', subject: 'arabe', level: '2eme', chapter: 'محور 1 : المعلّقات (شعبة الآداب)', dir: 'rtl', lang: 'ar',
        prompt: 'حدّد المحسّن والصورة في بيت امرئ القيس.',
        lines: ['مِكَرٍّ مِفَرٍّ {مُقبلٍ مُدبرٍ|طباق} معًا ... {كجُلمودِ صخرٍ|تشبيه} حطّهُ السيلُ مِن علِ'],
        roleBank: ['طباق', 'جناس', 'تشبيه', 'استعارة', 'كناية'],
        solution: 'مقبل / مدبر = طباق ؛ « كجلمود صخر » = تشبيه (الفرس بالصخرة في السرعة والقوّة).',
        feedback: '« الطباق يجمع الحركتين المتضادّتين في لحظة واحدة : سرعة خارقة. »' },
      { id: 'lh-ir-ar-5', subject: 'arabe', level: '3eme', chapter: 'اللغة : الوظائف', dir: 'rtl', lang: 'ar',
        prompt: 'ضع اسم الوظيفة على كلّ كلمة ملوّنة.',
        lines: ['عادَ المسافرُ {مشتاقًا|حال}.', 'امتلأَ القلبُ {حنينًا|تمييز}.', 'اشتاقَ إليه {اشتياقًا|مفعول مطلق}.', 'سافرَ {طلبًا|مفعول لأجله} للعلم.', 'جاءَ الخليفةُ {عمرُ|بدل}.'],
        roleBank: ['حال', 'تمييز', 'مفعول مطلق', 'مفعول لأجله', 'بدل', 'مفعول فيه'],
        solution: 'حال · تمييز · مفعول مطلق · مفعول لأجله · بدل',
        feedback: '« اسأل : "كيف؟" ← حال ؛ "ممّ امتلأ؟" ← تمييز ؛ "لماذا؟" ← مفعول لأجله ؛ مصدر الفعل نفسه ← مفعول مطلق. »' },
      { id: 'lh-ir-ar-6', subject: 'arabe', level: 'bac', chapter: 'الحجاج والتفسير : الوظائف', dir: 'rtl', lang: 'ar',
        prompt: 'أعرب الكلمتين الملوّنتين.',
        lines: ['عملَ الباحثونَ {ليلًا|مفعول فيه|الفتحة}.', 'تعلّموا الطبَّ {رغبةً|مفعول لأجله|الفتحة} في الشفاء.'],
        roleBank: ['مفعول فيه', 'مفعول لأجله', 'حال', 'مفعول مطلق'],
        markBank: ['الضمّة', 'الفتحة', 'الكسرة'],
        solution: 'ليلًا : مفعول فيه ظرف زمان منصوب ؛ رغبةً : مفعول لأجله منصوب.',
        feedback: '« "متى؟" ← مفعول فيه ؛ "لماذا؟" ← مفعول لأجله. »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'i3rab', api), root = f.root, t = tx(item), locked = false;
      var hasMark = !!(item.markBank && item.markBank.length);
      var targets = [];
      var text = el('div', { class: 'lh-ir-text' });
      root.appendChild(text);
      (item.lines || [item.text]).forEach(function (line) {
        var row = el('div', { class: 'lh-ir-line' });
        parseI3rab(line).forEach(function (p) {
          if (!p.roles) { row.appendChild(document.createTextNode(p.text)); return; }
          var tag = el('span', { class: 'lh-ir-tag', text: '؟' });
          var btn = el('button', { type: 'button', class: 'lh-ir-word', text: p.text });
          var wrap = el('span', { class: 'lh-ir-t' }, [btn, tag]);
          var rec = { p: p, wrap: wrap, tag: tag, role: null, mark: null };
          btn.addEventListener('click', function () { if (!locked) { activate(rec); sfx(api, 'tap'); } });
          targets.push(rec);
          row.appendChild(wrap);
        });
        text.appendChild(row);
      });

      var panel = el('div', { class: 'lh-ir-panel' });
      var roleRow = el('div', { class: 'lh-ir-row', role: 'group', 'aria-label': t.role });
      var markRow = el('div', { class: 'lh-ir-row', role: 'group', 'aria-label': t.mark });
      panel.appendChild(el('div', { class: 'lh-label', text: t.role }));
      panel.appendChild(roleRow);
      if (hasMark) { panel.appendChild(el('div', { class: 'lh-label', text: t.mark })); panel.appendChild(markRow); }
      root.appendChild(panel);

      var roleBtns = item.roleBank.map(function (r) {
        var b = el('button', { type: 'button', class: 'ex-chip', 'aria-pressed': 'false', text: r, onclick: function () { setRole(r); } });
        roleRow.appendChild(b); return b;
      });
      var markBtns = hasMark ? item.markBank.map(function (m) {
        var b = el('button', { type: 'button', class: 'ex-chip', 'aria-pressed': 'false', text: m, onclick: function () { setMark(m); } });
        markRow.appendChild(b); return b;
      }) : [];

      var active = null;
      function activate(rec) {
        active = rec;
        targets.forEach(function (x) { x.wrap.classList.toggle('is-active', x === rec); });
        roleBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === rec.role ? 'true' : 'false'); });
        markBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === rec.mark ? 'true' : 'false'); });
      }
      function paint(rec) {
        var s = rec.role ? rec.role + (hasMark ? ' · ' + (rec.mark || '؟') : '') : '؟';
        rec.tag.textContent = s;
        rec.tag.classList.toggle('is-set', !!rec.role);
      }
      function complete(rec) { return !!rec.role && (!hasMark || !!rec.mark); }
      function next() {
        var start = targets.indexOf(active);
        for (var k = 1; k <= targets.length; k++) {
          var r = targets[(start + k) % targets.length];
          if (!complete(r)) { activate(r); return; }
        }
      }
      function update() { ready(api, targets.every(complete)); }
      function setRole(r) {
        if (locked || !active) return;
        active.role = r; paint(active); sfx(api, 'pick');
        activate(active);
        if (complete(active)) next();
        update();
      }
      function setMark(m) {
        if (locked || !active) return;
        active.mark = m; paint(active); sfx(api, 'pick');
        activate(active);
        if (complete(active)) next();
        update();
      }
      if (targets.length) activate(targets[0]);
      update();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var good = 0;
          targets.forEach(function (rec) {
            var ok = rec.p.roles.indexOf(rec.role) >= 0 && (!hasMark || !rec.p.mark || rec.p.mark === rec.mark);
            if (ok) good++;
            rec.tag.classList.remove('is-set');
            rec.tag.classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) rec.tag.textContent = rec.p.roles[0] + (rec.p.mark ? ' · ' + rec.p.mark : '');
            rec.wrap.classList.remove('is-active');
          });
          roleBtns.concat(markBtns).forEach(function (b) { b.classList.add('is-disabled'); });
          var ok = good === targets.length;
          var detail = ok ? '' : (good + ' ' + t.of + ' ' + targets.length + ' ' + t.placed + '.');
          return { correct: ok, feedback: feedbackOf(item, detail), solution: item.solution };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     4. root — جذر × وزن word builder
     item: { root:['غ','ف','ر'], extras:['س','ت'], pattern:'اسْتَفْعَلَ',
             template:'اسْتَ[1]ْ[2]َ[3]َ', answer:'اسْتَغْفَرَ', meanings:[], meaning }
     ======================================================================== */
  var FAL = ['ف', 'ع', 'ل'];
  function fillTemplate(tpl, letters) {
    return tpl.replace(/\[(\d)\]/g, function (_, d) { return letters[+d - 1] || FAL[+d - 1]; });
  }
  W.register({
    type: 'root',
    icon: ICONS['root'],
    name: 'Atelier الجذر × الوزن',
    family: FAMILY,
    inspiredBy: 'Brilliant — build from parts',
    blurb: 'Glisse les lettres de la racine dans le moule (ف ع ل), regarde le mot naître, puis choisis ce que le وزن ajoute au sens.',
    css: [
      '.ex-t-root .lh-rt-top { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }',
      '.ex-t-root .lh-rt-pattern { display:inline-flex; gap:8px; align-items:baseline; padding:6px 14px; border-radius:999px; background:var(--ex-card); border:2px solid var(--ex-line); font-weight:800; }',
      '.ex-t-root .lh-rt-pattern b { font-size:22px; color:var(--ex-brand-ink); }',
      '.ex-t-root .lh-rt-word { text-align:center; font-size:56px; font-weight:800; line-height:1.6; padding:8px 12px; border:2px solid var(--ex-line); border-radius:24px; background:var(--ex-card); color:var(--ex-ink); }',
      '.ex-t-root .lh-rt-word .is-hole { color:rgb(23 46 91 / .28); }',
      '.ex-t-root .lh-rt-word.is-ok { border-color:var(--ex-ok); background:var(--ex-ok-bg); color:var(--ex-ok); }',
      '.ex-t-root .lh-rt-word.is-ko { border-color:var(--ex-ko); background:var(--ex-ko-bg); }',
      '.ex-t-root .lh-rt-slots { display:flex; gap:12px; justify-content:center; }',
      '.ex-t-root .lh-rt-slot { position:relative; width:76px; height:84px; display:grid; place-items:center; padding:0; border:2px dashed rgb(23 46 91 / .25); border-radius:18px; background:rgb(255 255 255 / .7); font:inherit; font-size:36px; font-weight:800; color:var(--ex-ink); cursor:pointer; }',
      '.ex-t-root .lh-rt-slot small { position:absolute; inset-block-end:-22px; inset-inline:0; font-size:13px; font-weight:800; color:var(--ex-muted); }',
      '.ex-t-root .lh-rt-slot.is-filled { border-style:solid; border-color:var(--ex-brand); background:#e6f6f8; color:var(--ex-brand-ink); box-shadow:0 3px 0 var(--ex-brand-ink); }',
      '.ex-t-root .lh-rt-slot.is-next { border-color:var(--ex-brand); }',
      '.ex-t-root .lh-rt-slot.is-ok { border-style:solid; border-color:var(--ex-ok); background:var(--ex-ok-bg); color:var(--ex-ok); box-shadow:none; }',
      '.ex-t-root .lh-rt-slot.is-ko { border-style:solid; border-color:var(--ex-ko); background:var(--ex-ko-bg); color:var(--ex-ko); box-shadow:none; }',
      '.ex-t-root .lh-rt-letters { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:14px; }',
      '.ex-t-root .lh-rt-letters .ex-chip { width:56px; height:56px; font-size:28px; padding:0; }',
      '.ex-t-root .lh-rt-letters .ex-chip.is-used { visibility:hidden; }',
      '.ex-t-root .lh-rt-mean { display:flex; flex-wrap:wrap; gap:8px; }'
    ].join('\n'),
    items: [
      { id: 'lh-root-ar-1', subject: 'arabe', level: '2eme', chapter: 'اللغة : دلالات الصيغ', dir: 'rtl', lang: 'ar',
        prompt: 'اسحب حروف الجذر (غ ف ر) إلى الوزن ثمّ اختر المعنى.',
        root: ['غ', 'ف', 'ر'], extras: ['س', 'ت'], pattern: 'اسْتَفْعَلَ', template: 'اسْتَ[1]ْ[2]َ[3]َ', answer: 'اسْتَغْفَرَ',
        meanings: ['الطلب', 'المشاركة', 'اسم مكان', 'صيغة مبالغة'], meaning: 'الطلب',
        feedback: '« الوزن يحمل المعنى : "استفعل" للطلب، "مَفعَل" للمكان، "فعّال" للمبالغة. »' },
      { id: 'lh-root-ar-2', subject: 'arabe', level: '2eme', chapter: 'اللغة : دلالات الصيغ', dir: 'rtl', lang: 'ar',
        prompt: 'اسحب حروف الجذر (ك ت ب) إلى الوزن ثمّ اختر المعنى.',
        root: ['ك', 'ت', 'ب'], extras: ['م'], pattern: 'مَفْعَل', template: 'مَ[1]ْ[2]َ[3]', answer: 'مَكْتَب',
        meanings: ['اسم مكان', 'اسم فاعل', 'الطلب', 'صيغة مبالغة'], meaning: 'اسم مكان',
        feedback: '« الوزن يحمل المعنى : "استفعل" للطلب، "مَفعَل" للمكان، "فعّال" للمبالغة. »' },
      { id: 'lh-root-ar-3', subject: 'arabe', level: '2eme', chapter: 'اللغة : دلالات الصيغ', dir: 'rtl', lang: 'ar',
        prompt: 'اسحب حروف الجذر (ع ل م) إلى الوزن ثمّ اختر المعنى.',
        root: ['ع', 'ل', 'م'], extras: ['ا'], pattern: 'فَعَّال', template: '[1]َ[2]َّا[3]', answer: 'عَلَّام',
        meanings: ['صيغة مبالغة', 'اسم مكان', 'المطاوعة', 'اسم فاعل'], meaning: 'صيغة مبالغة',
        feedback: '« الوزن يحمل المعنى : "استفعل" للطلب، "مَفعَل" للمكان، "فعّال" للمبالغة. »' },
      { id: 'lh-root-ar-4', subject: 'arabe', level: '2eme', chapter: 'اللغة : معاني الأفعال المزيدة', dir: 'rtl', lang: 'ar',
        prompt: 'اسحب حروف الجذر (ق ت ل) إلى الوزن ثمّ اختر المعنى.',
        root: ['ق', 'ت', 'ل'], extras: ['ت', 'ا'], pattern: 'تَفَاعَلَ', template: 'تَ[1]َا[2]َ[3]َ', answer: 'تَقَاتَلَ',
        meanings: ['المشاركة', 'الطلب', 'التعدية', 'صيغة مبالغة'], meaning: 'المشاركة',
        feedback: '« "تفاعل" تدلّ على المشاركة بين طرفين أو أكثر : تقاتل الجيشان. » (مثال محرَّر للتمرين)' },
      { id: 'lh-root-ar-5', subject: 'arabe', level: '2eme', chapter: 'اللغة : معاني الأفعال المزيدة', dir: 'rtl', lang: 'ar',
        prompt: 'اسحب حروف الجذر (خ ر ج) إلى الوزن ثمّ اختر المعنى.',
        root: ['خ', 'ر', 'ج'], extras: ['أ'], pattern: 'أَفْعَلَ', template: 'أَ[1]ْ[2]َ[3]َ', answer: 'أَخْرَجَ',
        meanings: ['التعدية', 'المشاركة', 'الطلب', 'اسم مكان'], meaning: 'التعدية',
        feedback: '« همزة "أفعل" تنقل الفعل اللازم إلى متعدٍّ : خرج الطالب ← أخرج الطالبُ الكتابَ. » (مثال محرَّر للتمرين)' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'root', api), root = f.root, locked = false;
      var slots = [null, null, null];   // letter index into pool
      var meaning = null;
      var pool = shuffleAway(item.root.concat(item.extras || []).map(function (c, i) { return { i: i, c: c }; }));

      root.appendChild(el('div', { class: 'lh-rt-top' }, [
        el('span', { class: 'lh-rt-pattern' }, [el('span', { text: 'الوزن' }), el('b', { text: item.pattern })]),
        el('span', { class: 'lh-rt-pattern' }, [el('span', { text: 'الجذر' }), el('b', { text: item.root.join(' ') })])
      ]));
      var word = el('div', { class: 'lh-rt-word', 'aria-live': 'polite' });
      root.appendChild(word);
      var slotRow = el('div', { class: 'lh-rt-slots' });
      var slotEls = FAL.map(function (lab, k) {
        var b = el('button', { type: 'button', class: 'lh-rt-slot', 'aria-label': lab, onclick: function () { clearSlot(k); } }, [el('span'), el('small', { text: lab })]);
        slotRow.appendChild(b); return b;
      });
      root.appendChild(slotRow);
      var letters = el('div', { class: 'lh-rt-letters' });
      var letterEls = {};
      pool.forEach(function (p) {
        var b = el('button', { type: 'button', class: 'ex-chip', text: p.c, onclick: function () { place(p.i); } });
        letterEls[p.i] = b; letters.appendChild(b);
      });
      root.appendChild(letters);
      root.appendChild(el('div', { class: 'lh-label', text: 'ماذا يضيف الوزن إلى المعنى ؟' }));
      var meanRow = el('div', { class: 'lh-rt-mean', role: 'radiogroup' });
      var meanBtns = item.meanings.map(function (m) {
        var b = el('button', { type: 'button', class: 'ex-chip', role: 'radio', 'aria-checked': 'false', 'aria-pressed': 'false', text: m,
          onclick: function () { if (locked) return; meaning = m; sfx(api, 'pick'); paint(); } });
        meanRow.appendChild(b); return b;
      });
      root.appendChild(meanRow);
      var allChars = item.root.concat(item.extras || []);

      function letterOf(k) { return slots[k] == null ? null : allChars[slots[k]]; }
      function paint() {
        // live word
        word.innerHTML = '';
        var parts = item.template.split(/(\[\d\])/);
        parts.forEach(function (p) {
          var m = p.match(/^\[(\d)\]$/);
          if (m) {
            var k = +m[1] - 1, c = letterOf(k);
            word.appendChild(c ? document.createTextNode(c) : el('span', { class: 'is-hole', text: FAL[k] }));
          } else if (p) word.appendChild(document.createTextNode(p));
        });
        var firstEmpty = slots.indexOf(null);
        slotEls.forEach(function (b, k) {
          var c = letterOf(k);
          b.firstChild.textContent = c || '';
          b.classList.toggle('is-filled', !!c);
          b.classList.toggle('is-next', k === firstEmpty);
        });
        Object.keys(letterEls).forEach(function (i) { letterEls[i].classList.toggle('is-used', slots.indexOf(+i) >= 0); });
        meanBtns.forEach(function (b) {
          var on = b.textContent === meaning;
          b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        ready(api, slots.indexOf(null) < 0 && !!meaning);
      }
      function place(i) {
        if (locked || slots.indexOf(i) >= 0) return;
        var k = slots.indexOf(null);
        if (k < 0) return;
        slots[k] = i; sfx(api, 'drop'); paint();
      }
      function clearSlot(k) {
        if (locked || slots[k] == null) return;
        slots[k] = null; sfx(api, 'tap'); paint();
      }
      paint();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var lettersOk = true;
          slotEls.forEach(function (b, k) {
            var ok = letterOf(k) === item.root[k];
            if (!ok) lettersOk = false;
            b.classList.remove('is-filled', 'is-next');
            b.classList.add(ok ? 'is-ok' : 'is-ko');
          });
          var meanOk = meaning === item.meaning;
          meanBtns.forEach(function (b) {
            if (b.textContent === item.meaning) b.classList.add('is-ok');
            else if (b.textContent === meaning) b.classList.add('is-ko');
            b.setAttribute('aria-pressed', 'false');
          });
          word.classList.add(lettersOk ? 'is-ok' : 'is-ko');
          if (!lettersOk) word.textContent = item.answer;
          var detail = '';
          if (!lettersOk) detail = 'رتّب حروف الجذر في الخانات : ف ← ع ← ل.';
          else if (!meanOk) detail = 'الكلمة صحيحة، والمعنى غير ذلك.';
          return { correct: lettersOk && meanOk, feedback: feedbackOf(item, detail), solution: item.answer + ' — ' + item.meaning };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     5. transform — rewrite a sentence (passive, reported speech, حصر…)
     item: { input, prefix?, answers:[...], bank?:[...] }  (bank = tap-to-type
     help for Arabic, so no Arabic keyboard is needed)
     ======================================================================== */
  W.register({
    type: 'transform',
    icon: ICONS['transform'],
    name: 'Transformer la phrase',
    family: FAMILY,
    inspiredBy: 'Duolingo — type what you hear / rewrite',
    blurb: 'Réécris la phrase : voix passive, discours indirect, conditionnel, أسلوب الحصر, اسم موصول. Les variantes justes sont acceptées (casse, ponctuation, harakat, alef).',
    css: [
      '.ex-t-transform .lh-tr-arrow { display:flex; align-items:center; gap:10px; color:var(--ex-muted); font-weight:800; font-size:14px; }',
      '.ex-t-transform .lh-tr-arrow::before, .ex-t-transform .lh-tr-arrow::after { content:""; flex:1; height:2px; background:var(--ex-line); }',
      '.ex-t-transform .lh-tr-prefix { font-weight:800; color:var(--ex-brand-ink); font-size:15px; }',
      '.ex-t-transform textarea.ex-input { min-height:96px; resize:vertical; line-height:1.5; }',
      '.ex-t-transform .lh[dir="rtl"] textarea.ex-input { font-family:var(--ex-font-ar); font-size:21px; }',
      '.ex-t-transform .lh-tr-bank { display:flex; flex-wrap:wrap; gap:8px; }',
      '.ex-t-transform .lh-tr-bank .ex-chip { font-size:17px; min-height:44px; }',
      '.ex-t-transform .lh-tr-tools { display:flex; justify-content:flex-end; }'
    ].join('\n'),
    items: [
      { id: 'lh-tr-fr-1', subject: 'francais', level: 'bac', chapter: 'Module 5 — la science (voix passive)', dir: 'ltr', lang: 'fr',
        prompt: 'Mets la phrase à la voix passive.',
        input: 'Les chercheurs ont découvert un nouveau vaccin.',
        answers: ['Un nouveau vaccin a été découvert par les chercheurs.'],
        feedback: 'Le COD devient sujet ; l’auxiliaire être prend le temps du verbe actif.' },
      { id: 'lh-tr-fr-2', subject: 'francais', level: '1ere', chapter: 'Module 3 — discours rapporté', dir: 'ltr', lang: 'fr',
        prompt: 'Passe au discours indirect.',
        input: '« Je partirai demain », a dit Léa.',
        answers: ['Léa a dit qu’elle partirait le lendemain.', 'Léa a dit qu’elle partirait le jour suivant.'],
        feedback: 'Après un verbe au passé, le futur devient conditionnel et « demain » devient « le lendemain ».' },
      { id: 'lh-tr-en-1', subject: 'anglais', level: '1ere', chapter: 'Grammar 21 — reported speech (present)', dir: 'ltr', lang: 'en',
        prompt: 'Report what she says.',
        input: 'She says, "I am tired."', prefix: 'She says',
        answers: ['She says she is tired.', 'She says that she is tired.'],
        feedback: "With a reporting verb in the present, the tense doesn't change — only the pronoun does: I → she." },
      { id: 'lh-tr-en-2', subject: 'anglais', level: 'bac', chapter: 'U4 — Consumerism (conditional type 3)', dir: 'ltr', lang: 'en',
        prompt: 'Join the two ideas with a type 3 conditional.',
        input: 'People bought too much; they got into debt.', prefix: 'If',
        answers: ['If people had not bought so much, they would not have got into debt.',
                  'If people had not bought too much, they would not have got into debt.',
                  'If people had not bought so much, they would not have gone into debt.'],
        solution: "If people hadn't bought so much, they wouldn't have got into debt.",
        feedback: 'Type 3 = if + past perfect, would have + past participle: an imaginary past.' },
      { id: 'lh-tr-ar-1', subject: 'arabe', level: '3eme', chapter: 'اللغة : الربط والإحالة', dir: 'rtl', lang: 'ar',
        prompt: 'اربط الجملتين باسم موصول.',
        input: 'قرأتُ الكتابَ. الكتابُ يتحدّث عن الأندلس.',
        bank: ['قرأتُ', 'الكتابَ', 'الكتابُ', 'الذي', 'التي', 'يتحدّث', 'عن', 'الأندلس'],
        answers: ['قرأتُ الكتابَ الذي يتحدّث عن الأندلس.'],
        feedback: '« الموصول من وسائل الإحالة : يغني عن تكرار "الكتاب". »' },
      { id: 'lh-tr-ar-2', subject: 'arabe', level: 'bac', chapter: 'الحجاج : أساليب الحصر والتوكيد', dir: 'rtl', lang: 'ar',
        prompt: 'حوّل الجملة إلى أسلوب حصر (بإحدى الطريقتين).',
        input: 'التقدّم ثمرة العلم.',
        bank: ['ما', 'إلّا', 'إنّما', 'التقدّمُ', 'ثمرةُ', 'العلم', 'لا', 'قد'],
        answers: ['ما التقدّمُ إلّا ثمرةُ العلم.', 'إنّما التقدّمُ ثمرةُ العلم.'],
        solution: 'ما التقدّمُ إلّا ثمرةُ العلم ؛ إنّما التقدّمُ ثمرةُ العلم.',
        feedback: '« الحصر يقوّي الحجّة لأنّه ينفي كلّ احتمال آخر. » الطريقتان : « ما… إلّا… » و« إنّما… ».' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'transform', api), root = f.root, t = tx(item), locked = false;
      root.appendChild(el('div', { class: 'lh-quote', text: item.input }));
      root.appendChild(el('div', { class: 'lh-tr-arrow', 'aria-hidden': 'true', text: f.rtl ? '↓' : '↓' }));
      if (item.prefix) root.appendChild(el('div', { class: 'lh-tr-prefix', text: item.prefix + ' …' }));
      var ta = el('textarea', { class: 'ex-input', dir: f.rtl ? 'rtl' : 'ltr', lang: item.lang, rows: '3', placeholder: t.write,
        autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', 'aria-label': t.yourAnswer });
      ta.addEventListener('input', function () { ready(api, ta.value.trim().length > 0); });
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) e.preventDefault(); });
      root.appendChild(ta);
      if (item.bank && item.bank.length) {
        var bank = el('div', { class: 'lh-tr-bank', role: 'group', 'aria-label': t.bank });
        item.bank.forEach(function (w) {
          bank.appendChild(el('button', { type: 'button', class: 'ex-chip', text: w, onclick: function () {
            if (locked) return;
            var v = ta.value.replace(/\s+$/, '');
            ta.value = (v ? v + ' ' : '') + w;
            sfx(api, 'tap'); ready(api, true);
          } }));
        });
        root.appendChild(bank);
        root.appendChild(el('div', { class: 'lh-tr-tools' }, el('button', { type: 'button', class: 'ex-btn ex-btn--ghost ex-btn--sm', text: f.rtl ? 'امسح الكلمة الأخيرة' : 'Effacer le dernier mot',
          onclick: function () { if (locked) return; ta.value = ta.value.replace(/\s*\S+\s*$/, ''); sfx(api, 'tap'); ready(api, ta.value.trim().length > 0); } })));
      }
      ready(api, false);

      function withPrefix(s) {
        if (!item.prefix) return s;
        var n = normText(s, item.lang), p = normText(item.prefix, item.lang);
        return n.indexOf(p) === 0 ? s : item.prefix + ' ' + s;
      }
      return {
        check: function () {
          locked = true; root.classList.add('lh-done'); ta.readOnly = true;
          var said = withPrefix(ta.value);
          var exact = item.answers.some(function (a) { return normText(a, item.lang) === normText(said, item.lang); });
          var loose = !exact && item.lang !== 'ar' && item.answers.some(function (a) {
            return normText(a, item.lang, { noAccents: true }) === normText(said, item.lang, { noAccents: true });
          });
          var ok = exact || loose;
          ta.classList.add(ok ? 'is-ok' : 'is-ko');
          return { correct: ok, feedback: feedbackOf(item, loose ? t.accents : ''), solution: item.solution || item.answers[0] };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     6. argmap — place thèse / arguments / exemples / conclusion in a diagram
     item: { slots:[{id,label,parent?}], cards:[{id,text,slot}], distractors?:[{id,text}] }
     ======================================================================== */
  W.register({
    type: 'argmap',
    icon: ICONS['argmap'],
    name: 'Carte d’argumentation',
    family: FAMILY,
    inspiredBy: 'Brilliant — structure diagrams',
    blurb: 'Dépose chaque carte dans le schéma : thèse, argument, exemple, conclusion. La compétence commune à l’arabe, au français, à l’anglais et à la philo au Bac.',
    css: [
      '.ex-t-argmap .lh-am-tree { display:flex; flex-direction:column; gap:10px; }',
      '.ex-t-argmap .lh-am-node { position:relative; margin-inline-start:calc(var(--d,0) * 28px); }',
      '.ex-t-argmap .lh-am-node[data-depth]:not([data-depth="0"])::before { content:""; position:absolute; inset-inline-start:-18px; top:-12px; height:44px; width:14px; border-inline-start:2px solid var(--ex-line); border-bottom:2px solid var(--ex-line); border-end-start-radius:10px; }',
      '.ex-t-argmap .lh-am-label { display:inline-block; margin-bottom:4px; padding:1px 10px; border-radius:999px; font-size:12px; font-weight:800; background:var(--ex-cream, #fbeecb); color:#6b4a00; }',
      '.ex-t-argmap .lh-am-node[data-root] .lh-am-label { background:var(--ex-navy); color:#fff; }',
      '.ex-t-argmap .ex-drop { min-height:58px; padding:6px; }',
      '.ex-t-argmap .lh-am-tray { display:flex; flex-direction:column; gap:8px; padding:10px; border-radius:var(--ex-radius); background:rgb(23 46 91 / .04); min-height:56px; }',
      '.ex-t-argmap .lh-am-tray:empty { display:none; }',
      '.ex-t-argmap .lh-am-card { width:100%; min-height:48px; font-size:15px; padding:10px 14px; }',
      '.ex-t-argmap .lh[dir="rtl"] .lh-am-card { font-size:17px; }',
      '.ex-t-argmap .ex-drop.is-ok .lh-am-card { border-color:var(--ex-ok); }',
      '.ex-t-argmap .ex-drop.is-ko .lh-am-card { border-color:var(--ex-ko); }'
    ].join('\n'),
    items: [
      { id: 'lh-am-fr-1', subject: 'francais', level: '1ere', chapter: 'Module 6 — le texte argumentatif', dir: 'ltr', lang: 'fr',
        prompt: 'Place les cartes : thèse → argument → exemple → conclusion.',
        slots: [{ id: 'th', label: 'Thèse' }, { id: 'arg', label: 'Argument', parent: 'th' }, { id: 'ex', label: 'Exemple', parent: 'arg' }, { id: 'cc', label: 'Conclusion' }],
        cards: [{ id: 'c1', text: 'Le progrès améliore notre vie.', slot: 'th' }, { id: 'c2', text: 'La médecine allonge l’espérance de vie.', slot: 'arg' },
                { id: 'c3', text: 'Les vaccins ont fait reculer de nombreuses maladies.', slot: 'ex' }, { id: 'c4', text: 'Le progrès est donc une chance, s’il reste au service de l’homme.', slot: 'cc' }],
        feedback: 'La conclusion nuance avec une hypothèse (« s’il… ») : c’est la concession au service de l’essai.' },
      { id: 'lh-am-ar-1', subject: 'arabe', level: '3eme', chapter: 'محور 4 : الحجاج (ابن خلدون)', dir: 'rtl', lang: 'ar',
        prompt: 'ابنِ خطاطة الحجاج.',
        slots: [{ id: 'th', label: 'الأطروحة' }, { id: 'arg', label: 'حجّة', parent: 'th' }, { id: 'ex', label: 'مثال', parent: 'arg' }, { id: 'cc', label: 'خاتمة' }],
        cards: [{ id: 'c1', text: 'العدل أساس الملك', slot: 'th' }, { id: 'c2', text: 'حين يأمن الناس على أموالهم يعملون وينتجون', slot: 'arg' },
                { id: 'c3', text: 'سقوط دول كثيرة بعد أن عمّ فيها الظلم', slot: 'ex' }, { id: 'c4', text: 'فالعدل شرط البقاء', slot: 'cc' }],
        feedback: '« الحجّة تفسّر، والمثال يُثبت : لا تخلط بينهما. »' },
      { id: 'lh-am-ar-2', subject: 'arabe', level: 'bac', chapter: 'الحجاج : حوار الحضارات', dir: 'rtl', lang: 'ar',
        prompt: 'ضع البطاقات في الخطاطة.',
        slots: [{ id: 'th', label: 'الأطروحة' }, { id: 'arg', label: 'حجّة', parent: 'th' }, { id: 'ex', label: 'مثال', parent: 'arg' }, { id: 'cc', label: 'استنتاج' }],
        cards: [{ id: 'c1', text: 'الحوار بين الحضارات ضرورة', slot: 'th' }, { id: 'c2', text: 'لا حضارة اكتفت بذاتها', slot: 'arg' },
                { id: 'c3', text: 'أخذ العرب عن الإغريق وأخذت أوروبا عن العرب', slot: 'ex' }, { id: 'c4', text: 'فالانغلاق انتحار حضاري', slot: 'cc' }],
        feedback: '« المثال التاريخي يدعم الحجّة ولا يعوّضها. »' },
      { id: 'lh-am-philo-1', subject: 'philo', level: '3eme', chapter: 'التأسيس (شعبة الآداب)', dir: 'rtl', lang: 'ar',
        prompt: 'ابنِ التأسيس : الموقف ← المبدأ ← الحجّة ← النتيجة.',
        slots: [{ id: 'pos', label: 'الموقف' }, { id: 'pr', label: 'المبدأ', parent: 'pos' }, { id: 'arg', label: 'الحجّة', parent: 'pr' }, { id: 'cc', label: 'النتيجة' }],
        cards: [{ id: 'c1', text: 'يجب احترام رأي المخالف', slot: 'pos' }, { id: 'c2', text: 'الحقيقة لا يملكها أحد وحده', slot: 'pr' },
                { id: 'c3', text: 'الحوار يكشف ما لا يراه كلّ طرف', slot: 'arg' }, { id: 'c4', text: 'فالتسامح شرط المعرفة', slot: 'cc' }],
        feedback: '« التأسيس يُرجع الموقف إلى مبدأ يبرّره : هو أعمق من مجرّد الحجاج. »' },
      { id: 'lh-am-en-1', subject: 'anglais', level: '3eme', chapter: 'M4 — argumentative paragraph', dir: 'ltr', lang: 'en',
        prompt: 'Build the argumentative paragraph map.',
        slots: [{ id: 'th', label: 'Thesis' }, { id: 'a1', label: 'Argument for', parent: 'th' }, { id: 'e1', label: 'Example', parent: 'a1' },
                { id: 'a2', label: 'Argument against', parent: 'th' }, { id: 'e2', label: 'Example', parent: 'a2' }, { id: 'cc', label: 'Conclusion' }],
        cards: [{ id: 'c1', text: 'Technology is a mixed blessing.', slot: 'th' },
                { id: 'c2', text: 'It makes communication fast and cheap.', slot: 'a1' },
                { id: 'c3', text: 'Families talk on video calls across continents.', slot: 'e1' },
                { id: 'c4', text: 'It can isolate people.', slot: 'a2' },
                { id: 'c5', text: 'Some teenagers spend hours alone in front of screens.', slot: 'e2' },
                { id: 'c6', text: 'So we should use technology wisely, not blindly.', slot: 'cc' }],
        feedback: 'Each argument needs its own example, and the conclusion answers the thesis. (Cards written for the exercise.)' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'argmap', api), root = f.root, t = tx(item), locked = false;
      var placed = {};   // slotId -> cardId
      var cardsById = {};
      item.cards.concat(item.distractors || []).forEach(function (c) { cardsById[c.id] = c; });
      var depth = {};
      item.slots.forEach(function (s) { depth[s.id] = s.parent ? (depth[s.parent] || 0) + 1 : 0; });

      var tree = el('div', { class: 'lh-am-tree' });
      var zoneEls = {};
      item.slots.forEach(function (s) {
        var zone = el('div', { class: 'ex-drop', 'data-drop': s.id, 'aria-label': s.label });
        zoneEls[s.id] = zone;
        var node = el('div', { class: 'lh-am-node', 'data-depth': String(depth[s.id]), style: '--d:' + depth[s.id], 'data-root': depth[s.id] === 0 ? '' : null },
          [el('span', { class: 'lh-am-label', text: s.label }), zone]);
        tree.appendChild(node);
      });
      root.appendChild(tree);
      var tray = el('div', { class: 'lh-am-tray', 'data-drop': '__tray', 'aria-label': t.bank });
      root.appendChild(tray);
      var order = shuffleAway(Object.keys(cardsById));

      function cardEl(id) {
        return el('div', { class: 'ex-tile lh-am-card', 'data-drag': id, role: 'button', tabindex: '0', text: cardsById[id].text });
      }
      function render() {
        Object.keys(zoneEls).forEach(function (sid) {
          var z = zoneEls[sid]; z.innerHTML = '';
          if (placed[sid]) z.appendChild(cardEl(placed[sid]));
        });
        tray.innerHTML = '';
        order.forEach(function (id) {
          var used = Object.keys(placed).some(function (k) { return placed[k] === id; });
          if (!used) tray.appendChild(cardEl(id));
        });
        ready(api, item.slots.every(function (s) { return !!placed[s.id]; }));
      }
      function drop(cardId, zoneId, quiet) {
        var from = null;
        Object.keys(placed).forEach(function (k) { if (placed[k] === cardId) from = k; });
        if (zoneId === '__tray') { if (from) delete placed[from]; if (!quiet) sfx(api, 'tap'); render(); return; }
        var prev = placed[zoneId];
        if (from) delete placed[from];
        placed[zoneId] = cardId;
        if (prev && from) placed[from] = prev;   // swap
        if (!quiet) sfx(api, 'drop'); render();
      }
      root.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-drag],[data-drop]')) { e.preventDefault(); e.target.click(); }
      });
      Object.keys(zoneEls).forEach(function (k) { zoneEls[k].setAttribute('tabindex', '0'); });
      var dnd = dragDrop(root, api, drop, function () { return locked; });
      render();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var good = 0;
          item.slots.forEach(function (s) {
            var c = cardsById[placed[s.id]];
            var ok = !!c && c.slot === s.id;
            if (ok) good++;
            zoneEls[s.id].classList.add(ok ? 'is-ok' : 'is-ko');
          });
          var ok = good === item.slots.length;
          var sol = item.slots.map(function (s) {
            var c = item.cards.filter(function (x) { return x.slot === s.id; })[0];
            return s.label + ' : ' + (c ? c.text : '—');
          }).join(' · ');
          return { correct: ok, feedback: feedbackOf(item, ok ? '' : good + ' ' + t.of + ' ' + item.slots.length + ' ' + t.placed + '.'), solution: sol };
        },
        destroy: function () { if (dnd) dnd.destroy(); unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     7. timeline — drop events on a dated axis (histoire, civique)
     item: { events:[{id,label,year,display}] }   year < 0 = ق.م
     ======================================================================== */
  W.register({
    type: 'timeline',
    icon: ICONS['timeline'],
    name: 'Frise chronologique',
    family: FAMILY,
    inspiredBy: 'Brilliant — place on an axis',
    blurb: 'Glisse chaque événement sur sa date. Gère avant / après J.-C. (ق.م / م) ; la frise se lit dans le sens de la langue.',
    css: [
      '.ex-t-timeline .lh-tl-axis { position:relative; display:flex; flex-direction:column; gap:12px; padding-inline-start:30px; }',
      '.ex-t-timeline .lh-tl-axis::before { content:""; position:absolute; inset-inline-start:11px; top:10px; bottom:10px; width:4px; border-radius:4px; background:var(--ex-track); }',
      '.ex-t-timeline .lh-tl-stop { position:relative; display:grid; grid-template-columns:96px 1fr; gap:10px; align-items:stretch; }',
      '.ex-t-timeline .lh-tl-stop::before { content:""; position:absolute; inset-inline-start:-26px; top:50%; width:16px; height:16px; margin-top:-8px; border-radius:50%; background:var(--ex-card); border:3px solid var(--ex-brand); }',
      '.ex-t-timeline .lh-tl-date { display:grid; place-items:center; padding:6px; border-radius:14px; background:var(--ex-navy); color:#fff; font-weight:900; font-size:16px; font-variant-numeric:tabular-nums; text-align:center; line-height:1.2; }',
      '.ex-t-timeline .ex-drop { min-height:56px; padding:5px; }',
      '.ex-t-timeline .lh-tl-era { position:relative; margin-inline-start:-30px; padding:2px 0; text-align:center; font-size:12px; font-weight:800; color:var(--ex-gold); }',
      '.ex-t-timeline .lh-tl-era span { padding:2px 10px; border-radius:999px; background:var(--ex-cream, #fbeecb); }',
      '.ex-t-timeline .lh-tl-tray { display:flex; flex-wrap:wrap; gap:8px; padding:10px; border-radius:var(--ex-radius); background:rgb(23 46 91 / .04); min-height:56px; }',
      '.ex-t-timeline .lh-tl-tray:empty { display:none; }',
      '.ex-t-timeline .lh-tl-card { width:auto; flex:1 1 180px; min-height:48px; padding:8px 12px; font-size:15px; }',
      '.ex-t-timeline .ex-drop .lh-tl-card { flex:1 1 100%; }',
      '.ex-t-timeline .lh[dir="rtl"] .lh-tl-card { font-size:17px; }',
      '@media (max-width:420px) { .ex-t-timeline .lh-tl-stop { grid-template-columns:76px 1fr; } .ex-t-timeline .lh-tl-date { font-size:14px; } }'
    ].join('\n'),
    items: [
      { id: 'lh-tl-hist-1', subject: 'histoire', level: '1ere', chapter: 'المحور 1 : قرطاج قطب حضاري في المتوسّط', dir: 'rtl', lang: 'ar',
        prompt: 'رتّب الأحداث على السلّم الزمني : ضع كلّ حدث على تاريخه.',
        events: [{ id: 'e1', label: 'تأسيس قرطاج', year: -814, display: '814 ق.م' }, { id: 'e2', label: 'معركة قانة', year: -216, display: '216 ق.م' },
                 { id: 'e3', label: 'تدمير قرطاج على يد الرومان', year: -146, display: '146 ق.م' }, { id: 'e4', label: 'دخول الوندال قرطاج', year: 439, display: '439 م' }],
        feedback: '« لاحظ أنّ السلّم يمرّ من "قبل الميلاد" إلى "بعد الميلاد" : كلّما اقتربنا من الصفر قبل الميلاد صغر الرقم. 439 م هي نهاية الإطار الزمني للمحور. »' },
      { id: 'lh-tl-hist-2', subject: 'histoire', level: '2eme', chapter: 'د22 : العالم الإسلامي والغرب المسيحي', dir: 'rtl', lang: 'ar',
        prompt: 'ضع كلّ حدث من المواجهة على تاريخه.',
        events: [{ id: 'e1', label: 'دعوة البابا أوربان الثاني إلى الحرب الصليبية', year: 1095, display: '1095' }, { id: 'e2', label: 'استيلاء الصليبيين على القدس', year: 1099, display: '1099' },
                 { id: 'e3', label: 'معركة حطّين واسترجاع صلاح الدين للقدس', year: 1187, display: '1187' }, { id: 'e4', label: 'سقوط غرناطة', year: 1492, display: '1492' }],
        feedback: '« 1492 تختم المحور الثالث : نهاية آخر دولة إسلامية في الأندلس. »' },
      { id: 'lh-tl-hist-3', subject: 'histoire', level: '3eme', chapter: 'المحور 1 : أوروبا والمتوسّط في القرن 16', dir: 'rtl', lang: 'ar',
        prompt: 'ضع كلّ اكتشاف جغرافي على تاريخه.',
        events: [{ id: 'e1', label: 'بلوغ بارتولوميو دياز رأس الرجاء الصالح', year: 1488, display: '1488' }, { id: 'e2', label: 'وصول كولومبوس إلى أمريكا', year: 1492, display: '1492' },
                 { id: 'e3', label: 'وصول فاسكو دي غاما إلى الهند', year: 1498, display: '1498' }, { id: 'e4', label: 'بداية رحلة ماجلان حول العالم', year: 1519, display: '1519' }],
        feedback: '« البرتغال بحثت عن طريق الهند حول إفريقيا، وإسبانيا اتّجهت غربا : هذه الاكتشافات من عوامل النهضة الأوروبية. »' },
      { id: 'lh-tl-hist-4', subject: 'histoire', level: '3eme', chapter: 'المحور 5 : الإيالة التونسية في القرن 19', dir: 'rtl', lang: 'ar',
        prompt: 'من الإصلاح إلى الحماية : ضع كلّ حدث على تاريخه.',
        events: [{ id: 'e1', label: 'عهد الأمان', year: 1857, display: '1857' }, { id: 'e2', label: 'دستور 1861', year: 1861, display: '1861' },
                 { id: 'e3', label: 'ثورة علي بن غذاهم', year: 1864, display: '1864' }, { id: 'e4', label: 'معاهدة باردو', year: 1881, display: '1881' },
                 { id: 'e5', label: 'اتفاقية المرسى', year: 1883, display: '1883' }, { id: 'e6', label: 'صدور جريدة « التونسي »', year: 1907, display: '1907' }],
        feedback: '« ثورة 1864 اندلعت بسبب مضاعفة الجباية (المجبى) وأدّت إلى تعليق الدستور : الإصلاح والأزمة متشابكان. »' },
      { id: 'lh-tl-hist-5', subject: 'histoire', level: 'bac', chapter: 'د8 : عالم ثنائي القطبية', dir: 'rtl', lang: 'ar',
        prompt: 'ضع كلّ أزمة على تاريخها.',
        events: [{ id: 'e1', label: 'حصار برلين', year: 1948, display: '1948' }, { id: 'e2', label: 'بداية حرب الكوريتين', year: 1950, display: '1950' },
                 { id: 'e3', label: 'سقوط جدار برلين', year: 1989, display: '1989' }, { id: 'e4', label: 'تفكّك الاتحاد السوفياتي', year: 1991, display: '1991' }],
        feedback: '« البرنامج يقتصر على أزمتي برلين وكوريا : لا تُضِع وقتك في أزمات أخرى في الامتحان. »' },
      { id: 'lh-tl-civ-1', subject: 'civique', level: '3eme', chapter: 'المحور 2 : آليات حماية حقوق الإنسان', dir: 'rtl', lang: 'ar',
        prompt: 'ضع كلّ نصّ دولي على تاريخه.',
        events: [{ id: 'e1', label: 'ميثاق الأمم المتحدة', year: 1945, display: '1945' }, { id: 'e2', label: 'الإعلان العالمي لحقوق الإنسان', year: 1948, display: '1948' },
                 { id: 'e3', label: 'اتفاقية حقوق الطفل', year: 1989, display: '1989' }],
        feedback: '« الإعلان العالمي صدر يوم 10 ديسمبر 1948 : لذلك يُحتفل بهذا اليوم يوما عالميا لحقوق الإنسان. »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'timeline', api), root = f.root, t = tx(item), locked = false;
      var evs = item.events.slice().sort(function (a, b) { return a.year - b.year; });
      var byId = {}; item.events.forEach(function (e) { byId[e.id] = e; });
      var placed = {};  // stopId (event id of the date) -> event id dropped
      var axis = el('div', { class: 'lh-tl-axis' });
      var zoneEls = {};
      evs.forEach(function (e, i) {
        if (i > 0 && evs[i - 1].year < 0 && e.year > 0) {
          axis.appendChild(el('div', { class: 'lh-tl-era' }, el('span', { text: item.lang === 'ar' ? 'الميلاد' : (item.lang === 'en' ? 'Year 0' : 'Naissance du Christ') })));
        }
        var zone = el('div', { class: 'ex-drop', 'data-drop': e.id, tabindex: '0', 'aria-label': e.display });
        zoneEls[e.id] = zone;
        axis.appendChild(el('div', { class: 'lh-tl-stop' }, [el('div', { class: 'lh-tl-date' }, el('bdi', { dir: 'auto', text: e.display })), zone]));
      });
      root.appendChild(axis);
      var tray = el('div', { class: 'lh-tl-tray', 'data-drop': '__tray', 'aria-label': t.bank });
      root.appendChild(tray);
      var order = shuffleAway(evs.map(function (e) { return e.id; }));

      function card(id) { return el('div', { class: 'ex-tile lh-tl-card', 'data-drag': id, role: 'button', tabindex: '0', text: byId[id].label }); }
      function render() {
        Object.keys(zoneEls).forEach(function (k) { zoneEls[k].innerHTML = ''; if (placed[k]) zoneEls[k].appendChild(card(placed[k])); });
        tray.innerHTML = '';
        order.forEach(function (id) {
          if (!Object.keys(placed).some(function (k) { return placed[k] === id; })) tray.appendChild(card(id));
        });
        ready(api, evs.every(function (e) { return !!placed[e.id]; }));
      }
      function drop(cardId, zoneId, quiet) {
        var from = null;
        Object.keys(placed).forEach(function (k) { if (placed[k] === cardId) from = k; });
        if (zoneId === '__tray') { if (from) delete placed[from]; if (!quiet) sfx(api, 'tap'); render(); return; }
        var prev = placed[zoneId];
        if (from) delete placed[from];
        placed[zoneId] = cardId;
        if (prev && from) placed[from] = prev;
        if (!quiet) sfx(api, 'drop'); render();
      }
      root.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-drag],[data-drop]')) { e.preventDefault(); e.target.click(); }
      });
      var dnd = dragDrop(root, api, drop, function () { return locked; });
      render();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var good = 0;
          evs.forEach(function (e) {
            var ok = placed[e.id] === e.id;
            if (ok) good++;
            zoneEls[e.id].classList.add(ok ? 'is-ok' : 'is-ko');
          });
          var ok = good === evs.length;
          var sol = evs.map(function (e) { return e.display + ' : ' + e.label; }).join(' ← ');
          return { correct: ok, feedback: feedbackOf(item, ok ? '' : good + ' ' + t.of + ' ' + evs.length + ' ' + t.placed + '.'), solution: sol };
        },
        destroy: function () { if (dnd) dnd.destroy(); unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     8. map-hotspot — tap the right zone on a schematic inline-SVG map
     item: { base:'tunisia'|'arabworld', layer?:'areas'|'rivers'|'straits',
             targets:[zoneIds], multi?:bool, view?:'x y w h' (zoom into the base) }
     Maps are schematic (projected from a few lon/lat points) and are NOT
     mirrored in RTL — a map does not flip.
     ======================================================================== */
  function P(pts) { return 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join('L') + 'Z'; }
  function PL(pts) { return 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join('L'); }
  var MAPS = {
    tunisia: {
      viewBox: '0 0 240 340',
      decor: function (g) {
        // neighbours (land outside Tunisia)
        g.appendChild(svgEl('path', { d: 'M0,0L60,0L58.5,29.25L49.5,49.5L47.25,72L45,103.5L42.75,135L22.5,153L10.35,173L11.25,195.75L45,252L81,301.5L99,331L99,340L0,340Z', class: 'lh-mp-land' }));
        g.appendChild(svgEl('path', { d: 'M191.7,199L166.5,229.5L135,256.5L119,297L99,331L99,340L240,340L240,215Z', class: 'lh-mp-land' }));
        g.appendChild(svgEl('ellipse', { cx: 52, cy: 176, rx: 24, ry: 7, class: 'lh-mp-chott' }));
        var labels = [['الجزائر', 22, 110], ['ليبيا', 196, 290], ['البحر', 214, 96], ['المتوسّط', 214, 110]];
        labels.forEach(function (l) { var tx = svgEl('text', { x: l[1], y: l[2], class: 'lh-mp-note', 'text-anchor': 'middle' }); tx.textContent = l[0]; g.appendChild(tx); });
        g.appendChild(svgEl('circle', { cx: 132, cy: 36, r: 3, class: 'lh-mp-city' }));
        var tn = svgEl('text', { x: 124, y: 34, class: 'lh-mp-note lh-mp-cityname', 'text-anchor': 'end' }); tn.textContent = 'تونس'; g.appendChild(tn);
      },
      zones: [
        { id: 'z-no', label: 'الشمال الغربي', layer: 'areas', lx: 72, ly: 62,
          d: P([[58.5, 29.25], [65, 29], [85.5, 16.6], [92, 16], [100, 45], [108, 82], [45.8, 92], [47.25, 72], [49.5, 49.5]]) },
        { id: 'z-ne', label: 'الشمال الشرقي', layer: 'areas', lx: 126, ly: 56,
          d: P([[92, 16], [115.6, 14.8], [130.5, 20], [132.75, 36], [144, 40.5], [168.75, 23.4], [171, 33.75], [154, 51.75], [148.5, 54], [147, 60], [108, 82], [100, 45]]) },
        { id: 'z-co', label: 'الوسط الغربي', layer: 'areas', lx: 90, ly: 108,
          d: P([[45.8, 92], [108, 82], [133, 67.9], [138, 95], [130, 115], [116, 143.5], [110, 140], [80, 130], [42.75, 135], [45, 103.5]]) },
        { id: 'z-ce', label: 'الوسط الشرقي (الساحل وصفاقس)', layer: 'areas', lx: 150, ly: 104,
          d: P([[133, 67.9], [147, 60], [150, 79.6], [159, 82], [169, 94.5], [171.5, 106], [155.7, 128.7], [124.6, 148.5], [116, 143.5], [130, 115], [138, 95]]) +
             P([[170, 126], [177, 124], [180, 129], [174, 133]]) },
        { id: 'z-so', label: 'الجنوب الغربي (الجريد ونفزاوة وقفصة)', layer: 'areas', lx: 58, ly: 205,
          d: P([[42.75, 135], [80, 130], [104, 138], [100, 160], [95, 185], [85, 220], [60, 272.6], [45, 252], [11.25, 195.75], [10.35, 173], [22.5, 153]]) },
        { id: 'z-se', label: 'الجنوب الشرقي', layer: 'areas', lx: 128, ly: 228,
          d: P([[104, 138], [110, 140], [116, 143.5], [124.6, 148.5], [126, 167.4], [140, 178], [152, 180], [165, 186], [171, 184.5], [182, 193], [191.7, 199],
                [166.5, 229.5], [135, 256.5], [119, 297], [99, 331], [81, 301.5], [60, 272.6], [85, 220], [95, 185], [100, 160]]) +
             P([[150, 165], [158, 160], [167, 163], [169, 170], [162, 175], [153, 173]]) }
      ]
    },
    arabworld: {
      viewBox: '0 0 400 180',
      decor: function (g) {
        g.appendChild(svgEl('path', { class: 'lh-mp-land', d: P([[0, -11], [2.75, 27.5], [24.2, 32.45], [44, 28.6], [57.75, 16.5], [72.6, 0], [99, -9.9], [112.75, -4.4], [123.75, 2.75],
          [140.8, 22], [148.5, 5.5], [156.75, 10.45], [162.25, 2.75], [173.25, 27.5], [181.5, 22], [187, 8.25], [200.75, 8.25], [199.65, 19.25], [209, 29.15], [231, 31.9],
          [253, 29.15], [252.45, 38.5], [250.25, 44.55], [247, 52.25], [243.1, 58.85], [247.5, 68.75], [266.75, 99], [280.5, 126.5], [291.5, 156.75], [294.25, 161.15],
          [302.5, 160.6], [341, 145.75], [368.5, 127.6], [383.9, 107.8], [365.2, 85.8], [352, 97.9], [338.25, 96.25], [338.8, 87.45], [327.25, 79.75], [319, 69.3], [321.75, 66],
          [332.75, 68.75], [352, 82.5], [364.65, 81.4], [371.25, 89.65], [400, 92.4], [400, -11]]) }));
        g.appendChild(svgEl('path', { class: 'lh-mp-land', d: P([[243.1, 58.85], [247.5, 68.75], [243.65, 78.1], [239.25, 79.75], [233.75, 66.55], [250.8, 99.55], [260.15, 123.75],
          [272.25, 145.75], [293.15, 162.25], [336.6, 166], [335.5, 180], [0, 180], [0, 77], [1.1, 63.25], [17.6, 44], [22.55, 34.1], [44, 37.4], [71.5, 28.6], [108.9, 25.85],
          [115.5, 27.5], [110, 42.35], [115.5, 48.4], [137.5, 52.8], [156.75, 63.8], [165, 54.45], [181.5, 51.7], [192.5, 57.2], [220, 57.75], [232.65, 58.85]]) }));
        var labels = [['المحيط الأطلسي', 14, 120, 'start'], ['البحر المتوسّط', 160, 40, 'middle'], ['المحيط الهندي', 372, 160, 'middle']];
        labels.forEach(function (l) { var tx = svgEl('text', { x: l[1], y: l[2], class: 'lh-mp-note', 'text-anchor': l[3] }); tx.textContent = l[0]; g.appendChild(tx); });
      },
      zones: [
        { id: 'z-maghreb', label: 'المغرب العربي', layer: 'areas', lx: 60, ly: 70, d: P([[5, 40], [110, 24], [118, 50], [100, 90], [10, 95]]) },
        { id: 'z-egypt', label: 'مصر ووادي النيل', layer: 'areas', lx: 222, ly: 92, d: P([[195, 60], [242, 60], [255, 100], [240, 120], [195, 115]]) },
        { id: 'z-levant', label: 'بلاد الشام', layer: 'areas', lx: 270, ly: 40, d: P([[248, 30], [285, 25], [298, 46], [262, 60], [250, 55]]) },
        { id: 'z-gulf', label: 'الخليج العربي', layer: 'areas', lx: 336, ly: 104, d: P([[302, 58], [345, 62], [372, 85], [365, 110], [325, 112], [305, 90]]) },
        { id: 'z-nile', label: 'النيل', layer: 'rivers', lx: 222, ly: 120, line: true, d: PL([[225.5, 63], [225.5, 82.5], [236, 99], [236.5, 123.75], [233.75, 145]]) },
        { id: 'z-tigris', label: 'دجلة', layer: 'rivers', lx: 306, ly: 30, line: true, d: PL([[288.75, 26.4], [299.2, 47.85], [313.5, 60.5]]) },
        { id: 'z-euphrates', label: 'الفرات', layer: 'rivers', lx: 268, ly: 50, line: true, d: PL([[267.75, 28.6], [281.5, 41.8], [298.6, 55], [313.5, 60.5]]) },
        { id: 'z-gibraltar', label: 'مضيق جبل طارق', layer: 'straits', lx: 24, ly: 22, cx: 24.2, cy: 33 },
        { id: 'z-suez', label: 'قناة السويس', layer: 'straits', lx: 226, ly: 76, cx: 233.75, cy: 63 },
        { id: 'z-bab', label: 'باب المندب', layer: 'straits', lx: 290, ly: 176, cx: 293.7, cy: 161.7 },
        { id: 'z-hormuz', label: 'مضيق هرمز', layer: 'straits', lx: 372, ly: 76, cx: 364.65, cy: 84.7 }
      ]
    }
  };
  W.register({
    type: 'map-hotspot',
    icon: ICONS['map-hotspot'],
    name: 'Carte : toucher la zone',
    family: FAMILY,
    inspiredBy: 'Seterra / Brilliant — tap the region',
    blurb: 'Touche la région, le fleuve ou le détroit sur une carte schématique de la Tunisie ou du monde arabe. Les noms apparaissent à la correction.',
    css: [
      '.ex-t-map-hotspot .lh-mp-wrap { border:2px solid var(--ex-line); border-radius:20px; overflow:hidden; background:color-mix(in srgb, var(--ex-brand) 9%, var(--ex-card)); }',
      '.ex-t-map-hotspot svg { display:block; width:100%; height:auto; max-height:62vh; touch-action:manipulation; user-select:none; }',
      '.ex-t-map-hotspot .lh-mp-land { fill:#eef0e6; stroke:rgb(23 46 91 / .18); stroke-width:.8; }',
      '.ex-t-map-hotspot .lh-mp-chott { fill:#f4ead0; stroke:none; }',
      '.ex-t-map-hotspot .lh-mp-note { font-family:var(--ex-font-ar); font-size:9px; font-weight:700; fill:var(--ex-muted); pointer-events:none; }',
      '.ex-t-map-hotspot .lh-mp-city { fill:var(--ex-navy); }',
      '.ex-t-map-hotspot .lh-mp-z { cursor:pointer; outline:none; }',
      '.ex-t-map-hotspot .lh-mp-area { fill:#ffffff; stroke:var(--ex-navy); stroke-width:1; stroke-linejoin:round; transition:fill 150ms; }',
      '.ex-t-map-hotspot [data-base="arabworld"] .lh-mp-area { fill:rgb(4 145 165 / .12); stroke:var(--ex-brand); stroke-dasharray:3 2; }',
      '@media (hover:hover) { .ex-t-map-hotspot .lh-mp-z:hover .lh-mp-area { fill:#e6f6f8; } .ex-t-map-hotspot .lh-mp-z:hover .lh-mp-dot { r:7; } }',
      '.ex-t-map-hotspot .lh-mp-z:focus-visible .lh-mp-area, .ex-t-map-hotspot .lh-mp-z:focus-visible .lh-mp-river { stroke:var(--ex-brand); stroke-width:2.5; }',
      '.ex-t-map-hotspot .lh-mp-river { fill:none; stroke:var(--ex-brand); stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }',
      '.ex-t-map-hotspot .lh-mp-hit { fill:none; stroke:transparent; stroke-width:16; stroke-linecap:round; }',
      '.ex-t-map-hotspot .lh-mp-dot { fill:var(--ex-card); stroke:var(--ex-navy); stroke-width:2; transition:r 150ms; }',
      '.ex-t-map-hotspot .lh-mp-dothit { fill:transparent; }',
      '.ex-t-map-hotspot .is-on .lh-mp-area { fill:var(--ex-lime); stroke:#3fae2a; }',
      '.ex-t-map-hotspot .is-on .lh-mp-river { stroke:#5bcd3f; stroke-width:5; }',
      '.ex-t-map-hotspot .is-on .lh-mp-dot { fill:var(--ex-lime); stroke:#3fae2a; r:7; }',
      '.ex-t-map-hotspot .is-ok .lh-mp-area { fill:var(--ex-ok-bg); stroke:var(--ex-ok); stroke-width:2; }',
      '.ex-t-map-hotspot .is-ok .lh-mp-river { stroke:var(--ex-ok); stroke-width:5; }',
      '.ex-t-map-hotspot .is-ok .lh-mp-dot { fill:var(--ex-ok-bg); stroke:var(--ex-ok); r:7; }',
      '.ex-t-map-hotspot .is-ko .lh-mp-area { fill:var(--ex-ko-bg); stroke:var(--ex-ko); stroke-width:2; }',
      '.ex-t-map-hotspot .is-ko .lh-mp-river { stroke:var(--ex-ko); stroke-width:5; }',
      '.ex-t-map-hotspot .is-ko .lh-mp-dot { fill:var(--ex-ko-bg); stroke:var(--ex-ko); r:7; }',
      '.ex-t-map-hotspot .is-missed .lh-mp-area { fill:var(--ex-ok-bg); stroke:var(--ex-ok); stroke-width:2; stroke-dasharray:4 3; }',
      '.ex-t-map-hotspot .is-missed .lh-mp-river { stroke:var(--ex-ok); stroke-dasharray:5 4; }',
      '.ex-t-map-hotspot .is-missed .lh-mp-dot { stroke:var(--ex-ok); stroke-dasharray:3 2; r:7; }',
      '.ex-t-map-hotspot .is-off { pointer-events:none; opacity:.35; }',
      '.ex-t-map-hotspot .lh-mp-name { font-family:var(--ex-font-ar); font-size:10px; font-weight:800; fill:var(--ex-navy); paint-order:stroke; stroke:#fff; stroke-width:3px; pointer-events:none; }',
      '.ex-t-map-hotspot .lh-mp-name.is-ok { fill:var(--ex-ok); }',
      '.ex-t-map-hotspot .lh-mp-name.is-ko { fill:var(--ex-ko); }',
      '.ex-t-map-hotspot .lh-mp-legend { font-size:13px; font-weight:700; color:var(--ex-muted); }'
    ].join('\n'),
    items: [
      { id: 'lh-mp-hist-1', subject: 'histoire', level: '1ere', chapter: 'المحور 2 : القيروان وتونس مركزا إشعاع', dir: 'rtl', lang: 'ar',
        prompt: 'المس الإقليم الذي توجد فيه القيروان.', base: 'tunisia', layer: 'areas', targets: ['z-co'],
        solution: 'الوسط الغربي : موقع داخلي بعيد عن الساحل',
        feedback: '« اختار عقبة بن نافع سنة 670 م موقعا داخليا بعيدا عن هجمات الأسطول البيزنطي، وفي ملتقى الطرق : لذلك أصبحت القيروان قاعدة للانتشار في بلاد المغرب. »' },
      { id: 'lh-mp-geo-1', subject: 'geographie', level: '2eme', chapter: 'د7 : تنظيم المجالات الريفية — الواحات', dir: 'rtl', lang: 'ar',
        prompt: 'المس منطقة الواحات بالجنوب الغربي التونسي (الجريد ونفزاوة).', base: 'tunisia', layer: 'areas', targets: ['z-so'],
        feedback: '« المجال الواحي مثال على مجال ريفي في العالم النامي : ماء نادر، نخيل دقلة النور، وضغوط على الموارد المائية. »' },
      { id: 'lh-mp-geo-2', subject: 'geographie', level: '3eme', chapter: 'أقاليم البلاد التونسية — رسم إقليمي', dir: 'rtl', lang: 'ar',
        prompt: 'المس الإقليم الذي يضمّ ميناءي سوسة وصفاقس والشريط السياحي الساحلي.', base: 'tunisia', layer: 'areas', targets: ['z-ce'],
        feedback: 'الوسط الشرقي (الساحل وصفاقس) : موانئ، مطار المنستير، سياحة ساحلية وزياتين في الداخل. « الرسم الإقليمي إجباري في البرنامج : مفتاح مرتّب أهمّ من كثرة الرموز. »' },
      { id: 'lh-mp-geo-3', subject: 'geographie', level: '3eme', chapter: 'المجال والتنمية في العالم العربي : الموقع', dir: 'rtl', lang: 'ar',
        prompt: 'المس المضيق الذي يربط البحر الأحمر بخليج عدن.', base: 'arabworld', layer: 'straits', targets: ['z-bab'],
        feedback: '« العالم العربي يتحكّم في جبل طارق (جزئيا) وقناة السويس وباب المندب وهرمز : منطقة عبور للتجارة وللنفط. هذه "مزايا الموقع". »' },
      { id: 'lh-mp-geo-4', subject: 'geographie', level: '1ere', chapter: 'المحور 2 : الموارد النفطية', dir: 'rtl', lang: 'ar',
        prompt: 'المس المنطقة التي تضمّ قرابة نصف الاحتياطي العالمي المؤكَّد من النفط.', base: 'arabworld', layer: 'areas', targets: ['z-gulf'],
        solution: 'الشرق الأوسط (الخليج العربي)',
        feedback: '« هذا هو "التوزّع غير المتكافئ" : مناطق الإنتاج ليست مناطق الاستهلاك الكبرى، ومن هنا الرهانات الجيوسياسية. »' },
      { id: 'lh-mp-hist-2', subject: 'histoire', level: '2eme', chapter: 'د1 : حضارة بلاد الرافدين', dir: 'rtl', lang: 'ar',
        prompt: 'المس النهرين اللذين قامت بينهما حضارة بلاد الرافدين.', base: 'arabworld', layer: 'rivers', view: '196 8 140 150', targets: ['z-tigris', 'z-euphrates'], multi: true,
        solution: 'دجلة والفرات',
        feedback: '« "الرافدين" تعني النهرين. الماء والطمي فسّرا ازدهار الزراعة : الوسط الطبيعي عامل حضاري. »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'map-hotspot', api), root = f.root, locked = false;
      var base = MAPS[item.base] || MAPS.tunisia;
      var wrap = el('div', { class: 'lh-mp-wrap', dir: 'ltr' });
      var svg = svgEl('svg', { viewBox: item.view || base.viewBox, role: 'group', 'aria-label': item.prompt || '', 'data-base': item.base || 'tunisia' });
      var gDecor = svgEl('g'), gZones = svgEl('g'), gNames = svgEl('g');
      base.decor(gDecor);
      svg.appendChild(gDecor); svg.appendChild(gZones); svg.appendChild(gNames);
      wrap.appendChild(svg);
      root.appendChild(wrap);
      var layer = item.layer || 'areas';
      var multi = !!item.multi || (item.targets && item.targets.length > 1);
      var sel = [];
      var zoneEls = {};

      // areas first, then rivers, then points (so points stay on top)
      var order = { areas: 0, rivers: 1, straits: 2 };
      base.zones.slice().sort(function (a, b) { return order[a.layer] - order[b.layer]; }).forEach(function (z) {
        var active = z.layer === layer;
        var g = svgEl('g', { class: 'lh-mp-z' + (active ? '' : ' is-off'), 'data-zone': z.id });
        if (z.cx != null) {
          g.appendChild(svgEl('circle', { cx: z.cx, cy: z.cy, r: 14, class: 'lh-mp-dothit' }));
          g.appendChild(svgEl('circle', { cx: z.cx, cy: z.cy, r: 5, class: 'lh-mp-dot' }));
        } else if (z.line) {
          g.appendChild(svgEl('path', { d: z.d, class: 'lh-mp-river' }));
          g.appendChild(svgEl('path', { d: z.d, class: 'lh-mp-hit' }));
        } else {
          g.appendChild(svgEl('path', { d: z.d, class: 'lh-mp-area', 'fill-rule': 'evenodd' }));
        }
        if (active) {
          g.setAttribute('tabindex', '0');
          g.setAttribute('role', 'button');
          g.setAttribute('aria-label', String(Object.keys(zoneEls).length + 1));
          g.setAttribute('aria-pressed', 'false');
          g.addEventListener('click', function () { toggle(z.id); });
          g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(z.id); } });
        } else {
          g.style.display = 'none';   // only the item's layer is shown and playable
        }
        zoneEls[z.id] = g;
        gZones.appendChild(g);
      });

      function paint() {
        Object.keys(zoneEls).forEach(function (id) {
          var on = sel.indexOf(id) >= 0;
          zoneEls[id].classList.toggle('is-on', on);
          if (zoneEls[id].getAttribute('role')) zoneEls[id].setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        ready(api, sel.length > 0);
      }
      function toggle(id) {
        if (locked) return;
        var i = sel.indexOf(id);
        if (i >= 0) sel.splice(i, 1);
        else if (multi) sel.push(id);
        else sel = [id];
        sfx(api, i >= 0 ? 'tap' : 'pick');
        paint();
      }
      function name(z, cls) {
        var tx = svgEl('text', { x: z.lx, y: z.ly, class: 'lh-mp-name ' + (cls || ''), 'text-anchor': 'middle' });
        tx.textContent = z.label; gNames.appendChild(tx);
      }
      paint();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var targets = item.targets || [];
          var ok = sameSet(sel, targets);
          base.zones.forEach(function (z) {
            var g = zoneEls[z.id];
            if (!g || z.layer !== layer) return;
            g.classList.remove('is-on');
            g.removeAttribute('tabindex');
            var isT = targets.indexOf(z.id) >= 0, isS = sel.indexOf(z.id) >= 0;
            if (isT && isS) { g.classList.add('is-ok'); name(z, 'is-ok'); }
            else if (isT) { g.classList.add('is-missed'); name(z, 'is-ok'); }
            else if (isS) { g.classList.add('is-ko'); name(z, 'is-ko'); }
            else name(z, '');
          });
          var sol = item.solution || base.zones.filter(function (z) { return targets.indexOf(z.id) >= 0; }).map(function (z) { return z.label; }).join(' · ');
          return { correct: ok, feedback: feedbackOf(item), solution: sol };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     9. chat — pick the right reply in a conversation (EN functions, حوار)
     item: { turns:[{who,text}], options:[{text, ok, why?}] }
     ======================================================================== */
  W.register({
    type: 'chat',
    icon: ICONS['chat'],
    name: 'Dialogue : la bonne réplique',
    family: FAMILY,
    inspiredBy: 'Duolingo — stories / chat',
    blurb: 'Une conversation en bulles : choisis la réplique adaptée à la situation (refuser poliment, conseiller, réserver… ou المجادلة بالحسنى).',
    css: [
      '.ex-t-chat .lh-ch-log { display:flex; flex-direction:column; gap:10px; padding:14px; border-radius:20px; background:rgb(23 46 91 / .04); }',
      '.ex-t-chat .lh-ch-row { display:flex; gap:8px; align-items:flex-end; }',
      '.ex-t-chat .lh-ch-row.is-me { flex-direction:row-reverse; }',
      '.ex-t-chat .lh-ch-ava { flex:none; width:36px; height:36px; border-radius:50%; display:grid; place-items:center; font-weight:900; font-size:14px; background:var(--ex-navy); color:#fff; }',
      '.ex-t-chat .lh-ch-row.is-me .lh-ch-ava { background:var(--ex-brand); }',
      '.ex-t-chat .lh-ch-b { max-width:78%; padding:10px 14px; border-radius:18px; background:var(--ex-card); border:2px solid var(--ex-line); font-size:16px; font-weight:600; line-height:1.45; }',
      '.ex-t-chat .lh[dir="rtl"] .lh-ch-b { font-size:18px; }',
      '.ex-t-chat .lh-ch-b small { display:block; font-size:12px; font-weight:800; color:var(--ex-muted); margin-bottom:2px; }',
      '.ex-t-chat .lh-ch-row:not(.is-me) .lh-ch-b { border-end-start-radius:6px; }',
      '.ex-t-chat .lh-ch-row.is-me .lh-ch-b { border-end-end-radius:6px; border-color:var(--ex-brand); background:#e6f6f8; color:var(--ex-brand-ink); }',
      '.ex-t-chat .lh-ch-row.is-me.is-ok .lh-ch-b { border-color:var(--ex-ok); background:var(--ex-ok-bg); color:var(--ex-ok); }',
      '.ex-t-chat .lh-ch-row.is-me.is-ko .lh-ch-b { border-color:var(--ex-ko); background:var(--ex-ko-bg); color:var(--ex-ko); }',
      '.ex-t-chat .lh-ch-typing { opacity:.7; border-style:dashed !important; }',
      '.ex-t-chat .lh-ch-opts { display:flex; flex-direction:column; gap:10px; }'
    ].join('\n'),
    items: [
      { id: 'lh-ch-en-1', subject: 'anglais', level: '1ere', chapter: 'Functions — refusing politely', dir: 'ltr', lang: 'en',
        prompt: 'Choose your reply.',
        turns: [{ who: 'Friend', text: 'Shall we go to the beach this afternoon?' }],
        options: [{ text: 'No.', ok: false }, { text: "I'd love to, but I have to revise for my test.", ok: true }, { text: 'Beach is bad.', ok: false }],
        feedback: "A polite refusal = thanks / enthusiasm + 'but' + a reason." },
      { id: 'lh-ch-en-2', subject: 'anglais', level: '2eme', chapter: 'Coping with exams — giving advice', dir: 'ltr', lang: 'en',
        prompt: 'Give your friend the best advice.',
        turns: [{ who: 'Friend', text: "I'm so stressed about the exam!" }],
        options: [{ text: 'You should make a revision timetable.', ok: true }, { text: 'You must to sleep.', ok: false, why: "'Must to' is incorrect: modals take the base form." }, { text: "Don't worry, be lazy.", ok: false }],
        feedback: "'Should' + base form gives advice; 'must to' is incorrect." },
      { id: 'lh-ch-en-3', subject: 'anglais', level: '3eme', chapter: 'M2 — volunteering', dir: 'ltr', lang: 'en',
        prompt: 'Choose an appropriate acceptance.',
        turns: [{ who: 'Organiser', text: 'Could you help us collect clothes on Saturday?' }],
        options: [{ text: 'Sure, count me in!', ok: true }, { text: 'Help is a verb.', ok: false }, { text: 'I am not.', ok: false }],
        feedback: "'Count me in' is a friendly, natural way to accept an invitation to help." },
      { id: 'lh-ch-en-4', subject: 'anglais', level: 'bac', chapter: 'U1 — At the Travel Agency', dir: 'ltr', lang: 'en',
        prompt: 'Choose the best request.',
        turns: [{ who: 'Agent', text: 'Good morning. How can I help you?' }],
        options: [{ text: "I'd like to book a package tour to Tozeur for two people.", ok: true }, { text: 'Give me a tour.', ok: false }, { text: 'Tour is good.', ok: false }],
        feedback: "'I'd like to…' is the polite formula for a request; say what, where and for how many." },
      { id: 'lh-ch-isl-1', subject: 'islamique', level: '1ere', chapter: 'المجادلة بالحسنى (مريم 41–47)', dir: 'rtl', lang: 'ar',
        prompt: 'اختر الردّ الذي يحاور بالحسنى.',
        turns: [{ who: 'الأب', text: 'لا ! لن تسجّل في النادي الرياضيّ، دراستك أولى !' }],
        options: [{ text: '« أنت لا تفهمني أبدا ! »', ok: false, why: 'رفع الصوت يغلق باب الحوار.' },
                  { text: 'أغادر الغرفة دون كلام.', ok: false, why: 'الانسحاب يتهرّب من الحوار ولا يحلّ الخلاف.' },
                  { text: '« يا أبي، أفهم خوفك على دراستي. هل نجرّب شهرا واحدا ونقيّم النتائج معا ؟ »', ok: true, why: 'الأب يهدأ ويقترح شرطا.' }],
        feedback: '« إبراهيم خاطب أباه بـ"يا أبتِ" وختم بـ"سلام عليك" رغم الخلاف : الرفق بالوالدين أسلوب في الحوار، لا تنازل عن الرأي. »' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'chat', api), root = f.root, t = tx(item), locked = false, pick = -1;
      var log = el('div', { class: 'lh-ch-log', 'aria-live': 'polite' });
      root.appendChild(log);
      function initials(s) { return (s || '?').replace(/^ال/, '').trim().charAt(0).toUpperCase(); }
      item.turns.forEach(function (tr) {
        log.appendChild(el('div', { class: 'lh-ch-row' }, [el('span', { class: 'lh-ch-ava', 'aria-hidden': 'true', text: initials(tr.who) }),
          el('div', { class: 'lh-ch-b' }, [el('small', { text: tr.who }), document.createTextNode(tr.text)])]));
      });
      var me = el('div', { class: 'lh-ch-row is-me', hidden: true }, [el('span', { class: 'lh-ch-ava', 'aria-hidden': 'true', text: t.you.charAt(0) }),
        el('div', { class: 'lh-ch-b lh-ch-typing' }, [el('small', { text: t.you }), el('span', { text: '…' })])]);
      log.appendChild(me);
      var opts = el('div', { class: 'lh-ch-opts', role: 'radiogroup' });
      var optEls = item.options.map(function (o, i) {
        var b = el('button', { type: 'button', class: 'ex-tile', role: 'radio', 'aria-checked': 'false', text: o.text, onclick: function () {
          if (locked) return;
          pick = i; sfx(api, 'pick');
          optEls.forEach(function (x, k) { x.classList.toggle('is-selected', k === i); x.setAttribute('aria-checked', k === i ? 'true' : 'false'); });
          me.hidden = false;
          var bub = me.querySelector('.lh-ch-b');
          bub.classList.add('lh-ch-typing');
          bub.lastChild.textContent = o.text;
          ready(api, true);
        } });
        opts.appendChild(b); return b;
      });
      root.appendChild(opts);
      ready(api, false);
      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var o = item.options[pick] || {};
          var ok = !!o.ok;
          me.classList.add(ok ? 'is-ok' : 'is-ko');
          me.querySelector('.lh-ch-b').classList.remove('lh-ch-typing');
          optEls.forEach(function (b, k) {
            b.classList.remove('is-selected');
            if (item.options[k].ok) b.classList.add('is-ok');
            else if (k === pick) b.classList.add('is-ko');
            else b.classList.add('is-disabled');
          });
          var good = item.options.filter(function (x) { return x.ok; })[0];
          return { correct: ok, feedback: feedbackOf(item, o.why && !ok ? o.why : (ok && o.why ? o.why : '')), solution: good ? good.text : '' };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     10. errorhunt — tap the wrong word, then fix it
     item: { text:'… [[wrong|right/alt]] …', bank?:[...] }  bank = pick the fix
     from chips instead of typing (Arabic)
     ======================================================================== */
  W.register({
    type: 'errorhunt',
    icon: ICONS['errorhunt'],
    name: 'Chasse à l’erreur',
    family: FAMILY,
    inspiredBy: 'Duolingo — spot the mistake',
    blurb: 'Touche le mot fautif (accord, temps, إعراب…) puis corrige-le. « Réviser et réécrire », en version jeu.',
    css: [
      '.ex-t-errorhunt .lh-eh-text { font-size:20px; font-weight:600; line-height:2.3; padding:16px; border:2px solid var(--ex-line); border-radius:20px; background:var(--ex-card); }',
      '.ex-t-errorhunt .lh[dir="rtl"] .lh-eh-text { font-size:23px; }',
      '.ex-t-errorhunt .lh-eh-w { cursor:pointer; border-radius:6px; -webkit-box-decoration-break:clone; box-decoration-break:clone; }',
      '.ex-t-errorhunt .lh[dir="ltr"] .lh-eh-w { padding:2px 3px; margin:0 -1px; }',
      '@media (hover:hover) { .ex-t-errorhunt .lh-eh-w:hover { background:rgb(4 145 165 / .10); } }',
      '.ex-t-errorhunt .lh-eh-w.is-flag { background:var(--ex-ko-bg); color:var(--ex-ko); text-decoration:line-through; text-decoration-thickness:2px; }',
      '.ex-t-errorhunt .lh-eh-w.is-flag::after { content:attr(data-fix); text-decoration:none; display:inline; margin-inline-start:6px; color:var(--ex-ok); }',
      '.ex-t-errorhunt .lh-eh-w.is-ok { background:var(--ex-ok-bg); color:var(--ex-ok); }',
      '.ex-t-errorhunt .lh-eh-w.is-ko { background:var(--ex-ko-bg); color:var(--ex-ko); box-shadow:0 2px 0 var(--ex-ko); }',
      '.ex-t-errorhunt .lh-eh-w.is-missed { box-shadow:inset 0 -3px 0 var(--ex-ko); }',
      '.ex-t-errorhunt .lh-eh-fixes { display:flex; flex-direction:column; gap:10px; }',
      '.ex-t-errorhunt .lh-eh-fix { display:flex; flex-wrap:wrap; gap:8px; align-items:center; padding:10px 12px; border:2px solid var(--ex-line); border-radius:16px; background:var(--ex-card); }',
      '.ex-t-errorhunt .lh-eh-fix .lh-eh-from { font-weight:800; color:var(--ex-ko); text-decoration:line-through; }',
      '.ex-t-errorhunt .lh-eh-fix .ex-input { flex:1 1 160px; min-height:44px; font-size:17px; }',
      '.ex-t-errorhunt .lh-eh-fix .ex-chip { min-height:40px; font-size:16px; }',
      '.ex-t-errorhunt .lh-eh-hint { font-size:14px; font-weight:600; color:var(--ex-muted); }'
    ].join('\n'),
    items: [
      { id: 'lh-eh-fr-1', subject: 'francais', level: '1ere', chapter: 'Module 2 — décrire un lieu (accords)', dir: 'ltr', lang: 'fr',
        prompt: 'Touche l’erreur d’accord puis corrige-la.',
        text: 'Les rues [[étroit|étroites]] de Montmartre attirent les touristes.',
        feedback: 'L’adjectif s’accorde en genre et en nombre avec le nom : rues (féminin pluriel) → étroites.' },
      { id: 'lh-eh-fr-2', subject: 'francais', level: '1ere', chapter: 'Écriture — réviser et réécrire', dir: 'ltr', lang: 'fr',
        prompt: 'Deux verbes sont au mauvais temps : touche-les puis corrige-les.',
        text: 'Hier, il [[marcha|marchait]] dans la rue quand il [[voyait|vit]] son ami.',
        feedback: 'Inverse les temps : l’action longue à l’imparfait, l’événement soudain au passé simple.' },
      { id: 'lh-eh-en-1', subject: 'anglais', level: '1ere', chapter: 'Grammar 10 — present perfect', dir: 'ltr', lang: 'en',
        prompt: 'Tap the mistake, then fix it.',
        text: 'He [[have|has]] just finished his homework.',
        feedback: 'Third person singular: he / she / it has + past participle. (Sentence written for the exercise.)' },
      { id: 'lh-eh-ar-1', subject: 'arabe', level: '1ere', chapter: 'اللغة : الإعراب (مراجعة)', dir: 'rtl', lang: 'ar',
        prompt: 'المس الكلمة الخاطئة ثمّ صحّحها.',
        text: 'رأيتُ [[المعلّمونَ|المعلّمينَ]] في ساحةِ المعهدِ.',
        bank: ['المعلّمينَ', 'المعلّمانِ', 'المعلّمونَ', 'المعلّمُ'],
        feedback: '« المعلّمين » مفعول به منصوب وعلامة نصبه الياء لأنّه جمع مذكّر سالم. (جملة محرَّرة للتمرين)' }
    ],
    mount: function (host, item, api) {
      var f = frame(host, item, 'errorhunt', api), root = f.root, t = tx(item), locked = false;
      var box = el('div', { class: 'lh-eh-text' });
      root.appendChild(box);
      var fixes = el('div', { class: 'lh-eh-fixes' });
      var hint = el('p', { class: 'lh-eh-hint', text: t.tapToFix });
      root.appendChild(fixes);
      root.appendChild(hint);
      var words = [];   // { el, text, err: null | [answers], flag, fix }

      parseMarked(item.text).forEach(function (p) {
        var src = p.text, answers = null;
        if (p.target) { var bits = src.split('|'); src = bits[0]; answers = (bits[1] || '').split('/'); }
        src.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w) || PUNCT_ONLY.test(w)) { box.appendChild(document.createTextNode(w)); return; }
          var lead = (w.match(LEAD) || [''])[0], rest = w.slice(lead.length);
          var trail = (rest.match(TRAIL) || [''])[0], core = rest.slice(0, rest.length - trail.length);
          if (lead) box.appendChild(document.createTextNode(lead));
          if (core) {
            var s = el('span', { class: 'lh-eh-w', role: 'button', tabindex: '0', text: core });
            var rec = { el: s, text: core, err: answers, flag: false, fix: '' };
            s.addEventListener('click', function () { flag(rec); });
            s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flag(rec); } });
            words.push(rec);
            box.appendChild(s);
          }
          if (trail) box.appendChild(document.createTextNode(trail));
        });
      });

      function update() {
        var flagged = words.filter(function (w) { return w.flag; });
        hint.hidden = flagged.length > 0;
        ready(api, flagged.length > 0 && flagged.every(function (w) { return w.fix.trim().length > 0 && normText(w.fix, item.lang) !== normText(w.text, item.lang); }));
      }
      function flag(rec) {
        if (locked) return;
        rec.flag = !rec.flag;
        rec.el.classList.toggle('is-flag', rec.flag);
        if (!rec.flag) { rec.fix = ''; rec.el.removeAttribute('data-fix'); if (rec.row) { rec.row.remove(); rec.row = null; } sfx(api, 'tap'); update(); return; }
        sfx(api, 'pick');
        var row = el('div', { class: 'lh-eh-fix' }, [el('span', { class: 'lh-eh-from', text: rec.text }), el('span', { 'aria-hidden': 'true', text: f.rtl ? '←' : '→' })]);
        if (item.bank && item.bank.length) {
          var chips = item.bank.map(function (b) {
            var c = el('button', { type: 'button', class: 'ex-chip', 'aria-pressed': 'false', text: b, onclick: function () {
              if (locked) return;
              rec.fix = b; rec.el.setAttribute('data-fix', b); sfx(api, 'pick');
              chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
              update();
            } });
            row.appendChild(c); return c;
          });
        } else {
          var inp = el('input', { class: 'ex-input', type: 'text', value: rec.text, dir: f.rtl ? 'rtl' : 'ltr', lang: item.lang, autocomplete: 'off', spellcheck: 'false', 'aria-label': t.fix + ' ' + rec.text });
          inp.addEventListener('input', function () { rec.fix = inp.value; if (inp.value.trim()) rec.el.setAttribute('data-fix', inp.value.trim()); else rec.el.removeAttribute('data-fix'); update(); });
          row.appendChild(inp);
          rec.inp = inp;
          setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) { /* noop */ } }, 0);
        }
        rec.row = row;
        fixes.appendChild(row);
        update();
      }
      update();

      return {
        check: function () {
          locked = true; root.classList.add('lh-done');
          var allOk = true;
          words.forEach(function (w) {
            w.el.removeAttribute('tabindex');
            if (w.err) {
              var fixOk = w.flag && w.err.some(function (a) { return normText(a, item.lang) === normText(w.fix, item.lang); });
              if (!fixOk) allOk = false;
              w.el.classList.remove('is-flag');
              w.el.classList.add(fixOk ? 'is-ok' : (w.flag ? 'is-ko' : 'is-missed'));
              if (fixOk || w.flag) w.el.textContent = w.err[0];
            } else if (w.flag) {
              allOk = false;
              w.el.classList.remove('is-flag');
              w.el.classList.add('is-ko');
            }
            if (w.inp) w.inp.readOnly = true;
          });
          Array.prototype.forEach.call(fixes.querySelectorAll('.ex-chip'), function (c) { c.classList.add('is-disabled'); });
          var sol = words.filter(function (w) { return w.err; }).map(function (w) { return w.text + ' → ' + w.err[0]; }).join(' · ');
          return { correct: allOk, feedback: feedbackOf(item), solution: sol };
        },
        destroy: function () { unmount(host, f.wrap); }
      };
    }
  });

  /* ========================================================================
     Items for the shell's generic types
     ======================================================================== */
  function add(type, items) { try { if (typeof W.addItems === 'function') W.addItems(type, items); } catch (e) { /* silent */ } }

  add('mcq', [
    { id: 'lh-mcq-ar-1', subject: 'arabe', level: '1ere', chapter: 'البلاغة : الاستعارة', dir: 'rtl', lang: 'ar',
      prompt: 'ما نوع الاستعارة في قول أبي ذؤيب الهذلي : « وإذا المنيّةُ أنشبتْ أظفارَها » ؟',
      options: ['استعارة مكنيّة', 'استعارة تصريحيّة', 'تشبيه بليغ', 'كناية'], answer: 0,
      feedback: '« شُبّهت المنيّة بحيوان مفترس، حُذف المشبّه به وبقي من لوازمه "الأظفار" : فهي مكنيّة. »' },
    { id: 'lh-mcq-ar-2', subject: 'arabe', level: '1ere', chapter: 'اللغة : أدوات المعاني', dir: 'rtl', lang: 'ar',
      prompt: 'اختر الأداة المناسبة : سواءٌ عليَّ أحضرتَ ___ غِبتَ.',
      options: ['أو', 'أم', 'إمّا'], answer: 1,
      feedback: '« بعد همزة التسوية ("سواء… أَ…") تأتي "أم" المعادِلة، لا "أو". »' },
    { id: 'lh-mcq-philo-1', subject: 'philo', level: 'bac', chapter: 'الدولة', dir: 'rtl', lang: 'ar',
      prompt: '« ليست الدولة غاية في ذاتها، بل وُجدت لضمان حرّية المواطنين. » ما الأطروحة ؟',
      options: ['الدولة وسيلة لحماية الحرّية', 'الدولة تلغي الحرّية', 'الحرّية تلغي الدولة'], answer: 0,
      feedback: '« بل » تنفي أن تكون الدولة غاية وتثبت أنّها وسيلة : الأطروحة تأتي بعد أداة الإضراب.' }
  ]);

  add('bucket', [
    { id: 'lh-bk-ar-1', subject: 'arabe', level: '1ere', chapter: 'المحور 1 : شعر الغزل', dir: 'rtl', lang: 'ar',
      prompt: 'صنّف كلّ سمة في نوع الغزل الذي تميّزه.',
      buckets: ['غزل عذري', 'غزل حضري'],
      cards: [{ text: 'العفّة والوفاء لحبيبة واحدة', bucket: 0 }, { text: 'الحوار القصصيّ مع النساء', bucket: 1 },
              { text: 'لوعة الفراق والشكوى الدائمة', bucket: 0 }, { text: 'الشاعر محبوبٌ تتهافت عليه النساء', bucket: 1 }],
      feedback: '« الغزل العذري (جميل، قيس) يقوم على العفّة ووحدة المحبوبة والألم ؛ أمّا غزل عمر بن أبي ربيعة فقصصيّ حواريّ يجعل الشاعر محور الإعجاب. »' },
    { id: 'lh-bk-hist-1', subject: 'histoire', level: '1ere', chapter: 'المحور 1 : قرطاج قطب حضاري في المتوسّط', dir: 'rtl', lang: 'ar',
      prompt: 'صنّف : قرطاج البونية أم قرطاج الرومانية ؟',
      buckets: ['قرطاج البونية', 'قرطاج الرومانية'],
      cards: [{ text: 'عبادة بعل حمون وتانيت', bucket: 0 }, { text: 'نظام الشُّفطين (الحاكمين المنتخبين)', bucket: 0 }, { text: 'موسوعة ماغون في الفلاحة', bucket: 0 },
              { text: 'أبوليوس صاحب « الحمار الذهبي »', bucket: 1 }, { text: 'القدّيس أغسطينوس', bucket: 1 }, { text: 'فسيفساء الفيلات الرومانية', bucket: 1 }],
      feedback: '« الحضارة البونية سبقت سنة 146 ق.م ؛ بعدها ازدهرت قرطاج الرومانية وأسهمت في الحضارة الرومانية فكريا (أبوليوس، أغسطينوس) وعمرانيا. »' },
    { id: 'lh-bk-isl-1', subject: 'islamique', level: '2eme', chapter: 'الأمل والتوكّل', dir: 'rtl', lang: 'ar',
      prompt: 'صنّف كلّ سلوك : توكّل أم تواكل ؟',
      buckets: ['توكّل', 'تواكل'],
      cards: [{ text: 'يراجع دروسه ثمّ يدعو بالتوفيق', bucket: 0 }, { text: 'لا يراجع ويقول « ما كُتب سيكون »', bucket: 1 },
              { text: 'يزرع ثمّ ينتظر المطر', bucket: 0 }, { text: 'يترك الدواء ويقول « الله الشافي »', bucket: 1 }],
      feedback: '« التوكّل = الأخذ بالأسباب مع الثقة بالله. ترك الأسباب تواكل. »' },
    { id: 'lh-bk-civ-1', subject: 'civique', level: '3eme', chapter: 'المحور 2 : المواطن صاحب حقوق على المستوى الدولي', dir: 'rtl', lang: 'ar',
      prompt: 'صنّف الحقوق حسب أجيالها.',
      buckets: ['حقوق مدنية وسياسية', 'حقوق اقتصادية واجتماعية وثقافية', 'حقوق التضامن'],
      cards: [{ text: 'حرية التعبير', bucket: 0 }, { text: 'الحقّ في الانتخاب', bucket: 0 }, { text: 'الحقّ في التعليم', bucket: 1 },
              { text: 'الحقّ في الصحّة', bucket: 1 }, { text: 'الحقّ في بيئة سليمة', bucket: 2 }, { text: 'الحقّ في التنمية', bucket: 2 }],
      feedback: '« الحقوق مترابطة : لا معنى لحرية التعبير لمن حُرم من التعليم. »' }
  ]);

  add('match-pairs', [
    { id: 'lh-mp2-ar-1', subject: 'arabe', level: '1ere', chapter: 'المحور 1 : شعر الغزل', dir: 'rtl', lang: 'ar',
      prompt: 'صِلْ كلّ شاعر باسم حبيبته في النصوص المدروسة.',
      pairs: [['جميل بن معمر', 'بثينة'], ['قيس بن الملوّح', 'ليلى'], ['عمر بن أبي ربيعة', 'هند']],
      feedback: '« اقترن اسم الشاعر العذري بحبيبة واحدة حتى صار يُنسب إليها : جميل بثينة، مجنون ليلى. »' },
    { id: 'lh-mp2-hist-1', subject: 'histoire', level: '3eme', chapter: 'د9 : فكر التنوير', dir: 'rtl', lang: 'ar',
      prompt: 'صِلْ كلّ فيلسوف بفكرته.',
      pairs: [['مونتسكيو', 'الفصل بين السلط'], ['روسو', 'العقد الاجتماعي وسيادة الشعب'], ['فولتير', 'التسامح ونقد التعصّب'], ['ديدرو', 'الإشراف على الموسوعة']],
      feedback: '« هذه الأفكار ستصبح "المبادئ الجديدة" التي انتصرت مع الثورة الفرنسية. »' }
  ]);

  add('order-steps', [
    { id: 'lh-os-ar-1', subject: 'arabe', level: '1ere', chapter: 'المحور 2 : الحكاية المثليّة (كليلة ودمنة)', dir: 'rtl', lang: 'ar',
      prompt: 'رتّب أحداث حكاية « دمنة يحرّش الأسد على الثور ».',
      steps: ['دمنة يحسد الثور على مكانته عند الأسد', 'دمنة يوهم الأسد بأنّ الثور يتآمر عليه', 'الأسد يقتل الثور', 'الفحص عن أمر دمنة ومحاكمته'],
      feedback: '« الحكاية مضمّنة في حوار إطاري بين الملك دبشليم والفيلسوف بيدبا ؛ وتسلسلها يخدم العبرة : عاقبة الوشاية. »' },
    { id: 'lh-os-hist-1', subject: 'histoire', level: '1ere', chapter: 'المحور 3 : من الإصلاح إلى التحديث', dir: 'rtl', lang: 'ar',
      prompt: 'رتّب حلقات السلسلة : من الأزمة المالية إلى الحماية.',
      steps: ['تفاقم ديون الإيالة', 'إحداث الكومسيون المالي الدولي (1869)', 'تدخّل أوروبي متزايد', 'انتصاب الحماية الفرنسية (معاهدة باردو 1881)'],
      feedback: '« الأزمة المالية فتحت الباب أمام الوصاية الأجنبية : هذا ما حاول المصلحون (خير الدين) تفاديه. »' }
  ]);

  add('cloze', [
    { id: 'lh-cz-ar-1', subject: 'arabe', level: '1ere', chapter: 'المحور 3 : الشعر الوطني (الشابي)', dir: 'rtl', lang: 'ar',
      prompt: 'أكمل بيت الشابي بالكلمة المناسبة.',
      text: 'إذا الشعبُ يومًا أرادَ [[الحياة]] ... فلا بدَّ أن يستجيبَ [[القدر]]',
      mode: 'bank', bank: ['الحرية', 'الزمن'],   // shell adds the answers to the bank itself
      feedback: '« الشرط بـ"إذا" يجعل إرادة الشعب سببًا لاستجابة القدر : معنى الدفاع عن الوطن والتحرّر. »' }
  ]);

  add('numeric', [
    { id: 'lh-num-geo-1', subject: 'geographie', level: 'bac', chapter: 'دراسة إحصائيات — الاتحاد الأوروبي (معطيات تعليمية مبسّطة)', dir: 'rtl', lang: 'ar',
      prompt: 'صادرات العالم = 25 000 مليار دولار ؛ صادرات الاتحاد الأوروبي = 7 500 مليار دولار. احسب نصيب الاتحاد من الصادرات العالمية.',
      answer: 30, tolerance: 0.5, unit: '%',
      feedback: '7 500 ÷ 25 000 × 100 = 30٪ : قوّة تجارية عالمية كبرى. « في دراسة الإحصائيات : احسب ← قارن ← استنتج ← فسّر. »' }
  ]);
})();
