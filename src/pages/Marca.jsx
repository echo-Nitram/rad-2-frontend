import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total } from '../components/Wizard.jsx'
import Assistant from '../components/Assistant.jsx'
import { loadDraft, saveDraft, clearDraft, useStore } from '../lib/store.jsx'
import { TITULARES_IPAS } from '../data/titulares.js'
import { lineasMarca, totalPesos, pesos, fmt, UI_VALOR } from '../data/tasas.js'
const CLASES = [[9, 'Software y aplicaciones'], [35, 'Publicidad y gestión comercial'], [39, 'Transporte y organización de viajes'], [42, 'Servicios tecnológicos']]
const VACIO = { titular: '', doc: '', email: '', tel: '', pais: '', dir: '', depto: '', cp: '', nombre: '', mixta: false, colores: '', trad: '', obs: '', clases: [], agente: 'titular', agenteNum: '', prio: '' }
export default function Marca() {
  const { addToCart, ctx, ctxEstudio, niza } = useStore(); const nav = useNavigate()
  const dk = 'marca:' + ctx; const d0 = loadDraft(dk)
  const titulares = TITULARES_IPAS[ctx] || []
  const [lista, setLista] = useState(false)
  const [f, setF] = useState(d0?.data || { ...VACIO, agente: ctx === 'personal' ? 'titular' : 'estudio' })
  const [step, setStep] = useState(d0?.step || 0)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }))
  useEffect(() => { saveDraft(dk, f, step) }, [f, step])
  const tgl = (n) => setF((x) => ({ ...x, clases: x.clases.includes(n) ? x.clases.filter((c) => c !== n) : [...x.clases, n] }))
  const lineas = lineasMarca(f.mixta, f.clases.length)
  const steps = [
    { name: 'Titular', title: '¿Quién es el titular?', body: <>
      <button className="btn2" onClick={() => setLista(!lista)}>Traer un titular anterior desde IPAS</button>
      {lista && <div className="stack">{titulares.map((t) => <button key={t.doc} className="chip" onClick={() => { setF((x) => ({ ...x, ...t })); setLista(false) }}><b>{t.titular}</b><br /><span className="small">{t.doc}</span></button>)}<div className="muted small">Titulares de expedientes anteriores {ctx === 'personal' ? 'tuyos' : 'de ' + ctxEstudio.nombre}, leídos de IPAS. Podés corregirlos.</div></div>}
      <Field label="Nombre o razón social" value={f.titular} onChange={set('titular')} /><Field label="Documento (RUT, cédula o pasaporte)" value={f.doc} onChange={set('doc')} />
      <Field label="Correo electrónico" type="email" value={f.email} onChange={set('email')} /><Field label="Teléfono" type="tel" value={f.tel} onChange={set('tel')} />
      <Field label="País de residencia" value={f.pais} onChange={set('pais')} /><Field label="Dirección" value={f.dir} onChange={set('dir')} />
      <div className="row"><Field label="Departamento" value={f.depto} onChange={set('depto')} /><Field label="Cód. postal" value={f.cp} onChange={set('cp')} /></div></> },
    { name: 'La marca', body: <>
      <Field label="Denominación" value={f.nombre} onChange={set('nombre')} />
      <b>Tipo de signo</b>
      <button className={'chip ' + (!f.mixta ? 'sel' : '')} onClick={() => set('mixta')(false)}>Denominativa · solo texto</button>
      <button className={'chip ' + (f.mixta ? 'sel' : '')} onClick={() => set('mixta')(true)}>Emblemática o mixta · con logo</button>
      {f.mixta && <><label className="lbl">Logo (imagen)<input type="file" accept="image/*" /></label><Field label="Colores reivindicados" value={f.colores} onChange={set('colores')} /></>}
      <Field label="Traducción o transliteración (si corresponde)" value={f.trad} onChange={set('trad')} />
      <label className="lbl">Observaciones<textarea value={f.obs} onChange={(e) => set('obs')(e.target.value)} /></label></> },
    { name: 'Clases', title: 'Clases de Niza', body: <>
      <div className="soft small">Clasificación de Niza en uso: <b>{niza.version}</b>. Fuente de la lista: {niza.fuente === 'IPAS' ? 'IPAS' : 'versión pública de OMPI'}. <a href="https://nclpub.wipo.int" target="_blank" rel="noreferrer">Ver la versión pública de OMPI ↗</a></div>
      <input aria-label="Buscar clase" placeholder="Describí tu producto o servicio" />
      {CLASES.map(([n, t]) => <button key={n} className={'chip ' + (f.clases.includes(n) ? 'selsoft' : '')} onClick={() => tgl(n)}><b>{f.clases.includes(n) ? '✓' : '+'} Clase {n}</b> · {t}</button>)}
      <div className="muted">Cada clase se guarda al marcarla. Descripciones de ejemplo.</div>
      <div className="soft"><div className="muted">{f.clases.length} clase(s) · U.I. {UI_VALOR}</div><div className="big2">$ {fmt(totalPesos(lineas))}</div></div></> },
    { name: 'Representante', title: 'Representante y prioridad', body: <>
      <b>¿Quién presenta?</b>
      {ctx !== 'personal' && <button className={'chip ' + (f.agente === 'estudio' ? 'sel' : '')} onClick={() => set('agente')('estudio')}>{ctxEstudio.nombre} · agente Nº {ctxEstudio.agente || '—'}</button>}
      <button className={'chip ' + (f.agente === 'titular' ? 'sel' : '')} onClick={() => set('agente')('titular')}>{ctx === 'personal' ? 'Yo, por mi cuenta' : 'El titular, por sí mismo'}</button>
      {ctx === 'personal' && <button className={'chip ' + (f.agente === 'otro' ? 'sel' : '')} onClick={() => set('agente')('otro')}>Un agente o estudio que me representa</button>}
      {f.agente === 'otro' && <Field label="Nº de agente" value={f.agenteNum} onChange={set('agenteNum')} />}
      <div className="muted">El poder se controla en el examen de forma; si ya lo presentaste antes, lo reutilizamos.</div>
      <Field label="Prioridad extranjera (país, fecha y número) · opcional" value={f.prio} onChange={set('prio')} /></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <>
      {[['Titular', f.titular || '—'], ['Marca', f.nombre || '—'], ['Tipo', f.mixta ? 'Mixta' : 'Denominativa'], ['Clases', f.clases.length], ['Presenta', f.agente === 'estudio' ? ctxEstudio.nombre : f.agente === 'otro' ? 'Agente Nº ' + (f.agenteNum || '—') : (ctx === 'personal' ? 'Yo' : 'El titular')]].map(([a, b]) => <div key={a} className="row between"><span className="muted">{a}</span><b>{b}</b></div>)}
      {lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$ {fmt(pesos(l.ui))}</span></div>)}
      <Total>$ {fmt(totalPesos(lineas))}</Total></> },
  ]
  const finish = () => { if (!f.nombre || !f.clases.length) { alert('Falta la denominación o al menos una clase.'); return }
    addToCart({ t: `Marca ${f.nombre}`, nombre: f.nombre, tipo: f.mixta ? 'Marca mixta' : 'Marca denominativa', lineas }); clearDraft(dk); nav('/carrito') }
  return (<div className="split">
    <div className="stack">
    <Wizard steps={steps} step={step} setStep={setStep} onFinish={finish} /></div>
    <Assistant actions={[{ label: 'Completar con mis datos', run: () => { const t = titulares[0]; if (!t) return 'No encontré titulares anteriores en IPAS para este contexto.'; setF((x) => ({ ...x, ...t })); return `Listo: completé el titular con ${t.titular}, tomado de IPAS. Revisá y corregí lo que haga falta.` } }, { label: 'Sugerir clases', run: () => { setF((x) => ({ ...x, clases: [9, 39] })); return 'Marqué la clase 9 (software) y la 39 (viajes) para una aplicación de reservas. Sacalas si no aplican.' } }]} /></div>)
}
