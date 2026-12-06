import React from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { ENLACES } from '../data/enlaces.js'
export default function Layout() {
  const { cart } = useStore()
  const nav = [['/inicio', 'Inicio'], ['/avisos', 'Avisos'], ['/plazos', 'Plazos'], ['/carrito', `Carrito (${cart.length})`], ['/estudio', 'Estudio']]
  return (<>
    <header className="top"><Link to="/inicio" className="brand">RAD · DNPI <small>(maqueta)</small></Link><span className="lang">ES | EN</span></header>
    <nav className="tabs">{nav.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <main className="page"><Outlet /></main>
    <footer className="foot"><strong>Enlaces de interés</strong>
      <div>{ENLACES.slice(0, 2).map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer">{e.t}</a>)}<Link to="/enlaces">Ver todos</Link></div>
      <small>Maqueta con datos de ejemplo. No presenta trámites reales.</small></footer>
  </>)
}
