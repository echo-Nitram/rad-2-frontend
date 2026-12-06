import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
// Pregunta si el titular es mipyme con certificado vigente y lo verifica (simulado: en el sistema real consulta a DINAPYME por RUT).
export default function DescuentoPyme({ doc, setDoc, value, onChange, lineas }) {
  const { descuentos } = useStore(); const r = descuentos.find((x) => x.id === 'pyme')
  const [on, setOn] = useState(!!value); const [bus, setBus] = useState(false)
  if (!r?.activo) return null
  const elegible = lineas.some((l) => l.k && r.aplica[l.k])
  const verificar = () => { setBus(true); setTimeout(() => { setBus(false); const d = (doc || '').replace(/\D/g, ''); const ok = d && d.slice(-1) !== '0'
    onChange(ok ? { estado: 'Vigente', hasta: '30/06/2027', doc } : { estado: d ? 'Vencido' : 'No encontrado', doc }) }, 900) }
  return (<section className="card stack"><label className="chk"><input type="checkbox" checked={on} onChange={(e) => { setOn(e.target.checked); if (!e.target.checked) onChange(null) }} /> <b>El titular es mipyme con Certificado Pyme vigente</b></label>
    {!elegible && <div className="muted small">El descuento por mipyme no aplica a este servicio.</div>}
    {on && elegible && <>
      <div className="muted small">Con certificado vigente tenés {r.pct}% de descuento en los servicios incluidos. Verificamos el certificado del titular en DINAPYME.</div>
      {setDoc && <label className="lbl">Documento (RUT) del titular<input value={doc || ''} onChange={(e) => setDoc(e.target.value)} /></label>}
      <button className="btn2" disabled={bus || !doc} onClick={verificar}>{bus ? 'Verificando en DINAPYME…' : 'Verificar certificado'}</button>
      {value?.estado === 'Vigente' && <div className="soft small">✓ Certificado vigente hasta {value.hasta}. Se aplicó el descuento del {r.pct}%.</div>}
      {value && value.estado !== 'Vigente' && <div className="warn card small">{value.estado === 'Vencido' ? 'El certificado está vencido: no se aplica el descuento. Renovalo en DINAPYME y volvé a verificar.' : 'No encontramos un certificado para ese documento.'}</div>}
      <div className="muted small">Simulación: el sistema real consulta a DINAPYME. Si no hay conexión, se podrá adjuntar el PDF para que lo revise un funcionario.</div></>}
  </section>)
}
