// Verificación del Certificado PYME contra DINAPYME (vía el servidor local que firma la consulta).
export const rutLimpio = (d) => String(d || '').replace(/\D/g, '')
const fechaES = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : iso || '' }
// -> { estado: 'vigente' | 'vencido' | 'sin_certificado' | 'rut_invalido' | 'no_disponible', rut, hasta, razonSocial, categoria, mensaje }
export async function consultarPyme(doc) {
  const rut = rutLimpio(doc)
  if (rut.length !== 12) return { estado: 'rut_invalido', rut, mensaje: 'El RUT tiene que tener 12 dígitos, sin puntos ni guiones.' }
  let r, j = null
  try { r = await fetch('/api/pymes/consultar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rut }) }); try { j = await r.json() } catch {} } catch { return { estado: 'no_disponible', rut, mensaje: 'No se pudo consultar a DINAPYME.' } }
  if (!j || !j.estado) return { estado: 'no_disponible', rut, mensaje: 'La consulta a DINAPYME no está disponible en este entorno.' }
  if (j.estado === 'vigente') { const f = new Date((j.vigencia || '') + 'T23:59:59'); if (!isNaN(f) && f < new Date()) return { estado: 'vencido', rut, hasta: fechaES(j.vigencia), razonSocial: j.razonSocial, mensaje: 'El certificado PYME está vencido.' }
    return { estado: 'vigente', rut, hasta: fechaES(j.vigencia), razonSocial: j.razonSocial, categoria: j.categoria } }
  if (j.estado === 'sin_certificado') return { estado: 'sin_certificado', rut, mensaje: j.mensaje }
  if (r.status === 400) return { estado: 'rut_invalido', rut, mensaje: j.mensaje }
  return { estado: 'no_disponible', rut, mensaje: j.mensaje || 'No se pudo consultar a DINAPYME.' }
}
