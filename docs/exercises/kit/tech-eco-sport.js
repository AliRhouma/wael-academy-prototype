/* ==========================================================================
   Wael Academy — kit d'exercices « tech · éco · sport »
   Informatique, algorithmique & programmation, STI, technologie (GM / GE),
   économie, gestion, spécialité sportive.

   Source des items : docs/exercises/research/tech-eco-sport.md (réponses et
   feedbacks repris tels quels ; seuls les distracteurs des réserves de jetons
   et les conséquences des options de cas ont été rédigés pour le jeu).
   Conventions officielles tunisiennes : pseudocode (←, Pour … de … à … Faire),
   range(Début, Fin+1), break interdit, formules de tableur en syntaxe française.

   Contrat : window.WaelEx.register(def) / addItems(type, items) / dnd(...)
   Types de ce fichier (family 'tech-eco-sport') :
     code-parsons · code-fill · trace-table · sort-step · truth-grid ·
     logic-circuit · base-converter · doc-table · case-decision
   Vanilla JS, aucun module, s'ouvre en file://.
   ========================================================================== */
(function () {
  'use strict';
  var W = window.WaelEx;
  if (!W || typeof W.register !== 'function') return;

  var FAMILY = 'tech-eco-sport';
  function ICON(body) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'; }

  /* ------------------------------------------------------------------------
     Petits outils
     ------------------------------------------------------------------------ */
  function add(e, k) {
    if (Array.isArray(k)) { k.forEach(function (c) { add(e, c); }); return; }
    if (k == null || k === false) return;
    e.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
  }
  function h(tag, p, kids) {
    var e = document.createElement(tag);
    if (p) {
      Object.keys(p).forEach(function (k) {
        var v = p[k];
        if (v == null || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'style') e.style.cssText = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    add(e, kids);
    return e;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, kids) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v);
    });
    add(e, kids);
    return e;
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  /* `code` → îlot LTR à chasse fixe, **gras** → <b> */
  function rich(t) {
    return esc(t || '')
      .replace(/`([^`]+)`/g, '<code class="ex-ltr tes-ic" dir="ltr">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  }
  function plain(t) { return String(t || '').replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1'); }

  function seeded(str) {
    var x = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { x = Math.imul(x ^ str.charCodeAt(i), 3432918353); x = (x << 13) | (x >>> 19); }
    return function () {
      x = Math.imul(x ^ (x >>> 16), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); x ^= x >>> 16;
      return (x >>> 0) / 4294967296;
    };
  }
  /* mélange déterministe (même ordre à chaque ouverture), jamais l'ordre d'origine */
  function shuffle(arr, key) {
    var r = seeded(String(key)), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    if (a.length > 1 && a.every(function (v, i) { return v === arr[i]; })) a.push(a.shift());
    return a;
  }
  function toNum(v) {
    if (v == null) return NaN;
    var t = String(v).replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(',', '.');
    t = t.replace(/[^0-9.+\-eE]/g, '');
    if (!/[0-9]/.test(t)) return NaN;
    return parseFloat(t);
  }
  function fmt(n) {
    if (typeof n !== 'number') return String(n);
    return n.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
  }
  function normCode(v) { return String(v == null ? '' : v).replace(/\s+/g, '').replace(/'/g, '"'); }
  function isEmpty(v) { return v == null || String(v).trim() === '' || /^[-–—]$/.test(String(v).trim()); }
  /* même valeur ? nombres avec tolérance, sinon texte normalisé (guillemets ôtés) */
  function same(user, expected, tol) {
    if (expected == null) return isEmpty(user);
    if (isEmpty(user)) return false;
    var a = toNum(user), b = toNum(expected);
    if (typeof expected === 'number' || /^\s*[-−–+]?[0-9]+([.,][0-9]+)?\s*$/.test(String(expected))) {
      return !isNaN(a) && Math.abs(a - b) <= (tol || 1e-9) + 1e-9;
    }
    var n = function (x) { return String(x).trim().replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').toLowerCase(); };
    return n(user) === n(expected);
  }
  function wrapApi(api) {
    api = api || {};
    return {
      ready: function (b) { try { if (api.ready) api.ready(!!b); } catch (e) { /* noop */ } },
      sfx: function (n) { try { if (api.sfx) api.sfx(n); } catch (e) { /* noop */ } },
      rtl: !!api.rtl
    };
  }
  function shake(el) {
    if (!el) return;
    el.classList.remove('tes-shake'); void el.offsetWidth; el.classList.add('tes-shake');
    setTimeout(function () { el.classList.remove('tes-shake'); }, 360);
  }
  function L(item, fr, ar) { return item.lang === 'ar' ? ar : fr; }
  /* le player affiche item.prompt au-dessus du host : on ne le rend pas ici */
  function root(type, item, host) {
    var r = h('div', { class: 'tes tes-' + type, dir: item.dir || 'ltr', lang: item.lang || 'fr' });
    host.appendChild(r);
    return r;
  }
  /* feedback et solution sont insérés en HTML par le player : on échappe, puis îlots de code */
  function result(correct, item, extra) {
    var fb = rich(item.feedback || '');
    if (extra) fb = rich(extra) + (fb ? ' ' + fb : '');
    var out = { correct: !!correct, feedback: fb };
    if (item.solution) out.solution = rich(item.solution);
    return out;
  }
  function setMark(el, state) {
    if (!el) return;
    el.classList.remove('is-ok', 'is-ko');
    if (state === true) el.classList.add('is-ok');
    else if (state === false) el.classList.add('is-ko');
  }

  /* ---- coloration syntaxique minimale (pseudocode, Python, SQL, JS, C, PHP) */
  var KW = {};
  ('def return if elif else for while in range and or not True False None import from as try except ' +
   'print input int float len open load ALGORITHME DEBUT FIN Pour de à Faire Fin Tant que Répéter Jusqu ' +
   'Selon Si Alors Sinon Écrire Lire Type Enregistrement Chaîne Réel Entier mod div let var function ' +
   'SELECT FROM WHERE AND OR GROUP BY HAVING COUNT ORDER DESC ASC NOT IN ALTER TABLE ADD CHECK BETWEEN ' +
   'DISTINCT DELETE IS NULL void foreach echo array').split(' ').forEach(function (k) { KW[k] = 1; });
  function hl(code) {
    var re = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|((?:#(?![0-9A-Fa-f]{2,}\b)|\/\/).*$)|(\b\d+(?:[.,]\d+)?\b)|([A-Za-zÀ-ÖØ-öø-ÿ_][\wÀ-ÖØ-öø-ÿ]*)/gm;
    var out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      var t = m[0];
      if (m[1]) out += '<span class="tk-s">' + esc(t) + '</span>';
      else if (m[2]) out += '<span class="tk-c">' + esc(t) + '</span>';
      else if (m[3]) out += '<span class="tk-n">' + esc(t) + '</span>';
      else out += KW[t] ? '<span class="tk-k">' + esc(t) + '</span>' : esc(t);
      last = m.index + t.length;
    }
    return out + esc(code.slice(last));
  }
  function codeBlock(lines) {
    var pre = h('div', { class: 'tes-code', dir: 'ltr', translate: 'no' });
    lines.forEach(function (ln, i) {
      var row = h('div', { class: 'tes-ln', 'data-line': String(i + 1) }, [h('span', { class: 'tes-no', text: String(i + 1) })]);
      row.appendChild(h('span', { class: 'tes-src', html: hl(ln) || ' ' }));
      pre.appendChild(row);
    });
    return pre;
  }

  /* ---- CSS commun, préfixé par type ------------------------------------- */
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace';
  function baseCss(sel) {
    return [
      sel + ' .tes{display:flex;flex-direction:column;gap:16px;font-family:var(--ex-font);color:var(--ex-ink);min-width:0}',
      sel + ' .tes[dir=rtl]{font-family:var(--ex-font-ar)}',
      sel + ' .tes-ic{font-family:' + MONO + ';font-size:.88em;font-weight:600;direction:ltr;unicode-bidi:isolate;background:rgb(23 46 91 / .07);border-radius:6px;padding:.05em .35em;overflow-wrap:anywhere;-webkit-box-decoration-break:clone;box-decoration-break:clone}',
      sel + ' .tes-code{direction:ltr;text-align:left;unicode-bidi:isolate;background:var(--ex-navy);color:var(--ex-card);border-radius:var(--ex-radius);padding:12px 0;font:500 14px/1.65 ' + MONO + ';overflow-x:auto;-webkit-overflow-scrolling:touch;box-shadow:0 3px 0 rgb(23 46 91 / .25)}',
      sel + ' .tes-ln{display:flex;white-space:pre;padding-right:16px;min-height:1.65em;transition:background-color .2s}',
      sel + ' .tes-no{flex:none;width:2.6em;text-align:right;padding-right:12px;opacity:.4;user-select:none}',
      sel + ' .tes-ln.is-current{background:rgb(138 255 107 / .16);box-shadow:inset 4px 0 0 var(--ex-lime)}',
      sel + ' .tk-k{color:var(--ex-brand-ink);font-weight:700}',
      sel + ' .tk-s{color:var(--ex-gold)}',
      sel + ' .tk-n{color:var(--ex-ink);font-weight:700}',
      sel + ' .tk-c{opacity:.6;font-style:italic}',
      sel + ' .tes-code .tk-k{color:var(--ex-lime)}',
      sel + ' .tes-code .tk-s{color:var(--ex-gold);filter:brightness(1.5)}',
      sel + ' .tes-code .tk-n{color:var(--ex-card)}',
      sel + ' .is-ok .tk-k,' + sel + ' .is-ok .tk-s,' + sel + ' .is-ok .tk-n,' + sel + ' .is-ko .tk-k,' + sel + ' .is-ko .tk-s,' + sel + ' .is-ko .tk-n{color:inherit;filter:none}',
      sel + ' .tes-kicker{margin:0;font:800 12px/1.2 var(--ex-font-display);letter-spacing:.06em;text-transform:uppercase;color:var(--ex-muted)}',
      sel + ' [dir=rtl] .tes-kicker{letter-spacing:0;font-family:var(--ex-font-ar);font-size:14px}',
      sel + ' .tes-status{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:700;font-size:15px}',
      sel + ' .tes-pill{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:2px 10px;border-radius:999px;border:2px solid var(--ex-line);font-size:13px;font-weight:700;color:var(--ex-muted);background:var(--ex-card)}',
      sel + ' .tes-pill.is-ok{border-color:var(--ex-ok);color:var(--ex-ok);background:var(--ex-ok-bg)}',
      sel + ' .tes-pill.is-ko{border-color:var(--ex-ko);color:var(--ex-ko);background:var(--ex-ko-bg)}',
      sel + ' .tes-row{display:flex;flex-wrap:wrap;gap:8px}',
      sel + ' .ex-btn.tes-brand{--lip:var(--ex-brand-ink);background:var(--ex-brand);border-color:var(--ex-brand);color:var(--ex-card);box-shadow:0 4px 0 var(--lip)}',
      sel + ' .tes-mono{font-family:' + MONO + ';direction:ltr;unicode-bidi:isolate}',
      sel + ' .tes-shake{animation:tes-shake .32s}',
      '@keyframes tes-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}',
      '@keyframes tes-pop{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}',
      '@media (prefers-reduced-motion:reduce){' + sel + ' *{animation:none!important;transition:none!important}}'
    ].join('\n');
  }

  /* ========================================================================
     1. code-parsons — remettre des lignes de code dans l'ordre (+ indentation)
     ======================================================================== */
  var PARSONS_CSS = function (S) {
    return baseCss(S) + '\n' + [
      S + ' .tes-ans{flex-direction:column;flex-wrap:nowrap;gap:8px;min-height:120px;direction:ltr}',
      S + ' .tes-empty{margin:auto;padding:12px;text-align:center;font-size:14px;color:var(--ex-muted)}',
      S + ' .tes-line{font-family:' + MONO + ';font-size:14px;font-weight:600;direction:ltr;text-align:left;min-height:46px;padding:8px 12px;gap:10px;white-space:pre;overflow-x:auto;width:auto;margin-left:calc(var(--ind,0) * 24px);transition:margin-left .18s,transform var(--ex-press-out),box-shadow var(--ex-press-out),background-color .15s,border-color .15s}',
      S + ' .tes-line .tes-n{flex:none;font-size:12px;color:var(--ex-muted);min-width:1.4em}',
      S + ' .tes-line.is-ko .tes-n,' + S + ' .tes-line.is-ok .tes-n{color:inherit}',
      S + ' .tes-tools{display:flex;gap:6px;flex-wrap:wrap;direction:ltr}',
      S + ' .tes-tools .ex-btn{min-height:44px;padding:0 12px;font-size:14px}',
      S + ' .tes-bank{display:flex;flex-direction:column;gap:8px;direction:ltr}',
      S + ' .tes-bank .tes-line{margin-left:0}'
    ].join('\n');
  };
  W.register({
    type: 'code-parsons',
    icon: ICON('<rect x="3" y="4" width="14" height="4" rx="1.5"/><rect x="7" y="10" width="14" height="4" rx="1.5"/><rect x="7" y="16" width="10" height="4" rx="1.5"/>'),
    name: 'Puzzle de code',
    family: FAMILY,
    inspiredBy: 'Problèmes de Parsons (Brilliant, CS Circles)',
    blurb: 'Touche les lignes pour reconstruire le programme, règle l\'indentation, évite la ligne intruse.',
    css: PARSONS_CSS('.ex-t-code-parsons'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('code-parsons', item, host);
      var useIndent = !!item.indent;
      var pool = item.lines.map(function (l, i) { return { id: 'l' + i, code: l.code, indent: l.indent || 0, rank: l.rank != null ? l.rank : i }; })
        .concat((item.distractors || []).map(function (d, i) { return { id: 'd' + i, code: d.code, why: d.why, distractor: true }; }));
      var bank = shuffle(pool, item.id), placed = [], sel = -1, marks = null;
      var expRanks = item.lines.map(function (l, i) { return l.rank != null ? l.rank : i; }).sort(function (a, b) { return a - b; });

      r.appendChild(h('p', { class: 'tes-kicker', text: 'Ton programme' }));
      var ans = h('div', { class: 'ex-drop tes-ans', dir: 'ltr' });
      var tools = h('div', { class: 'tes-tools' });
      r.appendChild(ans); r.appendChild(tools);
      r.appendChild(h('p', { class: 'tes-kicker', text: 'Lignes disponibles' }));
      var bankBox = h('div', { class: 'tes-bank' });
      r.appendChild(bankBox);
      r.appendChild(h('p', { class: 'ex-hint', text: useIndent
        ? 'Touche une ligne pour l\'ajouter. Touche-la dans ton programme pour l\'indenter, la déplacer ou la retirer.'
        : 'Touche une ligne pour l\'ajouter. Touche-la dans ton programme pour la déplacer ou la retirer.' }));

      function changed() { marks = null; A.ready(placed.length === item.lines.length); render(); }
      function lineEl(ref, i, inAns) {
        var b = h('button', { type: 'button', class: 'ex-tile tes-line', dir: 'ltr' });
        if (inAns) {
          b.style.setProperty('--ind', placed[i].indent);
          b.appendChild(h('span', { class: 'tes-n', text: String(i + 1) }));
          if (i === sel) b.classList.add('is-selected');
          if (marks) setMark(b, marks[i]);
        }
        b.appendChild(h('span', { html: hl(ref.code) }));
        return b;
      }
      function tool(label, aria, fn, disabled) {
        return h('button', { type: 'button', class: 'ex-btn ex-btn--ghost', 'aria-label': aria, disabled: disabled ? true : null, onclick: function () { A.sfx('tap'); fn(); } }, label);
      }
      function render() {
        ans.innerHTML = ''; bankBox.innerHTML = ''; tools.innerHTML = '';
        if (!placed.length) ans.appendChild(h('div', { class: 'tes-empty', text: 'Ton programme est vide : commence par la première ligne.' }));
        placed.forEach(function (p, i) {
          var b = lineEl(p.ref, i, true);
          b.addEventListener('click', function () { A.sfx('tap'); sel = sel === i ? -1 : i; render(); });
          ans.appendChild(b);
        });
        if (sel >= 0 && placed[sel]) {
          if (useIndent) {
            tools.appendChild(tool('⇤', 'Désindenter', function () { placed[sel].indent = Math.max(0, placed[sel].indent - 1); changed(); }, placed[sel].indent === 0));
            tools.appendChild(tool('⇥', 'Indenter', function () { placed[sel].indent = Math.min(4, placed[sel].indent + 1); changed(); }));
          }
          tools.appendChild(tool('↑', 'Monter', function () { var p = placed.splice(sel, 1)[0]; sel--; placed.splice(sel, 0, p); changed(); }, sel === 0));
          tools.appendChild(tool('↓', 'Descendre', function () { var p = placed.splice(sel, 1)[0]; sel++; placed.splice(sel, 0, p); changed(); }, sel === placed.length - 1));
          tools.appendChild(tool('Retirer', 'Retirer la ligne', function () { var p = placed.splice(sel, 1)[0]; bank.push(p.ref); sel = -1; changed(); }));
        }
        if (!bank.length) bankBox.appendChild(h('div', { class: 'ex-hint', text: 'Toutes les lignes sont posées.' }));
        bank.forEach(function (ref, i) {
          var b = lineEl(ref, i, false);
          b.addEventListener('click', function () {
            A.sfx('drop');
            bank.splice(i, 1);
            placed.push({ ref: ref, indent: 0 });
            sel = useIndent ? placed.length - 1 : -1;
            changed();
          });
          bankBox.appendChild(b);
        });
      }
      render(); A.ready(false);

      return {
        check: function () {
          marks = []; var ok = true, intruder = null, trap = null, orderOk = true;
          placed.forEach(function (p, i) {
            var good = !p.ref.distractor && p.ref.rank === expRanks[i];
            if (!good) orderOk = false;
            var indOk = !useIndent || p.ref.distractor || p.indent === p.ref.indent;
            if (p.ref.distractor) intruder = p.ref;
            if (!p.ref.distractor && useIndent && !indOk && item.traps) {
              item.traps.forEach(function (t) { if (item.lines[t.line].code === p.ref.code && t.indent === p.indent) trap = t.msg; });
            }
            marks[i] = good && indOk;
            if (!marks[i]) ok = false;
          });
          if (placed.length !== item.lines.length) ok = false;
          sel = -1; render();
          var extra = null;
          if (!ok) {
            if (intruder) extra = 'Ligne intruse : ' + (intruder.why || plain(intruder.code));
            else if (trap) extra = trap;
            else if (orderOk) extra = 'Le bon ordre, mais l\'indentation est à revoir.';
          }
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     2. code-fill — compléter le code (jeton à choisir ou à taper)
     ======================================================================== */
  W.register({
    type: 'code-fill',
    icon: ICON('<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><rect x="10" y="10" width="4" height="4" rx="1"/>'),
    name: 'Compléter le code',
    family: FAMILY,
    inspiredBy: 'Exercices « fill in the blank » de Brilliant / Mimo',
    blurb: 'Le programme est presque fini : choisis ou tape le jeton qui manque.',
    css: baseCss('.ex-t-code-fill') + '\n' + [
      '.ex-t-code-fill .tes-blank{display:inline-flex;align-items:center;justify-content:center;min-width:3.2em;min-height:30px;margin:2px 1px;padding:0 8px;border:2px dashed rgb(255 255 255 / .55);border-radius:8px;background:rgb(255 255 255 / .1);color:var(--ex-card);font:inherit;font-weight:700;cursor:pointer;vertical-align:middle;white-space:pre}',
      '.ex-t-code-fill .tes-blank.is-focus{border-style:solid;border-color:var(--ex-lime);box-shadow:0 0 0 3px rgb(138 255 107 / .3)}',
      '.ex-t-code-fill .tes-blank.is-filled{border-style:solid;background:var(--ex-card);color:var(--ex-navy);border-color:var(--ex-card)}',
      '.ex-t-code-fill .tes-blank.is-ok{background:var(--ex-ok-bg);border-color:var(--ex-lime);color:var(--ex-ok)}',
      '.ex-t-code-fill .tes-blank.is-ko{background:var(--ex-ko-bg);border-color:var(--ex-red);color:var(--ex-ko)}',
      '.ex-t-code-fill input.tes-blank{cursor:text;outline:none;text-align:center;font-family:' + MONO + ';font-size:14px}',
      '.ex-t-code-fill input.tes-blank:focus{border-style:solid;border-color:var(--ex-lime)}',
      '.ex-t-code-fill .tes-ln{align-items:center}',
      '.ex-t-code-fill .tes-chips{display:flex;flex-wrap:wrap;gap:8px;direction:ltr}',
      '.ex-t-code-fill .tes-chips .ex-chip{font-family:' + MONO + ';font-size:15px;min-width:56px}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('code-fill', item, host);
      var ids = [], val = {}, els = {}, focus = null, marks = null;
      var pre = h('div', { class: 'tes-code', dir: 'ltr', translate: 'no' });
      item.code.split('\n').forEach(function (ln, i) {
        var row = h('div', { class: 'tes-ln' }, [h('span', { class: 'tes-no', text: String(i + 1) })]);
        var src = h('span', { class: 'tes-src' });
        ln.split(/(\{\{\w+\}\})/).forEach(function (part) {
          var m = part.match(/^\{\{(\w+)\}\}$/);
          if (!m) { if (part) src.appendChild(h('span', { html: hl(part) })); return; }
          var id = m[1], spec = item.blanks[id];
          ids.push(id); val[id] = '';
          var el;
          if (spec.choices) {
            el = h('button', { type: 'button', class: 'tes-blank', 'aria-label': 'Trou ' + ids.length, onclick: function () {
              A.sfx('tap');
              if (val[id]) { val[id] = ''; }
              focus = id; refresh();
            } }, '   ');
          } else {
            var w = Math.max(4, (spec.accept || ['']).reduce(function (m, a) { return Math.max(m, String(a).length); }, 0) + 1);
            el = h('input', { class: 'tes-blank', type: 'text', size: String(w), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Trou ' + ids.length, dir: 'ltr', inputmode: spec.numeric ? 'decimal' : null,
              oninput: function () { val[id] = el.value; marks = null; refresh(); } });
          }
          els[id] = el; src.appendChild(el);
        });
        row.appendChild(src); pre.appendChild(row);
      });
      r.appendChild(pre);
      var chipBox = h('div', { class: 'tes-chips' });
      var hint = h('p', { class: 'ex-hint' });
      r.appendChild(chipBox); r.appendChild(hint);
      focus = ids.filter(function (id) { return item.blanks[id].choices; })[0] || null;

      function refresh() {
        ids.forEach(function (id) {
          var el = els[id], spec = item.blanks[id];
          if (spec.choices) {
            el.textContent = val[id] || '   ';
            el.classList.toggle('is-filled', !!val[id]);
            el.classList.toggle('is-focus', focus === id && !val[id]);
          }
          setMark(el, marks ? marks[id] : null);
        });
        chipBox.innerHTML = '';
        var spec = focus && item.blanks[focus];
        if (spec && spec.choices) {
          shuffle(spec.choices, item.id + focus).forEach(function (c) {
            var used = val[focus] === c;
            chipBox.appendChild(h('button', { type: 'button', class: 'ex-chip' + (used ? ' is-selected' : ''), dir: 'ltr', onclick: function () {
              A.sfx('drop'); val[focus] = c; marks = null;
              var next = ids.filter(function (k) { return item.blanks[k].choices && !val[k]; })[0];
              if (next) focus = next;
              refresh();
            } }, c));
          });
          hint.textContent = ids.length > 1 ? 'Touche un trou, puis le jeton qui le complète. Touche un trou rempli pour le vider.' : 'Choisis le jeton qui complète le code.';
        } else {
          hint.textContent = ids.some(function (k) { return !item.blanks[k].choices; }) ? 'Tape ta réponse directement dans le code.' : 'Touche un trou pour le remplir.';
        }
        A.ready(ids.every(function (k) { return String(val[k]).trim() !== ''; }));
      }
      refresh();
      return {
        check: function () {
          marks = {}; var ok = true;
          ids.forEach(function (id) {
            var acc = item.blanks[id].accept.map(normCode);
            marks[id] = acc.indexOf(normCode(val[id])) >= 0;
            if (!marks[id]) ok = false;
          });
          refresh();
          return result(ok, item);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     3. trace-table — exécuter le programme à la main, ligne par ligne
     ======================================================================== */
  W.register({
    type: 'trace-table',
    icon: ICON('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16M15 4v16"/><path d="M5 14h2"/>'),
    name: 'Trace pas à pas',
    family: FAMILY,
    inspiredBy: 'Tables de trace des sujets de Bac · pas-à-pas de Python Tutor',
    blurb: 'La ligne courante s\'allume : remplis les variables, valide, passe au tour suivant, puis donne la sortie.',
    css: baseCss('.ex-t-trace-table') + '\n' + [
      '.ex-t-trace-table .tes-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;direction:ltr}',
      '.ex-t-trace-table table{width:100%;border-collapse:separate;border-spacing:0;border:2px solid var(--ex-line);border-radius:var(--ex-radius);overflow:hidden;background:var(--ex-card);font-variant-numeric:tabular-nums}',
      '.ex-t-trace-table th,.ex-t-trace-table td{padding:6px 8px;border-bottom:1px solid var(--ex-line);text-align:center;font-weight:700;height:52px}',
      '.ex-t-trace-table thead th{background:#eef6f8;color:var(--ex-brand-ink);font-family:' + MONO + ';font-size:14px;height:40px}',
      '.ex-t-trace-table tbody th{font-size:12px;font-weight:700;color:var(--ex-muted);text-align:left;white-space:nowrap;width:1%}',
      '.ex-t-trace-table tr.is-done td{color:var(--ex-ok)}',
      '.ex-t-trace-table tr.is-now{background:rgb(138 255 107 / .12)}',
      '.ex-t-trace-table tr.is-later td,.ex-t-trace-table tr.is-later th{color:rgb(23 46 91 / .25)}',
      '.ex-t-trace-table tr:last-child>*{border-bottom:0}',
      '.ex-t-trace-table td .ex-input{min-height:44px;padding:6px;font-size:16px;text-align:center;min-width:56px;font-family:' + MONO + '}',
      '.ex-t-trace-table td.is-revealed{color:var(--ex-gold)!important}',
      '.ex-t-trace-table .tes-out{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-trace-table .tes-out .ex-input{font-family:' + MONO + ';direction:ltr;text-align:left}',
      '.ex-t-trace-table .tes-step{align-self:flex-start}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('trace-table', item, host);
      var code = codeBlock(item.code); r.appendChild(code);
      var rows = item.rows, cur = rows.findIndex(function (x) { return !x.given; });
      if (cur < 0) cur = rows.length;
      var fails = 0, reveals = 0, errors = 0, outMark = null;
      var status = h('div', { class: 'tes-status' });
      var wrap = h('div', { class: 'tes-wrap' });
      var stepBtn = h('button', { type: 'button', class: 'ex-btn tes-brand tes-step' }, 'Valider la ligne');
      var revealBtn = h('button', { type: 'button', class: 'ex-btn ex-btn--ghost tes-step', hidden: true }, 'Voir cette ligne');
      var outBox = h('div', { class: 'tes-out', hidden: true }, [
        h('label', { class: 'tes-kicker', for: item.id + '-out', text: 'Sortie affichée' })
      ]);
      var outIn = h('input', { class: 'ex-input', id: item.id + '-out', type: 'text', autocomplete: 'off', spellcheck: 'false', dir: 'ltr', placeholder: 'ce que le programme affiche', oninput: function () { outMark = null; setMark(outIn, null); A.ready(cur >= rows.length && outIn.value.trim() !== ''); } });
      outBox.appendChild(outIn);
      r.appendChild(status); r.appendChild(wrap);
      r.appendChild(h('div', { class: 'tes-row' }, [stepBtn, revealBtn]));
      r.appendChild(outBox);
      var inputs = [], revealed = {};
      var tol = item.tol || 0;

      function shown(v) { return v == null ? '–' : fmt(v); }
      function highlight() {
        Array.prototype.forEach.call(code.querySelectorAll('.tes-ln'), function (l) { l.classList.remove('is-current'); });
        var ln = cur < rows.length ? rows[cur].line : item.outLine;
        var target = ln && code.querySelector('.tes-ln[data-line="' + ln + '"]');
        if (target) target.classList.add('is-current');
      }
      function draw() {
        wrap.innerHTML = ''; inputs = [];
        var t = h('table');
        var hr = h('tr', null, [h('th', { scope: 'col', text: '' })]);
        item.vars.forEach(function (v) { hr.appendChild(h('th', { scope: 'col', text: v })); });
        t.appendChild(h('thead', null, hr));
        var tb = h('tbody');
        rows.forEach(function (row, i) {
          var cls = row.given || i < cur ? 'is-done' : i === cur ? 'is-now' : 'is-later';
          var tr = h('tr', { class: cls }, [h('th', { scope: 'row', text: row.at })]);
          item.vars.forEach(function (v, k) {
            var td = h('td');
            if (row.given || i < cur) { td.textContent = shown(row.v[k]); if (revealed[i]) td.classList.add('is-revealed'); }
            else if (i === cur) {
              var prev = i > 0 ? rows[i - 1].v[k] : null;
              var inp = h('input', { class: 'ex-input', type: 'text', inputmode: item.textVals ? null : 'decimal', autocomplete: 'off', spellcheck: 'false', dir: 'ltr', 'aria-label': v + ' — ' + row.at, value: prev == null ? '' : String(prev).replace('.', ',') });
              inp.addEventListener('input', function () { setMark(inp, null); });
              inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); step(); } });
              inputs.push(inp); td.appendChild(inp);
            } else td.textContent = '·';
            tr.appendChild(td);
          });
          tb.appendChild(tr);
        });
        t.appendChild(tb); wrap.appendChild(t);
        var done = cur >= rows.length;
        stepBtn.hidden = done; revealBtn.hidden = done || fails < 2;
        outBox.hidden = !done;
        status.innerHTML = '';
        status.appendChild(h('span', { text: done ? 'Toutes les lignes sont remplies : quelle est la sortie ?' : 'Ligne ' + (rows[cur].line || '') + ' · ' + rows[cur].at }));
        if (errors) status.appendChild(h('span', { class: 'tes-pill is-ko', text: errors + (errors > 1 ? ' corrections' : ' correction') }));
        highlight();
      }
      function step() {
        if (cur >= rows.length) return;
        var row = rows[cur], allOk = true;
        inputs.forEach(function (inp, k) {
          var ok = same(inp.value, row.v[k], tol);
          setMark(inp, ok); if (!ok) allOk = false;
        });
        if (allOk) {
          A.sfx('ok'); fails = 0; cur++; draw();
          if (cur >= rows.length) setTimeout(function () { try { outIn.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 50);
          else if (inputs[0]) try { inputs[0].focus({ preventScroll: true }); inputs[0].select(); } catch (e) { /* noop */ }
        } else {
          A.sfx('ko'); fails++; errors++; shake(wrap.querySelector('tr.is-now'));
          revealBtn.hidden = fails < 2;
          var pill = status.querySelector('.tes-pill');
          if (!pill) { pill = h('span', { class: 'tes-pill is-ko' }); status.appendChild(pill); }
          pill.textContent = errors + (errors > 1 ? ' corrections' : ' correction');
        }
      }
      stepBtn.addEventListener('click', function () { A.sfx('tap'); step(); });
      revealBtn.addEventListener('click', function () { A.sfx('tap'); revealed[cur] = true; reveals++; fails = 0; cur++; draw(); });
      draw(); A.ready(false);
      return {
        check: function () {
          var ok = cur >= rows.length && same(outIn.value, item.output, tol);
          outMark = ok; setMark(outIn, ok);
          var extra = null;
          if (cur < rows.length) extra = 'Termine d\'abord la table.';
          else if (!ok) extra = 'La sortie attendue est ' + item.output + '.';
          else if (reveals) { ok = false; extra = reveals > 1 ? reveals + ' lignes ont été dévoilées.' : 'Une ligne a été dévoilée.'; }
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     4. sort-step — jouer l'algorithme : sélection, bulles, insertion, dichotomie
     ======================================================================== */
  W.register({
    type: 'sort-step',
    icon: ICON('<rect x="3" y="14" width="4" height="6" rx="1"/><rect x="10" y="9" width="4" height="11" rx="1"/><rect x="17" y="4" width="4" height="16" rx="1"/><path d="M5 10V6h12"/>'),
    name: 'Joue l\'algorithme',
    family: FAMILY,
    inspiredBy: 'Visualisations de tri jouables (Brilliant « Algorithms »)',
    blurb: 'Tu es l\'algorithme : choisis les cases à comparer, permuter ou garder, une étape à la fois.',
    css: baseCss('.ex-t-sort-step') + '\n' + [
      '.ex-t-sort-step .tes-arr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px;direction:ltr;max-width:560px}',
      '.ex-t-sort-step .tes-cell{display:flex;flex-direction:column;align-items:stretch;gap:4px;min-width:0}',
      '.ex-t-sort-step .tes-cell .ex-tile{justify-content:center;padding:0;min-height:56px;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;border-radius:12px}',
      '.ex-t-sort-step .tes-cell.is-sorted .ex-tile{background:var(--ex-ok-bg);border-color:var(--ex-edge-ok,var(--ex-ok));color:var(--ex-ok)}',
      '.ex-t-sort-step .tes-cell.is-out .ex-tile{opacity:.35;box-shadow:none}',
      '.ex-t-sort-step .tes-cell.is-focus .ex-tile{border-color:var(--ex-brand);background:#e6f6f8;color:var(--ex-brand-ink);transform:translateY(-6px);box-shadow:0 9px 0 var(--ex-brand)}',
      '.ex-t-sort-step .tes-cell.is-pop .ex-tile{animation:tes-pop .32s}',
      '.ex-t-sort-step .tes-idx{text-align:center;font-size:12px;color:var(--ex-muted);font-weight:700;font-variant-numeric:tabular-nums}',
      '.ex-t-sort-step .tes-tag{text-align:center;font-size:11px;font-weight:800;color:var(--ex-brand-ink);min-height:14px;text-transform:uppercase}',
      '.ex-t-sort-step .tes-acts{display:flex;gap:8px;flex-wrap:wrap}',
      '.ex-t-sort-step .tes-acts .ex-btn{flex:1 1 auto}',
      '.ex-t-sort-step .tes-done{font-weight:800;color:var(--ex-ok)}',
      '@media (max-width:420px){.ex-t-sort-step .tes-arr{gap:4px}.ex-t-sort-step .tes-cell .ex-tile{font-size:16px;min-height:52px}}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('sort-step', item, host);
      var a = item.array.slice(), n = a.length, algo = item.algorithm;
      var errors = 0, done = false, pick = [], pop = [];
      var st = { pass: 0, j: 0, swapped: false, i: 1, inf: 0, sup: n - 1, phase: 'mid', mid: -1, comps: 0 };
      var status = h('div', { class: 'tes-status' });
      var arr = h('div', { class: 'tes-arr', style: '--n:' + n });
      var acts = h('div', { class: 'tes-acts' });
      r.appendChild(status); r.appendChild(arr); r.appendChild(acts);

      function bad(el) { errors++; A.sfx('ko'); shake(el || arr); draw(); }
      function good() { A.sfx('ok'); }
      function finish() { done = true; A.sfx('drop'); A.ready(true); draw(); }
      function minFrom(p) { var m = p; for (var k = p + 1; k < n; k++) if (a[k] < a[m]) m = k; return m; }
      function swap(x, y) { var t = a[x]; a[x] = a[y]; a[y] = t; pop = [x, y]; }

      function tapCell(k) {
        if (done) return;
        A.sfx('tap');
        if (algo === 'selection') {
          var idx = pick.indexOf(k);
          if (idx >= 0) { pick.splice(idx, 1); draw(); return; }
          pick.push(k);
          if (pick.length < 2) { draw(); return; }
          var num = function (x, y) { return x - y; };
          var m = minFrom(st.pass), want = [st.pass, m].sort(num), got = pick.slice().sort(num);
          pick = [];
          if (m !== st.pass && want[0] === got[0] && want[1] === got[1]) { swap(st.pass, m); good(); nextSel(); }
          else bad();
        } else if (algo === 'insertion') {
          var v = a[st.i], pos = st.i;
          for (var q = 0; q < st.i; q++) if (a[q] > v) { pos = q; break; }
          if (k > st.i) { bad(); return; }
          if (k === pos) { insertAt(pos); }
          else bad();
        } else if (algo === 'dicho') {
          if (st.phase !== 'mid') return;
          var mid = Math.floor((st.inf + st.sup) / 2);
          if (k === mid) { st.mid = mid; st.phase = 'decide'; st.comps++; good(); draw(); }
          else bad();
        }
      }
      function nextSel() { st.pass++; if (st.pass >= n - 1) finish(); else draw(); }
      function insertAt(pos) {
        var v = a.splice(st.i, 1)[0]; a.splice(pos, 0, v); pop = [pos]; good();
        st.i++; if (st.i >= n) finish(); else draw();
      }
      function act(kind) {
        if (done) return;
        A.sfx('tap');
        if (algo === 'selection' && kind === 'none') {
          if (minFrom(st.pass) === st.pass) { pick = []; good(); nextSel(); } else bad();
        } else if (algo === 'insertion' && kind === 'stay') {
          var v = a[st.i], stay = true;
          for (var q = 0; q < st.i; q++) if (a[q] > v) stay = false;
          if (stay) insertAt(st.i); else bad();
        } else if (algo === 'bubble') {
          var need = a[st.j] > a[st.j + 1];
          if ((kind === 'swap') !== need) { bad(); return; }
          if (need) { swap(st.j, st.j + 1); st.swapped = true; } else pop = [];
          good();
          st.j++;
          if (st.j >= n - 1) {
            if (!st.swapped) { finish(); return; }
            st.pass++; st.j = 0; st.swapped = false;
          }
          draw();
        } else if (algo === 'dicho' && st.phase === 'decide') {
          var x = item.target, m = st.mid, want = a[m] === x ? 'found' : a[m] < x ? 'right' : 'left';
          if (kind !== want) { bad(); return; }
          good();
          if (want === 'found') { finish(); return; }
          if (want === 'right') st.inf = m + 1; else st.sup = m - 1;
          st.phase = 'mid'; st.mid = -1; draw();
        }
      }
      function btn(label, kind, cls) { return h('button', { type: 'button', class: 'ex-btn ' + (cls || 'ex-btn--ghost'), onclick: function () { act(kind); } }, label); }

      function draw() {
        arr.innerHTML = ''; acts.innerHTML = ''; status.innerHTML = '';
        var msg = '';
        a.forEach(function (v, k) {
          var cell = h('div', { class: 'tes-cell' });
          var tag = '';
          if (algo === 'selection') {
            if (k < st.pass || done) cell.classList.add('is-sorted');
            if (pick.indexOf(k) >= 0) cell.classList.add('is-focus');
          } else if (algo === 'bubble') {
            if (!done && (k === st.j || k === st.j + 1)) cell.classList.add('is-focus');
            if (done) cell.classList.add('is-sorted');
          } else if (algo === 'insertion') {
            if (done || k < st.i) cell.classList.add('is-sorted');
            if (!done && k === st.i) { cell.classList.add('is-focus'); cell.classList.remove('is-sorted'); }
          } else if (algo === 'dicho') {
            if (k < st.inf || k > st.sup) cell.classList.add('is-out');
            if (k === st.mid) cell.classList.add('is-focus');
            if (done && k === st.mid) { cell.classList.remove('is-focus'); cell.classList.add('is-sorted'); }
            tag = [k === st.inf && !done ? 'inf' : '', k === st.sup && !done ? 'sup' : ''].filter(Boolean).join('·');
            if (k === st.mid) tag = 'mil';
          }
          if (pop.indexOf(k) >= 0) cell.classList.add('is-pop');
          var b = h('button', { type: 'button', class: 'ex-tile', 'aria-label': 'Case ' + k + ' : ' + v, onclick: function () { tapCell(k); } }, String(v));
          if (algo === 'bubble' || done) b.setAttribute('tabindex', algo === 'bubble' ? '-1' : '0');
          cell.appendChild(b);
          cell.appendChild(h('div', { class: 'tes-idx', text: String(k) }));
          if (algo === 'dicho') cell.appendChild(h('div', { class: 'tes-tag', text: tag }));
          arr.appendChild(cell);
        });
        pop = [];
        if (done) {
          msg = algo === 'dicho' ? 'Trouvé en ' + st.comps + ' comparaisons.' : 'Tableau trié !';
          status.appendChild(h('span', { class: 'tes-done', text: '✓ ' + msg }));
        } else if (algo === 'selection') {
          msg = 'Passe ' + (st.pass + 1) + ' · touche les deux cases à permuter';
          acts.appendChild(btn('Aucune permutation', 'none'));
        } else if (algo === 'bubble') {
          msg = 'Passe ' + (st.pass + 1) + ' · comparaison ' + (st.j + 1) + '/' + (n - 1) + ' : ' + a[st.j] + ' et ' + a[st.j + 1];
          acts.appendChild(btn('Permuter', 'swap', 'tes-brand'));
          acts.appendChild(btn('Laisser', 'keep'));
        } else if (algo === 'insertion') {
          msg = 'i = ' + st.i + ' · où va ' + a[st.i] + ' ? Touche sa place';
          acts.appendChild(btn('Il reste à sa place', 'stay'));
        } else if (algo === 'dicho') {
          if (st.phase === 'mid') msg = 'Cherche ' + item.target + ' · touche la case du milieu (inf = ' + st.inf + ', sup = ' + st.sup + ')';
          else {
            msg = 'T[' + st.mid + '] = ' + a[st.mid] + ' · que fais-tu ?';
            acts.appendChild(btn('Garder la moitié gauche', 'left'));
            acts.appendChild(btn('Trouvé !', 'found', 'tes-brand'));
            acts.appendChild(btn('Garder la moitié droite', 'right'));
          }
        }
        if (!done) status.appendChild(h('span', { text: msg }));
        if (errors) status.appendChild(h('span', { class: 'tes-pill is-ko', text: errors + (errors > 1 ? ' erreurs' : ' erreur') }));
      }
      draw(); A.ready(false);
      return {
        check: function () {
          var ok = done && errors === 0;
          var extra = !done ? 'L\'algorithme n\'est pas terminé.' : errors ? errors + (errors > 1 ? ' erreurs en route.' : ' erreur en route.') : null;
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     5. truth-grid — table de vérité, tableau de Karnaugh, afficheur 7 segments
     ======================================================================== */
  var SEG = { /* afficheur 60 × 100, segments a..g */
    a: 'M14,6 L46,6 L40,12 L20,12 Z', b: 'M48,8 L48,46 L42,41 L42,14 Z', c: 'M48,54 L48,92 L42,86 L42,59 Z',
    d: 'M14,94 L46,94 L40,88 L20,88 Z', e: 'M12,54 L12,92 L18,86 L18,59 Z', f: 'M12,8 L12,46 L18,41 L18,14 Z',
    g: 'M14,50 L20,45 L40,45 L46,50 L40,55 L20,55 Z'
  };
  W.register({
    type: 'truth-grid',
    icon: ICON('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/><path d="M7 7.5v0M17 16.5v0" stroke-width="3"/>'),
    name: 'Grille logique',
    family: FAMILY,
    inspiredBy: 'Tables de vérité et Karnaugh interactifs (Brilliant « Logic »)',
    blurb: 'Touche les cases pour basculer 0 / 1 : table de vérité, Karnaugh ou segments d\'un afficheur.',
    css: baseCss('.ex-t-truth-grid') + '\n' + [
      '.ex-t-truth-grid .tes-g{direction:ltr;max-width:520px;width:100%;font-variant-numeric:tabular-nums}',
      '.ex-t-truth-grid .tes-g>*{min-height:48px;padding:4px}',
      '.ex-t-truth-grid .tes-g .is-head{font-family:' + MONO + ';font-size:14px}',
      '.ex-t-truth-grid .tes-g .is-in{color:var(--ex-muted);font-weight:700}',
      '.ex-t-truth-grid .tes-bit{width:100%;height:100%;min-height:44px;border:0;border-radius:10px;background:rgb(23 46 91 / .05);font:800 20px/1 ' + MONO + ';color:var(--ex-ink);cursor:pointer;transition:background-color .15s,transform .08s}',
      '.ex-t-truth-grid .tes-bit:active{transform:scale(.94)}',
      '.ex-t-truth-grid .tes-bit[data-v="1"]{background:var(--ex-lime);color:var(--ex-navy)}',
      '.ex-t-truth-grid .tes-bit[data-v="0"]{background:#e9edf3;color:var(--ex-navy)}',
      '.ex-t-truth-grid .tes-bit.is-ok{box-shadow:inset 0 0 0 3px var(--ex-ok)}',
      '.ex-t-truth-grid .tes-bit.is-ko{box-shadow:inset 0 0 0 3px var(--ex-red);background:var(--ex-ko-bg);color:var(--ex-ko)}',
      '.ex-t-truth-grid .tes-km .tes-cellw{position:relative;width:100%;height:100%}',
      '.ex-t-truth-grid .tes-km .tes-m{position:absolute;top:2px;right:5px;font-size:10px;color:var(--ex-muted);font-weight:700;pointer-events:none}',
      '.ex-t-truth-grid .tes-km .tes-bit{min-height:58px}',
      '.ex-t-truth-grid .tes-km .tes-bit.g1{box-shadow:inset 0 0 0 4px var(--ex-brand)}',
      '.ex-t-truth-grid .tes-km .tes-bit.g2{outline:3px dashed var(--ex-gold);outline-offset:-9px}',
      '.ex-t-truth-grid .tes-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:700;color:var(--ex-muted)}',
      '.ex-t-truth-grid .tes-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px}',
      '.ex-t-truth-grid .tes-q{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-truth-grid .tes-seg{display:flex;gap:20px;align-items:center;flex-wrap:wrap}',
      '.ex-t-truth-grid .tes-seg svg{width:132px;height:auto;flex:none;background:var(--ex-navy);border-radius:var(--ex-radius);padding:10px;box-shadow:0 3px 0 rgb(23 46 91 / .3)}',
      '.ex-t-truth-grid .tes-seg path{cursor:pointer;transition:fill .15s}',
      '.ex-t-truth-grid .tes-segbits{flex:1 1 200px}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('truth-grid', item, host);
      var marks = null, qSel = null, qMarks = null, cells = [];
      function bitBtn(get, set, label) {
        var b = h('button', { type: 'button', class: 'tes-bit', 'aria-label': label });
        function paint() { var v = get(); b.textContent = v == null ? '?' : String(v); if (v == null) b.removeAttribute('data-v'); else b.setAttribute('data-v', String(v)); }
        b.addEventListener('click', function () { A.sfx('tap'); var v = get(); set(v == null ? 1 : 1 - v); marks = null; update(); });
        b.paint = paint; paint();
        return b;
      }
      var state = {}, updaters = [];
      function update() { updaters.forEach(function (f) { f(); }); A.ready(isReady()); }

      if (item.mode === 'table') {
        var nIn = item.inputs.length, nRows = 1 << nIn, cols = nIn + item.outputs.length;
        item.outputs.forEach(function (o, k) { state[k] = new Array(nRows).fill(null); });
        var g = h('div', { class: 'ex-grid tes-g', style: '--cols:' + cols });
        item.inputs.forEach(function (v) { g.appendChild(h('div', { class: 'is-head', text: v })); });
        item.outputs.forEach(function (o) { g.appendChild(h('div', { class: 'is-head', text: o.name })); });
        for (var rr = 0; rr < nRows; rr++) {
          for (var c = 0; c < nIn; c++) g.appendChild(h('div', { class: 'is-in', text: String((rr >> (nIn - 1 - c)) & 1) }));
          item.outputs.forEach(function (o, k) {
            var row = rr;
            var b = bitBtn(function () { return state[k][row]; }, function (v) { state[k][row] = v; }, o.name + ' ligne ' + (row + 1));
            cells.push({ el: b, k: k, row: row });
            g.appendChild(h('div', null, b));
          });
        }
        r.appendChild(g);
        updaters.push(function () { cells.forEach(function (c) { c.el.paint(); setMark(c.el, marks ? marks[c.k][c.row] : null); }); });
      } else if (item.mode === 'karnaugh') {
        var rv = item.rowVars, cv = item.colVars, rowCodes = rv.length === 1 ? ['0', '1'] : ['00', '01', '11', '10'], colCodes = cv.length === 1 ? ['0', '1'] : ['00', '01', '11', '10'];
        state.k = {};
        var km = h('div', { class: 'ex-grid tes-g tes-km', style: '--cols:' + (colCodes.length + 1) });
        km.appendChild(h('div', { class: 'is-corner', text: rv.join('') + ' \\ ' + cv.join('') }));
        colCodes.forEach(function (cc) { km.appendChild(h('div', { class: 'is-head', text: cc })); });
        rowCodes.forEach(function (rc) {
          km.appendChild(h('div', { class: 'is-head', text: rc }));
          colCodes.forEach(function (cc) {
            var m = parseInt(rc + cc, 2);
            state.k[m] = null;
            var b = bitBtn(function () { return state.k[m]; }, function (v) { state.k[m] = v; }, 'case ' + m);
            cells.push({ el: b, m: m });
            km.appendChild(h('div', null, h('div', { class: 'tes-cellw' }, [b, h('span', { class: 'tes-m', text: String(m) })])));
          });
        });
        r.appendChild(km);
        var legend = h('div', { class: 'tes-legend', hidden: true });
        r.appendChild(legend);
        updaters.push(function () {
          cells.forEach(function (c) {
            c.el.paint(); setMark(c.el, marks ? marks[c.m] : null);
            c.el.classList.remove('g1', 'g2');
          });
          legend.hidden = true;
          if (marks && marks.all && item.groups) {
            legend.innerHTML = '';
            item.groups.forEach(function (gr, gi) {
              cells.forEach(function (c) { if (gr.cells.indexOf(c.m) >= 0) c.el.classList.add('g' + (gi + 1)); });
              legend.appendChild(h('span', null, [h('i', { style: gi === 0 ? 'box-shadow:inset 0 0 0 3px var(--ex-brand)' : 'outline:2px dashed var(--ex-gold);outline-offset:-3px' }), 'Groupement ' + (gi + 1) + ' → ' + gr.term]));
            });
            legend.hidden = false;
          }
        });
      } else if (item.mode === 'segments') {
        var names = 'abcdefg'.split('');
        names.forEach(function (n) { state[n] = 0; });
        var svg = s('svg', { viewBox: '0 0 60 100', role: 'img', 'aria-label': 'Afficheur 7 segments' });
        var segEls = {};
        names.forEach(function (n) {
          var p = s('path', { d: SEG[n], 'data-seg': n, onclick: function () { A.sfx('tap'); state[n] = 1 - state[n]; touched = true; marks = null; update(); } });
          segEls[n] = p; svg.appendChild(p);
          var lbl = { a: [30, 4], b: [54, 28], c: [54, 74], d: [30, 99], e: [6, 74], f: [6, 28], g: [30, 52] }[n];
          svg.appendChild(s('text', { x: lbl[0], y: lbl[1] + 1, 'font-size': '6', 'text-anchor': 'middle', fill: 'rgb(255 255 255 / .55)', 'pointer-events': 'none', text: n }));
        });
        var touched = false;
        var sg = h('div', { class: 'ex-grid tes-g', style: '--cols:7' });
        var segBits = {};
        names.forEach(function (n) { sg.appendChild(h('div', { class: 'is-head', text: n })); });
        names.forEach(function (n) {
          var b = bitBtn(function () { return state[n]; }, function (v) { state[n] = v; touched = true; }, 'segment ' + n);
          segBits[n] = b; sg.appendChild(h('div', null, b));
        });
        r.appendChild(h('div', { class: 'tes-seg' }, [svg, h('div', { class: 'tes-segbits' }, [sg, h('p', { class: 'ex-hint', text: 'Touche un segment de l\'afficheur ou son bit : 1 = allumé.' })])]));
        updaters.push(function () {
          names.forEach(function (n) {
            segEls[n].setAttribute('fill', state[n] ? 'var(--ex-lime)' : 'rgb(255 255 255 / .12)');
            segBits[n].paint(); setMark(segBits[n], marks ? marks[n] : null);
          });
        });
      }
      /* question finale (constat, équation) */
      var qEls = [];
      if (item.then) {
        var q = h('div', { class: 'tes-q' }, [h('p', { class: 'tes-kicker', text: item.then.question })]);
        item.then.options.forEach(function (o, i) {
          var b = h('button', { type: 'button', class: 'ex-tile', dir: 'ltr', onclick: function () { A.sfx('pick'); qSel = i; qMarks = null; update(); } }, o);
          qEls.push(b); q.appendChild(b);
        });
        r.appendChild(q);
        updaters.push(function () { qEls.forEach(function (b, i) { b.classList.toggle('is-selected', qSel === i && qMarks == null); setMark(b, qMarks != null && qSel === i ? qMarks : null); }); });
      }
      function isReady() {
        var full;
        if (item.mode === 'table') full = Object.keys(state).every(function (k) { return state[k].every(function (v) { return v != null; }); });
        else if (item.mode === 'karnaugh') full = Object.keys(state.k).every(function (m) { return state.k[m] != null; });
        else full = touched;
        return full && (!item.then || qSel != null);
      }
      update();
      return {
        check: function () {
          var ok = true;
          if (item.mode === 'table') {
            marks = {};
            item.outputs.forEach(function (o, k) { marks[k] = o.answer.map(function (v, i) { var g2 = state[k][i] === v; if (!g2) ok = false; return g2; }); });
          } else if (item.mode === 'karnaugh') {
            marks = { all: true };
            Object.keys(state.k).forEach(function (m) { var want = item.ones.indexOf(+m) >= 0 ? 1 : 0; marks[m] = state.k[m] === want; if (!marks[m]) { ok = false; marks.all = false; } });
          } else {
            marks = {};
            'abcdefg'.split('').forEach(function (n) { marks[n] = state[n] === item.answer[n]; if (!marks[n]) ok = false; });
          }
          var gridOk = ok;
          if (item.then) { qMarks = qSel === item.then.answer; if (!qMarks) ok = false; }
          update();
          var extra = null;
          if (!gridOk) extra = item.mode === 'segments' ? 'Certains segments sont mal réglés.' : 'Des cases sont fausses.';
          else if (!ok) extra = 'La grille est juste, mais pas la conclusion.';
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     6. logic-circuit — logigramme vivant : bascule les entrées, choisis les portes
     ======================================================================== */
  var GATE_LABEL = { AND: 'ET', OR: 'OU', NAND: 'NAND', NOR: 'NOR', NOT: 'NON', XOR: 'OU-X' };
  function gateEval(type, ins) {
    if (ins.some(function (v) { return v == null; })) return null;
    var a = ins[0], b = ins.length > 1 ? ins[1] : ins[0];
    switch (type) {
      case 'AND': return a & b; case 'OR': return a | b; case 'NAND': return 1 - (a & b);
      case 'NOR': return 1 - (a | b); case 'NOT': return 1 - a; case 'XOR': return a ^ b;
    }
    return null;
  }
  function gateShape(type) {
    var body;
    if (type === 'AND' || type === 'NAND') body = 'M-26,-20 H0 A20,20 0 0 1 0,20 H-26 Z';
    else if (type === 'OR' || type === 'NOR' || type === 'XOR') body = 'M-28,-20 Q-16,0 -28,20 Q6,20 24,0 Q6,-20 -28,-20 Z';
    else if (type === 'NOT') body = 'M-24,-18 L18,0 L-24,18 Z';
    return body;
  }
  W.register({
    type: 'logic-circuit',
    icon: ICON('<path d="M2 8h5M2 16h5"/><path d="M7 5h4a7 7 0 0 1 0 14H7z"/><path d="M18 12h4"/>'),
    name: 'Logigramme vivant',
    family: FAMILY,
    inspiredBy: 'Circuits logiques à manipuler (Brilliant « Computer Science Fundamentals »)',
    blurb: 'Choisis les portes ou les branchements, bascule les interrupteurs et regarde la lampe réagir.',
    css: baseCss('.ex-t-logic-circuit') + '\n' + [
      '.ex-t-logic-circuit .tes-board{background:var(--ex-card);border:2px solid var(--ex-line);border-radius:var(--ex-radius);padding:8px;direction:ltr}',
      '.ex-t-logic-circuit svg{display:block;width:100%;height:auto;max-height:360px;font-family:var(--ex-font);touch-action:manipulation}',
      '.ex-t-logic-circuit .w0{stroke:rgb(23 46 91 / .35);stroke-width:3;fill:none}',
      '.ex-t-logic-circuit .w1{stroke:var(--ex-brand);stroke-width:3.5;fill:none}',
      '.ex-t-logic-circuit .wn{stroke:rgb(23 46 91 / .25);stroke-width:3;fill:none;stroke-dasharray:4 4}',
      '.ex-t-logic-circuit .tes-gate path,.ex-t-logic-circuit .tes-gate circle.bub{fill:var(--ex-card);stroke:var(--ex-navy);stroke-width:2.5}',
      '.ex-t-logic-circuit .tes-gate.is-slot{cursor:pointer}',
      '.ex-t-logic-circuit .tes-gate.is-slot rect{fill:rgb(4 145 165 / .06);stroke:var(--ex-brand);stroke-width:2.5;stroke-dasharray:5 4}',
      '.ex-t-logic-circuit .tes-gate.is-slot.is-sel rect,.ex-t-logic-circuit .tes-gate.is-slot.is-sel path{stroke:var(--ex-brand);stroke-width:3.5}',
      '.ex-t-logic-circuit .tes-gate.is-slot.is-sel rect{fill:rgb(138 255 107 / .25);stroke-dasharray:none}',
      '.ex-t-logic-circuit .tes-gate text{font-size:10px;font-weight:800;fill:var(--ex-navy);pointer-events:none}',
      '.ex-t-logic-circuit .tes-sw{cursor:pointer}',
      '.ex-t-logic-circuit .tes-sw rect{stroke:var(--ex-navy);stroke-width:2}',
      '.ex-t-logic-circuit .tes-sw rect.hit{stroke:none}',
      '.ex-t-logic-circuit .tes-plug{cursor:pointer}',
      '.ex-t-logic-circuit .tes-plug rect{fill:var(--ex-card);stroke:var(--ex-brand);stroke-width:2;stroke-dasharray:3 2}',
      '.ex-t-logic-circuit .tes-plug.is-set rect{stroke-dasharray:none;fill:#e6f6f8}',
      '.ex-t-logic-circuit .tes-plug.is-sel rect{stroke-dasharray:none;stroke-width:3;fill:rgb(138 255 107 / .45)}',
      '.ex-t-logic-circuit .tes-plug rect.hit{stroke:none;fill:transparent}',
      '.ex-t-logic-circuit .tes-plug text{font-size:10px;font-weight:800;fill:var(--ex-brand-ink);pointer-events:none}',
      '.ex-t-logic-circuit .tes-lbl{font-size:13px;font-weight:800;fill:var(--ex-navy)}',
      '.ex-t-logic-circuit .tes-pal{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-logic-circuit .tes-pal .tes-row .ex-chip{min-width:64px}',
      '.ex-t-logic-circuit .tes-board.is-ok{border-color:var(--ex-ok);background:var(--ex-ok-bg)}',
      '.ex-t-logic-circuit .tes-board.is-ko{border-color:var(--ex-red);background:var(--ex-ko-bg)}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('logic-circuit', item, host);
      var C = item.circuit;
      var vals = {}, types = {}, src = {}, selGate = null, selPlug = null, board, touched = {};
      C.inputs.forEach(function (i) { vals[i.id] = 0; });
      C.gates.forEach(function (g) {
        types[g.id] = g.type || null;
        src[g.id] = g.in.map(function (p) { return typeof p === 'string' ? p : null; });
        if (!g.type && selGate == null) selGate = g.id;
      });
      var gateById = {}; C.gates.forEach(function (g) { gateById[g.id] = g; });
      var plugs = [];
      C.gates.forEach(function (g) { g.in.forEach(function (p, k) { if (typeof p !== 'string') plugs.push([g.id, k]); }); });
      if (selGate == null && plugs.length) selPlug = plugs[0];
      function srcLabel(c) { return gateById[c] ? (gateById[c].name || c) : c; }
      function isSelPlug(id, k) { return selPlug && selPlug[0] === id && selPlug[1] === k; }
      function sig(id, env, seen) {
        if (id === '0' || id === 0) return 0;
        if (id === '1' || id === 1) return 1;
        if (id == null) return null;
        if (env.hasOwnProperty(id)) return env[id];
        var g = gateById[id]; if (!g) return null;
        if (seen && seen[id]) return null;           /* boucle sur le chemin courant */
        var path = Object.create(seen || null); path[id] = 1;
        if (!types[id]) return null;
        return gateEval(types[id], src[id].map(function (x) { return sig(x, env, path); }));
      }
      function outPt(id) {
        var inp = C.inputs.filter(function (i) { return i.id === id; })[0];
        if (inp) return [52, inp.y];
        var g = gateById[id], t = types[id];
        var bub = t === 'NAND' || t === 'NOR' || t === 'NOT';
        return [g.x + (t === 'NOT' ? 18 : t && t !== 'AND' && t !== 'NAND' ? 24 : 20) + (bub ? 8 : 0), g.y];
      }
      function pinPt(g, k) { var n = g.in.length; return [g.x - 30, n === 1 ? g.y : g.y + (k === 0 ? -10 : 10)]; }
      var svgBox = h('div', { class: 'tes-board' });
      var pal = h('div', { class: 'tes-pal' });
      r.appendChild(svgBox); r.appendChild(pal);
      r.appendChild(h('p', { class: 'ex-hint', text: 'Touche les interrupteurs pour tester : les fils allumés portent un 1.' }));
      board = svgBox;

      function draw() {
        svgBox.innerHTML = '';
        var svg = s('svg', { viewBox: '0 0 ' + C.w + ' ' + C.h, role: 'img', 'aria-label': 'Logigramme' });
        /* fils */
        C.gates.forEach(function (g) {
          g.in.forEach(function (p, k) {
            var from = src[g.id][k], pin = pinPt(g, k), plug = typeof p !== 'string';
            var end = plug ? pin[0] - 26 : pin[0];
            if (from != null && from !== '0' && from !== '1') {
              var o = outPt(from), v = sig(from, vals);
              var mx = Math.min(end - 8, Math.max(o[0] + 8, (k === 0 ? end - 14 : end - 22)));
              svg.appendChild(s('path', { class: v == null ? 'wn' : 'w' + v, d: 'M' + o[0] + ',' + o[1] + ' H' + mx + ' V' + pin[1] + ' H' + end }));
            }
            if (plug) {
              var cv = from == null ? null : sig(from, vals);
              svg.appendChild(s('path', { class: cv == null ? 'wn' : 'w' + cv, d: 'M' + (pin[0] - 6) + ',' + pin[1] + ' H' + (gateById[g.id] ? g.x - 22 : pin[0]) }));
            } else {
              svg.appendChild(s('path', { class: sig(from, vals) == null ? 'wn' : 'w' + sig(from, vals), d: 'M' + pin[0] + ',' + pin[1] + ' H' + (g.x - 22) }));
            }
          });
        });
        /* sortie vers la lampe */
        var out = sig(C.out, vals), op = outPt(C.out), lx = C.w - 26, ly = gateById[C.out].y;
        svg.appendChild(s('path', { class: out == null ? 'wn' : 'w' + out, d: 'M' + op[0] + ',' + op[1] + ' H' + (lx - 14) }));
        /* portes */
        C.gates.forEach(function (g) {
          var t = types[g.id], slot = !g.type;
          var grp = s('g', { class: 'tes-gate' + (slot ? ' is-slot' : '') + (slot && selGate === g.id ? ' is-sel' : ''), transform: 'translate(' + g.x + ',' + g.y + ')' });
          if (slot) {
            grp.setAttribute('role', 'button'); grp.setAttribute('tabindex', '0');
            grp.setAttribute('aria-label', 'Porte ' + g.id + (t ? ' : ' + GATE_LABEL[t] : ' : à choisir'));
            grp.addEventListener('click', function () { A.sfx('tap'); selGate = g.id; selPlug = null; draw(); });
            grp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selGate = g.id; draw(); } });
          }
          if (!t) {
            grp.appendChild(s('rect', { x: -26, y: -22, width: 52, height: 44, rx: 10 }));
            grp.appendChild(s('text', { x: 0, y: 4, 'text-anchor': 'middle', style: 'font-size:16px', text: '?' }));
          } else {
            if (slot) grp.appendChild(s('rect', { x: -32, y: -26, width: 66, height: 52, rx: 12, style: 'stroke-dasharray:none;opacity:' + (selGate === g.id ? 1 : 0) }));
            grp.appendChild(s('path', { d: gateShape(t) }));
            if (t === 'XOR') grp.appendChild(s('path', { d: 'M-34,-20 Q-22,0 -34,20', style: 'fill:none' }));
            if (t === 'NAND' || t === 'NOR' || t === 'NOT') grp.appendChild(s('circle', { class: 'bub', cx: t === 'NOT' ? 22 : (t === 'NAND' ? 24 : 28), cy: 0, r: 4 }));
            grp.appendChild(s('text', { x: t === 'NOT' ? -8 : -6, y: 4, 'text-anchor': 'middle', text: GATE_LABEL[t] }));
          }
          svg.appendChild(grp);
          /* prises à choisir */
          g.in.forEach(function (p, k) {
            if (typeof p === 'string') return;
            var pin = pinPt(g, k), cur = src[g.id][k];
            var plug = s('g', { class: 'tes-plug' + (cur != null ? ' is-set' : '') + (isSelPlug(g.id, k) ? ' is-sel' : ''), role: 'button', tabindex: '0', 'aria-label': 'Entrée ' + (k + 1) + ' de ' + g.id + ' : ' + (cur == null ? 'à choisir' : srcLabel(cur)), transform: 'translate(' + (pin[0] - 26) + ',' + pin[1] + ')' });
            plug.appendChild(s('rect', { class: 'hit', x: -4, y: -12, width: 30, height: 24, fill: 'transparent' }));
            plug.appendChild(s('rect', { x: 0, y: -9, width: 22, height: 18, rx: 6 }));
            plug.appendChild(s('text', { x: 11, y: 4, 'text-anchor': 'middle', text: cur == null ? '?' : srcLabel(cur) }));
            function pickPlug() { A.sfx('tap'); selPlug = [g.id, k]; selGate = null; draw(); }
            plug.addEventListener('click', pickPlug);
            plug.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPlug(); } });
            svg.appendChild(plug);
          });
          /* nom de la sortie de la porte (X) si elle sert de choix */
          if (g.name) svg.appendChild(s('text', { class: 'tes-lbl', x: outPt(g.id)[0] + 2, y: g.y - 8, style: 'font-size:11px', text: g.name }));
        });
        /* interrupteurs d'entrée */
        C.inputs.forEach(function (i) {
          var v = vals[i.id];
          var sw = s('g', { class: 'tes-sw', role: 'switch', tabindex: '0', 'aria-checked': v ? 'true' : 'false', 'aria-label': 'Entrée ' + i.id, transform: 'translate(0,' + i.y + ')' });
          sw.appendChild(s('text', { class: 'tes-lbl', x: 6, y: 5, text: i.id }));
          sw.appendChild(s('rect', { x: 18, y: -11, width: 34, height: 22, rx: 11, fill: v ? 'var(--ex-lime)' : '#e9edf3' }));
          sw.appendChild(s('circle', { cx: v ? 41 : 29, cy: 0, r: 8, fill: 'var(--ex-navy)' }));
          sw.appendChild(s('rect', { class: 'hit', x: 0, y: -18, width: 56, height: 36, fill: 'transparent' }));
          function tog() { vals[i.id] = 1 - vals[i.id]; A.sfx('tap'); draw(); }
          sw.addEventListener('click', tog);
          sw.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
          svg.appendChild(sw);
        });
        /* lampe */
        svg.appendChild(s('circle', { cx: lx, cy: ly, r: out ? 18 : 0, fill: 'var(--ex-gold)', opacity: '.25' }));
        svg.appendChild(s('circle', { cx: lx, cy: ly, r: 12, fill: out ? 'var(--ex-gold)' : 'var(--ex-card)', stroke: 'var(--ex-navy)', 'stroke-width': 2.5 }));
        svg.appendChild(s('path', { d: 'M' + (lx - 6) + ',' + (ly - 6) + ' L' + (lx + 6) + ',' + (ly + 6) + ' M' + (lx + 6) + ',' + (ly - 6) + ' L' + (lx - 6) + ',' + (ly + 6), stroke: 'var(--ex-navy)', 'stroke-width': 2 }));
        svg.appendChild(s('text', { class: 'tes-lbl', x: lx, y: ly + 30, 'text-anchor': 'middle', text: C.lamp || 'L' }));
        svgBox.appendChild(svg);
        /* palette */
        pal.innerHTML = '';
        var g = selGate && gateById[selGate];
        if (g && !g.type) {
          pal.appendChild(h('p', { class: 'tes-kicker', text: 'Porte ' + (g.label || g.id) + ' : choisis son type' }));
          var row = h('div', { class: 'tes-row' });
          g.palette.forEach(function (t) {
            row.appendChild(h('button', { type: 'button', class: 'ex-chip' + (types[g.id] === t ? ' is-selected' : ''), onclick: function () {
              A.sfx('pick'); types[g.id] = t;
              var next = C.gates.filter(function (x) { return !x.type && !types[x.id]; })[0];
              if (next) selGate = next.id;
              changed();
            } }, GATE_LABEL[t]));
          });
          pal.appendChild(row);
        } else if (selPlug) {
          var pg = gateById[selPlug[0]], pk = selPlug[1], spec = pg.in[pk];
          pal.appendChild(h('p', { class: 'tes-kicker', text: 'Entrée ' + (pk + 1) + ' de la porte ' + (pg.label || pg.name || pg.id) + ' : que branches-tu ?' }));
          var prow = h('div', { class: 'tes-row' });
          spec.choices.forEach(function (c) {
            prow.appendChild(h('button', { type: 'button', class: 'ex-chip' + (src[pg.id][pk] === c ? ' is-selected' : ''), onclick: function () {
              A.sfx('pick'); src[pg.id][pk] = c; touched[pg.id + pk] = 1;
              var next = plugs.filter(function (q) { return src[q[0]][q[1]] == null; })[0];
              if (next) selPlug = next;
              changed();
            } }, srcLabel(c)));
          });
          pal.appendChild(prow);
          if (plugs.length > 1) pal.appendChild(h('p', { class: 'ex-hint', html: 'Une entrée, la sortie <b>X</b> d\'une porte, ou un niveau fixe 0 / 1. Touche une autre prise <b>?</b> du schéma pour la régler.' }));
        }
      }
      function complete() {
        return C.gates.every(function (g) { return types[g.id] && src[g.id].every(function (x) { return x != null; }); });
      }
      function changed() { svgBox.classList.remove('is-ok', 'is-ko'); draw(); A.ready(complete()); }
      draw(); A.ready(complete());
      return {
        check: function () {
          var n = C.inputs.length, ok = complete(), bad = null;
          for (var m = 0; ok && m < (1 << n); m++) {
            var env = {};
            C.inputs.forEach(function (inp, k) { env[inp.id] = (m >> (n - 1 - k)) & 1; });
            if (sig(C.out, env) !== C.target[m]) { ok = false; bad = env; }
          }
          setMark(svgBox, ok);
          var extra = null;
          if (!complete()) extra = 'Le logigramme n\'est pas complet.';
          else if (!ok && bad) extra = 'Pour ' + C.inputs.map(function (i) { return i.id + ' = ' + bad[i.id]; }).join(', ') + ', ta lampe ne donne pas la bonne valeur.';
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     7. base-converter — bits à basculer, lectures décimale / hexadécimale
     ======================================================================== */
  W.register({
    type: 'base-converter',
    icon: ICON('<rect x="2" y="7" width="5" height="10" rx="1.5"/><rect x="9.5" y="7" width="5" height="10" rx="1.5"/><rect x="17" y="7" width="5" height="10" rx="1.5"/><path d="M4.5 10v4M19.5 10v4"/>'),
    name: 'Convertisseur de bases',
    family: FAMILY,
    inspiredBy: 'Cartes binaires « CS Unplugged » · Brilliant « Binary »',
    blurb: 'Allume les bits un à un et regarde la valeur se construire ; lis ensuite l\'hexadécimal.',
    css: baseCss('.ex-t-base-converter') + '\n' + [
      '.ex-t-base-converter .tes-part{display:flex;flex-direction:column;gap:10px;padding:14px;border:2px solid var(--ex-line);border-radius:var(--ex-radius);background:var(--ex-card)}',
      '.ex-t-base-converter .tes-part.is-ok{border-color:var(--ex-ok);background:var(--ex-ok-bg)}',
      '.ex-t-base-converter .tes-part.is-ko{border-color:var(--ex-red);background:var(--ex-ko-bg)}',
      '.ex-t-base-converter .tes-bits{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px 12px;direction:ltr}',
      '.ex-t-base-converter .tes-nib{display:flex;gap:4px;flex-direction:column}',
      '.ex-t-base-converter .tes-nibrow{display:flex;gap:4px}',
      '.ex-t-base-converter .tes-nibcap{text-align:center;font-size:11px;font-weight:800;color:var(--ex-muted);text-transform:uppercase;letter-spacing:.04em}',
      '.ex-t-base-converter .tes-b{display:flex;flex-direction:column;align-items:center;gap:3px;width:38px}',
      '.ex-t-base-converter .tes-b button{width:38px;height:48px;border-radius:10px;border:2px solid var(--ex-line);background:#e9edf3;color:var(--ex-navy);font:800 22px/1 ' + MONO + ';box-shadow:0 3px 0 rgb(23 46 91 / .14);transition:transform var(--ex-press-out),box-shadow var(--ex-press-out),background-color .15s;cursor:pointer}',
      '.ex-t-base-converter .tes-b button:active{transform:translateY(3px);box-shadow:0 0 0 transparent;transition-duration:80ms}',
      '.ex-t-base-converter .tes-b button[data-v="1"]{background:var(--ex-lime);border-color:var(--ex-lime);box-shadow:0 3px 0 #5bcd3f}',
      '.ex-t-base-converter .tes-w{font-size:10px;font-weight:700;color:var(--ex-muted);font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.ex-t-base-converter .tes-read{display:flex;gap:8px;flex-wrap:wrap;direction:ltr;justify-content:flex-end}',
      '.ex-t-base-converter .tes-read span{display:inline-flex;align-items:baseline;gap:6px;padding:4px 12px;border-radius:999px;background:rgb(4 145 165 / .08);color:var(--ex-brand-ink);font-weight:800;font-variant-numeric:tabular-nums}',
      '.ex-t-base-converter .tes-read small{font-size:11px;color:var(--ex-muted);font-weight:700}',
      '.ex-t-base-converter .tes-ops{font:700 20px/1.4 ' + MONO + ';text-align:right;direction:ltr;letter-spacing:.35em;color:var(--ex-ink);border-bottom:2px solid var(--ex-navy);padding-bottom:6px;margin-left:auto}',
      '.ex-t-base-converter .tes-ask{display:flex;flex-direction:column;gap:6px}',
      '.ex-t-base-converter .tes-ask .ex-input{font-family:' + MONO + ';direction:ltr;text-transform:uppercase;max-width:240px}',
      '@media (max-width:420px){.ex-t-base-converter .tes-b{width:34px}.ex-t-base-converter .tes-b button{width:34px;height:46px;font-size:20px}.ex-t-base-converter .tes-bits{gap:8px 8px}}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('base-converter', item, host);
      var parts = item.parts.map(function (p, pi) {
        var st = { bits: new Array(p.bits).fill(0), touched: false, el: null, btns: [], readEl: null };
        var box = h('div', { class: 'tes-part' });
        if (p.label) box.appendChild(h('p', { class: 'tes-kicker', text: p.label }));
        if (p.operands) box.appendChild(h('div', { class: 'tes-ops', html: esc(p.operands[0]) + '<br>+ ' + esc(p.operands[1]) }));
        var bitsBox = h('div', { class: 'tes-bits' });
        var grp = p.group || 4, groups = [], nb = p.bits;
        for (var end = nb; end > 0; end -= grp) groups.unshift([Math.max(0, end - grp), end]);
        groups.forEach(function (gg, gi) {
          var nib = h('div', { class: 'tes-nib' }), row = h('div', { class: 'tes-nibrow' });
          for (var k = gg[0]; k < gg[1]; k++) (function (k) {
            var weight = Math.pow(2, nb - 1 - k);
            var b = h('button', { type: 'button', 'data-v': '0', 'aria-label': (p.labels ? p.labels[k] : 'bit de poids ' + weight) + ' : 0', onclick: function () {
              A.sfx('tap'); st.bits[k] = 1 - st.bits[k]; st.touched = true; box.classList.remove('is-ok', 'is-ko'); paint(); A.ready(isReady());
            } }, '0');
            st.btns[k] = b;
            var cap = p.labels ? p.labels[k] : (p.weights === false ? '' : String(weight));
            row.appendChild(h('div', { class: 'tes-b' }, [b, h('span', { class: 'tes-w', text: cap })]));
          })(k);
          nib.appendChild(row);
          if (p.groupCaps) nib.appendChild(h('div', { class: 'tes-nibcap', text: p.groupCaps[gi] || '' }));
          bitsBox.appendChild(nib);
        });
        box.appendChild(bitsBox);
        st.readEl = h('div', { class: 'tes-read' });
        if (p.show && p.show.length) box.appendChild(st.readEl);
        function paint() {
          st.btns.forEach(function (b, k) { b.textContent = String(st.bits[k]); b.setAttribute('data-v', String(st.bits[k])); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/: [01]$/, ': ' + st.bits[k])); });
          var v = parseInt(st.bits.join(''), 2);
          st.readEl.innerHTML = '';
          (p.show || []).forEach(function (k) {
            if (k === 'dec') st.readEl.appendChild(h('span', null, [h('small', { text: 'décimal' }), String(v)]));
            if (k === 'hex') st.readEl.appendChild(h('span', null, [h('small', { text: 'hexa' }), v.toString(16).toUpperCase()]));
          });
        }
        st.el = box; st.paint = paint; paint();
        r.appendChild(box);
        return st;
      });
      var asks = (item.ask || []).map(function (q, i) {
        var id = item.id + '-ask' + i;
        var inp = h('input', { class: 'ex-input', id: id, type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', dir: 'ltr', placeholder: q.placeholder || '', oninput: function () { setMark(inp, null); A.ready(isReady()); } });
        r.appendChild(h('div', { class: 'tes-ask' }, [h('label', { class: 'tes-kicker', for: id, text: q.label }), inp]));
        return inp;
      });
      function isReady() { return parts.every(function (p) { return p.touched; }) && asks.every(function (i) { return i.value.trim() !== ''; }); }
      function normHex(v) { return String(v).toUpperCase().replace(/\s+/g, '').replace(/^0X/, '').replace(/[H₁₆]+$/, '').replace(/^0+(?=.)/, ''); }
      A.ready(false);
      return {
        check: function () {
          var ok = true, firstBad = null;
          parts.forEach(function (st, i) {
            var good = st.bits.join('') === item.parts[i].target;
            setMark(st.el, good); if (!good) { ok = false; if (firstBad == null) firstBad = i; }
          });
          asks.forEach(function (inp, i) {
            var good = item.ask[i].answer.map(normHex).indexOf(normHex(inp.value)) >= 0;
            setMark(inp, good); if (!good) ok = false;
          });
          var extra = null;
          if (firstBad != null && item.parts.length > 1) extra = 'Revois : ' + (item.parts[firstBad].label || 'la partie ' + (firstBad + 1)) + '.';
          return result(ok, item, extra);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     8. doc-table — documents de gestion à compléter (facture, paie, stock,
        budget, journal en partie double)
     ======================================================================== */
  W.register({
    type: 'doc-table',
    icon: ICON('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 15h7M9 19h4"/>'),
    name: 'Document à compléter',
    family: FAMILY,
    inspiredBy: 'Fiches de gestion des manuels CNP · grilles intelligentes',
    blurb: 'Remplis les cellules vides d\'une facture, d\'une fiche de stock ou d\'une écriture au journal.',
    css: baseCss('.ex-t-doc-table') + '\n' + [
      '.ex-t-doc-table .tes-doc{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-doc-table .tes-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:2px solid var(--ex-line);border-radius:var(--ex-radius);background:var(--ex-card)}',
      '.ex-t-doc-table table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:15px}',
      '.ex-t-doc-table th,.ex-t-doc-table td{padding:6px 10px;border-bottom:1px solid var(--ex-line);text-align:right;white-space:nowrap;height:52px}',
      '.ex-t-doc-table thead th{background:#eef6f8;color:var(--ex-brand-ink);font-size:13px;font-weight:800;height:40px;text-align:center;white-space:normal;min-width:72px}',
      '.ex-t-doc-table tbody th{text-align:left;font-weight:700;color:var(--ex-ink);white-space:normal;min-width:120px}',
      '.ex-t-doc-table tr:last-child>*{border-bottom:0}',
      '.ex-t-doc-table tr.is-total>*{background:#f4f6fa;font-weight:800;border-top:2px solid var(--ex-line)}',
      '.ex-t-doc-table td .ex-input{min-height:44px;padding:6px 8px;font-size:16px;text-align:right;width:7.5em;font-variant-numeric:tabular-nums}',
      '.ex-t-doc-table .tes-acc{min-height:44px;min-width:9em;padding:6px 10px;border:2px dashed rgb(23 46 91 / .3);border-radius:12px;background:#f7f9fc;color:var(--ex-muted);font-weight:700;font-size:14px;text-align:left;cursor:pointer;white-space:normal}',
      '.ex-t-doc-table .tes-acc.is-filled{border-style:solid;color:var(--ex-ink);background:var(--ex-card)}',
      '.ex-t-doc-table .tes-acc.is-focus{border-color:var(--ex-brand);box-shadow:0 0 0 3px rgb(4 145 165 / .18)}',
      '.ex-t-doc-table .tes-acc.is-ok{border-color:var(--ex-ok);background:var(--ex-ok-bg);color:var(--ex-ok)}',
      '.ex-t-doc-table .tes-acc.is-ko{border-color:var(--ex-red);background:var(--ex-ko-bg);color:var(--ex-ko)}',
      '.ex-t-doc-table tr.is-ok>*{background:var(--ex-ok-bg)}',
      '.ex-t-doc-table tr.is-ko>*{background:var(--ex-ko-bg)}',
      '.ex-t-doc-table .tes-bal{display:inline-flex;align-items:center;gap:6px}',
      '.ex-t-doc-table .tes-chips{display:flex;flex-wrap:wrap;gap:8px}',
      '.ex-t-doc-table .tes-q{display:flex;flex-direction:column;gap:8px}',
      '.ex-t-doc-table .tes-scroll{font-size:12px;color:var(--ex-muted);font-weight:600}',
      '@media (min-width:640px){.ex-t-doc-table .tes-scroll{display:none}}',
      '.ex-t-doc-table table.tes-compact{table-layout:fixed}',
      '.ex-t-doc-table table.tes-compact th:first-child{width:40%}',
      '.ex-t-doc-table table.tes-compact th,.ex-t-doc-table table.tes-compact td{padding:6px 5px;white-space:normal}',
      '.ex-t-doc-table table.tes-compact thead th{min-width:0}',
      '.ex-t-doc-table table.tes-compact tbody th{min-width:0}',
      '.ex-t-doc-table table.tes-compact td .ex-input{width:100%;min-width:0;padding:6px;font-size:15px}',
      '.ex-t-doc-table table.tes-compact .tes-acc{width:100%;min-width:0;font-size:13px;padding:6px 8px}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('doc-table', item, host);
      var val = {}, els = {}, focusAcc = null, qSel = null, qMark = null, rowEls = {};
      var totalsEls = [];
      var chipBox = h('div', { class: 'tes-chips' }), chipLbl = h('p', { class: 'tes-kicker', hidden: true });
      item.tables.forEach(function (tb, ti) {
        var doc = h('div', { class: 'tes-doc' });
        if (tb.title) doc.appendChild(h('p', { class: 'tes-kicker', text: tb.title }));
        var wrap = h('div', { class: 'tes-wrap' }), t = h('table', { class: tb.columns && tb.columns.length === 3 ? 'tes-compact' : null });
        if (tb.columns) {
          var hr = h('tr');
          tb.columns.forEach(function (c) { hr.appendChild(h('th', { scope: 'col', text: c })); });
          t.appendChild(h('thead', null, hr));
        }
        var body = h('tbody');
        rowEls[ti] = [];
        tb.rows.forEach(function (row, ri) {
          var tr = h('tr');
          rowEls[ti].push(tr);
          row.forEach(function (cell, ci) {
            var m = typeof cell === 'string' && cell.match(/^\{\{(\w+)\}\}$/);
            var td = h(ci === 0 && !m ? 'th' : 'td', ci === 0 && !m ? { scope: 'row' } : null);
            if (m) {
              var id = m[1], spec = item.blanks[id];
              val[id] = '';
              if (spec.choices) {
                var b = h('button', { type: 'button', class: 'tes-acc', onclick: function () { A.sfx('tap'); focusAcc = id; if (val[id]) val[id] = ''; setMark(b, null); rowMarks(null); paint(); } }, spec.placeholder || 'Choisir…');
                els[id] = b; td.appendChild(b); td.style.textAlign = 'left';
              } else {
                var inp = h('input', { class: 'ex-input', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': (tb.columns ? tb.columns[ci] + ' — ' : '') + (typeof row[0] === 'string' && !/^\{\{/.test(row[0]) ? row[0] : 'ligne ' + (ri + 1)), oninput: function () { val[id] = inp.value; setMark(inp, null); rowMarks(null); paint(); } });
                els[id] = inp; td.appendChild(inp);
              }
            } else td.textContent = typeof cell === 'number' ? fmt(cell) : (cell == null ? '' : cell);
            tr.appendChild(td);
          });
          body.appendChild(tr);
        });
        if (item.totals && item.totals.table === ti) {
          var trT = h('tr', { class: 'is-total' }, [h('th', { scope: 'row', text: item.totals.label || 'Total' })]);
          for (var ci = 1; ci < tb.columns.length; ci++) {
            var td = h('td');
            if (item.totals.cols.indexOf(ci) >= 0) totalsEls.push({ ci: ci, el: td });
            trT.appendChild(td);
          }
          body.appendChild(trT);
        }
        t.appendChild(body); wrap.appendChild(t); doc.appendChild(wrap);
        if (tb.columns && tb.columns.length > 4) doc.appendChild(h('p', { class: 'tes-scroll', text: '↔ Fais glisser le tableau pour voir toutes les colonnes.' }));
        r.appendChild(doc);
      });
      var balEl = h('span', { class: 'tes-pill', hidden: true });
      if (item.totals) r.appendChild(h('div', { class: 'tes-status' }, [h('span', { text: item.totals.hint || 'Partie double : total des débits = total des crédits.' }), balEl]));
      r.appendChild(chipLbl); r.appendChild(chipBox);
      var qEls = [];
      if (item.then) {
        var q = h('div', { class: 'tes-q' }, [h('p', { class: 'tes-kicker', text: item.then.question })]);
        item.then.options.forEach(function (o, i) {
          var b = h('button', { type: 'button', class: 'ex-tile', onclick: function () { A.sfx('pick'); qSel = i; qMark = null; paint(); } }, o);
          qEls.push(b); q.appendChild(b);
        });
        r.appendChild(q);
      }
      var ids = Object.keys(val);
      focusAcc = ids.filter(function (k) { return item.blanks[k].choices; })[0] || null;
      function rowMarks(m) {
        Object.keys(rowEls).forEach(function (ti) { rowEls[ti].forEach(function (tr, ri) { setMark(tr, m && m[ti] ? m[ti][ri] : null); }); });
      }
      function cellNum(cell) {
        var mm = typeof cell === 'string' && cell.match(/^\{\{(\w+)\}\}$/);
        if (mm) { var n = toNum(val[mm[1]]); return isNaN(n) ? 0 : n; }
        return typeof cell === 'number' ? cell : 0;
      }
      function paint() {
        ids.forEach(function (id) {
          var spec = item.blanks[id], el = els[id];
          if (spec.choices) {
            el.textContent = val[id] || spec.placeholder || 'Choisir…';
            el.classList.toggle('is-filled', !!val[id]);
            el.classList.toggle('is-focus', focusAcc === id && !val[id]);
          }
        });
        chipBox.innerHTML = '';
        var spec = focusAcc && item.blanks[focusAcc];
        chipLbl.hidden = !spec;
        if (spec) {
          chipLbl.textContent = spec.bankLabel || 'Comptes';
          spec.choices.forEach(function (c) {
            chipBox.appendChild(h('button', { type: 'button', class: 'ex-chip' + (val[focusAcc] === c ? ' is-selected' : ''), onclick: function () {
              A.sfx('drop'); val[focusAcc] = c; setMark(els[focusAcc], null); rowMarks(null);
              var next = ids.filter(function (k) { return item.blanks[k].choices && !val[k]; })[0];
              focusAcc = next || null; paint();
            } }, c));
          });
        }
        if (item.totals) {
          var tb = item.tables[item.totals.table], sums = {};
          totalsEls.forEach(function (t) {
            var sum = 0; tb.rows.forEach(function (row) { sum += cellNum(row[t.ci]); });
            sums[t.ci] = Math.round(sum * 100) / 100; t.el.textContent = fmt(sums[t.ci]);
          });
          var c = item.totals.cols, eq = sums[c[0]] > 0 && Math.abs(sums[c[0]] - sums[c[1]]) < 0.005;
          balEl.hidden = !(sums[c[0]] > 0 || sums[c[1]] > 0);
          balEl.className = 'tes-pill' + (eq ? ' is-ok' : '');
          balEl.textContent = eq ? '✓ Équilibré' : 'Écart : ' + fmt(Math.round((sums[c[0]] - sums[c[1]]) * 100) / 100);
        }
        qEls.forEach(function (b, i) { b.classList.toggle('is-selected', qSel === i && qMark == null); setMark(b, qMark != null && qSel === i ? qMark : null); });
        A.ready(ids.every(function (k) { return item.blanks[k].optional || String(val[k]).trim() !== ''; }) && (!item.then || qSel != null));
      }
      paint();
      return {
        check: function () {
          var ok = true;
          if (item.unordered != null) {
            /* écriture comptable : lignes comparées comme un ensemble */
            var tb = item.tables[item.unordered], used = [], m = {}; m[item.unordered] = [];
            var exp = item.expectRows.map(function (e) { return e; });
            tb.rows.forEach(function (row, ri) {
              var sig = row.map(function (cell) { var mm = typeof cell === 'string' && cell.match(/^\{\{(\w+)\}\}$/); return mm ? val[mm[1]] : cell; });
              var hit = -1;
              exp.forEach(function (e, ei) {
                if (hit >= 0 || used.indexOf(ei) >= 0) return;
                if (e.every(function (v, k) { return k === 0 ? sig[0] === v : same(sig[k], v, 0.005); })) hit = ei;
              });
              if (hit >= 0) used.push(hit); else ok = false;
              m[item.unordered][ri] = hit >= 0;
            });
            rowMarks(m);
            ids.forEach(function (id) { setMark(els[id], null); });
          } else {
            ids.forEach(function (id) {
              var spec = item.blanks[id], good = spec.choices ? val[id] === spec.answer : same(val[id], spec.answer, spec.tol || 0.005);
              setMark(els[id], good); if (!good) ok = false;
            });
          }
          var gridOk = ok;
          if (item.then) { qMark = qSel === item.then.answer; if (!qMark) ok = false; }
          paint();
          return result(ok, item, !gridOk ? 'Des cellules sont à revoir.' : !ok ? 'Le document est juste, pas la décision.' : null);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     9. case-decision — lire un cas, décider, voir la conséquence
        (skin « ref » : décision d'arbitre en arabe, avec schéma du terrain)
     ======================================================================== */
  function refScene(kind) {
    var svg = s('svg', { viewBox: '0 0 320 180', role: 'img', 'aria-label': kind === 'handball' ? 'Terrain de handball' : 'Terrain de football' });
    svg.appendChild(s('rect', { x: 0, y: 0, width: 320, height: 180, rx: 14, fill: 'var(--ex-brand)', opacity: '.14' }));
    var line = { stroke: 'var(--ex-card)', 'stroke-width': 3, fill: 'none' };
    svg.appendChild(s('rect', { x: 0, y: 0, width: 320, height: 180, rx: 14, fill: 'none', stroke: 'var(--ex-brand)', 'stroke-width': 2, opacity: '.4' }));
    function player(x, y, fill, label) {
      var g = s('g', { transform: 'translate(' + x + ',' + y + ')' });
      g.appendChild(s('circle', { r: 10, fill: fill, stroke: 'var(--ex-card)', 'stroke-width': 2.5 }));
      if (label) g.appendChild(s('text', { y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: 'var(--ex-card)', text: label }));
      svg.appendChild(g);
    }
    function arrow(d, color, dash) {
      svg.appendChild(s('path', { d: d, stroke: color, 'stroke-width': 2.5, fill: 'none', 'stroke-dasharray': dash || null, 'stroke-linecap': 'round' }));
    }
    if (kind === 'handball') {
      svg.appendChild(s('path', Object.assign({ d: 'M70,0 Q70,78 160,78 Q250,78 250,0' }, line, { stroke: 'var(--ex-navy)' })));
      svg.appendChild(s('path', Object.assign({ d: 'M40,0 Q40,112 160,112 Q280,112 280,0' }, line, { 'stroke-dasharray': '8 6', stroke: 'var(--ex-navy)', opacity: '.5' })));
      svg.appendChild(s('rect', { x: 130, y: 0, width: 60, height: 8, fill: 'var(--ex-navy)' }));
      svg.appendChild(s('text', { x: 255, y: 92, 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-navy)', text: '6 m' }));
      player(160, 26, 'var(--ex-gold)', '');
      player(112, 92, 'var(--ex-navy)', '');
      player(214, 96, 'var(--ex-navy)', '');
      player(186, 72, 'var(--ex-red)', '');
      svg.appendChild(s('circle', { cx: 180, cy: 80, r: 6, fill: 'var(--ex-red)', stroke: 'var(--ex-card)', 'stroke-width': 2 }));
      svg.appendChild(s('circle', { cx: 184, cy: 74, r: 15, fill: 'none', stroke: 'var(--ex-gold)', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }));
      svg.appendChild(s('circle', { cx: 200, cy: 60, r: 5, fill: 'var(--ex-card)', stroke: 'var(--ex-navy)', 'stroke-width': 2 }));
      arrow('M200,56 Q185,20 168,8', 'var(--ex-red)', '5 4');
    } else {
      svg.appendChild(s('rect', Object.assign({ x: 90, y: 0, width: 140, height: 46 }, line, { stroke: 'var(--ex-navy)' })));
      svg.appendChild(s('rect', { x: 135, y: 0, width: 50, height: 8, fill: 'var(--ex-navy)' }));
      svg.appendChild(s('line', { x1: 0, y1: 92, x2: 320, y2: 92, stroke: 'var(--ex-gold)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
      player(160, 24, 'var(--ex-gold)', '');
      player(110, 92, 'var(--ex-navy)', '');
      player(236, 104, 'var(--ex-navy)', '');
      player(196, 70, 'var(--ex-red)', '9');
      player(92, 150, 'var(--ex-red)', '');
      svg.appendChild(s('circle', { cx: 104, cy: 140, r: 5, fill: 'var(--ex-card)', stroke: 'var(--ex-navy)', 'stroke-width': 2 }));
      arrow('M108,136 L186,78', 'var(--ex-red)', '5 4');
    }
    return svg;
  }
  W.register({
    type: 'case-decision',
    icon: ICON('<path d="M12 3v5"/><path d="M12 8 6 14M12 8l6 6"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/>'),
    name: 'Cas et décision',
    family: FAMILY,
    inspiredBy: 'Études de cas de gestion · décisions d\'arbitre (vidéo-quiz FIFA / IHF)',
    blurb: 'Lis la situation, prends la décision, découvre sa conséquence.',
    css: baseCss('.ex-t-case-decision') + '\n' + [
      '.ex-t-case-decision .tes-case{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border:2px solid var(--ex-line);border-radius:var(--ex-radius);background:var(--ex-card);box-shadow:inset 4px 0 0 var(--ex-brand)}',
      '.ex-t-case-decision [dir=rtl] .tes-case{box-shadow:inset -4px 0 0 var(--ex-brand)}',
      '.ex-t-case-decision .tes-case p{margin:0;line-height:1.55}',
      '.ex-t-case-decision .tes-case table{border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:14px;width:100%}',
      '.ex-t-case-decision .tes-case th,.ex-t-case-decision .tes-case td{padding:6px 8px;border-bottom:1px solid var(--ex-line);text-align:start}',
      '.ex-t-case-decision .tes-case thead th{color:var(--ex-brand-ink);font-size:12px;text-transform:uppercase;letter-spacing:.04em}',
      '.ex-t-case-decision .tes-scene{border-radius:var(--ex-radius);overflow:hidden;direction:ltr;background:var(--ex-card);border:2px solid var(--ex-line)}',
      '.ex-t-case-decision .tes-scene svg{display:block;width:100%;height:auto}',
      '.ex-t-case-decision .tes-q{display:flex;flex-direction:column;gap:10px}',
      '.ex-t-case-decision .tes-opt{flex-direction:column;align-items:stretch;gap:6px}',
      '.ex-t-case-decision .tes-opt .tes-ot{display:flex;gap:12px;align-items:center}',
      '.ex-t-case-decision .tes-why{font-size:14px;font-weight:600;line-height:1.45;opacity:.95;padding-top:6px;border-top:1px dashed currentColor}',
      '.ex-t-case-decision .tes-crit{font-size:13px;font-weight:700;color:var(--ex-muted)}',
      '.ex-t-case-decision .tes-whistle{display:inline-flex;align-items:center;gap:8px}'
    ].join('\n'),
    items: [],
    mount: function (host, item, api) {
      var A = wrapApi(api), r = root('case-decision', item, host);
      if (item.skin === 'ref' && item.scene) r.appendChild(h('div', { class: 'tes-scene' }, refScene(item.scene)));
      if (item.context) {
        var cx = h('div', { class: 'tes-case' });
        if (item.context.kicker) cx.appendChild(h('p', { class: 'tes-kicker', text: item.context.kicker }));
        if (item.context.text) cx.appendChild(h('p', { html: rich(item.context.text) }));
        if (item.context.table) {
          var t = h('table'), head = item.context.table[0];
          t.appendChild(h('thead', null, h('tr', null, head.map(function (c) { return h('th', { scope: 'col', text: c }); }))));
          t.appendChild(h('tbody', null, item.context.table.slice(1).map(function (row) { return h('tr', null, row.map(function (c, i) { return h(i ? 'td' : 'th', i ? null : { scope: 'row' }, c); })); })));
          cx.appendChild(t);
        }
        if (item.criterion) cx.appendChild(h('p', { class: 'tes-crit', text: L(item, 'Critère : ', 'المعيار : ') + item.criterion }));
        r.appendChild(cx);
      }
      var sel = item.questions.map(function () { return []; }), checked = false, optEls = [];
      item.questions.forEach(function (q, qi) {
        var box = h('div', { class: 'tes-q', role: q.multi ? 'group' : 'radiogroup' });
        var kick = q.kicker || (item.skin === 'ref' ? L(item, 'Ta décision', 'قرار الحَكَم') : L(item, 'Ta décision', 'قرارك'));
        box.appendChild(h('p', { class: 'tes-kicker' }, [kick, q.multi ? ' · ' + L(item, 'choisis ' + q.answer.length + ' réponses', 'اختر ' + q.answer.length + ' إجابات') : '']));
        if (q.q) box.appendChild(h('p', { class: 'ex-hint', html: rich(q.q), style: 'font-size:16px;color:var(--ex-ink);font-weight:700' }));
        optEls[qi] = [];
        q.options.forEach(function (o, oi) {
          var keyTxt = item.lang === 'ar' ? 'أبجده'.charAt(oi) || String(oi + 1) : 'ABCDEF'.charAt(oi);
          var why = h('div', { class: 'tes-why', hidden: true, html: rich(o.why || '') });
          var b = h('button', { type: 'button', class: 'ex-tile tes-opt', role: q.multi ? 'checkbox' : 'radio', 'aria-checked': 'false' }, [
            h('span', { class: 'tes-ot' }, [h('span', { class: 'ex-key', text: keyTxt }), h('span', { html: rich(o.text) })]), why
          ]);
          b.addEventListener('click', function () {
            A.sfx('pick');
            var cur = sel[qi], ix = cur.indexOf(oi);
            if (q.multi) { if (ix >= 0) cur.splice(ix, 1); else { if (cur.length >= q.answer.length) cur.shift(); cur.push(oi); } }
            else sel[qi] = [oi];
            if (checked) { checked = false; }
            paint();
          });
          optEls[qi].push({ b: b, why: why });
          box.appendChild(b);
        });
        r.appendChild(box);
      });
      function paint() {
        item.questions.forEach(function (q, qi) {
          optEls[qi].forEach(function (o, oi) {
            var on = sel[qi].indexOf(oi) >= 0, right = q.answer.indexOf(oi) >= 0;
            o.b.setAttribute('aria-checked', on ? 'true' : 'false');
            o.b.classList.toggle('is-selected', on && !checked);
            setMark(o.b, checked ? (on ? right : (right ? true : null)) : null);
            if (checked && !on && right) o.b.classList.add('is-ok');
            o.why.hidden = !(checked && (on || right) && q.options[oi].why);
          });
        });
        A.ready(item.questions.every(function (q, qi) { return q.multi ? sel[qi].length === q.answer.length : sel[qi].length === 1; }));
      }
      paint();
      return {
        check: function () {
          var ok = item.questions.every(function (q, qi) {
            var a = sel[qi].slice().sort(), b = q.answer.slice().sort();
            return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
          });
          checked = true; paint();
          return result(ok, item);
        },
        destroy: function () { r.remove(); }
      };
    }
  });

  /* ========================================================================
     ITEMS
     ======================================================================== */
  function fr(o) { o.dir = o.dir || 'ltr'; o.lang = o.lang || 'fr'; o.prompt = rich(o.prompt); return o; }
  function ar(o) { o.dir = 'rtl'; o.lang = 'ar'; o.prompt = rich(o.prompt); return o; }

  /* ---- code-parsons ------------------------------------------------------ */
  W.addItems('code-parsons', [
    fr({ id: 'inf-1-parsons-majeur', subject: 'informatique', level: '1ere', chapter: 'Ch. 2 · Python, structure conditionnelle', ref: 'L7462',
      prompt: 'Remets les lignes dans l\'ordre pour afficher « Majeur » ou « Mineur ». Une ligne est en trop.',
      language: 'python', indent: true,
      lines: [
        { code: 'age = int(input("Âge : "))', indent: 0 },
        { code: 'if age >= 18:', indent: 0 },
        { code: 'print("Majeur")', indent: 1 },
        { code: 'else:', indent: 0 },
        { code: 'print("Mineur")', indent: 1 }
      ],
      distractors: [{ code: 'age = input("Âge : ")', why: 'input() renvoie une chaîne : sans int(), la comparaison avec 18 provoque une erreur.' }],
      solution: 'age = int(input("Âge : ")) / if age >= 18: / ··print("Majeur") / else: / ··print("Mineur")',
      feedback: '`input()` renvoie toujours une chaîne : sans `int()`, la comparaison `age >= 18` provoque une erreur. N\'oublie pas l\'indentation sous `if` et `else`.' }),
    fr({ id: 'inf-2ti-parsons-somme', subject: 'informatique', level: '2eme', chapter: 'Ch. 4 · Modules (2ème Technologies de l\'informatique)', ref: 'L8682-8698',
      prompt: 'Construis la fonction qui renvoie la somme des n éléments du tableau T. Attention au piège d\'indentation.',
      language: 'python', indent: true,
      lines: [
        { code: 'def somme(T, n):', indent: 0 },
        { code: 's = 0', indent: 1 },
        { code: 'for i in range(n):', indent: 1 },
        { code: 's = s + T[i]', indent: 2 },
        { code: 'return s', indent: 1 }
      ],
      traps: [{ line: 4, indent: 2, msg: 'Ton return est dans la boucle : la fonction s\'arrêterait au premier tour.' }],
      solution: 'def somme(T, n): / ··s = 0 / ··for i in range(n): / ····s = s + T[i] / ··return s',
      feedback: 'Un `return` dans la boucle arrêterait la fonction dès le premier tour et ne renverrait que T[0]. Le résultat se renvoie *après* la boucle, au niveau de l\'indentation du `for`.' }),
    fr({ id: 'inf-3-parsons-mention', subject: 'informatique', level: '3eme', chapter: 'Modules et structures conditionnelles', ref: 'L10806-10808',
      prompt: 'Range les lignes pour afficher la mention d\'une moyenne m (« Très bien » ≥ 16, « Bien » ≥ 14, sinon « Passable »).',
      language: 'python', indent: true,
      lines: [
        { code: 'if m >= 16:', indent: 0 },
        { code: 'print("Très bien")', indent: 1 },
        { code: 'elif m >= 14:', indent: 0 },
        { code: 'print("Bien")', indent: 1 },
        { code: 'else:', indent: 0 },
        { code: 'print("Passable")', indent: 1 }
      ],
      solution: 'if m >= 16: / ··print("Très bien") / elif m >= 14: / ··print("Bien") / else: / ··print("Passable")',
      feedback: 'L\'ordre des tests compte : en testant d\'abord `m >= 14`, un 17 recevrait « Bien ». On teste du seuil le plus haut au plus bas.' }),
    fr({ id: 'inf-bac-parsons-armstrong', subject: 'informatique', level: 'bac', chapter: 'Nombre d\'Armstrong', ref: 'L12718',
      prompt: 'Une fonction teste si un entier de 3 chiffres est égal à la somme des cubes de ses chiffres (ex. 153 = 1 + 125 + 27). Une ligne est en trop.',
      language: 'python', indent: true,
      lines: [
        { code: 'def armstrong(n):', indent: 0, rank: 0 },
        { code: 'c = n // 100', indent: 1, rank: 1 },
        { code: 'd = n // 10 % 10', indent: 1, rank: 1 },
        { code: 'u = n % 10', indent: 1, rank: 1 },
        { code: 'return n == c**3 + d**3 + u**3', indent: 1, rank: 2 }
      ],
      distractors: [{ code: 'd = n % 100', why: 'n % 100 donne les deux derniers chiffres (53), pas les dizaines.' }],
      solution: 'def armstrong(n): / ··c = n // 100 / ··d = n // 10 % 10 / ··u = n % 10 / ··return n == c**3 + d**3 + u**3',
      feedback: 'n % 100 donne les *deux* derniers chiffres (53), pas les dizaines. Pour isoler les dizaines : on retire les unités (// 10), puis on garde le dernier chiffre (% 10).' }),
    fr({ id: 'algo-3-parsons-recherche', subject: 'algo', level: '3eme', chapter: 'Ch. 3 · Recherche séquentielle sans break', ref: 'L11068',
      prompt: 'Construis la fonction qui renvoie Vrai si x est dans T (n éléments). Une ligne est en trop.',
      language: 'python', indent: true,
      lines: [
        { code: 'def recherche(T, n, x):', indent: 0 },
        { code: 'i = 0', indent: 1 },
        { code: 'while i < n - 1 and T[i] != x:', indent: 1 },
        { code: 'i = i + 1', indent: 2 },
        { code: 'return T[i] == x', indent: 1 }
      ],
      distractors: [{ code: 'if T[i] == x: break', why: 'break est interdit par les conventions officielles.' }],
      solution: 'def recherche(T, n, x): / ··i = 0 / ··while i < n - 1 and T[i] != x: / ····i = i + 1 / ··return T[i] == x',
      feedback: 'La condition d\'arrêt « trouvé » est déjà dans le `while` : pas besoin de `break` (interdit). La borne `n - 1` évite de lire hors du tableau ; le dernier test se fait dans le `return`.' }),
    fr({ id: 'algo-bac-parsons-pgcd', subject: 'algo', level: 'bac', chapter: 'Ch. 5 · PGCD récursif', ref: 'L13724',
      prompt: 'Assemble la fonction récursive qui calcule le PGCD de a et b. Une ligne est en trop.',
      language: 'python', indent: true,
      lines: [
        { code: 'def pgcd(a, b):', indent: 0 },
        { code: 'if b == 0:', indent: 1 },
        { code: 'return a', indent: 2 },
        { code: 'else:', indent: 1 },
        { code: 'return pgcd(b, a % b)', indent: 2 }
      ],
      distractors: [{ code: 'return pgcd(a % b, b)', why: 'dans cet ordre, b ne diminuerait jamais et la récursion ne s\'arrêterait pas.' }],
      solution: 'def pgcd(a, b): / ··if b == 0: / ····return a / ··else: / ····return pgcd(b, a % b)',
      feedback: 'On applique PGCD(a, b) = PGCD(b, a mod b) : le reste devient le *second* argument. Dans l\'ordre inverse, b ne diminuerait jamais et la récursion ne s\'arrêterait pas.' })
  ]);

  /* ---- code-fill --------------------------------------------------------- */
  W.addItems('code-fill', [
    fr({ id: 'inf-1-fill-led', subject: 'informatique', level: '1ere', chapter: 'Ch. 3 · ESP32, faire clignoter une LED', ref: 'L7465',
      prompt: 'Complète le programme MicroPython pour que la LED clignote.',
      code: 'from machine import Pin\nfrom time import sleep\nled = Pin(2, Pin.OUT)\nwhile True:\n    led.value({{b1}})\n    sleep(0.5)\n    led.value(0)\n    sleep(0.5)',
      blanks: { b1: { accept: ['1'], choices: ['1', '0', '2', '0.5'] } },
      solution: 'led.value(1)',
      feedback: '`value(1)` met la broche au niveau haut (LED allumée), `value(0)` l\'éteint. Les deux `sleep(0.5)` donnent un clignotement d\'une seconde par cycle.' }),
    fr({ id: 'inf-2-fill-range', subject: 'informatique', level: '2eme', chapter: 'Traduction en Python', ref: 'L8335',
      prompt: 'Traduis `Pour i de 1 à 10 Faire` en Python : tape la borne qui manque.',
      code: 'for i in range(1, {{b1}}):\n    print(i)',
      blanks: { b1: { accept: ['11'], numeric: true } },
      solution: 'for i in range(1, 11):',
      feedback: 'En Python, la borne de fin de `range` est exclue : pour aller jusqu\'à 10, il faut écrire 11 (convention officielle `range(Début, Fin+1)`).' }),
    fr({ id: 'inf-2ti-fill-repeter', subject: 'informatique', level: '2eme', chapter: 'Ch. 4 · Saisie contrôlée (2ème TI)', ref: 'L8675, L8686-8689',
      prompt: 'L\'algorithme dit : `Répéter Lire(n) Jusqu\'à (n ≥ 5) et (n ≤ 20)`. Python n\'a pas de `Répéter` : complète la condition du `while`.',
      code: 'n = int(input("n = "))\nwhile {{b1}}:\n    n = int(input("n = "))',
      blanks: { b1: { accept: ['not (5 <= n <= 20)', 'n < 5 or n > 20', 'not(5<=n<=20)'], choices: ['not (5 <= n <= 20)', '5 <= n <= 20', 'n < 5 and n > 20', 'n >= 5 or n <= 20'] } },
      solution: 'while not (5 <= n <= 20):  (accepté aussi : n < 5 or n > 20)',
      feedback: '`Répéter… Jusqu\'à` s\'arrête quand la condition devient vraie ; `while` continue *tant que* sa condition est vraie. Il faut donc écrire la négation de la condition d\'arrêt.' }),
    fr({ id: 'inf-3-fill-premier', subject: 'informatique', level: '3eme', chapter: 'Nombre premier', ref: 'L10809',
      prompt: 'Pour n ≥ 2, complète le retour de la fonction `premier`.',
      code: 'def premier(n):\n    d = 2\n    while d <= n // 2 and n % d != 0:\n        d = d + 1\n    return {{b1}}',
      blanks: { b1: { accept: ['d > n // 2'], choices: ['d > n // 2', 'd <= n // 2', 'n % d == 0', 'd == n'] } },
      solution: 'return d > n // 2',
      feedback: 'La boucle s\'arrête soit parce qu\'un diviseur a été trouvé (n % d == 0), soit parce que d a dépassé n // 2. n est premier seulement dans le second cas. Test : n = 9 s\'arrête à d = 3 ≤ 4, donc non premier.' }),
    fr({ id: 'algo-3-fill-enregistrement', subject: 'algo', level: '3eme', chapter: 'Ch. 5 · Enregistrements', ref: 'L11077',
      prompt: 'Complète la déclaration de l\'enregistrement Eleve.',
      code: 'Type\n   Eleve = Enregistrement\n      nom : Chaîne\n      moy : {{b1}}\n   Fin',
      blanks: { b1: { accept: ['Réel', 'Reel'], choices: ['Réel', 'Entier', 'Chaîne', 'Booléen'] } },
      solution: 'moy : Réel',
      feedback: 'Une moyenne a une partie décimale (12,75) : Entier tronquerait la valeur. On accède ensuite au champ par `E.moy`.' }),
    fr({ id: 'algo-bac-fill-pickle', subject: 'algo', level: 'bac', chapter: 'Ch. 1 · Fichier binaire lu jusqu\'à la fin', ref: 'L13687',
      prompt: 'Complète pour que la lecture s\'arrête en fin de fichier binaire.',
      code: 'from pickle import load\ndef afficher(nom):\n    f = open(nom, "rb")\n    fin = False\n    while not fin:\n        try:\n            e = load(f)\n            print(e["nom"], e["moy"])\n        except:\n            fin = {{b1}}\n    f.close()',
      blanks: { b1: { accept: ['True'], choices: ['True', 'False', 'None', 'load(f)'] } },
      solution: 'fin = True',
      feedback: '`load` lève une exception quand il n\'y a plus d\'enregistrement : c\'est la convention officielle pour détecter la fin d\'un fichier binaire. Sans `fin = True`, la boucle tournerait sans fin.' }),
    fr({ id: 'sti-3-fill-sql-where', subject: 'sti', level: '3eme', chapter: 'Ch. 8 · LMD sur une table', ref: 'L11212',
      prompt: 'Table `Eleve(IdEleve, Nom, Classe, Moyenne)`. Complète la requête : noms des élèves de 3SI2 dont la moyenne est au moins 12.',
      code: 'SELECT {{b1}}\nFROM Eleve\nWHERE Classe = \'3SI2\'\n  {{b2}} Moyenne >= 12;',
      blanks: { b1: { accept: ['Nom'], choices: ['Nom', '*', 'Classe', 'Moyenne'] }, b2: { accept: ['AND'], choices: ['AND', 'OR', 'HAVING', 'IN'] } },
      solution: 'SELECT Nom FROM Eleve WHERE Classe = \'3SI2\' AND Moyenne >= 12;',
      feedback: 'Les deux conditions doivent être vraies : AND. Avec OR, tu obtiendrais toute la classe *plus* tous les élèves à 12 ou plus. Les valeurs texte s\'écrivent entre apostrophes.' }),
    fr({ id: 'sti-bac-fill-having', subject: 'sti', level: 'bac', chapter: 'A3 · Jointure et GROUP BY… HAVING', ref: 'L13784',
      prompt: 'Tables `Club(IdClub, NomClub)` et `Inscription(IdEleve#, IdClub#, DateInsc)`. Les clubs qui ont plus de 20 inscrits, avec leur nombre d\'inscrits.',
      code: 'SELECT NomClub, COUNT(*)\nFROM Club, Inscription\nWHERE Club.IdClub = Inscription.IdClub\nGROUP BY Club.IdClub, NomClub\n{{b1}} COUNT(*) > 20;',
      blanks: { b1: { accept: ['HAVING'], choices: ['HAVING', 'WHERE', 'AND', 'ORDER BY'] } },
      solution: '… GROUP BY Club.IdClub, NomClub HAVING COUNT(*) > 20;',
      feedback: 'WHERE filtre les lignes *avant* le regroupement ; HAVING filtre les groupes *après* le calcul de COUNT. Écrire `WHERE COUNT(*) > 20` est une erreur.' }),
    fr({ id: 'inf-bac-eg-fill-pandas', subject: 'informatique', level: 'bac', chapter: 'pandas (Bac Économie et gestion)', ref: 'L14264-14265',
      prompt: 'On veut les ventes de Sousse, de la plus grosse à la plus petite.',
      code: 'import pandas as pd\ndf = pd.read_csv("ventes.csv", sep=";", decimal=",")\nres = df[df["Ville"] == "Sousse"].sort_values(\n    by="Montant", ascending={{b1}})',
      blanks: { b1: { accept: ['False'], choices: ['False', 'True', '"desc"', '0.5'] } },
      solution: 'ascending=False',
      feedback: '`ascending=True` trie du plus petit au plus grand ; pour un tri décroissant, il faut `False`. Le filtre `df[condition]` garde seulement les lignes où la condition est vraie.' }),
    fr({ id: 'tech-bac-fill-iso', subject: 'technologie', level: 'bac', chapter: 'Génie mécanique · Thème 6, code ISO', ref: 'L13445',
      prompt: 'Complète le programme de tournage : dégagement rapide de l\'outil vers X50 Z5.',
      code: '{{b1}} X50 Z5',
      blanks: { b1: { accept: ['G00', 'G0'], choices: ['G00', 'G01', 'G02', 'M03'] } },
      solution: 'G00 X50 Z5',
      feedback: 'G00 = déplacement rapide hors matière ; G01 = interpolation linéaire en travail (avec une avance F). Un G00 dans la matière casse l\'outil.' }),
    fr({ id: 'tech-bac-fill-mikroc', subject: 'technologie', level: 'bac', chapter: 'Génie électrique · Ch. 4, PIC en MikroC', ref: 'L13488-13491',
      prompt: 'RB0 à RB3 en sorties, RB4 à RB7 en entrées : complète la configuration du port B.',
      code: 'void main() {\n  TRISB = {{b1}};   // RB0 à RB3 sorties, RB4 à RB7 entrées\n  PORTB = 0;\n  Lcd_Init();\n  while (1) {\n    N = ADC_Read(0);\n  }\n}',
      blanks: { b1: { accept: ['0xF0', '0XF0', '240', '0b11110000'], choices: ['0xF0', '0x0F', '0xFF', '0x00'] } },
      solution: 'TRISB = 0xF0;',
      feedback: '1 = entrée, 0 = sortie : 1111 0000. RB4 à RB7 sont les broches qui peuvent déclencher l\'interruption « changement d\'état » du port B : il est logique de les garder en entrées.' })
  ]);

  /* ---- trace-table ------------------------------------------------------- */
  W.addItems('trace-table', [
    fr({ id: 'inf-1-trace-affectation', subject: 'informatique', level: '1ere', chapter: 'Ch. 2 · Python, affectations', ref: 'L7462',
      prompt: 'Remplis la table (x, y) après chaque ligne, puis la sortie.',
      code: ['x = 3', 'y = x * 2', 'x = y - 1', 'print(x, y)'], outLine: 4,
      vars: ['x', 'y'],
      rows: [
        { at: 'ligne 1', line: 1, v: [3, null], given: true },
        { at: 'ligne 2', line: 2, v: [3, 6] },
        { at: 'ligne 3', line: 3, v: [5, 6] }
      ],
      output: '5 6',
      solution: '(3, –) → (3, 6) → (5, 6) ; sortie 5 6',
      feedback: 'Une affectation remplace l\'ancienne valeur : à la ligne 3, x prend `y - 1 = 5`, et y garde 6. L\'erreur classique est de croire que y « suit » x automatiquement.' }),
    fr({ id: 'inf-2-trace-pour', subject: 'informatique', level: '2eme', chapter: 'Boucle Pour', ref: 'L8333',
      prompt: 'Exécute l\'algorithme à la main : remplis i et s à chaque tour de boucle.',
      code: ['s ← 0', 'Pour i de 1 à 4 Faire', '    s ← s + i', 'Fin Pour', 'Écrire(s)'], outLine: 5,
      vars: ['i', 's'],
      rows: [
        { at: 'début', line: 1, v: [null, 0], given: true },
        { at: 'tour 1', line: 3, v: [1, 1] },
        { at: 'tour 2', line: 3, v: [2, 3] },
        { at: 'tour 3', line: 3, v: [3, 6] },
        { at: 'tour 4', line: 3, v: [4, 10] }
      ],
      output: '10',
      solution: 'i = 1, s = 1 ; i = 2, s = 3 ; i = 3, s = 6 ; i = 4, s = 10 ; sortie 10',
      feedback: 'La boucle s\'exécute exactement 4 fois (de 1 à 4 inclus). s accumule : chaque tour ajoute la valeur courante de i.' }),
    fr({ id: 'inf-2ti-trace-tantque', subject: 'informatique', level: '2eme', chapter: 'Ch. 3 · Tant que (2ème TI)', ref: 'L8675',
      prompt: 'Exécute l\'algorithme : remplis n et c après chaque tour, puis la sortie.',
      code: ['n ← 125 ; c ← 0', 'Tant que n ≠ 0 Faire', '    n ← n div 10', '    c ← c + 1', 'Fin Tant que', 'Écrire(c)'], outLine: 6,
      vars: ['n', 'c'],
      rows: [
        { at: 'début', line: 1, v: [125, 0], given: true },
        { at: 'tour 1', line: 4, v: [12, 1] },
        { at: 'tour 2', line: 4, v: [1, 2] },
        { at: 'tour 3', line: 4, v: [0, 3] }
      ],
      output: '3',
      solution: '(125, 0) → (12, 1) → (1, 2) → (0, 3) ; sortie 3',
      feedback: 'Chaque division entière par 10 retire le dernier chiffre : l\'algorithme compte les chiffres de n. La condition est testée *avant* chaque tour : pour n = 0, la boucle ne s\'exécuterait pas du tout.' }),
    fr({ id: 'inf-3-trace-euclide', subject: 'informatique', level: '3eme', chapter: 'PGCD par Euclide', ref: 'L9890',
      prompt: 'Trace l\'algorithme d\'Euclide : remplis a, b et r à chaque tour.',
      code: ['a ← 84 ; b ← 36', 'Tant que b ≠ 0 Faire', '    r ← a mod b', '    a ← b', '    b ← r', 'Fin Tant que', 'Écrire(a)'], outLine: 7,
      vars: ['a', 'b', 'r'],
      rows: [
        { at: 'début', line: 1, v: [84, 36, null], given: true },
        { at: 'tour 1', line: 5, v: [36, 12, 12] },
        { at: 'tour 2', line: 5, v: [12, 0, 0] }
      ],
      output: '12',
      solution: '(84, 36, –) → (36, 12, 12) → (12, 0, 0) ; sortie 12',
      feedback: 'PGCD(a, b) = PGCD(b, a mod b). On s\'arrête quand le reste est nul : le dernier diviseur, a, est le PGCD.' }),
    fr({ id: 'algo-3-trace-diagonale', subject: 'algo', level: '3eme', chapter: 'Ch. 4 · Matrices', ref: 'L11072-11073',
      prompt: 'M est une matrice 3 × 3 : lignes [1, 2, 3], [4, 5, 6], [7, 8, 9]. Trace le programme.',
      code: ['s = 0', 'for i in range(3):', '    s = s + M[i][i]', 'print(s)'], outLine: 4,
      vars: ['i', 'M[i][i]', 's'],
      rows: [
        { at: 'début', line: 1, v: [null, null, 0], given: true },
        { at: 'tour 1', line: 3, v: [0, 1, 1] },
        { at: 'tour 2', line: 3, v: [1, 5, 6] },
        { at: 'tour 3', line: 3, v: [2, 9, 15] }
      ],
      output: '15',
      solution: 's : 1 → 6 → 15 ; sortie 15',
      feedback: 'M[i][i] parcourt la diagonale principale (1, 5, 9). Pour l\'autre diagonale, il faudrait M[i][2 - i].' }),
    fr({ id: 'sti-3-trace-js', subject: 'sti', level: '3eme', chapter: 'Ch. 6 · JavaScript', ref: 'L11186-11191',
      prompt: 'Que s\'affiche-t-il dans l\'élément `res` ? Trace la boucle.',
      code: ['let s = 0;', 'for (let i = 1; i <= 5; i += 2) {', '  s += i;', '}', 'document.getElementById("res").innerHTML = s;'], outLine: 5,
      vars: ['i', 's'],
      rows: [
        { at: 'début', line: 1, v: [null, 0], given: true },
        { at: 'tour 1', line: 3, v: [1, 1] },
        { at: 'tour 2', line: 3, v: [3, 4] },
        { at: 'tour 3', line: 3, v: [5, 9] }
      ],
      output: '9',
      solution: 'i = 1 → s = 1 ; i = 3 → s = 4 ; i = 5 → s = 9 ; affichage 9',
      feedback: '`i += 2` fait avancer de 2 : seuls les impairs sont additionnés. `innerHTML` remplace le contenu de l\'élément, contrairement à `document.write` qui écrit dans la page.' }),
    fr({ id: 'inf-bac-trace-chaine', subject: 'informatique', level: 'bac', chapter: 'Chaînes de caractères', ref: 'L12717',
      prompt: 'Trace le programme : pour chaque i, note le caractère ch[i] et la valeur de s.',
      code: ['ch = "BAC2025"', 's = 0', 'for i in range(len(ch)):', '    if ch[i].isdigit():', '        s = s + int(ch[i])', 'print(s)'], outLine: 6,
      vars: ['i', 'ch[i]', 's'], textVals: true,
      rows: [
        { at: 'tour 1', line: 4, v: [0, 'B', 0], given: true },
        { at: 'tour 2', line: 4, v: [1, 'A', 0] },
        { at: 'tour 3', line: 4, v: [2, 'C', 0] },
        { at: 'tour 4', line: 5, v: [3, '2', 2] },
        { at: 'tour 5', line: 5, v: [4, '0', 2] },
        { at: 'tour 6', line: 5, v: [5, '2', 4] },
        { at: 'tour 7', line: 5, v: [6, '5', 9] }
      ],
      output: '9',
      solution: 's passe par 0, 0, 0, 2, 2, 4, 9 ; sortie 9',
      feedback: 'isdigit() est vrai seulement pour les chiffres « 2 », « 0 », « 2 », « 5 ». Il faut convertir chaque caractère avec int() avant de l\'ajouter.' })
  ]);

  /* ---- sort-step --------------------------------------------------------- */
  W.addItems('sort-step', [
    fr({ id: 'inf-3-sort-selection', subject: 'informatique', level: '3eme', chapter: 'Tri par sélection', ref: 'L9891, L10798',
      prompt: 'T = [7, 3, 9, 1, 5]. À chaque passe, touche les deux cases à **permuter** (ou « Aucune permutation »).',
      algorithm: 'selection', array: [7, 3, 9, 1, 5],
      solution: 'Passe 1 : 7 ↔ 1 → [1, 3, 9, 7, 5]. Passe 2 : aucune. Passe 3 : 9 ↔ 5 → [1, 3, 5, 7, 9]. Passe 4 : aucune.',
      feedback: 'À la passe i, on cherche le minimum de la partie non triée et on le place en position i. Une seule permutation par passe au maximum : c\'est ce qui distingue la sélection du tri à bulles.' }),
    fr({ id: 'algo-3-sort-bulles', subject: 'algo', level: '3eme', chapter: 'Ch. 2 · Tri à bulles', ref: 'L11064',
      prompt: 'T = [4, 1, 3, 2]. Joue le tri à bulles : à chaque comparaison de deux voisins, touche « Permuter » ou « Laisser ».',
      algorithm: 'bubble', array: [4, 1, 3, 2],
      solution: 'Passe 1 : permuter, permuter, permuter → [1, 3, 2, 4]. Passe 2 : laisser, permuter, laisser → [1, 2, 3, 4]. Passe 3 : aucune permutation, arrêt.',
      feedback: 'À chaque passe, le plus grand élément « remonte » en fin de tableau comme une bulle. Une passe sans aucune permutation prouve que le tableau est trié : on peut s\'arrêter.' }),
    fr({ id: 'algo-3-sort-dichotomie', subject: 'algo', level: '3eme', chapter: 'Ch. 3 · Recherche dichotomique', ref: 'L11068',
      prompt: 'T = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] (indices 0 à 9). Cherche 23 : à chaque étape, touche la case du milieu, puis la moitié à garder.',
      algorithm: 'dicho', array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23,
      solution: 'mil = 4 → 16 < 23 → inf = 5 ; mil = 7 → 56 > 23 → sup = 6 ; mil = 5 → 23 trouvé en 3 comparaisons.',
      feedback: 'mil = (inf + sup) div 2. Chaque comparaison élimine la moitié restante : pour 10 éléments, 4 comparaisons suffisent toujours. La dichotomie exige un tableau **trié**.' }),
    fr({ id: 'inf-bac-sort-insertion', subject: 'informatique', level: 'bac', chapter: 'Tri par insertion', ref: 'L13634',
      prompt: 'T = [5, 2, 8, 1]. À chaque étape, touche la case où l\'élément courant doit s\'insérer dans la partie déjà triée.',
      algorithm: 'insertion', array: [5, 2, 8, 1],
      solution: 'i = 1 : 2 avant 5 → [2, 5, 8, 1] ; i = 2 : 8 reste ; i = 3 : 1 en tête → [1, 2, 5, 8].',
      feedback: 'Comme pour ranger des cartes en main : on décale vers la droite les éléments plus grands que l\'élément courant, puis on le pose dans le trou.' })
  ]);

  /* ---- truth-grid -------------------------------------------------------- */
  W.addItems('truth-grid', [
    fr({ id: 'tech-1-truth-fonction', subject: 'technologie', level: '1ere', chapter: 'Ch. 5 · Fonctions logiques de base', ref: 'L7429',
      prompt: 'Complète la colonne F pour **F = a·b + c̄** (touche une case : 1, puis 0).',
      mode: 'table', inputs: ['a', 'b', 'c'], outputs: [{ name: 'F', answer: [1, 0, 1, 0, 1, 0, 1, 1] }],
      solution: 'F = 1, 0, 1, 0, 1, 0, 1, 1',
      feedback: 'Quand c = 0, c̄ = 1 et F vaut 1 quels que soient a et b. Quand c = 1, F ne vaut 1 que si a = b = 1 (dernière ligne).' }),
    fr({ id: 'tech-2-truth-demorgan', subject: 'technologie', level: '2eme', chapter: 'Ch. 4 · Théorèmes de De Morgan', ref: 'L8298',
      prompt: 'Complète les colonnes NON(a · b) et ā + b̄ pour les 4 combinaisons, puis conclus.',
      mode: 'table', inputs: ['a', 'b'], outputs: [{ name: 'NON(a·b)', answer: [1, 1, 1, 0] }, { name: 'ā + b̄', answer: [1, 1, 1, 0] }],
      then: { question: 'Que constates-tu ?', options: ['Les deux colonnes sont identiques', 'Les deux colonnes sont opposées', 'Elles ne coïncident que si a = b'], answer: 0 },
      solution: 'NON(a·b) = 1, 1, 1, 0 ; ā + b̄ = 1, 1, 1, 0 : colonnes identiques.',
      feedback: 'Premier théorème de De Morgan : le complément d\'un produit est la somme des compléments. Le second : NON(a + b) = ā · b̄.' }),
    fr({ id: 'tech-2ti-karnaugh', subject: 'technologie', level: '2eme', chapter: 'Ch. 5 · Simplification par Karnaugh (2ème TI)', ref: 'L8615',
      prompt: 'F(a, b, c) vaut 1 pour les combinaisons 0, 2, 4, 5 et 6. Remplis le tableau de Karnaugh (colonnes bc en ordre Gray), puis choisis l\'équation simplifiée.',
      mode: 'karnaugh', rowVars: ['a'], colVars: ['b', 'c'], ones: [0, 2, 4, 5, 6],
      groups: [{ cells: [0, 2, 4, 6], term: 'c̄' }, { cells: [4, 5], term: 'a·b̄' }],
      then: { question: 'Équation simplifiée', options: ['F = c̄ + a·b̄', 'F = c̄ + a·b', 'F = ā·c̄ + a·b̄', 'F = b̄ + c̄'], answer: 0 },
      solution: 'Groupement de 4 (bc = 00 et 10) → c̄ ; groupement de 2 (a = 1, bc = 00 et 01) → a·b̄. F = c̄ + a·b̄.',
      feedback: 'Les colonnes 00 et 10 sont adjacentes (le tableau « se referme » sur ses bords) : c\'est ce qui permet le groupement de 4. Toujours chercher les groupements les plus grands, en puissances de 2.' }),
    fr({ id: 'tech-3-truth-7seg', subject: 'technologie', level: '3eme', chapter: 'Génie électrique · A2, décodeur 7 segments', ref: 'L10752',
      prompt: 'Allume les segments (a, b, c, d, e, f, g) pour afficher le chiffre **2**.',
      mode: 'segments', answer: { a: 1, b: 1, c: 0, d: 1, e: 1, f: 0, g: 1 },
      solution: 'a = 1, b = 1, c = 0, d = 1, e = 1, f = 0, g = 1',
      feedback: 'Le 2 trace le haut (a), la droite du haut (b), le milieu (g), la gauche du bas (e) et le bas (d). Les segments c et f restent éteints.' })
  ]);

  /* ---- logic-circuit ----------------------------------------------------- */
  W.addItems('logic-circuit', [
    fr({ id: 'tech-1-circuit-lampe', subject: 'technologie', level: '1ere', chapter: 'Ch. 5 · Logigramme', ref: 'L7429-7430',
      prompt: '« La lampe L s\'allume si on appuie sur a et b en même temps, ou si on appuie sur c. » Choisis les deux portes du logigramme.',
      circuit: {
        w: 340, h: 190, lamp: 'L',
        inputs: [{ id: 'a', y: 36 }, { id: 'b', y: 92 }, { id: 'c', y: 160 }],
        gates: [
          { id: 'G1', label: '1', x: 150, y: 64, in: ['a', 'b'], palette: ['AND', 'OR', 'NAND', 'NOR'] },
          { id: 'G2', label: '2', x: 250, y: 110, in: ['G1', 'c'], palette: ['AND', 'OR', 'NAND', 'NOR'] }
        ],
        out: 'G2', target: [0, 1, 0, 1, 0, 1, 1, 1]
      },
      solution: 'L = a·b + c : porte 1 = ET (a, b), porte 2 = OU (sortie du ET, c).',
      feedback: '« Et en même temps » donne un ET ; « ou » relie les deux cas par un OU. En schéma à contacts : a et b en série, l\'ensemble en parallèle avec c.' }),
    fr({ id: 'tech-2-circuit-nand', subject: 'technologie', level: '2eme', chapter: 'Ch. 4 · Universalité de la NAND', ref: 'L8299',
      prompt: 'Réalise un ET (a · b) avec deux portes NAND : choisis ce qui se branche sur les entrées de la seconde porte.',
      circuit: {
        w: 340, h: 150, lamp: 'S',
        inputs: [{ id: 'a', y: 45 }, { id: 'b', y: 105 }],
        gates: [
          { id: 'G1', name: 'X', x: 140, y: 75, type: 'NAND', in: ['a', 'b'] },
          { id: 'G2', x: 262, y: 75, type: 'NAND', in: [{ choices: ['G1', 'a', 'b', '0', '1'] }, { choices: ['G1', 'a', 'b', '0', '1'] }] }
        ],
        out: 'G2', target: [0, 0, 0, 1]
      },
      solution: '2 portes : X = a NAND b, puis X NAND X (inverseur).',
      feedback: 'Une NAND dont les deux entrées sont reliées est un inverseur. NAND puis NON donne ET. C\'est pourquoi on dit la NAND « universelle ».' }),
    fr({ id: 'tech-2ti-circuit-nor', subject: 'technologie', level: '2eme', chapter: 'Ch. 4 · Porte NOR (2ème TI)', ref: 'L8611',
      prompt: 'Réalise un inverseur (NON a) avec une seule porte NOR à deux entrées : que branches-tu sur sa seconde entrée ?',
      circuit: {
        w: 300, h: 130, lamp: 'S',
        inputs: [{ id: 'a', y: 55 }],
        gates: [{ id: 'G1', x: 170, y: 65, type: 'NOR', in: ['a', { choices: ['a', '0', '1'] }] }],
        out: 'G1', target: [1, 0]
      },
      solution: 'Relier les deux entrées de la NOR à a (ou mettre une entrée à 0).',
      feedback: 'NOR(a, a) = NON(a + a) = ā. Avec une entrée à 1, la sortie resterait toujours à 0.' })
  ]);

  /* ---- base-converter ---------------------------------------------------- */
  W.addItems('base-converter', [
    fr({ id: 'algo-bac-base-2025', subject: 'algo', level: 'bac', chapter: 'Ch. 5 · Conversions', ref: 'L13726',
      prompt: 'Allume les bits pour écrire **2025** en binaire, puis lis son écriture hexadécimale.',
      parts: [{ bits: 11, target: '11111101001', show: ['dec'] }],
      ask: [{ label: '2025 en hexadécimal', answer: ['7E9'], placeholder: 'ex. 1A3' }],
      solution: '2025₁₀ = 111 1110 1001₂ = 7E9₁₆',
      feedback: '2025 = 1024 + 512 + 256 + 128 + 64 + 32 + 8 + 1. En groupant les bits par 4 depuis la droite : 0111 | 1110 | 1001 → 7 | E | 9.' }),
    fr({ id: 'tech-2ti-base-gray', subject: 'technologie', level: '2eme', chapter: 'Ch. 2 · Binaire, Gray, BCD (2ème TI)', ref: 'L8600-8601',
      prompt: '(1) Écris 13 en binaire sur 4 bits. (2) Convertis ce code en code Gray. (3) Donne le code BCD de 47.',
      parts: [
        { label: '(1) 13 en binaire', bits: 4, target: '1101', show: ['dec'] },
        { label: '(2) Code Gray', bits: 4, target: '1011', weights: false },
        { label: '(3) BCD de 47', bits: 8, target: '01000111', weights: false, groupCaps: ['dizaines', 'unités'] }
      ],
      solution: '(1) 1101 ; (2) 1011 ; (3) 0100 0111',
      feedback: 'Gray : on garde le bit de poids fort, puis chaque bit Gray = OU exclusif de deux bits binaires voisins (1, 1⊕1 = 0, 1⊕0 = 1, 0⊕1 = 1). En BCD, chaque chiffre décimal est codé séparément sur 4 bits.' }),
    fr({ id: 'tech-2ti-base-ascii', subject: 'technologie', level: '2eme', chapter: 'Ch. 2 · Code ASCII (2ème TI)', ref: 'L8602',
      prompt: 'Le code ASCII de « A » est 65. Écris-le en binaire sur 7 bits.',
      parts: [{ bits: 7, target: '1000001', show: ['dec'] }],
      solution: '65 = 1000001',
      feedback: '65 = 64 + 1 → 1000001. Le code 97 (1100001) correspond à « a » minuscule : l\'écart entre majuscule et minuscule vaut 32.' }),
    fr({ id: 'tech-3-base-trisb', subject: 'technologie', level: '3eme', chapter: 'Génie électrique · A4, configuration d\'un port', ref: 'L10765',
      prompt: 'PIC : RB0 et RB1 en sorties, RB2 à RB7 en entrées. Bascule les bits de TRISB (1 = entrée, 0 = sortie) et lis la valeur hexadécimale.',
      parts: [{ bits: 8, target: '11111100', labels: ['RB7', 'RB6', 'RB5', 'RB4', 'RB3', 'RB2', 'RB1', 'RB0'] }],
      ask: [{ label: 'TRISB en hexadécimal', answer: ['FC'], placeholder: '0x…' }],
      solution: 'TRISB = 1111 1100₂ = 0xFC',
      feedback: 'Moyen mnémotechnique : 1 comme « Input », 0 comme « Output ». Le bit 0 (RB0) est à droite.' }),
    fr({ id: 'tech-3-base-addition', subject: 'technologie', level: '3eme', chapter: 'Génie électrique · A2, addition binaire', ref: 'L10751',
      prompt: 'Pose et calcule **1011 + 0110** : allume les bits du résultat.',
      parts: [{ label: 'Résultat', bits: 5, target: '10001', operands: ['1011', '0110'], weights: false, group: 5 }],
      solution: '1011 + 0110 = 10001 (11 + 6 = 17)',
      feedback: '1 + 1 = 10 : on écrit 0 et on retient 1. Le résultat a un bit de plus : c\'est la retenue sortante, qu\'un additionneur 4 bits doit fournir sur une sortie à part.' }),
    fr({ id: 'tech-bac-base-c2', subject: 'technologie', level: 'bac', chapter: 'Génie électrique · Ch. 1, complément à 2', ref: 'L13473',
      prompt: 'Code **−5** en complément à 2 sur 8 bits.',
      parts: [{ bits: 8, target: '11111011', weights: false }],
      solution: '−5 = 11111011',
      feedback: '+5 = 00000101 → on inverse tous les bits (11111010) → on ajoute 1 → 11111011. Vérification : 11111011 + 00000101 = 1 00000000 ; sur 8 bits, il reste 0.' })
  ]);

  /* ---- doc-table --------------------------------------------------------- */
  var ACCOUNTS = ['Achats de marchandises', 'État, TVA déductible', 'Fournisseurs', 'Ventes de marchandises', 'État, TVA collectée', 'Clients', 'Banque'];
  W.addItems('doc-table', [
    fr({ id: 'gest-2-doc-facture', subject: 'gestion', level: '2eme', chapter: 'III · La facture', ref: 'L9215',
      prompt: 'Complète le bas de facture (hors timbre fiscal) : remise 10 %, escompte de règlement 2 %, TVA 19 %.',
      tables: [{ title: 'Bas de facture', columns: ['Libellé', 'Montant (DT)'], rows: [
        ['Montant brut', 2000],
        ['Remise 10 %', '{{rem}}'],
        ['Net commercial', '{{nc}}'],
        ['Escompte 2 %', '{{esc}}'],
        ['Net financier', '{{nf}}'],
        ['TVA 19 %', '{{tva}}'],
        ['Net à payer', '{{nap}}']
      ] }],
      blanks: { rem: { answer: 200 }, nc: { answer: 1800 }, esc: { answer: 36 }, nf: { answer: 1764 }, tva: { answer: 335.16 }, nap: { answer: 2099.16 } },
      solution: 'Remise 200 → net commercial 1 800 ; escompte 36 → net financier 1 764 ; TVA 335,16 → net à payer 2 099,16 DT.',
      feedback: 'Ordre de calcul : réduction commerciale (remise) → réduction financière (escompte, pour paiement rapide) → TVA sur le net financier. Chaque taux s\'applique au résultat de la ligne précédente, pas au brut.' }),
    fr({ id: 'gest-2-doc-journal', subject: 'gestion', level: '2eme', chapter: 'I · Partie double', ref: 'L9196',
      prompt: 'Achat de marchandises à crédit : 1 764 DT hors taxes, TVA 335,16 DT. Choisis les comptes et place les montants au débit ou au crédit.',
      tables: [{ title: 'Journal', columns: ['Compte', 'Débit', 'Crédit'], rows: [
        ['{{a1}}', '{{d1}}', '{{c1}}'],
        ['{{a2}}', '{{d2}}', '{{c2}}'],
        ['{{a3}}', '{{d3}}', '{{c3}}']
      ] }],
      blanks: {
        a1: { choices: ACCOUNTS, placeholder: 'Choisir un compte', bankLabel: 'Comptes' }, a2: { choices: ACCOUNTS, placeholder: 'Choisir un compte', bankLabel: 'Comptes' }, a3: { choices: ACCOUNTS, placeholder: 'Choisir un compte', bankLabel: 'Comptes' },
        d1: { optional: true }, c1: { optional: true }, d2: { optional: true }, c2: { optional: true }, d3: { optional: true }, c3: { optional: true }
      },
      unordered: 0,
      expectRows: [['Achats de marchandises', 1764, null], ['État, TVA déductible', 335.16, null], ['Fournisseurs', null, 2099.16]],
      totals: { table: 0, cols: [1, 2], label: 'Totaux' },
      solution: 'Débit « Achats de marchandises » 1 764 ; Débit « État, TVA déductible » 335,16 ; Crédit « Fournisseurs » 2 099,16.',
      feedback: 'Partie double : total des débits = total des crédits. Le fournisseur devient une ressource (une dette) : on le crédite. La TVA payée à l\'achat est une créance sur l\'État, récupérable.' }),
    fr({ id: 'gest-2-doc-paie', subject: 'gestion', level: '2eme', chapter: 'V · Bulletin de paie', ref: 'L9236',
      prompt: 'Salaire brut 1 200 DT ; cotisation CNSS salariale 7,75 % (taux du programme) ; retenue d\'impôt 85 DT. Complète le bulletin.',
      tables: [{ title: 'Bulletin de paie', columns: ['Élément', 'Montant (DT)'], rows: [
        ['Salaire brut', 1200],
        ['Cotisation CNSS 7,75 %', '{{cnss}}'],
        ['Salaire imposable', '{{imp}}'],
        ['Retenue d\'impôt', 85],
        ['Salaire net', '{{net}}']
      ] }],
      blanks: { cnss: { answer: 93 }, imp: { answer: 1107 }, net: { answer: 1022 } },
      solution: 'CNSS = 93 DT ; salaire imposable = 1 107 DT ; salaire net = 1 022 DT.',
      feedback: 'Le net est ce que reçoit le salarié : brut − cotisations sociales − impôt retenu à la source. Le taux réel de la CNSS a évolué depuis 2005 : l\'item garde celui du programme.' }),
    fr({ id: 'gest-3-doc-cmup', subject: 'gestion', level: '3eme', chapter: 'II · La fonction approvisionnement', ref: 'L11638',
      prompt: 'Stock initial : 200 unités à 10 DT. Entrée : 300 unités à 12 DT. Sortie : 250 unités. Complète la fiche de stock (CMUP avec cumul du stock initial).',
      tables: [{ title: 'Fiche de stock', columns: ['Date', 'Libellé', 'Qté entrée', 'PU entrée', 'Qté sortie', 'Valeur sortie', 'Qté stock', 'CMUP', 'Valeur stock'], rows: [
        ['01/03', 'Stock initial', '', '', '', '', 200, 10, 2000],
        ['05/03', 'Entrée', 300, 12, '', '', '{{q1}}', '{{cmup1}}', '{{v1}}'],
        ['09/03', 'Sortie', '', '', 250, '{{vs}}', '{{q2}}', '{{cmup2}}', '{{v2}}']
      ] }],
      blanks: { q1: { answer: 500 }, cmup1: { answer: 11.2, tol: 0.01 }, v1: { answer: 5600 }, vs: { answer: 2800 }, q2: { answer: 250 }, cmup2: { answer: 11.2, tol: 0.01 }, v2: { answer: 2800 } },
      solution: 'CMUP = (2 000 + 3 600) / 500 = 11,20 DT ; sortie valorisée 2 800 DT ; stock final 250 unités = 2 800 DT.',
      feedback: 'Le CMUP pondère par les quantités : ce n\'est pas (10 + 12) / 2 = 11. Toutes les sorties qui suivent sont valorisées à ce coût moyen.' }),
    fr({ id: 'gest-bac-doc-peps', subject: 'gestion', level: 'bac', chapter: 'Ch. 2 · PEPS et DEPS', ref: 'L14202',
      prompt: 'Stock initial : 100 unités à 10 DT. Entrée : 100 unités à 12 DT. Sortie : 150 unités. Valorise la sortie et le stock final en PEPS, puis en DEPS.',
      tables: [{ title: 'Valorisation', columns: ['Méthode', 'Valeur de la sortie (DT)', 'Stock final (DT)'], rows: [
        ['PEPS', '{{ps}}', '{{pf}}'],
        ['DEPS', '{{ds}}', '{{df}}']
      ] }],
      blanks: { ps: { answer: 1600 }, pf: { answer: 600 }, ds: { answer: 1700 }, df: { answer: 500 } },
      solution: 'PEPS : sortie 100 × 10 + 50 × 12 = 1 600 DT, stock final 50 × 12 = 600 DT. DEPS : sortie 100 × 12 + 50 × 10 = 1 700 DT, stock final 50 × 10 = 500 DT.',
      feedback: 'PEPS : premier entré, premier sorti, on épuise d\'abord le lot le plus ancien. En période de hausse des prix, le PEPS donne le stock final le plus élevé, donc le résultat le plus élevé.' }),
    fr({ id: 'gest-bac-doc-tresorerie', subject: 'gestion', level: 'bac', chapter: 'Ch. 6 · Budget de trésorerie', ref: 'L14225',
      prompt: 'Complète le budget de trésorerie de janvier, puis prends la décision.',
      tables: [{ title: 'Budget de trésorerie — janvier', columns: ['Rubrique', 'Montant (DT)'], rows: [
        ['Trésorerie initiale', 8000],
        ['Encaissements', 50000],
        ['Décaissements', 62000],
        ['Trésorerie finale', '{{tf}}']
      ] }],
      blanks: { tf: { answer: -4000 } },
      then: { question: 'Quelle décision ?', options: [
        'Prévoir un financement à court terme (découvert, escompte d\'effets) ou décaler des décaissements',
        'Ne rien prévoir : la trésorerie de février compensera',
        'Placer l\'excédent de trésorerie'
      ], answer: 0 },
      solution: 'Trésorerie finale = −4 000 DT → prévoir un financement à court terme (découvert, escompte d\'effets) ou décaler des décaissements.',
      feedback: 'La trésorerie finale de janvier est la trésorerie initiale de février. Le budget sert justement à voir ce trou *avant* qu\'il n\'arrive.' })
  ]);

  /* ---- case-decision ----------------------------------------------------- */
  W.addItems('case-decision', [
    fr({ id: 'inf-3l-case-smart', subject: 'informatique', level: '3eme', chapter: 'Enquêtes en ligne (3ème Lettres)', ref: 'L11470',
      prompt: 'Ton club veut lancer une enquête sur la cantine. Quel objectif est SMART ?',
      questions: [{ options: [
        { text: '« Savoir ce que les élèves pensent. »', why: 'Ni chiffre ni date : impossible de savoir quand l\'objectif est atteint.' },
        { text: '« Recueillir l\'avis d\'au moins 100 élèves du lycée sur la cantine avant le 15 décembre. »', why: 'Un public, un chiffre et une échéance : on peut vérifier si c\'est atteint.' },
        { text: '« Améliorer la cantine. »', why: 'Trop vague : rien à mesurer, pas de date.' },
        { text: '« Interroger tout le monde le plus vite possible. »', why: 'Pas de public précis, pas d\'échéance réelle.' }
      ], answer: [1] }],
      solution: 'B',
      feedback: 'SMART = Spécifique, Mesurable, Atteignable, Réaliste, Temporellement défini. B fixe un public (élèves du lycée), un chiffre (100) et une échéance (15 décembre). Les autres n\'ont ni mesure ni date.' }),
    fr({ id: 'eco-3-case-organisation', subject: 'economie', level: '3eme', chapter: 'I.2 · Organisation du travail', ref: 'L11565-11566',
      prompt: 'Quelle mesure relève des nouvelles formes d\'organisation du travail ?',
      context: { text: 'Une usine de câblage automobile constate un absentéisme élevé sur des postes très répétitifs.' },
      questions: [{ options: [
        { text: 'Chronométrer chaque geste pour fixer un temps standard', why: 'Logique de l\'OST de Taylor : la monotonie reste entière.' },
        { text: 'Faire tourner les ouvriers sur plusieurs postes', why: 'Rotation des postes : moins de monotonie, c\'est une nouvelle forme d\'organisation.' },
        { text: 'Allonger la chaîne de montage', why: 'Logique de Ford : les tâches deviennent encore plus parcellaires.' },
        { text: 'Payer uniquement à la pièce', why: 'Un salaire au rendement ne change rien à la répétitivité des postes.' }
      ], answer: [1] }],
      solution: 'B',
      feedback: 'La rotation des postes réduit la monotonie, comme l\'élargissement et l\'enrichissement des tâches. A et C sont dans la logique de l\'OST de Taylor et Ford, qui a justement produit cette lassitude.' }),
    fr({ id: 'eco-bac-case-rse', subject: 'economie', level: 'bac', chapter: 'Ch. 4 · Responsabilité sociale de l\'entreprise', ref: 'L14162',
      prompt: 'Une usine textile du Sahel veut s\'engager dans la RSE. Choisis les deux actions qui en relèvent.',
      questions: [{ multi: true, options: [
        { text: 'Traiter ses eaux de teinture avant rejet', why: 'Préoccupation environnementale volontaire : c\'est de la RSE.' },
        { text: 'Réduire la qualité des tissus pour baisser les coûts', why: 'Aucune préoccupation sociale ou environnementale.' },
        { text: 'Former ses ouvrières et améliorer la sécurité des ateliers', why: 'Préoccupation sociale : c\'est de la RSE.' },
        { text: 'Augmenter les heures supplémentaires non déclarées', why: 'Contraire à la loi : l\'opposé de la RSE.' }
      ], answer: [0, 2] }],
      solution: 'A et C',
      feedback: 'La RSE intègre volontairement des préoccupations environnementales (A) et sociales (C) au-delà des obligations légales. Elle profite aussi à l\'entreprise : image, fidélité des salariés, accès à certains clients.' }),
    fr({ id: 'gest-2-case-fournisseur', subject: 'gestion', level: '2eme', chapter: 'III · Choix du fournisseur', ref: 'L9212',
      prompt: 'Quelle offre choisir ?',
      context: { table: [['Offre', 'Prix unitaire', 'Conditions'], ['A', '50 DT', 'remise 5 %'], ['B', '49 DT', 'sans remise, paiement à 60 jours']] },
      criterion: 'le prix net unitaire le plus bas',
      questions: [{ options: [
        { text: 'Offre A', why: 'Prix net : 50 × 0,95 = 47,50 DT l\'unité.' },
        { text: 'Offre B', why: 'Prix net : 49 DT l\'unité, plus cher que A ; seul le délai de paiement joue pour B.' }
      ], answer: [0] }],
      solution: 'A (47,50 DT contre 49 DT)',
      feedback: 'Compare des prix *nets*. Si le critère était la trésorerie, le délai de 60 jours de B pourrait l\'emporter : la décision dépend toujours du critère fixé.' }),
    fr({ id: 'gest-bac-case-soustraitance', subject: 'gestion', level: 'bac', chapter: 'Ch. 3 · Faire ou faire faire', ref: 'L14207',
      prompt: 'Pour 1 000 pièces, que décider ?',
      context: { text: 'Fabrication interne à 35 DT de coût variable par pièce + 8 000 DT de charges fixes propres à cette fabrication ; sous-traitant à 40 DT la pièce.',
        table: [['Option', 'Coût'], ['Interne', '35 × 1 000 + 8 000'], ['Sous-traitance', '40 × 1 000']] },
      criterion: 'coût le plus bas',
      questions: [{ options: [
        { text: 'Fabriquer en interne', why: 'Coût 43 000 DT : 3 000 DT de plus.' },
        { text: 'Sous-traiter', why: 'Coût 40 000 DT : l\'option la moins chère.' }
      ], answer: [1] }],
      solution: 'Sous-traiter : 40 000 DT contre 43 000 DT.',
      feedback: 'Ne compare que les charges qui disparaîtraient vraiment en sous-traitant (ici les 8 000 DT propres). Les charges fixes communes restent dans les deux cas : les inclure fausserait la décision.' }),
    fr({ id: 'tech-bac-case-couplage', subject: 'technologie', level: 'bac', chapter: 'Génie électrique · Ch. 6, couplage et démarrage', ref: 'L13502, L13507',
      prompt: 'Plaque signalétique du moteur : **400 V / 690 V**. Réseau : **230 V / 400 V**.',
      questions: [
        { kicker: '(1) Couplage en marche normale', options: [
          { text: 'Étoile', why: 'Chaque enroulement ne recevrait que 230 V au lieu de ses 400 V.' },
          { text: 'Triangle', why: 'Chaque enroulement reçoit la tension composée du réseau, 400 V : sa tension nominale.' }
        ], answer: [1] },
        { kicker: '(2) Le démarrage étoile-triangle est-il possible ?', options: [
          { text: 'Oui', why: 'On démarre en étoile (230 V par enroulement), puis on passe en triangle.' },
          { text: 'Non', why: 'Le couplage normal est triangle : c\'est justement la condition du démarrage étoile-triangle.' }
        ], answer: [0] }
      ],
      solution: '(1) Triangle ; (2) Oui.',
      feedback: 'Chaque enroulement supporte la plus petite tension de la plaque (400 V). En triangle, il reçoit la tension composée du réseau, 400 V : c\'est le bon couplage. On peut donc démarrer en étoile (chaque enroulement sous 230 V), ce qui divise le courant et le couple de démarrage par 3.' }),
    ar({ id: 'sport-3-ref-handball', subject: 'sport', level: '3eme', chapter: 'القوانين والتحكيم — كرة اليد', ref: 'L7111',
      prompt: 'مهاجم يستلم الكرة ويضع قدمه داخل منطقة المرمى (خطّ 6 أمتار) قبل أن يسدّد، فتدخل الكرة الشباك. ما قرار الحَكَم؟',
      skin: 'ref', scene: 'handball',
      questions: [{ options: [
        { text: 'هدف صحيح', why: 'لا : قدم المهاجم كانت داخل منطقة المرمى قبل التسديد.' },
        { text: 'إلغاء الهدف ورمية حرّة للفريق المدافع', why: 'منطقة المرمى خاصّة بالحارس.' },
        { text: 'رمية جزاء (7 أمتار) للمهاجمين', why: 'رمية 7 أمتار تُمنح للمهاجم إذا أُضيعت عليه فرصة واضحة بطريقة غير قانونية.' },
        { text: 'رمية تماس', why: 'لا : الكرة لم تخرج من خطّ التماس.' }
      ], answer: [1] }],
      solution: 'ب. إلغاء الهدف ورمية حرّة للفريق المدافع',
      feedback: 'منطقة المرمى خاصّة بالحارس. إذا دخلها لاعب ميدان وهو يمسك الكرة، يُلغى الهدف وتُمنح رمية حرّة للمنافس. أمّا رمية 7 أمتار فتُمنح للمهاجم إذا أُضيعت عليه فرصة تسجيل واضحة بطريقة غير قانونية.' }),
    ar({ id: 'sport-bac-ref-football', subject: 'sport', level: 'bac', chapter: 'القوانين والتحكيم — كرة القدم', ref: 'L7111',
      prompt: 'لحظة التمريرة، كان المهاجم أقرب إلى خطّ المرمى من الكرة ومن آخر مدافع، ثمّ استلم الكرة وشارك في اللعب. ما القرار؟',
      skin: 'ref', scene: 'football',
      questions: [{ options: [
        { text: 'اللعب يستمرّ : لا مخالفة', why: 'لا : كان في موقف تسلّل لحظة التمريرة ثمّ شارك في اللعب.' },
        { text: 'تسلّل : ركلة حرّة غير مباشرة للفريق المدافع من مكان المخالفة', why: 'الموقف يُقدَّر لحظة لمس الكرة من الزميل.' },
        { text: 'ضربة جزاء للفريق المهاجم', why: 'لا : لم يرتكب المدافعون أيّ مخالفة.' },
        { text: 'إنذار للمهاجم وركلة حرّة مباشرة', why: 'التسلّل لا يُعاقَب بإنذار، والركلة غير مباشرة.' }
      ], answer: [1] }],
      solution: 'تسلّل : ركلة حرّة غير مباشرة للفريق المدافع من مكان المخالفة.',
      feedback: 'يُقدَّر التسلّل لحظة لمس الكرة من الزميل، لا لحظة الاستلام. الوجود في موقف تسلّل وحده ليس مخالفة : يجب أن يشارك اللاعب في اللعب.' })
  ]);

  /* ========================================================================
     Items pour les types génériques du shell
     ======================================================================== */
  if (typeof W.addItems === 'function') {
    W.addItems('mcq', [
      fr({ id: 'inf-3-mcq-sequentielle', subject: 'informatique', level: '3eme', chapter: 'Recherche séquentielle', ref: 'L10798',
        prompt: 'Dans un tableau non trié de N éléments, combien de comparaisons fait la recherche séquentielle au pire ?',
        options: ['1', 'N/2', 'N', 'log₂ N'], answer: 2,
        feedback: 'Au pire, l\'élément est le dernier ou absent : il faut tout parcourir. log₂ N n\'est possible qu\'avec la dichotomie, sur un tableau trié.' }),
      ar({ id: 'sport-bac-mcq-sarcomere', subject: 'sport', level: 'bac', chapter: 'فيزيولوجيا الجهد — التقلّص العضلي', ref: 'L14342',
        prompt: 'أثناء تقلّص الليف العضلي، أيّ أجزاء القُسَيْم العضلي (sarcomère) يقصر طوله ؟',
        options: ['الشريط الداكن A وحده', 'الشريط الفاتح I والمنطقة H', 'خيوط الأكتين', 'خيوط الميوزين'], answer: 1,
        feedback: 'الخيوط لا تقصر بل تنزلق : تنزلق خيوط الأكتين بين خيوط الميوزين، فيقصر الشريط I والمنطقة H، ويبقى طول الشريط A ثابتًا.' })
    ]);
    W.addItems('bucket', [
      fr({ id: 'gest-3-bucket-bilan', subject: 'gestion', level: '3eme', chapter: 'VI · Le bilan comptable', ref: 'L11677',
        prompt: 'Range chaque poste : Actif ou Passif.',
        buckets: ['Actif', 'Passif'],
        cards: [
          { text: 'Matériel de transport', bucket: 'Actif' }, { text: 'Capital social', bucket: 'Passif' },
          { text: 'Stock de marchandises', bucket: 'Actif' }, { text: 'Emprunt bancaire', bucket: 'Passif' },
          { text: 'Clients', bucket: 'Actif' }, { text: 'Fournisseurs', bucket: 'Passif' },
          { text: 'Banque (solde débiteur)', bucket: 'Actif' }, { text: 'Réserves', bucket: 'Passif' }
        ],
        feedback: 'L\'actif = ce que l\'entreprise possède ou ce qu\'on lui doit (emplois). Le passif = l\'origine des fonds : propres (capital, réserves) ou empruntés (dettes).' }),
      fr({ id: 'eco-2-bucket-secteurs', subject: 'economie', level: '2eme', chapter: 'II.1 · Secteurs d\'activité', ref: 'L9121',
        prompt: 'Range chaque activité dans son secteur.',
        buckets: ['Primaire', 'Secondaire', 'Tertiaire'],
        cards: [
          { text: 'Oléiculture', bucket: 'Primaire' }, { text: 'Cimenterie', bucket: 'Secondaire' }, { text: 'Banque', bucket: 'Tertiaire' },
          { text: 'Pêche', bucket: 'Primaire' }, { text: 'Hôtel', bucket: 'Tertiaire' }, { text: 'Usine textile', bucket: 'Secondaire' }
        ],
        feedback: 'Primaire : exploiter les ressources naturelles. Secondaire : les transformer. Tertiaire : rendre des services.' })
    ]);
    W.addItems('match-pairs', [
      ar({ id: 'sport-3-match-filieres', subject: 'sport', level: '3eme', chapter: 'فيزيولوجيا الجهد — أنظمة إنتاج الطاقة',
        prompt: 'اربط كلّ نظام لإنتاج الطاقة بالجهد الذي يغلب فيه.',
        pairs: [['النظام اللاهوائي اللاحمضي (ATP-CP)', 'عَدْوُ 100 م'], ['النظام اللاهوائي الحمضي (اللبني)', 'سباق 400 م'], ['النظام الهوائي', 'سباق 5 000 م']],
        feedback: 'كلّما طال الجهد وقلّت شدّته، زاد دور النظام الهوائي. الأنظمة الثلاثة تعمل معًا، لكنّ أحدها يغلب حسب مدّة الجهد وشدّته.' }),
      fr({ id: 'eco-3-match-marches', subject: 'economie', level: '3eme', chapter: 'III.2 · Structures de marché', ref: 'L11609-11612',
        prompt: 'Relie chaque structure de marché à sa définition.',
        pairs: [
          ['CPP', 'nombreux vendeurs, produit homogène, transparence'],
          ['Monopole', 'un seul vendeur face à de nombreux acheteurs'],
          ['Oligopole', 'quelques grands vendeurs (opérateurs de téléphonie)'],
          ['Concurrence monopolistique', 'nombreux vendeurs de produits différenciés par leur marque']
        ],
        feedback: 'En oligopole, chaque firme surveille les autres : elles s\'entendent ou se livrent une rivalité. En concurrence monopolistique, la marque donne un petit pouvoir de fixer le prix.' })
    ]);
    W.addItems('order-steps', [
      ar({ id: 'sport-3-order-echauffement', subject: 'sport', level: '3eme', chapter: 'التدريب وحمولة الجهد — الإحماء',
        prompt: 'رتّب مراحل الإحماء.',
        steps: ['جري خفيف', 'حركات مفصلية وتمطيط حركي', 'تمارين خاصّة بالاختصاص', 'تسارعات قصيرة'],
        feedback: 'يرفع الإحماء حرارة العضلات ونبض القلب تدريجيًّا، من العامّ إلى الخاصّ ومن الخفيف إلى الشديد. التسارعات تأتي في الأخير، حين يكون الجسم جاهزًا.' }),
      fr({ id: 'gest-2-order-achat', subject: 'gestion', level: '2eme', chapter: 'III · Processus d\'achat', ref: 'L9211-9215',
        prompt: 'Remets les étapes du processus d\'achat dans l\'ordre.',
        steps: ['Demande d\'achat', 'Consultation des fournisseurs', 'Choix du fournisseur', 'Bon de commande', 'Réception (bon de livraison)', 'Règlement de la facture'],
        feedback: 'On ne règle qu\'après avoir contrôlé la réception (quantités, qualité) et rapproché la facture du bon de commande.' })
    ]);
    W.addItems('cloze', [
      fr({ id: 'inf-2es-cloze-tableur', subject: 'informatique', level: '2eme', chapter: 'VI · Tableur (2ème Économie et services)', ref: 'L9355',
        prompt: 'Ventes en B2:B6. Complète les formules (syntaxe française).',
        mode: 'bank',
        text: 'Total en B7 : =[[SOMME]](B2:B6). Part de B2 dans le total, à recopier jusqu\'en C6 : =B2/[[$B$7]]',
        bank: ['B7', 'MOYENNE'],
        feedback: 'En recopiant vers le bas, B2 devient B3, B4… (référence relative), mais le total doit rester B7 : les $ le figent (référence absolue). Sans eux, C3 diviserait par B8, une cellule vide.' })
    ]);
    W.addItems('numeric', [
      fr({ id: 'gest-3-num-alerte', subject: 'gestion', level: '3eme', chapter: 'II · Stock d\'alerte', ref: 'L11639',
        prompt: 'Consommation : 40 unités par jour ; délai de livraison : 5 jours ; stock de sécurité : 100 unités. Stock d\'alerte ?',
        answer: 300, tolerance: 0, unit: 'unités',
        feedback: 'Quand le stock descend à 300, on commande : pendant les 5 jours de livraison, on consommera 200 unités et il restera la sécurité de 100.' }),
      ar({ id: 'sport-bac-num-karvonen', subject: 'sport', level: 'bac', chapter: 'التدريب وحمولة الجهد — معادلة كارفونين',
        prompt: 'تلميذ عمره 17 سنة، نبضه في الراحة 63 ن/د. ما نبض القلب المستهدف لحصّة بشدّة 70 % ؟ (FCmax = 220 − العمر)',
        answer: 161, tolerance: 1, unit: 'ن/د',
        feedback: 'FCmax = 203 ؛ احتياطي القلب = 203 − 63 = 140 ؛ FC المستهدف = 63 + 0,7 × 140 = 161 ن/د. طريقة كارفونين تطبّق النسبة على احتياطي القلب لا على النبض الأقصى وحده.' }),
      fr({ id: 'tech-bac-num-embrayage', subject: 'technologie', level: 'bac', chapter: 'Génie mécanique · Thème 4, embrayage à friction', ref: 'L13412',
        prompt: 'Embrayage à disque : 2 surfaces de friction, f = 0,3, effort presseur F = 1 000 N, rayon moyen 80 mm. Couple transmissible ?',
        answer: 48, tolerance: 0.5, unit: 'N·m',
        feedback: 'C = n · f · F · Rmoy = 2 × 0,3 × 1 000 × 0,08 = 48 N·m. Un disque pris entre volant et plateau offre 2 surfaces de friction. Au-delà de 48 N·m, l\'embrayage patine : il protège aussi la transmission.' })
    ]);
  }
})();
