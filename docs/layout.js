/* Marcas para guía online (GO2) - geometría de las hojas y reglas de armado
 *
 * Medidas calibradas sobre la GO2 en blanco (comprobadas con dos guías de
 * distinto número: las casillas caen exactamente en el mismo lugar).
 * Coordenadas en puntos PDF, origen arriba a la izquierda.
 *
 *  - Frente (612 x 1000 pt): recuadro de la marca dominante + 12 casillas (6 x 2).
 *    La casilla 0 es la dominante: no se carga en cada guía, sale de la
 *    "boleta de marca" guardada en el teléfono.
 *  - Anexo (612 x 1008 pt): 24 casillas (4 x 6). Las cajas impresas no son
 *    parejas, por eso cada una tiene su propia medida.
 *  - Documento: frente x4, hoja 5 (comprobante, sin marcas; se puede quitar para GO1), cada anexo x4.
 *  - "Copiar hojas" agrega copias extra a mano; "Deshacer copias" vuelve al armado normal.
 */
(function (global) {
  'use strict';

  const SIZES = { F: { w: 612, h: 1000 }, C: { w: 612, h: 1000 }, A: { w: 612, h: 1008 } };
  const PAGE = SIZES.F; // compatibilidad

  // [x, y, ancho, alto] de cada casilla
  const FRENTE_RECTS = [
    [44.04, 243.5, 135.23, 132.58],   // 0: marca dominante
    [179.27, 243.5, 64.97, 65.85], [244.24, 243.5, 64.53, 65.85], [308.77, 243.5, 64.75, 65.85],
    [373.52, 243.5, 64.75, 65.85], [438.27, 243.5, 64.53, 65.85], [502.8, 243.5, 61.67, 65.85],
    [179.27, 309.35, 64.97, 66.73], [244.24, 309.35, 64.53, 66.73], [308.77, 309.35, 64.75, 66.73],
    [373.52, 309.35, 64.75, 66.73], [438.27, 309.35, 64.53, 66.73], [502.8, 309.35, 61.67, 66.73]
  ];
  const ANEXO_RECTS = [
    [75.08, 190.78, 113.8, 90.72], [192.4, 190.39, 113.02, 91.11], [308.93, 190.39, 113.02, 91.11], [424.69, 190.78, 113.02, 91.11],
    [74.69, 283.85, 113.8, 91.11], [192.01, 283.85, 113.02, 90.72], [308.54, 283.85, 113.02, 90.72], [424.3, 284.24, 113.02, 91.11],
    [76.25, 378.09, 113.41, 91.11], [193.18, 378.09, 112.62, 90.72], [308.93, 378.09, 112.62, 90.72], [424.3, 378.48, 112.62, 91.11],
    [75.86, 471.55, 113.41, 91.11], [192.79, 471.16, 112.62, 91.11], [308.54, 471.16, 112.62, 91.11], [423.9, 471.94, 112.62, 90.72],
    [76.25, 565.4, 113.8, 91.11], [193.57, 565.4, 113.02, 90.72], [309.72, 565.4, 113.41, 90.72], [425.47, 565.79, 113.41, 90.72],
    [75.86, 658.86, 113.8, 90.72], [193.18, 658.47, 113.02, 91.11], [309.32, 658.47, 113.41, 91.11], [425.08, 659.25, 113.41, 90.72]
  ];

  // Para las mini grillas de la pantalla (no afectan al PDF)
  const FRENTE = { cols: 7 };
  const ANEXO = { cols: 4 };
  const FRENTE_CELLS = FRENTE_RECTS.length;   // 13
  const ANEXO_CELLS = ANEXO_RECTS.length;     // 24
  const FRENTE_USABLE = FRENTE_CELLS - 1;     // 12 (la 0 es la dominante)
  const COPIES = 4;
  // Anexo: las casillas que no se usan se anulan con una X (como pide el formulario).
  const X_INSET = 4.6;   // separación de la X al borde de la casilla (pt), igual que build_go2.py
  const X_WIDTH = 1;     // grosor de la línea de la X (pt)
  function crossRect(kind, i, cellId) { return kind === 'A' && !cellId ? cellRect(kind, i) : null; }                           // el formulario tiene 4 copias de cada hoja
  const FILL = 0.74;                          // (no se usa; compatibilidad)

  // Tamaño máximo de cada marca: el mismo que definimos para la GO2.
  // Complementarias: casilla del frente menos 7 pt de margen por lado (iguales en frente y anexo).
  // Dominante: su recuadro menos 7 pt por lado.
  const MARGIN = 7;
  const REF_BOX = { w: +(FRENTE_RECTS[1][2] - 2 * MARGIN).toFixed(2), h: +(FRENTE_RECTS[1][3] - 2 * MARGIN).toFixed(2) };
  const DOM_BOX = { w: +(FRENTE_RECTS[0][2] - 2 * MARGIN).toFixed(2), h: +(FRENTE_RECTS[0][3] - 2 * MARGIN).toFixed(2) };
  const BOX_SCALE_MIN = 0.6, BOX_SCALE_MAX = 1.5, BOX_SCALE_DEFAULT = 1;
  function boxScaleOf(guide) {
    const v = guide && guide.boxScale;
    return (typeof v === 'number' && v >= BOX_SCALE_MIN && v <= BOX_SCALE_MAX) ? v : BOX_SCALE_DEFAULT;
  }
  const GRID_GRAY = '#999999';

  const PEN_MIN = 0.8, PEN_STEP = 0.35;            // grosor 1..10 -> 0.8 .. 3.95 pt
  function penFromLevel(level) { return PEN_MIN + (Math.round(level) - 1) * PEN_STEP; }
  const DEFAULT_PEN_LEVEL = 6;                      // 2.55 pt

  // Marca dominante (boleta de marca) guardada en el teléfono; la pone la app.
  let DOMINANTE = null;
  function setDominante(m) { DOMINANTE = m || null; }
  function getDominante() { return DOMINANTE; }

  function pageKind(pageId) { return pageId === 'F' ? 'F' : (pageId === 'C' ? 'C' : 'A'); }
  function pageSize(pageId) { return SIZES[pageKind(pageId)]; }

  function cellRect(kind, idx) {
    const r = (kind === 'F' ? FRENTE_RECTS : ANEXO_RECTS)[idx];
    return r ? { x: r[0], y: r[1], w: r[2], h: r[3] } : null;
  }

  function cellCount(kind) { return kind === 'F' ? FRENTE_CELLS : (kind === 'A' ? ANEXO_CELLS : 0); }

  function isDomCell(kind, idx) { return kind === 'F' && idx === 0; }

  function boxFor(kind, idx) { return isDomCell(kind, idx) ? DOM_BOX : REF_BOX; }

  function f2(v) { return (Math.round(v * 100) / 100).toString(); }

  // Coloca una marca dentro de un cuadro: mismo tamaño máximo, sin deformar, centrada.
  function placeMark(mark, rect, pen, scale, box) {
    const k = scale || BOX_SCALE_DEFAULT;
    const B = box || REF_BOX;
    const boxW = Math.max(1, Math.min(B.w * k, rect.w - 2) - pen);
    const boxH = Math.max(1, Math.min(B.h * k, rect.h - 2) - pen);
    const mw = mark.w, mh = mark.h;
    let s;
    if (mw < 1e-3 && mh < 1e-3) s = 0;
    else s = Math.min(mw < 1e-3 ? Infinity : boxW / mw, mh < 1e-3 ? Infinity : boxH / mh);
    const ox = rect.x + rect.w / 2 - mw * s / 2;
    const oy = rect.y + rect.h / 2 - mh * s / 2;
    const paths = [];
    const dots = [];
    for (const q of mark.strokes) {
      if (q.length === 1) { dots.push([ox + q[0][0] * s, oy + q[0][1] * s]); continue; }
      let d = '';
      for (let i = 0; i < q.length; i++) {
        d += (i ? 'L' : 'M') + f2(ox + q[i][0] * s) + ' ' + f2(oy + q[i][1] * s);
      }
      paths.push(d);
    }
    return { d: paths.join(''), dots };
  }

  function pageCellIds(guide, pageId) {
    if (pageId === 'F') return guide.frente;
    if (pageId === 'C') return [];
    const sh = guide.sheets.find((x) => x.id === pageId);
    return sh ? sh.cells : [];
  }

  // SVG de una hoja completa (misma geometría que el PDF)
  function pageSVG(guide, pageId, marks, opts) {
    opts = opts || {};
    const kind = pageKind(pageId);
    const P = SIZES[kind];
    const cells = pageCellIds(guide, pageId);
    const pen = opts.pen != null ? opts.pen : penFromLevel(guide.penLevel || DEFAULT_PEN_LEVEL);
    const n = cellCount(kind);
    let out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + P.w + ' ' + P.h + '" class="pagesvg"' +
      (opts.label ? ' role="img" aria-label="' + opts.label + '"' : ' aria-hidden="true"') + '>';
    out += '<rect x="0" y="0" width="' + P.w + '" height="' + P.h + '" fill="#fff"/>';
    if (kind === 'C') {
      out += '<text x="306" y="500" text-anchor="middle" font-size="26" fill="#B5AFA0" font-family="sans-serif">Hoja 5 · comprobante</text>' +
        '<text x="306" y="536" text-anchor="middle" font-size="20" fill="#B5AFA0" font-family="sans-serif">sin marcas</text></svg>';
      return out;
    }
    for (let i = 0; i < n; i++) {
      const r = cellRect(kind, i);
      const dom = isDomCell(kind, i);
      const isNext = opts.nextIdx === i && opts.nextPage === pageId;
      if (isNext) out += '<rect x="' + f2(r.x) + '" y="' + f2(r.y) + '" width="' + f2(r.w) + '" height="' + f2(r.h) + '" fill="#DDF0E4"/>';
      if (opts.lines) {
        out += '<rect x="' + f2(r.x) + '" y="' + f2(r.y) + '" width="' + f2(r.w) + '" height="' + f2(r.h) + '" fill="none" stroke="' +
          (dom ? '#000' : GRID_GRAY) + '" stroke-width="0.96"/>';
      }
      if (dom && !DOMINANTE) {
        out += '<text x="' + f2(r.x + r.w / 2) + '" y="' + f2(r.y + r.h / 2) + '" text-anchor="middle" font-size="11" fill="#B0463A" font-family="sans-serif">Falta la dominante</text>';
      }
    }
    let marksSvg = '';
    for (let i = 0; i < n; i++) {
      let m = null;
      if (isDomCell(kind, i)) m = DOMINANTE;
      else { const id = cells[i]; if (id) m = marks[id]; }
      if (!m) continue;
      const r = cellRect(kind, i);
      const p = placeMark(m, r, pen, boxScaleOf(guide), boxFor(kind, i));
      if (p.d) marksSvg += '<path d="' + p.d + '"/>';
      for (const dt of p.dots) marksSvg += '<circle cx="' + f2(dt[0]) + '" cy="' + f2(dt[1]) + '" r="' + f2(pen / 2) + '" fill="#111" stroke="none"/>';
    }
    out += '<g fill="none" stroke="#111" stroke-width="' + f2(pen) + '" stroke-linecap="round" stroke-linejoin="round">' + marksSvg + '</g>';
    // Vista previa del PDF: X en las casillas libres del anexo (en la pantalla de edición no se muestran)
    if (!opts.hit) {
      let xs = '';
      for (let i = 0; i < n; i++) {
        const r = crossRect(kind, i, cells[i]);
        if (!r) continue;
        const a = r.x + X_INSET, b = r.y + X_INSET, c = r.x + r.w - X_INSET, d = r.y + r.h - X_INSET;
        xs += 'M' + f2(a) + ' ' + f2(b) + 'L' + f2(c) + ' ' + f2(d) + 'M' + f2(a) + ' ' + f2(d) + 'L' + f2(c) + ' ' + f2(b);
      }
      if (xs) out += '<path d="' + xs + '" fill="none" stroke="#111" stroke-width="' + X_WIDTH + '"/>';
    }
    if (opts.hit) {
      for (let i = 0; i < n; i++) {
        const r = cellRect(kind, i);
        out += '<rect data-cell="' + i + '" x="' + f2(r.x) + '" y="' + f2(r.y) + '" width="' + f2(r.w) + '" height="' + f2(r.h) + '" fill="transparent" stroke="none" style="cursor:pointer"/>';
      }
    }
    out += '</svg>';
    return out;
  }

  /* ---------- guías (datos) ---------- */

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // El anexo se usa solo si hace falta: hasta 12 marcas alcanza el frente.
  function sheetsNeeded(target) {
    return Math.max(0, Math.ceil(Math.max(0, target - FRENTE_USABLE) / ANEXO_CELLS));
  }

  // Orden del documento: frente x4, hoja 5, y los anexos agrupados por copia (anexo 1, anexo 2… de la copia 1, después de la copia 2…).
  function buildPlan(guide) {
    const plan = [];
    for (let i = 0; i < COPIES; i++) plan.push('F');
    if (hasHoja5(guide)) plan.push('C');
    for (let i = 0; i < COPIES; i++) for (const s of guide.sheets) plan.push(s.id);   // anexos agrupados por copia
    return plan;
  }
  // Orden con cualquier cantidad de copias: frentes juntos, hoja 5, y los anexos agrupados por copia
  // (copia 1: anexo 1, anexo 2…; copia 2: anexo 1, anexo 2…).
  function planFromCounts(guide, counts) {
    const plan = [];
    for (let i = 0; i < (counts.F || 0); i++) plan.push('F');
    if (hasHoja5(guide)) plan.push('C');
    const max = Math.max(0, ...guide.sheets.map((s) => counts[s.id] || 0));
    for (let c = 0; c < max; c++) for (const s of guide.sheets) if ((counts[s.id] || 0) > c) plan.push(s.id);
    return plan;
  }
  function syncPlan(guide) { guide.plan = buildPlan(guide); return guide.plan; }

  // Hoja 5 (comprobante): se puede quitar, por ejemplo en una guía simple GO1.
  // Las guías viejas, sin el dato, la llevan.
  function tipoOf(guide) { return guide.tipo === 'GO1' ? 'GO1' : 'GO2'; }
  function hasHoja5(guide) { return guide.hoja5 !== false; }
  function setHoja5(guide, on) {
    guide.hoja5 = !!on;
    const plan = guide.plan.filter((id) => id !== 'C');
    if (on) {
      let last = -1;
      plan.forEach((id, i) => { if (id === 'F') last = i; });
      plan.splice(last + 1, 0, 'C');
    }
    guide.plan = plan;
    return plan;
  }

  // true si el documento está como se arma solo (sin copias extra ni quitadas).
  function isDefaultPlan(guide) { return buildPlan(guide).join() === guide.plan.join(); }

  // Copiar hojas: suma N copias de cada hoja elegida y vuelve a ordenar (frentes juntos, anexos por copia).
  function copyPages(guide, selected, times) {
    const counts = {};
    for (const id of guide.plan) counts[id] = (counts[id] || 0) + 1;
    if (!selected.length || times < 1) return guide.plan.slice();
    for (const id of selected) if (id !== 'C') counts[id] = (counts[id] || 0) + times;
    return planFromCounts(guide, counts);
  }

  function newGuide(name, target, hoja5, tipo) {
    const guide = {
      id: uid('g'),
      tipo: tipo === 'GO1' ? 'GO1' : 'GO2',   // Estampado Pro usa este dato para saber qué formulario estampar
      name: name,
      target: target,
      penLevel: DEFAULT_PEN_LEVEL,
      boxScale: BOX_SCALE_DEFAULT,
      lines: true,
      hoja5: hoja5 !== false,
      frente: new Array(FRENTE_CELLS).fill(null),
      sheets: [],
      plan: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const n = sheetsNeeded(target);
    for (let i = 0; i < n; i++) guide.sheets.push({ id: uid('s'), cells: new Array(ANEXO_CELLS).fill(null) });
    syncPlan(guide);
    return guide;
  }

  // Hojas que se editan (sin copias ni la hoja 5)
  function pageIds(guide) { return ['F'].concat(guide.sheets.map((s) => s.id)); }

  function pageTitle(guide, pageId) {
    if (pageId === 'F') return 'Frente';
    if (pageId === 'C') return 'Hoja 5 (comprobante)';
    const i = guide.sheets.findIndex((s) => s.id === pageId);
    return 'Anexo ' + (i + 1);
  }

  function countMarks(guide) {
    let c = 0;
    for (let i = 1; i < guide.frente.length; i++) if (guide.frente[i]) c++;
    for (const s of guide.sheets) c += s.cells.filter(Boolean).length;
    return c;
  }

  function capacity(guide) { return FRENTE_USABLE + guide.sheets.length * ANEXO_CELLS; }

  // Primer cuadro libre en el orden de carga: frente (1 al 12), luego anexos.
  function nextEmpty(guide) {
    for (let i = 1; i < FRENTE_CELLS; i++) if (!guide.frente[i]) return { page: 'F', idx: i };
    for (const s of guide.sheets) {
      for (let i = 0; i < ANEXO_CELLS; i++) if (!s.cells[i]) return { page: s.id, idx: i };
    }
    return null;
  }

  // Número de casilla como lo ve la persona: frente 1-12, anexo 1-24
  function cellNumber(slot) { return slot.page === 'F' ? slot.idx : slot.idx + 1; }

  function slotLabel(guide, slot) {
    if (!slot) return '';
    if (slot.dom) return 'Marca dominante';
    if (slot.page === 'F' && slot.idx === 0) return 'Marca dominante';
    return pageTitle(guide, slot.page) + ', casilla ' + cellNumber(slot);
  }

  function setSlot(guide, slot, markId) {
    if (slot.page === 'F') { if (slot.idx > 0) guide.frente[slot.idx] = markId; }
    else {
      const s = guide.sheets.find((x) => x.id === slot.page);
      if (s) s.cells[slot.idx] = markId;
    }
  }

  function getSlot(guide, slot) {
    if (slot.page === 'F') return slot.idx > 0 ? guide.frente[slot.idx] : null;
    const s = guide.sheets.find((x) => x.id === slot.page);
    return s ? s.cells[slot.idx] : null;
  }

  function allMarkIds(guide) {
    const ids = guide.frente.slice(1).filter(Boolean);
    for (const s of guide.sheets) for (const id of s.cells) if (id) ids.push(id);
    return ids;
  }

  function planCounts(guide) {
    const counts = {};
    for (const id of guide.plan) counts[id] = (counts[id] || 0) + 1;
    return counts;
  }

  global.Layout = {
    PAGE, SIZES, FRENTE, ANEXO, FRENTE_CELLS, ANEXO_CELLS, FRENTE_USABLE, COPIES, FILL, GRID_GRAY,
    FRENTE_RECTS, ANEXO_RECTS, REF_BOX, DOM_BOX, MARGIN,
    BOX_SCALE_MIN, BOX_SCALE_MAX, BOX_SCALE_DEFAULT, boxScaleOf,
    penFromLevel, DEFAULT_PEN_LEVEL, setDominante, getDominante,
    cellRect, cellCount, isDomCell, boxFor, placeMark, pageSVG, pageCellIds, pageKind, pageSize,
    uid, sheetsNeeded, buildPlan, syncPlan, newGuide, pageIds, pageTitle, countMarks, capacity, nextEmpty,
    cellNumber, slotLabel, setSlot, getSlot, allMarkIds, planCounts, X_INSET, X_WIDTH, crossRect, copyPages, planFromCounts, tipoOf, hasHoja5, setHoja5, isDefaultPlan
  };
})(typeof window !== 'undefined' ? window : globalThis);
