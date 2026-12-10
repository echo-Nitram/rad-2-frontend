import React from 'react'
import { Field } from './Wizard.jsx'
import { useStore, dig, YO } from '../lib/store.jsx'
// Quién presenta. Casos:
//  - agente independiente: nombre, número y contacto propios;
//  - por el estudio ("Actuando como"): si la persona tiene número de agente figura ella (nombre y número) con la dirección, localidad, teléfono y correo del estudio;
//    si es personal sin número, figura el agente responsable que el estudio le asignó (nombre y número) con los datos del estudio;
//  - usuario sin número de agente (a título propio, con carta poder);
//  - otro agente por su número, o el titular por sí mismo.
// El número de agente lo asigna la DNPI y lo carga el administrador: acá nunca se escribe a mano, solo se busca.
export const REP_VACIO = { modo: 'yo', num: '' }
export const nombreModo = { indep: 'Agente independiente', estudio: 'Por el estudio', sinnum: 'Usuario sin número de agente', num: 'Otro agente (por número)', titular: 'El titular, por sí mismo' }
export function useRepresentante() {
  const { perfil, agentes, agenteDe, agentePorNum, miAgente, ctx, ctxEstudio, miDoc } = useStore()
  const miembro = ctxEstudio?.miembros.find((m) => dig(m.doc) === dig(YO.doc) && m.estado === 'Activo')
  const responsable = !miAgente && miembro?.responsable ? agenteDe(miembro.responsable) : undefined
  // 'yo' (valor por defecto) se resuelve según dónde estés actuando.
  const modoEf = (v) => (v.modo === 'yo' || !v.modo ? (ctxEstudio ? 'estudio' : miAgente ? 'indep' : 'sinnum') : v.modo)
  const personal = { nombre: perfil.nombre, doc: perfil.doc, nac: perfil.nac, dir: perfil.dir, loc: perfil.loc, depto: perfil.estado, cp: perfil.cp, pais: perfil.pais, tel: perfil.tel, email: perfil.email }
  const dEst = ctxEstudio?.datos || {}; const delEstudio = { dir: dEst.dir, loc: dEst.loc, depto: dEst.depto, cp: dEst.cp, pais: 'Uruguay', tel: dEst.tel, email: dEst.email }
  // Datos completos del representante, listos para el PDF.
  const datos = (v) => {
    const m = modoEf(v)
    if (m === 'titular') return { propio: true }
    if (m === 'num') { const a = agentePorNum(v.num); return a ? { nombre: a.nombre, doc: a.doc, cod: a.num, dir: a.dir, tel: a.tel, email: a.email, pais: 'Uruguay' } : null }
    if (m === 'indep') return { ...personal, cod: miAgente?.num || '' }
    if (m === 'sinnum') return { ...personal, cod: '' }
    if (!ctxEstudio) return null
    if (miAgente) return { nombre: perfil.nombre, doc: perfil.doc, cod: miAgente.num, nac: perfil.nac, ...delEstudio }
    return responsable ? { nombre: responsable.nombre, doc: responsable.doc, cod: responsable.num, ...delEstudio, presenta: perfil.nombre } : null }
  // Poderes guardados que sirven para esta forma de presentar: del estudio, del agente (propios) y, si el poder lo dice, los que alcanzan al personal.
  const poderes = (v) => { const m = modoEf(v)
    if (m === 'indep') return perfil.poderes || []
    if (m !== 'estudio' || !ctxEstudio) return []
    const l = ctxEstudio.datos?.poderes || []
    return l.filter((p) => !p.aFavor || p.aFavor === 'estudio' || (miAgente ? dig(p.aFavor) === dig(YO.doc) : !!responsable && dig(p.aFavor) === dig(responsable.doc) && p.cubrePersonal)) }
  // Vínculo para reasignar si cambia el agente responsable (solo personal sin número que presenta por el estudio).
  const ref = (v) => (modoEf(v) === 'estudio' && !miAgente && responsable ? { estudio: ctxEstudio.id, presenta: YO.doc, resp: responsable.doc } : undefined)
  const error = (v, { titularEsYo }) => { const m = modoEf(v)
    return m === 'titular' && !titularEsYo ? 'Solo podés presentar "por sí mismo" si sos el único titular. Elegí quién te representa.'
      : m === 'num' && !agentePorNum(v.num) ? 'No existe un agente activo con ese número. Lo asigna la DNPI y lo carga el administrador.'
      : m === 'indep' && !miAgente ? 'No tenés número de agente. Presentá como usuario sin número de agente.'
      : m === 'estudio' && !ctxEstudio ? 'Elegí el estudio arriba, en "Actuando como".'
      : m === 'estudio' && !miAgente && !responsable ? 'El estudio todavía no te asignó un agente responsable. Pedile a quien administra el estudio que lo cargue en Estudios.' : '' }
  return { perfil, miAgente, ctxEstudio, responsable, modoEf, datos, poderes, ref, error, agentes, agentePorNum }
}
export default function Representante({ value, onChange, titularEsYo }) {
  const { perfil, miAgente, ctxEstudio, responsable, modoEf, agentePorNum } = useRepresentante()
  const v = { ...REP_VACIO, ...value }; const m = modoEf(v); const set = (o) => onChange({ ...v, ...o }); const a = m === 'num' ? agentePorNum(v.num) : null
  const chip = (k, txt, extra) => <button type="button" className={'chip ' + (m === k ? 'sel' : '')} onClick={() => set({ modo: k })}>{txt}{extra}</button>
  return (<div className="stack"><b>¿Cómo presentás?</b>
    {ctxEstudio && <>{chip('estudio', `Por el estudio ${ctxEstudio.nombre}`)}
      {m === 'estudio' && <div className="muted small">{miAgente ? <>Figurás vos: {perfil.nombre} · agente Nº {miAgente.num}. Domicilio, localidad, departamento, código postal, teléfono y correo son los del estudio. El nombre del estudio no figura como representante.</> : responsable ? <>Sos personal del estudio sin número de agente. Figura tu agente responsable: {responsable.nombre} · agente Nº {responsable.num}, con los datos del estudio.</> : <span className="warn">El estudio todavía no te asignó un agente responsable. Pedile a quien administra el estudio que lo cargue.</span>}</div>}</>}
    {miAgente && chip('indep', `Como agente independiente · agente Nº ${miAgente.num}`)}
    {m === 'indep' && <div className="muted small">Figurás vos con tus datos personales de contacto.{ctxEstudio ? ' Los expedientes igual quedan en el estudio.' : ''}</div>}
    {!miAgente && chip('sinnum', 'Como usuario sin número de agente')}
    {m === 'sinnum' && <div className="muted small">Figurás con tus datos personales, sin código de agente, y presentás con carta poder. Si el titular es quien presenta, elegí "El titular, por sí mismo" y no hace falta carta poder.</div>}
    {chip('num', 'Otro agente, por su número')}
    {m === 'num' && <><Field label="N.º de agente" value={v.num} onChange={(x) => set({ modo: 'num', num: x })} />{v.num && (a ? <div className="ok small">✓ {a.nombre} · agente Nº {a.num}</div> : <div className="warn small">No existe un agente activo con ese número.</div>)}</>}
    <button type="button" className={'chip ' + (m === 'titular' ? 'sel' : '')} disabled={!titularEsYo} style={{ opacity: titularEsYo ? 1 : .5 }} onClick={() => set({ modo: 'titular' })}>El titular, por sí mismo</button>
    {!titularEsYo ? <div className="muted small">Disponible solo si sos el único titular.</div> : m === 'titular' && <div className="muted small">Presentás vos como titular: no hace falta carta poder.</div>}</div>)
}
