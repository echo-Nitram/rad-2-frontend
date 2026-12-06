import React, { useEffect, useRef, useState } from 'react'
import { responder } from '../data/conocimiento.js'
import { NIZA } from '../data/niza.js'
const SUG = ['¿Cuánto cuesta?', 'Vendo ropa online, ¿qué clases uso?', '¿Qué es "Personalizado"?', '¿Qué pasa si me notifican?']
export default function Assistant({ actions = [], onClase }) {
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches)
  const [on, setOn] = useState(true)
  const [inp, setInp] = useState('')
  const [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState([{ r: 'a', t: 'Hola Ana. Puedo completar tus datos, sugerirte clases según lo que vendés o hacés y responder sobre costos y plazos.' }])
  const fin = useRef(null); const tm = useRef([])
  useEffect(() => () => tm.current.forEach(clearTimeout), [])
  useEffect(() => { fin.current?.scrollIntoView?.({ block: 'nearest' }) }, [msgs, busy])
  const T = (fn, ms) => { tm.current.push(setTimeout(fn, ms)) }
  const responderCon = (r) => { setBusy(true)
    T(() => { setBusy(false); setMsgs((m) => [...m, { ...r, t: '', full: r.t }]); let i = 0
      const paso = () => { i += 3; setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, t: x.full.slice(0, i), done: i >= x.full.length } : x))); if (i < r.t.length) T(paso, 18) }
      paso() }, 600 + Math.min(r.t.length * 4, 700)) }
  const say = (t) => { if (!t.trim() || busy) return; setMsgs((m) => [...m, { r: 'u', t }]); setInp(''); responderCon({ r: 'a', ...responder(t) }) }
  const run = (a) => { if (busy) return; setMsgs((m) => [...m, { r: 'u', t: a.label }]); responderCon({ r: 'a', t: a.run() }) }
  const addC = (n) => { onClase?.(n); setMsgs((m) => [...m, { r: 'a', t: `Listo, agregué la clase ${n}. Elegí las opciones que apliquen en el paso de clases.`, done: true }]) }
  return (<section className="card nopad side">
    <button className="asist" onClick={() => setOpen(!open)}><span>Asistente</span><span>{open ? 'Cerrar ▲' : 'Abrir ▼'}</span></button>
    {open && <div className="stack pad">
      <label className="chk"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> Usar el asistente en esta solicitud</label>
      {on ? <>
        <div className="row wrap">{actions.map((a) => <button key={a.label} className="btn2 sm" onClick={() => run(a)}>{a.label}</button>)}</div>
        <div className="chatbox" aria-live="polite">
          {msgs.map((m, i) => <div key={i} className={'msg ' + m.r}>{m.t}{m.r === 'a' && m.src && m.done && <div className="muted small">Fuente: {m.src}</div>}
            {m.clases && m.done && onClase && <div className="row wrap" style={{ marginTop: 6 }}>{m.clases.map((n) => <button key={n} className="btn2 sm" onClick={() => addC(n)}>+ Agregar clase {n}</button>)}</div>}</div>)}
          {busy && <div className="msg a typing" aria-label="El asistente está escribiendo"><i /><i /><i /></div>}
          <div ref={fin} />
        </div>
        <div className="row wrap">{SUG.map((q) => <button key={q} className="chip sm2" onClick={() => say(q)}>{q}</button>)}</div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); say(inp) }}><input aria-label="Mensaje al asistente" value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Escribí tu consulta" /><button className="btn" disabled={busy}>Enviar</button></form>
        <div className="muted small">Ayuda para completar. Revisá todo antes de pagar. No anticipa si la marca será concedida.</div>
      </> : <div className="muted">Asistente desactivado. Completá el formulario por tu cuenta.</div>}
    </div>}
  </section>)
}
