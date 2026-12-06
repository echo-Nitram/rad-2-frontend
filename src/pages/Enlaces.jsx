import React from 'react'
import { useStore } from '../lib/store.jsx'
export default function Enlaces() {
  const { enlaces } = useStore()
  return (<div className="narrow stack"><h1>Enlaces de interés</h1>
    {enlaces.map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer" className="card"><div className="strong">{e.t} ↗</div><div className="muted">{e.d}</div></a>)}
    <div className="muted small">Los administra DNPI desde el área de administración.</div></div>)
}
