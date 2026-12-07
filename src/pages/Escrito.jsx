import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total } from '../components/Wizard.jsx'
import { useStore } from '../lib/store.jsx'
import { TASAS, pesos, fmt, fmtUI, conDescuento, totalPesos } from '../data/tasas.js'
import { useAgente } from '../lib/asist.js'
import { ESCRITOS, POR_ID } from '../data/tarifario.js'
import Descuentos from '../components/DescuentoPyme.jsx'
const TIPOS = [...ESCRITOS.map((e) => ({ id: e.id, area: e.area, n: `${e.grupo}: ${e.concepto}`, ui: e.ui, adic: e.adic })), { id: 'vista', area: 'Marcas', n: 'Respuesta a vista de forma', ui: 0 }]
export default function Escrito() {
  const [step, setStep] = useState(0); const [t, setT] = useState(0); const [q, setQ] = useState(''); const [nc, setNc] = useState(1); const [txt, setTxt] = useState(''); const [exp, setExp] = useState('000000'); const { addToCart, descuentos } = useStore(); const nav = useNavigate(); const [pyme, setPyme] = useState({}); const [doc, setDoc] = useState('')
  const { n, ui, id: kk, adic } = TIPOS[t]; const cl = adic ? Math.max(1, Math.min(45, nc | 0 || 1)) : 1
  const base = [{ label: adic ? `${n} (1 clase)` : n, ui: ui ?? 0, k: kk }]; if (adic && cl > 1) base.push({ label: `Clases adicionales (${cl - 1}): ${POR_ID[adic].concepto}`, ui: (cl - 1) * POR_ID[adic].ui, k: adic }); const l = conDescuento(base, pyme, descuentos)
  const steps = [
    { name: 'Tipo', title: '¿Qué querés presentar?', body: <><input aria-label="Buscar tipo de escrito" placeholder="Buscar: renovación, domicilio, licencia, anualidad…" value={q} onChange={(e) => setQ(e.target.value)} />{TIPOS.map((x, i) => ({ x, i })).filter(({ x }) => !q || x.n.toLowerCase().includes(q.toLowerCase())).slice(0, 40).map(({ x, i }) => <button key={x.id} className={'chip ' + (t === i ? 'selsoft' : '')} onClick={() => { setT(i); setNc(1); setStep(1) }}><b>{x.n}</b><br /><span className="small">{x.area} · {x.ui ? `${fmtUI(x.ui)} · $ ${fmt(pesos(x.ui))}` : x.ui === null ? 'Exonerado' : 'Sin costo'}</span></button>)}<div className="muted">Tasas oficiales de diciembre 2026. El catálogo de escritos real viene de IPAS.</div></> },
    { name: 'Expediente', title: n, body: <><Field label="Número de expediente afectado" value={exp} onChange={setExp} />{adic && <label className="lbl">Cantidad de clases<input type="number" min="1" max="45" value={nc} onChange={(e) => setNc(e.target.value)} /></label>}<div className="muted">Verificamos que el expediente exista y que seas el titular o su representante.</div><label className="lbl">Documento adjunto<input type="file" /></label><div className="muted">Máximo 25 MB por archivo.</div><label className="lbl">Texto del escrito<textarea value={txt} onChange={(e) => setTxt(e.target.value)} /></label></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <><div className="row between"><span className="muted">Escrito</span><b>{n}</b></div><div className="row between"><span className="muted">Expediente</span><b>{exp}</b></div>{ui > 0 && <Descuentos doc={doc} setDoc={setDoc} value={pyme} onChange={setPyme} lineas={base} />}{l.length > 1 && l.map((x) => <div key={x.label} className="row between small"><span>{x.label}</span><span>$ {fmt(pesos(x.ui))}</span></div>)}<Total>$ {fmt(totalPesos(l))}</Total></> },
  ]
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  const elegir = (v) => { const w = String(v).toLowerCase().split(/\s+/).filter(Boolean); const r = TIPOS.map((x, i) => ({ i, s: w.filter((y) => x.n.toLowerCase().includes(y)).length })).filter((x) => x.s).sort((a, b) => b.s - a.s)[0]; if (r) { setT(r.i); setNc(1) } }
  useAgente({ pantalla: 'escrito', paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, extra: { tipo_elegido: n, tipos_ejemplo: ['Renovación denominativa', 'Cambio de domicilio', 'Cambio de nombre', 'Transferencia', 'Licencias y sublicencias', 'Oposición', 'Certificado por marca', 'Anualidades'] }, campos: {
    tipo_escrito: { d: 'Tipo de escrito (palabras del nombre, ej. "renovación denominativa", "cambio de domicilio")', v: n, set: elegir }, expediente: { d: 'Número de expediente afectado', v: exp, set: (v) => setExp(String(v).slice(0, 20)) },
    cantidad_clases: { d: 'Cantidad de clases (solo escritos que cobran por clase)', v: nc, set: (v) => setNc(Math.max(1, Math.min(45, parseInt(v) || 1))) }, texto: { d: 'Texto del escrito', v: txt, set: (v) => setTxt(String(v).slice(0, 3000)) } } })
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} onFinish={() => { addToCart({ t: `${n} · exp. ${exp}`, nombre: n, tipo: 'Escrito', lineas: l }); nav('/carrito') }} /></div>
}
