import React, { useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { useStore, useLocal } from '../lib/store.jsx'
import Conocimiento from './Conocimiento.jsx'
import { TASAS, UI_VALOR, UI_FECHA, fmt, fmtUI, SERVICIOS } from '../data/tasas.js'
import { TARIFARIO } from '../data/tarifario.js'

const ROLES = ['Administrador', 'Examinador', 'Editor del asistente']
const EX = ['Administrador', 'Examinador'], ED = ['Administrador', 'Editor del asistente'], AD = ['Administrador']
const SECC = [['', 'Panel', null], ['presentaciones', 'Presentaciones', EX], ['notificaciones', 'Notificaciones', EX], ['tasas', 'Tasas y U.I.', AD], ['niza', 'Niza', ED], ['conocimiento', 'Asistente', ED], ['enlaces', 'Enlaces', ED], ['usuarios', 'Estudios y usuarios', AD], ['sistemas', 'Estado de sistemas', EX], ['auditoria', 'Auditoría', AD]]
const ESTADOS = ['Presentado', 'En examen de forma', 'Vista de forma', 'Aprobado en forma', 'Rechazado']
const addBiz = (n) => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++ } return d.toLocaleDateString('es-UY', { day: 'numeric', month: 'numeric' }) }
const dueno = (ctx, estudios) => (ctx === 'personal' ? 'Cuenta personal' : estudios.find((x) => x.id === ctx)?.nombre || ctx)

function Ingreso({ onLogin }) {
  return (<div className="narrow stack" style={{ paddingTop: 24 }}><h1>Administración DNPI</h1><p>Acceso para funcionarios.</p>
    <section className="card stack"><b>Ingresar con ID Uruguay</b><div className="muted small">En el sistema real el rol viene asignado a cada funcionario. En la maqueta elegí con cuál probar:</div>
      {ROLES.map((r) => <button key={r} className="btn" onClick={() => onLogin(r)}>Ingresar como {r}</button>)}</section>
    <Link to="/" className="lnk">← Volver al RAD</Link></div>)
}

function SistemasResumen() {
  const { sistemas } = useStore(); const mal = sistemas.filter((s) => s.estado !== 'Operativo')
  return (<Link to="/admin/sistemas" className="card" style={{ textDecoration: 'none', color: 'inherit', borderLeft: '5px solid ' + (mal.length ? '#b3261e' : '#1b7a3a') }}><b>Sistemas integrados</b><div className="muted">{mal.length ? `${mal.length} con problemas: ${mal.map((s) => s.n).join(', ')}` : 'Todos operativos'}</div></Link>)
}
function GeneroResumen() {
  const { allExps } = useStore(); const P = allExps.flatMap((e) => e.personas || []); const roles = [...new Set(P.map((p) => p.rol))]
  const N = { F: 'Femenino', M: 'Masculino', X: 'No binario u otro', NR: 'Prefiere no decir', NA: 'Persona jurídica' }
  return (<div className="card stack"><b>Género de las personas en las solicitudes</b>
    {!P.length ? <div className="muted small">Todavía no hay solicitudes con este dato. Se registra por cada titular, inventor y autor al presentar.</div> : <>
      {roles.map((r) => { const L = P.filter((p) => p.rol === r); return <div key={r}><div className="small"><b>{r[0].toUpperCase() + r.slice(1)}</b> · {L.length}</div><div className="row wrap">{Object.keys(N).filter((g) => L.some((p) => p.genero === g)).map((g) => <span key={g} className="chip sm2">{N[g]}: {L.filter((p) => p.genero === g).length} ({Math.round((100 * L.filter((p) => p.genero === g).length) / L.length)} %)</span>)}</div></div> })}
      <div className="muted small">Solo cuenta lo presentado desde esta maqueta, en este navegador.</div></>}</div>)
}
function Panel() {
  const { allExps, allAvisos, estudios } = useStore()
  const c = (e) => allExps.filter((x) => x.e === e).length
  return (<div className="stack"><h1>Panel de funcionarios</h1>
    <div className="row wrap">{[['Para examinar', c('Presentado')], ['En examen de forma', c('En examen de forma')], ['Con vista de forma', c('Vista de forma')], ['Avisos sin abrir', allAvisos.filter((a) => a.estado === 'Sin abrir').length], ['Estudios por aprobar', estudios.filter((e) => e.estado === 'Pendiente').length]].map(([a, b]) => <div key={a} className="card grow"><div className="muted">{a}</div><div className="huge">{b}</div></div>)}</div>
    <SistemasResumen /><GeneroResumen />
    <div className="card"><b>U.I. vigente</b><div className="muted">{String(UI_VALOR).replace('.', ',')} al {UI_FECHA}. Todas las tasas se recalculan con este valor.</div></div></div>)
}

function Presentaciones() {
  const { allExps, setAllExps, allAvisos, setAvisos, estudios, log } = useStore()
  const [f, setF] = useState('Todos'); const [sel, setSel] = useState(null); const [poder, setPoder] = useState(false)
  const list = allExps.filter((x) => f === 'Todos' || x.e === f)
  const cambiar = (x, e) => { if (e === x.e) return
    setAllExps(allExps.map((y) => (y.n === x.n ? { ...y, e } : y)))
    setAvisos([{ id: 'a' + Date.now(), ctx: x.ctx, tag: e === 'Vista de forma' ? 'Vista de forma' : 'Cambio de estado', t: `${e} · ${x.n} · ${x.t}`, plazo: e === 'Vista de forma' ? addBiz(3) : '', estado: 'Sin abrir' }, ...allAvisos])
    log(`Expediente ${x.n}: estado a "${e}" (se avisó al titular)`) }
  if (sel) { const x = allExps.find((y) => y.n === sel)
    return (<div className="stack"><button className="lnk btnlink" onClick={() => setSel(null)}>← Volver a la bandeja</button>
      <section className="card stack"><h1>{x.n} · {x.t}</h1><div className="muted">{x.k} · {dueno(x.ctx, estudios)}</div>
        <div className="row between"><span className="muted">Pago</span><b>{x.pago}</b></div>
        <label className="chk"><input type="checkbox" checked={poder} onChange={(e) => setPoder(e.target.checked)} /> Poder controlado a mano</label>
        <label className="lbl">Estado<select value={x.e} onChange={(e) => cambiar(x, e.target.value)} style={{ height: 48 }}>{[...new Set([x.e, ...ESTADOS])].map((s) => <option key={s}>{s}</option>)}</select></label>
        <div className="muted small">Al cambiar el estado el titular recibe un aviso en su panel (y por correo en el sistema real).</div></section></div>) }
  return (<div className="stack"><h1>Presentaciones</h1>
    <div className="row wrap">{['Todos', ...ESTADOS].map((s) => <button key={s} className={'chip ' + (f === s ? 'sel' : '')} onClick={() => setF(s)}>{s}</button>)}</div>
    {list.map((x) => <button key={x.n} className="card left row between" onClick={() => { setSel(x.n); setPoder(false) }}><div><b>{x.n} · {x.t}</b><div className="muted">{x.k} · {dueno(x.ctx, estudios)}</div></div><div className="muted">{x.e}</div></button>)}</div>)
}

function Notificaciones() {
  const { allExps, allAvisos, setAvisos, estudios, log } = useStore()
  const [exp, setExp] = useState(''); const [tipo, setTipo] = useState('Vista de forma'); const [pres, setPres] = useState(false); const [err, setErr] = useState('')
  const emitir = (e) => { e.preventDefault(); const x = allExps.find((y) => y.n === exp.trim()); if (!x) { setErr('No existe ese expediente. Probá con un número de la bandeja de Presentaciones.'); return }
    setErr(''); setAvisos([{ id: 'a' + Date.now(), ctx: x.ctx, tag: tipo, t: `${tipo} · ${x.n} · ${x.t}`, plazo: addBiz(pres ? 6 : 3), estado: 'Sin abrir' }, ...allAvisos]); log(`Notificación "${tipo}" emitida al expediente ${x.n}`); setExp('') }
  return (<div className="stack"><h1>Notificaciones</h1><div className="soft small">Cada notificación queda dirigida al estudio (o al usuario, si es personal). Se da por hecha cuando cualquier persona con permiso Notificarse la abre, o al vencer el plazo; el responsable del estudio recibe además un correo.</div>
    <form className="card stack" onSubmit={emitir}><b>Emitir notificación</b>
      <input aria-label="Número de expediente" placeholder="Número de expediente (ej. 000001)" value={exp} onChange={(e) => setExp(e.target.value)} />
      <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} style={{ height: 48 }}><option>Vista de forma</option><option>Resolución</option><option>Requerimiento</option></select>
      <label className="chk"><input type="checkbox" checked={pres} onChange={(e) => setPres(e.target.checked)} /> Notificación presencial (6 días hábiles; si no, 3)</label>
      {err && <div className="warn card small">{err}</div>}<button className="btn">Emitir</button></form>
    {allAvisos.map((a) => <div key={a.id} className="card row between"><div><b>{a.t}</b><div className="muted">{dueno(a.ctx, estudios)}{a.plazo ? ` · se da por notificada el ${a.plazo}` : ''}</div></div>
      <span className={'chip ' + (a.estado === 'Notificada' ? 'selsoft' : '')} style={{ width: 'auto' }}>{a.estado === 'Notificada' ? `Abierta${a.por ? ' por ' + a.por : ''}` : 'Sin abrir'}</span></div>)}</div>)
}

function Descuentos() {
  const { descuentos, setDescuentos, log } = useStore()
  const upd = (id, patch, msg) => { setDescuentos(descuentos.map((x) => (x.id === id ? { ...x, ...patch } : x))); if (msg) log(`Descuento "${descuentos.find((x) => x.id === id).nombre}": ${msg}`) }
  const nuevo = () => { const id = 'd' + Date.now(); setDescuentos([...descuentos, { id, nombre: 'Nuevo descuento', pct: 10, activo: false, verif: 'declaracion', requisito: 'Describí el requisito', aplica: {} }]); log('Descuento nuevo creado') }
  const quitar = (r) => { setDescuentos(descuentos.filter((x) => x.id !== r.id)); log(`Descuento "${r.nombre}" eliminado`) }
  return (<section className="stack"><h2>Descuentos</h2>
    <div className="muted small">Cada descuento se calcula por separado sobre cada tasa que lo incluye. Si una tasa califica para varios, se aplica el mayor. Los valores iniciales son de ejemplo hasta confirmarlos con la normativa.</div>
    {descuentos.map((r) => <div key={r.id} className="card stack">
      <label className="chk"><input type="checkbox" checked={r.activo} onChange={(e) => upd(r.id, { activo: e.target.checked }, e.target.checked ? 'activado' : 'desactivado')} /> <b>Activo</b></label>
      <label className="lbl">Nombre<input value={r.nombre} onChange={(e) => upd(r.id, { nombre: e.target.value })} onBlur={() => log('Descuento renombrado: ' + r.nombre)} /></label>
      <label className="lbl">Porcentaje<input type="number" min="0" max="100" value={r.pct} onChange={(e) => upd(r.id, { pct: Math.max(0, Math.min(100, +e.target.value || 0)) })} onBlur={() => log(`Descuento "${r.nombre}": ${r.pct}%`)} /></label>
      <label className="lbl">Requisito que ve el cliente<input value={r.requisito || ''} onChange={(e) => upd(r.id, { requisito: e.target.value })} /></label>
      <label className="lbl">Cómo se verifica<select style={{ height: 48 }} value={r.verif || (r.id === 'pyme' ? 'dinapyme' : 'declaracion')} onChange={(e) => upd(r.id, { verif: e.target.value }, 'verificación ' + e.target.value)}><option value="dinapyme">Consulta a DINAPYME por RUT (Certificado Pyme)</option><option value="declaracion">Declaración y comprobante, revisa un funcionario</option></select></label>
      <details><summary><b>Servicios con descuento ({Object.values(r.aplica || {}).filter(Boolean).length} de {SERVICIOS.length})</b></summary>
      {SERVICIOS.map(([k, n]) => <label key={k} className="chk"><input type="checkbox" checked={!!r.aplica?.[k]} onChange={(e) => upd(r.id, { aplica: { ...r.aplica, [k]: e.target.checked } }, n + (e.target.checked ? ' incluido' : ' excluido'))} /> {n}</label>)}</details>
      <button className="btnlink" onClick={() => quitar(r)}>Eliminar descuento</button></div>)}
    <button className="btn" onClick={nuevo}>Agregar descuento</button></section>)
}

function Tasas() {
  const [ui, setUi] = useState(UI_VALOR); const [q, setQ] = useState(''); const [area, setArea] = useState('Todas')
  const L = TARIFARIO.filter((t) => (area === 'Todas' || t.area === area) && (!q || `${t.id} ${t.grupo} ${t.concepto}`.toLowerCase().includes(q.toLowerCase())))
  const grupos = [...new Set(L.map((t) => t.grupo))]
  return (<div className="stack"><h1>Tasas y U.I.</h1><div className="muted">Tarifario oficial al 1/12/2026 ({TARIFARIO.length} conceptos). Las tasas se guardan en U.I. y vienen de SPO; acá se ven en pesos con el valor vigente (solo lectura en esta maqueta).</div>
    <label className="lbl">Probar con otro valor de U.I.<input type="number" step="0.0001" value={ui} onChange={(e) => setUi(parseFloat(e.target.value) || 0)} /></label>
    <div className="row"><input aria-label="Buscar tasa" placeholder="Buscar tasa: renovación, anualidad, certificado…" value={q} onChange={(e) => setQ(e.target.value)} />{['Todas', 'Marcas', 'Patentes', 'Boletín e impresos'].map((a) => <button key={a} className={'chip ' + (area === a ? 'selsoft' : '')} onClick={() => setArea(a)}>{a}</button>)}</div>
    {grupos.map((g) => <div key={g} className="card stack"><b>{g}</b>{L.filter((t) => t.grupo === g).map((t) => <div key={t.id} className="row between small"><div><span className="muted">{t.id}</span> {t.concepto}<div className="muted">{t.ui === null ? 'Exonerado' : fmtUI(t.ui)}</div></div><b>{t.ui === null ? 'Exonerado' : `$ ${fmt(Math.round(t.ui * ui * 100) / 100)}`}</b></div>)}</div>)}
    {!grupos.length && <div className="muted">No hay tasas con ese filtro.</div>}
    <Descuentos />
    <div className="warn card small">Pendiente de corregir en SPO: el concepto 61 figura con 1569,44382 U.I. y la tabla oficial dice 1569,44982.</div></div>)
}

function Niza() {
  const { niza, setNiza, log } = useStore()
  const upd = (n) => { setNiza(n); log(`Niza: ${n.version} · fuente ${n.fuente}`) }
  const V = ['Niza 13.ª edición, versión 2026 (NCL 13-2026)', 'Niza 13.ª edición, versión 2027 (NCL 13-2027)']
  return (<div className="stack"><h1>Clasificación de Niza</h1>
    <div className="soft small">La clasificación tiene 45 clases: 34 de productos y 11 de servicios. OMPI publica una edición cada tres años y una versión nueva cada año. La versión NCL 13-2026 rige desde el 1/1/2026 y NCL 13-2027 está anunciada para el 1/1/2027. Pendiente de confirmar cuál usa IPAS en cada momento.</div>
    <b>Versión en uso</b>
    {V.map((v) => <button key={v} className={'chip ' + (niza.version === v ? 'sel' : '')} onClick={() => upd({ ...niza, version: v })}>{v}</button>)}
    <label className="lbl">Otro texto<input value={niza.version} onChange={(e) => setNiza({ ...niza, version: e.target.value })} onBlur={() => log(`Niza: versión "${niza.version}"`)} /></label>
    <b>Fuente de la lista</b>
    {['IPAS', 'OMPI'].map((f) => <button key={f} className={'chip ' + (niza.fuente === f ? 'sel' : '')} onClick={() => upd({ ...niza, fuente: f })}>{f === 'IPAS' ? 'IPAS (la que usa el sistema de DNPI)' : 'Versión pública de OMPI'}</button>)}
    <div className="soft small">Los clientes ven: <b>{niza.version}</b> · fuente {niza.fuente === 'IPAS' ? 'IPAS' : 'versión pública de OMPI'}.</div></div>)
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
  const [F, setF] = useLocal('funcs', [{ doc: '3.111.222-3', nombre: 'Ana Torres', rol: 'Administrador', estado: 'Activo' }, { doc: '3.222.333-4', nombre: 'Luis Vega', rol: 'Editor del asistente', estado: 'Activo' }, { doc: '3.333.444-5', nombre: 'Marta Gil', rol: 'Examinador', estado: 'Activo' }])
  const [d, setD] = useState(''); const [nom, setNom] = useState(''); const [rol, setRol] = useState('Examinador'); const [msg, setMsg] = useState('')
  const admins = F.filter((x) => x.rol === 'Administrador' && x.estado === 'Activo').length
  const alta = (e) => { e.preventDefault(); const v = d.trim(); if (!v) return; if (F.some((x) => x.doc === v)) { setMsg('Esa persona ya es usuaria del sistema.'); return }
    setMsg(''); setF([...F, { doc: v, nombre: nom || v, rol, estado: 'Invitado' }]); log(`Alta de funcionario ${nom || v} con rol ${rol}`); setD(''); setNom('') }
  const cambiarRol = (x, r) => { if (x.rol === 'Administrador' && x.estado === 'Activo' && admins <= 1) { setMsg('Tiene que quedar al menos un Administrador activo.'); return } setMsg(''); setF(F.map((y) => (y.doc === x.doc ? { ...y, rol: r } : y))); log(`${x.nombre}: rol ${r}`) }
  const baja = (x) => { if (x.rol === 'Administrador' && x.estado === 'Activo' && admins <= 1) { setMsg('No podés quitar al único Administrador activo.'); return } setMsg(''); setF(F.filter((y) => y.doc !== x.doc)); log(`Baja de funcionario ${x.nombre}`) }
  return (<div className="stack"><h1>Estudios y usuarios</h1><h2>Solicitudes y estudios</h2>
    <div className="muted">Un usuario pide ser estudio desde su cuenta. Acá lo aprobás o rechazás; recién entonces el responsable puede sumar colaboradores.</div>
    {[...estudios].sort((a, b) => (a.estado === 'Pendiente' ? -1 : 1) - (b.estado === 'Pendiente' ? -1 : 1)).map((e) => (
      <section key={e.id} className={'card stack ' + (e.estado === 'Pendiente' ? 'warn' : '')}><div className="row between wrap"><div><b>{e.nombre}</b><div className="muted">RUT {e.rut} · agente Nº {e.agente || '—'} · {e.miembros.filter((m) => m.estado === 'Activo').length} usuario(s) activo(s)</div></div><b>{e.estado}</b></div>
        {e.estado === 'Pendiente' && <div className="row"><button className="btn" onClick={() => set(e.id, 'Aprobado')}>Aprobar</button><button className="btn2" onClick={() => set(e.id, 'Rechazado')}>Rechazar</button></div>}
        {e.estado === 'Aprobado' && <button className="btn2" onClick={() => set(e.id, 'Suspendido')}>Suspender</button>}
        {(e.estado === 'Suspendido' || e.estado === 'Rechazado') && <button className="btn2" onClick={() => set(e.id, 'Aprobado')}>Aprobar de nuevo</button>}</section>))}
    <h2>Usuarios del sistema (funcionarios)</h2>{msg && <div className="warn card small">{msg}</div>}
    {F.map((x) => <section key={x.doc} className="card stack"><div className="row between wrap"><div><b>{x.nombre}</b><div className="muted">{x.doc}</div></div><span className={'chip ' + (x.estado === 'Activo' ? 'selsoft' : '')} style={{ width: 'auto' }}>{x.estado === 'Activo' ? 'Activo' : 'Invitación pendiente'}</span></div>
      <label className="lbl">Rol<select value={x.rol} onChange={(e) => cambiarRol(x, e.target.value)} style={{ height: 48 }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
      <div className="row wrap">{x.estado === 'Invitado' && <button className="btn2 sm" onClick={() => setF(F.map((y) => (y.doc === x.doc ? { ...y, estado: 'Activo' } : y)))}>Simular: la persona ingresa con ID Uruguay</button>}<button className="btnlink" onClick={() => baja(x)}>Dar de baja</button></div></section>)}
    <form className="card stack" onSubmit={alta}><b>Agregar usuario del sistema</b>
      <input aria-label="Cédula o correo" placeholder="Cédula o correo (el de su ID Uruguay)" value={d} onChange={(e) => setD(e.target.value)} />
      <input aria-label="Nombre" placeholder="Nombre (opcional)" value={nom} onChange={(e) => setNom(e.target.value)} />
      <label className="lbl">Rol<select value={rol} onChange={(e) => setRol(e.target.value)} style={{ height: 48 }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
      <button className="btn">Dar de alta</button>
      <div className="muted small">Queda pendiente hasta que la persona ingrese con su ID Uruguay. Administrador: todo. Examinador: presentaciones y notificaciones. Editor del asistente: conocimiento, Niza y enlaces.</div></form></div>)
}

const COL = { Operativo: '#1b7a3a', Degradado: '#b26a00', 'Caído': '#b3261e' }
const hace = (t) => { if (!t) return ''; const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? 'hace instantes' : m < 60 ? `hace ${m} min` : `hace ${Math.round(m / 60)} h` }
function AlertaSistemas() {
  const { sistemas } = useStore(); const mal = sistemas.filter((s) => s.estado !== 'Operativo')
  if (!mal.length) return null
  const caidos = mal.some((s) => s.estado === 'Caído')
  return (<div role="alert" style={{ background: caidos ? '#fdecea' : '#fff4e0', borderBottom: '2px solid ' + (caidos ? '#b3261e' : '#b26a00'), padding: '10px 16px' }}>
    <b>{caidos ? '⚠ Hay sistemas caídos' : '⚠ Hay sistemas degradados'}</b>: {mal.map((s) => `${s.n} (${s.estado.toLowerCase()}, ${hace(s.desde)})`).join(' · ')}. <Link to="/admin/sistemas" className="lnk">Ver estado</Link></div>)
}
function Sistemas() {
  const { sistemas, incidentes, cambiarSistema } = useStore(); const [chk, setChk] = useState({}); const [txt, setTxt] = useState({})
  const verificar = async (s) => { setChk((c) => ({ ...c, [s.id]: 'Verificando…' }))
    let r = 'Verificado: ' + s.estado.toLowerCase() + ' (' + new Date().toLocaleTimeString('es-UY') + ').'
    if (s.id === 'ia') { try { const x = await fetch('/api/asistente', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'ok' }], info: { ruta: '/inicio' } }) }); const ok = x.ok && !!(await x.json()).t
      r = ok ? 'El modelo respondió bien.' : 'El asistente no respondió bien (HTTP ' + x.status + ').'; if (!ok && s.estado === 'Operativo') cambiarSistema(s.id, 'Caído', 'Falló la verificación automática'); if (ok && s.estado !== 'Operativo') cambiarSistema(s.id, 'Operativo', '') } catch { r = 'No se pudo contactar al asistente.'; if (s.estado === 'Operativo') cambiarSistema(s.id, 'Caído', 'Falló la verificación automática') } }
    else r += ' En el sistema real se prueba la conexión a ' + s.n + '.'
    setChk((c) => ({ ...c, [s.id]: r })) }
  return (<div className="stack"><h1>Estado de sistemas</h1>
    <div className="muted">Sistemas integrados con RAD. Si uno falla, los funcionarios ven una alerta arriba y, si marcás "Avisar a los usuarios", los clientes ven un aviso. En la maqueta los estados se cambian a mano para probar; en el sistema real se verifican solos cada minuto.</div>
    {sistemas.map((s) => <section key={s.id} className="card stack" style={{ borderLeft: '5px solid ' + COL[s.estado] }}>
      <div className="row between wrap"><div><b>{s.n}</b><div className="muted small">Si falla: {s.crit}</div></div><span style={{ color: COL[s.estado], fontWeight: 700 }}>● {s.estado}{s.desde ? ' · ' + hace(s.desde) : ''}</span></div>
      <div className="row wrap">{['Operativo', 'Degradado', 'Caído'].map((e) => <button key={e} className={'chip sm2 ' + (s.estado === e ? 'sel' : '')} onClick={() => cambiarSistema(s.id, e, txt[s.id])}>{e === 'Operativo' ? 'Marcar operativo' : 'Simular ' + e.toLowerCase()}</button>)}<button className="btn2 sm" onClick={() => verificar(s)}>Verificar ahora</button></div>
      {chk[s.id] && <div className="soft small">{chk[s.id]}</div>}
      <label className="lbl">Mensaje o nota del incidente<input value={txt[s.id] ?? s.nota} onChange={(e) => setTxt({ ...txt, [s.id]: e.target.value })} onBlur={() => txt[s.id] !== undefined && txt[s.id] !== s.nota && cambiarSistema(s.id, s.estado, txt[s.id])} placeholder="Ej.: Antel informa una demora, volvemos a las 15:00" /></label>
      <label className="chk"><input type="checkbox" checked={s.publicar} onChange={(e) => cambiarSistema(s.id, s.estado, undefined, e.target.checked)} /> Avisar a los usuarios cuando este sistema falle</label></section>)}
    <h2>Historial de incidentes</h2>{!incidentes.length && <div className="card muted">Sin incidentes registrados.</div>}
    {incidentes.map((i, k) => <div key={k} className="card small"><div className="muted">{new Date(i.t).toLocaleString('es-UY')}</div><b>{i.n}</b>: {i.de} → {i.a}{i.nota ? ' · ' + i.nota : ''}</div>)}</div>)
}

function Auditoria() {
  const { audit } = useStore()
  return (<div className="stack"><h1>Auditoría</h1><div className="muted">Registro de lo que hacen los funcionarios en esta sesión de la maqueta.</div>
    {!audit.length && <div className="card">Todavía no hay movimientos. Cambiá un estado, emití una notificación o editá enlaces.</div>}
    {audit.map((a, i) => <div key={i} className="card"><div className="muted small">{new Date(a.t).toLocaleString('es-UY')} · {a.u}</div><div>{a.accion}</div></div>)}</div>)
}

const Sin = () => <div className="card warn">Tu rol no tiene acceso a esta sección.</div>

export default function Admin() {
  const [rol, setRol] = useLocal('adminRole', null); const { log } = useStore()
  if (!rol) return (<><header className="top adm"><span className="brand">RAD · Administración DNPI</span></header><main className="page"><Ingreso onLogin={(r) => { setRol(r); log('Ingreso al área de administración como ' + r) }} /></main></>)
  const ok = SECC.filter(([, , r]) => !r || r.includes(rol)); const G = (k, el) => (ok.some(([x]) => x === k) ? el : <Sin />)
  return (<><header className="top adm"><span className="brand">RAD · Administración DNPI</span><span className="lang">{rol} · <button className="btnlink" onClick={() => setRol(null)}>Salir</button></span></header>
    <AlertaSistemas /><nav className="tabs">{ok.map(([to, t]) => <NavLink key={to} end={to === ''} to={'/admin/' + to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <main className="page"><Routes><Route index element={<Panel />} />
      <Route path="presentaciones" element={G('presentaciones', <Presentaciones />)} /><Route path="notificaciones" element={G('notificaciones', <Notificaciones />)} />
      <Route path="tasas" element={G('tasas', <Tasas />)} /><Route path="niza" element={G('niza', <Niza />)} /><Route path="conocimiento" element={G('conocimiento', <Conocimiento />)} />
      <Route path="enlaces" element={G('enlaces', <Enlaces />)} /><Route path="usuarios" element={G('usuarios', <Usuarios />)} /><Route path="sistemas" element={G('sistemas', <Sistemas />)} /><Route path="auditoria" element={G('auditoria', <Auditoria />)} /></Routes></main></>)
}
