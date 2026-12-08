import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
// Vencimientos reales a partir de los avisos con plazo. En el sistema real los plazos los informa IPAS.
const fechaDe = (dm) => { const m = /^(\d{1,2})\/(\d{1,2})/.exec(dm || ''); if (!m) return null; const h = new Date(); h.setHours(0, 0, 0, 0); const d = new Date(h.getFullYear(), +m[2] - 1, +m[1]); if (d < h && h - d > 30 * 864e5) d.setFullYear(d.getFullYear() + 1); return d }
export default function Plazos() {
  const [f, setF] = useState(0); const { ctx, ctxEstudio, avisos } = useStore()
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  const L = avisos.filter((a) => a.plazo && fechaDe(a.plazo)).map((a) => { const d = fechaDe(a.plazo); return { a, d, dias: Math.round((d - hoy) / 864e5) } }).sort((x, y) => x.d - y.d)
  const V = L.filter((x) => f === 0 || x.dias <= 3)
  return (<div className="narrow stack"><h1>Plazos{ctx === 'personal' ? '' : ' · ' + ctxEstudio?.nombre}</h1>
    <div className="muted">Vencimientos de las notificaciones con plazo, ordenados por fecha. {ctx === 'personal' ? 'Son los de tus expedientes personales.' : 'Son los de todos los expedientes del estudio.'}</div>
    {L.length > 0 && <div className="resumen" role="status"><b>{L.length} plazo(s)</b> · {L.filter((x) => x.dias <= 3).length ? <span className="bdg danger">{L.filter((x) => x.dias <= 3).length} urgente(s)</span> : <span className="bdg ok">Ninguno urgente</span>}{L.filter((x) => x.a.estado === 'Sin abrir').length > 0 && <span className="bdg warn">{L.filter((x) => x.a.estado === 'Sin abrir').length} sin abrir</span>}</div>}
    <div className="row">{['Todos', 'Urgentes (3 días o menos)'].map((n, i) => <button key={n} className={'chip ' + (f === i ? 'sel' : '')} onClick={() => setF(i)}>{n}</button>)}</div>
    {V.map(({ a, d, dias }) => <Link key={a.id} to={'/plazo/' + a.id} className={'card row between ' + (dias <= 3 ? 'warn' : '')} style={{ textDecoration: 'none', color: 'inherit' }}><div><b>{a.t}</b><div className="muted">{a.estado === 'Notificada' ? 'Notificación abierta' : 'Sin abrir'}</div></div><div className="right"><b>{d.toLocaleDateString('es-UY')}</b><div className="muted">{dias < 0 ? `venció hace ${-dias} día(s)` : dias === 0 ? 'vence hoy' : `en ${dias} día(s)`}</div><div className="blue small">Ver detalle →</div></div></Link>)}
    {!V.length && <div className="card muted">No hay vencimientos {f ? 'urgentes' : 'cargados'} en este contexto.</div>}
    <div className="muted small">Maqueta: los plazos se toman de las notificaciones de esta maqueta. En el sistema real los informa IPAS.</div></div>)
}
