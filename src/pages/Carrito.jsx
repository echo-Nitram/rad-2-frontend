import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { pesos, fmt, UI_VALOR, UI_FECHA, totalPesos } from '../data/tasas.js'
export default function Carrito() {
  const { cart, removeFromCart, clearCart, present, perm, ctxEstudio } = useStore()
  const puede = perm('pagar') && perm('presentar'); const nav = useNavigate()
  const total = cart.reduce((a, i) => a + totalPesos(i.lineas), 0)
  const pagar = () => { const n = present(cart); clearCart(); nav('/confirmacion/' + n) }
  return (<div className="narrow stack"><h1>Carrito</h1>
    {!cart.length && <div className="card">El carrito está vacío. <Link to="/nuevo" className="lnk">Agregar un trámite</Link></div>}
    {cart.map((i) => <section key={i.id} className="card stack"><div className="row between"><b>{i.t}</b><button className="lnk btnlink" onClick={() => removeFromCart(i.id)}>Quitar</button></div>
      {i.lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$ {fmt(pesos(l.ui))}</span></div>)}</section>)}
    {!!cart.length && <><div className="total"><span>Total</span><span>$ {fmt(total)}</span></div>
      <div className="soft small">Importes con la U.I. {UI_VALOR} vigente al {UI_FECHA}. Si el valor cambia antes de pagar, se recalcula y te avisamos.</div>
      <b>Medio de pago</b><div className="row"><button className="chip sel grow">Tarjeta</button><button className="chip grow">Transferencia</button></div>
      {!puede && <div className="warn card small">En {ctxEstudio?.nombre} tu usuario no tiene los permisos Pagar y Presentar. Otra persona del estudio puede completar este paso.</div>}
      <button className="btn" disabled={!puede} style={{ opacity: puede ? 1 : .5 }} onClick={pagar}>Pagar y presentar</button></>}
    <Link to="/nuevo" className="lnk">+ Agregar otro trámite</Link></div>)
}
