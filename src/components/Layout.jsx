import React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { useLang } from '../lib/i18n.jsx'
import Assistant from './Assistant.jsx'
import { fechaDe, habilesHasta, nivelAlerta } from '../lib/fechas.js'
import { pl } from '../lib/plural.js'
const ICONOS = { '/inicio': <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />, '/avisos': <><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 004 0" /></>, '/plazos': <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, '/carrito': <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a1 1 0 001 .8h8.8a1 1 0 001-.8L20 7H6" /></>, '/mas': <><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></> }
const Ic = ({ k }) => <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONOS[k]}</svg>
// En los pasos de un trámite la barra fija de "Siguiente" reemplaza a la navegación inferior.
const ENPASOS = ['/marca', '/patente', '/software', '/escrito']
export default function Layout() {
  const { cart, enlaces, ctx, setCtx, misEstudios, sistemas, perfil, avisos } = useStore(); const { lang, setLang, t } = useLang()
  const av = sistemas.filter((x) => x.publicar && x.estado !== 'Operativo')
  const { pathname } = useLocation()
  const sinAbrir = avisos.filter((a) => a.estado === 'Sin abrir').length; const pz = avisos.filter((a) => a.plazo && fechaDe(a.plazo)).map((a) => habilesHasta(fechaDe(a.plazo))); const urg = pz.filter((d) => nivelAlerta(d) >= 2).length
  const ins = { '/avisos': sinAbrir ? { n: sinAbrir, txt: `${sinAbrir} sin abrir`, c: 'rojo' } : null, '/plazos': pz.length ? { n: urg || pz.length, txt: urg ? `${pl(urg, 'plazo urgente', 'plazos urgentes')}: vencen en 5 días hábiles o menos` : `${pl(pz.length, 'plazo', 'plazos')}`, c: urg ? 'rojo' : 'gris' } : null, '/carrito': cart.length ? { n: cart.length, txt: `${pl(cart.length, 'trámite', 'trámites')} en el carrito`, c: 'gris' } : null }
  const nav = [['/inicio', t('Inicio')], ['/avisos', t('Avisos')], ['/plazos', t('Plazos')], ['/carrito', t('Carrito')], ['/estudio', t('Estudios')], ['/perfil', t('Perfil')]]
  const inferior = [['/inicio', t('Inicio')], ['/avisos', t('Avisos')], ['/plazos', t('Plazos')], ['/carrito', t('Carrito')], ['/mas', t('Más')]]
  const nota = ctx === 'personal' ? t('Lo que presentes queda a tu nombre.') : t('Lo que presentes queda a nombre del estudio.')
  const ctxSel = <select aria-label={t('Actuando como')} value={ctx} onChange={(e) => setCtx(e.target.value)}><option value="personal">{t('Personal')} · {perfil.nombre}</option>{misEstudios.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select>
  const badge = (to) => ins[to] && <span className={'nbadge ' + ins[to].c} role="img" aria-label={ins[to].txt}>{ins[to].n}</span>
  const sinBarra = pathname === '/' || ENPASOS.includes(pathname)
  return (<>
    <a href="#contenido" className="skip">Saltar al contenido</a>
    <header className="top"><Link to="/inicio" className="brand"><img className="escudo" src="/escudo.png" width="33" height="44" alt="" /><span className="bn"><b translate="no">RAD · DNPI</b><small>Dirección Nacional de la Propiedad Industrial y Registro de Software</small></span></Link>
      <div className={'ctx-h ' + (ctx === 'personal' ? '' : 'est')}><label><span>{t('Actuando como')}</span>{ctxSel}</label><small>{nota}</small></div>
      <span className="lang" role="group" aria-label={t('Idioma')}><span className="pill-m" title="Maqueta con datos de ejemplo">Maqueta</span>{perfil.foto && <Link to="/perfil" aria-label={t('Mi perfil')}><img src={perfil.foto} alt="" width="28" height="28" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', verticalAlign: 'middle', marginRight: 8 }} /></Link>}<button className="lg" aria-pressed={lang === 'es'} onClick={() => setLang('es')}>ES</button><button className="lg" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button></span></header>
    <div role="region" aria-label="Contexto de trabajo" className={'ctxbar ' + (ctx === 'personal' ? '' : 'est')}><label><span>{t('Actuando como')}</span>{ctxSel}</label><small className="sr-m">{nota}</small></div>
    {av.map((x) => <div key={x.id} role="alert" className={'svc ' + (x.estado === 'Caído' ? 'caido' : '')}><b>{x.estado === 'Caído' ? 'Servicio no disponible' : 'Servicio con demoras'}:</b> {x.n}. {x.crit} {x.nota}</div>)}
    <nav className="tabs tabs-top" aria-label={t('Secciones')}>{nav.map(([to, n]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{n}{to === '/carrito' && cart.length ? ` (${cart.length})` : ''}{to !== '/carrito' && badge(to)}</NavLink>)}</nav>
    <div className={(pathname === '/' ? '' : 'shell') + (!sinBarra ? ' has-bnav' : '')}><main id="contenido" tabIndex={-1} className="page" key={pathname === '/marca' ? 'marca' : ctx}><Outlet /></main>{pathname !== '/' && <Assistant />}</div>
    <footer className={'foot' + (!sinBarra ? ' has-bnav' : '')}><div className="foot-id"><img src="/escudo.png" width="24" height="32" alt="" /><span>Ministerio de Industria, Energía y Minería · Dirección Nacional de la Propiedad Industrial</span></div><strong>{t('Enlaces de interés')}</strong>
      <div>{enlaces.slice(0, 2).map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer">{e.t}</a>)}<Link to="/enlaces">{t('Ver todos')}</Link><Link to="/admin">{t('Acceso funcionarios')}</Link></div>
      <small>{t('Maqueta con datos de ejemplo. No presenta trámites reales.')}</small></footer>
    {!sinBarra && <nav className="bnav" aria-label={t('Navegación principal')}>{inferior.map(([to, n]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive || (to === '/mas' && ['/estudio', '/perfil', '/enlaces'].includes(pathname)) ? 'on' : '')}><span className="bi"><Ic k={to} />{badge(to)}</span><span>{n}</span></NavLink>)}</nav>}
  </>)
}
