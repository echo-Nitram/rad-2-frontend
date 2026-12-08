import { claveDe } from '../lib/clave.js'
import React from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'
import { solDe } from '../lib/solicitud.js'
import Estado from '../components/Estado.jsx'
import { loadDraft, useStore, DRAFT_DIAS } from '../lib/store.jsx'
export default function Inicio() {
  const { exps, ctx, ctxEstudio, avisos, perfil } = useStore(); const { t } = useLang()
  const urg = avisos.find((a) => a.estado === 'Sin abrir')
  const d = loadDraft('marca:' + ctx)
  return (<div className="narrow stack">
    <h1>{t('Hola')}, {(perfil.nombre || '').split(' ')[0]}</h1><div className="muted">{t('Expedientes de')}: {ctx === 'personal' ? t('tu cuenta personal') : ctxEstudio?.nombre}</div>
    {d && <Link to="/marca" className="card hl"><b className="blue small">BORRADOR · guardado {new Date(d.savedAt).toLocaleString('es-UY', { dateStyle: 'short', timeStyle: 'short' })} · se elimina a los {DRAFT_DIAS} días si no lo retomás</b>
      <div className="strong">Marca {d.data.nombre || 'sin nombre'} · te quedaste en el paso {d.step + 1} de 5</div><div className="blue strong">{t('Seguir donde quedaste →')}</div></Link>}
    {urg && <Link to="/avisos" className="card warn"><b className="small amber">{urg.tag.toUpperCase()}{urg.plazo ? ' · responder antes del ' + urg.plazo : ''}</b><div className="strong">{urg.t}</div></Link>}
    {exps.some((e) => e.t === 'LUMEN') && <div className="card"><b className="small muted">RENOVACIÓN · vence en 45 días</b><div className="strong">Expediente 000000 · LUMEN</div><Link to="/escrito" className="lnk">{t('Renovar →')}</Link></div>}
    <Link to="/nuevo" className="btn">{t('+ Nueva presentación')}</Link>
    <h2>{t('Mis expedientes')}</h2>
    {!exps.length && <div className="card muted">Todavía no hay expedientes en este contexto.</div>}
    {exps.map((e, i) => <Link key={i} to={'/expediente/' + e.n} className="card row between lcard" style={{ textDecoration: 'none', color: 'inherit' }}>{solDe(e).logo?.img && <img className="thumb" src={solDe(e).logo.img} alt={`Logo de ${e.t}`} />}<div className="grow"><div className="strong big">{e.t}</div><div className="muted">{e.k} · N.º {e.n}</div><div className="muted small">{claveDe(e, exps)}</div></div><div className="right stack" style={{ gap: 6, alignItems: 'flex-end' }}><Estado e={e.e} />{e.p && e.p !== '—' && <div className="muted small">Plazo {e.p}</div>}</div></Link>)}
  </div>)
}
