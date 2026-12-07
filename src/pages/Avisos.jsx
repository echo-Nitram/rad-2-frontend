import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore, YO } from '../lib/store.jsx'
export default function Avisos() {
  const { avisos, allAvisos, setAvisos, ctx, ctxEstudio, perm, perfil, quien } = useStore()
  const [id, setId] = useState(null); const [ok, setOk] = useState(false)
  const est = ctx !== 'personal'; const [sp] = useSearchParams()
  const resp = quien(ctxEstudio?.miembros.find((m) => m.perms.admin)?.nombre)
  const abrir = (a) => { setId(a.id); setOk(false)
    if (a.estado === 'Sin abrir' && perm('notificarse')) setAvisos(allAvisos.map((x) => (x.id === a.id ? { ...x, estado: 'Notificada', por: perfil.nombre || YO.nombre, fecha: new Date().toLocaleString('es-UY') } : x))) }
  useEffect(() => { const q = sp.get('a'); const x = q && avisos.find((y) => y.id === q); if (x) abrir(x) }, [])
  const a = avisos.find((x) => x.id === id)
  if (!a) return (<div className="narrow stack"><h1>Avisos</h1>
    {est && <div className="soft small">Las notificaciones son del estudio. Se da por notificado al estudio cuando cualquier persona con permiso Notificarse abre el aviso, o al vencer el plazo. El responsable del estudio ({resp}) recibe además un correo.</div>}
    {!avisos.length && <div className="card muted">No hay avisos en este contexto.</div>}
    {avisos.map((x) => <button key={x.id} className="card left" onClick={() => abrir(x)}><b className="small amber">{x.estado === 'Sin abrir' ? `SIN ABRIR${x.plazo ? ' · se da por notificada el ' + x.plazo : ''}` : `Notificada${est ? ' al estudio' : ''} el ${x.fecha}${x.por ? ' · abierta por ' + x.por : ''}`}</b><div className="strong">{x.t}</div></button>)}</div>)
  const bloqueado = a.estado === 'Sin abrir' && !perm('notificarse')
  return (<div className="narrow stack"><button className="lnk btnlink" onClick={() => setId(null)}>← Volver a avisos</button>
    <section className="card stack"><h1>{a.t}</h1>
      {bloqueado ? <div className="warn small">Tu usuario no tiene el permiso Notificarse en {ctxEstudio?.nombre}. Solo quienes lo tienen pueden abrir este aviso; si nadie lo abre, se da por notificado al estudio el {a.plazo}.</div>
        : <div className="warn small">{est ? `Quedó notificado el estudio ${ctxEstudio.nombre}` : 'La notificación quedó registrada'}. Abierto por {quien(a.por)} el {a.fecha}. Se registró fecha y hora.{a.plazo ? ` Plazo para responder: ${a.plazo}.` : ''}</div>}
      {!bloqueado && <><p>[Texto de la notificación emitida por el examinador]</p><h2>Responder</h2>
        <textarea aria-label="Respuesta" placeholder="Escribí tu respuesta" /><label className="lbl">Adjuntos<input type="file" /></label>
        {ok ? <div className="ok">Respuesta enviada (sin costo).</div> : <button className="btn" onClick={() => setOk(true)}>Responder (sin costo)</button>}</>}</section></div>)
}
