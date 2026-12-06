import React, { useState } from 'react'
const L = [['SIN ABRIR · se da por notificada el 9/12', 'Resolución · expediente 000000'], ['VISTA DE FORMA · responder antes del 8/12', 'Vista de forma · AURORA'], ['Notificada el 20/11', 'Título disponible · LUMEN']]
export default function Avisos() {
  const [s, setS] = useState(-1); const [ok, setOk] = useState(false)
  if (s < 0) return (<div className="narrow stack"><h1>Avisos</h1>{L.map(([tag, t], i) => <button key={t} className="card left" onClick={() => { setS(i); setOk(false) }}><b className="small amber">{tag}</b><div className="strong">{t}</div></button>)}</div>)
  return (<div className="narrow stack"><button className="lnk btnlink" onClick={() => setS(-1)}>← Volver a avisos</button>
    <section className="card stack"><h1>{L[s][1]}</h1>
      <div className="warn small">Al abrir este aviso quedó notificado ahora. Se registró la fecha y hora. Plazo para responder: 8/12.</div>
      <p>[Texto de la notificación emitida por el examinador]</p><h2>Responder</h2><textarea aria-label="Respuesta" placeholder="Escribí tu respuesta" /><label className="lbl">Adjuntos<input type="file" /></label>
      {ok ? <div className="ok">Respuesta enviada (sin costo).</div> : <button className="btn" onClick={() => setOk(true)}>Responder (sin costo)</button>}</section></div>)
}
