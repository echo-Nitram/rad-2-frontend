import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total, FileField } from '../components/Wizard.jsx'
import { useStore } from '../lib/store.jsx'
import { lineasPatente, conDescuento, totalPesos, pesos, fmt } from '../data/tasas.js'
import { useAgente } from '../lib/asist.js'
import Descuentos from '../components/DescuentoPyme.jsx'
export default function Patente() {
  const [step, setStep] = useState(0); const [inv, setInv] = useState(true); const [reiv, setReiv] = useState(10); const [titulo, setTitulo] = useState(''); const [inventor, setInventor] = useState(''); const [dDesc, setDDesc] = useState(null); const [dReiv, setDReiv] = useState(null); const [dDib, setDDib] = useState(null); const [paisInv, setPaisInv] = useState('Uruguay'); const [solic, setSolic] = useState('')
  const { addToCart, descuentos } = useStore(); const nav = useNavigate(); const [pyme, setPyme] = useState({}); const [doc, setDoc] = useState('')
  const base = lineasPatente(inv, reiv); const l = conDescuento(base, pyme, descuentos)
  const steps = [
    { name: 'Tipo', title: 'Tipo de solicitud', body: <><button className={'chip ' + (inv ? 'sel' : '')} onClick={() => setInv(true)}>Patente de invención</button><button className={'chip ' + (!inv ? 'sel' : '')} onClick={() => setInv(false)}>Modelo de utilidad o diseño industrial</button><Field label="Título" value={titulo} onChange={setTitulo} /></> },
    { name: 'Inventores', title: 'Inventores y solicitante', body: <><Field label="Inventor (nombre completo)" value={inventor} onChange={setInventor} /><Field label="País del inventor" value={paisInv} onChange={setPaisInv} /><Field label="Solicitante" value={solic} onChange={setSolic} /><div className="muted">¿Viene de una solicitud PCT? Se suma después.</div></> },
    { name: 'Documentos', body: <><FileField label="Descripción" acepta="pdf" value={dDesc} onPick={setDDesc} /><FileField label="Reivindicaciones" acepta="pdf" value={dReiv} onPick={setDReiv} /><FileField label="Dibujos (opcional)" acepta="imagen_o_pdf" value={dDib} onPick={setDDib} />
      {inv && <><b>Cantidad de reivindicaciones</b><div className="row"><button aria-label="Menos" className="btn2" onClick={() => setReiv(Math.max(1, reiv - 1))}>−</button><b className="big2">{reiv}</b><button aria-label="Más" className="btn2" onClick={() => setReiv(reiv + 1)}>+</button></div></>}</> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <><Descuentos doc={doc} setDoc={setDoc} value={pyme} onChange={setPyme} lineas={base} />{l.map((x) => <div key={x.label} className="row between small"><span>{x.label}</span><span>$ {fmt(pesos(x.ui))}</span></div>)}<Total>$ {fmt(totalPesos(l))}</Total></> },
  ]
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  useAgente({ pantalla: 'patente', archivos: { descripcion: { d: 'Descripción de la invención (PDF)', acepta: 'pdf', v: dDesc, set: setDDesc }, reivindicaciones_archivo: { d: 'Reivindicaciones (PDF)', acepta: 'pdf', v: dReiv, set: setDReiv }, dibujos: { d: 'Dibujos (imagen o PDF, opcional)', acepta: 'imagen_o_pdf', v: dDib, set: setDDib } }, paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, campos: {
    tipo: { d: 'Tipo de solicitud', v: inv ? 'invencion' : 'modelo_o_diseno', valores: ['invencion', 'modelo_o_diseno'], set: (v) => setInv(v === 'invencion') }, titulo: { d: 'Título', v: titulo, set: setTitulo },
    inventor: { d: 'Inventor (nombre completo)', v: inventor, set: setInventor }, pais_inventor: { d: 'País del inventor', v: paisInv, set: setPaisInv }, solicitante: { d: 'Solicitante', v: solic, set: setSolic },
    reivindicaciones: { d: 'Cantidad de reivindicaciones (número, solo invención)', v: reiv, set: (v) => setReiv(Math.max(1, Math.min(500, parseInt(v) || 1))) } } })
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} onFinish={() => { addToCart({ t: `${inv ? 'Patente' : 'Modelo/diseño'} ${titulo || 'sin título'}`, nombre: titulo, tipo: inv ? 'Patente' : 'Modelo de utilidad', lineas: l }); nav('/carrito') }} /></div>
}
