import React from 'react'
// Tipo de persona y género de cada persona de una solicitud (titulares, cotitulares, inventores, autores, solicitante).
// El género se pide para poder hacer estadísticas de género; siempre existe la opción "Prefiero no decir".
export const GENEROS = [['F', 'Femenino'], ['M', 'Masculino'], ['X', 'No binario u otro'], ['NR', 'Prefiero no decir']]
export const TIPOS_PERSONA = [['fisica', 'Persona física'], ['juridica', 'Persona jurídica']]
export const generoOk = (p) => (p.tipoPersona === 'juridica' ? true : !!p.genero)
export const personaDe = (rol, p) => ({ rol, tipo: p.tipoPersona || 'fisica', genero: p.tipoPersona === 'juridica' ? 'NA' : p.genero || '' })
export default function TipoGenero({ tipo = 'fisica', genero = '', onTipo, onGenero, sinTipo }) {
  return (<div className="row wrap">
    {!sinTipo && <label className="lbl" style={{ flex: 1 }}>Tipo de persona<select style={{ height: 48 }} value={tipo} onChange={(e) => { onTipo(e.target.value); if (e.target.value === 'juridica') onGenero('') }}>{TIPOS_PERSONA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>}
    {tipo !== 'juridica' && <label className="lbl" style={{ flex: 1 }}>Género<select style={{ height: 48 }} value={genero} onChange={(e) => onGenero(e.target.value)}><option value="">Elegir…</option>{GENEROS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      <span className="muted small">Se pide para estadísticas de género. Podés elegir "Prefiero no decir".</span></label>}
  </div>)
}
