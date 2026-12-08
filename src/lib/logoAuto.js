// Lee el logo subido para sugerir los colores y la denominación. Son sugerencias: la persona las puede corregir.
const cargar = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
const nombreColor = (r, g, b) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, d = mx - mn
  if (mx < 60) return 'Negro'
  if (d < 28) return l > 0.86 ? 'Blanco' : l < 0.18 ? 'Negro' : 'Gris'
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360
  const s = d / (255 - Math.abs(mx + mn - 255) || 1)
  if (h < 15 || h >= 345) return l < 0.3 ? 'Marrón' : l > 0.8 ? 'Rosa' : 'Rojo'
  if (h < 40) return l < 0.4 || s < 0.45 && l < 0.55 ? 'Marrón' : 'Naranja'
  if (h < 68) return 'Amarillo'
  if (h < 165) return 'Verde'
  if (h < 200) return 'Celeste'
  if (h < 255) return l > 0.7 ? 'Celeste' : 'Azul'
  if (h < 290) return 'Violeta'
  return 'Rosa'
}
// Devuelve "0" si el logo es solo blanco, negro y grises; si no, los colores que ocupan una parte apreciable del dibujo.
export async function coloresDe(src) {
  try {
    const im = await cargar(src); const k = Math.min(1, 160 / Math.max(im.width, im.height)); const w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k))
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h)
    const d = x.getImageData(0, 0, w, h).data; const cnt = {}; let tot = 0
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const n = nombreColor(d[i], d[i + 1], d[i + 2]); if (n === 'Blanco') continue; cnt[n] = (cnt[n] || 0) + 1; tot++ }
    if (!tot) return ''
    const cols = Object.entries(cnt).filter(([, v]) => v / tot >= 0.04).sort((a, b) => b[1] - a[1]).map(([n]) => n)
    if (!cols.length) return ''
    return cols.every((n) => n === 'Negro' || n === 'Gris') ? '0' : cols.join(', ')
  } catch { return '' }
}
// Lee el texto del logo (OCR en el navegador). Si no se puede leer, devuelve vacío.
export async function textoDe(src) {
  try {
    const im = await cargar(src); const k = Math.max(1, Math.min(4, 1600 / Math.max(im.width, im.height))); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k)
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height)
    const { createWorker } = await import('tesseract.js')
    const w = await createWorker('spa'); const { data } = await w.recognize(c, {}, { blocks: true }); await w.terminate()
    const pal = []; for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const q of l.words || []) pal.push(q)
    const ws = (pal.length ? pal : data.words || []).filter((q) => q.confidence >= 60 && /[\p{L}\p{N}]{2,}/u.test(q.text)).map((q) => q.text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    const t = ws.join(' ').trim()
    return t.length >= 2 && t.length <= 60 ? t.toUpperCase() : ''
  } catch { return '' }
}
