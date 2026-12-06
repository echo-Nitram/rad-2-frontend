import React from 'react'
import { Link } from 'react-router-dom'
import { usePaso } from '../lib/asist.js'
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
