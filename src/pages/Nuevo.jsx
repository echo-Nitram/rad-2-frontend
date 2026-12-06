import React from 'react'
import { Link } from 'react-router-dom'
const T = [['/marca', 'Solicitud de marca', 'Denominativa, mixta o emblemática. Con asistente opcional.'], ['/patente', 'Patente o modelo de utilidad', 'Invenciones, modelos de utilidad y diseños industriales.'], ['/software', 'Registro de software', 'Trámite gratuito.'], ['/escrito', 'Escrito sobre un expediente', 'Renovaciones, transferencias, cambios de domicilio, respuestas y más.']]
export default function Nuevo() {
  return (<div className="narrow stack"><h1>¿Qué querés presentar?</h1>
    {T.map(([to, t, d]) => <Link key={to} to={to} className="card"><div className="strong big">{t}</div><div className="muted">{d}</div></Link>)}</div>)
}
