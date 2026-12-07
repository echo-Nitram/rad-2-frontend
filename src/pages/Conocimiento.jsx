import React, { useState } from 'react'
import { useLocal } from '../lib/store.jsx'
import { FUENTES } from '../data/conocimiento.js'
import { preguntar } from '../lib/ia.js'
export default function Conocimiento() {
  const [on, setOn] = useLocal('fuentes', { tasas: 1, guia: 1, circular: 0, faq: 1 })
  const [notas, setNotas] = useLocal('notas_asist', [])
  const [txt, setTxt] = useState(''); const [q, setQ] = useState('¿Cuánto sale una marca mixta?'); const [r, setR] = useState(null); const [bus, setBus] = useState(false); const [msg, setMsg] = useState('')
  const add = (t) => { if (!t.trim()) return; setNotas([...notas, { id: Date.now(), t: t.trim().slice(0, 1500), on: true }]); setTxt(''); setMsg('Nota publicada. El asistente la usa desde ahora.') }
  const [trab, setTrab] = useState(false)
  const leerPdf = async (f) => { const pdfjs = await import('pdfjs-dist'); const w = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default; pdfjs.GlobalWorkerOptions.workerSrc = w
    const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise; let out = ''
    for (let i = 1; i <= Math.min(doc.numPages, 60) && out.length < 60000; i++) { const pg = await doc.getPage(i); out += (await pg.getTextContent()).items.map((x) => x.str).join(' ') + '\n' }
    return out.replace(/[ \t]+/g, ' ').trim() }
  const redactar = async (nombre, texto) => {
    try { const r = await fetch('/api/nota', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nombre, texto }) }); const j = await r.json(); if (!r.ok || !j.nota) throw new Error(j.error || 'http ' + r.status)
      if (j.nota.includes('SIN_CONTENIDO_UTIL')) return { vacio: true }; return { nota: j.nota, ia: true } } catch { return { nota: texto.slice(0, 1200), ia: false } } }
  const archivo = async (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return
    setTrab(true); const gen = []; const av = []
    for (const f of fs) { try {
      let texto
      if (/\.pdf$/i.test(f.name)) texto = await leerPdf(f); else if (/\.(txt|md)$/i.test(f.name)) texto = await f.text(); else { av.push(`${f.name}: formato no soportado (usá PDF, TXT o MD)`); continue }
      if (texto.length < 40) { av.push(`${f.name}: no tiene texto legible (¿es un escaneo? hace falta OCR)`); continue }
      const r = await redactar(f.name, texto)
      if (r.vacio) av.push(`${f.name}: no aporta información útil para el asistente`); else { gen.push({ id: Date.now() + gen.length, t: `[${f.name}] ${r.nota}`.slice(0, 1500), on: false }); if (!r.ia) av.push(`${f.name}: la IA no respondió, se dejó un extracto del texto para que lo edites`) }
    } catch (err) { av.push(`${f.name}: no se pudo leer (${err.message})`) } }
    if (gen.length) setNotas([...notas, ...gen]); setTrab(false)
    setMsg((gen.length ? `Se redactaron ${gen.length} nota(s) a partir de los archivos. Quedaron en borrador: revisalas y tocá "Borrador" para publicarlas.` : '') + (av.length ? ' ' + av.join(' · ') : '')) }
  const probar = async () => { setBus(true); setR(await preguntar([{ role: 'user', content: q }], { ruta: '/inicio', paso: '', ctxNombre: 'Personal', esEstudio: false, carrito: 0, avisos: 0 })); setBus(false) }
  return (<div className="stack"><h1>Conocimiento del asistente</h1>
    <div className="muted">Lo que se publica acá es lo que el asistente usa para responder. Solo lo editan funcionarios con rol Editor del asistente y cada cambio queda registrado. (Maqueta: se guarda en este navegador.)</div>
    {FUENTES.map((d) => <section key={d.id} className="card row between wrap"><div><b>{d.n}</b><div className="muted">{d.s}</div></div><button className={'chip ' + (on[d.id] ? 'sel' : '')} disabled={d.auto} onClick={() => setOn({ ...on, [d.id]: on[d.id] ? 0 : 1 })}>{on[d.id] ? 'Publicado' : 'Borrador'}</button></section>)}
    <section className="card stack"><h2>Notas y avisos para el asistente</h2>
      <div className="muted small">Texto que el asistente tiene que tener en cuenta, por ejemplo un cambio de criterio o un aviso. Tiene prioridad sobre el resto.</div>
      {notas.map((n) => <div key={n.id} className="card stack"><textarea aria-label="Texto de la nota" className="small" style={{ minHeight: 110 }} value={n.t} onChange={(e) => setNotas(notas.map((x) => (x.id === n.id ? { ...x, t: e.target.value.slice(0, 1500) } : x)))} /><div className="row"><button className={'chip sm2 ' + (n.on ? 'sel' : '')} onClick={() => setNotas(notas.map((x) => (x.id === n.id ? { ...x, on: !x.on } : x)))}>{n.on ? 'Publicada' : 'Borrador'}</button><button className="btnlink" onClick={() => setNotas(notas.filter((x) => x.id !== n.id))}>Quitar</button></div></div>)}
      <textarea aria-label="Nueva nota" placeholder="Escribí o pegá el texto" value={txt} onChange={(e) => setTxt(e.target.value)} />
      <div className="row wrap"><button className="btn" onClick={() => add(txt)}>Publicar nota</button><label className="btn2" style={{ cursor: 'pointer' }}>{trab ? 'Leyendo y redactando…' : 'Subir PDF, .txt o .md'}<input type="file" accept=".pdf,.txt,.md" multiple hidden disabled={trab} onChange={archivo} /></label></div>
      {msg && <div className="soft small">{msg}</div>}</section>
    <section className="card stack"><h2>Probar al asistente</h2>
      <div className="row"><input aria-label="Pregunta de prueba" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn" disabled={bus} onClick={probar}>{bus ? 'Consultando…' : 'Probar'}</button></div>
      {r && <div className="soft"><div>{r.t}</div><div className="muted small">{r.ia ? 'Respondió el modelo de IA.' : 'Respondieron las reglas locales (el modelo no está disponible).'}{r.src ? ' Fuente: ' + r.src : ''}</div></div>}</section></div>)
}
