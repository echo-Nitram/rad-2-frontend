import React, { useState } from 'react'
import { responder } from '../data/conocimiento.js'
export default function Assistant({ actions = [], hint }) {
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches)
  const [on, setOn] = useState(true)
  const [inp, setInp] = useState('')
  const [msgs, setMsgs] = useState([{ r: 'a', t: 'Hola Ana. Conozco tu cuenta, tus titulares guardados y las tasas vigentes. ¿Completo datos o te ayudo con las clases?' }])
  const say = (t) => { if (!t.trim()) return; setMsgs((m) => [...m, { r: 'u', t }, { r: 'a', t: responder(t) }]); setInp('') }
  const run = (a) => { const t = a.run(); setMsgs((m) => [...m, { r: 'a', t }]) }
  return (<section className="card nopad side">
    <button className="asist" onClick={() => setOpen(!open)}><span>Asistente</span><span>{open ? 'Cerrar ▲' : 'Abrir ▼'}</span></button>
    {open && <div className="stack pad">
      <label className="chk"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> Usar el asistente en esta solicitud</label>
      {on ? <>
        <div className="muted">Conoce tus titulares guardados en este navegador y las tasas y guías vigentes de DNPI. Podés ignorarlo y completar a mano.</div>
        <div className="row wrap">{actions.map((a) => <button key={a.label} className="btn2 sm" onClick={() => run(a)}>{a.label}</button>)}
          <button className="btn2 sm" onClick={() => say('¿Cuánto cuesta?')}>¿Cuánto cuesta?</button></div>
        {msgs.map((m, i) => <div key={i} className={'msg ' + m.r}>{m.t}</div>)}
        <form className="row" onSubmit={(e) => { e.preventDefault(); say(inp) }}><input aria-label="Mensaje al asistente" value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Escribí tu consulta" /><button className="btn">Enviar</button></form>
        <div className="muted small">Ayuda para completar. Revisá todo antes de pagar. No anticipa si la marca será concedida.</div>
      </> : <div className="muted">Asistente desactivado. Completá el formulario por tu cuenta.</div>}
    </div>}
  </section>)
}
