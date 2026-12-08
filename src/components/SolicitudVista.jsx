import React from 'react'
import { useStore } from '../lib/store.jsx'
// Muestra la solicitud (el mismo modelo que usa el PDF): logo, secciones y datos completos.
const Filas = ({ filas, q }) => (<div className="kvs">{filas.map(([k, v], i) => <div key={i} className="kv"><span className="muted">{k}</span><b>{q(v)}</b></div>)}</div>)
export default function SolicitudVista({ sol }) {
  const { quien } = useStore(); const q = (v) => (typeof v === 'string' ? quien(v) : v)
  return (<>
    {sol.logo?.img && <section className="card stack"><h2>Signo solicitado</h2><div className="logo-box"><img src={sol.logo.img} alt={`Logo de la marca${sol.logo.name ? ' (' + sol.logo.name + ')' : ''}`} /></div></section>}
    {sol.secciones.map((s, i) => (<section key={i} className="card stack"><h2>{s.t}</h2>
      {s.filas && <Filas filas={s.filas} q={q} />}
      {s.personas && s.personas.map((p, j) => (<div key={j} className={s.personas.length > 1 ? 'subcard' : ''}>{p.t && s.personas.length > 1 && <b className="small blue">{p.t}</b>}<Filas filas={p.filas} q={q} /></div>))}
      {s.cols && <div className="tbl-wrap"><table className="tbl"><thead><tr>{s.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{s.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{q(c)}</td>)}</tr>)}</tbody></table></div>}
      {s.texto && <p className="par">{s.texto}</p>}</section>))}
    {sol.adjuntos?.length > 0 && <section className="card stack"><h2>Documentos adjuntos</h2>{sol.adjuntos.map((a, i) => <div key={i} className="kv"><span className="muted">Anexo {i + 1} · {a.rot}</span><b>{a.name}{a.size ? ` (${Math.max(1, Math.round(a.size / 1024))} KB)` : ''}</b></div>)}</section>}
  </>)
}
