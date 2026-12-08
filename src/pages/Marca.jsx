import { solMarca } from '../lib/solicitud.js'
import PoderCampos, { poderError, buscarPoder } from '../components/PoderCampos.jsx'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total, FileField } from '../components/Wizard.jsx'
import { useAcciones, useAgente } from '../lib/asist.js'
import ClasesPicker from '../components/ClasesPicker.jsx'
import { NIZA, descripcion, vacia } from '../data/niza.js'
import { loadDraft, saveDraft, clearDraft, useStore, useLocal, YO } from '../lib/store.jsx'
import { lineasMarca, conDescuento, totalPesos, pesos, fmt, UI_VALOR } from '../data/tasas.js'
import TipoGenero, { GENEROS, generoOk, personaDe } from '../components/Persona.jsx'
import Descuentos from '../components/DescuentoPyme.jsx'
const VACIO = { titular: '', doc: '', email: '', tel: '', pais: '', dir: '', depto: '', cp: '', nombre: '', mixta: false, colores: '', trad: '', obs: '', clases: [], descs: {}, agente: 'titular', agenteNum: '', poder: {}, prio: '', logo: null, tipoPersona: 'fisica', genero: '', terminos: 'TODOS', domUy: '', cartaPoder: null, cotitulares: [] }
export default function Marca() {
  const { addToCart, ctx, ctxEstudio, niza, descuentos, perfil } = useStore(); const yo = { nombre: perfil.nombre || YO.nombre, doc: perfil.doc || YO.doc, email: perfil.email || YO.email, tel: perfil.tel || '', dir: perfil.dir || '', pais: perfil.pais || '' }; const nav = useNavigate()
  const dk = 'marca:' + ctx; const d0 = loadDraft(dk)
  const [titulares, setTitulares] = useLocal('titulares:' + ctx, [])
  const CAMPOS = ['titular', 'doc', 'email', 'tel', 'pais', 'dir', 'depto', 'cp', 'tipoPersona', 'genero']
  const [lista, setLista] = useState(false)
  const norm = (d) => (d ? { ...d, clases: (d.clases || []).map((x) => (typeof x === 'number' ? { n: x, sel: [], custom: null } : x)) } : d)
  const [err, setErr] = useState('')
  const de = ctx !== 'personal' ? ctxEstudio?.datos || {} : {}
  const base0 = norm(d0?.data) || { ...VACIO, agente: ctx === 'personal' ? 'titular' : 'estudio' }
  const [f, setF] = useState({ ...base0, domUy: base0.domUy || de.domUy || (ctx === 'personal' ? perfil.dir : '') || '', poder: base0.poder || {}, cartaPoder: base0.cartaPoder || null })
  const [step, setStep] = useState(d0?.step || 0)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }))
  useEffect(() => { saveDraft(dk, f, step) }, [f, step])
  const base = lineasMarca(f.mixta, f.clases.length); const lineas = conDescuento(base, f.descs, descuentos)
  const pGuardado = ctx !== 'personal' ? buscarPoder(de.poderes, f.doc, f.titular) : null
  const otroTitular = (f.doc && f.doc !== yo.doc) || f.cotitulares.length > 0
  const eTit = () => (!f.titular.trim() || !f.doc.trim() ? 'Falta el nombre o el documento del titular.' : ![f, ...f.cotitulares].every(generoOk) ? 'Falta el género de alguna persona física. Podés elegir "Prefiero no decir".' : f.cotitulares.some((c) => !c.titular || !c.doc) ? 'Completá el nombre y el documento de cada titular adicional.' : '')
  const eMarca = () => (!f.nombre.trim() ? 'Falta la denominación de la marca.' : f.mixta && !f.logo ? 'Falta el logo de la marca mixta.' : f.mixta && !String(f.colores).trim() ? 'Indicá los colores del logo, o 0 si es blanco y negro o gris.' : '')
  const eCl = () => (!f.clases.length ? 'Elegí al menos una clase.' : f.clases.some(vacia) ? 'Alguna clase no tiene descripción: elegí un producto o servicio, o escribí uno.' : '')
  const eRep = () => (!f.domUy.trim() ? 'Falta el domicilio constituido en Uruguay.' : otroTitular && poderError(f.poder) ? poderError(f.poder) : otroTitular && !f.cartaPoder ? 'Falta la carta poder o autorización firmada por el titular, en PDF.' : '')
  const steps = [
    { name: 'Titular', title: '¿Quién es el titular?', check: eTit, body: <>
      <button className="btn" onClick={() => setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais, tipoPersona: 'fisica', genero: perfil.genero || x.genero }))}>El titular soy yo ({yo.nombre})</button>
      <div className="muted small">Usamos el nombre, el documento y el correo de tu ID Uruguay. Podés corregirlos abajo.</div>
      {!!titulares.length && <button className="btn2" onClick={() => setLista(!lista)}>Usar un titular guardado en este navegador</button>}
      {lista && <div className="stack">{titulares.map((t) => <div key={t.doc} className="row"><button className="chip" style={{ flex: 1 }} onClick={() => { setF((x) => ({ ...x, ...t })); setLista(false) }}><b>{t.titular}</b><br /><span className="small">{t.doc}</span></button><button className="btnlink" onClick={() => setTitulares(titulares.filter((y) => y.doc !== t.doc))}>Quitar</button></div>)}<div className="muted small">Se guardan solo en este navegador, al agregar una marca al carrito.</div></div>}
      <Field label="Nombre o razón social" value={f.titular} onChange={set('titular')} /><Field label="Documento (RUT, cédula o pasaporte)" value={f.doc} onChange={set('doc')} />
      <Field label="Correo electrónico" type="email" value={f.email} onChange={set('email')} /><Field label="Teléfono" type="tel" value={f.tel} onChange={set('tel')} />
      <Field label="País de residencia" value={f.pais} onChange={set('pais')} /><Field label="Dirección" value={f.dir} onChange={set('dir')} />
      <div className="row"><Field label="Departamento" value={f.depto} onChange={set('depto')} /><Field label="Cód. postal" value={f.cp} onChange={set('cp')} /></div>
      <TipoGenero tipo={f.tipoPersona} genero={f.genero} onTipo={set('tipoPersona')} onGenero={set('genero')} />
      <b>Otros titulares (opcional)</b><div className="muted small">La solicitud puede tener varios titulares, personas físicas o jurídicas.</div>
      {f.cotitulares.map((c, i) => { const up = (k) => (v) => setF((x) => ({ ...x, cotitulares: x.cotitulares.map((y, j) => (j === i ? { ...y, [k]: v } : y)) })); return (<div key={i} className="card stack"><b>Titular {i + 2}</b>
        <Field label="Nombre o razón social" value={c.titular} onChange={up('titular')} /><Field label="Documento" value={c.doc} onChange={up('doc')} /><Field label="País de residencia" value={c.pais} onChange={up('pais')} />
        <TipoGenero tipo={c.tipoPersona} genero={c.genero} onTipo={up('tipoPersona')} onGenero={up('genero')} />
        <button className="btnlink" onClick={() => setF((x) => ({ ...x, cotitulares: x.cotitulares.filter((_, j) => j !== i) }))}>Quitar este titular</button></div>) })}
      <button className="btn2" onClick={() => setF((x) => ({ ...x, cotitulares: [...x.cotitulares, { titular: '', doc: '', pais: '', tipoPersona: 'fisica', genero: '' }] }))}>+ Agregar otro titular</button></> },
    { name: 'La marca', check: eMarca, body: <>
      <Field label="Denominación" value={f.nombre} onChange={set('nombre')} />
      <b>Tipo de signo</b>
      <button className={'chip ' + (!f.mixta ? 'sel' : '')} onClick={() => set('mixta')(false)}>Denominativa · solo texto</button>
      <button className={'chip ' + (f.mixta ? 'sel' : '')} onClick={() => set('mixta')(true)}>Emblemática o mixta · con logo</button>
      {f.mixta && <><FileField label="Logo (.jpg, .jpeg, .tif o .tiff, hasta 512 KB)" acepta="logo" value={f.logo} onPick={set('logo')} /><Field label="Colores reivindicados (nombres o Pantone)" value={f.colores} onChange={set('colores')} /><button className="btn2 sm" onClick={() => set('colores')('0')}>El logo es blanco y negro o gris (colores = 0)</button></>}
      <Field label="Términos sobre los que se reivindican derechos (podés poner TODOS)" value={f.terminos} onChange={set('terminos')} />
      <Field label="Traducción o transliteración (si corresponde)" value={f.trad} onChange={set('trad')} />
      <label className="lbl">Observaciones<textarea value={f.obs} onChange={(e) => set('obs')(e.target.value)} /></label></> },
    { name: 'Clases', title: 'Clases de Niza', check: eCl, body: <ClasesPicker value={f.clases} onChange={(v) => setF((x) => ({ ...x, clases: v }))} niza={niza} resumen={<div className="soft"><div className="muted">{f.clases.length} clase(s) · U.I. {String(UI_VALOR).replace('.', ',')}</div><div className="big2">$ {fmt(totalPesos(lineas))}</div></div>} /> },
    { name: 'Representante', title: 'Representante y prioridad', check: eRep, body: <>
      <b>¿Quién presenta?</b>
      {ctx !== 'personal' && <button className={'chip ' + (f.agente === 'estudio' ? 'sel' : '')} onClick={() => set('agente')('estudio')}>{ctxEstudio.nombre} · agente Nº {ctxEstudio.agente || '—'}</button>}
      <button className={'chip ' + (f.agente === 'titular' ? 'sel' : '')} onClick={() => set('agente')('titular')}>{ctx === 'personal' ? 'Yo, por mi cuenta' : 'El titular, por sí mismo'}</button>
      {ctx === 'personal' && <button className={'chip ' + (f.agente === 'otro' ? 'sel' : '')} onClick={() => set('agente')('otro')}>Un agente o estudio que me representa</button>}
      {f.agente === 'otro' && <Field label="Nº de agente" value={f.agenteNum} onChange={set('agenteNum')} />}
      <Field label="Domicilio constituido en Uruguay (obligatorio)" value={f.domUy} onChange={set('domUy')} ph="Calle, número, departamento" />
      {(otroTitular) && <FileField label="Carta poder o autorización firmada por el titular (PDF)" acepta="pdf" value={f.cartaPoder} onPick={set('cartaPoder')} />}
      {otroTitular && pGuardado && !f.cartaPoder && <div className="card soft stack"><div className="small">El estudio ya tiene un poder vigente de <b>{pGuardado.titular}</b> ({pGuardado.archivo?.name}).</div><button className="btn2" onClick={() => setF((x) => ({ ...x, cartaPoder: pGuardado.archivo, poder: { fecha: pGuardado.fecha, firmaOk: pGuardado.firmaOk } }))}>Usar ese poder</button></div>}{otroTitular && <PoderCampos value={f.poder} onChange={set('poder')} />}<div className="muted">El poder se controla en el examen de forma; si ya lo presentaste antes, lo reutilizamos.</div>
      <Field label="Prioridad extranjera (país, fecha y número) · opcional" value={f.prio} onChange={set('prio')} /></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <>
      {[['Titular', f.titular || '—'], ['Marca', f.nombre || '—'], ['Tipo', f.mixta ? 'Mixta' : 'Denominativa'], ['Clases', f.clases.length], ...f.clases.map((c) => ['Clase ' + c.n, descripcion(c) || 'Falta la descripción']), ['Presenta', f.agente === 'estudio' ? ctxEstudio.nombre : f.agente === 'otro' ? 'Agente Nº ' + (f.agenteNum || '—') : (ctx === 'personal' ? 'Yo' : 'El titular')]].map(([a, b]) => <div key={a} className="row between"><span className="muted">{a}</span><b>{b}</b></div>)}
      <Descuentos doc={f.doc} value={f.descs} onChange={(v) => setF((x) => ({ ...x, descs: v }))} lineas={base} />
      {lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$ {fmt(pesos(l.ui))}</span></div>)}
      {err && <div className="warn card small">{err}</div>}
      <Total>$ {fmt(totalPesos(lineas))}</Total></> },
  ]
  const finish = () => { const f0 = [[0, eTit()], [1, eMarca()], [2, eCl()], [3, eRep()]].find(([, m]) => m); if (f0) { setErr(f0[1]); setStep(f0[0]); return }
    setErr('');
    addToCart({ t: `Marca ${f.nombre}`, nombre: f.nombre, tipo: f.mixta ? 'Marca mixta' : 'Marca denominativa', datos: { denominacion: f.nombre, clases: f.clases, titular: f.titular, doc: f.doc, cotitulares: f.cotitulares.length, terminos: f.terminos, trad: f.trad, colores: f.colores }, lineas, personas: [personaDe('titular', f), ...f.cotitulares.map((c) => personaDe('cotitular', c))], sol: solMarca({ f, ctx, est: ctxEstudio }) }); if (f.titular && f.doc) { const nv = [...titulares.filter((y) => y.doc !== f.doc), Object.fromEntries(CAMPOS.map((k) => [k, f[k]]))]; try { localStorage.setItem('titulares:' + ctx, JSON.stringify(nv)) } catch {} setTitulares(nv) }
    clearDraft(dk); nav('/carrito') }
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  const claseAg = ({ numero, opciones, descripcion_personalizada: dp }) => { const k = NIZA[(numero | 0) - 1]; if (!k) return `La clase ${numero} no existe (son 1 a 45).`
    const w = (opciones || []).map((o) => String(o).toLowerCase()); const sel = k.ops.map((o, i) => (w.some((t) => o.toLowerCase().includes(t)) ? i : -1)).filter((i) => i >= 0)
    const c = dp && !sel.length ? { n: k.n, sel: [], custom: String(dp).slice(0, 500) } : { n: k.n, sel, custom: null }
    setF((x) => ({ ...x, clases: [...x.clases.filter((y) => y.n !== k.n), c].sort((a, b) => a.n - b.n) }))
    return c.custom !== null ? `Agregué la clase ${k.n} (${k.t}) con descripción personalizada.` : sel.length ? `Agregué la clase ${k.n} (${k.t}) con ${sel.length} opción(es) de la lista.` : `Agregué la clase ${k.n} (${k.t}) sin opciones: elegilas en el paso Clases.` }
  const C = (d, k, extra = {}) => ({ d, v: f[k], set: set(k), ...extra })
  useAgente({ pantalla: 'marca', archivos: { logo: { d: 'Logo de la marca (.jpg/.jpeg/.tif/.tiff, máx. 512 KB; solo marca mixta)', acepta: 'logo', v: f.logo, set: (m) => setF((x) => ({ ...x, mixta: true, logo: m })) }, carta_poder: { d: 'Carta poder o autorización firmada por el titular (PDF), si el titular no es quien está en sesión', acepta: 'pdf', v: f.cartaPoder, set: set('cartaPoder') } }, paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, clase: claseAg,
    extra: { clases: f.clases.map((c) => `${c.n}${c.custom !== null ? ' (personalizada)' : c.sel.length ? ` (${c.sel.length} opciones)` : ' (sin opciones)'}`), titular_guardados: titulares.map((t) => t.titular), puede_presentar_por: ctx === 'personal' ? ['titular', 'otro'] : ['estudio', 'titular'] },
    campos: { titular: C('Nombre o razón social del titular', 'titular'), doc: C('Documento del titular (RUT, cédula o pasaporte)', 'doc'), email: C('Correo del titular', 'email'), tel: C('Teléfono', 'tel'), pais: C('País de residencia', 'pais'), dir: C('Dirección', 'dir'), depto: C('Departamento', 'depto'), cp: C('Código postal', 'cp'),
      nombre: C('Denominación de la marca', 'nombre'), tipo_signo: { d: 'Tipo de signo', v: f.mixta ? 'mixta' : 'denominativa', valores: ['denominativa', 'mixta'], set: (v) => set('mixta')(v === 'mixta') },
      colores: C('Colores del logo (nombres o Pantone); 0 si es blanco y negro o gris (solo mixta)', 'colores'), trad: C('Traducción o transliteración', 'trad'), obs: C('Observaciones', 'obs'),
      tipo_persona: { d: 'Tipo de persona del titular', v: f.tipoPersona, valores: ['fisica', 'juridica'], set: set('tipoPersona') }, genero: { d: 'Género del titular persona física: F femenino, M masculino, X no binario u otro, NR prefiere no decir (preguntalo, no lo supongas)', v: f.genero, valores: ['F', 'M', 'X', 'NR'], set: set('genero') }, terminos: C('Términos sobre los que se reivindican derechos (TODOS por defecto)', 'terminos'), dom_uruguay: C('Domicilio constituido en Uruguay (obligatorio)', 'domUy'),
      cotitulares: { d: 'Otros titulares: lista de {titular, doc, pais, tipoPersona fisica|juridica, genero F|M|X|NR}', v: f.cotitulares.map((c) => `${c.titular} ${c.doc} ${c.genero}`), set: (v) => setF((x) => ({ ...x, cotitulares: (Array.isArray(v) ? v : []).slice(0, 10).map((c) => ({ titular: String(c?.titular || ''), doc: String(c?.doc || ''), pais: String(c?.pais || ''), tipoPersona: c?.tipoPersona === 'juridica' ? 'juridica' : 'fisica', genero: ['F', 'M', 'X', 'NR'].includes(c?.genero) ? c.genero : '' })) })) },
      agente: C('Quién presenta', 'agente', { valores: ctx === 'personal' ? ['titular', 'otro'] : ['estudio', 'titular'] }), agenteNum: C('Nº de agente (si presenta un agente)', 'agenteNum'), prio: C('Prioridad extranjera (país, fecha y número)', 'prio'),
      titular_soy_yo: { d: 'true para usar los datos de ID Uruguay de quien está en sesión como titular', v: '', valores: [true], set: () => setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais })) } } })
  useAcciones({ onClase: (n) => setF((x) => (x.clases.some((c) => c.n === n) ? x : { ...x, clases: [...x.clases, { n, sel: [], custom: null }].sort((a, b) => a.n - b.n) })), actions: [{ label: 'Completar con mis datos', run: () => { setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais })); return `Listo: completé el titular con tus datos de ID Uruguay (${yo.nombre}). Si el titular es otra persona, elegila de la lista de guardados o escribila.` } }, { label: 'Sugerir clases', run: () => { setF((x) => ({ ...x, clases: [{ n: 9, sel: [0, 1], custom: null }, { n: 39, sel: [1], custom: null }] })); return 'Marqué la clase 9 (software y aplicaciones) y la 39 (organización de viajes) con algunas opciones. Ajustalas en el paso de clases.' } }] })
  return (<div className="stack">
    <Wizard steps={steps} step={step} setStep={(n) => { setErr(''); setStep(n) }} error={err} onFinish={finish} />
    </div>)
}
