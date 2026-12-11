import { solMarca } from '../lib/solicitud.js'
import { buscarPoder } from '../components/PoderCampos.jsx'
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total, FileField } from '../components/Wizard.jsx'
import { useAcciones, useAgente } from '../lib/asist.js'
import ClasesPicker from '../components/ClasesPicker.jsx'
import { NIZA, descripcion, vacia } from '../data/niza.js'
import { errorDomUy } from '../lib/domicilio.js'
import { loadDraft, saveDraft, clearDraft, useStore, useLocal, YO, dig } from '../lib/store.jsx'
import { lineasMarca, conDescuento, totalPesos, pesos, fmt, UI_VALOR } from '../data/tasas.js'
import TipoGenero, { GENEROS, generoOk, personaDe } from '../components/Persona.jsx'
import { coloresDe, textoDe } from '../lib/logoAuto.js'
import TitularCampos, { TITULAR_VACIO, CAMPOS_TITULAR } from '../components/TitularCampos.jsx'
import Representante, { REP_VACIO, useRepresentante } from '../components/Representante.jsx'
import Descuentos from '../components/DescuentoPyme.jsx'
const VACIO = { ...TITULAR_VACIO, nombre: '', mixta: false, auto: {}, colores: '', trad: '', obs: '', clases: [], descs: {}, rep: REP_VACIO, poder: {}, prio: '', logo: null, tipoPersona: 'fisica', genero: '', terminos: 'TODOS', domUy: '', cartaPoder: null, cotitulares: [] }
export default function Marca() {
  const { addToCart, ctx, ctxEstudio, niza, descuentos, perfil } = useStore(); const yo = { nombre: perfil.nombre || YO.nombre, doc: perfil.doc || YO.doc, email: perfil.email || YO.email, tel: perfil.tel || '', dir: perfil.dir || '', pais: perfil.pais || '' }; const nav = useNavigate(); const R = useRepresentante(); const miPerfil = perfil
  const dk = 'marca:' + ctx; const d0 = loadDraft(dk)
  const [titulares, setTitulares] = useLocal('titulares:' + ctx, [])
  const CAMPOS = CAMPOS_TITULAR
  const [lista, setLista] = useState(false)
  const norm = (d) => (d ? { ...d, rep: d.rep || { modo: d.agente === 'titular' ? 'yo' : 'yo', agenteDoc: '', num: d.agenteNum || '' }, clases: (d.clases || []).map((x) => (typeof x === 'number' ? { n: x, sel: [], custom: null } : x)) } : d)
  const [err, setErr] = useState('')
  const de = ctx !== 'personal' ? ctxEstudio?.datos || {} : {}
  const base0 = norm(d0?.data) || { ...VACIO }
  const dom0 = R.domicilio(base0.rep || REP_VACIO)?.txt || ''
  const [f, setF] = useState({ ...base0, domUy: base0.domUy || dom0, domAuto: base0.domUy ? (base0.domAuto || '') : dom0, poder: base0.poder || {}, cartaPoder: base0.cartaPoder || null })
  const [step, setStep] = useState(d0?.step || 0)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }))
  useEffect(() => { saveDraft(dk, f, step) }, [f, step])
  // Cambió el representante (por el selector "Actuando como", de arriba o del paso 4, o por la forma de presentar): se recalculan solo el
  // representante, el domicilio constituido y la carta poder. Titular, marca, clases y demás quedan como están.
  const aplicarRol = (rep) => setF((x) => { const d = R.domicilio(rep); const auto = d?.txt || ''; const editado = !!x.domUy.trim() && x.domUy.trim() !== (x.domAuto || '').trim()
    const base = { ...x, rep, cartaPoder: null, poder: {}, avisoPoder: x.avisoPoder || !!x.cartaPoder }
    if (editado && auto && auto !== x.domUy.trim()) return { ...base, pideDom: { txt: auto, de: d.de } }
    return { ...base, domUy: auto || (editado ? x.domUy : ''), domAuto: auto || (editado ? x.domAuto : ''), pideDom: null } })
  const ctxPrev = useRef(ctx)
  useEffect(() => { if (ctxPrev.current === ctx) return; clearDraft('marca:' + ctxPrev.current); ctxPrev.current = ctx; aplicarRol(REP_VACIO) }, [ctx])
  const cambiarRep = (v) => { if (R.modoEf(v) !== R.modoEf(f.rep)) aplicarRol(v); else set('rep')(v) }
  const nom = f.nombre.trim() || 'Signo figurativo'; const tipoSigno = !f.mixta ? 'Denominativa' : f.nombre.trim() ? 'Mixta' : 'Figurativa'; const [leyendo, setLeyendo] = useState(false)
  const subirLogo = async (m) => { set('logo')(m); const src = m?.prev?.[0]; if (!src) return; setLeyendo(true); const [c, t] = await Promise.all([coloresDe(src), textoDe(src)]); setLeyendo(false); setF((x) => { if (x.logo?.id !== m.id) return x; const au = x.auto || {}; const libre = (v, a0) => !String(v).trim() || v === a0; return { ...x, colores: libre(x.colores, au.colores) ? c : x.colores, nombre: libre(x.nombre, au.nombre) ? t : x.nombre, auto: { colores: c, nombre: t } } }) }
  const base = lineasMarca(f.mixta, f.clases.length); const lineas = conDescuento(base, f.descs, descuentos)
  const pGuardado = buscarPoder(R.poderes(f.rep), f.doc, f.titular)
  const titularEsYo = !!f.doc && dig(f.doc) === dig(yo.doc) && !f.cotitulares.length
  const otroTitular = (f.doc && f.doc !== yo.doc) || f.cotitulares.length > 0
  const eTit = () => (!f.titular.trim() || !f.doc.trim() ? 'Falta el nombre o el documento del titular.' : ![f, ...f.cotitulares].every(generoOk) ? 'Falta el género de alguna persona física. Podés elegir "Prefiero no decir".' : f.cotitulares.some((c) => !c.titular || !c.doc) ? 'Completá el nombre y el documento de cada titular adicional.' : '')
  const eMarca = () => (f.mixta && !f.logo ? 'Falta el logo de la marca.' : !f.mixta && !f.nombre.trim() ? 'Falta la denominación de la marca.' : f.mixta && !String(f.colores).trim() ? 'Indicá los colores del logo, o 0 si es blanco y negro o gris.' : '')
  const eCl = () => (!f.clases.length ? 'Elegí al menos una clase.' : f.clases.some(vacia) ? 'Alguna clase no tiene descripción: elegí un producto o servicio, o escribí uno.' : '')
  const eRep = () => (R.error(f.rep, { titularEsYo }) ? R.error(f.rep, { titularEsYo }) : errorDomUy(f.domUy, f) ? errorDomUy(f.domUy, f) : otroTitular && !f.cartaPoder ? 'Falta la carta poder o autorización firmada por el titular, en PDF.' : '')
  const steps = [
    { name: 'Titular', title: '¿Quién es el titular?', check: eTit, body: <>
      <button className="btn" onClick={() => setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais, tipoPersona: 'fisica', genero: perfil.genero || x.genero, nac: perfil.nac || x.nac, loc: perfil.loc || x.loc, depto: perfil.estado || x.depto, cp: perfil.cp || x.cp }))}>El titular soy yo ({yo.nombre})</button>
      <div className="muted small">Usamos el nombre, el documento y el correo de tu ID Uruguay. Podés corregirlos abajo.</div>
      {!!titulares.length && <button className="btn2" onClick={() => setLista(!lista)}>Usar un titular guardado en este navegador</button>}
      {lista && <div className="stack">{titulares.map((t) => <div key={t.doc} className="row"><button className="chip" style={{ flex: 1 }} onClick={() => { setF((x) => ({ ...x, ...t })); setLista(false) }}><b>{t.titular}</b><br /><span className="small">{t.doc}</span></button><button className="btnlink" onClick={() => setTitulares(titulares.filter((y) => y.doc !== t.doc))}>Quitar</button></div>)}<div className="muted small">Se guardan solo en este navegador, al agregar una marca al carrito.</div></div>}
      <TitularCampos v={f} up={set} principal />
      <b>Otros titulares (opcional)</b><div className="muted small">La solicitud puede tener varios titulares, personas físicas o jurídicas.</div>
      {f.cotitulares.map((c, i) => { const up = (k) => (v) => setF((x) => ({ ...x, cotitulares: x.cotitulares.map((y, j) => (j === i ? { ...y, [k]: v } : y)) })); return (<div key={i} className="card stack"><b>Titular {i + 2}</b>
        <TitularCampos v={c} up={up} onCopiar={() => setF((x) => ({ ...x, cotitulares: x.cotitulares.map((y, j) => (j === i ? { ...y, dir: x.dir, loc: x.loc, depto: x.depto, cp: x.cp, pais: x.pais, tel: x.tel, email: x.email, nac: y.nac || x.nac } : y)) }))} />
        <button className="btnlink" onClick={() => setF((x) => ({ ...x, cotitulares: x.cotitulares.filter((_, j) => j !== i) }))}>Quitar este titular</button></div>) })}
      <button className="btn2" onClick={() => setF((x) => ({ ...x, cotitulares: [...x.cotitulares, { ...TITULAR_VACIO }] }))}>+ Agregar otro titular</button></> },
    { name: 'La marca', check: eMarca, body: <>
      <Field label={f.mixta ? 'Denominación (opcional si el signo es solo figurativo)' : 'Denominación'} value={f.nombre} onChange={set('nombre')} />
      <b>Tipo de signo</b>
      <button className={'chip ' + (!f.mixta ? 'sel' : '')} onClick={() => set('mixta')(false)}>Denominativa · solo texto</button>
      <button className={'chip ' + (f.mixta ? 'sel' : '')} onClick={() => set('mixta')(true)}>Figurativa o mixta · con logo</button>
      {f.mixta && <><FileField label="Logo (.jpg, .jpeg, .tif o .tiff, hasta 512 KB)" acepta="logo" value={f.logo} onPick={subirLogo} />{leyendo && <div className="muted small" role="status">Leyendo el logo para sugerir colores y denominación…</div>}<Field label="Colores reivindicados (nombres o Pantone)" value={f.colores} onChange={set('colores')} /><button className="btn2 sm" onClick={() => set('colores')('0')}>El logo es blanco y negro o gris (colores = 0)</button></>}
      <Field label="Términos sobre los que se reivindican derechos (podés poner TODOS)" value={f.terminos} onChange={set('terminos')} />
      <Field label="Traducción o transliteración (si corresponde)" value={f.trad} onChange={set('trad')} />
      <label className="lbl">Observaciones<textarea value={f.obs} onChange={(e) => set('obs')(e.target.value)} /></label></> },
    { name: 'Clases', title: 'Clases de Niza', check: eCl, body: <ClasesPicker value={f.clases} onChange={(v) => setF((x) => ({ ...x, clases: v }))} niza={niza} resumen={<div className="soft"><div className="muted">{f.clases.length} clase(s) · U.I. {String(UI_VALOR).replace('.', ',')}</div><div className="big2">$&nbsp;{fmt(totalPesos(lineas))}</div></div>} /> },
    { name: 'Representante', title: 'Representante y prioridad', check: eRep, body: <>
      <Representante value={f.rep} onChange={cambiarRep} titularEsYo={titularEsYo} />
      {f.pideDom && <div className="card soft stack" role="alert"><b>¿Reemplazar el domicilio por el de {f.pideDom.de}?</b><div className="small">{f.pideDom.txt}</div><div className="row"><button type="button" className="btn2" onClick={() => setF((x) => ({ ...x, domUy: x.pideDom.txt, domAuto: x.pideDom.txt, pideDom: null }))}>Reemplazar</button><button type="button" className="btn2" onClick={() => setF((x) => ({ ...x, pideDom: null }))}>Mantener el mío</button></div></div>}
      <Field label="Domicilio constituido en Uruguay (obligatorio)" value={f.domUy} onChange={set('domUy')} ph="Calle, número, departamento" ac="street-address" />
      {f.domUy.trim() && f.domUy.trim() === (f.domAuto || '').trim() && <div className="muted small">Completado con el domicilio de quien firma. Podés editarlo.</div>}
      {f.domUy.trim() && errorDomUy(f.domUy, f) && <div className="warn small">{errorDomUy(f.domUy, f)}</div>}
      {f.avisoPoder && !f.cartaPoder && <div className="warn card small" role="status">Cambiaste de representante: hay que cargar el poder de nuevo.</div>}
      {(otroTitular) && <FileField label="Carta poder o autorización firmada por el titular (PDF)" acepta="pdf" value={f.cartaPoder} onPick={(v) => setF((x) => ({ ...x, cartaPoder: v, avisoPoder: false }))} />}
      {otroTitular && pGuardado && !f.cartaPoder && <div className="card soft stack"><div className="small">Hay un poder guardado y vigente de <b>{pGuardado.titular}</b> ({pGuardado.archivo?.name}).</div><button className="btn2" onClick={() => setF((x) => ({ ...x, cartaPoder: pGuardado.archivo, poder: { fecha: pGuardado.fecha, firmaOk: pGuardado.firmaOk } }))}>Usar ese poder</button></div>}<div className="muted">El poder se controla en el examen de forma; si ya lo presentaste antes, lo reutilizamos.</div>
      <Field label="Prioridad extranjera (país, fecha y número) · opcional" value={f.prio} onChange={set('prio')} /></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <>
      {[['Titular', f.titular || '—'], ['Marca', nom], ['Tipo', tipoSigno], ['Clases', f.clases.length], ...f.clases.map((c) => ['Clase ' + c.n, descripcion(c) || 'Falta la descripción']), ['Presenta', f.rep.modo === 'titular' ? 'El titular, por sí mismo' : (R.datos(f.rep)?.nombre || '—') + (R.datos(f.rep)?.cod ? ' · agente Nº ' + R.datos(f.rep).cod : ' · sin número de agente')]].map(([a, b]) => <div key={a} className="row between"><span className="muted">{a}</span><b>{b}</b></div>)}
      <Descuentos doc={f.doc} value={f.descs} onChange={(v) => setF((x) => ({ ...x, descs: v }))} lineas={base} />
      {lineas.map((l) => <div key={l.label} className="row between small"><span>{l.label}</span><span>$&nbsp;{fmt(pesos(l.ui))}</span></div>)}
      {err && <div className="warn card small">{err}</div>}
      <Total>$&nbsp;{fmt(totalPesos(lineas))}</Total></> },
  ]
  const finish = () => { const f0 = [[0, eTit()], [1, eMarca()], [2, eCl()], [3, eRep()]].find(([, m]) => m); if (f0) { setErr(f0[1]); setStep(f0[0]); return }
    setErr('');
    addToCart({ t: `Marca ${nom}`, nombre: nom, tipo: 'Marca ' + tipoSigno.toLowerCase(), datos: { denominacion: nom, clases: f.clases, titular: f.titular, doc: f.doc, cotitulares: f.cotitulares.length, terminos: f.terminos, trad: f.trad, colores: f.colores }, lineas, personas: [personaDe('titular', f), ...f.cotitulares.map((c) => personaDe('cotitular', c))], sol: solMarca({ f, rep: R.datos(f.rep), tipoSigno }), repRef: R.ref(f.rep), descs: f.descs, descDoc: f.doc }); if (f.titular && f.doc) { const nv = [...titulares.filter((y) => y.doc !== f.doc), Object.fromEntries(CAMPOS.map((k) => [k, f[k]]))]; try { localStorage.setItem('titulares:' + ctx, JSON.stringify(nv)) } catch {} setTitulares(nv) }
    clearDraft(dk); nav('/carrito') }
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  const claseAg = ({ numero, opciones, descripcion_personalizada: dp }) => { const k = NIZA[(numero | 0) - 1]; if (!k) return `La clase ${numero} no existe (son 1 a 45).`
    const w = (opciones || []).map((o) => String(o).toLowerCase()); const sel = k.ops.map((o, i) => (w.some((t) => o.toLowerCase().includes(t)) ? i : -1)).filter((i) => i >= 0)
    const c = dp && !sel.length ? { n: k.n, sel: [], custom: String(dp).slice(0, 500) } : { n: k.n, sel, custom: null }
    setF((x) => ({ ...x, clases: [...x.clases.filter((y) => y.n !== k.n), c].sort((a, b) => a.n - b.n) }))
    return c.custom !== null ? `Agregué la clase ${k.n} (${k.t}) con descripción personalizada.` : sel.length ? `Agregué la clase ${k.n} (${k.t}) con ${sel.length} opción(es) de la lista.` : `Agregué la clase ${k.n} (${k.t}) sin opciones: elegilas en el paso Clases.` }
  const C = (d, k, extra = {}) => ({ d, v: f[k], set: set(k), ...extra })
  useAgente({ pantalla: 'marca', archivos: { logo: { d: 'Logo de la marca (.jpg/.jpeg/.tif/.tiff, máx. 512 KB; solo marca mixta)', acepta: 'logo', v: f.logo, set: (m) => { setF((x) => ({ ...x, mixta: true })); subirLogo(m) } }, carta_poder: { d: 'Carta poder o autorización firmada por el titular (PDF), si el titular no es quien está en sesión', acepta: 'pdf', v: f.cartaPoder, set: set('cartaPoder') } }, paso: steps[step].name, pasos: steps.map((s) => s.name), faltan: steps.map((s) => [s.name, (s.check && s.check()) || '']).filter((x) => x[1]), irPaso, clase: claseAg,
    extra: { leyendo_logo: leyendo, clases: f.clases.map((c) => `${c.n}${c.custom !== null ? ' (personalizada)' : c.sel.length ? ` (${c.sel.length} opciones)` : ' (sin opciones)'}`), titular_guardados: titulares.map((t) => t.titular), puede_presentar_por: ['yo', 'estudio', 'indep', 'sinnum', 'titular'] },
    campos: { titular: C('Nombre o razón social del titular', 'titular'), doc: C('Documento del titular (RUT, cédula o pasaporte)', 'doc'), email: C('Correo del titular', 'email'), tel: C('Teléfono', 'tel'), pais: C('País de residencia', 'pais'), dir: C('Dirección', 'dir'), depto: C('Departamento', 'depto'), cp: C('Código postal', 'cp'),
      nombre: C('Denominación de la marca', 'nombre'), tipo_signo: { d: 'Tipo de signo (figurativa = solo logo sin texto, no necesita denominación; mixta = logo con texto; denominativa = solo texto. Al cargar el logo se completan solos los colores y, si tiene texto, la denominación)', v: tipoSigno.toLowerCase(), valores: ['denominativa', 'mixta', 'figurativa'], set: (v) => set('mixta')(v !== 'denominativa') },
      colores: C('Colores del logo (nombres o Pantone); 0 si es blanco y negro o gris (solo mixta)', 'colores'), trad: C('Traducción o transliteración', 'trad'), obs: C('Observaciones', 'obs'),
      tipo_persona: { d: 'Tipo de persona del titular', v: f.tipoPersona, valores: ['fisica', 'juridica'], set: set('tipoPersona') }, genero: { d: 'Género del titular persona física: F femenino, M masculino, X no binario u otro, NR prefiere no decir. Con "titular soy yo" se toma del perfil: preguntalo solo si queda vacío; no lo supongas', v: f.genero, valores: ['F', 'M', 'X', 'NR'], set: set('genero') }, terminos: C('Términos sobre los que se reivindican derechos (TODOS por defecto)', 'terminos'), dom_uruguay: C('Domicilio constituido en Uruguay (obligatorio)', 'domUy'),
      cotitulares: { d: 'Otros titulares: lista de {titular, doc, pais, tipoPersona fisica|juridica, genero F|M|X|NR}', v: f.cotitulares.map((c) => `${c.titular} ${c.doc} ${c.genero}`), set: (v) => setF((x) => ({ ...x, cotitulares: (Array.isArray(v) ? v : []).slice(0, 10).map((c) => ({ titular: String(c?.titular || ''), doc: String(c?.doc || ''), pais: String(c?.pais || ''), tipoPersona: c?.tipoPersona === 'juridica' ? 'juridica' : 'fisica', genero: ['F', 'M', 'X', 'NR'].includes(c?.genero) ? c.genero : '' })) })) },
      representante: { d: 'Cómo presenta: yo = según dónde actúa (por el estudio si eligió uno, si no agente independiente o usuario sin número); estudio = por el estudio elegido arriba; indep = agente independiente (solo si tiene número); sinnum = usuario sin número de agente; titular = el titular por sí mismo sin carta poder (solo si no tiene número y es el único titular)', v: f.rep.modo, valores: ['yo', 'estudio', 'indep', 'sinnum', 'titular'], set: (v) => set('rep')({ ...f.rep, modo: v }) }, prio: C('Prioridad extranjera (país, fecha y número)', 'prio'),
      titular_soy_yo: { d: 'true para usar los datos de ID Uruguay de quien está en sesión como titular', v: '', valores: [true], set: () => setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais, tipoPersona: 'fisica', genero: perfil.genero || x.genero, nac: perfil.nac || x.nac, loc: perfil.loc || x.loc, depto: perfil.estado || x.depto, cp: perfil.cp || x.cp })) } } })
  useAcciones({ onClase: (n) => setF((x) => (x.clases.some((c) => c.n === n) ? x : { ...x, clases: [...x.clases, { n, sel: [], custom: null }].sort((a, b) => a.n - b.n) })), actions: steps[step].name === 'Titular' && dig(f.doc) !== dig(yo.doc) ? [{ label: 'Completar con mis datos', run: () => { setF((x) => ({ ...x, titular: yo.nombre, doc: yo.doc, email: yo.email, tel: yo.tel || x.tel, dir: yo.dir || x.dir, pais: yo.pais || x.pais, tipoPersona: 'fisica', genero: perfil.genero || x.genero, nac: perfil.nac || x.nac, loc: perfil.loc || x.loc, depto: perfil.estado || x.depto, cp: perfil.cp || x.cp })); return `Listo: el titular es ${yo.nombre}. Revisá género y domicilio.` } }] : [] })
  return (<div className="stack">
    <Wizard steps={steps} step={step} setStep={(n) => { setErr(''); setStep(n) }} error={err} onFinish={finish} />
    </div>)
}
