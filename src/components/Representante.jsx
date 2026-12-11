import React from 'react'
import { useStore, dig, YO } from '../lib/store.jsx'
import { esUruguay } from '../lib/domicilio.js'
// Quién presenta. Casos:
//  - agente independiente: nombre, número y contacto propios;
//  - por el estudio ("Actuando como"): si la persona tiene número de agente figura ella (nombre y número) con la dirección, localidad, teléfono y correo del estudio;
//    si es personal sin número, figura el agente responsable que el estudio le asignó (nombre y número) con los datos del estudio;
//  - usuario sin número de agente (a título propio, con carta poder), o el propio titular sin carta poder.
// El número de agente lo asigna la DNPI y lo carga el administrador: acá nunca se escribe a mano, solo se busca.
export const REP_VACIO = { modo: 'yo', num: '' }
export const nombreModo = { indep: 'Agente independiente', estudio: 'Por el estudio', sinnum: 'Usuario sin número de agente', titular: 'El titular, por sí mismo' }
export function useRepresentante() {
  const { perfil, agentes, agenteDe, agentePorNum, miAgente, ctx, ctxEstudio, miDoc } = useStore()
  const miembro = ctxEstudio?.miembros.find((m) => dig(m.doc) === dig(YO.doc) && m.estado === 'Activo')
  const responsable = !miAgente && miembro?.responsable ? agenteDe(miembro.responsable) : undefined
  // 'yo' (valor por defecto) se resuelve según dónde estés actuando.
  const modoEf = (v) => (v.modo === 'yo' || !v.modo || v.modo === 'num' ? (ctxEstudio ? 'estudio' : miAgente ? 'indep' : 'sinnum') : v.modo)
  const personal = { nombre: perfil.nombre, doc: perfil.doc, nac: perfil.nac, dir: perfil.dir, loc: perfil.loc, depto: perfil.estado, cp: perfil.cp, pais: perfil.pais, tel: perfil.tel, email: perfil.email }
  const dEst = ctxEstudio?.datos || {}; const delEstudio = { dir: dEst.dir, loc: dEst.loc, depto: dEst.depto, cp: dEst.cp, pais: 'Uruguay', tel: dEst.tel, email: dEst.email }
  // Datos completos del representante, listos para el PDF.
  const datos = (v) => {
    const m = modoEf(v)
    if (m === 'titular') return { propio: true }
    if (m === 'indep') return { ...personal, cod: miAgente?.num || '' }
    if (m === 'sinnum') return { ...personal, cod: '' }
    if (!ctxEstudio) return null
    if (miAgente) return { nombre: perfil.nombre, doc: perfil.doc, cod: miAgente.num, nac: perfil.nac, ...delEstudio }
    return responsable ? { nombre: responsable.nombre, doc: responsable.doc, cod: responsable.num, ...delEstudio } : null }
  // Poderes guardados que sirven para esta forma de presentar: del estudio, del agente (propios) y, si el poder lo dice, los que alcanzan al personal.
  const poderes = (v) => { const m = modoEf(v)
    if (m === 'indep') return perfil.poderes || []
    if (m !== 'estudio' || !ctxEstudio) return []
    const l = ctxEstudio.datos?.poderes || []
    return l.filter((p) => !p.aFavor || p.aFavor === 'estudio' || (miAgente ? dig(p.aFavor) === dig(YO.doc) : !!responsable && dig(p.aFavor) === dig(responsable.doc) && p.cubrePersonal)) }
  // Vínculo para reasignar si cambia el agente responsable (solo personal sin número que presenta por el estudio).
  const ref = (v) => (modoEf(v) === 'estudio' && !miAgente && responsable ? { estudio: ctxEstudio.id, presenta: YO.doc, resp: responsable.doc } : undefined)
  // Domicilio constituido que corresponde a quien firma: personal -> el del perfil (solo si es en Uruguay); estudio -> el del agente que firma
  // (el propio, o su agente responsable) y, si no lo tiene, el domicilio constituido del estudio. Nunca el del titular.
  const domPerfil = () => { if (!perfil.dir || (perfil.pais && String(perfil.pais).toLowerCase() !== 'uruguay')) return ''
    const partes = [perfil.dir, perfil.loc, perfil.estado].filter(Boolean).map((x) => String(x).trim()); const out = []
    partes.forEach((x) => { if (!out.some((y) => y.toLowerCase().includes(x.toLowerCase()))) out.push(x) }); return out.join(', ') }
  const domicilio = (v) => { const m = modoEf(v)
    if (m === 'estudio') { if (!ctxEstudio) return null; const ag = miAgente || responsable; let txt = ag?.dir || ''
      if (txt && !esUruguay(txt) && (dEst.loc || dEst.depto)) txt = `${txt}, ${dEst.loc || dEst.depto}`
      if (!txt || !esUruguay(txt)) txt = dEst.domUy || dEst.dir || txt
      return txt ? { txt, de: ag ? `${ag.nombre} (${ctxEstudio.nombre})` : ctxEstudio.nombre } : null }
    const txt = domPerfil(); return txt ? { txt, de: perfil.nombre || 'tu perfil' } : null }
  const error = (v, { titularEsYo }) => { const m = modoEf(v)
    return m === 'titular' && !titularEsYo ? 'Solo podés presentar "por sí mismo" si sos el único titular. Elegí quién te representa.'
      : m === 'indep' && !miAgente ? 'No tenés número de agente. Presentá como usuario sin número de agente.'
      : m === 'estudio' && !ctxEstudio ? 'Elegí el estudio arriba, en "Actuando como".'
      : m === 'estudio' && !miAgente && !responsable ? 'El estudio todavía no te asignó un agente responsable. Pedile a quien administra el estudio que lo cargue en Estudios.' : '' }
  return { perfil, miAgente, ctxEstudio, responsable, modoEf, datos, poderes, ref, error, domicilio, agentes, agentePorNum }
}
export default function Representante({ value, onChange, titularEsYo }) {
  const { perfil, miAgente, ctxEstudio, responsable, modoEf } = useRepresentante(); const { ctx, setCtx, misEstudios } = useStore()
  const v = { ...REP_VACIO, ...value }; const m = modoEf(v); const set = (o) => onChange({ ...v, ...o });
  const chip = (k, txt, extra) => <button type="button" className={'chip ' + (m === k ? 'sel' : '')} onClick={() => set({ modo: k })}>{txt}{extra}</button>
  const soloIndep = !!miAgente && !ctxEstudio
  return (<div className="stack"><div className="row between wrap"><b>¿Cómo presentás?</b>
    <label className="ctx-r"><span>Actuando como</span><select aria-label="Actuando como, en este trámite" value={ctx} onChange={(e) => setCtx(e.target.value)}><option value="personal">Personal · {perfil.nombre}</option>{misEstudios.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label></div>
    {ctxEstudio && <>{chip('estudio', `Por el estudio ${ctxEstudio.nombre}`)}
      {m === 'estudio' && <div className="muted small">{miAgente ? <>Figurás vos: {perfil.nombre} · agente Nº {miAgente.num}. Domicilio, localidad, departamento, código postal, teléfono y correo son los del estudio. El nombre del estudio no figura como representante.</> : responsable ? <>Sos personal del estudio sin número de agente. Figura tu agente responsable: {responsable.nombre} · agente Nº {responsable.num}, con los datos del estudio.</> : <span className="warn">El estudio todavía no te asignó un agente responsable. Pedile a quien administra el estudio que lo cargue.</span>}</div>}</>}
    {miAgente && (soloIndep ? <div className="unica" role="status">✓ Como agente independiente · agente Nº {miAgente.num}</div> : chip('indep', `Como agente independiente · agente Nº ${miAgente.num}`))}
    {m === 'indep' && <div className="muted small">Figurás vos con tus datos personales de contacto.{ctxEstudio ? ' Los expedientes igual quedan en el estudio.' : ''}</div>}
    {!miAgente && <>{chip('sinnum', 'Como usuario sin número de agente')}
      {(m === 'sinnum' || m === 'titular') && <div className="stack">
        <button type="button" className={'chip ' + (m === 'sinnum' ? 'sel' : '')} onClick={() => set({ modo: 'sinnum' })}>Con carta poder</button>
        <button type="button" className={'chip ' + (m === 'titular' ? 'sel' : '')} disabled={!titularEsYo} style={{ opacity: titularEsYo ? 1 : .5 }} onClick={() => set({ modo: 'titular' })}>El titular, por sí mismo</button>
        <div className="muted small">{m === 'titular' ? 'Presentás vos como titular: no hace falta carta poder.' : 'Figurás con tus datos personales, sin código de agente, y presentás con carta poder.'}{!titularEsYo ? ' «El titular, por sí mismo» está disponible solo si sos el único titular.' : ''}</div></div>}</>}</div>)
}
