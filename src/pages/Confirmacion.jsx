import { claveDe } from '../lib/clave.js'
import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
export default function Confirmacion() {
  const { n } = useParams(); const nums = n.split('-'); const { allExps } = useStore()
  const todos = nums.every((x) => allExps.some((y) => y.n === x))
  if (!todos) return (<div className="narrow stack"><div className="warn card"><h1>No encontramos esa presentación</h1><div>El número {n} no corresponde a ninguna solicitud presentada desde este navegador. Revisalo en tus expedientes.</div></div><Link to="/inicio" className="btn">Ir a mis expedientes</Link></div>)
  return (<div className="narrow stack"><div className="ok big"><small>PRESENTADO</small><h1>{nums.length > 1 ? 'Tus solicitudes ya están en DNPI' : 'Tu solicitud ya está en DNPI'}</h1></div>
    <section className="card stack"><div className="muted">{nums.length > 1 ? 'Números de expediente' : 'Número de expediente'}</div>{nums.map((x) => { const e = allExps.find((y) => y.n === x); return <div key={x}><div className="huge">{x}</div>{e && <div className="muted">{claveDe(e, allExps)} · {e.k} · {e.t}</div>}</div> })}<div className="muted">Acreditamos el pago y la solicitud entró al sistema de DNPI. Te avisamos acá y por correo de cada novedad.</div></section>
    <Link to="/inicio" className="btn">Ir a mis expedientes</Link></div>)
}
