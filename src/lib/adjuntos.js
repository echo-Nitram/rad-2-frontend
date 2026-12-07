// Archivos que la persona adjunta al chat del asistente y que después puede asignar a un campo de archivo.
const lista = []; const subs = new Set(); let ver = 0
const emit = () => { ver++; subs.forEach((f) => f()) }
export const MAX = 25 * 1024 * 1024
export const getAdjuntos = () => lista
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const version = () => ver
export const quitar = (id) => { const i = lista.findIndex((x) => x.id === id); if (i >= 0) { lista.splice(i, 1); emit() } }
export const esImagen = (f) => /^image\//.test(f.type || '') || /\.(png|jpe?g|gif|webp|svg|bmp|tiff?)$/i.test(f.name)
export const esPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
export const ACEPTA = { logo: '.jpg,.jpeg,.tif,.tiff,image/jpeg,image/tiff', imagen: 'image/*', pdf: 'application/pdf,.pdf', imagen_o_pdf: 'image/*,application/pdf,.pdf', cualquiera: undefined }
// Devuelve '' si el archivo sirve para ese campo, o el motivo por el que no.
export function chequear(f, acepta = 'cualquiera') {
  if (f.size > MAX) return `${f.name} pesa más de 25 MB`
  if (acepta === 'logo') { if (!/\.(jpe?g|tiff?)$/i.test(f.name)) return `${f.name}: el logo debe ser .jpg, .jpeg, .tif o .tiff`; if (f.size > 512 * 1024) return `${f.name} pesa ${Math.round(f.size / 1024)} KB y el máximo para el logo es 512 KB` }
  if (acepta === 'imagen' && !esImagen(f)) return `${f.name} no es una imagen`
  if (acepta === 'pdf' && !esPdf(f)) return `${f.name} no es un PDF`
  if (acepta === 'imagen_o_pdf' && !esImagen(f) && !esPdf(f)) return `${f.name} no es una imagen ni un PDF`
  return '' }
const reducir = (file) => new Promise((ok) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { const e = Math.min(1, 768 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * e)); c.height = Math.max(1, Math.round(im.height * e))
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.7)) }; im.onerror = () => { URL.revokeObjectURL(u); ok(null) }; im.src = u })
export async function agregar(file) {
  const err = file.size > MAX ? `${file.name} pesa más de 25 MB` : ''; if (err) return err
  const a = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), file, name: file.name, size: file.size, type: file.type || '', texto: '', img: null, enviado: false }
  try { if (esPdf(file)) { const { leerPdf } = await import('./pdf.js'); a.texto = (await leerPdf(file, 6)).slice(0, 4000) } else if (/\.(txt|md|csv)$/i.test(file.name)) a.texto = (await file.text()).slice(0, 4000); else if (esImagen(file) && !/svg/i.test(file.type + file.name)) a.img = await reducir(file) } catch {}
  lista.push(a); emit(); return '' }
export const buscar = (q) => { const s = String(q || '').toLowerCase(); return lista.find((x) => x.id === s) || lista.find((x) => x.name.toLowerCase() === s) || lista.find((x) => x.name.toLowerCase().includes(s)) }
// Lo que viaja al servidor: metadatos + texto; la imagen reducida solo la primera vez.
export function paraServidor() { const o = lista.slice(-5).map((a) => ({ id: a.id, nombre: a.name, tipo: a.type, tam: a.size, texto: a.texto || undefined, img: !a.enviado && a.img ? a.img : undefined })); lista.forEach((a) => { if (a.img) a.enviado = true }); return o }
