import React from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'
const L = [['/estudio', 'Estudios', 'Datos del estudio, integrantes, permisos y poderes.'], ['/perfil', 'Perfil', 'Tus datos, tu foto y tus poderes como agente.'], ['/enlaces', 'Enlaces de interés', 'Sitios y guías de la DNPI.'], ['/admin', 'Acceso funcionarios', 'Administración de la DNPI.']]
export default function Mas() {
  const { t } = useLang()
  return (<div className="narrow stack"><h1>{t('Más')}</h1><Link to="/" className="card row between lcard"><div><div className="strong big">Cambiar de usuario de ejemplo</div><div className="muted">Probá la maqueta como otra persona: agente, asistente, extranjero, inventor…</div></div></Link>{L.map(([to, n, d]) => <Link key={to} to={to} className="card row between lcard"><div><div className="strong big">{t(n)}</div><div className="muted">{t(d)}</div></div><span className="chev" aria-hidden="true">›</span></Link>)}</div>)
}
