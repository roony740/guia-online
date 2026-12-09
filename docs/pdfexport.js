/* Marcas para guía online (GO2) - exportación a PDF vectorial (nítido a cualquier zoom)
 * Cada hoja tiene la medida exacta de la GO2: frente y hoja 5 de 612 x 1000 pt,
 * anexo de 612 x 1008 pt. Orden: frente x4, hoja 5 (vacía), y los anexos agrupados por copia
 * (copia 1: anexo 1, anexo 2…; copia 2: anexo 1, anexo 2…; hasta la copia 4).
 * Los cuadritos se dibujan solo si se pide "Con líneas".
 */
(function (global) {
  'use strict';

  async function buildPDF(guide, marks, opts) {
    opts = opts || {};
    const { PDFDocument, rgb, LineCapStyle } = global.PDFLib;
    const L = global.Layout;
    const pdf = await PDFDocument.create();
    pdf.setTitle('Marcas para guía online - ' + (guide.name || ''));
    pdf.setProducer('Marcas para guía online');
    pdf.setCreator('Marcas para guía online');
    const pen = L.penFromLevel(guide.penLevel || L.DEFAULT_PEN_LEVEL);
    const ink = rgb(0.07, 0.07, 0.07);
    const gray = rgb(0.6, 0.6, 0.6);
    const black = rgb(0, 0, 0);
    const dom = L.getDominante();
    // etiqueta invisible (blanca) en cada hoja de anexo: Estampado sabe qué anexo y qué copia es,
    // aunque el celular vuelva a guardar el PDF y borre los datos internos
    const etiq = await pdf.embedFont(global.PDFLib.StandardFonts.Helvetica);
    const copias = {};

    for (const pageId of guide.plan) {
      const kind = L.pageKind(pageId);
      const P = L.SIZES[kind];
      const page = pdf.addPage([P.w, P.h]);
      if (kind === 'C') continue;   // hoja 5: comprobante, sin marcas
      if (kind !== 'F') {
        copias[pageId] = (copias[pageId] || 0) + 1;
        const num = guide.sheets.findIndex((x) => x.id === pageId) + 1;
        page.drawText('GO-ANEXO ' + num + ' COPIA ' + copias[pageId], { x: 2, y: 2, size: 3, font: etiq, color: rgb(1, 1, 1) });
      }
      page.pushOperators(global.PDFLib.setLineJoin(global.PDFLib.LineJoinStyle.Round));
      const n = L.cellCount(kind);
      const cells = L.pageCellIds(guide, pageId);

      if (opts.lines) {
        for (let i = 0; i < n; i++) {
          const r = L.cellRect(kind, i);
          page.drawRectangle({
            x: r.x, y: P.h - r.y - r.h, width: r.w, height: r.h,
            borderColor: L.isDomCell(kind, i) ? black : gray,
            borderWidth: 0.96
          });
        }
      }

      // Anexo: X en las casillas que no se usan
      for (let i = 0; i < n; i++) {
        const r = L.crossRect(kind, i, cells[i]);
        if (!r) continue;
        const k = L.X_INSET, y0 = P.h - r.y - k, y1 = P.h - r.y - r.h + k, x0 = r.x + k, x1 = r.x + r.w - k;
        page.drawLine({ start: { x: x0, y: y0 }, end: { x: x1, y: y1 }, thickness: L.X_WIDTH, color: ink });
        page.drawLine({ start: { x: x0, y: y1 }, end: { x: x1, y: y0 }, thickness: L.X_WIDTH, color: ink });
      }

      for (let i = 0; i < n; i++) {
        let m = null;
        if (L.isDomCell(kind, i)) m = dom;
        else { const id = cells[i]; if (id) m = marks[id]; }
        if (!m) continue;
        const r = L.cellRect(kind, i);
        const p = L.placeMark(m, r, pen, L.boxScaleOf(guide), L.boxFor(kind, i));
        if (p.d) {
          page.drawSvgPath(p.d, {
            x: 0, y: P.h,
            borderColor: ink, borderWidth: pen,
            borderLineCap: LineCapStyle.Round
          });
        }
        for (const dt of p.dots) {
          page.drawCircle({ x: dt[0], y: P.h - dt[1], size: pen / 2, color: ink });
        }
      }
    }
    // Datos para Estampado Pro: tipo de guía (GO1 / GO2) y si lleva hoja 5.
    const tipo = L.tipoOf(guide);
    pdf.setTitle('Marcas ' + tipo + ' - ' + (guide.name || ''));
    pdf.setSubject(tipo);
    pdf.setKeywords(['tipo=' + tipo, 'hoja5=' + (L.hasHoja5(guide) ? 'si' : 'no'), 'anexos=' + guide.sheets.length]);
    pdf.setCreator('Marcas para guía online');
    return pdf.save();
  }

  global.PDFExport = { buildPDF };
})(typeof window !== 'undefined' ? window : globalThis);
