import React from 'react'
import { Link } from 'react-router-dom'
import { useStore, PERSONA } from '../lib/store.jsx'
import { PERSONAS, cambiarPersona } from '../lib/ejemplos.js'
export default function Ingreso() {
  const { caido } = useStore(); const off = caido('idu')
  return (<div className="narrow stack" style={{ paddingTop: 24 }}>
    <img className="escudo-g" src="/escudo.png" width="84" height="112" alt="Escudo Nacional de la República Oriental del Uruguay" />
    <h1>Presentá y seguí tus trámites de propiedad industrial</h1>
    <p>Marcas, patentes, registro de software y escritos, desde el celular o la computadora.</p>
    <section className="card stack">{off ? <button className="btn" disabled style={{ opacity: .5 }}>Ingresar con ID Uruguay (no disponible)</button> : <Link to="/inicio" className="btn">Ingresar con ID Uruguay</Link>}
      <div className="muted">Usás tu identidad digital y un segundo factor. No creamos otra contraseña.</div>
      <div className="small">¿Todavía no tenés ID Uruguay (por ejemplo, si sos extranjero)? <a href="https://id.gub.uy" target="_blank" rel="noreferrer">Registrate en ID Uruguay</a> y volvé a ingresar acá.</div></section>
    <section className="card stack" aria-labelledby="h-ej"><h2 id="h-ej">Probá la maqueta como…</h2><div className="muted small">Usuarios de ejemplo (inventados) que cubren distintas situaciones. Cada uno ve sus trámites, avisos y plazos.</div>
      <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{PERSONAS.map((p) => <li key={p.id}><button type="button" className="card left" style={{ width: '100%' }} aria-current={p.id === PERSONA.id ? 'true' : undefined} onClick={() => { cambiarPersona(p.id); window.location.assign('/inicio') }}><div className="row between wrap"><b>{p.nombre}</b><span className="bdg info">{p.rol}</span></div><div className="muted small">{p.sit}</div></button></li>)}</ul></section>
    <div className="muted">Maqueta con datos de ejemplo.</div></div>)
}
