import React, { useState } from 'react'
import { NIZA, descripcion } from '../data/niza.js'
export default function ClasesPicker({ value, onChange, niza, resumen }) {
  const [open, setOpen] = useState(null); const [q, setQ] = useState('')
  const get = (n) => value.find((c) => c.n === n)
  const upsert = (n, patch) => { const nx = { ...(get(n) || { n, sel: [], custom: null }), ...patch }
    const sinNada = nx.custom === null && !nx.sel.length
    onChange(sinNada ? value.filter((c) => c.n !== n) : get(n) ? value.map((c) => (c.n === n ? nx : c)) : [...value, nx].sort((a, b) => a.n - b.n)) }
  const banner = (<div className="soft small">Clasificación de Niza en uso: <b>{niza.auto !== false && new Date().toISOString().slice(0, 10) >= '2027-01-01' ? 'Niza 13.ª edición, versión 2027 (NCL 13-2027)' : niza.version}</b>. Fuente de la lista: {niza.fuente === 'IPAS' ? 'IPAS' : 'versión pública de OMPI'}. Son 45 clases: 34 de productos y 11 de servicios. <a href="https://nclpub.wipo.int" target="_blank" rel="noreferrer">Ver la versión pública de OMPI ↗</a></div>)
  if (open) { const k = NIZA[open - 1]; const c = get(open) || { n: open, sel: [], custom: null }
    const tog = (i) => upsert(open, { sel: c.sel.includes(i) ? c.sel.filter((x) => x !== i) : [...c.sel, i].sort((a, b) => a - b) })
    return (<div className="stack">{banner}<button className="lnk btnlink" onClick={() => setOpen(null)}>← Volver a las clases</button>
      <h2>Clase {k.n} · {k.t}</h2><div className="muted small">{k.tipo}</div>
      {c.custom === null ? <>
        <div className="row wrap"><button className="btn2 sm" onClick={() => upsert(open, { sel: k.ops.map((_, i) => i) })}>Seleccionar todas</button><button className="btn2 sm" onClick={() => upsert(open, { sel: [] })}>Ninguna</button></div>
        {k.ops.map((o, i) => <label key={o} className="chk card" style={{ padding: 12 }}><input type="checkbox" checked={c.sel.includes(i)} onChange={() => tog(i)} /> {o}</label>)}
        <div className="soft small"><b>Descripción:</b> {descripcion(c) || 'Elegí al menos una opción.'}</div>
        <button className="btn2" onClick={() => upsert(open, { custom: descripcion(c) })}>Editar la descripción completa</button>
        <div className="muted small">Al editarla, la descripción queda marcada como "Personalizado" y no coincide con la lista oficial.</div></>
      : <>
        <label className="lbl">Tu descripción<div className="descp"><span>Personalizado:</span><textarea aria-label="Descripción personalizada" value={c.custom} onChange={(e) => upsert(open, { custom: e.target.value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028-\u202F\u2060\uFEFF]/g, '') })} /></div></label>
        <div className="warn card small">La descripción empieza siempre con "Personalizado". DNPI puede pedirte que la ajustes si no es clara y precisa.</div>
        <button className="btn2" onClick={() => upsert(open, { custom: null })}>Volver a las opciones de la lista</button></>}
      <button className="btn" onClick={() => setOpen(null)}>Listo</button></div>) }
  const ql = q.trim().toLowerCase(); const vis = NIZA.filter((k) => !ql || `${k.n} ${k.t} ${k.ops.join(' ')}`.toLowerCase().includes(ql))
  const grp = (tipo) => { const l = vis.filter((k) => k.tipo === tipo); return l.length ? <><b>{tipo}</b><div className="nums">{l.map((k) => <button key={k.n} aria-label={`Clase ${k.n}: ${k.t}`} title={k.t} className={'num ' + (get(k.n) ? 'on' : '')} onClick={() => setOpen(k.n)}>{k.n}</button>)}</div></> : null }
  return (<div className="stack">{banner}
    <input aria-label="Buscar clase" placeholder="Buscá por número o por lo que vendés o hacés" value={q} onChange={(e) => setQ(e.target.value)} />
    {grp('Productos')}{grp('Servicios')}{!vis.length && <div className="muted">Ninguna clase coincide.</div>}
    <div className="muted small">Tocá un número para ver sus opciones. Las clases elegidas quedan marcadas.</div>
    {!!value.length && <><h2>Clases elegidas</h2>{value.map((c) => <div key={c.n} className="card stack"><div className="row between"><b>Clase {c.n} · {NIZA[c.n - 1].t}</b></div>
      <div className="small">{descripcion(c) || <span className="amber">Falta la descripción</span>}</div>
      <div className="row"><button className="btn2 sm" onClick={() => setOpen(c.n)}>Editar</button><button className="btnlink" onClick={() => onChange(value.filter((x) => x.n !== c.n))}>Quitar</button></div></div>)}</>}
    {resumen}</div>)
}
