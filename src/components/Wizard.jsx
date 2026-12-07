import React from 'react'
import { Link } from 'react-router-dom'
import { usePaso } from '../lib/asist.js'
import { ACEPTA } from '../lib/adjuntos.js'
import { analizar } from '../lib/corregir.js'
import VistaPrevia from './VistaPrevia.jsx'
export default function Wizard({ steps, step, setStep, onFinish, finishLabel = 'Agregar al carrito', saveNote = true, error = '' }) {
  const n = steps.length; const [aviso, setAviso] = React.useState('')
  React.useEffect(() => { setAviso('') }, [step])
  const siguiente = () => { const e = steps[step].check?.(); if (e) { setAviso(e); return } setStep(step + 1) }
  usePaso(steps[step].name)
  return (<div className="wiz">
    <div className="muted">Paso {step + 1} de {n} · <strong>{steps[step].name}</strong></div>
    <div className="bar"><i style={{ width: `${((step + 1) * 100) / n}%` }} /></div>
    <section className="card stack"><h1>{steps[step].title || steps[step].name}</h1>{steps[step].body}</section>
    <div className="sticky">
      {(aviso || (error && steps[step].name !== 'Revisar')) && <div role="alert" className="warn card small">{aviso || error}</div>}
      <div className="row">
        {step > 0 && <button className="btn2" onClick={() => setStep(step - 1)}>Atrás</button>}
        {step < n - 1 ? <button className="btn" onClick={siguiente}>Siguiente</button> : <button className="btn" onClick={onFinish}>{finishLabel}</button>}
      </div>
      <div className="row between small">{saveNote ? <span className="muted">✓ Guardado automáticamente</span> : <span />}<Link to="/inicio" className="lnk">Guardar y salir</Link></div>
    </div></div>)
}
export const Field = ({ label, value, onChange, type = 'text', ph }) => (
  <label className="lbl">{label}<input type={type} value={value ?? ''} placeholder={ph} onChange={(e) => onChange(e.target.value)} /></label>)
export const Total = ({ children }) => <div className="total"><span>Total</span><span>{children}</span></div>
export const FileField = ({ label, value, onPick, acepta = 'cualquiera' }) => { const [err, setErr] = React.useState(''); const [res, setRes] = React.useState(null); const [busy, setBusy] = React.useState(false)
  const multi = acepta === 'pdf' || acepta === 'imagen_o_pdf'
  const usar = (r) => { onPick({ name: r.archivo.name, size: r.archivo.size, type: r.archivo.type, cambios: r.cambios, prev: r.prev.slice(0, 2) }); setRes(null) }
  const elegir = async (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; setErr(''); setBusy(true)
    try { const r = await analizar(fs, acepta); if (r.ok && !r.cambios.length && !r.avisos.length) usar(r); else setRes(r) } catch (x) { setErr('No pude leer el archivo: ' + (x.message || 'error')) }
    setBusy(false) }
  return (<><label className="lbl">{label}<input type="file" multiple={multi} accept={ACEPTA[acepta]} onChange={elegir} />
    {busy && <span className="muted small">Revisando el archivo…</span>}
    {value && <span className="ok small">✓ {value.name} ({Math.max(1, Math.round(value.size / 1024))} KB){value.cambios?.length ? ' · corregido' : ''}</span>}{err && <span className="warn small">{err}</span>}</label>
    {value?.prev?.length > 0 && !res && <div className="row wrap">{value.prev.map((u, i) => <img key={i} src={u} alt={`Vista previa de ${value.name}`} style={{ maxWidth: 120, maxHeight: 150, border: '1px solid #d5dbe5', borderRadius: 6 }} />)}</div>}
    {res && <VistaPrevia res={res} onUsar={usar} onCancelar={() => setRes(null)} />}</>) }
