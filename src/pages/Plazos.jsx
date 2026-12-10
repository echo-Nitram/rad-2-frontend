import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { habilesHasta, habilesTxt, nivelAlerta } from '../lib/fechas.js'
import { pl as plu } from '../lib/plural.js'
// Vencimientos reales a partir de los avisos con plazo. En el sistema real los plazos los informa IPAS.
const fechaDe = (dm) => { const m = /^(\d{1,2})\/(\d{1,2})/.exec(dm || ''); if (!m) return null; const h = new Date(); h.setHours(0, 0, 0, 0); const d = new Date(h.getFullYear(), +m[2] - 1, +m[1]); if (d < h && h - d > 30 * 864e5) d.setFullYear(d.getFullYear() + 1); return d }
export default function Plazos() {
  const [f, setF] = useState(0); const { ctx, ctxEstudio, avisos } = useStore()
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
  const L = avisos.filter((a) => a.plazo && fechaDe(a.plazo)).map((a) => { const d = fechaDe(a.plazo); return { a, d, dias: Math.round((d - hoy) / 864e5), hab: habilesHasta(d) } }).sort((x, y) => x.d - y.d)
  const urg = (x) => nivelAlerta(x.hab) >= 2; const V = L.filter((x) => f === 0 || urg(x))
  return (<div className="narrow stack"><h1>Plazos{ctx === 'personal' ? '' : ' · ' + ctxEstudio?.nombre}</h1>
    <div className="muted">Vencimientos de las notificaciones con plazo, ordenados por fecha, con los días hábiles que faltan (sin fines de semana ni feriados). {ctx === 'personal' ? 'Son los de tus expedientes personales.' : 'Son los de todos los expedientes del estudio.'}</div>
    {L.length > 0 && <div className="resumen" role="status"><b>{plu(L.length, 'plazo', 'plazos')}</b>{L.filter((x) => x.hab < 0).length > 0 && <span className="bdg danger">{plu(L.filter((x) => x.hab < 0).length, 'vencido', 'vencidos')}</span>}{L.filter((x) => x.hab >= 0 && urg(x)).length > 0 && <span className="bdg warn">{plu(L.filter((x) => x.hab >= 0 && urg(x)).length, 'urgente', 'urgentes')}</span>}{L.filter(urg).length === 0 && <span className="bdg ok">Ninguno urgente</span>}{L.filter((x) => x.a.estado === 'Sin abrir').length > 0 && <span className="bdg warn">{plu(L.filter((x) => x.a.estado === 'Sin abrir').length, 'sin abrir', 'sin abrir')}</span>}</div>}
    <div className="seg" role="group" aria-label="Filtrar plazos">{['Todos', 'Urgentes'].map((n, i) => <button key={n} aria-pressed={f === i} onClick={() => setF(i)}>{n}</button>)}</div>
    {f === 1 && <div className="muted small">Urgentes: 5 días hábiles o menos, incluidos los vencidos.</div>}
    {V.map(({ a, d, dias, hab }) => <Link key={a.id} to={'/plazo/' + a.id} className={'card pz ' + (hab < 0 ? 'danger' : nivelAlerta(hab) >= 2 ? 'warn' : '')}><div><b>{a.t}</b><div className="muted">{hab < 0 ? 'Vencido · ' : ''}{a.estado === 'Notificada' ? 'Notificación abierta' : 'Sin abrir'}</div></div><div className="pzr"><b>{d.toLocaleDateString('es-UY', { day: 'numeric', month: 'long', year: 'numeric' })}</b><div className="muted">{habilesTxt(hab)}</div><div className="blue small">Ver detalle →</div></div></Link>)}
    {!V.length && <div className="card muted">No hay vencimientos {f ? 'urgentes' : 'cargados'} en este contexto.</div>}
    <div className="muted small">Maqueta: los plazos se toman de las notificaciones de esta maqueta. En el sistema real los informa IPAS.</div></div>)
}
