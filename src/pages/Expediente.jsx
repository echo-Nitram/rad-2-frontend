import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { pesos, fmt } from '../data/tasas.js'
import { fechaDe, diasHasta, fmtFecha, expDeAviso, cuandoTxt } from '../lib/fechas.js'
const F = ({ k, v }) => (v === undefined || v === null || v === '' ? null : <div className="row between"><span className="muted">{k}</span><b className="right">{v}</b></div>)
export default function Expediente() {
  const { n } = useParams(); const { exps, allExps, avisos, ctx } = useStore()
  const x = exps.find((y) => y.n === n)
  if (!x) return (<div className="narrow stack"><Link to="/inicio" className="lnk">← Volver a mis expedientes</Link><h1>Expediente {n}</h1>
    <div className="card muted">{allExps.some((y) => y.n === n) ? 'Este expediente es de otro contexto (cuenta personal o estudio). Cambiá el contexto arriba para verlo.' : 'No encontramos ese expediente.'}</div></div>)
  const av = avisos.filter((a) => expDeAviso(a.t) === x.n); const esc = allExps.filter((y) => y.ref === x.n && (y.ctx || 'e1') === (x.ctx || 'e1'))
  const L = x.lineas || []; const total = L.reduce((a, l) => a + pesos(l.ui), 0); const d = x.datos || {}
  const hist = x.hist?.length ? x.hist : [{ x: 'Presentado' }, ...(x.pago === 'Acreditado' ? [{ x: 'Pago acreditado' }] : []), ...(x.e && x.e !== 'Presentado' ? [{ x: 'Estado: ' + x.e }] : [])]; const pers = (x.personas || []).reduce((m, p) => { m[p.rol] = (m[p.rol] || 0) + 1; return m }, {})
  return (<div className="narrow stack"><Link to="/inicio" className="lnk">← Volver a mis expedientes</Link>
    <div className="row between wrap"><h1 style={{ margin: 0 }}>{x.n} · {x.t}</h1><span className="chip selsoft" style={{ width: 'auto' }}>{x.e}</span></div>
    <section className="card stack"><h2>Datos</h2>
      <F k="Tipo" v={x.k} /><F k="Presentado el" v={x.f ? fmtFecha(x.f) : ''} /><F k="Pago" v={x.pago} /><F k="Plazo vigente" v={x.p && x.p !== '—' ? x.p : ''} />
      {x.ref && <div className="row between"><span className="muted">Sobre el expediente</span><Link to={'/expediente/' + x.ref} className="lnk">{x.ref}</Link></div>}
      <F k="Denominación" v={d.denominacion} /><F k="Clases" v={Array.isArray(d.clases) && d.clases.length ? d.clases.join(', ') : ''} /><F k="Titular" v={d.titular} /><F k="Cotitulares" v={d.cotitulares > 0 ? d.cotitulares : ''} /><F k="Traducción" v={d.trad} /><F k="Colores" v={d.colores} /><F k="Versión" v={d.version} /><F k="Autores" v={Array.isArray(d.autores) ? d.autores.join(', ') : ''} />
      {Object.keys(pers).length > 0 && <F k="Personas" v={Object.entries(pers).map(([r, c]) => `${c} ${r}${c > 1 ? 'es' : ''}`).join(' · ')} />}
      {d.agente && <F k="Representante" v={d.agente.nombre || 'Agente'} />}{d.secuencias && <F k="Listado de secuencias (ST.26)" v={`${d.secuencias.archivo} · ${d.secuencias.n} secuencia(s)`} />}{d.domicilioUy && <F k="Domicilio en Uruguay" v={typeof d.domicilioUy === 'string' ? d.domicilioUy : d.domicilioUy.dir} />}
      {d.prioridad && <F k="Prioridad" v={[d.prioridad.pais, d.prioridad.num, d.prioridad.fecha].filter(Boolean).join(' · ') || 'Reivindicada'} />}{d.relacion && <F k="Relación" v={d.relacion.modo === 'pct' ? 'Fase nacional PCT' : d.relacion.modo === 'divisional' ? 'Divisional' : d.relacion.modo === 'conversion' ? 'Conversión' : 'Relacionada'} />}</section>
    {L.length > 0 && <section className="card stack"><h2>Tasas</h2>{L.map((l, i) => <div key={i} className="row between"><span>{l.label}</span><span>{l.ui < 0 ? '−' : ''}$ {fmt(Math.abs(pesos(l.ui)))}</span></div>)}<div className="row between"><b>Total</b><b>$ {fmt(total)}</b></div></section>}
    <section className="card stack"><h2>Historial</h2>{[...hist].reverse().map((h, i) => <div key={i} className="row between"><span>{h.x}</span><span className="muted">{h.f ? fmtFecha(h.f) : 'fecha no registrada'}</span></div>)}
      <div className="muted small">Maqueta: en el sistema real el historial y el estado los informa IPAS.</div></section>
    <section className="card stack"><h2>Notificaciones y plazos</h2>{av.length ? av.map((a) => { const f = fechaDe(a.plazo); const dias = f ? diasHasta(f) : null
      return (<div key={a.id} className="row between wrap"><div><b>{a.tag}</b><div className="muted small">{a.estado === 'Notificada' ? 'Abierta' : 'Sin abrir'}{f ? ` · plazo ${f.toLocaleDateString('es-UY')} (${cuandoTxt(dias)})` : ''}</div></div>
        <div className="row">{f && <Link to={'/plazo/' + a.id} className="lnk">Ver plazo</Link>}<Link to={'/avisos?a=' + a.id} className="lnk">Abrir aviso</Link></div></div>) }) : <div className="muted">No hay notificaciones para este expediente.</div>}</section>
    {esc.length > 0 && <section className="card stack"><h2>Escritos presentados</h2>{esc.map((y) => <Link key={y.n} to={'/expediente/' + y.n} className="row between lnk"><span>{y.n} · {y.t}</span><span className="muted">{y.e}</span></Link>)}</section>}
    <Link to="/escrito" className="btn2">Presentar un escrito</Link></div>)
}
