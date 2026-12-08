import React from 'react'
import { Field } from './Wizard.jsx'
import { useStore, dig } from '../lib/store.jsx'
// Quién presenta. Puede ser el propio usuario (con o sin número de agente), otro agente del estudio, otro agente por número, o el titular por sí mismo.
// El número de agente lo asigna la DNPI por trámite administrativo y lo carga el administrador: acá nunca se escribe a mano, solo se busca.
export const REP_VACIO = { modo: 'yo', agenteDoc: '', num: '' }
export const nombreModo = { yo: 'Yo', estudio: 'Otro agente del estudio', num: 'Otro agente (por número)', titular: 'El titular, por sí mismo' }
export function useRepresentante() {
  const { perfil, agentes, agenteDe, agentePorNum, miAgente, ctx, ctxEstudio } = useStore()
  const delEstudio = ctx !== 'personal' && ctxEstudio ? ctxEstudio.miembros.filter((m) => m.estado === 'Activo' && agenteDe(m.doc) && dig(m.doc) !== dig(perfil.doc)).map((m) => ({ ...agenteDe(m.doc), nombre: agenteDe(m.doc).nombre || m.nombre })) : []
  // Datos completos del representante, listos para el PDF.
  const datos = (v) => {
    if (v.modo === 'titular') return { propio: true }
    if (v.modo === 'estudio') { const a = agenteDe(v.agenteDoc); return a ? { nombre: a.nombre, doc: a.doc, cod: a.num, dir: a.dir, tel: a.tel, email: a.email, pais: 'Uruguay' } : null }
    if (v.modo === 'num') { const a = agentePorNum(v.num); return a ? { nombre: a.nombre, doc: a.doc, cod: a.num, dir: a.dir, tel: a.tel, email: a.email, pais: 'Uruguay' } : null }
    return { nombre: perfil.nombre, doc: perfil.doc, cod: miAgente?.num || '', nac: perfil.nac, dir: perfil.dir, loc: perfil.loc, depto: perfil.estado, cp: perfil.cp, pais: perfil.pais, tel: perfil.tel, email: perfil.email } }
  const error = (v, { titularEsYo }) => (v.modo === 'titular' && !titularEsYo ? 'Solo podés presentar "por sí mismo" si sos el único titular. Elegí quién te representa.' : v.modo === 'estudio' && !agenteDe(v.agenteDoc) ? 'Elegí el agente del estudio que presenta.' : v.modo === 'num' && !agentePorNum(v.num) ? 'No existe un agente activo con ese número. Lo asigna la DNPI y lo carga el administrador.' : v.modo === 'yo' && !perfil.nombre ? 'Completá tu perfil para figurar como representante.' : '')
  return { perfil, miAgente, delEstudio, datos, error, agentes, agentePorNum }
}
export default function Representante({ value, onChange, titularEsYo }) {
  const { perfil, miAgente, delEstudio, agentePorNum } = useRepresentante()
  const v = { ...REP_VACIO, ...value }; const set = (o) => onChange({ ...v, ...o }); const a = v.modo === 'num' ? agentePorNum(v.num) : null
  return (<div className="stack"><b>¿Quién presenta?</b>
    <button type="button" className={'chip ' + (v.modo === 'yo' ? 'sel' : '')} onClick={() => set({ modo: 'yo' })}>Yo: {perfil.nombre || '—'} · {miAgente ? `agente Nº ${miAgente.num}` : 'sin número de agente'}</button>
    {v.modo === 'yo' && !miAgente && <div className="muted small">Representás con carta poder y figurás sin código de agente. El número de agente lo asigna la DNPI y lo carga el administrador.</div>}
    {delEstudio.length > 0 && <button type="button" className={'chip ' + (v.modo === 'estudio' ? 'sel' : '')} onClick={() => set({ modo: 'estudio', agenteDoc: v.agenteDoc || delEstudio[0].doc })}>Otro agente del estudio</button>}
    {v.modo === 'estudio' && <label className="lbl">Agente que presenta<select value={v.agenteDoc} onChange={(e) => set({ agenteDoc: e.target.value })} style={{ height: 48 }}>{delEstudio.map((x) => <option key={x.doc} value={x.doc}>{x.nombre} · agente Nº {x.num}</option>)}</select></label>}
    <button type="button" className={'chip ' + (v.modo === 'num' ? 'sel' : '')} onClick={() => set({ modo: 'num' })}>Otro agente, por su número</button>
    {v.modo === 'num' && <><Field label="N.º de agente" value={v.num} onChange={(x) => set({ num: x })} />{v.num && (a ? <div className="ok small">✓ {a.nombre} · agente Nº {a.num}</div> : <div className="warn small">No existe un agente activo con ese número.</div>)}</>}
    <button type="button" className={'chip ' + (v.modo === 'titular' ? 'sel' : '')} disabled={!titularEsYo} style={{ opacity: titularEsYo ? 1 : .5 }} onClick={() => set({ modo: 'titular' })}>El titular, por sí mismo</button>
    {!titularEsYo && <div className="muted small">Disponible solo si sos el único titular.</div>}</div>)
}
