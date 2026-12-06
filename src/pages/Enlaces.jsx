import React, { useState } from 'react'
import { ENLACES } from '../data/enlaces.js'
import { useLocal } from '../lib/store.jsx'
export default function Enlaces() {
  const [extra, setExtra] = useLocal('enlaces', []); const [t, setT] = useState(''); const [u, setU] = useState('')
  const add = (e) => { e.preventDefault(); if (!t || !/^https?:\/\//.test(u)) return; setExtra([...extra, { t, d: 'Agregado por el estudio', u }]); setT(''); setU('') }
  return (<div className="narrow stack"><h1>Enlaces de interés</h1>
    {[...ENLACES, ...extra].map((e) => <a key={e.u} href={e.u} target="_blank" rel="noreferrer" className="card"><div className="strong">{e.t} ↗</div><div className="muted">{e.d}</div></a>)}
    <form className="card stack" onSubmit={add}><b>Agregar un enlace</b><input aria-label="Título" placeholder="Título" value={t} onChange={(e) => setT(e.target.value)} /><input aria-label="Dirección" placeholder="https://…" value={u} onChange={(e) => setU(e.target.value)} /><button className="btn">Agregar</button>
      <div className="muted small">Quedan guardados en este navegador. Para dejarlos fijos para todos, se suman en src/data/enlaces.js.</div></form></div>)
}
