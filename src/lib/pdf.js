export async function leerPdf(f, maxPag = 60) { const pdfjs = await import('pdfjs-dist'); const w = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default; pdfjs.GlobalWorkerOptions.workerSrc = w
  const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise; let out = ''
  for (let i = 1; i <= Math.min(doc.numPages, maxPag) && out.length < 60000; i++) { const pg = await doc.getPage(i); out += (await pg.getTextContent()).items.map((x) => x.str).join(' ') + '\n' }
  return out.replace(/[ \t]+/g, ' ').trim() }

// ── Utilidades para el corrector de archivos ──
const abrir = async (f) => { const pdfjs = await import('pdfjs-dist'); const w = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default; pdfjs.GlobalWorkerOptions.workerSrc = w; return pdfjs.getDocument({ data: await f.arrayBuffer() }).promise }
// Cantidad de caracteres de texto por página (para saber si el PDF tiene OCR o es solo imagen).
export async function textoPorPagina(f, maxPag = 40) { const doc = await abrir(f); const n = Math.min(doc.numPages, maxPag); const v = []
  for (let i = 1; i <= n; i++) { const pg = await doc.getPage(i); v.push((await pg.getTextContent()).items.map((x) => x.str).join('').replace(/\s/g, '').length) }
  return { paginas: doc.numPages, chars: v } }
export async function paginaACanvas(doc, i, ladoMax) { const pg = await doc.getPage(i); const v1 = pg.getViewport({ scale: 1 }); const k = ladoMax / Math.max(v1.width, v1.height); const vp = pg.getViewport({ scale: k })
  const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; return { canvas: c, w1: v1.width, h1: v1.height } }
export async function miniaturasPdf(f, n = 3, lado = 520) { const doc = await abrir(f); const out = []
  for (let i = 1; i <= Math.min(n, doc.numPages); i++) { const { canvas } = await paginaACanvas(doc, i, lado); out.push(canvas.toDataURL('image/jpeg', 0.7)) }
  return { urls: out, paginas: doc.numPages } }
export { abrir as abrirPdf }
