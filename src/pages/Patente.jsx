import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total } from '../components/Wizard.jsx'
import { useStore } from '../lib/store.jsx'
import { lineasPatente, conDescuento, totalPesos, pesos, fmt } from '../data/tasas.js'
import DescuentoPyme from '../components/DescuentoPyme.jsx'
export default function Patente() {
  const [step, setStep] = useState(0); const [inv, setInv] = useState(true); const [reiv, setReiv] = useState(10); const [titulo, setTitulo] = useState('')
  const { addToCart, descuentos } = useStore(); const nav = useNavigate(); const [pyme, setPyme] = useState(null); const [doc, setDoc] = useState('')
  const base = lineasPatente(inv, reiv); const l = conDescuento(base, pyme, descuentos)
  const steps = [
    { name: 'Tipo', title: 'Tipo de solicitud', body: <><button className={'chip ' + (inv ? 'sel' : '')} onClick={() => setInv(true)}>Patente de invención</button><button className={'chip ' + (!inv ? 'sel' : '')} onClick={() => setInv(false)}>Modelo de utilidad o diseño industrial</button><Field label="Título" value={titulo} onChange={setTitulo} /></> },
    { name: 'Inventores', title: 'Inventores y solicitante', body: <><Field label="Inventor (nombre completo)" /><Field label="País del inventor" value="Uruguay" onChange={() => {}} /><Field label="Solicitante" value="Ejemplo S.A." onChange={() => {}} /><div className="muted">¿Viene de una solicitud PCT? Se suma después.</div></> },
    { name: 'Documentos', body: <><label className="lbl">Descripción<input type="file" /></label><label className="lbl">Reivindicaciones<input type="file" /></label><label className="lbl">Dibujos (opcional)<input type="file" /></label>
      {inv && <><b>Cantidad de reivindicaciones</b><div className="row"><button aria-label="Menos" className="btn2" onClick={() => setReiv(Math.max(1, reiv - 1))}>−</button><b className="big2">{reiv}</b><button aria-label="Más" className="btn2" onClick={() => setReiv(reiv + 1)}>+</button></div></>}</> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <><DescuentoPyme doc={doc} setDoc={setDoc} value={pyme} onChange={setPyme} lineas={base} />{l.map((x) => <div key={x.label} className="row between small"><span>{x.label}</span><span>$ {fmt(pesos(x.ui))}</span></div>)}<Total>$ {fmt(totalPesos(l))}</Total></> },
  ]
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} onFinish={() => { addToCart({ t: `${inv ? 'Patente' : 'Modelo/diseño'} ${titulo || 'sin título'}`, nombre: titulo, tipo: inv ? 'Patente' : 'Modelo de utilidad', lineas: l }); nav('/carrito') }} /></div>
}
