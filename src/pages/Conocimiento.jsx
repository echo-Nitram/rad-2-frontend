import React, { useState } from 'react'
import { useLocal } from '../lib/store.jsx'
import { FUENTES } from '../data/conocimiento.js'
import { preguntar } from '../lib/ia.js'
export default function Conocimiento() {
  const [on, setOn] = useLocal('fuentes', { tasas: 1, guia: 1, circular: 0, faq: 1 })
  const [notas, setNotas] = useLocal('notas_asist', [])
  const [txt, setTxt] = useState(''); const [q, setQ] = useState('¿Cuánto sale una marca mixta?'); const [r, setR] = useState(null); const [bus, setBus] = useState(false); const [msg, setMsg] = useState('')
  const add = (t) => { if (!t.trim()) return; setNotas([...notas, { id: Date.now(), t: t.trim().slice(0, 1500), on: true }]); setTxt(''); setMsg('Nota publicada. El asistente la usa desde ahora.') }
  const archivo = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return
    if (!/\.(txt|md)$/i.test(f.name)) { setMsg('Por ahora solo se leen archivos .txt o .md. Para PDF o Word copiá el texto y pegalo como nota.'); return }
    add((await f.text()).slice(0, 1500)) }
  const probar = async () => { setBus(true); setR(await preguntar([{ role: 'user', content: q }], { ruta: '/inicio', paso: '', ctxNombre: 'Personal', esEstudio: false, carrito: 0, avisos: 0 })); setBus(false) }
  return (<div className="stack"><h1>Conocimiento del asistente</h1>
    <div className="muted">Lo que se publica acá es lo que el asistente usa para responder. Solo lo editan funcionarios con rol Editor del asistente y cada cambio queda registrado. (Maqueta: se guarda en este navegador.)</div>
    {FUENTES.map((d) => <section key={d.id} className="card row between wrap"><div><b>{d.n}</b><div className="muted">{d.s}</div></div><button className={'chip ' + (on[d.id] ? 'sel' : '')} disabled={d.auto} onClick={() => setOn({ ...on, [d.id]: on[d.id] ? 0 : 1 })}>{on[d.id] ? 'Publicado' : 'Borrador'}</button></section>)}
    <section className="card stack"><h2>Notas y avisos para el asistente</h2>
      <div className="muted small">Texto que el asistente tiene que tener en cuenta, por ejemplo un cambio de criterio o un aviso. Tiene prioridad sobre el resto.</div>
      {notas.map((n) => <div key={n.id} className="card stack"><div className="small">{n.t}</div><div className="row"><button className={'chip sm2 ' + (n.on ? 'sel' : '')} onClick={() => setNotas(notas.map((x) => (x.id === n.id ? { ...x, on: !x.on } : x)))}>{n.on ? 'Publicada' : 'Borrador'}</button><button className="btnlink" onClick={() => setNotas(notas.filter((x) => x.id !== n.id))}>Quitar</button></div></div>)}
      <textarea aria-label="Nueva nota" placeholder="Escribí o pegá el texto" value={txt} onChange={(e) => setTxt(e.target.value)} />
      <div className="row wrap"><button className="btn" onClick={() => add(txt)}>Publicar nota</button><label className="btn2" style={{ cursor: 'pointer' }}>Subir .txt o .md<input type="file" accept=".txt,.md" hidden onChange={archivo} /></label></div>
      {msg && <div className="soft small">{msg}</div>}</section>
    <section className="card stack"><h2>Probar al asistente</h2>
      <div className="row"><input aria-label="Pregunta de prueba" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn" disabled={bus} onClick={probar}>{bus ? 'Consultando…' : 'Probar'}</button></div>
      {r && <div className="soft"><div>{r.t}</div><div className="muted small">{r.ia ? 'Respondió el modelo de IA.' : 'Respondieron las reglas locales (el modelo no está disponible).'}{r.src ? ' Fuente: ' + r.src : ''}</div></div>}</section></div>)
}
