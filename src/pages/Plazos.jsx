import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
const R = [['Vista de forma · AURORA', '8/12/2026', '2 días hábiles', 1, 0], ['Anualidad · patente 000000', '20/12/2026', '14 días', 0, 0], ['Renovación · LUMEN', '18/01/2027', '45 días', 0, 1], ['Oposición · marca 000000', '3/02/2027', '60 días', 0, 0]]
export default function Plazos() {
  const [f, setF] = useState(0); const { ctx, ctxEstudio } = useStore()
  if (ctx === 'personal') return <div className="narrow stack"><h1>Plazos</h1><div className="card muted">Los vencimientos de tus expedientes personales aparecen en Avisos. El tablero de plazos es para estudios: elegí un estudio arriba.</div></div>
  return (<div className="narrow stack"><h1>Plazos · {ctxEstudio?.nombre}</h1><div className="muted">Todos los expedientes del estudio, ordenados por fecha. Avisamos por correo antes de cada vencimiento.</div>
    <div className="row">{['Todos', 'Urgentes', 'Renovaciones'].map((n, i) => <button key={n} className={'chip ' + (f === i ? 'sel' : '')} onClick={() => setF(i)}>{n}</button>)}</div>
    {R.filter((r) => f === 0 || (f === 1 && r[3]) || (f === 2 && r[4])).map((r) => <div key={r[0]} className={'card row between ' + (r[3] ? 'warn' : '')}><div><b>{r[0]}</b><div className="muted">Expediente 000000</div></div><div className="right"><b>{r[1]}</b><div className="muted">{r[2]}</div></div></div>)}
    <div className="muted">Datos de ejemplo.</div></div>)
}
