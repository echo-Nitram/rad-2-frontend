import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { verifDe } from '../data/tasas.js'
// Ofrece los descuentos activos que aplican a los servicios de esta solicitud. Verificación simulada.
export default function Descuentos({ doc, setDoc, value = {}, onChange, lineas }) {
  const { descuentos } = useStore(); const [bus, setBus] = useState('')
  const lista = descuentos.filter((r) => r.activo && lineas.some((l) => l.k && r.aplica?.[l.k]))
  if (!lista.length) return null
  const set = (id, v) => { const n = { ...value }; if (v) n[id] = v; else delete n[id]; onChange(n) }
  const verificar = (r) => { setBus(r.id); setTimeout(() => { setBus(''); const d = (doc || '').replace(/\D/g, ''); const ok = d && d.slice(-1) !== '0'
    set(r.id, ok ? { estado: 'Vigente', hasta: '30/06/2027' } : { estado: d ? 'Vencido' : 'No encontrado' }) }, 900) }
  const elegidos = Object.keys(value).length
  return (<section className="card"><details open={elegidos > 0}><summary><b>Descuentos disponibles ({lista.length})</b>{elegidos > 0 && <span className="ok small"> · {elegidos} elegido(s)</span>}</summary><div className="stack" style={{ marginTop: 10 }}>
    {setDoc && <label className="lbl">Documento (RUT) del titular<input value={doc || ''} onChange={(e) => setDoc(e.target.value)} /></label>}
    {lista.map((r) => { const v = value[r.id]; const on = !!v || bus === r.id; const dnp = verifDe(r) === 'dinapyme'
      return (<div key={r.id} className="stack"><label className="chk"><input type="checkbox" checked={on} onChange={(e) => (e.target.checked ? set(r.id, { estado: 'Pendiente' }) : set(r.id, null))} /> <span><b>{r.nombre}</b> · {r.pct}%<br /><span className="muted small">{r.requisito}</span></span></label>
        {on && dnp && <><button className="btn2" disabled={bus === r.id || !doc} onClick={() => verificar(r)}>{bus === r.id ? 'Verificando en DINAPYME…' : 'Verificar certificado'}</button>
          {v?.estado === 'Vigente' && <div className="soft small">✓ Vigente hasta {v.hasta}. Descuento aplicado. Un funcionario lo revisa.</div>}
          {v && ['Vencido', 'No encontrado'].includes(v.estado) && <div className="warn card small">{v.estado === 'Vencido' ? 'El certificado está vencido: no se aplica el descuento.' : 'No encontramos un certificado para ese documento.'}</div>}</>}
        {on && <><label className="lbl">Adjuntar comprobante (PDF){dnp ? ' · si no usás la verificación' : ''}<input type="file" accept="application/pdf,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (!/pdf$/i.test(f.name) && f.type !== 'application/pdf') { set(r.id, { ...v, estado: 'Pendiente', error: 'Tiene que ser un PDF.' }); return } set(r.id, { estado: v?.estado === 'Vigente' ? 'Vigente' : 'Declarado', hasta: v?.hasta, adjunto: f.name }) }} /></label>
          {v?.error && <div className="warn card small">{v.error}</div>}
          {v?.adjunto && <div className="soft small">✓ Comprobante: {v.adjunto}. Descuento aplicado: un funcionario lo revisa y, si no corresponde, se te pedirá abonar la diferencia.</div>}
          {!v?.adjunto && v?.estado === 'Pendiente' && <div className="warn card small">El descuento se aplica cuando adjuntes el comprobante en PDF.</div>}</>}</div>) })}
    <div className="muted small">Cada tasa se descuenta por separado. Si una tasa califica para más de un descuento, se aplica el mayor. Verificación simulada: el sistema real consulta a los organismos.</div></div></details></section>)
}
