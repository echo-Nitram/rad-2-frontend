// Corrige archivos que no cumplen lo que pide DNPI y arma una vista previa.
// - Logo: cualquier imagen → JPEG de hasta 512 KB (.jpg/.tif ya válidos se dejan como están).
// - Documentos: varias imágenes y/o PDFs → un único PDF. Si el PDF no tiene texto (foto o escaneo sin OCR, Circular 7/2026) se ofrece aplicar OCR.
import { PDFDocument, StandardFonts } from 'pdf-lib'
import { esImagen, esPdf, MAX } from './adjuntos.js'
import { textoPorPagina, miniaturasPdf, abrirPdf, paginaACanvas } from './pdf.js'

const KB = 1024
export const LOGO_MAX = 512 * KB
const base = (n) => n.replace(/\.[^.]+$/, '')
const mb = (n) => (n / KB / KB).toFixed(1).replace('.', ',') + ' MB'
const kb = (n) => Math.max(1, Math.round(n / KB)) + ' KB'

const cargarImg = (blob) => new Promise((ok, no) => { const u = URL.createObjectURL(blob); const im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im) }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('No pude leer la imagen')) }; im.src = u })
const aBlob = (c, q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q))
// Imagen → JPEG sobre fondo blanco, bajando calidad y tamaño hasta entrar en maxBytes.
export async function aJpeg(file, maxBytes = Infinity, maxLado = 4096) {
  const im = await cargarImg(file); let esc = Math.min(1, maxLado / Math.max(im.naturalWidth, im.naturalHeight)); let q = 0.92
  for (let i = 0; i < 16; i++) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * esc)); c.height = Math.max(1, Math.round(im.naturalHeight * esc))
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height)
    const b = await aBlob(c, q); if (b && b.size <= maxBytes) return { blob: b, w: c.width, h: c.height, q, esc }
    if (q > 0.5) q -= 0.1; else esc *= 0.85 }
  return null }

const A4 = [595.28, 841.89]
async function agregarImagen(pdf, file) {
  const jpg = /jpe?g$/i.test(file.type) || /\.jpe?g$/i.test(file.name); const png = /png$/i.test(file.type) || /\.png$/i.test(file.name)
  let bytes, emb
  if (jpg || png) { bytes = await file.arrayBuffer(); emb = jpg ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes) } else { const j = await aJpeg(file, Infinity, 3000); if (!j) throw new Error('No pude convertir ' + file.name); emb = await pdf.embedJpg(await j.blob.arrayBuffer()) }
  const horiz = emb.width > emb.height; const [pw, ph] = horiz ? [A4[1], A4[0]] : A4; const m = 24; const e = Math.min((pw - 2 * m) / emb.width, (ph - 2 * m) / emb.height, 1.0 * (pw / emb.width))
  const w = emb.width * e, h = emb.height * e; const pg = pdf.addPage([pw, ph]); pg.drawImage(emb, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h }) }
const aFile = (bytes, nombre) => new File([bytes], nombre, { type: 'application/pdf' })

export async function unirPdf(files) { const out = await PDFDocument.create()
  for (const f of files) { if (esPdf(f)) { const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p)) } else await agregarImagen(out, f) }
  return aFile(await out.save(), files.length === 1 ? base(files[0].name) + '.pdf' : 'documento.pdf') }

export async function miniaturas(file) {
  if (esPdf(file)) { try { return await miniaturasPdf(file, 3) } catch { return { urls: [], paginas: 0 } } }
  if (esImagen(file) && !/svg/i.test(file.type + file.name)) { try { const im = await cargarImg(file); const e = Math.min(1, 520 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * e); c.height = Math.round(im.naturalHeight * e); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return { urls: [c.toDataURL('image/jpeg', 0.75)], paginas: 1 } } catch {} }
  return { urls: [], paginas: 0 } }

// Resultado: { ok, archivo, cambios[], avisos[], errores[], ocr, prev[], paginas }
export async function analizar(entrada, acepta = 'cualquiera') {
  const files = [...entrada]; const r = { ok: false, archivo: files[0] || null, cambios: [], avisos: [], errores: [], ocr: false, prev: [], paginas: 0 }
  if (!files.length) { r.errores.push('No elegiste ningún archivo.'); return r }
  const fin = async () => { const m = await miniaturas(r.archivo); r.prev = m.urls; r.paginas = m.paginas; r.ok = !r.errores.length && !r.ocr; return r }

  if (acepta === 'logo') { const f = files[0]; if (files.length > 1) r.avisos.push('Elegiste varios archivos; uso solo el primero.')
    const tif = /\.tiff?$/i.test(f.name) || /tiff/.test(f.type)
    if (!tif && !esImagen(f)) { r.errores.push(`${f.name} no es una imagen. El logo debe ser .jpg, .jpeg, .tif o .tiff.`); return fin() }
    if (tif) { if (f.size <= LOGO_MAX) return fin(); r.errores.push(`${f.name} pesa ${kb(f.size)} y el máximo es 512 KB. No puedo reducir un TIFF desde el navegador: exportalo como .jpg o .tif más liviano.`); return fin() }
    const jpgOk = /\.jpe?g$/i.test(f.name) && /jpeg/.test(f.type || 'image/jpeg')
    if (jpgOk && f.size <= LOGO_MAX) return fin()
    try { const j = await aJpeg(f, LOGO_MAX - 2 * KB)
      if (!j) { r.errores.push('No logré bajar el logo a 512 KB sin perder demasiada calidad. Probá con una imagen más chica.'); return fin() }
      r.archivo = new File([j.blob], base(f.name) + '.jpg', { type: 'image/jpeg' })
      if (!jpgOk) r.cambios.push(`Convertí el logo de ${(f.name.split('.').pop() || 'imagen').toUpperCase()} a JPG`)
      if (f.size > LOGO_MAX) r.cambios.push(`Reduje el peso de ${kb(f.size)} a ${kb(r.archivo.size)} (máximo 512 KB)`)
      if (j.esc < 1 && f.size > LOGO_MAX && (j.esc < 0.99)) r.cambios.push(`Ajusté el tamaño a ${j.w}×${j.h} px`)
    } catch (e) { r.errores.push(e.message) }
    return fin() }

  if (acepta === 'imagen') { const f = files[0]; if (!esImagen(f)) r.errores.push(`${f.name} no es una imagen.`); return fin() }
  if (acepta === 'cualquiera') { if (files[0].size > MAX) r.errores.push(`${files[0].name} pesa ${mb(files[0].size)} y el máximo es 25 MB.`); return fin() }

  // Documentos: 'pdf' o 'imagen_o_pdf'
  const malos = files.filter((f) => !esPdf(f) && !esImagen(f)); if (malos.length) { r.errores.push(`${malos.map((m) => m.name).join(', ')}: no es PDF ni imagen.`); return fin() }
  const imgs = files.filter((f) => !esPdf(f)); const pdfs = files.filter(esPdf)
  if (acepta === 'imagen_o_pdf' && files.length === 1 && imgs.length === 1) return fin()
  try {
    if (imgs.length || pdfs.length > 1) { r.archivo = await unirPdf(files)
      if (imgs.length) r.cambios.push(`Convertí ${imgs.length === 1 ? 'la imagen' : imgs.length + ' imágenes'} a PDF`)
      if (files.length > 1) r.cambios.push(`Uní ${files.length} archivos en un único PDF`)
    }
    if (r.archivo.size > MAX) { r.errores.push(`El PDF pesa ${mb(r.archivo.size)} y el máximo es 25 MB.`); return fin() }
    const t = await textoPorPagina(r.archivo); const sinTexto = t.chars.filter((c) => c < 20).length
    if (sinTexto) { r.ocr = true; r.avisos.push(t.chars.length === sinTexto ? 'El PDF no tiene texto reconocible (es una foto o un escaneo). DNPI pide documentos digitalizados con OCR y devuelve las fotos (Circular 7/2026).' : `${sinTexto} de ${t.paginas} páginas no tienen texto reconocible.`) }
    if (t.paginas > 40) r.avisos.push('Revisé el texto de las primeras 40 páginas.')
  } catch (e) { r.errores.push('No pude leer el PDF: ' + (e.message || 'archivo dañado o protegido.')) }
  return fin() }

const conTiempo = (pr, ms, msg) => { let id; return Promise.race([pr, new Promise((_, rej) => { id = setTimeout(() => rej(new Error(msg)), ms) })]).finally(() => clearTimeout(id)) }
// OCR: agrega una capa de texto invisible a las páginas que no la tienen. onProg(pagina, total, estado)
export async function aplicarOcr(file, onProg = () => {}, maxPag = 40) {
  const { createWorker } = await import('tesseract.js'); const cfg = (typeof window !== 'undefined' && window.__TESS_CFG) || {}
  const doc = await abrirPdf(file); const total = Math.min(doc.numPages, maxPag); const t = await textoPorPagina(file, maxPag)
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true }); const out = await PDFDocument.create(); const font = await out.embedFont(StandardFonts.Helvetica)
  const limpio = (s) => s.split('').filter((ch) => { try { font.encodeText(ch); return true } catch { return false } }).join('')
  let worker = null; let hechas = 0
  try {
    for (let i = 0; i < total; i++) {
      if (t.chars[i] >= 20) { (await out.copyPages(src, [i])).forEach((p) => out.addPage(p)); continue }
      if (!worker) { onProg(i + 1, total, 'Descargando el motor de lectura (solo la primera vez)'); worker = await conTiempo(createWorker('spa', 1, cfg), 90000, 'No se pudo descargar el motor de lectura. Revisá tu conexión a internet e intentá de nuevo.') }
      onProg(i + 1, total, 'Leyendo texto de la página')
      const { canvas, w1, h1 } = await paginaACanvas(doc, i + 1, 2200); const { data } = await conTiempo(worker.recognize(canvas, {}, { blocks: true }), 120000, 'La lectura de la página ' + (i + 1) + ' tardó demasiado.')
      const jpg = await aBlob(canvas, 0.72); const emb = await out.embedJpg(await jpg.arrayBuffer()); const pg = out.addPage([w1, h1]); pg.drawImage(emb, { x: 0, y: 0, width: w1, height: h1 })
      const k = w1 / canvas.width
      for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const w of l.words || []) { const s = limpio(w.text || ''); if (!s.trim()) continue
        const hh = Math.max(4, (w.bbox.y1 - w.bbox.y0) * k); try { pg.drawText(s, { x: w.bbox.x0 * k, y: h1 - w.bbox.y1 * k, size: hh * 0.85, font, opacity: 0 }) } catch {} }
      hechas++ }
    if (doc.numPages > total) { const rest = Array.from({ length: doc.numPages - total }, (_, j) => total + j); (await out.copyPages(src, rest)).forEach((p) => out.addPage(p)) }
  } finally { if (worker) await worker.terminate() }
  return { file: aFile(await out.save(), base(file.name).replace(/-ocr$/, '') + '-ocr.pdf'), paginasOcr: hechas } }

// Para el asistente: corrige y, si hace falta, aplica OCR sin pasar por la vista previa.
export async function corregirTodo(file, acepta, maxPagOcr = 15) {
  const r = await analizar([file], acepta); if (r.errores.length) return r
  if (r.ocr) { const t = await textoPorPagina(r.archivo); if (t.paginas > maxPagOcr) { r.avisos.push(`Tiene ${t.paginas} páginas: abrí el campo y tocá "Aplicar OCR".`); return r }
    const o = await aplicarOcr(r.archivo, () => {}, maxPagOcr); r.archivo = o.file; r.cambios.push(`Apliqué OCR a ${o.paginasOcr} página${o.paginasOcr === 1 ? '' : 's'}`); r.ocr = false; const m = await miniaturas(r.archivo); r.prev = m.urls; r.paginas = m.paginas; r.ok = true }
  return r }
