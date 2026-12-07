import React from 'react'
import { Link, useParams } from 'react-router-dom'
export default function Confirmacion() {
  const { n } = useParams(); const nums = n.split('-')
  return (<div className="narrow stack"><div className="ok big"><small>PRESENTADO</small><h1>{nums.length > 1 ? 'Tus solicitudes ya están en DNPI' : 'Tu solicitud ya está en DNPI'}</h1></div>
    <section className="card stack"><div className="muted">{nums.length > 1 ? 'Números de expediente' : 'Número de expediente'}</div>{nums.map((x) => <div key={x} className="huge">{x}</div>)}<div className="muted">Acreditamos el pago y la solicitud entró al sistema de DNPI. Te avisamos acá y por correo de cada novedad.</div></section>
    <Link to="/inicio" className="btn">Ir a mis expedientes</Link></div>)
}
