import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { fechaDe, diasHasta, expDeAviso, cuandoTxt, habilesHasta, habilesTxt, nivelAlerta } from '../lib/fechas.js'
const F = ({ k, v }) => (!v ? null : <div className="row between"><span className="muted">{k}</span><b className="right">{v}</b></div>)
export default function Plazo() {
  const { id } = useParams(); const { avisos, allExps, ctx, ctxEstudio } = useStore()
  const a = avisos.find((y) => y.id === id)
  if (!a) return (<div className="narrow stack"><Link to="/plazos" className="lnk">← Volver a plazos</Link><h1>Plazo</h1><div className="card muted">No encontramos ese plazo en este contexto.</div></div>)
  const f = fechaDe(a.plazo); const dias = f ? diasHasta(f) : null; const hab = f ? habilesHasta(f) : null; const n = expDeAviso(a.t); const e = allExps.find((y) => y.n === n)
  return (<div className="narrow stack"><Link to="/plazos" className="lnk">← Volver a plazos</Link>
    <h1>{a.tag}</h1>
    <section className={'card stack ' + (hab !== null && nivelAlerta(hab) >= 2 ? 'warn' : '')}><div className="muted">{a.t}</div>
      {f ? <><div className="strong" style={{ fontSize: 28 }}>{f.toLocaleDateString('es-UY')}</div><b>{cuandoTxt(dias)} · {habilesTxt(hab)}</b></> : <div className="muted">Esta notificación no tiene plazo.</div>}</section>
    <section className="card stack"><h2>Detalle</h2>
      {e && <div className="row between"><span className="muted">Expediente</span><Link to={'/expediente/' + e.n} className="lnk">{e.n} · {e.t}</Link></div>}
      <F k="Tipo de expediente" v={e?.k} /><F k="Estado del expediente" v={e?.e} />
      <F k="Notificación" v={a.estado === 'Notificada' ? 'Abierta' : 'Sin abrir'} />{a.por && <F k="Abierta por" v={a.por + (a.fecha ? ' el ' + a.fecha : '')} />}
      <F k="Corresponde a" v={ctx === 'personal' ? 'Tu cuenta personal' : ctxEstudio?.nombre} />
      {a.estado === 'Sin abrir' && <div className="soft small">Se da por notificada al abrirla o al vencer el plazo.</div>}</section>
    <div className="row wrap"><Link to={'/avisos?a=' + a.id} className="btn">Abrir la notificación</Link>{e && <Link to={'/expediente/' + e.n} className="btn2">Ver el expediente</Link>}</div>
    <div className="muted small">Maqueta: el plazo se toma de la notificación; los días hábiles descuentan fines de semana y feriados (los trasladables no se mueven). En el sistema real lo informa IPAS.</div></div>)
}
