import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { pantalla, PASOS } from '../data/conocimiento.js'
import { useStore } from '../lib/store.jsx'
import { useReg } from '../lib/asist.js'
import { preguntar } from '../lib/ia.js'
import { agregar, quitar, getAdjuntos, subscribe, version, paraServidor } from '../lib/adjuntos.js'
import { ejecutar } from '../lib/agente.js'
export default function Assistant() {
  const { pathname } = useLocation(); const nav = useNavigate(); const reg = useReg(); const actions = reg.actions, onClase = reg.onClase
  const st = useStore(); const P = pantalla(pathname)
  const info = { ruta: pathname, paso: reg.paso, ctxNombre: st.ctxEstudio?.nombre || 'Personal', esEstudio: st.ctx !== 'personal', carrito: st.cart.length, avisos: st.avisos.filter((a) => a.estado === 'Sin abrir').length, puedeNotificarse: st.perm('notificarse') }
  const SUG = P.sug
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches)
  const ult = useRef('')
  const [on, setOn] = useState(true)
  const [inp, setInp] = useState('')
  const [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState([{ r: 'a', t: `Hola ${(st.perfil.nombre || '').split(' ')[0]}. Entiendo en qué pantalla estás y qué tenés en tu cuenta. Preguntame lo que necesites.`, done: true }])
  useSyncExternalStore(subscribe, version); const adj = getAdjuntos(); const [errAdj, setErrAdj] = useState(''); const [leyendo, setLeyendo] = useState(false)
  const subir = async (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; setLeyendo(true); const er = []; for (const f of fs.slice(0, 5)) { const m = await agregar(f); if (m) er.push(m) } setLeyendo(false); setErrAdj(er.join(' · ')) }
  const fin = useRef(null); const tm = useRef([])
  useEffect(() => () => tm.current.forEach(clearTimeout), [])
  useEffect(() => { fin.current?.scrollIntoView?.({ block: 'nearest' }) }, [msgs, busy])
  const clave = pathname + '|' + reg.paso + '|' + st.ctx
  useEffect(() => { if (ult.current === clave) return; const antes = ult.current; ult.current = clave; if (!antes) return
    const [rp, pa, cx] = clave.split('|'); const [rp0, , cx0] = antes.split('|')
    const t = cx !== cx0 ? `Cambiaste a ${info.esEstudio ? info.ctxNombre : 'tu cuenta personal'}. Carrito, borradores y avisos son de este contexto.` : rp !== rp0 ? `Ahora estás en ${P.n}. ${P.ayuda.split('. ')[0]}.` : PASOS[pa] || ''
    if (t) setMsgs((m) => [...m.slice(-30), { r: 'a', t, done: true, nota: true }]) }, [clave])
  const T = (fn, ms) => { tm.current.push(setTimeout(fn, ms)) }
  const mostrar = (r) => { setBusy(false); setMsgs((m) => [...m, { ...r, t: '', full: r.t }]); let i = 0
    const paso = () => { i += 4; setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, t: x.full.slice(0, i), done: i >= x.full.length } : x))); if (i < r.t.length) T(paso, 16) }
    paso() }
  const responderCon = (r) => { setBusy(true); T(() => mostrar(r), 500 + Math.min(r.t.length * 4, 600)) }
  const say = async (t) => { if (!t.trim() || busy) return; const hist = [...msgs.filter((m) => m.r && m.full !== undefined || m.r === 'u').map((m) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: (m.full ?? m.t) + (m.acc ? ' [Acciones hechas: ' + m.acc.join(' ') + ']' : '') })), { role: 'user', content: t }]
    setMsgs((m) => [...m, { r: 'u', t }]); setInp(''); setBusy(true)
    const r = await preguntar(hist, { ...info, adjuntos: paraServidor(), niza: st.niza?.version, descuentos: (() => { const L = (st.descuentos || []).filter((d) => d.activo).map((d) => `${d.nombre} ${d.pct}% en ${Object.keys(d.aplica || {}).filter((k) => d.aplica[k]).join(', ') || 'ningún servicio'}`); return L.length ? 'Hoy: ' + L.join('; ') + '.' : 'Hoy no hay descuentos activos.' })() }); const res = r.acciones?.length ? await ejecutar(r.acciones, nav) : []
    mostrar({ r: 'a', ...r, t: r.t || (res.length ? 'Listo.' : r.t), acc: res.length ? res : undefined }) }
  const run = (a) => { if (busy) return; setMsgs((m) => [...m, { r: 'u', t: a.label }]); responderCon({ r: 'a', t: a.run() }) }
  const addC = (n) => { onClase?.(n); setMsgs((m) => [...m, { r: 'a', t: `Listo, agregué la clase ${n}. Elegí las opciones que apliquen en el paso de clases.`, done: true }]) }
  return (<section className="card nopad side">
    <button className="asist" onClick={() => setOpen(!open)}><span>Asistente · {P.n}{reg.paso ? ' · ' + reg.paso : ''}</span><span>{open ? 'Cerrar ▲' : 'Abrir ▼'}</span></button>
    {open && <div className="stack pad">
      <label className="chk"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> Usar el asistente en esta solicitud</label>
      {on ? <>
        <div className="row wrap">{actions.map((a) => <button key={a.label} className="btn2 sm" onClick={() => run(a)}>{a.label}</button>)}</div>
        <div className="chatbox" aria-live="polite">
          {msgs.map((m, i) => <div key={i} className={'msg ' + m.r + (m.nota ? ' nota' : '')}>{m.t}{m.acc && m.done && <div className="soft small" style={{ marginTop: 6 }}>{m.acc.map((x, k) => <div key={k}>✓ {x}</div>)}</div>}{m.r === 'a' && m.src && m.done && <div className="muted small">Fuente: {m.src}</div>}
            {m.clases && m.done && onClase && <div className="row wrap" style={{ marginTop: 6 }}>{m.clases.map((n) => <button key={n} className="btn2 sm" onClick={() => addC(n)}>+ Agregar clase {n}</button>)}</div>}</div>)}
          {busy && <div className="msg a typing" aria-label="El asistente está escribiendo"><i /><i /><i /></div>}
          <div ref={fin} />
        </div>
        <div className="row wrap">{SUG.map((q) => <button key={q} className="chip sm2" onClick={() => say(q)}>{q}</button>)}</div>
        {!!adj.length && <div className="row wrap">{adj.map((a) => <span key={a.id} className="chip sm2">📎 {a.name} <button className="btnlink" aria-label={`Quitar ${a.name}`} onClick={() => quitar(a.id)}>✕</button></span>)}</div>}{(leyendo || errAdj) && <div className="soft small">{leyendo ? 'Leyendo archivos…' : errAdj}</div>}
        <form className="row" onSubmit={(e) => { e.preventDefault(); say(inp) }}><label className="btn2 sm" style={{ cursor: 'pointer' }} title="Adjuntar archivos" aria-label="Adjuntar archivos">📎<input type="file" multiple hidden onChange={subir} /></label><input aria-label="Mensaje al asistente" value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Escribí tu consulta" /><button className="btn" disabled={busy}>Enviar</button></form>
        <div className="muted small">Ayuda para completar. Revisá todo antes de pagar. No anticipa si la marca será concedida.</div>
      </> : <div className="muted">Asistente desactivado. Completá el formulario por tu cuenta.</div>}
    </div>}
  </section>)
}
