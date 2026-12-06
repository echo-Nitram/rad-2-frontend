import React, { useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { useStore, useLocal } from '../lib/store.jsx'
import Conocimiento from './Conocimiento.jsx'
import { TASAS, UI_VALOR, UI_FECHA, pesos, fmt, fmtUI } from '../data/tasas.js'

const PRES = [
  { n: '000001', t: 'AURORA', k: 'Marca mixta', e: 'Presentado', est: 'Estudio Ejemplo', pago: 'Acreditado' },
  { n: '000002', t: 'NAVEGA', k: 'Marca denominativa', e: 'En examen de forma', est: 'Ejemplo S.A.', pago: 'Acreditado' },
  { n: '000003', t: 'Gestor de turnos', k: 'Software', e: 'Presentado', est: 'Ejemplo S.A.', pago: 'Sin costo' },
  { n: '000004', t: 'Cambio de domicilio', k: 'Escrito', e: 'Presentado', est: 'Estudio Ejemplo', pago: 'Acreditado' },
]
const ESTADOS = ['Presentado', 'En examen de forma', 'Vista de forma', 'Aprobado en forma', 'Rechazado']
const Nav = () => (<nav className="tabs" style={{ margin: '0 -16px 14px' }}>
  {[['', 'Panel'], ['presentaciones', 'Presentaciones'], ['notificaciones', 'Notificaciones'], ['tasas', 'Tasas y U.I.'], ['niza', 'Niza'], ['conocimiento', 'Asistente'], ['enlaces', 'Enlaces'], ['usuarios', 'Estudios y usuarios'], ['auditoria', 'Auditoría']]
    .map(([to, t]) => <NavLink key={to} end={to === ''} to={'/admin/' + to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>)

function Panel() {
  const [p] = useLocal('pres', PRES)
  const c = (e) => p.filter((x) => x.e === e).length
  return (<div className="stack"><h1>Panel de funcionarios</h1><div className="muted">Maqueta: sin control de acceso. En el sistema real se ingresa con ID Uruguay y un rol asignado.</div>
    <div className="row wrap">{[['Para examinar', c('Presentado')], ['En examen de forma', c('En examen de forma')], ['Con vista de forma', c('Vista de forma')]].map(([a, b]) => <div key={a} className="card grow"><div className="muted">{a}</div><div className="huge">{b}</div></div>)}</div>
    <div className="card"><b>U.I. vigente</b><div className="muted">{UI_VALOR} al {UI_FECHA}. Todas las tasas se recalculan con este valor.</div></div></div>)
}

function Presentaciones() {
  const { log } = useStore()
  const [p, setP] = useLocal('pres', PRES); const [f, setF] = useState('Todos'); const [sel, setSel] = useState(null); const [poder, setPoder] = useState(false)
  const list = p.filter((x) => f === 'Todos' || x.e === f)
  if (sel) { const x = p.find((y) => y.n === sel)
    return (<div className="stack"><button className="lnk btnlink" onClick={() => setSel(null)}>← Volver a la bandeja</button>
      <section className="card stack"><h1>{x.n} · {x.t}</h1><div className="muted">{x.k} · {x.est}</div>
        <div className="row between"><span className="muted">Pago</span><b>{x.pago}</b></div>
        <label className="chk"><input type="checkbox" checked={poder} onChange={(e) => setPoder(e.target.checked)} /> Poder controlado a mano</label>
        <label className="lbl">Estado<select value={x.e} onChange={(e) => { setP(p.map((y) => (y.n === x.n ? { ...y, e: e.target.value } : y))); log(`Expediente ${x.n}: estado a "${e.target.value}"`) }} style={{ height: 48 }}>{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <div className="muted small">Al cambiar el estado se avisa al titular en su panel y por correo.</div></section></div>) }
  return (<div className="stack"><h1>Presentaciones</h1>
    <div className="row wrap">{['Todos', ...ESTADOS].map((s) => <button key={s} className={'chip ' + (f === s ? 'sel' : '')} onClick={() => setF(s)}>{s}</button>)}</div>
    {list.map((x) => <button key={x.n} className="card left row between" onClick={() => { setSel(x.n); setPoder(false) }}><div><b>{x.n} · {x.t}</b><div className="muted">{x.k} · {x.est}</div></div><div className="muted">{x.e}</div></button>)}</div>)
}

function Notificaciones() {
  const { log } = useStore(); const [l, setL] = useLocal('notif', [{ n: '000002', t: 'Vista de forma', plazo: 3, e: 'Sin abrir' }])
  const [exp, setExp] = useState(''); const [tipo, setTipo] = useState('Vista de forma'); const [pres, setPres] = useState(false)
  const emitir = (e) => { e.preventDefault(); if (!exp) return; setL([{ n: exp, t: tipo, plazo: pres ? 6 : 3, e: 'Sin abrir' }, ...l]); log(`Notificación "${tipo}" emitida al expediente ${exp}`); setExp('') }
  return (<div className="stack"><h1>Notificaciones</h1><div className="soft small">Cada notificación queda dirigida al estudio (o al usuario, si es personal). Se da por hecha cuando cualquier persona con permiso Notificarse la abre, o al vencer el plazo; el responsable del estudio recibe además un correo.</div>
    <form className="card stack" onSubmit={emitir}><b>Emitir notificación</b>
      <input aria-label="Número de expediente" placeholder="Número de expediente" value={exp} onChange={(e) => setExp(e.target.value)} />
      <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} style={{ height: 48 }}><option>Vista de forma</option><option>Resolución</option><option>Requerimiento</option></select>
      <label className="chk"><input type="checkbox" checked={pres} onChange={(e) => setPres(e.target.checked)} /> Notificación presencial (6 días hábiles; si no, 3)</label>
      <button className="btn">Emitir</button></form>
    {l.map((x, i) => <div key={i} className="card row between"><div><b>{x.n} · {x.t}</b><div className="muted">Se da por notificada al abrirla o a los {x.plazo} días hábiles</div></div>
      <button className={'chip ' + (x.e === 'Notificada' ? 'sel' : '')} style={{ width: 'auto' }} onClick={() => setL(l.map((y, j) => (j === i ? { ...y, e: 'Notificada' } : y)))}>{x.e}</button></div>)}</div>)
}

function Tasas() {
  const [ui, setUi] = useState(UI_VALOR)
  const R = [['Marca denominativa, 1 clase', TASAS.marcaDen], ['Clase adicional (denominativa)', TASAS.marcaDenAd], ['Marca mixta, 1 clase', TASAS.marcaMixta], ['Clase adicional (mixta)', TASAS.marcaMixtaAd], ['Patente de invención', TASAS.patenteInv], ['Modelo de utilidad o diseño', TASAS.modelo], ['Transferencia, 1 clase', TASAS.transferencia]]
  return (<div className="stack"><h1>Tasas y U.I.</h1><div className="muted">Las tasas se guardan en U.I. y vienen de SPO. Acá se ve cómo quedan en pesos con el valor vigente (solo lectura en esta maqueta).</div>
    <label className="lbl">Probar con otro valor de U.I.<input type="number" step="0.0001" value={ui} onChange={(e) => setUi(parseFloat(e.target.value) || 0)} /></label>
    {R.map(([n, u]) => <div key={n} className="card row between"><div><b>{n}</b><div className="muted">{fmtUI(u)}</div></div><b>$ {fmt(Math.round(u * ui * 100) / 100)}</b></div>)}
    <div className="warn card small">Pendiente de corregir en SPO: el concepto 61 figura con 1569,44382 U.I. y debería ser 1569,44982.</div></div>)
}

function Niza() {
  const { niza, setNiza, log } = useStore()
  const upd = (n) => { setNiza(n); log(`Niza: ${n.version} · fuente ${n.fuente}`) }
  return (<div className="stack"><h1>Clasificación de Niza</h1><div className="muted">Se muestra a los clientes en el paso de clases, para que sepan con qué versión trabaja DNPI.</div>
    <label className="lbl">Versión en uso<input value={niza.version} onChange={(e) => setNiza({ ...niza, version: e.target.value })} onBlur={() => log(`Niza: versión "${niza.version}"`)} /></label>
    <b>Fuente de la lista</b>
    {['IPAS', 'OMPI'].map((f) => <button key={f} className={'chip ' + (niza.fuente === f ? 'sel' : '')} onClick={() => upd({ ...niza, fuente: f })}>{f === 'IPAS' ? 'IPAS (la que usa el sistema de DNPI)' : 'Versión pública de OMPI'}</button>)}
    <div className="soft small">Hoy se muestra: <b>{niza.version}</b> · fuente {niza.fuente === 'IPAS' ? 'IPAS' : 'versión pública de OMPI'}.</div></div>)
}

function Enlaces() {
  const { enlaces, setEnlaces, log } = useStore(); const [t, setT] = useState(''); const [d, setD] = useState(''); const [u, setU] = useState('')
  const add = (e) => { e.preventDefault(); if (!t || !/^https?:\/\//.test(u)) return; setEnlaces([...enlaces, { t, d, u }]); log(`Enlace agregado: ${t}`); setT(''); setD(''); setU('') }
  const del = (x) => { setEnlaces(enlaces.filter((y) => y.u !== x.u)); log(`Enlace quitado: ${x.t}`) }
  return (<div className="stack"><h1>Enlaces de interés</h1><div className="muted">Lo que cargues acá se ve en el pie y en la página de enlaces de todos los usuarios.</div>
    {enlaces.map((x) => <div key={x.u} className="card row between"><div><b>{x.t}</b><div className="muted small">{x.u}</div></div><button className="btnlink" onClick={() => del(x)}>Quitar</button></div>)}
    <form className="card stack" onSubmit={add}><b>Agregar enlace</b><input aria-label="Título" placeholder="Título" value={t} onChange={(e) => setT(e.target.value)} /><input aria-label="Descripción" placeholder="Descripción" value={d} onChange={(e) => setD(e.target.value)} /><input aria-label="Dirección" placeholder="https://…" value={u} onChange={(e) => setU(e.target.value)} /><button className="btn">Agregar</button></form></div>)
}

function Usuarios() {
  const { estudios, setEstudios, log } = useStore()
  const set = (id, estado) => { const e = estudios.find((x) => x.id === id); setEstudios(estudios.map((x) => (x.id === id ? { ...x, estado } : x))); log(`Estudio "${e.nombre}": ${estado}`) }
  const F = [['Ana Torres', 'Administradora'], ['Luis Vega', 'Editor del asistente'], ['Marta Gil', 'Examinadora']]
  const col = { Pendiente: 'warn', Aprobado: '', Rechazado: '', Suspendido: '' }
  return (<div className="stack"><h1>Estudios y usuarios</h1><h2>Solicitudes y estudios</h2>
    <div className="muted">Un usuario pide ser estudio desde su cuenta. Acá lo aprobás o rechazás; recién entonces el responsable puede sumar colaboradores.</div>
    {[...estudios].sort((a, b) => (a.estado === 'Pendiente' ? -1 : 1) - (b.estado === 'Pendiente' ? -1 : 1)).map((e) => (
      <section key={e.id} className={'card stack ' + col[e.estado]}><div className="row between wrap"><div><b>{e.nombre}</b><div className="muted">RUT {e.rut} · agente Nº {e.agente || '—'} · {e.miembros.filter((m) => m.estado === 'Activo').length} usuario(s) activo(s)</div></div><b>{e.estado}</b></div>
        {e.estado === 'Pendiente' && <div className="row"><button className="btn" onClick={() => set(e.id, 'Aprobado')}>Aprobar</button><button className="btn2" onClick={() => set(e.id, 'Rechazado')}>Rechazar</button></div>}
        {e.estado === 'Aprobado' && <button className="btn2" onClick={() => set(e.id, 'Suspendido')}>Suspender</button>}
        {(e.estado === 'Suspendido' || e.estado === 'Rechazado') && <button className="btn2" onClick={() => set(e.id, 'Aprobado')}>Aprobar de nuevo</button>}</section>))}
    <h2>Funcionarios y roles</h2>{F.map(([n, r]) => <div key={n} className="card row between"><b>{n}</b><span className="muted">{r}</span></div>)}
    <div className="muted small">En el sistema real, dar de alta funcionarios y asignarles rol (administrador, examinador, editor del asistente) se hace acá, también con ID Uruguay.</div></div>)
}

function Auditoria() {
  const { audit } = useStore()
  return (<div className="stack"><h1>Auditoría</h1><div className="muted">Registro de lo que hacen los funcionarios en esta sesión de la maqueta.</div>
    {!audit.length && <div className="card">Todavía no hay movimientos. Cambiá un estado, emití una notificación o editá enlaces.</div>}
    {audit.map((a, i) => <div key={i} className="card"><div className="muted small">{new Date(a.t).toLocaleString('es-UY')} · {a.u}</div><div>{a.accion}</div></div>)}</div>)
}

export default function Admin() {
  return (<div><Nav /><Routes><Route index element={<Panel />} /><Route path="presentaciones" element={<Presentaciones />} /><Route path="notificaciones" element={<Notificaciones />} /><Route path="tasas" element={<Tasas />} /><Route path="niza" element={<Niza />} /><Route path="conocimiento" element={<Conocimiento />} /><Route path="enlaces" element={<Enlaces />} /><Route path="usuarios" element={<Usuarios />} /><Route path="auditoria" element={<Auditoria />} /></Routes></div>)
}
