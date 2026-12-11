import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
export default function Ingreso() {
  const { caido } = useStore(); const off = caido('idu')
  return (<div className="narrow stack" style={{ paddingTop: 24 }}>
    <img className="escudo-g" src="/escudo.png" width="84" height="112" alt="Escudo Nacional de la República Oriental del Uruguay" />
    <h1>Presentá y seguí tus trámites de propiedad industrial</h1>
    <p>Marcas, patentes, registro de software y escritos, desde el celular o la computadora.</p>
    <section className="card stack">{off ? <button className="btn" disabled style={{ opacity: .5 }}>Ingresar con ID Uruguay (no disponible)</button> : <Link to="/inicio" className="btn">Ingresar con ID Uruguay</Link>}
      <div className="muted">Usás tu identidad digital y un segundo factor. No creamos otra contraseña.</div>
      <div className="small">¿Todavía no tenés ID Uruguay (por ejemplo, si sos extranjero)? <a href="https://id.gub.uy" target="_blank" rel="noreferrer">Registrate en ID Uruguay</a> y volvé a ingresar acá.</div></section>
    <div className="muted">Maqueta con datos de ejemplo.</div></div>)
}
