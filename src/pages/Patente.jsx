import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Wizard, { Field, Total, FileField } from '../components/Wizard.jsx'
import { useStore } from '../lib/store.jsx'
import { lineasPatente, conDescuento, totalPesos, pesos, fmt } from '../data/tasas.js'
import TipoGenero, { generoOk, personaDe } from '../components/Persona.jsx'
import { useAgente } from '../lib/asist.js'
import Descuentos from '../components/DescuentoPyme.jsx'
const TIPOS = [['invencion', 'Patente de invención'], ['modelo', 'Modelo de utilidad'], ['diseno', 'Diseño industrial']]
const palabras = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0)
const hoy = () => new Date().toISOString().slice(0, 10)
const mesesAtras = (f, m) => { const d = new Date(f); d.setMonth(d.getMonth() - m); return d.toISOString().slice(0, 10) }
export default function Patente() {
  const [step, setStep] = useState(0); const [tipo, setTipo] = useState('invencion'); const [reiv, setReiv] = useState(10); const [titulo, setTitulo] = useState(''); const [resumen, setResumen] = useState('')
  const [invs, setInvs] = useState([{ n: '', pais: 'Uruguay', nac: '', g: '' }]); const [sols, setSols] = useState([{ n: '', tipo: 'juridica', g: '', nac: '', dom: '' }]); const [domUy, setDomUy] = useState('')
  const [agente, setAgente] = useState({ usa: false, nombre: '', n: '' }); const [cesion, setCesion] = useState(false)
  const [prio, setPrio] = useState({ usa: false, pais: '', num: '', fecha: '', das: '' }); const [rel, setRel] = useState({ modo: 'ninguna', num: '', tipo: 'invencion', fecha: '', concepto: '' })
  const [deposito, setDeposito] = useState(false); const [acepto, setAcepto] = useState(false)
  const [dPdf, setDPdf] = useState(null); const [solic, setSolic] = useState('')
  const [err, setErr] = useState(''); const { addToCart, descuentos } = useStore(); const nav = useNavigate(); const [pyme, setPyme] = useState({}); const [doc, setDoc] = useState('')
  const inv = tipo === 'invencion'; const base = lineasPatente(inv, reiv); const l = conDescuento(base, pyme, descuentos)
  const plazoPrio = tipo === 'diseno' ? 6 : 12; const nPal = palabras(resumen)
  const avisoTitulo = /\b(marca|®|™|s\.?a\.?|ltda)\b/i.test(titulo) ? 'El título no puede incluir marcas, nombres comerciales ni expresiones de fantasía.' : ''
  const prioFuera = prio.usa && prio.fecha && prio.fecha < mesesAtras(hoy(), plazoPrio) ? `La prioridad tiene más de ${plazoPrio} meses: el plazo para reclamarla venció.` : ''
  const pctBase = rel.modo === 'pct' ? (rel.prio || rel.fecha) : ''; const pctVence = pctBase ? mesesAtras(pctBase, -30) : ''; const pctVencido = !!pctVence && pctVence < hoy()
  const upS = (i, k) => (x) => setSols(sols.map((y, j) => (j === i ? { ...y, [k]: x } : y)))
  const steps = [
    { name: 'Tipo', title: 'Tipo de solicitud', body: <>{TIPOS.map(([k, t]) => <button key={k} className={'chip ' + (tipo === k ? 'sel' : '')} onClick={() => setTipo(k)}>{t}</button>)}
      <Field label="Título (sin marcas ni fantasía)" value={titulo} onChange={setTitulo} />{avisoTitulo && <div className="warn small">{avisoTitulo}</div>}
      {tipo !== 'diseno' && <><label className="lbl">Resumen (máximo 100 palabras)<textarea rows={4} value={resumen} onChange={(e) => setResumen(e.target.value)} /></label><div className={nPal > 100 ? 'warn small' : 'muted small'}>{nPal} / 100 palabras</div></>}
      {tipo === 'diseno' && <div className="muted small">En diseños industriales la memoria descriptiva y las reivindicaciones pueden omitirse, pero los dibujos son obligatorios.</div>}</> },
    { name: 'Inventores', title: 'Inventores y solicitantes', body: <>{invs.map((v, i) => { const up = (k) => (x) => setInvs(invs.map((y, j) => (j === i ? { ...y, [k]: x } : y))); return (<div key={i} className="card stack"><b>{tipo === 'diseno' ? 'Autor / creador' : 'Inventor'} {i + 1}</b><Field label="Nombre completo" value={v.n} onChange={up('n')} /><Field label="Nacionalidad" value={v.nac} onChange={up('nac')} /><Field label="País de residencia" value={v.pais} onChange={up('pais')} /><TipoGenero sinTipo genero={v.g} onGenero={up('g')} />{invs.length > 1 && <button className="btnlink" onClick={() => setInvs(invs.filter((_, j) => j !== i))}>Quitar</button>}</div>) })}<button className="btn2" onClick={() => setInvs([...invs, { n: '', pais: 'Uruguay', nac: '', g: '' }])}>+ Agregar otro inventor</button>
      {sols.map((v, i) => (<div key={i} className="card stack"><b>Solicitante {i + 1}{sols.length > 1 ? ' (copropiedad)' : ''}</b><Field label="Nombre o razón social" value={v.n} onChange={upS(i, 'n')} /><TipoGenero tipo={v.tipo} genero={v.g} onTipo={upS(i, 'tipo')} onGenero={upS(i, 'g')} /><Field label="Nacionalidad o país de constitución" value={v.nac} onChange={upS(i, 'nac')} /><Field label="Domicilio" value={v.dom} onChange={upS(i, 'dom')} />{sols.length > 1 && <button className="btnlink" onClick={() => setSols(sols.filter((_, j) => j !== i))}>Quitar</button>}</div>))}
      <button className="btn2" onClick={() => setSols([...sols, { n: '', tipo: 'fisica', g: '', nac: '', dom: '' }])}>+ Agregar cosolicitante</button>
      <Field label="Domicilio constituido en Uruguay (obligatorio para notificaciones)" value={domUy} onChange={setDomUy} />
      <label className="lbl row"><input type="checkbox" checked={agente.usa} onChange={(e) => setAgente({ ...agente, usa: e.target.checked })} /> Actúo mediante agente de propiedad industrial</label>
      {agente.usa && <><Field label="Nombre del agente" value={agente.nombre} onChange={(v) => setAgente({ ...agente, nombre: v })} /><Field label="N.º de agente" value={agente.n} onChange={(v) => setAgente({ ...agente, n: v })} /></>}
      <label className="lbl row"><input type="checkbox" checked={cesion} onChange={(e) => setCesion(e.target.checked)} /> El solicitante no es el inventor: corresponde cesión de derechos</label>
      {cesion && <div className="muted small">Vas a poder adjuntar la cesión dentro del PDF único, o presentarla luego como escrito.</div>}</> },
    { name: 'Prioridad y relación', title: 'Prioridad y solicitudes relacionadas', body: <>
      <label className="lbl row"><input type="checkbox" checked={prio.usa} onChange={(e) => setPrio({ ...prio, usa: e.target.checked })} /> Reivindico prioridad de una solicitud anterior</label>
      {prio.usa && <><div className="muted small">Plazo: {plazoPrio} meses desde la fecha de la primera solicitud.</div><Field label="País u oficina" value={prio.pais} onChange={(v) => setPrio({ ...prio, pais: v })} /><Field label="Número" value={prio.num} onChange={(v) => setPrio({ ...prio, num: v })} /><label className="lbl">Fecha<input type="date" value={prio.fecha} onChange={(e) => setPrio({ ...prio, fecha: e.target.value })} /></label><Field label="Código de acceso DAS (opcional)" value={prio.das} onChange={(v) => setPrio({ ...prio, das: v })} />{prioFuera && <div className="warn small">{prioFuera}</div>}</>}
      <b>Relación con otra solicitud</b>{[['ninguna', 'Ninguna'], ['divisional', 'Divisional'], ['conversion', 'Conversión'], ['pct', 'Fase nacional PCT']].map(([k, t]) => <button key={k} className={'chip ' + (rel.modo === k ? 'sel' : '')} onClick={() => setRel({ ...rel, modo: k })}>{t}</button>)}
      {rel.modo === 'pct' && <><Field label="N.º de solicitud internacional (PCT/…)" value={rel.num} onChange={(v) => setRel({ ...rel, num: v })} /><label className="lbl">Fecha de presentación internacional<input type="date" value={rel.fecha} onChange={(e) => setRel({ ...rel, fecha: e.target.value })} /></label><label className="lbl">Fecha de prioridad más antigua (si hay)<input type="date" value={rel.prio || ''} onChange={(e) => setRel({ ...rel, prio: e.target.value })} /></label>{pctVence && <div className={pctVencido ? 'warn small' : 'muted small'}>{pctVencido ? 'Venció' : 'Vence'} el plazo de 30 meses para la fase nacional: {pctVence}.</div>}{rel.fecha && rel.fecha < '2025-01-07' && <div className="warn small">Solo se admite fase nacional de solicitudes PCT presentadas desde el 7/1/2025.</div>}<div className="muted small">Después hay que presentar el escrito de pago de tasas PCT.</div></>}
      {rel.modo !== 'ninguna' && rel.modo !== 'pct' && <><Field label="N.º de la solicitud original" value={rel.num} onChange={(v) => setRel({ ...rel, num: v })} /><label className="lbl">Fecha de la original<input type="date" value={rel.fecha} onChange={(e) => setRel({ ...rel, fecha: e.target.value })} /></label>
        <label className="lbl">Tipo de la original<select value={rel.tipo} onChange={(e) => setRel({ ...rel, tipo: e.target.value })}>{TIPOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        {rel.modo === 'divisional' && <label className="lbl">Si la dividís por iniciativa propia, justificá más de un concepto inventivo<textarea rows={3} value={rel.concepto} onChange={(e) => setRel({ ...rel, concepto: e.target.value })} /></label>}</>}
      <label className="lbl row"><input type="checkbox" checked={deposito} onChange={(e) => setDeposito(e.target.checked)} /> La invención usa material biológico depositado</label></> },
    { name: 'Documentos', title: 'Documento único en PDF', body: <><div className="muted small">Subí un único PDF con {tipo === 'diseno' ? 'los dibujos (y memoria si corresponde)' : 'la descripción, las reivindicaciones y los dibujos'}. Si tenés varios archivos o imágenes, los unimos y aplicamos OCR por vos.</div>
      <FileField label="Documento de la solicitud" acepta="pdf" value={dPdf} onPick={setDPdf} />
      {inv && <><b>Cantidad de reivindicaciones</b><div className="row"><button aria-label="Menos" className="btn2" onClick={() => setReiv(Math.max(1, reiv - 1))}>−</button><b className="big2">{reiv}</b><button aria-label="Más" className="btn2" onClick={() => setReiv(reiv + 1)}>+</button></div></>}
      <label className="lbl row"><input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} /> Acepto el contrato de acceso y las notificaciones electrónicas</label></> },
    { name: 'Revisar', title: 'Revisá antes de pagar', body: <><Descuentos doc={doc} setDoc={setDoc} value={pyme} onChange={setPyme} lineas={base} />{l.map((x) => <div key={x.label} className="row between small"><span>{x.label}</span><span>$ {fmt(pesos(x.ui))}</span></div>)}{err && <div className="warn card small">{err}</div>}<Total>$ {fmt(totalPesos(l))}</Total></> },
  ]
  const irPaso = (x) => { const nom = steps.map((s) => s.name); const i = x === 'siguiente' ? Math.min(step + 1, nom.length - 1) : x === 'atras' ? Math.max(step - 1, 0) : nom.indexOf(x); if (i < 0) return `No existe el paso "${x}". Pasos: ${nom.join(', ')}.`; setStep(i) }
  useAgente({ pantalla: 'patente', archivos: { documento: { d: 'Documento único de la solicitud (PDF con descripción, reivindicaciones y dibujos; si es imagen o varios archivos se unen y se aplica OCR)', acepta: 'pdf', v: dPdf, set: setDPdf } }, paso: steps[step].name, pasos: steps.map((s) => s.name), irPaso, campos: {
    tipo: { d: 'Tipo de solicitud', v: tipo, valores: ['invencion', 'modelo', 'diseno'], set: setTipo }, titulo: { d: 'Título (sin marcas ni fantasía)', v: titulo, set: setTitulo }, resumen: { d: 'Resumen, máximo 100 palabras', v: resumen, set: (v) => setResumen(String(v).split(/\s+/).slice(0, 100).join(' ')) },
    inventores: { d: 'Inventores: lista de {nombre, pais, nacionalidad, genero F|M|X|NR} (preguntá el género de cada uno)', v: invs.map((v) => `${v.n} ${v.pais} ${v.g}`), set: (v) => { const x = (Array.isArray(v) ? v : []).slice(0, 20).map((a) => ({ n: String(a?.nombre || a?.n || ''), pais: String(a?.pais || 'Uruguay'), nac: String(a?.nacionalidad || ''), g: ['F', 'M', 'X', 'NR'].includes(a?.genero) ? a.genero : '' })); if (x.length) setInvs(x) } },
    solicitante: { d: 'Nombre del solicitante principal', v: sols[0].n, set: upS(0, 'n') }, tipo_solicitante: { d: 'Tipo de persona del solicitante', v: sols[0].tipo, valores: ['fisica', 'juridica'], set: upS(0, 'tipo') }, genero_solicitante: { d: 'Género del solicitante persona física: F, M, X, NR', v: sols[0].g, valores: ['F', 'M', 'X', 'NR'], set: upS(0, 'g') }, nacionalidad_solicitante: { d: 'Nacionalidad o país de constitución del solicitante', v: sols[0].nac, set: upS(0, 'nac') }, domicilio_uruguay: { d: 'Domicilio constituido en Uruguay', v: domUy, set: setDomUy },
    reivindicaciones: { d: 'Cantidad de reivindicaciones (número, solo invención)', v: reiv, set: (v) => setReiv(Math.max(1, Math.min(500, parseInt(v) || 1))) } } })
  const validar = () => {
    if (!titulo.trim() || avisoTitulo) return avisoTitulo || 'Falta el título.'
    if (tipo !== 'diseno' && (!nPal || nPal > 100)) return 'El resumen es obligatorio y no puede superar 100 palabras.'
    if (!invs.every((v) => v.n.trim())) return 'Completá el nombre de cada inventor.'
    if (!sols.every((v) => v.n.trim() && v.dom.trim())) return 'Completá nombre y domicilio de cada solicitante.'
    if (!invs.every((v) => v.g) || !sols.every((v) => generoOk({ tipoPersona: v.tipo, genero: v.g }))) return 'Falta el género de algún inventor o solicitante persona física. Podés elegir "Prefiero no decir".'
    if (!domUy.trim()) return 'Falta el domicilio constituido en Uruguay.'
    if (agente.usa && !agente.nombre.trim()) return 'Falta el nombre del agente.'
    if (prio.usa && (!prio.pais || !prio.num || !prio.fecha)) return 'Completá país, número y fecha de la prioridad.'
    if (prioFuera) return prioFuera
    if (rel.modo !== 'ninguna' && (!rel.num || !rel.fecha)) return 'Completá número y fecha de la solicitud original.'
    if (rel.modo === 'pct' && (pctVencido || rel.fecha < '2025-01-07')) return 'La solicitud PCT no admite fase nacional (plazo vencido o presentada antes del 7/1/2025).'
    if (rel.modo === 'divisional' && !rel.concepto.trim()) return 'Para una divisional por iniciativa propia, justificá el concepto inventivo adicional.'
    if (!dPdf) return 'Falta el documento en PDF.'
    if (!acepto) return 'Tenés que aceptar el contrato de acceso y las notificaciones electrónicas.'
    return '' }
  return <div className="narrow"><Wizard steps={steps} step={step} setStep={setStep} onFinish={() => { const m = validar(); if (m) { setErr(m); return } setErr(''); addToCart({ personas: [...invs.map((v) => ({ rol: 'inventor', tipo: 'fisica', genero: v.g })), ...sols.map((v) => personaDe('solicitante', { tipoPersona: v.tipo, genero: v.g }))], t: `${TIPOS.find((x) => x[0] === tipo)[1]} ${titulo}`, nombre: titulo, tipo: inv ? 'Patente' : tipo === 'modelo' ? 'Modelo de utilidad' : 'Diseño industrial', lineas: l, datos: { agente: agente.usa ? agente : null, prioridad: prio.usa ? prio : null, relacion: rel.modo === 'ninguna' ? null : rel, domicilioUy: domUy, cesion, deposito } }); nav('/carrito') }} /></div>
}
