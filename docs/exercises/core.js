/* ==========================================================================
   Atelier d'exercices — core.js  (plain script, no modules, works on file://)

   THE CONTRACT — shared by kit/generic.js, kit/maths-sciences.js,
   kit/langues-humanites.js, kit/tech-eco-sport.js
   --------------------------------------------------------------------------
   WaelEx.register(def)
     def = {
       type:       'slider-sim',              // unique id, kebab-case
       name:       'Simulation à curseurs',   // French display name
       family:     'generic' | 'maths-sciences' | 'langues-humanites' | 'tech-eco-sport',
       inspiredBy: 'Brilliant — …',           // short credit line
       blurb:      'Une phrase sur le geste.',
       css?:       '.ex-t-slider-sim .foo{…}', // injected once; scope under .ex-t-<type>
       icon?:      '<svg viewBox="0 0 24 24">…</svg>', // optional gallery icon (stroke = currentColor)
       items:      [ item, … ],
       mount(host, item, api) → { check() → { correct, feedback, solution? }, destroy?() }
     }
   WaelEx.addItems(type, items)   // queued until `type` is registered (any load order)

   item = { id, subject, level, chapter, dir: 'ltr'|'rtl', lang: 'fr'|'ar'|'en', prompt, …type data }
     subject ∈ maths physique svt arabe francais anglais philo histoire geographie islamique
               civique informatique technologie algo sti economie gestion sport biologie
     level   ∈ '1ere' '2eme' '3eme' 'bac'
     prompt  is rendered BY THE PLAYER above the host (inline HTML allowed: <b> <i> <sub> <sup> <br>).
             mount() must not render it again.
   api = {
     ready(bool)   // enables / disables « Vérifier »
     sfx(name)     // 'tap' | 'pick' | 'drop' | 'ok' | 'ko' | 'win'
     rtl           // boolean, item.dir === 'rtl'
     // extras (optional to use): lang, item, util (= WaelEx.util)
   }
   The player calls check() once, when « Vérifier » is pressed; check() may paint the
   answer state into the DOM (.is-ok / .is-ko …). Right after, the host gets the class
   .ex-locked (pointer-events: none). The player plays 'ok' / 'ko' itself after check().
   The host element has class "ex-host ex-t-<type>" and the item's dir / lang.

   WaelEx.dnd(container, opts) → { destroy(), cancel() }
     Pointer-Events drag & drop (mouse, touch, pen — no HTML5 DnD) with a
     tap-to-pick / tap-to-place fallback and keyboard (Enter / Space on a
     focused item, then on a zone; Escape cancels).
     opts = {
       items:  '[data-drag]'   // selector of draggables inside container
       zones:  '[data-drop]'   // selector of drop zones inside container
       move:   true            // append the item into the zone on drop (false: you move it)
       accept(item, zone)      // optional: return false to refuse a drop
       onDrop(item, zone, info)// after the drop (and after the move when move:true)
                               // info = { x, y, from (previous parent), via: 'drag'|'tap'|'key' }
       onPick(item | null)     // optional: an item was picked / released by tap
     }
     A zone with the attribute data-single holds one item: dropping onto it sends the
     item already there back to where the new one came from.
     An item may also be a zone (sortable lists): tapping item B while A is picked
     drops A onto B. Elements marked [data-nodrag] never start a drag.
     Classes: item .is-picked (tap-selected) / .is-dragging (source while dragging),
     zone .is-armed (an item is in hand) / .is-over (hovered), the ghost .ex-ghost.

   WaelEx.util = { h, svg, shuffle, norm, parseNum, fmt, approx, uid, clamp }
   WaelEx.sfx(name) · WaelEx.types() · WaelEx.subjects · WaelEx.levels
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ util */
  function h(tag, props) {
    var el = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    if (props) {
      for (var k in props) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
        var v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class' || k === 'className') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') { for (var s in v) el.style.setProperty(s, v[s]); }
        else if (k === 'dataset') { for (var d in v) el.dataset[d] = v[d]; }
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      }
    }
    appendKids(el, kids);
    return el;
  }
  function appendKids(el, kids) {
    kids.forEach(function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return appendKids(el, c);
      el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
    });
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null) continue;
      if (k === 'text') el.textContent = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* norm: lower-case, no accents, unified apostrophes / dashes / minus, collapsed spaces */
  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[ً-ْـ]/g, '')           // Arabic harakat + tatweel
      .replace(/[أإآ]/g, 'ا').replace(/ة(\s|$)/g, 'ه$1').replace(/ى(\s|$)/g, 'ي$1')
      .replace(/[’‘`´]/g, "'").replace(/[‐-―−]/g, '-')
      .replace(/ | /g, ' ')
      .toLowerCase().replace(/\s+/g, ' ').trim()
      .replace(/\s*([.,;:!?])$/, '');
  }
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  /* parseNum: "0,23" "1 102,50" "−3" "2·10^4" "2×10⁴" "2e-3" "8/3" "3,5 %" → Number | NaN */
  function parseNum(str) {
    if (typeof str === 'number') return str;
    var s = String(str == null ? '' : str).trim();
    if (!s) return NaN;
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, function (m) { return '^' + m.split('').map(function (c) { return SUP[c]; }).join(''); });
    s = s.replace(/[\s  ]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.').replace(/%$/, '');
    s = s.replace(/(?:[x×*·])10\^\(?([+-]?\d+)\)?$/i, 'e$1');
    if (/^10\^\(?([+-]?\d+)\)?$/.test(s)) s = '1e' + s.replace(/^10\^\(?|\)$/g, '');
    var m = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  /* fmt: French number display, decimal comma, U+2212 minus */
  function fmt(n, digits) {
    if (!isFinite(n)) return String(n);
    var d = digits == null ? 2 : digits;
    var v = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
    var s = String(v).replace('.', ',');
    return v < 0 ? '−' + s.slice(1) : s;
  }
  function approx(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 1e-9 : tol) + 1e-12; }
  var uidN = 0;
  function uid(p) { uidN += 1; return (p || 'ex') + '-' + uidN; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* --------------------------------------------------------------- sounds */
  var Sound = (function () {
    var ctx = null;
    var muted = false;
    try { muted = window.localStorage.getItem('wael-ex-muted') === '1'; } catch (e) { /* storage blocked */ }
    function ac() {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { ctx = new C(); } catch (e) { return null; }
      }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } }
      return ctx;
    }
    function tone(c, f, t, dur, type, vol, to) {
      var o = c.createOscillator(), g = c.createGain();
      var t0 = c.currentTime + t;
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(f, t0);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.14, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    }
    var cues = {
      tap: [[660, 0, 0.05, 'triangle', 0.09]],
      pick: [[740, 0, 0.06, 'triangle', 0.11], [1040, 0.035, 0.07, 'triangle', 0.07]],
      drop: [[330, 0, 0.09, 'sine', 0.2, 210], [660, 0.02, 0.04, 'triangle', 0.04]],
      ok: [[659, 0, 0.11, 'triangle', 0.15], [988, 0.09, 0.2, 'triangle', 0.15]],
      ko: [[247, 0, 0.13, 'square', 0.05, 220], [196, 0.12, 0.22, 'square', 0.05, 160]],
      win: [[523, 0, 0.12, 'triangle', 0.14], [659, 0.1, 0.12, 'triangle', 0.14], [784, 0.2, 0.12, 'triangle', 0.14], [1047, 0.31, 0.36, 'triangle', 0.15], [1319, 0.33, 0.3, 'sine', 0.05]]
    };
    return {
      play: function (name) {
        if (muted || !cues[name]) return;
        var c = ac(); if (!c) return;
        try { cues[name].forEach(function (n) { tone(c, n[0], n[1], n[2], n[3], n[4], n[5]); }); } catch (e) { /* ignore */ }
      },
      isMuted: function () { return muted; },
      setMuted: function (m) {
        muted = !!m;
        try { window.localStorage.setItem('wael-ex-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      }
    };
  })();

  /* ---------------------------------------------------------- drag & drop */
  function dnd(container, opts) {
    opts = opts || {};
    var itemSel = opts.items || '[data-drag]';
    var zoneSel = opts.zones || '[data-drop]';
    var move = opts.move !== false;
    var picked = null, press = null, drag = null;
    var THRESH = 6;

    function inC(el) { return el && container.contains(el) ? el : null; }
    function itemOf(t) { return t && t.closest ? inC(t.closest(itemSel)) : null; }
    function zoneOf(t, except) {
      var z = t && t.closest ? inC(t.closest(zoneSel)) : null;
      if (z && z === except) { z = z.parentElement ? zoneOf(z.parentElement, null) : null; }
      return z;
    }
    function zones() { return Array.prototype.slice.call(container.querySelectorAll(zoneSel)); }
    function disabled(el) { return el.classList.contains('is-disabled') || el.getAttribute('aria-disabled') === 'true' || container.classList.contains('ex-locked') || !!container.closest('.ex-locked'); }
    function arm(on, src) { zones().forEach(function (z) { z.classList.toggle('is-armed', !!on && z !== src); }); }
    function setPicked(el) {
      if (picked) { picked.classList.remove('is-picked'); picked.setAttribute('aria-pressed', 'false'); }
      picked = el;
      if (picked) { picked.classList.add('is-picked'); picked.setAttribute('aria-pressed', 'true'); Sound.play('pick'); }
      arm(!!picked, picked);
      if (opts.onPick) opts.onPick(picked);
    }
    function drop(item, zone, info) {
      if (!item || !zone || zone === item) return false;
      if (opts.accept && opts.accept(item, zone) === false) { Sound.play('ko'); return false; }
      var from = item.parentNode;
      info.from = from;
      if (move) {
        if (zone.hasAttribute('data-single')) {
          var prev = Array.prototype.slice.call(zone.querySelectorAll(itemSel)).filter(function (x) { return x !== item; })[0];
          if (prev && from) from.appendChild(prev);
        }
        if (item.parentNode !== zone) zone.appendChild(item);
      }
      Sound.play('drop');
      if (opts.onDrop) opts.onDrop(item, zone, info);
      return true;
    }
    function tap(target, via) {
      var it = itemOf(target);
      if (it && disabled(it)) return;
      if (picked && it && it !== picked && it.matches(zoneSel)) {
        var p = picked; setPicked(null); drop(p, it, { via: via }); return;
      }
      if (it) { setPicked(it === picked ? null : it); return; }
      var z = zoneOf(target);
      if (z && picked) { var q = picked; picked.classList.remove('is-picked'); picked.setAttribute('aria-pressed', 'false'); picked = null; arm(false); drop(q, z, { via: via }); }
    }

    function onDown(e) {
      if (e.button != null && e.button !== 0) return;
      if (e.target.closest && e.target.closest('[data-nodrag]')) return;
      var it = itemOf(e.target);
      var z = !it && zoneOf(e.target);
      if (!it && !z) return;
      if (it && disabled(it)) return;
      press = { x: e.clientX, y: e.clientY, item: it, target: e.target, id: e.pointerId };
      if (it && e.pointerType === 'mouse') e.preventDefault();
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    }
    function startDrag(e) {
      var it = press.item;
      var r = it.getBoundingClientRect();
      var g = it.cloneNode(true);
      g.classList.add('ex-ghost'); g.classList.remove('is-picked');
      g.removeAttribute('id'); g.setAttribute('aria-hidden', 'true');
      g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
      var host = container.closest('[dir]');
      if (host) g.setAttribute('dir', host.getAttribute('dir'));
      document.body.appendChild(g);
      drag = { item: it, ghost: g, ox: press.x - r.left, oy: press.y - r.top, over: null };
      if (picked) setPicked(null);
      it.classList.add('is-dragging');
      arm(true, it);
      Sound.play('pick');
      moveGhost(e);
    }
    function moveGhost(e) {
      drag.ghost.style.transform = 'translate(' + (e.clientX - drag.ox) + 'px,' + (e.clientY - drag.oy) + 'px)';
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var z = zoneOf(el, drag.item);
      if (z !== drag.over) {
        if (drag.over) drag.over.classList.remove('is-over');
        drag.over = z;
        if (z) z.classList.add('is-over');
      }
    }
    function onMove(e) {
      if (!press || e.pointerId !== press.id) return;
      if (!drag && press.item && Math.hypot(e.clientX - press.x, e.clientY - press.y) > THRESH) startDrag(e);
      if (drag) { e.preventDefault(); moveGhost(e); }
    }
    function cleanup() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (drag) {
        if (drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
        drag.item.classList.remove('is-dragging');
        if (drag.over) drag.over.classList.remove('is-over');
        arm(false);
      }
      drag = null; press = null;
    }
    function onUp(e) {
      if (!press || e.pointerId !== press.id) return;
      if (drag) {
        var it = drag.item, z = drag.over;
        var pt = { x: e.clientX, y: e.clientY, via: 'drag' };
        cleanup();
        if (z) drop(it, z, pt);
      } else {
        var t = press.target;
        cleanup();
        tap(t, 'tap');
      }
    }
    function onCancel() { cleanup(); }
    function onKey(e) {
      if (e.key === 'Escape' && picked) { setPicked(null); return; }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target;
      if (t.closest && t.closest('[data-nodrag]')) return;
      if (!itemOf(t) && !zoneOf(t)) return;
      e.preventDefault();
      tap(t, 'key');
    }
    container.addEventListener('pointerdown', onDown);
    container.addEventListener('keydown', onKey);
    return {
      cancel: function () { setPicked(null); cleanup(); },
      destroy: function () {
        cleanup();
        container.removeEventListener('pointerdown', onDown);
        container.removeEventListener('keydown', onKey);
      }
    };
  }

  /* -------------------------------------------------------------- registry */
  var FAMILIES = [
    { id: 'generic', label: 'Socle commun', sub: 'Les gestes que toutes les matières réutilisent' },
    { id: 'maths-sciences', label: 'Maths & sciences', sub: 'Manipuler, simuler, lire un graphe' },
    { id: 'langues-humanites', label: 'Langues & humanités', sub: 'Lire, écrire, situer, argumenter' },
    { id: 'tech-eco-sport', label: 'Tech, éco & sport', sub: 'Coder, modéliser, gérer, s’entraîner' }
  ];
  var SUBJECTS = {
    maths: { label: 'Maths', c: '#0491a5' },
    physique: { label: 'Physique-chimie', c: '#7b4ddb' },
    svt: { label: 'SVT', c: '#1a9e6e' },
    biologie: { label: 'Sc. biologiques', c: '#0e6b4e' },
    arabe: { label: 'Arabe', c: '#08434b' },
    francais: { label: 'Français', c: '#172e5b' },
    anglais: { label: 'Anglais', c: '#173f6d' },
    philo: { label: 'Philosophie', c: '#c98a00' },
    histoire: { label: 'Histoire', c: '#f28b14' },
    geographie: { label: 'Géographie', c: '#128a5f' },
    islamique: { label: 'Pensée islamique', c: '#0a5a58' },
    civique: { label: 'Éducation civique', c: '#c8191c' },
    informatique: { label: 'Informatique', c: '#5074bd' },
    technologie: { label: 'Technologie', c: '#036b7a' },
    algo: { label: 'Algorithmique', c: '#5a35ae' },
    sti: { label: 'STI', c: '#123258' },
    economie: { label: 'Économie', c: '#a87400' },
    gestion: { label: 'Gestion', c: '#8a6000' },
    sport: { label: 'Sport', c: '#ff3b3e' }
  };
  var SUBJECT_ORDER = Object.keys(SUBJECTS);
  var LEVELS = [
    { id: '1ere', label: '1ère' }, { id: '2eme', label: '2ème' }, { id: '3eme', label: '3ème' }, { id: 'bac', label: 'Bac' }
  ];
  function levelLabel(l) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === l) return LEVELS[i].label; return l || ''; }
  function subj(s) { return SUBJECTS[s] || { label: s || '—', c: '#586989' }; }

  var types = {};
  var order = [];
  var pending = {};
  var injected = {};

  function normItem(type, it, i) {
    var item = it || {};
    if (!item.id) item.id = type + '-' + (i + 1) + '-' + Math.random().toString(36).slice(2, 6);
    if (!item.lang) item.lang = item.dir === 'rtl' ? 'ar' : 'fr';
    if (!item.dir) item.dir = item.lang === 'ar' ? 'rtl' : 'ltr';
    if (!item.prompt) item.prompt = '';
    return item;
  }
  function injectCss(type, css) {
    if (!css || injected[type]) return;
    injected[type] = true;
    var st = document.createElement('style');
    st.setAttribute('data-ex-type', type);
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  function register(def) {
    try {
      if (!def || typeof def.type !== 'string' || typeof def.mount !== 'function') {
        console.warn('[WaelEx] register(): a def needs { type, mount }', def);
        return;
      }
      var t = def.type;
      var items = (Array.isArray(def.items) ? def.items : []).map(function (it, i) { return normItem(t, it, i); });
      if (types[t]) {
        console.warn('[WaelEx] type « ' + t + ' » registered twice; items merged into the first.');
        types[t].items = types[t].items.concat(items);
      } else {
        def.items = items;
        if (!def.family || !FAMILIES.some(function (f) { return f.id === def.family; })) def.family = 'generic';
        types[t] = def;
        order.push(t);
        injectCss(t, def.css);
      }
      if (pending[t]) { addItems(t, pending[t]); delete pending[t]; }
      scheduleRender();
    } catch (e) {
      console.error('[WaelEx] register failed', e);
    }
  }
  function addItems(type, items) {
    if (!Array.isArray(items)) items = items ? [items] : [];
    if (!types[type]) { pending[type] = (pending[type] || []).concat(items); return; }
    var base = types[type].items.length;
    items.forEach(function (it, i) { types[type].items.push(normItem(type, it, base + i)); });
    scheduleRender();
  }

  /* ----------------------------------------------------------------- icons */
  var I = function (body) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'; };
  var ICONS = {
    'mcq': I('<rect x="3" y="4" width="18" height="5" rx="2"/><rect x="3" y="15" width="18" height="5" rx="2"/><path d="m6.5 6.5 1 1 2-2"/>'),
    'bucket': I('<path d="M3 13h7l-1 7H4z"/><path d="M14 13h7l-1 7h-5z"/><rect x="9" y="3" width="6" height="5" rx="1.5"/><path d="M12 8v3"/>'),
    'match-pairs': I('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6.5 17 17.5M7 17.5 17 6.5"/>'),
    'order-steps': I('<rect x="6" y="3" width="15" height="5" rx="1.5"/><rect x="6" y="10" width="15" height="5" rx="1.5"/><rect x="6" y="17" width="15" height="4" rx="1.5"/><path d="M3 5v14"/><path d="m1.5 17 1.5 2 1.5-2"/>'),
    'cloze': I('<path d="M3 7h5M12 7h9M3 13h9"/><rect x="14" y="11" width="7" height="4" rx="1"/><path d="M3 19h4"/><rect x="9" y="17" width="6" height="4" rx="1"/>'),
    'numeric': I('<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'),
    'param-graph': I('<path d="M3 3v18h18"/><path d="M6 18c2-9 4-12 6-12s4 3 6 12"/><circle cx="12" cy="6" r="1.6"/>'),
    'slider-sim': I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    'graph-read': I('<path d="M3 3v18h18"/><path d="M5 17c3 0 4-9 7-9s3 5 7 5"/><circle cx="12" cy="8" r="2.2"/><path d="M12 10.5V21" stroke-dasharray="2 2"/>'),
    'number-line': I('<path d="M2 14h20"/><path d="M5 11v6M12 11v6M19 11v6"/><path d="M12 4l-2.5 3.5h5z"/>'),
    'predict-reveal': I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    'balance-eq': I('<path d="M12 3v18M5 21h14"/><path d="M4 8h16"/><path d="m4 8-2.5 6h5zM20 8l-2.5 6h5z"/>'),
    'punnett-grid': I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18M15 9v12M9 15h12"/>'),
    'label-diagram': I('<circle cx="9" cy="13" r="6"/><circle cx="9" cy="13" r="2"/><path d="M13 9l4-4h4"/><path d="M14.5 15.5 18 18h3"/>'),
    'vector-draw': I('<path d="M4 20 18 6"/><path d="M11 6h7v7"/><circle cx="4" cy="20" r="1.5"/>'),
    'sign-table': I('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M8 5v14"/><path d="m12 16 2-3 2 1.5 3-3"/>'),
    '_': I('<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>')
  };
  var GLYPH = {
    close: I('<path d="M18 6 6 18M6 6l12 12"/>'),
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-10-9.4C.3 8.3 2.2 4 6.3 4c2.2 0 3.6 1.2 4.4 2.5h2.6C14.1 5.2 15.5 4 17.7 4c4.1 0 6 4.3 4.3 7.6C19.5 16.4 12 21 12 21z"/><path fill="#fff" opacity=".45" d="M6.6 6.6c-1.6 0-2.6 1.3-2.6 2.6 0 .5.4.8.8.8s.8-.4.8-.8c0-.5.4-1 1-1 .4 0 .8-.4.8-.8s-.4-.8-.8-.8z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.2 2 4 13.6h6.4L9.6 22 20 9.8h-6.6z"/></svg>',
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>'),
    cross: I('<path d="M17 7 7 17M7 7l10 10" stroke-width="3"/>'),
    sound: I('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
    mute: I('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
    search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')
  };

  /* ---------------------------------------------------------------- gallery */
  var state = { subject: 'all', level: 'all' };
  var renderTimer = null;
  var app = null;
  function scheduleRender() {
    if (!app) return;
    if (renderTimer) return;
    renderTimer = setTimeout(function () { renderTimer = null; renderGallery(); }, 0);
  }
  function itemMatches(it) {
    return (state.subject === 'all' || it.subject === state.subject) && (state.level === 'all' || it.level === state.level);
  }
  function filtered(def) { return def.items.filter(itemMatches); }
  function totals() {
    var n = 0; order.forEach(function (t) { n += types[t].items.length; });
    return { types: order.length, items: n };
  }

  function renderGallery() {
    if (!app) return;
    var tot = totals();
    var counters = app.querySelector('[data-ex-counters]');
    if (counters) {
      counters.innerHTML = '';
      counters.appendChild(h('div', { class: 'ex-counter' }, h('b', { text: String(tot.types) }), h('span', { text: 'types' })));
      counters.appendChild(h('div', { class: 'ex-counter is-gold' }, h('b', { text: String(tot.items) }), h('span', { text: 'items jouables' })));
    }
    renderFilters();
    var list = app.querySelector('[data-ex-list]');
    list.innerHTML = '';
    var shown = 0, cardI = 0;
    FAMILIES.forEach(function (fam) {
      var defs = order.map(function (t) { return types[t]; }).filter(function (d) { return d.family === fam.id; });
      var visible = defs.filter(function (d) { return filtered(d).length > 0; });
      if (!visible.length) return;
      var nItems = 0; visible.forEach(function (d) { nItems += filtered(d).length; });
      var sec = h('section', { class: 'ex-family', 'aria-labelledby': 'fam-' + fam.id },
        h('div', { class: 'ex-family-head' },
          h('h2', { id: 'fam-' + fam.id, text: fam.label }),
          h('span', { text: visible.length + (visible.length > 1 ? ' types · ' : ' type · ') + nItems + ' items' })),
        h('p', { class: 'ex-hint', style: { 'margin': '-6px 0 12px' }, text: fam.sub }));
      var grid = h('div', { class: 'ex-cards' });
      visible.forEach(function (d) { grid.appendChild(typeCard(d, cardI++)); shown++; });
      sec.appendChild(grid);
      list.appendChild(sec);
    });
    if (!shown) {
      list.appendChild(h('div', { class: 'ex-empty' },
        h('div', { class: 'ex-typeicon', style: { margin: '0 auto' }, html: GLYPH.search }),
        h('h3', { text: 'Rien pour ce filtre… pour l’instant' }),
        h('p', { text: 'Aucun exercice ne croise cette matière et ce niveau. Élargis le filtre pour retrouver les autres.' }),
        h('button', { class: 'ex-btn ex-btn--sm', type: 'button', onclick: function () { state.subject = 'all'; state.level = 'all'; renderGallery(); Sound.play('tap'); } }, 'Tout afficher')));
    }
    var warn = app.querySelector('[data-ex-kitwarn]');
    if (warn) {
      var missing = FAMILIES.filter(function (f) { return f.id !== 'generic' && !order.some(function (t) { return types[t].family === f.id; }); });
      warn.hidden = !missing.length;
      warn.textContent = missing.length ? 'Kits pas encore chargés : ' + missing.map(function (f) { return f.label; }).join(', ') + '. L’atelier fonctionne sans eux.' : '';
    }
  }
  function renderFilters() {
    var box = app.querySelector('[data-ex-filters]');
    if (!box) return;
    var present = {};
    order.forEach(function (t) { types[t].items.forEach(function (it) { if (state.level === 'all' || it.level === state.level) present[it.subject] = (present[it.subject] || 0) + 1; }); });
    var subjRow = h('div', { class: 'ex-filter-row', role: 'toolbar', 'aria-label': 'Filtrer par matière' }, h('span', { class: 'ex-label', text: 'Matière' }));
    subjRow.appendChild(filterChip('Toutes', state.subject === 'all', function () { state.subject = 'all'; }));
    var keys = SUBJECT_ORDER.filter(function (s) { return present[s]; });
    Object.keys(present).forEach(function (s) { if (keys.indexOf(s) < 0) keys.push(s); });
    if (state.subject !== 'all' && keys.indexOf(state.subject) < 0) keys.push(state.subject);
    keys.forEach(function (s) {
      var c = filterChip(subj(s).label, state.subject === s, function () { state.subject = s; }, subj(s).c);
      subjRow.appendChild(c);
    });
    var lvlRow = h('div', { class: 'ex-filter-row', role: 'toolbar', 'aria-label': 'Filtrer par niveau' }, h('span', { class: 'ex-label', text: 'Niveau' }));
    lvlRow.appendChild(filterChip('Tous', state.level === 'all', function () { state.level = 'all'; }));
    LEVELS.forEach(function (l) { lvlRow.appendChild(filterChip(l.label, state.level === l.id, function () { state.level = l.id; })); });
    var sx = box.querySelector('.ex-filter-row') ? box.querySelector('.ex-filter-row').scrollLeft : 0;
    box.innerHTML = '';
    box.appendChild(subjRow); box.appendChild(lvlRow);
    subjRow.scrollLeft = sx;
  }
  function filterChip(label, on, set, color) {
    var b = h('button', { class: 'ex-chip', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      color ? h('span', { class: 'ex-dot', style: { '--c': color } }) : null, label);
    b.addEventListener('click', function () { set(); Sound.play('tap'); renderGallery(); });
    return b;
  }
  function typeCard(d, i) {
    var items = filtered(d);
    var subs = [];
    items.forEach(function (it) { if (subs.indexOf(it.subject) < 0) subs.push(it.subject); });
    subs.sort(function (a, b) { return SUBJECT_ORDER.indexOf(a) - SUBJECT_ORDER.indexOf(b); });
    var card = h('button', { class: 'ex-typecard', type: 'button', 'data-family': d.family, 'data-type': d.type, style: { '--i': String(Math.min(i, 12)) }, 'aria-label': 'Jouer : ' + (d.name || d.type) + ', ' + items.length + ' items' },
      h('div', { class: 'ex-typecard-top' },
        h('div', { class: 'ex-typeicon', html: d.icon || ICONS[d.type] || ICONS._ }),
        h('div', { style: { 'min-width': '0' } },
          h('h3', { class: 'ex-typename', text: d.name || d.type }),
          h('div', { class: 'ex-typecode', text: d.type }),
          d.inspiredBy ? h('p', { class: 'ex-inspired', text: 'Inspiré de ' + d.inspiredBy.replace(/^Inspiré de\s*/i, '') }) : null)),
      d.blurb ? h('p', { class: 'ex-blurb', text: d.blurb }) : null,
      h('div', { class: 'ex-typecard-subjects' }, subs.map(function (s) { return h('span', { class: 'ex-subj', style: { '--c': subj(s).c }, text: subj(s).label }); })),
      h('div', { class: 'ex-typecard-foot' },
        h('span', { class: 'ex-count', html: '<b>' + items.length + '</b> ' + (items.length > 1 ? 'items' : 'item') }),
        h('span', { class: 'ex-btn ex-btn--brand ex-btn--sm ex-play', text: 'Jouer' })));
    card.addEventListener('click', function () { Sound.play('tap'); openPlayer(d.type, card); });
    return card;
  }

  /* ----------------------------------------------------------------- player */
  var player = null;
  var HEARTS = 3, XP_PER = 10;

  function openPlayer(type, returnFocus) {
    var def = types[type];
    if (!def) return;
    var items = filtered(def);
    if (!items.length) items = def.items.slice();
    if (!items.length) return;
    if (player) player.close(true);
    player = Player(def, items, returnFocus);
    try { history.replaceState(null, '', '#' + type); } catch (e) { /* file:// may refuse */ }
  }

  function Player(def, items, returnFocus) {
    var idx = 0, hearts = HEARTS, xp = 0, nOk = 0, answered = 0;
    var inst = null, ready = false, checked = false, result = null, broken = false;

    var barFill = h('div', { class: 'ex-bar-fill' });
    var bar = h('div', { class: 'ex-bar', role: 'progressbar', 'aria-label': 'Progression', 'aria-valuemin': '0', 'aria-valuemax': String(items.length), 'aria-valuenow': '0' }, barFill);
    var heartsEl = h('span', { class: 'ex-stat ex-stat--hearts', title: 'Cœurs', 'aria-label': 'Cœurs' }, h('span', { html: GLYPH.heart }), h('span', { class: 'ex-n', text: String(hearts) }));
    var xpEl = h('span', { class: 'ex-stat ex-stat--xp', title: 'XP', 'aria-label': 'XP' }, h('span', { html: GLYPH.bolt }), h('span', { class: 'ex-n', text: '0' }));
    var closeBtn = h('button', { class: 'ex-p-close', type: 'button', 'aria-label': 'Fermer l’exercice', html: GLYPH.close });
    var top = h('header', { class: 'ex-p-top' }, closeBtn, bar, heartsEl, xpEl);
    var body = h('main', { class: 'ex-p-body' });
    var footIn = h('div', { class: 'ex-p-foot-in' });
    var foot = h('footer', { class: 'ex-p-foot' }, footIn);
    var live = h('div', { class: 'ex-sr', 'aria-live': 'polite' });
    var root = h('div', { class: 'ex-player', role: 'dialog', 'aria-modal': 'true', 'aria-label': def.name || def.type }, top, body, foot, live);
    document.body.appendChild(root);
    document.body.classList.add('ex-noscroll');
    var appEl = document.querySelector('[data-ex-app]');
    if (appEl) appEl.setAttribute('aria-hidden', 'true');

    closeBtn.addEventListener('click', function () { Sound.play('tap'); close(); });
    root.addEventListener('keydown', onKey);

    function setBar() {
      var f = answered / items.length;
      barFill.style.width = (f * 100) + '%';
      bar.setAttribute('aria-valuenow', String(answered));
    }
    function bump(el, cls) { el.classList.remove('is-bump', 'is-lose'); void el.offsetWidth; el.classList.add(cls); }

    function destroyInst() {
      if (inst && typeof inst.destroy === 'function') { try { inst.destroy(); } catch (e) { console.error(e); } }
      inst = null;
    }

    function renderItem() {
      destroyInst();
      ready = false; checked = false; result = null; broken = false;
      var item = items[idx];
      body.innerHTML = '';
      foot.className = 'ex-p-foot';
      var rtl = item.dir === 'rtl';
      var host = h('div', { class: 'ex-host ex-t-' + def.type, dir: item.dir, lang: item.lang });
      var meta = h('div', { class: 'ex-meta', dir: 'ltr' },
        h('span', { class: 'ex-subj', style: { '--c': subj(item.subject).c }, text: subj(item.subject).label }),
        item.level ? h('span', { class: 'ex-chip ex-chip--flat', text: levelLabel(item.level) }) : null,
        item.chapter ? h('span', { class: 'ex-chapter', text: item.chapter }) : null);
      var prompt = h('h2', { class: 'ex-prompt', tabindex: '-1', html: item.prompt || '' });
      var stage = h('div', { class: 'ex-stage is-enter' + (rtl ? ' is-rtl' : ''), dir: item.dir, lang: item.lang }, meta, prompt, host);
      body.appendChild(stage);
      body.scrollTop = 0;

      var api = {
        ready: function (b) { ready = !!b; syncCheck(); },
        sfx: function (n) { Sound.play(n); },
        rtl: rtl,
        lang: item.lang,
        item: item,
        util: WaelEx.util
      };
      footIn.innerHTML = '';
      var checkBtn = h('button', { class: 'ex-btn ex-btn--primary', type: 'button', disabled: true, 'data-ex-check': '' }, 'Vérifier');
      checkBtn.addEventListener('click', doCheck);
      try {
        inst = def.mount(host, item, api) || {};
        if (typeof inst.check !== 'function') throw new Error('mount() must return { check }');
      } catch (e) {
        console.error('[WaelEx] mount failed for ' + def.type + ' / ' + item.id, e);
        broken = true;
        host.innerHTML = '';
        host.appendChild(h('div', { class: 'ex-error', text: 'Cet exercice n’a pas pu se charger. Passe au suivant.' }));
      }
      if (broken) {
        var skip = h('button', { class: 'ex-btn ex-btn--primary', type: 'button' }, 'Passer');
        skip.addEventListener('click', function () { answered++; setBar(); next(); });
        footIn.appendChild(skip);
      } else {
        footIn.appendChild(checkBtn);
      }
      syncCheck();
      host.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && /^(text|number|search|tel|)$/.test(e.target.type || '')) {
          e.preventDefault(); doCheck();
        }
      });
      setTimeout(function () { try { prompt.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
    }
    function syncCheck() {
      var b = footIn.querySelector('[data-ex-check]');
      if (b) b.disabled = !ready || checked;
    }

    function doCheck() {
      if (!ready || checked || broken || !inst) return;
      var res;
      try { res = inst.check() || {}; } catch (e) { console.error('[WaelEx] check failed', e); res = { correct: false, feedback: 'Erreur dans la correction de cet item.' }; }
      checked = true; result = res;
      var host = body.querySelector('.ex-host');
      if (host) host.classList.add('ex-locked');
      answered++;
      setBar();
      if (res.correct) {
        nOk++; xp += XP_PER;
        xpEl.querySelector('.ex-n').textContent = String(xp); bump(xpEl, 'is-bump');
        Sound.play('ok');
      } else {
        hearts = Math.max(0, hearts - 1);
        heartsEl.querySelector('.ex-n').textContent = String(hearts); bump(heartsEl, 'is-lose');
        Sound.play('ko');
      }
      showVerdict(res);
    }

    var VERDICT = {
      fr: { ok: ['Bien joué !', 'Exact !', 'Parfait !', 'Bravo !'], ko: 'Pas tout à fait', sol: 'Réponse :' },
      ar: { ok: ['أحسنت!', 'صحيح!', 'ممتاز!', 'برافو!'], ko: 'ليس تمامًا', sol: 'الإجابة:' },
      en: { ok: ['Well done!', 'Correct!', 'Perfect!', 'Great!'], ko: 'Not quite', sol: 'Answer:' }
    };
    function showVerdict(res) {
      var ok = !!res.correct;
      var item = items[idx];
      foot.className = 'ex-p-foot ' + (ok ? 'is-ok' : 'is-ko');
      footIn.innerHTML = '';
      var V = VERDICT[item.lang] || VERDICT.fr;
      var text = h('div', { class: 'ex-verdict-text', dir: item.dir, lang: item.lang },
        h('h3', { text: ok ? V.ok[nOk % V.ok.length] : V.ko }),
        res.feedback ? h('p', { html: res.feedback }) : null,
        (!ok && res.solution) ? h('p', { class: 'ex-solution', html: '<b>' + V.sol + '</b> ' + res.solution }) : null);
      var v = h('div', { class: 'ex-verdict', role: 'status' }, h('div', { class: 'ex-verdict-icon', html: ok ? GLYPH.check : GLYPH.cross }), text);
      var last = idx >= items.length - 1 || hearts <= 0;
      var cont = h('button', { class: 'ex-btn ' + (ok ? 'ex-btn--primary' : 'ex-btn--danger'), type: 'button' }, last ? 'Terminer' : 'Continuer');
      cont.addEventListener('click', function () { Sound.play('tap'); next(); });
      footIn.appendChild(v); footIn.appendChild(cont);
      live.textContent = (ok ? 'Correct. ' : 'Incorrect. ') + stripTags(res.feedback || '') + (!ok && res.solution ? ' Réponse : ' + stripTags(res.solution) : '');
      setTimeout(function () { try { cont.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 40);
    }
    function stripTags(s) { var d = document.createElement('div'); d.innerHTML = s; return d.textContent || ''; }

    function next() {
      if (hearts <= 0) return end(false);
      idx++;
      if (idx >= items.length) return end(true);
      renderItem();
    }

    function end(finished) {
      destroyInst();
      body.innerHTML = '';
      foot.className = 'ex-p-foot'; footIn.innerHTML = '';
      foot.hidden = true;
      var acc = answered ? Math.round(nOk / answered * 100) : 0;
      var perfect = finished && nOk === items.length;
      var stamp = h('div', { class: 'ex-stamp' + (finished ? (perfect ? ' is-cta' : '') : ' is-sad'), text: finished ? (perfect ? 'Sans faute' : 'Série terminée') : 'Plus de cœurs' });
      var wrap = h('div', { class: 'ex-stampwrap' }, stamp);
      var replay = h('button', { class: 'ex-btn ex-btn--ghost', type: 'button' }, finished ? 'Rejouer' : 'Réessayer');
      var back = h('button', { class: 'ex-btn ex-btn--primary', type: 'button' }, 'Retour à l’atelier');
      replay.addEventListener('click', function () { Sound.play('tap'); restart(); });
      back.addEventListener('click', function () { Sound.play('tap'); close(); });
      var screen = h('section', { class: 'ex-end', 'aria-live': 'polite' },
        wrap,
        h('h2', { text: finished ? (perfect ? 'Tout juste, du premier coup' : (nOk / items.length >= 0.6 ? nOk + ' sur ' + items.length + ', c’est dans la poche' : nOk + ' sur ' + items.length + ' — la prochaine sera la bonne')) : 'On reprend tranquillement' }),
        h('p', { text: finished ? (def.name || def.type) + ' — série de ' + items.length + ' items.' : 'Relis les corrections, puis retente la série : tu gardes ce que tu as appris.' }),
        h('div', { class: 'ex-endstats' },
          h('div', { class: 'ex-endstat', style: { '--c': 'var(--ex-gold)' } }, h('span', { text: 'XP gagnés' }), h('b', { text: String(xp) })),
          h('div', { class: 'ex-endstat', style: { '--c': 'var(--ex-brand)' } }, h('span', { text: 'Précision' }), h('b', { text: acc + ' %' })),
          h('div', { class: 'ex-endstat', style: { '--c': 'var(--ex-red)' } }, h('span', { text: 'Cœurs' }), h('b', { text: hearts + '/' + HEARTS }))),
        h('div', { class: 'ex-endactions' }, replay, back));
      body.appendChild(screen);
      barFill.style.width = '100%';
      if (finished && nOk > 0) {
        wrap.appendChild(burst());
        Sound.play('win');
      }
      setTimeout(function () { try { back.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
    }
    function burst() {
      var colors = ['var(--ex-lime)', 'var(--ex-brand)', 'var(--ex-gold)', 'var(--ex-violet)', 'var(--ex-orange)', 'var(--ex-edge-lime)'];
      var b = h('div', { class: 'ex-burst', 'aria-hidden': 'true' });
      for (var i = 0; i < 16; i++) {
        var a = (i / 16) * Math.PI * 2 + (Math.random() * 0.3);
        var r = 70 + Math.random() * 60;
        b.appendChild(h('i', { style: { '--c': colors[i % colors.length], '--dx': Math.round(Math.cos(a) * r) + 'px', '--dy': Math.round(Math.sin(a) * r) + 'px', '--r': Math.round(Math.random() * 360) + 'deg' } }));
      }
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 700);
      return b;
    }
    function restart() {
      idx = 0; hearts = HEARTS; xp = 0; nOk = 0; answered = 0;
      heartsEl.querySelector('.ex-n').textContent = String(hearts);
      xpEl.querySelector('.ex-n').textContent = '0';
      foot.hidden = false;
      setBar();
      renderItem();
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-drag].is-picked')) return; // dnd handles it first
        e.preventDefault(); close();
      }
      if (e.key === 'Tab') trapFocus(e);
    }
    function trapFocus(e) {
      var f = Array.prototype.slice.call(root.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function close(silent) {
      destroyInst();
      root.removeEventListener('keydown', onKey);
      if (root.parentNode) root.parentNode.removeChild(root);
      document.body.classList.remove('ex-noscroll');
      if (appEl) appEl.removeAttribute('aria-hidden');
      player = null;
      if (!silent) {
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
        if (returnFocus && document.body.contains(returnFocus)) { try { returnFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
        else {
          var c = document.querySelector('.ex-typecard[data-type="' + def.type + '"]');
          if (c) { try { c.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
        }
      }
    }

    setBar();
    renderItem();
    return { close: close };
  }

  /* -------------------------------------------------------------------- boot */
  function boot() {
    app = document.querySelector('[data-ex-app]');
    if (!app) return;
    var mute = app.querySelector('[data-ex-mute]');
    if (mute) {
      var paint = function () {
        var m = Sound.isMuted();
        mute.innerHTML = (m ? GLYPH.mute : GLYPH.sound) + '<span class="ex-sr">' + (m ? 'Activer le son' : 'Couper le son') + '</span>';
        mute.setAttribute('aria-pressed', m ? 'true' : 'false');
        mute.title = m ? 'Son coupé' : 'Son activé';
      };
      paint();
      mute.addEventListener('click', function () { Sound.setMuted(!Sound.isMuted()); paint(); Sound.play('tap'); });
    }
    renderGallery();
    var hash = decodeURIComponent((location.hash || '').slice(1));
    if (hash && types[hash]) openPlayer(hash);
  }

  window.WaelEx = {
    register: register,
    addItems: addItems,
    dnd: dnd,
    sfx: function (n) { Sound.play(n); },
    isMuted: function () { return Sound.isMuted(); },
    setMuted: function (m) { Sound.setMuted(m); },
    types: function () { return order.map(function (t) { return types[t]; }); },
    open: openPlayer,
    subjects: SUBJECTS,
    subjectOrder: SUBJECT_ORDER,
    levels: LEVELS,
    families: FAMILIES,
    icons: ICONS,
    glyphs: GLYPH,
    util: { h: h, svg: svg, shuffle: shuffle, norm: norm, parseNum: parseNum, fmt: fmt, approx: approx, uid: uid, clamp: clamp }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
