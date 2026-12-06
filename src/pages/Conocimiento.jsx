import React from 'react'
import { useLocal } from '../lib/store.jsx'
import { FUENTES, responder } from '../data/conocimiento.js'
export default function Conocimiento() {
  const [on, setOn] = useLocal('fuentes', { tasas: 1, guia: 1, circular: 0, faq: 1 })
  return (<div className="stack"><h1>Conocimiento del asistente</h1><div className="muted">Lo que se publica acá es lo que el asistente usa. Solo lo editan funcionarios con rol Editor y cada cambio queda registrado. (Maqueta: los estados se guardan en este navegador.)</div>
    {FUENTES.map((d) => <section key={d.id} className="card row between wrap"><div><b>{d.n}</b><div className="muted">{d.s}</div></div><button className={'chip ' + (on[d.id] ? 'sel' : '')} disabled={d.auto} onClick={() => setOn({ ...on, [d.id]: on[d.id] ? 0 : 1 })}>{on[d.id] ? 'Publicado' : 'Borrador'}</button></section>)}
    <div className="row wrap"><button className="btn">Subir documento (PDF o Word)</button><button className="btn2">Agregar texto o aviso</button></div>
    <section className="card stack"><h2>Probar al asistente</h2><div className="soft">{responder('¿Cuánto sale una marca mixta?')}</div></section></div>)
}
