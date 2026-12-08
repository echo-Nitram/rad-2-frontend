// Archivos de las solicitudes (logo, poder, documento, figuras): se guardan en IndexedDB del navegador para poder armar el PDF del expediente.
// En el sistema real esto lo resuelve el repositorio documental de la DNPI.
const DB = 'rad_archivos'; const ST = 'f'
const abrir = () => new Promise((ok, ko) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error) } catch (e) { ko(e) } })
const nuevoId = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export async function guardar(blob, id = nuevoId()) {
  try { const db = await abrir(); await new Promise((ok, ko) => { const t = db.transaction(ST, 'readwrite'); t.objectStore(ST).put(blob, id); t.oncomplete = ok; t.onerror = () => ko(t.error) }); db.close(); return id } catch { return null } }
export async function leer(id) {
  if (!id) return null
  try { const db = await abrir(); const b = await new Promise((ok, ko) => { const q = db.transaction(ST).objectStore(ST).get(id); q.onsuccess = () => ok(q.result || null); q.onerror = () => ko(q.error) }); db.close(); return b } catch { return null } }
// Metadatos que viajan en borradores, carrito y expedientes (el archivo queda en IndexedDB).
export async function metaDe(r) {
  const id = await guardar(r.archivo)
  return { id, name: r.archivo.name, size: r.archivo.size, type: r.archivo.type, cambios: r.cambios, prev: (r.prev || []).slice(0, 2) } }
export async function metaDeArchivo(f, extra = {}) { const id = await guardar(f); return { id, name: f.name, size: f.size, type: f.type, ...extra } }
