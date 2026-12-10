import React, { useState } from 'react'
import { FileField, Field } from '../components/Wizard.jsx'
import PoderCampos, { poderError, venceEl } from '../components/PoderCampos.jsx'
import { useStore, YO, PERMS, PLANTILLAS } from '../lib/store.jsx'
import { reasignarRep } from '../lib/solicitud.js'

function Solicitar() {
  const { estudios, setEstudios, perfil } = useStore()
  const [f, setF] = useState({ nombre: '', rut: '' }); const [ok, setOk] = useState(false)
  const enviar = (e) => { e.preventDefault(); if (!f.nombre || !f.rut) return
    setEstudios([...estudios, { id: 'e' + Date.now(), ...f, estado: 'Pendiente', solicitante: YO.doc, miembros: [{ doc: YO.doc, nombre: perfil.nombre || YO.nombre, perms: PLANTILLAS.Responsable, estado: 'Activo' }] }]); setOk(true); setF({ nombre: '', rut: '', agente: '' }) }
  return (<form className="card stack" onSubmit={enviar}><h2>Solicitar alta como estudio</h2>
    <div className="muted">Quedás como responsable. DNPI revisa la solicitud y, al aprobarla, se habilita la gestión de colaboradores.</div>
    <label className="lbl">Nombre del estudio<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></label>
    <label className="lbl">RUT<input value={f.rut} onChange={(e) => setF({ ...f, rut: e.target.value })} /></label>
    <label className="lbl">Documentación respaldatoria<input type="file" /></label>
    <button className="btn">Enviar solicitud</button>{ok && <div className="ok">Solicitud enviada. Te avisamos cuando DNPI la resuelva.</div>}</form>)
}

function DatosEstudio() {
  const { estudios, setEstudios, ctxEstudio: e, perm, perfil, quien, agenteDe } = useStore(); const puedeAdm = perm('admin')
  const d = e.datos || {}; const poderes = d.poderes || []
  const [n, setN] = useState({ titular: '', doc: '', fecha: '', firmaOk: false, archivo: null, aFavor: 'estudio', cubrePersonal: false }); const [msg, setMsg] = useState('')
  const guardar = (patch) => setEstudios(estudios.map((x) => (x.id === e.id ? { ...x, datos: { ...(x.datos || {}), ...patch } } : x)))
  const agregar = () => { const m = !n.titular.trim() ? 'Falta el nombre del titular que otorga el poder.' : !n.archivo ? 'Falta el PDF del poder.' : poderError(n); if (m) { setMsg(m); return }
    guardar({ poderes: [...poderes, { id: 'p' + Date.now(), ...n }] }); setN({ titular: '', doc: '', fecha: '', firmaOk: false, archivo: null, aFavor: 'estudio', cubrePersonal: false }); setMsg('') }
  return (<section className="card stack"><b>Datos del estudio</b>
    <div className="muted small">Se usan como domicilio, localidad, teléfono y correo del representante en cada presentación por el estudio. {!puedeAdm && 'Solo quien administra usuarios puede modificarlos.'}</div>
    <fieldset disabled={!puedeAdm} style={{ border: 0, padding: 0, margin: 0 }} className="stack">
      <Field label="Domicilio constituido en Uruguay" value={d.domUy || ''} onChange={(v) => guardar({ domUy: v })} />
      <Field label="Domicilio del estudio" value={d.dir || ''} onChange={(v) => guardar({ dir: v })} />
      <Field label="Localidad" value={d.loc || ''} onChange={(v) => guardar({ loc: v })} /><div className="row"><Field label="Departamento" value={d.depto || ''} onChange={(v) => guardar({ depto: v })} /><Field label="Cód. postal" value={d.cp || ''} onChange={(v) => guardar({ cp: v })} /></div>
      <Field label="Teléfono" value={d.tel || ''} onChange={(v) => guardar({ tel: v })} />
      <Field label="Correo para notificaciones" value={d.email || ''} onChange={(v) => guardar({ email: v })} />
      <b>Poderes recibidos</b>
      <div className="muted small">Cada poder lo otorga un titular al estudio o a uno de sus agentes. Cuando presentes algo para ese titular, lo reutilizamos mientras esté vigente (10 años).</div>
      {!poderes.length && <div className="muted small">Todavía no cargaste poderes.</div>}
      {poderes.map((p) => { const v = !poderError({ fecha: p.fecha, firmaOk: p.firmaOk }); return (<div key={p.id} className="card row between wrap"><div><b>{p.titular}</b>{p.doc && <span className="muted"> · {p.doc}</span>}<div className={v ? 'muted small' : 'warn small'}>{v ? `Vigente hasta el ${venceEl(p.fecha)}` : 'Vencido'} · {p.archivo?.name} · {p.aFavor && p.aFavor !== 'estudio' ? `a favor de ${(e.miembros.find((m) => m.doc === p.aFavor) || {}).nombre || 'un agente'}` : 'a favor del estudio'}{p.aFavor && p.aFavor !== 'estudio' && p.cubrePersonal ? ' · alcanza al personal del estudio' : ''}</div></div><button className="btnlink" onClick={() => guardar({ poderes: poderes.filter((x) => x.id !== p.id) })}>Quitar</button></div>) })}
      <div className="card stack"><b>Agregar un poder</b>
        <Field label="Titular que otorga el poder" value={n.titular} onChange={(v) => setN((x) => ({ ...x, titular: v }))} />
        <Field label="Documento o RUT del titular (opcional)" value={n.doc} onChange={(v) => setN((x) => ({ ...x, doc: v }))} />
        <label className="lbl">Poder otorgado a<select value={n.aFavor} onChange={(x) => setN((y) => ({ ...y, aFavor: x.target.value }))} style={{ height: 48 }}><option value="estudio">El estudio</option>{e.miembros.filter((m) => m.estado === 'Activo' && agenteDe(m.doc)).map((m) => <option key={m.doc} value={m.doc}>{m.nombre} · agente Nº {agenteDe(m.doc).num}</option>)}</select></label>
        {n.aFavor !== 'estudio' && <label className="chk"><input type="checkbox" checked={!!n.cubrePersonal} onChange={(x) => setN((y) => ({ ...y, cubrePersonal: x.target.checked }))} /> El poder alcanza al personal del estudio sin número de agente que presenta bajo este agente</label>}
        <FileField label="Poder firmado (PDF)" acepta="pdf" value={n.archivo} onPick={(v) => setN((x) => ({ ...x, archivo: v }))} />
        <PoderCampos value={n} onChange={(v) => setN((x) => ({ ...x, ...v }))} />
        <button className="btn2" onClick={agregar}>Guardar poder</button></div>
    </fieldset>{msg && <div className="warn small">{msg}</div>}</section>)
}

function Miembros() {
  const { estudios, setEstudios, ctxEstudio: e, perm, perfil, quien, agenteDe, setAllExps } = useStore()
  const agentesEst = e.miembros.filter((m) => m.estado === 'Activo' && agenteDe(m.doc))
  const [inv, setInv] = useState(''); const [nom, setNom] = useState(''); const [pl, setPl] = useState('Asistente'); const [msg, setMsg] = useState('')
  const puedeAdm = perm('admin')
  const upd = (fn) => setEstudios(estudios.map((x) => (x.id === e.id ? { ...x, miembros: fn(x.miembros) } : x)))
  const admins = e.miembros.filter((m) => m.estado === 'Activo' && m.perms.admin).length
  const tg = (m, k) => { if (k === 'admin' && m.perms.admin && admins <= 1) { setMsg('Tiene que quedar al menos un responsable con "Administrar usuarios".'); return }
    setMsg(''); upd((l) => l.map((x) => (x.doc === m.doc ? { ...x, perms: { ...x.perms, [k]: x.perms[k] ? 0 : 1 } } : x))) }
  // Al asignar un nuevo responsable, los expedientes en trámite de esa persona pasan a figurar con el nuevo agente.
  const enTramite = (x) => !/concedid|registrad|denegad|abandon|archivad|rechazad|caduc|cancelad/i.test(x.e || '')
  const cambiarResp = (m, doc) => { upd((l) => l.map((y) => (y.doc === m.doc ? { ...y, responsable: doc } : y))); if (!doc) { setMsg(`${m.nombre} no puede presentar por el estudio hasta que se le asigne un agente responsable.`); return }
    const g = agenteDe(doc); if (!g) return; const r = { nombre: g.nombre, doc: g.doc, cod: g.num }; let n = 0
    setAllExps((l) => l.map((x) => { if (x.ctx !== e.id || x.repRef?.presenta !== m.doc || x.repRef.resp === doc || !enTramite(x)) return x; n++; return { ...x, sol: reasignarRep(x.sol, r), repRef: { ...x.repRef, resp: doc }, hist: [...(x.hist || []), { f: new Date().toISOString().slice(0, 10), x: `Representante reasignado a ${g.nombre} (agente Nº ${g.num})` }] } }))
    setTimeout(() => setMsg(n ? `${n === 1 ? 'El expediente en trámite' : 'Los ' + n + ' expedientes en trámite'} de ${m.nombre} ${n === 1 ? 'pasó' : 'pasaron'} a figurar con ${g.nombre} como representante.` : ''), 0) }
  const quitar = (m) => { if (m.perms.admin && m.estado === 'Activo' && admins <= 1) { setMsg('No podés quitar al único responsable.'); return } setMsg(`${m.nombre} ya no tiene acceso al estudio. Los expedientes siguen siendo del estudio.${e.miembros.some((x) => x.responsable === m.doc) ? ' Quienes presentaban bajo su responsabilidad quedan sin responsable: asignales uno nuevo y sus expedientes en trámite pasan a figurar con él.' : ''}`); upd((l) => l.filter((x) => x.doc !== m.doc).map((x) => (x.responsable === m.doc ? { ...x, responsable: '' } : x))) }
  const invitar = (ev) => { ev.preventDefault(); const v = inv.trim(); if (!v) return
    if (e.miembros.some((m) => m.doc === v)) { setMsg('Esa persona ya está en el estudio.'); return }
    setMsg(''); upd((l) => [...l, { doc: v, nombre: nom || v, perms: PLANTILLAS[pl], estado: 'Invitado' }]); setInv(''); setNom('') }
  return (<div className="stack"><h2>{e.nombre} · usuarios</h2>
    <div className="muted">Cada persona ingresa con su propio ID Uruguay y elige si actúa a título personal o por este estudio.{!puedeAdm && ' Solo quien tiene "Administrar usuarios" puede modificar esta lista.'}</div>
    {msg && <div className="warn card small">{msg}</div>}
    <div className="muted small">Si alguien deja el estudio, pierde el acceso pero los expedientes quedan con el estudio.</div>
    {e.miembros.map((m) => (<section key={m.doc} className="card stack"><div className="row between wrap"><div><b>{quien(m.nombre)}{m.doc === YO.doc && ' (vos)'}</b><div className="muted">{m.doc === YO.doc ? (perfil.doc || m.doc) : m.doc} · {agenteDe(m.doc) ? `agente Nº ${agenteDe(m.doc).num}` : 'sin número de agente'}</div></div>
      <span className={'chip ' + (m.estado === 'Activo' ? 'selsoft' : '')} style={{ width: 'auto' }}>{m.estado === 'Activo' ? 'Activo' : 'Invitación pendiente'}</span></div>
      {!agenteDe(m.doc) && <label className="lbl">Agente responsable (figura como representante cuando esta persona presenta por el estudio)<select disabled={!puedeAdm} value={m.responsable || ''} onChange={(x) => cambiarResp(m, x.target.value)} style={{ height: 48 }}><option value="">Sin asignar</option>{agentesEst.map((g) => <option key={g.doc} value={g.doc}>{g.nombre} · agente Nº {agenteDe(g.doc).num}</option>)}</select>{!m.responsable && <span className="warn small">Sin responsable no puede presentar por el estudio.</span>}</label>}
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
