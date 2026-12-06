import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { fmt, totalPesos } from '../data/tasas.js'
export default function Pago() {
  const { cart, clearCart, present } = useStore(); const nav = useNavigate(); const [rech, setRech] = useState(false)
  const total = cart.reduce((a, i) => a + totalPesos(i.lineas), 0)
  if (!cart.length) return <div className="narrow stack"><div className="card">No hay nada para pagar. <Link to="/nuevo" className="lnk">Agregar un trámite</Link></div></div>
  return (<div className="narrow stack"><h1>Pasarela de pagos de Antel</h1>
    <div className="muted">Simulación: en el sistema real acá se te redirige a la pasarela y volvés al terminar.</div>
    <section className="card stack"><div className="row between"><span className="muted">Total a pagar</span><b className="big2">$ {fmt(total)}</b></div>
      <button className="btn" onClick={() => { const n = present(cart); clearCart(); nav('/confirmacion/' + n) }}>Simular: pago aprobado</button>
      <button className="btn2" onClick={() => setRech(true)}>Simular: pago rechazado</button></section>
    {rech && <div className="warn card small">El pago no se aprobó y no se presentó nada. Tu carrito sigue intacto. <Link to="/carrito" className="lnk">Volver al carrito</Link></div>}</div>)
}
