import { snapshot } from './agente.js'
import { YO } from './store.jsx'
import { responder } from '../data/conocimiento.js'
export const leerNotas = () => { try { return (JSON.parse(localStorage.getItem('notas_asist')) || []).filter((n) => n.on) } catch { return [] } }
// Pregunta al asistente real (/api/asistente). Si no está disponible, responde con las reglas locales.
export async function preguntar(historial, info) {
  const q = historial[historial.length - 1].content
  try {
    const sis = JSON.parse(localStorage.getItem('sistemas_v1') || '[]'); if (sis.find((x) => x.id === 'ia')?.estado === 'Caído') throw new Error('marcado como caído')
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 25000)
    const r = await fetch('/api/asistente', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal,
      body: JSON.stringify({ messages: historial, info: { ...info, agente: snapshot(), yo: (() => { try { const p = JSON.parse(localStorage.getItem('perfil_v1') || '{}'); return { nombre: p.nombre || YO.nombre, doc: p.doc || YO.doc, email: p.email || YO.email } } catch { return YO } })(), guia: (() => { try { return JSON.parse(localStorage.getItem('fuentes') || '{}').guia === 0 ? 0 : 1 } catch { return 1 } })() }, notas: leerNotas().map((n) => n.t) }) })
    clearTimeout(to)
    if (r.status === 429) { const e = await r.json().catch(() => ({})); return { t: e.error || 'Hiciste muchas consultas seguidas. Esperá unos minutos.', ia: false, acciones: [] } }
    if (!r.ok) throw new Error('http ' + r.status)
    const j = await r.json(); if (!j.t) throw new Error('vacío')
    return { ...j, ia: true }
  } catch (e) { return { ...responder(q, info), ia: false } }
}
