import React from 'react'
import { Link, useParams } from 'react-router-dom'
export default function Confirmacion() {
  const { n } = useParams()
  return (<div className="narrow stack"><div className="ok big"><small>PRESENTADO</small><h1>Tu solicitud ya está en DNPI</h1></div>
    <section className="card stack"><div className="muted">Número de expediente</div><div className="huge">{n}</div><div className="muted">Acreditamos el pago y la solicitud entró al sistema de DNPI. Te avisamos acá y por correo de cada novedad.</div></section>
    <Link to="/inicio" className="btn">Ir a mis expedientes</Link></div>)
}
