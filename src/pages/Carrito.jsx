import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { pesos, fmt, UI_VALOR, UI_FECHA, totalPesos } from '../data/tasas.js'
export default function Carrito() {
  const { cart, removeFromCart, perm, ctxEstudio } = useStore()
  const { caido } = useStore(); const puede = perm('pagar') && perm('presentar') && !caido('pasarela'); const nav = useNavigate()
  const total = cart.reduce((a, i) => a + totalPesos(i.lineas), 0)
  const pagar = () => nav('/pago')
  return (<div className="narrow stack"><h1>Carrito</h1>
    {!cart.length && <div className="card">El carrito está vacío. <Link to="/nuevo" className="lnk">Agregar un trámite</Link></div>}
    {cart.map((i) => <section key={i.id} className="card stack"><div className="row between"><b>{i.t}</b><button className="lnk btnlink" onClick={() => removeFromCart(i.id)}>Quitar</button></div>
      {i.lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$&nbsp;{fmt(pesos(l.ui))}</span></div>)}</section>)}
    {!!cart.length && <><div className="total"><span>Total</span><span>$&nbsp;{fmt(total)}</span></div>
      <div className="soft small">Importes con la U.I. {String(UI_VALOR).replace('.', ',')} vigente al {UI_FECHA}. Si el valor cambia antes de pagar, se recalcula y te avisamos.</div>
      <div className="soft small"><b>Pago:</b> se hace en la pasarela de pagos de Antel. Al confirmarse, el pago se acredita en el momento y la solicitud ingresa a DNPI.</div>
      {!puede && <div className="warn card small">En {ctxEstudio?.nombre} tu usuario no tiene los permisos Pagar y Presentar. Otra persona del estudio puede completar este paso.</div>}
      <button className="btn" disabled={!puede} style={{ opacity: puede ? 1 : .5 }} onClick={pagar}>Pagar y presentar</button></>}
    <Link to="/nuevo" className="lnk">+ Agregar otro trámite</Link></div>)
}
