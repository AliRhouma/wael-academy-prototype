/* ==========================================================================
   kit/maths-sciences.js — maths, physique-chimie, SVT
   Types: param-graph · slider-sim · graph-read · number-line · predict-reveal
          balance-eq · punnett-grid · label-diagram · vector-draw
   Items come from docs/exercises/research/maths.md and sciences.md (answers and
   feedback kept). Maths is written in Unicode / HTML, no KaTeX. Every figure is
   drawn in SVG, left to right even inside an Arabic page.
   Item shapes are documented above each register() call.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.WaelEx) { console.warn('[maths-sciences] core.js missing'); return; }
  var U = WaelEx.util, h = U.h, S = U.svg;
  var fmt = U.fmt;

  /* ------------------------------------------------------------ helpers */
  function sgnTerm(c, body, first) {
    // "2x²", "− 3x", "+ 1" ; skips zero terms; 1·x → x
    if (Math.abs(c) < 1e-12) return '';
    var abs = Math.abs(c), s = '';
    var num = (abs === 1 && body) ? '' : fmt(abs, 2);
    if (first) s = (c < 0 ? '−' : '') + num + body;
    else s = (c < 0 ? ' − ' : ' + ') + num + body;
    return s;
  }
  function poly(terms) {
    var out = '', first = true;
    terms.forEach(function (t) { var s = sgnTerm(t[0], t[1], first); if (s) { out += s; first = false; } });
    return out || '0';
  }
  function fmtPi4(a) {
    var k = Math.round(a / (Math.PI / 4));
    if (k === 0) return '0';
    var map = { 1: 'π/4', 2: 'π/2', 3: '3π/4', 4: 'π' };
    return (k < 0 ? '−' : '') + map[Math.abs(k)];
  }
  function svgPoint(svgEl, clientX, clientY) {
    var pt = svgEl.createSVGPoint(); pt.x = clientX; pt.y = clientY;
    var m = svgEl.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    var r = pt.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  }
  /* plot frame: axes, grid, ticks. o = { w, h, xmin, xmax, ymin, ymax, xStep, yStep, xLabel, yLabel, xFmt, yFmt } */
  function plot(o) {
    var W = o.w || 360, H = o.h || 260;
    var pl = o.padL != null ? o.padL : 36, pr = 14, pt = 14, pb = o.padB != null ? o.padB : 30;
    function X(x) { return pl + (x - o.xmin) / (o.xmax - o.xmin) * (W - pl - pr); }
    function Y(y) { return pt + (o.ymax - y) / (o.ymax - o.ymin) * (H - pt - pb); }
    function ix(px) { return o.xmin + (px - pl) / (W - pl - pr) * (o.xmax - o.xmin); }
    function iy(py) { return o.ymax - (py - pt) / (H - pt - pb) * (o.ymax - o.ymin); }
    var root = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ex-svg ms-plot', role: 'img', 'aria-label': o.aria || 'graphique' });
    var back = S('g', { class: 'ms-back' }), grid = S('g', { class: 'ms-grid' }), axes = S('g', { class: 'ms-axes' }), layer = S('g'), top = S('g');
    root.appendChild(back); root.appendChild(grid); root.appendChild(axes); root.appendChild(layer); root.appendChild(top);
    var x0 = (o.xmin <= 0 && o.xmax >= 0 && !o.axisAtEdge) ? X(0) : X(o.xmin);
    var y0 = (o.ymin <= 0 && o.ymax >= 0 && !o.axisAtEdge) ? Y(0) : Y(o.ymin);
    var xs = o.xStep || 1, ys = o.yStep || 1;
    var xf = o.xFmt || function (v) { return fmt(v, 2); }, yf = o.yFmt || function (v) { return fmt(v, 2); };
    var v;
    for (v = Math.ceil(o.xmin / xs) * xs; v <= o.xmax + 1e-9; v += xs) {
      grid.appendChild(S('line', { x1: X(v), x2: X(v), y1: Y(o.ymin), y2: Y(o.ymax) }));
      if (Math.abs(X(v) - x0) > 1 || o.axisAtEdge || !(o.xmin <= 0 && o.xmax >= 0)) {
        if (!o.hideXTicks) axes.appendChild(S('text', { x: X(v), y: Math.min(y0 + 15, H - 4), 'text-anchor': 'middle', class: 'ms-tick', text: xf(v) }));
      }
    }
    for (v = Math.ceil(o.ymin / ys) * ys; v <= o.ymax + 1e-9; v += ys) {
      grid.appendChild(S('line', { x1: X(o.xmin), x2: X(o.xmax), y1: Y(v), y2: Y(v) }));
      if (Math.abs(Y(v) - y0) > 1 || o.axisAtEdge || !(o.ymin <= 0 && o.ymax >= 0)) {
        if (!o.hideYTicks) axes.appendChild(S('text', { x: Math.max(x0 - 5, 12), y: Y(v) + 4, 'text-anchor': 'end', class: 'ms-tick', text: yf(v) }));
      }
    }
    axes.appendChild(S('line', { x1: X(o.xmin), x2: X(o.xmax) + 6, y1: y0, y2: y0, class: 'ms-axis', 'marker-end': '' }));
    axes.appendChild(S('line', { x1: x0, x2: x0, y1: Y(o.ymin), y2: Y(o.ymax) - 6, class: 'ms-axis' }));
    axes.appendChild(S('path', { d: 'M' + (X(o.xmax) + 8) + ' ' + y0 + ' l-7 -4 v8 z', class: 'ms-arrow' }));
    axes.appendChild(S('path', { d: 'M' + x0 + ' ' + (Y(o.ymax) - 8) + ' l-4 7 h8 z', class: 'ms-arrow' }));
    if (o.xmin <= 0 && o.xmax >= 0 && o.ymin <= 0 && o.ymax >= 0 && !o.axisAtEdge && !o.hideO) axes.appendChild(S('text', { x: x0 - 5, y: y0 + 14, 'text-anchor': 'end', class: 'ms-tick', text: '0' }));
    if (o.xLabel) axes.appendChild(S('text', { x: X(o.xmax), y: y0 - 7, 'text-anchor': 'end', class: 'ms-axlabel', text: o.xLabel }));
    if (o.yLabel) axes.appendChild(S('text', { x: x0 + 7, y: Y(o.ymax) + 4, 'text-anchor': 'start', class: 'ms-axlabel', text: o.yLabel }));
    return { svg: root, back: back, layer: layer, top: top, X: X, Y: Y, ix: ix, iy: iy, W: W, H: H, pl: pl, pr: pr, pt: pt, pb: pb, o: o };
  }
  function curvePath(P, fn, a, b, n) {
    var o = P.o, d = '', pen = false;
    a = a == null ? o.xmin : a; b = b == null ? o.xmax : b; n = n || 240;
    var lo = o.ymin - (o.ymax - o.ymin), hi = o.ymax + (o.ymax - o.ymin);
    for (var i = 0; i <= n; i++) {
      var x = a + (b - a) * i / n, y = fn(x);
      if (!isFinite(y) || y < lo || y > hi) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + P.X(x).toFixed(2) + ' ' + P.Y(y).toFixed(2);
      pen = true;
    }
    return d;
  }
  function clipFor(P) {
    var id = U.uid('clip');
    var defs = S('defs');
    var cp = S('clipPath', { id: id }, S('rect', { x: P.X(P.o.xmin), y: P.Y(P.o.ymax), width: P.X(P.o.xmax) - P.X(P.o.xmin), height: P.Y(P.o.ymin) - P.Y(P.o.ymax) }));
    defs.appendChild(cp);
    P.svg.insertBefore(defs, P.svg.firstChild);
    return 'url(#' + id + ')';
  }

  var BASE_CSS = [
    '.ms-plot .ms-grid line{stroke:rgb(23 46 91 / .08);stroke-width:1}',
    '.ms-plot .ms-axis{stroke:var(--ex-ink);stroke-width:1.6}',
    '.ms-plot .ms-arrow{fill:var(--ex-ink)}',
    '.ms-plot .ms-tick{font-size:10.5px;font-weight:600;fill:var(--ex-muted)}',
    '.ms-plot .ms-axlabel{font-size:12px;font-weight:800;fill:var(--ex-ink);font-style:italic}',
    '.ms-plot .ms-curve{fill:none;stroke:var(--ex-brand);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    '.ms-plot .ms-target{fill:none;stroke:var(--ex-violet);stroke-width:2.4;stroke-dasharray:6 5;opacity:.8}',
    '.ms-plot .ms-pt{fill:#fff;stroke:var(--ex-ink);stroke-width:2}',
    '.ms-plot .ms-ptlabel{font-size:12px;font-weight:800;fill:var(--ex-ink)}',
    '.ms-card{border:2px solid var(--ex-line);border-radius:20px;background:#fff;padding:8px 8px 4px;overflow:hidden}',
    '.ms-card > .ex-svg{max-height:min(330px,44vh);margin:0 auto}',
    '.ms-readout{display:block;padding:8px 10px;border-radius:14px;background:#f4f8fb;font-weight:700;font-size:15px;color:var(--ex-ink);text-align:center}',
    '.ms-readout b{font-weight:900;color:var(--ex-brand-ink)}',
    '.ms-formula{font-family:"Cambria Math","STIX Two Math","Times New Roman",serif;font-size:21px;font-weight:600;text-align:center;color:var(--ex-ink);padding:2px 0}',
    '.ms-sliders{display:flex;flex-direction:column;gap:4px}',
    '.ms-slider{display:grid;grid-template-columns:52px 1fr 64px;align-items:center;gap:10px}',
    '.ms-slider label{font-family:"Cambria Math","Times New Roman",serif;font-style:italic;font-weight:700;font-size:19px;text-align:center}',
    '.ms-slider output{font-weight:900;font-size:16px;text-align:center;font-variant-numeric:tabular-nums;padding:6px 4px;border-radius:10px;background:#eef6f8;color:var(--ex-brand-ink)}',
    '.ms-slider output small{font-size:11px;font-weight:700;color:var(--ex-muted)}',
    '.ms-plot:focus{outline:none}',
    '.ms-plot:focus-visible{outline:3px solid var(--ex-brand);outline-offset:3px;border-radius:8px}',
    '.ms-legend{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;font-size:12.5px;font-weight:700;color:var(--ex-muted)}',
    '.ms-legend i{display:inline-block;width:18px;height:0;border-top:3px solid var(--c);vertical-align:middle;margin-inline-end:5px}',
    '.ms-legend i.dash{border-top-style:dashed}'
  ].join('\n');
  var cssDone = false;
  function baseCss() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style'); st.setAttribute('data-ex-type', 'ms-base'); st.textContent = BASE_CSS; document.head.appendChild(st);
  }
  baseCss();

  function sliderRow(p, value, onInput) {
    var id = U.uid('sl');
    var out = h('output', { for: id });
    var input = h('input', { class: 'ex-range', type: 'range', id: id, min: p.min, max: p.max, step: p.step, value: value, 'aria-label': p.aria || p.label || p.n, dir: 'ltr' });
    function show(v) { out.innerHTML = (p.fmt ? p.fmt(v) : fmt(v, 2)) + (p.unit ? ' <small>' + p.unit + '</small>' : ''); }
    show(value);
    input.addEventListener('input', function () { var v = parseFloat(input.value); show(v); onInput(v); });
    var lastTick = null;
    input.addEventListener('input', function () { if (lastTick !== input.value) { lastTick = input.value; WaelEx.sfx('tap'); } });
    return { el: h('div', { class: 'ms-slider', dir: 'ltr' }, h('label', { for: id, html: p.label || p.n }), input, out), input: input };
  }

  /* ======================================================================
     param-graph — sliders on a live function graph (maths)
     item = { f(x, p), params: [{ n, label?, min, max, step, init, fmt? }],
              view: { xmin, xmax, ymin, ymax, xStep?, yStep? },
              goal?: { a: 2, … }, tol?: number, ok?(p) → bool,
              target?(x) (dashed curve), points?: [{ x, y, label }],
              formula(p) → html, readout?(p) → html, extra?(P, p, layer), feedback, solution }
     ====================================================================== */
  WaelEx.register({
    type: 'param-graph',
    name: 'Courbe à curseurs',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant — paramètres qui font bouger la courbe',
    blurb: 'Fais glisser a, b, c… et regarde la courbe réagir en direct jusqu’à atteindre la cible.',
    css: [
      '.ex-t-param-graph .pg{display:flex;flex-direction:column;gap:12px}'
    ].join('\n'),
    items: [
      { id: 'pg-delta', subject: 'maths', level: '2eme', chapter: 'Problèmes du 2nd degré', dir: 'ltr', lang: 'fr',
        prompt: 'Fais varier c dans y = x² − 4x + c. Pour quelle valeur la parabole touche-t-elle l’axe des x en <b>un seul point</b> ?',
        f: function (x, p) { return x * x - 4 * x + p.c; },
        params: [{ n: 'c', min: -2, max: 8, step: 0.5, init: 0 }],
        view: { xmin: -1, xmax: 5, ymin: -5, ymax: 8, xStep: 1, yStep: 1 },
        goal: { c: 4 },
        formula: function (p) { return 'y = ' + poly([[1, 'x²'], [-4, 'x'], [p.c, '']]); },
        readout: function (p) { var d = 16 - 4 * p.c; return 'Δ = 16 − 4c = <b>' + fmt(d) + '</b> · ' + (d > 0 ? '2 racines' : d === 0 ? '1 racine double' : 'aucune racine'); },
        solution: 'c = 4',
        feedback: 'Δ = 16 − 4c = 0 : le sommet est alors sur l’axe.' },
      { id: 'pg-lineaire', subject: 'maths', level: '1ere', chapter: 'Fonctions linéaires', dir: 'ltr', lang: 'fr',
        prompt: 'Règle a pour que la droite y = ax passe par A(4 ; 2).',
        f: function (x, p) { return p.a * x; },
        params: [{ n: 'a', min: -2, max: 2, step: 0.25, init: 1 }],
        view: { xmin: -1, xmax: 6, ymin: -3, ymax: 5, xStep: 1, yStep: 1 },
        points: [{ x: 4, y: 2, label: 'A' }],
        goal: { a: 0.5 },
        formula: function (p) { return 'y = ' + poly([[p.a, 'x']]); },
        readout: function (p) { return 'f(4) = <b>' + fmt(4 * p.a) + '</b>'; },
        solution: 'a = 0,5',
        feedback: 'a = y<sub>A</sub>/x<sub>A</sub> = 2/4 = 0,5.' },
      { id: 'pg-affine', subject: 'maths', level: '1ere', chapter: 'Fonctions affines', dir: 'ltr', lang: 'fr',
        prompt: 'Règle a et b pour que f(0) = −1 et f(2) = 3.',
        f: function (x, p) { return p.a * x + p.b; },
        params: [{ n: 'a', min: -3, max: 3, step: 0.5, init: 1 }, { n: 'b', min: -4, max: 4, step: 0.5, init: 1 }],
        view: { xmin: -2, xmax: 4, ymin: -4, ymax: 6, xStep: 1, yStep: 1 },
        points: [{ x: 0, y: -1, label: '(0 ; −1)' }, { x: 2, y: 3, label: '(2 ; 3)' }],
        goal: { a: 2, b: -1 },
        formula: function (p) { return 'f(x) = ' + poly([[p.a, 'x'], [p.b, '']]); },
        readout: function (p) { return 'f(0) = <b>' + fmt(p.b) + '</b> · f(2) = <b>' + fmt(2 * p.a + p.b) + '</b>'; },
        solution: 'a = 2, b = −1',
        feedback: 'b est l’ordonnée à l’origine et a = (3 − (−1))/(2 − 0) = 2.' },
      { id: 'pg-sommet', subject: 'maths', level: '2eme', chapter: 'Fonctions de référence', dir: 'ltr', lang: 'fr',
        prompt: 'Règle a, α et β dans a(x − α)² + β pour obtenir la parabole de sommet (1 ; −2) qui passe par O.',
        f: function (x, p) { return p.a * (x - p.al) * (x - p.al) + p.be; },
        params: [{ n: 'a', min: -3, max: 3, step: 0.5, init: 1 }, { n: 'al', label: 'α', min: -3, max: 3, step: 0.5, init: 0 }, { n: 'be', label: 'β', min: -4, max: 4, step: 0.5, init: 0 }],
        view: { xmin: -2, xmax: 4, ymin: -4, ymax: 6, xStep: 1, yStep: 1 },
        target: function (x) { return 2 * (x - 1) * (x - 1) - 2; },
        points: [{ x: 0, y: 0, label: 'O' }, { x: 1, y: -2, label: 'S' }],
        goal: { a: 2, al: 1, be: -2 },
        formula: function (p) { var al = p.al === 0 ? 'x' : '(x ' + (p.al > 0 ? '− ' : '+ ') + fmt(Math.abs(p.al)) + ')'; return 'y = ' + (p.a === 1 ? '' : p.a === -1 ? '−' : fmt(p.a)) + al + '²' + (p.be ? (p.be > 0 ? ' + ' : ' − ') + fmt(Math.abs(p.be)) : ''); },
        readout: function (p) { return 'sommet (<b>' + fmt(p.al) + '</b> ; <b>' + fmt(p.be) + '</b>) · f(0) = <b>' + fmt(p.a * p.al * p.al + p.be) + '</b>'; },
        solution: 'a = 2, α = 1, β = −2',
        feedback: 'Le sommet donne α = 1 et β = −2, puis f(0) = a − 2 = 0, donc a = 2.' },
      { id: 'pg-sinus', subject: 'maths', level: '3eme', chapter: 'Fonctions trigonométriques', dir: 'ltr', lang: 'fr',
        prompt: 'Règle ω et a dans sin(ωx + a) pour superposer ta courbe à la cible sin(2x) (en pointillés).',
        f: function (x, p) { return Math.sin(p.w * x + p.a); },
        params: [{ n: 'w', label: 'ω', min: 0.5, max: 3, step: 0.5, init: 1 }, { n: 'a', min: -Math.PI, max: Math.PI, step: Math.PI / 4, init: Math.PI / 2, fmt: fmtPi4 }],
        view: { xmin: -3.2, xmax: 3.2, ymin: -1.6, ymax: 1.6, xStep: Math.PI / 2, yStep: 0.5, xFmt: function (v) { var k = Math.round(v / (Math.PI / 2)); var m = { 0: '', 1: 'π/2', 2: 'π' }; return k === 0 ? '' : (k < 0 ? '−' : '') + m[Math.abs(k)]; } },
        target: function (x) { return Math.sin(2 * x); },
        goal: { w: 2, a: 0 }, tol: 0.01,
        formula: function (p) { return 'y = sin(' + (p.w === 1 ? '' : fmt(p.w)) + 'x' + (Math.abs(p.a) < 1e-9 ? '' : (p.a > 0 ? ' + ' : ' − ') + fmtPi4(Math.abs(p.a))) + ')'; },
        readout: function (p) { return 'période 2π/ω = <b>' + fmt(2 * Math.PI / p.w) + '</b>'; },
        solution: 'ω = 2, a = 0',
        feedback: 'ω fixe la période (2π/ω = π) et a décale la courbe horizontalement : ici aucun décalage.' },
      { id: 'pg-taf', subject: 'maths', level: 'bac', chapter: 'Accroissements finis', dir: 'ltr', lang: 'fr',
        prompt: 'f(x) = x² sur [0 ; 2]. Glisse c jusqu’à ce que la tangente en c soit <b>parallèle à la corde</b>.',
        f: function (x) { return x * x; },
        params: [{ n: 'c', min: 0, max: 2, step: 0.1, init: 0.3 }],
        view: { xmin: -0.5, xmax: 2.6, ymin: -1, ymax: 5, xStep: 0.5, yStep: 1 },
        points: [{ x: 0, y: 0, label: '' }, { x: 2, y: 4, label: '' }],
        extra: function (P, p, g) {
          g.appendChild(S('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(2), y2: P.Y(4), stroke: 'var(--ex-violet)', 'stroke-width': 2.4, 'stroke-dasharray': '6 5' }));
          var m = 2 * p.c, y0 = p.c * p.c;
          g.appendChild(S('line', { x1: P.X(p.c - 1.2), y1: P.Y(y0 - 1.2 * m), x2: P.X(p.c + 1.2), y2: P.Y(y0 + 1.2 * m), stroke: 'var(--ex-orange)', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
          g.appendChild(S('circle', { cx: P.X(p.c), cy: P.Y(y0), r: 6, fill: 'var(--ex-orange)', stroke: '#fff', 'stroke-width': 2 }));
        },
        goal: { c: 1 }, tol: 0.05,
        formula: function () { return 'f(x) = x²'; },
        readout: function (p) { return 'pente de la tangente f′(c) = <b>' + fmt(2 * p.c) + '</b> · pente de la corde = <b>2</b>'; },
        solution: 'c = 1',
        feedback: 'Théorème des accroissements finis : f′(c) = (f(2) − f(0))/2 = 2, donc 2c = 2 et c = 1.' }
    ],
    mount: function (host, item, api) {
      var p = {};
      item.params.forEach(function (q) { p[q.n] = q.init; });
      var P = plot(Object.assign({ aria: 'courbe' }, item.view));
      var clip = clipFor(P);
      var tgt = item.target ? S('path', { class: 'ms-target', d: curvePath(P, item.target), 'clip-path': clip }) : null;
      if (tgt) P.layer.appendChild(tgt);
      var extra = S('g', { 'clip-path': clip });
      P.layer.appendChild(extra);
      var curve = S('path', { class: 'ms-curve', 'clip-path': clip });
      P.layer.appendChild(curve);
      (item.points || []).forEach(function (pt) {
        P.top.appendChild(S('circle', { cx: P.X(pt.x), cy: P.Y(pt.y), r: 5.5, class: 'ms-pt' }));
        if (pt.label) P.top.appendChild(S('text', { x: P.X(pt.x) + 8, y: P.Y(pt.y) - 8, class: 'ms-ptlabel', text: pt.label }));
      });
      var formula = h('div', { class: 'ms-formula ex-ltr' });
      var readout = item.readout ? h('div', { class: 'ms-readout ex-ltr' }) : null;
      var sliders = h('div', { class: 'ms-sliders' });
      item.params.forEach(function (q) {
        sliders.appendChild(sliderRow(q, q.init, function (v) { p[q.n] = v; draw(); api.ready(true); }).el);
      });
      var legend = tgt ? h('div', { class: 'ms-legend' }, h('span', null, h('i', { style: { '--c': 'var(--ex-brand)' } }), 'ta courbe'), h('span', null, h('i', { class: 'dash', style: { '--c': 'var(--ex-violet)' } }), 'la cible')) : null;
      host.appendChild(h('div', { class: 'pg' }, formula, h('div', { class: 'ms-card' }, P.svg), legend, readout, sliders));
      function draw() {
        curve.setAttribute('d', curvePath(P, function (x) { return item.f(x, p); }));
        if (item.extra) { extra.innerHTML = ''; item.extra(P, p, extra); }
        formula.innerHTML = item.formula ? item.formula(p) : '';
        if (readout) readout.innerHTML = item.readout(p);
      }
      draw();
      return {
        check: function () {
          var ok;
          if (item.ok) ok = !!item.ok(p);
          else ok = Object.keys(item.goal).every(function (k) {
            var q = item.params.filter(function (x) { return x.n === k; })[0];
            var tol = item.tol != null ? item.tol : (q ? q.step / 2 - 1e-9 : 1e-6);
            return Math.abs(p[k] - item.goal[k]) <= tol;
          });
          curve.style.stroke = ok ? 'var(--ex-edge-ok)' : 'var(--ex-red)';
          return { correct: ok, feedback: item.feedback || '', solution: item.solution };
        }
      };
    }
  });

  /* ======================================================================
     slider-sim — small physics / biology simulations driven by sliders
     item = { model: 'projectile' | 'incline' | 'rc' | 'lever' | 'enzyme', feedback, solution }
     (each model owns its params, drawing and goal)
     ====================================================================== */
  var MODELS = {
    projectile: {
      params: [{ n: 'al', label: 'α', min: 5, max: 85, step: 5, init: 20, unit: '°' }],
      ok: function (p) { return p.al === 45; },
      build: function (box) {
        var W = 360, H = 220, ox = 34, oy = 186, k = 29; // 29 px per metre
        var s = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ex-svg', role: 'img', 'aria-label': 'trajectoire du projectile' });
        s.appendChild(S('rect', { x: 0, y: oy, width: W, height: H - oy, fill: '#eaf4e4' }));
        s.appendChild(S('line', { x1: 0, x2: W, y1: oy, y2: oy, stroke: 'var(--ex-ink)', 'stroke-width': 2 }));
        for (var m = 0; m <= 11; m++) {
          s.appendChild(S('line', { x1: ox + m * k, x2: ox + m * k, y1: oy, y2: oy + 5, stroke: 'var(--ex-ink)', 'stroke-width': 1.4 }));
          if (m % 2 === 0) s.appendChild(S('text', { x: ox + m * k, y: oy + 18, 'text-anchor': 'middle', class: 'ms-tick', 'font-size': 10.5, fill: 'var(--ex-muted)', 'font-weight': 600, text: m + ' m' }));
        }
        var best = S('g'); s.appendChild(best);
        var path = S('path', { fill: 'none', stroke: 'var(--ex-brand)', 'stroke-width': 3, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round' });
        var land = S('circle', { r: 6, fill: 'var(--ex-orange)', stroke: '#fff', 'stroke-width': 2 });
        var cannon = S('rect', { x: ox - 4, y: oy - 7, width: 34, height: 14, rx: 6, fill: 'var(--ex-navy)' });
        var ball = S('circle', { r: 7, fill: 'var(--ex-brand)' });
        s.appendChild(path); s.appendChild(land); s.appendChild(cannon); s.appendChild(ball);
        s.appendChild(S('circle', { cx: ox, cy: oy, r: 9, fill: 'var(--ex-navy)' }));
        box.appendChild(s);
        var record = 0, timer = null;
        return function (p, ro) {
          var a = p.al * Math.PI / 180, v0 = 10, g = 10;
          var R = v0 * v0 * Math.sin(2 * a) / g, Hm = v0 * v0 * Math.sin(a) * Math.sin(a) / (2 * g);
          var d = '';
          for (var i = 0; i <= 60; i++) { var x = R * i / 60; var y = x * Math.tan(a) - g * x * x / (2 * v0 * v0 * Math.cos(a) * Math.cos(a)); d += (i ? 'L' : 'M') + (ox + x * k).toFixed(1) + ' ' + (oy - y * k).toFixed(1); }
          path.setAttribute('d', d);
          land.setAttribute('cx', ox + R * k); land.setAttribute('cy', oy);
          cannon.setAttribute('transform', 'rotate(' + (-p.al) + ' ' + ox + ' ' + oy + ')');
          if (R > record + 1e-9) {
            record = R; best.innerHTML = '';
            best.appendChild(S('line', { x1: ox + R * k, x2: ox + R * k, y1: oy - 26, y2: oy, stroke: 'var(--ex-gold)', 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
            best.appendChild(S('text', { x: ox + R * k, y: oy - 30, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: 'var(--ex-gold)', text: 'record' }));
          }
          if (timer) cancelAnimationFrame(timer);
          var t0 = null, T = 2 * v0 * Math.sin(a) / g;
          var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          var step = function (ts) {
            if (t0 == null) t0 = ts;
            var t = reduce ? T : Math.min(T, (ts - t0) / 1000 * 2.2);
            var x = v0 * Math.cos(a) * t, y = v0 * Math.sin(a) * t - g * t * t / 2;
            ball.setAttribute('cx', ox + x * k); ball.setAttribute('cy', oy - Math.max(0, y) * k);
            if (t < T) timer = requestAnimationFrame(step);
          };
          timer = requestAnimationFrame(step);
          ro.innerHTML = 'v₀ = 10 m/s · portée <b>' + fmt(R) + ' m</b> · hauteur max <b>' + fmt(Hm) + ' m</b>';
        };
      }
    },
    incline: {
      params: [{ n: 'al', label: 'α', min: 0, max: 60, step: 5, init: 10, unit: '°' }],
      ok: function (p) { return p.al === 30; },
      build: function (box) {
        var W = 360, H = 220, ox = 40, oy = 196, L = 290;
        var s = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ex-svg', role: 'img', 'aria-label': 'plan incliné' });
        s.appendChild(S('line', { x1: 10, x2: W - 10, y1: oy, y2: oy, stroke: 'var(--ex-ink)', 'stroke-width': 2 }));
        var tri = S('path', { fill: '#eef6f8', stroke: 'var(--ex-ink)', 'stroke-width': 2, 'stroke-linejoin': 'round' });
        var arc = S('path', { fill: 'none', stroke: 'var(--ex-orange)', 'stroke-width': 2 });
        var lab = S('text', { 'font-size': 13, 'font-weight': 800, fill: 'var(--ex-orange)' });
        var g = S('g');
        var block = S('rect', { x: -22, y: -30, width: 44, height: 30, rx: 6, fill: 'var(--ex-brand)', stroke: 'var(--ex-edge-brand)', 'stroke-width': 2 });
        var arrow = S('path', { fill: 'none', stroke: 'var(--ex-red)', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        var atext = S('text', { 'font-size': 13, 'font-weight': 900, fill: 'var(--ex-ko)', 'font-style': 'italic', text: 'a' });
        g.appendChild(block); g.appendChild(arrow); g.appendChild(atext);
        s.appendChild(tri); s.appendChild(arc); s.appendChild(lab); s.appendChild(g);
        box.appendChild(s);
        return function (p, ro) {
          var a = p.al * Math.PI / 180;
          var tx = ox + L * Math.cos(a), ty = oy - L * Math.sin(a);
          tri.setAttribute('d', 'M' + ox + ' ' + oy + ' L' + tx + ' ' + oy + ' L' + tx + ' ' + ty + ' Z');
          var r = 46;
          arc.setAttribute('d', 'M' + (ox + r) + ' ' + oy + ' A' + r + ' ' + r + ' 0 0 0 ' + (ox + r * Math.cos(a)) + ' ' + (oy - r * Math.sin(a)));
          lab.setAttribute('x', ox + r + 8); lab.setAttribute('y', oy - 8); lab.textContent = p.al + '°';
          var bx = ox + 0.62 * L * Math.cos(a), by = oy - 0.62 * L * Math.sin(a);
          g.setAttribute('transform', 'translate(' + bx + ' ' + by + ') rotate(' + (-p.al) + ')');
          var acc = 10 * Math.sin(a), len = acc * 9;
          arrow.setAttribute('d', len > 2 ? 'M0 -15 h' + (-len) + ' m8 -6 l-8 6 l8 6' : '');
          atext.setAttribute('x', -len - 8); atext.setAttribute('y', -22); atext.style.display = len > 2 ? '' : 'none';
          ro.innerHTML = 'sans frottement, g = 10 m/s² · a = g·sin α = <b>' + fmt(acc) + ' m/s²</b>';
        };
      }
    },
    rc: {
      params: [{ n: 'R', label: 'R', min: 0.5, max: 10, step: 0.5, init: 2, unit: 'kΩ' }, { n: 'C', label: 'C', min: 10, max: 470, step: 10, init: 20, unit: 'µF' }],
      ok: function (p) { return Math.abs(p.R * p.C / 1000 - 0.1) <= 0.005 + 1e-9; },
      build: function (box) {
        var P = plot({ xmin: 0, xmax: 0.5, ymin: 0, ymax: 7, xStep: 0.1, yStep: 1, xLabel: 't (s)', yLabel: 'uC (V)', axisAtEdge: true, aria: 'charge du condensateur' });
        var clip = clipFor(P);
        P.layer.appendChild(S('line', { x1: P.X(0), x2: P.X(0.5), y1: P.Y(6), y2: P.Y(6), stroke: 'var(--ex-muted)', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }));
        P.layer.appendChild(S('text', { x: P.X(0.5) - 4, y: P.Y(6) - 6, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-muted)', text: 'E = 6 V' }));
        P.layer.appendChild(S('rect', { x: P.X(0.095), width: P.X(0.105) - P.X(0.095), y: P.Y(7), height: P.Y(0) - P.Y(7), fill: 'rgb(138 255 107 / .35)' }));
        P.layer.appendChild(S('text', { x: P.X(0.105) + 4, y: P.Y(0.6), 'text-anchor': 'start', 'font-size': 10.5, 'font-weight': 800, fill: 'var(--ex-ok)', text: 'cible 0,1 s' }));
        var curve = S('path', { class: 'ms-curve', 'clip-path': clip });
        var vl = S('line', { stroke: 'var(--ex-orange)', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
        var hl = S('line', { stroke: 'var(--ex-orange)', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
        var dot = S('circle', { r: 5.5, fill: 'var(--ex-orange)', stroke: '#fff', 'stroke-width': 2 });
        var lab = S('text', { 'font-size': 11, 'font-weight': 900, fill: 'var(--ex-edge-gold)', text: 'τ' });
        [curve, vl, hl, dot, lab].forEach(function (n) { P.layer.appendChild(n); });
        box.appendChild(P.svg);
        return function (p, ro) {
          var tau = p.R * p.C / 1000;
          curve.setAttribute('d', curvePath(P, function (t) { return 6 * (1 - Math.exp(-t / tau)); }));
          var vis = tau <= 0.5;
          var y63 = 6 * (1 - Math.exp(-1));
          [vl, hl, dot, lab].forEach(function (n) { n.style.display = vis ? '' : 'none'; });
          vl.setAttribute('x1', P.X(tau)); vl.setAttribute('x2', P.X(tau)); vl.setAttribute('y1', P.Y(0)); vl.setAttribute('y2', P.Y(y63));
          hl.setAttribute('x1', P.X(0)); hl.setAttribute('x2', P.X(tau)); hl.setAttribute('y1', P.Y(y63)); hl.setAttribute('y2', P.Y(y63));
          dot.setAttribute('cx', P.X(tau)); dot.setAttribute('cy', P.Y(y63));
          lab.setAttribute('x', P.X(tau) + 5); lab.setAttribute('y', P.Y(0) - 6);
          ro.innerHTML = 'τ = R·C = <b>' + fmt(tau, 3) + ' s</b> · à t = τ, u<sub>C</sub> = 63 % de E';
        };
      }
    },
    lever: {
      params: [{ n: 'd', label: 'd', min: 0, max: 40, step: 1, init: 32, unit: 'cm' }],
      ok: function (p) { return p.d === 15; },
      build: function (box) {
        var W = 360, H = 220, cx = 180, cy = 92, k = 3.6; // 3.6 px per cm
        var s = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ex-svg', role: 'img', 'aria-label': 'levier' });
        s.appendChild(S('path', { d: 'M' + cx + ' ' + cy + ' l-24 82 h48 z', fill: '#eef6f8', stroke: 'var(--ex-ink)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
        s.appendChild(S('line', { x1: 40, x2: 320, y1: cy + 82, y2: cy + 82, stroke: 'var(--ex-ink)', 'stroke-width': 2 }));
        var beam = S('g');
        beam.appendChild(S('rect', { x: cx - 160, y: -6, width: 320, height: 12, rx: 6, fill: 'var(--ex-navy)' }));
        for (var c = -40; c <= 40; c += 10) beam.appendChild(S('line', { x1: cx + c * k, x2: cx + c * k, y1: -6, y2: 6, stroke: '#fff', 'stroke-width': 1.2, opacity: .7 }));
        var left = S('g'); left.appendChild(S('line', { x1: 0, y1: 0, x2: 0, y2: 34, stroke: 'var(--ex-ink)', 'stroke-width': 1.5 }));
        left.appendChild(S('rect', { x: -17, y: 34, width: 34, height: 30, rx: 6, fill: 'var(--ex-violet)' }));
        left.appendChild(S('text', { x: 0, y: 54, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: '#fff', text: '20 N' }));
        left.setAttribute('transform', 'translate(' + (cx - 30 * k) + ' 6)');
        var right = S('g'); right.appendChild(S('line', { x1: 0, y1: 0, x2: 0, y2: 34, stroke: 'var(--ex-ink)', 'stroke-width': 1.5 }));
        right.appendChild(S('rect', { x: -21, y: 34, width: 42, height: 38, rx: 7, fill: 'var(--ex-brand)' }));
        right.appendChild(S('text', { x: 0, y: 58, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: '#fff', text: '40 N' }));
        beam.appendChild(left); beam.appendChild(right);
        var lab = S('text', { x: cx - 15 * k, y: -14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-violet)', text: '30 cm' });
        beam.appendChild(lab);
        var g = S('g', { transform: 'translate(0 ' + cy + ')' }); g.appendChild(beam);
        s.appendChild(g);
        s.appendChild(S('circle', { cx: cx, cy: cy, r: 6, fill: '#fff', stroke: 'var(--ex-ink)', 'stroke-width': 2 }));
        var eq = S('text', { x: cx, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900 });
        s.appendChild(eq);
        box.appendChild(s);
        return function (p, ro) {
          var diff = 40 * p.d - 20 * 30; // N·cm, right minus left
          var ang = U.clamp(diff / 40, -12, 12);
          beam.setAttribute('transform', 'rotate(' + ang + ' ' + cx + ' 0)');
          beam.style.transition = 'transform 260ms cubic-bezier(.34,1.56,.64,1)';
          right.setAttribute('transform', 'translate(' + (cx + p.d * k) + ' 6) rotate(' + (-ang) + ')');
          left.setAttribute('transform', 'translate(' + (cx - 30 * k) + ' 6) rotate(' + (-ang) + ')');
          eq.textContent = diff === 0 ? 'Équilibre' : (diff > 0 ? 'penche à droite' : 'penche à gauche');
          eq.setAttribute('fill', diff === 0 ? 'var(--ex-ok)' : 'var(--ex-muted)');
          ro.innerHTML = 'moments : 20 × 30 = <b>600</b> N·cm · 40 × ' + p.d + ' = <b>' + (40 * p.d) + '</b> N·cm';
        };
      }
    },
    enzyme: {
      params: [{ n: 'T', label: 'T', min: 0, max: 100, step: 1, init: 15, unit: '°C' }, { n: 'pH', label: 'pH', min: 1, max: 13, step: 0.5, init: 3 }],
      ok: function (p) { return p.T >= 35 && p.T <= 40 && p.pH >= 6.5 && p.pH <= 7.5; },
      build: function (box) {
        var W = 360, H = 210;
        var s = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ex-svg', role: 'img', 'aria-label': 'tube à essai et activité enzymatique' });
        // tube: amidon + eau iodée (blue-black) clearing to the iodine's yellow as the amylase works.
        // Raw hex: the colours of the iodine test itself, no token stands for them.
        var liquid = S('rect', { x: 52, y: 62, width: 48, height: 110, rx: 0, fill: '#2b3a8f' });
        s.appendChild(S('path', { d: 'M48 30 v138 a28 28 0 0 0 56 0 v-138', fill: '#fff', stroke: 'var(--ex-ink)', 'stroke-width': 2.5 }));
        s.appendChild(S('clipPath', { id: 'enz-tube' }, S('path', { d: 'M50 60 v108 a26 26 0 0 0 52 0 v-108 z' })));
        var lg = S('g', { 'clip-path': 'url(#enz-tube)' }); lg.appendChild(S('rect', { x: 40, y: 60, width: 80, height: 140, fill: '#f0d36b' })); lg.appendChild(liquid);
        liquid.setAttribute('height', 140);
        s.appendChild(lg);
        s.appendChild(S('text', { x: 76, y: 22, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-muted)', text: 'amidon + amylase' }));
        // activity gauge
        s.appendChild(S('text', { x: 150, y: 48, 'font-size': 12, 'font-weight': 800, fill: 'var(--ex-ink)', text: 'Activité de l’enzyme' }));
        s.appendChild(S('rect', { x: 150, y: 58, width: 190, height: 16, rx: 8, fill: 'rgb(23 46 91 / .1)' }));
        var bar = S('rect', { x: 150, y: 58, width: 10, height: 16, rx: 8, fill: 'var(--ex-lime)' });
        s.appendChild(bar);
        var t1 = S('text', { x: 150, y: 108, 'font-size': 12, 'font-weight': 700, fill: 'var(--ex-muted)', text: 'Bleu-noir = il reste de l’amidon' });
        var t2 = S('text', { x: 150, y: 134, 'font-size': 15, 'font-weight': 900, fill: 'var(--ex-ink)' });
        var t3 = S('text', { x: 150, y: 160, 'font-size': 12, 'font-weight': 700, fill: 'var(--ex-ko)' });
        s.appendChild(t1); s.appendChild(t2); s.appendChild(t3);
        box.appendChild(s);
        return function (p, ro) {
          var fT = p.T <= 37 ? Math.exp(-Math.pow((p.T - 37) / 16, 2)) : Math.exp(-Math.pow((p.T - 37) / 8, 2));
          if (p.T >= 70) fT = 0;
          var fpH = Math.exp(-Math.pow((p.pH - 7) / 1.6, 2));
          var act = fT * fpH;
          bar.setAttribute('width', Math.max(10, 190 * act));
          var clear = U.clamp(act, 0, 1);
          liquid.setAttribute('y', 60 + clear * 140 * 0.9);
          var tmin = act > 0.02 ? Math.round(3 / act) : null;
          t2.textContent = tmin != null ? 'Décoloration en ≈ ' + tmin + ' min' : 'Pas de décoloration';
          t3.textContent = p.T >= 60 ? 'Enzyme dénaturée (irréversible)' : (p.T <= 5 ? 'Enzyme inactive (réversible)' : (fpH < 0.2 ? 'pH défavorable' : ''));
          ro.innerHTML = 'T = <b>' + p.T + ' °C</b> · pH = <b>' + fmt(p.pH, 1) + '</b> · activité <b>' + Math.round(act * 100) + ' %</b>';
        };
      }
    }
  };

  WaelEx.register({
    type: 'slider-sim',
    name: 'Simulation à curseurs',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant / PhET — expériences virtuelles',
    blurb: 'Une petite expérience vivante : bouge un paramètre, observe, et atteins la condition demandée.',
    css: '.ex-t-slider-sim .ss{display:flex;flex-direction:column;gap:12px}',
    items: [
      { id: 'ss-projectile', subject: 'physique', level: '3eme', chapter: 'Mouvement d’un projectile', dir: 'ltr', lang: 'fr', model: 'projectile',
        prompt: 'v₀ = 10 m/s, g = 10 m/s². Trouve l’angle de tir qui donne la <b>plus grande portée</b>.',
        solution: 'α = 45°, portée 10 m',
        feedback: 'Portée = v₀²·sin 2α / g, maximale quand sin 2α = 1, soit α = 45° : 10 m.' },
      { id: 'ss-incline', subject: 'physique', level: '3eme', chapter: 'Dynamique — plan incliné', dir: 'ltr', lang: 'fr', model: 'incline',
        prompt: 'Plan incliné sans frottement, g = 10 m/s². Règle α pour obtenir <b>a = 5 m/s²</b>.',
        solution: 'α = 30°',
        feedback: 'a = g·sin α, donc sin α = 0,5 et α = 30°. Avec du frottement, a diminuerait.' },
      { id: 'ss-rc', subject: 'physique', level: 'bac', chapter: 'Dipôle RC', dir: 'ltr', lang: 'fr', model: 'rc',
        prompt: 'Règle R et C pour obtenir <b>τ = 0,1 s</b>. Vérifie sur la courbe : u<sub>C</sub> = 63 % de E à t = τ.',
        solution: 'par exemple R = 1 kΩ et C = 100 µF',
        feedback: 'τ = RC. Doubler R ou doubler C double la durée de la charge.' },
      { id: 'ss-levier', subject: 'physique', level: '2eme', chapter: 'Rotation — théorème des moments', dir: 'ltr', lang: 'fr', model: 'lever',
        prompt: 'Levier : 20 N accrochés à 30 cm de l’axe. Fais glisser le contrepoids de 40 N jusqu’à l’<b>équilibre</b>.',
        solution: 'd = 15 cm',
        feedback: 'Théorème des moments : 20 × 0,30 = 40 × d, donc d = 0,15 m.' },
      { id: 'ss-enzyme', subject: 'svt', level: '3eme', chapter: 'Activité enzymatique', dir: 'ltr', lang: 'fr', model: 'enzyme',
        prompt: 'Amidon + amylase salivaire. Règle la température et le pH pour que l’eau iodée cesse de bleuir <b>le plus vite possible</b>.',
        solution: 'environ 37 °C et pH proche de 7',
        feedback: 'À 0 °C, l’enzyme est inactive, mais elle retrouve son activité si l’on réchauffe. À 100 °C, elle est dénaturée de façon irréversible.' }
    ],
    mount: function (host, item, api) {
      var M = MODELS[item.model];
      if (!M) throw new Error('unknown model ' + item.model);
      var params = item.params || M.params;
      var p = {};
      params.forEach(function (q) { p[q.n] = q.init; });
      var scene = h('div', { class: 'ms-card' });
      var ro = h('div', { class: 'ms-readout ex-ltr' });
      var sliders = h('div', { class: 'ms-sliders' });
      host.appendChild(h('div', { class: 'ss' }, scene, ro, sliders));
      var update = M.build(scene, item);
      params.forEach(function (q) {
        sliders.appendChild(sliderRow(q, q.init, function (v) { p[q.n] = v; update(p, ro); api.ready(true); }).el);
      });
      update(p, ro);
      return {
        check: function () {
          var ok = (item.ok || M.ok)(p);
          scene.style.borderColor = ok ? 'var(--ex-edge-ok)' : 'var(--ex-red)';
          return { correct: ok, feedback: item.feedback || '', solution: item.solution };
        }
      };
    }
  });

  /* ======================================================================
     graph-read — tap a point on a curve (snaps to it) and read it
     item = { view: {…plot options}, f(x) | series: [{ f, color?, dash?, label?, snap? }],
              target: [x0, x1] (accepted abscissas), zones?: [{ x0, x1, feedback }],
              band?: 'spectrum', xUnit?, yUnit?, feedback, solution }
     ====================================================================== */
  WaelEx.register({
    type: 'graph-read',
    name: 'Lecture de graphique',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant — lire une courbe du doigt',
    blurb: 'Touche la courbe : le curseur s’y accroche et affiche les coordonnées. Trouve le point qui répond à la question.',
    css: [
      '.ex-t-graph-read .gr{display:flex;flex-direction:column;gap:10px}',
      '.ex-t-graph-read .ms-plot{cursor:crosshair}',
      '.ex-t-graph-read .gr-guide{stroke:var(--ex-orange);stroke-width:1.6;stroke-dasharray:4 3}',
      '.ex-t-graph-read .gr-dot{fill:var(--ex-orange);stroke:#fff;stroke-width:2.5}',
      '.ex-t-graph-read .gr-halo{fill:rgb(242 139 20 / .18)}',
      '.ex-t-graph-read .gr-ok{fill:rgb(138 255 107 / .35)}'
    ].join('\n'),
    items: [
      { id: 'gr-palier', subject: 'physique', level: '1ere', chapter: 'Changements d’état', dir: 'ltr', lang: 'fr',
        prompt: 'Courbe de refroidissement de l’eau. Touche la partie de la courbe où l’eau <b>se solidifie</b>.',
        view: { xmin: 0, xmax: 14, ymin: -12, ymax: 22, xStep: 2, yStep: 5, xLabel: 't (min)', yLabel: 'θ (°C)' },
        f: function (t) { return t <= 4 ? 20 - 5 * t : t <= 10 ? 0 : -2.5 * (t - 10); },
        xUnit: 'min', yUnit: '°C', target: [4.2, 9.8],
        zones: [{ x0: 0, x1: 4.2, feedback: 'Ici l’eau est encore liquide : sa température baisse.' }, { x0: 9.8, x1: 14, feedback: 'Ici toute l’eau est solide : la glace se refroidit.' }],
        solution: 'le palier horizontal à 0 °C',
        feedback: 'Pendant le changement d’état d’un corps pur, la température reste constante : c’est le palier.' },
      { id: 'gr-chlorophylle', subject: 'svt', level: '1ere', chapter: 'Photosynthèse', dir: 'ltr', lang: 'fr',
        prompt: 'Spectre d’absorption de la chlorophylle : touche la couleur la <b>moins absorbée</b>.',
        view: { xmin: 400, xmax: 700, ymin: 0, ymax: 1.1, xStep: 50, yStep: 0.25, xLabel: 'λ (nm)', yLabel: 'absorption', axisAtEdge: true, hideYTicks: true },
        band: 'spectrum',
        f: function (l) { return 0.04 + 0.92 * Math.exp(-Math.pow((l - 432) / 24, 2)) + 0.25 * Math.exp(-Math.pow((l - 470) / 26, 2)) + 0.72 * Math.exp(-Math.pow((l - 662) / 17, 2)) + 0.05 * Math.exp(-Math.pow((l - 615) / 25, 2)); },
        xUnit: 'nm', target: [515, 600],
        zones: [{ x0: 400, x1: 500, feedback: 'Le bleu est très absorbé : c’est l’un des deux pics.' }, { x0: 620, x1: 700, feedback: 'Le rouge est très absorbé : c’est le second pic.' }],
        solution: 'le vert, vers 550 nm',
        feedback: 'Les pics d’absorption sont dans le bleu et dans le rouge. La lumière verte est surtout réfléchie : c’est pour cela que la feuille paraît verte.' },
      { id: 'gr-lh', subject: 'svt', level: 'bac', chapter: 'Cycle sexuel féminin', dir: 'ltr', lang: 'fr',
        prompt: 'Courbes de LH et de FSH sur 28 jours : touche le <b>pic qui déclenche l’ovulation</b>.',
        view: { xmin: 0, xmax: 28, ymin: 0, ymax: 75, xStep: 4, yStep: 15, xLabel: 't (jours)', yLabel: 'UI/L', axisAtEdge: true },
        series: [
          { label: 'LH', f: function (d) { return 6 + 58 * Math.exp(-Math.pow((d - 13.6) / 0.85, 2)) + (d > 15 ? 2 : 0); }, snap: true },
          { label: 'FSH', color: 'var(--ex-violet)', dash: true, f: function (d) { return 7 + 4 * Math.exp(-Math.pow((d - 3) / 3, 2)) + 11 * Math.exp(-Math.pow((d - 13.4) / 1, 2)); } }
        ],
        xUnit: 'j', target: [12.6, 14.6],
        solution: 'le pic de LH, vers le 13ᵉ–14ᵉ jour',
        feedback: 'Le pic de LH est provoqué par un rétrocontrôle positif de l’œstradiol, quand sa concentration est élevée.' },
      { id: 'gr-inflexion', subject: 'maths', level: 'bac', chapter: 'Étude de fonctions', dir: 'ltr', lang: 'fr',
        prompt: 'Touche le <b>point d’inflexion</b> de la courbe de x ↦ x³ − 3x².',
        view: { xmin: -1.5, xmax: 3.5, ymin: -5, ymax: 2, xStep: 1, yStep: 1 },
        f: function (x) { return x * x * x - 3 * x * x; },
        target: [0.8, 1.2],
        zones: [{ x0: -0.3, x1: 0.3, feedback: 'Ça, c’est un maximum local : f′ s’annule, pas f″.' }, { x0: 1.7, x1: 2.3, feedback: 'Ça, c’est un minimum local : f′ s’annule, pas f″.' }],
        solution: '(1 ; −2)',
        feedback: 'f″(x) = 6x − 6 s’annule en changeant de signe en 1 : le point d’inflexion est (1 ; −2).' },
      { id: 'gr-decroissance', subject: 'physique', level: 'bac', chapter: 'Décroissance radioactive', dir: 'ltr', lang: 'fr',
        prompt: 'Courbe N(t) d’un échantillon radioactif (N₀ = 1000). Touche le point où <b>N = N₀/2</b>.',
        view: { xmin: 0, xmax: 10, ymin: 0, ymax: 1100, xStep: 1, yStep: 250, xLabel: 't (jours)', yLabel: 'N', axisAtEdge: true },
        f: function (t) { return 1000 * Math.pow(2, -t / 2); },
        xUnit: 'j', target: [1.7, 2.3],
        solution: 't = T = 2 jours (N = 500)',
        feedback: 'L’abscisse de ce point est la demi-vie T = 2 jours. À t = 3T = 6 jours, il reste N₀/8 = 125 noyaux.' }
    ],
    mount: function (host, item, api) {
      var P = plot(Object.assign({ h: 270, aria: 'graphique à lire' }, item.view));
      var clip = clipFor(P);
      var o = P.o;
      if (item.band === 'spectrum') {
        // The visible spectrum itself: physical colours, not brand tokens.
        var gid = U.uid('spec');
        var grad = S('linearGradient', { id: gid, x1: '0', x2: '1', y1: '0', y2: '0' });
        [['0', '#7a3cff'], ['0.2', '#3b5bff'], ['0.33', '#00b4ff'], ['0.47', '#21c55d'], ['0.6', '#b6e000'], ['0.68', '#ffd400'], ['0.78', '#ff8a00'], ['1', '#e3001b']].forEach(function (s2) { grad.appendChild(S('stop', { offset: s2[0], 'stop-color': s2[1] })); });
        var defs = S('defs'); defs.appendChild(grad); P.svg.insertBefore(defs, P.svg.firstChild);
        P.back.appendChild(S('rect', { x: P.X(o.xmin), y: P.Y(o.ymin) - 12, width: P.X(o.xmax) - P.X(o.xmin), height: 12, fill: 'url(#' + gid + ')' }));
        P.back.appendChild(S('rect', { x: P.X(o.xmin), y: P.Y(o.ymax), width: P.X(o.xmax) - P.X(o.xmin), height: P.Y(o.ymin) - P.Y(o.ymax) - 12, fill: 'url(#' + gid + ')', opacity: 0.08 }));
      }
      var series = item.series || [{ f: item.f, snap: true }];
      var snapF = (series.filter(function (s2) { return s2.snap; })[0] || series[0]).f;
      series.forEach(function (s2) {
        var path = S('path', { class: 'ms-curve', d: curvePath(P, s2.f, null, null, 400), 'clip-path': clip });
        if (s2.color) path.style.stroke = s2.color;
        if (s2.dash) { path.style.strokeDasharray = '7 6'; path.style.strokeWidth = '2.4'; }
        P.layer.appendChild(path);
      });
      var okBand = S('rect', { class: 'gr-ok', x: P.X(item.target[0]), width: P.X(item.target[1]) - P.X(item.target[0]), y: P.Y(o.ymax), height: P.Y(o.ymin) - P.Y(o.ymax), opacity: 0 });
      P.back.appendChild(okBand);
      var gv = S('line', { class: 'gr-guide' }), gh = S('line', { class: 'gr-guide' });
      var halo = S('circle', { class: 'gr-halo', r: 16 }), dot = S('circle', { class: 'gr-dot', r: 7 });
      var marker = S('g', { style: 'display:none' }); [gv, gh, halo, dot].forEach(function (n) { marker.appendChild(n); });
      P.top.appendChild(marker);
      var legend = item.series ? h('div', { class: 'ms-legend' }, series.map(function (s2) { return h('span', null, h('i', { class: s2.dash ? 'dash' : '', style: { '--c': s2.color || 'var(--ex-brand)' } }), s2.label); })) : null;
      var ro = h('div', { class: 'ms-readout ex-ltr', html: 'Touche la courbe pour placer le curseur.' });
      host.appendChild(h('div', { class: 'gr' }, h('div', { class: 'ms-card' }, P.svg), legend, ro));
      var cur = null;
      var xRange = o.xmax - o.xmin;
      function place(x) {
        x = U.clamp(x, o.xmin, o.xmax);
        var y = snapF(x);
        cur = { x: x, y: y };
        marker.style.display = '';
        var px = P.X(x), py = P.Y(U.clamp(y, o.ymin, o.ymax));
        gv.setAttribute('x1', px); gv.setAttribute('x2', px); gv.setAttribute('y1', py); gv.setAttribute('y2', P.Y(o.ymin));
        gh.setAttribute('x1', P.X(o.xmin)); gh.setAttribute('x2', px); gh.setAttribute('y1', py); gh.setAttribute('y2', py);
        halo.setAttribute('cx', px); halo.setAttribute('cy', py); dot.setAttribute('cx', px); dot.setAttribute('cy', py);
        var dx = xRange >= 100 ? 0 : (xRange >= 10 ? 1 : 2);
        var yr = o.ymax - o.ymin, dy = yr >= 100 ? 0 : (yr >= 10 ? 1 : 2);
        var xl = (item.view.xLabel || 'x').split(' ')[0], yl = (item.view.yLabel || 'y').split(' ')[0];
        ro.innerHTML = xl + ' = <b>' + fmt(x, dx) + (item.xUnit ? ' ' + item.xUnit : '') + '</b> · ' + yl + ' = <b>' + fmt(y, dy) + (item.yUnit ? ' ' + item.yUnit : '') + '</b>';
        api.ready(true);
      }
      var dragging = false;
      function fromEvent(e) { var q = svgPoint(P.svg, e.clientX, e.clientY); return P.ix(q.x); }
      P.svg.addEventListener('pointerdown', function (e) { dragging = true; try { P.svg.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } place(fromEvent(e)); api.sfx('tap'); });
      P.svg.addEventListener('pointermove', function (e) { if (dragging) place(fromEvent(e)); });
      P.svg.addEventListener('pointerup', function () { dragging = false; });
      P.svg.addEventListener('pointercancel', function () { dragging = false; });
      P.svg.setAttribute('tabindex', '0');
      P.svg.addEventListener('keydown', function (e) {
        var stepX = xRange / 100 * (e.shiftKey ? 5 : 1);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          place((cur ? cur.x : (o.xmin + o.xmax) / 2) + (e.key === 'ArrowRight' ? stepX : -stepX));
        }
      });
      return {
        check: function () {
          var ok = cur && cur.x >= item.target[0] && cur.x <= item.target[1];
          dot.style.fill = ok ? 'var(--ex-edge-ok)' : 'var(--ex-red)';
          halo.style.fill = ok ? 'rgb(138 255 107 / .35)' : 'rgb(255 59 62 / .18)';
          okBand.setAttribute('opacity', '1');
          var extra = '';
          if (!ok && cur) (item.zones || []).forEach(function (z) { if (!extra && cur.x >= z.x0 && cur.x <= z.x1) extra = z.feedback; });
          return { correct: !!ok, feedback: (extra ? extra + ' ' : '') + (item.feedback || ''), solution: item.solution };
        }
      };
    }
  });

  /* ======================================================================
     number-line — place tokens on a graduated line, or build an interval
     points:   { min, max, step, tick?, labelEvery?, fixed?: [{ v, label }],
                 tokens: [{ label, value, tol? }], feedback, solution? }
     interval: { mode: 'interval', min, max, step, tick?,
                 answer: { a: 1 | null (−∞), b: 5 | null (+∞), ac: true, bc: true }, feedback }
     ====================================================================== */
  function intervalText(a, b, ac, bc) {
    var l = a == null ? ']−∞' : (ac ? '[' : ']') + fmt(a, 2);
    var r = b == null ? '+∞[' : fmt(b, 2) + (bc ? ']' : '[');
    return l + ' ; ' + r;
  }
  WaelEx.register({
    type: 'number-line',
    name: 'Droite graduée',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant — placer sur un axe',
    blurb: 'Glisse des jetons sur une droite graduée, ou règle les bornes et les crochets d’un intervalle.',
    css: [
      '.ex-t-number-line .nl{display:flex;flex-direction:column;gap:14px}',
      '.ex-t-number-line .nl-tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:48px;padding:8px;border:2px dashed rgb(23 46 91 / .18);border-radius:16px;background:#f7f9fc}',
      '.ex-t-number-line .nl-tray:empty::after{content:"Tous les jetons sont placés";align-self:center;font-size:13px;font-weight:700;color:var(--ex-muted)}',
      '.ex-t-number-line .nl-track{position:relative;height:132px;border:2px solid var(--ex-line);border-radius:20px;background:#fff;touch-action:none;user-select:none;cursor:pointer}',
      '.ex-t-number-line .nl-inner{position:absolute;left:24px;right:24px;top:0;bottom:0}',
      '.ex-t-number-line .nl-line{position:absolute;left:-14px;right:-14px;top:84px;height:3px;background:var(--ex-ink);border-radius:2px}',
      '.ex-t-number-line .nl-line::before,.ex-t-number-line .nl-line::after{content:"";position:absolute;top:-5px;border:6.5px solid transparent}',
      '.ex-t-number-line .nl-line::after{right:-8px;border-left-color:var(--ex-ink);border-right:0}',
      '.ex-t-number-line .nl-tick{position:absolute;top:78px;width:0;height:0}',
      '.ex-t-number-line .nl-tick i{position:absolute;left:-1px;top:0;width:2px;height:15px;background:var(--ex-ink);border-radius:1px}',
      '.ex-t-number-line .nl-tick.is-minor i{top:3px;height:9px;background:rgb(23 46 91 / .4)}',
      '.ex-t-number-line .nl-tick em{position:absolute;top:20px;left:0;translate:-50% 0;font-style:normal;font-size:12px;font-weight:700;color:var(--ex-muted);white-space:nowrap}',
      '.ex-t-number-line .nl-fixed{position:absolute;top:79px;width:0}',
      '.ex-t-number-line .nl-fixed::before{content:"";position:absolute;left:-6px;top:-1px;width:12px;height:12px;border-radius:50%;background:var(--ex-navy);border:2px solid #fff}',
      '.ex-t-number-line .nl-fixed b{position:absolute;top:-22px;left:0;translate:-50% 0;font-size:13px;font-weight:900;color:var(--ex-navy)}',
      '.ex-t-number-line .nl-tok{position:absolute;top:22px;translate:-50% 0;min-width:44px;min-height:40px;padding:4px 10px;z-index:2;cursor:grab}',
      '.ex-t-number-line .nl-tray .nl-tok{position:static;translate:none}',
      '.ex-t-number-line .nl-inner .nl-tok{margin-top:calc(var(--lvl,0) * -0px)}',
      '.ex-t-number-line .nl-inner .nl-tok::after{content:"";position:absolute;left:50%;top:100%;width:2px;height:calc(20px + var(--lvl,0) * 0px);translate:-1px 0;background:var(--ex-brand)}',
      '.ex-t-number-line .nl-inner .nl-tok.is-low{top:-14px} .ex-t-number-line .nl-inner .nl-tok.is-low::after{height:56px}',
      '.ex-t-number-line .nl-tok.is-drag{cursor:grabbing;z-index:5;transition:none}',
      '.ex-t-number-line .nl-band{position:absolute;top:79px;height:13px;background:rgb(4 145 165 / .35);border-radius:4px;pointer-events:none}',
      '.ex-t-number-line .nl-band.inf-l{border-top-left-radius:0;border-bottom-left-radius:0} .ex-t-number-line .nl-band.inf-r{border-top-right-radius:0;border-bottom-right-radius:0}',
      '.ex-t-number-line .nl-handle{position:absolute;top:62px;translate:-50% 0;width:44px;height:48px;border:0;background:transparent;padding:0;cursor:grab;z-index:3}',
      '.ex-t-number-line .nl-handle span{display:block;font-family:"Cambria Math","Times New Roman",serif;font-size:46px;line-height:46px;font-weight:700;color:var(--ex-brand-ink)}',
      '.ex-t-number-line .nl-handle:focus-visible{box-shadow:var(--ex-focus);border-radius:10px}',
      '.ex-t-number-line .nl-handle em{position:absolute;top:-24px;left:50%;translate:-50% 0;font-style:normal;font-size:13px;font-weight:900;color:var(--ex-brand-ink);background:#e6f6f8;padding:1px 6px;border-radius:6px;white-space:nowrap}',
      '.ex-t-number-line .nl-ctrls{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.ex-t-number-line .nl-ctrl{display:flex;flex-direction:column;gap:6px;padding:10px;border:2px solid var(--ex-line);border-radius:16px;background:#fff}',
      '.ex-t-number-line .nl-ctrl .ex-row{gap:6px}',
      '.ex-t-number-line .nl-ctrl .ex-chip{min-height:40px;padding:4px 10px;font-size:14px;flex:1}',
      '.ex-t-number-line .nl-note{font-family:"Cambria Math","Times New Roman",serif;font-size:28px;font-weight:700;text-align:center;letter-spacing:.02em}',
      '.ex-t-number-line .nl-note.is-ok{color:var(--ex-ok)} .ex-t-number-line .nl-note.is-ko{color:var(--ex-ko)}'
    ].join('\n'),
    items: [
      { id: 'nl-milieu', subject: 'maths', level: '1ere', chapter: 'Activités dans un repère', dir: 'ltr', lang: 'fr',
        prompt: 'A a pour abscisse −2 et B pour abscisse 5. Place le milieu I de [AB].',
        min: -4, max: 7, step: 0.5, tick: 0.5, labelEvery: 1,
        fixed: [{ v: -2, label: 'A' }, { v: 5, label: 'B' }],
        tokens: [{ label: 'I', value: 1.5 }],
        solution: 'I = 1,5',
        feedback: 'x<sub>I</sub> = (x<sub>A</sub> + x<sub>B</sub>)/2 = (−2 + 5)/2 = 3/2 = 1,5.' },
      { id: 'nl-ordre', subject: 'maths', level: '2eme', chapter: 'Calcul dans ℝ', dir: 'ltr', lang: 'fr',
        prompt: 'Pour a = 0,5, place a, a², √a et 1/a sur la droite.',
        min: 0, max: 2.5, step: 0.05, tick: 0.1, labelEvery: 0.5,
        tokens: [{ label: 'a', value: 0.5, tol: 0.05 }, { label: 'a²', value: 0.25, tol: 0.05 }, { label: '√a', value: 0.7071, tol: 0.06 }, { label: '1/a', value: 2, tol: 0.05 }],
        solution: 'a² = 0,25 &lt; a = 0,5 &lt; √a ≈ 0,707 &lt; 1/a = 2',
        feedback: 'Si 0 &lt; a &lt; 1, alors a² &lt; a &lt; √a &lt; 1/a.' },
      { id: 'nl-abs', subject: 'maths', level: '2eme', chapter: 'Calcul dans ℝ — valeur absolue', dir: 'ltr', lang: 'fr', mode: 'interval',
        prompt: 'Construis l’ensemble des x tels que |x − 3| ≤ 2.',
        min: -1, max: 7, step: 0.5, tick: 0.5, labelEvery: 1,
        answer: { a: 1, b: 5, ac: true, bc: true },
        feedback: '|x − 3| est la distance de x à 3 : on garde les points à 2 unités au plus de 3, bornes comprises.' },
      { id: 'nl-ineq', subject: 'maths', level: '1ere', chapter: 'Inéquations du 1er degré', dir: 'ltr', lang: 'fr', mode: 'interval',
        prompt: 'Résous −2x + 4 &gt; 0 et construis l’ensemble des solutions.',
        min: -3, max: 5, step: 0.5, tick: 0.5, labelEvery: 1,
        answer: { a: null, b: 2, ac: false, bc: false },
        feedback: '−2x &gt; −4 ⇔ x &lt; 2 : diviser par −2 change le sens de l’inégalité. La borne 2 est exclue (inégalité stricte).' },
      { id: 'nl-produit', subject: 'maths', level: '2eme', chapter: 'Signe d’un produit', dir: 'ltr', lang: 'fr', mode: 'interval',
        prompt: 'Résous (x − 1)(x + 2) ≤ 0 et construis l’ensemble des solutions.',
        min: -4, max: 3, step: 0.5, tick: 0.5, labelEvery: 1,
        answer: { a: -2, b: 1, ac: true, bc: true },
        feedback: 'Le produit est négatif entre les deux racines −2 et 1, et nul en ces racines : [−2 ; 1].' }
    ],
    mount: function (host, item, api) {
      var min = item.min, max = item.max, step = item.step || 1;
      var wrap = h('div', { class: 'nl' });
      var track = h('div', { class: 'nl-track', dir: 'ltr' });
      var inner = h('div', { class: 'nl-inner' }, h('div', { class: 'nl-line' }));
      track.appendChild(inner);
      function pct(v) { return (v - min) / (max - min) * 100; }
      function snap(v) { return U.clamp(Math.round((v - min) / step) * step + min, min, max); }
      function fromX(clientX) { var r = inner.getBoundingClientRect(); return min + (clientX - r.left) / r.width * (max - min); }
      var tick = item.tick || step, every = item.labelEvery || tick;
      var n = Math.round((max - min) / tick);
      for (var i = 0; i <= n; i++) {
        var v = min + i * tick;
        var major = Math.abs(v / every - Math.round(v / every)) < 1e-6;
        inner.appendChild(h('span', { class: 'nl-tick' + (major ? '' : ' is-minor'), style: { left: pct(v) + '%' } }, h('i'), major ? h('em', { text: fmt(v, 2) }) : null));
      }
      (item.fixed || []).forEach(function (f) { inner.appendChild(h('span', { class: 'nl-fixed', style: { left: pct(f.v) + '%' } }, h('b', { text: f.label }))); });
      return item.mode === 'interval' ? intervalMode() : pointsMode();

      function pointsMode() {
        var tray = h('div', { class: 'nl-tray' });
        var toks = item.tokens.map(function (t, k) {
          var el = h('button', { class: 'ex-chip nl-tok', type: 'button', html: t.label, 'aria-label': 'jeton ' + t.label });
          var o = { t: t, el: el, v: null, k: k };
          tray.appendChild(el);
          bindTok(o);
          return o;
        });
        var sel = null;
        var ro = h('div', { class: 'ms-readout ex-ltr', html: 'Glisse les jetons sur la droite (ou touche un jeton, puis la droite).' });
        wrap.appendChild(tray); wrap.appendChild(track); wrap.appendChild(ro);
        host.appendChild(wrap);
        function setPos(o, v) {
          o.v = snap(v);
          if (o.el.parentNode !== inner) inner.appendChild(o.el);
          o.el.style.left = pct(o.v) + '%';
          layout();
        }
        function layout() {
          var placed = toks.filter(function (o) { return o.v != null; }).sort(function (a, b) { return a.v - b.v; });
          var lastLow = false, prev = null;
          placed.forEach(function (o) {
            var close = prev && (pct(o.v) - pct(prev.v)) < 9;
            var low = close ? !lastLow : false;
            o.el.classList.toggle('is-low', low);
            lastLow = low; prev = o;
          });
          ro.innerHTML = placed.length ? placed.map(function (o) { return o.t.label + ' = <b>' + fmt(o.v, 2) + '</b>'; }).join(' · ') : ro.innerHTML;
          api.ready(toks.every(function (o) { return o.v != null; }));
        }
        function select(o) {
          sel = sel === o ? null : o;
          toks.forEach(function (x) { x.el.classList.toggle('is-selected', x === sel); });
          api.sfx('pick');
        }
        function bindTok(o) {
          var st = null;
          o.el.addEventListener('pointerdown', function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            st = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
            try { o.el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
          });
          o.el.addEventListener('pointermove', function (e) {
            if (!st || e.pointerId !== st.id) return;
            if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 6) { st.moved = true; o.el.classList.add('is-drag'); api.sfx('pick'); }
            if (st.moved) setPos(o, fromX(e.clientX));
          });
          function up(e) {
            if (!st || e.pointerId !== st.id) return;
            var moved = st.moved; st = null;
            o.el.classList.remove('is-drag');
            if (moved) { api.sfx('drop'); return; }
            if (o.v == null) select(o); else o.el.focus();
          }
          o.el.addEventListener('pointerup', up);
          o.el.addEventListener('pointercancel', up);
          o.el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (o.v == null) { setPos(o, (min + max) / 2); api.sfx('drop'); } }
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              setPos(o, (o.v == null ? (min + max) / 2 : o.v) + (e.key === 'ArrowRight' ? 1 : -1) * step * (e.shiftKey ? 10 : 1));
              api.sfx('tap');
            }
          });
        }
        track.addEventListener('pointerdown', function (e) {
          if (e.target.closest('.nl-tok')) return;
          var target = sel || (toks.filter(function (o) { return o.v == null; }).length === 1 ? toks.filter(function (o) { return o.v == null; })[0] : null);
          if (!target) return;
          setPos(target, fromX(e.clientX));
          sel = null; toks.forEach(function (x) { x.el.classList.remove('is-selected'); });
          api.sfx('drop');
        });
        return {
          check: function () {
            var bad = 0;
            toks.forEach(function (o) {
              var ok = Math.abs(o.v - o.t.value) <= (o.t.tol != null ? o.t.tol : step / 2) + 1e-9;
              o.el.classList.add(ok ? 'is-ok' : 'is-ko');
              if (!ok) bad++;
            });
            return { correct: bad === 0, feedback: item.feedback || '', solution: item.solution || toks.map(function (o) { return o.t.label + ' = ' + fmt(o.t.value, 2); }).join(' · ') };
          }
        };
      }

      function intervalMode() {
        var s = { a: snap(min + (max - min) * 0.3), b: snap(min + (max - min) * 0.7), ac: true, bc: true, ai: false, bi: false };
        var A0 = item.answer || {};
        if (A0.a != null && A0.b != null && Math.abs(s.a - A0.a) < 1e-9 && Math.abs(s.b - A0.b) < 1e-9) { s.a = snap(s.a + step); s.b = snap(s.b + 2 * step); }
        var band = h('div', { class: 'nl-band' });
        var hA = h('button', { class: 'nl-handle', type: 'button', 'aria-label': 'borne gauche' }, h('em'), h('span'));
        var hB = h('button', { class: 'nl-handle', type: 'button', 'aria-label': 'borne droite' }, h('em'), h('span'));
        inner.appendChild(band); inner.appendChild(hA); inner.appendChild(hB);
        var note = h('div', { class: 'nl-note ex-ltr', 'aria-live': 'polite' });
        function chip(label, on) { return h('button', { class: 'ex-chip', type: 'button', 'aria-pressed': on ? 'true' : 'false', html: label }); }
        var aInf = chip('−∞', false), aClose = chip('[ fermé', true), aOpen = chip('] ouvert', false);
        var bInf = chip('+∞', false), bClose = chip('fermé ]', true), bOpen = chip('ouvert [', false);
        var ctrls = h('div', { class: 'nl-ctrls', dir: 'ltr' },
          h('div', { class: 'nl-ctrl' }, h('span', { class: 'ex-label', text: 'Borne gauche' }), h('div', { class: 'ex-row' }, aClose, aOpen), h('div', { class: 'ex-row' }, aInf)),
          h('div', { class: 'nl-ctrl' }, h('span', { class: 'ex-label', text: 'Borne droite' }), h('div', { class: 'ex-row' }, bClose, bOpen), h('div', { class: 'ex-row' }, bInf)));
        wrap.appendChild(note); wrap.appendChild(track); wrap.appendChild(ctrls);
        wrap.appendChild(h('p', { class: 'ex-hint', text: 'Glisse les crochets sur la droite, puis choisis s’ils sont fermés, ouverts ou à l’infini.' }));
        host.appendChild(wrap);
        function changed() { api.ready(true); paint(); }
        aClose.addEventListener('click', function () { s.ac = true; s.ai = false; api.sfx('tap'); changed(); });
        aOpen.addEventListener('click', function () { s.ac = false; s.ai = false; api.sfx('tap'); changed(); });
        aInf.addEventListener('click', function () { s.ai = !s.ai; api.sfx('tap'); changed(); });
        bClose.addEventListener('click', function () { s.bc = true; s.bi = false; api.sfx('tap'); changed(); });
        bOpen.addEventListener('click', function () { s.bc = false; s.bi = false; api.sfx('tap'); changed(); });
        bInf.addEventListener('click', function () { s.bi = !s.bi; api.sfx('tap'); changed(); });
        function paint() {
          var l = s.ai ? 0 : pct(s.a), r = s.bi ? 100 : pct(s.b);
          band.style.left = (s.ai ? -4 : l) + '%'; band.style.width = ((s.bi ? 104 : r) - (s.ai ? -4 : l)) + '%';
          band.classList.toggle('inf-l', s.ai); band.classList.toggle('inf-r', s.bi);
          hA.style.display = s.ai ? 'none' : ''; hB.style.display = s.bi ? 'none' : '';
          hA.style.left = l + '%'; hB.style.left = r + '%';
          hA.querySelector('span').textContent = s.ac ? '[' : ']';
          hB.querySelector('span').textContent = s.bc ? ']' : '[';
          hA.querySelector('em').textContent = fmt(s.a, 2); hB.querySelector('em').textContent = fmt(s.b, 2);
          [[aClose, !s.ai && s.ac], [aOpen, !s.ai && !s.ac], [aInf, s.ai], [bClose, !s.bi && s.bc], [bOpen, !s.bi && !s.bc], [bInf, s.bi]].forEach(function (x) { x[0].setAttribute('aria-pressed', x[1] ? 'true' : 'false'); });
          note.textContent = intervalText(s.ai ? null : s.a, s.bi ? null : s.b, s.ac, s.bc);
        }
        function drag(handle, key) {
          var on = false;
          handle.addEventListener('pointerdown', function (e) { on = true; e.preventDefault(); e.stopPropagation(); try { handle.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } api.sfx('pick'); });
          handle.addEventListener('pointermove', function (e) {
            if (!on) return;
            var v = snap(fromX(e.clientX));
            if (key === 'a') s.a = s.bi ? v : Math.min(v, s.b); else s.b = s.ai ? v : Math.max(v, s.a);
            changed();
          });
          var up = function () { if (on) { on = false; api.sfx('drop'); } };
          handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
          handle.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            var d = (e.key === 'ArrowRight' ? 1 : -1) * step;
            if (key === 'a') s.a = U.clamp(snap(s.a + d), min, s.bi ? max : s.b); else s.b = U.clamp(snap(s.b + d), s.ai ? min : s.a, max);
            api.sfx('tap'); changed();
          });
        }
        drag(hA, 'a'); drag(hB, 'b');
        track.addEventListener('pointerdown', function (e) {
          if (e.target.closest('.nl-handle')) return;
          var v = snap(fromX(e.clientX));
          if (!s.ai && (s.bi || Math.abs(v - s.a) <= Math.abs(v - s.b))) s.a = s.bi ? v : Math.min(v, s.b);
          else if (!s.bi) s.b = s.ai ? v : Math.max(v, s.a);
          api.sfx('tap'); changed();
        });
        paint();
        return {
          check: function () {
            var A = item.answer;
            var leftOk = A.a == null ? s.ai : (!s.ai && Math.abs(s.a - A.a) < 1e-9 && s.ac === !!A.ac);
            var rightOk = A.b == null ? s.bi : (!s.bi && Math.abs(s.b - A.b) < 1e-9 && s.bc === !!A.bc);
            var ok = leftOk && rightOk;
            note.classList.add(ok ? 'is-ok' : 'is-ko');
            band.style.background = ok ? 'rgb(138 255 107 / .6)' : 'rgb(255 59 62 / .3)';
            var hint = '';
            if (!ok) {
              var boundsOk = (A.a == null ? s.ai : (!s.ai && Math.abs(s.a - A.a) < 1e-9)) && (A.b == null ? s.bi : (!s.bi && Math.abs(s.b - A.b) < 1e-9));
              if (boundsOk) hint = 'Les bornes sont justes : vérifie les crochets (inclus ou exclus).';
            }
            return { correct: ok, feedback: (hint ? hint + ' ' : '') + (item.feedback || ''), solution: intervalText(A.a, A.b, A.ac, A.bc) };
          }
        };
      }
    }
  });

  /* ======================================================================
     predict-reveal — predict, then the experiment plays
     item = { scene: 'redox' | 'redox2' | 'osmosis' | 'chatelier' | 'lenz' | 'sarcomere',
              options: [...], answer: index, caption, feedback }
     ====================================================================== */
  // Scene colours are the physical colours of the species (copper sulfate blue,
  // copper deposit, NO2 brown, onion-cell purple): no brand token stands for them.
  var SCENES = {
    redox: '<svg viewBox="0 0 320 234" class="ex-svg">' +
      '<path d="M100 40 v150 a10 10 0 0 0 10 10 h100 a10 10 0 0 0 10 -10 v-150" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<rect class="pr-sol" x="102" y="80" width="116" height="118" rx="8" fill="#4f9ee0"/>' +
      '<rect x="150" y="20" width="20" height="160" rx="3" fill="#a3adb8" stroke="#6b7684" stroke-width="2"/>' +
      '<rect class="pr-dep" x="148" y="84" width="24" height="96" rx="4" fill="#b4532a"/>' +
      '<text x="160" y="14" text-anchor="middle" font-size="13" font-weight="800" fill="#172e5b">Zn</text>' +
      '<text x="160" y="226" text-anchor="middle" font-size="12" font-weight="700" fill="#586989" class="pr-lab">Cu²⁺ + SO₄²⁻</text>' +
      '</svg>',
    redox2: '<svg viewBox="0 0 340 210" class="ex-svg">' +
      '<g><path d="M30 50 v140 a8 8 0 0 0 8 8 h104 a8 8 0 0 0 8 -8 v-140" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<rect class="pr-sol" x="32" y="86" width="116" height="110" rx="7" fill="#4f9ee0"/>' +
      '<rect x="80" y="28" width="20" height="150" rx="3" fill="#a3adb8" stroke="#6b7684" stroke-width="2"/>' +
      '<rect class="pr-dep" x="78" y="90" width="24" height="88" rx="4" fill="#b4532a"/>' +
      '<text x="90" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#172e5b">Zn dans Cu²⁺</text></g>' +
      '<g><path d="M190 50 v140 a8 8 0 0 0 8 8 h104 a8 8 0 0 0 8 -8 v-140" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<rect x="192" y="86" width="116" height="110" rx="7" fill="#e6eef5"/>' +
      '<rect x="240" y="28" width="20" height="150" rx="3" fill="#c8733f" stroke="#8d4a22" stroke-width="2"/>' +
      '<text x="250" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#172e5b">Cu dans Zn²⁺</text>' +
      '<text class="pr-show" x="250" y="150" text-anchor="middle" font-size="12" font-weight="800" fill="#586989">rien</text></g>' +
      '</svg>',
    osmosis: '<svg viewBox="0 0 330 170" class="ex-svg">' +
      [0, 1, 2].map(function (k) {
        var x = 10 + k * 106;
        return '<g><rect x="' + x + '" y="20" width="100" height="130" rx="10" fill="#fbf6fb" stroke="#7a8f4a" stroke-width="5"/>' +
          '<g class="pr-shrink" style="transform-origin:' + (x + 50) + 'px 85px"><rect x="' + (x + 8) + '" y="28" width="84" height="114" rx="9" fill="#f2e2f0" stroke="#b67fb0" stroke-width="2"/>' +
          '<rect x="' + (x + 16) + '" y="38" width="68" height="94" rx="14" fill="#9b3d8f"/></g>' +
          '<circle cx="' + (x + 24) + '" cy="44" r="6" fill="#6d5b8c"/></g>';
      }).join('') +
      '</svg>',
    chatelier: '<svg viewBox="0 0 320 210" class="ex-svg">' +
      '<path d="M140 20 h40 v50 a60 60 0 1 1 -40 0 z" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<circle class="pr-gas" cx="160" cy="118" r="55" fill="#b5622c" opacity=".35"/>' +
      '<rect x="138" y="12" width="44" height="12" rx="3" fill="#172e5b"/>' +
      '<g class="pr-show"><path d="M160 200 c-18 -10 -14 -26 0 -40 c14 14 18 30 0 40z" fill="#f28b14"/><path d="M160 198 c-8 -6 -6 -14 0 -22 c6 8 8 16 0 22z" fill="#ffd25c"/></g>' +
      '<text x="250" y="110" font-size="12" font-weight="700" fill="#586989">2 NO₂ ⇌ N₂O₄</text>' +
      '</svg>',
    lenz: '<svg viewBox="0 0 340 170" class="ex-svg">' +
      '<g class="pr-move"><rect x="20" y="68" width="60" height="34" rx="4" fill="#3a6fd8"/><rect x="80" y="68" width="60" height="34" rx="4" fill="#e5484d"/>' +
      '<text x="50" y="90" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">S</text><text x="110" y="90" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">N</text></g>' +
      '<path d="M150 85 h16" stroke="#172e5b" stroke-width="3" marker-end="url(#pr-arr)"/>' +
      [0, 1, 2, 3, 4, 5].map(function (k) { return '<ellipse cx="' + (200 + k * 18) + '" cy="85" rx="9" ry="40" fill="none" stroke="#c46a3a" stroke-width="4"/>'; }).join('') +
      '<path d="M200 125 v30 h90 v-30" fill="none" stroke="#c46a3a" stroke-width="3"/>' +
      '<g class="pr-show"><circle cx="185" cy="30" r="15" fill="#e5484d"/><text x="185" y="35" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">N</text>' +
      '<path d="M170 60 h-26" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/><path d="M146 54 l-8 6 l8 6" fill="none" stroke="#e5484d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<defs><marker id="pr-arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#172e5b"/></marker></defs>' +
      '</svg>',
    sarcomere: '<svg viewBox="0 0 340 150" class="ex-svg">' +
      '<g class="pr-left"><rect x="36" y="20" width="6" height="110" rx="2" fill="#172e5b"/>' +
      [40, 62, 84, 106].map(function (y) { return '<rect x="42" y="' + (y - 2) + '" width="100" height="5" rx="2" fill="#0491a5"/>'; }).join('') + '</g>' +
      '<g class="pr-right"><rect x="298" y="20" width="6" height="110" rx="2" fill="#172e5b"/>' +
      [40, 62, 84, 106].map(function (y) { return '<rect x="198" y="' + (y - 2) + '" width="100" height="5" rx="2" fill="#0491a5"/>'; }).join('') + '</g>' +
      [51, 73, 95].map(function (y) { return '<rect x="110" y="' + (y - 4) + '" width="120" height="9" rx="4" fill="#7b4ddb"/>'; }).join('') +
      '<text x="39" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="#172e5b" class="pr-z1">Z</text>' +
      '<text x="301" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="#172e5b" class="pr-z2">Z</text>' +
      '<text x="170" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="#7b4ddb">myosine (bande A)</text>' +
      '<text x="70" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="#036b7a">actine</text>' +
      '</svg>'
  };
  WaelEx.register({
    type: 'predict-reveal',
    name: 'Prédire puis révéler',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant — « Que va-t-il se passer ? »',
    blurb: 'Fais ta prédiction, puis l’expérience se joue sous tes yeux. Se tromper ici fait apprendre.',
    css: [
      '.ex-t-predict-reveal .pr{display:flex;flex-direction:column;gap:12px}',
      '.ex-t-predict-reveal .pr-scene{position:relative}',
      '.ex-t-predict-reveal .pr-scene .ex-svg{max-height:min(230px,32vh);margin:0 auto}',
      '.ex-t-predict-reveal .pr-tag{position:absolute;top:10px;inset-inline-start:10px;padding:3px 10px;border-radius:999px;background:var(--ex-cream);color:var(--ex-edge-gold);font-size:12px;font-weight:800}',
      '.ex-t-predict-reveal .pr-cap{display:none;text-align:center;font-weight:800;color:var(--ex-brand-ink);padding:6px 10px;border-radius:12px;background:#eef6f8}',
      '.ex-t-predict-reveal .is-reveal + .pr-cap{display:block;animation:ex-up 260ms 900ms both}',
      '.ex-t-predict-reveal .pr-list{display:flex;flex-direction:column;gap:10px}',
      '.ex-t-predict-reveal .pr-sol{transition:fill 1600ms ease 200ms}',
      '.ex-t-predict-reveal .pr-dep{opacity:0;transition:opacity 1600ms ease 400ms}',
      '.ex-t-predict-reveal .pr-show{opacity:0;transition:opacity 500ms ease 300ms}',
      '.ex-t-predict-reveal .pr-shrink{transition:transform 1600ms cubic-bezier(.22,1,.36,1) 200ms}',
      '.ex-t-predict-reveal .pr-gas{transition:opacity 1800ms ease 500ms}',
      '.ex-t-predict-reveal .pr-move{transition:transform 1000ms cubic-bezier(.22,1,.36,1)}',
      '.ex-t-predict-reveal .pr-left,.ex-t-predict-reveal .pr-right,.ex-t-predict-reveal .pr-z1,.ex-t-predict-reveal .pr-z2{transition:transform 1400ms cubic-bezier(.22,1,.36,1) 200ms}',
      '.ex-t-predict-reveal .is-reveal .pr-sol{fill:#d9ebf2}',
      '.ex-t-predict-reveal .is-reveal .pr-dep{opacity:1}',
      '.ex-t-predict-reveal .is-reveal .pr-show{opacity:1}',
      '.ex-t-predict-reveal .is-reveal .pr-shrink{transform:scale(.62)}',
      '.ex-t-predict-reveal .is-reveal .pr-gas{opacity:.9}',
      '.ex-t-predict-reveal .is-reveal .pr-move{transform:translateX(26px)}',
      '.ex-t-predict-reveal .is-reveal .pr-left,.ex-t-predict-reveal .is-reveal .pr-z1{transform:translateX(30px)}',
      '.ex-t-predict-reveal .is-reveal .pr-right,.ex-t-predict-reveal .is-reveal .pr-z2{transform:translateX(-30px)}'
    ].join('\n'),
    items: [
      { id: 'pr-zinc', subject: 'physique', level: '3eme', chapter: 'Oxydoréduction', dir: 'ltr', lang: 'fr', scene: 'redox',
        prompt: 'On plonge une lame de zinc dans une solution bleue de sulfate de cuivre. Que va-t-on observer ?',
        options: ['Rien ne se passe', 'Un dépôt rouge sur la lame, la solution se décolore', 'Des bulles de gaz, la solution devient plus bleue', 'La lame de zinc se recouvre d’un dépôt blanc'], answer: 1,
        caption: 'Zn + Cu²⁺ → Zn²⁺ + Cu',
        feedback: 'Zn est plus réducteur que Cu : il cède des électrons aux ions Cu²⁺, qui se déposent en cuivre métallique rouge. Les ions Cu²⁺ (bleus) disparaissent.' },
      { id: 'pr-classification', subject: 'physique', level: '3eme', chapter: 'Classification électrochimique', dir: 'ltr', lang: 'fr', scene: 'redox2',
        prompt: 'Zinc dans du sulfate de cuivre, et cuivre dans du sulfate de zinc. Où se passe-t-il quelque chose ?',
        options: ['Seulement pour le zinc dans Cu²⁺', 'Seulement pour le cuivre dans Zn²⁺', 'Dans les deux béchers', 'Dans aucun des deux'], answer: 0,
        caption: 'Zn + Cu²⁺ → Zn²⁺ + Cu ; la réaction inverse n’a pas lieu',
        feedback: 'Zn est plus réducteur que Cu, donc Zn + Cu²⁺ → Zn²⁺ + Cu. La réaction inverse n’a pas lieu.' },
      { id: 'pr-osmose', subject: 'svt', level: '1ere', chapter: 'Échanges cellulaires — osmose', dir: 'ltr', lang: 'fr', scene: 'osmosis',
        prompt: 'On place de l’épiderme d’oignon rouge dans une solution de NaCl concentrée (hypertonique). Que voit-on au microscope ?',
        options: ['Les cellules gonflent : turgescence', 'La vacuole se rétracte, la membrane se décolle de la paroi', 'Les cellules éclatent', 'Rien ne change'], answer: 1,
        caption: 'Plasmolyse : l’eau sort de la cellule',
        feedback: 'L’eau sort de la cellule vers le milieu le plus concentré : c’est la plasmolyse. En milieu hypotonique, la cellule devient turgescente.' },
      { id: 'pr-chatelier', subject: 'physique', level: 'bac', chapter: 'Loi de modération', dir: 'ltr', lang: 'fr', scene: 'chatelier',
        prompt: '2 NO₂ (brun) ⇌ N₂O₄ (incolore) ; le sens direct est exothermique. On chauffe l’ampoule : quelle couleur prend-elle ?',
        options: ['Plus brune', 'Plus claire', 'Inchangée'], answer: 0, shuffle: false,
        caption: 'Le chauffage déplace l’équilibre dans le sens inverse : plus de NO₂',
        feedback: 'Une hausse de température favorise le sens endothermique, ici le sens inverse : NO₂ (brun) se forme.' },
      { id: 'pr-lenz', subject: 'physique', level: 'bac', chapter: 'Induction électromagnétique', dir: 'ltr', lang: 'fr', scene: 'lenz',
        prompt: 'On approche le pôle nord d’un aimant d’une bobine fermée. Quelle face apparaît du côté de l’aimant ?',
        options: ['Une face nord : la bobine repousse l’aimant', 'Une face sud : la bobine attire l’aimant', 'Aucune : il n’y a pas de courant'], answer: 0,
        caption: 'Face nord en regard : la bobine s’oppose à l’approche',
        feedback: 'Loi de Lenz : le courant induit s’oppose, par ses effets, à la cause qui lui donne naissance.' },
      { id: 'pr-sarcomere', subject: 'svt', level: 'bac', chapter: 'Contraction musculaire', dir: 'ltr', lang: 'fr', scene: 'sarcomere',
        prompt: 'Pendant la contraction, que deviennent la bande A, la bande I et la zone H ?',
        options: ['A inchangée ; I et H raccourcies', 'A, I et H raccourcies', 'A raccourcie ; I et H inchangées', 'A allongée ; I et H raccourcies'], answer: 0,
        caption: 'L’actine glisse entre la myosine : les Z se rapprochent',
        feedback: 'Les filaments d’actine glissent entre les filaments de myosine sans que leur longueur change : la bande A (myosine) garde sa longueur.' }
    ],
    mount: function (host, item, api) {
      var scene = h('div', { class: 'ms-card pr-scene' }, h('span', { class: 'pr-tag', text: 'Avant' }));
      scene.insertAdjacentHTML('beforeend', SCENES[item.scene] || '');
      var cap = h('div', { class: 'pr-cap', html: item.caption || '' });
      var opts = item.options.map(function (t, i) { return { t: t, i: i }; });
      if (item.shuffle !== false) opts = U.shuffle(opts);
      var sel = null;
      var list = h('div', { class: 'pr-list', role: 'radiogroup' });
      var tiles = opts.map(function (o, k) {
        var b = h('button', { class: 'ex-tile', type: 'button', role: 'radio', 'aria-checked': 'false' }, h('span', { class: 'ex-key', text: String(k + 1) }), h('span', { html: o.t }));
        b.addEventListener('click', function () {
          sel = k; api.sfx('tap');
          tiles.forEach(function (x, j) { x.classList.toggle('is-selected', j === k); x.setAttribute('aria-checked', j === k ? 'true' : 'false'); });
          api.ready(true);
        });
        list.appendChild(b);
        return b;
      });
      host.appendChild(h('div', { class: 'pr' }, scene, cap, h('span', { class: 'ex-label', text: 'Ta prédiction' }), list));
      return {
        check: function () {
          var ok = sel != null && opts[sel].i === item.answer;
          scene.classList.add('is-reveal');
          scene.querySelector('.pr-tag').textContent = 'Après';
          tiles.forEach(function (b, k) {
            b.classList.remove('is-selected');
            if (opts[k].i === item.answer) b.classList.add('is-ok');
            else if (k === sel) b.classList.add('is-ko');
            else b.classList.add('is-disabled');
          });
          return { correct: ok, feedback: item.feedback || '', solution: item.options[item.answer] };
        }
      };
    }
  });

  /* ======================================================================
     balance-eq — coefficient steppers with live atom / charge counters
     item = { reactants: [{ f: 'C₃H₈', atoms: { C: 3, H: 8 }, q?: 0 }], products: [...],
              answer: [1, 5, 3, 4], feedback }
     nuclear: { mode: 'nuclear', left: [{ sym, A, Z, coef? }], right: [{ sym, A, Z, coef?, blank?: true }],
                answer: { A, Z }, feedback }
     ====================================================================== */
  WaelEx.register({
    type: 'balance-eq',
    name: 'Équilibrer une équation',
    family: 'maths-sciences',
    inspiredBy: 'PhET « Balancing Chemical Equations »',
    blurb: 'Règle les coefficients avec les crans + et − : les compteurs d’atomes et de charges virent au vert quand tout est conservé.',
    css: [
      '.ex-t-balance-eq .be{display:flex;flex-direction:column;gap:14px}',
      '.ex-t-balance-eq .be-eq{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:8px 6px;padding:14px 8px;border:2px solid var(--ex-line);border-radius:20px;background:#fff}',
      '.ex-t-balance-eq .be-sp{display:flex;flex-direction:column;align-items:center;gap:6px}',
      '.ex-t-balance-eq .be-step{display:flex;align-items:center;gap:2px;border:2px solid var(--ex-line);border-radius:12px;background:#f7f9fc;padding:2px}',
      '.ex-t-balance-eq .be-step button{width:34px;height:40px;border:0;border-radius:9px;background:transparent;font-size:20px;font-weight:900;color:var(--ex-brand-ink)}',
      '.ex-t-balance-eq .be-step button:hover{background:#e6f6f8}',
      '.ex-t-balance-eq .be-step button:active{transform:translateY(1px)}',
      '.ex-t-balance-eq .be-step output{min-width:26px;text-align:center;font-weight:900;font-size:20px;font-variant-numeric:tabular-nums}',
      '.ex-t-balance-eq .be-step output.is-one{color:rgb(23 46 91 / .35)}',
      '.ex-t-balance-eq .be-f{font-size:21px;font-weight:700;white-space:nowrap}',
      '.ex-t-balance-eq .be-op{font-size:22px;font-weight:800;color:var(--ex-muted);padding-bottom:2px}',
      '.ex-t-balance-eq .be-count{width:100%;border-collapse:separate;border-spacing:0;border:2px solid var(--ex-line);border-radius:16px;overflow:hidden;background:#fff;font-variant-numeric:tabular-nums}',
      '.ex-t-balance-eq .be-count th,.ex-t-balance-eq .be-count td{padding:8px 10px;text-align:center;border-bottom:1px solid var(--ex-line);font-weight:700}',
      '.ex-t-balance-eq .be-count th{background:#eef6f8;color:var(--ex-brand-ink);font-size:12px;letter-spacing:.04em;text-transform:uppercase}',
      '.ex-t-balance-eq .be-count tr:last-child td{border-bottom:0}',
      '.ex-t-balance-eq .be-count td.el{font-weight:900;font-size:16px}',
      '.ex-t-balance-eq .be-count tr.is-eq td{background:var(--ex-ok-bg);color:var(--ex-ok)}',
      '.ex-t-balance-eq .be-count td.st{width:44px;font-size:16px}',
      '.ex-t-balance-eq .be-nuc{display:inline-flex;align-items:center;gap:2px;font-size:22px;font-weight:700}',
      '.ex-t-balance-eq .be-az{display:inline-flex;flex-direction:column;align-items:flex-end;font-size:12px;line-height:1.15;font-weight:800;color:var(--ex-ink)}',
      '.ex-t-balance-eq .be-az input{width:52px;min-height:34px;padding:2px 4px;font-size:15px;text-align:center;border-radius:9px}',
      '.ex-t-balance-eq .be-az input + input{margin-top:4px}',
      '.ex-t-balance-eq .be-coef{font-size:22px;font-weight:800;margin-inline-end:2px}'
    ].join('\n'),
    items: [
      { id: 'be-eau', subject: 'physique', level: '1ere', chapter: 'Réaction chimique', dir: 'ltr', lang: 'fr',
        prompt: 'Équilibre la synthèse de l’eau.',
        reactants: [{ f: 'H₂', atoms: { H: 2 } }, { f: 'O₂', atoms: { O: 2 } }], products: [{ f: 'H₂O', atoms: { H: 2, O: 1 } }],
        answer: [2, 1, 2],
        feedback: '2 H₂ + O₂ → 2 H₂O : 4 atomes H et 2 atomes O de chaque côté.' },
      { id: 'be-propane', subject: 'physique', level: '1ere', chapter: 'Hydrocarbures — combustion', dir: 'ltr', lang: 'fr',
        prompt: 'Équilibre la combustion du propane.',
        reactants: [{ f: 'C₃H₈', atoms: { C: 3, H: 8 } }, { f: 'O₂', atoms: { O: 2 } }], products: [{ f: 'CO₂', atoms: { C: 1, O: 2 } }, { f: 'H₂O', atoms: { H: 2, O: 1 } }],
        answer: [1, 5, 3, 4],
        feedback: 'Équilibre d’abord C (3 CO₂), puis H (4 H₂O), puis O : 6 + 4 = 10 atomes, donc 5 O₂.' },
      { id: 'be-methane', subject: 'physique', level: '3eme', chapter: 'Avancement d’une réaction', dir: 'ltr', lang: 'fr',
        prompt: 'Équilibre la combustion du méthane.',
        reactants: [{ f: 'CH₄', atoms: { C: 1, H: 4 } }, { f: 'O₂', atoms: { O: 2 } }], products: [{ f: 'CO₂', atoms: { C: 1, O: 2 } }, { f: 'H₂O', atoms: { H: 2, O: 1 } }],
        answer: [1, 2, 1, 2],
        feedback: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O : 4 atomes H donnent 2 H₂O, et 2 + 2 = 4 atomes O demandent 2 O₂.' },
      { id: 'be-permanganate', subject: 'physique', level: '3eme', chapter: 'Oxydoréduction en milieu acide', dir: 'ltr', lang: 'fr',
        prompt: 'Équilibre en milieu acide (atomes <b>et</b> charges).',
        reactants: [{ f: 'MnO₄⁻', atoms: { Mn: 1, O: 4 }, q: -1 }, { f: 'Fe²⁺', atoms: { Fe: 1 }, q: 2 }, { f: 'H₃O⁺', atoms: { H: 3, O: 1 }, q: 1 }],
        products: [{ f: 'Mn²⁺', atoms: { Mn: 1 }, q: 2 }, { f: 'Fe³⁺', atoms: { Fe: 1 }, q: 3 }, { f: 'H₂O', atoms: { H: 2, O: 1 } }],
        answer: [1, 5, 8, 1, 5, 12],
        feedback: 'MnO₄⁻ capte 5 électrons et chaque Fe²⁺ en cède 1. Vérifie aussi les charges : 17+ de chaque côté.' },
      { id: 'be-fission', subject: 'physique', level: 'bac', chapter: 'Réactions nucléaires', dir: 'ltr', lang: 'fr', mode: 'nuclear',
        prompt: 'Complète la fission de l’uranium 235 : trouve A et Z du strontium.',
        left: [{ sym: 'U', A: 235, Z: 92 }, { sym: 'n', A: 1, Z: 0 }],
        right: [{ sym: 'Xe', A: 140, Z: 54 }, { sym: 'Sr', blank: true }, { sym: 'n', A: 1, Z: 0, coef: 2 }],
        answer: { A: 94, Z: 38 },
        feedback: 'On conserve le nombre de masse (236 = 140 + A + 2) et le nombre de charge (92 = 54 + Z) : A = 94, Z = 38.' }
    ],
    mount: function (host, item, api) {
      return item.mode === 'nuclear' ? mountNuclear(host, item, api) : mountChem(host, item, api);
    }
  });
  function mountChem(host, item, api) {
    var sp = item.reactants.map(function (s) { return Object.assign({ side: 'L' }, s); }).concat(item.products.map(function (s) { return Object.assign({ side: 'R' }, s); }));
    var coef = sp.map(function () { return 1; });
    var els = [];
    sp.forEach(function (s) { Object.keys(s.atoms).forEach(function (e) { if (els.indexOf(e) < 0) els.push(e); }); });
    var charged = sp.some(function (s) { return s.q; });
    var eq = h('div', { class: 'be-eq ex-ltr' });
    var outs = [];
    sp.forEach(function (s, k) {
      if (k > 0) eq.appendChild(h('span', { class: 'be-op', text: s.side !== sp[k - 1].side ? '→' : '+' }));
      var out = h('output', { 'aria-live': 'polite' });
      var minus = h('button', { type: 'button', 'aria-label': 'diminuer le coefficient de ' + s.f, text: '−' });
      var plus = h('button', { type: 'button', 'aria-label': 'augmenter le coefficient de ' + s.f, text: '+' });
      minus.addEventListener('click', function () { if (coef[k] > 1) { coef[k]--; api.sfx('tap'); changed(); } });
      plus.addEventListener('click', function () { if (coef[k] < 15) { coef[k]++; api.sfx('tap'); changed(); } });
      outs.push(out);
      eq.appendChild(h('div', { class: 'be-sp' }, h('div', { class: 'be-step' }, minus, out, plus), h('div', { class: 'be-f', html: s.f })));
    });
    var tbody = h('tbody');
    var table = h('table', { class: 'be-count ex-ltr' }, h('thead', null, h('tr', null, h('th', { text: 'Élément' }), h('th', { text: 'Réactifs' }), h('th', { text: 'Produits' }), h('th', { text: '' }))), tbody);
    host.appendChild(h('div', { class: 'be' }, eq, table, h('p', { class: 'ex-hint', text: 'Un coefficient 1 ne s’écrit pas : il reste en gris.' })));
    function counts() {
      var rows = els.map(function (e) {
        var l = 0, r = 0;
        sp.forEach(function (s, k) { var n = (s.atoms[e] || 0) * coef[k]; if (s.side === 'L') l += n; else r += n; });
        return { e: e, l: l, r: r };
      });
      if (charged) {
        var ql = 0, qr = 0;
        sp.forEach(function (s, k) { var n = (s.q || 0) * coef[k]; if (s.side === 'L') ql += n; else qr += n; });
        rows.push({ e: 'charge', l: ql, r: qr, q: true });
      }
      return rows;
    }
    function qfmt(n) { return n === 0 ? '0' : (n > 0 ? n + '+' : Math.abs(n) + '−'); }
    var touched = false;
    function changed() { touched = true; paint(); }
    function paint() {
      outs.forEach(function (o, k) { o.textContent = String(coef[k]); o.classList.toggle('is-one', coef[k] === 1); });
      tbody.innerHTML = '';
      counts().forEach(function (r) {
        var ok = r.l === r.r;
        tbody.appendChild(h('tr', { class: ok ? 'is-eq' : '' }, h('td', { class: 'el', text: r.q ? 'Charges' : r.e }), h('td', { text: r.q ? qfmt(r.l) : String(r.l) }), h('td', { text: r.q ? qfmt(r.r) : String(r.r) }), h('td', { class: 'st', text: ok ? '✓' : '≠', 'aria-label': ok ? 'conservé' : 'non conservé' })));
      });
      api.ready(touched);
    }
    paint();
    return {
      check: function () {
        var exact = coef.every(function (c, k) { return c === item.answer[k]; });
        var balanced = counts().every(function (r) { return r.l === r.r; });
        var hint = '';
        if (!exact && balanced) hint = 'Ton équation est équilibrée, mais pas avec les plus petits entiers possibles : simplifie.';
        else if (!exact) hint = 'Regarde les lignes en rouge du compteur : il faut le même nombre de chaque atome des deux côtés.';
        eq.style.borderColor = exact ? 'var(--ex-edge-ok)' : 'var(--ex-red)';
        var parts = sp.map(function (s, k) { return (item.answer[k] === 1 ? '' : item.answer[k] + ' ') + s.f; });
        var sol = '';
        sp.forEach(function (s, k) { sol += (k ? (s.side !== sp[k - 1].side ? ' → ' : ' + ') : '') + parts[k]; });
        return { correct: exact, feedback: (hint ? hint + ' ' : '') + (item.feedback || ''), solution: sol };
      }
    };
  }
  function mountNuclear(host, item, api) {
    var inA, inZ;
    function nuc(s) {
      var co = s.coef && s.coef > 1 ? h('span', { class: 'be-coef', text: String(s.coef) }) : null;
      if (s.blank) {
        inA = h('input', { class: 'ex-input', type: 'text', inputmode: 'numeric', placeholder: 'A', 'aria-label': 'nombre de masse A' });
        inZ = h('input', { class: 'ex-input', type: 'text', inputmode: 'numeric', placeholder: 'Z', 'aria-label': 'nombre de charge Z' });
        return h('span', { class: 'be-nuc' }, co, h('span', { class: 'be-az' }, inA, inZ), h('span', { text: s.sym }));
      }
      return h('span', { class: 'be-nuc' }, co, h('span', { class: 'be-az' }, h('span', { text: String(s.A) }), h('span', { text: String(s.Z) })), h('span', { text: s.sym }));
    }
    var eq = h('div', { class: 'be-eq ex-ltr' });
    item.left.forEach(function (s, k) { if (k) eq.appendChild(h('span', { class: 'be-op', text: '+' })); eq.appendChild(nuc(s)); });
    eq.appendChild(h('span', { class: 'be-op', text: '→' }));
    item.right.forEach(function (s, k) { if (k) eq.appendChild(h('span', { class: 'be-op', text: '+' })); eq.appendChild(nuc(s)); });
    var tbody = h('tbody');
    var table = h('table', { class: 'be-count ex-ltr' }, h('thead', null, h('tr', null, h('th', { text: 'Conservation' }), h('th', { text: 'Avant' }), h('th', { text: 'Après' }), h('th', { text: '' }))), tbody);
    host.appendChild(h('div', { class: 'be' }, eq, table));
    function sum(list, key, unknown) {
      var t = 0, missing = false;
      list.forEach(function (s) { var c = s.coef || 1; if (s.blank) { if (unknown == null || !isFinite(unknown)) missing = true; else t += c * unknown; } else t += c * s[key]; });
      return missing ? null : t;
    }
    function paint() {
      var A = parseInt(inA.value, 10), Z = parseInt(inZ.value, 10);
      var rows = [
        { k: 'Nombre de masse A', l: sum(item.left, 'A'), r: sum(item.right, 'A', isFinite(A) ? A : null) },
        { k: 'Nombre de charge Z', l: sum(item.left, 'Z'), r: sum(item.right, 'Z', isFinite(Z) ? Z : null) }
      ];
      tbody.innerHTML = '';
      rows.forEach(function (r) {
        var ok = r.r != null && r.l === r.r;
        tbody.appendChild(h('tr', { class: ok ? 'is-eq' : '' }, h('td', { class: 'el', text: r.k, style: { 'font-size': '14px' } }), h('td', { text: String(r.l) }), h('td', { text: r.r == null ? '…' : String(r.r) }), h('td', { class: 'st', text: ok ? '✓' : (r.r == null ? '' : '≠') })));
      });
      api.ready(isFinite(A) && isFinite(Z));
    }
    inA.addEventListener('input', paint); inZ.addEventListener('input', paint);
    paint();
    return {
      check: function () {
        var A = parseInt(inA.value, 10), Z = parseInt(inZ.value, 10);
        var okA = A === item.answer.A, okZ = Z === item.answer.Z;
        inA.classList.add(okA ? 'is-ok' : 'is-ko'); inZ.classList.add(okZ ? 'is-ok' : 'is-ko');
        inA.readOnly = inZ.readOnly = true;
        return { correct: okA && okZ, feedback: item.feedback || '', solution: 'A = ' + item.answer.A + ', Z = ' + item.answer.Z };
      }
    };
  }

  /* ======================================================================
     punnett-grid — fill a genetics cross (échiquier de croisement)
     item = { p1: { label, gametes: ['R', 'B'] }, p2: { label, gametes: [...] },
              tokens: [['R', 'R'], ['R', 'B'], …] (genotypes offered, in display order),
              blankGametes?: true, pheno(alleles) → { label, c }, feedback }
     ====================================================================== */
  function gkey(alleles) { return alleles.slice().sort().join('|'); }
  function frac(n, d) { function g(a, b) { return b ? g(b, a % b) : a; } var k = g(n, d); return (n / k) + '/' + (d / k); }
  WaelEx.register({
    type: 'punnett-grid',
    name: 'Échiquier de croisement',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant — génétique pas à pas',
    blurb: 'Choisis un génotype, puis touche les cases de l’échiquier. La correction colore chaque case selon son phénotype.',
    css: [
      '.ex-t-punnett-grid .pu{display:flex;flex-direction:column;gap:14px}',
      '.ex-t-punnett-grid .pu-parents{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font-weight:800}',
      '.ex-t-punnett-grid .pu-parent{padding:6px 12px;border-radius:12px;background:#eef6f8;color:var(--ex-brand-ink);font-size:14.5px}',
      '.ex-t-punnett-grid .pu-x{font-size:20px;color:var(--ex-muted)}',
      '.ex-t-punnett-grid .ex-grid{max-width:420px;width:100%;margin:0 auto}',
      '.ex-t-punnett-grid .ex-grid > *{min-height:64px;font-size:18px}',
      '.ex-t-punnett-grid .pu-cell{border-radius:0;border:0;border-inline-end:1px solid var(--ex-line);border-bottom:1px solid var(--ex-line);background:#fff;cursor:pointer;flex-direction:column;gap:2px;transition:background-color 150ms}',
      '.ex-t-punnett-grid .pu-cell:hover{background:#f2f8fa}',
      '.ex-t-punnett-grid .pu-cell.is-empty::before{content:"?";color:rgb(23 46 91 / .25);font-weight:900}',
      '.ex-t-punnett-grid .pu-cell.is-head{background:#eef6f8;color:var(--ex-brand-ink)}',
      '.ex-t-punnett-grid .pu-cell.is-ok{box-shadow:inset 0 0 0 3px var(--ex-edge-ok)} .ex-t-punnett-grid .pu-cell.is-ko{box-shadow:inset 0 0 0 3px var(--ex-red);background:var(--ex-ko-bg)}',
      '.ex-t-punnett-grid .pu-cell small{font-size:11px;font-weight:800;color:var(--ex-muted)}',
      '.ex-t-punnett-grid .pu-cell .pu-sw{width:14px;height:14px;border-radius:50%;background:var(--c);border:2px solid rgb(0 0 0 / .1)}',
      '.ex-t-punnett-grid .pu-bank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
      '.ex-t-punnett-grid .pu-ratio{text-align:center;font-weight:800;color:var(--ex-brand-ink);padding:8px;border-radius:12px;background:#eef6f8;display:none}',
      '.ex-t-punnett-grid .ex-locked .pu-ratio{display:block}'
    ].join('\n'),
    items: [
      { id: 'pu-monohybride', subject: 'svt', level: '3eme', chapter: 'Génétique — monohybridisme', dir: 'ltr', lang: 'fr',
        prompt: 'Croisement de deux hétérozygotes Aa × Aa (A dominant). Remplis l’échiquier.',
        p1: { label: 'Aa [A]', gametes: ['A', 'a'] }, p2: { label: 'Aa [A]', gametes: ['A', 'a'] },
        tokens: [['A', 'A'], ['A', 'a'], ['a', 'a']],
        pheno: function (al) { return al.indexOf('A') >= 0 ? { label: '[A]', c: 'var(--ex-brand)' } : { label: '[a]', c: 'var(--ex-cream)' }; },
        feedback: 'On obtient 1/4 AA, 1/2 Aa et 1/4 aa, soit 3/4 de phénotype dominant [A] et 1/4 de phénotype récessif [a].' },
      { id: 'pu-codominance', subject: 'svt', level: '3eme', chapter: 'Génétique — codominance', dir: 'ltr', lang: 'fr',
        prompt: 'Belle-de-nuit rouge × blanche → F1 roses. Remplis l’échiquier F1 × F1 (R : rouge, B : blanc).',
        p1: { label: 'F1 rose (RB)', gametes: ['R', 'B'] }, p2: { label: 'F1 rose (RB)', gametes: ['R', 'B'] },
        tokens: [['R', 'R'], ['R', 'B'], ['B', 'B']],
        // flower colours: physical, not brand tokens
        pheno: function (al) { var n = al.filter(function (x) { return x === 'R'; }).length; return n === 2 ? { label: 'rouge', c: '#e5484d' } : n === 1 ? { label: 'rose', c: '#f7a8c4' } : { label: 'blanche', c: '#ffffff' }; },
        feedback: 'Aucun allèle ne domine : on obtient 1/4 rouges, 1/2 roses, 1/4 blanches.' },
      { id: 'pu-drosophile', subject: 'svt', level: '3eme', chapter: 'Génétique — hérédité liée au sexe', dir: 'ltr', lang: 'fr',
        prompt: 'Drosophile : femelle aux yeux blancs (XʷXʷ) × mâle aux yeux rouges (X⁺Y). Remplis l’échiquier de la F1.',
        p1: { label: '♀ XʷXʷ [w]', gametes: ['Xʷ', 'Xʷ'] }, p2: { label: '♂ X⁺Y [+]', gametes: ['X⁺', 'Y'] },
        tokens: [['X⁺', 'Xʷ'], ['Xʷ', 'Y'], ['X⁺', 'Y'], ['Xʷ', 'Xʷ']],
        pheno: function (al) {
          var male = al.indexOf('Y') >= 0, red = al.indexOf('X⁺') >= 0;
          return { label: (male ? '♂ ' : '♀ ') + (red ? 'rouges' : 'blancs'), c: red ? '#e5484d' : '#ffffff' };
        },
        feedback: 'Femelles aux yeux rouges (X⁺Xʷ), mâles aux yeux blancs (XʷY) : l’hérédité « croisée » signe un gène porté par X.' },
      { id: 'pu-testcross', subject: 'svt', level: '3eme', chapter: 'Génétique — test-cross', dir: 'ltr', lang: 'fr',
        prompt: 'Test-cross Aa × aa. Place d’abord les <b>gamètes</b> de chaque parent, puis remplis l’échiquier.',
        p1: { label: 'Aa [A]', gametes: ['A', 'a'] }, p2: { label: 'aa [a]', gametes: ['a', 'a'] }, blankGametes: true,
        tokens: [['A'], ['a'], ['A', 'A'], ['A', 'a'], ['a', 'a']],
        pheno: function (al) { return al.indexOf('A') >= 0 ? { label: '[A]', c: 'var(--ex-brand)' } : { label: '[a]', c: 'var(--ex-cream)' }; },
        feedback: 'Le parent aa ne donne que des gamètes a : on obtient 1/2 Aa [A] et 1/2 aa [a]. Les proportions reflètent les gamètes de l’individu testé.' }
    ],
    mount: function (host, item, api) {
      var stamp = null;
      var slots = [];  // { el, expect: [alleles], value: [alleles] | null, kind }
      var bank = h('div', { class: 'pu-bank', role: 'group', 'aria-label': 'génotypes' });
      var chips = item.tokens.map(function (t) {
        var c = h('button', { class: 'ex-chip', type: 'button', 'aria-pressed': 'false', text: t.join('') });
        c.addEventListener('click', function () {
          stamp = stamp === t ? null : t;
          chips.forEach(function (x, j) { x.setAttribute('aria-pressed', item.tokens[j] === stamp ? 'true' : 'false'); });
          api.sfx('pick');
        });
        bank.appendChild(c);
        return c;
      });
      var grid = h('div', { class: 'ex-grid ex-ltr', style: { '--cols': String(item.p2.gametes.length + 1) } });
      grid.appendChild(h('div', { class: 'is-corner', html: '♀ \\ ♂' }));
      function slot(expect, kind, extraCls) {
        var b = h('button', { class: 'pu-cell is-empty' + (extraCls || ''), type: 'button', 'aria-label': kind === 'g' ? 'gamète' : 'case' });
        var s = { el: b, expect: expect, value: null, kind: kind };
        b.addEventListener('click', function () {
          if (stamp) {
            if (s.value && gkey(s.value) === gkey(stamp)) { s.value = null; api.sfx('tap'); }
            else { s.value = stamp; api.sfx('drop'); }
          } else if (s.value) { s.value = null; api.sfx('tap'); }
          else { b.classList.add('ex-shake'); setTimeout(function () { b.classList.remove('ex-shake'); }, 330); return; }
          paint();
        });
        slots.push(s);
        return b;
      }
      item.p2.gametes.forEach(function (g) {
        grid.appendChild(item.blankGametes ? slot([g], 'g', ' is-head') : h('div', { class: 'is-head', text: g }));
      });
      item.p1.gametes.forEach(function (g1) {
        grid.appendChild(item.blankGametes ? slot([g1], 'g', ' is-head') : h('div', { class: 'is-head', text: g1 }));
        item.p2.gametes.forEach(function (g2) { grid.appendChild(slot([g1, g2], 'c')); });
      });
      var ratio = h('div', { class: 'pu-ratio' });
      host.appendChild(h('div', { class: 'pu' },
        h('div', { class: 'pu-parents ex-ltr' }, h('span', { class: 'pu-parent', text: item.p1.label }), h('span', { class: 'pu-x', text: '×' }), h('span', { class: 'pu-parent', text: item.p2.label })),
        grid, ratio,
        h('span', { class: 'ex-label', style: { 'text-align': 'center' }, text: 'Choisis un génotype, puis touche les cases' }), bank));
      function paint() {
        slots.forEach(function (s) {
          s.el.classList.toggle('is-empty', !s.value);
          s.el.textContent = s.value ? s.value.join('') : '';
        });
        api.ready(slots.every(function (s) { return !!s.value; }));
      }
      return {
        check: function () {
          var bad = 0, counts = {}, order = [];
          slots.forEach(function (s) {
            var ok = s.value && gkey(s.value) === gkey(s.expect);
            s.el.classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) bad++;
            if (s.kind === 'c') {
              var ph = item.pheno(s.expect);
              s.el.innerHTML = '';
              s.el.appendChild(h('span', { text: s.value ? s.value.join('') : '' }));
              s.el.appendChild(h('span', { class: 'pu-sw', style: { '--c': ph.c } }));
              s.el.appendChild(h('small', { text: ph.label }));
              if (!counts[ph.label]) { counts[ph.label] = 0; order.push(ph.label); }
              counts[ph.label]++;
            }
          });
          var total = slots.filter(function (s) { return s.kind === 'c'; }).length;
          ratio.textContent = order.map(function (l) { return frac(counts[l], total) + ' ' + l; }).join(' · ');
          var disp = function (al) { var t = item.tokens.filter(function (x) { return gkey(x) === gkey(al); })[0]; return (t || al).join(''); };
          var sol = slots.filter(function (s) { return s.kind === 'c'; }).map(function (s) { return disp(s.expect); }).join(', ');
          return { correct: bad === 0, feedback: item.feedback || '', solution: (item.blankGametes ? 'gamètes ' + item.p1.gametes.join(', ') + ' et ' + item.p2.gametes.join(', ') + ' ; ' : '') + 'cases : ' + sol };
        }
      };
    }
  });

  /* ======================================================================
     label-diagram — drag labels to the numbered parts of a diagram
     item = { svg: '<svg viewBox=…>…</svg>', targets: [{ x, y, label }] (viewBox units),
              distractors?: ['…'], feedback }
     ====================================================================== */
  var DIAGRAMS = {
    cellule: '<svg viewBox="0 0 360 240" class="ex-svg" role="img" aria-label="cellule végétale">' +
      '<rect x="22" y="16" width="316" height="208" rx="28" fill="#e3f1d6" stroke="#5f8f3a" stroke-width="8"/>' +
      '<rect x="34" y="28" width="292" height="184" rx="20" fill="#f6fbf0" stroke="#86b562" stroke-width="2"/>' +
      '<ellipse cx="205" cy="128" rx="92" ry="62" fill="#d6ecf6" stroke="#6aa9c7" stroke-width="2.5"/>' +
      '<circle cx="88" cy="78" r="27" fill="#d8c8f0" stroke="#7b4ddb" stroke-width="2.5"/><circle cx="92" cy="74" r="8" fill="#7b4ddb"/>' +
      '<g fill="#3fa34d" stroke="#2a7a37" stroke-width="2"><ellipse cx="300" cy="62" rx="18" ry="10"/><ellipse cx="78" cy="178" rx="18" ry="10" transform="rotate(-20 78 178)"/><ellipse cx="300" cy="186" rx="17" ry="10" transform="rotate(15 300 186)"/><ellipse cx="160" cy="46" rx="16" ry="9"/></g>' +
      '<g stroke="#a6e3a9" stroke-width="1.5"><path d="M288 62h24M66 178l22-8M290 182l20 6"/></g>' +
      '<g fill="#f6b26b" stroke="#c97d2e" stroke-width="2"><ellipse cx="92" cy="130" rx="17" ry="9"/></g>' +
      '<path d="M80 130 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" fill="none" stroke="#c97d2e" stroke-width="1.5"/>' +
      '</svg>',
    daniell: '<svg viewBox="0 0 360 240" class="ex-svg" role="img" aria-label="pile Daniell">' +
      '<path d="M88 66 V34 H272 V66" fill="none" stroke="#172e5b" stroke-width="3"/>' +
      '<circle cx="180" cy="34" r="12" fill="#fff6c8" stroke="#172e5b" stroke-width="2.5"/><path d="M172 26l16 16M188 26l-16 16" stroke="#172e5b" stroke-width="2"/>' +
      '<path d="M140 14 h80" stroke="#f28b14" stroke-width="3" stroke-linecap="round"/><path d="M212 8 l10 6 l-10 6" fill="none" stroke="#f28b14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="128" y="19" text-anchor="end" font-size="13" font-weight="900" fill="#f28b14">e⁻</text>' +
      '<path d="M30 110 v104 a8 8 0 0 0 8 8 h104 a8 8 0 0 0 8 -8 v-104" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<rect x="32" y="140" width="116" height="80" rx="6" fill="#e3e9f0"/>' +
      '<path d="M210 110 v104 a8 8 0 0 0 8 8 h104 a8 8 0 0 0 8 -8 v-104" fill="#fff" stroke="#172e5b" stroke-width="3"/>' +
      '<rect x="212" y="140" width="116" height="80" rx="6" fill="#7fb6e6"/>' +
      '<path d="M122 190 V96 H238 V190" fill="none" stroke="#e9d9a6" stroke-width="16" stroke-linejoin="round"/>' +
      '<path d="M122 190 V96 H238 V190" fill="none" stroke="#b49a4f" stroke-width="2" stroke-dasharray="1 0" opacity=".5"/>' +
      '<rect x="80" y="64" width="16" height="140" rx="3" fill="#a3adb8" stroke="#6b7684" stroke-width="2"/>' +
      '<rect x="264" y="64" width="16" height="140" rx="3" fill="#c8733f" stroke="#8d4a22" stroke-width="2"/>' +
      '<text x="88" y="236" text-anchor="middle" font-size="11" font-weight="800" fill="#586989">Zn²⁺</text>' +
      '</svg>',
    petrole: '<svg viewBox="0 0 360 240" class="ex-svg" role="img" aria-label="piège à pétrole">' +
      '<defs><clipPath id="ld-res"><path d="M0 150 Q180 50 360 150 L360 195 Q180 120 0 195 Z"/></clipPath></defs>' +
      '<rect width="360" height="240" fill="#efe6d4"/>' +
      '<path d="M0 120 Q180 20 360 120 L360 240 L0 240 Z" fill="#9f958c"/>' +
      '<path d="M0 150 Q180 50 360 150 L360 240 L0 240 Z" fill="#e5c587"/>' +
      '<g clip-path="url(#ld-res)"><rect x="0" y="96" width="360" height="22" fill="#d5ebf7"/><rect x="0" y="118" width="360" height="22" fill="#2f2a24"/>' +
      '<g fill="#c9a865" opacity=".6"><circle cx="40" cy="175" r="2"/><circle cx="70" cy="160" r="2"/><circle cx="300" cy="170" r="2"/><circle cx="330" cy="182" r="2"/><circle cx="270" cy="150" r="2"/></g></g>' +
      '<path d="M0 195 Q180 120 360 195 L360 240 L0 240 Z" fill="#5a4636"/>' +
      '<g stroke="#000" stroke-opacity=".12" stroke-width="1.5" fill="none"><path d="M0 60 Q180 -40 360 60"/><path d="M0 90 Q180 -10 360 90"/></g>' +
      '</svg>',
    circuit: '<svg viewBox="0 0 360 240" class="ex-svg" role="img" aria-label="circuit électrique">' +
      '<g fill="none" stroke="#172e5b" stroke-width="3">' +
      '<path d="M60 108 V50 H122"/><path d="M158 46 L124 50"/><path d="M158 50 H222"/><path d="M258 50 H300 V190 H200"/><path d="M160 190 H60 V132"/>' +
      '<path d="M134 190 V222 H160"/><path d="M200 222 H226 V190"/></g>' +
      '<circle cx="122" cy="50" r="4" fill="#172e5b"/><circle cx="158" cy="50" r="4" fill="#172e5b"/>' +
      '<g stroke="#172e5b" stroke-width="3"><path d="M40 108 H80"/><path d="M50 132 H70" stroke-width="6"/></g>' +
      '<circle cx="240" cy="50" r="17" fill="#fff" stroke="#172e5b" stroke-width="3"/><text x="240" y="56" text-anchor="middle" font-size="17" font-weight="900" fill="#172e5b">A</text>' +
      '<circle cx="180" cy="190" r="17" fill="#fff6c8" stroke="#172e5b" stroke-width="3"/><path d="M168 178l24 24M192 178l-24 24" stroke="#172e5b" stroke-width="2.5"/>' +
      '<circle cx="180" cy="222" r="17" fill="#fff" stroke="#172e5b" stroke-width="3"/><text x="180" y="228" text-anchor="middle" font-size="17" font-weight="900" fill="#172e5b">V</text>' +
      '<text x="32" y="104" font-size="13" font-weight="900" fill="#c8191c">+</text><text x="32" y="142" font-size="15" font-weight="900" fill="#172e5b">−</text>' +
      '</svg>'
  };
  WaelEx.register({
    type: 'label-diagram',
    name: 'Légender un schéma',
    family: 'maths-sciences',
    inspiredBy: 'Brilliant / BioDigital — étiquettes à placer',
    blurb: 'Chaque numéro du schéma attend son étiquette : glisse-la (ou touche-la puis la case) depuis la réserve.',
    css: [
      '.ex-t-label-diagram .ld{display:flex;flex-direction:column;gap:12px}',
      '.ex-t-label-diagram .ld-fig{position:relative}',
      '.ex-t-label-diagram .ld-fig .ex-svg{max-height:min(280px,30vh);margin:0 auto}',
      '.ex-t-label-diagram .ld-mk circle{fill:var(--ex-navy);stroke:#fff;stroke-width:3}',
      '.ex-t-label-diagram .ld-mk text{fill:#fff;font-size:13px;font-weight:900}',
      '.ex-t-label-diagram .ld-mk.is-hot circle{fill:var(--ex-brand)}',
      '.ex-t-label-diagram .ld-mk.is-ok circle{fill:var(--ex-edge-ok)} .ex-t-label-diagram .ld-mk.is-ko circle{fill:var(--ex-red)}',
      '.ex-t-label-diagram .ld-slots{display:grid;grid-template-columns:1fr;gap:6px}',
      '@media (min-width:560px){.ex-t-label-diagram .ld-slots{grid-template-columns:1fr 1fr}}',
      '.ex-t-label-diagram .ld-row{display:flex;align-items:center;gap:8px}',
      '.ex-t-label-diagram .ld-n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--ex-navy);color:#fff;font-weight:900;font-size:13px}',
      '.ex-t-label-diagram .ld-row .ex-drop{flex:1;min-height:48px;padding:3px;align-items:center;justify-content:center}',
      '.ex-t-label-diagram .ld-row .ex-drop:empty::after{content:"…";color:rgb(23 46 91 / .3);font-weight:900}',
      '.ex-t-label-diagram .ld-row .ex-chip{width:100%;font-size:14px;min-height:40px;padding:6px 10px}',
      '.ex-t-label-diagram .ld-bank{justify-content:center;min-height:60px;background:#f7f9fc}',
      '.ex-t-label-diagram .ld-bank .ex-chip{font-size:14px}'
    ].join('\n'),
    items: [
      { id: 'ld-cellule', subject: 'svt', level: '2eme', chapter: 'La cellule végétale', dir: 'ltr', lang: 'fr', svg: 'cellule',
        prompt: 'Légende la cellule végétale.',
        targets: [{ x: 22, y: 150, label: 'Paroi' }, { x: 205, y: 128, label: 'Vacuole' }, { x: 88, y: 78, label: 'Noyau' }, { x: 300, y: 62, label: 'Chloroplaste' }, { x: 92, y: 130, label: 'Mitochondrie' }],
        distractors: ['Centriole'],
        feedback: 'Paroi, grande vacuole et chloroplastes distinguent la cellule végétale de la cellule animale (qui possède des centrioles).' },
      { id: 'ld-daniell', subject: 'physique', level: 'bac', chapter: 'Piles électrochimiques', dir: 'ltr', lang: 'fr', svg: 'daniell',
        prompt: 'Légende la pile Daniell en fonctionnement.',
        targets: [{ x: 88, y: 175, label: 'Anode (Zn, pôle −)' }, { x: 272, y: 175, label: 'Cathode (Cu, pôle +)' }, { x: 180, y: 96, label: 'Pont salin' }, { x: 242, y: 14, label: 'Sens des électrons' }, { x: 305, y: 205, label: 'Solution de Cu²⁺' }],
        distractors: ['Électrode de platine'],
        feedback: 'Zn = anode (pôle −), Cu = cathode (pôle +) ; dans le circuit extérieur, les électrons vont de Zn vers Cu. Le pont salin ferme le circuit et assure la neutralité des solutions.' },
      { id: 'ld-petrole', subject: 'svt', level: '2eme', chapter: 'Le pétrole — gisement', dir: 'ltr', lang: 'fr', svg: 'petrole',
        prompt: 'Légende la coupe du gisement de pétrole (piège anticlinal).',
        targets: [{ x: 180, y: 82, label: 'Roche couverture' }, { x: 130, y: 107, label: 'Gaz' }, { x: 232, y: 129, label: 'Pétrole' }, { x: 60, y: 150, label: 'Roche réservoir' }, { x: 180, y: 205, label: 'Roche mère' }],
        distractors: ['Nappe phréatique'],
        feedback: 'Le pétrole naît dans la roche mère, migre vers le haut dans la roche réservoir poreuse, et reste piégé sous la roche couverture imperméable : le gaz au-dessus, le pétrole en dessous.' },
      { id: 'ld-circuit', subject: 'physique', level: '1ere', chapter: 'Circuit électrique', dir: 'ltr', lang: 'fr', svg: 'circuit',
        prompt: 'Nomme chaque dipôle du circuit.',
        targets: [{ x: 84, y: 120, label: 'Générateur' }, { x: 140, y: 30, label: 'Interrupteur' }, { x: 262, y: 30, label: 'Ampèremètre' }, { x: 206, y: 176, label: 'Lampe' }, { x: 206, y: 222, label: 'Voltmètre' }],
        distractors: ['Résistance'],
        feedback: 'L’ampèremètre se branche en série (il mesure le courant qui le traverse) ; le voltmètre en dérivation aux bornes de la lampe.' }
    ],
    mount: function (host, item, api) {
      var fig = h('div', { class: 'ms-card ld-fig' });
      fig.insertAdjacentHTML('beforeend', DIAGRAMS[item.svg] || item.svg || '');
      var svgEl = fig.querySelector('svg');
      var marks = item.targets.map(function (t, i) {
        var g = S('g', { class: 'ld-mk' }, S('circle', { cx: t.x, cy: t.y, r: 12 }), S('text', { x: t.x, y: t.y + 4.5, 'text-anchor': 'middle', text: String(i + 1) }));
        svgEl.appendChild(g);
        return g;
      });
      var slots = h('div', { class: 'ld-slots' });
      var zones = item.targets.map(function (t, i) {
        var z = h('div', { class: 'ex-drop', 'data-drop': 't' + i, 'data-single': '', tabindex: '0', role: 'button', 'aria-label': 'emplacement ' + (i + 1) });
        z.addEventListener('pointerenter', function () { marks[i].classList.add('is-hot'); });
        z.addEventListener('pointerleave', function () { marks[i].classList.remove('is-hot'); });
        z.addEventListener('focus', function () { marks[i].classList.add('is-hot'); });
        z.addEventListener('blur', function () { marks[i].classList.remove('is-hot'); });
        slots.appendChild(h('div', { class: 'ld-row' }, h('span', { class: 'ld-n', text: String(i + 1) }), z));
        return z;
      });
      var labels = item.targets.map(function (t, i) { return { text: t.label, i: i }; }).concat((item.distractors || []).map(function (d) { return { text: d, i: -1 }; }));
      var bank = h('div', { class: 'ex-drop ld-bank', 'data-drop': 'bank', 'aria-label': 'réserve d’étiquettes' });
      U.shuffle(labels).forEach(function (l) {
        bank.appendChild(h('div', { class: 'ex-chip', 'data-drag': '', 'data-i': String(l.i), tabindex: '0', role: 'button', 'aria-pressed': 'false', html: l.text }));
      });
      var wrap = h('div', { class: 'ld' }, fig, bank, slots);
      host.appendChild(wrap);
      var d = WaelEx.dnd(wrap, { onDrop: function () { api.ready(zones.every(function (z) { return !!z.querySelector('[data-drag]'); })); } });
      return {
        check: function () {
          var bad = 0;
          zones.forEach(function (z, i) {
            var c = z.querySelector('[data-drag]');
            var ok = c && c.getAttribute('data-i') === String(i);
            if (c) c.classList.add(ok ? 'is-ok' : 'is-ko');
            marks[i].classList.add(ok ? 'is-ok' : 'is-ko');
            if (!ok) bad++;
          });
          return { correct: bad === 0, feedback: item.feedback || '', solution: item.targets.map(function (t, i) { return (i + 1) + '. ' + t.label; }).join(' · ') };
        },
        destroy: function () { d.destroy(); }
      };
    }
  });

  /* ======================================================================
     vector-draw — drag the tip of an arrow on a grid
     item = { view: { xmin, xmax, ymin, ymax }, origin: [x, y], snap?: 0.5,
              answer: [dx, dy] (exact) | direction: [ux, uy] (direction only, ±angleTol°),
              draw?(P, g) background, points?: [{ x, y, label }], originLabel?,
              readout?(dx, dy) → html, axes?: true, feedback, solution }
     ====================================================================== */
  WaelEx.register({
    type: 'vector-draw',
    name: 'Tracer un vecteur',
    family: 'maths-sciences',
    inspiredBy: 'GeoGebra / Brilliant — flèche à étirer',
    blurb: 'Attrape la pointe de la flèche et étire-la sur le quadrillage : direction, sens et longueur comptent.',
    css: [
      '.ex-t-vector-draw .vd{display:flex;flex-direction:column;gap:12px}',
      '.ex-t-vector-draw .ms-plot{cursor:crosshair}',
      '.ex-t-vector-draw .vd-vec{stroke:var(--ex-orange);stroke-width:4;stroke-linecap:round}',
      '.ex-t-vector-draw .vd-head{fill:var(--ex-orange)}',
      '.ex-t-vector-draw .vd-tip{fill:#fff;stroke:var(--ex-orange);stroke-width:3;cursor:grab}',
      '.ex-t-vector-draw .vd-hit{fill:transparent;cursor:grab}',
      '.ex-t-vector-draw .vd-ok .vd-vec{stroke:var(--ex-edge-ok)} .ex-t-vector-draw .vd-ok .vd-head{fill:var(--ex-edge-ok)} .ex-t-vector-draw .vd-ok .vd-tip{stroke:var(--ex-edge-ok)}',
      '.ex-t-vector-draw .vd-ko .vd-vec{stroke:var(--ex-red)} .ex-t-vector-draw .vd-ko .vd-head{fill:var(--ex-red)} .ex-t-vector-draw .vd-ko .vd-tip{stroke:var(--ex-red)}',
      '.ex-t-vector-draw .vd-sol{stroke:var(--ex-edge-ok);stroke-width:3;stroke-dasharray:6 5;fill:none;opacity:0;transition:opacity 300ms}',
      '.ex-t-vector-draw.vd-showsol .vd-sol{opacity:1}'
    ].join('\n'),
    items: [
      { id: 'vd-poids', subject: 'physique', level: '1ere', chapter: 'Le poids', dir: 'ltr', lang: 'fr',
        prompt: 'Représente le poids P (4 N) de la boule suspendue. Échelle : 1 cm ↔ 2 N (un carreau = 1 cm).',
        view: { xmin: -3, xmax: 3, ymin: -4, ymax: 3 }, origin: [0, 0], originLabel: 'G', snap: 0.5, axes: false,
        answer: [0, -2],
        draw: function (P, g) {
          g.appendChild(S('path', { d: 'M' + P.X(-1.6) + ' ' + P.Y(2.6) + ' H' + P.X(1.6), stroke: 'var(--ex-ink)', 'stroke-width': 3 }));
          for (var k = -1.5; k <= 1.5; k += 0.5) g.appendChild(S('path', { d: 'M' + P.X(k) + ' ' + P.Y(2.6) + ' l8 -8', stroke: 'var(--ex-ink)', 'stroke-width': 1.5 }));
          g.appendChild(S('line', { x1: P.X(0), y1: P.Y(2.6), x2: P.X(0), y2: P.Y(0.45), stroke: 'var(--ex-muted)', 'stroke-width': 2 }));
          g.appendChild(S('circle', { cx: P.X(0), cy: P.Y(0), r: (P.X(0.45) - P.X(0)), fill: '#e6f6f8', stroke: 'var(--ex-brand)', 'stroke-width': 2.5 }));
        },
        readout: function (dx, dy) { var L = Math.hypot(dx, dy); return 'longueur <b>' + fmt(L, 2) + ' cm</b> ↔ <b>' + fmt(L * 2, 2) + ' N</b>'; },
        solution: 'origine en G, vertical, vers le bas, longueur 2 cm',
        feedback: 'Le poids a toujours pour origine le centre de gravité. Il est vertical et dirigé vers le bas : 4 N ↔ 2 cm.' },
      { id: 'vd-laplace', subject: 'physique', level: '3eme', chapter: 'Force de Laplace', dir: 'ltr', lang: 'fr',
        prompt: 'Vue de dessus : le courant va de A vers B (axe +x), le champ B⃗ sort de la page (axe +z, ⊙). Trace la <b>direction et le sens</b> de la force de Laplace F⃗.',
        view: { xmin: -3, xmax: 3, ymin: -3, ymax: 3 }, origin: [0, 0], snap: 0.5, axes: false,
        direction: [0, -1], angleTol: 10,
        draw: function (P, g) {
          [-2.2, 2.2].forEach(function (x) { g.appendChild(S('line', { x1: P.X(x), x2: P.X(x), y1: P.Y(2.8), y2: P.Y(-2.8), stroke: '#8a94a6', 'stroke-width': 5, 'stroke-linecap': 'round' })); });
          g.appendChild(S('line', { x1: P.X(-2.2), x2: P.X(2.2), y1: P.Y(0), y2: P.Y(0), stroke: 'var(--ex-navy)', 'stroke-width': 7, 'stroke-linecap': 'round' }));
          g.appendChild(S('text', { x: P.X(-2.2) - 6, y: P.Y(0) - 10, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 900, fill: 'var(--ex-ink)', text: 'A' }));
          g.appendChild(S('text', { x: P.X(2.2) + 6, y: P.Y(0) - 10, 'font-size': 13, 'font-weight': 900, fill: 'var(--ex-ink)', text: 'B' }));
          g.appendChild(S('path', { d: 'M' + P.X(0.9) + ' ' + (P.Y(0) - 14) + ' h28 m-7 -5 l7 5 l-7 5', fill: 'none', stroke: 'var(--ex-violet)', 'stroke-width': 2.5 }));
          g.appendChild(S('text', { x: P.X(0.9) + 36, y: P.Y(0) - 9, 'font-size': 13, 'font-weight': 900, fill: 'var(--ex-violet)', 'font-style': 'italic', text: 'I' }));
          [[-1.4, 1.8], [0, 2.2], [1.4, 1.8], [-1.4, -1.8], [0, -2.4], [1.4, -1.8], [-1.2, 0.9], [1.2, -0.9]].forEach(function (q) {
            g.appendChild(S('circle', { cx: P.X(q[0]), cy: P.Y(q[1]), r: 8, fill: 'none', stroke: 'var(--ex-muted)', 'stroke-width': 1.8 }));
            g.appendChild(S('circle', { cx: P.X(q[0]), cy: P.Y(q[1]), r: 2.4, fill: 'var(--ex-muted)' }));
          });
          g.appendChild(S('text', { x: P.X(-2.9), y: P.Y(2.6), 'font-size': 12, 'font-weight': 800, fill: 'var(--ex-muted)', text: 'B⃗ ⊙' }));
          g.appendChild(S('path', { d: 'M' + P.X(1.9) + ' ' + P.Y(-2.5) + ' h30 m-6 -4 l6 4 l-6 4 M' + P.X(1.9) + ' ' + P.Y(-2.5) + ' v-30 m-4 6 l4 -6 l4 6', fill: 'none', stroke: 'var(--ex-ink)', 'stroke-width': 1.6 }));
          g.appendChild(S('text', { x: P.X(1.9) + 34, y: P.Y(-2.5) + 4, 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-ink)', text: 'x' }));
          g.appendChild(S('text', { x: P.X(1.9) - 4, y: P.Y(-2.5) - 34, 'font-size': 11, 'font-weight': 800, fill: 'var(--ex-ink)', text: 'y' }));
        },
        readout: function (dx, dy) { if (!dx && !dy) return 'Étire la flèche depuis le milieu de la tige.'; var a = Math.round(Math.atan2(dy, dx) * 180 / Math.PI); return 'direction <b>' + a + '°</b> par rapport à +x'; },
        solution: 'F⃗ selon −y (vers le bas du schéma)',
        feedback: 'F⃗ = I·ℓ⃗ ∧ B⃗ : avec ℓ⃗ selon x et B⃗ selon z, x ∧ z = −y. Vérifie avec la règle de la main droite.' },
      { id: 'vd-composantes', subject: 'maths', level: '1ere', chapter: 'Activités dans un repère', dir: 'ltr', lang: 'fr',
        prompt: 'A(1 ; 3). Trace le vecteur AC⃗ de composantes (2 ; −1).',
        view: { xmin: -1, xmax: 6, ymin: -1, ymax: 5 }, origin: [1, 3], originLabel: 'A', snap: 1, axes: true,
        answer: [2, -1],
        readout: function (dx, dy) { return 'AC⃗ (<b>' + fmt(dx) + '</b> ; <b>' + fmt(dy) + '</b>) · C(<b>' + fmt(1 + dx) + '</b> ; <b>' + fmt(3 + dy) + '</b>)'; },
        solution: 'C(3 ; 2)',
        feedback: 'x<sub>C</sub> = 1 + 2 = 3 et y<sub>C</sub> = 3 − 1 = 2 : C(3 ; 2).' },
      { id: 'vd-parallelogramme', subject: 'maths', level: '2eme', chapter: 'Calcul vectoriel', dir: 'ltr', lang: 'fr',
        prompt: 'A(0 ; 0), B(3 ; 1), C(4 ; 3). Trace AD⃗ pour que ABCD soit un parallélogramme.',
        view: { xmin: -1, xmax: 5, ymin: -1, ymax: 4 }, origin: [0, 0], originLabel: 'A', snap: 1, axes: true,
        answer: [1, 2],
        points: [{ x: 3, y: 1, label: 'B' }, { x: 4, y: 3, label: 'C' }],
        draw: function (P, g) {
          g.appendChild(S('path', { d: 'M' + P.X(0) + ' ' + P.Y(0) + ' L' + P.X(3) + ' ' + P.Y(1) + ' L' + P.X(4) + ' ' + P.Y(3), fill: 'none', stroke: 'var(--ex-brand)', 'stroke-width': 2.5 }));
        },
        readout: function (dx, dy) { return 'AD⃗ (<b>' + fmt(dx) + '</b> ; <b>' + fmt(dy) + '</b>) · BC⃗ (1 ; 2)'; },
        solution: 'D(1 ; 2), car AD⃗ = BC⃗',
        feedback: 'ABCD est un parallélogramme si et seulement si AD⃗ = BC⃗ = (1 ; 2), donc D(1 ; 2).' }
    ],
    mount: function (host, item, api) {
      var v = item.view, snapStep = item.snap || 0.5;
      var P = plot({ xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax, xStep: 1, yStep: 1, w: 340, h: 340 * (v.ymax - v.ymin) / (v.xmax - v.xmin), padL: 16, padB: 16, hideXTicks: !item.axes, hideYTicks: !item.axes, axisAtEdge: !item.axes, hideO: !item.axes, aria: 'quadrillage' });
      if (!item.axes) { var ax = P.svg.querySelector('.ms-axes'); if (ax) ax.style.display = 'none'; }
      if (item.draw) item.draw(P, P.layer);
      var ox = item.origin[0], oy = item.origin[1];
      var sol = S('g', { class: 'vd-solg' });
      var vg = S('g');
      var line = S('line', { class: 'vd-vec' }), head = S('path', { class: 'vd-head' });
      var tip = S('circle', { class: 'vd-tip', r: 7 }), hit = S('circle', { class: 'vd-hit', r: 22 });
      vg.appendChild(line); vg.appendChild(head); vg.appendChild(tip); vg.appendChild(hit);
      P.top.appendChild(sol); P.top.appendChild(vg);
      (item.points || []).forEach(function (pt) {
        P.top.appendChild(S('circle', { cx: P.X(pt.x), cy: P.Y(pt.y), r: 5, class: 'ms-pt' }));
        P.top.appendChild(S('text', { x: P.X(pt.x) + 8, y: P.Y(pt.y) - 8, class: 'ms-ptlabel', text: pt.label }));
      });
      P.top.appendChild(S('circle', { cx: P.X(ox), cy: P.Y(oy), r: 5, fill: 'var(--ex-ink)' }));
      if (item.originLabel) P.top.appendChild(S('text', { x: P.X(ox) - 10, y: P.Y(oy) + 18, 'text-anchor': 'end', class: 'ms-ptlabel', text: item.originLabel }));
      var ro = h('div', { class: 'ms-readout ex-ltr' });
      host.appendChild(h('div', { class: 'vd' }, h('div', { class: 'ms-card' }, P.svg), ro, h('p', { class: 'ex-hint', text: 'Touche ou glisse sur le quadrillage pour placer la pointe (flèches du clavier aussi).' })));
      var d = { x: 0, y: 0 };
      var touched = false;
      function arrowPath(x1, y1, x2, y2) {
        var a = Math.atan2(y2 - y1, x2 - x1), L = 14, w = 8;
        var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
        return 'M' + x2 + ' ' + y2 + ' L' + (bx + w * Math.sin(a)) + ' ' + (by - w * Math.cos(a)) + ' L' + (bx - w * Math.sin(a)) + ' ' + (by + w * Math.cos(a)) + ' Z';
      }
      function paint() {
        var x1 = P.X(ox), y1 = P.Y(oy), x2 = P.X(ox + d.x), y2 = P.Y(oy + d.y);
        var has = d.x || d.y;
        var a = Math.atan2(y2 - y1, x2 - x1);
        line.setAttribute('x1', x1); line.setAttribute('y1', y1);
        line.setAttribute('x2', has ? x2 - 10 * Math.cos(a) : x1); line.setAttribute('y2', has ? y2 - 10 * Math.sin(a) : y1);
        head.setAttribute('d', has ? arrowPath(x1, y1, x2, y2) : '');
        tip.setAttribute('cx', x2); tip.setAttribute('cy', y2); hit.setAttribute('cx', x2); hit.setAttribute('cy', y2);
        ro.innerHTML = item.readout ? item.readout(d.x, d.y) : '(' + fmt(d.x) + ' ; ' + fmt(d.y) + ')';
        api.ready(touched && !!has);
      }
      function setTip(x, y) {
        var nx = U.clamp(Math.round(x / snapStep) * snapStep, v.xmin - ox, v.xmax - ox);
        var ny = U.clamp(Math.round(y / snapStep) * snapStep, v.ymin - oy, v.ymax - oy);
        if (nx !== d.x || ny !== d.y) api.sfx('tap');
        d.x = nx; d.y = ny; touched = true; paint();
      }
      var on = false;
      function ev(e) { var q = svgPoint(P.svg, e.clientX, e.clientY); setTip(P.ix(q.x) - ox, P.iy(q.y) - oy); }
      P.svg.addEventListener('pointerdown', function (e) { on = true; try { P.svg.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } ev(e); });
      P.svg.addEventListener('pointermove', function (e) { if (on) ev(e); });
      P.svg.addEventListener('pointerup', function () { if (on) { on = false; api.sfx('drop'); } });
      P.svg.addEventListener('pointercancel', function () { on = false; });
      P.svg.setAttribute('tabindex', '0');
      P.svg.addEventListener('keydown', function (e) {
        var k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (!k) return;
        e.preventDefault();
        setTip(d.x + k[0] * snapStep, d.y + k[1] * snapStep);
      });
      paint();
      return {
        check: function () {
          var ok;
          if (item.direction) {
            var ang = Math.abs(Math.atan2(d.y, d.x) - Math.atan2(item.direction[1], item.direction[0])) * 180 / Math.PI;
            if (ang > 180) ang = 360 - ang;
            ok = (d.x || d.y) && ang <= (item.angleTol || 10);
          } else ok = Math.abs(d.x - item.answer[0]) < 1e-9 && Math.abs(d.y - item.answer[1]) < 1e-9;
          vg.setAttribute('class', ok ? 'vd-ok' : 'vd-ko');
          if (!ok) {
            var ex = item.answer || [item.direction[0] * 2, item.direction[1] * 2];
            var x1 = P.X(ox), y1 = P.Y(oy), x2 = P.X(ox + ex[0]), y2 = P.Y(oy + ex[1]);
            sol.appendChild(S('line', { class: 'vd-sol', x1: x1, y1: y1, x2: x2, y2: y2 }));
            sol.appendChild(S('path', { class: 'vd-sol', d: arrowPath(x1, y1, x2, y2), style: 'fill:var(--ex-edge-ok);stroke:none' }));
            requestAnimationFrame(function () { host.classList.add('vd-showsol'); });
          }
          return { correct: !!ok, feedback: item.feedback || '', solution: item.solution };
        }
      };
    }
  });
})();
