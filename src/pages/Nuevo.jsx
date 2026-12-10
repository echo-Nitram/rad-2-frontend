import React from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'
import { useStore } from '../lib/store.jsx'
const ICO = { '/marca': <><path d="M20 12l-8 8-9-9V3h8z" /><circle cx="7.5" cy="7.5" r="1.5" /></>, '/patente': <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z" /></>, '/software': <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />, '/escrito': <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></> }
const T = [['/marca', 'Solicitud de marca', 'Denominativa, mixta o emblemática. Con asistente opcional.', 'Con tasa'], ['/patente', 'Patente o modelo de utilidad', 'Invenciones, modelos de utilidad y diseños industriales.', 'Con tasa'], ['/software', 'Registro de software', 'Trámite gratuito.', 'Gratuito'], ['/escrito', 'Escrito sobre un expediente', 'Renovaciones, transferencias, cambios de domicilio, respuestas y más.', 'Según el escrito']]
export default function Nuevo() {
  const { perm, ctxEstudio } = useStore(); const { t: tr } = useLang()
  if (!perm('preparar')) return <div className="narrow stack"><h1>Sin permiso para preparar</h1><div className="card warn">En {ctxEstudio?.nombre} no tenés el permiso Preparar. Pedile al responsable del estudio que te lo asigne, o cambiá a tu cuenta personal arriba.</div></div>
  return (<div className="narrow anch stack"><h1>{tr('¿Qué querés presentar?')}</h1>
    <div className="opts">{T.map(([to, t, d, h]) => <Link key={to} to={to} className="card opt"><span className="oi" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICO[to]}</svg></span><span><span className="strong big" style={{ display: 'block' }}>{tr(t)}</span><span className="muted" style={{ display: 'block' }}>{tr(d)}</span><span className="bdg neutral" style={{ marginTop: 6 }}>{tr(h)}</span></span><span className="chev" aria-hidden="true">›</span></Link>)}</div></div>)
}
