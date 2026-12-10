import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { fmt, totalPesos } from '../data/tasas.js'
export default function Pago() {
  const { cart, clearCart, present, sistemas } = useStore(); const pas = sistemas.find((x) => x.id === 'pasarela'); const off = pas?.estado === 'Caído'; const nav = useNavigate(); const [rech, setRech] = useState(false)
  const total = cart.reduce((a, i) => a + totalPesos(i.lineas), 0)
  if (!cart.length) return <div className="narrow stack"><div className="card">No hay nada para pagar. <Link to="/nuevo" className="lnk">Agregar un trámite</Link></div></div>
  return (<div className="narrow stack"><h1>Pasarela de pagos de Antel</h1>
    <div className="muted">Simulación: en el sistema real acá se te redirige a la pasarela y volvés al terminar.</div>
    {off && <div role="alert" className="warn card small"><b>La pasarela de pagos no está disponible.</b> No se cobró nada y tu carrito está guardado. {pas.nota} Probá de nuevo en unos minutos. <Link to="/carrito" className="lnk">Volver al carrito</Link></div>}
    {pas?.estado === 'Degradado' && <div className="warn card small">La pasarela está con demoras. Si el pago tarda, esperá y no pagues dos veces. {pas.nota}</div>}
    <section className="card stack"><div className="row between"><span className="muted">Total a pagar</span><b className="big2">$&nbsp;{fmt(total)}</b></div>
      <button className="btn" disabled={off} style={{ opacity: off ? .5 : 1 }} onClick={() => { const n = present(cart); clearCart(); nav('/confirmacion/' + n) }}>Simular: pago aprobado</button>
      <button className="btn2" disabled={off} onClick={() => setRech(true)}>Simular: pago rechazado</button></section>
    {rech && <div className="warn card small">El pago no se aprobó y no se presentó nada. Tu carrito sigue intacto. <Link to="/carrito" className="lnk">Volver al carrito</Link></div>}</div>)
}
