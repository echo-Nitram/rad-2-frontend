// PDF unificado del expediente: formulario estandarizado con todos los datos + anexos (poder, documento, etc.) uno detrás de otro.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { solDe } from './solicitud.js'
import { leer } from './archivos.js'
import { pesos, fmt } from '../data/tasas.js'
const W = 595.28; const H = 841.89; const M = 50; const CW = W - 2 * M
const AZUL = rgb(0.043, 0.29, 0.561); const TINTA = rgb(0.06, 0.106, 0.176); const GRIS = rgb(0.29, 0.345, 0.42); const LINEA = rgb(0.882, 0.906, 0.937); const FONDO = rgb(0.918, 0.945, 0.984)
const ok = (s) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/[^ -~ -ÿ–—‘’“”•€]/g, '?')
const fechaES = (iso) => { if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${y}` }
const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB')

// Cualquier imagen (svg, jpg, png, tif vista previa) -> PNG por canvas.
export async function aPngBytes(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => { try { const w = im.naturalWidth || 360; const h = im.naturalHeight || 240; const e = Math.min(1, 1400 / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * e)); c.height = Math.max(1, Math.round(h * e)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); c.toBlob(async (b) => res(b ? new Uint8Array(await b.arrayBuffer()) : null), 'image/png') } catch { res(null) } }; im.onerror = () => res(null); im.src = src }) }
const blobUrl = (b) => URL.createObjectURL(b)

// El PDF no muestra domicilios, teléfonos ni correos de titulares, representantes ni inventores (sí nombre, documento, nacionalidad y género).
const OCULTAS = new Set(['Domicilio', 'Localidad', 'Departamento o estado', 'Código postal', 'País de residencia', 'Teléfono/FAX', 'Correo electrónico', 'Domicilio constituido en Uruguay', 'Domicilio en Uruguay'])
const sinDatos = (filas) => filas.filter(([k]) => !OCULTAS.has(k))
export async function armarPdf(x, { quien = (s) => s } = {}) {
  const sol = solDe(x); const pdf = await PDFDocument.create(); const f = await pdf.embedFont(StandardFonts.Helvetica); const fb = await pdf.embedFont(StandardFonts.HelveticaBold)
  pdf.setTitle(`${sol.doc} ${x.n}`); pdf.setAuthor('DNPI - RAD (maqueta)'); pdf.setSubject(sol.sub || ''); pdf.setCreator('RAD 2.0')
  let esc = null; try { const r = await fetch('/escudo.png'); if (r.ok) esc = await pdf.embedPng(await r.arrayBuffer()) } catch {}
  const IX = esc ? 40 : 0
  let pg = null; let y = 0; const paginas = []
  const nueva = () => { pg = pdf.addPage([W, H]); paginas.push(pg)
    if (esc) pg.drawImage(esc, { x: M, y: H - 58, width: 30, height: 40 })
    pg.drawText('Ministerio de Industria, Energía y Minería', { x: M + IX, y: H - 38, size: 10, font: fb, color: AZUL }); pg.drawText('Dirección Nacional de la Propiedad Industrial y Registro de Software', { x: M + IX, y: H - 51, size: 8, font: f, color: GRIS })
    const t = 'RAD · maqueta'; pg.drawText(t, { x: W - M - f.widthOfTextAtSize(t, 8), y: H - 38, size: 8, font: f, color: GRIS }); pg.drawLine({ start: { x: M, y: H - 62 }, end: { x: W - M, y: H - 62 }, thickness: 1.2, color: AZUL }); y = H - 86 }
  const falta = (h) => { if (y - h < 56) nueva() }
  const lineas = (txt, font, size, ancho) => { const out = []; for (const par of [ok(txt)]) { let cur = ''; for (const w of par.split(' ')) { const t = cur ? cur + ' ' + w : w; if (font.widthOfTextAtSize(t, size) <= ancho) cur = t; else { if (cur) out.push(cur); if (font.widthOfTextAtSize(w, size) > ancho) { let r = w; while (font.widthOfTextAtSize(r, size) > ancho) { let k = r.length; while (k > 1 && font.widthOfTextAtSize(r.slice(0, k), size) > ancho) k--; out.push(r.slice(0, k)); r = r.slice(k) } cur = r } else cur = w } } out.push(cur) } return out.length ? out : [''] }
  const texto = (txt, o = {}) => { const { font = f, size = 10, color = TINTA, x0 = M, ancho = CW, gap = 3 } = o; for (const l of lineas(txt, font, size, ancho)) { falta(size + gap); pg.drawText(l, { x: x0, y: y - size, size, font, color }); y -= size + gap } }
  const h2 = (t) => { falta(46); y -= 10; pg.drawRectangle({ x: M, y: y - 17, width: CW, height: 19, color: FONDO }); pg.drawRectangle({ x: M, y: y - 17, width: 3, height: 19, color: AZUL }); pg.drawText(ok(t), { x: M + 10, y: y - 12, size: 11, font: fb, color: AZUL }); y -= 27 }
  const kv = (arr) => { const A = 168; for (const [k, v] of arr) { const ls = lineas(v, f, 10, CW - A - 6); falta(ls.length * 13 + 6); pg.drawText(ok(k), { x: M + 4, y: y - 10, size: 9, font: f, color: GRIS }); ls.forEach((l, i) => pg.drawText(l, { x: M + A, y: y - 10 - i * 13, size: 10, font: fb, color: TINTA })); y -= ls.length * 13 + 3; pg.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: LINEA }); y -= 3 } }
  const tabla = (cols, rows, anchos) => { const tot = anchos.reduce((a, b) => a + b, 0); const A = anchos.map((a) => (a / tot) * CW); const fila = (cel, font, fondo) => { const L = cel.map((c, i) => lineas(c, font, 9, A[i] - 10)); const h = Math.max(...L.map((l) => l.length)) * 11.5 + 8; falta(h); if (fondo) pg.drawRectangle({ x: M, y: y - h, width: CW, height: h, color: fondo }); let cx = M; L.forEach((ls, i) => { ls.forEach((l, j) => pg.drawText(l, { x: cx + 5, y: y - 12 - j * 11.5, size: 9, font, color: TINTA })); cx += A[i] }); y -= h; pg.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: LINEA }) }
    fila(cols, fb, FONDO); rows.forEach((r) => fila(r, f, null)); y -= 6 }
  const imagen = async (src, leyenda, maxH = 190) => { if (!src) return; const bytes = await aPngBytes(src); if (!bytes) return; const im = await pdf.embedPng(bytes); const e = Math.min(CW / im.width, maxH / im.height, 1.6); const w = im.width * e; const h = im.height * e; falta(h + 30); pg.drawRectangle({ x: M, y: y - h - 12, width: w + 12, height: h + 12, borderColor: LINEA, borderWidth: 1 }); pg.drawImage(im, { x: M + 6, y: y - h - 6, width: w, height: h }); y -= h + 18; if (leyenda) texto(leyenda, { size: 8, color: GRIS }); y -= 2 }

  nueva(); texto(sol.doc, { font: fb, size: 20, gap: 5 }); if (sol.sub) texto(sol.sub, { size: 13, color: GRIS, gap: 6 })
  texto([`Expediente ${x.n}`, x.f ? `Presentado el ${fechaES(x.f)}` : ''].filter(Boolean).join('   ·   '), { size: 9.5, color: GRIS, gap: 4 })
  texto('Esta copia no incluye domicilios, teléfonos ni correos electrónicos de las personas que figuran en la solicitud.', { size: 8.5, color: GRIS })
  if (sol.legacy) texto('Solicitud presentada antes de guardar el formulario completo: se muestran solo los datos disponibles.', { size: 8.5, color: GRIS })
  if (sol.logo?.img) { h2('Signo solicitado'); await imagen(sol.logo.img) }
  for (const s of sol.secciones) { h2(s.t)
    if (s.filas) kv(sinDatos(s.filas).map(([k, v]) => [k, quien(v)]))
    if (s.personas) s.personas.forEach((p, i) => { if (p.t && s.personas.length > 1) { falta(30); texto(p.t, { font: fb, size: 10, color: AZUL, gap: 4 }) } kv(sinDatos(p.filas).map(([k, v]) => [k, quien(v)])); if (i < s.personas.length - 1) y -= 6 })
    if (s.cols) { const keep = s.cols.map((c, i) => (OCULTAS.has(c) ? -1 : i)).filter((i) => i >= 0); const cols = keep.map((i) => s.cols[i]); const rows = s.rows.map((r) => keep.map((i) => quien(r[i])))
      tabla(cols, rows, cols.length === 2 ? [1, 8] : cols.length === 3 ? [4, 2.5, 2] : [3, 2.5, 2.5, 2]) }
    if (s.texto) texto(s.texto, { size: 10, gap: 4 }) }
  const L = x.lineas || []; if (L.length) { h2('Tasas'); tabla(['Concepto', 'Importe'], [...L.map((l) => [l.label, `${l.ui < 0 ? '-' : ''}$ ${fmt(Math.abs(pesos(l.ui)))}`]), ['Total', `$ ${fmt(L.reduce((a, l) => a + pesos(l.ui), 0))}`]], [6, 1.4]) }

  // Anexos: se resuelven antes de escribir el índice para decir cuáles entran.
  const anexos = []; for (const a of sol.adjuntos || []) { const b = a.unir ? await leer(a.id) : null; const esPdf = /pdf/i.test(a.type) || /\.pdf$/i.test(a.name); const esImg = /^image\//.test(a.type) || /\.(jpe?g|png)$/i.test(a.name); anexos.push({ ...a, b, estado: !a.unir ? 'Se entrega aparte (no se incluye en este PDF)' : b && (esPdf || esImg) ? 'Incluido a continuación' : 'Archivo no disponible en la maqueta', esPdf, esImg }) }
  if (anexos.length) { h2('Documentos adjuntos'); anexos.forEach((a, i) => kv([[`Anexo ${i + 1} · ${a.rot}`, `${a.name}${a.size ? ' (' + kb(a.size) + ')' : ''}`], ...(a.sha256 ? [['Huella SHA-256', a.sha256]] : []), ['Estado', a.estado]])) }
  const propias = paginas.length
  for (const [i, a] of anexos.entries()) { if (a.estado !== 'Incluido a continuación') continue
    try { if (a.esPdf) { const src = await PDFDocument.load(await a.b.arrayBuffer(), { ignoreEncryption: true }); (await pdf.copyPages(src, src.getPageIndices())).forEach((p) => { pdf.addPage(p); paginas.push(p) }) }
      else { const u = blobUrl(a.b); const bytes = await aPngBytes(u); URL.revokeObjectURL(u); const im = await pdf.embedPng(bytes); const p = pdf.addPage([W, H]); paginas.push(p); const e = Math.min((W - 2 * M) / im.width, (H - 2 * M) / im.height); p.drawImage(im, { x: (W - im.width * e) / 2, y: (H - im.height * e) / 2, width: im.width * e, height: im.height * e }) }
      a.paginas = true } catch (e) { a.estado = 'No se pudo incluir: ' + e.message } }
  const n = paginas.length; paginas.forEach((p, i) => { const t = ok(i < propias ? `Expediente ${x.n} · Página ${i + 1} de ${n}` : `Expediente ${x.n} · Anexo · Página ${i + 1} de ${n}`); p.drawText(t, { x: W / 2 - f.widthOfTextAtSize(t, 7.5) / 2, y: 22, size: 7.5, font: f, color: GRIS }) })
  return new Blob([await pdf.save()], { type: 'application/pdf' }) }

export async function descargarPdf(x, opts) { const b = await armarPdf(x, opts); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `Expediente ${x.n}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return b }
