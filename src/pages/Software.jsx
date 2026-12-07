import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, FileField } from '../components/Wizard.jsx'
import { useAgente } from '../lib/asist.js'
import { useStore } from '../lib/store.jsx'
export default function Software() {
  const [step, setStep] = useState(0); const [titulo, setTitulo] = useState(''); const [autores, setAutores] = useState([{ n: '', d: '' }]); const [ver, setVer] = useState(''); const [aP, setAP] = useState(null); const [aA, setAA] = useState(null); const [res, setRes] = useState(''); const [tit, setTit] = useState(''); const { present } = useStore(); const nav = useNavigate()
  const steps = [
    { name: 'La obra', body: <><Field label="Título" value={titulo} onChange={setTitulo} /><Field label="Versión" value={ver} onChange={setVer} /><label className="lbl">Resumen<textarea value={res} onChange={(e) => setRes(e.target.value)} /></label><div className="muted">El asistente puede redactar el resumen a partir de tu descripción.</div></> },
    { name: 'Autores', title: 'Autores y titulares', body: <>{autores.map((a, i) => <div key={i} className="card stack"><b>Autor {i + 1}</b><Field label="Nombre completo" value={a.n} onChange={(v) => setAutores(autores.map((x, j) => (j === i ? { ...x, n: v } : x)))} /><Field label="Documento" value={a.d} onChange={(v) => setAutores(autores.map((x, j) => (j === i ? { ...x, d: v } : x)))} /></div>)}<button className="btn2" onClick={() => setAutores([...autores, { n: '', d: '' }])}>+ Agregar otro autor</button><Field label="Titular" value={tit} onChange={setTit} /></> },
    { name: 'Archivos', body: <><FileField label="[ARCHIVO OBLIGATORIO A DEFINIR]" value={aP} onPick={setAP} /><FileField label="Documento adicional (opcional)" value={aA} onPick={setAA} /><div className="muted">Los archivos obligatorios del registro de software se definen con DNPI.</div></> },
    { name: 'Revisar', title: 'Revisá y presentá', body: <><div className="row between"><span className="muted">Obra</span><b>{titulo || '—'}</b></div><div className="row between"><span className="muted">Autores</span><b>{autores.length}</b></div><div className="ok">Trámite gratuito: se presenta sin pasar por el pago.</div></> },
  ]
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  useAgente({ pantalla: 'software', archivos: { archivo_principal: { d: 'Archivo obligatorio del registro (a definir con DNPI)', acepta: 'cualquiera', v: aP, set: setAP }, adicional: { d: 'Documento adicional (opcional)', acepta: 'cualquiera', v: aA, set: setAA } }, paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, campos: {
    titulo: { d: 'Título de la obra', v: titulo, set: setTitulo }, version: { d: 'Versión', v: ver, set: setVer }, resumen: { d: 'Resumen de la obra', v: res, set: (v) => setRes(String(v).slice(0, 2000)) }, titular: { d: 'Titular', v: tit, set: setTit },
    autores: { d: 'Autores: lista de objetos {nombre, documento}', v: autores.map((a) => `${a.n} ${a.d}`.trim()), set: (v) => { const l = (Array.isArray(v) ? v : []).slice(0, 20).map((a) => ({ n: String(a?.nombre || a?.n || a || ''), d: String(a?.documento || a?.d || '') })); if (l.length) setAutores(l) } } } })
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} finishLabel="Presentar" onFinish={() => nav('/confirmacion/' + present([{ nombre: titulo || 'Software', tipo: 'Software' }]))} /></div>
}
