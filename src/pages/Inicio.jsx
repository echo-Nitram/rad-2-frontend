import { claveDe } from '../lib/clave.js'
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'
import { solDe } from '../lib/solicitud.js'
import Estado from '../components/Estado.jsx'
import { fechaDe, habilesHasta, habilesTxt, nivelAlerta } from '../lib/fechas.js'
import { loadDraft, useStore, DRAFT_DIAS } from '../lib/store.jsx'
export default function Inicio() {
  const { exps, ctx, ctxEstudio, avisos, perfil } = useStore(); const { t } = useLang()
  const [q, setQ] = useState(''); const [fe, setFe] = useState('')
  const sinAbrir = avisos.filter((a) => a.estado === 'Sin abrir')
  const pl = avisos.filter((a) => a.plazo && fechaDe(a.plazo)).map((a) => { const h = habilesHasta(fechaDe(a.plazo)); return { a, h, n: nivelAlerta(h) } }).filter((x) => x.n > 0 && x.a.estado === 'Sin abrir').sort((x, y) => x.h - y.h)
  const estados = [...new Set(exps.map((e) => e.e))]
  const nq = q.trim().toLowerCase(); const V = exps.filter((e) => (!fe || e.e === fe) && (!nq || [e.t, e.n, e.k, claveDe(e, exps)].some((v) => String(v || '').toLowerCase().includes(nq))))
  const d = loadDraft('marca:' + ctx)
  return (<div className="narrow stack">
    <h1>{t('Hola')}, {(perfil.nombre || '').split(' ')[0]}</h1><div className="muted">{t('Expedientes de')}: {ctx === 'personal' ? t('tu cuenta personal') : ctxEstudio?.nombre}</div>
    {d && <Link to="/marca" className="card hl"><b className="blue small">BORRADOR · guardado {new Date(d.savedAt).toLocaleString('es-UY', { dateStyle: 'short', timeStyle: 'short' })} · se elimina a los {DRAFT_DIAS} días si no lo retomás</b>
      <div className="strong">Marca {d.data.nombre || 'sin nombre'} · te quedaste en el paso {d.step + 1} de 5</div><div className="blue strong">{t('Seguir donde quedaste →')}</div></Link>}
    <div className="resumen" role="status"><span><b>{exps.length}</b> expediente(s)</span>{sinAbrir.length > 0 ? <span className="bdg warn">{sinAbrir.length} notificación(es) sin abrir</span> : <span className="bdg ok">Sin notificaciones pendientes</span>}{pl.filter((x) => x.n >= 2).length > 0 && <span className="bdg danger">{pl.filter((x) => x.n >= 2).length} plazo(s) por vencer</span>}</div>
    {pl.slice(0, 3).map(({ a, h, n }) => <Link key={a.id} to={'/avisos?a=' + a.id} className={'card ' + (n >= 2 ? 'warn' : '')}><b className="small amber">{a.tag.toUpperCase()} · responder antes del {a.plazo} ({habilesTxt(h)})</b><div className="strong">{a.t}</div></Link>)}
    {!pl.length && sinAbrir[0] && <Link to="/avisos" className="card warn"><b className="small amber">{sinAbrir[0].tag.toUpperCase()}</b><div className="strong">{sinAbrir[0].t}</div></Link>}
    {exps.some((e) => e.t === "LUMEN") && <div className="card"><b className="small muted">RENOVACIÓN · vence en 45 días</b><div className="strong">Expediente 000000 · LUMEN</div><Link to="/escrito" className="lnk">{t('Renovar →')}</Link></div>}
    <Link to="/nuevo" className="btn">{t('+ Nueva presentación')}</Link>
    <h2>{t('Mis expedientes')}</h2>
    {exps.length > 2 && <div className="stack"><label className="lbl">Buscar por nombre, número o clave<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: AURORA o 000001" /></label>
      <div className="row wrap"><button className={'chip ' + (!fe ? 'sel' : '')} aria-pressed={!fe} onClick={() => setFe('')}>Todos</button>{estados.map((x) => <button key={x} className={'chip ' + (fe === x ? 'sel' : '')} aria-pressed={fe === x} onClick={() => setFe(fe === x ? '' : x)}>{x}</button>)}</div></div>}
    {!exps.length && <div className="card muted">Todavía no hay expedientes en este contexto.</div>}
    {exps.length > 0 && !V.length && <div className="card muted">Ningún expediente coincide con la búsqueda.</div>}
    {V.map((e, i) => <Link key={i} to={'/expediente/' + e.n} className="card row between lcard" style={{ textDecoration: 'none', color: 'inherit' }}>{solDe(e).logo?.img && <img className="thumb" src={solDe(e).logo.img} alt={`Logo de ${e.t}`} />}<div className="grow"><div className="strong big">{e.t}</div><div className="muted">{e.k} · N.º {e.n}</div><div className="muted small">{claveDe(e, exps)}</div></div><div className="right stack" style={{ gap: 6, alignItems: 'flex-end' }}><Estado e={e.e} />{e.p && e.p !== '—' && <div className="muted small">Plazo {e.p}</div>}</div></Link>)}
  </div>)
}
