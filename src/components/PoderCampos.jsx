import React from 'react'
// Datos del poder: fecha, vigencia (máx. 10 años) y firmas y lugar y fecha de emisión (Circular 9/2026 y art. 76 del Decreto 34/999).
export const poderError = (p) => {
  if (!p?.fecha) return 'Falta la fecha del poder.'
  const lim = new Date(p.fecha); lim.setFullYear(lim.getFullYear() + 10)
  if (lim < new Date()) return 'El poder tiene más de 10 años: está vencido, hace falta uno nuevo.'
  if (!p.firmaOk) return 'Confirmá que el poder está firmado por el mandante y el agente, con lugar y fecha, y sin firmas escaneadas y recortadas de otros documentos.'
  return ''
}
export default function PoderCampos({ value = {}, onChange }) {
  const m = poderError(value)
  return (<div className="card stack"><b>Datos del poder</b>
    <label className="lbl">Fecha del poder<input type="date" value={value.fecha || ''} onChange={(e) => onChange({ ...value, fecha: e.target.value })} /></label>
    <label className="chk"><input type="checkbox" checked={!!value.firmaOk} onChange={(e) => onChange({ ...value, firmaOk: e.target.checked })} /> Está firmado por el mandante y el agente, con lugar y fecha, y las firmas no son imágenes recortadas de otros documentos (Circular 9/2026)</label>
    {value.fecha && m && <div className="warn small">{m}</div>}
    <div className="muted small">Un poder vale 10 años desde su fecha; después caduca de pleno derecho (Circular 9/2026).</div></div>) }

const dig = (x) => String(x || '').replace(/\D/g, '')
const nom = (x) => String(x || '').trim().toLowerCase()
// Poderes del estudio: cada uno lo otorga un titular (persona) a ese estudio.
export const buscarPoder = (poderes = [], doc, nombre) => poderes.find((p) => !poderError({ fecha: p.fecha, firmaOk: p.firmaOk }) && ((dig(doc) && dig(p.doc) === dig(doc)) || (nom(nombre) && nom(p.titular) === nom(nombre))))
export const venceEl = (fecha) => { const d = new Date(fecha); d.setFullYear(d.getFullYear() + 10); return d.toISOString().slice(0, 10) }
