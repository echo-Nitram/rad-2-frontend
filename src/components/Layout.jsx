import React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { useLang } from '../lib/i18n.jsx'
import Assistant from './Assistant.jsx'
import { fechaDe, diasHasta } from '../lib/fechas.js'
export default function Layout() {
  const { cart, enlaces, ctx, setCtx, misEstudios, sistemas, perfil, avisos } = useStore(); const { lang, setLang, t } = useLang()
  const av = sistemas.filter((x) => x.publicar && x.estado !== 'Operativo')
  const { pathname } = useLocation()
  const sinAbrir = avisos.filter((a) => a.estado === 'Sin abrir').length; const pl = avisos.filter((a) => a.plazo && fechaDe(a.plazo)).map((a) => diasHasta(fechaDe(a.plazo))); const urg = pl.filter((d) => d <= 3).length
  const ins = { '/avisos': sinAbrir ? { n: sinAbrir, txt: `${sinAbrir} sin abrir`, c: 'rojo' } : null, '/plazos': pl.length ? { n: urg || pl.length, txt: urg ? `${urg} urgente(s), vencen en 3 días o menos` : `${pl.length} con plazo`, c: urg ? 'rojo' : 'gris' } : null }
  const nav = [['/inicio', t('Inicio')], ['/avisos', t('Avisos')], ['/plazos', t('Plazos')], ['/carrito', `${t('Carrito')} (${cart.length})`], ['/estudio', t('Estudios')], ['/perfil', t('Perfil')]]
  return (<>
    <a href="#contenido" className="skip">Saltar al contenido</a>
    <header className="top"><Link to="/inicio" className="brand"><span className="logo" aria-hidden="true">RAD</span><span className="bn"><b>DNPI</b><small>Dirección Nacional de la Propiedad Industrial y Registro de Software · maqueta</small></span></Link><span className="lang" role="group" aria-label={t('Idioma')}>{perfil.foto && <Link to="/perfil" aria-label={t('Mi perfil')}><img src={perfil.foto} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', verticalAlign: 'middle', marginRight: 8 }} /></Link>}<button className="lg" aria-pressed={lang === 'es'} onClick={() => setLang('es')}>ES</button><button className="lg" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button></span></header>
    <div className={'ctxbar ' + (ctx === 'personal' ? '' : 'est')}><label>{t('Actuando como')}&nbsp;
      <select aria-label={t('Actuando como')} value={ctx} onChange={(e) => setCtx(e.target.value)}><option value="personal">{t('Personal')} · {perfil.nombre}</option>{misEstudios.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label>
      <small>{ctx === 'personal' ? t('Lo que presentes queda a tu nombre.') : t('Lo que presentes queda a nombre del estudio.')}</small></div>
    {av.map((x) => <div key={x.id} role="alert" style={{ background: x.estado === 'Caído' ? '#fdecea' : '#fff4e0', padding: '8px 16px', fontSize: 14 }}><b>{x.estado === 'Caído' ? 'Servicio no disponible' : 'Servicio con demoras'}:</b> {x.n}. {x.crit} {x.nota}</div>)}
    <nav className="tabs">{nav.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}{ins[to] && <span className={'nbadge ' + ins[to].c} role="img" aria-label={ins[to].txt}>{ins[to].n}</span>}</NavLink>)}</nav>
    <div className={pathname === '/' ? '' : 'shell'}><main id="contenido" tabIndex={-1} className="page" key={ctx}><Outlet /></main>{pathname !== '/' && <Assistant />}</div>
    <footer className="foot"><strong>{t('Enlaces de interés')}</strong>
      <div>{enlaces.slice(0, 2).map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer">{e.t}</a>)}<Link to="/enlaces">{t('Ver todos')}</Link><Link to="/admin">{t('Acceso funcionarios')}</Link></div>
      <small>{t('Maqueta con datos de ejemplo. No presenta trámites reales.')}</small></footer>
  </>)
}
