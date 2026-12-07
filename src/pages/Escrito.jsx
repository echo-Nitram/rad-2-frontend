import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total } from '../components/Wizard.jsx'
import { useStore } from '../lib/store.jsx'
import { TASAS, pesos, fmt, fmtUI, conDescuento, totalPesos } from '../data/tasas.js'
import Descuentos from '../components/DescuentoPyme.jsx'
const TIPOS = [['Cambio de domicilio', TASAS.cambioDomicilio, 'esc_domicilio'], ['Cambio de nombre', TASAS.cambioNombre, 'esc_nombre'], ['Transferencia, 1 clase', TASAS.transferencia, 'esc_transferencia'], ['Licencia o sublicencia', TASAS.licencia, 'esc_licencia'], ['Respuesta a vista de forma', 0]]
export default function Escrito() {
  const [step, setStep] = useState(0); const [t, setT] = useState(0); const [exp, setExp] = useState('000000'); const { addToCart, descuentos } = useStore(); const nav = useNavigate(); const [pyme, setPyme] = useState({}); const [doc, setDoc] = useState('')
  const [n, ui, kk] = TIPOS[t]; const base = [{ label: n, ui, k: kk }]; const l = conDescuento(base, pyme, descuentos)
  const steps = [
    { name: 'Tipo', title: '¿Qué querés presentar?', body: <><input aria-label="Buscar tipo de escrito" placeholder="Buscar: renovación, domicilio, licencia…" />{TIPOS.map(([a, u], i) => <button key={a} className={'chip ' + (t === i ? 'selsoft' : '')} onClick={() => { setT(i); setStep(1) }}><b>{a}</b><br /><span className="small">{u ? `${fmtUI(u)} · $ ${fmt(pesos(u))}` : 'Sin costo'}</span></button>)}<div className="muted">Ejemplos con tasas de diciembre 2026. El catálogo real viene de IPAS.</div></> },
    { name: 'Expediente', title: n, body: <><Field label="Número de expediente afectado" value={exp} onChange={setExp} /><div className="muted">Verificamos que el expediente exista y que seas el titular o su representante.</div><label className="lbl">Documento adjunto<input type="file" /></label><div className="muted">Máximo 25 MB por archivo.</div><label className="lbl">Texto del escrito<textarea /></label></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <><div className="row between"><span className="muted">Escrito</span><b>{n}</b></div><div className="row between"><span className="muted">Expediente</span><b>{exp}</b></div>{ui > 0 && <Descuentos doc={doc} setDoc={setDoc} value={pyme} onChange={setPyme} lineas={base} />}{l.length > 1 && l.map((x) => <div key={x.label} className="row between small"><span>{x.label}</span><span>$ {fmt(pesos(x.ui))}</span></div>)}<Total>$ {fmt(totalPesos(l))}</Total></> },
  ]
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} onFinish={() => { addToCart({ t: `${n} · exp. ${exp}`, nombre: n, tipo: 'Escrito', lineas: l }); nav('/carrito') }} /></div>
}
