import { claveDe } from '../lib/clave.js'
import React, { useState } from 'react'
import { Link, NavLink, Route, Routes, useSearchParams } from 'react-router-dom'
import Estado from '../components/Estado.jsx'
import { useStore, useLocal, dig } from '../lib/store.jsx'
import Conocimiento from './Conocimiento.jsx'
import { TASAS, UI_VALOR, UI_FECHA, fmt, fmtUI, SERVICIOS } from '../data/tasas.js'
import { TARIFARIO } from '../data/tarifario.js'

const ROLES = ['Administrador', 'Editor del asistente']
// Los examinadores trabajan en IPAS, no en RAD: no tienen rol acá.
const EX = ['Administrador'], ED = ['Administrador', 'Editor del asistente'], AD = ['Administrador']
const SECC = [['', 'Panel', null, 'Operación'], ['presentaciones', 'Presentaciones', EX, 'Operación'], ['sistemas', 'Estado de sistemas', ED, 'Operación'], ['descuentos', 'Revisión de descuentos', EX, 'Operación'], ['estadisticas', 'Estadísticas', ED, 'Operación'], ['simulador', 'Simulador de IPAS', EX, 'Operación'], ['tasas', 'Tasas y U.I.', AD, 'Contenido'], ['niza', 'Niza', ED, 'Contenido'], ['conocimiento', 'Asistente', ED, 'Contenido'], ['enlaces', 'Enlaces', ED, 'Contenido'], ['agentes', 'Agentes', AD, 'Personas'], ['usuarios', 'Estudios y usuarios', AD, 'Personas'], ['auditoria', 'Auditoría', AD, 'Control']]
const ESTADOS = ['Presentado', 'En examen de forma', 'Vista de forma', 'Aprobado en forma', 'Rechazado', 'Concedida', 'Para asignar responsable de examen de fondo', 'En examen de fondo (antecedentes)', 'Esperando plazo de presentación de oposiciones', 'Esperando publicación', 'Esperando respuesta a vista Art. 3', 'Desistida por Art 90 Reg', 'Tenida por desistida por Art 92 inc 2 Reg']
const FUNC0 = [{ doc: '3.111.222-3', nombre: 'Ana Torres', rol: 'Administrador', estado: 'Activo' }, { doc: '3.222.333-4', nombre: 'Luis Vega', rol: 'Editor del asistente', estado: 'Activo' }]
const DOC_OK = (v) => /^\d{1,2}(\.?\d{3}){2}-?\d$/.test(v.trim()) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const addBiz = (n) => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++ } return d.toLocaleDateString('es-UY', { day: 'numeric', month: 'numeric' }) }
const dueno = (ctx, estudios) => (ctx === 'personal' ? 'Cuenta personal' : estudios.find((x) => x.id === ctx)?.nombre || ctx)

function Ingreso({ onLogin }) {
  return (<div className="narrow stack" style={{ paddingTop: 24 }}><h1>Administración DNPI</h1><p>Acceso para funcionarios.</p>
    <section className="card stack"><b>Ingresar con ID Uruguay</b><div className="muted small">En el sistema real el rol viene asignado a cada funcionario por su cédula. En la maqueta elegí con cuál probar:</div>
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
  return (<div className="stack" style={{ marginTop: 10 }}>
    {!P.length ? <div className="muted small">Todavía no hay solicitudes con este dato. Se registra por cada titular, inventor y autor al presentar.</div> : <>
      {roles.map((r) => { const L = P.filter((p) => p.rol === r); return <div key={r}><div className="small"><b>{r[0].toUpperCase() + r.slice(1)}</b> · {L.length}</div><div className="row wrap">{Object.keys(N).filter((g) => L.some((p) => p.genero === g)).map((g) => <span key={g} className="chip sm2">{N[g]}: {L.filter((p) => p.genero === g).length} ({Math.round((100 * L.filter((p) => p.genero === g).length) / L.length)} %)</span>)}</div></div> })}
      <div className="muted small">Solo cuenta lo presentado desde esta maqueta, en este navegador.</div></>}</div>)
}
function Panel() {
  const { allExps, allAvisos, estudios, sistemas } = useStore()
  const sinAbrir = allAvisos.filter((a) => a.estado === 'Sin abrir').length, porAprobar = estudios.filter((e) => e.estado === 'Pendiente').length, mal = sistemas.filter((x) => x.estado !== 'Operativo')
  const estados = [...new Set(allExps.map((x) => x.e))].map((e) => [e, allExps.filter((x) => x.e === e).length])
  const atencionBase = [[allExps.flatMap((x) => x.descRev || []).filter((d) => d.estado === 'En revisión').length, 'Descuentos por revisar', '/admin/descuentos'], [porAprobar, 'Estudios por aprobar', '/admin/usuarios'], [mal.length, 'Sistemas con problemas', '/admin/sistemas'], [sinAbrir, 'Avisos sin abrir por los usuarios', '/admin/presentaciones']]
  const atencion = atencionBase.filter(([n]) => n > 0)
  const kpis = [[allExps.length, 'Presentaciones en total', '/admin/presentaciones'], ...atencionBase]
  return (<div className="stack"><div className="pagehead"><h1>Panel de funcionarios</h1><p className="muted">Resumen de lo que pasa en RAD.</p></div>
    <section className="stack" aria-labelledby="h-at"><h2 id="h-at">Requiere atención</h2>
      <div className="adm-grid">{kpis.map(([n, t, to]) => <Link key={t} to={to} className={'adm-kpi ' + (t.startsWith('Presentaciones') ? '' : n > 0 ? 'warn' : 'cero')}><span className="adm-num">{n}</span><span>{t}</span><span className="adm-go" aria-hidden="true">Ver →</span></Link>)}</div>
      {!atencion.length && <div className="card ok-card">✓ Nada pendiente: sistemas operativos, sin estudios por aprobar.</div>}</section>
    <section className="stack" aria-labelledby="h-pr"><div className="row between wrap"><h2 id="h-pr">Presentaciones por estado</h2><Link to="/admin/presentaciones" className="lnk">Ver todas ({allExps.length})</Link></div>
      {estados.length ? <div className="adm-grid">{estados.map(([e, n]) => <Link key={e} to={'/admin/presentaciones?estado=' + encodeURIComponent(e)} className="adm-kpi"><span className="adm-num">{n}</span><span>{e}</span></Link>)}</div> : <div className="card muted">Todavía no hay presentaciones.</div>}</section>
    <section className="stack"><h2>Sistemas y valores</h2><SistemasResumen />
      <div className="card"><b>U.I. vigente</b><div className="muted">{String(UI_VALOR).replace('.', ',')} al {UI_FECHA}. Todas las tasas se recalculan con este valor.</div></div></section>
    <details className="card adm-det"><summary><b>Género de las personas en las solicitudes</b></summary><GeneroResumen /></details></div>)
}

function Presentaciones() {
  const { allExps, estudios } = useStore()
  const [spp] = useSearchParams(); const [f, setF] = useState(spp.get('estado') || 'Todos'); const [q, setQ] = useState(''); const [sel, setSel] = useState(null)
  const [ord, setOrd] = useState({ k: 'n', d: 1 })
  const estados = [...new Set(allExps.map((x) => x.e))]
  const list = allExps.filter((x) => (f === 'Todos' || x.e === f) && (!q || `${x.n} ${claveDe(x, allExps)} ${x.t} ${x.k} ${dueno(x.ctx, estudios)}`.toLowerCase().includes(q.toLowerCase())))
  const val = (x, k) => (k === 'd' ? dueno(x.ctx, estudios) : String(x[k] || ''))
  const ordenada = [...list].sort((a, b) => val(a, ord.k).localeCompare(val(b, ord.k), 'es', { numeric: true }) * ord.d)
  if (sel) { const x = allExps.find((y) => y.n === sel)
    return (<div className="stack"><button className="lnk btnlink" onClick={() => setSel(null)}>← Volver al listado</button>
      <section className="card stack"><h1>{x.n} · {x.t}</h1><div className="muted">{claveDe(x, allExps)} · {x.k} · {dueno(x.ctx, estudios)}</div>
        <div className="row between"><span className="muted">Estado (lo informa IPAS)</span><Estado e={x.e} /></div>
        <div className="row between"><span className="muted">Pago</span><b>{x.pago}</b></div>
        {x.personas?.length > 0 && <div className="row between"><span className="muted">Personas registradas</span><b>{x.personas.length}</b></div>}
        <div className="soft small">Esta pantalla es solo de consulta. El examen y los cambios de estado se hacen en IPAS, que le avisa a RAD.</div></section></div>) }
  return (<div className="stack"><div className="pagehead"><h1>Presentaciones</h1><p className="muted">Solo consulta: el estado y el examen salen de IPAS.</p></div>
    <input aria-label="Buscar presentación" placeholder="Buscar por número, nombre, tipo o titular" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="row wrap" role="group" aria-label="Filtrar por estado">{['Todos', ...estados].map((s) => <button key={s} aria-pressed={f === s} className={'chip sm2 ' + (f === s ? 'sel' : '')} onClick={() => setF(s)}>{s}{s !== 'Todos' ? ` · ${allExps.filter((x) => x.e === s).length}` : ` · ${allExps.length}`}</button>)}</div><div className="muted small" role="status">{list.length === 1 ? '1 presentación' : list.length + ' presentaciones'}</div>
    <table className="ptabla"><caption className="sr-m">Presentaciones</caption><thead><tr>{[['n', 'N.º'], ['t', 'Nombre'], ['k', 'Tipo'], ['d', 'Titular o estudio'], ['e', 'Estado']].map(([k, l]) => <th key={k} scope="col" aria-sort={ord.k === k ? (ord.d > 0 ? 'ascending' : 'descending') : 'none'}><button onClick={() => setOrd({ k, d: ord.k === k ? -ord.d : 1 })}>{l}<span aria-hidden="true">{ord.k === k ? (ord.d > 0 ? ' ▲' : ' ▼') : ''}</span></button></th>)}</tr></thead>
      <tbody>{ordenada.map((x) => <tr key={x.n} onClick={() => setSel(x.n)}><td className="nw"><button className="btnlink" onClick={(ev) => { ev.stopPropagation(); setSel(x.n) }}>{x.n}</button></td><td translate="no">{x.t}</td><td>{x.k}</td><td>{dueno(x.ctx, estudios)}</td><td><Estado e={x.e} /></td></tr>)}</tbody></table>
    <div className="pcards">{list.map((x) => <button key={x.n} className="card left row between" onClick={() => setSel(x.n)}><div><b>{x.n} · {x.t}</b><div className="muted">{claveDe(x, allExps)} · {x.k} · {dueno(x.ctx, estudios)}</div></div><Estado e={x.e} /></button>)}</div>
    {!list.length && <div className="card muted">No hay presentaciones con ese filtro.</div>}</div>)
}

// Solo para probar la maqueta: en el sistema real IPAS le avisa a RAD cada cambio de estado y cada notificación.
function Simulador() {
  const { allExps, setAllExps, allAvisos, setAvisos, estudios, log , quien } = useStore()
  const [exp, setExp] = useState(''); const [estado, setEstado] = useState(ESTADOS[1]); const [tipo, setTipo] = useState('Vista de forma'); const [pres, setPres] = useState(false); const [msg, setMsg] = useState('')
  const x = allExps.find((y) => y.n === exp)
  const cambiar = () => { if (!x) { setMsg('Elegí un expediente.'); return } if (estado === x.e) { setMsg('El expediente ya está en ese estado.'); return }
    setAllExps(allExps.map((y) => (y.n === x.n ? { ...y, e: estado, hist: [...(y.hist || []), { f: new Date().toISOString().slice(0, 10), x: 'Estado: ' + estado }] } : y)))
    setAvisos([{ id: 'a' + Date.now(), ctx: x.ctx, u: x.u, tag: 'Cambio de estado', t: `${estado} · ${x.n} · ${x.t}`, plazo: '', estado: 'Sin abrir' }, ...allAvisos])
    log(`Simulador de IPAS · expediente ${x.n}: estado a "${estado}"`); setMsg(`Listo: ${x.n} pasó a "${estado}" y el titular recibió el aviso.`) }
  const emitir = () => { if (!x) { setMsg('Elegí un expediente.'); return }
    setAllExps(allExps.map((y) => (y.n === x.n ? { ...y, hist: [...(y.hist || []), { f: new Date().toISOString().slice(0, 10), x: 'Notificación: ' + tipo }] } : y))); setAvisos([{ id: 'a' + Date.now(), ctx: x.ctx, u: x.u, tag: tipo, t: `${tipo} · ${x.n} · ${x.t}`, plazo: addBiz(pres ? 6 : 3), estado: 'Sin abrir' }, ...allAvisos]); log(`Simulador de IPAS · notificación "${tipo}" al expediente ${x.n}`); setMsg(`Listo: se emitió "${tipo}" para ${x.n}.`) }
  return (<div className="stack"><h1>Simulador de IPAS</h1>
    <div className="warn card small"><b>Solo para probar la maqueta.</b> En el sistema real IPAS decide los estados y emite las notificaciones (con su texto y adjuntos) y se las envía a RAD. Acá se simulan para ver cómo las recibe el cliente.</div>
    <label className="lbl">Expediente<select value={exp} onChange={(e) => { setExp(e.target.value); setMsg('') }} style={{ height: 48 }}><option value="">Elegí un expediente</option>{allExps.map((y) => <option key={y.n} value={y.n}>{y.n} · {y.t} ({y.e}) · {dueno(y.ctx, estudios)}</option>)}</select></label>
    <section className="card stack"><b>Cambiar el estado</b><select aria-label="Nuevo estado" value={estado} onChange={(e) => setEstado(e.target.value)} style={{ height: 48 }}>{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select><button className="btn" onClick={cambiar}>Aplicar estado</button></section>
    <section className="card stack"><b>Emitir una notificación</b><select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} style={{ height: 48 }}><option>Vista de forma</option><option>Resolución</option><option>Requerimiento</option></select>
      <label className="chk"><input type="checkbox" checked={pres} onChange={(e) => setPres(e.target.checked)} /> Notificación presencial (6 días hábiles; si no, 3)</label><button className="btn" onClick={emitir}>Emitir notificación</button></section>
    {msg && <div className="soft small" role="status">{msg}</div>}
    <h2>Notificaciones emitidas</h2>
    {allAvisos.map((a) => <div key={a.id} className="card row between"><div><b>{a.t}</b><div className="muted">{dueno(a.ctx, estudios)}{a.plazo ? ` · se da por notificada el ${a.plazo}` : ''}</div></div>
      <span className={'chip ' + (a.estado === 'Notificada' ? 'selsoft' : '')} style={{ width: 'auto' }}>{a.estado === 'Notificada' ? `Abierta${a.por ? ' por ' + quien(a.por) : ''}` : 'Sin abrir'}</span></div>)}</div>)
}

function Descuentos() {
  const { descuentos, setDescuentos, log } = useStore()
  const upd = (id, patch, msg) => { setDescuentos(descuentos.map((x) => (x.id === id ? { ...x, ...patch } : x))); if (msg) log(`Descuento "${descuentos.find((x) => x.id === id).nombre}": ${msg}`) }
  const nuevo = () => { const id = 'd' + Date.now(); setDescuentos([...descuentos, { id, nombre: 'Nuevo descuento', pct: 10, activo: false, verif: 'declaracion', requisito: 'Describí el requisito', aplica: {} }]); log('Descuento nuevo creado') }
  const quitar = (r) => { if (!window.confirm(`¿Eliminar el descuento "${r.nombre}"? Los clientes dejarán de verlo.`)) return; setDescuentos(descuentos.filter((x) => x.id !== r.id)); log(`Descuento "${r.nombre}" eliminado`) }
  return (<section className="stack"><h2>Descuentos</h2>
    <div className="muted small">Cada descuento se calcula por separado sobre cada tasa que lo incluye. Si una tasa califica para varios, se aplica el mayor. Los valores iniciales son de ejemplo hasta confirmarlos con la normativa.</div>
    {descuentos.map((r) => <div key={r.id} className="card stack">
      <label className="chk"><input type="checkbox" checked={r.activo} onChange={(e) => upd(r.id, { activo: e.target.checked }, e.target.checked ? 'activado' : 'desactivado')} /> <b>Activo</b></label>
      <label className="lbl">Nombre<input value={r.nombre} onChange={(e) => upd(r.id, { nombre: e.target.value })} onBlur={() => { if (!r.nombre.trim()) upd(r.id, { nombre: 'Descuento sin nombre' }); else log('Descuento renombrado: ' + r.nombre) }} />{!r.nombre.trim() && <span className="small" style={{ color: '#b3261e' }}>El nombre no puede quedar vacío.</span>}</label>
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
    <div className="row wrap"><input aria-label="Buscar tasa" placeholder="Buscar tasa: renovación, anualidad, certificado…" value={q} onChange={(e) => setQ(e.target.value)} />{['Todas', 'Marcas', 'Patentes', 'Boletín e impresos'].map((a) => <button key={a} className={'chip ' + (area === a ? 'selsoft' : '')} onClick={() => setArea(a)}>{a}</button>)}</div>
    {grupos.map((g) => <div key={g} className="card stack"><b>{g}</b>{L.filter((t) => t.grupo === g).map((t) => <div key={t.id} className="row between small"><div><span className="muted">{t.id}</span> {t.concepto}<div className="muted">{t.ui === null ? 'Exonerado' : fmtUI(t.ui)}</div></div><b>{t.ui === null ? 'Exonerado' : `$\u00a0${fmt(Math.round(t.ui * ui * 100) / 100)}`}</b></div>)}</div>)}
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
    <label className="chk"><input type="checkbox" checked={niza.auto !== false} onChange={(e) => upd({ ...niza, auto: e.target.checked })} /> Pasar automáticamente a NCL 13-2027 el 1/1/2027 (desmarcá para mantener la versión elegida)</label>
    <div className="soft small">Los clientes ven: <b>{niza.auto !== false && new Date().toISOString().slice(0, 10) >= '2027-01-01' ? 'Niza 13.ª edición, versión 2027 (NCL 13-2027)' : niza.version}</b> · fuente {niza.fuente === 'IPAS' ? 'IPAS' : 'versión pública de OMPI'}.</div></div>)
}

function Enlaces() {
  const { enlaces, setEnlaces, log } = useStore(); const [t, setT] = useState(''); const [d, setD] = useState(''); const [u, setU] = useState('')
  const [m, setM] = useState('')
  const add = (e) => { e.preventDefault(); const uu = u.trim(); if (!t.trim()) { setM('Falta el título.'); return } if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(uu)) { setM('La dirección tiene que empezar con http:// o https:// y ser válida.'); return } if (enlaces.some((x) => x.u.replace(/\/$/, '') === uu.replace(/\/$/, ''))) { setM('Ese enlace ya está cargado.'); return } setM(''); setEnlaces([...enlaces, { t: t.trim(), d, u: uu }]); log(`Enlace agregado: ${t}`); setT(''); setD(''); setU('') }
  const del = (x) => { setEnlaces(enlaces.filter((y) => y.u !== x.u)); log(`Enlace quitado: ${x.t}`) }
  return (<div className="stack"><h1>Enlaces de interés</h1><div className="muted">Lo que cargues acá se ve en el pie y en la página de enlaces de todos los usuarios.</div>
    {enlaces.map((x) => <div key={x.u} className="card row between"><div><b>{x.t}</b><div className="muted small">{x.u}</div></div><button className="btnlink" onClick={() => del(x)}>Quitar</button></div>)}
    <form className="card stack" onSubmit={add}><b>Agregar enlace</b><input aria-label="Título" placeholder="Título" value={t} onChange={(e) => setT(e.target.value)} /><input aria-label="Descripción" placeholder="Descripción" value={d} onChange={(e) => setD(e.target.value)} /><input aria-label="Dirección" placeholder="https://…" value={u} onChange={(e) => setU(e.target.value)} />{m && <div className="warn card small" role="alert">{m}</div>}<button className="btn">Agregar</button></form></div>)
}

function Agentes() {
  const { agentes, setAgentes, log } = useStore()
  const [n, setN] = useState({ doc: '', nombre: '', num: '', email: '', tel: '', dir: '' }); const [msg, setMsg] = useState('')
  const up = (k) => (e) => setN({ ...n, [k]: e.target.value })
  const alta = (e) => { e.preventDefault(); const d = dig(n.doc)
    if (!d || !n.nombre.trim() || !n.num.trim()) { setMsg('Completá documento, nombre y número de agente.'); return }
    if (agentes.some((a) => dig(a.doc) === d)) { setMsg('Esa persona ya tiene un número de agente.'); return }
    if (agentes.some((a) => String(a.num).trim() === n.num.trim())) { setMsg('Ese número de agente ya está asignado a otra persona.'); return }
    setMsg(''); setAgentes([...agentes, { ...n, doc: n.doc.trim(), nombre: n.nombre.trim(), num: n.num.trim(), estado: 'Activo' }]); log(`Alta de agente ${n.nombre} Nº ${n.num}`); setN({ doc: '', nombre: '', num: '', email: '', tel: '', dir: '' }) }
  const estado = (a, est) => { if (est === 'Suspendido' && !window.confirm(`¿Suspender a ${a.nombre}? Dejará de figurar como agente en nuevas presentaciones.`)) return; setAgentes(agentes.map((x) => (x.doc === a.doc ? { ...x, estado: est } : x))); log(`Agente ${a.nombre} Nº ${a.num}: ${est}`) }
  const baja = (a) => { if (!window.confirm(`¿Quitar a ${a.nombre} (agente Nº ${a.num})? Los expedientes ya presentados no cambian.`)) return; setAgentes(agentes.filter((x) => x.doc !== a.doc)); log(`Baja de agente ${a.nombre} Nº ${a.num}`) }
  return (<div className="stack"><h1>Agentes de la propiedad industrial</h1>
    <div className="muted">El número de agente lo otorga la DNPI por trámite administrativo. Acá se asigna a la persona (por su documento): un estudio puede tener varios agentes, cada uno con su número. Quien no está en esta lista actúa con carta poder y sin número.</div>{msg && <div className="warn card small">{msg}</div>}
    {agentes.map((a) => <section key={a.doc} className="card stack"><div className="row between wrap"><div><b>{a.nombre}</b><div className="muted">Documento {a.doc} · agente Nº {a.num}</div></div><span className={'chip ' + (a.estado === 'Activo' ? 'selsoft' : '')} style={{ width: 'auto' }}>{a.estado}</span></div>
      <div className="row wrap">{a.estado === 'Activo' ? <button className="btn2 sm" onClick={() => estado(a, 'Suspendido')}>Suspender</button> : <button className="btn2 sm" onClick={() => estado(a, 'Activo')}>Reactivar</button>}<button className="btnlink" onClick={() => baja(a)}>Quitar</button></div></section>)}
    <form className="card stack" onSubmit={alta}><b>Asignar número de agente</b>
      <input aria-label="Documento" placeholder="Documento de la persona" value={n.doc} onChange={up('doc')} /><input aria-label="Nombre" placeholder="Nombre completo" value={n.nombre} onChange={up('nombre')} /><input aria-label="Número de agente" placeholder="N.º de agente" value={n.num} onChange={up('num')} />
      <input aria-label="Correo" placeholder="Correo (opcional)" value={n.email} onChange={up('email')} /><input aria-label="Teléfono" placeholder="Teléfono (opcional)" value={n.tel} onChange={up('tel')} /><input aria-label="Domicilio" placeholder="Domicilio (opcional)" value={n.dir} onChange={up('dir')} />
      <button className="btn">Asignar</button></form></div>)
}
function Usuarios() {
  const { estudios, setEstudios, log } = useStore()
  const set = (id, estado) => { if (estado === 'Suspendido' && !window.confirm('¿Suspender este estudio? Sus usuarios dejarán de poder actuar en su nombre.')) return; const e = estudios.find((x) => x.id === id); setEstudios(estudios.map((x) => (x.id === id ? { ...x, estado } : x))); log(`Estudio "${e.nombre}": ${estado}`) }
  const [F, setF] = useLocal('funcs_v2', FUNC0)
  const [d, setD] = useState(''); const [nom, setNom] = useState(''); const [rol, setRol] = useState('Editor del asistente'); const yo = (() => { try { return JSON.parse(localStorage.getItem('adminUser'))?.doc } catch { return null } })(); const [msg, setMsg] = useState('')
  const admins = F.filter((x) => x.rol === 'Administrador' && x.estado === 'Activo').length
  const alta = (e) => { e.preventDefault(); const v = d.trim(); if (!v) { setMsg('Escribí la cédula o el correo.'); return } if (!DOC_OK(v)) { setMsg('La cédula o el correo no es válido. Ejemplo: 1.234.567-8 o nombre@dominio.uy'); return } if (F.some((x) => x.doc === v)) { setMsg('Esa persona ya es usuaria del sistema.'); return }
    setMsg(''); setF([...F, { doc: v, nombre: nom || v, rol, estado: 'Invitado' }]); log(`Alta de funcionario ${nom || v} con rol ${rol}`); setD(''); setNom('') }
  const cambiarRol = (x, r) => { if (x.rol === 'Administrador' && x.estado === 'Activo' && admins <= 1) { setMsg('Tiene que quedar al menos un Administrador activo.'); return } setMsg(''); setF(F.map((y) => (y.doc === x.doc ? { ...y, rol: r } : y))); log(`${x.nombre}: rol ${r}`) }
  const baja = (x) => { if (x.doc === yo) { setMsg('No podés darte de baja a vos mismo.'); return } if (!window.confirm(`¿Dar de baja a ${x.nombre}?`)) return; if (x.rol === 'Administrador' && x.estado === 'Activo' && admins <= 1) { setMsg('No podés quitar al único Administrador activo.'); return } setMsg(''); setF(F.filter((y) => y.doc !== x.doc)); log(`Baja de funcionario ${x.nombre}`) }
  return (<div className="stack"><h1>Estudios y usuarios</h1><h2>Solicitudes y estudios</h2>
    <div className="muted">Un usuario pide ser estudio desde su cuenta. Acá lo aprobás o rechazás; recién entonces el responsable puede sumar colaboradores.</div>
    {[...estudios].sort((a, b) => (a.estado === 'Pendiente' ? -1 : 1) - (b.estado === 'Pendiente' ? -1 : 1)).map((e) => (
      <section key={e.id} className={'card stack ' + (e.estado === 'Pendiente' ? 'warn' : '')}><div className="row between wrap"><div><b>{e.nombre}</b><div className="muted">RUT {e.rut} · {e.miembros.filter((m) => m.estado === 'Activo').length} usuario(s) activo(s)</div></div><b>{e.estado}</b></div>
        {e.estado === 'Pendiente' && <div className="row"><button className="btn" onClick={() => set(e.id, 'Aprobado')}>Aprobar</button><button className="btn2" onClick={() => set(e.id, 'Rechazado')}>Rechazar</button></div>}
        {e.estado === 'Aprobado' && <button className="btn2" onClick={() => set(e.id, 'Suspendido')}>Suspender</button>}
        {(e.estado === 'Suspendido' || e.estado === 'Rechazado') && <button className="btn2" onClick={() => set(e.id, 'Aprobado')}>Aprobar de nuevo</button>}</section>))}
    <h2>Usuarios del sistema (funcionarios)</h2>{msg && <div className="warn card small">{msg}</div>}
    {F.map((x) => <section key={x.doc} className="card stack"><div className="row between wrap"><div><b>{x.nombre}{x.doc === yo ? ' (vos)' : ''}</b><div className="muted">{x.doc}</div></div><span className={'chip ' + (x.estado === 'Activo' ? 'selsoft' : '')} style={{ width: 'auto' }}>{x.estado === 'Activo' ? 'Activo' : 'Invitación pendiente'}</span></div>
      <label className="lbl">Rol<select value={x.rol} onChange={(e) => cambiarRol(x, e.target.value)} style={{ height: 48 }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
      <div className="row wrap">{x.estado === 'Invitado' && <button className="btn2 sm" onClick={() => setF(F.map((y) => (y.doc === x.doc ? { ...y, estado: 'Activo' } : y)))}>Simular: la persona ingresa con ID Uruguay</button>}<button className="btnlink" onClick={() => baja(x)}>Dar de baja</button></div></section>)}
    <form className="card stack" onSubmit={alta}><b>Agregar usuario del sistema</b>
      <input aria-label="Cédula o correo" placeholder="Cédula o correo (el de su ID Uruguay)" value={d} onChange={(e) => setD(e.target.value)} />
      <input aria-label="Nombre" placeholder="Nombre (opcional)" value={nom} onChange={(e) => setNom(e.target.value)} />
      <label className="lbl">Rol<select value={rol} onChange={(e) => setRol(e.target.value)} style={{ height: 48 }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
      <button className="btn">Dar de alta</button>
      <div className="muted small">Queda pendiente hasta que la persona ingrese con su ID Uruguay. Administrador: todo. Editor del asistente: conocimiento, Niza, enlaces y estado de sistemas. Los examinadores trabajan en IPAS.</div></form></div>)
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
  return (<div className="stack"><div className="pagehead"><h1>Estado de sistemas</h1><p className="muted">Si uno falla, los funcionarios ven una alerta arriba y, con "Avisar a los usuarios", los clientes ven un aviso. En la maqueta el estado se cambia a mano; en el sistema real se verifica solo cada minuto.</p></div>
    {sistemas.map((s) => <section key={s.id} className="card stack adm-sis" style={{ borderLeft: '5px solid ' + COL[s.estado] }}>
      <div className="row between wrap"><div><b>{s.n}</b><div className="muted small">Si falla: {s.crit}</div></div><span className="adm-est" style={{ color: COL[s.estado] }}>● {s.estado}{s.desde ? ' · ' + hace(s.desde) : ''}</span></div>
      <div className="row wrap" role="group" aria-label={'Estado de ' + s.n}>{['Operativo', 'Degradado', 'Caído'].map((e) => <button key={e} aria-pressed={s.estado === e} className={'chip sm2 ' + (s.estado === e ? 'sel' : '')} onClick={() => cambiarSistema(s.id, e, txt[s.id])}>{e === 'Operativo' ? 'Operativo' : 'Simular ' + e.toLowerCase()}</button>)}{s.id === 'ia' && <button className="btn2 sm" onClick={() => verificar(s)}>Verificar ahora</button>}</div>
      {chk[s.id] && <div className="soft small" role="status">{chk[s.id]}</div>}
      <details className="adm-det2"><summary>Mensaje a los usuarios{s.publicar ? ' · se avisa si falla' : ' · sin aviso'}{s.nota ? ' · con nota' : ''}</summary>
        <label className="lbl">Nota del incidente<input value={txt[s.id] ?? s.nota} onChange={(e) => setTxt({ ...txt, [s.id]: e.target.value })} onBlur={() => txt[s.id] !== undefined && txt[s.id] !== s.nota && cambiarSistema(s.id, s.estado, txt[s.id])} placeholder="Ej.: Antel informa una demora, volvemos a las 15:00" /></label>
        <label className="chk"><input type="checkbox" checked={s.publicar} onChange={(e) => cambiarSistema(s.id, s.estado, undefined, e.target.checked)} /> Avisar a los usuarios cuando este sistema falle</label></details></section>)}
    <h2>Historial de incidentes</h2>{!incidentes.length && <div className="card muted">Sin incidentes registrados.</div>}
    {incidentes.map((i, k) => <div key={k} className="card small"><div className="muted">{new Date(i.t).toLocaleString('es-UY')}</div><b>{i.n}</b>: {i.de} → {i.a}{i.nota ? ' · ' + i.nota : ''}</div>)}</div>)
}

function Auditoria() {
  const { audit } = useStore(); const [q, setQ] = useState('')
  const L = audit.filter((a) => !q || `${a.u} ${a.accion}`.toLowerCase().includes(q.toLowerCase()))
  const bajar = () => { const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"'; const csv = 'fecha,usuario,accion\n' + L.map((a) => [a.t, a.u, a.accion].map(esc).join(',')).join('\n'); const u = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const el = document.createElement('a'); el.href = u; el.download = 'auditoria.csv'; el.click(); URL.revokeObjectURL(u) }
  return (<div className="stack"><h1>Auditoría</h1><div className="muted">Registro de lo que hacen los funcionarios en esta sesión de la maqueta (últimos movimientos).</div>
    <div className="row wrap"><input aria-label="Filtrar auditoría" placeholder="Filtrar por persona o acción" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn2" onClick={bajar} disabled={!L.length}>Descargar CSV</button></div>
    {!audit.length && <div className="card">Todavía no hay movimientos. Cambiá un estado, editá enlaces o tasas.</div>}
    {audit.length > 0 && !L.length && <div className="card muted">Ningún movimiento coincide con el filtro.</div>}
    {L.map((a, i) => <div key={i} className="card"><div className="muted small">{new Date(a.t).toLocaleString('es-UY')} · {a.u}</div><div>{a.accion}</div></div>)}</div>)
}

// Estadísticas que pide el Plan Nacional de Propiedad Industrial 2026: tipo, estado, territorio, género, descuentos y tiempos.
// Solo cuentan las presentaciones de esta maqueta, en este navegador. En el sistema real salen de IPAS y de la base de RAD.
const deptoDe = (x) => { const r = []; (x.sol?.secciones || []).filter((s) => /titular|solicitante/i.test(s.t)).forEach((s) => (s.personas || [s]).forEach((p) => (p.filas || []).forEach(([k, v]) => { if (k === 'Departamento o estado' && v) r.push(v) }))); return r[0] || 'Sin dato' }
const contar = (L, f) => { const m = {}; L.forEach((x) => { const k = f(x); m[k] = (m[k] || 0) + 1 }); return Object.entries(m).sort((a, b) => b[1] - a[1]) }
const mesDe = (x) => (x.f || '').slice(0, 7) || 'Sin fecha'
function Barras({ datos, total }) { return (<div className="stack" style={{ gap: 6 }}>{datos.map(([k, n]) => <div key={k}><div className="row between small"><span>{k}</span><b>{n} · {Math.round((100 * n) / (total || 1))} %</b></div><div className="bar" role="img" aria-label={`${k}: ${n}`}><i style={{ width: Math.round((100 * n) / (total || 1)) + '%' }} /></div></div>)}</div>) }
function Estadisticas() {
  const { allExps, estudios } = useStore(); const L = allExps; const D = L.flatMap((x) => (x.descRev || []).map((d) => ({ ...d, n: x.n })))
  const tiempos = L.map((x) => { const h = (x.hist || []).filter((y) => y.f && /^Estado:/.test(y.x)); return x.f && h.length ? Math.round((new Date(h[0].f) - new Date(x.f)) / 864e5) : null }).filter((v) => v !== null && v >= 0)
  const media = tiempos.length ? (tiempos.reduce((a, b) => a + b, 0) / tiempos.length).toFixed(1).replace('.', ',') : '—'
  const T = [['Por tipo', contar(L, (x) => x.k || 'Otro')], ['Por estado', contar(L, (x) => x.e)], ['Por departamento del titular', contar(L, deptoDe)], ['Por mes de presentación', contar(L, mesDe).sort((a, b) => a[0].localeCompare(b[0]))], ['Por origen', contar(L, (x) => (x.ctx === 'personal' ? 'Cuenta personal' : 'Estudio'))]]
  const csv = () => { const fila = (a) => a.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','); const t = [fila(['Expediente', 'Título', 'Tipo', 'Estado', 'Presentado', 'Origen', 'Departamento', 'Pago', 'Descuentos']), ...L.map((x) => fila([x.n, x.t, x.k, x.e, x.f || '', dueno(x.ctx, estudios), deptoDe(x), x.pago || '', (x.descRev || []).map((d) => d.nombre + ' (' + d.estado + ')').join('; ')]))].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv;charset=utf-8' })); a.download = 'estadisticas-rad.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  return (<div className="stack"><div className="pagehead"><h1>Estadísticas</h1><p className="muted">Lo que pide el Plan Nacional de Propiedad Industrial 2026: tipo de trámite, territorio, género, uso de descuentos y tiempos.</p></div>
    <div className="adm-grid"><div className="adm-kpi"><span className="adm-num">{L.length}</span><span>Presentaciones</span></div><div className="adm-kpi"><span className="adm-num">{D.length}</span><span>Con descuento</span></div><div className="adm-kpi"><span className="adm-num">{media}</span><span>Días hasta el primer estado</span></div><div className="adm-kpi"><span className="adm-num">{estudios.length}</span><span>Estudios</span></div></div>
    {!L.length ? <div className="card muted">Todavía no hay presentaciones.</div> : <>{T.map(([t, d]) => <section key={t} className="card stack"><h2>{t}</h2><Barras datos={d} total={L.length} /></section>)}
      <section className="card stack"><h2>Descuentos usados</h2>{D.length ? <><Barras datos={contar(D, (d) => d.nombre)} total={D.length} /><div className="muted small">Estado de la revisión: {contar(D, (d) => d.estado).map(([k, n]) => `${k} ${n}`).join(' · ')}</div></> : <div className="muted small">Todavía no se usó ningún descuento.</div>}</section>
      <section className="card stack"><h2>Género de las personas</h2><GeneroResumen /></section></>}
    <div className="muted small">Falta capturar el tamaño de empresa (hoy solo se infiere por el descuento Pyme). Tiempos de tramitación reales: los informa IPAS.</div>
    <div><button className="btn2" onClick={csv} disabled={!L.length}>Descargar CSV</button></div></div>)
}

function RevisionDescuentos() {
  const { allExps, setAllExps, allAvisos, setAvisos, estudios, log } = useStore(); const [f, setF] = useState('En revisión'); const [msg, setMsg] = useState('')
  const filas = allExps.flatMap((x) => (x.descRev || []).map((d) => ({ x, d })))
  const V = filas.filter(({ d }) => f === 'Todos' || d.estado === f)
  const hoy = new Date().toISOString().slice(0, 10)
  const resolver = ({ x, d }, estado) => {
    const hx = estado === 'Aprobado' ? `Descuento "${d.nombre}" aprobado` : `Descuento "${d.nombre}" no corresponde: diferencia a abonar`
    setAllExps(allExps.map((y) => (y.n === x.n ? { ...y, descRev: y.descRev.map((z) => (z.id === d.id ? { ...z, estado } : z)), hist: [...(y.hist || []), { f: hoy, x: hx }] } : y)))
    if (estado !== 'Aprobado') setAvisos([{ id: 'a' + Date.now(), ctx: x.ctx, u: x.u, tag: 'Diferencia de tasa', t: `Diferencia de tasa por descuento · ${x.n} · ${x.t}`, plazo: addBiz(10), estado: 'Sin abrir' }, ...allAvisos])
    log(`Revisión de descuentos · expediente ${x.n}: "${d.nombre}" ${estado.toLowerCase()}`); setMsg(estado === 'Aprobado' ? `Aprobado el descuento del expediente ${x.n}.` : `Se notificó al titular de ${x.n}: diferencia a abonar (10 días hábiles).`) }
  return (<div className="stack"><div className="pagehead"><h1>Revisión de descuentos</h1><p className="muted">Los usuarios adjuntan el comprobante y el descuento se aplica de inmediato. Acá un funcionario lo revisa: lo aprueba o pide abonar la diferencia.</p></div>
    <div className="row wrap">{['En revisión', 'Aprobado', 'Diferencia a abonar', 'Todos'].map((n) => <button key={n} className={'chip ' + (f === n ? 'sel' : '')} onClick={() => { setF(n); setMsg('') }}>{n} ({n === 'Todos' ? filas.length : filas.filter(({ d }) => d.estado === n).length})</button>)}</div>
    {msg && <div className="soft" role="status">{msg}</div>}
    {V.map(({ x, d }) => <section key={x.n + d.id} className="card stack"><div className="row between wrap"><div><b>{d.nombre}{d.pct ? ` · ${d.pct}%` : ''}</b><div className="muted small">Expediente <Link to={'/expediente/' + x.n} className="lnk">{x.n} · {x.t}</Link> · {dueno(x.ctx, estudios)}{x.f ? ' · presentado ' + x.f : ''}</div></div><span className={'bdg ' + (d.estado === 'Aprobado' ? 'ok' : d.estado === 'En revisión' ? 'warn' : 'danger')}>{d.estado}</span></div>
      <div className="row between wrap small"><span className="muted">Documento del titular</span><b>{d.doc || '—'}</b></div><div className="row between wrap small"><span className="muted">Comprobante</span><b>{d.adjunto || 'verificación DINAPYME'}</b></div>
      {d.estado === 'En revisión' && <div className="row wrap"><button className="btn" style={{ width: 'auto' }} onClick={() => resolver({ x, d }, 'Aprobado')}>Aprobar</button><button className="btn2" onClick={() => resolver({ x, d }, 'Diferencia a abonar')}>No corresponde: pedir diferencia</button></div>}</section>)}
    {!V.length && <div className="card muted">No hay descuentos {f === 'Todos' ? 'presentados' : 'en estado «' + f + '»'}.</div>}</div>)
}

const Sin = () => <div className="card warn">Tu rol no tiene acceso a esta sección.</div>

export default function Admin() {
  const [menu, setMenu] = useState(false); const [rol0, setRol] = useLocal('adminRole', null); const { log, estudios, sistemas, allExps } = useStore(); const rol = ROLES.includes(rol0) ? rol0 : null; const nav = { usuarios: estudios.filter((e) => e.estado === 'Pendiente').length, sistemas: sistemas.filter((x) => x.estado !== 'Operativo').length, descuentos: allExps.flatMap((x) => x.descRev || []).filter((d) => d.estado === 'En revisión').length }
  const entrar = (r) => { const u = FUNC0.find((x) => x.rol === r); try { localStorage.setItem('adminUser', JSON.stringify({ doc: u.doc, nombre: u.nombre })) } catch {} setRol(r); log('Ingreso al área de administración como ' + r) }
  const salir = () => { log('Salida del área de administración'); try { localStorage.removeItem('adminUser') } catch {} setRol(null) }
  if (!rol) return (<><header className="top adm"><span className="brand"><img className="escudo" src="/escudo.png" width="27" height="36" alt="" />RAD · Administración DNPI</span></header><main className="page"><Ingreso onLogin={entrar} /></main></>)
  const ok = SECC.filter(([, , r]) => !r || r.includes(rol)); const G = (k, el) => (ok.some(([x]) => x === k) ? el : <Sin />)
  return (<><header className="top adm"><span className="brand"><img className="escudo" src="/escudo.png" width="27" height="36" alt="" />RAD · Administración DNPI</span><span className="lang">{rol} · <button className="btnlink" onClick={salir}>Salir</button></span></header>
    <AlertaSistemas /><div className="adm-shell"><button className="adm-menu" aria-expanded={menu} aria-controls="adm-nav" onClick={() => setMenu(!menu)}><span>Menú de administración</span><span aria-hidden="true">{menu ? '▲' : '▼'}</span></button><nav id="adm-nav" className={'tabs adm-nav ' + (menu ? 'abierto' : 'cerrado')} onClick={() => setMenu(false)} aria-label="Secciones de administración">{ok.map(([to, t, , g], i) => <React.Fragment key={to}>{(i === 0 || ok[i - 1][3] !== g) && <div className="adm-grp" aria-hidden="true">{g}</div>}<NavLink end={to === ''} to={'/admin/' + to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}{nav[to] > 0 && <span className="adm-n" aria-label={nav[to] + ' pendientes'}>{nav[to]}</span>}</NavLink></React.Fragment>)}</nav>
    <main className="page adm-main"><Routes><Route index element={<Panel />} />
      <Route path="presentaciones" element={G('presentaciones', <Presentaciones />)} /><Route path="estadisticas" element={G('estadisticas', <Estadisticas />)} /><Route path="descuentos" element={G('descuentos', <RevisionDescuentos />)} /><Route path="simulador" element={G('simulador', <Simulador />)} />
      <Route path="tasas" element={G('tasas', <Tasas />)} /><Route path="niza" element={G('niza', <Niza />)} /><Route path="conocimiento" element={G('conocimiento', <Conocimiento />)} />
      <Route path="enlaces" element={G('enlaces', <Enlaces />)} /><Route path="agentes" element={G('agentes', <Agentes />)} /><Route path="usuarios" element={G('usuarios', <Usuarios />)} /><Route path="sistemas" element={G('sistemas', <Sistemas />)} /><Route path="auditoria" element={G('auditoria', <Auditoria />)} /></Routes></main></div></>)
}
