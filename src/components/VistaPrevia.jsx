import React from 'react'
import { aplicarOcr, miniaturas } from '../lib/corregir.js'
// Muestra qué corregimos, una vista previa del resultado y deja aplicar OCR si el PDF no tiene texto.
export default function VistaPrevia({ res, onUsar, onCancelar }) {
  const [r, setR] = React.useState(res); const [prog, setProg] = React.useState(null); const [err, setErr] = React.useState('')
  const ocr = async () => { setErr(''); setProg('Preparando…')
    try { const o = await aplicarOcr(r.archivo, (i, n, est) => setProg(/^Desc/.test(est || '') ? est + '…' : `Leyendo texto: página ${i} de ${n}…`)); const m = await miniaturas(o.file)
      setR({ ...r, archivo: o.file, ocr: false, ok: true, avisos: r.avisos.filter((a) => !/texto reconocible/.test(a)), cambios: [...r.cambios, `Apliqué OCR a ${o.paginasOcr} página${o.paginasOcr === 1 ? '' : 's'}: el PDF ahora se puede buscar y copiar`], prev: m.urls, paginas: m.paginas })
    } catch (e) { setErr('No pude aplicar OCR: ' + (e.message || 'error desconocido') + '. Probá con un PDF que ya tenga texto.') }
    setProg(null) }
  const bloqueado = r.errores.length > 0 || r.ocr
  return (<div className="card stack" role="dialog" aria-label="Vista previa del archivo" data-t="vista-previa">
    <b>{r.errores.length ? 'No pude usar este archivo' : r.cambios.length ? 'Corregí tu archivo' : 'Revisá tu archivo'}</b>
    {r.cambios.length > 0 && <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{r.cambios.map((c) => <li key={c} className="ok">✓ {c}</li>)}</ul>}
    {r.avisos.map((a) => <div key={a} className="amber small">⚠ {a}</div>)}
    {r.errores.map((a) => <div key={a} className="warn small">✗ {a}</div>)}
    {err && <div className="warn small">{err}</div>}
    {r.prev.length > 0 && <div><div className="muted small">Vista previa · {r.archivo.name} · {Math.max(1, Math.round(r.archivo.size / 1024))} KB{r.paginas > 1 ? ` · ${r.paginas} páginas${r.paginas > r.prev.length ? ` (mostrando ${r.prev.length})` : ''}` : ''}</div>
      <div className="row wrap" style={{ alignItems: 'flex-start' }}>{r.prev.map((u, i) => <img key={i} src={u} alt={`Vista previa, parte ${i + 1}`} style={{ maxWidth: r.prev.length > 1 ? 150 : 260, maxHeight: 220, border: '1px solid #d5dbe5', borderRadius: 6, background: '#fff' }} />)}</div></div>}
    {r.ocr && <button className="btn2 sm" disabled={!!prog} onClick={ocr}>{prog || 'Aplicar OCR (puede tardar unos segundos)'}</button>}
    <div className="row"><button className="btn2 sm" onClick={onCancelar}>{r.errores.length ? 'Cerrar' : 'Descartar'}</button>{!r.errores.length && <button className="btn sm" disabled={bloqueado || !!prog} onClick={() => onUsar(r)}>Usar este archivo</button>}</div>
    {r.ocr && !prog && <div className="muted small">Para usarlo tiene que tener texto (OCR).</div>}
  </div>) }
