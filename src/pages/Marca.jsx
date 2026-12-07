import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total, FileField } from '../components/Wizard.jsx'
import { useAcciones, useAgente } from '../lib/asist.js'
import ClasesPicker from '../components/ClasesPicker.jsx'
import { NIZA, descripcion, vacia } from '../data/niza.js'
import { loadDraft, saveDraft, clearDraft, useStore, useLocal, YO } from '../lib/store.jsx'
import { lineasMarca, conDescuento, totalPesos, pesos, fmt, UI_VALOR } from '../data/tasas.js'
import Descuentos from '../components/DescuentoPyme.jsx'
const VACIO = { titular: '', doc: '', email: '', tel: '', pais: '', dir: '', depto: '', cp: '', nombre: '', mixta: false, colores: '', trad: '', obs: '', clases: [], descs: {}, agente: 'titular', agenteNum: '', prio: '', logo: null }
export default function Marca() {
  const { addToCart, ctx, ctxEstudio, niza, descuentos } = useStore(); const nav = useNavigate()
  const dk = 'marca:' + ctx; const d0 = loadDraft(dk)
  const [titulares, setTitulares] = useLocal('titulares:' + ctx, [])
  const CAMPOS = ['titular', 'doc', 'email', 'tel', 'pais', 'dir', 'depto', 'cp']
  const [lista, setLista] = useState(false)
  const norm = (d) => (d ? { ...d, clases: (d.clases || []).map((x) => (typeof x === 'number' ? { n: x, sel: [], custom: null } : x)) } : d)
  const [err, setErr] = useState('')
  const [f, setF] = useState(norm(d0?.data) || { ...VACIO, agente: ctx === 'personal' ? 'titular' : 'estudio' })
  const [step, setStep] = useState(d0?.step || 0)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }))
  useEffect(() => { saveDraft(dk, f, step) }, [f, step])
  const base = lineasMarca(f.mixta, f.clases.length); const lineas = conDescuento(base, f.descs, descuentos)
  const steps = [
    { name: 'Titular', title: '¿Quién es el titular?', body: <>
      <button className="btn" onClick={() => setF((x) => ({ ...x, titular: YO.nombre, doc: YO.doc, email: x.email || YO.email }))}>El titular soy yo ({YO.nombre})</button>
      <div className="muted small">Usamos el nombre, el documento y el correo de tu ID Uruguay. Podés corregirlos abajo.</div>
      {!!titulares.length && <button className="btn2" onClick={() => setLista(!lista)}>Usar un titular guardado en este navegador</button>}
      {lista && <div className="stack">{titulares.map((t) => <div key={t.doc} className="row"><button className="chip" style={{ flex: 1 }} onClick={() => { setF((x) => ({ ...x, ...t })); setLista(false) }}><b>{t.titular}</b><br /><span className="small">{t.doc}</span></button><button className="btnlink" onClick={() => setTitulares(titulares.filter((y) => y.doc !== t.doc))}>Quitar</button></div>)}<div className="muted small">Se guardan solo en este navegador, al agregar una marca al carrito.</div></div>}
      <Field label="Nombre o razón social" value={f.titular} onChange={set('titular')} /><Field label="Documento (RUT, cédula o pasaporte)" value={f.doc} onChange={set('doc')} />
      <Field label="Correo electrónico" type="email" value={f.email} onChange={set('email')} /><Field label="Teléfono" type="tel" value={f.tel} onChange={set('tel')} />
      <Field label="País de residencia" value={f.pais} onChange={set('pais')} /><Field label="Dirección" value={f.dir} onChange={set('dir')} />
      <div className="row"><Field label="Departamento" value={f.depto} onChange={set('depto')} /><Field label="Cód. postal" value={f.cp} onChange={set('cp')} /></div></> },
    { name: 'La marca', body: <>
      <Field label="Denominación" value={f.nombre} onChange={set('nombre')} />
      <b>Tipo de signo</b>
      <button className={'chip ' + (!f.mixta ? 'sel' : '')} onClick={() => set('mixta')(false)}>Denominativa · solo texto</button>
      <button className={'chip ' + (f.mixta ? 'sel' : '')} onClick={() => set('mixta')(true)}>Emblemática o mixta · con logo</button>
      {f.mixta && <><FileField label="Logo (imagen)" acepta="imagen" value={f.logo} onPick={set('logo')} /><Field label="Colores reivindicados" value={f.colores} onChange={set('colores')} /></>}
      <Field label="Traducción o transliteración (si corresponde)" value={f.trad} onChange={set('trad')} />
      <label className="lbl">Observaciones<textarea value={f.obs} onChange={(e) => set('obs')(e.target.value)} /></label></> },
    { name: 'Clases', title: 'Clases de Niza', body: <ClasesPicker value={f.clases} onChange={(v) => setF((x) => ({ ...x, clases: v }))} niza={niza} resumen={<div className="soft"><div className="muted">{f.clases.length} clase(s) · U.I. {String(UI_VALOR).replace('.', ',')}</div><div className="big2">$ {fmt(totalPesos(lineas))}</div></div>} /> },
    { name: 'Representante', title: 'Representante y prioridad', body: <>
      <b>¿Quién presenta?</b>
      {ctx !== 'personal' && <button className={'chip ' + (f.agente === 'estudio' ? 'sel' : '')} onClick={() => set('agente')('estudio')}>{ctxEstudio.nombre} · agente Nº {ctxEstudio.agente || '—'}</button>}
      <button className={'chip ' + (f.agente === 'titular' ? 'sel' : '')} onClick={() => set('agente')('titular')}>{ctx === 'personal' ? 'Yo, por mi cuenta' : 'El titular, por sí mismo'}</button>
      {ctx === 'personal' && <button className={'chip ' + (f.agente === 'otro' ? 'sel' : '')} onClick={() => set('agente')('otro')}>Un agente o estudio que me representa</button>}
      {f.agente === 'otro' && <Field label="Nº de agente" value={f.agenteNum} onChange={set('agenteNum')} />}
      <div className="muted">El poder se controla en el examen de forma; si ya lo presentaste antes, lo reutilizamos.</div>
      <Field label="Prioridad extranjera (país, fecha y número) · opcional" value={f.prio} onChange={set('prio')} /></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <>
      {[['Titular', f.titular || '—'], ['Marca', f.nombre || '—'], ['Tipo', f.mixta ? 'Mixta' : 'Denominativa'], ['Clases', f.clases.length], ...f.clases.map((c) => ['Clase ' + c.n, descripcion(c) || 'Falta la descripción']), ['Presenta', f.agente === 'estudio' ? ctxEstudio.nombre : f.agente === 'otro' ? 'Agente Nº ' + (f.agenteNum || '—') : (ctx === 'personal' ? 'Yo' : 'El titular')]].map(([a, b]) => <div key={a} className="row between"><span className="muted">{a}</span><b>{b}</b></div>)}
      <Descuentos doc={f.doc} value={f.descs} onChange={(v) => setF((x) => ({ ...x, descs: v }))} lineas={base} />
      {lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$ {fmt(pesos(l.ui))}</span></div>)}
      {err && <div className="warn card small">{err}</div>}
      <Total>$ {fmt(totalPesos(lineas))}</Total></> },
  ]
  const finish = () => { if (f.mixta && !f.logo) { setErr('Falta el logo de la marca mixta (paso La marca).'); return }
    if (!f.nombre || !f.clases.length) { setErr('Falta la denominación o al menos una clase.'); return }
    if (f.clases.some(vacia)) { setErr('Alguna clase no tiene descripción. Volvé al paso de clases y completala.'); return }
    setErr('');
    addToCart({ t: `Marca ${f.nombre}`, nombre: f.nombre, tipo: f.mixta ? 'Marca mixta' : 'Marca denominativa', lineas }); if (f.titular && f.doc) { const nv = [...titulares.filter((y) => y.doc !== f.doc), Object.fromEntries(CAMPOS.map((k) => [k, f[k]]))]; try { localStorage.setItem('titulares:' + ctx, JSON.stringify(nv)) } catch {} setTitulares(nv) }
    clearDraft(dk); nav('/carrito') }
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  const claseAg = ({ numero, opciones, descripcion_personalizada: dp }) => { const k = NIZA[(numero | 0) - 1]; if (!k) return `La clase ${numero} no existe (son 1 a 45).`
    const w = (opciones || []).map((o) => String(o).toLowerCase()); const sel = k.ops.map((o, i) => (w.some((t) => o.toLowerCase().includes(t)) ? i : -1)).filter((i) => i >= 0)
    const c = dp && !sel.length ? { n: k.n, sel: [], custom: String(dp).slice(0, 500) } : { n: k.n, sel, custom: null }
    setF((x) => ({ ...x, clases: [...x.clases.filter((y) => y.n !== k.n), c].sort((a, b) => a.n - b.n) }))
    return c.custom !== null ? `Agregué la clase ${k.n} (${k.t}) con descripción personalizada.` : sel.length ? `Agregué la clase ${k.n} (${k.t}) con ${sel.length} opción(es) de la lista.` : `Agregué la clase ${k.n} (${k.t}) sin opciones: elegilas en el paso Clases.` }
  const C = (d, k, extra = {}) => ({ d, v: f[k], set: set(k), ...extra })
  useAgente({ pantalla: 'marca', archivos: { logo: { d: 'Logo de la marca (imagen, solo marca mixta)', acepta: 'imagen', v: f.logo, set: (m) => setF((x) => ({ ...x, mixta: true, logo: m })) } }, paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, clase: claseAg,
    extra: { clases: f.clases.map((c) => `${c.n}${c.custom !== null ? ' (personalizada)' : c.sel.length ? ` (${c.sel.length} opciones)` : ' (sin opciones)'}`), titular_guardados: titulares.map((t) => t.titular), puede_presentar_por: ctx === 'personal' ? ['titular', 'otro'] : ['estudio', 'titular'] },
    campos: { titular: C('Nombre o razón social del titular', 'titular'), doc: C('Documento del titular (RUT, cédula o pasaporte)', 'doc'), email: C('Correo del titular', 'email'), tel: C('Teléfono', 'tel'), pais: C('País de residencia', 'pais'), dir: C('Dirección', 'dir'), depto: C('Departamento', 'depto'), cp: C('Código postal', 'cp'),
      nombre: C('Denominación de la marca', 'nombre'), tipo_signo: { d: 'Tipo de signo', v: f.mixta ? 'mixta' : 'denominativa', valores: ['denominativa', 'mixta'], set: (v) => set('mixta')(v === 'mixta') },
      colores: C('Colores reivindicados (solo mixta)', 'colores'), trad: C('Traducción o transliteración', 'trad'), obs: C('Observaciones', 'obs'),
      agente: C('Quién presenta', 'agente', { valores: ctx === 'personal' ? ['titular', 'otro'] : ['estudio', 'titular'] }), agenteNum: C('Nº de agente (si presenta un agente)', 'agenteNum'), prio: C('Prioridad extranjera (país, fecha y número)', 'prio'),
      titular_soy_yo: { d: 'true para usar los datos de ID Uruguay de quien está en sesión como titular', v: '', valores: [true], set: () => setF((x) => ({ ...x, titular: YO.nombre, doc: YO.doc, email: x.email || YO.email })) } } })
  useAcciones({ onClase: (n) => setF((x) => (x.clases.some((c) => c.n === n) ? x : { ...x, clases: [...x.clases, { n, sel: [], custom: null }].sort((a, b) => a.n - b.n) })), actions: [{ label: 'Completar con mis datos', run: () => { setF((x) => ({ ...x, titular: YO.nombre, doc: YO.doc, email: x.email || YO.email })); return `Listo: completé el titular con tus datos de ID Uruguay (${YO.nombre}). Si el titular es otra persona, elegila de la lista de guardados o escribila.` } }, { label: 'Sugerir clases', run: () => { setF((x) => ({ ...x, clases: [{ n: 9, sel: [0, 1], custom: null }, { n: 39, sel: [1], custom: null }] })); return 'Marqué la clase 9 (software y aplicaciones) y la 39 (organización de viajes) con algunas opciones. Ajustalas en el paso de clases.' } }] })
  return (<div className="stack">
    <Wizard steps={steps} step={step} setStep={setStep} onFinish={finish} />
    </div>)
}
