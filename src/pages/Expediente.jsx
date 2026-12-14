import React from 'react'
import { Link, useParams } from 'react-router-dom'
import SolicitudVista from '../components/SolicitudVista.jsx'
import { solDe } from '../lib/solicitud.js'
import { descargarPdf } from '../lib/solicitudPdf.js'
import Estado from '../components/Estado.jsx'
import { useStore } from '../lib/store.jsx'
import { pesos, fmt } from '../data/tasas.js'
import { claveDe } from '../lib/clave.js'
import { fechaDe, diasHasta, fmtFecha, expDeAviso, cuandoTxt } from '../lib/fechas.js'
const F = ({ k, v }) => (v === undefined || v === null || v === '' ? null : <div className="row between"><span className="muted">{k}</span><b className="right">{v}</b></div>)
export default function Expediente() {
  const { n } = useParams(); const { exps, allExps, avisos, ctx, quien } = useStore(); const [pdfBusy, setPdfBusy] = React.useState(false); const [pdfErr, setPdfErr] = React.useState('')
  const x = exps.find((y) => y.n === n)
  if (!x) return (<div className="narrow stack"><Link to="/inicio" className="lnk">← Volver a mis expedientes</Link><h1>Expediente {n}</h1>
    <div className="card muted">{allExps.some((y) => y.n === n) ? 'Este expediente es de otro contexto (cuenta personal o estudio). Cambiá el contexto arriba para verlo.' : 'No encontramos ese expediente.'}</div></div>)
  const av = avisos.filter((a) => expDeAviso(a.t) === x.n); const esc = allExps.filter((y) => y.ref === x.n && (y.ctx || 'e1') === (x.ctx || 'e1'))
  const sol = solDe(x); const bajar = async () => { setPdfErr(''); setPdfBusy(true); try { await descargarPdf(x, { quien }) } catch (e) { setPdfErr('No pude armar el PDF: ' + (e.message || 'error')) } setPdfBusy(false) }
  const L = x.lineas || []; const total = L.reduce((a, l) => a + pesos(l.ui), 0); const d = x.datos || {}
  const hist = x.hist?.length ? x.hist : [{ x: 'Presentado' }, ...(x.pago === 'Acreditado' ? [{ x: 'Pago acreditado' }] : []), ...(x.e && x.e !== 'Presentado' ? [{ x: 'Estado: ' + x.e }] : [])]; const pers = (x.personas || []).reduce((m, p) => { m[p.rol] = (m[p.rol] || 0) + 1; return m }, {})
  const dos = !x.ref
  return (<div className={'exp2' + (dos ? ' dos' : '')}><div className="hd stack"><Link to="/inicio" className="lnk">← Volver a mis expedientes</Link>
    <div className="row between wrap"><div><h1 style={{ margin: 0 }}><span translate="no">{x.n} · {x.t}</span></h1><div className="muted" title="Clave del trámite en IPAS">{claveDe(x, allExps)}</div></div><Estado e={x.e} /></div></div>
    <section className="c1 card stack"><h2>Estado del trámite</h2>
      <F k="Tipo" v={x.k} />{x.k === 'Escrito' && <F k="Código del escrito" v={x.datos?.codigo} />}<F k="Presentado el" v={x.f ? fmtFecha(x.f) : ''} /><F k="Pago" v={x.pago} /><F k="Plazo vigente" v={x.p && x.p !== '—' ? x.p : ''} />
      {x.ref && <div className="row between"><span className="muted">Sobre el expediente</span><Link to={'/expediente/' + x.ref} className="lnk">{x.ref} · {claveDe(allExps.find((y) => y.n === x.ref) || { n: x.ref, k: '' }, allExps)}</Link></div>}</section>
    {x.ref ? null : <div className="c2"><div className="card row between wrap pdfbar"><div><b>Solicitud completa en PDF</b><div className="muted small">Un solo archivo con todos los datos de la solicitud{(sol.adjuntos || []).some((a) => a.unir) ? ' y los documentos adjuntos' : ''}.</div></div>
      <button className="btn" style={{ width: 'auto' }} disabled={pdfBusy} onClick={bajar}>{pdfBusy ? 'Generando…' : 'Descargar PDF'}</button></div>{pdfErr && <div className="warn card small" role="alert">{pdfErr}</div>}
      <SolicitudVista sol={sol} /></div>}

    {L.length > 0 && <section className="c1 card stack"><h2>Tasas</h2>{L.map((l, i) => <div key={i} className="row between"><span>{l.label}</span><span>{l.ui < 0 ? '−' : ''}$&nbsp;{fmt(Math.abs(pesos(l.ui)))}</span></div>)}<div className="row between"><b>Total</b><b>$&nbsp;{fmt(total)}</b></div></section>}
    {(x.descRev || []).length > 0 && <section className="c1 card stack"><h2>Descuentos</h2>{x.descRev.map((d) => <div key={d.id} className="row between wrap"><span>{d.nombre}{d.pct ? ` (${d.pct}%)` : ''}{d.adjunto ? <span className="muted small"> · {d.adjunto}</span> : null}{d.verificado ? <span className="muted small"> · verificado en {d.verificado}{d.hasta ? ' hasta ' + d.hasta : ''}</span> : null}</span><span className={'bdg ' + (d.estado === 'Aprobado' ? 'ok' : d.estado === 'En revisión' ? 'warn' : 'danger')}>{d.estado}</span></div>)}
      {x.descRev.some((d) => d.estado === 'Diferencia a abonar') && <div className="warn card small">Un funcionario revisó el comprobante y el descuento no corresponde: hay una diferencia de tasa a abonar. Mirá tus notificaciones.</div>}</section>}
    <section className="c1 card stack"><h2>Historial</h2>{[...hist].reverse().map((h, i) => <div key={i} className="row between"><span>{h.x}</span><span className="muted">{h.f ? fmtFecha(h.f) : 'fecha no registrada'}</span></div>)}
      <div className="muted small">Maqueta: en el sistema real el historial y el estado los informa IPAS.</div></section>
    <section className="c1 card stack"><h2>Notificaciones y plazos</h2>{av.length ? av.map((a) => { const f = fechaDe(a.plazo); const dias = f ? diasHasta(f) : null
      return (<div key={a.id} className="row between wrap"><div><b>{a.tag}</b><div className="muted small">{a.estado === 'Notificada' ? 'Abierta' : 'Sin abrir'}{f ? ` · plazo ${f.toLocaleDateString('es-UY')} (${cuandoTxt(dias)})` : ''}</div></div>
        <div className="row">{f && <Link to={'/plazo/' + a.id} className="lnk">Ver plazo</Link>}<Link to={'/avisos?a=' + a.id} className="lnk">Abrir aviso</Link></div></div>) }) : <div className="muted">No hay notificaciones para este expediente.</div>}</section>
    {esc.length > 0 && <section className="c1 card stack"><h2>Escritos presentados</h2>{esc.map((y) => <Link key={y.n} to={'/expediente/' + y.n} className="row between lnk"><span>{claveDe(y, allExps)} · {y.t}</span><span className="muted">{y.e}</span></Link>)}</section>}
    <Link to={'/escrito?exp=' + x.n} className="c1 btn2">Presentar un escrito</Link>
</div>)
}
