import React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import Assistant from './Assistant.jsx'
export default function Layout() {
  const { cart, enlaces, ctx, setCtx, misEstudios, sistemas } = useStore()
  const av = sistemas.filter((x) => x.publicar && x.estado !== 'Operativo')
  const { pathname } = useLocation()
  const nav = [['/inicio', 'Inicio'], ['/avisos', 'Avisos'], ['/plazos', 'Plazos'], ['/carrito', `Carrito (${cart.length})`], ['/estudio', 'Estudios']]
  return (<>
    <header className="top"><Link to="/inicio" className="brand">RAD · DNPI <small>(maqueta) · Dirección Nacional de la Propiedad Industrial y Registro de Software</small></Link><span className="lang">ES | EN</span></header>
    <div className={'ctxbar ' + (ctx === 'personal' ? '' : 'est')}><label>Actuando como&nbsp;
      <select aria-label="Actuando como" value={ctx} onChange={(e) => setCtx(e.target.value)}><option value="personal">Personal · Ana Pérez</option>{misEstudios.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label>
      <small>{ctx === 'personal' ? 'Lo que presentes queda a tu nombre.' : 'Lo que presentes queda a nombre del estudio.'}</small></div>
    {av.map((x) => <div key={x.id} role="alert" style={{ background: x.estado === 'Caído' ? '#fdecea' : '#fff4e0', padding: '8px 16px', fontSize: 14 }}><b>{x.estado === 'Caído' ? 'Servicio no disponible' : 'Servicio con demoras'}:</b> {x.n}. {x.crit} {x.nota}</div>)}
    <nav className="tabs">{nav.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <div className={pathname === '/' ? '' : 'shell'}><main className="page" key={ctx}><Outlet /></main>{pathname !== '/' && <Assistant />}</div>
    <footer className="foot"><strong>Enlaces de interés</strong>
      <div>{enlaces.slice(0, 2).map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer">{e.t}</a>)}<Link to="/enlaces">Ver todos</Link><Link to="/admin">Acceso funcionarios</Link></div>
      <small>Maqueta con datos de ejemplo. No presenta trámites reales.</small></footer>
  </>)
}
