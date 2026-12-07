import React from 'react'
import { Link } from 'react-router-dom'
import { usePaso } from '../lib/asist.js'
import { chequear, ACEPTA } from '../lib/adjuntos.js'
export default function Wizard({ steps, step, setStep, onFinish, finishLabel = 'Agregar al carrito', saveNote = true }) {
  const n = steps.length
  usePaso(steps[step].name)
  return (<div className="wiz">
    <div className="muted">Paso {step + 1} de {n} · <strong>{steps[step].name}</strong></div>
    <div className="bar"><i style={{ width: `${((step + 1) * 100) / n}%` }} /></div>
    <section className="card stack"><h1>{steps[step].title || steps[step].name}</h1>{steps[step].body}</section>
    <div className="sticky">
      <div className="row">
        {step > 0 && <button className="btn2" onClick={() => setStep(step - 1)}>Atrás</button>}
        {step < n - 1 ? <button className="btn" onClick={() => setStep(step + 1)}>Siguiente</button> : <button className="btn" onClick={onFinish}>{finishLabel}</button>}
      </div>
      <div className="row between small">{saveNote ? <span className="muted">✓ Guardado automáticamente</span> : <span />}<Link to="/inicio" className="lnk">Guardar y salir</Link></div>
    </div></div>)
}
export const Field = ({ label, value, onChange, type = 'text', ph }) => (
  <label className="lbl">{label}<input type={type} value={value ?? ''} placeholder={ph} onChange={(e) => onChange(e.target.value)} /></label>)
export const Total = ({ children }) => <div className="total"><span>Total</span><span>{children}</span></div>
export const FileField = ({ label, value, onPick, acepta = 'cualquiera' }) => { const [err, setErr] = React.useState('')
  return (<label className="lbl">{label}<input type="file" accept={ACEPTA[acepta]} onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const m = chequear(f, acepta); setErr(m); if (!m) onPick({ name: f.name, size: f.size, type: f.type }) }} />
    {value && <span className="ok small">✓ {value.name} ({Math.max(1, Math.round(value.size / 1024))} KB)</span>}{err && <span className="warn small">{err}</span>}</label>) }
