import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { pantalla, PASOS } from '../data/conocimiento.js'
import { useStore } from '../lib/store.jsx'
import { useReg, getAgente } from '../lib/asist.js'
import { preguntar } from '../lib/ia.js'
import { agregar, quitar, getAdjuntos, subscribe, version, paraServidor } from '../lib/adjuntos.js'
import { ejecutar } from '../lib/agente.js'

// Texto con formato seguro (negritas, listas, enlaces) sin HTML crudo.
const inline = (s, k) => { const out = []; const re = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s)]+)/g; let last = 0, m, i = 0
  while ((m = re.exec(s))) { if (m.index > last) out.push(s.slice(last, m.index)); const x = m[0]
    if (x.startsWith('**')) out.push(<b key={k + 'b' + i++}>{x.slice(2, -2)}</b>)
    else if (x.startsWith('[')) { const mm = /\[([^\]]+)\]\(([^)]+)\)/.exec(x); out.push(<a key={k + 'a' + i++} href={mm[2]} target="_blank" rel="noreferrer">{mm[1]}</a>) }
    else out.push(<a key={k + 'u' + i++} href={x} target="_blank" rel="noreferrer">{x}</a>)
    last = m.index + x.length }
  if (last < s.length) out.push(s.slice(last)); return out }
function Md({ t, done }) {
  const s = done ? t : t.replace(/\*\*[^*]*$/, '').replace(/\[[^\]]*(\]\([^)]*)?$/, '')
  const blocks = []; let list = null
  s.split('\n').forEach((ln) => { const b = /^\s*(?:[-•*]|\d+[.)])\s+(.*)/.exec(ln)
    if (b) { const ord = /^\s*\d/.test(ln); if (!list || list.ord !== ord) { list = { ord, items: [] }; blocks.push(list) } list.items.push(b[1]) } else { list = null; if (ln.trim()) blocks.push(ln) } })
  return <>{blocks.map((b, i) => (typeof b === 'string' ? <p key={i}>{inline(b, i)}</p> : b.ord ? <ol key={i}>{b.items.map((x, j) => <li key={j}>{inline(x, i + '_' + j)}</li>)}</ol> : <ul key={i}>{b.items.map((x, j) => <li key={j}>{inline(x, i + '_' + j)}</li>)}</ul>))}</>
}
const corto = (d) => (/^Circular \d+\/\d+/.exec(d) || [])[0] || (/signos distintivos/.test(d) ? 'Guía de examen de marcas 2024' : /solicitante/.test(d) ? 'Guía del solicitante de patentes 2019' : /patentes/.test(d) ? 'Guía de examen de patentes 2018' : d)
// Tope duro de largo: como máximo 2 oraciones de texto y 4 ítems de lista (la lista de preguntas se conserva completa hasta 4).
const acortar = (t) => { const lns = String(t).split('\n'); let oraciones = 0, items = 0; const out = []
  for (const ln of lns) { if (/^\s*(?:[-•*]|\d+[.)])\s+/.test(ln)) { if (items++ < 4) out.push(ln) } else if (ln.trim()) { if (oraciones >= 2) continue
      const ss = ln.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [ln]; const keep = ss.slice(0, 2 - oraciones); oraciones += keep.length; out.push(keep.join('').trim()) } else if (out.length) out.push('') }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() }
export default function Assistant() {
  const { pathname } = useLocation(); const nav = useNavigate(); const reg = useReg(); const actions = reg.actions, onClase = reg.onClase
  const st = useStore(); const P = pantalla(pathname)
  const info = { ruta: pathname, ayuda: P.ayuda, paso: reg.paso, ctxNombre: st.ctxEstudio?.nombre || 'Personal', esEstudio: st.ctx !== 'personal', carrito: st.cart.length, avisos: st.avisos.filter((a) => a.estado === 'Sin abrir').length, puedeNotificarse: st.perm('notificarse') }
  const [open, setOpenS] = useState(() => { try { return sessionStorage.getItem('asist_open') === '1' } catch { return false } }); const setOpen = (v) => { setOpenS(v); try { sessionStorage.setItem('asist_open', v ? '1' : '0') } catch {} }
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
    const t = cx !== cx0 ? `Cambiaste a ${info.esEstudio ? info.ctxNombre : 'tu cuenta personal'}. Carrito, borradores y avisos son de este contexto.` : ''
    if (t) setMsgs((m) => [...m.slice(-30), { r: 'a', t, done: true, nota: true }]) }, [clave])
  const T = (fn, ms) => { tm.current.push(setTimeout(fn, ms)) }
  const [copiado, setCopiado] = useState(-1); const wiz = ['/marca', '/patente', '/software', '/escrito'].includes(pathname)
  const copiar = (m, i) => { try { navigator.clipboard.writeText(m.full ?? m.t); setCopiado(i); T(() => setCopiado(-1), 1500) } catch {} }
  const nueva = () => { tm.current.forEach(clearTimeout); tm.current = []; setBusy(false); setInp(''); setMsgs([{ r: 'a', t: `Hola ${(st.perfil.nombre || '').split(' ')[0]}. Charla nueva. Preguntame lo que necesites.`, done: true }]) }
  const mostrar = (r0) => { const r = { ...r0, t: acortar(r0.t || '') }; setBusy(false); setMsgs((m) => [...m, { ...r, t: '', full: r.t }]); let i = 0
    const paso = () => { i += 4; setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, t: x.full.slice(0, i), done: i >= x.full.length } : x))); if (i < r.t.length) T(paso, 16) }
    paso() }
  const responderCon = (r) => { setBusy(true); T(() => mostrar(r), 500 + Math.min(r.t.length * 4, 600)) }
  const say = async (t) => { if (!t.trim() || busy) return; const hist = [...msgs.filter((m) => m.r && m.full !== undefined || m.r === 'u').map((m) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: (m.full ?? m.t) + (m.acc ? ' [Acciones hechas: ' + m.acc.join(' ') + ']' : '') })), { role: 'user', content: t }]
    setMsgs((m) => [...m, { r: 'u', t }]); setInp(''); setBusy(true)
    const ctxInfo = () => ({ ...info, adjuntos: paraServidor(), niza: st.niza?.version, descuentos: (() => { const L = (st.descuentos || []).filter((d) => d.activo).map((d) => `${d.nombre} ${d.pct}% en ${Object.keys(d.aplica || {}).filter((k) => d.aplica[k]).join(', ') || 'ningún servicio'}`); return L.length ? 'Hoy: ' + L.join('; ') + '.' : 'Hoy no hay descuentos activos.' })() })
    // Ciclo: cada vez que el modelo actúa, se le devuelve el resultado y el estado nuevo del formulario, hasta que no tenga más para hacer (máx. 5 vueltas).
    let r = await preguntar(hist, ctxInfo()); let todo = []; const dichos = []
    for (let v = 0; v < 5 && r.acciones?.length; v++) { const res = await ejecutar(r.acciones, nav); todo = [...todo, ...res]; if (r.t) dichos.push(r.t); await new Promise((ok) => setTimeout(ok, 400)); for (let w = 0; w < 60 && getAgente()?.extra?.leyendo_logo; w++) await new Promise((ok) => setTimeout(ok, 500))
      hist.push({ role: 'assistant', content: (r.t || '') + ' [Acciones hechas: ' + res.join(' ') + ']' }, { role: 'user', content: '[Aviso automático del sistema, no lo escribió la persona] Resultado de tus acciones: ' + res.join(' ') + ' Mirá el formulario abierto (campos y archivos de arriba) y seguí con lo que falte de lo que pidió la persona. Si ya no queda nada que puedas cargar sin preguntarle, respondé en UNA oración (sin repetir lo cargado, ya se le muestra) y la lista numerada de lo que falta.' })
      r = await preguntar(hist, ctxInfo()) }
    const txt = (r.t || dichos[dichos.length - 1] || '').trim()
    mostrar({ r: 'a', ...r, t: txt || (todo.length ? 'Listo.' : r.t), acciones: undefined, acc: todo.length ? todo : undefined, fuentes: todo.length ? undefined : r.fuentes }) }
  const run = (a) => { if (busy) return; setMsgs((m) => [...m, { r: 'u', t: a.label }]); responderCon({ r: 'a', t: a.run() }) }
  const addC = (n) => { onClase?.(n); setMsgs((m) => [...m, { r: 'a', t: `Listo, agregué la clase ${n}. Elegí las opciones que apliquen en el paso de clases.`, done: true }]) }
  return (<>
    {!open && <button className={'fab' + (wiz ? ' conbarra' : '')} onClick={() => setOpen(true)} aria-label="Abrir el asistente"><span aria-hidden="true">💬</span><span className="fabt">Asistente</span></button>}
    {open && <><div className="abk" onClick={() => setOpen(false)} />
      <section className="apanel" role="dialog" aria-label="Asistente">
        <header className="ah"><div className="ahT"><b>Asistente</b><span className="muted small">{P.n}{reg.paso ? ' · ' + reg.paso : ''}</span></div>
          <div className="row"><button className="ib" title="Nueva charla" aria-label="Nueva charla" onClick={nueva}>↺</button><button className="ib" title="Cerrar" aria-label="Cerrar el asistente" onClick={() => setOpen(false)}>✕</button></div></header>
        {on ? <>
          <div className="chatbox" aria-live="polite">
            {msgs.map((m, i) => <div key={i} className={'msg ' + m.r + (m.nota ? ' nota' : '')}>
              {m.r === 'a' ? <Md t={m.t} done={m.done === true} /> : m.t}
              {m.acc && m.done && <details className="soft small" style={{ marginTop: 6 }}><summary>✓ Hice {m.acc.length} cosa{m.acc.length > 1 ? 's' : ''}</summary>{m.acc.map((x, k) => <div key={k}>✓ {x}</div>)}</details>}
              {m.clases && m.done && onClase && <div className="row wrap" style={{ marginTop: 6 }}>{m.clases.map((n) => <button key={n} className="btn2 sm" onClick={() => addC(n)}>+ Agregar clase {n}</button>)}</div>}
              {m.r === 'a' && m.done && !m.nota && (m.fuentes?.length || m.src) && <div className="srcs">{m.fuentes?.length ? m.fuentes.map((f) => <span key={f.d} className="src" title={f.d}>📄 {corto(f.d)}{f.p?.length ? ' · p. ' + f.p.join(', ') : ''}</span>) : <span className="src">{m.src}</span>}</div>}
              {m.r === 'a' && m.full !== undefined && m.done && <button className="btnlink cp" onClick={() => copiar(m, i)}>{copiado === i ? 'Copiado ✓' : 'Copiar'}</button>}
            </div>)}
            {busy && <div className="msg a typing" aria-label="El asistente está escribiendo"><i /><i /><i /></div>}
            <div ref={fin} />
          </div>
          {(!!actions.length || (wiz && reg.paso)) && <div className="alab">Hacelo por mí</div>}
          {(!!actions.length || (wiz && reg.paso)) && <div className="astrip">{actions.map((a) => <button key={a.label} className="btn2 sm" onClick={() => run(a)}>⚡ {a.label}</button>)}{wiz && reg.paso && <button className="btn2 sm" disabled={busy} onClick={() => say(`Ayudame a completar el paso "${reg.paso}"`)}>⚡ Completar «{reg.paso}»</button>}</div>}
          {!!adj.length && <div className="astrip">{adj.map((a) => <span key={a.id} className="chip sm2">📎 {a.name} <button className="btnlink" aria-label={`Quitar ${a.name}`} onClick={() => quitar(a.id)}>✕</button></span>)}</div>}{(leyendo || errAdj) && <div className="soft small apad">{leyendo ? 'Leyendo archivos…' : errAdj}</div>}
          <form className="aform" onSubmit={(e) => { e.preventDefault(); say(inp) }}><label className="ib" style={{ cursor: 'pointer' }} title="Adjuntar archivos" aria-label="Adjuntar archivos">📎<input type="file" multiple hidden onChange={subir} /></label><input aria-label="Mensaje al asistente" value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Escribí tu consulta" /><button className="btn" disabled={busy}>Enviar</button></form>
          <div className="afoot muted small">Ayuda para completar. Revisá todo antes de pagar. No anticipa si la marca será concedida. <button className="btnlink" onClick={() => setOn(false)}>Desactivar</button></div>
        </> : <div className="apad muted">Asistente desactivado. Completá el formulario por tu cuenta. <button className="btnlink" onClick={() => setOn(true)}>Activar</button></div>}
      </section></>}
  </>)
}
