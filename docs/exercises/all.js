/* ==========================================================================
   Tous les exercices — all.js
   Every item of every registered type, one card each, on one scrolling page.
   Uses the same contract as the player (core.js): mount(host, item, api) → { check, destroy? }.
   Cards mount when they come near the viewport, then the rest mount in the background,
   so the page opens fast and stays stable while you scroll.
   ========================================================================== */
(function () {
  'use strict';
  var W = window.WaelEx;
  if (!W) return;
  var h = W.util.h;

  var VERDICT = {
    fr: { ok: ['Bien joué !', 'Exact !', 'Parfait !', 'Bravo !'], ko: 'Pas tout à fait', sol: 'Réponse :', check: 'Vérifier', again: 'Recommencer' },
    ar: { ok: ['أحسنت!', 'صحيح!', 'ممتاز!', 'برافو!'], ko: 'ليس تمامًا', sol: 'الإجابة:', check: 'تحقّق', again: 'أعد المحاولة' },
    en: { ok: ['Well done!', 'Correct!', 'Perfect!', 'Great!'], ko: 'Not quite', sol: 'Answer:', check: 'Check', again: 'Try again' }
  };
  var state = { subject: 'all', level: 'all' };
  var cards = [];      // { def, item, el, host, foot, inst, mounted, ready, result }
  var sections = [];   // { def, el, cards, tocLink }
  var app, io;

  function subj(s) { return W.subjects[s] || { label: s || '—', c: '#586989' }; }
  function levelLabel(l) { for (var i = 0; i < W.levels.length; i++) if (W.levels[i].id === l) return W.levels[i].label; return l || ''; }
  function matches(it) { return (state.subject === 'all' || it.subject === state.subject) && (state.level === 'all' || it.level === state.level); }
  function stripTags(s) { var d = document.createElement('div'); d.innerHTML = s; return d.textContent || ''; }

  /* --------------------------------------------------------------- one card */
  function buildCard(def, item, n) {
    var V = VERDICT[item.lang] || VERDICT.fr;
    var host = h('div', { class: 'ex-host ex-t-' + def.type, dir: item.dir, lang: item.lang });
    var foot = h('div', { class: 'exa-foot', dir: item.dir, lang: item.lang });
    var live = h('div', { class: 'ex-sr', 'aria-live': 'polite' });
    var el = h('article', { class: 'exa-card' + (item.dir === 'rtl' ? ' is-rtl' : ''), 'data-ex-keyscope': '', id: 'i-' + item.id },
      h('div', { class: 'ex-meta exa-meta', dir: 'ltr' },
        h('span', { class: 'exa-n', text: '#' + n }),
        h('span', { class: 'ex-subj', style: { '--c': subj(item.subject).c }, text: subj(item.subject).label }),
        item.level ? h('span', { class: 'ex-chip ex-chip--flat', text: levelLabel(item.level) }) : null,
        item.chapter ? h('span', { class: 'ex-chapter', text: item.chapter }) : null),
      h('div', { class: 'exa-stage', dir: item.dir, lang: item.lang },
        item.prompt ? h('h4', { class: 'ex-prompt', html: item.prompt }) : null,
        host),
      foot, live);
    var c = { def: def, item: item, el: el, host: host, foot: foot, live: live, V: V, inst: null, mounted: false, ready: false, result: null };
    host.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && /^(text|number|search|tel|)$/.test(e.target.type || '')) { e.preventDefault(); check(c); }
    });
    el._exa = c;
    return c;
  }

  function mount(c) {
    if (c.inst && typeof c.inst.destroy === 'function') { try { c.inst.destroy(); } catch (e) { console.error(e); } }
    c.inst = null; c.ready = false; c.result = null; c.mounted = true;
    c.host.innerHTML = '';
    c.host.classList.remove('ex-locked');
    c.el.classList.remove('is-ok', 'is-ko');
    var api = {
      ready: function (b) { c.ready = !!b; syncBtn(c); },
      sfx: function (n) { W.sfx(n); },
      rtl: c.item.dir === 'rtl', lang: c.item.lang, item: c.item, util: W.util
    };
    try {
      c.inst = c.def.mount(c.host, c.item, api) || {};
      if (typeof c.inst.check !== 'function') throw new Error('mount() must return { check }');
    } catch (e) {
      console.error('[exa] mount failed for ' + c.def.type + ' / ' + c.item.id, e);
      c.inst = null;
      c.host.innerHTML = '';
      c.host.appendChild(h('div', { class: 'ex-error', text: 'Cet exercice n’a pas pu se charger.' }));
    }
    paintFoot(c);
  }

  function paintFoot(c) {
    c.foot.innerHTML = '';
    c.foot.className = 'exa-foot';
    if (!c.inst) return;
    if (!c.result) {
      var b = h('button', { class: 'ex-btn ex-btn--primary exa-check', type: 'button', disabled: !c.ready, 'data-exa-check': '' }, c.V.check);
      b.addEventListener('click', function () { check(c); });
      c.foot.appendChild(b);
      return;
    }
    var ok = !!c.result.correct;
    c.foot.classList.add(ok ? 'is-ok' : 'is-ko');
    var nOk = cards.filter(function (x) { return x.result && x.result.correct; }).length;
    var text = h('div', { class: 'ex-verdict-text' },
      h('h3', { text: ok ? c.V.ok[nOk % c.V.ok.length] : c.V.ko }),
      c.result.feedback ? h('p', { html: c.result.feedback }) : null,
      (!ok && c.result.solution) ? h('p', { class: 'ex-solution', html: '<b>' + c.V.sol + '</b> ' + c.result.solution }) : null);
    var again = h('button', { class: 'ex-btn ex-btn--ghost ex-btn--sm exa-again', type: 'button' }, c.V.again);
    again.addEventListener('click', function () { W.sfx('tap'); mount(c); refreshProgress(); });
    c.foot.appendChild(h('div', { class: 'ex-verdict', role: 'status' }, h('div', { class: 'ex-verdict-icon', html: ok ? W.glyphs.check : W.glyphs.cross }), text));
    c.foot.appendChild(again);
  }
  function syncBtn(c) { var b = c.foot.querySelector('[data-exa-check]'); if (b) b.disabled = !c.ready || !!c.result; }

  function check(c) {
    if (!c.inst || !c.ready || c.result) return;
    var res;
    try { res = c.inst.check() || {}; } catch (e) { console.error('[exa] check failed', e); res = { correct: false, feedback: 'Erreur dans la correction de cet item.' }; }
    c.result = res;
    c.host.classList.add('ex-locked');
    c.el.classList.add(res.correct ? 'is-ok' : 'is-ko');
    W.sfx(res.correct ? 'ok' : 'ko');
    paintFoot(c);
    c.live.textContent = (res.correct ? 'Correct. ' : 'Incorrect. ') + stripTags(res.feedback || '') + (!res.correct && res.solution ? ' Réponse : ' + stripTags(res.solution) : '');
    refreshProgress();
  }

  /* ------------------------------------------------------------- the page */
  function build() {
    var list = app.querySelector('[data-exa-list]');
    var toc = app.querySelector('[data-exa-toc]');
    var n = 0;
    var defs = W.types();
    W.families.forEach(function (fam) {
      var famDefs = defs.filter(function (d) { return d.family === fam.id && d.items.length; });
      if (!famDefs.length) return;
      var famEl = h('section', { class: 'exa-family', 'data-family': fam.id },
        h('div', { class: 'ex-family-head' }, h('h2', { text: fam.label }), h('span', { class: 'exa-famcount' })),
        h('p', { class: 'ex-hint exa-famsub', text: fam.sub }));
      var tocFam = h('div', { class: 'exa-toc-fam', 'data-family': fam.id }, h('p', { class: 'ex-label', text: fam.label }));
      famDefs.forEach(function (d) {
        var secCards = [];
        var body = h('div', { class: 'exa-items' });
        d.items.forEach(function (it) { n++; var c = buildCard(d, it, n); secCards.push(c); cards.push(c); body.appendChild(c.el); });
        var sec = h('section', { class: 'exa-type', id: 't-' + d.type, 'data-family': d.family },
          h('header', { class: 'exa-type-head' },
            h('div', { class: 'ex-typeicon exa-typeicon', html: d.icon || W.icons[d.type] || W.icons._ }),
            h('div', { style: { 'min-width': '0' } },
              h('h3', { class: 'ex-typename', text: d.name || d.type }),
              d.blurb ? h('p', { class: 'ex-blurb', text: d.blurb }) : null,
              h('p', { class: 'exa-typemeta' }, h('span', { class: 'ex-typecode', text: d.type }), h('span', { class: 'exa-typecount' })))),
          body);
        var link = h('a', { class: 'exa-toc-link', href: '#t-' + d.type }, h('span', { text: d.name || d.type }), h('b'));
        tocFam.appendChild(link);
        sections.push({ def: d, el: sec, fam: famEl, cards: secCards, tocLink: link, tocFam: tocFam });
        famEl.appendChild(sec);
      });
      list.appendChild(famEl);
      toc.appendChild(tocFam);
    });
    list.appendChild(h('div', { class: 'ex-empty', hidden: true, 'data-exa-empty': '' },
      h('div', { class: 'ex-typeicon', style: { margin: '0 auto' }, html: W.glyphs.search }),
      h('h3', { text: 'Rien pour ce filtre… pour l’instant' }),
      h('p', { text: 'Aucun exercice ne croise cette matière et ce niveau. Élargis le filtre pour retrouver les autres.' }),
      h('button', { class: 'ex-btn ex-btn--sm', type: 'button', onclick: function () { state.subject = 'all'; state.level = 'all'; W.sfx('tap'); applyFilter(); } }, 'Tout afficher')));
  }

  function applyFilter() {
    var shown = 0;
    var famShown = {};
    sections.forEach(function (s) {
      var vis = 0;
      s.cards.forEach(function (c) { var on = matches(c.item); c.el.hidden = !on; if (on) vis++; });
      s.el.hidden = !vis;
      s.tocLink.hidden = !vis;
      s.el.querySelector('.exa-typecount').textContent = vis + (vis > 1 ? ' items' : ' item');
      s.tocLink.querySelector('b').textContent = vis;
      s.vis = vis;
      famShown[s.def.family] = (famShown[s.def.family] || { t: 0, i: 0 });
      if (vis) { famShown[s.def.family].t++; famShown[s.def.family].i += vis; }
      shown += vis;
    });
    sections.forEach(function (s) {
      var f = famShown[s.def.family];
      s.fam.hidden = !f.t;
      s.tocFam.hidden = !f.t;
      s.fam.querySelector('.exa-famcount').textContent = f.t + (f.t > 1 ? ' types · ' : ' type · ') + f.i + ' items';
    });
    app.querySelector('[data-exa-empty]').hidden = shown > 0;
    renderFilters();
    renderJump();
    refreshProgress();
    queueBackground();
  }

  function renderFilters() {
    var box = app.querySelector('[data-exa-filters]');
    var present = {};
    cards.forEach(function (c) { if (state.level === 'all' || c.item.level === state.level) present[c.item.subject] = 1; });
    var subjRow = h('div', { class: 'ex-filter-row', role: 'toolbar', 'aria-label': 'Filtrer par matière' }, h('span', { class: 'ex-label', text: 'Matière' }));
    subjRow.appendChild(chip('Toutes', state.subject === 'all', function () { state.subject = 'all'; }));
    var keys = W.subjectOrder.filter(function (s) { return present[s]; });
    Object.keys(present).forEach(function (s) { if (keys.indexOf(s) < 0) keys.push(s); });
    if (state.subject !== 'all' && keys.indexOf(state.subject) < 0) keys.push(state.subject);
    keys.forEach(function (s) { subjRow.appendChild(chip(subj(s).label, state.subject === s, function () { state.subject = s; }, subj(s).c)); });
    var lvlRow = h('div', { class: 'ex-filter-row', role: 'toolbar', 'aria-label': 'Filtrer par niveau' }, h('span', { class: 'ex-label', text: 'Niveau' }));
    lvlRow.appendChild(chip('Tous', state.level === 'all', function () { state.level = 'all'; }));
    W.levels.forEach(function (l) { lvlRow.appendChild(chip(l.label, state.level === l.id, function () { state.level = l.id; })); });
    var old = box.querySelector('.ex-filter-row');
    var sx = old ? old.scrollLeft : 0;
    box.innerHTML = '';
    box.appendChild(subjRow); box.appendChild(lvlRow);
    subjRow.scrollLeft = sx;
  }
  function chip(label, on, set, color) {
    var b = h('button', { class: 'ex-chip', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      color ? h('span', { class: 'ex-dot', style: { '--c': color } }) : null, label);
    b.addEventListener('click', function () {
      set(); W.sfx('tap'); applyFilter();
      var top = app.querySelector('[data-exa-list]').getBoundingClientRect().top + window.scrollY - stickyH() - 8;
      if (window.scrollY > top) window.scrollTo({ top: top });
    });
    return b;
  }
  function renderJump() {
    var sel = app.querySelector('[data-exa-jump]');
    sel.innerHTML = '';
    sel.appendChild(h('option', { value: '', text: 'Aller à…' }));
    W.families.forEach(function (f) {
      var ss = sections.filter(function (s) { return s.def.family === f.id && s.vis; });
      if (!ss.length) return;
      var g = h('optgroup', { label: f.label });
      ss.forEach(function (s) { g.appendChild(h('option', { value: s.def.type, text: (s.def.name || s.def.type) + ' (' + s.vis + ')' })); });
      sel.appendChild(g);
    });
  }
  function stickyH() { var s = app.querySelector('[data-exa-sticky]'); return s ? s.offsetHeight : 0; }
  function syncStickyVar() { document.documentElement.style.setProperty('--exa-sticky-h', stickyH() + 'px'); }
  function jumpTo(type) {
    var el = document.getElementById('t-' + type);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - stickyH() - 12, behavior: 'smooth' });
    try { history.replaceState(null, '', '#t-' + type); } catch (e) { /* file:// may refuse */ }
  }

  function refreshProgress() {
    var vis = cards.filter(function (c) { return !c.el.hidden; });
    var done = vis.filter(function (c) { return c.result; });
    var ok = done.filter(function (c) { return c.result.correct; });
    var bar = app.querySelector('[data-exa-bar]');
    bar.firstChild.style.width = (vis.length ? done.length / vis.length * 100 : 0) + '%';
    bar.setAttribute('aria-valuemax', String(vis.length));
    bar.setAttribute('aria-valuenow', String(done.length));
    app.querySelector('[data-exa-progress]').innerHTML = '<b>' + done.length + '</b>/' + vis.length + ' faits · <b class="is-ok">' + ok.length + '</b> justes';
    var counters = app.querySelector('[data-exa-counters]');
    counters.innerHTML = '';
    counters.appendChild(h('div', { class: 'ex-counter' }, h('b', { text: String(vis.length) }), h('span', { text: 'exercices' })));
    counters.appendChild(h('div', { class: 'ex-counter is-gold' }, h('b', { text: String(ok.length) }), h('span', { text: 'réussis' })));
  }

  /* ---------------------------------------------------------- lazy mounting */
  var bgTimer = null;
  function queueBackground() {
    if (bgTimer) return;
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(function () { fn({ timeRemaining: function () { return 8; } }); }, 30); };
    bgTimer = idle(function step(dl) {
      bgTimer = null;
      var t0 = Date.now();
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (c.mounted || c.el.hidden) continue;
        mount(c);
        if (io) io.unobserve(c.el);
        if ((dl && dl.timeRemaining && dl.timeRemaining() < 2) || Date.now() - t0 > 12) { queueBackground(); return; }
      }
    });
  }
  function startLazy() {
    if (!('IntersectionObserver' in window)) { cards.forEach(mount); return; }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var c = en.target._exa;
        if (c && !c.mounted) mount(c);
        io.unobserve(en.target);
      });
    }, { rootMargin: '900px 0px' });
    cards.forEach(function (c) { io.observe(c.el); });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    app = document.querySelector('[data-exa-app]');
    if (!app) return;
    var mute = app.querySelector('[data-exa-mute]');
    var paint = function () {
      var m = W.isMuted();
      mute.innerHTML = (m ? W.glyphs.mute : W.glyphs.sound) + '<span class="ex-sr">' + (m ? 'Activer le son' : 'Couper le son') + '</span>';
      mute.setAttribute('aria-pressed', m ? 'true' : 'false');
      mute.title = m ? 'Son coupé' : 'Son activé';
    };
    mute.addEventListener('click', function () { W.setMuted(!W.isMuted()); paint(); W.sfx('tap'); });
    paint();
    app.querySelector('[data-exa-jump]').addEventListener('change', function (e) { if (e.target.value) { W.sfx('tap'); jumpTo(e.target.value); e.target.value = ''; } });
    app.querySelector('[data-exa-toc]').addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#t-"]');
      if (!a) return;
      e.preventDefault(); W.sfx('tap'); jumpTo(a.getAttribute('href').slice(3));
    });
    build();
    applyFilter();
    syncStickyVar();
    window.addEventListener('resize', syncStickyVar);
    startLazy();
    var hash = decodeURIComponent((location.hash || '').slice(1));
    if (hash.indexOf('t-') === 0) setTimeout(function () { jumpTo(hash.slice(2)); }, 60);
  }
  // kits register synchronously, but give any late addItems() a tick
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
