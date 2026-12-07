import React, { useState } from 'react'
import { FileField, Field } from '../components/Wizard.jsx'
import PoderCampos, { poderError } from '../components/PoderCampos.jsx'
import { useStore, YO, PERMS, PLANTILLAS } from '../lib/store.jsx'

function Solicitar() {
  const { estudios, setEstudios } = useStore()
  const [f, setF] = useState({ nombre: '', rut: '', agente: '' }); const [ok, setOk] = useState(false)
  const enviar = (e) => { e.preventDefault(); if (!f.nombre || !f.rut) return
    setEstudios([...estudios, { id: 'e' + Date.now(), ...f, estado: 'Pendiente', solicitante: YO.doc, miembros: [{ doc: YO.doc, nombre: YO.nombre, perms: PLANTILLAS.Responsable, estado: 'Activo' }] }]); setOk(true); setF({ nombre: '', rut: '', agente: '' }) }
  return (<form className="card stack" onSubmit={enviar}><h2>Solicitar alta como estudio</h2>
    <div className="muted">Quedás como responsable. DNPI revisa la solicitud y, al aprobarla, se habilita la gestión de colaboradores.</div>
    <label className="lbl">Nombre del estudio<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></label>
    <label className="lbl">RUT<input value={f.rut} onChange={(e) => setF({ ...f, rut: e.target.value })} /></label>
    <label className="lbl">Nº de agente de propiedad industrial (si tiene)<input value={f.agente} onChange={(e) => setF({ ...f, agente: e.target.value })} /></label>
    <label className="lbl">Documentación respaldatoria<input type="file" /></label>
    <button className="btn">Enviar solicitud</button>{ok && <div className="ok">Solicitud enviada. Te avisamos cuando DNPI la resuelva.</div>}</form>)
}

function DatosEstudio() {
  const { estudios, setEstudios, ctxEstudio: e, perm } = useStore(); const puedeAdm = perm('admin')
  const d = e.datos || {}; const [msg, setMsg] = useState('')
  const set = (k) => (v) => { setMsg(''); setEstudios(estudios.map((x) => (x.id === e.id ? { ...x, datos: { ...(x.datos || {}), [k]: v } } : x))) }
  const m = d.poder?.fecha ? poderError(d.poder) : ''
  return (<section className="card stack"><b>Datos del estudio</b>
    <div className="muted small">Se precargan en cada presentación que hagas por el estudio. {!puedeAdm && 'Solo quien administra usuarios puede modificarlos.'}</div>
    <fieldset disabled={!puedeAdm} style={{ border: 0, padding: 0, margin: 0 }} className="stack">
      <Field label="N.º de agente de propiedad industrial" value={e.agente || ''} onChange={(v) => setEstudios(estudios.map((x) => (x.id === e.id ? { ...x, agente: v } : x)))} />
      <Field label="Domicilio constituido en Uruguay" value={d.domUy || ''} onChange={set('domUy')} />
      <Field label="Domicilio del estudio" value={d.dir || ''} onChange={set('dir')} />
      <Field label="Teléfono" value={d.tel || ''} onChange={set('tel')} />
      <Field label="Correo para notificaciones" value={d.email || ''} onChange={set('email')} />
      <b>Poder general</b>
      <FileField label="Poder o carta poder vigente (PDF)" acepta="pdf" value={d.cartaPoder} onPick={set('cartaPoder')} />
      <PoderCampos value={d.poder || {}} onChange={set('poder')} />
    </fieldset>
    {m && <div className="warn small">{m}</div>}{msg && <div className="ok small">{msg}</div>}</section>)
}

function Miembros() {
  const { estudios, setEstudios, ctxEstudio: e, perm } = useStore()
  const [inv, setInv] = useState(''); const [nom, setNom] = useState(''); const [pl, setPl] = useState('Asistente'); const [msg, setMsg] = useState('')
  const puedeAdm = perm('admin')
  const upd = (fn) => setEstudios(estudios.map((x) => (x.id === e.id ? { ...x, miembros: fn(x.miembros) } : x)))
  const admins = e.miembros.filter((m) => m.estado === 'Activo' && m.perms.admin).length
  const tg = (m, k) => { if (k === 'admin' && m.perms.admin && admins <= 1) { setMsg('Tiene que quedar al menos un responsable con "Administrar usuarios".'); return }
    setMsg(''); upd((l) => l.map((x) => (x.doc === m.doc ? { ...x, perms: { ...x.perms, [k]: x.perms[k] ? 0 : 1 } } : x))) }
  const quitar = (m) => { if (m.perms.admin && m.estado === 'Activo' && admins <= 1) { setMsg('No podés quitar al único responsable.'); return } setMsg(`${m.nombre} ya no tiene acceso al estudio. Los expedientes siguen siendo del estudio.`); upd((l) => l.filter((x) => x.doc !== m.doc)) }
  const invitar = (ev) => { ev.preventDefault(); const v = inv.trim(); if (!v) return
    if (e.miembros.some((m) => m.doc === v)) { setMsg('Esa persona ya está en el estudio.'); return }
    setMsg(''); upd((l) => [...l, { doc: v, nombre: nom || v, perms: PLANTILLAS[pl], estado: 'Invitado' }]); setInv(''); setNom('') }
  return (<div className="stack"><h2>{e.nombre} · usuarios</h2>
    <div className="muted">Cada persona ingresa con su propio ID Uruguay y elige si actúa a título personal o por este estudio.{!puedeAdm && ' Solo quien tiene "Administrar usuarios" puede modificar esta lista.'}</div>
    {msg && <div className="warn card small">{msg}</div>}
    <div className="muted small">Si alguien deja el estudio, pierde el acceso pero los expedientes quedan con el estudio.</div>
    {e.miembros.map((m) => (<section key={m.doc} className="card stack"><div className="row between wrap"><div><b>{m.nombre}{m.doc === YO.doc && ' (vos)'}</b><div className="muted">{m.doc}</div></div>
      <span className={'chip ' + (m.estado === 'Activo' ? 'selsoft' : '')} style={{ width: 'auto' }}>{m.estado === 'Activo' ? 'Activo' : 'Invitación pendiente'}</span></div>
      <div className="row wrap">{PERMS.map(([k, t]) => <button key={k} disabled={!puedeAdm} className={'chip ' + (m.perms[k] ? 'sel' : '')} onClick={() => tg(m, k)}>{m.perms[k] ? '✓' : '+'} {t}</button>)}</div>
      {puedeAdm && <div className="row wrap">
        {m.estado === 'Invitado' && <button className="btn2 sm" onClick={() => upd((l) => l.map((x) => (x.doc === m.doc ? { ...x, estado: 'Activo' } : x)))}>Simular: la persona acepta</button>}
        <button className="btnlink" onClick={() => quitar(m)}>Quitar del estudio</button></div>}</section>))}
    {puedeAdm && <form className="card stack" onSubmit={invitar}><b>Invitar a una persona</b>
      <input aria-label="Correo o cédula" placeholder="Correo o cédula (la que usa en ID Uruguay)" value={inv} onChange={(x) => setInv(x.target.value)} />
      <input aria-label="Nombre" placeholder="Nombre (opcional)" value={nom} onChange={(x) => setNom(x.target.value)} />
      <label className="lbl">Permisos iniciales<select value={pl} onChange={(x) => setPl(x.target.value)} style={{ height: 48 }}>{Object.keys(PLANTILLAS).map((k) => <option key={k}>{k}</option>)}</select></label>
      <button className="btn">Enviar invitación</button>
      <div className="muted small">La persona entra con su ID Uruguay y acepta. Hasta entonces no tiene acceso. Los permisos se pueden ajustar después.</div></form>}</div>)
}

export default function Estudio() {
  const { ctx, setCtx, estudios, misEstudios } = useStore()
  const pend = estudios.filter((e) => e.solicitante === YO.doc && ['Pendiente', 'Rechazado', 'Suspendido'].includes(e.estado))
  return (<div className="narrow stack"><h1>Estudios</h1>
    {ctx !== 'personal' ? <><DatosEstudio /><Miembros /></> : <>
      <div className="muted">Podés trabajar a título personal o por un estudio. Elegilo arriba en "Actuando como".</div>
      <h2>Mis estudios</h2>
      {!misEstudios.length && <div className="card muted">Todavía no pertenecés a ningún estudio.</div>}
      {misEstudios.map((e) => { const m = e.miembros.find((x) => x.doc === YO.doc); return <div key={e.id} className="card row between wrap"><div><b>{e.nombre}</b><div className="muted">{PERMS.filter(([k]) => m.perms[k]).map(([, t]) => t).join(' · ')}</div></div><button className="btn2 sm" onClick={() => setCtx(e.id)}>Actuar como este estudio</button></div> })}
      {pend.map((e) => <div key={e.id} className={'card ' + (e.estado === 'Pendiente' ? 'warn' : '')}><b>{e.nombre}</b><div className="muted">Solicitud: {e.estado}{e.estado === 'Pendiente' ? '. DNPI la está revisando.' : '.'}</div></div>)}
      <Solicitar /></>}
    {ctx !== 'personal' && <div className="muted small">Para pedir el alta de otro estudio, pasá a "Personal" arriba.</div>}</div>)
}
