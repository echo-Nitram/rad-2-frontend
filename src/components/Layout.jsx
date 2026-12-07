import React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { useLang } from '../lib/i18n.jsx'
import Assistant from './Assistant.jsx'
export default function Layout() {
  const { cart, enlaces, ctx, setCtx, misEstudios, sistemas, perfil } = useStore(); const { lang, setLang, t } = useLang()
  const av = sistemas.filter((x) => x.publicar && x.estado !== 'Operativo')
  const { pathname } = useLocation()
  const nav = [['/inicio', t('Inicio')], ['/avisos', t('Avisos')], ['/plazos', t('Plazos')], ['/carrito', `${t('Carrito')} (${cart.length})`], ['/estudio', t('Estudios')], ['/perfil', t('Perfil')]]
  return (<>
    <header className="top"><Link to="/inicio" className="brand">RAD · DNPI <small>(maqueta) · Dirección Nacional de la Propiedad Industrial y Registro de Software</small></Link><span className="lang" role="group" aria-label={t('Idioma')}>{perfil.foto && <Link to="/perfil" aria-label={t('Mi perfil')}><img src={perfil.foto} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', verticalAlign: 'middle', marginRight: 8 }} /></Link>}<button style={{ background: 'transparent', border: 0, padding: '4px 6px', cursor: 'pointer', color: '#fff', fontWeight: lang === 'es' ? 700 : 400, textDecoration: lang === 'es' ? 'underline' : 'none' }} aria-pressed={lang === 'es'} onClick={() => setLang('es')}>ES</button> | <button style={{ background: 'transparent', border: 0, padding: '4px 6px', cursor: 'pointer', color: '#fff', fontWeight: lang === 'en' ? 700 : 400, textDecoration: lang === 'en' ? 'underline' : 'none' }} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button></span></header>
    <div className={'ctxbar ' + (ctx === 'personal' ? '' : 'est')}><label>{t('Actuando como')}&nbsp;
      <select aria-label={t('Actuando como')} value={ctx} onChange={(e) => setCtx(e.target.value)}><option value="personal">{t('Personal')} · {perfil.nombre}</option>{misEstudios.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label>
      <small>{ctx === 'personal' ? t('Lo que presentes queda a tu nombre.') : t('Lo que presentes queda a nombre del estudio.')}</small></div>
    {av.map((x) => <div key={x.id} role="alert" style={{ background: x.estado === 'Caído' ? '#fdecea' : '#fff4e0', padding: '8px 16px', fontSize: 14 }}><b>{x.estado === 'Caído' ? 'Servicio no disponible' : 'Servicio con demoras'}:</b> {x.n}. {x.crit} {x.nota}</div>)}
    <nav className="tabs">{nav.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{t}</NavLink>)}</nav>
    <div className={pathname === '/' ? '' : 'shell'}><main className="page" key={ctx}><Outlet /></main>{pathname !== '/' && <Assistant />}</div>
    <footer className="foot"><strong>{t('Enlaces de interés')}</strong>
      <div>{enlaces.slice(0, 2).map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer">{e.t}</a>)}<Link to="/enlaces">{t('Ver todos')}</Link><Link to="/admin">{t('Acceso funcionarios')}</Link></div>
      <small>{t('Maqueta con datos de ejemplo. No presenta trámites reales.')}</small></footer>
  </>)
}
