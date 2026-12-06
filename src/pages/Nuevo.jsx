import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
const T = [['/marca', 'Solicitud de marca', 'Denominativa, mixta o emblemática. Con asistente opcional.'], ['/patente', 'Patente o modelo de utilidad', 'Invenciones, modelos de utilidad y diseños industriales.'], ['/software', 'Registro de software', 'Trámite gratuito.'], ['/escrito', 'Escrito sobre un expediente', 'Renovaciones, transferencias, cambios de domicilio, respuestas y más.']]
export default function Nuevo() {
  const { perm, ctxEstudio } = useStore()
  if (!perm('preparar')) return <div className="narrow stack"><h1>Sin permiso para preparar</h1><div className="card warn">En {ctxEstudio?.nombre} no tenés el permiso Preparar. Pedile al responsable del estudio que te lo asigne, o cambiá a tu cuenta personal arriba.</div></div>
  return (<div className="narrow stack"><h1>¿Qué querés presentar?</h1>
    {T.map(([to, t, d]) => <Link key={to} to={to} className="card"><div className="strong big">{t}</div><div className="muted">{d}</div></Link>)}</div>)
}
