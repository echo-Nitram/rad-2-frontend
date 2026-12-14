import React, { useState, useEffect } from 'react'
import { useStore } from '../lib/store.jsx'
import { verifDe } from '../data/tasas.js'
import { consultarPyme, rutLimpio } from '../lib/pyme.js'
// Ofrece los descuentos activos que aplican a los servicios de esta solicitud. 
export default function Descuentos({ doc, setDoc, value = {}, onChange, lineas }) {
  const { descuentos } = useStore(); const [bus, setBus] = useState('')
  const lista = descuentos.filter((r) => r.activo && lineas.some((l) => l.k && r.aplica?.[l.k]))
  if (!lista.length) return null
  const set = (id, v) => { const n = { ...value }; if (v) n[id] = v; else delete n[id]; onChange(n) }
  const verificar = async (r) => { setBus(r.id); const x = await consultarPyme(doc); setBus('')
    if (x.estado === 'vigente') set(r.id, { estado: 'Vigente', hasta: x.hasta, verificado: true, rut: x.rut, razonSocial: x.razonSocial, categoria: x.categoria })
    else set(r.id, { estado: x.estado === 'vencido' ? 'Vencido' : x.estado === 'sin_certificado' ? 'No encontrado' : x.estado === 'rut_invalido' ? 'RUT inválido' : 'No disponible', hasta: x.hasta, aviso: x.mensaje }) }
  // Si cambia el RUT después de verificar, la verificación ya no vale para el nuevo RUT.
  useEffect(() => { const v = value.pyme; if (v?.verificado && v.rut !== rutLimpio(doc)) { const n = { ...value }; n.pyme = { estado: 'Pendiente', aviso: 'Cambió el RUT: volvé a verificar.' }; onChange(n) } }, [doc])
  const elegidos = Object.keys(value).length
  return (<section className="card"><details open={elegidos > 0}><summary><b>Descuentos disponibles ({lista.length})</b>{elegidos > 0 && <span className="ok small"> · {elegidos} elegido(s)</span>}</summary><div className="stack" style={{ marginTop: 10 }}>
    {setDoc && <label className="lbl">Documento (RUT) del titular<input value={doc || ''} onChange={(e) => setDoc(e.target.value)} /></label>}
    {lista.map((r) => { const v = value[r.id]; const on = !!v || bus === r.id; const dnp = verifDe(r) === 'dinapyme'
      return (<div key={r.id} className="stack"><label className="chk"><input type="checkbox" checked={on} onChange={(e) => (e.target.checked ? set(r.id, { estado: 'Pendiente' }) : set(r.id, null))} /> <span><b>{r.nombre}</b> · {r.pct}%<br /><span className="muted small">{r.requisito}</span></span></label>
        {on && dnp && <><button className="btn2" disabled={bus === r.id || !doc} onClick={() => verificar(r)}>{bus === r.id ? 'Verificando en DINAPYME…' : 'Verificar certificado'}</button>
          {v?.estado === 'Vigente' && v.verificado && <div className="soft small" role="status">✓ Verificado en DINAPYME: {v.razonSocial}{v.categoria ? ' · ' + v.categoria : ''}. Vigente hasta {v.hasta}. Descuento aplicado, no hace falta adjuntar nada.</div>}
          {v && ['Vencido', 'No encontrado', 'RUT inválido'].includes(v.estado) && <div className="warn card small" role="alert">{v.estado === 'Vencido' ? `El certificado está vencido${v.hasta ? ' desde el ' + v.hasta : ''}: no se aplica el descuento.` : v.estado === 'RUT inválido' ? v.aviso : 'DINAPYME no tiene un certificado PYME vigente para ese RUT: no se aplica el descuento.'}</div>}
          {v?.estado === 'No disponible' && <div className="warn card small" role="alert">No pudimos consultar a DINAPYME ahora ({v.aviso}). Probá de nuevo en un rato o adjuntá la constancia en PDF para que un funcionario la revise.</div>}
          {v?.estado === 'Pendiente' && v.aviso && <div className="warn card small" role="alert">{v.aviso}</div>}</>}
        {on && !(dnp && (v?.verificado || ['Vencido', 'No encontrado', 'RUT inválido'].includes(v?.estado))) && <><label className="lbl">Adjuntar comprobante (PDF){dnp ? ' · si no usás la verificación' : ''}<input type="file" accept="application/pdf,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (!/pdf$/i.test(f.name) && f.type !== 'application/pdf') { set(r.id, { ...v, estado: 'Pendiente', error: 'Tiene que ser un PDF.' }); return } set(r.id, { estado: v?.estado === 'Vigente' ? 'Vigente' : 'Declarado', hasta: v?.hasta, adjunto: f.name }) }} /></label>
          {v?.error && <div className="warn card small">{v.error}</div>}
          {v?.adjunto && <div className="soft small">✓ Comprobante: {v.adjunto}. Descuento aplicado: un funcionario lo revisa y, si no corresponde, se te pedirá abonar la diferencia.</div>}
          {!v?.adjunto && v?.estado === 'Pendiente' && <div className="warn card small">El descuento se aplica cuando adjuntes el comprobante en PDF.</div>}</>}</div>) })}
    <div className="muted small">Cada tasa se descuenta por separado. Si una tasa califica para más de un descuento, se aplica el mayor. </div></div></details></section>)
}
